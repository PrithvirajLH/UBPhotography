// structure.mjs - S2-019 (ui-home-v1.1) structural checks and section captures, for before/after comparison.
// Designer's working tool (the reviewer re-runs it from the artifact_version under review). Needs the prototype server and
// Playwright 1.66.0 from the npx cache (`npx -y playwright@1.66.0 --version`), or PW_MODULE=<playwright package folder>.
//   node design/prototypes/ui-home/tools/structure.mjs <baseUrl> <prefix> > out.json
// Writes PNGs to screenshots/<prefix>-*.png (git-ignored) and prints JSON:
//   headings  - DOM heading list (h1-h3 in order, dialogs excluded) per page
//   filing    - every image and link inside a teaser, with the heading it falls under in DOM order
//   visual    - page-y boxes of each teaser's print, room label, H2, body and CTA at 390 and 1440 (visual order)
//   names     - accessible name of every featured card link (Chromium accessibility tree via ariaSnapshot)
//   credits   - whether each card credit sits outside the link and below the print (390 and 1440)
//   tab       - every Tab stop on the home page at 390 and 1440 (focus map), plus the focused skip-link box
//   sheet     - G-12 tap check: Contact box and the four sheet rows after one tap (390x844, 320x568)
//   footer    - footer nav items at 320/390/1440: label line count and the Draft tag position
//   images    - photographs used on each home composition and any repeats
//   counters  - signature specimens: frame number in the wall label vs the rail counter
import { existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const findPw = () => {
  if (process.env.PW_MODULE) return process.env.PW_MODULE;
  const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  for (const d of existsSync(base) ? readdirSync(base) : []) {
    const p = join(base, d, 'node_modules', 'playwright');
    if (existsSync(join(p, 'package.json'))) return p;
  }
  throw new Error('playwright not found: run `npx -y playwright@1.66.0 --version` once, or set PW_MODULE');
};
const PW = await import(pathToFileURL(join(findPw(), 'index.mjs')).href);
const BASE = process.argv[2] || 'http://127.0.0.1:4175/';
const PREFIX = process.argv[3] || 'v11';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
mkdirSync(OUT, { recursive: true });
const browser = await PW.chromium.launch();
const PAGES = ['index.html', 'home-zero-testimonials.html', 'home-hero-first.html', 's-hero.html', 's-signature.html', 's-featured.html', 's-collections.html', 's-teaser.html', 's-contact-cta.html', 's-testimonials.html', 'chapter-bar.html', 'inquiry-form.html'];
const HOMES = ['index.html', 'home-zero-testimonials.html', 'home-hero-first.html'];
const out = { base: BASE, prefix: PREFIX, when: new Date().toISOString(), headings: {}, filing: {}, visual: {}, names: {}, credits: {}, tab: {}, sheet: {}, footer: {}, images: {}, counters: {}, overflow: [] };

async function open(url, w, h, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...extra });
  const pg = await ctx.newPage();
  await pg.goto(BASE + url, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.complete || i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, 3000))]));
  await pg.waitForTimeout(250);
  return { ctx, pg };
}

