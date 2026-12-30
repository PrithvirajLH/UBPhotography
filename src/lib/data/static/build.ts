/**
 * Seed build (S2-007, content model section 10): validate the draft-shaped seed documents with the registry schemas and the
 * publish rules PR-01..PR-18, then convert them to `LiveSnapshot[]`. A violation throws `SeedValidationError`; there is no
 * partial output. Build-time only: nothing here runs in the browser and nothing fetches at runtime.
 */
import type { z } from 'zod';
import manifestJson from '../../media/seed-manifest.json';
import { PAGE_KINDS } from '../../content/refs';
import { CategoryDoc, CollectionDoc, LiveSnapshot, MAX_SNAPSHOT_BYTES, MediaAssetDraft, PageDoc, ProjectEditorSchema, ProjectLiveSchema, ResolvedMedia, SNAPSHOT_SCHEMA, SiteSettings } from '../types';
import type { ProjectDraft, SeedDocuments, SeedStatus } from '../types';
import { collectionIssues, catalogueIssues, pageIssues, projectIssues, siteIssues, slugIssues, type Manifest, type RuleContext, type RuleIssue } from './rules';
import { collectDocRefs, collectMediaIds, visibleSections } from './walk';
import { seedId } from '../../../content/ids';
import { seedVersionId } from './ids';

export interface BuildOptions {
  /** Override the rendition manifest (tests use this to prove PR-02 / PR-18). Defaults to the S2-006 manifest. */
  readonly manifest?: Manifest;
  /** PR-16 limit in bytes. Defaults to 512 KB; a test lowers it to prove the rule can fail. */
  readonly maxSnapshotBytes?: number;
}

export interface BuildResult {
  readonly snapshots: readonly LiveSnapshot[];
  /** Non-blocking findings (PR-08 warnings). */
  readonly warnings: readonly RuleIssue[];
  /** PR-09: every document, media asset and setting that is placeholder content (listed in the publish dialog). */
  readonly placeholders: readonly string[];
}

export class SeedValidationError extends Error {
  readonly issues: readonly RuleIssue[];
  constructor(issues: readonly RuleIssue[]) {
    const errors = issues.filter((i) => i.severity === 'error');
    super(`Seed validation failed (${errors.length}):\n${errors.slice(0, 20).map((i) => `  [${i.rule}] ${i.doc}: ${i.message}`).join('\n')}`);
    this.name = 'SeedValidationError';
    this.issues = errors;
  }
}

const defaultManifest = manifestJson as unknown as Manifest;

type ManifestEntry = Manifest['images'][string] & {
  width: number;
  height: number;
  dominantColor: string;
  placeholder: string;
  renditions: { avif: z.input<typeof ResolvedMedia>['renditions']['avif']; webp: z.input<typeof ResolvedMedia>['renditions']['webp'] };
  og: z.input<typeof ResolvedMedia>['renditions']['og'];
  wm?: z.input<typeof ResolvedMedia>['renditions']['wm'];
};

function zodIssues(doc: string, error: z.ZodError): RuleIssue[] {
  return error.issues.map((i) => ({ rule: 'SEED' as const, severity: 'error' as const, doc, message: `${i.path.join('.') || '(root)'}: ${i.message}` }));
}

function parseWith<S extends z.ZodType>(schema: S, value: unknown, doc: string, issues: RuleIssue[]): z.output<S> | undefined {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  issues.push(...zodIssues(doc, r.error));
  return undefined;
}

const byteLength = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;

function resolveMedia(asset: z.output<typeof MediaAssetDraft>, manifest: Manifest): z.input<typeof ResolvedMedia> | undefined {
  const m = manifest.images[asset.seed_key] as ManifestEntry | undefined;
  if (!m) return undefined;
  return {
    id: asset.id,
    kind: 'image',
    alt_text: asset.alt_text,
    ...(asset.caption !== undefined ? { caption: asset.caption } : {}),
    ...(asset.credit !== undefined ? { credit: asset.credit } : {}),
    width: m.width,
    height: m.height,
    focal_point: asset.focal_point,
    dominant_color: m.dominantColor.toLowerCase(),
    lqip: m.placeholder,
    renditions: { avif: m.renditions.avif, webp: m.renditions.webp, og: m.og, ...(m.wm ? { wm: m.wm } : {}) },
    provenance: asset.provenance,
  };
}

/** The document as a renderer sees it: hidden sections removed (kept in the draft and snapshot, never rendered). */
function visibleView(doc: unknown): unknown {
  if (typeof doc !== 'object' || doc === null) return doc;
  const copy: Record<string, unknown> = { ...(doc as Record<string, unknown>) };
  for (const key of ['sections', 'body']) {
    const list = copy[key];
    if (Array.isArray(list)) copy[key] = visibleSections(list as { hidden: boolean }[]);
  }
  return copy;
}

