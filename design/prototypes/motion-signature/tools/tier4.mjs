// tools/tier4.mjs - Tier 4 and tier-routing checks (AC2):
//  (1) the rest composition is the same DOM at every tier: stage + rail + wall label of T4 vs T1 / T2 / T3 at rest
//      (390 x 844 @2.75 and 1440 x 900 @2), pixel-identical expected (tiers.md 6 quality bar);
//  (2) reduced motion (?reduced=1) and ?tier=4 fetch no motion module (no t3.js, t12-*.js, glsl.js or three);
//  (3) with WebGL disabled in the browser (--disable-3d-apis): ?tier=4 renders the complete composition, the automatic
//      selection lands on T3 (rule C1), and a forced ?tier=2 falls back to T3 instead of failing.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, open, save, decodePNG, encodePNG, ROOT } from './lib.mjs';

const out = { restIdentity: [], restIdentitySummary: [], noMotionJs: [], webglDisabled: [] };
// (1) v2 (DEF-S1-006-05): REPS independent page loads per tier; each canvas tier and a second Tier 4 load are compared with the
// first Tier 4 load (the T4-vs-T4 rows are the control: any difference there is not caused by a tier). Differing pixels are
// split into "inside the photo" and "outside the photo" (mat, blades, rail, label), and a diff map is written to screenshots/
// for every comparison above 0.5 % differing pixels (red = differs, brightness = max channel difference x 8).
const REPS = +(process.argv[process.argv.indexOf('--reps') + 1] || 5) || 5;
const SHOTS = join(ROOT, 'screenshots');
let browser = await launch();
for (const [vp, dpr] of [[[390, 844], 2.75], [[1440, 900], 2]]) {
  const cap = async (t) => {
    const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dpr, isMobile: vp[0] < 600, hasTouch: vp[0] < 600 });
    const page = await ctx.newPage(); await open(page, `tier=${t}&clock=manual`);
    await page.evaluate(() => __ubPerf.clock.step(16.667));
    // guard (v2): the page is ready at load, but the photo uses decoding=async and may paint a frame later; wait for its decode
    // and two frames so a capture can never catch a partly painted photo (one plausible cause of S1-006's full-clip outlier)
    await page.evaluate(async () => { try { await document.querySelector('#photo').decode(); } catch { /* already decoded */ } await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const geo = await page.evaluate(() => { const a = document.querySelector('#stage').getBoundingClientRect(), b = document.querySelector('#label').getBoundingClientRect(), p = document.querySelector('#photo').getBoundingClientRect(); return { box: { x: 0, y: a.top, width: innerWidth, height: Math.ceil(b.bottom - a.top + 8) }, photo: { x: p.left, y: p.top - a.top, w: p.width, h: p.height } }; });
    const img = decodePNG(await page.screenshot({ clip: geo.box }));
    await ctx.close();
    return { img, photo: geo.photo };
  };
  for (let rep = 0; rep < REPS; rep++) {
    const ref = await cap(4);
    for (const t of [4, 1, 2, 3]) {
      const B = await cap(t); const A = ref.img; const ph = ref.photo;
      let diff = 0, inPhoto = 0, maxd = 0, maxIn = 0, maxOut = 0; const map = new Uint8Array(A.w * A.h * 3);
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const i = (y * A.w + x) * 4; const d = Math.max(Math.abs(A.data[i] - B.img.data[i]), Math.abs(A.data[i + 1] - B.img.data[i + 1]), Math.abs(A.data[i + 2] - B.img.data[i + 2]));
        const g = (A.data[i] * 0.3 + A.data[i + 1] * 0.59 + A.data[i + 2] * 0.11) * 0.35; map[(y * A.w + x) * 3] = map[(y * A.w + x) * 3 + 1] = map[(y * A.w + x) * 3 + 2] = g;
        if (!d) continue;
        diff++; maxd = Math.max(maxd, d); map[(y * A.w + x) * 3] = Math.min(255, 96 + d * 8); map[(y * A.w + x) * 3 + 1] = 0; map[(y * A.w + x) * 3 + 2] = 0;
        const cx = (x + 0.5) / dpr, cy = (y + 0.5) / dpr;
        if (cx >= ph.x && cx < ph.x + ph.w && cy >= ph.y && cy < ph.y + ph.h) { inPhoto++; maxIn = Math.max(maxIn, d); } else maxOut = Math.max(maxOut, d);
      }
      const share = diff / (A.w * A.h);
      const row = { viewport: vp.join('x'), rep, compare: t === 4 ? 'T4 vs T4 (control)' : `T4 vs T${t} at rest`, pixels: A.w * A.h, differing: diff, sharePct: +(100 * share).toFixed(3), inPhoto, outsidePhoto: diff - inPhoto, maxChannelDiff: maxd, maxInPhoto: maxIn, maxOutsidePhoto: maxOut, diffMap: null };
      if (share > 0.005) { row.diffMap = `screenshots/tier4-diff-${vp[0]}-T4vsT${t}-rep${rep}.png`; writeFileSync(join(ROOT, row.diffMap), encodePNG(A.w, A.h, map)); }
      out.restIdentity.push(row);
    }
  }
}
for (const vp of ['390x844', '1440x900']) for (const c of ['T4 vs T4 (control)', 'T4 vs T1 at rest', 'T4 vs T2 at rest', 'T4 vs T3 at rest']) {
  const rows = out.restIdentity.filter((r) => r.viewport === vp && r.compare === c);
  out.restIdentitySummary.push({ viewport: vp, compare: c, runs: rows.length, runsWithAnyDiff: rows.filter((r) => r.differing).length, runsOver0_5pct: rows.filter((r) => r.sharePct > 0.5).length,
    maxDiffering: Math.max(...rows.map((r) => r.differing)), maxOutsidePhoto: Math.max(...rows.map((r) => r.outsidePhoto)), maxChannelDiffOutsidePhoto: Math.max(...rows.map((r) => r.maxOutsidePhoto)), maxChannelDiffInPhoto: Math.max(...rows.map((r) => r.maxInPhoto)) });
}
console.table(out.restIdentitySummary);

