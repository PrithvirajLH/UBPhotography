// tools/lifecycle.mjs - disposal and context-loss checks (AC5; spec 9; C-0005-3 pre-signal). Desktop emulation, real GPU.
//  (1) 50 mount/unmount cycles per renderer and tier: GPU registry after each dispose (three: renderer.info programs,
//      memory.geometries, memory.textures; raw: programs, buffers, VAOs) must return to 0; WeakRefs to every canvas and
//      context must be collectable after gc(); console must show no "Too many active WebGL contexts".
//  (2) Context loss: loss mid-transition -> the transition continues on the T3 path; restore -> T1/2 at the next rest;
//      2nd loss -> finish on T3, then Tier 4 (session cap 4). Separately: a loss with no restore -> Tier 4 after 3 s.
import { launch, open, save, MOBILE, sleep } from './lib.mjs';

const out = { disposal: [], contextLoss: [] };
const browser = await launch();

for (const r of ['three', 'raw']) for (const tier of [2, 1]) {
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage(); const warn = [];
  page.on('console', (m) => { if (/WebGL|context/i.test(m.text())) warn.push(m.text().slice(0, 160)); });
  await open(page, `tier=${tier}&renderer=${r}`);
  const heap0 = await page.evaluate(async () => { for (let i = 0; i < 3; i++) { window.gc?.(); await new Promise((x) => setTimeout(x, 50)); } return performance.memory?.usedJSHeapSize ?? null; });
  const before = await page.evaluate(() => __ubPerf.info().r12);
  const cycles = await page.evaluate(() => __ubPerf.mountCycles(50));
  const alive0 = await page.evaluate(() => __ubPerf.weakAlive());
  const heap1 = await page.evaluate(async () => { for (let i = 0; i < 5; i++) { window.gc?.(); await new Promise((x) => setTimeout(x, 100)); } return { heap: performance.memory?.usedJSHeapSize ?? null, alive: __ubPerf.weakAlive(), canvases: document.querySelectorAll('canvas').length }; });
  const nonZero = cycles.filter((c) => Object.values(c.after).some((v) => v !== 0));
  const mounted = cycles[0].mounted, mountedLast = cycles[cycles.length - 1].mounted;
  const res = { renderer: r, tier, cycles: cycles.length, mountedFirst: mounted, mountedLast, afterDisposeNonZero: nonZero.length, afterDisposeExample: cycles[49].after,
    weakRefs: cycles.length * 2, aliveBeforeGc: alive0, aliveAfterGc: heap1.alive, canvasesInDom: heap1.canvases, heapBefore: heap0, heapAfter: heap1.heap,
    heapDeltaKB: heap0 && heap1.heap ? +((heap1.heap - heap0) / 1024).toFixed(1) : null, contextWarnings: warn.length, registryBeforeCycles: before,
    pass: nonZero.length === 0 && heap1.alive === 0 && warn.length === 0 };
  out.disposal.push(res);
  console.log(`dispose ${r} T${tier}: ${cycles.length} cycles, after-dispose non-zero ${nonZero.length}, mounted ${JSON.stringify(mounted)}, weak alive after gc ${heap1.alive}/${res.weakRefs}, heap delta ${res.heapDeltaKB} KB, context warnings ${warn.length} -> ${res.pass ? 'PASS' : 'FAIL'}`);
  await ctx.close();
}