function snapshotRefs(doc: unknown): { kind: 'page' | 'project' | 'collection'; id: string }[] {
  const seen = new Set<string>();
  const out: { kind: 'page' | 'project' | 'collection'; id: string }[] = [];
  for (const r of collectDocRefs(visibleView(doc))) {
    const key = `${r.kind}:${r.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(r);
    }
  }
  return out.sort((a, b) => (a.kind + a.id).localeCompare(b.kind + b.id));
}

export function buildSnapshots(docs: SeedDocuments, options: BuildOptions = {}): BuildResult {
  const manifest = options.manifest ?? defaultManifest;
  const maxBytes = options.maxSnapshotBytes ?? MAX_SNAPSHOT_BYTES;
  const issues: RuleIssue[] = [];

  // 1. Draft validation (DR-6): every document against the registry and entity schemas.
  const media = docs.media.map((m, i) => parseWith(MediaAssetDraft, m, `media:${i}`, issues)).filter((m): m is z.output<typeof MediaAssetDraft> => !!m);
  const categories = docs.categories.map((c, i) => parseWith(CategoryDoc, c, `category:${i}`, issues)).filter((c): c is z.output<typeof CategoryDoc> => !!c);
  const siteDoc = parseWith(SiteSettings, docs.site.doc, 'site', issues);
  const pages = docs.pages.map((e) => ({ e, doc: parseWith(PageDoc, e.doc, `page:${(e.doc as { kind?: string }).kind}`, issues) }));
  const collections = docs.collections.map((e, i) => ({ e, doc: parseWith(CollectionDoc, e.doc, `collection:${i}`, issues) }));
  const projects = docs.projects.map((e) => ({ e, doc: parseWith(ProjectEditorSchema, e.doc, `project:${(e.doc as { slug?: string }).slug}`, issues) }));
  if (issues.length > 0 || !siteDoc) throw new SeedValidationError(issues);

  // Structural seed rules.
  const kinds = pages.map((p) => p.doc!.kind);
  for (const kind of PAGE_KINDS) if (kinds.filter((k) => k === kind).length !== 1) issues.push({ rule: 'SEED', severity: 'error', doc: `page:${kind}`, message: 'exactly one page of each kind is required' });
  for (const entry of [docs.site, ...docs.pages, ...docs.collections, ...docs.projects] as { status: SeedStatus; published_at?: string }[]) {
    if (entry.status === 'published' && !entry.published_at) issues.push({ rule: 'SEED', severity: 'error', doc: 'seed', message: 'a published entry needs published_at' });
  }
  const ids = [...media.map((m) => m.id), ...categories.map((c) => c.id), ...pages.map((p) => p.doc!.id), ...collections.map((c) => c.doc!.id), ...projects.map((p) => p.doc!.id)];
  if (new Set(ids).size !== ids.length) issues.push({ rule: 'SEED', severity: 'error', doc: 'seed', message: 'duplicate document id' });
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const collectionCategory = new Set<string>();
  for (const c of collections) {
    if (collectionCategory.has(c.doc!.category_id)) issues.push({ rule: 'SEED', severity: 'error', doc: 'seed', message: 'one collection per category' });
    collectionCategory.add(c.doc!.category_id);
  }

  // 2. Publish rules over the published documents.
  const livePages = pages.filter((p) => p.e.status === 'published');
  const liveCollections = collections.filter((c) => c.e.status === 'published');
  const liveProjects = projects.filter((p) => p.e.status === 'published');
  const ctx: RuleContext = {
    media: new Map(media.map((m) => [m.id, m])),
    manifest,
    categories: categoryById,
    liveProjectIds: new Set(liveProjects.map((p) => p.doc!.id)),
    liveCollectionIds: new Set(liveCollections.map((c) => c.doc!.id)),
    site: siteDoc,
  };
  for (const p of livePages) issues.push(...pageIssues(p.doc!, ctx));
  for (const c of liveCollections) issues.push(...collectionIssues(c.doc!, categoryById.get(c.doc!.category_id)?.slug ?? c.doc!.id, ctx));
  for (const p of liveProjects) issues.push(...projectIssues(p.doc!, ctx));
  issues.push(...slugIssues(liveProjects.map((p) => p.doc!), categories));
  issues.push(...catalogueIssues(projects.map((p) => ({ status: p.e.status, ...(p.e.published_at ? { published_at: p.e.published_at } : {}), ...(p.e.catalogue_no !== undefined ? { catalogue_no: p.e.catalogue_no } : {}), slug: p.doc!.slug }))));

  // 3. Convert to LiveSnapshot[] (site, pages in kind order, collections, projects in catalogue order).
  const snapshots: LiveSnapshot[] = [];
  const liveMediaIds = new Set<string>();
  const taxonomyOf = (ids: readonly string[]) =>
    Object.fromEntries(ids.flatMap((id) => (categoryById.has(id) ? [[id, { name: categoryById.get(id)!.name, slug: categoryById.get(id)!.slug }]] : [])));
  const allCategories = taxonomyOf(categories.map((c) => c.id));

  const push = (
    docType: 'page' | 'project' | 'collection' | 'site',
    key: string,
    docId: string,
    publishedAt: string,
    route: unknown,
    data: unknown,
    taxonomy: Record<string, { name: string; slug: string }>,
  ): void => {
    const mediaIds = [...collectMediaIds(visibleView(data))];
    const resolved: Record<string, z.input<typeof ResolvedMedia>> = {};
    for (const id of mediaIds) {
      const asset = ctx.media.get(id);
      const r = asset ? resolveMedia(asset, manifest) : undefined;
      if (r) resolved[id] = r;
      liveMediaIds.add(id);
    }
    const candidate = {
      schema: SNAPSHOT_SCHEMA,
      docType,
      docId,
      versionId: seedVersionId(key),
      versionNo: 1,
      publishedAt,
      route,
      data,
      media: resolved,
      taxonomy,
      refs: snapshotRefs(data),
    };
    const parsed = LiveSnapshot.safeParse(candidate);
    if (!parsed.success) {
      issues.push(...zodIssues(key, parsed.error));
      return;
    }
    // PR-16
    const size = byteLength(parsed.data);
    if (size > maxBytes) issues.push({ rule: 'PR-16', severity: 'error', doc: key, message: `snapshot is ${size} bytes, limit ${maxBytes}` });
    snapshots.push(parsed.data);
  };

  push('site', 'site', seedId('doc/site'), docs.site.published_at ?? '', { singleton: 'site' }, siteDoc, {});
  for (const kind of PAGE_KINDS) {
    const p = livePages.find((x) => x.doc!.kind === kind);
    if (p) push('page', `page:${kind}`, p.doc!.id, p.e.published_at ?? '', { kind }, p.doc, kind === 'home' || kind === 'work' ? allCategories : {});
  }
  for (const c of [...liveCollections].sort((a, b) => (categoryById.get(a.doc!.category_id)?.position ?? 0) - (categoryById.get(b.doc!.category_id)?.position ?? 0))) {
    const cat = categoryById.get(c.doc!.category_id);
    if (cat) push('collection', `collection:${cat.slug}`, c.doc!.id, c.e.published_at ?? '', { slug: cat.slug }, c.doc, taxonomyOf([cat.id]));
  }
  for (const p of [...liveProjects].sort((a, b) => (a.e.catalogue_no ?? 0) - (b.e.catalogue_no ?? 0))) {
    const { tag_ids: _tags, client_permission_confirmed: _permission, ...publicFields } = p.doc as ProjectDraft;
    void _tags;
    void _permission;
    const live = { ...publicFields, catalogue_no: p.e.catalogue_no };
    const check = ProjectLiveSchema.safeParse(live);
    if (!check.success) {
      issues.push(...zodIssues(`project:${p.doc!.slug}`, check.error));
      continue;
    }
    push('project', `project:${p.doc!.slug}`, p.doc!.id, p.e.published_at ?? '', { slug: p.doc!.slug }, check.data, taxonomyOf(p.doc!.category_ids));
  }

  // PR-14, PR-18 (after the live media set is known) and the site logo rules.
  issues.push(...siteIssues(siteDoc, ctx, liveMediaIds));

  const errors = issues.filter((i) => i.severity === 'error');
  if (errors.length > 0) throw new SeedValidationError(issues);

  // PR-09: placeholders are allowed but listed.
  const placeholders: string[] = [];
  const literal = JSON.stringify(snapshots).split('PLACEHOLDER — owner to supply').length - 1;
  for (const s of snapshots) if ((s.data as { provenance?: { is_placeholder?: boolean } }).provenance?.is_placeholder) placeholders.push(`${s.docType}:${s.docId}`);
  for (const m of media) if (m.provenance.is_placeholder) placeholders.push(`media:${m.seed_key}`);
  if (literal > 0) placeholders.push(`${literal} brand-fact value(s) are the literal PLACEHOLDER`);

  return { snapshots, warnings: issues.filter((i) => i.severity === 'warning'), placeholders };
}
