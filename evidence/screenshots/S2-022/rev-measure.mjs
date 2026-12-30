// Reviewer's independent measurements for S2-022 at 548c1c4 (creative-reviewer, REV-S2-022-01).
// Served from a `git archive 548c1c4` copy: node serve.mjs 4191 (in design/prototypes/ui-home). Playwright 1.66.0 (npx cache).
// Usage: node evidence/screenshots/S2-022/rev-measure.mjs > evidence/screenshots/S2-022/rev-measure.json
import { pathToFileURL } from 'node:url';
const pw = await import(pathToFileURL('C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules/playwright/index.mjs').href);
const { chromium } = pw.default ?? pw;
const BASE = 'http://127.0.0.1:4191/';
const OUT = 'C:/Users/user/Downloads/ubPhoto/evidence/screenshots/S2-022/';
const b = await chromium.launch();
const out = { base: BASE, artifact_version: '548c1c4', when: new Date().toISOString() };
const page = async (w, h, url, opts = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...opts }); const p = await c.newPage(); await p.goto(BASE + url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); return [c, p]; };
const prod = (p) => p.evaluate(() => { const x = document.querySelector('[data-banner]'); if (x) x.remove(); document.documentElement.style.setProperty('--banner-h', '0px'); });

// 1. viewer caption geometry
out.viewer = {};
for (const [w, h] of [[390, 844], [844, 390], [375, 667], [320, 568]]) {
  const [c, p] = await page(w, h, 'viewer-caption.html');
  out.viewer[`${w}x${h}`] = await p.evaluate(() => {
    const R = document.querySelector('[data-r]'), o = R.getBoundingClientRect();
    const rel = (el) => { const q = el.getBoundingClientRect(); return { x: +(q.left - o.left).toFixed(1), y: +(q.top - o.top).toFixed(1), w: +q.width.toFixed(1), h: +q.height.toFixed(1), r: +(q.right - o.left).toFixed(1), b: +(q.bottom - o.top).toFixed(1) }; };
    const cap = R.querySelector('.v-cap-text'), cr = R.querySelector('.v-credit'), tag = R.querySelector('.ph'), ct = R.querySelector('.v-ct'), more = R.querySelector('.v-more');
    const textRight = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); let m = 0; for (const q of rg.getClientRects()) m = Math.max(m, q.right - o.left); return +m.toFixed(1); };
    const lh = parseFloat(getComputedStyle(cap).lineHeight);
    return { R: { w: +o.width.toFixed(1), h: +o.height.toFixed(1), top: +o.top.toFixed(1) }, photo: (() => { const q = document.querySelector('[data-photo]').getBoundingClientRect(); return [+q.width.toFixed(1), +q.height.toFixed(1)]; })(),
      capLines: Math.round(cap.getBoundingClientRect().height / lh), cap: rel(cap), capContentRight: +(rel(cap).r - parseFloat(getComputedStyle(cap).paddingRight)).toFixed(1), capTextRight: textRight(cap),
      credit: rel(cr), creditContentRight: +(rel(cr).r - parseFloat(getComputedStyle(cr).paddingRight)).toFixed(1), ctTextBox: rel(ct), ctEllipsis: ct.scrollWidth > ct.clientWidth,
      tag: { ...rel(tag), text: tag.textContent, truncated: tag.scrollWidth > tag.clientWidth },
      more: { ...rel(more), aria: [more.getAttribute('aria-expanded'), more.getAttribute('aria-controls')], gapToRight: +(o.width - rel(more).r).toFixed(1) } };
  });
  await p.screenshot({ path: `${OUT}rev-viewer-caption-${w}x${h}.png` });
  if (w === 390 || w === 844) {
    await p.keyboard.press('Tab');
    out.viewer[`${w}x${h}`].focused = await p.evaluate(() => document.activeElement.className + ' outline=' + getComputedStyle(document.activeElement).outlineStyle + '/' + getComputedStyle(document.activeElement).outlineOffset);
    const rb = await p.locator('[data-r]').boundingBox();
    await p.screenshot({ path: `${OUT}rev-viewer-caption-${w}x${h}-focus-R.png`, clip: { x: rb.x, y: rb.y, width: rb.width, height: rb.height } });
    await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    out.viewer[`${w}x${h}`].open = await p.evaluate(() => { const R = document.querySelector('[data-r]'); const m = R.querySelector('.v-more'); return { Rh: R.getBoundingClientRect().height, label: m.textContent, exp: m.getAttribute('aria-expanded'), focusKept: document.activeElement === m, photoH: document.querySelector('[data-photo]').getBoundingClientRect().height }; });
    await p.screenshot({ path: `${OUT}rev-viewer-caption-${w}x${h}-open.png` });
  }
  await c.close();
}

