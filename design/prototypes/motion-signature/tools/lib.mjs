// tools/lib.mjs - shared helpers for the S1-006 measurement scripts. Node >= 20 built-ins only, plus Playwright 1.66
// loaded from OUTSIDE the repo (no node_modules in the repo):
//   set UB_PLAYWRIGHT to a folder where `npm i playwright@1.66.0` was run (default: <os tmpdir>/ub-playwright).
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateSync, deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..');
export const RESULTS = join(ROOT, 'results');
export const BASE = process.env.UB_BASE || 'http://127.0.0.1:4180/';
mkdirSync(RESULTS, { recursive: true });

export async function playwright() {
  const dir = process.env.UB_PLAYWRIGHT || join(tmpdir(), 'ub-playwright');
  const req = createRequire(join(dir, 'package.json'));
  const p = req.resolve('playwright');
  return (await import(pathToFileURL(p).href)).default ?? (await import(pathToFileURL(p).href));
}
/** Chromium with the machine's real GPU through ANGLE/D3D11 (headless default is SwiftShader). UB_GPU=swiftshader to compare. */
export async function launch(extra = []) {
  const { chromium } = await playwright();
  const args = process.env.UB_GPU === 'swiftshader' ? [] : ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'];
  return chromium.launch({ args: [...args, '--js-flags=--expose-gc', ...extra] });
}
export const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true };
export const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
export async function throttle(page, rate) { const s = await page.context().newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate }); return s; }
export async function open(page, query, { frozen = false, timeout = 20000 } = {}) {
  await page.goto(BASE + '?' + query);
  await page.waitForSelector(frozen ? 'html[data-frozen]' : 'html[data-ready]', { timeout });
}
export function save(name, data) { const p = join(RESULTS, name); writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data, null, 1)); return p; }
export const csv = (rows) => rows.map((r) => r.map((v) => (typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(3)) : `${v}`)).join(',')).join('\n') + '\n';
export async function gpuName(page) {
  return page.evaluate(() => { const c = document.createElement('canvas'); const gl = c.getContext('webgl2'); if (!gl) return 'no webgl2'; const e = gl.getExtension('WEBGL_debug_renderer_info'); const r = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); gl.getExtension('WEBGL_lose_context')?.loseContext(); return r; });
}

/* ---------------- PNG (8-bit RGB/RGBA, non-interlaced: what Chromium writes) ---------------- */
export function decodePNG(buf) {
  let p = 8, w, h, ct, chunks = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 16] !== 8 || buf[p + 20] !== 0) throw new Error('PNG: only 8-bit non-interlaced'); ct = buf[p + 17]; }
    else if (type === 'IDAT') chunks.push(buf.subarray(p + 8, p + 8 + len));
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 0 ? 1 : 0; if (!bpp) throw new Error('PNG colour type ' + ct);
  const raw = inflateSync(Buffer.concat(chunks)); const stride = w * bpp; const out = new Uint8Array(w * h * 4); const prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]; const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[x] = v & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (bpp === 1) { out[o] = out[o + 1] = out[o + 2] = cur[x]; out[o + 3] = 255; } else { out[o] = cur[x * bpp]; out[o + 1] = cur[x * bpp + 1]; out[o + 2] = cur[x * bpp + 2]; out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; } }
    prev.set(cur);
  }
  return { w, h, data: out };
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function encodePNG(w, h, rgb) { // rgb: Uint8Array w*h*3
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'ascii'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = ihdr[11] = ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------------- colour ---------------- */
export const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const LIN = Float64Array.from({ length: 256 }, (_, i) => lin(i));
export const relL = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
export function lab(r, g, b) {
  const R = LIN[r], G = LIN[g], B = LIN[b];
  const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047, Y = 0.2126729 * R + 0.7151522 * G + 0.0721750 * B, Z = (0.0193339 * R + 0.1191920 * G + 0.9503041 * B) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(X), fy = f(Y), fz = f(Z); return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
export function dE00([L1, a1, b1], [L2, a2, b2]) {
  const d2r = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2, G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1, a2p = (1 + G) * a2, C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (b, a) => { if (a === 0 && b === 0) return 0; const x = Math.atan2(b, a) / d2r; return x >= 0 ? x : x + 360; };
  const h1p = h(b1, a1p), h2p = h(b2, a2p), dLp = L2 - L1, dCp = C2p - C1p;
  let dhp = 0; if (C1p * C2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * d2r) / 2), Lbp = (L1 + L2) / 2, Cbp = (C1p + C2p) / 2;
  let hbp = h1p + h2p; if (C1p * C2p !== 0) { if (Math.abs(h1p - h2p) > 180) hbp += h1p + h2p < 360 ? 360 : -360; hbp /= 2; }
  const T = 1 - 0.17 * Math.cos((hbp - 30) * d2r) + 0.24 * Math.cos(2 * hbp * d2r) + 0.32 * Math.cos((3 * hbp + 6) * d2r) - 0.20 * Math.cos((4 * hbp - 63) * d2r);
  const dTh = 30 * Math.exp(-(((hbp - 275) / 25) ** 2)), RC = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7));
  const SL = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2), SC = 1 + 0.045 * Cbp, SH = 1 + 0.015 * Cbp * T, RT = -Math.sin(2 * dTh * d2r) * RC;
  return Math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH));
}
export function quantile(sorted, q) { if (!sorted.length) return NaN; const i = (sorted.length - 1) * q; const lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); }
export function summary(a) { const s = Float64Array.from(a).sort(); const n = s.length; return { n, mean: n ? s.reduce((x, y) => x + y, 0) / n : NaN, median: quantile(s, 0.5), p90: quantile(s, 0.9), p95: quantile(s, 0.95), p99: quantile(s, 0.99), max: n ? s[n - 1] : NaN }; }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Run `npx <args>` without a shell (URLs with & stay intact on Windows): node <npm>/bin/npx-cli.js ... */
export async function npx(args) {
  const { execFileSync } = await import('node:child_process');
  const { existsSync } = await import('node:fs');
  const cli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js');
  if (existsSync(cli)) return execFileSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
  return execFileSync('npx', args, { stdio: 'inherit' });
}
