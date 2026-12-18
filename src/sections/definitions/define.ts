/**
 * SectionDefinition contract (content model 4.1, ADR-0017 part F).
 *
 * One definition per section type, used by the build, the Worker API and the admin (DR-2). Server/build-side only.
 */
import { z } from 'zod';
import { Id, type DocKind, type MotionVariant, type ThemeOption } from '../../lib/content/types';

/** Any z.strictObject / z.object schema (the config generic keeps strict objects assignable). */
export type AnyObjectSchema = z.ZodObject<z.core.$ZodLooseShape, z.core.$ZodObjectConfig>;

export interface MediaSlot {
  /** Path inside `content`; `[]` marks an array of refs. */
  readonly path: string;
  readonly kinds: readonly ('image' | 'video')[];
  readonly videoRole?: 'film' | 'ambient_loop';
  readonly lcpCandidate?: boolean;
}

export interface PublishRequirement {
  /** Path inside `content` (PR-05: required to publish, optional while drafting). */
  readonly path: string;
  readonly minItems?: number;
}

export interface EditorHints {
  readonly label: string;
  readonly help: string;
  readonly fieldOrder: readonly string[];
  readonly fieldHints?: Readonly<Record<string, string>>;
}

/** A stored section instance of an older version, upcast on read (R-039). Receives and returns the whole instance. */
export type Upcaster = (old: Record<string, unknown>) => Record<string, unknown>;

export interface SectionDefinition<
  T extends string = string,
  S extends AnyObjectSchema = AnyObjectSchema,
  L extends string = string,
  M extends MotionVariant = MotionVariant,
  Th extends ThemeOption = ThemeOption,
> {
  readonly type: T;
  /** Current version. Bump on any breaking content change and add `upcasters[previous]`. */
  readonly version: number;
  /** Draft-level content schema (z.strictObject). Completeness rules are in `publishRequired`. */
  readonly schema: S;
  /** Closed; the first value is the default. */
  readonly layoutVariants: readonly [L, ...L[]];
  /** Subset of the ADR-0017 motion vocabulary; always includes `none`. */
  readonly motionVariants: readonly [M, ...M[]];
  /** Subset of the ADR-0017 theme options; the first value is the default. */
  readonly themeOptions: readonly [Th, ...Th[]];
  readonly defaults: {
    readonly layout: L;
    readonly motion: M;
    readonly theme: Th;
    readonly content: z.input<S>;
  };
  readonly allowedIn: readonly DocKind[];
  readonly pinnedIn?: readonly DocKind[];
  readonly maxPerDoc?: number;
  /** UD-004 F1: may carry `chapter_id` in a project document. */
  readonly chapterable: boolean;
  readonly mediaSlots: readonly MediaSlot[];
  readonly publishRequired: readonly PublishRequirement[];
  readonly editor: EditorHints;
  /** Keyed by the version the old data was written at. Missing steps are an error, never a silent pass. */
  readonly upcasters: Readonly<Record<number, Upcaster>>;
}

export type AnySectionDefinition = SectionDefinition<string, AnyObjectSchema, string, MotionVariant, ThemeOption>;

/** Identity helper that preserves literal types for `type`, layouts, motion and themes. */
export function defineSection<
  const T extends string,
  S extends AnyObjectSchema,
  const L extends string,
  const M extends MotionVariant,
  const Th extends ThemeOption,
>(def: SectionDefinition<T, S, L, M, Th>): SectionDefinition<T, S, L, M, Th> {
  return def;
}

/** Current registry version for every type (v2 = ADR-0017 final vocabulary, PD-008 enums). */
export const CURRENT_SECTION_VERSION = 2;

/** The instance schema for a definition: common fields plus the type's closed enums and content schema. */
export function instanceSchemaOf<D extends AnySectionDefinition>(def: D) {
  return z.strictObject({
    id: Id,
    type: z.literal(def.type as D['type']),
    version: z.literal(def.version),
    hidden: z.boolean(),
    layout: z.enum(def.layoutVariants as unknown as readonly [D['layoutVariants'][number], ...D['layoutVariants'][number][]]),
    motion: z.enum(def.motionVariants as unknown as readonly [D['motionVariants'][number], ...D['motionVariants'][number][]]),
    theme: z.enum(def.themeOptions as unknown as readonly [D['themeOptions'][number], ...D['themeOptions'][number][]]),
    /** UD-004 F1: valid only in project documents, on chapterable types (enforced by the section list schema). */
    chapter_id: Id.optional(),
    content: def.schema as D['schema'],
  });
}