// 2. teasers
out.teasers = {};
for (const [w, h] of [[390, 844], [375, 812], [320, 568], [768, 1024], [1440, 900]]) {
  const [c, p] = await page(w, h, 'index.html');
  out.teasers[w] = await p.evaluate(() => [...document.querySelectorAll('section.teaser')].map((s) => {
    const sb = s.getBoundingClientRect(); const links = s.querySelectorAll('a'); const last = links[links.length - 1]; const lb = last.getBoundingClientRect();
    let maxB = 0; s.querySelectorAll('*').forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && q.height && !e.children.length) maxB = Math.max(maxB, q.bottom); });
    return { id: s.id, surface: s.dataset.surface, pb: getComputedStyle(s).paddingBottom, pt: getComputedStyle(s).paddingTop, lastLink: last.textContent.trim().slice(0, 30), gapUnderLastLinkBox: +(sb.bottom - lb.bottom).toFixed(1), gapUnderLowestLeaf: +(sb.bottom - maxB).toFixed(1) };
  }));
  if (w === 390 || w === 375) { const el = p.locator('#films'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${OUT}rev-films-${w}x${h}.png` }); }
  await c.close();
}

// 3. O-2 first views
out.o2 = {};
for (const [w, h] of [[1024, 768], [1440, 900]]) for (const mode of ['production', 'demo']) {
  const [c, p] = await page(w, h, 'index.html'); if (mode === 'production') { await prod(p); await p.waitForTimeout(200); }
  out.o2[`${w}x${h}-${mode}`] = await p.evaluate(() => {
    const L = (el) => { const q = el.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(el).lineHeight); return { lines: Math.round(q.height / lh), top: +q.top.toFixed(1), bottom: +q.bottom.toFixed(1), text: el.textContent.trim().slice(0, 50) }; };
    const lab = document.querySelector('.easel-fig .wall-label'); const st = document.querySelector('.sig .stage').getBoundingClientRect();
    return { fold: innerHeight, stage: [+st.width.toFixed(1), +st.height.toFixed(1), +st.top.toFixed(1)], h1: L(document.querySelector('.sig-text h1')), labelTitle: L(lab.querySelector('.title')), labelTop: +lab.getBoundingClientRect().top.toFixed(1) };
  });
  await p.screenshot({ path: `${OUT}rev-o2-firstview-${w}x${h}-${mode}.png` });
  await c.close();
}

// 4. E4c, chamfer, E1; hero
out.easel = {};
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const [c, p] = await page(w, h, 'index.html');
  out.easel[w] = await p.evaluate(() => { const s = document.querySelector('.sig .stage'); const cs = getComputedStyle(s); return { e4c: [...document.querySelectorAll('.sig .e4c')].map((x) => { const q = x.getBoundingClientRect(); return `${q.width.toFixed(2)}x${q.height.toFixed(2)}`; }), chT: cs.getPropertyValue('--chT0') + '->' + cs.getPropertyValue('--chT1'), chR: cs.getPropertyValue('--chR0') + '->' + cs.getPropertyValue('--chR1'), shadow: cs.boxShadow, token: getComputedStyle(document.documentElement).getPropertyValue('--motion-t4-swap-minSpacingMs').trim() }; });
  const sb = await p.locator('.sig .stage').boundingBox();
  await p.screenshot({ path: `${OUT}rev-easel-topleft-${w}.png`, clip: { x: Math.max(0, sb.x - 8), y: Math.max(0, sb.y - 8), width: 60, height: 40 } });
  await c.close();
}
out.hero = {};
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  const [c, p] = await page(w, h, 'home-hero-first.html'); await prod(p); await p.waitForTimeout(200);
  out.hero[`${w}x${h}`] = await p.evaluate(() => { const m = document.querySelector('.hero-print .mat'); const q = m.getBoundingClientRect(); return { w: +q.width.toFixed(1), h: +q.height.toFixed(1), mat: getComputedStyle(m).boxShadow, after: getComputedStyle(m, '::after').boxShadow, lgToken: getComputedStyle(document.documentElement).getPropertyValue('--elevation-print-hero-lg').trim() }; });
  if (w === 1440) await p.screenshot({ path: `${OUT}rev-hero-first-1440x900-production.png` });
  await c.close();
}

// 5. Tier 4 swap stress (reduced motion): alternate Next/Prev every 40 ms for 3 s; and 4 Next presses 60 ms apart
{
  const [c, p] = await page(390, 844, 'index.html', { reducedMotion: 'reduce' });
  await p.evaluate(() => { window.__sw = []; const lab = document.querySelector('[data-label]'); new MutationObserver(() => window.__sw.push([performance.now(), lab.textContent.trim().slice(0, 30)])).observe(lab, { childList: true }); });
  const t0 = Date.now(); let k = 0;
  while (Date.now() - t0 < 3000) { await p.click(k % 2 ? '[data-prev]' : '[data-next]'); k++; await p.waitForTimeout(40); }
  await p.waitForTimeout(1500);
  out.swaps = await p.evaluate((presses) => { const t = window.__sw.map((x) => x[0]); const sp = t.slice(1).map((x, i) => +(x - t[i]).toFixed(1)); let maxWin = 0; for (const x of t) maxWin = Math.max(maxWin, t.filter((y) => y > x - 1000 && y <= x).length); return { presses, swaps: t.length, minSpacing: Math.min(...sp), maxSpacing: Math.max(...sp), spacings: sp, maxSwapsInAny1000msWindow: maxWin, finalCounter: document.querySelector('[data-n]').textContent, finalLabel: window.__sw.length ? window.__sw[window.__sw.length - 1][1] : null }; }, k);
  await c.close();
  const [c2, p2] = await page(390, 844, 'index.html', { reducedMotion: 'reduce' });
  await p2.evaluate(() => { window.__sw = []; new MutationObserver(() => window.__sw.push(performance.now())).observe(document.querySelector('[data-label]'), { childList: true }); });
  for (let i = 0; i < 4; i++) { await p2.click('[data-next]'); await p2.waitForTimeout(60); }
  await p2.waitForTimeout(2000);
  out.swaps4 = await p2.evaluate(() => { const t = window.__sw; return { n: t.length, spacings: t.slice(1).map((x, i) => +(x - t[i]).toFixed(1)), counter: document.querySelector('[data-n]').textContent, label: document.querySelector('[data-label]').textContent.trim().slice(0, 40) }; });
  await c2.close();
}

// 6. overflow (5 pages x 6 viewports)
out.overflow = [];
for (const pg of ['index.html', 'home-hero-first.html', 's-teaser.html', 's-signature.html', 'viewer-caption.html']) for (const [w, h] of [[320, 568], [375, 667], [390, 844], [844, 390], [1024, 768], [1440, 900]]) {
  const [c, p] = await page(w, h, pg); const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); out.overflow.push(`${pg}@${w}x${h}:${ov}`); await c.close();
}

// 7. full-page and first-view captures 375 and 1440
for (const [w, h] of [[375, 812], [1440, 900]]) { const [c, p] = await page(w, h, 'index.html'); await p.screenshot({ path: `${OUT}rev-index-${w}-full.png`, fullPage: true }); await p.screenshot({ path: `${OUT}rev-index-${w}x${h}-firstview.png` }); await c.close(); }

await b.close();
console.log(JSON.stringify(out, null, 1));
