// Reviewer contact sheets for REV-S1-006-01: node reviewer-sheet.mjs <out> <cols> <cellW> <sx,sy,sw,sh> <file:label>...
// Crops each capture (source px) and lays them out with labels; rendered by Chromium via setContent (no files written besides <out>).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const req = createRequire((process.env.UB_PLAYWRIGHT || 'C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules') + '/package.json');
const { chromium } = req('playwright');
const DIR = new URL('./', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const [out, cols, cellW, crop, ...items] = process.argv.slice(2);
const [sx, sy, sw, sh] = crop.split(',').map(Number);
const cw = +cellW, ch = Math.round(cw * sh / sw);
const cells = items.map((it) => { const [f, label] = it.split(':'); const b64 = readFileSync(DIR + (f.includes('.') ? f : f + '.png')).toString('base64');
  return `<figure><div class=c style="width:${cw}px;height:${ch}px"><img src="data:image/${f.endsWith('.jpg') ? 'jpeg' : 'png'};base64,${b64}" style="position:absolute;left:${-sx * cw / sw}px;top:${-sy * cw / sw}px;width:auto;transform-origin:0 0;transform:scale(${cw / sw})"></div><figcaption>${label || f}</figcaption></figure>`; }).join('');
const html = `<style>body{margin:0;background:#888;font:12px system-ui;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px;padding:6px;width:max-content}figure{margin:0}.c{position:relative;overflow:hidden}figcaption{color:#fff;padding:2px 0}</style>${cells}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 300 } });
await p.setContent(html); await p.waitForTimeout(300);
await p.screenshot({ path: DIR + out + '.png', fullPage: true }); await b.close(); console.log('wrote', out);
