// S2-021: no import cycle among src/lib/content/, src/lib/richtext/ and src/lib/security/sanitise/ (and refs.ts stays a leaf).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { importsOf } from '../sections/support/client-graph';

const root = process.cwd();
const DIRS = ['src/lib/content', 'src/lib/richtext', 'src/lib/security/sanitise'];

function listFiles(dir: string): string[] {
  const abs = path.join(root, dir);
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    return e.isDirectory() ? listFiles(rel) : /\.ts$/.test(e.name) ? [rel] : [];
  });
}

const files = new Map(DIRS.flatMap(listFiles).map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')] as const));

function resolve(from: string, spec: string): string | undefined {
  if (!spec.startsWith('.')) return undefined;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  return ['.ts', '/index.ts', ''].map((e) => base + e).find((c) => fs.existsSync(path.join(root, c)) && fs.statSync(path.join(root, c)).isFile());
}

function graph(): Map<string, string[]> {
  const g = new Map<string, string[]>();
  const visit = (file: string) => {
    if (g.has(file)) return;
    const source = files.get(file) ?? fs.readFileSync(path.join(root, file), 'utf8');
    const deps = importsOf(source).map((s) => resolve(file, s)).filter((x): x is string => !!x);
    g.set(file, deps);
    deps.forEach(visit);
  };
  [...files.keys()].forEach(visit);
  return g;
}

function findCycle(g: Map<string, string[]>): string[] | null {
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const dfs = (n: string): string[] | null => {
    state.set(n, 1);
    stack.push(n);
    for (const d of g.get(n) ?? []) {
      if (state.get(d) === 1) return [...stack.slice(stack.indexOf(d)), d];
      if (!state.has(d)) {
        const c = dfs(d);
        if (c) return c;
      }
    }
    stack.pop();
    state.set(n, 2);
    return null;
  };
  for (const n of g.keys()) if (!state.has(n)) {
    const c = dfs(n);
    if (c) return c;
  }
  return null;
}

describe('import graph', () => {
  it('has no cycle (type-only imports included)', () => {
    expect(findCycle(graph())).toBeNull();
  });

  it('the cycle checker detects a cycle', () => {
    expect(findCycle(new Map([['a', ['b']], ['b', ['c']], ['c', ['a']]]))).toEqual(['a', 'b', 'c', 'a']);
  });

  it('types.ts reaches richtext/schema.ts, and schema.ts reaches content only through refs.ts', () => {
    const g = graph();
    expect(g.get('src/lib/content/types.ts')).toContain('src/lib/richtext/schema.ts');
    const schemaDeps = g.get('src/lib/richtext/schema.ts')!.filter((d) => d.startsWith('src/lib/content/'));
    expect(schemaDeps).toEqual(['src/lib/content/refs.ts']);
  });

  it('refs.ts is a leaf: it imports only zod', () => {
    expect(importsOf(files.get('src/lib/content/refs.ts')!)).toEqual(['zod']);
  });
});
