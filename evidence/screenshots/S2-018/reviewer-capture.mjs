// REV-S2-018-01 reviewer captures (creative-reviewer). Run against a server of a clean `git archive 0c3584f` copy:
//   UB_PLAYWRIGHT=<playwright 1.66.0 dir> UB_BASE=http://127.0.0.1:4182/ node reviewer-capture.mjs <copy>/tools <outdir>
// Uses the copy's lib.mjs (real GPU through ANGLE D3D11). Writes only to <outdir>.
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const [, , LIBDIR, OUT] = process.argv;
const { launch, decodePNG } = await import(pathToFileURL(LIBDIR + '/lib.mjs').href);
mkdirSync(OUT, { recursive: true });
const BASE = process.env.UB_BASE;
const browser = await launch();
const log = [];
const ctxFor = (w, h, dpr, mobile) => browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
async function go(page, q, frozen) {
  await page.goto(BASE + '?' + q);
  await page.waitForSelector(frozen ? 'html[data-frozen]' : 'html[data-ready]', { timeout: 30000 });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0))));
  await page.waitForTimeout(300);
}
const stageBox = (page) => page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
const geo = (page) => page.evaluate(() => {
  const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(1)); };
  return { stage: b('#stage'), photo: b('#photo'), header: b('header'), rail: b('[role=group]'), scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
});
const shots = [
  ['rest-t1-1440', 1440, 900, 1, false, 'tier=1'], ['rest-t2-1440', 1440, 900, 1, false, 'tier=2'],
  ['rest-t3-1440', 1440, 900, 1, false, 'tier=3'], ['rest-t4-1440', 1440, 900, 1, false, 'tier=4'],
  ['rest-t1-375', 375, 812, 3, true, 'tier=1'], ['rest-t4-375', 375, 812, 3, true, 'tier=4'],
  ['rest-t2-390', 390, 844, 2.75, true, 'tier=2'],
  ['inset-t4-320', 320, 568, 2, true, 'tier=4&layout=inset'], ['inset-t2-390', 390, 844, 2.75, true, 'tier=2&layout=inset'],
  ['rest-t2-1920', 1920, 1080, 1, false, 'tier=2'], ['rest-t2-1024', 1024, 768, 1, false, 'tier=2'],
  ['f120-t1-1440', 1440, 900, 1, false, 'tier=1&clock=manual&freeze=120', true],
  ['f360-t1-1440', 1440, 900, 1, false, 'tier=1&clock=manual&freeze=360', true],
  ['f360-t3-1440', 1440, 900, 1, false, 'tier=3&clock=manual&freeze=360', true],
  ['f360-t2-390', 390, 844, 2.75, true, 'tier=2&clock=manual&freeze=360', true],
];
for (const [name, w, h, dpr, mob, q, frozen] of shots) {
  const ctx = await ctxFor(w, h, dpr, mob); const page = await ctx.newPage();
  await go(page, q, frozen);
  const g = await geo(page);
  await page.screenshot({ path: `${OUT}/easel-${name}-chromium.png` });
  log.push({ name, q, w, h, dpr, ...g });
  await ctx.close();
}
// Closed stage at 1440 (freeze 260): banding metric along the middle rows and a x24 gain view.
const band = [];
for (const t of [1, 2, 3]) {
  const ctx = await ctxFor(1440, 900, 1, false); const page = await ctx.newPage();
  await go(page, `tier=${t}&clock=manual&freeze=260`, true);
  const buf = await page.screenshot({ clip: await stageBox(page) });
  writeFileSync(`${OUT}/easel-closed-t${t}-1440-chromium.png`, buf);
  const img = decodePNG(buf);
  const g = []; for (let i = 0; i < img.w * img.h; i++) g.push(img.data[i * 4 + 1]);
  const med = [...g].sort((a, b) => a - b)[g.length >> 1];
  const res = {};
  for (const [lbl, fy] of [['row25', 0.25], ['row50', 0.5], ['row75', 0.75]]) {
    const y0 = Math.floor(img.h * fy) - 4; const col = [];
    for (let x = 0; x < img.w; x++) { let s = 0; for (let y = y0; y < y0 + 9; y++) s += img.data[(y * img.w + x) * 4 + 1]; col.push(s / 9); }
    // smooth 15 px box, then count level changes of the rounded smoothed mean (a band edge) and the longest flat run
    const sm = col.map((_, x) => { let s = 0, n = 0; for (let k = -7; k <= 7; k++) { const v = col[x + k]; if (v !== undefined) { s += v; n++; } } return s / n; });
    let runs = [], cur = Math.round(sm[20]), st = 20; for (let x = 21; x < img.w - 20; x++) { const v = Math.round(sm[x]); if (v !== cur) { runs.push(x - st); cur = v; st = x; } } runs.push(img.w - 20 - st);
    const raw = col.slice(20, -20).map(Math.round); let rr = [], c2 = raw[0], s2 = 0; for (let i = 1; i < raw.length; i++) if (raw[i] !== c2) { rr.push(i - s2); c2 = raw[i]; s2 = i; } rr.push(raw.length - s2);
    res[lbl] = { min: Math.min(...col).toFixed(1), max: Math.max(...col).toFixed(1), smoothedLevelChanges: runs.length - 1, longestSmoothedRunPx: Math.max(...runs), rawStripLongestFlatRunPx: Math.max(...rr) };
  }
  band.push({ tier: t, w: img.w, h: img.h, median_g: med, ...res });
  const gain = await page.evaluate(async ({ b64, med }) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = Math.max(0, Math.min(255, 128 + (d.data[i + 1] - med) * 24)); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
    x.putImageData(d, 0, 0); return c.toDataURL('image/png').split(',')[1];
  }, { b64: buf.toString('base64'), med });
  writeFileSync(`${OUT}/easel-closed-t${t}-1440-gain24.png`, Buffer.from(gain, 'base64'));
  await ctx.close();
}
// 2x zooms of the top-left and top-right stage corners at 1440 rest (DPR 2 device pixels, 96 x 72 CSS px clip).
for (const t of [1, 2, 4]) {
  const ctx = await ctxFor(1440, 900, 2, false); const page = await ctx.newPage();
  await go(page, `tier=${t}`);
  const b = await stageBox(page);
  await page.screenshot({ path: `${OUT}/easel-zoom2x-topleft-t${t}-1440-chromium.png`, clip: { x: b.x - 24, y: b.y - 24, width: 96, height: 72 } });
  await page.screenshot({ path: `${OUT}/easel-zoom2x-topright-t${t}-1440-chromium.png`, clip: { x: b.x + b.width - 72, y: b.y - 24, width: 96, height: 72 } });
  await ctx.close();
}
// Rail start at 390: a touch swipe towards the previous print, then keyboard focus on the disabled Prev.
{
  const ctx = await ctxFor(390, 844, 2.75, true); const page = await ctx.newPage();
  await go(page, 'tier=2');
  const count = () => page.evaluate(() => document.querySelector('[role=group]')?.innerText.replace(/\s+/g, ' ').trim());
  const before = await count();
  const b = await stageBox(page); const cdp = await ctx.newCDPSession(page); const y = b.y + b.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 60, y }] });
  for (const p of [120, 180, 240, 300]) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p, y }] }); await page.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(900);
  const afterSwipe = await count();
  const drawingAfterSwipe = await page.evaluate(() => document.querySelector('#stage').classList.contains('drawing'));
  let label = ''; for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent.trim()); if (/prev/i.test(label)) break; }
  const st = await page.evaluate(() => ({ ariaDisabled: document.activeElement.getAttribute('aria-disabled'), disabledAttr: document.activeElement.hasAttribute('disabled') }));
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  const afterEnter = await count();
  await page.screenshot({ path: `${OUT}/easel-rail-start-prev-focus-390-chromium.png` });
  log.push({ name: 'rail-start-390', before, afterSwipe, drawingAfterSwipe, focusedLabel: label, ...st, afterEnter });
  await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/capture-log.json`, JSON.stringify({ base: BASE, log, band }, null, 1));
console.log(JSON.stringify({ band, last: log[log.length - 1] }, null, 1));
