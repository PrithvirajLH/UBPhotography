/** Generic walkers over JSON-shaped document data. Pure; no I/O. */
import type { SectionInstance } from '../../../sections/definitions/registry';

type Json = unknown;
const isObject = (v: Json): v is Record<string, Json> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Every `MediaRef.mediaId` found anywhere in the value (deep). */
export function collectMediaIds(value: Json, into: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) for (const v of value) collectMediaIds(v, into);
  else if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'mediaId' && typeof v === 'string') into.add(v);
      else collectMediaIds(v, into);
    }
  }
  return into;
}

/** Every `MediaRef` object (`{ mediaId, alt_override? }`) found anywhere in the value (deep). */
export function collectMediaRefs(value: Json, into: { mediaId: string; alt_override?: string }[] = []): { mediaId: string; alt_override?: string }[] {
  if (Array.isArray(value)) for (const v of value) collectMediaRefs(v, into);
  else if (isObject(value)) {
    if (typeof value['mediaId'] === 'string') {
      const alt = value['alt_override'];
      into.push({ mediaId: value['mediaId'], ...(typeof alt === 'string' ? { alt_override: alt } : {}) });
    }
    for (const v of Object.values(value)) collectMediaRefs(v, into);
  }
  return into;
}

export type DocRef = { kind: 'page' | 'project' | 'collection'; id: string };

/** Every internal reference (InternalRef, rich-text `ilink`) and every id-list field that points at another document. */
export function collectDocRefs(value: Json, into: DocRef[] = []): DocRef[] {
  if (Array.isArray(value)) for (const v of value) collectDocRefs(v, into);
  else if (isObject(value)) {
    const kind = value['kind'];
    if ((kind === 'page' || kind === 'anchor') && typeof value['page'] === 'string') into.push({ kind: 'page', id: value['page'] });
    else if ((kind === 'project' || kind === 'collection') && typeof value['id'] === 'string') into.push({ kind, id: value['id'] });
    for (const [k, v] of Object.entries(value)) {
      const ids = (kindOfDocs: DocRef['kind']): void => {
        if (Array.isArray(v)) for (const id of v) if (typeof id === 'string') into.push({ kind: kindOfDocs, id });
      };
      if (k === 'project_ids') ids('project');
      else if (k === 'collection_ids') ids('collection');
      else if (k === 'project_id' && typeof v === 'string') into.push({ kind: 'project', id: v });
      else collectDocRefs(v, into);
    }
  }
  return into;
}

/** Remove hidden sections (they are kept in the draft and snapshot but never rendered; their media is not "in live"). */
export const visibleSections = <S extends { hidden: boolean }>(sections: readonly S[]): S[] => sections.filter((s) => !s.hidden);

/** Resolve a registry `publishRequired` path (`a.b`, `items[].quote`) to the leaf values it addresses. */
export function valuesAtPath(content: Json, path: string): Json[] {
  let current: Json[] = [content];
  for (const part of path.split('.')) {
    const isArray = part.endsWith('[]');
    const key = isArray ? part.slice(0, -2) : part;
    const next: Json[] = [];
    for (const node of current) {
      if (!isObject(node)) continue;
      const v = node[key];
      if (isArray) {
        if (Array.isArray(v)) next.push(...v);
      } else next.push(v);
    }
    current = next;
    if (current.length === 0) break;
  }
  return current;
}

/** A value counts as present when it is not undefined/null/blank and not an empty array. */
export function isPresent(value: Json): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export type AnySection = SectionInstance;
