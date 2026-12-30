// s2-026-measure.mjs - S2-026 evidence (ui-portfolio-v1.1): viewer film states (poster pill fit, playing, ended, error) at
// 320 x 568, 390 x 844, 844 x 390 and 1440 x 900; Next focus ring vs More (ui-portfolio viewer and the ui-home specimen);
// More placement; s-story-media narrowed label; films pill at 1024 x 768; collection 2-up / 4-up grid at 1024; overflow.
// Writes screenshots/s2-026-measure.json (tracked) and screenshots/s2-026-*.png (git-ignored working captures).
//   UB_BASE=http://127.0.0.1:<port>/ UB_HOME=http://127.0.0.1:<port>/ node design/prototypes/ui-portfolio/tools/s2-026-measure.mjs
// Playwright 1.66.0 from the npx cache (tools/pw.mjs). Prototype tool, not shipped.
import { PW, BASE } from './pw.mjs';
import { writeFileSync } from 'node:fs';
const HOME = process.env.UB_HOME || 'http://127.0.0.1:4175/';
const SIZES = [[320, 568], [390, 844], [844, 390], [1440, 900]];
const b = await PW.chromium.launch();
const out = { base: BASE, home: HOME, film: {}, pill: {}, ended: {}, error: {}, ring: {}, more: {}, layout844: {}, storyMedia: {}, films: {}, collection: {}, overflow: {} };
const r1 = (v) => Math.round(v * 10) / 10;
const page = async (w, h) => b.newPage({ viewport: { width: w, height: h } });

// ---- in-page helpers (stringified) ----
const geomFn = () => {
  const r1 = (v) => Math.round(v * 10) / 10;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r1(r.left), y: r1(r.top), r: r1(r.right), b: r1(r.bottom), w: r1(r.width), h: r1(r.height) }; };
  const name = (e) => e.getAttribute('aria-label') || e.textContent.trim().replace(/\s+/g, ' ');
  const V = document.querySelector('.viewer');
  const img = V.querySelector('.v-slide:last-child img');
  const pic = box(img), photo = box(V.querySelector('[data-vphoto]'));
  const targets = [...V.querySelectorAll('.v-top button, .v-nav button, .v-mid button, .v-mid input, .v-cap button')].filter((e) => e.offsetParent !== null && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0)
    .map((e) => ({ el: e.matches('.v-prev') ? 'Prev' : e.matches('.v-next') ? 'Next' : e.matches('.v-play') ? 'Slideshow' : e.matches('.v-zoom') ? 'Zoom' : e.matches('.v-close') ? 'Close' : e.matches('.v-more') ? 'More' : e.matches('input') ? 'Seek' : 'slot', name: name(e), disabled: e.getAttribute('aria-disabled') === 'true', pressed: e.getAttribute('aria-pressed'), valuetext: e.getAttribute('aria-valuetext'), box: box(e) }));
  const isect = (a, c) => a && c && a.x < c.r - 0.5 && a.r > c.x + 0.5 && a.y < c.b - 0.5 && a.b > c.y + 0.5;
  const cues = V.querySelector('[data-vcues]'), cueBox = getComputedStyle(cues).display === 'none' ? null : box(cues);
  const ferr = V.querySelector('[data-vferr]'), ferrBox = getComputedStyle(ferr).display === 'none' ? null : box(ferr);
  const times = [...V.querySelectorAll('.v-mid .v-t')].map((t) => ({ text: t.textContent, box: box(t) }));
  // nav-row adjacency: horizontal gaps between neighbours on the nav row line (Prev, slot targets, Next) when they share the row
  const navRow = box(V.querySelector('[data-vmid]'));
  const rowT = targets.filter((t) => t.box.y >= (navRow ? navRow.y - 10 : 1e9) && t.box.b <= (navRow ? navRow.b + 10 : -1)).sort((a, c) => a.box.x - c.box.x);
  const gaps = []; for (let k = 1; k < rowT.length; k++) gaps.push({ between: rowT[k - 1].el + (rowT[k - 1].el === 'slot' ? ' "' + rowT[k - 1].name + '"' : '') + ' | ' + rowT[k].el + (rowT[k].el === 'slot' ? ' "' + rowT[k].name + '"' : ''), gap: r1(rowT[k].box.x - rowT[k - 1].box.r) });
  const slotSet = (V.querySelector('.v-fctl') || {}).dataset?.set || null;
  return {
    vw: innerWidth, docW: document.documentElement.scrollWidth, overflowX: document.documentElement.scrollWidth > innerWidth,
    R: V.dataset.capR, photo, picture: pic, cap: box(V.querySelector('[data-vcap]')), cueBand: cueBox, cueText: cues.textContent, errText: ferrBox ? ferr.textContent : null, errBox: ferrBox,
    credit: box(V.querySelector('[data-vcredit]')), creditTag: (V.querySelector('[data-vcredit] .ph') || {}).textContent,
    slotSet, slot: navRow, times, targets,
    minTarget: Math.min(...targets.map((t) => Math.min(t.box.w, t.box.h))),
    rowGaps: gaps, minRowGap: gaps.length ? Math.min(...gaps.map((g) => g.gap)) : null,
    overPicture: targets.filter((t) => isect(t.box, pic)).map((t) => t.el + ' ' + t.name).concat(isect(cueBox, pic) ? ['cue band'] : []).concat(isect(ferrBox, pic) ? ['error text'] : []),
    inPhotoArea: targets.filter((t) => t.el !== 'Prev' && t.el !== 'Next' && isect(t.box, photo)).map((t) => t.el + ' ' + t.name).concat(isect(cueBox, photo) ? ['cue band'] : []),
    focus: name(document.activeElement).slice(0, 60), status: (V.querySelector('[data-vstatus]') || {}).textContent
  };
};

