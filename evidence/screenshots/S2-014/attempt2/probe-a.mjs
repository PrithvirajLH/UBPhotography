// REV-S2-014-02 reviewer probes, part A: full-bleed, viewer film, film error, compact More, films pill, collection grid, watermark.
// Run against a `git archive ee1437d` copy served on 127.0.0.1:4189. Usage: node probe-a.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire('C:/Users/user/Downloads/ubPhoto/package.json');
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:4189/';
const OUT = 'C:/Users/user/Downloads/ubPhoto/evidence/screenshots/S2-014/attempt2/';
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const out = { fullbleed: {}, fullbleedDpr: {}, viewerFilm: {}, filmError: {}, compact: {}, filmsPill: {}, collection: {}, work: {} };
const R = (r) => r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
const step = async (name, fn) => { try { await fn(); } catch (e) { out['ERR ' + name] = String(e).slice(0, 300); console.error(name, e); } };

await step('fullbleed', async () => {
  const sizes = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
  for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const [page, sel] of [['project.html', '#s-sangeet'], ['s-story-media.html', '#m1'], ['s-story-media.html', '#m1p']]) {
      await p.goto(BASE + page, { waitUntil: 'load' });
      await p.evaluate((s) => { const i = document.querySelector(s + ' .sm-wide img'); i.loading = 'eager'; }, sel);
      await p.locator(sel + ' .sm-wide img').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
      await p.evaluate((s) => document.querySelector(s + ' .sm-wide img').decode().catch(() => {}), sel);
      const m = await p.evaluate((s) => {
        const i = document.querySelector(s + ' .sm-wide img'), mat = i.parentElement, cs = getComputedStyle(i);
        const r = i.getBoundingClientRect(), mr = mat.getBoundingClientRect();
        const ins = document.querySelector('.sm--inset .mat img');
        return { img: [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10], mat: [Math.round(mr.width), Math.round(mr.height)], matLeft: Math.round(mr.left),
          renderedRatio: +(r.width / r.height).toFixed(4), intrinsicRatio: +(i.naturalWidth / i.naturalHeight).toFixed(4), objectFit: cs.objectFit, aspect: cs.aspectRatio,
          file: (i.currentSrc || '').split('/').pop(), natural: [i.naturalWidth, i.naturalHeight], capH: innerHeight - 200, fitsCap: r.height <= innerHeight - 200 + 0.5,
          insetW: ins ? Math.round(ins.getBoundingClientRect().width) : null, docW: document.documentElement.scrollWidth };
      }, sel);
      out.fullbleed[`${w}x${h} ${page}${sel}`] = m;
      if (sel !== '#m1') await p.locator(sel).screenshot({ path: `${OUT}fullbleed-${sel.slice(1)}-${w}x${h}.png` });
    }
    await p.close();
  }
  for (const [w, h, d, mob] of [[390, 844, 2.75, true], [1440, 900, 2, false]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: mob }); const p = await c.newPage();
    for (const [page, sel] of [['project.html', '#s-sangeet'], ['s-story-media.html', '#m1p']]) {
      await p.goto(BASE + page, { waitUntil: 'load' }); await p.locator(sel + ' .sm-wide img').scrollIntoViewIfNeeded(); await p.waitForTimeout(1000);
      out.fullbleedDpr[`${w}@${d} ${sel}`] = await p.evaluate((s) => { const i = document.querySelector(s + ' .sm-wide img'); const r = i.getBoundingClientRect(); return { file: i.currentSrc.split('/').pop(), css: [Math.round(r.width), Math.round(r.height)], devPxPerFilePx: +((r.width * devicePixelRatio) / i.naturalWidth).toFixed(2) }; }, sel);
    }
    await c.close();
  }
});

