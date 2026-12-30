// s2-024-measure.mjs - designer's working measurements for the ds-v1.4 / ui-home v1.4 patch (S2-024; REV-S2-022-01,
// REV-S2-014-01). Not review evidence: reviewers measure themselves. Needs Playwright 1.66.0 from the npx cache
// (`npx -y playwright@1.66.0 --version`; or set PW_MODULE to the playwright package folder) and both prototype servers:
//   node design/prototypes/ui-home/serve.mjs 4177
//   node design/prototypes/ui-portfolio/serve.mjs 4185
//   node design/prototypes/ui-home/tools/s2-024-measure.mjs [homeBase] [portfolioBase] [outDir] > screenshots/s2-024-measure.json
// Measures: viewer-caption.html boxes at 390x844, 844x390, 375x667, 320x568 (More / Next gap, label vs credit-row centre,
// tag never ellipsised, text end vs More, Next focus ring vs More); hero print shadow at 1024 / 1440 / 1920; chapter-bar.html
// jump landing, ring bottom vs scroller bottom (1-line and 2-line chip) and the sticky end at 390 and 1440; the ui-portfolio
// triptych at 390 and 768; horizontal overflow at 320 / 375 on the two specimens. Captures go to <outDir>/s2-024-*.png.
import { readdirSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const pwPath = (() => { if (process.env.PW_MODULE) return process.env.PW_MODULE; const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx'); for (const d of existsSync(base) ? readdirSync(base) : []) { const p = join(base, d, 'node_modules', 'playwright'); const pj = join(p, 'package.json'); if (existsSync(pj) && JSON.parse(readFileSync(pj, 'utf8')).version === '1.66.0') return p; } throw new Error('playwright 1.66.0 not found: set PW_MODULE'); })();
const pw = await import(pathToFileURL(join(pwPath, 'index.mjs')).href);
const { chromium } = pw.default ?? pw;
const HOME = process.argv[2] || 'http://127.0.0.1:4177/';
const PORT = process.argv[3] || 'http://127.0.0.1:4185/';
const OUT = process.argv[4] || join(fileURLToPath(new URL('..', import.meta.url)), 'screenshots');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const out = { home: HOME, portfolio: PORT, when: new Date().toISOString(), playwright: '1.66.0', browser: browser.version() };
const r1 = (n) => Math.round(n * 10) / 10;
const box = (b) => ({ x: r1(b.left), y: r1(b.top), r: r1(b.right), b: r1(b.bottom), w: r1(b.width), h: r1(b.height) });

// 1. viewer caption specimen
out.viewer = {};
for (const [w, h] of [[390, 844], [844, 390], [375, 667], [320, 568]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(HOME + 'viewer-caption.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const m = await p.evaluate(() => {
    const r1 = (n) => Math.round(n * 10) / 10; const box = (b) => ({ x: r1(b.left), y: r1(b.top), r: r1(b.right), b: r1(b.bottom), w: r1(b.width), h: r1(b.height) });
    const q = (s) => document.querySelector(s);
    const R = q('.r').getBoundingClientRect(), cap = q('.v-cap-text'), cr = q('.v-credit'), ph = q('.v-credit .ph'), ct = q('.v-ct'), more = q('.v-more'), next = q('.v-next'), photo = q('.v-photo');
    const rng = document.createRange(); rng.selectNodeContents(cap); const capLines = [...rng.getClientRects()];
    const lineTops = [...new Set(capLines.map((l) => Math.round(l.top)))];
    const capTextRight = Math.max(...capLines.map((l) => l.right));
    const rl = document.createRange(); rl.selectNodeContents(more); const lab = rl.getBoundingClientRect();
    const ctr = document.createRange(); ctr.selectNodeContents(ct); const ctText = ctr.getBoundingClientRect();
    const Mb = more.getBoundingClientRect(), Nb = next.getBoundingClientRect(), Cb = cr.getBoundingClientRect(), Pb = ph.getBoundingClientRect();
    const capBox = cap.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(cap).lineHeight);
    return {
      R: box(R), photo: box(photo.getBoundingClientRect()),
      caption: { box: box(capBox), visibleLines: Math.round(capBox.height / lh), lineHeight: lh, contentRight: r1(capBox.right - parseFloat(getComputedStyle(cap).paddingRight)) },
      captionLine2End: lineTops.length ? r1(capBox.top + Math.min(2, Math.round(capBox.height / lh)) * lh) : null,
      creditRow: box(Cb), creditRowCentreY: r1((Cb.top + Cb.bottom) / 2),
      creditTextVisibleRight: r1(Math.min(ctText.right, ct.getBoundingClientRect().right)), creditEllipsised: ct.scrollWidth > ct.clientWidth,
      tag: { box: box(Pb), text: ph.textContent, ellipsised: ph.scrollWidth > ph.clientWidth, insideR: Pb.top >= R.top && Pb.bottom <= R.bottom && Pb.right <= R.right },
      more: { box: box(Mb), insideR: Mb.top >= R.top && Mb.bottom <= R.bottom && Mb.left >= R.left && Mb.right <= R.right, inkBelowInR: r1(R.bottom - Mb.bottom), label: box(lab), labelCentreY: r1((lab.top + lab.bottom) / 2), aria: { expanded: more.getAttribute('aria-expanded'), controls: more.getAttribute('aria-controls') } },
      labelCentreMinusCreditCentre: r1((lab.top + lab.bottom) / 2 - (Cb.top + Cb.bottom) / 2),
      next: box(Nb), moreToNextGap: r1(Nb.top - Mb.bottom), horizontalOverlapMoreNext: r1(Math.max(0, Math.min(Mb.right, Nb.right) - Math.max(Mb.left, Nb.left))),
      textEndsBeforeMore: { creditRowContentRight: r1(Cb.right - parseFloat(getComputedStyle(cr).paddingRight)), captionContentRight: r1(capBox.right - parseFloat(getComputedStyle(cap).paddingRight)), moreLeft: r1(Mb.left), innerRight: r1(R.right - parseFloat(getComputedStyle(q('.r')).paddingRight)) },
      overflowX: document.documentElement.scrollWidth - innerWidth
    };
  });
  // Next focus ring (keyboard): Tab from More
  await p.focus('.v-prev'); await p.keyboard.press('Tab');   // Next focus ring (keyboard): Tab from Prev
  m.nextFocus = await p.evaluate(() => { const n = document.activeElement, cs = getComputedStyle(n), b = n.getBoundingClientRect(), M = document.querySelector('.v-more').getBoundingClientRect(); const reach = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset); return { active: n.className, focusVisible: n.matches(':focus-visible'), outline: `${cs.outlineWidth} ${cs.outlineStyle} offset ${cs.outlineOffset}`, ringTop: Math.round((b.top - reach) * 10) / 10, moreBottom: Math.round(M.bottom * 10) / 10, ringToMoreClear: Math.round((b.top - reach - M.bottom) * 10) / 10 }; });
  await p.screenshot({ path: join(OUT, `s2-024-viewer-caption-${w}x${h}-next-focus-chromium.png`) });
  const R = m.R; const clip = { x: 0, y: Math.max(0, R.y - 8), width: w, height: Math.min(h - Math.max(0, R.y - 8), R.h + 56 + 16) };
  await p.screenshot({ path: join(OUT, `s2-024-viewer-caption-${w}x${h}-more-next-crop-chromium.png`), clip });
  await p.evaluate(() => document.activeElement.blur());
  await p.screenshot({ path: join(OUT, `s2-024-viewer-caption-${w}x${h}-chromium.png`) });
  // More focus (inset ring) and open state
  await p.focus('.v-prev'); await p.keyboard.press('Shift+Tab');   // More focus: Shift+Tab from Prev
  m.moreFocus = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { active: a.className, focusVisible: a.matches(':focus-visible'), outline: `${cs.outlineWidth} ${cs.outlineStyle} offset ${cs.outlineOffset}` }; });
  await p.screenshot({ path: join(OUT, `s2-024-viewer-caption-${w}x${h}-more-focus-chromium.png`) });
  await p.keyboard.press('Enter');
  m.open = await p.evaluate(() => { const a = document.activeElement; return { focusStays: a.classList.contains('v-more'), label: a.textContent, expanded: a.getAttribute('aria-expanded') }; });
  await ctx.close();
  out.viewer[`${w}x${h}`] = m;
}

