// core.js - pure logic shared by every tier of the Easel prototype (motion-proto-v3, S2-018).
// No DOM, no GL, no timers: everything here is a function of its inputs, so tests/core.test.mjs can run it in Node.
// Spec: design/motion/signature-spec.md at motion-spec-v3 (S2-018); tiers.md, motion-tokens.md at bff462f.
// v3: the completion Hermite clamps its start slope to [0, 3] (spec 5.1, DEF-S1-005-08); desktop geometry is derived
// from H with an even mat and a 24 px gap under the header (spec 1.1, DEF-S1-006-01); stage-inset below 600 is
// viewport - 2 x 20; the chamfer has a 1 px linear inner ramp (spec 3.5, DEF-S1-006-02).

/* ------------------------------------------------------------------ tokens (motion-tokens.md section 1-3) */
export const TOK = Object.freeze({
  closeUpper: [0, 200], closeLower: [40, 240], closeEnd: 240,
  holdClosed: 40, slot: 72, dwell: { 1: 48, 2: 48, 3: 0 },
  openPair: 328, staggerPair: 40, rampIn: 80, converge: 120, complete: 220, falloffDecay: 420,
  holdBurst: 333, holdDecode: 800, slotW: 0.12, slotH: 0.40, overlap: 2,
  gapTop: 24, pageMargin: 20, trackMax: 1200, trackMargin: 48, // spec 1.1 v3
  chamferRamp: 1, // spec 3.5 v3: chamfer weight 1 for d <= 1.0, linear to 0 at d = 2.0 (mean width still 1.5 px)
  retainedMax: 2, // budgets.md 3.1 v3: decoded images retained (the shown print + one prefetched or pending target)
  lamp: { xOfW: -0.5, yOfH: -0.5, zU: 160, rU: 160 }, sigmaRatio: 0.266, easelHeightU: 1,
  alphaShadow: 0.20, falloffMax: 10 / 255, gradMax: 6 / 255, chamfer: 1.5,
  windowMaxStarts: 2, windowMs: 1000, t4Spacing: 334, // v3 (PN-2, DEF-S2-018-03): t4.swap.minSpacingMs 250 -> 334, measured between the FRAME timestamps that apply swaps
  swapPaintMs: 17, // prototype rule: >= 1 frame between the DOM swap and the first uncovered pixel (spec 4.1 "one or more frames")
  mat: [251, 249, 244], wall: [242, 238, 230]
});

export const EASE_DEF = Object.freeze({
  close: [0.50, 0.00, 0.20, 1.00], slot: [0.20, 0.00, 0.00, 1.00], open: [0.16, 0.84, 0.28, 1.00],
  exposure: [0.12, 0.60, 0.24, 1.00], fade: [0.25, 0.10, 0.25, 1.00]
});

/* ------------------------------------------------------------------ maths */
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const clamp01 = (x) => clamp(x, 0, 1);

/** Abramowitz-Stegun 7.1.26 erf, |error| <= 1.5e-7 (spec 3.5). The GLSL uses the same polynomial. */
export function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
export const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
export function smoothstep(e0, e1, x) { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }

/** CSS cubic-bezier as a function of progress x, with derivative dy/dx. */
export function bezier([x1, y1, x2, y2]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx, dY = (t) => (3 * ay * t + 2 * by) * t + cy;
  function solve(x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = X(t) - x; if (Math.abs(e) < 1e-9) return t;
      const d = dX(t); if (Math.abs(d) < 1e-7) break;
      const n = t - e / d; if (n < 0 || n > 1) break; t = n;
    }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 60; i++) { const v = X(t); if (Math.abs(v - x) < 1e-10) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return t;
  }
  return {
    y: (x) => Y(solve(clamp01(x))),
    dydx: (x) => { const t = solve(clamp01(x)); const d = dX(t); return d > 1e-12 ? dY(t) / d : (dY(t) > 0 ? 1e6 : 0); }
  };
}
export const EASE = Object.fromEntries(Object.entries(EASE_DEF).map(([k, v]) => [k, bezier(v)]));

