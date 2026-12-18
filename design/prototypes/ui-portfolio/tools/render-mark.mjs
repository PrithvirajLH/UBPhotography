// render-mark.mjs - rasterises the watermark master assets/watermark/ub-mark-placeholder.svg to a transparent PNG
// (1600 x 897) with Playwright Chromium, so the pipelines (sharp at build, Images binding .draw() in admin) get a raster mark.
//   node design/prototypes/ui-portfolio/tools/render-mark.mjs      (needs serve.mjs on 127.0.0.1:4185)
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PW, BASE } from './pw.mjs';
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'watermark', 'ub-mark-placeholder-1600.png');
const b = await PW.chromium.launch();
const pg = await b.newPage({ viewport: { width: 1600, height: 897 } });
await pg.goto(BASE + 'wm-master.html', { waitUntil: 'load' });
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(300);
await pg.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: 1600, height: 897 } });
await b.close();
console.log(out);
