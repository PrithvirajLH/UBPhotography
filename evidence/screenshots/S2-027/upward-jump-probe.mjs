// Reviewer harness for REV-S2-027-01 (creative-reviewer). A model of the portfolio-motion-v3.1 §5 C2 text, not product code:
// band IO (rootMargin 0 0 -(innerHeight - y - 1) 0, y = 126 / 142), end sentinel, Rule, optional one-shot scrollend.
// Runs the §11 item 16 upward-jump cases (i) instant scrollTo top and (ii) Home key at 390x844 and 1440x900, with and
// without scrollend. ch1Offset 600 = the item 16 fixture (chapter 1 heading below the line at scrollY 0);
// ch1Offset 40 = chapter 1 heading top <= the line at scrollY 0 (the §5 C2 Why example's second branch).
// Run from the repo root: node evidence/screenshots/S2-027/upward-jump-probe.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const html = (ch1Offset, useSE) => `<!doctype html><html><head><style>
body{margin:0;font:16px sans-serif} #pre{height:${ch1Offset}px}
section{height:2200px} h2{margin:0;height:60px} #sentinel{height:1px} footer{height:1600px}
</style></head><body><div id="pre"></div><main>
${[1, 2, 3, 4, 5, 6].map(i => `<section><h2 id="h${i}">Chapter ${i}</h2></section>`).join('')}
<div id="sentinel"></div></main><footer></footer>
<script>
window.__log=[]; window.__current=null;
const y = () => innerWidth >= 1024 ? 142 : 126;
const hs=[...document.querySelectorAll('h2')];
let sentinelIn=false;
function rule(src){
  let cur=null; hs.forEach((h,i)=>{ if(h.getBoundingClientRect().top<=y()) cur=i+1; });
  if(sentinelIn){ const l=hs[hs.length-1].getBoundingClientRect(); if(l.bottom>0&&l.top<innerHeight) cur=hs.length; }
  window.__current=cur; window.__log.push(src+':'+cur);
}
const io=new IntersectionObserver(()=>rule('io'),{rootMargin:'0px 0px -'+(innerHeight-y()-1)+'px 0px'});
hs.forEach(h=>io.observe(h));
new IntersectionObserver(es=>{es.forEach(e=>sentinelIn=e.isIntersecting); rule('sentinel');}).observe(document.getElementById('sentinel'));
window.__se = ${useSE ? 'true' : 'false'} && ('onscrollend' in window);
if(window.__se) addEventListener('scrollend',()=>rule('scrollend'),{passive:true});
</script></body></html>`;

const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 600)))));
const docTop = (p, i) => p.evaluate(i => document.getElementById('h' + i).getBoundingClientRect().top + scrollY, i);
const jump = (p, top) => p.evaluate(t => window.scrollTo({ top: t, behavior: 'instant' }), top);

const out = { harness: 'evidence/screenshots/S2-027/upward-jump-probe.mjs', playwright: '1.66.0', runs: [] };
const browser = await chromium.launch();
out.browser = browser.version();
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const y = w >= 1024 ? 142 : 126;
  for (const ch1Offset of [600, 40]) for (const se of [true, false]) for (const mode of ['instant', 'home']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    await p.setContent(html(ch1Offset, se));
    await settle(p);
    // Start state, reached without relying on scrollend: ch5 heading into the band, then above the viewport top.
    const t5 = await docTop(p, 5);
    await jump(p, t5 - 50); await settle(p);
    await jump(p, t5 + 500); await settle(p);
    const start = await p.evaluate(() => window.__current);
    await p.evaluate(() => { window.__log = []; });
    if (mode === 'instant') await jump(p, 0);
    else { await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Home'); }
    await settle(p);
    const after = await p.evaluate(() => ({ cur: window.__current, log: window.__log, scrollY: scrollY, se: window.__se }));
    let followUp = null;
    if (!se && mode === 'instant' && ch1Offset === 600) {
      const t1 = await docTop(p, 1);
      await jump(p, t1 - 50); await settle(p);          // chapter 1 heading from below the line into the band
      followUp = await p.evaluate(() => window.__current);
    }
    out.runs.push({ viewport: `${w}x${h}`, line_y: y, ch1HeadingTopAtScroll0: ch1Offset, scrollend: after.se, mode,
      start_current: start, after_current: after.cur, after_log: after.log, after_scrollY: after.scrollY, followUp_ch1_into_band: followUp });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync('evidence/screenshots/S2-027/upward-jump-probe.json', JSON.stringify(out, null, 1));
for (const r of out.runs) console.log(r.viewport, 'ch1@' + r.ch1HeadingTopAtScroll0, 'se=' + r.scrollend, r.mode, 'start=' + r.start_current, 'after=' + r.after_current, JSON.stringify(r.after_log), r.followUp_ch1_into_band === null ? '' : 'followUp=' + r.followUp_ch1_into_band);
