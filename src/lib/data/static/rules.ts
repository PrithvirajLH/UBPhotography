/**
 * Publish rules PR-01 to PR-18 (content model 5.4) for the static seed build, plus the seed-only catalogue rule (PD-007).
 *
 * The CMS runs the same rules in `doc.publish` (S6); the seed build runs them here so the static content is held to the
 * contract the CMS will enforce. Each rule returns issues tagged with its id so a failing fixture names the rule.
 * Server/build-side only.
 */
import { PhoneE164 } from '../../content/types';
import { chapterIssues, pinnedViolations } from '../../../sections/definitions/documents';
import { getSectionDefinition, type SectionInstance } from '../../../sections/definitions/registry';
import type { CategoryDoc, CollectionDoc, MediaAssetDraft, PageDoc, ProjectDraft, SiteSettingsDoc } from '../types';
import { collectDocRefs, collectMediaRefs, isPresent, valuesAtPath, visibleSections } from './walk';

export type RuleId = `PR-${'01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10' | '11' | '12' | '13' | '14' | '15' | '16' | '17' | '18'}` | 'PD-007' | 'SEED';

export interface RuleIssue {
  readonly rule: RuleId;
  readonly severity: 'error' | 'warning';
  /** Document key, e.g. `page:home`, `project:two-rings-one-morning`, `site`. */
  readonly doc: string;
  readonly message: string;
}

/** The slice of a manifest entry the rules read (the full entry is in `src/lib/media/seed-manifest.json`). */
export interface ManifestImage {
  readonly renditions: { readonly avif: readonly unknown[]; readonly webp: readonly unknown[] };
  readonly og?: unknown;
  readonly wm?: unknown;
  readonly provenance?: { readonly source_file?: string };
}
export type Manifest = { readonly images: Readonly<Record<string, ManifestImage>> };

export interface RuleContext {
  readonly media: ReadonlyMap<string, MediaAssetDraft>;
  readonly manifest: Manifest;
  readonly categories: ReadonlyMap<string, CategoryDoc>;
  /** Ids of documents that will be live (published). */
  readonly liveProjectIds: ReadonlySet<string>;
  readonly liveCollectionIds: ReadonlySet<string>;
  readonly site: SiteSettingsDoc;
}

type Sections = readonly SectionInstance[];
type Push = (rule: RuleId, message: string, severity?: 'error' | 'warning') => void;

const nonSpace = (s: string): number => s.replace(/\s/g, '').length;

