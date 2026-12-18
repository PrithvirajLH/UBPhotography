// glsl.js - the two Easel programs (spec 3.1, 3.5), shared verbatim by the raw WebGL2 and the three.js renderers.
// GLSL ES 3.00 bodies without the #version line (three.js adds it for glslVersion GLSL3; the raw renderer prepends it).
// Variant defines: EASEL_FULL (Tier 1: rim + grain) or EASEL_LITE (Tier 2).
// Coordinates: p = stage CSS px, origin top-left, y down, evaluated at the device-pixel centre.

const COMMON = /* glsl */`
precision highp float;
uniform vec2 uStage;      // W, H (CSS px)
uniform vec2 uBuf;        // drawing-buffer size in device px (after the tier DPR / pixel cap)
uniform vec4 uEdges;      // inner edges T, B, L, R (CSS px)
uniform vec2 uH;          // blade heights: upper 2u, lower 1u
uniform vec4 uLamp;       // lamp x, y, z, radius R (CSS px; one lamp, spec 3.3)
uniform float uShadowA;   // easel.alpha.shadow (0.20)
uniform float uSigmaRatio;// 0.266
uniform float uSeed;      // per-frame dither / grain seed
float erf7126(float x){ float s = sign(x); x = abs(x); float t = 1.0/(1.0+0.3275911*x);
  float y = 1.0-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*exp(-x*x); return s*y; }
float Phi(float z){ return 0.5*(1.0+erf7126(z*0.70710678)); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 stageP(){ return vec2(gl_FragCoord.x, uBuf.y - gl_FragCoord.y)*uStage/uBuf; }
// shadow of an edge at height h, distance D from the lamp along its normal: offset o and sigma (spec 3.3)
vec2 edgeOS(float D, float h){ float z = uLamp.z - h; return vec2(D*h/z, uSigmaRatio*uLamp.w*h/z); }
`;

export const QUAD_VERT = /* glsl */`
in vec2 position;
void main(){ gl_Position = vec4(position, 0.0, 1.0); }
`;

/** ShadowLight: premultiplied black alpha. Blade-edge Gaussian shadows on the photo plane, falloff, dither, cap (spec 3.5). */
export const SHADOW_FRAG = COMMON + /* glsl */`
uniform float uFalloffA;  // <= 10/255 x ramp
out vec4 fragColor;
void main(){
  vec2 p = stageP();
  vec2 tS = edgeOS(uEdges.x - uLamp.y, uH.x);   // top blade (upper pair) casts down onto the photo
  vec2 lS = edgeOS(uEdges.z - uLamp.x, uH.y);   // left blade (lower pair) casts right onto the photo
  float occT = Phi((tS.x - (p.y - uEdges.x))/tS.y);
  float occL = Phi((lS.x - (p.x - uEdges.z))/lS.y);
  // bottom and right blades cast away from the lamp, under themselves: no shadow on the photo.
  // Combination: the product CSS produces for two black layers (prototype reading of spec 3.3; see README "spec deltas").
  float aS = 1.0 - (1.0 - uShadowA*occT)*(1.0 - uShadowA*occL);
  float dmin = length(uLamp.xy), dmax = length(uStage - uLamp.xy);
  float aF = uFalloffA*smoothstep(0.35, 1.0, (length(p - uLamp.xy) - dmin)/(dmax - dmin));
  float a = 1.0 - (1.0 - aS)*(1.0 - aF);
  a += (hash12(gl_FragCoord.xy + uSeed) - 0.5)/255.0;     // dither +-0.5/255
  if (aS < 0.5/255.0) a = min(a, 10.0/255.0);              // cap after dither where aS = 0
  fragColor = vec4(0.0, 0.0, 0.0, clamp(a, 0.0, 1.0));
}
`;

export const BLADE_VERT = /* glsl */`
in vec2 position;      // unit quad 0..1
in vec4 iRect;         // x0, y0, x1, y1 (CSS px)
in vec2 iHS;           // height, side (0 top, 1 bottom, 2 left, 3 right)
uniform vec2 uStage;
flat out vec4 vRect; flat out vec2 vHS;
void main(){
  vec2 p = mix(iRect.xy, iRect.zw, position); vRect = iRect; vHS = iHS;
  vec2 c = p/uStage*2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}
`;

/** Blades: opaque mat tops with the E5 lamp gradient, 1.5 px chamfers (N.L), cross-shadow E4c on the lower pair, rim + grain at T1. */
export const BLADE_FRAG = COMMON + /* glsl */`
uniform vec3 uMat;        // sRGB bytes / 255 (encoded; ColorManagement off)
uniform float uGradA;     // <= 6/255
uniform float uChamfer;   // 1.5 CSS px (mean width)
uniform float uChamferRamp; // 1.0 CSS px: linear inner ramp, weight 1 for dist <= uChamfer - ramp/2, 0 at uChamfer + ramp/2 (spec 3.5 v3)
uniform float uRim;       // 0..1 (T1 ramp)
uniform float uGrain;     // 0..1 (T1 ramp)
flat in vec4 vRect; flat in vec2 vHS;
out vec4 fragColor;
void main(){
  vec2 p = stageP();
  float g = 0.5*(p.x/uStage.x + p.y/uStage.y);
  vec3 c = uMat*(1.0 - uGradA*g);
  int side = int(vHS.y + 0.5); float h = vHS.x;
  float dist; vec2 n2;
  if (side == 0) { dist = vRect.w - p.y; n2 = vec2(0.0, 1.0); }
  else if (side == 1) { dist = p.y - vRect.y; n2 = vec2(0.0, -1.0); }
  else if (side == 2) { dist = vRect.z - p.x; n2 = vec2(1.0, 0.0); }
  else { dist = p.x - vRect.x; n2 = vec2(-1.0, 0.0); }
  // v3 (DEF-S1-006-02): the chamfer's inner boundary is a 1 px linear ramp, identical to the DOM strip's mask, so the canvas
  // (sampled at its buffer DPR, then resampled) and the DOM (device-pixel raster) agree on that boundary within a fraction of a level.
  float wC = clamp((uChamfer + 0.5*uChamferRamp - dist)/uChamferRamp, 0.0, 1.0);
  if (wC > 0.0) {
    vec3 n = normalize(vec3(n2, 1.0));
    vec3 L = normalize(vec3(uLamp.xy - p, uLamp.z - h));
    c *= mix(1.0, 0.92 + 0.08*max(dot(n, L), 0.0), wC);
#ifdef EASEL_FULL
    vec3 Hh = normalize(L + vec3(0.0, 0.0, 1.0));
    c = mix(c, vec3(1.0), pow(max(dot(n, Hh), 0.0), 32.0)*uRim*wC);
#endif
  }
#ifdef EASEL_FULL
  c *= 1.0 + (hash12(floor(p*1.5) + uSeed) - 0.5)*0.03*uGrain*(1.0 - wC);
#endif
  if (side >= 2) {
    float d = p.y - uEdges.x;
    if (d > 0.0) { vec2 xS = edgeOS(uEdges.x - uLamp.y, uH.x - uH.y); c *= 1.0 - uShadowA*Phi((xS.x - d)/xS.y); }
  }
  // v3 (DEF-S1-006-07): static +-0.5/255 dither before 8-bit quantisation, so the E5 gradient (6 levels across the stage) does not band.
  c += (hash12(gl_FragCoord.xy + 71.0) - 0.5)/255.0;
  fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`;

export const variantDefines = (tier) => (tier === 1 ? '#define EASEL_FULL\n' : '#define EASEL_LITE\n');
