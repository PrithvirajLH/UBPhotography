// Import-graph check: Zod and the registry must be absent from every public client-script graph (ADR-0012; budget graph).
// Pure over a file map so the checker itself is testable with fixtures. The bundle-level check is scripts/check-budgets.mjs (S2-002).
import path from 'node:path';

export type Files = ReadonlyMap<string, string>;

const IMPORT_RE = /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

export function importsOf(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(IMPORT_RE)) out.push((m[1] ?? m[2])!);
  return out;
}

/** Client-bundled script text of an .astro file: bundled `<script>` blocks only (not frontmatter, not `is:inline`). */
export function astroClientScripts(source: string): string {
  return [...source.matchAll(/<script(?![^>]*is:inline)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
}

const EXTENSIONS = ['', '.ts', '.tsx', '.js', '.mjs', '.astro', '/index.ts', '/index.js'];

function resolve(from: string, spec: string, files: Files): string | undefined {
  if (!spec.startsWith('.')) return undefined;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  return EXTENSIONS.map((e) => base + e).find((c) => files.has(c));
}

const FORBIDDEN_BARE = (spec: string) => spec === 'zod' || spec.startsWith('zod/');
const FORBIDDEN_PATH = /(^|\/)src\/(sections\/definitions|sections\/upcasters|lib\/content)(\/|$)|(^|\/)src\/sections\/index\.ts$/;

/** Returns import chains from a client entry to zod or to a server-side registry module. */
export function clientGraphViolations(entries: readonly string[], files: Files): string[][] {
  const violations: string[][] = [];
  const seen = new Set<string>();
  const visit = (file: string, chain: string[]) => {
    if (seen.has(file)) return;
    seen.add(file);
    const raw = files.get(file) ?? '';
    const source = file.endsWith('.astro') ? astroClientScripts(raw) : raw;
    for (const spec of importsOf(source)) {
      if (FORBIDDEN_BARE(spec)) violations.push([...chain, file, spec]);
      const target = resolve(file, spec, files);
      if (!target) continue;
      if (FORBIDDEN_PATH.test(target)) violations.push([...chain, file, target]);
      else visit(target, [...chain, file]);
    }
  };
  for (const entry of entries) visit(entry, []);
  return violations;
}
