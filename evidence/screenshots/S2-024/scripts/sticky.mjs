import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA, 'npm-cache', '_npx'); let pwp; for (const d of readdirSync(base)) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p,'package.json')) && JSON.parse(readFileSync(join(p,'package.json'),'utf8')).version==='1.66.0') pwp=p; }
const pw = await import(pathToFileURL(join(pwp,'index.mjs')).href); const { chromium } = pw.default ?? pw;
const [HOME, OUT, J] = process.argv.slice(2); const b = await chromium.launch(); const out = {};
for (const w of [390, 1440]) { const c = await b.newContext({ viewport: { width: w, height: w===390?844:900 } }); const p = await c.newPage(); await p.goto(HOME + 'chapter-bar.html', { waitUntil: 'networkidle' });
  const end = await p.evaluate(() => document.querySelector('.story-body').getBoundingClientRect().bottom + scrollY); out[w] = {};
  for (const off of [140, 100, 60, 0, -200]) { await p.evaluate((y) => scrollTo(0, y), end - off); await p.waitForTimeout(150);
    out[w][off] = await p.evaluate(() => { const bar = document.querySelector('.chapter-bar').getBoundingClientRect(); const bb = document.querySelector('.story-body').getBoundingClientRect().bottom; const a = document.querySelector('[data-after-story]').getBoundingClientRect().top; return { barTop: bar.top, barBottom: bar.bottom, bodyBottom: bb, afterTop: a, overlapsAfter: bar.bottom > a + 0.5 }; });
    if (off === 60) await p.screenshot({ path: join(OUT, `rev-chipbar-sticky-end-leaving-${w}.png`) }); }
  await c.close(); }
await b.close(); writeFileSync(J, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
