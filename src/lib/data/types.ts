/**
 * Data-layer contract (S2-007, content model 5.3 and 10).
 *
 * `LiveSnapshot` is the only thing renderers and routes consume. It is produced by the static seed adapter
 * (`src/lib/data/static/`) in S2 to S4 and by the Neon adapter in S6 with no change on the consuming side (ADMIN section 6).
 *
 * BOUNDARY: this module must not import `src/content/**` or `src/lib/data/static/**` (a unit test walks the import graph).
 * It imports only the registry, so a renderer that imports `LiveSnapshot` cannot reach the seed documents through it.
 * Server/build-side only (Zod).
 */
import { z } from 'zod';
import {
  Id,
  MediaRef,
  PageKind,
  Provenance,
  RouteSlug,
  Seo,
  SiteSettings,
  Slug,
  Timestamp,
  docKindOfPage,
  plainBlock,
  plainLine,
  richText,
} from '../content/types';
import { ProjectEditorSchema, ProjectLiveSchema, sectionListIssues } from '../../sections/definitions/documents';
import { sectionInstanceSchema } from '../../sections/definitions/registry';

export const SNAPSHOT_SCHEMA = 'ubstudio.snapshot/v1' as const;

/** PR-16: a snapshot's JSON is at most 512 KB (bytes, UTF-8). */
export const MAX_SNAPSHOT_BYTES = 512 * 1024;

// ---------------------------------------------------------------------------------------------------------------------
// Draft-shape documents (what `src/content` exports; the CMS stores the same shapes as drafts)
// ---------------------------------------------------------------------------------------------------------------------

const FocalPoint = z.strictObject({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });

/**
 * A media asset in draft shape (content model 3.1, image subset used by the seed). `seed_key` names the entry of the S2-006
 * rendition manifest that holds the encoded files; the Neon adapter replaces it with `renditions` rows.
 */
export const MediaAssetDraft = z.strictObject({
  id: Id,
  kind: z.literal('image'),
  status: z.enum(['uploading', 'processing', 'ready', 'failed', 'archived']),
  seed_key: z.string().min(1).max(80),
  alt_text: plainLine(250),
  caption: plainLine(300).optional(),
  credit: plainLine(120).optional(),
  focal_point: FocalPoint,
  provenance: Provenance,
});
export type MediaAssetDraft = z.infer<typeof MediaAssetDraft>;

/** Content model 3.2. */
export const CategoryDoc = z.strictObject({
  id: Id,
  name: plainLine(60, 1),
  slug: RouteSlug,
  description: plainBlock(300, 4).optional(),
  position: z.number().int().min(0),
  provenance: Provenance,
});
export type CategoryDoc = z.infer<typeof CategoryDoc>;

const PAGE_MAX_SECTIONS = 30;
const COLLECTION_MAX_SECTIONS = 20;

/** Content model 3.6. `sections` are draft-validated against the registry and the document kind. */
export const PageDoc = z
  .strictObject({
    id: Id,
    kind: PageKind,
    title: plainLine(80),
    sections: z.array(sectionInstanceSchema).max(PAGE_MAX_SECTIONS),
    seo: Seo.optional(),
    provenance: Provenance,
  })
  .superRefine((page, ctx) => {
    for (const issue of sectionListIssues(docKindOfPage(page.kind), page.sections)) {
      ctx.addIssue({ code: 'custom', message: issue.message, path: ['sections', issue.index] });
    }
  });
export type PageDoc = z.infer<typeof PageDoc>;

/** Content model 3.5. */
export const CollectionDoc = z
  .strictObject({
    id: Id,
    category_id: Id,
    title_override: plainLine(80).optional(),
    intro: richText({ maxBlocks: 6, maxChars: 1200 }).optional(),
    cover: MediaRef.optional(),
    project_order: z.array(Id).max(200).default([]),
    body: z.array(sectionInstanceSchema).max(COLLECTION_MAX_SECTIONS),
    seo: Seo.optional(),
    provenance: Provenance,
  })
  .superRefine((collection, ctx) => {
    for (const issue of sectionListIssues('collection', collection.body)) {
      ctx.addIssue({ code: 'custom', message: issue.message, path: ['body', issue.index] });
    }
  });
export type CollectionDoc = z.infer<typeof CollectionDoc>;

export { ProjectEditorSchema, ProjectLiveSchema, SiteSettings };
export type ProjectDraft = z.infer<typeof ProjectEditorSchema>;
export type ProjectLive = z.infer<typeof ProjectLiveSchema>;
export type SiteSettingsDoc = z.infer<typeof SiteSettings>;

// ---------------------------------------------------------------------------------------------------------------------
// LiveSnapshot (content model 5.3)
// ---------------------------------------------------------------------------------------------------------------------

