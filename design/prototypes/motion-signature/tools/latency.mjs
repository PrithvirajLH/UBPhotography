// tools/latency.mjs - tap -> blade close start, real clock, 390 x 844 @2.75, CPU 4x (desktop emulation).
// 40 s of seeded random taps per tier (intervals 120-1020 ms, random direction). For every tap that is not served by a
// running close (retargets wait 0 by definition; dropped targets need no close), latency = first rAF callback time at or
// after the machine's close start - the tap time (performance.now() in the click handler). Spec bound: <= 253 ms
// (220 ms + 2 frames, signature-spec 5.4). Writes results/latency.csv and results/latency-summary.json.
import { launch, open, save, csv, MOBILE, throttle, summary } from './lib.mjs';

const browser = await launch(); const rows = []; const sum = {};
for (const [tier, r] of [[1, 'raw'], [2, 'raw'], [2, 'three'], [3, 'raw']]) {
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  await open(page, `tier=${tier}&renderer=${r}&trace=1&wrap=1`); await throttle(page, 4); // wrap=1: test-only (random Prev/Next must not stall at the rail ends)
  await page.evaluate(() => __ubPerf.reset());
  await page.evaluate(() => new Promise((resolve) => {
    let seed = 20261218; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const end = performance.now() + 40000;
    const tap = () => { if (performance.now() > end) return setTimeout(resolve, 1500); __ubPerf.input(rnd() < 0.5 ? 'prev' : 'next'); setTimeout(tap, 120 + rnd() * 900); };
    tap();
  }));
  const d = await page.evaluate(() => ({ req: __ubPerf.perf.latency, starts: __ubPerf.machine.events.filter((e) => e.type === 'start').map((e) => e.t), drops: __ubPerf.machine.events.filter((e) => e.type === 'drop').map((e) => e.t), frames: __ubPerf.perf.trace.map((f) => f.t) }));
  const lat = [], toStart = []; let retargets = 0, dropped = 0;
  for (let i = 0; i < d.req.length; i++) {
    const q = d.req[i]; if (q.kind === 'retarget') { retargets++; continue; } if (q.kind === 'noop') continue;
    const s = d.starts.find((x) => x >= q.t - 1e-6); if (s == null) continue;
    if (d.drops.some((x) => x >= q.t && x <= s)) { dropped++; continue; }
    const f = d.frames.find((x) => x >= s - 1e-6); if (f == null) continue;
    lat.push(f - q.t); toStart.push(s - q.t);
    rows.push([tier, r, q.kind, q.t, s - q.t, f - q.t]);
  }
  const sF = summary(lat), sS = summary(toStart);
  sum[`T${tier}-${r}`] = { label: 'desktop emulation, 4x CPU, 390x844', taps: d.req.length, measured: sF.n, retargetsServedByRunningClose: retargets, droppedBecauseTargetEqualsShown: dropped,
    toCloseStartMs: sS, toFirstDrawnFrameMs: sF, over253: lat.filter((x) => x > 253).length, bound: 253 };
  console.log(`T${tier} ${r}: n=${sF.n} (retargets ${retargets}, dropped ${dropped}) to close start median ${sS.median.toFixed(1)} p95 ${sS.p95.toFixed(1)} max ${sS.max.toFixed(1)} | to first drawn frame median ${sF.median.toFixed(1)} p95 ${sF.p95.toFixed(1)} max ${sF.max.toFixed(1)} ms | > 253 ms: ${sum[`T${tier}-${r}`].over253}`);
  await ctx.close();
}
await browser.close();
save('latency.csv', csv([['tier', 'renderer', 'request_kind', 'tap_ms', 'to_close_start_ms', 'to_first_frame_ms'], ...rows]));
save('latency-summary.json', { measuredAt: new Date().toISOString(), ...sum });