for (const p of PAGES) for (const w of [390, 1440]) {
  const { ctx, pg } = await open(p + '?eager=1', w, w === 390 ? 844 : 900);
  const tag = p.replace('.html', '');
  await pg.screenshot({ path: join(OUT, `${PREFIX}-${tag}-${w}-full.png`), fullPage: true });
  const sel = 'header.site-header, main > section, main > header, footer.site-footer';
  const n = await pg.locator(sel).count();
  for (let i = 0; i < n; i++) {
    const loc = pg.locator(sel).nth(i);
    const id = await loc.evaluate((e, k) => `${String(k).padStart(2, '0')}-${e.id || e.className.split(' ')[0] || e.tagName.toLowerCase()}`, i);
    await loc.screenshot({ path: join(OUT, `${PREFIX}-${tag}-${w}-sec-${id}.png`) }).catch(() => {});
  }
  if (w === 390) {
    out.headings[p] = await pg.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((h) => !h.closest('dialog')).map((h) => `${h.tagName} ${h.textContent.trim().replace(/\s+/g, ' ')}`));
    out.filing[p] = await pg.evaluate(() => {
      const res = []; let cur = '(none)';
      const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_ELEMENT);
      for (let e = tw.currentNode; e; e = tw.nextNode()) {
        if (/^H[1-3]$/.test(e.tagName)) cur = `${e.tagName} ${e.textContent.trim().replace(/\s+/g, ' ')}`;
        else if (e.closest('.teaser') && (e.tagName === 'IMG' || e.tagName === 'A')) res.push(`#${e.closest('section').id} ${e.tagName === 'IMG' ? 'IMG ' + e.getAttribute('src').split('/').pop().replace(/-\d+\.jpg$/, '') : 'A "' + e.textContent.trim().replace(/\s+/g, ' ') + '"'} -> under ${cur}`);
      }
      return res;
    });
  }
  out.visual[`${p}@${w}`] = await pg.evaluate(() => [...document.querySelectorAll('.teaser')].map((s) => {
    const b = (q) => { const e = s.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)]; };
    const pr = b('.print'), h2 = b('h2');
    return { id: s.id, cls: s.className, print: pr, room: b('.room'), h2, body: b('.t-body > p'), cta: b('.t-body .link-view'), printFirstVisually: pr && h2 ? (pr[1] < h2[1] || pr[0] + pr[2] <= h2[0] || h2[0] + h2[2] <= pr[0]) : null };
  }));
  out.overflow.push({ page: p, width: w, scrollWidth: await pg.evaluate(() => document.documentElement.scrollWidth), overflow: await pg.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth) });
  await ctx.close();
}

// accessible names of the featured card links, and credit placement
for (const p of ['index.html', 'home-hero-first.html', 's-featured.html']) {
  for (const w of [390, 1440]) {
    const { ctx, pg } = await open(p + '?eager=1', w, 900);
    const cards = pg.locator('a.card');
    const k = await cards.count();
    if (w === 390) { out.names[p] = []; for (let i = 0; i < k; i++) out.names[p].push((await cards.nth(i).ariaSnapshot()).split('\n')[0]); }
    out.credits[`${p}@${w}`] = await pg.evaluate(() => [...document.querySelectorAll('a.card')].map((a) => {
      const item = a.parentElement; const cr = item.querySelector('.credit');
      const m = a.querySelector('.mat').getBoundingClientRect(); const c = cr ? cr.getBoundingClientRect() : null;
      return { creditInsideLink: !!a.querySelector('.credit'), creditVisible: !!c && c.height > 0 && getComputedStyle(cr).visibility !== 'hidden', creditBelowPrint: !!c && c.top >= m.bottom - 1, creditHorizontallyUnderPrint: !!c && c.left >= m.left - 1 && c.left < m.right };
    }));
    await ctx.close();
  }
}

// focus map: every Tab stop on home
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const { ctx, pg } = await open('index.html', w, h);
  const stops = [];
  for (let i = 0; i < 90; i++) {
    await pg.keyboard.press('Tab');
    const s = await pg.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; return `${a.tagName.toLowerCase()}${a.className ? '.' + String(a.className).split(' ')[0] : ''} "${(a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' ').slice(0, 60)}"`; });
    if (!s || (stops.length && s === stops[0])) break;
    stops.push(s);
  }
  out.tab[`index@${w}`] = stops;
  await pg.goto(BASE + 'index.html', { waitUntil: 'load' });
  await pg.keyboard.press('Tab');
  out.tab[`skip@${w}`] = await pg.evaluate(() => {
    const a = document.activeElement, r = a.getBoundingClientRect(), cs = getComputedStyle(a);
    const ban = document.querySelector('[data-banner]'), bb = ban ? ban.getBoundingClientRect() : null, hd = document.querySelector('.site-header').getBoundingClientRect();
    const ow = parseFloat(cs.outlineWidth), off = parseFloat(cs.outlineOffset);
    const ring = { top: r.top - off - ow, bottom: r.bottom + off + ow };
    return { focused: a.textContent.trim(), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], ringY: [ring.top, ring.bottom], banner: bb ? [bb.top, bb.bottom] : null, header: [hd.top, hd.bottom], outline: `${cs.outlineColor} ${cs.outlineWidth} offset ${cs.outlineOffset}`, headerBg: getComputedStyle(document.querySelector('.site-header')).backgroundColor, ringOnBanner: bb ? ring.top < bb.bottom : false, ringInsideHeader: ring.top >= hd.top && ring.bottom <= hd.bottom };
  });
  await pg.screenshot({ path: join(OUT, `${PREFIX}-skip-focus-${w}.png`), clip: { x: 0, y: 0, width: Math.min(w, 600), height: 140 } });
  await ctx.close();
}