const Rendition = z.strictObject({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
  path: z.string().regex(/^\/media-seed\/[a-z0-9-]+\/[a-z0-9.-]+$/, 'Must be a seed rendition path'),
});
export type Rendition = z.infer<typeof Rendition>;

const RenditionSet = z.strictObject({ avif: z.array(Rendition).min(1), webp: z.array(Rendition).min(1), og: Rendition });

/** The media record a renderer needs, resolved at publish (alt override is applied per use at render). */
export const ResolvedMedia = z.strictObject({
  id: Id,
  kind: z.literal('image'),
  alt_text: plainLine(250),
  caption: plainLine(300).optional(),
  credit: plainLine(120).optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  focal_point: FocalPoint,
  dominant_color: z.string().regex(/^#[0-9a-f]{6}$/),
  lqip: z.string().regex(/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/).max(300),
  renditions: z.strictObject({
    avif: z.array(Rendition).min(1),
    webp: z.array(Rendition).min(1),
    og: Rendition,
    /** UD-004 F5: the `wm-` set. Absent until S3-017 produces it; PR-18 requires it when the watermark is enabled. */
    wm: RenditionSet.optional(),
  }),
  provenance: Provenance,
});
export type ResolvedMedia = z.infer<typeof ResolvedMedia>;

export const SnapshotRef = z.strictObject({ kind: z.enum(['page', 'project', 'collection']), id: z.string().min(1).max(64) });
export type SnapshotRef = z.infer<typeof SnapshotRef>;

const snapshotBase = {
  schema: z.literal(SNAPSHOT_SCHEMA),
  docId: Id,
  versionId: Id,
  versionNo: z.number().int().min(1),
  publishedAt: Timestamp,
  media: z.record(Id, ResolvedMedia),
  taxonomy: z.record(Id, z.strictObject({ name: plainLine(60), slug: Slug })),
  refs: z.array(SnapshotRef),
};

export const LiveSnapshot = z.discriminatedUnion('docType', [
  z.strictObject({ ...snapshotBase, docType: z.literal('page'), route: z.strictObject({ kind: PageKind }), data: PageDoc }),
  z.strictObject({ ...snapshotBase, docType: z.literal('project'), route: z.strictObject({ slug: RouteSlug }), data: ProjectLiveSchema }),
  z.strictObject({ ...snapshotBase, docType: z.literal('collection'), route: z.strictObject({ slug: RouteSlug }), data: CollectionDoc }),
  z.strictObject({ ...snapshotBase, docType: z.literal('site'), route: z.strictObject({ singleton: z.literal('site') }), data: SiteSettings }),
]);
export type LiveSnapshot = z.infer<typeof LiveSnapshot>;
export type LiveSnapshotOf<D extends LiveSnapshot['docType']> = Extract<LiveSnapshot, { docType: D }>;

/**
 * What every content adapter returns. The static adapter builds it from `src/content`; the Neon adapter (S6-006) reads it
 * from `live_snapshots`. Renderers and routes depend on this interface and on `LiveSnapshot`, nothing else.
 */
export interface ContentSource {
  /** Every live document, in stable order: site, pages (kind order), collections, projects (catalogue order). */
  snapshots(): readonly LiveSnapshot[];
}

// ---------------------------------------------------------------------------------------------------------------------
// Seed documents (the shape `src/content` exports; validated and converted by `src/lib/data/static`)
// ---------------------------------------------------------------------------------------------------------------------

/** Lifecycle of a seed document: only `published` documents become snapshots (draft_only never does). */
export type SeedStatus = 'published' | 'draft_only';

export interface SeedEntry<T> {
  readonly status: SeedStatus;
  /** UTC ISO timestamp of the (single) seed publish; required when `published`. Orders catalogue numbers. */
  readonly published_at?: string;
  readonly doc: T;
}

export interface SeedProjectEntry extends SeedEntry<z.input<typeof ProjectEditorSchema>> {
  /**
   * PD-007: system-assigned at first publish, in first-publish order from 1. Present on every `published` project, absent on
   * a never-published one. Stored in the seed like the CMS stores its high-water mark; a test pins the golden mapping.
   */
  readonly catalogue_no?: number;
}

export interface SeedDocuments {
  readonly media: readonly z.input<typeof MediaAssetDraft>[];
  readonly categories: readonly z.input<typeof CategoryDoc>[];
  readonly site: SeedEntry<z.input<typeof SiteSettings>>;
  readonly pages: readonly SeedEntry<z.input<typeof PageDoc>>[];
  readonly collections: readonly SeedEntry<z.input<typeof CollectionDoc>>[];
  readonly projects: readonly SeedProjectEntry[];
}