// ---- 1. viewer film: poster pill (O-2), loading pill, playing (captions on), ended, error ----
for (const [w, h] of SIZES) {
  const k = `${w}x${h}`;
  let p = await page(w, h);
  await p.goto(BASE + 'project.html?viewer=g-reception:8', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const pillM = () => p.evaluate(() => {
    const r1 = (v) => Math.round(v * 10) / 10;
    const pill = document.querySelector('[data-vfilm]'), pl = pill.querySelector('.pl'), disc = pill.querySelector('.pi');
    const rg = document.createRange(); rg.selectNodeContents(pl); const lr = [...rg.getClientRects()].filter((x) => x.width > 0);
    const L = Math.min(...lr.map((x) => x.left)), Rr = Math.max(...lr.map((x) => x.right));
    const pr = pill.getBoundingClientRect(), dr = disc.getBoundingClientRect(), prev = document.querySelector('[data-vprev]').getBoundingClientRect(), next = document.querySelector('[data-vnext]').getBoundingClientRect();
    const bw = parseFloat(getComputedStyle(pill).borderLeftWidth);
    const inRow = Math.abs(prev.top - pr.top) < 30;
    return { classes: pill.className, name: pill.getAttribute('aria-label'), visible: pl.innerText.trim(), pill: [r1(pr.left), r1(pr.top), r1(pr.right), r1(pr.bottom)], w: r1(pr.width), h: r1(pr.height),
      labelBox: [r1(L), r1(Rr)], innerPadLabelLeft: r1(L - pr.left - bw), innerPadLabelRight: r1(pr.right - bw - Rr), discToBorder: r1(dr.left - pr.left - bw),
      truncated: pl.scrollWidth > pl.clientWidth + 0.5 || Rr > pr.right - bw, gapPrev: inRow ? r1(pr.left - prev.right) : 'n/a (Prev at photo edge)', gapNext: inRow ? r1(next.left - pr.right) : 'n/a (Next at photo edge)',
      ringTopInRow: r1(pr.top - 5), ringBottom: r1(pr.bottom + 5), vh: innerHeight };
  });
  out.pill[k] = { poster: await pillM() };
  await p.screenshot({ path: `screenshots/s2-026-viewer-film-poster-${k}.png` });
  await p.locator('[data-vfilm]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(80);
  out.pill[k].loading = await pillM(); out.pill[k].loadingFocus = await p.evaluate(() => document.activeElement.getAttribute('aria-label'));
  await p.screenshot({ path: `screenshots/s2-026-viewer-film-loading-${k}.png` });
  await p.waitForTimeout(1400);
  const afterF3 = await p.evaluate(() => (document.activeElement.getAttribute('aria-label') || '').slice(0, 30));
  await p.locator('[data-vf-cc]').click(); await p.locator('[data-vf-pp]').focus();
  out.film[k] = await p.evaluate(geomFn); out.film[k].focusAfterF3 = afterF3;
  await p.screenshot({ path: `screenshots/s2-026-viewer-film-playing-${k}.png` });
  // Tab order while playing, from Close
  out.film[k].tabOrder = await p.evaluate(() => { const V = document.querySelector('.viewer'); return [...V.querySelectorAll('button, input')].filter((e) => e.offsetParent !== null && getComputedStyle(e).display !== 'none' && !e.hidden).map((e) => e.getAttribute('aria-label') || e.textContent.trim().replace(/\s+/g, ' ')); });
  // arrow keys on Seek seek, never step (bar layouts only)
  if (await p.locator('[data-vf-seek]').count()) { await p.locator('[data-vf-seek]').focus(); await p.keyboard.press('ArrowRight'); out.film[k].seekArrow = await p.evaluate(() => ({ counter: document.querySelector('[data-vn]').textContent, valuetext: document.querySelector('[data-vf-seek]').getAttribute('aria-valuetext') })); }
  await p.close();
  for (const st of ['ended', 'error']) {
    p = await page(w, h);
    await p.goto(BASE + `project.html?viewer=g-reception:8&vfilm=${st}`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    out[st][k] = await p.evaluate(geomFn);
    await p.screenshot({ path: `screenshots/s2-026-viewer-film-${st}-${k}.png` });
    if (st === 'error') { await p.locator('[data-vf-retry]').click(); out.error[k].afterRetry = await p.evaluate(() => ({ focus: document.activeElement.getAttribute('aria-label'), slideshowDisabled: document.querySelector('[data-vplay]').getAttribute('aria-disabled') })); }
    await p.close();
  }
}

// ---- 2. Next focus ring vs More: ui-portfolio viewer (long caption item, More shown) and the ui-home specimen ----
const ringFn = (sel) => {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = document.querySelector(sel.next), m = document.querySelector(sel.more), R = document.querySelector(sel.r);
  const cs = getComputedStyle(n), ow = parseFloat(cs.outlineWidth), oo = parseFloat(cs.outlineOffset), nr = n.getBoundingClientRect(), mr = m && m.getBoundingClientRect(), rr = R.getBoundingClientRect();
  const out = nr.width ? { left: nr.left - oo - ow, top: nr.top - oo - ow, right: nr.right + oo + ow, bottom: nr.bottom + oo + ow } : null;   // outer edge of the ring (offset < 0: inside the box)
  const mid = ow / 2;            // probe the middle of each ring bar
  const probe = (x, y) => { const e = document.elementFromPoint(x, y); return e === n || n.contains(e) ? 'Next (ring owner)' : e ? (e.className || e.tagName) : 'outside viewport'; };
  const cx = (out.left + out.right) / 2, cy = (out.top + out.bottom) / 2;
  return {
    focusVisible: n.matches(':focus-visible'), outline: cs.outlineStyle + ' ' + ow + 'px, offset ' + oo + 'px', zIndexNav: getComputedStyle(n.closest(sel.navCtx) || n).zIndex,
    next: [r1(nr.left), r1(nr.top), r1(nr.right), r1(nr.bottom)], ringOuter: [r1(out.left), r1(out.top), r1(out.right), r1(out.bottom)],
    more: mr ? [r1(mr.left), r1(mr.top), r1(mr.right), r1(mr.bottom)] : null, R: [r1(rr.left), r1(rr.top), r1(rr.right), r1(rr.bottom)],
    clearTop_ringToMore: mr ? r1(out.top - mr.bottom) : null,
    clearHoriz_ringToMore: mr ? r1(Math.max(mr.left - out.right, out.left - mr.right)) : null,
    clearance_ringToMore: mr ? r1(Math.max(out.top - mr.bottom, mr.top - out.bottom, mr.left - out.right, out.left - mr.right)) : null,
    viewportBottomMinusRingBottom: r1(innerHeight - out.bottom), viewportRightMinusRingRight: r1(innerWidth - out.right),
    probes: { top: probe(cx, out.top + mid), bottom: probe(cx, out.bottom - mid), left: probe(out.left + mid, cy), right: probe(out.right - mid, cy) }
  };
};
for (const [w, h] of [[390, 844], [844, 390], [320, 568], [1440, 900]]) {
  const k = `${w}x${h}`; out.ring[k] = {};
  let p = await page(w, h);
  await p.goto(BASE + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(500);
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');          // keyboard modality, then focus Next
  await p.locator('[data-vnext]').focus();
  out.ring[k].portfolio = await p.evaluate(ringFn, { next: '[data-vnext]', more: '.v-more:not([hidden])', r: '[data-vcap]', navCtx: '.v-next' });
  await p.screenshot({ path: `screenshots/s2-026-viewer-next-focus-${k}.png` });
  const nb = await p.locator('[data-vnext]').boundingBox();
  const clip = { x: Math.max(0, nb.x - 90), y: Math.max(0, nb.y - 70), width: Math.min(w - Math.max(0, nb.x - 90), 160), height: Math.min(h - Math.max(0, nb.y - 70), nb.height + 80) };
  await p.screenshot({ path: `screenshots/s2-026-viewer-next-focus-${k}-zoom.png`, clip, scale: 'css' });
  if (w === 390 || w === 844) { await p.locator('.v-more').screenshot({ path: `screenshots/s2-026-viewer-more-${k}.png` }).catch(() => {}); }
  // More placement (OQ-2): box vs R, label line, text ends
  out.more[k] = await p.evaluate(() => {
    const r1 = (v) => Math.round(v * 10) / 10; const V = document.querySelector('.viewer'), m = V.querySelector('.v-more'); if (m.hidden || !m.offsetWidth) return { shown: false };
    const R = V.querySelector('[data-vcap]').getBoundingClientRect(), mr = m.getBoundingClientRect(), cr = V.querySelector('[data-vcredit]').getBoundingClientRect();
    const rg = document.createRange(); const end = (s) => { rg.selectNodeContents(V.querySelector(s)); return r1(Math.max(...[...rg.getClientRects()].map((x) => x.right))); };
    rg.selectNodeContents(m); const lr = rg.getBoundingClientRect();
    const padR = parseFloat(getComputedStyle(V.querySelector('[data-vcap]')).paddingRight);
    return { shown: true, R: [r1(R.top), r1(R.bottom), r1(R.height)], more: [r1(mr.left), r1(mr.top), r1(mr.right), r1(mr.bottom)], rightInset: r1(R.right - mr.right), bottomInset: r1(R.bottom - mr.bottom), moreToNavRow: r1(R.bottom - mr.bottom),
      labelCentre: r1((lr.top + lr.bottom) / 2), creditCentre: r1((cr.top + cr.bottom) / 2), captionEnd: end('.v-cap-text'), creditEnd: r1(V.querySelector('.v-ct').getBoundingClientRect().right), tagRight: r1(V.querySelector('.v-credit .ph').getBoundingClientRect().right), limit: r1(R.right - padR - 72) };
  });
  await p.close();
  if (w === 390 || w === 844) {
    p = await page(w, h);
    await p.goto(HOME + 'viewer-caption.html', { waitUntil: 'load' }); await p.waitForTimeout(300);
    await p.keyboard.press('Tab'); await p.locator('.v-next').focus();
    out.ring[k].specimen = await p.evaluate(ringFn, { next: '.v-next', more: '.v-more', r: '[data-r]', navCtx: '.v-nav' });
    await p.screenshot({ path: `../ui-home/screenshots/s2-026-viewer-caption-${k}-next-focus-chromium.png` });
    const sb = await p.locator('.v-next').boundingBox();
    await p.screenshot({ path: `../ui-home/screenshots/s2-026-viewer-caption-${k}-next-focus-zoom-chromium.png`, clip: { x: Math.max(0, sb.x - 100), y: Math.max(0, sb.y - 70), width: Math.min(w - Math.max(0, sb.x - 100), 170), height: Math.min(h - Math.max(0, sb.y - 70), sb.height + 80) } });
    await p.close();
  }
}
// slot pill ring at 390 x 844 and 320 x 568 (inside the 56 px nav row)
for (const [w, h] of [[320, 568], [390, 844]]) {
  const p = await page(w, h); await p.goto(BASE + 'project.html?viewer=g-reception:8', { waitUntil: 'load' }); await p.waitForTimeout(400);
  await p.keyboard.press('Tab'); await p.locator('[data-vfilm]').focus();
  out.ring[`${w}x${h}`].pill = await p.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e), r = e.getBoundingClientRect(), t = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset); const row = document.querySelector('[data-vmid]').closest('.v-nav').getBoundingClientRect();
    return { focusVisible: e.matches(':focus-visible'), ringOuter: [Math.round(r.left - t), Math.round(r.top - t), Math.round(r.right + t), Math.round(r.bottom + t)], navRow: [Math.round(row.top), Math.round(row.bottom)], insideRow: r.top - t >= row.top - 0.5 && r.bottom + t <= row.bottom + 0.5, viewportBottomMinusRing: Math.round(innerHeight - (r.bottom + t)) }; });
  await p.screenshot({ path: `screenshots/s2-026-viewer-pill-focus-${w}x${h}.png` }); await p.close();
}