// G-12 tap counts: Contact, then the four rows in view
for (const [w, h] of [[390, 844], [320, 568]]) {
  const { ctx, pg } = await open('index.html', w, h);
  const c = await pg.evaluate(() => { const r = document.querySelector('.btn-contact').getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; });
  await pg.click('.btn-contact'); await pg.waitForTimeout(450);
  out.sheet[`${w}x${h}`] = { contact: c, rowsAfterOneTap: await pg.evaluate(() => [...document.querySelectorAll('#contact-sheet .channel')].map((a) => { const r = a.getBoundingClientRect(); return { name: a.querySelector('.cname').textContent, y: [Math.round(r.top), Math.round(r.bottom)], inViewport: r.top >= 0 && r.bottom <= innerHeight }; })) };
  await ctx.close();
}

// footer nav: label lines and Draft tag placement
for (const w of [320, 390, 1440]) {
  const { ctx, pg } = await open('index.html', w, 844);
  await pg.locator('.foot-nav').screenshot({ path: join(OUT, `${PREFIX}-footnav-${w}.png`) });
  if (w === 390) out.footerNames = (await pg.locator('.foot-nav').ariaSnapshot()).split('\n').filter((l) => l.includes('link')).map((l) => l.trim());
  out.footer[w] = await pg.evaluate(() => [...document.querySelectorAll('.foot-nav a')].map((a) => {
    const r = a.getBoundingClientRect(); const t = a.querySelector('.ph');
    const rg = document.createRange(); const fl = a.querySelector('.fl');
    if (fl) rg.selectNodeContents(fl); else { rg.setStart(a, 0); rg.setEnd(a, t ? [...a.childNodes].indexOf(t) : a.childNodes.length); }
    const rects = [...rg.getClientRects()].filter((x) => x.width > 1);
    const lines = new Set(rects.map((x) => Math.round(x.top))).size;
    const tr = t ? t.getBoundingClientRect() : null; const last = rects.at(-1);
    return { text: a.textContent.trim().replace(/\s+/g, ' '), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], labelLines: lines,
      tag: tr ? { x: Math.round(tr.x), y: Math.round(tr.y), sameLineAsLabelEnd: !!last && Math.abs(tr.top + tr.height / 2 - (last.top + last.height / 2)) < last.height / 2, leftAlignedBelow: !!last && tr.top >= last.bottom - 1 && Math.abs(tr.left - r.left) <= 1 } : null };
  }));
  await ctx.close();
}

// photographs used per home composition (all frames of the Easel included) and repeats
for (const p of HOMES) {
  const { ctx, pg } = await open(p + '?eager=1', 390, 844);
  out.images[p] = await pg.evaluate(() => {
    const name = (u) => u.split('/').pop().replace(/(-4x5|-16x9|-21x9)?-\d+\.jpg$/, '');
    const seen = {};
    const add = (n, where) => { (seen[n] ??= []).push(where); };
    document.querySelectorAll('main img').forEach((i) => add(name(i.currentSrc || i.src), i.closest('section').id || i.closest('section').className.split(' ')[0]));
    document.querySelectorAll('[data-frames]').forEach((s) => JSON.parse(s.textContent).slice(1).forEach((f) => add(f.img, 'easel-frame-' + f.no)));
    return { photographs: Object.keys(seen).length, repeats: Object.fromEntries(Object.entries(seen).filter(([, v]) => v.length > 1)), all: seen };
  });
  await ctx.close();
}

// signature specimens: counter vs wall-label frame
{
  const { ctx, pg } = await open('s-signature.html', 390, 844);
  out.counters['s-signature.html'] = await pg.evaluate(() => [...document.querySelectorAll('[data-easel]')].map((s) => ({ id: s.getAttribute('aria-labelledby'), label: s.querySelector('[data-label] .no').textContent, counter: s.querySelector('.counter').textContent.trim(), prevDisabled: s.querySelector('[data-prev]').getAttribute('aria-disabled'), img: (s.querySelector('.easel-img').currentSrc || '').split('/').pop() })));
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