/**
 * Cubic Hermite from (0, 0) with slope m0 to (1, 1) with slope 0 (normalised: x = start + (end - start) * h(u)).
 * Monotone on [0, 1] if and only if 0 <= m0 <= 3 (Fritsch-Carlson). DEF-S1-005-08: callers clamp m0 to [0, 3].
 */
export function hermite(u, m0) { const u2 = u * u, u3 = u2 * u; return m0 * (u3 - 2 * u2 + u) + (-2 * u3 + 3 * u2); }
export function hermiteD(u, m0) { return m0 * (3 * u * u - 4 * u + 1) + (-6 * u * u + 6 * u); }

/* ------------------------------------------------------------------ geometry (spec 1.1, v3) */
/**
 * Stage box. Below 1024 (unchanged from v2 for stage-full): W from the viewport, H = min(4:5 window + mats, 78svh - header - banner).
 * stage-inset below 600 (v3): W = viewport - 2 x 20 (the page margin, PC-5), same H rule.
 * >= 1024 (v3, DEF-S1-006-01): H first, then W from H for the 3:2 desktop frame, so the mat is even on all four sides:
 *   H0 = round(78svh - header - banner - gapTop); ph = H0 - 2m; pw = round(1.5 ph); W = pw + 2m; H = ph + 2m.
 *   If W exceeds the track min(1200, viewport - 96), W = track and H follows from W. gapTop = 24 sits between the header and the stage.
 */
export function stageGeometry(vw, vh, { banner = 0, track = null, layout = 'full' } = {}) {
  const m = vw < 768 ? 12 : vw < 1024 ? 16 : 18;
  const header = vw < 1024 ? 56 : 72;
  const gapTop = vw < 1024 ? 0 : TOK.gapTop;
  let W, H, inset = false;
  if (vw < 1024) {
    inset = layout === 'inset' && vw < 600;
    W = vw < 600 ? (inset ? vw - 2 * TOK.pageMargin : vw) : vw - 80;
    H = Math.round(Math.min((W - 2 * m) * 5 / 4 + 2 * m, 0.78 * vh - header - banner));
  } else {
    const trackW = Math.min(TOK.trackMax, track ?? vw - 2 * TOK.trackMargin);
    let ph = Math.round(0.78 * vh - header - banner - gapTop) - 2 * m, pw = Math.round(ph * 3 / 2);
    if (pw + 2 * m > trackW) { pw = trackW - 2 * m; ph = Math.round(pw * 2 / 3); }
    W = pw + 2 * m; H = ph + 2 * m;
  }
  const u = clamp(W / 97.5, 4, 8);
  return { W, H, m, u, header, banner, gapTop, layout: inset ? 'inset' : 'full' };
}

/** Rest photo window (= inner blade edges) for a frame of aspect w/h, centred, integer CSS px. */
export function photoWindow(g, aspect) {
  const ww = g.W - 2 * g.m, wh = g.H - 2 * g.m;
  const pw = Math.round(Math.min(ww, wh * aspect));
  const ph = Math.round(Math.min(wh, pw / aspect));
  const L = Math.round((g.W - pw) / 2), T = Math.round((g.H - ph) / 2);
  return { T, B: T + ph, L, R: L + pw, w: pw, h: ph };
}
export const closedEdges = (g) => ({ T: g.H / 2 + TOK.overlap, B: g.H / 2 - TOK.overlap, L: g.W / 2 + TOK.overlap, R: g.W / 2 - TOK.overlap });
export function slotEdges(g, win) {
  const hw = TOK.slotW * g.W / 2, hh = TOK.slotH * win.h / 2;
  return { T: g.H / 2 - hh, B: g.H / 2 + hh, L: g.W / 2 - hw, R: g.W / 2 + hw };
}
export const EDGES = ['T', 'B', 'L', 'R'];
export const PAIR = { T: 'u', B: 'u', L: 'l', R: 'l' };

