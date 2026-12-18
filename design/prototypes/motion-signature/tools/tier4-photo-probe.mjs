// tools/tier4-photo-probe.mjs - DEF-S1-006-05 follow-up: repeated photo-interior captures at 390 x 844 @2.75 (20 px inset from the
// photo edges, so no shadow is included), each compared with one Tier 4 reference load. n/max = differing pixels / max channel
// difference; OUT(...) marks a whole-photo difference (> 100,000 px). Usage: node tools/tier4-photo-probe.mjs [reps]. Desktop emulation.
import { launch, open, decodePNG, save } from './lib.mjs';
const browser = await launch(); const REPS = +process.argv[2] || 12;
const cap = async (t) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await open(page, `tier=${t}&clock=manual`); await page.evaluate(() => __ubPerf.clock.step(16.667));
  await page.evaluate(async () => { try { await document.querySelector('#photo').decode(); } catch {} await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  const box = await page.evaluate(() => { const p = document.querySelector('#photo').getBoundingClientRect(); return { x: p.left + 20, y: p.top + 20, width: p.width - 40, height: p.height - 40 }; });
  const img = decodePNG(await page.screenshot({ clip: box })); await ctx.close(); return img; };
const ref = await cap(4); const res = {};
for (let r = 0; r < REPS; r++) for (const t of [4, 1, 2, 3]) { const B = await cap(t); let n = 0, mx = 0; for (let i = 0; i < ref.data.length; i += 4) { const d = Math.max(Math.abs(ref.data[i] - B.data[i]), Math.abs(ref.data[i + 1] - B.data[i + 1]), Math.abs(ref.data[i + 2] - B.data[i + 2])); if (d) { n++; mx = Math.max(mx, d); } }
  const k = 'T' + t; (res[k] ??= []).push(n > 100000 ? `OUT(${n},${mx})` : `${n}/${mx}`); }
console.log(JSON.stringify(res, null, 0)); save('tier4-photo-probe.json', { measuredAt: new Date().toISOString(), reps: REPS, reference: 'one T4 load', results: res }); await browser.close();
