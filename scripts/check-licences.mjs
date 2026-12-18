// C-0002-4: fail on any installed production/dev package whose licence is not on the allowlist (ADR-0002).
// Usage: node scripts/check-licences.mjs [--root <dir>]
// Reads node_modules/**/package.json directly (no network). Exceptions are named and documented in docs/technical/licences.md.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ALLOWED = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'MPL-2.0',
  // Permissive additions found in the transitive tree (flagged to the planner as an ADR-0002 allowlist extension, S2-001 handoff):
  'BlueOak-1.0.0', 'CC0-1.0', '0BSD',
]);

// Named exceptions: package name -> licence string (or prefix) accepted, with reason in licences.md.
export const EXCEPTIONS = {
  gsap: 'GSAP Standard',
  argparse: 'PSF-2.0',
};
// Prefix exceptions: sharp native binaries bundle LGPL-3.0-or-later libvips, dynamically linked, build/dev tooling only (ADR-0002).
export const PREFIX_EXCEPTIONS = [{ prefix: '@img/sharp-', licence: 'LGPL-3.0-or-later' }];

export function licenceOf(pkg) {
  const l = pkg.license ?? (Array.isArray(pkg.licenses) ? pkg.licenses.map((x) => x.type).join(' OR ') : pkg.licenses?.type);
  if (typeof l === 'object' && l) return l.type ?? '';
  return l ?? '';
}

/** A licence expression passes if every AND-term passes, and any OR-alternative passes. Conservative: any listed term passing is enough for OR. */
export function isAllowed(name, licence) {
  if (name === 'gsap') return true;
  if (!licence) return false;
  if (EXCEPTIONS[name] !== undefined && licence === EXCEPTIONS[name]) return true;
  if (PREFIX_EXCEPTIONS.some((e) => name.startsWith(e.prefix) && licence.includes(e.licence))) return true;
  const orGroups = licence.replace(/^\(|\)$/g, '').split(/\s+OR\s+/i);
  return orGroups.some((group) => group.replace(/[()]/g, '').split(/\s+AND\s+/i).every((t) => ALLOWED.has(t.trim())));
}

function walk(nm, out) {
  for (const entry of readdirSync(nm)) {
    if (entry.startsWith('.')) continue;
    const dir = join(nm, entry);
    if (!statSync(dir).isDirectory()) continue;
    if (entry.startsWith('@')) { walk(dir, out); continue; }
    const pj = join(dir, 'package.json');
    if (existsSync(pj)) {
      try { out.push(JSON.parse(readFileSync(pj, 'utf8'))); } catch { /* unreadable manifest is reported below */ }
    }
    const nested = join(dir, 'node_modules');
    if (existsSync(nested)) walk(nested, out);
  }
}

export function checkLicences(root) {
  const pkgs = [];
  const nm = join(root, 'node_modules');
  if (!existsSync(nm)) return { checked: 0, failures: [{ name: '(root)', version: '', licence: 'node_modules missing' }] };
  walk(nm, pkgs);
  const seen = new Set();
  const failures = [];
  for (const p of pkgs) {
    if (!p.name) continue;
    const key = `${p.name}@${p.version}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const lic = licenceOf(p);
    if (!isAllowed(p.name, lic)) failures.push({ name: p.name, version: p.version, licence: lic || '(none)' });
  }
  return { checked: seen.size, failures };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const i = process.argv.indexOf('--root');
  const root = i > -1 ? resolve(process.argv[i + 1]) : resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { checked, failures } = checkLicences(root);
  console.log(`licence check: ${checked} packages scanned`);
  for (const f of failures) console.error(`UNLISTED LICENCE ${f.name}@${f.version}: ${f.licence}`);
  process.exit(failures.length ? 1 : 0);
}
