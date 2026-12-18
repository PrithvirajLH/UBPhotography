// t12-three.js - Tier 1/2 renderer on three.js 0.187.0 (ADR-0005 default; concepts Q3 option A).
// RawShaderMaterial (GLSL3) with the same GLSL as t12-raw.js; ColorManagement off so the canvas emits the token bytes (spec 3.5).
import * as THREE from '../vendor/three-0.187.0/three.module.min.js';
import { QUAD_VERT, SHADOW_FRAG, BLADE_VERT, BLADE_FRAG, variantDefines } from './glsl.js';
import { makeCanvas, getContext, bufferSize, frameUniforms, bladeInstances, rendererString, QUAD, UNIT_QUAD, CONTEXT_ATTRS } from './t12-common.js';

export const NAME = 'three';
THREE.ColorManagement.enabled = false;

export function createRenderer({ stage, g, tier, onLost, onRestored }) {
  const cv = makeCanvas(stage, g);
  let gl; try { gl = getContext(cv); } catch (err) { cv.remove(); throw err; } // no orphan canvas when WebGL2 is unavailable
  const loseExt = gl.getExtension('WEBGL_lose_context'); // captured now: getExtension() returns null while the context is lost
  const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, ...CONTEXT_ATTRS });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0); renderer.sortObjects = false;
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  let scene = null, mats = null, geos = null, seed = 0, disposed = false, lost = false, buildMs = null;
  const listeners = new AbortController();

  function sizeBuffer() { const b = bufferSize(g, tier, window.devicePixelRatio); renderer.setSize(b.w, b.h, false); cv.style.width = `${g.W}px`; cv.style.height = `${g.H}px`; return b; }
  sizeBuffer();

  const U = () => ({
    uStage: { value: new THREE.Vector2() }, uBuf: { value: new THREE.Vector2() }, uEdges: { value: new THREE.Vector4() }, uH: { value: new THREE.Vector2() },
    uLamp: { value: new THREE.Vector4() }, uShadowA: { value: 0 }, uSigmaRatio: { value: 0 }, uSeed: { value: 0 }, uFalloffA: { value: 0 },
    uMat: { value: new THREE.Vector3() }, uGradA: { value: 0 }, uChamfer: { value: 0 }, uChamferRamp: { value: 0 }, uRim: { value: 0 }, uGrain: { value: 0 }
  });
  const defines = tier === 1 ? { EASEL_FULL: '' } : { EASEL_LITE: '' };

  function build() {
    const t0 = performance.now();
    const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(QUAD.slice(), 2));
    const blades = new THREE.InstancedBufferGeometry(); blades.setAttribute('position', new THREE.BufferAttribute(UNIT_QUAD.slice(), 2));
    const inst = new THREE.InstancedInterleavedBuffer(new Float32Array(24), 6, 1).setUsage(THREE.DynamicDrawUsage);
    blades.setAttribute('iRect', new THREE.InterleavedBufferAttribute(inst, 4, 0)); blades.setAttribute('iHS', new THREE.InterleavedBufferAttribute(inst, 2, 4));
    blades.instanceCount = 4;
    const common = { glslVersion: THREE.GLSL3, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending, transparent: false, side: THREE.DoubleSide }; // the y-flipped quad is clockwise: no culling
    const shadowMat = new THREE.RawShaderMaterial({ ...common, vertexShader: QUAD_VERT, fragmentShader: SHADOW_FRAG, uniforms: U() });
    const bladeMat = new THREE.RawShaderMaterial({ ...common, vertexShader: BLADE_VERT, fragmentShader: BLADE_FRAG, uniforms: U() });
    const m1 = new THREE.Mesh(quad, shadowMat), m2 = new THREE.Mesh(blades, bladeMat);
    m1.frustumCulled = m2.frustumCulled = false; m1.renderOrder = 0; m2.renderOrder = 1;
    scene = new THREE.Scene(); scene.add(m1, m2);
    mats = [shadowMat, bladeMat]; geos = { quad, blades, inst };
    renderer.compile(scene, camera); // compile during chunk init (idle), not on the first request
    buildMs = performance.now() - t0;
  }
  function freeScene() {
    if (geos) { geos.quad.dispose(); geos.blades.dispose(); }
    if (mats) mats.forEach((m) => m.dispose());
    scene = mats = geos = null;
  }

  function draw(state) {
    if (!scene || lost || disposed) return false;
    const u = frameUniforms(g, tier, state, ++seed); u.uBuf = [cv.width, cv.height];
    for (const m of mats) for (const [k, v] of Object.entries(u)) {
      const slot = m.uniforms[k]; if (!slot) continue;
      if (typeof v === 'number') slot.value = v; else slot.value.fromArray(v);
    }
    bladeInstances(g, state, geos.inst.array); geos.inst.needsUpdate = true;
    renderer.render(scene, camera);
    return true;
  }

  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onLost?.(); }, { signal: listeners.signal });
  cv.addEventListener('webglcontextrestored', () => {
    // three re-initialises its GL state on restore; we rebuild our (procedural) scene so nothing stale is reused.
    lost = false;
    try { freeScene(); build(); onRestored?.(true); } catch (err) { onRestored?.(false, err); }
  }, { signal: listeners.signal });

  let ready;
  try { build(); ready = Promise.resolve(); } catch (err) { ready = Promise.reject(err); }
  return {
    name: NAME, tier, canvas: cv, ready, gl, three: THREE.REVISION,
    rendererString: rendererString(gl), buffer: () => ({ w: cv.width, h: cv.height, dpr: bufferSize(g, tier, window.devicePixelRatio).dpr }),
    draw, isLost: () => lost || gl.isContextLost(),
    info: () => ({ programs: renderer.info.programs?.length ?? 0, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures,
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, buildMs }),
    loseContext: () => loseExt?.loseContext(),
    restoreContext: () => loseExt?.restoreContext(),
    /** disposeAll (spec 9.1). Returns renderer.info after the scene is freed and before the renderer itself is disposed. */
    dispose() {
      if (disposed) return null; disposed = true; listeners.abort();
      freeScene();
      const after = { programs: renderer.info.programs?.length ?? 0, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* already lost */ }
      cv.remove();
      return after;
    }
  };
}
