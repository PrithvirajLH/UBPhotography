// Type-check fixture (S2-004 AC: build/type-check fails on an enabled section type without a renderer).
// `astro check` compiles this file (tsconfig includes tests/**). Each `@ts-expect-error` must stay an error: if the typed
// renderer map ever stops rejecting a missing, wrong or unknown renderer, the directive becomes unused and `astro check` fails.
import { defineRendererMap, type RendererMapFor, type SectionRenderer } from '../../../src/sections';

const hero: SectionRenderer<'hero.cinematic'> = () => null;
const text: SectionRenderer<'text.block'> = () => null;

// Complete maps compile.
export const complete = defineRendererMap(['hero.cinematic', 'text.block'] as const, { 'hero.cinematic': hero, 'text.block': text });
export const completeFor: RendererMapFor<'hero.cinematic'> = { 'hero.cinematic': hero };

// An enabled type without a renderer does not compile.
// @ts-expect-error text.block is enabled but has no renderer
export const missing = defineRendererMap(['hero.cinematic', 'text.block'] as const, { 'hero.cinematic': hero });

// A renderer for the wrong type does not compile.
// @ts-expect-error the text.block renderer cannot serve hero.cinematic
export const wrong = defineRendererMap(['hero.cinematic'] as const, { 'hero.cinematic': text });

// An unknown type cannot be enabled.
// @ts-expect-error hero.fake is not a registered section type
export const unknown = defineRendererMap(['hero.fake'] as const, { 'hero.fake': hero });

// A fixture "enabled type without a renderer" through the map type itself.
// @ts-expect-error property 'text.block' is missing
export const missingFor: RendererMapFor<'hero.cinematic' | 'text.block'> = { 'hero.cinematic': hero };
