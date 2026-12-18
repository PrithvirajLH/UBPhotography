// tools/geometry.mjs - measured stage geometry (signature-spec 1.1 v3) and rail-end behaviour (easel-rail.md @3a2b7a7 section 3).
//  (1) For each viewport and layout: header bottom, stage box, photo box, the four mat widths (photo edge to stage edge), the
//      header-to-stage gap and the formula's values from core.js, measured from the live DOM at Tier 4 and Tier 2.
//      Pass at >= 1024: |top mat - bottom mat| <= 2, |left mat - right mat| <= 2, |vertical mat - horizontal mat| <= 2 (even
//      on all sides) and gap >= 24 (DEF-S1-006-01). Pass below 600 for stage-inset: W = viewport - 40.
//  (2) Rail ends by default: on print 1 Prev is aria-disabled, focusable, and click / Enter / Space / ArrowLeft do nothing
//      (no cycle, counter unchanged, focus stays); on the last print the same for Next. With ?wrap=1 (test-only) the rail wraps.
// Desktop emulation, Chromium headless (real GPU via ANGLE unless UB_GPU=swiftshader). Writes results/geometry.json.
import { launch, open, save } from './lib.mjs';
import { stageGeometry } from '../js/core.js';

const VIEWS = [
  [320, 568, 'full'], [320, 568, 'inset'], [360, 640, 'full'], [360, 640, 'inset'], [390, 844, 'full'], [390, 844, 'inset'],
  [375, 667, 'full'], [768, 1024, 'full'], [1024, 768, 'full'], [1280, 800, 'full'], [1440, 900, 'full'], [1920, 1080, 'full']
];
const out = { measuredAt: new Date().toISOString(), method: 'desktop emulation; DOM getBoundingClientRect at rest; demo banner present (subtracted by the formula, PC-1b)', geometry: [], railEnds: [] };
const browser = await launch();

for (const [w, h, layout] of VIEWS) for (const tier of [4, 2]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 600 ? 2.75 : 2, isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await open(page, `tier=${tier}&clock=manual${layout === 'inset' ? '&layout=inset' : ''}`);
  const m = await page.evaluate(() => {
    const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: +b.left.toFixed(2), y: +b.top.toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2), r: +b.right.toFixed(2), b: +b.bottom.toFixed(2) }; };
    const banner = document.querySelector('.ph-banner').getBoundingClientRect().height;
    const rail = r('#rail'), cl = r('#rail .cluster'), ff = r('#btn-full');
    return { header: r('.site-header'), stage: r('#stage'), photo: r('#photo'), rail, railContent: { x: ff.x, r: cl.r }, banner, g: __ubPerf.g, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  const s = m.stage, p = m.photo;
  const mats = { top: +(p.y - s.y).toFixed(2), bottom: +(s.b - p.b).toFixed(2), left: +(p.x - s.x).toFixed(2), right: +(s.r - p.r).toFixed(2) };
  const gap = +(s.y - m.header.b).toFixed(2);
  const formula = stageGeometry(w, h, { banner: Math.round(m.banner), layout });
  const even = Math.abs(mats.top - mats.bottom) <= 2 && Math.abs(mats.left - mats.right) <= 2 && Math.abs(Math.min(mats.top, mats.bottom) - Math.min(mats.left, mats.right)) <= 2;
  let pass = s.w === formula.W && s.h === formula.H && !m.overflow;
  if (w >= 1024) pass = pass && even && gap >= 24;
  if (layout === 'inset') pass = pass && s.w === w - 40 && Math.abs(m.railContent.x - s.x) <= 0.5 && Math.abs(m.railContent.r - s.r) <= 0.5;
  out.geometry.push({ viewport: `${w}x${h}`, layout, tier, banner: m.banner, headerBottom: m.header.b, stage: s, photo: p, mats, gapHeaderToStage: gap,
    formula: { W: formula.W, H: formula.H, m: formula.m, gapTop: formula.gapTop, productionNoBanner: (({ W, H }) => ({ W, H }))(stageGeometry(w, h, { layout })) },
    railContent: m.railContent, evenMat: even, overflow: m.overflow, pass });
  await ctx.close();
}
console.table(out.geometry.map((r) => ({ vp: r.viewport, layout: r.layout, tier: r.tier, stage: `${r.stage.w}x${r.stage.h}@${r.stage.x},${r.stage.y}`, photo: `${r.photo.w}x${r.photo.h}`, mats: `${r.mats.top}/${r.mats.right}/${r.mats.bottom}/${r.mats.left}`, gap: r.gapHeaderToStage, prod: `${r.formula.productionNoBanner.W}x${r.formula.productionNoBanner.H}`, pass: r.pass })));

/* ---------- rail ends ---------- */
for (const [query, label] of [['tier=2&clock=manual', 'default T2'], ['tier=4&clock=manual', 'default T4'], ['tier=3&clock=manual', 'default T3'], ['tier=2&clock=manual&wrap=1', 'wrap=1 (test-only)']]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await open(page, query);
  const state = () => page.evaluate(() => ({ count: document.querySelector('#count').textContent, prev: document.querySelector('#btn-prev').getAttribute('aria-disabled'), next: document.querySelector('#btn-next').getAttribute('aria-disabled'),
    cycles: __ubPerf.perf.events.filter((e) => e.type === 'request').length, active: document.activeElement?.id || null, prevTab: document.querySelector('#btn-prev').tabIndex, nextTab: document.querySelector('#btn-next').tabIndex }));
  const settle = () => page.evaluate(() => { const c = __ubPerf.clock; for (let i = 0; i < 70; i++) c.step(16.667); });
  const rec = { query: label, steps: [] };
  rec.steps.push({ at: 'load', ...(await state()) });
  // at print 1: focus Prev, then click, Enter, Space, ArrowLeft
  await page.focus('#btn-prev');
  await page.click('#btn-prev', { force: true }); // force: Playwright treats aria-disabled as not actionable; a visitor's tap still fires click await settle();
  await page.keyboard.press('Enter'); await settle();
  await page.keyboard.press('Space'); await settle();
  await page.keyboard.press('ArrowLeft'); await settle();
  rec.steps.push({ at: 'print 1 after Prev click/Enter/Space/ArrowLeft', ...(await state()) });
  // go to the last print with ArrowRight (each settled)
  await page.focus('#btn-next');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowRight'); await settle(); }
  rec.steps.push({ at: 'after 6 x ArrowRight', ...(await state()) });
  await page.click('#btn-next', { force: true }); await settle(); await page.keyboard.press('Enter'); await settle(); await page.keyboard.press('ArrowRight'); await settle();
  rec.steps.push({ at: 'last print after Next click/Enter/ArrowRight', ...(await state()) });
  const s0 = rec.steps[0], s1 = rec.steps[1], s2 = rec.steps[2], s3 = rec.steps[3];
  rec.pass = label.startsWith('wrap')
    ? s1.count !== '1 of 7' && s3.count !== s2.count
    : s0.prev === 'true' && s0.next === null && s1.count === '1 of 7' && s1.cycles === 0 && s1.active === 'btn-prev' && s0.prevTab === 0
      && s2.count === '7 of 7' && s2.next === 'true' && s2.prev === null && s3.count === '7 of 7' && s3.cycles === s2.cycles && s3.active === 'btn-next';
  out.railEnds.push(rec);
  await ctx.close();
}
for (const r of out.railEnds) { console.log(r.query, r.pass ? 'PASS' : 'FAIL'); console.table(r.steps); }
await browser.close();
save('geometry.json', out);
