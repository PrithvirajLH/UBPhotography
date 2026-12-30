// C-0015-6 secrets guard (S2-008). Scans file trees for server-only secret NAMES. Fails when it scans 0 files.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const CLIENT_ASSETS_DIR = '.cloudflare/output/v1/workers/default/assets';

/** Server-only names: the runtime section of .env.example (commented or not). PUBLIC_* names are client-safe by design. */
export function serverOnlyNames(envExample = readFileSync('.env.example', 'utf8')): string[] {
  const idx = envExample.indexOf('# --- runtime');
  const section = idx === -1 ? '' : envExample.slice(idx);
  const names = [...section.matchAll(/^#?\s*([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1] as string);
  return [...new Set(names)].filter((n) => !n.startsWith('PUBLIC_'));
}

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export interface ScanResult { filesScanned: number; hits: { file: string; name: string }[] }

/** Throws if a required root is missing or if no files at all were scanned. */
export function scanForSecretNames(roots: { dir: string; required: boolean }[], names: string[]): ScanResult {
  let filesScanned = 0;
  const hits: ScanResult['hits'] = [];
  for (const { dir, required } of roots) {
    if (!existsSync(dir)) {
      if (required) throw new Error(`secrets guard: required directory missing: ${dir} (run npm run build)`);
      continue;
    }
    for (const file of walk(dir)) {
      if (/\.(avif|webp|jpe?g|png|woff2?|ico|mp4)$/i.test(file)) continue; // binary assets cannot hold names meaningfully
      filesScanned++;
      const text = readFileSync(file, 'utf8');
      for (const name of names) if (text.includes(name)) hits.push({ file, name });
    }
  }
  if (filesScanned === 0) throw new Error('secrets guard: scanned 0 files; refusing to pass');
  return { filesScanned, hits };
}

// ---- Import-graph reachability (C-0015-6, DEF-S2-008-01) ----

const EXTS = ['.ts', '.tsx', '.astro', '.js', '.mjs', '.jsx', '.mts', '.cjs'];

/**
 * Specifiers are extracted by regex: static `import ... from 'x'`, side-effect `import 'x'`, `export ... from 'x'`
 * (covers `export * from`), and dynamic `import('x')` with a string literal. `import type` is deliberately FOLLOWED:
 * it is erased today, but a one-word edit turns it into a value import, so a server-only module reachable even by
 * type is treated as a boundary violation (conservative; false positives are fixed by moving the type).
 * Non-literal dynamic imports cannot be resolved statically and are not followed.
 */
export function extractSpecifiers(text: string): string[] {
  const out = new Set<string>();
  const patterns = [
    /\b(?:import|export)\s+(?:type\s+)?[^'";]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /\bimport\s*['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) out.add(m[1] as string);
  return [...out];
}

function isFile(p: string): boolean {
  return existsSync(p) && statSync(p).isFile();
}

/** Resolve a specifier to a file inside srcRoot, trying exact, extension, and index resolution. Bare packages return null. */
export function resolveSpecifier(from: string, spec: string, srcRoot: string): string | null {
  let base: string;
  if (spec.startsWith('.')) base = resolve(dirname(from), spec);
  else if (spec.startsWith('@/') || spec.startsWith('~/')) base = resolve(srcRoot, spec.slice(2));
  else return null;
  const candidates = [base, ...EXTS.map((e) => base + e), ...EXTS.map((e) => join(base, 'index' + e))];
  // ESM-style '.js' specifiers that point at '.ts' sources
  const m = /\.(m?)js$/.exec(base);
  if (m) candidates.push(base.replace(/\.m?js$/, m[1] ? '.mts' : '.ts'), base.replace(/\.m?js$/, '.tsx'));
  return candidates.find(isFile) ?? null;
}

export interface ReachResult {
  rootsPresent: string[];
  rootsAbsent: string[];
  entryFiles: number;
  modulesScanned: number;
  hits: { file: string; name: string; via: string }[];
}

/**
 * Walk the static import graph from every file under each root dir, scan every reachable module for server-only
 * names. Absent roots are reported explicitly (never silently treated as a pass).
 */
export function scanReachableFromRoots(rootDirs: string[], srcRoot: string, names: string[]): ReachResult {
  const rootsPresent = rootDirs.filter((d) => existsSync(d));
  const rootsAbsent = rootDirs.filter((d) => !existsSync(d));
  const entries = rootsPresent.flatMap((d) => walk(d)).filter((f) => EXTS.some((e) => f.endsWith(e)));
  const seen = new Map<string, string>(); // file -> the entry that first reached it
  const queue: [string, string][] = entries.map((f) => [f, f]);
  const hits: ReachResult['hits'] = [];
  while (queue.length) {
    const [file, via] = queue.pop() as [string, string];
    if (seen.has(file)) continue;
    seen.set(file, via);
    const text = readFileSync(file, 'utf8');
    for (const name of names) if (text.includes(name)) hits.push({ file, name, via });
    for (const spec of extractSpecifiers(text)) {
      const target = resolveSpecifier(file, spec, srcRoot);
      if (target && !seen.has(target)) queue.push([target, via]);
    }
  }
  return { rootsPresent, rootsAbsent, entryFiles: entries.length, modulesScanned: seen.size, hits };
}
