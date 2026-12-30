// capture.mjs - designer's working captures for S2-014 (review captures are made by the reviewer). Needs serve.mjs on
// 127.0.0.1:4185 and Playwright 1.66.0 in the npx cache. PNGs go to screenshots/ (git-ignored).
//   node design/prototypes/ui-portfolio/tools/capture.mjs [set ...]
//   sets: pages, widths, viewer, chips, films, wm, sections, one=<page>@<w>[x<h>]
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PW, BASE } from './pw.mjs';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots'); mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2); const sets = args.length ? args : ['pages', 'viewer', 'chips', 'films', 'wm'];
const b = await PW.chromium.launch();
export async function shot(file, url, { w = 390, h = 844, full = false, dpr = 1, before, clip, touch = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  const pg = await ctx.newPage();
  await pg.goto(BASE + url, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => Promise.all([...document.images].filter((i) => i.loading !== 'lazy' || i.complete).map((i) => i.decode().catch(() => {}))));
  if (before) await before(pg);
  await pg.waitForTimeout(400);
  if (clip) await pg.locator(clip).first().screenshot({ path: join(OUT, file) });
  else await pg.screenshot({ path: join(OUT, file), fullPage: full });
  await ctx.close(); console.log(file);
}
const W9 = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
const PAGES = ['work', 'work-list', 'work-empty', 'collection', 'project', 'project-2ch', 'project-12ch', 'films', 'film-states', 's-work-index', 's-collection-projects', 's-films-index', 's-text-block', 's-story-media', 's-gallery-grid', 's-film-feature', 's-project-credits', 's-project-next'];
const eager = (pg) => pg.evaluate(async () => { document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
for (const s of sets) {
  if (s.startsWith('one=')) { const [p, wh] = s.slice(4).split('@'); const [w, h] = (wh || '390x844').split('x').map(Number); await shot(`one-${p.replace(/[^a-z0-9-]/gi, '_')}-${w}.png`, p, { w, h: h || 844, full: !h, before: eager }); }
  if (s === 'pages') for (const p of ['work', 'collection', 'project', 'films']) { await shot(`ui-portfolio-${p}-390x844-firstview.png`, `${p}.html`); await shot(`ui-portfolio-${p}-390-full.png`, `${p}.html`, { full: true, before: eager }); await shot(`ui-portfolio-${p}-1440-full.png`, `${p}.html`, { w: 1440, h: 900, full: true, before: eager }); }
  if (s === 'widths') for (const p of PAGES) for (const w of W9) await shot(`ui-portfolio-${p}-${w}.png`, `${p}.html`, { w, h: 900, full: true, before: eager });
  if (s === 'sections') for (const p of PAGES.filter((x) => x.startsWith('s-'))) { await shot(`ui-portfolio-${p}-390.png`, `${p}.html`, { full: true, before: eager }); await shot(`ui-portfolio-${p}-1440.png`, `${p}.html`, { w: 1440, h: 900, full: true, before: eager }); }
  if (s === 'viewer') for (const [n, qs] of [['open', 'viewer=g-reception:2'], ['playing', 'viewer=g-reception:2&play=1&focus=play'], ['ended', 'viewer=g-reception:14&ended=1&focus=play'], ['more', 'viewer=g-reception:7'], ['expanded', 'viewer=g-reception:7&more=1'], ['film', 'viewer=g-reception:8'], ['film-loading', 'viewer=g-reception:8&vfilm=loading'], ['film-playing', 'viewer=g-reception:8&vfilm=playing'], ['zoom', 'viewer=g-reception:3&zoom=1'], ['error', 'viewer=g-reception:5&err=1'], ['first', 'viewer=g-reception:0']]) {
    await shot(`ui-portfolio-viewer-${n}-390.png`, `project.html?${qs}`);
    await shot(`ui-portfolio-viewer-${n}-1440.png`, `project.html?${qs}`, { w: 1440, h: 900 });
    if (n === 'open' || n === 'more' || n.startsWith('film')) { await shot(`ui-portfolio-viewer-${n}-320x568.png`, `project.html?${qs}`, { w: 320, h: 568 }); await shot(`ui-portfolio-viewer-${n}-768.png`, `project.html?${qs}`, { w: 768, h: 1024 }); }
  }
  if (s === 'chips') {
    for (const [p, tag] of [['project', '6'], ['project-2ch', '2'], ['project-12ch', '12']]) for (const w of [320, 390, 768, 1440]) {
      await shot(`ui-portfolio-chips${tag}-${w}.png`, `${p}.html`, { w, h: w > 1000 ? 900 : 844, before: async (pg) => { await pg.evaluate(() => { const h = document.querySelector('[data-chapter-bar]'); scrollTo(0, h.getBoundingClientRect().top + scrollY + 400); }); } });
    }
    await shot('ui-portfolio-chips-focus-390.png', 'project.html', { before: async (pg) => { await pg.evaluate(() => scrollTo(0, document.querySelector('[data-chapter-bar]').getBoundingClientRect().top + scrollY + 300)); await pg.focus('#chip-2'); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab'); } });
    await shot('ui-portfolio-chips-focus-12ch-390.png', 'project-12ch.html', { before: async (pg) => { await pg.evaluate(() => scrollTo(0, document.querySelector('[data-chapter-bar]').getBoundingClientRect().top + scrollY + 300)); await pg.focus('#chip-3'); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab'); } });
    await shot('ui-portfolio-chips-jump-390.png', 'project.html', { before: async (pg) => { await pg.evaluate(() => { document.documentElement.setAttribute('data-motion', 'reduce'); }); await pg.evaluate(() => scrollTo(0, 900)); await pg.click('#chip-4'); await pg.waitForTimeout(300); } });
  }
  if (s === 'films') { await shot('ui-portfolio-film-states-390.png', 'film-states.html', { full: true }); await shot('ui-portfolio-film-states-1440.png', 'film-states.html', { w: 1440, h: 900, full: true }); }
  if (s === 'wm') { await shot('ui-portfolio-wm-1080.png', 'wm-1080.html', { w: 1080, h: 900, full: true }); await shot('ui-portfolio-wm-1920.png', 'wm-1920.html', { w: 1920, h: 1080, full: true }); await shot('ui-portfolio-wm-og.png', 'wm-og.html', { w: 1600, h: 900, full: true }); }
}
await b.close();