/* ------------------------------------------------------------------ one lamp (spec 3.3) */
export function lampOf(g) { return { x: TOK.lamp.xOfW * g.W, y: TOK.lamp.yOfH * g.H, z: TOK.lamp.zU * g.u, R: TOK.lamp.rU * g.u }; }
/** Offset o, penumbra width w and Gaussian sigma of an edge at height h whose distance from the lamp along its normal is D. */
export function edgeShadow(D, h, L) { const o = D * h / (L.z - h); const w = L.R * h / (L.z - h); return { o, w, sigma: TOK.sigmaRatio * w }; }
export const heights = (g) => ({ u: 2 * g.u, l: g.u });
/** v3 chamfer weight at distance d (CSS px) from the blade's inner edge: 1 for d <= 1.0, linear to 0 at d = 2.0 (spec 3.5). */
export const chamferWeight = (d) => clamp((TOK.chamfer + TOK.chamferRamp / 2 - d) / TOK.chamferRamp, 0, 1);

/** Chamfer factor 0.92 + 0.08 N.L for a 45 degree chamfer whose outward 2-D normal is n2, at point p and blade height h. */
export function chamferFactor(n2, p, h, L) {
  const n = [n2[0] / Math.SQRT2, n2[1] / Math.SQRT2, 1 / Math.SQRT2];
  const l = [L.x - p[0], L.y - p[1], L.z - h]; const ln = Math.hypot(...l);
  const ndl = Math.max(0, (n[0] * l[0] + n[1] * l[1] + n[2] * l[2]) / ln);
  return 0.92 + 0.08 * ndl;
}

const rgba = (a) => `rgba(0,0,0,${a.toFixed(4)})`;
/** 7-stop CSS gradient of alpha0 * Phi((o - d) / sigma), d in px from the casting edge (spec 3.5). */
export function profileStops(s, a0 = TOK.alphaShadow) {
  return [-2.5, -1.5, -0.75, 0, 0.75, 1.5, 2.5].map((k) => { const d = s.o + s.sigma * k; return [d, a0 * Phi(-k)]; });
}
/** v3: a final transparent stop 0.5 px after the last one (as tokens.json easel.e4c), so a profile is 0 beyond its extent. */
export const stopsCss = (stops) => stops.map(([d, a]) => `${rgba(a)} ${d.toFixed(3)}px`).concat(`rgba(0,0,0,0) ${(stops[stops.length - 1][0] + 0.5).toFixed(3)}px`).join(',');
const encMul = (rgb, f) => `rgb(${rgb.map((v) => (v * f).toFixed(2)).join(',')})`;

/**
 * Every rest-state value the DOM needs (E1, E4, E4c, E5 cap, chamfers), from the same functions as the shader.
 * The controller writes these as CSS custom properties (spec 3.5 "no breakpoint table can drift from the shader").
 */
