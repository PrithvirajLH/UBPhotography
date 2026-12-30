import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * AC: renderers consume only LiveSnapshot; they cannot import `src/content`. Enforced as an import-graph check over the
 * real tree (not a lint rule alone), with fixtures proving the checker can fail.
 *
 * Renderers are EVERYTHING under src/ except src/content (seed), src/lib/data/static (adapter) and src/pages, so a new
 * directory is covered automatically. Specifiers are normalised (trailing slash, `./`, `..`, duplicate separators);
 * `import.meta.glob` patterns and `require()` count as imports.
 */
const root = process.cwd();
type Files = ReadonlyMap<string, string>;

function readTree(dir: string, out = new Map<string, string>()): Map<string, string> {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) readTree(full, out);
    else if (/\.(ts|tsx|js|mjs|cjs|astro)$/.test(entry.name)) out.set(path.relative(root, full).split(path.sep).join('/'), fs.readFileSync(full, 'utf8'));
  }
  return out;
}

/** Strip comments without touching string/template literals (a glob such as '../content/*.ts' contains a comment opener). */
export function stripComments(source: string): string {
  let out = '';
  for (let i = 0; i < source.length; ) {
    const c = source[i]!;
    const n = source[i + 1];
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < source.length && source[j] !== c) j += source[j] === '\\' ? 2 : 1;
      out += source.slice(i, j + 1);
      i = j + 1;
    } else if (c === '/' && n === '/') {
      while (i < source.length && source[i] !== '\n') i++;
    } else if (c === '/' && n === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end < 0 ? source.length : end + 2;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** Static, dynamic, re-export and require() specifiers plus import.meta.glob patterns (returned with a `glob:` prefix). */
export function specifiersOf(source: string): string[] {
  const code = stripComments(source);
  const out: string[] = [];
  const re = /(?:import|export)\s+(?:type\s+)?(?:[^'"()]*?\s*from\s*)?['"]([^'"]+)['"]|(?:import|require)\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g;
  for (let m = re.exec(code); m; m = re.exec(code)) out.push((m[1] ?? m[2])!);
  const globRe = /import\.meta\.glob(?:Eager)?\s*(?:<[^>]*>)?\s*\(\s*(\[[^\]]*\]|['"`][^'"`]+['"`])/g;
  for (let m = globRe.exec(code); m; m = globRe.exec(code)) {
    for (const q of m[1]!.matchAll(/['"`]([^'"`]+)['"`]/g)) if (!q[1]!.startsWith('!')) out.push(`glob:${q[1]}`);
  }
  return out;
}

/** Collapse duplicate separators, `.`/`..` segments and trailing slashes. */
export function normalise(p: string): string {
  return path.posix.normalize(p.replace(/\\/g, '/').replace(/\/{2,}/g, '/')).replace(/^\.\//, '').replace(/\/+$/, '');
}

const GLOB_CHARS = /[*?{}[\]!()]/;

function resolve(from: string, spec: string, files: Files): string | undefined {
  if (!spec.startsWith('.')) return undefined;
  const base = normalise(path.posix.join(path.posix.dirname(from), spec));
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`, `${base}.astro`, `${base}/index.ts`, `${base}/index.tsx`, `${base}/index.mjs`, `${base}/index.js`, `${base}/index.astro`]) {
    if (files.has(candidate)) return candidate;
  }
  return undefined;
}

/** Files a specifier refers to: one file for an import, every file under the glob's static base for import.meta.glob. */
function resolveAll(from: string, spec: string, files: Files): string[] {
  if (!spec.startsWith('glob:')) {
    const one = resolve(from, spec, files);
    return one ? [one] : [];
  }
  const pattern = spec.slice(5);
  if (!pattern.startsWith('.') && !pattern.startsWith('/')) return [];
  const staticSegs: string[] = [];
  for (const seg of pattern.split('/')) {
    if (GLOB_CHARS.test(seg)) break;
    staticSegs.push(seg);
  }
  const joined = staticSegs.join('/');
  const base = pattern.startsWith('/') ? normalise(joined.replace(/^\/+/, '')) : normalise(path.posix.join(path.posix.dirname(from), joined));
  return [...files.keys()].filter((f) => base === '' || base === '.' || f === base || f.startsWith(`${base}/`));
}

/** The shortest import chain from any entry to a file under a forbidden prefix, per entry. */
export function reaches(entries: readonly string[], forbidden: readonly string[], files: Files): string[][] {
  const hits: string[][] = [];
  for (const entry of entries) {
    const queue: string[][] = [[entry]];
    const seen = new Set([entry]);
    while (queue.length) {
      const chain = queue.shift()!;
      const file = chain[chain.length - 1]!;
      if (chain.length > 1 && forbidden.some((f) => file.startsWith(f))) {
        hits.push(chain);
        break;
      }
      for (const spec of specifiersOf(files.get(file) ?? '')) {
        for (const next of resolveAll(file, spec, files)) {
          if (!seen.has(next)) {
            seen.add(next);
            queue.push([...chain, next]);
          }
        }
      }
    }
  }
  return hits;
}

const SEED = ['src/content/'];
const NON_RENDERER = ['src/content/', 'src/lib/data/static/', 'src/pages/'];
const SEED_AND_ADAPTER = ['src/content/', 'src/lib/data/static/'];
const rendererFiles = (files: Files): string[] => [...files.keys()].filter((f) => !NON_RENDERER.some((p) => f.startsWith(p)));

describe('renderers cannot import src/content (AC: renderers consume only LiveSnapshot)', () => {
  const files = readTree(path.join(root, 'src'));
  const under = (...prefixes: string[]) => [...files.keys()].filter((f) => prefixes.some((p) => f.startsWith(p)));

  it('no renderer file (anything under src/ except the seed, the adapter and pages) reaches src/content or the static adapter, directly or transitively', () => {
    const renderers = rendererFiles(files);
    expect(renderers.length).toBeGreaterThan(20);
    expect(reaches(renderers, SEED_AND_ADAPTER, files)).toEqual([]);
  });

  it('no page imports src/content (pages may use the adapter, never the seed documents)', () => {
    expect(reaches(under('src/pages/'), SEED, files).filter((c) => !c.slice(1).some((f) => f.startsWith('src/lib/data/static/')))).toEqual([]);
    for (const [file, source] of files) {
      if (!file.startsWith('src/pages/')) continue;
      for (const spec of specifiersOf(source)) {
        expect(spec, file).not.toMatch(/(^|\/)content(\/|$)/);
        expect(resolveAll(file, spec, files).filter((r) => r.startsWith('src/content/')), file).toEqual([]);
      }
    }
  });

  it('the LiveSnapshot contract module does not reach the seed documents or the adapter (type-level boundary)', () => {
    expect(reaches(['src/lib/data/types.ts'], SEED_AND_ADAPTER, files)).toEqual([]);
  });

  it('only src/lib/data/static imports src/content', () => {
    const importers = [...files.keys()].filter((f) => specifiersOf(files.get(f)!).some((s) => resolveAll(f, s, files).some((r) => r.startsWith('src/content/'))));
    const outside = importers.filter((f) => !f.startsWith('src/content/') && !f.startsWith('src/lib/data/static/'));
    expect(outside).toEqual([]);
  });

  it('the seed module does not import the adapter (no cycle)', () => {
    expect(reaches(['src/content/index.ts'], ['src/lib/data/static/'], files)).toEqual([]);
  });

  describe('checker fixtures (the check can fail)', () => {
    const fixture = (extra: Record<string, string>): Files =>
      new Map(Object.entries({ 'src/content/index.ts': 'export const seed = 1;', 'src/lib/data/types.ts': 'export type X = 1;', ...extra }));

    it('flags a renderer that imports the seed directly', () => {
      const f = fixture({ 'src/sections/renderers/hero.ts': "import { seed } from '../../content';\nexport const x = seed;" });
      expect(reaches(['src/sections/renderers/hero.ts'], SEED, f)).toEqual([['src/sections/renderers/hero.ts', 'src/content/index.ts']]);
    });

    it('flags a transitive path and a dynamic import', () => {
      const f = fixture({
        'src/components/A.ts': "import { b } from './b';\nexport const a = b;",
        'src/components/b.ts': "export const b = await import('../content/index');",
      });
      expect(reaches(['src/components/A.ts'], SEED, f)).toHaveLength(1);
    });

    it('flags `export * from` and `import type` of the seed', () => {
      const f = fixture({ 'src/layouts/L.ts': "export * from '../content';", 'src/layouts/M.ts': "import type { seed } from '../content';" });
      expect(reaches(['src/layouts/L.ts', 'src/layouts/M.ts'], SEED, f)).toHaveLength(2);
    });

    it('flags trailing-slash, duplicate-separator and ./ specifiers', () => {
      const f = fixture({
        'src/sections/a.ts': "import { seed } from '../content/';",
        'src/sections/b.ts': "import { seed } from '..//content//index';",
        'src/sections/c.ts': "import { seed } from './../content/./';",
      });
      for (const e of ['src/sections/a.ts', 'src/sections/b.ts', 'src/sections/c.ts']) expect(reaches([e], SEED, f), e).toHaveLength(1);
    });

    it('flags import.meta.glob (string, array, eager, root-relative) that reaches the seed or adapter', () => {
      const f = fixture({
        'src/lib/data/static/index.ts': 'export const a = 1;',
        'src/sections/g1.ts': "export const x = import.meta.glob('../content/*.ts', { eager: true });",
        'src/sections/g2.ts': "export const x = import.meta.glob(['./local/*.ts', '../content/**/*.ts']);",
        'src/sections/g3.ts': 'export const x = import.meta.globEager("/src/content/*.ts");',
        'src/sections/g4.ts': "export const x = import.meta.glob('../lib/data/static/*.ts');",
      });
      for (const e of ['src/sections/g1.ts', 'src/sections/g2.ts', 'src/sections/g3.ts', 'src/sections/g4.ts']) expect(reaches([e], SEED_AND_ADAPTER, f), e).toHaveLength(1);
    });

    it('does not flag a glob that stays outside the seed and adapter', () => {
      const f = fixture({ 'src/sections/other/x.ts': 'export const x = 1;', 'src/sections/g.ts': "export const x = import.meta.glob('./other/*.ts');" });
      expect(reaches(['src/sections/g.ts'], SEED_AND_ADAPTER, f)).toEqual([]);
    });

    it('flags require() of the seed', () => {
      const f = fixture({ 'src/sections/r.ts': "export const leak = require('../content/index');" });
      expect(reaches(['src/sections/r.ts'], SEED, f)).toHaveLength(1);
    });

    it('treats a brand-new directory as a renderer directory', () => {
      const f = fixture({
        'src/lib/data/static/index.ts': 'export const a = 1;',
        'src/ui/new.ts': "import { a } from '../lib/data/static';",
      });
      expect(rendererFiles(f)).toContain('src/ui/new.ts');
      expect(reaches(rendererFiles(f), SEED_AND_ADAPTER, f)).toEqual([['src/ui/new.ts', 'src/lib/data/static/index.ts']]);
    });

    it('comment stripping does not eat code after a glob containing /*', () => {
      const code = "export const x = import.meta.glob('../content/*.ts');\nexport const y = 1; // trailing\n/* c */ import z from '../content';";
      expect(specifiersOf(code)).toEqual(['../content', 'glob:../content/*.ts']);
    });

    it('accepts a renderer that imports only the LiveSnapshot types', () => {
      const f = fixture({ 'src/sections/renderers/ok.ts': "import type { LiveSnapshot } from '../../lib/data/types';\nexport type P = LiveSnapshot;" });
      expect(reaches(['src/sections/renderers/ok.ts'], SEED_AND_ADAPTER, f)).toEqual([]);
    });
  });
});
