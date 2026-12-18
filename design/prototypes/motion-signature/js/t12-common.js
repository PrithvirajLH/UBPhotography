// t12-common.js - what both Tier 1/2 renderers share: context creation (spec 3.1), tier DPR / pixel caps (tiers.md 4),
// per-frame uniforms and blade instances from an EaselMachine state. Imported only by the lazy T1/2 chunk.
import { TOK, lampOf, heights } from './core.js';

export const CONTEXT_ATTRS = Object.freeze({
  alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false,
  preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: true
});
const CAPS = { 1: { dpr: 2.0, px: 2.5e6, side: 4096 }, 2: { dpr: 1.5, px: 1.2e6, side: 2048 } };

/** Drawing-buffer size for a stage at a tier: DPR cap, then scaled down to the pixel cap and max side. */
export function bufferSize(g, tier, devicePixelRatio) {
  const c = CAPS[tier] ?? CAPS[2];
  let d = Math.min(devicePixelRatio || 1, c.dpr);
  d = Math.min(d, Math.sqrt(c.px / (g.W * g.H)), c.side / Math.max(g.W, g.H));
  return { w: Math.max(1, Math.round(g.W * d)), h: Math.max(1, Math.round(g.H * d)), dpr: d };
}

export function makeCanvas(stage, g) {
  const cv = document.createElement('canvas');
  cv.className = 'easel-canvas'; cv.setAttribute('aria-hidden', 'true'); cv.setAttribute('role', 'presentation');
  cv.style.width = `${g.W}px`; cv.style.height = `${g.H}px`;
  stage.appendChild(cv);
  return cv;
}

export function getContext(cv) {
  const gl = cv.getContext('webgl2', CONTEXT_ATTRS);
  if (!gl) throw Object.assign(new Error('C1: no WebGL2 context (or a major performance caveat)'), { code: 'C1' });
  try { gl.drawingBufferColorSpace = 'srgb'; } catch { /* older engines: srgb is the default */ }
  return gl;
}

export function rendererString(gl) {
  const e = gl.getExtension('WEBGL_debug_renderer_info');
  return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
}

/** Uniform values for one frame. state = EaselMachine.state(t) (+ seed). */
export function frameUniforms(g, tier, state, seed) {
  const L = lampOf(g), h = heights(g), e = state.edges;
  return {
    uStage: [g.W, g.H], uEdges: [e.T, e.B, e.L, e.R], uH: [h.u, h.l], uLamp: [L.x, L.y, L.z, L.R],
    uShadowA: TOK.alphaShadow, uSigmaRatio: TOK.sigmaRatio, uSeed: seed % 997,
    uFalloffA: TOK.falloffMax * (state.falloff ?? 0),
    uMat: TOK.mat.map((v) => v / 255), uGradA: TOK.gradMax, uChamfer: TOK.chamfer, uChamferRamp: TOK.chamferRamp,
    uRim: tier === 1 ? (state.rim ?? 0) : 0, uGrain: tier === 1 ? (state.rim ?? 0) : 0
  };
}

/** 4 blade instances, lower pair first (drawn under the upper pair): rect x0,y0,x1,y1 then height, side. */
export function bladeInstances(g, state, out = new Float32Array(24)) {
  const h = heights(g), e = state.edges, W = g.W, H = g.H;
  out.set([0, 0, e.L, H, h.l, 2, e.R, 0, W, H, h.l, 3, 0, 0, W, e.T, h.u, 0, 0, e.B, W, H, h.u, 1]);
  return out;
}

export const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
export const UNIT_QUAD = new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);
