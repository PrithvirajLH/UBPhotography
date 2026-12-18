// Unit tests for js/core.js. Run: node --test design/prototypes/motion-signature/tests/
// Node >= 20 built-ins only (node:test, node:assert).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} expected ${b} +/- ${tol}, got ${a}`);
const FRAME = 1000 / 60;

/* ---------- spec numbers (signature-spec 1.1, 1.2, 3.3) ---------- */
test('stage geometry table (spec 1.1)', () => {
  const cases = [[390, 844, 390, 482], [375, 667, 375, 463], [320, 568, 320, 387], [390, 664, 390, 462], [768, 1024, 688, 743]];
  for (const [vw, vh, W, H] of cases) { const g = C.stageGeometry(vw, vh); assert.equal(g.W, W); assert.equal(g.H, H, `${vw}x${vh}`); }
  const g = C.stageGeometry(390, 844); const w = C.photoWindow(g, 0.8);
  assert.deepEqual([w.w, w.h, w.T, w.L], [366, 458, 12, 12]);
  // PC-1b (a): 320 x 568 with a 64 px banner -> H 323
  assert.equal(C.stageGeometry(320, 568, { banner: 64 }).H, 323);
});

test('one lamp: offsets, sigma and edge alpha at 390, 4:5 (spec 1.2 / 3.3)', () => {
  const g = C.stageGeometry(390, 844), L = C.lampOf(g), h = C.heights(g), win = C.photoWindow(g, 0.8);
  const top = C.edgeShadow(win.T - L.y, h.u, L), left = C.edgeShadow(win.L - L.x, h.l, L);
  near(top.o, 3.20, 0.005, 'top o'); near(left.o, 1.30, 0.005, 'left o');
  near(top.w, 8.10, 0.005, 'upper penumbra'); near(left.w, 4.03, 0.005, 'lower penumbra');
  near(top.sigma, 2.155, 0.002); near(left.sigma, 1.071, 0.002);
  near(0.2 * C.Phi(top.o / top.sigma), 0.186, 0.0006, 'top edge alpha'); near(0.2 * C.Phi(left.o / left.sigma), 0.178, 0.0006, 'left edge alpha');
  const sl = C.slotEdges(g, win);
  near(C.edgeShadow(sl.T - L.y, h.u, L).o, 4.94, 0.01, 'slot top o'); near(C.edgeShadow(sl.L - L.x, h.l, L).o, 2.31, 0.01, 'slot left o');
  near(C.edgeShadow(win.T - L.y, h.u - h.l, L).o, 1.59, 0.01, 'cross o');
  near(sl.R - sl.L, 46.8, 0.01, 'slot width'); near(sl.B - sl.T, 183.2, 0.01, 'slot height');
});

test('E1 profile on the wall (spec 1.2 table, +/-0.001)', () => {
  const g = C.stageGeometry(390, 844), L = C.lampOf(g);
  const e1 = C.edgeShadow(g.H - L.y, g.u, L); near(e1.o, 4.55, 0.005); near(e1.sigma, 1.07, 0.005);
  near(C.edgeShadow(g.W - L.x, g.u, L).o, 3.68, 0.005);
  const table = { 0.5: 0.200, 1: 0.200, 2: 0.198, 3: 0.185, 4: 0.139, 5: 0.067, 6: 0.017, 8: 0.000 };
  for (const [d, a] of Object.entries(table)) near(0.2 * C.Phi((e1.o - d) / e1.sigma), a, 0.0015, `E1 d=${d}`);
});

test('7-stop CSS approximation error <= 0.004 alpha (spec 3.5)', () => {
  const g = C.stageGeometry(390, 844), L = C.lampOf(g), h = C.heights(g), win = C.photoWindow(g, 0.8);
  for (const s of [C.edgeShadow(win.T - L.y, h.u, L), C.edgeShadow(win.L - L.x, h.l, L)]) {
    const st = C.profileStops(s); let worst = 0;
    for (let d = 0; d <= 16; d += 0.01) {
      let a; if (d <= st[0][0]) a = st[0][1]; else if (d >= st[6][0]) a = st[6][1];
      else { const i = st.findIndex((x) => x[0] > d); const [d0, a0] = st[i - 1], [d1, a1] = st[i]; a = a0 + (a1 - a0) * (d - d0) / (d1 - d0); }
      worst = Math.max(worst, Math.abs(a - 0.2 * C.Phi((s.o - d) / s.sigma)));
    }
    assert.ok(worst <= 0.004, `worst ${worst}`);
  }
});

