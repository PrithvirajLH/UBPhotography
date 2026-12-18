/**
 * Shared content value types (content model S0-005 section 2) and the closed vocabularies bound by ADR-0017 part F.
 *
 * Server/build-side only. Zod must never reach a public client script (ADR-0012; budget graph check). Nothing in
 * `src/scripts-client/**` may import this module.
 *
 * Every free-text string is created by one of the constructors below and carries a sanitisation class
 * (content model section 6.1: T1 plain line, T2 plain block, T3 rich-text text node, T4 URL, S-* structured). The class is
 * recorded in `sanitisationRegistry` so the registry invariants test can prove that no string field is untagged.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------------------------------------------------
// Sanitisation classes
// ---------------------------------------------------------------------------------------------------------------------

export const SANITISATION_CLASSES = [
  'T1',
  'T2',
  'T3',
  'T4',
  'S-ID',
  'S-REF',
  'S-SLUG',
  'S-PHONE',
  'S-EMAIL',
  'S-DATE',
] as const;
export type SanitisationClass = (typeof SANITISATION_CLASSES)[number];

export interface SanitisationMeta {
  readonly class: SanitisationClass;
  /** Maximum length in code points (T1/T2/T3) when applicable. */
  readonly max?: number;
}

export const sanitisationRegistry = z.registry<SanitisationMeta>();

/** Tag a string schema with its sanitisation class. Returns the same schema instance. */
function tag<S extends z.ZodType>(schema: S, meta: SanitisationMeta): S {
  sanitisationRegistry.add(schema, meta);
  return schema;
}

/** The sanitisation class declared for a string schema, or undefined when it is untagged. */
export function sanitisationOf(schema: z.ZodType): SanitisationMeta | undefined {
  return sanitisationRegistry.get(schema);
}

/**
 * Zod clones a schema on every check, and a clone is not registered. Use this instead of `.refine()` on a tagged string
 * so the sanitisation class survives.
 */
export function refineKeepClass<S extends z.ZodString>(schema: S, check: (value: string) => boolean, message: string): S {
  const refined = schema.refine(check, { message });
  const meta = sanitisationOf(schema);
  return meta ? tag(refined, meta) : refined;
}

// ---------------------------------------------------------------------------------------------------------------------
// Text normalisation (content model section 6.1)
// ---------------------------------------------------------------------------------------------------------------------

// C0/C1 controls (except LF, handled separately), the Unicode line/paragraph separators.
// eslint-disable-next-line no-control-regex
const CONTROL_EXCEPT_LF = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u2028\u2029]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_ALL = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g;
// Bidi override/isolate controls and zero-width characters.
const INVISIBLE = /[\u202A-\u202E\u2066-\u2069\u200B\uFEFF]/g;

/** T1: NFC, controls (incl. CR/LF/TAB) to a space, bidi and zero-width stripped, spaces collapsed, trimmed. */
export function normalisePlainLine(input: string): string {
  return input
    .normalize('NFC')
    .replace(CONTROL_ALL, ' ')
    .replace(INVISIBLE, '')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/** T2: as T1 but LF is kept (CRLF/CR become LF) and more than two consecutive blank lines collapse. */
export function normalisePlainBlock(input: string): string {
  return input
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_EXCEPT_LF, ' ')
    .replace(INVISIBLE, '')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function codePointLength(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) i += 1; // surrogate pair counts as one code point
    n += 1;
  }
  return n;
}

// ---------------------------------------------------------------------------------------------------------------------
// Text constructors (T1 / T2)
// ---------------------------------------------------------------------------------------------------------------------

/** T1 PlainLine(n): single-line plain text, max `n` code points after normalisation. `min` applies after normalisation. */
export function plainLine(max: number, min = 0): z.ZodString {
  return tag(
    z
      .string()
      .check(z.overwrite(normalisePlainLine))
      .refine((s) => codePointLength(s) <= max, { message: `Must be at most ${max} characters` })
      .refine((s) => codePointLength(s) >= min, { message: `Must be at least ${min} character(s)` }),
    { class: 'T1', max },
  );
}