await step('viewerFilm', async () => {
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const r = {};
    await p.goto(BASE + 'project.html?viewer=g-reception:8', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const geo = () => p.evaluate(() => {
      const V = document.querySelector('dialog[open], .viewer'); const q = (s) => { const e = V.querySelector(s); return e && e.getBoundingClientRect().toJSON(); };
      const mid = V.querySelector('.v-mid'); const btns = [...mid.querySelectorAll('button')];
      const a = document.activeElement; const g = mid.querySelector('[role=group]');
      return { prev: q('.v-prev'), next: q('.v-next'), mid: mid.getBoundingClientRect().toJSON(), btns: btns.map((x) => x.getBoundingClientRect().toJSON()),
        names: btns.map((x) => (x.getAttribute('aria-label') || x.textContent.trim()) + (x.getAttribute('aria-disabled') === 'true' ? ' [disabled]' : '') + (x.hasAttribute('aria-pressed') ? ' [pressed=' + x.getAttribute('aria-pressed') + ']' : '')),
        group: g ? g.getAttribute('aria-label') : null, focus: (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 40),
        credit: (V.querySelector('.v-credit') || {}).textContent, docW: document.documentElement.scrollWidth,
        live: [...V.querySelectorAll('[aria-live],[role=status]')].map((e) => (e.getAttribute('aria-live') || e.getAttribute('role')) + ':' + e.textContent.trim().slice(0, 50)) };
    });
    const fin = (g) => { const xs = g.btns; if (xs.length) { const minX = Math.min(...xs.map((x) => x.x)), maxX = Math.max(...xs.map((x) => x.right)); g.span = [Math.round(minX), Math.round(maxX)]; g.clearOfPrevNext = g.prev && g.next ? (minX >= g.prev.right && maxX <= g.next.left) : null; g.btnSizes = xs.map((x) => Math.round(x.width) + 'x' + Math.round(x.height)); g.btnY = xs.map((x) => Math.round(x.y)); } g.prev = R(g.prev); g.next = R(g.next); g.mid = R(g.mid); delete g.btns; return g; };
    r.poster = fin(await geo()); await p.screenshot({ path: `${OUT}viewer-film-poster-${w}x${h}.png` });
    await p.locator('[data-vfilm]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    r.loading = fin(await geo()); await p.screenshot({ path: `${OUT}viewer-film-loading-${w}x${h}.png` });
    await p.waitForTimeout(1500);
    r.playing = fin(await geo()); await p.screenshot({ path: `${OUT}viewer-film-playing-${w}x${h}.png` });
    const order = []; for (let k = 0; k < 9; k++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 22); })); }
    r.tabFromPause = order;
    await p.locator('[data-vf-pp]').click(); await p.locator('[data-vf-cc]').click();
    r.afterToggles = (await geo()).names;
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    out.viewerFilm[`${w}x${h}`] = r; await p.close();
  }
  // step away and back at 390
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + 'project.html?viewer=g-reception:8&vfilm=playing', { waitUntil: 'load' }); await p.waitForTimeout(800);
  const names = () => p.evaluate(() => [...document.querySelectorAll('.v-mid button')].map((x) => x.getAttribute('aria-label') || x.textContent.trim()).join(', ') + ' | credit: ' + document.querySelector('.v-credit').textContent.trim().slice(-40));
  const s = { playing: await names() };
  await p.locator('.v-next').click(); await p.waitForTimeout(500); s.afterNext = await names();
  await p.locator('.v-prev').click(); await p.waitForTimeout(500); s.afterBack = await names();
  out.viewerFilm.stepAway = s; await p.close();
  // reaching film during slideshow
  const p2 = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p2.goto(BASE + 'project.html?viewer=g-reception:7&play=1', { waitUntil: 'load' }); await p2.waitForTimeout(6800);
  out.viewerFilm.slideshowReach = await p2.evaluate(() => { const V = document.querySelector('.viewer'); return { play: V.querySelector('.v-play').textContent.trim(), mid: V.querySelector('.v-mid').textContent.trim(), status: [...V.querySelectorAll('[role=status],[aria-live]')].map((e) => e.textContent.trim()).join(' | ') }; });
  await p2.close();
});