test('erf polynomial accuracy (|error| <= 1.5e-7)', () => {
  const ref = { 0.5: 0.5204998778, 1: 0.8427007929, 1.5: 0.9661051465, 2: 0.9953222650 };
  for (const [x, v] of Object.entries(ref)) near(C.erf(+x), v, 1.6e-7);
});

test('easing: ease.blade.open starts at slope 5.25 and stays in [0,1]', () => {
  near(C.EASE.open.dydx(1e-6), 5.25, 0.01);
  for (let x = 0; x <= 1; x += 0.001) { const y = C.EASE.open.y(x); assert.ok(y >= 0 && y <= 1 + 1e-12); }
});

/* ---------- DEF-S1-005-08 ---------- */
function simulateTapAt(tapCycleT, { tier = 2, capSlope = true } = {}) {
  const g = C.stageGeometry(390, 844);
  const restFor = (tg) => C.photoWindow(g, tg.full ? 1.5 : 0.8);
  const m = new C.EaselMachine({ g, restFor, tier, shown: { i: 0, full: false }, capSlope });
  let t = 0; m.request(0, { i: 1, full: false });
  for (; t < tapCycleT; t += FRAME) m.advance(t); // ticks at frames, as in the browser
  m.advance(tapCycleT); m.request(tapCycleT, { i: 2, full: false });
  return m;
}
function edgeExtremes(m, t0, t1, step = 0.25) {
  // returns the worst overshoot (beyond rest, in px) and the worst reversal (px) of any edge between t0 and t1 while revealing
  const rest = m.rest(); let over = 0, reverse = 0; const prev = m.edgesAt(t0); const sign = { T: -1, B: 1, L: -1, R: 1 }; // opening direction
  for (let t = t0; t <= t1; t += step) {
    const e = m.edgesAt(t);
    for (const k of C.EDGES) {
      over = Math.max(over, sign[k] * (e[k] - rest[k]));
      reverse = Math.max(reverse, -sign[k] * (e[k] - prev[k]));
      prev[k] = e[k];
    }
  }
  return { over, reverse };
}

test('DEF-S1-005-08: uncapped Hermite overshoots for a tap at the start of the open (reproduces the defect)', () => {
  const openLower = 280 + 72 + 48; // 400 at T1/T2
  const m = simulateTapAt(openLower + 0.5, { capSlope: false });
  const { over, reverse } = edgeExtremes(m, openLower + 0.5, openLower + 0.5 + 220);
  // the blade passes its rest edge by ~1.5 px and then comes back (REV-S1-005-02 estimated ~1.4 px)
  assert.ok(over > 0.5, `expected a visible overshoot without the cap, got over=${over}`);
  console.log(`  uncapped overshoot reproduced: ${over.toFixed(3)} px`);
});

test('DEF-S1-005-08: a tap at the start of the open never overshoots or reverses (capped slope)', () => {
  for (const tier of [1, 2, 3]) {
    const openLower = 280 + 72 + C.TOK.dwell[tier];
    for (const dt of [0, 0.25, 0.5, 1, 2, 5, 10, 20, 40, 41, 60]) {
      const tap = openLower + dt; const m = simulateTapAt(tap, { tier });
      const { over, reverse } = edgeExtremes(m, tap, tap + 230);
      assert.ok(over <= 1e-9, `tier ${tier} tap +${dt}: overshoot ${over}`);
      assert.ok(reverse <= 1e-9, `tier ${tier} tap +${dt}: reversal ${reverse}`);
    }
  }
});

test('DEF-S1-005-08: no tap anywhere in the reveal (1 ms grid) decreases the aperture', () => {
  for (const tier of [2, 3]) {
    const end = tier === 3 ? 720 : 768;
    for (let tap = 281; tap < end; tap += 1) {
      const m = simulateTapAt(tap, { tier });
      const { over, reverse } = edgeExtremes(m, tap, tap + 225, 0.5);
      assert.ok(over <= 1e-9 && reverse <= 1e-9, `tier ${tier} tap ${tap}: over ${over} reverse ${reverse}`);
    }
  }
});

