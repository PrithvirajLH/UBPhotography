/** Shared building blocks for section definitions. Server/build-side only. */
import { z } from 'zod';
import { CONTACT_CHANNELS, CTA, Id, MediaRef } from '../../lib/content/types';
import { upcastVocabularyV1ToV2 } from '../upcasters/vocabulary';
import { CURRENT_SECTION_VERSION } from './define';

export { CURRENT_SECTION_VERSION };

/** v1 data (the provisional vocabulary of content model 4.2) reads as v2 (ADR-0017 part F, PD-008). */
export const UPCASTERS_V2 = { 1: upcastVocabularyV1ToV2 } as const;

// Theme lists, default first (content model 14.5, tokens.md 3.2).
export const THEMES_WALL_FIRST = ['surface.wall', 'surface.smoke', 'surface.ink'] as const;
export const THEMES_INK_SMOKE = ['surface.ink', 'surface.smoke'] as const;
export const THEMES_CONTACT_CTA = ['surface.ink', 'surface.wall', 'surface.smoke'] as const;
export const THEMES_WALL_INK = ['surface.wall', 'surface.ink'] as const;

export const mediaRefs = (max: number) => z.array(MediaRef).max(max);
export const idList = (max: number) =>
  z
    .array(Id)
    .max(max)
    .refine((ids) => new Set(ids).size === ids.length, { message: 'Entries must be unique' });
export const ctaList = (max: number) => z.array(CTA).max(max);

export const contactChannelList = z
  .array(z.enum(CONTACT_CHANNELS))
  .min(1)
  .max(CONTACT_CHANNELS.length)
  .refine((c) => new Set(c).size === c.length, { message: 'Channels must be unique' });

/** PD-008: `overlay` is removed from every caption_display enum. */
export const CAPTION_DISPLAY = ['below', 'none'] as const;