// ---- 3. 844 x 390 nav layout (OQ-4) ----
{ const p = await page(844, 390); await p.goto(BASE + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(400);
  out.layout844 = await p.evaluate(() => { const r1 = (v) => Math.round(v * 10) / 10; const b = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r1(r.left), r1(r.top), r1(r.right), r1(r.bottom)]; };
    const ph = document.querySelector('[data-vphoto]').getBoundingClientRect(), n = document.querySelector('[data-vnext]').getBoundingClientRect();
    return { photo: b('[data-vphoto]'), R: b('[data-vcap]'), navRow: b('[data-vmid]'), prev: b('[data-vprev]'), next: b('[data-vnext]'), more: b('.v-more'), nextCentreY: r1((n.top + n.bottom) / 2), photoCentreY: r1((ph.top + ph.bottom) / 2), nextOutsidePhoto: n.left >= ph.right - 0.5, moreToNavRow: r1(document.querySelector('[data-vmid]').getBoundingClientRect().top - document.querySelector('.v-more').getBoundingClientRect().bottom) }; });
  await p.screenshot({ path: 'screenshots/s2-026-viewer-layout-844x390.png' }); await p.close(); }

// ---- 4. s-story-media narrowed portrait label (DEF-S2-014-12) ----
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080], [768, 1024]]) {
  const p = await page(w, h); await p.goto(BASE + 's-story-media.html', { waitUntil: 'load' });
  out.storyMedia[`${w}x${h}`] = await p.evaluate(() => ['m1', 'm1p'].map((id) => { const s = document.getElementById(id), m = s.querySelector('.sm-wide'), l = s.querySelector('.sm-label'), mr = m.getBoundingClientRect(), lr = l.getBoundingClientRect();
    const fig = s.querySelector('.sm-fig'), cs = getComputedStyle(fig), cols = cs.gridTemplateColumns.split(' ').map(parseFloat), g = parseFloat(cs.columnGap), fr = fig.getBoundingClientRect(), x0 = fr.left + parseFloat(cs.paddingLeft);
    const col4 = cols.length === 12 ? x0 + 3 * (cols[0] + g) : null, col9r = cols.length === 12 ? x0 + 9 * cols[0] + 8 * g : null;
    return { id, kind: id === 'm1p' ? 'portrait 2:3 (narrowed)' : 'landscape', mat: [Math.round(mr.left * 10) / 10, Math.round(mr.right * 10) / 10], label: [Math.round(lr.left * 10) / 10, Math.round(lr.right * 10) / 10], labelMinusMatLeft: Math.round((lr.left - mr.left) * 10) / 10, cols4to9: col4 && [Math.round(col4 * 10) / 10, Math.round(col9r * 10) / 10] }; }));
  if (w === 1024 || w === 1440) await p.locator('#m1p').screenshot({ path: `screenshots/s2-026-story-media-m1p-${w}.png` });
  await p.close();
}

