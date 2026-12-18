// Reviewer: rest identity flake. Repeats T4 vs T1/T3 at 390 @2.75 and saves a diff map + crops for the largest difference.
import { writeFileSync } from 'node:fs';
import { launch, open, decodePNG, encodePNG } from './lib.mjs';
const OUT = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const browser = await launch();
async function cap(t) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await open(page, `tier=${t}&clock=manual`);
  await page.evaluate(() => __ubPerf.clock.step(16.667));
  const meta = await page.evaluate(() => { const i = document.querySelector('#photo'); return { src: i.currentSrc.split('/').pop(), nw: i.naturalWidth, decoding: i.decoding }; });
  const box = await page.evaluate(() => { const a = document.querySelector('#stage').getBoundingClientRect(), b = document.querySelector('#label').getBoundingClientRect(); return { x: 0, y: a.top, width: innerWidth, height: Math.ceil(b.bottom - a.top + 8) }; });
  const img = decodePNG(await page.screenshot({ clip: box })); await ctx.close(); return { img, meta };
}
let worst = null; const rows = [];
for (let r = 0; r < 5; r++) {
  const A = await cap(4);
  for (const t of [1, 3]) {
    const B = await cap(t); let diff = 0, maxd = 0, sumA = 0, sumB = 0;
    // high-frequency energy (sharpness proxy): sum |x - x_right| on G channel
    for (let i = 0; i < A.img.data.length; i += 4) { const d = Math.max(Math.abs(A.img.data[i] - B.img.data[i]), Math.abs(A.img.data[i + 1] - B.img.data[i + 1]), Math.abs(A.img.data[i + 2] - B.img.data[i + 2])); if (d) { diff++; maxd = Math.max(maxd, d); } if ((i / 4) % A.img.w < A.img.w - 1) { sumA += Math.abs(A.img.data[i + 1] - A.img.data[i + 5]); sumB += Math.abs(B.img.data[i + 1] - B.img.data[i + 5]); } }
    const row = { run: r, compare: `T4 vs T${t} (stage+rail+label clip)`, px: A.img.w * A.img.h, differing: diff, maxd, hfT4: sumA, hfOther: sumB, hfRatio: +(sumB / sumA).toFixed(4), srcT4: A.meta.src, srcOther: B.meta.src };
    rows.push(row); console.log(JSON.stringify(row));
    if (!worst || diff > worst.diff) worst = { diff, A: A.img, B: B.img, t, r };
  }
}
if (worst && worst.diff > 0) {
  const { A, B } = worst; const n = A.w * A.h; const rgb = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) { const o = i * 4; const d = Math.max(Math.abs(A.data[o] - B.data[o]), Math.abs(A.data[o + 1] - B.data[o + 1]), Math.abs(A.data[o + 2] - B.data[o + 2])); rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = Math.min(255, d * 10); }
  writeFileSync(`${OUT}restid2-worst-diffx10-390.png`, encodePNG(A.w, A.h, rgb));
  // 200x200 device-px crops at the centre of both (for a side-by-side look)
  const crop = (I) => { const cw = 240, ch = 240, x0 = Math.floor(I.w * 0.45), y0 = Math.floor(I.h * 0.45); const o = new Uint8Array(cw * ch * 3); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const s = ((y0 + y) * I.w + x0 + x) * 4, d = (y * cw + x) * 3; o[d] = I.data[s]; o[d + 1] = I.data[s + 1]; o[d + 2] = I.data[s + 2]; } return encodePNG(cw, ch, o); };
  writeFileSync(`${OUT}restid2-worst-crop-T4-390.png`, crop(A)); writeFileSync(`${OUT}restid2-worst-crop-T${worst.t}-390.png`, crop(B));
  console.log('worst', worst.diff, 'T' + worst.t, 'run', worst.r);
}
await browser.close();
