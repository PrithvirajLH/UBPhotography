/**
 * Document-level section rules and the project document schemas.
 *
 * Draft-level validation (DR-6): types, limits, enums, `allowedIn`, `maxPerDoc`, chapter_id placement. Completeness rules
 * (PR-01..PR-18) run at publish and are not enforced here, except that helpers are exported for them.
 */
import { z } from 'zod';
import {
  CatalogueNo,
  ChapterNav,
  Chapters,
  DateOnly,
  Id,
  MediaRef,
  Provenance,
  RouteSlug,
  Seo,
  plainBlock,
  plainLine,
  type DocKind,
} from '../../lib/content/types';
import { getSectionDefinition, sectionInstanceSchema, type SectionInstance } from './registry';

const MAX_SECTIONS: Record<DocKind, number> = {
  home: 30,
  work: 30,
  films: 30,
  about: 30,
  services: 30,
  contact: 30,
  legal: 30,
  not_found: 30,
  project: 40,
  collection: 20,
};

/** Rules that depend on the document kind: allowedIn, maxPerDoc, and UD-004 F1 chapter_id placement. */
export function sectionListIssues(kind: DocKind, sections: readonly SectionInstance[]): { index: number; message: string }[] {
  const issues: { index: number; message: string }[] = [];
  const counts = new Map<string, number>();
  sections.forEach((section, index) => {
    const def = getSectionDefinition(section.type);
    if (!def) {
      issues.push({ index, message: `Unknown section type ${section.type}` });
      return;
    }
    if (!def.allowedIn.includes(kind)) issues.push({ index, message: `${section.type} is not allowed in a ${kind} document` });
    const n = (counts.get(section.type) ?? 0) + 1;
    counts.set(section.type, n);
    if (def.maxPerDoc !== undefined && n > def.maxPerDoc) issues.push({ index, message: `${section.type} allows at most ${def.maxPerDoc} per document` });
    if (section.chapter_id !== undefined) {
      if (kind !== 'project') issues.push({ index, message: 'chapter_id is only valid in project documents' });
      else if (!def.chapterable) issues.push({ index, message: `${section.type} cannot belong to a chapter` });
    }
  });
  return issues;
}

/** An ordered section list for one document kind (draft-level). */
export function sectionListSchema(kind: DocKind) {
  return z
    .array(sectionInstanceSchema)
    .max(MAX_SECTIONS[kind])
    .superRefine((sections, ctx) => {
      for (const issue of sectionListIssues(kind, sections)) ctx.addIssue({ code: 'custom', message: issue.message, path: [issue.index] });
    });
}

/** DR-7: pinned types that are missing or hidden (publish-level, PR-10). Returns the offending types. */
export function pinnedViolations(kind: DocKind, sections: readonly SectionInstance[]): string[] {
  const violations: string[] = [];
  for (const type of ['work.index', 'collection.projects', 'films.index', 'about.profile', 'services.list', 'contact.channels', 'inquiry.form', 'legal.document', 'notfound.recovery'] as const) {
    const def = getSectionDefinition(type);
    if (!def?.pinnedIn?.includes(kind)) continue;
    if (!sections.some((s) => s.type === type && !s.hidden)) violations.push(type);
  }
  return violations;
}

/**
 * PR-17 (publish-level helper): every section `chapter_id` references a chapter of the same project; visible sections of
 * one chapter are contiguous; chapter groups appear in the order of the `chapters` list. Returns offending section ids.
 */
export function chapterIssues(project: { chapters: readonly { id: string }[]; body: readonly SectionInstance[] }): string[] {
  const order = new Map(project.chapters.map((c, i) => [c.id, i]));
  const offending = new Set<string>();
  let previousChapterRank = -1;
  const closed = new Set<string>();
  let open: string | undefined;
  for (const section of project.body) {
    if (section.chapter_id !== undefined && !order.has(section.chapter_id)) offending.add(section.id);
    if (section.hidden) continue;
    const chapter = section.chapter_id;
    if (chapter === open) continue;
    if (open !== undefined) closed.add(open);
    open = chapter;
    if (chapter === undefined) continue;
    if (closed.has(chapter)) offending.add(section.id);
    const rank = order.get(chapter);
    if (rank !== undefined) {
      if (rank < previousChapterRank) offending.add(section.id);
      previousChapterRank = Math.max(previousChapterRank, rank);
    }
  }
  return [...offending];
}

const projectDate = z.strictObject({ value: DateOnly, precision: z.enum(['year', 'month', 'day']) });
const projectCredit = z.strictObject({ role: plainLine(60), name: plainLine(100) });
const projectMediaItem = z.strictObject({ ref: MediaRef, position: z.number().int().min(0) });

/** Fields shared by the editor schema and the live project (content model 3.4), minus admin-only and system fields. */
const projectPublicShape = {
  id: Id,
  slug: RouteSlug,
  title: plainLine(100),
  subtitle: plainLine(200).optional(),
  summary: plainBlock(300, 4),
  primary_category_id: Id.optional(),
  category_ids: z.array(Id).max(5).default([]),
  date: projectDate.optional(),
  location_label: plainLine(80).optional(),
  client_label: plainLine(100).optional(),
  credits: z.array(projectCredit).max(30).default([]),
  cover: MediaRef.optional(),
  media: z.array(projectMediaItem).max(200).default([]),
  show_in_films: z.boolean().default(false),
  position: z.number().int().min(0),
  body: sectionListSchema('project'),
  /** UD-004 F1: owner-edited ceremony chapters; labels are free text. */
  chapters: Chapters.default([]),
  chapter_nav: ChapterNav.default('auto'),
  seo: Seo.optional(),
  provenance: Provenance,
};

/**
 * The owner-editable project document (draft). `catalogue_no` is deliberately NOT a field (PD-007): a payload that
 * contains it is rejected by the strict object. `tag_ids` and `client_permission_confirmed` are admin-only.
 */
export const ProjectEditorSchema = z.strictObject({
  ...projectPublicShape,
  tag_ids: z.array(Id).max(30).default([]),
  client_permission_confirmed: z.boolean().default(false),
});
export type ProjectEditor = z.infer<typeof ProjectEditorSchema>;

/**
 * The published/live project. `catalogue_no` (PD-007) is system-assigned in the transaction of the project's first
 * publish (high-water mark + 1), kept on republish, unpublish, rollback and restore, never edited and never reused. The
 * snapshot never contains admin-only fields (`tag_ids`, `client_permission_confirmed`).
 */
export const ProjectLiveSchema = z.strictObject({
  ...projectPublicShape,
  catalogue_no: CatalogueNo,
});
export type ProjectLive = z.infer<typeof ProjectLiveSchema>;
