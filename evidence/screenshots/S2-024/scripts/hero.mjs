import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA, 'npm-cache', '_npx'); let pwp; for (const d of readdirSync(base)) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p,'package.json')) && JSON.parse(readFileSync(join(p,'package.json'),'utf8')).version==='1.66.0') pwp=p; }
const pw = await import(pathToFileURL(join(pwp,'index.mjs')).href); const { chromium } = pw.default ?? pw;
const [HOME, J] = process.argv.slice(2); const b = await chromium.launch(); const out = {};
for (const [w,h] of [[1024,768],[1440,900],[1920,1080]]) { const c = await b.newContext({ viewport:{width:w,height:h} }); const p = await c.newPage(); await p.goto(HOME+'home-hero-first.html',{waitUntil:'networkidle'});
 await p.evaluate(() => { const x = document.querySelector('[data-banner]'); if (x) x.remove(); document.documentElement.style.setProperty('--banner-h','0px'); }); await p.waitForTimeout(250);
 out[`${w}x${h}`] = await p.evaluate(() => { const m=document.querySelector('.hero-print .mat'); const q=m.getBoundingClientRect(); return { w:+q.width.toFixed(1), h:+q.height.toFixed(1), shadow:getComputedStyle(m).boxShadow, ox:+(q.width/106).toFixed(2), oy:+(q.height/106).toFixed(2) }; }); await c.close(); }
await b.close(); writeFileSync(J, JSON.stringify(out,null,1)); console.log(JSON.stringify(out));