// ---- 5. films.html feature pill at 1024 x 768 (DEF-S2-014-13), and 1440 x 900 regression ----
for (const [w, h] of [[1024, 768], [1440, 900], [1280, 720]]) {
  const p = await page(w, h); await p.goto(BASE + 'films.html', { waitUntil: 'load' });
  out.films[`${w}x${h}`] = await p.evaluate(() => { const g = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top * 10) / 10, Math.round(r.bottom * 10) / 10]; };
    const pill = g('.fi-feature [data-film-play]'), poster = g('.fi-feature .film-poster'); return { pill, poster, mat: g('.fi-feature .film-mat'), label: g('.fi-feature-label'), pillTopMinusPosterTop: Math.round((pill[0] - poster[0]) * 10) / 10, pillInFirstViewport: pill[1] <= innerHeight }; });
  if (w === 1024) await p.locator('.fi-feature').screenshot({ path: 'screenshots/s2-026-films-feature-1024x768.png' });
  await p.close();
}

// ---- 6. collection.html 2-up / 4-up grid (DEF-S2-014-14) ----
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  for (const n of [4, 2]) {
    const p = await page(w, h); await p.goto(BASE + 'collection.html', { waitUntil: 'load' });
    out.collection[`${w}x${h} ${n}-up`] = await p.evaluate((n) => {
      const l = document.querySelector('#cp .cards--grid'); while (l.children.length > n) l.lastElementChild.remove();   // 2-up: the same page with two cards removed in the DOM
      const cs = getComputedStyle(l), r = l.getBoundingClientRect(), left = r.left + parseFloat(cs.paddingLeft), right = r.right - parseFloat(cs.paddingRight);
      const m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--m')) || 48, g = 24, C = Math.min(innerWidth - 2 * m, 1344), x0 = (innerWidth - C) / 2, cw = (C - 11 * g) / 12;
      const cells = [...l.children].map((c) => { const b = c.getBoundingClientRect(); return [Math.round(b.left * 10) / 10, Math.round(b.right * 10) / 10]; });
      return { items: l.children.length, columns: cs.gridTemplateColumns, gridContent: [Math.round(left * 10) / 10, Math.round(right * 10) / 10], col2Left: Math.round((x0 + cw + g) * 10) / 10, col11Right: Math.round((x0 + 11 * cw + 10 * g) * 10) / 10, cellsX: [Math.min(...cells.map((c) => c[0])), Math.max(...cells.map((c) => c[1]))], dLeft: Math.round((Math.min(...cells.map((c) => c[0])) - (x0 + cw + g)) * 10) / 10, dRight: Math.round((Math.max(...cells.map((c) => c[1])) - (x0 + 11 * cw + 10 * g)) * 10) / 10 };
    }, n);
    if (w === 1024) await p.locator('#cp').screenshot({ path: `screenshots/s2-026-collection-${n}up-1024.png` });
    await p.close();
  }
}

// ---- 7. horizontal overflow on the changed pages ----
for (const pg of ['project.html', 'collection.html', 'films.html', 's-story-media.html', 'work.html', 's-collection-projects.html']) {
  const bad = [];
  for (const w of [320, 360, 375, 390, 414, 768, 1024, 1440, 1920]) { const p = await page(w, 800); await p.goto(BASE + pg, { waitUntil: 'load' }); const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 0) bad.push(`${w}: +${d}`); await p.close(); }
  out.overflow[pg] = bad.length ? bad : 'none at 320-1920';
}
await b.close();
writeFileSync('screenshots/s2-026-measure.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
