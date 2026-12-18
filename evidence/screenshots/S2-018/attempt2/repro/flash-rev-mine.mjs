// tools/flash.mjs - SC 2.3.1 empirical check (signature-spec 8.3) on the prototype with the deterministic clock.
// One capture per 16.67 ms step (CDP Page.captureScreenshot, downscaled: 2x2 CSS px blocks at 390, 4x4 at 1440).
// Three counting methods, all reported:
//   A "frame-pair" (the spec 8.3 text): per consecutive frame pair, mark pixels with |dL| >= 0.10 where the darker state
//     < 0.80, separately for increases and decreases; the pair holds an increase (decrease) transition if the increase
//     (decrease) mask covers >= 25 % of a viewport-proportional 10-degree field (field positions on an 8 CSS px grid).
//     Events are kept PER FIELD POSITION, so a pair is two opposing changes in the same field (WCAG: "a pair of opposing
//     changes"); flashes = non-overlapping opposing pairs in the worst position and sliding 1000 ms window.
//     (v0 used one net sign per frame for the whole viewport; v1 split the signs but still paired an increase in one region
//     with a decrease in another, so one Tier 4 swap read as one flash. Both invented pairs.)
//   C "field mean" (corroborating; how PEAT / Harding-style analysers treat a region): the mean linear L of every field
//     position (8 px grid) is tracked with the same hysteresis (reversal >= 0.10, darker < 0.80); flashes = floor(transitions
//     / 2) in the worst position and window.
//   B "cumulative per pixel" (stricter; catches sweeping edges that change different pixels on different frames):
//     each pixel's luminance is tracked from its last extreme; a transition is a reversal of >= 0.10 with the darker
//     state < 0.80. Flashes in a window = the largest k such that >= 25 % of some field has >= 2k transitions per pixel
//     inside (t - 1000, t]. Non-normative upper bound: it ignores concurrency, so a narrow shadow band sweeping across a
//     field adds up as if it were area (spec 6.3 rules moving bands, 13.7 % of a field, not a flash).
// Also logs, from the machine trace, every aperture decrease after the slot opens (P-slot requires zero).
// Binding reading (spec 8.3 v3 = ADR-0017 amendment 1 part G): method A per field position, at most one transition per
// position per frame pair, a flash = two opposing transitions over time; pass = A <= 2 in every 1000 ms window. The literal
// count (concurrent opposite changes paired) and method C are reported alongside; literal > 3 would be a defect.
// Usage: node tools/flash.mjs [--quick] [--vp 390|1440] [--tier N] [--workers 4]
import { launch, open, save, csv, decodePNG, relL } from './lib.mjs';

const FRAME = 1000 / 60;
const argv = process.argv.slice(2); const arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const QUICK = argv.includes('--quick');
const VPS = { 390: { w: 390, h: 844, scale: 0.5, mobile: true }, 1440: { w: 1440, h: 900, scale: 0.25 } };

function patterns(tier) {
  const P = [];
  if (process.env.T4ALT) { for (let f = 0; f < 7; f++) for (const I of [250, 267]) P.push({ name: `P-alt${I}-f${f}`, frame: f, dur: 3000, taps: Array.from({ length: Math.floor(3000 / I) }, (_, i) => ({ t: i * I, kind: i % 2 ? 'prev' : 'next' })) }); return P; }
  P.push({ name: 'P-burst', dur: 5000, taps: Array.from({ length: 50 }, (_, i) => ({ t: i * 100, kind: 'next' })) });
  const hold = [{ t: 0, kind: 'keyNext' }]; for (let t = 500; t < 5000; t += 33) hold.push({ t, kind: 'keyNext', repeat: true });
  P.push({ name: 'P-hold', dur: 5000, taps: hold });
  P.push({ name: 'P-alt6', dur: 5000, taps: Array.from({ length: 30 }, (_, i) => ({ t: i * 1000 / 6, kind: i % 2 ? 'prev' : 'next' })) });
  if (tier <= 3) for (const I of [334, 350, 367, 384, 400]) for (const ph of [0, 40]) {
    const taps = [{ t: 0, kind: 'next' }]; for (let i = 1; i * I + ph < 10000; i++) taps.push({ t: i * I + ph, kind: i % 2 ? 'prev' : 'next' });
    P.push({ name: `P-slot-${I}+${ph}`, dur: 10000, taps });
  }
  return QUICK ? P.filter((p) => ['P-burst', 'P-slot-334+0', 'P-slot-350+40'].includes(p.name)).map((p) => ({ ...p, dur: Math.min(p.dur, 4000) })) : P;
}

