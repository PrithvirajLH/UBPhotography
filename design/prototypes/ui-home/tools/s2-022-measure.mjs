// s2-022-measure.mjs - designer's working measurements for the ds-v1.3 / ui-home v1.3 patch (S2-022; REV-S2-020-01).
// Not review evidence: reviewers measure themselves. Needs the prototype server and Playwright 1.66.0 from the npx cache
// (`npx -y playwright@1.66.0 --version`; or set PW_MODULE to the playwright package folder).
//   node design/prototypes/ui-home/serve.mjs 4177
//   node design/prototypes/ui-home/tools/s2-022-measure.mjs [baseUrl] [outDir]
// Writes <outDir>/s2-022-*.png and prints JSON: O-2 title-block line counts, #films gaps, E4c strip, hero print shadow,
// viewer caption reservation geometry (viewer-caption.html), Tier 4 swap spacing.
import { readdirSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const pwPath = (() => { if (process.env.PW_MODULE) return process.env.PW_MODULE; const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx'); for (const d of existsSync(base) ? readdirSync(base) : []) { const p = join(base, d, 'node_modules', 'playwright'); const pj = join(p, 'package.json'); if (existsSync(pj) && JSON.parse(readFileSync(pj, 'utf8')).version === '1.66.0') return p; } throw new Error('playwright 1.66.0 not found: set PW_MODULE'); })();
const pw = await import(pathToFileURL(join(pwPath, 'index.mjs')).href);
const { chromium } = pw.default ?? pw;
const BASE = process.argv[2] || 'http://127.0.0.1:4177/';
const OUT = process.argv[3] || join(fileURLToPath(new URL('..', import.meta.url)), 'screenshots');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const out = { base: BASE, when: new Date().toISOString() };
const prod = async (p) => { await p.evaluate(() => { const b = document.querySelector('[data-banner]'); if (b) b.remove(); document.documentElement.style.setProperty('--banner-h', '0px'); }); await p.waitForTimeout(200); };
const LINES = `(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); const lh=parseFloat(getComputedStyle(el).lineHeight); return {lines: Math.round(b.height/lh), top:+b.top.toFixed(1), bottom:+b.bottom.toFixed(1), h:+b.height.toFixed(1), lineHeight: lh, text: el.textContent.trim().slice(0,60)}; }`;

// 1. O-2: H1 and wall-label title line counts and the label top against the fold (index.html first view)
out.o2 = {};
for (const [w, h] of [[1024, 768], [1440, 900]]) for (const mode of ['demo', 'production']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(BASE + 'index.html', { waitUntil: 'networkidle' }); if (mode === 'production') await prod(p);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  out.o2[`${w}x${h}-${mode}`] = await p.evaluate(`(()=>{const L=${LINES}; const lab=document.querySelector('.easel-fig .wall-label'); const st=document.querySelector('.sig .stage').getBoundingClientRect(); const rail=document.querySelector('.sig .rail').getBoundingClientRect(); return {fold: innerHeight, stage:{y:+st.top.toFixed(1), bottom:+st.bottom.toFixed(1), w:+st.width.toFixed(1)}, railBottom:+rail.bottom.toFixed(1), h1:L(document.querySelector('.sig-text h1')), labelTitle:L(lab.querySelector('.title')), labelTop:+lab.getBoundingClientRect().top.toFixed(1), labelTopVsFold:+(lab.getBoundingClientRect().top-innerHeight).toFixed(1), h1TopVsFold:+(document.querySelector('.sig-text h1').getBoundingClientRect().top-innerHeight).toFixed(1)}})()`);
  await p.screenshot({ path: join(OUT, `s2-022-o2-firstview-${w}x${h}-${mode}-chromium.png`) });
  await ctx.close();
}

// 2. #films and the other teaser bands at 390 x 844 (gap under the lowest content) + capture; 768/1440 regression
out.teasers = {};
for (const [w, h] of [[390, 844], [320, 568], [768, 1024], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(BASE + 'index.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  out.teasers[w] = await p.evaluate(() => [...document.querySelectorAll('section.teaser')].map((s) => {
    let maxB = 0; s.querySelectorAll('*').forEach((e) => { const b = e.getBoundingClientRect(); if (b.height > 0 && b.width > 0 && e.children.length === 0 && getComputedStyle(e).visibility !== 'hidden') maxB = Math.max(maxB, b.bottom); });
    const cta = s.querySelector('.t-body .link-view'); const sb = s.getBoundingClientRect().bottom;
    return { id: s.id, surface: s.dataset.surface, paddingBottom: getComputedStyle(s).paddingBottom, gapLowestContent: +(sb - maxB).toFixed(1), gapUnderCtaBox: cta ? +(sb - cta.getBoundingClientRect().bottom).toFixed(1) : null };
  }));
  if (w === 390) { const f = p.locator('#films'); await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); await f.screenshot({ path: join(OUT, 's2-022-films-390x844-chromium.png') }); }
  await ctx.close();
}

// 3. E4c strip and Easel tokens in use at 390 and 1440
out.easel = {};
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(BASE + 'index.html', { waitUntil: 'networkidle' }); await prod(p);
  out.easel[w] = await p.evaluate(() => { const e = document.querySelectorAll('.e4c'); const cs = getComputedStyle(document.documentElement); return { e4c: [...e].map((x) => { const b = x.getBoundingClientRect(); return { w: +b.width.toFixed(2), h: +b.height.toFixed(2) }; }), stageShadow: getComputedStyle(document.querySelector('.sig .stage')).boxShadow, chamferTop: getComputedStyle(document.querySelector('.sig .stage')).getPropertyValue('--chT0') + ' -> ' + getComputedStyle(document.querySelector('.sig .stage')).getPropertyValue('--chT1'), swapToken: cs.getPropertyValue('--motion-t4-swap-minSpacingMs').trim() }; });
  await ctx.close();
}