export function restLook(g, win) {
  const L = lampOf(g), h = heights(g), A = TOK.alphaShadow;
  const top = edgeShadow(win.T - L.y, h.u, L);
  const left = edgeShadow(win.L - L.x, h.l, L);
  const cross = edgeShadow(win.T - L.y, h.u - h.l, L);
  const e1y = edgeShadow(g.H - L.y, TOK.easelHeightU * g.u, L), e1x = edgeShadow(g.W - L.x, TOK.easelHeightU * g.u, L);
  const ch = {
    T: [chamferFactor([0, 1], [0, win.T - 0.75], h.u, L), chamferFactor([0, 1], [g.W, win.T - 0.75], h.u, L)],
    B: [chamferFactor([0, -1], [0, win.B + 0.75], h.u, L), chamferFactor([0, -1], [g.W, win.B + 0.75], h.u, L)],
    L: [chamferFactor([1, 0], [win.L - 0.75, 0], h.l, L), chamferFactor([1, 0], [win.L - 0.75, g.H], h.l, L)],
    R: [chamferFactor([-1, 0], [win.R + 0.75, 0], h.l, L), chamferFactor([-1, 0], [win.R + 0.75, g.H], h.l, L)]
  };
  // chamfer colour = mat * E5(g) * factor; E5 is applied by the shared stage-wide gradient layer, so the strip carries the factor as a black alpha
  const chA = (f) => rgba(1 - f);
  return {
    top, left, cross, e1: { x: e1x, y: e1y },
    css: {
      '--W': `${g.W}px`, '--H': `${g.H}px`, '--eT': `${win.T}px`, '--eB': `${win.B}px`, '--eL': `${win.L}px`, '--eR': `${win.R}px`,
      '--pw': `${win.w}px`, '--ph': `${win.h}px`,
      '--gradA': (TOK.gradMax).toFixed(5),
      '--strip-top': `linear-gradient(to bottom,${stopsCss(profileStops(top))})`,
      '--strip-left': `linear-gradient(to right,${stopsCss(profileStops(left))})`,
      '--strip-cross': `linear-gradient(to bottom,${stopsCss(profileStops(cross))})`,
      '--crossH': `${Math.ceil(cross.o + 2.5 * cross.sigma + 0.5)}px`,
      '--ch-T': `linear-gradient(to right,${chA(ch.T[0])},${chA(ch.T[1])})`,
      '--ch-B': `linear-gradient(to right,${chA(ch.B[0])},${chA(ch.B[1])})`,
      '--ch-L': `linear-gradient(to bottom,${chA(ch.L[0])},${chA(ch.L[1])})`,
      '--ch-R': `linear-gradient(to bottom,${chA(ch.R[0])},${chA(ch.R[1])})`,
      '--e1': `${e1x.o.toFixed(3)}px ${e1y.o.toFixed(3)}px ${(2 * e1y.sigma).toFixed(3)}px 0 rgba(0,0,0,${A})`
    },
    chamfer: ch,
    matCss: encMul(TOK.mat, 1)
  };
}

/* ------------------------------------------------------------------ flash limiter (spec 5.2; tiers 7.1) */
/** true iff fewer than maxStarts elements of S lie in the half-open window (t - ms, t]. Wall clock, never paused. */
export function allowStart(t, S, maxStarts = TOK.windowMaxStarts, ms = TOK.windowMs) {
  let n = 0; for (const s of S) if (s > t - ms && s <= t) n++;
  return n < maxStarts;
}
/** max(t, S[n - maxStarts] + ms) for a sorted start list (equivalent to the window rule). */
export function nextAllowed(t, S, maxStarts = TOK.windowMaxStarts, ms = TOK.windowMs) {
  if (S.length < maxStarts) return t;
  return Math.max(t, S[S.length - maxStarts] + ms);
}
/** Tier 4 swap rule (spec 5.2 v4, tiers.md 3, token t4.swap.minSpacingMs = 334): a swap is applied only inside a frame
 *  callback whose timestamp t is >= 334 ms after the frame timestamp of the previous swap. Because 3 x 334 > 1000, at most
 *  3 swaps start in any half-open 1000 ms window, whatever the refresh rate (60 Hz quantises the spacing to 350 ms).
 *  A request that arrives earlier is deferred, and the latest request wins. */
export const t4Allowed = (t, last) => last == null || t >= last + TOK.t4Spacing;
export const t4Next = (t, last) => (last == null ? t : Math.max(t, last + TOK.t4Spacing));

/* ------------------------------------------------------------------ tracks */
function segPos(s, t) {
  const D = s.t1 - s.t0; const u = D <= 0 ? 1 : clamp01((t - s.t0) / D);
  const h = s.m0 != null ? hermite(u, s.m0) : EASE[s.e].y(u);
  return s.x0 + (s.x1 - s.x0) * h;
}
function segVel(s, t) {
  const D = s.t1 - s.t0; if (D <= 0 || t < s.t0 || t > s.t1) return 0;
  const u = (t - s.t0) / D; const d = s.m0 != null ? hermiteD(u, s.m0) : EASE[s.e].dydx(u);
  return (s.x1 - s.x0) / D * d;
}
export function trackPos(track, t, fallback) {
  if (!track.length) return fallback;
  if (t <= track[0].t0) return track[0].x0;
  for (let i = 0; i < track.length; i++) { const s = track[i]; if (t <= s.t1) return t < s.t0 ? track[i - 1].x1 : segPos(s, t); }
  return track[track.length - 1].x1;
}
export function trackVel(track, t) { for (const s of track) if (t >= s.t0 && t < s.t1) return segVel(s, t); return 0; }
const trackEnd = (track) => (track.length ? track[track.length - 1].t1 : -Infinity);