class Analyzer {
  constructor(w, h, cssPerPx, vpw) {
    Object.assign(this, { w, h, n: w * h, css: cssPerPx });
    this.fw = Math.max(1, Math.round((341 * vpw / 1024) / cssPerPx)); this.fh = Math.max(1, Math.round((256 * vpw / 1024) / cssPerPx));
    this.step = Math.max(1, Math.round(8 / cssPerPx)); this.need = 0.25 * this.fw * this.fh;
    this.prev = null; this.ref = new Float32Array(this.n); this.lo = new Float32Array(this.n); this.hi = new Float32Array(this.n); this.dir = new Int8Array(this.n);
    this.cap = 16; this.times = new Float64Array(this.n * this.cap).fill(-1e9); this.head = new Uint8Array(this.n);
    this.pairEvents = []; this.worstB = { k: 0, t: null, frac: 0 }; this.ii = new Float64Array((w + 1) * (h + 1));
    this.pos = []; for (let y = 0; y <= Math.max(0, h - this.fh); y += this.step) for (let x = 0; x <= Math.max(0, w - this.fw); x += this.step) this.pos.push([x, y]);
    const P = this.pos.length; this.cRef = new Float32Array(P); this.cLo = new Float32Array(P); this.cHi = new Float32Array(P); this.cDir = new Int8Array(P);
    this.cTimes = Array.from({ length: P }, () => []); this.worstC = { k: 0, t: null }; this.cInit = false;
  }
  maxFieldFrac(mask) { // integral image + slide the field
    const { w, h, fw, fh, step, ii } = this; const W1 = w + 1;
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += mask[y * w + x]; ii[(y + 1) * W1 + x + 1] = ii[y * W1 + x + 1] + row; } }
    let best = 0; const xs = Math.max(0, w - fw), ys = Math.max(0, h - fh);
    for (let y = 0; y <= ys; y += step) for (let x = 0; x <= xs; x += step) {
      const x1 = Math.min(w, x + fw), y1 = Math.min(h, y + fh);
      const s = ii[y1 * W1 + x1] - ii[y * W1 + x1] - ii[y1 * W1 + x] + ii[y * W1 + x]; if (s > best) best = s;
    }
    return best / (fw * fh);
  }
  push(rgba, t) {
    const { n } = this; const L = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = relL(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
    this.fieldMeans(L, t);
    if (!this.prev) { this.prev = L; this.ref.set(L); this.lo.set(L); this.hi.set(L); return; }
    // A: frame-pair, increases and decreases masked separately
    const up = new Uint8Array(n), dn = new Uint8Array(n); let cu = 0, cd = 0;
    for (let i = 0; i < n; i++) { const a = this.prev[i], b = L[i]; const d = b - a; if (Math.abs(d) >= 0.1 && Math.min(a, b) < 0.8) { if (d > 0) { up[i] = 1; cu++; } else { dn[i] = 1; cd++; } } }
    if (cu >= this.need) { const f = this.maxFieldFrac(up); if (f >= 0.25) { this.pairEvents.push({ t, sign: 1, frac: f }); this.perPos(up, 1, t); } }
    if (cd >= this.need) { const f = this.maxFieldFrac(dn); if (f >= 0.25) { this.pairEvents.push({ t, sign: -1, frac: f }); this.perPos(dn, -1, t); } }
    // B: cumulative per pixel
    let added = 0;
    for (let i = 0; i < n; i++) {
      const v = L[i]; let tr = 0;
      if (this.dir[i] === 0) {
        if (v > this.hi[i]) this.hi[i] = v; if (v < this.lo[i]) this.lo[i] = v;
        if (v - this.lo[i] >= 0.1 && this.lo[i] < 0.8) tr = 1; else if (this.hi[i] - v >= 0.1 && v < 0.8) tr = -1;
        if (tr) { this.dir[i] = tr; this.ref[i] = v; }
      } else if (this.dir[i] === 1) {
        if (v > this.ref[i]) this.ref[i] = v; else if (this.ref[i] - v >= 0.1 && v < 0.8) { tr = -1; this.dir[i] = -1; this.ref[i] = v; }
      } else {
        if (v < this.ref[i]) this.ref[i] = v; else if (v - this.ref[i] >= 0.1 && this.ref[i] < 0.8) { tr = 1; this.dir[i] = 1; this.ref[i] = v; }
      }
      if (tr) { this.times[i * this.cap + this.head[i]] = t; this.head[i] = (this.head[i] + 1) % this.cap; added++; }
    }
    this.prev = L;
    if (added) {
      const c = new Uint8Array(n);
      for (let i = 0; i < n; i++) { let k = 0; const o = i * this.cap; for (let j = 0; j < this.cap; j++) { const x = this.times[o + j]; if (x > t - 1000 + 1e-6 && x <= t + 1e-6) k++; } c[i] = k; }
      for (let k = 3; k >= 1; k--) {
        const m = new Uint8Array(n); let any = 0; for (let i = 0; i < n; i++) if (c[i] >= 2 * k) { m[i] = 1; any++; }
        if (any < this.need) continue;
        const f = this.maxFieldFrac(m);
        if (f >= 0.25) { if (k > this.worstB.k) this.worstB = { k, t, frac: f }; break; }
      }
    }
  }
  perPos(mask, sign, t) { // method A, per field position (maxFieldFrac has just filled this.ii from the mask)
    const { w, ii, fw, fh } = this; const W1 = w + 1; const need = 0.25 * fw * fh;
    this.aEv ??= Array.from({ length: this.pos.length }, () => []); this.worstA ??= { k: 0, t: null };
    for (let p = 0; p < this.pos.length; p++) {
      const [x, y] = this.pos[p]; const x1 = Math.min(w, x + fw), y1 = Math.min(this.h, y + fh);
      if (ii[y1 * W1 + x1] - ii[y * W1 + x1] - ii[y1 * W1 + x] + ii[y * W1 + x] < need) continue;
      const a = this.aEv[p]; const prev = a[a.length - 1];
      // concurrent opposite changes in one field (e.g. one photo swap: part brighter, part darker) are ONE transition of
      // either sign ('mixed', 2), not a pair; the literal count (lit) pairs them and is reported alongside.
      if (prev && prev.t === t) { if (prev.sign !== sign) { prev.sign = 2; prev.lit = true; const lr = []; for (const e of a) for (const sg of e.lit ? [1, -1] : [e.sign]) if (!lr.length || lr[lr.length - 1] !== sg) lr.push(sg); let l2 = 0, la = 0; for (const sg of lr) { if (la && sg === -la) { l2++; la = 0; } else la = sg; } if (l2 > (this.worstAlit ?? 0)) this.worstAlit = l2; } continue; }
      a.push({ t, sign }); while (a.length && a[0].t <= t - 1000 + 1e-6) a.shift();
      // a run of same-sign events is ONE transition still in progress (a sweep crossing the 25 % threshold on consecutive
      // frames), so runs collapse before pairing
      const runs = []; for (const e of a) if (!runs.length || e.sign === 2 || runs[runs.length - 1] !== e.sign) runs.push(e.sign);
      let pairs = 0, last = 0; for (const sg of runs) { if (last && (sg === 2 || last === 2 || sg === -last)) { pairs++; last = 0; } else last = sg; }
      const lruns = []; for (const e of a) for (const sg of e.lit ? [1, -1] : [e.sign]) if (!lruns.length || lruns[lruns.length - 1] !== sg) lruns.push(sg);
      let lit = 0; last = 0; for (const sg of lruns) { if (last && sg === -last) { lit++; last = 0; } else last = sg; }
      if (pairs > this.worstA.k) this.worstA = { k: pairs, t, pos: this.pos[p].map((v) => v * this.css), ev: a.map((e) => `${e.t.toFixed(0)}${e.sign === 2 ? "x" : e.sign > 0 ? "+" : "-"}`).join(" ") };
      if (lit > (this.worstAlit ?? 0)) this.worstAlit = lit;
    }
  }
  fieldMeans(L, t) { // method C
    const { w, ii, fw, fh } = this; const W1 = w + 1;
    for (let y = 0; y < this.h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += L[y * w + x]; ii[(y + 1) * W1 + x + 1] = ii[y * W1 + x + 1] + row; } }
    const area = fw * fh;
    for (let p = 0; p < this.pos.length; p++) {
      const [x, y] = this.pos[p]; const x1 = Math.min(w, x + fw), y1 = Math.min(this.h, y + fh);
      const v = (ii[y1 * W1 + x1] - ii[y * W1 + x1] - ii[y1 * W1 + x] + ii[y * W1 + x]) / area;
      if (!this.cInit) { this.cRef[p] = this.cLo[p] = this.cHi[p] = v; continue; }
      let tr = 0;
      if (this.cDir[p] === 0) {
        if (v > this.cHi[p]) this.cHi[p] = v; if (v < this.cLo[p]) this.cLo[p] = v;
        if (v - this.cLo[p] >= 0.1 && this.cLo[p] < 0.8) tr = 1; else if (this.cHi[p] - v >= 0.1 && v < 0.8) tr = -1;
        if (tr) { this.cDir[p] = tr; this.cRef[p] = v; }
      } else if (this.cDir[p] === 1) { if (v > this.cRef[p]) this.cRef[p] = v; else if (this.cRef[p] - v >= 0.1 && v < 0.8) { tr = -1; this.cDir[p] = -1; this.cRef[p] = v; } }
      else { if (v < this.cRef[p]) this.cRef[p] = v; else if (v - this.cRef[p] >= 0.1 && this.cRef[p] < 0.8) { tr = 1; this.cDir[p] = 1; this.cRef[p] = v; } }
      if (tr) { const a = this.cTimes[p]; a.push(t); while (a.length && a[0] <= t - 1000 + 1e-6) a.shift(); const k = Math.floor(a.length / 2); if (k > this.worstC.k) this.worstC = { k, t }; }
    }
    this.cInit = true;
  }
  resultA() {
    const ev = this.pairEvents; let worstTr = 0, worstPairs = 0;
    for (const e of ev) {
      const win = ev.filter((x) => x.t > e.t - 1000 + 1e-6 && x.t <= e.t + 1e-6); worstTr = Math.max(worstTr, win.length);
      let pairs = 0, last = 0; for (const x of win) { if (last && x.sign === -last) { pairs++; last = 0; } else last = x.sign; } worstPairs = Math.max(worstPairs, pairs);
    }
    return { transitions: ev.length, worstTransitionsPerWindow: worstTr, worstFlashesPerWindow: this.worstA ? this.worstA.k : 0, worstFlashesAt: this.worstA ? this.worstA.t : null, worstDetail: this.worstA?.ev ? `field at css ${this.worstA.pos.join(" ")}: ${this.worstA.ev}` : "", literalConcurrentPairs: this.worstAlit ?? 0, viewportWideSignPairs_v1: worstPairs };
  }
}
const winMax = (times) => { let w = 0; for (const t of times) w = Math.max(w, times.filter((s) => s > t - 1000 + 1e-6 && s <= t + 1e-6).length); return w; }; // epsilon: event times are float sums

