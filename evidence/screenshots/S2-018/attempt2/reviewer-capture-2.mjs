// REV-S2-018-02 reviewer captures (creative-reviewer), against a server of a clean `git archive a6ae2b2` copy:
//   UB_PLAYWRIGHT=<playwright 1.66.0> UB_BASE=http://127.0.0.1:4183/ node reviewer-capture-2.mjs <copy>/tools <outdir>
// 1) 1440 rest per tier + 2x top-left corner; 390 rest T4; 320 inset T4.
// 2) Tier 4 burst at 390 and 1440 on the deterministic clock: Next every 100 ms for 1000 ms, one stage+rail capture per
//    50 ms step (0..1300 ms), a contact sheet, and the swap log (t4swap / t4defer events) with spacing and per-window counts.
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const [, , LIBDIR, OUT] = process.argv;
const { launch } = await import(pathToFileURL(LIBDIR + '/lib.mjs').href);
mkdirSync(OUT, { recursive: true });
const BASE = process.env.UB_BASE;
const browser = await launch();
const out = { base: BASE, rest: [], bursts: [] };
const ctxFor = (w, h, dpr, mobile) => browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
async function go(page, q) {
  await page.goto(BASE + '?' + q);
  await page.waitForSelector('html[data-ready]', { timeout: 30000 });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0))));
  await page.waitForTimeout(300);
}
const box = (page, sel) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }, sel);
for (const [name, w, h, dpr, mob, q] of [
  ['rest-t1-1440', 1440, 900, 1, false, 'tier=1'], ['rest-t2-1440', 1440, 900, 1, false, 'tier=2'],
  ['rest-t3-1440', 1440, 900, 1, false, 'tier=3'], ['rest-t4-1440', 1440, 900, 1, false, 'tier=4'],
  ['rest-t4-390', 390, 844, 2.75, true, 'tier=4'], ['inset-t4-320', 320, 568, 2, true, 'tier=4&layout=inset'],
]) {
  const ctx = await ctxFor(w, h, dpr, mob); const page = await ctx.newPage(); await go(page, q);
  const s = await box(page, '#stage'); const banner = await page.evaluate(() => document.body.innerText.match(/PLACEHOLDER Easel prototype \([^)]*\)/)?.[0]);
  await page.screenshot({ path: `${OUT}/easel-${name}-chromium.png` });
  out.rest.push({ name, q, stage: s, banner, scrollW: await page.evaluate(() => document.documentElement.scrollWidth) });
  await ctx.close();
}
{ const ctx = await ctxFor(1440, 900, 2, false); const page = await ctx.newPage(); await go(page, 'tier=1'); const b = await box(page, '#stage');
  await page.screenshot({ path: `${OUT}/easel-zoom2x-topleft-t1-1440-chromium.png`, clip: { x: b.x - 24, y: b.y - 24, width: 96, height: 72 } }); await ctx.close(); }
// Tier 4 burst on the deterministic clock
for (const [vp, w, h, dpr, mob] of [['390', 390, 844, 2.75, true], ['1440', 1440, 900, 1, false]]) {
  const ctx = await ctxFor(w, h, dpr, mob); const page = await ctx.newPage();
  await page.goto(BASE + '?tier=4&clock=manual&wrap=1'); await page.waitForSelector('html[data-ready]', { timeout: 30000 });
  await page.evaluate(() => { __ubPerf.clock.step(16.667); window.__t0 = __ubPerf.clock.now(); __ubPerf.reset(); });
  const st = await box(page, '#stage'); const rail = await box(page, '[role=group]');
  const clip = { x: st.x, y: st.y, width: st.width, height: rail.y + rail.height - st.y };
  const frames = []; const taps = Array.from({ length: 10 }, (_, i) => i * 100); let k = 0;
  for (let t = 0; t <= 1300; t += 50) {
    const due = []; while (k < taps.length && taps[k] <= t) due.push(taps[k++]);
    const counter = await page.evaluate(({ due, t }) => { const c = __ubPerf.clock; for (const tp of due) { c.runTo(window.__t0 + tp); __ubPerf.input('next'); } c.stepTo(window.__t0 + t); return document.getElementById('count').textContent; }, { due, t });
    const png = await page.screenshot({ clip }); frames.push({ t, counter, b64: png.toString('base64') });
  }
  const ev = await page.evaluate(() => __ubPerf.perf.events.filter((e) => /^t4|request|announce/.test(e.type)).map((e) => ({ type: e.type, t: +(e.t - window.__t0).toFixed(1), i: e.i })));
  const swaps = ev.filter((e) => e.type === 't4swap').map((e) => e.t);
  const spacing = swaps.slice(1).map((t, i) => +(t - swaps[i]).toFixed(1));
  let maxWin = 0; for (const s of swaps) maxWin = Math.max(maxWin, swaps.filter((x) => x >= s && x < s + 1000).length);
  const shownEnd = await page.evaluate(() => __ubPerf.shown.i); const latestEnd = await page.evaluate(() => __ubPerf.latest.i);
  // contact sheet: 9 columns
  const sheet = await page.evaluate(async ({ frames }) => {
    const ims = []; for (const f of frames) { const im = new Image(); im.src = 'data:image/png;base64,' + f.b64; await im.decode(); ims.push(im); }
    const s = Math.min(1, 220 / ims[0].width); const cw = Math.round(ims[0].width * s), ch = Math.round(ims[0].height * s); const cols = 9, rows = Math.ceil(ims.length / cols);
    const c = document.createElement('canvas'); c.width = cols * (cw + 6); c.height = rows * (ch + 26); const x = c.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, c.width, c.height);
    x.font = '14px sans-serif'; x.fillStyle = '#fff';
    ims.forEach((im, i) => { const cx = (i % cols) * (cw + 6), cy = Math.floor(i / cols) * (ch + 26); x.drawImage(im, cx, cy + 20, cw, ch); x.fillText(`${frames[i].t} ms · ${frames[i].counter}`, cx + 2, cy + 15); });
    return c.toDataURL('image/png').split(',')[1];
  }, { frames });
  writeFileSync(`${OUT}/sheet-t4-burst-${vp}.png`, Buffer.from(sheet, 'base64'));
  out.bursts.push({ vp, taps, swaps, spacing, maxSwapsPerHalfOpen1000: maxWin, shownEnd, latestEnd, latestWins: shownEnd === latestEnd, counters: frames.map((f) => `${f.t}:${f.counter}`), events: ev });
  await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/capture-log-2.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.bursts.map(({ events, counters, ...b }) => b), null, 1), JSON.stringify(out.rest.map((r) => [r.name, r.banner, r.scrollW])));
