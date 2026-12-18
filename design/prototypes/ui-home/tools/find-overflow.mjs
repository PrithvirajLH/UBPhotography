// find-overflow.mjs - lists elements whose right edge passes the viewport (designer debugging aid).
//   node design/prototypes/ui-home/tools/find-overflow.mjs <url> [width]
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
const pw = process.env.PW_MODULE || readdirSync(base).map((d) => join(base, d, 'node_modules', 'playwright')).find((p) => existsSync(join(p, 'package.json')));
const { chromium } = await import(pathToFileURL(join(pw, 'index.mjs')).href);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +(process.argv[3] || 390), height: 844 } });
await pg.goto(process.argv[2], { waitUntil: 'load' });
console.log(await pg.evaluate(() => { const vw = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5 && !e.closest('.scroller')).slice(0, 12).map((e) => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.textContent || '').trim().slice(0, 40)); }));
await b.close();