/** T2 PlainBlock(n, lines): multi-line plain text, max `n` code points and `lines` lines. */
export function plainBlock(max: number, lines: number): z.ZodString {
  return tag(
    z
      .string()
      .check(z.overwrite(normalisePlainBlock))
      .refine((s) => codePointLength(s) <= max, { message: `Must be at most ${max} characters` })
      .refine((s) => s.split('\n').length <= lines, { message: `Must be at most ${lines} lines` }),
    { class: 'T2', max },
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Structured strings (S-*) and URLs (T4)
// ---------------------------------------------------------------------------------------------------------------------

/** 2.1 Id: lowercase UUID (version 1 to 8). */
export const Id = tag(
  z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, 'Must be a lowercase UUID'),
  { class: 'S-ID' },
);
export type Id = z.infer<typeof Id>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 2.2 Slug: `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 1 to `max` characters. */
export function slug(max = 80): z.ZodString {
  return tag(z.string().min(1).max(max).regex(SLUG_RE, 'Must be a lowercase slug'), { class: 'S-SLUG', max });
}
export const Slug = slug(80);
export type Slug = z.infer<typeof Slug>;

export const RESERVED_SLUGS = [
  'studio',
  'api',
  'media',
  'preview',
  'work',
  'films',
  'about',
  'services',
  'contact',
  'privacy',
  'copyright',
  'collections',
  'projects',
  'sitemap',
  'robots',
  '404',
  '_astro',
] as const;

/** A document route slug (projects, collections): a Slug that is not reserved (PR-11). */
export const RouteSlug = tag(
  z.string().min(1).max(80).regex(SLUG_RE, 'Must be a lowercase slug').refine((s) => !(RESERVED_SLUGS as readonly string[]).includes(s), {
    message: 'This slug is reserved',
  }),
  { class: 'S-SLUG', max: 80 },
);

const IPV4_HOST = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/** True when `value` is an absolute https URL that passes the content model 6.3 first-row checks. */
export function isExternalHttpsUrl(value: string): boolean {
  if (value.length === 0 || value.length > 2048) return false;
  // eslint-disable-next-line no-control-regex
  if (/[\s\u0000-\u001F\u007F-\u009F]/.test(value)) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  // Rejects protocol-relative and relative forms: `new URL` without a base already throws for those.
  if (!url.hostname || url.username || url.password) return false;
  if (url.port !== '' && url.port !== '443') return false;
  if (url.hostname.startsWith('[') || IPV4_HOST.test(url.hostname)) return false;
  return true;
}

/** 2.6 ExternalUrl (T4): `https:` only, host present, no userinfo, no IP literal, port absent or 443, max 2,048. */
export const ExternalUrl = tag(
  z
    .string()
    .check(z.overwrite((s) => s.trim()))
    .refine(isExternalHttpsUrl, { message: 'Must be an absolute https URL' }),
  { class: 'T4', max: 2048 },
);
export type ExternalUrl = z.infer<typeof ExternalUrl>;

/** 2.16 PhoneE164: stored `^\+[1-9]\d{7,14}$`. */
export const PhoneE164 = tag(z.string().regex(/^\+[1-9]\d{7,14}$/, 'Must be an E.164 number'), { class: 'S-PHONE' });

/** 2.17 Email: single address, no display name, no query characters, domain lower-cased, at most 254 characters. */
export const Email = tag(
  z
    .string()
    .check(
      z.overwrite((s) => {
        const t = s.trim();
        const at = t.lastIndexOf('@');
        return at < 0 ? t : t.slice(0, at + 1) + t.slice(at + 1).toLowerCase();
      }),
    )
    .refine((s) => s.length <= 254 && /^[^\s@<>?&,;"]+@[^\s@<>?&,;"]+\.[^\s@<>?&,;"]+$/.test(s), {
      message: 'Must be a single plain email address',
    }),
  { class: 'S-EMAIL', max: 254 },
);

/** 2.18 DateOnly: ISO 8601 `YYYY-MM-DD`, a real calendar date. */
export const DateOnly = tag(
  z.string().refine((s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return false;
    const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return d.toISOString().slice(0, 10) === s;
  }, 'Must be a YYYY-MM-DD date'),
  { class: 'S-DATE' },
);

/** 2.18 Timestamp: UTC ISO 8601 timestamp. */
export const Timestamp = tag(z.iso.datetime(), { class: 'S-DATE' });

// ---------------------------------------------------------------------------------------------------------------------
// Vocabularies (closed enums)
// ---------------------------------------------------------------------------------------------------------------------

/** ADR-0017 part F / variants.md section 1 (final names). `transition.shutter` is gone: it is upcast to `entrance.hang`. */
export const MOTION_VARIANTS = [
  'none',
  'reveal.fade',
  'reveal.exposure',
  'reveal.stagger',
  'drift.depth',
  'entrance.hang',
  'signature.stage',
] as const;
export type MotionVariant = (typeof MOTION_VARIANTS)[number];

/** ADR-0017 part F / content model 14.4. `surface.paper` is gone: it is upcast to `surface.wall`. */
export const THEME_OPTIONS = ['surface.wall', 'surface.smoke', 'surface.ink'] as const;
export type ThemeOption = (typeof THEME_OPTIONS)[number];

/** `salon.stone` and `neel` are owner options pending a decision (ADR-0017 part F); both stay until the owner declines. */
export const PALETTES = ['salon', 'salon.stone'] as const;
export const ACCENTS = ['sindoor', 'neel'] as const;
export const GRAIN_OPTIONS = ['off', 'subtle'] as const;

/** `tray` is reserved for fallback A and disabled: it fails validation until a superseding ADR enables it. */
export const CONCEPTS = ['easel'] as const;

export const BREAKPOINTS = ['mobile', 'tablet', 'desktop'] as const;
export const ASPECTS = ['1:1', '4:5', '3:4', '2:3', '3:2', '4:3', '16:9', '9:16', '21:9'] as const;
export const PAGE_KINDS = ['home', 'work', 'films', 'about', 'services', 'contact', 'privacy', 'copyright', 'not_found'] as const;
export const CTA_ACTIONS = ['whatsapp', 'call', 'email', 'inquiry', 'link'] as const;
export const CONTACT_CHANNELS = ['whatsapp', 'call', 'inquiry', 'email'] as const;

/**
 * Document kinds a section may live in (content model 4.3: H, W, F, A, S, C, L, X, P, K).
 * `legal` covers the privacy and copyright pages.
 */
export const DOC_KINDS = ['home', 'work', 'films', 'about', 'services', 'contact', 'legal', 'not_found', 'project', 'collection'] as const;
export type DocKind = (typeof DOC_KINDS)[number];

export function docKindOfPage(kind: (typeof PAGE_KINDS)[number]): DocKind {
  return kind === 'privacy' || kind === 'copyright' ? 'legal' : kind;
}

export const PageKind = z.enum(PAGE_KINDS);

// ---------------------------------------------------------------------------------------------------------------------
// References, media, links (2.7 to 2.15)
// ---------------------------------------------------------------------------------------------------------------------

/** 2.7 InternalRef: entity references only. Nothing stores a free path to our own site (DR-3, C-A-0010-4). */
export const InternalRef = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('page'), page: PageKind }),
  z.strictObject({ kind: z.literal('project'), id: Id }),
  z.strictObject({ kind: z.literal('collection'), id: Id }),
  z.strictObject({ kind: z.literal('anchor'), page: PageKind, anchor: slug(40) }),
]);
export type InternalRef = z.infer<typeof InternalRef>;

/** 2.8 LinkTarget. */
export const LinkTarget = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('internal'), ref: InternalRef }),
  z.strictObject({ type: z.literal('external'), url: ExternalUrl }),
]);
export type LinkTarget = z.infer<typeof LinkTarget>;

export const Breakpoint = z.enum(BREAKPOINTS);
export const Aspect = z.enum(ASPECTS);

/** 2.12 Crop. */
export const Crop = z.strictObject({
  aspect: Aspect.nullable(),
  focal: z.strictObject({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }),
});

/** 2.10 MediaRef: per-use overrides; empty means "use the asset's value". */
export const MediaRef = z.strictObject({
  mediaId: Id,
  alt_override: plainLine(250).optional(),
  caption_override: plainLine(300).optional(),
  crop_override: z.partialRecord(Breakpoint, Crop).optional(),
});
export type MediaRef = z.infer<typeof MediaRef>;

/** 2.9 Provenance. */
export const Provenance = z.strictObject({
  is_placeholder: z.boolean(),
  licence: z
    .strictObject({
      source_url: ExternalUrl,
      licence_name: plainLine(120),
      licence_url: ExternalUrl.optional(),
      attribution: plainLine(200).optional(),
    })
    .optional(),
});
export type Provenance = z.infer<typeof Provenance>;

/** 2.14 CTA: contact actions resolve from site settings (DR-8); `link` is required only when `action = 'link'`. */
export const CTA = z
  .strictObject({
    label: plainLine(40),
    action: z.enum(CTA_ACTIONS),
    link: LinkTarget.optional(),
  })
  .refine((c) => (c.action === 'link') === (c.link !== undefined), {
    message: '`link` is required when action is "link" and not allowed otherwise',
    path: ['link'],
  });
export type CTA = z.infer<typeof CTA>;

/** 2.15 Seo. The canonical URL is computed, never editable. */
export const Seo = z.strictObject({
  title: plainLine(70).optional(),
  description: plainLine(160).optional(),
  og_media: MediaRef.optional(),
  noindex: z.boolean().optional(),
});

// ---------------------------------------------------------------------------------------------------------------------
// Rich text (T3; content model 6.2)
// ---------------------------------------------------------------------------------------------------------------------

const textNode = z.strictObject({
  t: z.literal('text'),
  v: tag(
    z
      .string()
      .check(z.overwrite(normalisePlainLine))
      .refine((s) => codePointLength(s) <= 2000, { message: 'Must be at most 2000 characters' }),
    { class: 'T3', max: 2000 },
  ),
  marks: z.array(z.enum(['b', 'i'])).max(2).optional(),
});

const richHref = tag(
  z
    .string()
    .check(z.overwrite((s) => s.trim()))
    .refine(
      (s) =>
        isExternalHttpsUrl(s) ||
        /^mailto:[^\s@<>?&,;"]+@[^\s@<>?&,;"]+\.[^\s@<>?&,;"]+$/.test(s) ||
        /^tel:\+[0-9]{4,15}$/.test(s) ||
        /^https:\/\/wa\.me\/[0-9]{4,15}(?:\?text=[^\s]*)?$/.test(s),
      { message: 'Link scheme or host is not on the allowlist' },
    ),
  { class: 'T4', max: 2048 },
);

const inline = z.discriminatedUnion('t', [
  textNode,
  z.strictObject({ t: z.literal('link'), href: richHref, c: z.array(textNode).max(20) }),
  z.strictObject({ t: z.literal('ilink'), ref: InternalRef, c: z.array(textNode).max(20) }),
  z.strictObject({ t: z.literal('br') }),
]);

const block = z.discriminatedUnion('t', [
  z.strictObject({ t: z.literal('p'), c: z.array(inline).max(100) }),
  z.strictObject({ t: z.literal('h'), level: z.literal([2, 3]), c: z.array(inline).max(100) }),
  z.strictObject({ t: z.literal('ul'), items: z.array(z.array(inline).max(100)).max(50) }),
  z.strictObject({ t: z.literal('ol'), items: z.array(z.array(inline).max(100)).max(50) }),
  z.strictObject({ t: z.literal('quote'), c: z.array(inline).max(100) }),
]);

type RichInline = z.infer<typeof inline>;

function inlineChars(nodes: readonly RichInline[]): number {
  let n = 0;
  for (const node of nodes) {
    if (node.t === 'text') n += codePointLength(node.v);
    else if (node.t === 'link' || node.t === 'ilink') for (const c of node.c) n += codePointLength(c.v);
  }
  return n;
}

/** 2.5 RichText(limits): JSON AST of 6.2 with per-field limits on blocks and total characters. */
export function richText(limits: { maxBlocks: number; maxChars: number }) {
  return z
    .array(block)
    .max(limits.maxBlocks)
    .refine(
      (blocks) =>
        blocks.reduce((sum, b) => sum + (b.t === 'ul' || b.t === 'ol' ? b.items.reduce((s, it) => s + inlineChars(it), 0) : inlineChars(b.c)), 0) <=
        limits.maxChars,
      { message: `Rich text must be at most ${limits.maxChars} characters` },
    );
}

// ---------------------------------------------------------------------------------------------------------------------
// Project fields: chapters (UD-004 F1) and catalogue_no (PD-007)
// ---------------------------------------------------------------------------------------------------------------------

export const MAX_CHAPTERS = 12;

/** UD-004 F1: label is free text (T1, 1 to 40 characters). Haldi, Mehendi and the rest are UI suggestions, never an enum. */
export const Chapter = z.strictObject({
  id: Id,
  label: plainLine(40, 1),
  anchor: slug(40),
});
export type Chapter = z.infer<typeof Chapter>;

export const Chapters = z
  .array(Chapter)
  .max(MAX_CHAPTERS)
  .superRefine((chapters, ctx) => {
    const ids = new Set<string>();
    const anchors = new Set<string>();
    chapters.forEach((c, i) => {
      if (ids.has(c.id)) ctx.addIssue({ code: 'custom', message: 'Duplicate chapter id', path: [i, 'id'] });
      if (anchors.has(c.anchor)) ctx.addIssue({ code: 'custom', message: 'Chapter anchors must be unique per project', path: [i, 'anchor'] });
      ids.add(c.id);
      anchors.add(c.anchor);
    });
  });

export const CHAPTER_NAV = ['auto', 'off'] as const;
export const ChapterNav = z.enum(CHAPTER_NAV);

/**
 * PD-007: `catalogue_no` is system-assigned in the transaction of the project's first publish (high-water mark + 1), kept
 * on republish, unpublish, rollback and restore, never edited and never reused (not freed by deletion). It is a read-only
 * system field: it is absent from the owner-editable project schema and present on the published/live project.
 */
export const CatalogueNo = z.number().int().positive();

// ---------------------------------------------------------------------------------------------------------------------
// Site settings (content model 3.11; theme bound by ADR-0017 part F; watermark by UD-004 F5)
// ---------------------------------------------------------------------------------------------------------------------

/** UD-004 F5: the only owner-editable watermark parameters. No size, opacity, text or artwork field exists. */
export const WATERMARK_POSITIONS = ['bottom-right', 'bottom-left'] as const;
export const Watermark = z.strictObject({
  enabled: z.boolean().default(false),
  position: z.enum(WATERMARK_POSITIONS).default('bottom-right'),
});
export type Watermark = z.infer<typeof Watermark>;

/** A missing `palette` or `accent` reads as `salon` / `sindoor` (ADR-0017 part F). */
export const SiteTheme = z.strictObject({
  palette: z.enum(PALETTES).default('salon'),
  accent: z.enum(ACCENTS).default('sindoor'),
  grain: z.enum(GRAIN_OPTIONS).default('off'),
  signature_experience_enabled: z.boolean().default(true),
});

export const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'youtube',
  'vimeo',
  'x',
  'linkedin',
  'behance',
  'pinterest',
  'threads',
  'other',
] as const;

const PLATFORM_HOSTS: Record<string, readonly string[]> = {
  instagram: ['instagram.com'],
  facebook: ['facebook.com'],
  youtube: ['youtube.com'],
  vimeo: ['vimeo.com'],
  x: ['x.com'],
  linkedin: ['linkedin.com'],
  behance: ['behance.net'],
  pinterest: ['pinterest.com', 'in.pinterest.com'],
  threads: ['threads.net'],
};

const SocialLink = z
  .strictObject({
    platform: z.enum(SOCIAL_PLATFORMS),
    url: ExternalUrl,
    label: plainLine(40).optional(),
  })
  .superRefine((link, ctx) => {
    const hosts = PLATFORM_HOSTS[link.platform];
    if (!hosts || !isExternalHttpsUrl(link.url)) return;
    const host = new URL(link.url).hostname.replace(/^www\./, '');
    if (!hosts.includes(host)) ctx.addIssue({ code: 'custom', message: `URL host does not match ${link.platform}`, path: ['url'] });
  });

const NavItem = z.strictObject({ label: plainLine(30, 1), target: InternalRef });

const ChannelOrder = z
  .array(z.enum(CONTACT_CHANNELS))
  .length(CONTACT_CHANNELS.length)
  .refine((order) => new Set(order).size === CONTACT_CHANNELS.length, { message: 'Must be a permutation of the four channels' });

export const SiteSettings = z.strictObject({
  // Brand
  business_name: plainLine(80),
  wordmark_text: plainLine(40),
  logo: MediaRef.optional(),
  favicon: MediaRef.optional(),
  // Contact (single source, DR-8). Absent means "PLACEHOLDER, owner to supply".
  whatsapp: PhoneE164.optional(),
  phone: PhoneE164.optional(),
  email: Email.optional(),
  call_hours: plainLine(80).optional(),
  region_served: plainLine(120).optional(),
  response_time_note: plainLine(160).optional(),
  channel_order: ChannelOrder.default(['whatsapp', 'call', 'inquiry', 'email']),
  whatsapp_prefill_template: refineKeepClass(
    plainLine(200),
    (s) => !/[{}]/.test(s.replaceAll('{page_title}', '')),
    'The only token allowed is {page_title}',
  ).optional(),
  // Social
  social_links: z.array(SocialLink).max(10).default([]),
  // Navigation
  primary_nav: z.array(NavItem).min(1).max(7),
  footer_nav: z.array(NavItem).max(12).default([]),
  show_social_in_menu: z.boolean().default(true),
  // SEO defaults
  title_template: refineKeepClass(plainLine(70), (s) => s.split('%s').length === 2, 'Must contain exactly one %s'),
  default_description: plainLine(160).optional(),
  default_og_media: MediaRef.optional(),
  organization: z.strictObject({ type: z.enum(['ProfessionalService', 'LocalBusiness']), area_served: plainLine(120) }).optional(),
  // Theme (ADR-0017 part F)
  theme: SiteTheme.default({ palette: 'salon', accent: 'sindoor', grain: 'off', signature_experience_enabled: true }),
  // Legal and footer
  copyright_holder: plainLine(120).optional(),
  copyright_year_start: z.number().int().min(1990).max(2200).optional(),
  footer_note: plainLine(200).optional(),
  // UD-004 F5
  watermark: Watermark.default({ enabled: false, position: 'bottom-right' }),
  provenance: Provenance,
});
export type SiteSettings = z.infer<typeof SiteSettings>;
