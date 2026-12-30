// QA S2-028 mutation runner: node mutate.mjs <worktree> <outdir>. Applies each mutant to the worktree SOURCE, runs the target tests, restores via git checkout.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const [wt, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const T = 'src/lib/content/types.ts', U = 'src/lib/security/sanitise/url.ts', P = 'src/sections/definitions/pages.ts';
const emailRefine = '.refine((s) => validateEmail(s).ok, {';
const overwrite = /\.check\(\s*z\.overwrite\(\(s\) => \{\s*const r = validateEmail\(s\);\s*return r\.ok \? r\.email : s;\s*\}\),\s*\)/;
const muts = [
  ['M1-restore-regex', T, (s) => s.replace(emailRefine, '.refine((s) => s.length <= 254 && /^[^\\s@<>?&,;"]+@[^\\s@<>?&,;"]+\\.[^\\s@<>?&,;"]+$/.test(s), {')],
  ['M2-always-accept', T, (s) => s.replace(emailRefine, '.refine((s) => true, {')],
  ['M3-skip-overwrite', T, (s) => s.replace(overwrite, '')],
  ['M4-regex-and-legacy-lowercase', T, (s) => s.replace(overwrite, '.check(z.overwrite((s) => { const t = s.trim(); const at = t.lastIndexOf("@"); return at < 0 ? t : t.slice(0, at + 1) + t.slice(at + 1).toLowerCase(); }))').replace(emailRefine, '.refine((s) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(s), {')],
  ['M5-drop-U+061C', U, (s) => s.replace('\\u061C', '')],
  ['M6-drop-U+180E', U, (s) => s.replace('\\u180E', '')],
  ['M7-legal-120-30000', P, (s) => s.replace('maxBlocks: 100, maxChars: 20000', 'maxBlocks: 120, maxChars: 30000')],
];
const files = ['tests/unit/content/email-parity.test.ts', 'tests/unit/sanitise/url.test.ts', 'tests/unit/content/registry-sanitisation.test.ts', 'tests/unit/qa-probes/s2-028.probe.test.ts'];
const rows = [];
for (const [name, f, fn] of muts) {
  const p = path.join(wt, f);
  const orig = fs.readFileSync(p, 'utf8');
  const mutated = fn(orig);
  if (mutated === orig) { rows.push({ name, applied: false }); continue; }
  fs.writeFileSync(p, mutated);
  const r = spawnSync('cmd', ['/c', 'npx', 'vitest', 'run', ...files], { cwd: wt, encoding: 'utf8' });
  fs.writeFileSync(path.join(out, name + '.txt'), r.stdout + r.stderr);
  spawnSync('git', ['checkout', '--', f], { cwd: wt });
  const m = /Tests\s+(?:(\d+) failed \| )?(\d+) passed/.exec(r.stdout + r.stderr);
  rows.push({ name, applied: true, exit: r.status, failed: m && m[1] ? +m[1] : 0, killed: r.status !== 0 });
}
const st = spawnSync('git', ['status', '--porcelain', '--', 'src'], { cwd: wt, encoding: 'utf8' }).stdout;
console.log(JSON.stringify(rows, null, 1)); console.log('src dirty after restore:', JSON.stringify(st));
