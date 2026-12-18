// Reviewer: where are the P0/P1 parity residuals, and how big? Writes amplified diff maps (x20 per level) and crops.
import { writeFileSync } from 'node:fs';
import { launch, open, decodePNG, encodePNG, lab, dE00 } from './lib.mjs';
const OUT = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const cases = [{ vp: [1440, 900], dpr: 2, full: 1, tier: 1, r: 'three' }, { vp: [390, 844], dpr: 2.75, full: 1, tier: 2, r: 'three' }];
const browser = await launch();
for (const c of cases) {
  const ctx = await browser.newContext({ viewport: { width: c.vp[0], height: c.vp[1] }, deviceScaleFactor: c.dpr, isMobile: c.vp[0] < 600, hasTouch: c.vp[0] < 600 });
  const page = await ctx.newPage();
  await open(page, `tier=${c.tier}&renderer=${c.r}&clock=manual&full=${c.full}`);
  await page.evaluate(() => __ubPerf.clock.step(16.667));
  const box = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const shot = async () => decodePNG(await page.screenshot({ clip: box }));
  const A = await shot();
  await page.evaluate(() => { __ubPerf.input('next'); __ubPerf.clock.step(0); });
  const B = await shot();
  const n = A.w * A.h; const rgb = new Uint8Array(n * 3); let worst = { d: 0 }; const hist = { gt1: 0, gt2: 0, any: 0 };
  for (let i = 0; i < n; i++) {
    const o = i * 4; const dl = Math.max(Math.abs(A.data[o] - B.data[o]), Math.abs(A.data[o + 1] - B.data[o + 1]), Math.abs(A.data[o + 2] - B.data[o + 2]));
    const v = Math.min(255, dl * 20); rgb[i * 3] = v; rgb[i * 3 + 1] = v; rgb[i * 3 + 2] = v;
    if (dl) { hist.any++; const d = dE00(lab(A.data[o], A.data[o + 1], A.data[o + 2]), lab(B.data[o], B.data[o + 1], B.data[o + 2])); if (d > 1) hist.gt1++; if (d > 2) hist.gt2++; if (d > worst.d) worst = { d: +d.toFixed(2), x: i % A.w, y: Math.floor(i / A.w), css: [+(i % A.w / c.dpr).toFixed(1), +(Math.floor(i / A.w) / c.dpr).toFixed(1)], a: [...A.data.slice(o, o + 3)], b: [...B.data.slice(o, o + 3)], levels: dl }; }
  }
  const tag = `${c.vp[0]}-${c.full ? 'whole' : '45'}-t${c.tier}`;
  writeFileSync(`${OUT}parity-p0-diffx20-${tag}.png`, encodePNG(A.w, A.h, rgb));
  console.log(tag, 'device px', n, 'differing', hist.any, 'dE>1', hist.gt1, 'dE>2', hist.gt2, 'worst', JSON.stringify(worst));
  await ctx.close();
}
await browser.close();
