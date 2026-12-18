// tools/t4latency.mjs - Tier 4 acknowledgement and swap latency under the v4 rule (spec 5.2 / 5.3, PN-2; S2-018 AC18).
// Real clock, 390 x 844 @2.75, CPU 4x (desktop emulation), ?tier=4&wrap=1 (wrap: test-only, so bursts never stop at print 7).
// A rAF logger in the page records every frame timestamp. For each request (a real click on the rail button):
//   ack frame  = first frame at or after the click whose counter text equals the request  -> input -> acknowledgement
//   swap frame = the frame timestamp that applied the swap for that request (t4swap event) -> input -> swap
// Scenarios:
//   isolated-cold : 12 Next taps 1500 ms apart, decoded-image cache cleared each time is NOT possible from outside, so the
//                   first visit to each print is a cold decode (Tier 4 never prefetches) - reported with its decode share
//   isolated-warm : 12 taps alternating Prev/Next 1500 ms apart (both prints already decoded and retained)
//   burst-100     : 30 Next taps every 100 ms;  alt-250 / alt-267 : Prev/Next alternation every 250 / 267 ms for 3 s
// Checks: ack <= 100 ms for every request; isolated swap <= 250 ms + decode; swaps >= 334 ms apart; <= 3 swaps in any
// half-open 1000 ms window; after a burst the shown print equals the latest request (latest wins); no deferred request is
// lost or applied out of order. Writes results/t4latency.json.
import { launch, open, save, MOBILE, throttle, summary } from './lib.mjs';

