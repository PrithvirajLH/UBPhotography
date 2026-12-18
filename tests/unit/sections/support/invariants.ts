// Registry invariant checks as pure functions so a fixture definition can prove each check fails when it should.
import type { z } from 'zod';
import { SANITISATION_CLASSES, sanitisationOf } from '../../../../src/lib/content/types';
import { collect, isStrictObject, walk } from './walk';

/** Paths of string fields that do not declare a sanitisation class. */
export function untaggedStrings(schema: z.ZodType): string[] {
  return collect(schema, 'string')
    .filter((n) => {
      const meta = sanitisationOf(n.schema);
      return !meta || !(SANITISATION_CLASSES as readonly string[]).includes(meta.class);
    })
    .map((n) => n.path);
}

export function nonStrictObjects(schema: z.ZodType): string[] {
  return collect(schema, 'object')
    .filter((n) => !isStrictObject(n.schema))
    .map((n) => n.path || '<root>');
}

// C-A-0010-4: internal links are entity-id references only. A string field whose name says it is a link, href, url, path or
// route must be a validated absolute https URL (T4) or an id (S-ID); never a free-text line, block or slug-as-path.
const LINKISH_NAME = /(^|_)(href|url|link|links|path|route|permalink|uri)$/i;

/** Paths of free-text string fields that look like a link or path (free-text internal link or relative path). */
export function pathStringLinkFields(schema: z.ZodType): string[] {
  const offenders: string[] = [];
  walk(schema, (n) => {
    if (n.type !== 'string') return;
    const leaf = n.path.split('.').pop()?.replace(/\[\]$/, '') ?? '';
    const cls = sanitisationOf(n.schema)?.class;
    if (LINKISH_NAME.test(leaf) && cls !== 'T4' && cls !== 'S-ID') offenders.push(n.path);
  });
  return offenders;
}
