// QA S2-003: independent recomputation of the fallback metric overrides using @capsizecss/unpack (MIT; already installed as an
// Astro transitive dependency, not added by QA), compared with src/styles/fonts.json.
// Usage: QA_ROOT=<checkout> node tests/qa/s2-003/recompute-overrides.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.env.QA_ROOT ?? process.cwd());
const req = createRequire(path.join(ROOT, 'package.json'));
const { fromBuffer } = await import(pathToFileURL(req.resolve('@capsizecss/unpack')).href);
const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/styles/fonts.json'), 'utf8'));
const FB = { georgia: { a: 1878, d: -449, l: 0, u: 2048, w: 913 }, arial: { a: 1854, d: -434, l: 67, u: 2048, w: 913 } }; // capsize metrics 3.7.0
const pct = (x) => (x * 100).toFixed(3) + '%';
for (const [file, fb, key] of [['instrument-serif-400.woff2', FB.georgia, 'Instrument Serif Fallback'], ['instrument-sans-var.woff2', FB.arial, 'Instrument Sans Fallback']]) {
  const m = await fromBuffer(fs.readFileSync(path.join(ROOT, 'public/fonts', file)));
  const sa = (m.xWidthAvg / m.unitsPerEm) / (fb.w / fb.u);
  const ours = { 'size-adjust': pct(sa), 'ascent-override': pct(m.ascent / (m.unitsPerEm * sa)), 'descent-override': pct(Math.abs(m.descent) / (m.unitsPerEm * sa)) };
  console.log(file, JSON.stringify({ upm: m.unitsPerEm, ascent: m.ascent, descent: m.descent, lineGap: m.lineGap, xWidthAvg: m.xWidthAvg }));
  console.log('  capsize-unpack method :', JSON.stringify(ours));
  console.log('  fonts.json (builder)  :', JSON.stringify(man.fallbacks[key]));
  const b = man.fallbacks[key]; const num = (s) => parseFloat(s);
  console.log('  delta (pp)            :', ['size-adjust', 'ascent-override', 'descent-override'].map((k) => `${k} ${(num(b[k]) - num(ours[k])).toFixed(3)}`).join(', '));
  // Method-independent invariant: the fallback's rendered ascent/descent in em must equal the web font's metrics in em.
  // rendered(fallback) = override * size-adjust must equal font metric/upm.
  const sb = num(b['size-adjust']) / 100, ab = num(b['ascent-override']) / 100, db = num(b['descent-override']) / 100;
  console.log('  invariant ascent  : override*size-adjust =', (ab * sb).toFixed(5), 'vs font', (m.ascent / m.unitsPerEm).toFixed(5));
  console.log('  invariant descent : override*size-adjust =', (db * sb).toFixed(5), 'vs font', (Math.abs(m.descent) / m.unitsPerEm).toFixed(5));
}