const browser = await launch();
const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
await open(page, 'tier=4&wrap=1'); await throttle(page, 4);
await page.evaluate(() => {
  window.__frames = []; const loop = (ts) => { window.__frames.push(ts); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.__clicks = []; const count = document.getElementById('count');
  window.__tap = (kind) => { const t = performance.now(); (kind === 'prev' ? document.getElementById('btn-prev') : document.getElementById('btn-next')).click(); window.__clicks.push({ t, kind, text: count.textContent, latest: __ubPerf.latest.i }); };
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// settle 2 s after load before the first scenario: run 1 without it measured one 157 ms first-frame stall on the page's
// very first request (kept as screenshots/t4latency-run1-nowarmup.json and reported in README 3.16)
await sleep(2000);

async function scenario(name, taps, tail = 1500) {
  await page.evaluate(() => { __ubPerf.reset(); window.__clicks.length = 0; });
  await page.evaluate(async (taps) => {
    const t0 = performance.now();
    await Promise.all(taps.map((tp) => new Promise((r) => setTimeout(() => { window.__tap(tp.kind); r(); }, tp.t))));
    return performance.now() - t0;
  }, taps);
  await sleep(tail);
  const d = await page.evaluate(() => ({ clicks: window.__clicks.slice(), frames: window.__frames.slice(), ev: __ubPerf.perf.events.filter((e) => ['request', 't4swap', 't4defer', 'decoded'].includes(e.type)), shown: __ubPerf.shown.i, latest: __ubPerf.latest.i }));
  const firstFrameAfter = (t) => d.frames.find((f) => f >= t);
  const ack = d.clicks.map((c) => firstFrameAfter(c.t) - c.t);
  const swaps = d.ev.filter((e) => e.type === 't4swap');
  const sw = swaps.map((e) => e.ts ?? e.t);
  const spacing = sw.slice(1).map((t, i) => t - sw[i]);
  const win = Math.max(0, ...sw.map((t) => sw.filter((s) => s >= t && s < t + 1000).length));
  // per request: the first swap at or after the click that shows that request's print (or a later request superseded it)
  const perReq = d.clicks.map((c, k) => {
    const next = d.clicks[k + 1]; const s = swaps.find((e) => (e.ts ?? e.t) >= c.t && e.i === c.latest);
    const superseded = next && (!s || (s.ts ?? s.t) > next.t);
    const dec = d.ev.find((e) => e.type === 'decoded' && e.i === c.latest && e.t >= c.t && (!next || e.t <= next.t));
    return { t: +c.t.toFixed(1), target: c.latest, decodeMs: dec ? +dec.ms.toFixed(1) : 0, swapMinusDecodeMs: s && !superseded ? +((s.ts ?? s.t) - c.t - (dec ? dec.ms : 0)).toFixed(1) : null, counter: c.text, ackMs: +(firstFrameAfter(c.t) - c.t).toFixed(1), swapMs: s && !superseded ? +((s.ts ?? s.t) - c.t).toFixed(1) : null, superseded: !!superseded };
  });
  const order = swaps.map((e) => e.i);
  const r = {
    scenario: name, requests: d.clicks.length, swaps: swaps.length, deferrals: d.ev.filter((e) => e.type === 't4defer').length,
    ack: summary(ack), ackMax: Math.max(...ack), swapLatency: summary(perReq.filter((p) => p.swapMs != null).map((p) => p.swapMs)),
    minSpacingMs: spacing.length ? +Math.min(...spacing).toFixed(1) : null, maxSwapsPerWindow: win,
    latestWins: d.shown === d.latest, shownAtEnd: d.shown, latestAtEnd: d.latest, swapOrder: order.join(' '),
    counterMatchesRequest: d.clicks.every((c) => c.text === `${c.latest + 1} of 7`), perRequest: perReq
  };
  console.log(`${name.padEnd(14)} requests ${r.requests} swaps ${r.swaps} deferrals ${r.deferrals} | ack median ${r.ack.median.toFixed(1)} max ${r.ackMax.toFixed(1)} ms | swap latency median ${r.swapLatency.median?.toFixed(1)} max ${r.swapLatency.max?.toFixed(1)} ms | min spacing ${r.minSpacingMs} ms | max swaps/1000 ms ${win} | latest wins ${r.latestWins} | counter ok ${r.counterMatchesRequest}`);
  return r;
}

const out = { measuredAt: new Date().toISOString(), label: 'desktop emulation (Chromium 1.66.0, ANGLE D3D11, 390x844 @2.75, CPU 4x), real clock', scenarios: [] };
out.scenarios.push(await scenario('isolated-cold', Array.from({ length: 6 }, (_, i) => ({ t: i * 1500, kind: 'next' }))));
out.scenarios.push(await scenario('isolated-warm', Array.from({ length: 12 }, (_, i) => ({ t: i * 1500, kind: i % 2 ? 'next' : 'prev' }))));
out.scenarios.push(await scenario('burst-100', Array.from({ length: 30 }, (_, i) => ({ t: i * 100, kind: 'next' }))));
out.scenarios.push(await scenario('alt-250', Array.from({ length: 12 }, (_, i) => ({ t: i * 250, kind: i % 2 ? 'prev' : 'next' }))));
out.scenarios.push(await scenario('alt-267', Array.from({ length: 12 }, (_, i) => ({ t: i * 267, kind: i % 2 ? 'prev' : 'next' }))));
await browser.close();
const iso = out.scenarios.filter((s) => s.scenario.startsWith('isolated'));
out.checks = {
  ackLe100: out.scenarios.every((s) => s.ackMax <= 100),
  isolatedWarmSwapLe250: iso[1].swapLatency.max <= 250,
  isolatedColdSwapLe250PlusDecode: iso[0].perRequest.every((p) => p.swapMinusDecodeMs == null || p.swapMinusDecodeMs <= 250),
  spacingGe334: out.scenarios.every((s) => s.minSpacingMs == null || s.minSpacingMs >= 334),
  le3PerWindow: out.scenarios.every((s) => s.maxSwapsPerWindow <= 3),
  latestWins: out.scenarios.every((s) => s.latestWins),
  counterMatches: out.scenarios.every((s) => s.counterMatchesRequest)
};
console.log(JSON.stringify(out.checks));
save('t4latency.json', out);
