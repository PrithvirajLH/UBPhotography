// measure.mjs - designer's working measurements for the S1-008 prototype (not review evidence; reviewers measure themselves).
// Needs the prototype server (node design/prototypes/ui-home/serve.mjs) and Playwright 1.66 as fetched by
// `npx -y playwright@1.66 --version` (no project install). The module is located in the npx cache, or set PW_MODULE to
// the playwright package folder.
//   node design/prototypes/ui-home/tools/measure.mjs [baseUrl] > design/prototypes/ui-home/screenshots/measure.json
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const findPw = () => {
  if (process.env.PW_MODULE) return process.env.PW_MODULE;
  const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  for (const d of existsSync(base) ? readdirSync(base) : []) {
    const p = join(base, d, 'node_modules', 'playwright');
    if (existsSync(join(p, 'package.json'))) return p;
  }
  throw new Error('playwright not found: run `npx -y playwright@1.66 --version` once, or set PW_MODULE');
};
const { chromium } = (await import(pathToFileURL(join(findPw(), 'index.mjs')).href)).default ?? (await import(pathToFileURL(join(findPw(), 'index.mjs')).href));
const BASE = process.argv[2] || 'http://127.0.0.1:4175/';
const PAGES = ['index.html', 'home-zero-testimonials.html', 'home-hero-first.html', 's-hero.html', 's-signature.html', 's-featured.html', 's-collections.html', 's-teaser.html', 's-contact-cta.html', 's-testimonials.html', 'chapter-bar.html', 'inquiry-form.html'];
const WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
const out = { base: BASE, when: new Date().toISOString(), overflow: [], firstView: {}, type: {}, targets: {}, weight: {}, lcp: {}, sheet: {}, menu: {} };
const browser = await chromium.launch();

// 1. horizontal overflow at 9 widths on every page
for (const p of PAGES) for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const pg = await ctx.newPage();
  const r = await pg.goto(BASE + p, { waitUntil: 'load' }).catch(() => null);
  if (!r || !r.ok()) { await ctx.close(); continue; }
  const m = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  out.overflow.push({ page: p, width: w, scrollWidth: m.sw, clientWidth: m.cw, overflow: m.sw > m.cw });
  await ctx.close();
}

// 2. first viewport at 390x844 (+ 320x568, 375x667) on the home page
for (const [w, h] of [[390, 844], [375, 667], [320, 568], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const pg = await ctx.newPage();
  await pg.goto(BASE + 'index.html', { waitUntil: 'load' });
  out.firstView[`${w}x${h}`] = await pg.evaluate(() => {
    const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom) }; };
    return { banner: box('[data-banner]'), header: box('.site-header'), contact: box('.btn-contact'), stage: box('[data-stage]'), photo: box('.easel-img'), rail: box('[data-rail]'), label: box('[data-label]'), h1: box('#sig-h'), vh: innerHeight };
  });
  await ctx.close();
}

// 3. type sizes and target sizes (390)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  for (const p of ['index.html', 's-testimonials.html', 's-contact-cta.html', 'inquiry-form.html']) {
    await pg.goto(BASE + p, { waitUntil: 'load' });
    out.type[p] = await pg.evaluate(() => {
      const sizes = {}; let minBody = 99;
      document.querySelectorAll('main p, main li, main blockquote, main span, main a, main label, main dd').forEach((e) => {
        if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
        if (e.closest('.ph, .spec-tag, .vh')) return;
        const fs = parseFloat(getComputedStyle(e).fontSize); sizes[fs] = (sizes[fs] || 0) + 1;
        if (e.matches('main p:not(.t-fine):not(.note):not(.foot-fine):not(.kicker):not(.room):not(.ph):not(.credit)') && !e.closest('.wall-label, .cdet, .t-label, .ph')) minBody = Math.min(minBody, fs);
      });
      return { sizesPx: sizes, minReadingParagraphPx: minBody };
    });
    out.targets[p] = await pg.evaluate(() => {
      const small = []; const primary = [];
      document.querySelectorAll('a[href], button, input, select, textarea, summary').forEach((e) => {
        if (e.closest('dialog') || e.classList.contains('skip')) return;
        const r = e.getBoundingClientRect(); if (!r.width) return;
        const name = (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40);
        if (r.height < 24 || r.width < 24) small.push({ name, w: Math.round(r.width), h: Math.round(r.height) });
        if (e.matches('.btn-primary, .btn-line, .btn-icon, .channel, .link-view, .card, .room-list a, .wordmark')) primary.push(Math.round(Math.min(r.height, r.width)));
      });
      return { under24: small, primaryMinSide: Math.min(...primary), primaryCount: primary.length };
    });
  }
  await ctx.close();
}

