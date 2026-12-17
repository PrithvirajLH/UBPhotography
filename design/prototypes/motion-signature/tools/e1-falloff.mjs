// tools/e1-falloff.mjs - two composited-pixel checks read from Playwright screenshots:
//  (1) E1 profile (signature-spec 6.4.3): sample the wall below the stage at d = 0.5, 2, 4, 6 CSS px and compare with the
//      spec 1.2 table (+/-0.02 alpha). alpha(d) = 1 - V(d)/V(wall), mean of R, G, B (encoded-space black darkening).
//  (2) Falloff calibration (6.4.1): the calibration print (white / mid-grey / black) with the falloff at its peak
//      (__ubPerf.falloffPeak) vs the same print at rest. Pass: L_after / L_before >= 0.9075 on white; dL <= 0.10 on every patch.
import { launch, open, save, decodePNG, relL, lin } from './lib.mjs';
import { Phi, stageGeometry, lampOf, edgeShadow, TOK } from '../js/core.js';

const out = { e1: [], falloff: [] };
const browser = await launch();

/* ---------- (1) E1 ---------- */
for (const dpr of [4, 2.75]) for (const tier of [4, 2]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await open(page, `tier=${tier}&clock=manual`);
  const sb = await page.evaluate(() => document.querySelector('#stage').getBoundingClientRect().bottom);
  const g = await page.evaluate(() => __ubPerf.g);
  const clip = { x: 150, y: sb - 2, width: 40, height: 14 };
  const img = decodePNG(await page.screenshot({ clip }));
  const rowMean = (j) => { let s = [0, 0, 0]; for (let x = 0; x < img.w; x++) { const o = (j * img.w + x) * 4; s[0] += img.data[o]; s[1] += img.data[o + 1]; s[2] += img.data[o + 2]; } return s.map((v) => v / img.w); };
  const wallRow = rowMean(Math.round((2 + 10) * dpr)); // d = 10 px: alpha < 1e-6
  const prof = []; for (let j = 0; j < img.h; j++) { const d = (j + 0.5) / dpr - 2; const m = rowMean(j); prof.push([d, 1 - (m[0] / wallRow[0] + m[1] / wallRow[1] + m[2] / wallRow[2]) / 3]); }
  const at = (d) => { for (let i = 1; i < prof.length; i++) if (prof[i][0] >= d) { const [d0, a0] = prof[i - 1], [d1, a1] = prof[i]; return a0 + (a1 - a0) * (d - d0) / (d1 - d0); } return NaN; };
  const L = lampOf(g); const e1 = edgeShadow(g.H - L.y, g.u, L);
  for (const d of [0.5, 2, 4, 6]) {
    const exp = TOK.alphaShadow * Phi((e1.o - d) / e1.sigma), got = at(d), spec = { 0.5: 0.200, 2: 0.198, 4: 0.139, 6: 0.017 }[d];
    out.e1.push({ dpr, tier, d, measured: +got.toFixed(4), expected: +exp.toFixed(4), specTable: spec, diff: +(got - spec).toFixed(4), pass: Math.abs(got - spec) <= 0.02 });
  }
  await ctx.close();
}
console.log('E1 (wall below the stage, 390 x 844):'); console.table(out.e1);

/* ---------- (2) falloff calibration ---------- */
for (const tier of [2, 1]) for (const r of ['three', 'raw']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await open(page, `tier=${tier}&renderer=${r}&clock=manual&calib=1&frame=1`);
  await page.evaluate(() => __ubPerf.clock.step(16.667));
  const box = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const win = await page.evaluate(() => __ubPerf.restWin()); const g = await page.evaluate(() => __ubPerf.g);
  const before = decodePNG(await page.screenshot({ clip: box }));
  await page.evaluate(() => __ubPerf.falloffPeak(true));
  const after = decodePNG(await page.screenshot({ clip: box }));
  // patch sample points: 8 x 8 CSS px blocks inset 4 px from the corner of each patch nearest the stage's bottom-right
  const pw = win.R - win.L, ph = win.B - win.T, dpr = before.w / g.W;
  const patches = [['white', 2, 2], ['black', 2, 1], ['grey', 1, 2], ['grey (top-centre)', 0, 1]].map(([name, row, col]) => {
    const x1 = win.L + pw * (col + 1) / 3 - 4, y1 = win.T + ph * (row + 1) / 3 - 4; return { name, x0: x1 - 8, y0: y1 - 8, x1, y1 };
  });
  const L = lampOf(g), dmin = Math.hypot(L.x, L.y), dmax = Math.hypot(g.W - L.x, g.H - L.y);
  for (const p of patches) {
    let sb = 0, sa = 0, n = 0, vb = 0, va = 0;
    for (let y = Math.round(p.y0 * dpr); y < Math.round(p.y1 * dpr); y++) for (let x = Math.round(p.x0 * dpr); x < Math.round(p.x1 * dpr); x++) {
      const o = (y * before.w + x) * 4; sb += relL(before.data[o], before.data[o + 1], before.data[o + 2]); sa += relL(after.data[o], after.data[o + 1], after.data[o + 2]); vb += before.data[o]; va += after.data[o]; n++;
    }
    const Lb = sb / n, La = sa / n; const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2;
    const s = Math.min(1, Math.max(0, ((Math.hypot(cx - L.x, cy - L.y) - dmin) / (dmax - dmin) - 0.35) / 0.65)); const a = TOK.falloffMax * s * s * (3 - 2 * s);
    out.falloff.push({ tier, renderer: r, patch: p.name, byteBefore: +(vb / n).toFixed(2), byteAfter: +(va / n).toFixed(2), L_before: +Lb.toFixed(4), L_after: +La.toFixed(4), ratio: +(La / Lb).toFixed(4), dL: +(Lb - La).toFixed(4), predictedAlpha: +a.toFixed(4), predictedRatioIfWhite: +lin(255 * (1 - a)).toFixed(4),
      pass: p.name === 'white' ? La / Lb >= 0.9075 && Lb - La <= 0.10 : Lb - La <= 0.10 });
  }
  await ctx.close();
}
console.log('Falloff calibration (peak, alpha <= 10/255):'); console.table(out.falloff);
await browser.close();
save('e1-falloff.json', { measuredAt: new Date().toISOString(), label: 'desktop emulation (Chromium, real GPU), composited screenshot pixels', ...out });