await step('filmError', async () => {
  for (const page of ['films.html', 'project.html']) {
    for (const mode of ['keyboard', 'pointer']) {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      await p.goto(BASE + page + '?filmfail=1', { waitUntil: 'load' });
      const pill = p.locator('[data-film-play]').first(); await pill.scrollIntoViewIfNeeded();
      if (mode === 'keyboard') { await pill.focus(); await p.keyboard.press('Enter'); } else await pill.click();
      await p.waitForTimeout(150);
      const mid = await p.evaluate(() => { const a = document.activeElement; return { focus: a.tagName + ':' + a.textContent.trim().slice(0, 30), status: document.querySelector('[data-film-status]').textContent }; });
      await p.waitForTimeout(2000);
      const m = await p.evaluate(() => { const a = document.activeElement, f = a.closest('[data-film]') || document.querySelector('[data-film]'); const st = f.querySelector('[data-film-status]'); const err = f.querySelector('[data-film-err]');
        return { focus: a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 30), state: f.getAttribute('data-state'), status: st.textContent, statusRole: st.getAttribute('role'), statusClass: st.className, errText: err.textContent.trim().slice(0, 90), errShown: getComputedStyle(err).display !== 'none', ring: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth }; });
      m.duringLoading = mid;
      if (mode === 'keyboard') await p.locator('[data-film]').first().screenshot({ path: `${OUT}film-error-focus-${page.replace('.html', '')}-390.png` });
      await p.locator('[data-film-retry]').first().click();
      m.afterRetry = await p.evaluate(() => { const a = document.activeElement; return a.textContent.trim().slice(0, 30) + ' / status="' + document.querySelector('[data-film-status]').textContent + '"'; });
      out.filmError[`${page} ${mode}`] = m; await p.close();
    }
  }
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + 'films.html', { waitUntil: 'load' }); const pill = p.locator('[data-film-play]').first(); await pill.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  const s1 = await p.evaluate(() => document.querySelector('[data-film-status]').textContent);
  await p.waitForTimeout(2000); out.filmError.okPath = await p.evaluate((s1) => { const a = document.activeElement; return { statusDuringLoading: s1, focus: a.getAttribute('aria-label') || a.textContent.trim(), state: document.querySelector('[data-film]').getAttribute('data-state') }; }, s1);
  await p.close();
});

await step('compact', async () => {
  for (const [w, h] of [[844, 390], [740, 360], [667, 375]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(BASE + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(800);
    out.compact[`${w}x${h}`] = await p.evaluate(() => {
      const R2 = (r) => [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      const V = document.querySelector('.viewer'), cap = V.querySelector('.v-cap').getBoundingClientRect(), mb = V.querySelector('.v-more'), more = mb.getBoundingClientRect();
      const ends = {}; const rng = document.createRange();
      for (const s of ['.v-cap-text', '.v-ct']) { const e = V.querySelector(s); if (!e) continue; const er = e.getBoundingClientRect(); rng.selectNodeContents(e); const rs = [...rng.getClientRects()].filter((x) => x.bottom <= er.bottom + 1); ends[s] = { box: R2(er), textMaxRightVisible: rs.length ? Math.round(Math.min(er.right, Math.max(...rs.map((x) => x.right)))) : null }; }
      const ph = V.querySelector('.v-credit .ph'); const pr = ph && ph.getBoundingClientRect();
      return { compact: V.classList.contains('is-compact'), collapsed: V.classList.contains('is-collapsed'), R: V.dataset.capR, capBox: R2(cap), more: R2(more), moreHidden: mb.hidden, ends, tag: pr && R2(pr), tagText: ph && ph.textContent, gapToMore: Object.fromEntries(Object.entries(ends).map(([k, v]) => [k, Math.round(more.left - v.box[2])])) };
    });
    await p.screenshot({ path: `${OUT}viewer-compact-${w}x${h}.png` });
    if (w === 844) { const seq = []; for (let k = 0; k < 4; k++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()).slice(0, 20))); } out.compact.tabSeq = seq; await p.locator('.v-more').focus(); await p.screenshot({ path: `${OUT}viewer-compact-844x390-more-focus.png` }); }
    await p.close();
  }
});

