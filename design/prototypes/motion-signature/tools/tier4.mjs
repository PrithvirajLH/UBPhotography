// tools/tier4.mjs - Tier 4 and tier-routing checks (AC2):
//  (1) the rest composition is the same DOM at every tier: stage + rail + wall label of T4 vs T1 / T2 / T3 at rest
//      (390 x 844 @2.75 and 1440 x 900 @2), pixel-identical expected (tiers.md 6 quality bar);
//  (2) reduced motion (?reduced=1) and ?tier=4 fetch no motion module (no t3.js, t12-*.js, glsl.js or three);
//  (3) with WebGL disabled in the browser (--disable-3d-apis): ?tier=4 renders the complete composition, the automatic
//      selection lands on T3 (rule C1), and a forced ?tier=2 falls back to T3 instead of failing.
import { launch, open, save, decodePNG } from './lib.mjs';

const out = { restIdentity: [], noMotionJs: [], webglDisabled: [] };
let browser = await launch();
for (const [vp, dpr] of [[[390, 844], 2.75], [[1440, 900], 2]]) {
  const imgs = {};
  for (const t of [4, 1, 2, 3]) {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dpr, isMobile: vp[0] < 600, hasTouch: vp[0] < 600 });
    const page = await ctx.newPage(); await open(page, `tier=${t}&clock=manual`);
    await page.evaluate(() => __ubPerf.clock.step(16.667));
    const box = await page.evaluate(() => { const a = document.querySelector('#stage').getBoundingClientRect(), b = document.querySelector('#label').getBoundingClientRect(); return { x: 0, y: a.top, width: innerWidth, height: Math.ceil(b.bottom - a.top + 8) }; });
    imgs[t] = decodePNG(await page.screenshot({ clip: box }));
    await ctx.close();
  }
  for (const t of [1, 2, 3]) {
    const A = imgs[4], B = imgs[t]; let diff = 0, maxd = 0;
    for (let i = 0; i < A.data.length; i += 4) { const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])); if (d) { diff++; maxd = Math.max(maxd, d); } }
    out.restIdentity.push({ viewport: vp.join('x'), compare: `T4 vs T${t} at rest`, pixels: A.w * A.h, differing: diff, maxChannelDiff: maxd, pass: diff === 0 });
  }
}
console.table(out.restIdentity);

for (const q of ['reduced=1', 'tier=4', 'tier=3', 'tier=2&renderer=raw', 'tier=2&renderer=three']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage(); const reqs = [];
  page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.endsWith('.js')) reqs.push(u.pathname.split('/').slice(-2).join('/')); });
  await open(page, q); await page.waitForTimeout(500);
  const t = await page.evaluate(() => __ubPerf.tier.tier);
  const motion = reqs.filter((p) => !/shell\.js|core\.js/.test(p));
  out.noMotionJs.push({ query: q, tier: t, jsRequested: reqs.join(' '), motionModules: motion.join(' ') || 'none', pass: q === 'reduced=1' || q === 'tier=4' ? motion.length === 0 && t === 4 : true });
  await ctx.close();
}
console.table(out.noMotionJs);
await browser.close();

browser = await launch(['--disable-3d-apis']);
for (const q of ['tier=4', '', 'tier=2']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await open(page, q || 'x=1');
  const s = await page.evaluate(() => ({ tier: __ubPerf.tier.tier, reasons: __ubPerf.tier.reasons.join('; '), canvases: document.querySelectorAll('canvas').length, img: document.querySelector('#photo').complete && document.querySelector('#photo').naturalWidth > 0, rail: !document.querySelector('#rail').hidden, label: document.querySelector('#label').textContent }));
  await page.evaluate(() => __ubPerf.input('next')); await page.waitForTimeout(1200);
  const after = await page.evaluate(() => ({ shown: __ubPerf.shown.i, count: document.querySelector('#count').textContent }));
  out.webglDisabled.push({ query: q || '(automatic)', ...s, afterNext: after, pageErrors: errs.length, pass: errs.length === 0 && s.img && s.rail && after.shown === 1 && (q === '' ? s.tier === 3 : q === 'tier=4' ? s.tier === 4 : s.tier === 3) });
  await ctx.close();
}
console.table(out.webglDisabled.map((r) => ({ ...r, afterNext: JSON.stringify(r.afterNext), label: r.label.slice(0, 40) })));
await browser.close();
save('tier4.json', { measuredAt: new Date().toISOString(), ...out });
