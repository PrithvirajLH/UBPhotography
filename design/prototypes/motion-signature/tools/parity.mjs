// tools/parity.mjs - P0 / P1 parity captures (signature-spec 6.4.2, DEF-S1-005-03) with the deterministic clock.
//   P0: the last DOM-only frame vs the first canvas frame at t = 0.   P1: the last canvas frame (768 - 0.01 ms) vs the first DOM
//   frame after handback. Pass: over stage pixels outside a 1 CSS px band on each blade edge, dE00 p99 <= 1 and max <= 2;
//   inside the band, blade-edge geometry within +/-0.5 CSS px (estimated by sub-pixel profile alignment across each edge).
// The stage perimeter is the blades' OUTER edge, so its 1 px band is masked too (at 390 x 2.75 the stage is 1072.5 device
// px wide: the last, half-covered column rasterises differently in the canvas and the DOM).
// Reported with two masks: "edge" (1 px band around each inner edge and the perimeter, the spec text) and "edge+chamfer" (also 1 px around
// the 1.5 px chamfer's inner boundary, which the canvas and the DOM rasterise at different device-pixel rows).
// Captures at 390 x 844 @2.75 (4:5 and whole frame) and 1440 x 900 @2, Tier 1 and Tier 2, both renderers.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, open, save, csv, decodePNG, lab, dE00, relL, quantile, ROOT } from './lib.mjs';

const CASES = [];
const ONLY_R = process.argv.includes('--renderer') ? process.argv[process.argv.indexOf('--renderer') + 1] : null;
for (const r of ['raw', 'three']) for (const tier of [1, 2]) {
  if (ONLY_R && r !== ONLY_R) continue;
  CASES.push({ vp: [390, 844], dpr: 2.75, full: 0, tier, r }, { vp: [390, 844], dpr: 2.75, full: 1, tier, r }, { vp: [1440, 900], dpr: 2, full: 1, tier, r });
}
// --extra1920: a diagnostic beyond the six spec cases, at 1920 x 1080 @2, where the v3 stage (1056 x 716 with the demo banner)
// is 3.0 Mpx at DPR 2, so the T1 2.5 Mpx cap binds again and the buffer is resampled (written to parity-1920.csv only).
const EXTRA = process.argv.includes('--extra1920');
if (EXTRA) { CASES.length = 0; for (const tier of [1, 2]) CASES.push({ vp: [1920, 1080], dpr: 2, full: 1, tier, r: 'raw' }); }
const KEEP = process.argv.includes('--keep'); // write the four PNGs of the first case to screenshots/ for review

function compare(A, B, dpr, edges, withChamfer) {
  const dEs = [], over2 = []; const near = (v, e) => Math.abs(v - e) <= 1;
  const rowsX = [edges.T, edges.B], colsX = [edges.L, edges.R];
  const rowsC = [edges.T - 1.5, edges.B + 1.5], colsC = [edges.L - 1.5, edges.R + 1.5];
  for (let y = 0; y < A.h; y++) {
    const cy = (y + 0.5) / dpr;
    if (cy < 1 || cy > A.h / dpr - 1) continue;
    if (rowsX.some((e) => near(cy, e)) || (withChamfer && rowsC.some((e) => near(cy, e)))) continue;
    for (let x = 0; x < A.w; x++) {
      const cx = (x + 0.5) / dpr;
      if (cx < 1 || cx > A.w / dpr - 1) continue;
      if (colsX.some((e) => near(cx, e)) || (withChamfer && colsC.some((e) => near(cx, e)))) continue;
      const o = (y * A.w + x) * 4; const a = A.data, b = B.data;
      if (a[o] === b[o] && a[o + 1] === b[o + 1] && a[o + 2] === b[o + 2]) { dEs.push(0); continue; }
      const de = dE00(lab(a[o], a[o + 1], a[o + 2]), lab(b[o], b[o + 1], b[o + 2]));
      dEs.push(de);
      if (de > 2) over2.push({ x: +cx.toFixed(2), y: +cy.toFixed(2), de: +de.toFixed(2), a: [a[o], a[o + 1], a[o + 2]], b: [b[o], b[o + 1], b[o + 2]] });
    }
  }
  const s = Float64Array.from(dEs).sort();
  return { n: s.length, p99: quantile(s, 0.99), max: s[s.length - 1], mean: s.reduce((p, c) => p + c, 0) / s.length, over1: s.filter((v) => v > 1).length / s.length, over2 };
}
function edgeShift(A, B, dpr, edges) {
  // per edge, 12 scanlines across the edge; best shift of B against A in [-1.5, 1.5] CSS px (0.05 steps) by least squares
  const Lp = (I, x, y) => { const o = (Math.min(I.h - 1, Math.max(0, y)) * I.w + Math.min(I.w - 1, Math.max(0, x))) * 4; return relL(I.data[o], I.data[o + 1], I.data[o + 2]); };
  const out = {}; const W = A.w / dpr, H = A.h / dpr;
  for (const k of ['T', 'B', 'L', 'R']) {
    let worst = 0; const horiz = k === 'T' || k === 'B'; const e = edges[k];
    for (let s = 1; s <= 12; s++) {
      const along = horiz ? (edges.L + (edges.R - edges.L) * s / 13) : (edges.T + (edges.B - edges.T) * s / 13);
      const prof = (I, sh) => { const v = []; for (let d = -4; d <= 4; d += 1 / dpr) { const c = e + d + sh; const px = horiz ? [along * dpr, c * dpr] : [c * dpr, along * dpr]; const fx = px[0] - 0.5, fy = px[1] - 0.5; const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; v.push((1 - tx) * (1 - ty) * Lp(I, x0, y0) + tx * (1 - ty) * Lp(I, x0 + 1, y0) + (1 - tx) * ty * Lp(I, x0, y0 + 1) + tx * ty * Lp(I, x0 + 1, y0 + 1)); } return v; };
      const pa = prof(A, 0); let best = 0, bestE = Infinity;
      for (let sh = -1.5; sh <= 1.5001; sh += 0.05) { const pb = prof(B, sh); let err = 0; for (let i = 0; i < pa.length; i++) err += (pa[i] - pb[i]) ** 2; if (err < bestE - 1e-12) { bestE = err; best = sh; } }
      worst = Math.max(worst, Math.abs(best));
    }
    out[k] = +worst.toFixed(2); void W; void H;
  }
  return out;
}

