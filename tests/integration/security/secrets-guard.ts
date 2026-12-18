// C-0015-6 secrets guard (S2-008). Scans file trees for server-only secret NAMES. Fails when it scans 0 files.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
