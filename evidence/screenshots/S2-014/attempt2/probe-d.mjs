// REV-S2-014-02 probe D: regression checks (chip bar, chapter jump both modes, slideshow states, contact sheet, viewer open/close focus).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('C:/Users/user/Downloads/ubPhoto/package.json');
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:4189/', OUT = 'C:/Users/user/Downloads/ubPhoto/evidence/screenshots/S2-014/attempt2/';
const b = await chromium.launch(); const out = {};
for (const mode of ['auto', 'reduce']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + 'project.html' + (mode === 'reduce' ? '?motion=reduce' : ''), { waitUntil: 'load' });
  await p.evaluate(() => window.scrollTo(0, 1200)); await p.waitForTimeout(400);
  const bar = await p.evaluate(() => { const c = document.querySelector('.chapter-bar, [data-chapter-bar]'); const r = c.getBoundingClientRect(); const hd = document.querySelector('.site-header').getBoundingClientRect(); return { bar: [Math.round(r.top), Math.round(r.height)], coverBottom: Math.round(r.bottom), header: Math.round(hd.height), docW: document.documentElement.scrollWidth }; });
  const chip = p.locator('.chapter-bar a, [data-chapter-bar] a').nth(4); await chip.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(mode === 'reduce' ? 200 : 1500);
  bar.jump = await p.evaluate(() => { const a = document.activeElement; return { focus: a.id || a.textContent.trim(), headTop: Math.round(a.getBoundingClientRect().top), current: (document.querySelector('[aria-current]') || {}).textContent?.trim() }; });
  out['chips-' + mode] = bar;
  if (mode === 'reduce') await p.screenshot({ path: `${OUT}project-chapter-jump-reduce-390.png` });
  await p.close();
}
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + 'project.html?viewer=g-reception:2&play=1', { waitUntil: 'load' }); await p.waitForTimeout(500);
  out.slideshowPlaying = await p.evaluate(() => { const v = document.querySelector('.v-play'); return { name: v.textContent.trim().replace(/\s+/g, ' '), rect: [Math.round(v.getBoundingClientRect().width), Math.round(v.getBoundingClientRect().height)] }; });
  await p.goto(BASE + 'project.html?viewer=g-reception:14&ended=1', { waitUntil: 'load' }); await p.waitForTimeout(500);
  out.slideshowEnded = await p.evaluate(() => ({ name: document.querySelector('.v-play').textContent.trim().replace(/\s+/g, ' '), next: document.querySelector('.v-next').getAttribute('aria-disabled'), status: [...document.querySelectorAll('.viewer [role=status]')].map((e) => e.textContent.trim()).join('|') }));
  await p.goto(BASE + 'project.html', { waitUntil: 'load' });
  const tile = p.locator('#g-reception a, #g-reception button').nth(3); await tile.scrollIntoViewIfNeeded(); await tile.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  const f1 = await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim());
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  out.viewerOpenClose = { onOpen: f1, afterEscapeInTile: await p.evaluate(() => !!document.activeElement.closest('#g-reception')) };
  await p.evaluate(() => window.scrollTo(0, 3000)); await p.waitForTimeout(200);
  await p.locator('.site-header [data-contact], .site-header .btn-contact, .site-header a:has-text("Contact"), .site-header button:has-text("Contact")').first().click(); await p.waitForTimeout(500);
  out.contact = await p.evaluate(() => [...document.querySelectorAll('[role=dialog] a, dialog[open] a, .sheet a')].filter((a) => a.getBoundingClientRect().height > 0).map((a) => a.textContent.trim().slice(0, 24) + '@' + Math.round(a.getBoundingClientRect().top)));
  await p.screenshot({ path: `${OUT}contact-sheet-project-390.png` });
  await p.close();
}
await b.close(); writeFileSync(OUT + 'review-measure-d.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
