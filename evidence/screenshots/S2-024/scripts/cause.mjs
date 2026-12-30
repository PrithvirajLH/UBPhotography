import { readdirSync, existsSync, readFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA, 'npm-cache', '_npx'); let pwp; for (const d of readdirSync(base)) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p,'package.json')) && JSON.parse(readFileSync(join(p,'package.json'),'utf8')).version==='1.66.0') pwp=p; }
const pw = await import(pathToFileURL(join(pwp,'index.mjs')).href); const { chromium } = pw.default ?? pw;
const [HOME, OUTF] = process.argv.slice(2); const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4 }); const p = await c.newPage(); await p.goto(HOME + 'viewer-caption.html', { waitUntil: 'networkidle' });
for (let i=0;i<10;i++){ await p.keyboard.press('Tab'); if (await p.evaluate(()=>document.activeElement.classList.contains('v-next'))) break; }
const probe = async () => p.evaluate(() => { const n=document.querySelector('.v-next').getBoundingClientRect(); const x=n.left+28, y=n.top-3.5; const e=document.elementFromPoint(x,y); return { y, elAtRingTop: e.className, rPos: getComputedStyle(document.querySelector('.r')).position, navPos: getComputedStyle(document.querySelector('.v-nav')).position }; });
const before = await probe();
// pixel sample: luminance at ring top centre
const px = async () => { const buf = await p.screenshot({ clip: { x: 340, y: 784, width: 20, height: 2 } }); return buf.length; };
await p.screenshot({ path: OUTF + '-asis.png', clip: { x: 300, y: 770, width: 90, height: 74 } });
await p.addStyleTag({ content: '.v-nav{position:relative;z-index:1}' });
await p.screenshot({ path: OUTF + '-scratch-navz.png', clip: { x: 300, y: 770, width: 90, height: 74 } });
console.log(JSON.stringify(before)); await b.close();
