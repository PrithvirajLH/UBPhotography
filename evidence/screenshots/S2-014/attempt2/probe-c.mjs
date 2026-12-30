// REV-S2-014-02 probe C: horizontal overflow 19 pages x 9 widths; load weight at 390x844 DPR 1 and 2.75 (isMobile).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('C:/Users/user/Downloads/ubPhoto/package.json');
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:4189/', OUT = 'C:/Users/user/Downloads/ubPhoto/evidence/screenshots/S2-014/attempt2/';
const pages = ['index', 'work', 'work-list', 'work-empty', 'collection', 'project', 'project-2ch', 'project-12ch', 'films', 'film-states',
  's-work-index', 's-collection-projects', 's-films-index', 's-text-block', 's-story-media', 's-gallery-grid', 's-film-feature', 's-project-credits', 's-project-next'];
const widths = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
const b = await chromium.launch(); const out = { overflow: { checks: 0, fail: [] }, weight: {} };
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
for (const pg of pages) for (const w of widths) {
  await p.setViewportSize({ width: w, height: 900 }); await p.goto(BASE + pg + '.html', { waitUntil: 'load' }); await p.waitForTimeout(80);
  const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  out.overflow.checks++; if (r.sw > r.cw) out.overflow.fail.push(`${pg}@${w}: ${r.sw}>${r.cw}`);
}
await p.close();
for (const d of [1, 2.75]) for (const pg of ['work', 'collection', 'project', 'films']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: d, isMobile: d > 1, hasTouch: d > 1 }); const pp = await c.newPage();
  let tot = 0, img = 0; const imgs = [];
  pp.on('response', async (res) => { try { const body = await res.body(); tot += body.length; if (/\.(jpe?g|png|webp|avif)$/i.test(new URL(res.url()).pathname)) { img += body.length; imgs.push(res.url().split('/').pop()); } } catch {} });
  await pp.goto(BASE + pg + '.html', { waitUntil: 'networkidle' }); await pp.waitForTimeout(1200);
  out.weight[`${pg}@${d}`] = { tot, img, n: imgs.length, imgs }; await c.close();
}
await b.close(); writeFileSync(OUT + 'review-measure-c.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.overflow), Object.entries(out.weight).map(([k, v]) => `${k}: ${v.tot} (img ${v.img}, n ${v.n})`).join('\n'));
