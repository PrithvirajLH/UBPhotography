// s2-022-overflow.mjs - horizontal overflow on the pages touched by ui-home v1.3 (S2-022). Usage: node s2-022-overflow.mjs [baseUrl]
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const pwPath = process.env.PW_MODULE || (() => { const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx'); for (const d of readdirSync(base)) { const pj = join(base, d, 'node_modules', 'playwright', 'package.json'); if (existsSync(pj) && JSON.parse(readFileSync(pj, 'utf8')).version === '1.66.0') return join(base, d, 'node_modules', 'playwright'); } throw new Error('playwright 1.66.0 not found'); })();
const pw = await import(pathToFileURL(join(pwPath, 'index.mjs')).href); const { chromium } = pw.default ?? pw;
const BASE = process.argv[2] || 'http://127.0.0.1:4177/';
const b = await chromium.launch(); const rows = [];
for (const p of ['index.html', 'home-hero-first.html', 's-teaser.html', 's-signature.html', 'viewer-caption.html']) for (const [w, h] of [[320, 568], [375, 667], [390, 844], [844, 390], [1024, 768], [1440, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); const pg = await c.newPage(); await pg.goto(BASE + p, { waitUntil: 'networkidle' });
  rows.push(`${p} ${w}x${h} overflowX=${await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth)}`); await c.close();
}
await b.close(); console.log(rows.join('\n'));
