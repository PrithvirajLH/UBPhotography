// QA mutation runner (S2-030). Usage: node tests/qa/s2-030/mut.mjs <worktree> <outdir>
// Applies each textual mutant to <worktree>/scripts/check-budgets.mjs, runs the builder's vitest file and the QA node:test
// probes, records pass/fail, then restores the file. Exits 0 always; results are in <outdir>/mut-*.txt and summary.txt.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
const [wt, out] = [resolve(process.argv[2]), resolve(process.argv[3])];
mkdirSync(out, { recursive: true });
const file = join(wt, 'scripts/check-budgets.mjs');
const orig = readFileSync(file, 'utf8');
const mutants = [
  ['M1-ext-css-push-removed', "problems.push(`external CSS url() image before interaction ${r.external} in ${label} (size unknown)`);", ''],
  ['M1b-ext-img-push-removed', "problems.push(`external image before interaction ${r.external} (size unknown)`);", ''],
  ['M2a-data-skip-regex', '/^(data:|blob:|mailto:|tel:)/', '/^(blob:|mailto:|tel:)/'],
  ['M2b-css-skip-removed', "      const r = resolveRef(assetsDir, from, ref);\n      if (r.skip) continue;", "      const r = resolveRef(assetsDir, from, ref);"],
  ['M2c-img-skip-removed', "const r = resolveRef(assetsDir, htmlUrl, ref);\n    if (r.skip) continue;", "const r = resolveRef(assetsDir, htmlUrl, ref);"],
  ['M3-fragment-strip', ".split('#')[0].split('?')[0]", ".split('?')[0]"],
  ['M4-startsWith-hash (claimed equivalent)', "if (!ref || ref.startsWith('#')) continue;", "if (!ref) continue;"],
  ['M5-entity-decode-off', "cssUrlImages(decodeEntities(m[1] ?? m[2] ?? ''), htmlUrl", "cssUrlImages((m[1] ?? m[2] ?? ''), htmlUrl"],
  ['M6-import-strip-off', ".replace(/@font-face\\s*{[^}]*}/gi, '').replace(importRe, '')", ".replace(/@font-face\\s*{[^}]*}/gi, '')"],
  ['M7-import-cycle-guard-off', "if (importedSeen.has(r.file)) continue;", ""],
  ['M8-import-bytes-not-counted', "cssItems.push({ name: r.urlPath, gzip: gz(buf) });", ""],
  ['M9-import-not-scanned', "cssSources.push({ text: buf.toString('utf8'), from: r.urlPath, label: r.urlPath });", ""],
  ['M10-import-external-silent', "problems.push(`external CSS @import before interaction ${r.external} in ${src.label} (size unknown)`);", ""],
  ['M11-import-missing-silent', "problems.push(`missing stylesheet ${r.urlPath} (@import in ${src.label})`);", ""],
  ['M12-named-entity-amp-off', "amp: '&', ", ""],
];
const summary = [];
const sh = (cmd, args, t) => spawnSync(cmd, args, { cwd: wt, encoding: 'utf8', shell: true, timeout: t });
for (const [name, from, to] of mutants) {
  if (!orig.includes(from)) { summary.push(`${name}: NOT APPLIED (pattern not found)`); continue; }
  writeFileSync(file, orig.replace(from, to));
  const v = sh('npx', ['vitest', 'run', 'tests/unit/check-budgets/css-url.test.ts', 'tests/unit/check-budgets/check-budgets.test.ts'], 120000);
  const q = spawnSync(process.execPath, ['--test', join(process.cwd(), 'tests/qa/s2-030/css-url-probes.test.mjs')], { cwd: wt, encoding: 'utf8', env: { ...process.env, QA_BUDGETS: file }, timeout: 120000 });
  const vf = (v.stdout + v.stderr).match(/Tests\s+(.*)/)?.[1]?.trim() ?? `exit ${v.status} signal ${v.signal}`;
  const qf = (q.stdout + q.stderr).match(/ℹ fail (\d+)/)?.[1];
  writeFileSync(join(out, `mut-${name.split(' ')[0]}.txt`), v.stdout + v.stderr + '\n---- QA probes ----\n' + q.stdout + q.stderr);
  summary.push(`${name}: vitest exit ${v.status} (${vf}); QA probes fail=${qf} exit ${q.status} => ${v.status !== 0 ? 'KILLED by builder tests' : q.status !== 0 ? 'killed by QA probes only' : 'SURVIVED'}`);
}
writeFileSync(file, orig);
writeFileSync(join(out, 'mut-summary.txt'), summary.join('\n') + '\n');
console.log(summary.join('\n'));
