// Independent creative-reviewer probe for S2-026 at 8e5a88a (prototypes served from a git archive of 8e5a88a on
// 127.0.0.1:4291). Reviewer evidence only; not part of the artifact. Playwright 1.66.0 from the npx cache.
//   node evidence/screenshots/S2-026/scripts/rev-probe.mjs evidence/screenshots/S2-026
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA, 'npm-cache', '_npx');
const pwDir = readdirSync(base).map((d) => join(base, d, 'node_modules', 'playwright')).find((p) => existsSync(join(p, 'package.json')) && JSON.parse(readFileSync(join(p, 'package.json'), 'utf8')).version === '1.66.0');
const PW = (await import(pathToFileURL(join(pwDir, 'index.mjs')).href)).default;
const B = 'http://127.0.0.1:4291/ui-portfolio/', H = 'http://127.0.0.1:4291/ui-home/';
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const res = { playwright: '1.66.0', base: B, artifact_version: '8e5a88a', film: {}, pill: {}, ring: {}, tab: {}, sets: {}, pages: {}, reduced: {} };
const b = await PW.chromium.launch();
const pg = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }); return c.newPage(); };
const shot = (p, n) => p.screenshot({ path: join(OUT, n + '.png') });

const geom = () => {
  const r1 = (v) => Math.round(v * 10) / 10;
  const bx = (e) => { const r = e.getBoundingClientRect(); return { x: r1(r.left), y: r1(r.top), r: r1(r.right), b: r1(r.bottom), w: r1(r.width), h: r1(r.height) }; };
  const V = document.querySelector('.viewer');
  const vis = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const img = [...V.querySelectorAll('[data-vphoto] img')].pop();
  const pic = bx(img); const photo = bx(V.querySelector('[data-vphoto]'));
  const nr = img.naturalWidth / img.naturalHeight, ar = pic.w / pic.h;      // the painted picture box (object-fit: contain)
  const real = nr > ar ? { x: pic.x, r: pic.r, y: r1(pic.y + (pic.h - pic.w / nr) / 2), b: r1(pic.b - (pic.h - pic.w / nr) / 2) } : { y: pic.y, b: pic.b, x: r1(pic.x + (pic.w - pic.h * nr) / 2), r: r1(pic.r - (pic.w - pic.h * nr) / 2) };
  const ctl = [...V.querySelectorAll('button, input')].filter(vis).map((e) => ({ n: e.getAttribute('aria-label') || e.textContent.trim(), dis: e.getAttribute('aria-disabled'), desc: e.getAttribute('aria-describedby'), pressed: e.getAttribute('aria-pressed'), vt: e.getAttribute('aria-valuetext'), b: bx(e) }));
  const hit = (a, c) => a.x < c.r - 0.5 && a.r > c.x + 0.5 && a.y < c.b - 0.5 && a.b > c.y + 0.5;
  const cues = V.querySelector('[data-vcues]'), ferr = V.querySelector('[data-vferr]');
  const extra = [['cues', cues], ['ferr', ferr], ['credit', V.querySelector('[data-vcredit]')], ['captext', V.querySelector('[data-vcaptext]')]].filter(([, e]) => vis(e)).map(([k, e]) => ({ k, b: bx(e), t: e.textContent.slice(0, 90) }));
  const overPhoto = [...ctl.filter((c) => !/Previous|Next/.test(c.n)).map((c) => ({ k: c.n, b: c.b })), ...extra].filter((c) => hit(c.b, photo)).map((c) => c.k);
  const overPic = [...ctl.map((c) => ({ k: c.n, b: c.b })), ...extra].filter((c) => hit(c.b, real)).map((c) => c.k);
  const mid = V.querySelector('[data-vmid]').getBoundingClientRect();
  const row = ctl.filter((c) => c.b.y >= mid.top - 12 && c.b.b <= mid.bottom + 12).sort((a, c) => a.b.x - c.b.x);
  const gaps = row.slice(1).map((c, k) => ({ a: row[k].n, z: c.n, g: r1(c.b.x - row[k].b.r) }));
  return { vw: innerWidth, docW: document.documentElement.scrollWidth, R: V.dataset.capR, photo, picture: real, ctl, extra, overPhoto, overPic, gaps, minCtl: Math.min(...ctl.map((c) => Math.min(c.b.w, c.b.h))), active: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()), status: [...V.querySelectorAll('[aria-live]')].map((e) => e.textContent), cls: V.className };
};
const pillFn = () => {
  const b = document.querySelector('[data-vfilm]'), r = b.getBoundingClientRect(), pl = b.querySelector('.pl');
  const rg = document.createRange(); rg.selectNodeContents(pl); const rects = [...rg.getClientRects()].filter((x) => x.width > 0);
  const L = Math.min(...rects.map((x) => x.left)), Rt = Math.max(...rects.map((x) => x.right));
  const pv = document.querySelector('.v-prev').getBoundingClientRect(), nx = document.querySelector('.v-next').getBoundingClientRect();
  const disc = b.querySelector('.pi').getBoundingClientRect(); const sameRow = Math.abs(pv.top - r.top) < 20;
  return { name: b.getAttribute('aria-label'), visible: pl.innerText.trim(), w: +r.width.toFixed(1), h: r.height, padR: +(r.right - Rt).toFixed(1), labelL_minus_pillL: +(L - r.left).toFixed(1), disc_to_label: +(L - disc.right).toFixed(1), disc_to_border: +(disc.left - r.left).toFixed(1), toPrev: sameRow ? +(r.left - pv.right).toFixed(1) : 'edge', toNext: sameRow ? +(nx.left - r.right).toFixed(1) : 'edge', truncated: pl.scrollWidth > pl.clientWidth + 0.5 };
};

