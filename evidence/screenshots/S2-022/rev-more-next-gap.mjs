// REV-S2-022-01: gap between the More box (viewer.md §4.1 ds-v1.3) and the viewer nav row's Next target in viewer-caption.html.
import { pathToFileURL } from 'node:url';
const pw = await import(pathToFileURL('C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules/playwright/index.mjs').href);
const { chromium } = pw.default ?? pw;
const OUT = 'C:/Users/user/Downloads/ubPhoto/evidence/screenshots/S2-022/';
const b = await chromium.launch(); const res = {};
for (const [w, h] of [[390, 844], [844, 390], [375, 667], [320, 568]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage();
  await p.goto('http://127.0.0.1:4191/viewer-caption.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  res[`${w}x${h}`] = await p.evaluate(() => {
    const q = (el) => { const r = el.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1) }; };
    const more = q(document.querySelector('.v-more')); const spans = [...document.querySelectorAll('.v-nav span')].map(q); const next = spans[spans.length - 1];
    const navRow = q(document.querySelector('.v-nav'));
    return { more, next, navRow, verticalGap: +(next.y - more.b).toFixed(1), horizontalOverlap: +(Math.min(more.r, next.r) - Math.max(more.x, next.x)).toFixed(1), creditRowCentre: (() => { const r = document.querySelector('.v-credit').getBoundingClientRect(); return +((r.top + r.bottom) / 2).toFixed(1); })(), moreCentre: +((more.y + more.b) / 2).toFixed(1) };
  });
  if (w === 390) { const m = res[`${w}x${h}`]; await p.screenshot({ path: `${OUT}rev-more-next-adjacency-390x844.png`, clip: { x: 230, y: m.more.y - 70, width: 160, height: 184 } }); }
  await c.close();
}
await b.close(); console.log(JSON.stringify(res, null, 1));
