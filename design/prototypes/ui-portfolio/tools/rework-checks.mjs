// S2-014 rework evidence (DEF-02, -03, -07, -08, -09): writes screenshots/viewer-film.json (tracked).
import { PW, BASE } from './pw.mjs';
import { writeFileSync } from 'node:fs';
const b = await PW.chromium.launch(); const out = { filmError: {}, viewerFilm: {}, compactMore: {}, filmsPill1440: {}, collectionGrid: {} };
const R = (r) => r && { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
// DEF-02: film error path, keyboard and pointer, on films and project
for (const page of ['films.html', 'project.html']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + page + '?filmfail=1', { waitUntil: 'load' });
  const pill = p.locator('[data-film-play]').first(); await pill.scrollIntoViewIfNeeded(); await pill.focus(); await p.keyboard.press('Enter');
  await p.waitForTimeout(1500);
  out.filmError[page] = await p.evaluate(() => { const a = document.activeElement, f = a.closest('[data-film]'); return { focus: a.tagName + ' "' + a.textContent.trim() + '"', state: f && f.getAttribute('data-state'), status: f && f.querySelector('[data-film-status]').textContent, statusRole: f && f.querySelector('[data-film-status]').getAttribute('role'), errText: f && f.querySelector('[data-film-err]').textContent.trim() }; });
  await p.locator('[data-film-retry]').first().click(); out.filmError[page].afterRetry = await p.evaluate(() => { const a = document.activeElement; return a.getAttribute('aria-label') || a.textContent.trim(); });
  if (page === 'films.html') await p.locator('[data-film]').first().screenshot({ path: 'screenshots/ui-portfolio-film-error-focus-390.png' }).catch(() => {});
  await p.close();
}
// DEF-03: viewer film item, pressed, at 320 / 390 / 1440
for (const [w, h] of [[320, 568], [390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); const r = {};
  await p.goto(BASE + 'project.html?viewer=g-reception:8', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const geo = () => p.evaluate(() => { const q = (s) => { const e = document.querySelector(s); return e && e.getBoundingClientRect().toJSON(); }; const mid = document.querySelector('[data-vmid]'); const kids = [...mid.querySelectorAll('button')].map((x) => x.getBoundingClientRect().toJSON());
    return { prev: q('[data-vprev]') || q('.v-prev'), next: q('[data-vnext]') || q('.v-next'), mid: mid.getBoundingClientRect().toJSON(), buttons: kids, names: [...mid.querySelectorAll('button')].map((x) => (x.getAttribute('aria-label') || x.textContent.trim()) + (x.getAttribute('aria-disabled') === 'true' ? ' [aria-disabled]' : '') + (x.hasAttribute('aria-pressed') ? ' [pressed=' + x.getAttribute('aria-pressed') + ']' : '')), focus: (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()).slice(0, 40), tag: (document.querySelector('[data-vcredit] .ph') || {}).textContent, docW: document.documentElement.scrollWidth }; });
  const pill = p.locator('[data-vfilm]'); await pill.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  r.loading = await geo(); await p.waitForTimeout(1400); r.playing = await geo();
  for (const k of ['loading', 'playing']) { const g = r[k]; const minX = Math.min(...g.buttons.map((x) => x.x)), maxX = Math.max(...g.buttons.map((x) => x.x + x.width)); g.insideSlot = !!g.prev && !!g.next ? minX >= g.prev.x + g.prev.width && maxX <= g.next.x : 'n/a (>= 768: Prev/Next at photo edges)'; g.buttonsSpan = [Math.round(minX), Math.round(maxX)]; delete g.buttons; g.prev = R(g.prev); g.next = R(g.next); g.mid = R(g.mid); }
  out.viewerFilm[`${w}x${h}`] = r; await p.close();
}
// DEF-07: compact cap More band at 844 x 390, item 8 (index 7)
{ const p = await b.newPage({ viewport: { width: 844, height: 390 } }); await p.goto(BASE + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(600);
  out.compactMore = await p.evaluate(() => { const V = document.querySelector('.viewer'), cap = V.querySelector('.v-cap').getBoundingClientRect(), more = V.querySelector('.v-more').getBoundingClientRect();
    const rng = document.createRange(); const ends = []; for (const s of ['.v-cap-text', '.v-ct']) { const e = V.querySelector(s); rng.selectNodeContents(e); const rs = [...rng.getClientRects()]; ends.push({ el: s, maxRight: Math.round(Math.max(...rs.map((x) => x.right))), top: Math.round(Math.min(...rs.map((x) => x.top))), bottom: Math.round(Math.max(...rs.map((x) => x.bottom))) }); }
    const ph = V.querySelector('.v-credit .ph').getBoundingClientRect();
    return { R: V.dataset.capR, capBox: [Math.round(cap.left), Math.round(cap.top), Math.round(cap.right), Math.round(cap.bottom)], more: [Math.round(more.left), Math.round(more.top), Math.round(more.right), Math.round(more.bottom)], textEnds: ends, limitX: Math.round(cap.right - 12 - 72), tag: [Math.round(ph.left), Math.round(ph.right)], overlap: ends.some((t) => t.bottom > more.top && t.maxRight > more.left) }; });
  await p.screenshot({ path: 'screenshots/ui-portfolio-viewer-compact-844x390.png' }); await p.close(); }
// DEF-08: films feature pill at 1440 x 900
{ const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(BASE + 'films.html', { waitUntil: 'load' });
  out.filmsPill1440 = await p.evaluate(() => { const r = document.querySelector('.fi-feature [data-film-play]').getBoundingClientRect(); return { pill: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], inFirstViewport: r.bottom <= innerHeight }; }); await p.close(); }
// DEF-09: collection grid columns at 1440
{ const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(BASE + 'collection.html', { waitUntil: 'load' });
  out.collectionGrid = await p.evaluate(() => { const l = document.querySelector('#cp .cards--grid'); return { columns: getComputedStyle(l).gridTemplateColumns, items: l.children.length, rows: [...new Set([...l.children].map((c) => Math.round(c.getBoundingClientRect().top)))].length, intro: document.querySelector('#c-intro p').textContent.slice(0, 80) }; });
  await p.locator('#cp').screenshot({ path: 'screenshots/ui-portfolio-collection-grid-1440.png' }); await p.close(); }
await b.close(); writeFileSync('screenshots/viewer-film.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
