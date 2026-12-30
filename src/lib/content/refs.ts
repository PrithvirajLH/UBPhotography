/**
 * Leaf module for the identifier/reference primitives (content model 2.1, 2.2, 2.7) and the sanitisation-class registry.
 *
 * It exists to break an import cycle: `src/lib/richtext/schema.ts` needs `InternalRef`, and `types.ts` needs
 * `src/lib/richtext/schema.ts` (S2-021). This module imports only `zod`. `types.ts` re-exports every name unchanged.
 */
import { z } from 'zod';

export const SANITISATION_CLASSES = [
  'T1',
  'T2',
  'T3',
  'T4',
  'S-ID',
  'S-REF',
  'S-SLUG',
  'S-PHONE',
  'S-EMAIL',
  'S-DATE',
] as const;
export type SanitisationClass = (typeof SANITISATION_CLASSES)[number];

export interface SanitisationMeta {
  readonly class: SanitisationClass;
  /** Maximum length in code points (T1/T2/T3) when applicable. */
  readonly max?: number;
}

export const sanitisationRegistry = z.registry<SanitisationMeta>();

/** Tag a string schema with its sanitisation class. Returns the same schema instance. */
export function tag<S extends z.ZodType>(schema: S, meta: SanitisationMeta): S {
  sanitisationRegistry.add(schema, meta);
  return schema;
}

/** The sanitisation class declared for a string schema, or undefined when it is untagged. */
export function sanitisationOf(schema: z.ZodType): SanitisationMeta | undefined {
  return sanitisationRegistry.get(schema);
}

/** 2.1 Id: lowercase UUID (version 1 to 8). */
export const Id = tag(
  z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, 'Must be a lowercase UUID'),
  { class: 'S-ID' },
);
export type Id = z.infer<typeof Id>;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 2.2 Slug: `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 1 to `max` characters. */
export function slug(max = 80): z.ZodString {
  return tag(z.string().min(1).max(max).regex(SLUG_RE, 'Must be a lowercase slug'), { class: 'S-SLUG', max });
}

export const PAGE_KINDS = ['home', 'work', 'films', 'about', 'services', 'contact', 'privacy', 'copyright', 'not_found'] as const;
export const PageKind = z.enum(PAGE_KINDS);

/** 2.7 InternalRef: entity references only. Nothing stores a free path to our own site (DR-3, C-A-0010-4). */
export const InternalRef = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('page'), page: PageKind }),
  z.strictObject({ kind: z.literal('project'), id: Id }),
  z.strictObject({ kind: z.literal('collection'), id: Id }),
  z.strictObject({ kind: z.literal('anchor'), page: PageKind, anchor: slug(40) }),
]);
export type InternalRef = z.infer<typeof InternalRef>;