// 4. hero print shadow >= 1024 (home-hero-first.html, production)
out.hero = {};
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(BASE + 'home-hero-first.html', { waitUntil: 'networkidle' }); await prod(p);
  out.hero[`${w}x${h}`] = await p.evaluate(() => { const m = document.querySelector('.hero-print .mat'); const b = m.getBoundingClientRect(); return { w: +b.width.toFixed(1), h: +b.height.toFixed(1), shadow: getComputedStyle(m).boxShadow }; });
  await ctx.close();
}

// 5. viewer caption reservation geometry (viewer-caption.html): standard 390 x 844 and compact 844 x 390
out.viewer = {};
if ((await (await fetch(BASE + 'viewer-caption.html')).status) === 200) for (const [w, h] of [[390, 844], [844, 390], [375, 667], [320, 568]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(BASE + 'viewer-caption.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
  out.viewer[`${w}x${h}`] = await p.evaluate(() => {
    const r = (el, o) => { const b = el.getBoundingClientRect(); return { x: +(b.left - o.left).toFixed(1), y: +(b.top - o.top).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), bottom: +(b.bottom - o.top).toFixed(1), right: +(b.right - o.left).toFixed(1) }; };
    const R = document.querySelector('[data-r]'); const o = R.getBoundingClientRect();
    const cap = R.querySelector('.v-cap-text'), cr = R.querySelector('.v-credit'), tag = R.querySelector('.v-credit .ph'), ct = R.querySelector('.v-ct'), more = R.querySelector('.v-more');
    const lh = parseFloat(getComputedStyle(cap).lineHeight);
    const photo = document.querySelector('[data-photo]').getBoundingClientRect();
    const inside = (b) => b.x >= 0 && b.y >= 0 && b.right <= o.width + 0.05 && b.bottom <= o.height + 0.05;
    const res = { viewport: [innerWidth, innerHeight], mode: getComputedStyle(R).getPropertyValue('--mode').trim(), R: { w: +o.width.toFixed(1), h: +o.height.toFixed(1), y: +o.top.toFixed(1) }, photoArea: { w: +photo.width.toFixed(1), h: +photo.height.toFixed(1) },
      caption: { ...r(cap, o), lines: Math.round(cap.getBoundingClientRect().height / lh), clipped: cap.scrollHeight > cap.clientHeight + 1 }, credit: r(cr, o), tag: { ...r(tag, o), truncated: tag.scrollWidth > tag.clientWidth + 1, text: tag.textContent }, creditText: { ...r(ct, o), ellipsised: ct.scrollWidth > ct.clientWidth + 1 }, more: { ...r(more, o), ariaExpanded: more.getAttribute('aria-expanded'), ariaControls: more.getAttribute('aria-controls') } };
    res.allInsideR = [res.caption, res.credit, res.tag, res.more].every(inside);
    /* text content boxes (border box minus padding-right): the lines that must stay clear of More */
    const cbox = (el) => { const b = r(el, o); const pr = parseFloat(getComputedStyle(el).paddingRight) || 0; return { x: b.x, y: b.y, right: +(b.right - pr).toFixed(1), bottom: b.bottom }; };
    res.caption.contentRight = cbox(cap).right; res.credit.contentRight = cbox(cr).right;
    const ov = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
    res.moreOverlapsText = [cbox(cap), cbox(cr), res.tag, res.creditText].some((b) => ov(res.more, b));
    res.moreTargetMin44 = res.more.h >= 44 && res.more.w >= 44;
    return res;
  });
  await p.screenshot({ path: join(OUT, `s2-022-viewer-caption-${w}x${h}-chromium.png`) });
  await ctx.close();
}

// 6. Tier 4 swap spacing in the prototype: rapid Next presses, record the frame times at which the label changes
out.swaps = {};
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => { window.__sw = []; const lab = document.querySelector('[data-label]'); new MutationObserver(() => window.__sw.push(performance.now())).observe(lab, { childList: true }); });
  for (let i = 0; i < 4; i++) { await p.click('[data-next]'); await p.waitForTimeout(60); }
  await p.waitForTimeout(1500);
  out.swaps = await p.evaluate(() => { const t = window.__sw; return { swapTimes: t.map((x) => +x.toFixed(1)), spacings: t.slice(1).map((x, i) => +(x - t[i]).toFixed(1)), token: getComputedStyle(document.documentElement).getPropertyValue('--motion-t4-swap-minSpacingMs').trim() }; });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
