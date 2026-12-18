// Shared helpers for the QA harness (Node built-ins + project-local packages only).
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const ASSETS = path.join(ROOT, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets');

export function assertLocal(url) {
  const h = new URL(url).hostname;
  if (h !== '127.0.0.1' && h !== 'localhost') throw new Error(`Refusing non-local target: ${url}`);
}

/** Fail on missing directory or zero files. Returns file list (relative). */
export function assertBuildOutput(dir = ASSETS) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new Error(`Build output directory missing: ${dir}. Run "npm run build" first.`);
  }
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else files.push(path.relative(dir, p).split(path.sep).join('/'));
    }
  })(dir);
  if (files.length === 0) throw new Error(`Build output directory has zero files: ${dir}`);
  return files;
}

export function chromiumPath() {
  const r = spawnSync(process.execPath, ['-e',
    "import('playwright-core').then(m=>console.log(m.chromium.executablePath()))"], { cwd: ROOT, encoding: 'utf8' });
  const p = (r.stdout || '').trim();
  if (!p || !fs.existsSync(p)) throw new Error(`Playwright Chromium not found at "${p}" (no download is attempted). stderr: ${r.stderr}`);
  return p;
}

export function killTree(pid) {
  if (!pid) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
  else try { process.kill(pid, 'SIGTERM'); } catch { /* already gone */ }
}

/** Request a URL with Accept-Encoding and return headers + raw (undecoded) size. */
export function fetchRaw(url, acceptEncoding = 'br, gzip') {
  assertLocal(url);
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.get({ hostname: u.hostname, port: u.port, path: u.pathname + u.search,
      headers: { 'accept-encoding': acceptEncoding } }, (res) => {
      let n = 0; res.on('data', (c) => (n += c.length));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, bytes: n }));
    });
    req.on('error', reject); req.setTimeout(10000, () => req.destroy(new Error('timeout')));
  });
}

export async function waitFor(url, ms = 60000) {
  const t = Date.now();
  while (Date.now() - t < ms) {
    try { const r = await fetchRaw(url, 'identity'); if (r.status < 500) return; } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.ico': 'image/x-icon' };
const COMPRESSIBLE = /^(text\/|application\/(json|xml|manifest\+json|javascript)|image\/svg\+xml)/;

/** Local compressing static server over the production build output. Binds 127.0.0.1 only. */
export function startCompressingServer(port, dir = ASSETS) {
  assertBuildOutput(dir);
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    let file = path.join(dir, p);
    if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return; }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const body = fs.readFileSync(file);
    const headers = { 'content-type': type, 'vary': 'Accept-Encoding', 'cache-control': 'no-cache' };
    const ae = String(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.test(type) && body.length > 0) {
      if (/\bbr\b/.test(ae)) { headers['content-encoding'] = 'br'; res.writeHead(200, headers); res.end(zlib.brotliCompressSync(body)); return; }
      if (/\bgzip\b/.test(ae)) { headers['content-encoding'] = 'gzip'; res.writeHead(200, headers); res.end(zlib.gzipSync(body)); return; }
    }
    res.writeHead(200, { ...headers, 'content-length': body.length }); res.end(body);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

export function startPreview(port, logFile) {
  const out = fs.openSync(logFile, 'w');
  const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'preview', '--port', String(port), '--host', '127.0.0.1'],
    { cwd: ROOT, stdio: ['ignore', out, out], shell: process.platform === 'win32', windowsHide: true });
  return child;
}

export function npxVersion(tool) {
  const r = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [tool, '--version'], { cwd: ROOT, encoding: 'utf8', shell: process.platform === 'win32' });
  return (r.stdout || '').trim().split(/\r?\n/).pop();
}

/** Async spawn (keeps the event loop alive so the in-process static server can answer). Returns {status, stdout, stderr}. */
export function runAsync(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const c = spawn(cmd, args, { cwd: ROOT, shell: process.platform === 'win32', windowsHide: true, ...opts });
    let stdout = '', stderr = '';
    c.stdout?.on('data', (d) => (stdout += d)); c.stderr?.on('data', (d) => (stderr += d));
    c.on('close', (status) => resolve({ status, stdout, stderr }));
    c.on('error', (e) => resolve({ status: -1, stdout, stderr: String(e) }));
  });
}
