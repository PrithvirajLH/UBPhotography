// capture.mjs - designer's working captures for S1-008 (review captures are made by the reviewer).
// Needs the prototype server on 127.0.0.1:4175 and Playwright 1.66 in the npx cache (see measure.mjs).
//   node design/prototypes/ui-home/tools/capture.mjs [set ...]     sets: home, widths, states, variants, sections, form, browsers
// Names follow <prototype>-<what>-<w>-<browser>.png in design/prototypes/ui-home/screenshots/.
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
const pw = process.env.PW_MODULE || readdirSync(base).map((d) => join(base, d, 'node_modules', 'playwright')).find((p) => existsSync(join(p, 'package.json')));
const PW = await import(pathToFileURL(join(pw, 'index.mjs')).href);
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots'); mkdirSync(OUT, { recursive: true });
const U = 'http://127.0.0.1:4175/';
const sets = process.argv.slice(2).length ? process.argv.slice(2) : ['home', 'widths', 'states', 'variants', 'form'];
const engines = { chromium: await PW.chromium.launch() };
async function shot(file, url, { w = 390, h = 844, full = false, engine = 'chromium', dpr = 1, locale, before, clipSel } = {}) {
  engines[engine] ??= await PW[engine].launch();
  const ctx = await engines[engine].newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale });
  const pg = await ctx.newPage();
  await pg.goto(U + url, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => Promise.all([...document.images].filter((i) => i.loading !== 'lazy' || i.complete).map((i) => i.decode().catch(() => {}))));
  if (before) await before(pg);
  await pg.waitForTimeout(350);
  if (clipSel) await pg.locator(clipSel).first().screenshot({ path: join(OUT, file) });
  else await pg.screenshot({ path: join(OUT, file), fullPage: full });
  await ctx.close(); console.log(file);
}
const W9 = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
if (sets.includes('home')) {
  await shot('ui-home-390x844-firstview-chromium.png', 'index.html');
  await shot('ui-home-375x667-firstview-chromium.png', 'index.html', { w: 375, h: 667 });
  await shot('ui-home-320x568-firstview-chromium.png', 'index.html', { w: 320, h: 568 });
  await shot('ui-home-1440x900-firstview-chromium.png', 'index.html', { w: 1440, h: 900 });
  await shot('ui-home-390-chromium.png', 'index.html?eager=1&audit=1', { full: true });
  await shot('ui-home-zero-testimonials-390-chromium.png', 'home-zero-testimonials.html?eager=1&audit=1', { full: true });
  await shot('ui-home-zero-testimonials-1440-chromium.png', 'home-zero-testimonials.html?eager=1&audit=1', { w: 1440, h: 900, full: true });
  await shot('ui-home-hero-first-390x844-chromium.png', 'home-hero-first.html');
}
if (sets.includes('sections')) {
  for (const s of ['.sig', '#work', '#collections', '#films', '#services', '#about', '#visitors', '#contact', '.site-footer'])
    await shot(`ui-home-sec-${s.replace(/[#.]/g, '')}-390-chromium.png`, 'index.html?eager=1', { clipSel: s });
}
if (sets.includes('widths')) for (const w of W9) await shot(`ui-home-${w}-audit-chromium.png`, 'index.html?eager=1&audit=1', { w, h: 900, full: w <= 414 || w === 1440 });
if (sets.includes('states')) {
  await shot('ui-home-sheet-open-390-chromium.png', 'index.html?sheet=open');
  await shot('ui-home-sheet-open-320-chromium.png', 'index.html?sheet=open', { w: 320, h: 568 });
  await shot('ui-home-sheet-open-1024-chromium.png', 'index.html?sheet=open', { w: 1024, h: 768 });
  await shot('ui-home-menu-open-390-chromium.png', 'index.html?menu=open');
  await shot('ui-home-focusmap-390-chromium.png', 'index.html?focusmap=1&eager=1', { full: true });
  await shot('ui-home-focusmap-1440-chromium.png', 'index.html?focusmap=1', { w: 1440, h: 900 });
  await shot('ui-home-landmarks-390-chromium.png', 'index.html?landmarks=1&eager=1', { full: true });
  await shot('ui-home-reduce-390x844-chromium.png', 'index.html?motion=reduce');
  await shot('ui-home-skiplink-focus-390-chromium.png', 'index.html', { before: (pg) => pg.keyboard.press('Tab') });
  await shot('ui-home-contact-focus-390-chromium.png', 'index.html', { before: async (pg) => { for (let i = 0; i < 3; i++) await pg.keyboard.press('Tab'); } });
  await shot('ui-home-rail-next-focus-390-chromium.png', 'index.html', { before: async (pg) => { for (let i = 0; i < 7; i++) await pg.keyboard.press('Tab'); } });
  await shot('ui-home-easel-frame3-390-chromium.png', 'index.html?frame=3');
  await shot('ui-home-easel-fullframe-390-chromium.png', 'index.html?fullframe=1');
  await shot('ui-home-loading-390-chromium.png', 'index.html', { before: (pg) => pg.evaluate(() => document.querySelectorAll('img').forEach((i) => { i.style.visibility = 'hidden'; })) });
  await shot('ui-home-chipbar-focus-390-chromium.png', 'chapter-bar.html', { before: async (pg) => { await pg.keyboard.press('Tab'); await pg.focus('#chip-2'); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab'); } });
}
if (sets.includes('variants')) {
  for (const p of ['s-hero', 's-signature', 's-featured', 's-collections', 's-teaser', 's-contact-cta', 's-testimonials'])
    for (const w of [320, 390, 768, 1024, 1440, 1920]) await shot(`ui-home-${p}-${w}-chromium.png`, `${p}.html?eager=1&audit=1`, { w, h: 900, full: true });
}
if (sets.includes('form')) {
  for (const loc of ['en-IN', 'en-US']) {
    await shot(`ui-home-form-date-${loc}-390-chromium.png`, 'inquiry-form.html?demo=date', { locale: loc, before: (pg) => pg.locator('#f-date').scrollIntoViewIfNeeded() });
    await shot(`ui-home-form-errors-${loc}-390-chromium.png`, 'inquiry-form.html?demo=errors', { locale: loc, full: true });
  }
}
if (sets.includes('browsers')) {
  for (const e of ['webkit', 'firefox']) {
    await shot(`ui-home-390x844-firstview-${e}.png`, 'index.html', { engine: e });
    await shot(`ui-home-sheet-open-390-${e}.png`, 'index.html?sheet=open', { engine: e });
  }
}
for (const b of Object.values(engines)) await b.close();