const SIZES = [[320, 568], [390, 844], [844, 390], [1440, 900]];
for (const [w, h] of SIZES) {
  const k = `${w}x${h}`; res.film[k] = {};
  for (const st of ['poster', 'loading', 'playing', 'paused', 'ended', 'error']) {
    const p = await pg(w, h);
    const q = st === 'poster' ? '' : st === 'paused' ? '&vfilm=playing&cc=1' : `&vfilm=${st}${st === 'playing' || st === 'ended' ? '&cc=1' : ''}`;
    await p.goto(B + 'project.html?viewer=g-reception:8' + q, { waitUntil: 'load' }); await p.waitForTimeout(600);
    if (st === 'paused') { await p.locator('[data-vf-pp]').click(); await p.waitForTimeout(50); }
    res.film[k][st] = await p.evaluate(geom);
    await shot(p, `rev-film-${st}-${k}`);
    if (st === 'poster') {
      res.pill[k] = await p.evaluate(pillFn);
      await p.locator('[data-vfilm]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(60);
      res.pill[k].loading = await p.evaluate(pillFn);
      res.pill[k].loading.active = await p.evaluate(() => document.activeElement.getAttribute('aria-label'));
      res.pill[k].loading.lock = await p.evaluate(() => [document.querySelector('.v-play').getAttribute('aria-disabled'), document.querySelector('.v-zoom').getAttribute('aria-disabled')]);
      await shot(p, `rev-film-loading-pressed-${k}`);
      await p.waitForTimeout(1400);
      res.pill[k].afterLoad = await p.evaluate(() => ({ active: document.activeElement.getAttribute('aria-label'), set: (document.querySelector('.v-fctl') || {}).dataset?.set }));
    }
    if (st === 'playing') {
      await p.locator('.v-close').focus(); const order = [];
      for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim())); }
      res.tab[k] = order;
      if (await p.locator('[data-vf-seek]').count()) { await p.locator('[data-vf-seek]').focus(); await p.keyboard.press('ArrowRight'); res.film[k].seekArrow = await p.evaluate(() => ({ vt: document.querySelector('[data-vf-seek]').getAttribute('aria-valuetext'), counter: (document.querySelector('[data-vn]') || {}).textContent, stillFilm: document.querySelector('.viewer').classList.contains('film-playing') })); }
      await p.evaluate(() => document.querySelector('.v-play').click()); await p.waitForTimeout(100);
      res.film[k].slideshowPress = await p.evaluate(() => ({ playing: document.querySelector('.viewer').classList.contains('film-playing'), name: document.querySelector('.v-play').getAttribute('aria-label') || document.querySelector('.v-play').textContent.trim(), note: document.getElementById('v-film-note').textContent }));
      await p.locator('.v-next').click(); await p.waitForTimeout(400);
      res.film[k].stepAway = await p.evaluate(() => ({ cls: document.querySelector('.viewer').className, slideshowDis: document.querySelector('.v-play').getAttribute('aria-disabled'), midLen: document.querySelector('[data-vmid]').innerHTML.length }));
    }
    await p.context().close();
  }
}