/* ------------------------------------------------------------------ the Easel machine (spec 4 and 5) */
export const sameTarget = (a, b) => a && b && a.i === b.i && !!a.full === !!b.full;

/**
 * One Easel stage. Time is supplied by the caller (performance.now() or the deterministic clock).
 *   restFor(target) -> photo window {T,B,L,R,w,h} of a target at rest.
 *   tier: 1 | 2 | 3 (the timing differs only in the slot dwell). opts.capSlope=false reproduces DEF-S1-005-08.
 * Phases: 'rest' | 'covering' (close, closed hold, burst/decode hold) | 'revealing' (slot, dwell, open, completion).
 */
export class EaselMachine {
  constructor({ g, restFor, tier = 2, shown, capSlope = true, onSwap = null, log = false }) {
    this.g = g; this.restFor = restFor; this.tier = tier; this.capSlope = capSlope; this.onSwap = onSwap;
    this.shown = shown; this.phase = 'rest'; this.S = []; this.lastReq = -Infinity; this.pending = null; this.nextCloseAt = null;
    this.tracks = { T: [], B: [], L: [], R: [] }; this.cyc = null; this.events = log ? [] : null; this.planVersion = 0; this.inputVersion = 0;
    this.decodeReady = () => true;
  }
  get dwell() { return TOK.dwell[this.tier] ?? 48; }
  rest() { return this.restFor(this.shown); }
  #ev(type, t, extra) { if (this.events) this.events.push({ type, t, ...extra }); }

  edgesAt(t) {
    const r = this.rest(), e = {};
    for (const k of EDGES) e[k] = this.phase === 'rest' ? r[k] : trackPos(this.tracks[k], t, r[k]);
    return e;
  }