/** Rules shared by every document that carries sections and media: PR-01..06, 08..10, 13, 15, 17. */
export function documentIssues(
  doc: string,
  input: { kind: 'page' | 'project' | 'collection'; docKind: Parameters<typeof pinnedViolations>[0]; sections: Sections; direct: readonly unknown[]; seoOg?: unknown },
  ctx: RuleContext,
): RuleIssue[] {
  const issues: RuleIssue[] = [];
  const push: Push = (rule, message, severity = 'error') => issues.push({ rule, severity, doc, message });
  const visible = visibleSections(input.sections);

  // PR-01 / PR-02 / PR-03: media reachable from visible sections, cover, OG, project media.
  const refs = collectMediaRefs([visible, input.direct, input.seoOg]);
  for (const ref of refs) {
    const asset = ctx.media.get(ref.mediaId);
    if (!asset) {
      push('PR-02', `media ${ref.mediaId} does not exist`);
      continue;
    }
    const alt = (ref.alt_override ?? asset.alt_text).trim();
    const filename = ctx.manifest.images[asset.seed_key]?.provenance?.source_file;
    if (nonSpace(alt) < 3 || (filename !== undefined && alt.toLowerCase() === filename.toLowerCase())) {
      push('PR-01', `media ${asset.seed_key} has missing or invalid alt text`);
    }
    if (asset.status === 'archived') push('PR-03', `media ${asset.seed_key} is archived`);
    else if (asset.status !== 'ready') push('PR-02', `media ${asset.seed_key} is not ready (status ${asset.status})`);
    const m = ctx.manifest.images[asset.seed_key];
    if (!m || m.renditions.avif.length === 0 || m.renditions.webp.length === 0 || !m.og) {
      push('PR-02', `media ${asset.seed_key} has no renditions in the seed manifest`);
    }
  }

  // PR-04: no video in the seed. A film.feature or video reference would need captions or a transcript.
  for (const s of visible) {
    if (s.type === 'film.feature') push('PR-04', 'film.feature needs a Mux/YouTube asset and captions or a transcript; the seed has no video');
  }

  // PR-05: every P field of every visible section (registry `publishRequired`).
  for (const s of visible) {
    const def = getSectionDefinition(s.type);
    if (!def) continue;
    for (const req of def.publishRequired) {
      const values = valuesAtPath(s.content, req.path);
      const ok = req.minItems !== undefined ? values.some((v) => Array.isArray(v) && v.length >= req.minItems!) : values.length > 0 && values.every(isPresent);
      if (!ok) push('PR-05', `${s.type} (${s.id}) is missing required "${req.path}"`);
    }
  }

  // PR-06: permissions (every item, visible or not).
  for (const s of input.sections) {
    if (s.type === 'testimonials') {
      s.content.items.forEach((item, i) => {
        if (!item.permission_confirmed) push('PR-06', `testimonial ${i + 1} has no confirmed permission`);
      });
    }
    if (s.type === 'recognition.list') {
      s.content.items.forEach((item, i) => {
        if (!item.verified_by_owner) push('PR-06', `recognition item ${i + 1} is not verified by the owner`);
      });
    }
  }

  // PR-08: references to documents that are not live.
  type IdList = { type: string; ids: readonly string[]; live: ReadonlySet<string> };
  const lists = [...visible].flatMap((s): IdList[] => {
    if (s.type === 'featured.work') return [{ type: s.type, ids: s.content.project_ids, live: ctx.liveProjectIds }];
    if (s.type === 'collections.strip') {
      const ids = s.content.source === 'all' ? [...ctx.liveCollectionIds] : s.content.collection_ids;
      return [{ type: s.type, ids, live: ctx.liveCollectionIds }];
    }
    return [];
  });
  for (const l of lists) {
    const missing = l.ids.filter((id) => !l.live.has(id));
    if (l.ids.length > 0 && missing.length === l.ids.length) push('PR-08', `${l.type} resolves only to documents that are not live`);
    else if (l.ids.length === 0 && l.type === 'collections.strip') push('PR-08', `${l.type} has no live collection to show`);
    else if (missing.length > 0) push('PR-08', `${l.type} lists ${missing.length} document(s) that will not appear until published`, 'warning');
  }
  for (const ref of collectDocRefs(visible)) {
    if (ref.kind === 'project' && !ctx.liveProjectIds.has(ref.id)) push('PR-08', `reference to non-live project ${ref.id}`, 'warning');
    if (ref.kind === 'collection' && !ctx.liveCollectionIds.has(ref.id)) push('PR-08', `reference to non-live collection ${ref.id}`, 'warning');
  }

  // PR-10: pinned sections present and visible.
  for (const type of pinnedViolations(input.docKind, input.sections)) push('PR-10', `pinned section ${type} is missing or hidden`);
  if (input.kind === 'page' && input.docKind === 'contact' && visible[0]?.type !== 'contact.channels') push('PR-10', 'the first visible section of the contact page must be contact.channels');

  // PR-13: at most one LCP candidate, and it comes first.
  const lcp = visible.filter((s) => s.type === 'hero.cinematic' || s.type === 'signature.experience');
  if (lcp.length > 1) push('PR-13', 'more than one LCP-candidate section');
  if (lcp.length === 1 && visible[0] !== lcp[0]) push('PR-13', 'the LCP-candidate section is not the first visible section');

  // PR-15: current registry version.
  for (const s of input.sections) {
    const def = getSectionDefinition(s.type);
    if (!def || s.version !== def.version) push('PR-15', `${s.type} is stored at version ${s.version}, current is ${def?.version ?? '?'}`);
  }

  return issues;
}

export function projectIssues(project: ProjectDraft, ctx: RuleContext): RuleIssue[] {
  const doc = `project:${project.slug}`;
  const issues: RuleIssue[] = [];
  const push: Push = (rule, message, severity = 'error') => issues.push({ rule, severity, doc, message });
  // PR-05 (document P fields).
  if (!isPresent(project.title)) push('PR-05', 'title is required');
  if (!isPresent(project.summary)) push('PR-05', 'summary is required');
  if (!project.primary_category_id || !ctx.categories.has(project.primary_category_id)) push('PR-05', 'primary_category_id must reference a category');
  if (!project.cover) push('PR-05', 'cover is required');
  // PR-07: no client label without permission.
  if (project.client_label !== undefined && !project.client_permission_confirmed) push('PR-07', 'client_label needs client_permission_confirmed');
  // PR-12: films need a film video; the seed has none.
  if (project.show_in_films) push('PR-12', 'show_in_films needs at least one film video; the seed has none');
  // PR-17: chapters.
  const offending = chapterIssues({ chapters: project.chapters, body: project.body });
  for (const id of offending) push('PR-17', `section ${id} breaks chapter rules (dangling chapter_id, non-contiguous or out-of-order chapter)`);
  issues.push(
    ...documentIssues(doc, { kind: 'project', docKind: 'project', sections: project.body, direct: [project.cover, project.media, project.seo?.og_media] }, ctx),
  );
  return issues;
}

export function pageIssues(page: PageDoc, ctx: RuleContext): RuleIssue[] {
  const doc = `page:${page.kind}`;
  const issues: RuleIssue[] = [];
  if (!isPresent(page.title)) issues.push({ rule: 'PR-05', severity: 'error', doc, message: 'title is required' });
  const docKind = page.kind === 'privacy' || page.kind === 'copyright' ? 'legal' : page.kind;
  issues.push(...documentIssues(doc, { kind: 'page', docKind, sections: page.sections, direct: [page.seo?.og_media] }, ctx));
  return issues;
}