for (const [w, h] of [[351, 700], [352, 700], [360, 740], [414, 896], [567, 320], [568, 320], [667, 375], [325, 600], [326, 600], [333, 600], [334, 600]]) {
  const k = `${w}x${h}`;
  const p = await pg(w, h); await p.goto(B + 'project.html?viewer=g-reception:8&vfilm=playing&cc=1', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const g = await p.evaluate(geom);
  res.sets[k] = { set: await p.evaluate(() => document.querySelector('.v-fctl').dataset.set), gaps: g.gaps, overPic: g.overPic, overPhoto: g.overPhoto, docW: g.docW, min: g.minCtl, R: g.R };
  if ([352, 360, 568, 667].includes(w)) await shot(p, `rev-film-playing-${k}`);
  await p.goto(B + 'project.html?viewer=g-reception:8', { waitUntil: 'load' }); await p.waitForTimeout(400);
  res.sets[k].pill = await p.evaluate(pillFn);
  if ([325, 326, 568].includes(w)) await shot(p, `rev-film-poster-${k}`);
  await p.context().close();
}

const ringProbe = async (p) => p.evaluate(() => {
  const n = document.querySelector('.v-next'); const r = n.getBoundingClientRect(); const cs = getComputedStyle(n);
  const off = parseFloat(cs.outlineOffset), wd = parseFloat(cs.outlineWidth);
  const outer = { x: r.left - off - wd, y: r.top - off - wd, r: r.right + off + wd, b: r.bottom + off + wd };
  const more = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'More' && e.getClientRects().length && !e.hidden);
  const m = more ? more.getBoundingClientRect() : null;
  const mid = (a, z) => (a + z) / 2, inset = wd / 2;
  const pts = { top: [mid(outer.x, outer.r), outer.y + inset], bottom: [mid(outer.x, outer.r), outer.b - inset], left: [outer.x + inset, mid(outer.y, outer.b)], right: [outer.r - inset, mid(outer.y, outer.b)] };
  const efp = {}; for (const [k, [x, y]] of Object.entries(pts)) { const e = document.elementFromPoint(x, y); efp[k] = e ? (n.contains(e) ? 'Next' : (e.className && e.className.baseVal === undefined ? e.className : e.tagName)) : 'none'; }
  const gap = m ? Math.max(m.left - outer.r, outer.x - m.right, m.top - outer.b, outer.y - m.bottom) : null;
  return { outline: cs.outlineStyle + ' ' + wd + 'px offset ' + off, next: [r.left, r.top, r.right, r.bottom], ringOuter: [outer.x, outer.y, outer.r, outer.b], more: m && [m.left, m.top, m.right, m.bottom], clearToMore: gap, vpBottomGap: innerHeight - outer.b, vpRightGap: innerWidth - outer.r, efp, pts };
});
const samplePx = async (p, pts, file) => {
  const buf = await p.screenshot(); writeFileSync(join(OUT, file + '.png'), buf);
  return p.evaluate(async ({ d, pts }) => { const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const o = {}; for (const [k, [px, py]] of Object.entries(pts)) { const v = x.getImageData(Math.floor(px), Math.floor(py), 1, 1).data; o[k] = [v[0], v[1], v[2]]; } return o; }, { d: buf.toString('base64'), pts });
};
for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) {
  const k = `${w}x${h}`; res.ring[k] = {};
  let p = await pg(w, h); await p.goto(B + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(500);
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.locator('.v-next').focus(); await p.waitForTimeout(50);
  const a = await ringProbe(p); a.fv = await p.evaluate(() => document.querySelector('.v-next').matches(':focus-visible')); a.px = await samplePx(p, a.pts, `rev-ring-portfolio-${k}`); res.ring[k].portfolio = a;
  const nb = a.next; const cx = Math.max(0, nb[0] - 90), cy = Math.max(0, nb[1] - 80);
  await p.screenshot({ path: join(OUT, `rev-ring-portfolio-${k}-zoom.png`), clip: { x: cx, y: cy, width: Math.min(160, w - cx), height: Math.min(h - cy, 140) } });
  await p.context().close();
  if (w === 320) continue;
  p = await pg(w, h); await p.goto(H + 'viewer-caption.html', { waitUntil: 'load' }); await p.waitForTimeout(300);
  await p.keyboard.press('Tab'); await p.locator('.v-next').focus(); await p.waitForTimeout(50);
  const s = await ringProbe(p); s.fv = await p.evaluate(() => document.querySelector('.v-next').matches(':focus-visible')); s.px = await samplePx(p, s.pts, `rev-ring-specimen-${k}`); res.ring[k].specimen = s;
  const sb = s.next; const sx = Math.max(0, sb[0] - 90), sy = Math.max(0, sb[1] - 80);
  await p.screenshot({ path: join(OUT, `rev-ring-specimen-${k}-zoom.png`), clip: { x: sx, y: sy, width: Math.min(160, w - sx), height: Math.min(h - sy, 140) } });
  await p.context().close();
}
for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) {
  const p = await pg(w, h); await p.goto(B + 'project.html?viewer=g-reception:7', { waitUntil: 'load' }); await p.waitForTimeout(500);
  res.ring[`${w}x${h}`].layout = await p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; return { photo: g('[data-vphoto]'), cap: g('[data-vcap]'), more: g('.v-more'), prev: g('.v-prev'), next: g('.v-next'), mid: g('[data-vmid]') }; });
  await shot(p, `rev-more-${w}x${h}`); await p.context().close();
}
{ const p = await pg(390, 844, { reducedMotion: 'reduce' }); await p.goto(B + 'project.html?viewer=g-reception:8&vfilm=playing&cc=1', { waitUntil: 'load' }); await p.waitForTimeout(500); const g = await p.evaluate(geom); res.reduced = { gaps: g.gaps, overPic: g.overPic, R: g.R, reduce: await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), dataMotion: await p.evaluate(() => document.documentElement.dataset.motion || null) }; await shot(p, 'rev-film-playing-390x844-reduced'); await p.context().close(); }

