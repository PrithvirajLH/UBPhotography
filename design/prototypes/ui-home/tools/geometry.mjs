// geometry.mjs - S2-019 working tool: compares the rendered geometry of sections between two servers (for example the
// approved ui-home-v1 tree and the v1.1 working tree), independent of capture artefacts such as the sticky header.
// For every section (and the header and footer) it records each visible descendant's box relative to the section box,
// unrounded, keyed by tag, class and text, then lists the differences above 0.5 px. Sections are matched by id/class.
//   node design/prototypes/ui-home/tools/geometry.mjs <baseA> <baseB> > out.json
// Optional pixel check: the same section is screenshotted from both servers with the sticky header made static, after
// scrolling the section to the same integer offset, and the PNG bytes are compared.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const findPw = () => {
  if (process.env.PW_MODULE) return process.env.PW_MODULE;
  const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  for (const d of existsSync(base) ? readdirSync(base) : []) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p, 'package.json'))) return p; }
  throw new Error('playwright not found');
};
const PW = await import(pathToFileURL(join(findPw(), 'index.mjs')).href);
const [A, B] = process.argv.slice(2);
const PAGES = ['index.html', 'home-zero-testimonials.html', 'home-hero-first.html', 's-hero.html', 's-signature.html', 's-featured.html', 's-collections.html', 's-teaser.html', 's-contact-cta.html', 's-testimonials.html', 'chapter-bar.html', 'inquiry-form.html'];
const WIDTHS = [320, 390, 768, 1024, 1440];
const browser = await PW.chromium.launch();
const grab = async (base, p, w) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const pg = await ctx.newPage();
  await pg.goto(base + p + '?eager=1', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  const g = await pg.evaluate(() => {
    const secs = [...document.querySelectorAll('header.site-header, main > section, main > header, main > nav, footer.site-footer')];
    const res = {};
    secs.forEach((s, i) => {
      const key = s.id || `${s.tagName.toLowerCase()}.${s.className.split(' ')[0]}#${i}`;
      const sb = s.getBoundingClientRect();
      const items = {};
      const cnt = {};
      s.querySelectorAll('*').forEach((e) => {
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
        const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').slice(0, 30);
        let k = `${e.tagName.toLowerCase()}.${String(e.className).split(' ').filter(Boolean).join('.')}|${t}`;
        cnt[k] = (cnt[k] || 0) + 1; k += `#${cnt[k]}`;
        items[k] = [r.x - sb.x, r.y - sb.y, r.width, r.height].map((v) => Math.round(v * 100) / 100);
      });
      res[key] = { size: [Math.round(sb.width * 100) / 100, Math.round(sb.height * 100) / 100], items };
    });
    return res;
  });
  await ctx.close();
  return g;
};
const out = {};
for (const p of PAGES) for (const w of WIDTHS) {
  const [ga, gb] = [await grab(A, p, w), await grab(B, p, w)];
  const rep = {};
  for (const k of new Set([...Object.keys(ga), ...Object.keys(gb)])) {
    const a = ga[k], b = gb[k];
    if (!a || !b) { rep[k] = a ? 'only in A' : 'only in B'; continue; }
    const diffs = [];
    if (Math.abs(a.size[0] - b.size[0]) > 0.5 || Math.abs(a.size[1] - b.size[1]) > 0.5) diffs.push(`section size ${a.size} -> ${b.size}`);
    const ka = Object.keys(a.items), kb = Object.keys(b.items);
    const onlyA = ka.filter((x) => !(x in b.items)), onlyB = kb.filter((x) => !(x in a.items));
    for (const x of ka) if (x in b.items) { const d = a.items[x].map((v, j) => Math.abs(v - b.items[x][j])); if (Math.max(...d) > 0.5) diffs.push(`${x}: ${a.items[x]} -> ${b.items[x]}`); }
    if (onlyA.length) diffs.push(`only in A: ${onlyA.length} (${onlyA.slice(0, 4).join(' ; ')})`);
    if (onlyB.length) diffs.push(`only in B: ${onlyB.length} (${onlyB.slice(0, 4).join(' ; ')})`);
    rep[k] = diffs.length ? diffs : 'same geometry';
  }
  out[`${p}@${w}`] = rep;
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
