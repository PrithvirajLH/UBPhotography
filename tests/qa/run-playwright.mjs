// Starts the compressing static server (or astro preview with --server preview), runs the QA Playwright suite, stops the server.
// Usage: node tests/qa/run-playwright.mjs [--port 4397] [--server static|preview] [-- <extra playwright args>]
import { ROOT, startCompressingServer, startPreview, waitFor, killTree, runAsync } from './lib/common.mjs';
const i = process.argv.indexOf('--'); const extra = i > 0 ? process.argv.slice(i + 1) : [];
const own = i > 0 ? process.argv.slice(2, i) : process.argv.slice(2);
const arg = (n, d) => { const k = own.indexOf('--' + n); return k >= 0 ? own[k + 1] : d; };
const port = Number(arg('port', 4397)); const mode = arg('server', 'static');
let server, child, code = 1;
try {
  if (mode === 'static') server = await startCompressingServer(port); else { child = startPreview(port, `test-results/qa-preview-${port}.log`); }
  await waitFor(`http://127.0.0.1:${port}/`);
  const r = await runAsync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['playwright', 'test', '-c', 'tests/qa/playwright.qa.config.ts', ...extra],
    { stdio: 'inherit', env: { ...process.env, QA_BASE_URL: `http://127.0.0.1:${port}` } });
  code = r.status ?? 1;
} catch (e) { console.error('RUN FAILED:', e.message); }
finally { if (server) server.close(); if (child) killTree(child.pid); }
process.exit(code);