for (const [w, h] of [[1024, 768], [1440, 900]]) {
  const p = await pg(w, h); await p.goto(B + 's-story-media.html', { waitUntil: 'load' }); await p.waitForTimeout(400);
  res.pages[`story-${w}`] = await p.evaluate(() => ['m1', 'm1p'].map((id) => { const s = document.getElementById(id), m = s.querySelector('.sm-wide').getBoundingClientRect(), l = s.querySelector('.sm-label').getBoundingClientRect(); return { id, matL: m.left, matR: m.right, labL: l.left, labR: l.right, dL: +(l.left - m.left).toFixed(1), dR: +(l.right - m.right).toFixed(1) }; }));
  await p.evaluate(() => document.getElementById('m1p').scrollIntoView({ block: 'end' })); await p.waitForTimeout(400); await shot(p, `rev-story-m1p-${w}x${h}`);
  await p.context().close();
}
{ const p = await pg(1024, 768); await p.goto(B + 'films.html', { waitUntil: 'load' }); await p.waitForTimeout(400);
  res.pages.films1024 = await p.evaluate(() => { const pill = document.querySelector('.play-pill'); const sec = pill.closest('section') || document; const mat = sec.querySelector('.mat'); const img = mat.querySelector('img'); return { pillTop: pill.getBoundingClientRect().top, pillBottom: pill.getBoundingClientRect().bottom, matTop: mat.getBoundingClientRect().top, posterTop: img.getBoundingClientRect().top, posterBottom: img.getBoundingClientRect().bottom }; });
  await shot(p, 'rev-films-1024x768'); await p.context().close(); }
{ const p = await pg(1440, 900); await p.goto(B + 'films.html', { waitUntil: 'load' }); await p.waitForTimeout(400); res.pages.films1440 = await p.evaluate(() => document.querySelector('.play-pill').getBoundingClientRect().toJSON()); await shot(p, 'rev-films-1440x900'); await p.context().close(); }
for (const n of [4, 2]) for (const w of [1024, 1440]) {
  const p = await pg(w, 800); await p.goto(B + 'collection.html', { waitUntil: 'load' }); await p.waitForTimeout(400);
  res.pages[`coll-${n}-${w}`] = await p.evaluate((n) => { const g = document.querySelector('.cards--grid'); [...g.children].slice(n).forEach((e) => e.remove()); const r = g.getBoundingClientRect(); const cards = [...g.children].map((e) => e.getBoundingClientRect()); return { count: g.children.length, gridL: r.left, gridR: r.right, cardL: Math.min(...cards.map((c) => c.left)), cardR: Math.max(...cards.map((c) => c.right)), vw: innerWidth }; }, n);
  await p.evaluate(() => document.querySelector('.cards--grid').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
  await shot(p, `rev-collection-${n}up-${w}`);
  await p.context().close();
}
await b.close();
writeFileSync(join(OUT, 'rev-s2-026-probe.json'), JSON.stringify(res, null, 1));
console.log('done');
