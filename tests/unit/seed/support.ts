import { seedDocuments } from '../../../src/content';
import type { SeedDocuments } from '../../../src/lib/data/types';

export type Rec = Record<string, unknown>;
export interface Loose {
  media: Rec[];
  categories: Rec[];
  site: { status: string; published_at?: string; doc: Rec };
  pages: { status: string; doc: Rec & { sections: Rec[]; kind: string } }[];
  collections: { status: string; doc: Rec & { body: Rec[] } }[];
  projects: { status: string; published_at?: string; catalogue_no?: number; doc: Rec & { body: Rec[]; slug: string } }[];
}

/** A deep copy of the seed that a test may mutate to build a violating fixture. */
export function edit(fn: (d: Loose) => void): SeedDocuments {
  const copy = structuredClone(seedDocuments) as unknown as Loose;
  fn(copy);
  return copy as unknown as SeedDocuments;
}

export const pageOf = (d: Loose, kind: string) => d.pages.find((p) => p.doc.kind === kind)!.doc;
export const sectionOf = (sections: Rec[], type: string): Rec => sections.find((s) => s.type === type)!;
export const contentOf = (section: Rec): Rec => section['content'] as Rec;
export const projectBySlug = (d: Loose, slug: string) => d.projects.find((p) => p.doc.slug === slug)!;
