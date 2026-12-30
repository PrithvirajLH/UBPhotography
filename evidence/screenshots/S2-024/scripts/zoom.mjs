import { readdirSync, existsSync, readFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const base = join(process.env.LOCALAPPDATA, 'npm-cache', '_npx'); let pwp; for (const d of readdirSync(base)) { const p = join(base, d, 'node_modules', 'playwright'); if (existsSync(join(p,'package.json')) && JSON.parse(readFileSync(join(p,'package.json'),'utf8')).version==='1.66.0') pwp=p; }
const pw = await import(pathToFileURL(join(pwp,'index.mjs')).href); const { chromium } = pw.default ?? pw;
const [HOME, OUT] = process.argv.slice(2); const b = await chromium.launch();
for (const [w,h] of [[390,844],[844,390],[320,568]]) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 4 }); const p = await c.newPage(); await p.goto(HOME + 'viewer-caption.html', { waitUntil: 'networkidle' });
  for (let i=0;i<10;i++){ await p.keyboard.press('Tab'); if (await p.evaluate(()=>document.activeElement.classList.contains('v-next'))) break; }
  const m = await p.evaluate(()=>{const a=document.querySelector('.v-more').getBoundingClientRect(),n=document.querySelector('.v-next').getBoundingClientRect(); return {x:a.left-20,y:a.top-10,r:n.right+7,b:n.bottom}});
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-more-next-zoom-nextfocus.png`), clip:{x:m.x,y:m.y,width:Math.min(w,m.r)-m.x,height:Math.min(h,m.b)-m.y} });
  await p.focus('.v-more'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  await p.screenshot({ path: join(OUT, `rev-viewer-${w}x${h}-more-next-zoom-morefocus.png`), clip:{x:m.x,y:m.y,width:Math.min(w,m.r)-m.x,height:Math.min(h,m.b)-m.y} });
  await c.close(); }
await b.close(); console.log('ok');
