// Reviewer hands-on run for REV-S1-006-01 (real clock, real GPU, 390x844 @2.75, touch, CPU 4x).
// Records a CDP screencast of real transitions (frames saved as live-<tier>-NN.jpg) and exercises inputs.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const req = createRequire((process.env.UB_PLAYWRIGHT || 'C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules') + '/package.json');
const { chromium } = req('playwright');
const OUT = new URL('./', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const BASE = 'http://127.0.0.1:4180/';
const b = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const out = {};
for (const q of ['tier=1', 'tier=2', 'tier=2&renderer=raw', 'tier=3', 'tier=4']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  await p.goto(BASE + '?' + q); await p.waitForSelector('html[data-ready]'); await p.waitForTimeout(800);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, data: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 390, maxHeight: 844, everyNthFrame: 1 });
  await p.waitForTimeout(300);
  await p.evaluate(() => window.__ubPerf.reset());
  const tTap = Date.now() / 1000;
  await p.tap('#btn-next');
  await p.waitForTimeout(1200);
  await cdp.send('Page.stopScreencast');
  const tag = q.replace(/[=&]/g, '');
  const sel = frames.filter((f) => f.t >= tTap - 0.05 && f.t <= tTap + 1.0);
  sel.forEach((f, i) => writeFileSync(`${OUT}live-${tag}-${String(i).padStart(2, '0')}.jpg`, Buffer.from(f.data, 'base64')));
  const s1 = await p.evaluate(() => ({ stats: window.__ubPerf.stats(), info: window.__ubPerf.info(), count: document.querySelector('#count').textContent, pressed: [...document.querySelectorAll('#rail [aria-pressed]')].map((e) => e.id + '=' + e.getAttribute('aria-pressed')) }));
  // swipe on the stage (touch), arrow keys on the focused rail, rapid burst, then reduce switch
  const box = await p.locator('#stage').boundingBox();
  { const y = box.y + box.height / 2, x0 = box.x + box.width * 0.8;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
    for (let i = 1; i <= 6; i++) { await p.waitForTimeout(16); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 - i * 30, y }] }); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  await p.waitForTimeout(1300);
  const afterSwipe = await p.evaluate(() => document.querySelector('#count').textContent);
  await p.focus('#btn-next'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1300);
  const afterKey = await p.evaluate(() => document.querySelector('#count').textContent);
  for (let i = 0; i < 10; i++) { await p.tap('#btn-next'); await p.waitForTimeout(100); }
  await p.waitForTimeout(2000);
  const afterBurst = await p.evaluate(() => ({ count: document.querySelector('#count').textContent, live: document.querySelector('#live').textContent.slice(0, 40), stats: window.__ubPerf.stats(), info: window.__ubPerf.info() }));
  // reduce switch mid-transition
  await p.tap('#btn-next'); await p.waitForTimeout(120);
  const sw = await p.locator('footer [data-reduce-switch]');
  let reduceResult = 'switch not found';
  if (await sw.count()) { await sw.click(); await p.waitForTimeout(400); reduceResult = await p.evaluate(() => ({ tier: window.__ubPerf.tier.tier, dm: document.documentElement.dataset.motion, info: window.__ubPerf.info(), count: document.querySelector('#count').textContent })); await sw.click(); await p.waitForTimeout(200); }
  out[q] = { frames: sel.length, firstTransition: s1, afterSwipe, afterKey, afterBurst, reduceResult, errors: errs };
  await p.evaluate(() => { try { localStorage.removeItem('ub.motion'); } catch {} });
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