// 2. hero print shadow >= 1024 (DEF-S2-022-03 constant rule)
out.hero = {};
const tokens = JSON.parse(readFileSync(join(fileURLToPath(new URL('../../../design-system/tokens.json', import.meta.url))), 'utf8'));
out.hero.token = tokens.elevation['print.hero.lg']?.$value ?? null;
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(HOME + 'home-hero-first.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => { const b = document.querySelector('[data-banner]'); if (b) b.remove(); document.documentElement.style.setProperty('--banner-h', '0px'); }); await p.waitForTimeout(200);
  out.hero[`${w}x${h}`] = await p.evaluate(() => { const m = document.querySelector('.hero-print .mat'); const b = m.getBoundingClientRect(); const v = getComputedStyle(document.documentElement).getPropertyValue('--elevation-print-hero-lg').trim(); return { mat: { w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 }, shadow: getComputedStyle(m).boxShadow, cssVar: v, formula: { ox: Math.round(b.width / 106 * 100) / 100, oy: Math.round(b.height / 106 * 100) / 100 } }; });
  await ctx.close();
}

// 3. chapter-bar specimen
out.chapterBar = {};
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const res = {};
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(HOME + 'chapter-bar.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  res.bar = await p.evaluate(() => { const n = document.querySelector('.chapter-bar'), u = n.querySelector('.chips'), cs = getComputedStyle(n); return { barH: n.getBoundingClientRect().height, borderBottom: cs.borderBottomWidth, boxShadow: cs.boxShadow, scrollerH: u.getBoundingClientRect().height, scrollerClientH: u.clientHeight, liDisplay: getComputedStyle(u.querySelector('li')).display + ' / ' + getComputedStyle(u.querySelector('li')).alignItems, headingScrollMarginTop: getComputedStyle(document.querySelector('.chapter h2')).scrollMarginTop, rootScrollPaddingTop: getComputedStyle(document.documentElement).scrollPaddingTop }; });
  // ring bottom vs scroller bottom: 1-line chip (chip-1) and 2-line chip (chip-3), keyboard focus
  for (const id of ['chip-1', 'chip-3']) {
    const prev = id === 'chip-1' ? '.btn-menu' : '#chip-2';
    await p.evaluate(() => window.scrollTo(0, document.getElementById('chapter-mehendi').getBoundingClientRect().top + scrollY - 400)); await p.waitForTimeout(50);   // bar stuck under the header
    if (w >= 1024 && id === 'chip-1') { await p.evaluate(() => document.querySelector('.btn-contact').focus({ preventScroll: true })); } else { await p.evaluate((s) => document.querySelector(s).focus({ preventScroll: true }), prev); }
    let guard = 0; do { await p.keyboard.press('Tab'); guard++; } while (guard < 6 && await p.evaluate((i) => document.activeElement.id !== i, id));
    res[id] = await p.evaluate((i) => { const a = document.getElementById(i), u = a.closest('.chips'), cs = getComputedStyle(a), b = a.getBoundingClientRect(), U = u.getBoundingClientRect(); const reach = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset); const lh = parseFloat(cs.lineHeight); const rg = document.createRange(); rg.selectNodeContents(a); const lines = new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size; return { active: document.activeElement.id, focusVisible: a.matches(':focus-visible'), lines, chip: { y: Math.round(b.top * 10) / 10, b: Math.round(b.bottom * 10) / 10, w: Math.round(b.width * 10) / 10 }, ringTop: Math.round((b.top - reach) * 10) / 10, ringBottom: Math.round((b.bottom + reach) * 10) / 10, scrollerTop: Math.round(U.top * 10) / 10, scrollerBottom: Math.round(U.bottom * 10) / 10, ringWhole: b.bottom + reach <= U.bottom + 0.01 && b.top - reach >= U.top - 0.01 }; }, id);
    await p.screenshot({ path: join(OUT, `s2-024-chipbar-focus-${id === 'chip-1' ? '1line' : '2line'}-${w}-chromium.png`), clip: { x: 0, y: 0, width: Math.min(w, 760), height: Math.min(h, 200) } });
  }
  // jump landing (reduced motion = auto scroll, deterministic)
  res.jump = {};
  for (const id of ['chip-4', 'chip-3', 'chip-6']) {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(50);
    await p.click('#' + id); await p.waitForTimeout(250);
    res.jump[id] = await p.evaluate((i) => { const a = document.getElementById(i), hId = a.getAttribute('href').slice(1), hd = document.getElementById(hId); const bar = document.querySelector('.chapter-bar').getBoundingClientRect(); return { heading: hId, headingTop: Math.round(hd.getBoundingClientRect().top * 10) / 10, barBottom: Math.round(bar.bottom * 10) / 10, focusOnHeading: document.activeElement === hd, scrollY: Math.round(scrollY) }; }, id);
  }
  await p.click('#chip-4'); await p.waitForTimeout(250);
  await p.screenshot({ path: join(OUT, `s2-024-chipbar-jump-${w}-chromium.png`) });
  // smooth jump (motion on) for the same chip
  const ctx2 = await browser.newContext({ viewport: { width: w, height: h } }); const p2 = await ctx2.newPage();
  await p2.goto(HOME + 'chapter-bar.html', { waitUntil: 'networkidle' }); await p2.evaluate(() => document.fonts.ready);
  await p2.click('#chip-4'); await p2.waitForTimeout(1500);
  res.jumpSmooth = await p2.evaluate(() => Math.round(document.getElementById('chapter-baraat').getBoundingClientRect().top * 10) / 10);
  await ctx2.close();
  // sticky end (OQ-7): scroll so the after-story section is in view
  await p.evaluate(() => { const a = document.querySelector('[data-after-story]'); window.scrollTo(0, a.getBoundingClientRect().top + scrollY - 40); }); await p.waitForTimeout(100);   // story-body ends 40 px from the top, above the header bottom
  res.stickyEnd = await p.evaluate(() => { const bar = document.querySelector('.chapter-bar').getBoundingClientRect(), body = document.querySelector('.story-body').getBoundingClientRect(), hdr = document.querySelector('.site-header').getBoundingClientRect(), after = document.querySelector('[data-after-story]').getBoundingClientRect(); return { barTop: Math.round(bar.top * 10) / 10, barBottom: Math.round(bar.bottom * 10) / 10, storyBodyBottom: Math.round(body.bottom * 10) / 10, headerBottom: Math.round(hdr.bottom * 10) / 10, afterStoryTop: Math.round(after.top * 10) / 10, barScrolledAway: bar.bottom <= body.bottom + 0.5 && bar.top < hdr.bottom, barOverlapsAfterStory: bar.bottom > after.top + 0.5 }; });
  await p.screenshot({ path: join(OUT, `s2-024-chipbar-sticky-end-${w}-chromium.png`) });
  res.overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await ctx.close();
  out.chapterBar[w] = res;
}

// 4. ui-portfolio triptych (CR-4) at 390 and 768
out.triptych = {};
for (const [w, h] of [[390, 844], [768, 1024]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(PORT + 's-story-media.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const el = await p.$('.sm-n3'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  out.triptych[w] = await p.evaluate(() => [...document.querySelectorAll('.sm-n3 .sm-prints > *')].map((f) => { const b = f.getBoundingClientRect(), i = f.querySelector('img').getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), imgW: Math.round(i.width), imgH: Math.round(i.height) }; }));
  await el.screenshot({ path: join(OUT, `s2-024-triptych-${w}-chromium.png`) });
  await ctx.close();
}

// 5. horizontal overflow at 320 and 375 on both specimens
out.overflow = {};
for (const page of ['viewer-caption.html', 'chapter-bar.html']) for (const [w, h] of [[320, 568], [375, 667]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(HOME + page, { waitUntil: 'networkidle' });
  out.overflow[`${page}@${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 1));