/* ---------- limiter (tiers.md 7.1) ---------- */
test('limiter L1-L7', () => {
  assert.equal(C.allowStart(0, []), true); assert.equal(C.allowStart(1, [0]), true); assert.equal(C.allowStart(2, [0, 1]), false);
  assert.equal(C.nextAllowed(2, [0, 1]), 1000); // L1
  assert.equal(C.allowStart(1024, [0, 512]), true); // L2
  assert.equal(C.nextAllowed(1336, [0, 512, 1024]), 1512); // L3 (a refill bucket would give 2000)
  assert.equal(C.allowStart(999.9, [0, 500]), false); assert.equal(C.allowStart(1000, [0, 500]), true); // L4
  assert.equal(C.allowStart(5000, [0, 100]), true); assert.equal(C.allowStart(5001, [0, 100, 5000]), true);
  assert.equal(C.allowStart(5002, [0, 100, 5000, 5001]), false); assert.equal(C.nextAllowed(5002, [0, 100, 5000, 5001]), 6000); // L5
  assert.equal(C.allowStart(1200, [0, 600]), true); // L6: wall clock, nothing paused
  assert.equal(C.t4Allowed(333.9, 0), false); assert.equal(C.t4Allowed(334, 0), true); // L7 (v3: 334 ms, PN-2)
});

/* ---------- worked examples (spec 5.5) and the flash model ---------- */
function runPattern(tier, taps, { until = null, frame = FRAME } = {}) {
  const g = C.stageGeometry(390, 844);
  const restFor = (tg) => C.photoWindow(g, tg.full ? 1.5 : 0.8);
  const m = new C.EaselMachine({ g, restFor, tier, shown: { i: 0, full: false }, log: true });
  let target = 0, k = 0; const end = until ?? (taps[taps.length - 1].t + 2000);
  assert.ok(Number.isFinite(end), "pattern end must be finite");
  const trace = []; const waits = [];
  for (let t = 0; t <= end; t += frame) {
    while (k < taps.length && taps[k].t <= t) {
      const tp = taps[k]; m.advance(tp.t);
      target = (target + (tp.dir ?? 1) + 7) % 7;
      const kind = m.request(tp.t, { i: target, full: false });
      waits.push({ t: tp.t, kind, phase: m.phase });
      k++;
    }
    m.advance(t); trace.push({ t, phase: m.phase, e: m.edgesAt(t), cyc: m.cyc ? m.cyc.start : null });
  }
  return { m, trace, waits };
}
const starts = (m) => m.events.filter((e) => e.type === 'start').map((e) => Math.round(e.t));

test('worked example: T1/T2 alternating every 334 ms -> S = {0, 554, 1222, 1890}', () => {
  const taps = [0, 334, 668, 1002, 1336, 1670].map((t, i) => ({ t, dir: i % 2 ? -1 : 1 }));
  const { m } = runPattern(2, taps, { until: 2600 });
  assert.deepEqual(starts(m), [0, 554, 1222, 1890]);
});

test('worked example: T3 alternating every 350 ms -> S = {0, 570, 1270, 1970}', () => {
  const taps = [0, 350, 700, 1050, 1400, 1750].map((t, i) => ({ t, dir: i % 2 ? -1 : 1 }));
  const { m } = runPattern(3, taps, { until: 2600 });
  assert.deepEqual(starts(m), [0, 570, 1270, 1970]);
});

function pslot(interval, phase, seconds = 10) {
  const taps = [{ t: 0, dir: 1 }]; for (let i = 1; i * interval + phase < seconds * 1000; i++) taps.push({ t: i * interval + phase, dir: i % 2 ? -1 : 1 });
  return taps;
}
function windowCounts(times, ms = 1000) { let worst = 0; for (const t of times) { const n = times.filter((s) => s > t - ms && s <= t).length; worst = Math.max(worst, n); } return worst; }

