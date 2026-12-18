// Lighthouse mobile-preset lab run against a COMPRESSED response server (never uncompressed).
// Usage: node tests/qa/run-lighthouse.mjs [--task S2-013] [--path /] [--port 4398] [--runs 1] [--server static|preview]
import fs from 'node:fs'; import path from 'node:path'; 
import { ROOT, assertBuildOutput, assertLocal, chromiumPath, startCompressingServer, startPreview, waitFor, fetchRaw, killTree, npxVersion, runAsync } from './lib/common.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const task = arg('task', 'S2-013'), pagePath = arg('path', '/'), port = Number(arg('port', 4398)), runs = Number(arg('runs', 1));
const mode = arg('server', 'static');
const outDir = path.join(ROOT, 'evidence', 'performance', task); fs.mkdirSync(outDir, { recursive: true });
const logLines = []; const log = (s) => { logLines.push(s); console.log(s); };
const flush = () => fs.writeFileSync(path.join(outDir, 'lighthouse-run.log'), logLines.join('\n') + '\n');

let server, previewChild, code = 1;
try {
  const files = assertBuildOutput(); log(`build output: ${files.length} file(s) in .cloudflare/output/v1/workers/default/assets/`);
  const chrome = chromiumPath(); log(`CHROME_PATH (Playwright Chromium, no download): ${chrome}`);
  log(`npx playwright --version: ${npxVersion('playwright')}`); log(`npx lighthouse --version: ${npxVersion('lighthouse')}`);
  if (mode === 'static') server = await startCompressingServer(port); else { previewChild = startPreview(port, path.join(outDir, 'astro-preview.log')); await waitFor(`http://127.0.0.1:${port}/`); }
  const base = `http://127.0.0.1:${port}`; const url = base + pagePath; assertLocal(url);
  const probe = await fetchRaw(url, 'br, gzip'); const enc = probe.headers['content-encoding'];
  log(`server: ${mode}; ${url} -> status ${probe.status}, content-encoding: ${enc ?? 'NONE'}, transferred ${probe.bytes} bytes`);
  if (enc !== 'gzip' && enc !== 'br') throw new Error('Refusing to run Lighthouse: response is not gzip/brotli compressed');
  const results = [];
  for (let i = 1; i <= runs; i++) {
    const jsonPath = path.join(outDir, `lh-mobile-${i}.json`); const htmlPath = path.join(outDir, `lh-mobile-${i}.html`);
    const r = await runAsync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['lighthouse', url, '--form-factor=mobile', '--output=json', '--output=html',
      `--output-path=${path.join(outDir, `lh-mobile-${i}`)}`, '--chrome-flags=--headless=new', '--quiet'],
      { env: { ...process.env, CHROME_PATH: chrome } });
    log(`lighthouse run ${i}: exit ${r.status}`); if (r.stderr) log(r.stderr.trim().slice(0, 1500));
    const jp = fs.existsSync(jsonPath) ? jsonPath : path.join(outDir, `lh-mobile-${i}.report.json`);
    if (r.status !== 0 || !fs.existsSync(jp)) throw new Error(`Lighthouse failed (exit ${r.status})`);
    const j = JSON.parse(fs.readFileSync(jp, 'utf8')); const a = j.audits;
    const res = { run: i, finalUrl: j.finalUrl, lighthouse_version: j.lighthouseVersion, user_agent: j.environment?.hostUserAgent,
      formFactor: j.configSettings.formFactor, throttlingMethod: j.configSettings.throttlingMethod, screenEmulation: j.configSettings.screenEmulation,
      lighthouse_performance: Math.round((j.categories.performance.score ?? 0) * 100),
      lighthouse_accessibility: Math.round((j.categories.accessibility.score ?? 0) * 100),
      lcp_s: a['largest-contentful-paint']?.numericValue / 1000, cls: a['cumulative-layout-shift']?.numericValue, tbt_ms: a['total-blocking-time']?.numericValue,
      report: path.relative(ROOT, jp).split(path.sep).join('/') };
    results.push(res); log(JSON.stringify(res));
  }
  fs.writeFileSync(path.join(outDir, 'lighthouse-summary.json'), JSON.stringify({ label: 'Lighthouse mobile preset: Lighthouse-simulated emulation on desktop Windows host; not a physical device. TBT is a lab proxy only; INP is not measurable in lab.',
    content_encoding: enc, server: mode, results }, null, 2));
  code = 0;
} catch (e) { log('LIGHTHOUSE RUN FAILED: ' + e.message); }
finally { if (server) server.close(); if (previewChild) killTree(previewChild.pid); flush(); }
process.exit(code);