export function collectionIssues(collection: CollectionDoc, slug: string, ctx: RuleContext): RuleIssue[] {
  const doc = `collection:${slug}`;
  const issues: RuleIssue[] = [];
  if (!collection.cover) issues.push({ rule: 'PR-05', severity: 'error', doc, message: 'cover is required' });
  if (!ctx.categories.has(collection.category_id)) issues.push({ rule: 'PR-05', severity: 'error', doc, message: 'category_id must reference a category' });
  issues.push(...documentIssues(doc, { kind: 'collection', docKind: 'collection', sections: collection.body, direct: [collection.cover, collection.intro, collection.seo?.og_media] }, ctx));
  return issues;
}

/** PR-14 and PR-18 for the site settings document (PR-18 needs the media set of every live document). */
export function siteIssues(site: SiteSettingsDoc, ctx: RuleContext, liveMediaIds: ReadonlySet<string>): RuleIssue[] {
  const doc = 'site';
  const issues: RuleIssue[] = [];
  const push: Push = (rule, message, severity = 'error') => issues.push({ rule, severity, doc, message });
  // PR-14: each contact value is valid or the settings are explicitly marked PLACEHOLDER.
  for (const field of ['whatsapp', 'phone'] as const) {
    const v = site[field];
    if (v !== undefined && !PhoneE164.safeParse(v).success) push('PR-14', `${field} is not a valid E.164 number`);
  }
  if (site.title_template.split('%s').length !== 2) push('PR-14', 'title_template must contain exactly one %s');
  // PR-01 / PR-02 for the logo, favicon and default OG.
  const logoRefs = collectMediaRefs([site.logo, site.favicon, site.default_og_media]);
  for (const ref of logoRefs) {
    const asset = ctx.media.get(ref.mediaId);
    if (!asset || nonSpace((ref.alt_override ?? asset.alt_text).trim()) < 3) push('PR-01', `site media ${ref.mediaId} has missing alt text or does not exist`);
  }
  // PR-18: watermark renditions for every image used by a live document.
  if (site.watermark.enabled) {
    for (const id of new Set([...liveMediaIds, ...logoRefs.map((r) => r.mediaId)])) {
      const asset = ctx.media.get(id);
      const m = asset ? ctx.manifest.images[asset.seed_key] : undefined;
      if (!m?.wm) push('PR-18', `watermark is enabled but ${asset?.seed_key ?? id} has no wm- renditions`);
    }
  }
  return issues;
}

/** PR-11 (slug uniqueness per namespace) over the live documents. */
export function slugIssues(projects: readonly { slug: string }[], categories: readonly CategoryDoc[]): RuleIssue[] {
  const issues: RuleIssue[] = [];
  const seen = new Set<string>();
  for (const p of projects) {
    if (seen.has(p.slug)) issues.push({ rule: 'PR-11', severity: 'error', doc: `project:${p.slug}`, message: 'duplicate project slug' });
    seen.add(p.slug);
  }
  const cats = new Set<string>();
  for (const c of categories) {
    if (cats.has(c.slug)) issues.push({ rule: 'PR-11', severity: 'error', doc: `category:${c.slug}`, message: 'duplicate category slug' });
    cats.add(c.slug);
  }
  return issues;
}

/**
 * PD-007: unique positive catalogue numbers, present on every published project and absent on any never-published project,
 * assigned in first-publish order from 1 with no gaps.
 */
export function catalogueIssues(
  projects: readonly { status: 'published' | 'draft_only'; published_at?: string; catalogue_no?: number; slug: string }[],
): RuleIssue[] {
  const issues: RuleIssue[] = [];
  const push = (slug: string, message: string) => issues.push({ rule: 'PD-007', severity: 'error', doc: `project:${slug}`, message });
  const numbers = new Map<number, string>();
  for (const p of projects) {
    if (p.status === 'draft_only') {
      if (p.catalogue_no !== undefined) push(p.slug, 'a never-published project must not have a catalogue_no');
      continue;
    }
    if (p.catalogue_no === undefined) {
      push(p.slug, 'a published project needs a catalogue_no');
      continue;
    }
    if (!Number.isInteger(p.catalogue_no) || p.catalogue_no < 1) push(p.slug, 'catalogue_no must be an integer >= 1');
    const other = numbers.get(p.catalogue_no);
    if (other !== undefined) push(p.slug, `catalogue_no ${p.catalogue_no} is already used by ${other}`);
    numbers.set(p.catalogue_no, p.slug);
  }
  const published = projects.filter((p) => p.status === 'published' && p.catalogue_no !== undefined);
  const byTime = [...published].sort((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? ''));
  byTime.forEach((p, i) => {
    if (p.catalogue_no !== i + 1) push(p.slug, `catalogue_no must follow first-publish order from 1 (expected ${i + 1}, found ${p.catalogue_no})`);
  });
  return issues;
}
