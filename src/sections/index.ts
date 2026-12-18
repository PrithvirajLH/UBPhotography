/**
 * Section registry entry point (S2-004). Server/build-side only: never import from `src/scripts-client/**`.
 *
 * Contract: definitions (24 types) are data; renderers arrive per sprint. A section type becomes *enabled* by adding it to
 * `ENABLED_SECTION_TYPES` in the same change that adds its renderer to `rendererMap`. The typed `defineRendererMap`
 * makes the type-check (and the build) fail when an enabled type has no renderer.
 */
import { upcastSection } from './upcasters';
import { getSectionDefinition, sectionInstanceSchema, SECTION_TYPES, type SectionInstance, type SectionOf, type SectionType } from './definitions/registry';
import type { DocKind } from '../lib/content/types';

export * from './definitions/define';
export * from './definitions/registry';
export * from './definitions/documents';
export { upcastSection, UpcastError, upcastVocabularyV1ToV2 } from './upcasters';

// ---------------------------------------------------------------------------------------------------------------------
// Read path: upcast, then validate (R-039)
// ---------------------------------------------------------------------------------------------------------------------

export type ParseSectionResult =
  | { readonly success: true; readonly data: SectionInstance }
  | { readonly success: false; readonly issues: readonly string[] };

/**
 * Read one stored section: upcast to the current version, then validate against the closed schema. Unknown types,
 * unknown enum values and a stored value that no upcaster maps (for example `overlay` at the current version) fail here.
 */
export function parseSection(raw: unknown): ParseSectionResult {
  let upcast: unknown;
  try {
    upcast = upcastSection(raw, getSectionDefinition);
  } catch (error) {
    return { success: false, issues: [error instanceof Error ? error.message : 'upcast failed'] };
  }
  const result = sectionInstanceSchema.safeParse(upcast);
  if (result.success) return { success: true, data: result.data };
  return { success: false, issues: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
}

// ---------------------------------------------------------------------------------------------------------------------
// Typed renderer map
// ---------------------------------------------------------------------------------------------------------------------

export interface RenderContext {
  readonly docKind: DocKind;
  /** True in the authenticated draft preview. */
  readonly preview: boolean;
}

export interface SectionRendererProps<T extends SectionType> {
  readonly section: SectionOf<T>;
  readonly context: RenderContext;
}

/**
 * A renderer for exactly one section type. Astro adapters (`src/sections/renderers/*.astro`, added per sprint) are
 * wrapped to this shape; the parameter type binds the component to its type's content.
 */
export type SectionRenderer<T extends SectionType> = (props: SectionRendererProps<T>) => unknown;

/** A renderer for every type in `E`, and no others. */
export type RendererMapFor<E extends SectionType> = { readonly [K in E]: SectionRenderer<K> };

/**
 * Pair an enabled-type list with its renderers. Missing renderers fail the type-check; the runtime check is a second
 * line of defence for maps built dynamically.
 */
export function defineRendererMap<const E extends readonly SectionType[]>(enabled: E, map: RendererMapFor<E[number]>): RendererMapFor<E[number]> {
  for (const type of enabled) {
    if (typeof (map as Record<string, unknown>)[type] !== 'function') throw new Error(`Section type "${type}" is enabled without a renderer`);
  }
  return map;
}

/**
 * Types whose renderer exists. Empty until the home slice renderers land (S2-010/S2-011); add a type here in the same
 * change as its renderer. A layout variant is enabled only after it is specified and creative-approved at every breakpoint.
 */
export const ENABLED_SECTION_TYPES = [] as const satisfies readonly SectionType[];
export type EnabledSectionType = (typeof ENABLED_SECTION_TYPES)[number];
export type RendererMap = RendererMapFor<EnabledSectionType>;

export const rendererMap: RendererMap = defineRendererMap(ENABLED_SECTION_TYPES, {});

export { SECTION_TYPES };