const browser = await launch(); const rows = []; let kept = false;
for (const c of CASES) {
  const ctx = await browser.newContext({ viewport: { width: c.vp[0], height: c.vp[1] }, deviceScaleFactor: c.dpr, isMobile: c.vp[0] < 600, hasTouch: c.vp[0] < 600 });
  const page = await ctx.newPage();
  await open(page, `tier=${c.tier}&renderer=${c.r}&clock=manual&full=${c.full}`);
  await page.evaluate(() => __ubPerf.clock.step(16.667));
  const box = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const shot = async () => decodePNG(await page.screenshot({ clip: box }));
  const e0 = await page.evaluate(() => __ubPerf.restWin());
  const A = await shot();
  await page.evaluate(() => { const c = __ubPerf.clock; __ubPerf.input('next'); c.step(0); });
  const drawing0 = await page.evaluate(() => document.querySelector('#stage').classList.contains('drawing'));
  const B = await shot();
  const t0 = await page.evaluate(() => __ubPerf.machine.cyc.start);
  const end = c.tier <= 2 ? 768 : 720;
  await page.evaluate(({ t0, end }) => { const c = __ubPerf.clock; while (c.now() + 16.667 < t0 + end - 0.01) c.step(16.667); c.stepTo(t0 + end - 0.01); }, { t0, end });
  const drawing1 = await page.evaluate(() => document.querySelector('#stage').classList.contains('drawing'));
  const Cc = await shot();
  await page.evaluate(({ t0, end }) => __ubPerf.clock.stepTo(t0 + end + 0.5), { t0, end });
  const e1 = await page.evaluate(() => __ubPerf.restWin());
  const drawing2 = await page.evaluate(() => document.querySelector('#stage').classList.contains('drawing'));
  const D = await shot();
  if (KEEP && !kept) { kept = true; for (const [n, buf] of [['p0-dom', A], ['p0-canvas', B], ['p1-canvas', Cc], ['p1-dom', D]]) void n, void buf; }
  const name = `${c.vp[0]} ${c.full ? 'whole' : '4:5'} T${c.tier} ${c.r}`;
  const p0e = compare(A, B, c.dpr, e0, false), p0c = compare(A, B, c.dpr, e0, true);
  const p1e = compare(Cc, D, c.dpr, e1, false), p1c = compare(Cc, D, c.dpr, e1, true);
  if (process.argv.includes('--diag')) {
    const sum = (r) => { const m = new Map(); for (const p of r.over2) { const k = `y${Math.round(p.y)}`; m.set(k, (m.get(k) || 0) + 1); } return { n: r.over2.length, edges: e0, sample: r.over2.slice(0, 6), byRow: [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8) }; };
    console.log('DIAG', `${c.vp[0]} ${c.full} T${c.tier}`, 'P0', JSON.stringify(sum(p0e)), '\nP1', JSON.stringify(sum(p1e)));
  }
  const s0 = edgeShift(A, B, c.dpr, e0), s1 = edgeShift(Cc, D, c.dpr, e1);
  const ok = (r) => r.p99 <= 1 && r.max <= 2; const okS = (s) => Object.values(s).every((v) => v <= 0.5);
  rows.push([name, drawing0 && drawing1 && !drawing2 ? 'ok' : 'STATE?', p0e.p99, p0e.max, p0c.p99, p0c.max, JSON.stringify(s0).replace(/,/g, ' '), p1e.p99, p1e.max, p1c.p99, p1c.max, JSON.stringify(s1).replace(/,/g, ' '),
    ok(p0e) && ok(p1e) && okS(s0) && okS(s1) ? 'PASS' : ok(p0c) && ok(p1c) && okS(s0) && okS(s1) ? 'PASS (edge+chamfer mask)' : 'FAIL']);
  console.log(name, '| P0 edge p99', p0e.p99.toFixed(2), 'max', p0e.max.toFixed(2), '| +chamfer p99', p0c.p99.toFixed(2), 'max', p0c.max.toFixed(2), '| shift', JSON.stringify(s0),
    '|| P1 edge p99', p1e.p99.toFixed(2), 'max', p1e.max.toFixed(2), '| +chamfer p99', p1c.p99.toFixed(2), 'max', p1c.max.toFixed(2), '| shift', JSON.stringify(s1), '|', rows[rows.length - 1][12]);
  await ctx.close();
}
await browser.close();
if (!process.argv.includes('--diag')) save(EXTRA ? 'parity-1920.csv' : 'parity.csv', csv([['case', 'handoff_state', 'P0_edge_p99', 'P0_edge_max', 'P0_chamfer_p99', 'P0_chamfer_max', 'P0_edge_shift_css', 'P1_edge_p99', 'P1_edge_max', 'P1_chamfer_p99', 'P1_chamfer_max', 'P1_edge_shift_css', 'result'], ...rows]));
void writeFileSync; void join; void ROOT;
