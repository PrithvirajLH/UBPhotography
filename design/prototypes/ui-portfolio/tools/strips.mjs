// strips.mjs - viewport-height strips of a page for designer inspection: node tools/strips.mjs <page> <w> <h> <n> [startY]
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { PW, BASE } from './pw.mjs';
const [p, w = 390, h = 844, n = 4, y0 = 0] = process.argv.slice(2);
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const b = await PW.chromium.launch(); const pg = await b.newPage({ viewport: { width: +w, height: +h } });
await pg.goto(BASE + p, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
await pg.evaluate(async () => { document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
for (let k = 0; k < +n; k++) { await pg.evaluate((y) => scrollTo(0, y), +y0 + k * (+h - 60)); await pg.waitForTimeout(250); const f = `strip-${p.replace(/[^a-z0-9-]/gi, '_')}-${w}-${k}.png`; await pg.screenshot({ path: join(OUT, f) }); console.log(f); }
await b.close();
