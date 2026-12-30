import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * AC: renderers consume only LiveSnapshot; they cannot import `src/content`. Enforced as an import-graph check over the
 * real tree (not a lint rule alone), with fixtures proving the checker can fail.
 */
const root = process.cwd();
type Files = ReadonlyMap<string, string>;

function readTree(dir: string, out = new Map<string, string>()): Map<string, string> {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) readTree(full, out);
    else if (/\.(ts|tsx|js|mjs|astro)$/.test(entry.name)) out.set(path.relative(root, full).split(path.sep).join('/'), fs.readFileSync(full, 'utf8'));
  }
  return out;
}

/** Static, dynamic and re-export specifiers in a source string (comments stripped). */
export function specifiersOf(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const out: string[] = [];
  const re = /(?:import|export)\s+(?:type\s+)?(?:[^'"()]*?\sfrom\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (let m = re.exec(code); m; m = re.exec(code)) out.push((m[1] ?? m[2])!);
  return out;
}

function resolve(from: string, spec: string, files: Files): string | undefined {
  if (!spec.startsWith('.')) return undefined;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`, `${base}.astro`, `${base}/index.ts`, `${base}/index.mjs`]) {
    if (files.has(candidate)) return candidate;
  }
  return undefined;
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
        const next = resolve(file, spec, files);
        if (next && !seen.has(next)) {
          seen.add(next);
          queue.push([...chain, next]);
        }
      }
    }
  }
  return hits;
}

const SEED = ['src/content/'];
const SEED_AND_ADAPTER = ['src/content/', 'src/lib/data/static/'];

describe('renderers cannot import src/content (AC: renderers consume only LiveSnapshot)', () => {
  const files = readTree(path.join(root, 'src'));
  const under = (...prefixes: string[]) => [...files.keys()].filter((f) => prefixes.some((p) => f.startsWith(p)));

  it('no renderer, component, layout or section file reaches src/content or the static adapter, directly or transitively', () => {
    const renderers = under('src/sections/', 'src/components/', 'src/layouts/', 'src/scripts-client/', 'src/motion/');
    expect(reaches(renderers, SEED_AND_ADAPTER, files)).toEqual([]);
  });

  it('no page imports src/content (pages may use the adapter, never the seed documents)', () => {
    expect(reaches(under('src/pages/'), SEED, files).filter((c) => !c.slice(1).some((f) => f.startsWith('src/lib/data/static/')))).toEqual([]);
    for (const [file, source] of files) {
      if (!file.startsWith('src/pages/')) continue;
      for (const spec of specifiersOf(source)) expect(spec, file).not.toMatch(/(^|\/)content(\/|$)/);
    }
  });

  it('the LiveSnapshot contract module does not reach the seed documents or the adapter (type-level boundary)', () => {
    expect(reaches(['src/lib/data/types.ts'], SEED_AND_ADAPTER, files)).toEqual([]);
  });

  it('only src/lib/data/static imports src/content', () => {
    const importers = [...files.keys()].filter((f) => specifiersOf(files.get(f)!).some((s) => resolve(f, s, files)?.startsWith('src/content/') ?? false));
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

    it('accepts a renderer that imports only the LiveSnapshot types', () => {
      const f = fixture({ 'src/sections/renderers/ok.ts': "import type { LiveSnapshot } from '../../lib/data/types';\nexport type P = LiveSnapshot;" });
      expect(reaches(['src/sections/renderers/ok.ts'], SEED_AND_ADAPTER, f)).toEqual([]);
    });
  });
});
