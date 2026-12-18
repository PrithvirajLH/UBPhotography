// tools/frames.mjs - frame time per tier (AC3; budgets.md 4). Desktop emulation in Chromium (Playwright 1.66):
// 390 x 844, DPR 2.75, isMobile, CPU throttled 4x (6x diagnostic), real GPU via ANGLE/D3D11 (named in the output).
// Load: 20 Easel requests at 1/s, then 5 s of 10 taps/s (burst), real clock. Samples = rAF delta-t while a transition draws,
// first 2 frames of each transition excluded (tiers.md 3.1). Writes results/frames-*.csv and results/frames-summary.json.
// Usage: node tools/frames.mjs            (server running: node serve.mjs)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, MOBILE, DESKTOP, throttle, open, save, csv, gpuName, summary, RESULTS } from './lib.mjs';

const RUNS = [
  { name: 't1-three-4x', q: 'tier=1&renderer=three', ctx: MOBILE, cpu: 4 },
  { name: 't1-raw-4x', q: 'tier=1&renderer=raw', ctx: MOBILE, cpu: 4 },
  { name: 't2-three-4x', q: 'tier=2&renderer=three', ctx: MOBILE, cpu: 4 },
  { name: 't2-raw-4x', q: 'tier=2&renderer=raw', ctx: MOBILE, cpu: 4 },
  { name: 't3-4x', q: 'tier=3', ctx: MOBILE, cpu: 4 },
  { name: 't4-4x', q: 'tier=4', ctx: MOBILE, cpu: 4 },
  { name: 't2-three-6x', q: 'tier=2&renderer=three', ctx: MOBILE, cpu: 6, diag: true },
  { name: 't2-raw-6x', q: 'tier=2&renderer=raw', ctx: MOBILE, cpu: 6, diag: true },
  { name: 't1-three-desktop-1x', q: 'tier=1&renderer=three', ctx: DESKTOP, cpu: 1 },
  { name: 't1-raw-desktop-1x', q: 'tier=1&renderer=raw', ctx: DESKTOP, cpu: 1 }
];
const only = process.argv.slice(2);
const browser = await launch();
const out = {};
for (const run of RUNS.filter((r) => !only.length || only.includes(r.name))) {
  const ctx = await browser.newContext(run.ctx); const page = await ctx.newPage();
  await open(page, run.q + '&wrap=1'); // wrap=1: test-only, so 70 Next taps keep producing cycles past print 7 (DEF-S1-006-03)
  const gpu = await gpuName(page);
  await throttle(page, run.cpu);
  // warm-up cycle (shader first use, layer promotion), then reset the counters
  await page.evaluate(() => new Promise((r) => { __ubPerf.input('next'); setTimeout(r, 1500); }));
  await page.evaluate(() => __ubPerf.reset());
  const t0 = Date.now();
  await page.evaluate(() => new Promise((resolve) => {
    let i = 0; window.__h = [];
    const tap = () => { const a = performance.now(); __ubPerf.input('next'); window.__h.push(performance.now() - a); };
    const slow = () => { if (i++ < 20) { tap(); setTimeout(slow, 1000); } else burst(0); };
    const burst = (k) => { if (k < 50) { tap(); setTimeout(() => burst(k + 1), 100); } else setTimeout(resolve, 1500); };
    slow();
  }));
  const wall = (Date.now() - t0) / 1000;
  const data = await page.evaluate(() => ({ handlerMs: window.__h, frames: __ubPerf.perf.frames, longTasks: __ubPerf.perf.longTasks, transitions: __ubPerf.perf.transitions, info: __ubPerf.info(), tier: __ubPerf.tier, buf: document.querySelector('#tierinfo').textContent }));
  const dts = data.frames.map((f) => f.dt), cpu = data.frames.map((f) => f.cpu);
  const s = summary(dts);
  const res = {
    label: `desktop emulation, ${run.cpu}x CPU, ${run.ctx.viewport.width}x${run.ctx.viewport.height} @DPR ${run.ctx.deviceScaleFactor}${run.diag ? ' (diagnostic)' : ''}`,
    gpu, browser: browser.version(), wallSeconds: wall, transitions: data.transitions, samples: s.n,
    drawingSeconds: dts.reduce((a, b) => a + b, 0) / 1000,
    frameMs: { median: s.median, p95: s.p95, mean: s.mean, p90: s.p90, p99: s.p99, max: s.max },
    fpsFromMedian: 1000 / s.median, fpsFromMean: 1000 / s.mean,
    share_over_33_4ms: dts.filter((d) => d > 33.4).length / (dts.length || 1),
    share_over_20ms: dts.filter((d) => d > 20).length / (dts.length || 1),
    cpuMsPerFrame: summary(cpu), tapHandlerMs: summary(data.handlerMs), longTasksOver50: data.longTasks.length, longTasksOver200: data.longTasks.filter((l) => l.ms > 200).length,
    tierInfo: data.buf, renderer: data.info.r12
  };
  out[run.name] = res;
  save(`frames-${run.name}.csv`, csv([['dt_ms', 'cpu_ms', 'tier', 'path', 'cycle_start_ms'], ...data.frames.map((f) => [f.dt, f.cpu, f.tier, f.path, f.cycle])]));
  console.log(run.name, res.label, `n=${s.n}`, `median ${s.median?.toFixed(2)} p95 ${s.p95?.toFixed(2)} mean ${s.mean?.toFixed(2)} ms`, `>33.4: ${(res.share_over_33_4ms * 100).toFixed(1)}%`, `cpu p95 ${res.cpuMsPerFrame.p95?.toFixed(2)}`, `drawing ${res.drawingSeconds.toFixed(1)} s / wall ${wall.toFixed(1)} s`, `tap handler p95 ${res.tapHandlerMs.p95?.toFixed(2)} max ${res.tapHandlerMs.max?.toFixed(2)} ms`);
  await ctx.close();
}
await browser.close();
let prev = {}; try { prev = JSON.parse(readFileSync(join(RESULTS, 'frames-summary.json'), 'utf8')); delete prev.measuredAt; } catch { /* first run */ }
save('frames-summary.json', { measuredAt: new Date().toISOString(), method: 'tools/frames.mjs', ...prev, ...out });
