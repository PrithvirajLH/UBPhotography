// t3.js - Tier 3 `easel.css`: WAAPI DOM blades (spec 7.2). No WebGL. Also the fallback path at T1/T2 for context loss
// and for a request that arrives before the T1/2 programs are linked (tiers.md 2.4).
// Blade bodies are fixed-size boxes scaled from their outer edge; 1.5 px chamfer lines and the 16 px shadow strips carry the
// static rest profile and translate with the inner edge; the falloff is a 32 x 40 radial gradient scaled to the stage.
// Keyframes are sampled from the shared EaselMachine plan (8 ms), so T3 follows exactly the same phases, holds and limiter.
import { TOK, smoothstep } from './core.js';

const SAMPLE_MS = 8;
const CH_BOX = TOK.chamfer + TOK.chamferRamp / 2; // v3: 2 px chamfer box with a 1 px inner ramp (css/easel.css .t3-c*)

/**
 * v3 (DEF-S1-006-07): a 1-D strip of black alpha a0 -> a1 along its length, error-diffused to whole 1/255 steps at device
 * resolution, so the E5 body gradient has no 8-bit bands. Returned as an object URL for background-image. Each body is
 * scaled only across its strip (scaleY for top/bottom, scaleX for left/right), and the strip is constant in that direction.
 */
function ditherStrip(lenCss, a0, a1, dpr, vertical) {
  const n = Math.max(1, Math.round(lenCss * dpr));
  const cv = document.createElement('canvas'); cv.width = vertical ? 1 : n; cv.height = vertical ? n : 1;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(cv.width, cv.height);
  let err = 0;
  for (let i = 0; i < n; i++) {
    const want = 255 * (a0 + (a1 - a0) * (i + 0.5) / n) + err; const q = Math.max(0, Math.round(want)); err = want - q;
    img.data[i * 4 + 3] = q; // black, alpha q/255
  }
  ctx.putImageData(img, 0, 0);
  return cv.toDataURL('image/png');
}

export function createT3({ stage, g, manual }) {
  const layer = document.createElement('div');
  layer.className = 't3'; layer.setAttribute('aria-hidden', 'true');
  const mk = (cls) => { const d = document.createElement('div'); d.className = cls; layer.appendChild(d); return d; };
  const el = {
    falloff: mk('t3-falloff'), shT: mk('t3-sh t3-shT'), shL: mk('t3-sh t3-shL'),
    bL: mk('t3-body t3-bL'), bR: mk('t3-body t3-bR'), cL: mk('t3-ch t3-cL'), cR: mk('t3-ch t3-cR'),
    bT: mk('t3-body t3-bT'), bB: mk('t3-body t3-bB'), cT: mk('t3-ch t3-cT'), cB: mk('t3-ch t3-cB')
  };
  stage.appendChild(layer);
  let anims = [], t0 = 0, builtPlan = -1, visible = false, lastBuildMs = 0, geom = g;

  function layout(gg) {
    geom = gg; const bw = gg.W / 2 + TOK.overlap, bh = gg.H / 2 + TOK.overlap;
    layer.style.setProperty('--bw', `${bw}px`); layer.style.setProperty('--bh', `${bh}px`);
    // E5 along each body's length (spec 7.2): g = 0.125..0.625 (top, left) and 0.375..0.875 (bottom, right) of gradA
    const dpr = window.devicePixelRatio || 1, A = TOK.gradMax;
    for (const [k, g0, g1, vert, len] of [['bT', 0.125, 0.625, false, gg.W], ['bB', 0.375, 0.875, false, gg.W], ['bL', 0.125, 0.625, true, gg.H], ['bR', 0.375, 0.875, true, gg.H]]) {
      const url = ditherStrip(len, A * g0, A * g1, dpr, vert);
      el[k].classList.add('dith');
      el[k].style.backgroundImage = `url(${url})`;
      el[k].style.backgroundSize = vert ? `1px ${len}px` : `${len}px 1px`;
    }
    el.falloff.style.transform = `scale(${gg.W / 32},${gg.H / 40})`;
    // falloff: alpha <= 10/255 x smoothstep(0.35, 1, normalised distance from the lamp), as radial stops (farthest-corner = d_max)
    const stops = []; for (let i = 0; i <= 8; i++) { const f = 1 / 3 + (2 / 3) * (i / 8); const a = TOK.falloffMax * smoothstep(0.35, 1, (f - 1 / 3) / (2 / 3)); stops.push(`rgba(0,0,0,${a.toFixed(4)}) ${(f * 100).toFixed(2)}%`); }
    el.falloff.style.background = `radial-gradient(farthest-corner at -50% -50%, rgba(0,0,0,0) 33.33%, ${stops.join(',')})`;
  }
  layout(g);

  function frameOf(s) {
    const e = s.edges, W = geom.W, H = geom.H, bw = W / 2 + TOK.overlap, bh = H / 2 + TOK.overlap;
    return {
      bT: `scaleY(${e.T / bh})`, bB: `scaleY(${(H - e.B) / bh})`, bL: `scaleX(${e.L / bw})`, bR: `scaleX(${(W - e.R) / bw})`,
      shT: `translateY(${e.T}px)`, cT: `translateY(${e.T - CH_BOX}px)`, cB: `translateY(${e.B}px)`,
      shL: `translateX(${e.L}px)`, cL: `translateX(${e.L - CH_BOX}px)`, cR: `translateX(${e.R}px)`,
      falloff: s.falloff
    };
  }
  function apply(s) { const f = frameOf(s); for (const k of Object.keys(el)) { if (k === 'falloff') el.falloff.style.opacity = f.falloff; else el[k].style.transform = f[k]; } }

  /** (Re)build the WAAPI animations from the machine's plan at time t. commitStyles + cancel, then new keyframes from the current state. */
  function build(machine, t) {
    const c0 = performance.now();
    const samples = machine.forecast(t, SAMPLE_MS);
    for (const a of anims) { try { a.commitStyles(); } catch { /* not rendered */ } a.cancel(); }
    anims = []; t0 = t; builtPlan = machine.inputVersion;
    const last = samples[samples.length - 1]; const dur = Math.max(1, last.t - t);
    const frames = samples.map(frameOf);
    for (const k of Object.keys(el)) {
      const kf = samples.map((s, i) => (k === 'falloff' ? { opacity: frames[i].falloff, offset: Math.min(1, (s.t - t) / dur) } : { transform: frames[i][k], offset: Math.min(1, (s.t - t) / dur) }));
      if (kf.length === 1) kf.push({ ...kf[0], offset: 1 });
      const a = el[k].animate(kf, { duration: dur, fill: 'forwards', easing: 'linear' });
      if (manual) { a.pause(); a.currentTime = 0; }
      anims.push(a);
    }
    lastBuildMs = performance.now() - c0;
  }

  return {
    name: 't3', layer,
    begin(machine, t) { layer.classList.add('on'); for (const e of Object.values(el)) e.style.willChange = 'transform,opacity'; apply(machine.state(t)); build(machine, t); visible = true; },
    /** per frame: rebuild if the plan changed (request, swap timing); with the deterministic clock, seek every animation. */
    update(machine, t) {
      if (!visible) return;
      if (machine.inputVersion !== builtPlan) build(machine, t);
      if (manual) for (const a of anims) a.currentTime = Math.max(0, t - t0);
    },
    end() { for (const a of anims) a.cancel(); anims = []; layer.classList.remove('on'); for (const e of Object.values(el)) e.style.willChange = ''; visible = false; },
    layout, isOn: () => visible, lastBuildMs: () => lastBuildMs,
    dispose() { this.end(); layer.remove(); }
  };
}
