import { readdirSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const pwPath = (() => { const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx'); for (const d of readdirSync(base)) { const p = join(base, d, 'node_modules', 'playwright'); const pj = join(p, 'package.json'); if (existsSync(pj) && JSON.parse(readFileSync(pj, 'utf8')).version === '1.66.0') return p; } throw new Error('pw 1.66.0 missing'); })();
const pw = await import(pathToFileURL(join(pwPath, 'index.mjs')).href); const { chromium } = pw.default ?? pw;
const [HOME, PORT, OUT, JSONOUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(); const out = { playwright: '1.66.0', browser: browser.version(), when: new Date().toISOString(), home: HOME, portfolio: PORT };
const r2 = (n) => Math.round(n * 100) / 100;
// ---- viewer
out.viewer = {};
for (const [w, h] of [[390, 844], [844, 390], [375, 667], [320, 568]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(HOME + 'viewer-caption.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const m = await p.evaluate(() => {
    const B = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const q = (s) => document.querySelector(s);
    const R = q('.r'), cap = q('.v-cap-text'), cr = q('.v-credit'), tag = q('.v-credit .ph'), ct = q('.v-ct'), more = q('.v-more'), next = q('.v-next'), prev = q('.v-prev');
    const rng = document.createRange(); rng.selectNodeContents(more); const lab = B(rng);
    const rc = document.createRange(); rc.selectNodeContents(cap); const capRects = [...rc.getClientRects()].map(x => ({ x: x.left, r: x.right, y: x.top, b: x.bottom }));
    const rct = document.createRange(); rct.selectNodeContents(ct); const ctText = B(rct);
    const cs = getComputedStyle(R); const Rb = B(R); const innerR = Rb.r - parseFloat(cs.paddingRight);
    const capB = B(cap); const capContentR = capB.r - parseFloat(getComputedStyle(cap).paddingRight);
    const capVisibleTextR = Math.max(...capRects.filter(x => x.b <= capB.b + 0.5).map(x => x.r));
    const ns = getComputedStyle(next); const ring = parseFloat(ns.outlineWidth) || 0;
    return { R: Rb, Rcss: { overflow: cs.overflow }, caption: capB, captionLines: Math.round(capB.h / 20.3), captionContentRight: capContentR, captionVisibleTextRight: capVisibleTextR,
      credit: B(cr), tag: { ...B(tag), scrollW: tag.scrollWidth, clientW: tag.clientWidth, text: tag.textContent, flex: getComputedStyle(tag).flexShrink }, creditText: { ...B(ct), textRight: ctText.r, ellipsised: ct.scrollWidth > ct.clientWidth },
      more: B(more), moreLabel: lab, next: B(next), prev: B(prev), innerRight: innerR };
  });
  m.moreToNextGap = r2(m.next.y - m.more.b);
  m.moreInsideR = m.more.y >= m.R.y - 0.01 && m.more.b <= m.R.b + 0.01 && m.more.x >= m.R.x && m.more.r <= m.R.r;
  m.labelCentreMinusCredit = r2((m.moreLabel.y + m.moreLabel.b) / 2 - (m.credit.y + m.credit.b) / 2);
  m.labelCentreMinusCreditTextCentre = r2((m.moreLabel.y + m.moreLabel.b) / 2 - (m.creditText.y + m.creditText.b) / 2);
  m.creditContentClearOfMore = r2(m.more.x - (m.credit.r - 72)); m.creditTextGapToMore = r2(m.more.x - m.creditText.r);
  m.captionTextGapToMore = r2(m.more.x - m.captionVisibleTextRight);
  m.captionBottomVsMoreTop = r2(m.caption.b - m.more.y);
  // focus Next via keyboard
  await p.keyboard.press('Tab'); let guard = 0; while (guard++ < 10 && !(await p.evaluate(() => document.activeElement?.classList.contains('v-next')))) await p.keyboard.press('Tab');
  m.nextFocused = await p.evaluate(() => { const n = document.activeElement; const s = getComputedStyle(n); return { cls: n.className, fv: n.matches(':focus-visible'), ow: s.outlineWidth, oo: s.outlineOffset, os: s.outlineStyle }; });
  const ringOut = parseFloat(m.nextFocused.ow) + parseFloat(m.nextFocused.oo);
  m.nextRingTop = r2(m.next.y - ringOut); m.ringToMoreClear = r2(m.nextRingTop - m.more.b);
  const clip = { x: Math.max(0, m.more.x - 60), y: m.R.y - 4, width: Math.min(w - Math.max(0, m.more.x - 60), 200), height: (m.next.b - m.R.y) + 8 };
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-next-focus-crop.png`), clip });
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-next-focus.png`) });
  // focus More
  await p.focus('.v-more'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  m.moreFocusVisible = await p.evaluate(() => document.activeElement.classList.contains('v-more') && document.activeElement.matches(':focus-visible'));
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-more-focus-crop.png`), clip });
  await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement.blur());
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}.png`) });
  // open
  await p.click('.v-more'); m.open = await p.evaluate(() => ({ expanded: document.querySelector('.v-more').getAttribute('aria-expanded'), label: document.querySelector('.v-more').textContent, focus: document.activeElement.className, Rh: document.querySelector('.r').getBoundingClientRect().height }));
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-open.png`) });
  m.overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  out.viewer[`${w}x${h}`] = m; await ctx.close();
}
// ---- hero
out.hero = {};
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(HOME + 'home-hero-first.html', { waitUntil: 'networkidle' });
  out.hero[`${w}x${h}`] = await p.evaluate(() => { const m = document.querySelector('.hero-print .mat'); const b = m.getBoundingClientRect(); return { matW: b.width, matH: b.height, shadow: getComputedStyle(m).boxShadow, formula: [b.width / 106, b.height / 106].map(v => Math.round(v * 100) / 100) }; });
  await ctx.close();
}
// ---- chapter bar
out.chapterBar = {};
for (const w of [390, 1440]) {
  const h = w === 390 ? 844 : 900; const res = {};
  for (const rm of ['reduce', 'no-preference']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: rm }); const p = await ctx.newPage();
    await p.goto(HOME + 'chapter-bar.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    res['jump_' + rm] = {};
    for (const id of ['chip-3', 'chip-5', 'chip-2', 'chip-6']) {
      await p.click('#' + id); await p.waitForTimeout(rm === 'reduce' ? 300 : 1500);
      res['jump_' + rm][id] = await p.evaluate((id) => { const a = document.getElementById(id); const hd = document.querySelector(a.getAttribute('href')); return { headingTop: Math.round(hd.getBoundingClientRect().top * 100) / 100, focused: document.activeElement === hd, barBottom: document.querySelector('.chapter-bar').getBoundingClientRect().bottom, rootSP: getComputedStyle(document.documentElement).scrollPaddingTop, smt: getComputedStyle(hd).scrollMarginTop }; }, id);
    }
    if (rm === 'reduce') await p.screenshot({ path: join(OUT, `rev-chipbar-jump-${w}.png`) });
    await ctx.close();
  }
  // native fragment navigation (no script involvement)
  { const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await p.goto(HOME + 'chapter-bar.html#chapter-pheras', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    res.nativeFragment = await p.evaluate(() => document.getElementById('chapter-pheras').getBoundingClientRect().top); await ctx.close(); }
  // focus ring
  { const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await p.goto(HOME + 'chapter-bar.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    res.bar = await p.evaluate(() => { const n = document.querySelector('.chapter-bar'), u = document.querySelector('.chips'); const s = getComputedStyle(n); return { nav: n.getBoundingClientRect().toJSON(), scroller: u.getBoundingClientRect().toJSON(), borderBottom: s.borderBottomWidth, boxShadow: s.boxShadow, liDisplay: getComputedStyle(document.querySelector('.chips li')).display, liAlign: getComputedStyle(document.querySelector('.chips li')).alignItems }; });
    for (const id of ['chip-1', 'chip-3']) {
      await p.evaluate((id) => { document.getElementById(id).scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, id);
      await p.focus('#' + id); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
      const f = await p.evaluate((id) => { const a = document.getElementById(id); const s = getComputedStyle(a); const b = a.getBoundingClientRect(); const u = document.querySelector('.chips').getBoundingClientRect(); const ro = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset); const rng = document.createRange(); rng.selectNodeContents(a); const lines = [...rng.getClientRects()].map(r => Math.round(r.top)); return { active: document.activeElement === a, fv: a.matches(':focus-visible'), chip: b.toJSON(), lines: new Set(lines).size, ringTop: b.top - ro, ringBottom: b.bottom + ro, scrollerTop: u.top, scrollerBottom: u.bottom, ringInside: (b.bottom + ro) <= u.bottom + 0.01 && (b.top - ro) >= u.top - 0.01, outline: s.outlineWidth + ' ' + s.outlineOffset, fontSize: s.fontSize }; }, id);
      res['focus_' + id] = f;
      const nb = res.bar.nav; await p.screenshot({ path: join(OUT, `rev-chipbar-focus-${id}-${w}.png`), clip: { x: 0, y: Math.max(0, nb.top - 8), width: w, height: nb.height + 16 } });
    }
    // sticky end
    const end = await p.evaluate(() => document.querySelector('.story-body').getBoundingClientRect().bottom + scrollY);
    await p.evaluate((e) => window.scrollTo(0, e - 140), end); await p.waitForTimeout(200);
    res.stickyEndA = await p.evaluate(() => ({ bar: document.querySelector('.chapter-bar').getBoundingClientRect().toJSON(), bodyBottom: document.querySelector('.story-body').getBoundingClientRect().bottom, afterTop: document.querySelector('[data-after-story]').getBoundingClientRect().top }));
    await p.screenshot({ path: join(OUT, `rev-chipbar-sticky-end-${w}.png`) });
    await p.evaluate((e) => window.scrollTo(0, e - 300), end); await p.waitForTimeout(200);
    res.stickyBefore = await p.evaluate(() => ({ bar: document.querySelector('.chapter-bar').getBoundingClientRect().toJSON(), bodyBottom: document.querySelector('.story-body').getBoundingClientRect().bottom }));
    res.overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await ctx.close(); }
  out.chapterBar[w] = res;
}
// ---- triptych
out.triptych = {};
for (const w of [390, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
  await p.goto(PORT + 's-story-media.html', { waitUntil: 'networkidle' });
  const n = await p.locator('.sm-n3').count(); out.triptych[w] = { count: n };
  if (n) { const el = p.locator('.sm-n3').first(); await el.scrollIntoViewIfNeeded();
    out.triptych[w].prints = await el.evaluate((s) => [...s.querySelectorAll('img')].map(i => { const b = i.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; }));
    await el.screenshot({ path: join(OUT, `rev-triptych-${w}.png`) }); }
  await ctx.close();
}
// overflow at 320/375 for specimens
out.overflow = {};
for (const w of [320, 375]) for (const pg of ['viewer-caption.html', 'chapter-bar.html']) { const ctx = await browser.newContext({ viewport: { width: w, height: 700 } }); const p = await ctx.newPage(); await p.goto(HOME + pg, { waitUntil: 'networkidle' }); out.overflow[`${pg}@${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); await ctx.close(); }
await browser.close();
writeFileSync(JSONOUT, JSON.stringify(out, null, 1)); console.log('done');
