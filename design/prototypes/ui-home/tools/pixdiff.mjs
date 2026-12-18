// pixdiff.mjs - S2-019 working tool: pixel-compares two capture sets made by structure.mjs (screenshots/<a>-*.png vs <b>-*.png).
// For each pair it reports size, the count of differing pixels (any channel delta > 8) and their bounding box.
//   node design/prototypes/ui-home/tools/pixdiff.mjs <prefixA> <prefixB> [filter-substring] > out.json
// Uses Playwright's Chromium only as a canvas (no server needed); PW_MODULE or the npx cache as in measure.mjs.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const findPw = () => {
  if (process.env.PW_MODULE) return process.env.PW_MODULE;
  const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  for (const d of existsSync(base) ? readdirSync(base) : []) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p, 'package.json'))) return p; }
  throw new Error('playwright not found');
};
const PW = await import(pathToFileURL(join(findPw(), 'index.mjs')).href);
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const [A, B, F = ''] = process.argv.slice(2);
const names = readdirSync(DIR).filter((f) => f.startsWith(A + '-') && f.endsWith('.png') && f.includes(F)).map((f) => f.slice(A.length + 1));
const browser = await PW.chromium.launch();
const pg = await browser.newPage();
const out = [];
for (const n of names) {
  const fb = join(DIR, `${B}-${n}`);
  if (!existsSync(fb)) { out.push({ name: n, result: 'missing in ' + B }); continue; }
  const a = readFileSync(join(DIR, `${A}-${n}`)).toString('base64'), b = readFileSync(fb).toString('base64');
  if (a === b) { out.push({ name: n, result: 'identical' }); continue; }
  const r = await pg.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { result: 'size differs', a: [ia.width, ia.height], b: [ib.width, ib.height] };
    const px = (i) => { const c = new OffscreenCanvas(i.width, i.height); const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
    const da = px(ia), db = px(ib); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let k = 0; k < da.length; k += 4) {
      if (Math.abs(da[k] - db[k]) > 8 || Math.abs(da[k + 1] - db[k + 1]) > 8 || Math.abs(da[k + 2] - db[k + 2]) > 8) {
        n++; const p = k / 4, x = p % ia.width, y = (p / ia.width) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
      }
    }
    return n ? { result: 'pixels differ', size: [ia.width, ia.height], diffPixels: n, bbox: [x0, y0, x1, y1] } : { result: 'pixel-identical (encoding only)', size: [ia.width, ia.height] };
  }, [a, b]);
  out.push({ name: n, ...r });
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
