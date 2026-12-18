// measure.mjs - designer's working measurements for S2-014 (not review evidence; reviewers measure themselves).
// Needs serve.mjs on 127.0.0.1:4185 and Playwright 1.66.0 in the npx cache (tools/pw.mjs).
//   node design/prototypes/ui-portfolio/tools/measure.mjs > design/prototypes/ui-portfolio/screenshots/measure.json
import { PW, BASE } from './pw.mjs';
const PAGES = ['index', 'work', 'work-list', 'work-empty', 'collection', 'project', 'project-2ch', 'project-12ch', 'films', 'film-states', 's-work-index', 's-collection-projects', 's-films-index', 's-text-block', 's-story-media', 's-gallery-grid', 's-film-feature', 's-project-credits', 's-project-next'].map((p) => p + '.html');
const W9 = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
const out = { base: BASE, when: new Date().toISOString(), playwright: '1.66.0 chromium (desktop emulation)', overflow: { checks: 0, failures: [] }, type: {}, targets: {}, chipBar: {}, contact: {}, viewer: {}, weight: {}, lcp: {}, tab: {}, film: {} };
const b = await PW.chromium.launch();
const ctxp = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }); return [c, await c.newPage()]; };
const load = async (pg, url) => { await pg.goto(BASE + url, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready); };

