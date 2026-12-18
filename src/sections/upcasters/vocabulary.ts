/**
 * Version 1 -> 2 upcaster: the provisional vocabulary of content model 4.2/4.3 becomes the final names.
 *
 * - motion      `transition.shutter` -> `entrance.hang`            (ADR-0017 part F, variants.md section 1)
 * - concept     `concept.s1`         -> `easel`                    (ADR-0017 part F; `tray` is disabled and is NOT mapped)
 * - theme       `surface.paper`      -> `surface.wall`             (ADR-0017 part F, tokens.md 3.1)
 * - layout      teaser.link `overlay` -> `media-left`              (PD-008)
 * - caption_display `overlay`        -> `below`                    (PD-008)
 *
 * Only these exact mappings exist. Any other value is left untouched so the closed enums reject it: an unknown value is
 * never silently mapped (variants.md section 4 case 4). Pure: the input is not mutated.
 */
import type { Upcaster } from '../definitions/define';

const MOTION_RENAMES: Readonly<Record<string, string>> = { 'transition.shutter': 'entrance.hang' };
const THEME_RENAMES: Readonly<Record<string, string>> = { 'surface.paper': 'surface.wall' };
const CONCEPT_RENAMES: Readonly<Record<string, string>> = { 'concept.s1': 'easel' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rename(map: Readonly<Record<string, string>>, value: unknown): unknown {
  return typeof value === 'string' && Object.hasOwn(map, value) ? map[value] : value;
}

export const upcastVocabularyV1ToV2: Upcaster = (old) => {
  const next: Record<string, unknown> = { ...old, version: 2 };
  if ('motion' in next) next.motion = rename(MOTION_RENAMES, next.motion);
  if ('theme' in next) next.theme = rename(THEME_RENAMES, next.theme);
  if (next.type === 'teaser.link' && next.layout === 'overlay') next.layout = 'media-left';
  if (isRecord(next.content)) {
    const content: Record<string, unknown> = { ...next.content };
    if (content.caption_display === 'overlay') content.caption_display = 'below';
    if (next.type === 'signature.experience' && 'concept' in content) content.concept = rename(CONCEPT_RENAMES, content.concept);
    next.content = content;
  }
  return next;
};