async function runOne(browser, vpKey, tier, pat) {
  const vp = VPS[vpKey];
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await open(page, `tier=${tier}&clock=manual&renderer=raw&wrap=1&frame=${pat.frame ?? 0}`); // v2: raw WebGL2 is the primary path (ADR-0017 am. 1 E); wrap=1 is the test-only flag so P-burst keeps cycling past print 7
  await page.evaluate(() => { __ubPerf.clock.step(16.667); window.__t0 = __ubPerf.clock.now(); __ubPerf.reset(); });
  const pw = Math.round(vp.w * vp.scale), ph = Math.round(vp.h * vp.scale);
  const an = new Analyzer(pw, ph, 1 / vp.scale, vp.w);
  const steps = Math.ceil(pat.dur / FRAME) + 30; // + 0.5 s tail
  let k = 0; const trace = []; let decreases = 0; let prevA = null;
  for (let i = 0; i <= steps; i++) {
    const tStep = i * FRAME; const due = []; while (k < pat.taps.length && pat.taps[k].t <= tStep) due.push(pat.taps[k++]);
    const st = await page.evaluate(({ due, tStep }) => {
      const c = __ubPerf.clock, t0 = window.__t0;
      for (const tp of due) { c.runTo(t0 + tp.t); __ubPerf.input(tp.kind, { repeat: tp.repeat }); }
      c.stepTo(t0 + tStep); const m = __ubPerf.machine;
      if (!m) return { phase: 'rest', e: null, cyc: null };
      return { phase: m.phase, e: m.edgesAt(c.now()), cyc: m.cyc ? m.cyc.start : null };
    }, { due, tStep });
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: vp.w, height: vp.h, scale: vp.scale } });
    const img = decodePNG(Buffer.from(shot.data, 'base64'));
    an.push(img.data, tStep);
    if (st.e) {
      const area = Math.max(0, st.e.B - st.e.T) * Math.max(0, st.e.R - st.e.L);
      if (prevA && st.phase === 'revealing' && prevA.phase === 'revealing' && prevA.cyc === st.cyc && area < prevA.area - 1e-6) decreases++;
      prevA = { ...st, area };
    } else prevA = null;
    trace.push([tStep, st.phase]);
  }
  const ev = await page.evaluate(() => ({ m: __ubPerf.machine ? __ubPerf.machine.events : [], p: __ubPerf.perf.events, t0: window.__t0 }));
  await ctx.close();
  const S = ev.m.filter((e) => e.type === 'start').map((e) => e.t - ev.t0), U = ev.m.filter((e) => e.type === 'uncover').map((e) => e.t - ev.t0);
  const swaps = ev.p.filter((e) => e.type === 't4swap').map((e) => e.t - ev.t0);
  const A = an.resultA();
  return {
    viewport: vpKey, tier, pattern: pat.name, frames: steps + 1, flashesC: an.worstC.k, flashesC_at: an.worstC.t, flashesB_upperBound: an.worstB.k, flashesB_at: an.worstB.t, flashesA: A.worstFlashesPerWindow, flashesA_at: A.worstFlashesAt, flashesA_detail: A.worstDetail, flashesA_literal: A.literalConcurrentPairs, viewportWidePairs_v1: A.viewportWideSignPairs_v1, transitionsA: A.worstTransitionsPerWindow,
    startsPerWindow: winMax(S), modelTransitionsPerWindow: winMax([...S, ...U].sort((a, b) => a - b)), t4SwapsPerWindow: winMax(swaps), cycles: S.length, apertureDecreases: decreases,
    pass: A.worstFlashesPerWindow <= 2 && A.literalConcurrentPairs <= 3 && an.worstC.k <= 2 && decreases === 0, // ADR-0017 am. 1 part G: method A <= 2 binds; literal > 3 is a defect; C corroborates
    wcagLimit3: A.worstFlashesPerWindow <= 3 && an.worstC.k <= 3
  };
}

