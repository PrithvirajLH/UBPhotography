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
import { InternalRef, Id, PAGE_KINDS, PageKind, SANITISATION_CLASSES, SLUG_RE, sanitisationOf, sanitisationRegistry, slug, tag } from './refs';
import type { SanitisationClass, SanitisationMeta } from './refs';
import { richHref, strictRichText, textNode } from '../richtext/schema';
import { codePointLength, normaliseT1, normaliseT2 } from '../security/sanitise/text';
import { canonicaliseUrl, validateUrl } from '../security/sanitise/url';

export { InternalRef, Id, PAGE_KINDS, PageKind, SANITISATION_CLASSES, sanitisationOf, sanitisationRegistry, slug };
export type { SanitisationClass, SanitisationMeta };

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

/** T1 (S2-005 `normaliseT1`): NFC, controls to a space, bidi and zero-width stripped, spaces collapsed, trimmed. */
export const normalisePlainLine: (input: string) => string = normaliseT1;

/** T2 (S2-005 `normaliseT2`): as T1 but LF is kept (CRLF/CR become LF) and 3+ newlines collapse. */
export const normalisePlainBlock: (input: string) => string = normaliseT2;

export { codePointLength };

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

/** True when `value` is an absolute https URL accepted by the S2-005 allowlist (`validateUrl`, https only). */
export function isExternalHttpsUrl(value: string): boolean {
  return validateUrl(value, ['https']).ok;
}

/** 2.6 ExternalUrl (T4): validated and canonicalised by `validateUrl` / `canonicaliseUrl` (S2-005), https only, max 2,048. */
export const ExternalUrl = tag(
  z
    .string()
    .check(z.overwrite((s) => canonicaliseUrl(s)))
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

// ---------------------------------------------------------------------------------------------------------------------
// References, media, links (2.7 to 2.15)
// ---------------------------------------------------------------------------------------------------------------------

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

// The S2-005 AST strings are the only rich-text strings; record their sanitisation classes (T3 text, T4 href) once so the
// registry invariants (every string field tagged) hold. The schemas themselves are not altered.
tag(textNode.shape.v, { class: 'T3', max: 2000 });
tag(richHref, { class: 'T4', max: 2048 });

/**
 * 2.5 RichText(limits): the single bounded AST lives in `src/lib/richtext/schema.ts` (S2-005). This is a thin wrapper, so
 * the node/depth/character ceilings of `RICH_TEXT_LIMITS` apply to every registry field and field limits may only tighten them.
 */
export function richText(limits: { maxBlocks: number; maxChars: number }) {
  return strictRichText({ maxBlocks: limits.maxBlocks, maxChars: limits.maxChars });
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
