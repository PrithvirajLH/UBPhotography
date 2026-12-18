// Reviewer captures for REV-S1-006-01 (creative-reviewer; not part of the artifact).
// Usage: node reviewer-capture.mjs [rest|frozen|ui|nogl|all]  (prototype server on 127.0.0.1:4180, Playwright 1.66 from the npx cache)
import { createRequire } from 'node:module';
const req = createRequire((process.env.UB_PLAYWRIGHT || 'C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules') + '/package.json');
const { chromium } = req('playwright');
const OUT = new URL('./', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const BASE = 'http://127.0.0.1:4180/';
const gpu = process.env.SW ? [] : ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'];
const log = [];
const desc = () => { const a = document.activeElement; return (a.id || a.className || a.tagName) + ' | ' + (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 30)); };
async function shot(browser, name, w, h, dpr, query, sel, extra) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 800, hasTouch: w < 800 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const reqs = []; page.on('request', (r) => reqs.push(r.url().replace(BASE, '')));
  await page.goto(BASE + '?' + query);
  await page.waitForSelector(sel, { timeout: 30000 });
  await page.waitForTimeout(300);
  if (extra) await extra(page);
  const info = await page.evaluate(() => ({ tier: window.__ubPerf?.tier, info: window.__ubPerf?.info?.(), dm: document.documentElement.dataset.motion, tierinfo: document.querySelector('#tierinfo')?.textContent, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  await page.screenshot({ path: OUT + name + '.png' });
  log.push({ name, query, w, h, dpr, tier: info.tier?.tier, path: info.tier?.path, renderer: info.tier?.renderer, canvases: info.info?.canvases, dataMotion: info.dm, tierinfo: info.tierinfo, scrollW: info.sw, clientW: info.cw, errors: errs, modules: reqs.filter((u) => /js\/|vendor/.test(u)) });
  await ctx.close();
}
const which = process.argv[2] || 'all';
const W = [[390, 844, 2], [1440, 900, 1]];
const browser = await chromium.launch({ args: gpu });
if (which === 'all' || which === 'rest') {
  for (const [w, h, d] of W) {
    for (const t of [1, 2, 3, 4]) await shot(browser, `easel-t${t}-rest-${w}-chromium`, w, h, d, `tier=${t}&clock=manual`, 'html[data-ready]');
    await shot(browser, `easel-reduced-rest-${w}-chromium`, w, h, d, `reduced=1`, 'html[data-ready]');
    await shot(browser, `easel-t2raw-rest-${w}-chromium`, w, h, d, `tier=2&renderer=raw&clock=manual`, 'html[data-ready]');
    await shot(browser, `easel-auto-${w}-chromium`, w, h, d, ``, 'html[data-ready]');
  }
}
if (which === 'all' || which === 'frozen') {
  for (const t of [1, 2, 3]) for (const f of [60, 120, 240, 300, 360, 480, 640])
    await shot(browser, `easel-t${t}-f${f}-390-chromium`, 390, 844, 2, `tier=${t}&clock=manual&freeze=${f}`, 'html[data-frozen]');
  for (const f of [120, 240, 360]) await shot(browser, `easel-t2raw-f${f}-390-chromium`, 390, 844, 2, `tier=2&renderer=raw&clock=manual&freeze=${f}`, 'html[data-frozen]');
  for (const t of [1, 2, 3]) for (const f of [120, 360]) await shot(browser, `easel-t${t}-f${f}-1440-chromium`, 1440, 900, 1, `tier=${t}&clock=manual&freeze=${f}`, 'html[data-frozen]');
  await shot(browser, `easel-t1raw-f360-1440-chromium`, 1440, 900, 1, `tier=1&renderer=raw&clock=manual&freeze=360`, 'html[data-frozen]');
}
if (which === 'all' || which === 'ui') {
  await shot(browser, 'easel-t2-panel-390-chromium', 390, 844, 2, 'tier=2&clock=manual', 'html[data-ready]', async (p) => { await p.evaluate(() => window.scrollTo(0, 820)); await p.waitForTimeout(200); });
  await shot(browser, 'easel-t2-footer-390-chromium', 390, 844, 2, 'tier=2&clock=manual', 'html[data-ready]', async (p) => { await p.evaluate(() => window.scrollTo(0, 1e6)); await p.waitForTimeout(200); });
  for (const [n, q, w, h, d] of [['easel-t4-kbd-390-chromium', 'tier=4', 390, 844, 2], ['easel-t2-kbd-390-chromium', 'tier=2', 390, 844, 2], ['easel-t2-kbd-1440-chromium', 'tier=2', 1440, 900, 1]]) {
    await shot(browser, n, w, h, d, q, 'html[data-ready]', async (p) => {
      const order = [];
      for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(desc)); if (i === 2) await p.screenshot({ path: OUT + n.replace('kbd', 'kbd-3rd-stop') + '.png' }); }
      log.push({ name: 'tab-order ' + n, order });
    });
  }
  await shot(browser, 'easel-t2-full-390-chromium', 390, 844, 2, 'tier=2&full=1&clock=manual', 'html[data-ready]');
  await shot(browser, 'easel-t2-full-f360-390-chromium', 390, 844, 2, 'tier=2&full=1&clock=manual&freeze=360', 'html[data-frozen]');
  await shot(browser, 'easel-t4-320-chromium', 320, 640, 2, 'tier=4', 'html[data-ready]');
  await shot(browser, 'easel-t2-768-chromium', 768, 1024, 1, 'tier=2&clock=manual', 'html[data-ready]');
}
await browser.close();
if (which === 'all' || which === 'nogl') {
  const b2 = await chromium.launch({ args: ['--disable-3d-apis'] });
  for (const [q, n] of [['tier=4', 'easel-nogl-t4-390-chromium'], ['', 'easel-nogl-auto-390-chromium'], ['tier=2', 'easel-nogl-forced-t2-390-chromium']]) {
    const ctx = await b2.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(BASE + '?' + q); await page.waitForSelector('html[data-ready]'); await page.waitForTimeout(500);
    await page.click('#btn-next'); await page.waitForTimeout(1500);
    const info = await page.evaluate(() => ({ tier: window.__ubPerf.tier, info: window.__ubPerf.info(), count: document.querySelector('#count')?.textContent, live: document.querySelector('#live')?.textContent }));
    await page.screenshot({ path: OUT + n + '.png' });
    log.push({ name: n, q, tier: info.tier, canvases: info.info.canvases, count: info.count, live: info.live, errors: errs });
    await ctx.close();
  }
  await b2.close();
}
console.log(JSON.stringify(log, null, 1));
