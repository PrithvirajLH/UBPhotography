/** Authoring helpers for seed documents (S2-007). They build registry-shaped values; validation happens in the seed build. */
import type { RichBlock } from '../lib/richtext/schema';
import { getSectionDefinition, type SectionOf, type SectionType } from '../sections/definitions/registry';
import { seedId } from './ids';
import { mediaId, type SeedMediaName } from './media';

/** The literal that stands in for every unknown brand fact (UD-002 D7; content model section 10). */
export const PLACEHOLDER_TEXT = 'PLACEHOLDER — owner to supply';

export interface SectionOptions<T extends SectionType> {
  readonly layout?: SectionOf<T>['layout'];
  readonly motion?: SectionOf<T>['motion'];
  readonly theme?: SectionOf<T>['theme'];
  readonly hidden?: boolean;
  /** UD-004 F1: id of a chapter of the same project. */
  readonly chapter_id?: string;
}

/** Build a current-version section instance with registry defaults. `key` makes the section id stable. */
export function section<T extends SectionType>(type: T, key: string, content: SectionOf<T>['content'], options: SectionOptions<T> = {}): SectionOf<T> {
  const def = getSectionDefinition(type);
  if (!def) throw new Error(`Unknown section type ${type}`);
  return {
    id: seedId(`section/${key}`),
    type,
    version: def.version,
    hidden: options.hidden ?? false,
    layout: options.layout ?? def.defaults.layout,
    motion: options.motion ?? def.defaults.motion,
    theme: options.theme ?? def.defaults.theme,
    ...(options.chapter_id !== undefined ? { chapter_id: options.chapter_id } : {}),
    content,
  } as unknown as SectionOf<T>;
}

/** A rich-text paragraph of plain text. */
export const para = (text: string): RichBlock => ({ t: 'p', c: [{ t: 'text', v: text }] });

export const mediaRef = (name: SeedMediaName) => ({ mediaId: mediaId(name) });

export const pageRef = (page: 'home' | 'work' | 'films' | 'about' | 'services' | 'contact' | 'privacy' | 'copyright' | 'not_found') =>
  ({ type: 'internal', ref: { kind: 'page', page } }) as const;