const vps = arg('--vp') ? [arg('--vp')] : ['390', '1440'];
const tiers = arg('--tier') ? [+arg('--tier')] : [1, 2, 3, 4];
const jobs = []; for (const v of vps) for (const t of tiers) for (const p of patterns(t)) jobs.push([v, t, p]);
const workers = +arg('--workers', 4);
const browser = await launch(); const results = []; let next = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: workers }, async () => {
  while (next < jobs.length) {
    const [v, t, p] = jobs[next++];
    const r = await runOne(browser, v, t, p); results.push(r);
    console.log(`${r.viewport} T${r.tier} ${r.pattern.padEnd(14)} frames ${r.frames} | flashes A ${r.flashesA} (literal ${r.flashesA_literal}) C ${r.flashesC} (B upper bound ${r.flashesB_upperBound}) (A transitions/window ${r.transitionsA}) | starts/window ${r.startsPerWindow} model transitions/window ${r.modelTransitionsPerWindow} swaps/window ${r.t4SwapsPerWindow} | aperture decreases ${r.apertureDecreases} | ${r.pass ? 'PASS' : 'FAIL'}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
}));
await browser.close();
results.sort((a, b) => a.viewport.localeCompare(b.viewport) || a.tier - b.tier || a.pattern.localeCompare(b.pattern));
const head = Object.keys(results[0]);
save(QUICK ? 'flash-quick.csv' : (process.env.T4ALT ? 'flash-mine-alt.csv' : 'flash-mine-std.csv'), csv([head, ...results.map((r) => head.map((h) => r[h] ?? ''))]));
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} pass; worst flashes A ${Math.max(...results.map((r) => r.flashesA))}, C ${Math.max(...results.map((r) => r.flashesC))}, B upper bound ${Math.max(...results.map((r) => r.flashesB_upperBound))}; aperture decreases ${results.reduce((a, r) => a + r.apertureDecreases, 0)}`);
