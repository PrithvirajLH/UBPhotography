/**
 * Placeholder guard (RN-04, R-037, G-10). Every brand fact B1..B26 is bound to the seed fields it can appear in; the guard
 * reports any bound field that holds a real-looking value without an owner approval reference, and any placeholder contact
 * value that could be dialled or mailed.
 *
 * A fact becomes real only through its entry in `src/content/brand-facts.ts` (`is_placeholder: false` plus an
 * `approval_ref`), which is the S4-001 owner approval. Until then the seed field must be the literal placeholder.
 */
import { BRAND_FACTS, PLACEHOLDER_TEXT } from '../../../content';
import { PLACEHOLDER_EMAIL, PLACEHOLDER_PHONE, PLACEHOLDER_WHATSAPP, type BrandFact } from '../../../content/brand-facts';
import type { SeedDocuments } from '../types';

type Sec = { type: string; content: Record<string, unknown> };

export type BindingKind = 'text' | 'richtext' | 'phone' | 'email' | 'absent' | 'demo';

export interface BrandBinding {
  readonly fact: BrandFact['id'];
  readonly field: string;
  readonly kind: BindingKind;
  /** The seed values the fact appears in (each must follow the rule of `kind`). */
  readonly read: (docs: SeedDocuments) => readonly unknown[];
}

const site = (docs: SeedDocuments): Record<string, unknown> => docs.site.doc as unknown as Record<string, unknown>;
const sections = (docs: SeedDocuments, page: string, type: string): Sec[] =>
  docs.pages
    .filter((p) => (p.doc as { kind: string }).kind === page)
    .flatMap((p) => (p.doc as unknown as { sections: Sec[] }).sections)
    .filter((s) => s.type === type);
const field = (secs: Sec[], key: string): unknown[] => secs.map((s) => s.content[key]);

export const BRAND_BINDINGS: readonly BrandBinding[] = [
  { fact: 'B1', field: 'site.logo / favicon (styling is not seeded)', kind: 'absent', read: (d) => [site(d)['logo'], site(d)['favicon']] },
  { fact: 'B2', field: 'site.logo, site.favicon', kind: 'absent', read: (d) => [site(d)['logo'], site(d)['favicon']] },
  { fact: 'B3', field: 'about.profile.name, role_line', kind: 'text', read: (d) => [...field(sections(d, 'about', 'about.profile'), 'name'), ...field(sections(d, 'about', 'about.profile'), 'role_line')] },
  { fact: 'B4', field: 'about.profile.bio', kind: 'richtext', read: (d) => field(sections(d, 'about', 'about.profile'), 'bio') },
  { fact: 'B5', field: 'about.profile.portrait', kind: 'absent', read: (d) => field(sections(d, 'about', 'about.profile'), 'portrait') },
  { fact: 'B6', field: 'site.region_served, site.organization', kind: 'text', read: (d) => [site(d)['region_served']] },
  { fact: 'B7', field: 'site.organization (no street address field)', kind: 'absent', read: (d) => [site(d)['organization']] },
  { fact: 'B8', field: 'categories (demo labels, is_placeholder)', kind: 'demo', read: (d) => d.categories.map((c) => (c as { provenance: { is_placeholder: boolean } }).provenance.is_placeholder) },
  { fact: 'B9', field: 'services.list.items name, summary', kind: 'text', read: (d) => sections(d, 'services', 'services.list').flatMap((s) => (s.content['items'] as { name: string; summary: string }[]).flatMap((i) => [i.name, i.summary])) },
  { fact: 'B10', field: 'no price field is seeded (scanned for currency)', kind: 'absent', read: () => [] },
  { fact: 'B11', field: 'site.whatsapp', kind: 'phone', read: (d) => [site(d)['whatsapp']] },
  { fact: 'B12', field: 'site.phone, site.call_hours', kind: 'phone', read: (d) => [site(d)['phone']] },
  { fact: 'B12', field: 'site.call_hours', kind: 'text', read: (d) => [site(d)['call_hours']] },
  { fact: 'B13', field: 'site.email', kind: 'email', read: (d) => [site(d)['email']] },
  { fact: 'B14', field: 'studio_settings.notification_email (never in the seed)', kind: 'absent', read: () => [] },
  { fact: 'B15', field: 'site.response_time_note', kind: 'text', read: (d) => [site(d)['response_time_note']] },
  { fact: 'B16', field: 'site.social_links', kind: 'absent', read: (d) => [...((site(d)['social_links'] as unknown[]) ?? [])] },
  { fact: 'B17', field: 'site.whatsapp_prefill_template', kind: 'text', read: (d) => [site(d)['whatsapp_prefill_template']] },
  { fact: 'B18', field: 'projects and media (demo, is_placeholder)', kind: 'demo', read: (d) => [...d.projects.map((p) => (p.doc as { provenance: { is_placeholder: boolean } }).provenance.is_placeholder), ...d.media.map((m) => (m as { provenance: { is_placeholder: boolean } }).provenance.is_placeholder)] },
  {
    fact: 'B19',
    field: 'project.client_label, date, location_label',
    kind: 'absent',
    read: (d) => d.projects.flatMap((p) => [(p.doc as Record<string, unknown>)['client_label'], (p.doc as Record<string, unknown>)['date'], (p.doc as Record<string, unknown>)['location_label']]),
  },
  { fact: 'B20', field: 'testimonials.items', kind: 'absent', read: (d) => ['home', 'about', 'services', 'contact'].flatMap((k) => sections(d, k, 'testimonials').flatMap((s) => s.content['items'] as unknown[])) },
  { fact: 'B21', field: 'recognition.list.items', kind: 'absent', read: (d) => ['home', 'about'].flatMap((k) => sections(d, k, 'recognition.list').flatMap((s) => s.content['items'] as unknown[])) },
  { fact: 'B22', field: 'site.copyright_holder', kind: 'text', read: (d) => [site(d)['copyright_holder']] },
  { fact: 'B23', field: 'privacy legal.document.body', kind: 'richtext', read: (d) => field(sections(d, 'privacy', 'legal.document'), 'body') },
  { fact: 'B24', field: 'copyright legal.document.body', kind: 'richtext', read: (d) => field(sections(d, 'copyright', 'legal.document'), 'body') },
  { fact: 'B25', field: 'about.profile.languages', kind: 'absent', read: (d) => field(sections(d, 'about', 'about.profile'), 'languages').flatMap((l) => l as unknown[]) },
  { fact: 'B26', field: 'seo canonical / domain (never seeded)', kind: 'absent', read: (d) => [site(d)['domain'], site(d)['canonical_url']] },
];