// 4. page weight at load: 390x844, DPR 1 and DPR 3 (mid-range and high-density phones), no scrolling, cold cache
for (const dpr of [1, 2.75]) {
  for (const p of ['index.html', 'home-zero-testimonials.html']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    const res = [];
    pg.on('response', async (r) => { try { const b = await r.body(); res.push({ url: r.url().replace(BASE, ''), type: r.request().resourceType(), bytes: b.length }); } catch {} });
    await pg.goto(BASE + p, { waitUntil: 'load' });
    await pg.waitForTimeout(1500);
    const lcp = await pg.evaluate(() => new Promise((ok) => { let last = null; new PerformanceObserver((l) => { for (const e of l.getEntries()) last = e; }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => ok(last ? { tag: last.element && last.element.tagName, cls: last.element && last.element.className, url: (last.url || '').split('/').pop(), size: last.size, startTime: Math.round(last.startTime) } : null), 300); }));
    const sum = (f) => res.filter(f).reduce((s, r) => s + r.bytes, 0);
    out.weight[`${p}@dpr${dpr}`] = { totalBytes: sum(() => true), byType: { document: sum((r) => r.type === 'document'), stylesheet: sum((r) => r.type === 'stylesheet'), script: sum((r) => r.type === 'script'), font: sum((r) => r.type === 'font'), image: sum((r) => r.type === 'image') }, images: res.filter((r) => r.type === 'image').map((r) => [r.url, r.bytes]), imageCount: res.filter((r) => r.type === 'image').length };
    out.lcp[`${p}@dpr${dpr}`] = lcp;
    await ctx.close();
  }
}

// 5. contact sheet keyboard behaviour (390) and menu
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  await pg.goto(BASE + 'index.html', { waitUntil: 'load' });
  const order = [];
  for (let i = 0; i < 9; i++) { await pg.keyboard.press('Tab'); order.push(await pg.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().replace(/\s+/g, ' ').slice(0, 48); })); }
  out.sheet.tabOrderFromTop = order;
  await pg.goto(BASE + 'index.html', { waitUntil: 'load' });
  await pg.focus('.btn-contact');
  await pg.keyboard.press('Enter');
  await pg.waitForTimeout(400);
  out.sheet.afterOpen = await pg.evaluate(() => ({ open: document.getElementById('contact-sheet').open, focused: document.activeElement.textContent.trim(), expanded: document.querySelector('.btn-contact').getAttribute('aria-expanded'), rows: [...document.querySelectorAll('#contact-sheet .cname')].map((e) => e.textContent) }));
  const tabs = [];
  for (let i = 0; i < 5; i++) { await pg.keyboard.press('Tab'); tabs.push(await pg.evaluate(() => (document.activeElement.querySelector('.cname') || document.activeElement).textContent.trim().slice(0, 30))); }
  out.sheet.tabInside = tabs;
  await pg.keyboard.press('Escape');
  await pg.waitForTimeout(400);
  out.sheet.afterEscape = await pg.evaluate(() => ({ open: document.getElementById('contact-sheet').open, focusedIsContact: document.activeElement === document.querySelector('.btn-contact'), expanded: document.querySelector('.btn-contact').getAttribute('aria-expanded') }));
  // tap count: Contact (1) -> row (2)
  await pg.click('.btn-contact'); await pg.waitForTimeout(400);
  const rowBoxes = await pg.evaluate(() => [...document.querySelectorAll('#contact-sheet .channel')].map((a) => { const r = a.getBoundingClientRect(); return { name: a.querySelector('.cname').textContent, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), inViewport: r.bottom <= innerHeight }; }));
  out.sheet.rowsAfterOneTap = rowBoxes;
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  await pg.click('[data-open-menu]'); await pg.waitForTimeout(200);
  out.menu = await pg.evaluate(() => ({ open: document.getElementById('site-menu').open, focused: document.activeElement.textContent.trim() }));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  out.menu.focusReturnedToMenuButton = await pg.evaluate(() => document.activeElement === document.querySelector('[data-open-menu]'));
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