for (const r of ['three', 'raw']) {
  // A: loss mid-transition, restore, then a 2nd loss
  let ctx = await browser.newContext(MOBILE); let page = await ctx.newPage();
  await open(page, `tier=2&renderer=${r}`);
  const steps = [];
  const snap = async (label) => { const s = await page.evaluate(() => ({ tier: __ubPerf.tier.tier, path: __ubPerf.tier.path, info: __ubPerf.info(), phase: __ubPerf.machine?.phase ?? 'none', shown: __ubPerf.shown.i, stageClass: document.querySelector('#stage').className })); steps.push({ label, ...s }); return s; };
  await page.evaluate(() => __ubPerf.input('next')); await sleep(150); await snap('150 ms into cycle 1 (canvas)');
  await page.evaluate(() => __ubPerf.loseContext()); await sleep(60); await snap('after 1st loss (mid-transition)');
  await sleep(900); await snap('cycle 1 finished');
  await page.evaluate(() => __ubPerf.restoreContext()); await sleep(400); await snap('after restore');
  await page.evaluate(() => __ubPerf.input('next')); await sleep(150); await snap('150 ms into cycle 2');
  await page.evaluate(() => __ubPerf.loseContext()); await sleep(60); await snap('after 2nd loss (mid-transition)');
  await sleep(1000); const fin = await snap('cycle 2 finished');
  await page.evaluate(() => __ubPerf.input('next')); await sleep(100); await snap('request after 2nd loss');
  const events = await page.evaluate(() => __ubPerf.perf.events.filter((e) => /context|continue|dispose|handoff|finish|t4swap/.test(e.type)).map((e) => `${e.type}${e.path ? ':' + e.path : ''}${e.ok != null ? ':' + e.ok : ''}`));
  out.contextLoss.push({ renderer: r, scenario: 'loss, restore, 2nd loss', steps, events, pass: fin.tier === 4 && fin.info.cap === '4' && steps[1].stageClass.includes('t3-on') && steps[4].path === 'canvas' });
  console.log(`context loss ${r} (restore then 2nd loss): ${steps.map((s) => `${s.label}: T${s.tier}/${s.path ?? '-'}/${s.stageClass.replace('easel', '').trim() || 'rest'}`).join(' | ')}\n  events: ${events.join(' ')}`);
  await ctx.close();
  // B: loss with no restore -> Tier 4 after 3 s
  ctx = await browser.newContext(MOBILE); page = await ctx.newPage();
  await open(page, `tier=2&renderer=${r}`);
  await page.evaluate(() => __ubPerf.loseContext()); await sleep(500);
  const mid = await page.evaluate(() => ({ tier: __ubPerf.tier.tier, path: __ubPerf.tier.path }));
  await sleep(3000);
  const end = await page.evaluate(() => ({ tier: __ubPerf.tier.tier, cap: __ubPerf.info().cap, canvases: document.querySelectorAll('canvas').length }));
  out.contextLoss.push({ renderer: r, scenario: 'loss, no restore', after500ms: mid, after3500ms: end, pass: end.tier === 4 && end.cap === '4' && end.canvases === 0 });
  console.log(`context loss ${r} (no restore): 0.5 s T${mid.tier}/${mid.path}; 3.5 s T${end.tier}, cap ${end.cap}, canvases ${end.canvases}`);
  await ctx.close();
}
// C (v2, budgets.md 3.1): retained decoded images stay <= 2 during a real-clock navigation run (Next x4, Prev x3, Full frame,
// Next x2), sampled after every settled step, at T1, T2 (raw), T3 and T4. Real clock: ?clock=manual decodes every frame up front.
out.retained = [];
for (const q of ['tier=1&renderer=raw', 'tier=2&renderer=raw', 'tier=3', 'tier=4']) {
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  await open(page, q); await sleep(400);
  const samples = []; const take = async (label) => samples.push({ label, ...(await page.evaluate(() => { const r = __ubPerf.info().retained; return { count: r.count, decodedMB: +(r.decodedBytes / 1e6).toFixed(2), keys: r.keys.join(' ') }; })) });
  await take('load');
  for (const k of ['next', 'next', 'next', 'next', 'prev', 'prev', 'prev', 'full', 'next', 'next']) { await page.evaluate((k) => __ubPerf.input(k), k); await sleep(1100); await take(k); }
  const max = Math.max(...samples.map((x) => x.count));
  out.retained.push({ query: q, maxRetained: max, maxDecodedMB: Math.max(...samples.map((x) => x.decodedMB)), samples, pass: max <= 2 });
  console.log(`retained ${q}: max ${max} (${samples.map((x) => x.count).join(' ')}), max decoded ${Math.max(...samples.map((x) => x.decodedMB))} MB`);
  await ctx.close();
}
await browser.close();
save('lifecycle.json', { measuredAt: new Date().toISOString(), label: 'desktop emulation (Chromium 1.66.0 build 1259, real GPU via ANGLE D3D11)', ...out });