for (const q of ['reduced=1', 'tier=4', 'tier=3', 'tier=2&renderer=raw', 'tier=2&renderer=three']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage(); const reqs = [];
  page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.endsWith('.js')) reqs.push(u.pathname.split('/').slice(-2).join('/')); });
  await open(page, q); await page.waitForTimeout(500);
  const t = await page.evaluate(() => __ubPerf.tier.tier);
  const motion = reqs.filter((p) => !/shell\.js|core\.js/.test(p));
  out.noMotionJs.push({ query: q, tier: t, jsRequested: reqs.join(' '), motionModules: motion.join(' ') || 'none', pass: q === 'reduced=1' || q === 'tier=4' ? motion.length === 0 && t === 4 : true });
  await ctx.close();
}
console.table(out.noMotionJs);
await browser.close();

browser = await launch(['--disable-3d-apis']);
for (const q of ['tier=4', '', 'tier=2']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await open(page, q || 'x=1');
  const s = await page.evaluate(() => ({ tier: __ubPerf.tier.tier, reasons: __ubPerf.tier.reasons.join('; '), canvases: document.querySelectorAll('canvas').length, img: document.querySelector('#photo').complete && document.querySelector('#photo').naturalWidth > 0, rail: !document.querySelector('#rail').hidden, label: document.querySelector('#label').textContent }));
  await page.evaluate(() => __ubPerf.input('next')); await page.waitForTimeout(1200);
  const after = await page.evaluate(() => ({ shown: __ubPerf.shown.i, count: document.querySelector('#count').textContent }));
  out.webglDisabled.push({ query: q || '(automatic)', ...s, afterNext: after, pageErrors: errs.length, pass: errs.length === 0 && s.img && s.rail && after.shown === 1 && (q === '' ? s.tier === 3 : q === 'tier=4' ? s.tier === 4 : s.tier === 3) });
  await ctx.close();
}
console.table(out.webglDisabled.map((r) => ({ ...r, afterNext: JSON.stringify(r.afterNext), label: r.label.slice(0, 40) })));
await browser.close();
save('tier4.json', { measuredAt: new Date().toISOString(), ...out });