await step('filmsPill', async () => {
  for (const [w, h] of [[390, 844], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(BASE + 'films.html', { waitUntil: 'load' }); await p.waitForTimeout(400);
    out.filmsPill[`${w}x${h}`] = await p.evaluate(() => { const r = document.querySelector('.fi-feature [data-film-play]').getBoundingClientRect(); const po = document.querySelector('.fi-feature .film-mat').getBoundingClientRect(); const lab = document.querySelector('.fi-feature-label').getBoundingClientRect(); return { pill: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], bottom: Math.round(r.bottom), inFirstViewport: r.bottom <= innerHeight, posterMat: [Math.round(po.x), Math.round(po.y), Math.round(po.width), Math.round(po.height)], label: [Math.round(lab.x), Math.round(lab.y), Math.round(lab.width), Math.round(lab.height)], overlapsPoster: r.left < po.right && r.right > po.left && r.top < po.bottom && r.bottom > po.top }; });
    await p.screenshot({ path: `${OUT}films-top-${w}x${h}.png` });
    if (w === 1440 || w === 1024) { await p.locator('.fi-feature [data-film-play]').click(); await p.waitForTimeout(2200); out.filmsPill[`${w}x${h}`].playing = await p.evaluate(() => { const f = document.querySelector('.fi-feature [data-film]'); const bar = f.querySelector('[data-fb-play]').getBoundingClientRect(); const po = document.querySelector('.fi-feature .film-mat').getBoundingClientRect(); return { state: f.getAttribute('data-state'), pauseBtn: [Math.round(bar.x), Math.round(bar.y)], posterMat: [Math.round(po.x), Math.round(po.y), Math.round(po.width), Math.round(po.height)] }; }); await p.screenshot({ path: `${OUT}films-feature-playing-${w}x${h}.png` }); }
    await p.close();
  }
});

await step('grids', async () => {
  for (const [w, h] of [[390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(BASE + 'collection.html', { waitUntil: 'load' });
    out.collection[`${w}`] = await p.evaluate(() => { const l = document.querySelector('.cards--grid'); const kids = [...l.children]; const tb = document.querySelector('.text-block'); return { columns: getComputedStyle(l).gridTemplateColumns, items: kids.length, rows: [...new Set(kids.map((c) => Math.round(c.getBoundingClientRect().top)))].length, cardW: Math.round(kids[0].getBoundingClientRect().width), listW: Math.round(l.getBoundingClientRect().width), listLeft: Math.round(l.getBoundingClientRect().left), intro: tb ? tb.textContent.trim().replace(/\s+/g, ' ').slice(0, 260) : null }; });
    await p.locator('.cards--grid').first().screenshot({ path: `${OUT}collection-grid-${w}.png` });
    if (w === 1440 || w === 390) await p.screenshot({ path: `${OUT}collection-full-${w}.png`, fullPage: true });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(BASE + 's-collection-projects.html', { waitUntil: 'load' });
  out.collection.specimen1440 = await p.evaluate(() => [...document.querySelectorAll('.cards--grid')].map((l) => ({ n: l.children.length, cols: getComputedStyle(l).gridTemplateColumns.split(' ').length, w: Math.round(l.getBoundingClientRect().width) })));
  await p.goto(BASE + 'work.html', { waitUntil: 'load' });
  out.work['1440'] = await p.evaluate(() => [...document.querySelectorAll('.cards--grid')].map((l) => ({ n: l.children.length, cols: getComputedStyle(l).gridTemplateColumns.split(' ').length })));
  await p.goto(BASE + 's-work-index.html', { waitUntil: 'load' });
  out.work.specimen1440 = await p.evaluate(() => [...document.querySelectorAll('.cards--grid')].map((l) => ({ n: l.children.length, cols: getComputedStyle(l).gridTemplateColumns.split(' ').length })));
  await p.close();
});

await step('wm', async () => {
  for (const pg of ['wm-1080.html', 'wm-1920.html']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(BASE + pg, { waitUntil: 'load' }); await p.waitForTimeout(800);
    out[pg] = await p.evaluate(() => [...document.querySelectorAll('figure')].map((f) => (f.querySelector('figcaption') || f).textContent.trim().replace(/\s+/g, ' ').slice(0, 100)));
    await p.screenshot({ path: `${OUT}${pg.replace('.html', '')}-full.png`, fullPage: true }); await p.close();
  }
});
await b.close();
writeFileSync(OUT + 'review-measure-a.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
