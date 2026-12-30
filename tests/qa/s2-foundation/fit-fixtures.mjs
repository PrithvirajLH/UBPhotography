// QA fixtures for S2-002 (budget checker). Usage: node fit-fixtures.mjs <outDir>
// Builds fake `.cloudflare/output/v1/workers/default/assets` trees, each with a calibrated gzip size.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const base = process.argv[2];
const A = '.cloudflare/output/v1/workers/default/assets';
const gzLen = (s) => gzipSync(Buffer.from(s), { level: 9 }).length;
const fit = (target, wrap) => {
  const seed = randomBytes(80000).toString('hex');
  let lo = 1000;
  let hi = 160000;
  for (;;) {
    const m = (lo + hi) >> 1;
    const s = wrap(seed.slice(0, m));
    const g = gzLen(s);
    if (Math.abs(g - target) <= 40 || hi - lo <= 1) return [s, g];
    if (g < target) lo = m;
    else hi = m;
  }
};
const put = (name, files) => {
  const root = join(base, name);
  rmSync(root, { recursive: true, force: true });
  for (const [p, c] of Object.entries(files)) {
    const f = join(root, A, p);
    mkdirSync(join(f, '..'), { recursive: true });
    writeFileSync(f, c);
  }
};
const H = (x = '') => `<!doctype html><html><head>${x}</head><body>x</body></html>`;
const SCRIPT = '<script type="module" src="/_astro/a.js"></script>';
const out = {};

for (const [n, t] of [['js59', 59000], ['js61', 61000], ['js60_under', 59990], ['js60_over', 60030]]) {
  const [s, g] = fit(t, (x) => `const x="${x}";`);
  put(n, { 'index.html': H(SCRIPT), '_astro/a.js': s });
  out[n] = g;
}
for (const [n, t] of [['css29', 29000], ['css31', 31000]]) {
  const [s, g] = fit(t, (x) => `a{b:"${x}"}`);
  put(n, { 'index.html': H('<link rel="stylesheet" href="/_astro/a.css">'), '_astro/a.css': s });
  out[n] = g;
}
for (const [n, t] of [['html39', 39000], ['html41', 41000]]) {
  const [s, g] = fit(t, (x) => H() + `<p>${x}</p>`);
  put(n, { 'index.html': s });
  out[n] = g;
}
{
  const [a, ga] = fit(30500, (x) => `import"./b.js";const x="${x}";`);
  const [b, gb] = fit(30500, (x) => `export const y="${x}";`);
  put('js61_split', { 'index.html': H(SCRIPT), '_astro/a.js': a, '_astro/b.js': b });
  out.js61_split = [ga, gb];
}
{
  const [b, gb] = fit(61000, (x) => `export const y="${x}";`);
  put('js61_dynamic_only', { 'index.html': H(SCRIPT), '_astro/a.js': 'import("./b.js");', '_astro/b.js': b });
  out.js61_dynamic_only = gb;
}
put('three_name', { 'index.html': H(SCRIPT), '_astro/a.js': 'import"./three.module.js";', '_astro/three.module.js': 'export const a=1;' });
put('three_content', { 'index.html': H(SCRIPT), '_astro/a.js': 'import"./vendor-9f3a.js";', '_astro/vendor-9f3a.js': 'window.__THREE__="170";' });
put('three_dynamic_only', { 'index.html': H(SCRIPT), '_astro/a.js': 'import("./three.module.js");', '_astro/three.module.js': 'window.__THREE__="170";' });
const rb = (n) => randomBytes(n);
put('font81', { 'index.html': H('<link rel="stylesheet" href="/a.css">'), 'a.css': '@font-face{font-family:A;src:url(/f1.woff2)}', 'f1.woff2': rb(81000) });
put('font79', { 'index.html': H('<link rel="stylesheet" href="/a.css">'), 'a.css': '@font-face{font-family:A;src:url(/f1.woff2)}', 'f1.woff2': rb(79000) });
put('font_2_preloads', { 'index.html': H('<link rel="preload" as="font" href="/f1.woff2" crossorigin><link rel="preload" as="font" href="/f2.woff2" crossorigin>'), 'f1.woff2': rb(1000), 'f2.woff2': rb(1000) });
put('font_preload_31k', { 'index.html': H('<link rel="preload" as="font" href="/f1.woff2" crossorigin>'), 'f1.woff2': rb(31000) });
put('font_3_families', { 'index.html': H('<link rel="stylesheet" href="/a.css">'), 'a.css': '@font-face{font-family:A;src:url(/f.woff2)}@font-face{font-family:B;src:url(/f.woff2)}@font-face{font-family:C;src:url(/f.woff2)}', 'f.woff2': rb(100) });
const lcpHtml = H().replace('<body>x', '<body><picture><source srcset="/i-828.avif 828w" type="image/avif"><img src="/i.jpg" fetchpriority="high" width="1" height="1"></picture>');
put('lcp101', { 'index.html': lcpHtml, 'i-828.avif': rb(101000), 'i.jpg': rb(10) });
put('lcp99', { 'index.html': lcpHtml, 'i-828.avif': rb(99000), 'i.jpg': rb(10) });
put('weight_home_710', { 'index.html': H().replace('<body>x', '<body><img src="/a.jpg"><img src="/b.jpg">'), 'a.jpg': rb(400000), 'b.jpg': rb(310000) });
put('weight_other_710', { 'index.html': H(), 'about/index.html': H().replace('<body>x', '<body><img src="/a.jpg"><img src="/b.jpg">'), 'a.jpg': rb(400000), 'b.jpg': rb(310000) });
put('third_party', { 'index.html': H('<script src="https://evil.example/x.js" defer></script>') });
put('zero_routes', { 'x.txt': 'hello' });
put('lazy_image_900k', { 'index.html': H().replace('<body>x', '<body><img src="/a.jpg" loading="lazy">'), 'a.jpg': rb(900000) });
const [mj, gm] = fit(2500, (x) => `const x="${x}";`);
put('motion_2_5k', { 'index.html': H('<script type="module" src="/_astro/motion.js"></script>'), '_astro/motion.js': mj });
out.motion = gm;
put('motion_chunk_initial', { 'index.html': H(SCRIPT), '_astro/a.js': 'import"./webgl-XYZ.js";', '_astro/webgl-XYZ.js': 'export const a=1' });
const [ec] = fit(41000, (x) => `const x="${x}";`);
put('motion_chunk_41k', { 'index.html': H(SCRIPT), '_astro/a.js': 'export const a=1', '_astro/easel-1.js': ec });
put('modulepreload_only', { 'index.html': H('<link rel="modulepreload" href="/_astro/a.js">'), '_astro/a.js': fit(61000, (x) => `const x="${x}";`)[0] });
put('css_background_2MB', { 'index.html': H('<link rel="stylesheet" href="/a.css">'), 'a.css': 'body{background:url(/big.jpg)}', 'big.jpg': rb(2000000) });
console.log(JSON.stringify(out));