// 1. horizontal overflow, 19 pages x 9 widths
for (const p of PAGES) for (const w of W9) {
  const [c, pg] = await ctxp(w, 900); await load(pg, p);
  const r = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  out.overflow.checks++; if (r.sw > r.cw) out.overflow.failures.push({ p, w, ...r });
  await c.close();
}
// 2. type sizes and target sizes at 320 / 390 / 1440 on the four templates
for (const p of ['work.html', 'collection.html', 'project.html', 'films.html']) for (const w of [320, 390, 1440]) {
  const [c, pg] = await ctxp(w, 900); await load(pg, p);
  out.type[`${p}@${w}`] = await pg.evaluate(() => {
    let minRead = 99, minAny = 99; const bad = [];
    document.querySelectorAll('main p, main dd, main li, main h1, main h2, main h3, main span, main a').forEach((e) => {
      if (!e.offsetParent || e.closest('.vh, .spec-tag, [aria-hidden="true"]')) return;
      const direct = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!direct) return;
      const fs = parseFloat(getComputedStyle(e).fontSize);
      if (e.closest('.ph')) return;                                  // type.tag 12 is the only sanctioned size below 14
      minAny = Math.min(minAny, fs);
      if (e.matches('.tb-body p, .cap, .sm-label .cap, .t-body-l, .ff-text .cap')) minRead = Math.min(minRead, fs);
      if (fs < 14) bad.push(e.className || e.tagName);
    });
    return { minReadingPx: minRead, minSecondaryPx: minAny, below14: bad.slice(0, 5) };
  });
  out.targets[`${p}@${w}`] = await pg.evaluate(() => {
    const small = [];
    document.querySelectorAll('main a, main button, header a, header button').forEach((e) => {
      if (!e.offsetParent || e.closest('.vh')) return; const r = e.getBoundingClientRect(); if (!r.width) return;
      const inline = getComputedStyle(e).display === 'inline' && e.closest('p');
      if ((r.height < 44 || r.width < 44) && !inline) small.push(`${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    return { under44: small.slice(0, 12), count: small.length };
  });
  await c.close();
}
// 3. chip bar (PD-015, UD-004 F1)
for (const p of ['project.html', 'project-2ch.html', 'project-12ch.html']) for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
  const [c, pg] = await ctxp(w, h); await load(pg, p);
  const pre = await pg.evaluate(() => { const bar = document.querySelector('[data-chapter-bar]'); return { inFlowHeight: bar.getBoundingClientRect().height, top: bar.getBoundingClientRect().top + scrollY }; });
  await pg.evaluate((t) => scrollTo(0, t + 500), pre.top);
  await pg.waitForTimeout(200);
  await pg.focus('#chip-2'); await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab');
  const m = await pg.evaluate(() => {
    const hd = document.querySelector('.site-header').getBoundingClientRect(), bar = document.querySelector('[data-chapter-bar]'), br = bar.getBoundingClientRect();
    const ul = bar.querySelector('.chips'), ur = ul.getBoundingClientRect(), a = document.activeElement, ar = a.getBoundingClientRect();
    const cs = getComputedStyle(a); const ring = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
    const chips = [...bar.querySelectorAll('a')].map((x) => x.getBoundingClientRect());
    const gaps = chips.slice(1).map((r, i) => Math.round(r.left - chips[i].right));
    return { header: [hd.top, hd.height], bar: [Math.round(br.top), Math.round(br.height)], headerPlusBarCoverPx: Math.round(br.bottom), focusedChip: a.id, chipBox: [Math.round(ar.left), Math.round(ar.top), Math.round(ar.width), Math.round(ar.height)],
      ringTop: Math.round(ar.top - ring), ringBottom: Math.round(ar.bottom + ring), scrollerTop: Math.round(ur.top), scrollerBottom: Math.round(ur.bottom),
      ringInsideScroller: ar.top - ring >= ur.top - 0.5 && ar.bottom + ring <= ur.bottom + 0.5, chipHeights: [...new Set(chips.map((r) => Math.round(r.height)))], minGap: Math.min(...gaps), chipCount: chips.length,
      maxChipWidth: Math.round(Math.max(...chips.map((r) => r.width))), barScrollWidth: ul.scrollWidth, barClientWidth: ul.clientWidth, docScrollWidth: document.documentElement.scrollWidth, viewport: innerWidth };
  });
  out.chipBar[`${p}@${w}x${h}`] = { inFlowHeight: pre.inFlowHeight, ...m };
  await c.close();
}
// chip jump: heading lands at 126 / 142 and receives focus; page scrollY unchanged by the bar's own scroll
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const [c, pg] = await ctxp(w, h, { reducedMotion: 'reduce' }); await load(pg, 'project.html');
  await pg.evaluate(() => scrollTo(0, 900)); await pg.waitForTimeout(150);
  await pg.click('#chip-5'); await pg.waitForTimeout(400);
  out.chipBar[`jump@${w}`] = await pg.evaluate(() => ({ focused: document.activeElement.id, headingTop: Math.round(document.activeElement.getBoundingClientRect().top), active: document.querySelector('[data-chapter-bar] [aria-current="true"]')?.textContent, hash: location.hash }));
  await c.close();
}
// 4. Contact <= 2 taps at 390 on every template
for (const p of ['work.html', 'collection.html', 'project.html', 'films.html']) {
  const [c, pg] = await ctxp(390, 844, { hasTouch: true, isMobile: true }); await load(pg, p);
  const btn = await pg.evaluate(() => { const r = document.querySelector('.btn-contact').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
  await pg.evaluate(() => scrollTo(0, 3000)); await pg.waitForTimeout(100);
  const stillVisible = await pg.evaluate(() => { const r = document.querySelector('.btn-contact').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  await pg.tap('.btn-contact'); await pg.waitForTimeout(400);
  const rows = await pg.evaluate(() => [...document.querySelectorAll('#contact-sheet .channel')].map((a) => { const r = a.getBoundingClientRect(); return [a.querySelector('.cname').textContent, Math.round(r.top), Math.round(r.height), r.bottom <= innerHeight]; }));
  const inline = await pg.evaluate(() => !!document.querySelector('main .cta-band .channel'));
  out.contact[p] = { contactButton: btn, visibleAfterScroll3000: stillVisible, tap1OpensSheet: rows.length === 4, tap2Rows: rows, inlineContactSection: inline };
  await c.close();
}
// 5. viewer geometry and behaviour at 390x844, 375x667, 320x568, 1440x900
for (const [w, h] of [[390, 844], [375, 667], [320, 568], [768, 1024], [1440, 900]]) {
  const [c, pg] = await ctxp(w, h); await load(pg, 'project.html');
  await pg.evaluate(() => document.querySelector('[data-vopen="g-reception"][data-index="2"]').scrollIntoView());
  await pg.click('[data-vopen="g-reception"][data-index="2"]'); await pg.waitForTimeout(400);
  const g = async () => pg.evaluate(() => { const V = document.querySelector('.viewer'); const box = (s) => { const r = V.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    return { focused: document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim(), counter: V.querySelector('.v-count').textContent, toolbar: box('.v-top'), photoArea: box('.v-photo'), caption: box('.v-cap'), nav: box('.v-nav') , prev: box('.v-prev'), next: box('.v-next'), play: box('.v-play'), zoom: box('.v-zoom'), close: box('.v-close'), capReserved: V.dataset.capR || null, capCap: V.dataset.capCap || null, tallestCaption: V.dataset.capTallest || null, collapsed: V.classList.contains('is-collapsed'), slideLive: V.querySelector('[data-vslide]').textContent, playName: (V.querySelector('.v-play').innerText.replace(/\s+/g, ' ').trim() + ' / name: ' + V.querySelector('.v-play').textContent.replace(/\s+/g, ' ').trim()) }; });
  const a = await g();
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(300); const b2 = await g();
  // step to the long-caption item (index 7): the photo area must keep its height
  for (let i = 0; i < 4; i++) { await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(260); }
  const long = await g();
  await pg.click('.v-play'); await pg.waitForTimeout(100); const playing = await pg.evaluate(() => ({ name: document.querySelector('.v-play').textContent.replace(/\s+/g, ' ').trim(), status: document.querySelector('[data-vstatus]').textContent, live: document.querySelector('[data-vslide]').getAttribute('aria-live') }));
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(300); const stepped = await pg.evaluate(() => ({ name: document.querySelector('.v-play').textContent.replace(/\s+/g, ' ').trim(), status: document.querySelector('[data-vstatus]').textContent, live: document.querySelector('[data-vslide]').getAttribute('aria-live'), slide: document.querySelector('[data-vslide]').textContent }));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  const ret = await pg.evaluate(() => ({ open: document.querySelector('.viewer').open, focus: document.activeElement.getAttribute('data-index') }));
  out.viewer[`${w}x${h}`] = { atOpen: a, afterArrowRight: { counter: b2.counter, photoArea: b2.photoArea }, longCaptionItem: { counter: long.counter, photoArea: long.photoArea, caption: long.caption, collapsed: long.collapsed }, photoAreaConstantAcrossSteps: a.photoArea[3] === b2.photoArea[3] && b2.photoArea[3] === long.photoArea[3], playPressed: playing, manualStepWhilePlaying: stepped, afterEscape: ret };
  await c.close();
}
// slideshow end state and swipe at 390
{
  const [c, pg] = await ctxp(390, 844, { hasTouch: true }); await load(pg, 'project.html?viewer=g-reception:13');
  await pg.waitForTimeout(500); await pg.click('.v-play');
  await pg.waitForTimeout(5600);
  out.viewer.slideshowEnd = await pg.evaluate(() => ({ counter: document.querySelector('.v-count').textContent, name: document.querySelector('.v-play').textContent.replace(/\s+/g, ' ').trim(), status: document.querySelector('[data-vstatus]').textContent, next: document.querySelector('.v-next').getAttribute('aria-disabled') }));
  await c.close();
}
// 6. page weight at load and LCP, 390x844 at DPR 1 and 2.75, cold cache, no scrolling
for (const dpr of [1, 2.75]) for (const p of ['work.html', 'collection.html', 'project.html', 'films.html']) {
  const [c, pg] = await ctxp(390, 844, { deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  const res = []; pg.on('response', async (r) => { try { const bd = await r.body(); res.push({ url: r.url().replace(BASE, ''), type: r.request().resourceType(), bytes: bd.length }); } catch {} });
  await pg.goto(BASE + p, { waitUntil: 'load' }); await pg.waitForTimeout(1500);
  const lcp = await pg.evaluate(() => new Promise((ok) => { let last = null; new PerformanceObserver((l) => { for (const e of l.getEntries()) last = e; }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => ok(last ? { tag: last.element && last.element.tagName, cls: last.element && String(last.element.className), url: (last.url || '').split('/').pop(), size: last.size, startTime: Math.round(last.startTime) } : null), 300); }));
  const sum = (f) => res.filter(f).reduce((s, r) => s + r.bytes, 0);
  out.weight[`${p}@dpr${dpr}`] = { totalBytes: sum(() => true), byType: { document: sum((r) => r.type === 'document'), stylesheet: sum((r) => r.type === 'stylesheet'), script: sum((r) => r.type === 'script'), font: sum((r) => r.type === 'font'), image: sum((r) => r.type === 'image') }, imageCount: res.filter((r) => r.type === 'image').length, images: res.filter((r) => r.type === 'image').map((r) => [r.url, r.bytes]) };
  out.lcp[`${p}@dpr${dpr}`] = lcp;
  await c.close();
}
// 7. Tab sequence (first 14 stops) on project.html at 390
{
  const [c, pg] = await ctxp(390, 844); await load(pg, 'project.html');
  const seq = [];
  for (let i = 0; i < 14; i++) { await pg.keyboard.press('Tab'); seq.push(await pg.evaluate(() => { const e = document.activeElement; return (e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 48); })); }
  out.tab['project.html@390'] = seq; await c.close();
}
// 8. film facade: tap -> loading -> playing, focus moves to Pause
{
  const [c, pg] = await ctxp(390, 844); await load(pg, 'films.html');
  await pg.focus('#fi-film0 [data-film-play]'); await pg.keyboard.press('Enter');
  const loading = await pg.evaluate(() => ({ state: document.querySelector('#fi-film0').dataset.state, label: document.querySelector('#fi-film0 [data-pill-label]').textContent, disabled: document.querySelector('#fi-film0 [data-film-play]').getAttribute('aria-disabled') }));
  await pg.waitForTimeout(1500);
  const playing = await pg.evaluate(() => ({ state: document.querySelector('#fi-film0').dataset.state, focus: document.activeElement.getAttribute('aria-label') }));
  out.film['films.html@390'] = { loading, playing, autoplayElements: await pg.evaluate(() => document.querySelectorAll('video[autoplay], iframe').length) };
  await c.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
