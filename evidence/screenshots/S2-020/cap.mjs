// Creative-review captures for S2-020 (REV-S2-020-01). v1.2 = git archive 09668b2 served on 4187; v1.1 = git archive 091ed4d on 4188.
// Usage: node cap.mjs <outDir>. Read-only against the artifact (production mode removes the demo banner in the page only).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.LOCALAPPDATA + '/npm-cache/_npx/ccf626deb4330fb0/node_modules/playwright'); // playwright 1.66.0
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const V = { v12: 'http://127.0.0.1:4187/', v11: 'http://127.0.0.1:4188/' };
const VPS = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const res = {};
const browser = await chromium.launch();
const measure = () => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +(b.y + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
  const stage = document.querySelector('.sig .stage'), pw = document.querySelector('.sig .photo-win'), img = document.querySelector('.sig .easel-img');
  const gap = (s) => { let maxB = 0; s.querySelectorAll('*').forEach((e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (b.height > 0 && b.width > 0 && cs.visibility !== 'hidden' && e.children.length === 0) maxB = Math.max(maxB, b.bottom); }); return +(s.getBoundingClientRect().bottom - maxB).toFixed(1); };
  const teasers = [...document.querySelectorAll('section.teaser')].map((s) => ({ id: s.id, surface: s.dataset.surface, gap: gap(s), pb: getComputedStyle(s).paddingBottom }));
  return { stage: r(stage), photoWin: r(pw), img: r(img), currentSrc: img && img.currentSrc.split('/').pop(), header: r(document.querySelector('.site-header')), banner: r(document.querySelector('[data-banner]')), teasers, overflowX: document.documentElement.scrollWidth - innerWidth, e4cH: (document.querySelector('.e4c') && getComputedStyle(document.querySelector('.e4c')).height), stageShadow: stage && getComputedStyle(stage).boxShadow, sigText: r(document.querySelector('.sig-text')), label: r(document.querySelector('.easel-fig .wall-label')), rail: r(document.querySelector('.sig .rail')) };
};
const prod = async (p) => { await p.evaluate(() => { const b = document.querySelector('[data-banner]'); if (b) b.remove(); document.documentElement.style.setProperty('--banner-h', '0px'); }); await p.waitForTimeout(200); };
for (const [ver, base] of Object.entries(V)) {
  res[ver] = {};
  for (const [w, h] of VPS) {
    for (const mode of ['demo', 'prod']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto(base + 'index.html', { waitUntil: 'networkidle' });
      if (mode === 'prod') await prod(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
      res[ver][`${w}x${h}-${mode}`] = await page.evaluate(measure);
      await page.screenshot({ path: `${OUT}/${ver}-home-firstview-${w}x${h}-${mode}-chromium.png` });
      if (mode === 'demo') {
        const films = page.locator('#films');
        if (await films.count()) { await films.scrollIntoViewIfNeeded(); await page.waitForTimeout(150); await films.screenshot({ path: `${OUT}/${ver}-films-${w}-chromium.png` }); }
        if (w === 1440 || w === 390) await page.screenshot({ path: `${OUT}/${ver}-home-full-${w}-chromium.png`, fullPage: true });
      }
      await ctx.close();
    }
    if (w === 1440 || w === 390) {
      const z = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3 }); const p2 = await z.newPage();
      await p2.goto(base + 'index.html', { waitUntil: 'networkidle' }); await prod(p2);
      const s2 = await p2.evaluate(() => { const b = document.querySelector('.sig .stage').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
      await p2.screenshot({ path: `${OUT}/${ver}-easel-zoom3x-topleft-${w}-prod-chromium.png`, clip: { x: Math.max(0, s2.x - 6), y: Math.max(0, s2.y - 6), width: 60, height: 40 } });
      await p2.screenshot({ path: `${OUT}/${ver}-easel-zoom3x-topright-${w}-prod-chromium.png`, clip: { x: Math.min(w - 60, s2.x + s2.w - 54), y: Math.max(0, s2.y - 6), width: 60, height: 40 } });
      await z.close();
    }
  }
}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const page = await ctx.newPage();
  await page.goto(V.v12 + 'index.html', { waitUntil: 'networkidle' }); await page.keyboard.press('Tab'); await page.waitForTimeout(100);
  res.v12[`skip-${w}`] = await page.evaluate(() => { const a = document.activeElement; const b = a.getBoundingClientRect(); return { cls: a.className, text: a.textContent.trim(), x: b.x, y: b.y, w: b.width, h: b.height }; });
  await page.screenshot({ path: `${OUT}/v12-skip-focus-reduce-${w}-chromium.png` });
  await ctx.close();
}
for (const f of ['s-teaser.html', 's-signature.html', 'home-hero-first.html', 'home-zero-testimonials.html']) for (const [w, h] of [[320, 568], [390, 844], [1024, 768], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage();
  await page.goto(V.v12 + f, { waitUntil: 'networkidle' }); await page.waitForTimeout(200);
  res.v12[`${f}-${w}-overflow`] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (f.startsWith('s-') && w !== 320) await page.screenshot({ path: `${OUT}/v12-${f.replace('.html', '')}-full-${w}-chromium.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/measure-reviewer.json`, JSON.stringify(res, null, 1));
console.log('done');
