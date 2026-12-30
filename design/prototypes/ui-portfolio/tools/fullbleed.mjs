// Full-bleed geometry and file choice (S2-014 rework, DEF-S2-014-01). Writes screenshots/fullbleed.json (tracked) and
// captures screenshots/ui-portfolio-fullbleed-<id>-<w>.png (git-ignored).
import { PW, BASE } from './pw.mjs';
import { writeFileSync } from 'node:fs';
const VP = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const CASES = [['s-story-media.html', 'm1', 'landscape'], ['s-story-media.html', 'm1p', 'portrait'], ['project.html', 's-sangeet', 'landscape (project Sangeet)']];
const b = await PW.chromium.launch(); const out = [];
for (const [w, h] of VP) for (const dpr of [1, 2.75]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); const p = await ctx.newPage();
  for (const [page, id, kind] of CASES) {
    await p.goto(BASE + page, { waitUntil: 'load' });
    const sel = page === 'project.html' ? `#${id} .sm-wide` : `#${id} .sm-wide`;
    await p.locator(sel).scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await p.evaluate((s) => new Promise((r) => { const i = document.querySelector(s + ' img'); if (i.complete) r(); else i.onload = r; setTimeout(r, 3000); }), sel);
    const m = await p.evaluate((s) => { const mat = document.querySelector(s), im = mat.querySelector('img'), a = im.getBoundingClientRect(), mm = mat.getBoundingClientRect(), cs = getComputedStyle(im);
      return { mat: [Math.round(mm.width), Math.round(mm.height)], photo: [Math.round(a.width * 10) / 10, Math.round(a.height * 10) / 10], intrinsicRatio: +(im.naturalWidth / im.naturalHeight).toFixed(4), renderedRatio: +(a.width / a.height).toFixed(4), objectFit: cs.objectFit, aspect: cs.aspectRatio, heightCap: innerHeight - 200, sizes: im.sizes, currentSrc: im.currentSrc.split('/').pop(), docScrollWidth: document.documentElement.scrollWidth }; }, sel);
    m.cropped = Math.abs(m.intrinsicRatio - m.renderedRatio) > 0.01; out.push({ page, id, kind, viewport: `${w}x${h}`, dpr, ...m });
    if (dpr === 1) await p.locator(sel).screenshot({ path: `screenshots/ui-portfolio-fullbleed-${id}-${w}.png` });
  }
  await ctx.close();
}
await b.close(); writeFileSync('screenshots/fullbleed.json', JSON.stringify(out, null, 1));
for (const r of out) console.log(r.id.padEnd(10), r.viewport.padEnd(10), String(r.dpr).padEnd(5), 'photo', r.photo.join('x').padEnd(14), 'mat', r.mat.join('x').padEnd(10), 'crop', r.cropped, r.currentSrc);