test('P-slot (334-400 ms, +0/+40 phase) and P-burst / P-alt6: <= 2 starts and <= 4 transitions per window, aperture monotone while revealing', () => {
  const patterns = [];
  for (const I of [334, 350, 367, 384, 400]) for (const ph of [0, 40]) patterns.push([`P-slot ${I}+${ph}`, pslot(I, ph)]);
  patterns.push(['P-burst', Array.from({ length: 50 }, (_, i) => ({ t: i * 100, dir: 1 }))]);
  patterns.push(['P-alt6', Array.from({ length: 30 }, (_, i) => ({ t: i * 1000 / 6, dir: i % 2 ? -1 : 1 }))]);
  for (const tier of [1, 2, 3]) for (const [name, taps] of patterns) {
    const { m, trace } = runPattern(tier, taps);
    const S = m.events.filter((e) => e.type === 'start').map((e) => e.t);
    const U = m.events.filter((e) => e.type === 'uncover').map((e) => e.t);
    assert.ok(windowCounts(S) <= 2, `${name} T${tier}: starts per window ${windowCounts(S)}`);
    assert.ok(windowCounts([...S, ...U].sort((a, b) => a - b)) <= 4, `${name} T${tier}: transitions per window`);
    // aperture area never decreases while revealing (same cycle)
    let prev = null;
    for (const s of trace) {
      const area = Math.max(0, s.e.B - s.e.T) * Math.max(0, s.e.R - s.e.L);
      if (prev && s.phase === 'revealing' && prev.phase === 'revealing' && prev.cyc === s.cyc) assert.ok(area >= prev.area - 1e-6, `${name} T${tier}: aperture decreased at ${s.t}`);
      prev = { ...s, area };
    }
  }
});

test('latency: tap -> close start <= 220 ms (analytic), <= 253 ms with 2 frames of quantisation', () => {
  // random taps; for every tap that is not served by a running close, measure the time until the next close start
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (const tier of [1, 2, 3]) {
    const taps = []; let t = 0; while (t < 60000) { taps.push({ t, dir: rnd() < 0.5 ? -1 : 1 }); t += 120 + rnd() * 900; }
    const { m, waits } = runPattern(tier, taps);
    const S = m.events.filter((e) => e.type === 'start').map((e) => e.t);
    let worst = 0;
    for (const w of waits) {
      if (w.kind === 'retarget' || w.kind === 'noop') continue;
      const s = S.find((x) => x >= w.t - 1e-9); if (s == null) continue;
      const nextTap = taps.find((x) => x.t > w.t); if (nextTap && nextTap.t < s) continue; // superseded while queued: served by that close
      if (m.events.some((e) => e.type === 'drop' && e.t >= w.t && e.t <= s)) continue; // the queued target equals the print on the easel: nothing to close
      worst = Math.max(worst, s - w.t);
    }
    assert.ok(worst <= 220 + 1e-6, `tier ${tier}: worst wait ${worst}`);
    assert.ok(worst + 2 * FRAME <= 253.4, 'with quantisation');
  }
});