  #startCycle(ts, target) {
    const from = this.rest(), c = closedEdges(this.g);
    this.S.push(ts);
    this.cyc = { start: ts, target, closeEnd: ts + TOK.closeEnd, swapAt: null, holdUntil: -Infinity, revealStart: null, revealEnd: null,
      completing: false, compStart: null, compEnd: null, compFalloff: 0, compRim: 0 };
    for (const k of EDGES) {
      const [a, b] = PAIR[k] === 'u' ? TOK.closeUpper : TOK.closeLower;
      this.tracks[k] = [{ t0: ts + a, t1: ts + b, x0: from[k], x1: c[k], e: 'close' }];
    }
    this.phase = 'covering'; this.pending = null; this.nextCloseAt = null; this.planVersion++; this.inputVersion++;
    this.#ev('start', ts, { target });
  }

  #revealStartTime() {
    const c = this.cyc; if (c.swapAt == null) return null;
    return Math.max(c.closeEnd + TOK.holdClosed, c.holdUntil, c.swapAt + TOK.swapPaintMs);
  }

  #beginReveal(rs) {
    const c = this.cyc, g = this.g, win = this.rest(), sl = slotEdges(g, win), cl = closedEdges(g);
    const openAt = rs + TOK.slot + this.dwell;
    for (const k of EDGES) {
      const lead = PAIR[k] === 'l' ? 0 : TOK.staggerPair;
      this.tracks[k] = [
        { t0: rs, t1: rs + TOK.slot, x0: cl[k], x1: sl[k], e: 'slot' },
        { t0: openAt + lead, t1: openAt + lead + TOK.openPair, x0: sl[k], x1: win[k], e: 'open' }
      ];
    }
    c.revealStart = rs; c.revealEnd = openAt + TOK.staggerPair + TOK.openPair;
    this.phase = 'revealing'; this.planVersion++;
    this.#ev('uncover', rs);
  }

  #endCycle(te) {
    this.phase = 'rest'; this.#ev('rest', te);
    this.cyc = null; this.planVersion++;
    if (this.pending) {
      if (sameTarget(this.pending, this.shown)) { this.pending = null; this.#ev('drop', te); }
      else this.nextCloseAt = nextAllowed(te, this.S);
    }
  }

  /** Process scheduled transitions up to time t. Swaps call onSwap(target, t) at the tick that finds the stage closed. */
  advance(t) {
    for (let guard = 0; guard < 16; guard++) {
      if (this.phase === 'covering') {
        const c = this.cyc;
        if (c.swapAt == null && t >= c.closeEnd && this.decodeReady(c.target, t, c)) {
          c.swapAt = t; this.shown = c.target; this.planVersion++;
          if (t > c.closeEnd + TOK.holdClosed - TOK.swapPaintMs) this.inputVersion++; // late swap (decode or slow frame): the forecast is stale
          this.#ev('swap', t, { target: c.target });
          if (this.onSwap) this.onSwap(c.target, t);
        }
        const rs = this.#revealStartTime();
        if (rs != null && t >= rs) { this.#beginReveal(rs); continue; }
        break;
      } else if (this.phase === 'revealing') {
        if (t >= this.cyc.revealEnd) { this.#endCycle(this.cyc.revealEnd); continue; }
        break;
      } else {
        if (this.pending && this.nextCloseAt != null && t >= this.nextCloseAt) { this.#startCycle(this.nextCloseAt, this.pending); continue; }
        break;
      }
    }
  }

  /** A visitor request at time t (already acknowledged by the caller). Returns a short description for logs/tests. */
  request(t, target) {
    this.advance(t);
    const gap = t - this.lastReq; this.lastReq = t; this.inputVersion++;
    if (this.phase === 'rest') {
      if (this.pending) { this.pending = target; this.planVersion++; return 'queued'; }
      if (sameTarget(target, this.shown)) return 'noop';
      const na = nextAllowed(t, this.S);
      if (na <= t) { this.#startCycle(t, target); return 'start'; }
      this.pending = target; this.nextCloseAt = na; this.planVersion++; return 'limited';
    }
    if (this.phase === 'covering') {
      const c = this.cyc;
      c.target = target;
      if (c.swapAt != null && !sameTarget(target, this.shown)) c.swapAt = null; // re-swap under full cover at the next tick
      if (gap < TOK.holdBurst) c.holdUntil = Math.max(c.holdUntil, t + TOK.holdBurst);
      this.planVersion++; this.#ev('retarget', t, { target });
      return 'retarget';
    }
    // revealing: complete at once (never reverses), queue the target
    if (!this.cyc.completing) this.#complete(t);
    this.pending = target; this.planVersion++;
    return 'complete';
  }

  #complete(r) {
    const c = this.cyc, win = this.rest(); let end = r;
    c.compFalloff = this.falloffAt(r); c.compRim = this.rimAt(r);
    for (const k of EDGES) {
      const tr = this.tracks[k], x = trackPos(tr, r, win[k]), v = trackVel(tr, r);
      const D = Math.min(trackEnd(tr) - r, TOK.complete);
      if (D <= 0) continue;
      const dist = win[k] - x;
      let m0 = Math.abs(dist) > 1e-9 ? (v * D) / dist : 0;
      if (this.capSlope) m0 = clamp(m0, 0, 3); // DEF-S1-005-08: monotone (Fritsch-Carlson)
      this.tracks[k] = [{ t0: r, t1: r + D, x0: x, x1: win[k], m0 }];
      end = Math.max(end, r + D);
    }
    c.completing = true; c.compStart = r; c.compEnd = end; c.revealEnd = end;
    this.#ev('complete', r, { end });
  }

  /** Falloff multiplier 0..1 (times easel.alpha.falloff). Rises with the close, decays over 420 ms from 40 ms before the uncover. */
  falloffAt(t) {
    if (this.phase === 'rest' || !this.cyc) return 0;
    const c = this.cyc;
    if (c.completing && t >= c.compStart) return c.compFalloff * (1 - clamp01((t - c.compStart) / Math.max(1, c.compEnd - c.compStart)));
    const rise = clamp01((t - c.start) / TOK.closeEnd);
    if (c.revealStart == null) return rise;
    const d0 = c.revealStart - TOK.holdClosed;
    return Math.min(rise, 1 - EASE.exposure.y(clamp01((t - d0) / TOK.falloffDecay)));
  }
  /** Rim and grain ramp (Tier 1 only): 0 -> 1 over 80 ms, -> 0 over the last 120 ms (convergence). */
  rimAt(t) {
    if (this.phase === 'rest' || !this.cyc) return 0;
    const c = this.cyc; const up = clamp01((t - c.start) / TOK.rampIn);
    const end = c.revealEnd; const conv = end == null ? 1 : clamp01((end - t) / TOK.converge);
    return Math.min(up, conv);
  }
  state(t) {
    return { t, phase: this.phase, edges: this.edgesAt(t), falloff: this.falloffAt(t), rim: this.rimAt(t),
      cycleT: this.cyc ? t - this.cyc.start : null, shown: this.shown, pending: this.pending, plan: this.planVersion };
  }

  /** Bring the stage to its end state now (offscreen, hidden, reduced motion, context-loss finish). */
  finishNow(t) {
    if (this.phase === 'covering') {
      const c = this.cyc; if (!sameTarget(c.target, this.shown)) { this.shown = c.target; if (this.onSwap) this.onSwap(c.target, t); }
    }
    if (this.phase !== 'rest') { this.phase = 'rest'; this.cyc = null; this.planVersion++; this.#ev('finish', t); }
    const p = this.pending; this.pending = null; this.nextCloseAt = null; return p;
  }

  /** Data-only copy for forecasting (Tier 3 keyframes). onSwap is dropped; the copy swaps at closeEnd exactly. */
  clone() {
    const m = new EaselMachine({ g: this.g, restFor: this.restFor, tier: this.tier, shown: this.shown, capSlope: this.capSlope });
    m.phase = this.phase; m.S = this.S.slice(); m.lastReq = this.lastReq; m.pending = this.pending; m.nextCloseAt = this.nextCloseAt;
    m.tracks = { T: this.tracks.T.slice(), B: this.tracks.B.slice(), L: this.tracks.L.slice(), R: this.tracks.R.slice() };
    m.cyc = this.cyc ? { ...this.cyc } : null; m.planVersion = this.planVersion; m.inputVersion = this.inputVersion;
    return m;
  }
  /** Sample the current plan from t0 until rest (assuming no new input and instant decode). */
  forecast(t0, step = 8, maxMs = 4000, untilRest = true) {
    const m = this.clone(); const out = [];
    for (let t = t0; t <= t0 + maxMs; t += step) {
      if (m.phase === 'covering' && m.cyc.swapAt == null && t >= m.cyc.closeEnd) { m.cyc.swapAt = m.cyc.closeEnd; m.shown = m.cyc.target; }
      m.advance(t); const s = m.state(t); out.push(s);
      if (s.phase === 'rest' && (untilRest || !m.pending)) break;
    }
    return out;
  }
}

/* ------------------------------------------------------------------ tier selection (tiers.md 2) */
const SOFTWARE_GL = /SwiftShader|llvmpipe|Software|Basic Render/i;
/** Pure: signals -> { tier, reasons[] }. Missing signals are neutral (tiers.md 2.2). */
export function selectTier(s) {
  const reasons = [];
  const cap = [1, 2, 3, 4].includes(+s.sessionCap) ? +s.sessionCap : 1; // A4: an upper bound on quality for every later rule
  if (cap > 1) reasons.push(`A4 session cap ${cap}`);
  const fin = (tier, why) => { reasons.push(why); const t = Math.max(tier, cap); if (t !== tier) reasons.push(`capped to ${t}`); return { tier: t, reasons }; };
  if (s.reducedMotion) return fin(4, 'A1 prefers-reduced-motion');
  if (s.siteSwitch) return fin(4, 'A2 site switch');
  if (s.saveData) return fin(4, 'A3 Save-Data');
  if (s.hasWAAPI === false) return fin(4, 'A5 no WAAPI');
  if (['slow-2g', '2g', '3g'].includes(s.effectiveType)) return fin(3, `B1 effectiveType ${s.effectiveType}`);
  if (s.deviceMemory != null && s.deviceMemory < 4) return fin(3, `B2 deviceMemory ${s.deviceMemory}`);
  if (s.hardwareConcurrency != null && s.hardwareConcurrency < 4) return fin(3, `B3 hardwareConcurrency ${s.hardwareConcurrency}`);
  if (!s.webgl2) return fin(3, 'C1 no WebGL2 or major performance caveat');
  if (s.renderer && SOFTWARE_GL.test(s.renderer)) return fin(3, `C2 software renderer (${s.renderer})`);
  if ((s.maxTex ?? 0) < 2048 || (s.maxRB ?? 0) < 2048) return fin(3, 'C3 small limits');
  if (s.mobile) {
    const t1 = (s.deviceMemory ?? 0) >= 8 && (s.hardwareConcurrency ?? 0) >= 8 && (s.maxTex ?? 0) >= 8192;
    if (t1) return fin(1, 'M1 capable mobile');
    if (s.mobileT2Route === 't3') return fin(3, 'M2 mobile T2 routed to T3');
    return fin(2, 'M1 not met -> T2');
  }
  const dk1 = (s.deviceMemory ?? 8) >= 4 && (s.hardwareConcurrency ?? 8) >= 4 && (s.maxTex ?? 0) >= 4096;
  return fin(dk1 ? 1 : 2, dk1 ? 'DK1 desktop T1' : 'DK1 not met -> T2');
}

/* ------------------------------------------------------------------ runtime rule (tiers.md 3.2) */
const THRESH = { 1: { mean: 18.0, longShare: 0.10, long: 33.4 }, 2: { mean: 20.0, longShare: 0.10, long: 33.4 }, 3: { mean: 22.0, longShare: 0.15, long: 50 } };
/** Rolling 2000 ms window of drawing-time samples. decide() returns the tier to use at the next rest. */
export class FrameWindow {
  constructor() { this.samples = []; this.drawMs = 0; this.longTasks = []; this.cooldownUntil = -Infinity; }
  push(dt) { if (dt > 250) return; this.samples.push(dt); this.drawMs += dt; while (this.drawMs > 2000 && this.samples.length) this.drawMs -= this.samples.shift(); }
  longTask(t, ms) { this.longTasks.push({ t, ms }); }
  decide(tier, now = 0) {
    if (tier >= 4 || now < this.cooldownUntil) return tier;
    const th = THRESH[tier];
    if (this.longTasks.some((x) => x.ms > 200)) return this.#down(tier, now);
    if (tier === 3 && this.longTasks.filter((x) => x.ms > 100 && x.t > now - 10000).length >= 2) return this.#down(tier, now);
    if (this.samples.length < 90) return tier;
    const mean = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    const share = this.samples.filter((d) => d > th.long).length / this.samples.length;
    return mean > th.mean || share >= th.longShare ? this.#down(tier, now) : tier;
  }
  #down(tier, now) { this.samples = []; this.drawMs = 0; this.longTasks = []; this.cooldownUntil = now + 5000; return tier + 1; }
}

/* ------------------------------------------------------------------ stats helpers */
export function quantile(sorted, q) { if (!sorted.length) return NaN; const i = (sorted.length - 1) * q; const lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); }
export function summarise(arr) {
  const s = arr.slice().sort((a, b) => a - b); const n = s.length; const mean = n ? s.reduce((a, b) => a + b, 0) / n : NaN;
  return { n, mean, median: quantile(s, 0.5), p90: quantile(s, 0.9), p95: quantile(s, 0.95), p99: quantile(s, 0.99), max: n ? s[n - 1] : NaN,
    over33: n ? s.filter((d) => d > 33.4).length / n : NaN, over16_7: n ? s.filter((d) => d > 16.7 * 1.05).length / n : NaN };
}
