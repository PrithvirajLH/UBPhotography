// tools/zoom.mjs - designer working captures that the Playwright CLI cannot make (a clipped region at a higher device scale):
//   motion-signature-zoom2x-topleft-<tier>-1440-chromium.png   top-left stage corner at 1440 x 900 rest, 2x device scale (E4c, REV-S1-008-01)
//   motion-signature-zoom2x-topright-<tier>-1440-chromium.png  top-right corner, same
//   motion-signature-closed-<tier>-1440-chromium.png           the closed stage at 1440 (freeze 260 ms, inside the closed hold; E5 dither, DEF-S1-006-07)
//   motion-signature-closed-<tier>-1440-gain24.png         the same stage crop with its levels stretched x24 around the mat, to expose any banding
// Not review evidence (creative-reviewer captures its own). Library Playwright 1.66.0 via UB_PLAYWRIGHT (README section 1).
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { launch, open, ROOT, decodePNG, encodePNG } from './lib.mjs';

const SHOTS = join(ROOT, 'screenshots');
const browser = await launch();
for (const tier of [4, 2, 1]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); await open(page, `tier=${tier}&clock=manual`);
  const s = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await page.screenshot({ path: join(SHOTS, `motion-signature-zoom2x-topleft-t${tier}-1440-chromium.png`), clip: { x: s.x - 24, y: s.y - 24, width: 96, height: 72 } });
  await page.screenshot({ path: join(SHOTS, `motion-signature-zoom2x-topright-t${tier}-1440-chromium.png`), clip: { x: s.x + s.w - 72, y: s.y - 24, width: 96, height: 72 } });
  await ctx.close();
}
for (const tier of [1, 2, 3]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); await open(page, `tier=${tier}&clock=manual&freeze=260`, { frozen: true });
  const s = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const buf = await page.screenshot({ path: join(SHOTS, `motion-signature-closed-t${tier}-1440-chromium.png`), clip: s });
  const img = decodePNG(buf); const rgb = new Uint8Array(img.w * img.h * 3);
  for (let i = 0; i < img.w * img.h; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.max(0, Math.min(255, 128 + 4 * 6 * (img.data[i * 4 + c] - [251, 249, 244][c] + 3))); // x24 gain around the mat, so a 1-level band is a 24-level step
  writeFileSync(join(SHOTS, `motion-signature-closed-t${tier}-1440-gain24.png`), encodePNG(img.w, img.h, rgb));
  await ctx.close();
}
await browser.close();
console.log('written to', SHOTS);
