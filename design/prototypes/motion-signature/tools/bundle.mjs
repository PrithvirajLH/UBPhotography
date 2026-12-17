// tools/bundle.mjs - motion JS size per tier (AC4; budgets.md 2). Labelled "prototype measurement": a pre-signal for
// C-0005-1 / C-0005-2, not the build gate (S2-009 measures the real build).
//  (a) as served by this prototype (unbundled ES modules; three = the vendored single file, NOT tree-shaken);
//  (b) bundled + minified + tree-shaken with esbuild 0.25.12 (run through npx into the OS temp folder; nothing is installed
//      in the repo), which is what a production chunk would look like.
// GSAP is not used and was not tried (motion-tokens.md 6: no sequence requires it), so no with-GSAP figure is reported.
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { ROOT, save, npx } from './lib.mjs';

const f = (p) => readFileSync(join(ROOT, p));
const gz = (b) => gzipSync(b, { level: 9 }).length, br = (b) => brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const kb = (n) => +(n / 1024).toFixed(2);
const sets = {
  shell: ['js/shell.js', 'js/core.js'], t3: ['js/t3.js'],
  t12raw: ['js/t12-raw.js', 'js/t12-common.js', 'js/glsl.js'], t12three: ['js/t12-three.js', 'js/t12-common.js', 'js/glsl.js', 'vendor/three-0.187.0/three.module.min.js']
};
const served = {};
for (const [k, files] of Object.entries(sets)) { const per = files.map((p) => ({ file: p, raw: f(p).length, gzip: gz(f(p)) })); served[k] = { files: per, gzipKB: kb(per.reduce((a, x) => a + x.gzip, 0)) }; }

// (b) esbuild bundles. Entry stubs make each chunk explicit; core.js is shared, so each chunk is measured with and without it.
const tmp = mkdtempSync(join(tmpdir(), 'ub-bundle-'));
const esb = async (entryCode, name, externalCore) => {
  const entry = join(tmp, `${name}.entry.mjs`); writeFileSync(entry, entryCode);
  const outdir = join(tmp, name); const outfile = join(outdir, `${name}.entry.js`);
  // --splitting keeps dynamic imports (the lazy T3 and T1/2 chunks) out of the measured entry chunk
  const args = ['-y', 'esbuild@0.25.12', entry, '--bundle', '--splitting', '--minify', '--format=esm', '--legal-comments=none', `--outdir=${outdir}`, '--log-level=error'];
  if (externalCore) args.push('--external:*/core.js');
  await npx(args);
  const b = readFileSync(outfile); return { minBytes: b.length, gzipKB: kb(gz(b)), brotliKB: kb(br(b)) };
};
const abs = (p) => join(ROOT, p).replace(/\\/g, '/');
const bundled = {
  't4-shell (shell.js + core.js; includes the prototype panel and __ubPerf, which production gates out)': await esb(`import '${abs('js/shell.js')}';`, 'shell'),
  'core.js alone (shared runtime: geometry, lamp, machine, limiter, selectTier, FrameWindow)': await esb(`export * from '${abs('js/core.js')}';`, 'core'),
  't3 chunk (t3.js, core external)': await esb(`export * from '${abs('js/t3.js')}';`, 't3', true),
  't1/2 raw WebGL2 chunk (t12-raw + common + glsl, core external)': await esb(`export * from '${abs('js/t12-raw.js')}';`, 't12raw', true),
  't1/2 three.js chunk (t12-three + common + glsl + tree-shaken three 0.187.0, core external)': await esb(`export * from '${abs('js/t12-three.js')}';`, 't12three', true),
  'three 0.187.0 full module (reference)': await esb(`export * from '${abs('vendor/three-0.187.0/three.module.min.js')}';`, 'threefull')
};
const B = (k) => Object.entries(bundled).find(([n]) => n.startsWith(k))[1].gzipKB;
const totals = {
  'T4 motion JS (spec: 0 KB motion; shell controller <= 1 KB in production)': 'no T3/T1/2 module is fetched; only the shell (see the t4-shell row)',
  'T3 total = t3 chunk (core counted in the shell)': B('t3 chunk'),
  'T1/2 total, raw WebGL2 = t3 + t12 raw (spec: T3 module also loaded at T1/2)': +(B('t3 chunk') + B('t1/2 raw')).toFixed(2),
  'T1/2 total, three.js = t3 + t12 three': +(B('t3 chunk') + B('t1/2 three.js')).toFixed(2),
  'T1/2 total incl. core.js, raw': +(B('t3 chunk') + B('t1/2 raw') + B('core.js')).toFixed(2),
  'T1/2 total incl. core.js, three.js': +(B('t3 chunk') + B('t1/2 three.js') + B('core.js')).toFixed(2),
  'with GSAP': 'not measured: GSAP not used and not tried (motion-tokens.md 6)'
};
const res = { label: 'prototype measurement (gzip -9; KB = 1024 B); pre-signal for C-0005-1 / C-0005-2, not the build gate', measuredAt: new Date().toISOString(), servedUnbundled: served, esbuildBundled: bundled, totals };
save('bundle.json', res);
console.log('served (unbundled) gzip KB:', Object.fromEntries(Object.entries(served).map(([k, v]) => [k, v.gzipKB])));
console.table(Object.fromEntries(Object.entries(bundled).map(([k, v]) => [k.slice(0, 60), v])));
console.log(totals);