/** The text a bound field must hold: the literal placeholder, or the approved value once approved. */
const expectedText = (fact: BrandFact | undefined): string => (fact && !fact.is_placeholder ? fact.value : PLACEHOLDER_TEXT);

function isEmpty(v: unknown): boolean {
  return v === undefined || v === null || (Array.isArray(v) && v.length === 0);
}

function richTextIs(v: unknown, text: string): boolean {
  if (!Array.isArray(v) || v.length !== 1) return false;
  const block = v[0] as { t?: string; c?: { t?: string; v?: string }[] };
  return block.t === 'p' && block.c?.length === 1 && block.c[0]?.t === 'text' && block.c[0].v === text;
}

const APPROVAL_REF = /^(UD|OD|PD)-\d{3}$/;
const CURRENCY = /(₹|\bINR\b|\bRs\.?\s?\d|\bUSD\b|\$\s?\d|€\s?\d|£\s?\d)/;

/**
 * Violations of the placeholder rules in the seed documents (empty = pass). A non-placeholder brand fact needs an approval
 * reference; a bound field must match its fact; contact placeholders must be the non-dialable constants; no currency text.
 */
export function brandFactViolations(
  docs: SeedDocuments,
  facts: readonly BrandFact[] = BRAND_FACTS,
  bindings: readonly BrandBinding[] = BRAND_BINDINGS,
): string[] {
  const out: string[] = [];
  const factById = new Map(facts.map((f) => [f.id, f]));
  for (let n = 1; n <= 26; n++) if (!factById.has(`B${n}`)) out.push(`B${n}: brand fact is not listed`);
  for (const fact of facts) {
    if (fact.is_placeholder && fact.value !== PLACEHOLDER_TEXT) out.push(`${fact.id}: is_placeholder is true but the value is not the literal placeholder`);
    if (!fact.is_placeholder && !(fact.approval_ref && APPROVAL_REF.test(fact.approval_ref))) out.push(`${fact.id}: a non-placeholder value needs an owner approval reference`);
  }
  for (const b of bindings) {
    const fact = factById.get(b.fact);
    const approved = !!fact && !fact.is_placeholder;
    for (const v of b.read(docs)) {
      switch (b.kind) {
        case 'text':
          if (v !== expectedText(fact)) out.push(`${b.fact} ${b.field}: holds a non-placeholder value without an owner approval reference`);
          break;
        case 'richtext':
          if (!richTextIs(v, expectedText(fact))) out.push(`${b.fact} ${b.field}: holds a non-placeholder value without an owner approval reference`);
          break;
        case 'phone':
          if (!approved && v !== PLACEHOLDER_WHATSAPP && v !== PLACEHOLDER_PHONE) out.push(`${b.fact} ${b.field}: a placeholder phone must be a non-dialable placeholder constant`);
          else if (approved && v !== fact.value) out.push(`${b.fact} ${b.field}: does not match the approved value`);
          break;
        case 'email':
          if (!approved && v !== PLACEHOLDER_EMAIL) out.push(`${b.fact} ${b.field}: a placeholder email must be the reserved .invalid constant`);
          else if (approved && v !== fact.value) out.push(`${b.fact} ${b.field}: does not match the approved value`);
          break;
        case 'absent':
          if (!isEmpty(v) && !approved) out.push(`${b.fact} ${b.field}: a value is present without an owner approval reference`);
          break;
        case 'demo':
          if (v !== true && !approved) out.push(`${b.fact} ${b.field}: demo content is not labelled is_placeholder`);
          break;
      }
    }
  }
  // Every document, media asset and category must be labelled placeholder until its facts are approved (G-10).
  const flags: [string, unknown][] = [
    ['site', (docs.site.doc as { provenance?: { is_placeholder?: boolean } }).provenance?.is_placeholder],
    ...docs.pages.map((p): [string, unknown] => [`page:${(p.doc as { kind: string }).kind}`, (p.doc as { provenance?: { is_placeholder?: boolean } }).provenance?.is_placeholder]),
    ...docs.collections.map((c, i): [string, unknown] => [`collection:${i}`, (c.doc as { provenance?: { is_placeholder?: boolean } }).provenance?.is_placeholder]),
  ];
  for (const [name, flag] of flags) if (flag !== true && !BRAND_FACTS.every((f) => !f.is_placeholder)) out.push(`${name}: not labelled is_placeholder while brand facts are unapproved`);
  const currency = JSON.stringify(docs, (_k, v: unknown) => v).match(CURRENCY);
  if (currency) out.push(`B10: price-like text "${currency[0]}" found in the seed (prices are never invented)`);
  return out;
}
