// Schema walker for registry invariants. Reads Zod 4 internals (`_zod.def`), pinned by package.json (zod 4.6.7).
import type { z } from 'zod';

type Def = { type: string } & Record<string, unknown>;
const defOf = (schema: unknown): Def => (schema as { _zod: { def: Def } })._zod.def;

export interface Visited {
  readonly path: string;
  readonly schema: z.ZodType;
  readonly type: string;
}

/** Depth-first walk over every schema node reachable from `root`, with a dotted path (`[]` for array elements). */
export function walk(root: z.ZodType, visit: (node: Visited) => void, path = ''): void {
  const def = defOf(root);
  visit({ path, schema: root, type: def.type });
  const recurse = (child: unknown, childPath: string) => walk(child as z.ZodType, visit, childPath);
  switch (def.type) {
    case 'object':
      for (const [key, value] of Object.entries(def.shape as Record<string, unknown>)) recurse(value, path ? `${path}.${key}` : key);
      if (def.catchall) recurse(def.catchall, `${path}.*`);
      break;
    case 'array':
      recurse(def.element, `${path}[]`);
      break;
    case 'optional':
    case 'nullable':
    case 'default':
    case 'prefault':
    case 'nonoptional':
    case 'readonly':
    case 'catch':
      recurse(def.innerType, path);
      break;
    case 'union':
      for (const option of def.options as unknown[]) recurse(option, path);
      break;
    case 'pipe':
      recurse(def.in, path);
      recurse(def.out, path);
      break;
    case 'record':
      recurse(def.keyType, `${path}.<key>`);
      recurse(def.valueType, `${path}.<value>`);
      break;
    case 'tuple':
      for (const item of def.items as unknown[]) recurse(item, path);
      break;
    case 'lazy':
      recurse((def.getter as () => unknown)(), path);
      break;
    default:
      break;
  }
}

export function collect(root: z.ZodType, type: string): Visited[] {
  const found: Visited[] = [];
  walk(root, (n) => {
    if (n.type === type) found.push(n);
  });
  return found;
}

/** True when an object schema is strict (z.strictObject: catchall is `never`). */
export function isStrictObject(schema: z.ZodType): boolean {
  const catchall = defOf(schema).catchall as z.ZodType | undefined;
  return catchall !== undefined && defOf(catchall).type === 'never';
}

/** Resolve a registry path such as `items[].name` against a content schema; true when it exists. */
export function pathExists(root: z.ZodType, path: string): boolean {
  let found = false;
  walk(root, (n) => {
    if (n.path === path) found = true;
  });
  return found;
}
