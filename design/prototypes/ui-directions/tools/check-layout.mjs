// check-layout.mjs - designer self-check for the S1-002 prototypes (NOT review or QA evidence).
// No project install: it loads the Playwright 1.66 library that `npx -y playwright@1.66` already cached.
//   node design/prototypes/ui-directions/tools/check-layout.mjs <path-to-npx-cache>/node_modules/playwright [baseUrl] [browser]
// Needs serve.mjs running (default base http://127.0.0.1:4173). Browser: chromium (default) | firefox | webkit.
// Per page and width it reports: horizontal overflow, first-viewport Contact button and hero photo (390 x 844),
// smallest rendered paragraph text, interactive targets under 24 x 24 CSS px, and bytes/images loaded with no scroll.
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const pwPath = process.argv[2];
if (!pwPath) { console.error('usage: node check-layout.mjs <playwright package dir> [baseUrl] [browser]'); process.exit(2); }
const base = process.argv[3] || 'http://127.0.0.1:4173';
const browserName = process.argv[4] || 'chromium';
const pw = await import(pathToFileURL(join(pwPath, 'index.mjs')).href);
const browser = await pw[browserName].launch();
const pages = ['d1/home', 'd1/story', 'd2/home', 'd2/story', 'd3/home', 'd3/story'];
const widths = [[390, 844, 2.75], [320, 640], [360, 740], [375, 812], [390, 844], [414, 896], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
let problems = 0;
for (const p of pages) {
  for (const [w, h, dpr = 1] of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    await page.goto(`${base}/${p}.html`, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const de = document.documentElement;
      const vw = innerWidth, vh = innerHeight;
      const btn = document.querySelector('.site-header .btn-contact').getBoundingClientRect();
      const heroImg = document.querySelector('main img');
      const hb = heroImg.getBoundingClientRect();
      const fs = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent).map((e) => parseFloat(getComputedStyle(e).fontSize));
      // body copy = reading text; secondary = labels, captions, credits, hints, fine print
      const minBody = Math.min(...fs('.lede, .story-text p, .contact-body, .about-body, .about > p:not(.room), .svc p, .service-list p, .field input, .field textarea'));
      const minSecondary = Math.min(...fs('main figcaption, main .label, main .meta, main .credit, main .fine, main .hint, main .kicker, main small'));
      const small = [...document.querySelectorAll('a[href], button, input, textarea')].filter((e) => {
        if (!e.offsetParent || e.closest('dialog')) return false;
        const b = e.getBoundingClientRect();
        // inline text links inside a sentence are exempt (SC 2.5.8 inline exception)
        if (getComputedStyle(e).display === 'inline' && e.closest('p')) return false;
        return b.width < 24 || b.height < 24;
      }).map((e) => (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 20));
      const res = performance.getEntriesByType('resource');
      const imgs = res.filter((x) => /\.(jpe?g|png|webp|avif)$/.test(x.name));
      const fonts = res.filter((x) => /\.woff2$/.test(x.name));
      const bytes = res.reduce((s, x) => s + (x.encodedBodySize || 0), 0) + (performance.getEntriesByType('navigation')[0]?.encodedBodySize || 0);
      return {
        overflow: de.scrollWidth - vw,
        contactVisible: btn.top >= 0 && btn.bottom <= vh && btn.right <= vw && btn.width >= 44 && btn.height >= 44,
        heroInView: hb.top < vh && hb.bottom > 0 && heroImg.complete && heroImg.naturalWidth > 0,
        heroFile: (heroImg.currentSrc || '').split('/').pop(),
        heroVisiblePx: Math.round(Math.max(0, Math.min(hb.bottom, vh) - Math.max(hb.top, 0))),
        minBody, minSecondary, small, imgCount: imgs.length, imgKB: Math.round(imgs.reduce((s, x) => s + x.encodedBodySize, 0) / 1024),
        fontKB: Math.round(fonts.reduce((s, x) => s + x.encodedBodySize, 0) / 1024), totalKB: Math.round(bytes / 1024)
      };
    });
    const bad = r.overflow > 0 || !r.contactVisible || !r.heroInView || r.minBody < 16 || r.small.length;
    if (bad) problems++;
    console.log(`${bad ? 'CHECK' : 'ok   '} ${p.padEnd(9)} ${String(w).padStart(4)}x${h}@${dpr}  overflow=${r.overflow}  contact=${r.contactVisible}  hero=${r.heroInView} (${r.heroVisiblePx}px, ${r.heroFile})  body=${r.minBody}px secondary=${r.minSecondary}px  imgs=${r.imgCount}/${r.imgKB}KB fonts=${r.fontKB}KB total=${r.totalKB}KB${r.small.length ? '  small:' + r.small.join(' | ') : ''}`);
    await ctx.close();
  }
}
await browser.close();
console.log(`\n${browserName}: ${problems} page/width combinations need attention`);