/* ---------- tiers.md 7 ---------- */
test('selectTier cases 1-11', () => {
  const base = { hasWAAPI: true, webgl2: true, renderer: 'ANGLE (NVIDIA)', maxTex: 16384, maxRB: 16384 };
  assert.equal(C.selectTier({ ...base, reducedMotion: true, deviceMemory: 8 }).tier, 4);
  assert.equal(C.selectTier({ ...base, saveData: true }).tier, 4);
  assert.equal(C.selectTier({ ...base, siteSwitch: true }).tier, 4);
  assert.equal(C.selectTier({ ...base, hasWAAPI: false }).tier, 4);
  assert.equal(C.selectTier({ ...base, deviceMemory: 2 }).tier, 3);
  assert.equal(C.selectTier({ ...base, hardwareConcurrency: 2 }).tier, 3);
  assert.equal(C.selectTier({ ...base, effectiveType: '3g' }).tier, 3);
  assert.equal(C.selectTier({ ...base, webgl2: false }).tier, 3);
  assert.equal(C.selectTier({ ...base, renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))' }).tier, 3);
  assert.equal(C.selectTier({ ...base, mobile: true, deviceMemory: 8, hardwareConcurrency: 8 }).tier, 1);
  assert.equal(C.selectTier({ ...base, mobile: true, deviceMemory: 4, hardwareConcurrency: 8 }).tier, 2);
  assert.equal(C.selectTier({ ...base }).tier, 1); // desktop, no deviceMemory
  assert.equal(C.selectTier({ ...base, sessionCap: 2 }).tier, 2);
  assert.equal(C.selectTier({ ...base, mobile: true, deviceMemory: 4, hardwareConcurrency: 8, mobileT2Route: 't3' }).tier, 3);
});

test('runtime rule cases 12, 13, 16', () => {
  let w = new C.FrameWindow(); for (let i = 0; i < 90; i++) w.push(18.5); assert.equal(w.decide(1), 2);
  w = new C.FrameWindow(); for (let i = 0; i < 89; i++) w.push(18.5); assert.equal(w.decide(1), 1);
  w = new C.FrameWindow(); for (let i = 0; i < 95; i++) w.push(20.1); assert.equal(w.decide(2), 3);
  w = new C.FrameWindow(); for (let i = 0; i < 95; i++) w.push(i % 20 === 0 ? 34 : 19.1); assert.equal(w.decide(2), 2); // 5 % > 33.4, mean < 20
  w = new C.FrameWindow(); w.longTask(10, 250); assert.equal(w.decide(1), 2);
});

test('case 19: a request during slot, dwell or open never decreases the aperture; next close at max(completion end, limiter)', () => {
  for (const tap of [290, 360, 380, 420, 600, 760]) {
    const m = simulateTapAt(tap, { tier: 2 });
    const end = m.cyc.revealEnd; assert.ok(end <= tap + 220 + 1e-9);
    for (let t = tap; t < end + 400; t += FRAME) m.advance(t);
    assert.ok(m.S[1] >= end - 1e-9 && m.S[1] >= C.nextAllowed(end, [m.S[0]]) - 1e-9, `tap ${tap}: second start ${m.S[1]} vs end ${end}`);
  }
});

/* ---------- motion-spec-v3 (S2-018) ---------- */
test('v3 desktop geometry: W derived from H, even 18 px mat, 24 px gap (spec 1.1, DEF-S1-006-01)', () => {
  // production (banner 0) and the prototype's 30 px demo banner at 1440 x 900
  const cases = [[1440, 900, 0, 891, 606], [1440, 900, 30, 846, 576], [1920, 1080, 0, 1101, 746], [1024, 768, 0, 737, 503], [1280, 800, 0, 774, 528]];
  for (const [vw, vh, banner, W, H] of cases) {
    const g = C.stageGeometry(vw, vh, { banner });
    assert.deepEqual([g.W, g.H, g.m, g.gapTop], [W, H, 18, 24], `${vw}x${vh} banner ${banner}`);
    const win = C.photoWindow(g, 1280 / 853); // frame 1, 3:2 whole frame
    const mats = [win.T, g.H - win.B, win.L, g.W - win.R];
    assert.ok(Math.max(...mats) - Math.min(...mats) <= 2, `${vw}x${vh} mats ${mats}`);
  }
  // the track caps W on a very tall window: 1100 x 2000 -> track 1004
  const tall = C.stageGeometry(1100, 2000); assert.equal(tall.W, 1004); assert.equal(tall.H, Math.round((1004 - 36) * 2 / 3) + 36);
  // below 1024 nothing changes and there is no gap
  assert.equal(C.stageGeometry(390, 844).gapTop, 0); assert.equal(C.stageGeometry(768, 1024).H, 743);
});

test('v3 stage-inset below 600: W = viewport - 2 x 20 (spec 1.1, PC-5)', () => {
  for (const [vw, vh, W, H] of [[320, 568, 280, 344], [360, 640, 320, 394], [390, 844, 350, 432]]) {
    const g = C.stageGeometry(vw, vh, { layout: 'inset' }); assert.deepEqual([g.W, g.H, g.layout], [W, H, 'inset'], `${vw}`);
    const win = C.photoWindow(g, 0.8); assert.equal(win.L, 12, `${vw} left mat`); assert.ok(Math.abs(win.T - 12) <= 1, `${vw} top mat ${win.T}`);
  }
  assert.equal(C.stageGeometry(768, 1024, { layout: 'inset' }).layout, 'full'); // >= 600: the UI lane's rule (signature.experience.md)
});

test('v3 chamfer weight: 1 up to 1.0 px, linear to 0 at 2.0 px, mean width 1.5 px (spec 3.5, DEF-S1-006-02)', () => {
  near(C.chamferWeight(0), 1, 1e-12); near(C.chamferWeight(1.0), 1, 1e-12); near(C.chamferWeight(1.5), 0.5, 1e-12); near(C.chamferWeight(2.0), 0, 1e-12);
  let area = 0; for (let d = 0; d < 3; d += 0.001) area += C.chamferWeight(d + 0.0005) * 0.001; near(area, 1.5, 1e-3, 'mean width');
});

test('v3 overlap of the top and left shadows: aS = 1 - (1 - a0 occT)(1 - a0 occL) <= 0.36 (spec 3.3 / 6.2, delta 2)', () => {
  const a0 = C.TOK.alphaShadow; near(1 - (1 - a0) * (1 - a0), 0.36, 1e-12);
  // the v2 text a0 (1 - (1 - occT)(1 - occL)) never exceeds 0.20; the v3 formula equals the CSS layering
  const g = C.stageGeometry(390, 844), L = C.lampOf(g), h = C.heights(g), win = C.photoWindow(g, 0.8);
  const top = C.edgeShadow(win.T - L.y, h.u, L), left = C.edgeShadow(win.L - L.x, h.l, L);
  const at = (dx, dy) => 1 - (1 - a0 * C.Phi((top.o - dy) / top.sigma)) * (1 - a0 * C.Phi((left.o - dx) / left.sigma));
  near(at(0, 0), 0.331, 0.001, 'rest corner pixel'); assert.ok(at(12, 0) < 0.2 + 1e-3 && at(0, 12) < 0.2 + 1e-3, 'outside 12 x 12 the overlap adds < 0.001');
});

test('v3 retained decoded images: bound 2 (budgets.md 3.1)', () => { assert.equal(C.TOK.retainedMax, 2); });

/** Pure simulation of the Tier 4 rule for tests: request times -> applied swap frame times (frame period f, latest wins). */
function t4Simulate(requests, f = 1000 / 60, until = null) {
  const R = requests.slice().sort((a, b) => a - b); const end = until ?? (R.length ? R[R.length - 1] + 2000 : 0);
  const swaps = []; let last = null, pending = false, k = 0;
  for (let n = 0; n * f <= end + 1e-9; n++) {
    const t = n * f; while (k < R.length && R[k] <= t + 1e-9) { pending = true; k++; }
    if (pending && C.t4Allowed(t, last)) { swaps.push(t); last = t; pending = false; }
  }
  return swaps;
}

test('v4 Tier 4 rule (PN-2, DEF-S2-018-03): requests every 250 ms -> swaps 350 ms apart at 60 Hz, <= 3 in any half-open 1000 ms window', () => {
  assert.equal(C.TOK.t4Spacing, 334);
  const win = (sw) => Math.max(0, ...sw.map((t) => sw.filter((s) => s >= t - 1e-9 && s < t + 1000 - 1e-9).length));
  for (const f of [1000 / 60, 1000 / 90, 1000 / 120, 1000 / 144, 1000 / 30]) {
    for (const I of [16.667, 100, 167, 250, 267, 300, 334, 350]) {
      const req = Array.from({ length: Math.ceil(6000 / I) }, (_, i) => i * I);
      const sw = t4Simulate(req, f);
      assert.ok(win(sw) <= 3, `f=${f.toFixed(2)} I=${I}: ${win(sw)} swaps in a window`);
      for (let i = 1; i < sw.length; i++) assert.ok(sw[i] - sw[i - 1] >= 334 - 1e-6);
    }
  }
  // the old-rule case: requests at 0/250/500/750 -> swaps at 0, 350, 700 and the 4th is deferred to 1050 (outside [0, 1000))
  const sw = t4Simulate([0, 250, 500, 750], 1000 / 60).map((t) => Math.round(t));
  assert.deepEqual(sw, [0, 350, 700, 1050]);
  // an isolated request (nothing in the previous 334 ms) is applied on the next frame
  assert.deepEqual(t4Simulate([5], 1000 / 60).map((t) => +t.toFixed(2)), [16.67]);
});
