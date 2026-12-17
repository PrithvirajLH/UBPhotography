// t12-raw.js - Tier 1/2 renderer on raw WebGL2 (concepts Q3 option B; spec 3.1 "raw WebGL2 equivalent").
// 2 programs, 1 quad buffer, 1 unit-quad buffer, 1 instance buffer, 2 VAOs, 0 textures, 0 render targets, 2 draw calls.
import { QUAD_VERT, SHADOW_FRAG, BLADE_VERT, BLADE_FRAG, variantDefines } from './glsl.js';
import { makeCanvas, getContext, bufferSize, frameUniforms, bladeInstances, rendererString, QUAD, UNIT_QUAD } from './t12-common.js';

export const NAME = 'raw';

export function createRenderer({ stage, g, tier, onLost, onRestored }) {
  const cv = makeCanvas(stage, g);
  let gl; try { gl = getContext(cv); } catch (err) { cv.remove(); throw err; } // no orphan canvas when WebGL2 is unavailable
  const loseExt = gl.getExtension('WEBGL_lose_context'); // captured now: getExtension() returns null while the context is lost
  const reg = { programs: new Set(), shaders: new Set(), buffers: new Set(), vaos: new Set() };
  const created = { programs: 0, buffers: 0, vaos: 0 };
  let res = null, seed = 0, drawCalls = 0, disposed = false, lost = false;
  const inst = new Float32Array(24);
  const listeners = new AbortController();

  function sizeBuffer() { const b = bufferSize(g, tier, window.devicePixelRatio); cv.width = b.w; cv.height = b.h; return b; }
  let buf = sizeBuffer();

  function shader(type, src) {
    const s = gl.createShader(type); reg.shaders.add(s);
    gl.shaderSource(s, '#version 300 es\n' + variantDefines(tier) + src); gl.compileShader(s);
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram(); reg.programs.add(p); created.programs++;
    const v = shader(gl.VERTEX_SHADER, vs), f = shader(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v); gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'position'); gl.bindAttribLocation(p, 1, 'iRect'); gl.bindAttribLocation(p, 2, 'iHS');
    gl.linkProgram(p);
    return { p, v, f };
  }
  function checkLinked(pr) {
    if (!gl.getProgramParameter(pr.p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(pr.p) + gl.getShaderInfoLog(pr.v) + gl.getShaderInfoLog(pr.f);
      throw Object.assign(new Error('link failed: ' + log), { code: 'LINK' });
    }
    gl.detachShader(pr.p, pr.v); gl.detachShader(pr.p, pr.f); gl.deleteShader(pr.v); gl.deleteShader(pr.f);
    reg.shaders.delete(pr.v); reg.shaders.delete(pr.f);
    const u = {}; const n = gl.getProgramParameter(pr.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(pr.p, i); u[a.name] = gl.getUniformLocation(pr.p, a.name); }
    return { p: pr.p, u };
  }
  function buffer(data, usage) { const b = gl.createBuffer(); reg.buffers.add(b); created.buffers++; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; }
  function vao() { const v = gl.createVertexArray(); reg.vaos.add(v); created.vaos++; gl.bindVertexArray(v); return v; }

  /** Build every GPU resource (procedural; also used after webglcontextrestored). Async link via KHR_parallel_shader_compile when present. */
  async function build() {
    const t0 = performance.now();
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    const sp = program(QUAD_VERT, SHADOW_FRAG), bp = program(BLADE_VERT, BLADE_FRAG);
    if (ext) {
      const done = () => gl.getProgramParameter(sp.p, ext.COMPLETION_STATUS_KHR) && gl.getProgramParameter(bp.p, ext.COMPLETION_STATUS_KHR);
      while (!done()) await new Promise((r) => requestAnimationFrame(r)); // real rAF: compile wait is not part of the Easel clock
    }
    const shadow = checkLinked(sp), blade = checkLinked(bp);
    const quadVao = vao(); const quadBuf = buffer(QUAD, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const bladeVao = vao(); const unitBuf = buffer(UNIT_QUAD, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const instBuf = buffer(inst, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16); gl.vertexAttribDivisor(2, 1);
    gl.bindVertexArray(null);
    res = { shadow, blade, quadVao, bladeVao, instBuf, quadBuf, unitBuf, buildMs: performance.now() - t0 };
    return res;
  }

  function setU(prog, U) {
    for (const [k, v] of Object.entries(U)) {
      const loc = prog.u[k]; if (loc == null) continue;
      if (typeof v === 'number') gl.uniform1f(loc, v);
      else if (v.length === 2) gl.uniform2fv(loc, v); else if (v.length === 3) gl.uniform3fv(loc, v); else gl.uniform4fv(loc, v);
    }
  }

  function draw(state) {
    if (!res || lost || disposed) return false;
    const U = frameUniforms(g, tier, state, ++seed); U.uBuf = [cv.width, cv.height];
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(res.shadow.p); setU(res.shadow, U); gl.bindVertexArray(res.quadVao); gl.drawArrays(gl.TRIANGLES, 0, 6);
    bladeInstances(g, state, inst); gl.bindBuffer(gl.ARRAY_BUFFER, res.instBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst);
    gl.useProgram(res.blade.p); setU(res.blade, U); gl.bindVertexArray(res.bladeVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 4);
    gl.bindVertexArray(null); drawCalls = 2;
    return true;
  }

  function freeAll() {
    if (!gl.isContextLost()) {
      for (const p of reg.programs) gl.deleteProgram(p); for (const s of reg.shaders) gl.deleteShader(s);
      for (const b of reg.buffers) gl.deleteBuffer(b); for (const v of reg.vaos) gl.deleteVertexArray(v);
    }
    reg.programs.clear(); reg.shaders.clear(); reg.buffers.clear(); reg.vaos.clear(); res = null;
  }

  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; res = null; reg.programs.clear(); reg.shaders.clear(); reg.buffers.clear(); reg.vaos.clear(); onLost?.(); }, { signal: listeners.signal });
  cv.addEventListener('webglcontextrestored', async () => {
    lost = false;
    try { await build(); onRestored?.(true); } catch (err) { onRestored?.(false, err); }
  }, { signal: listeners.signal });

  const ready = build();
  return {
    name: NAME, tier, canvas: cv, ready, gl,
    rendererString: rendererString(gl), buffer: () => ({ w: cv.width, h: cv.height, dpr: bufferSize(g, tier, window.devicePixelRatio).dpr }),
    draw, isLost: () => lost || gl.isContextLost(),
    info: () => ({ programs: reg.programs.size, shaders: reg.shaders.size, geometries: reg.buffers.size, buffers: reg.buffers.size, vaos: reg.vaos.size,
      textures: 0, renderTargets: 0, drawCalls, triangles: 10, created: { ...created }, buildMs: res?.buildMs ?? null }),
    loseContext: () => loseExt?.loseContext(),
    restoreContext: () => loseExt?.restoreContext(),
    /** disposeAll (spec 9.1): every resource, the canvas, the listeners; returns the registry counts after freeing. */
    dispose() {
      if (disposed) return null; disposed = true; listeners.abort();
      freeAll(); const after = { programs: reg.programs.size, buffers: reg.buffers.size, vaos: reg.vaos.size, textures: 0 };
      try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* already lost */ }
      cv.remove(); cv.width = cv.height = 1;
      return after;
    }
  };
}
