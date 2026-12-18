// Reviewer zoom crops for REV-S1-006-01: node reviewer-zoom.mjs <name> <query> <vw> <vh> <dpr> <x> <y> <w> <h> [scrollY]
import { createRequire } from 'node:module';
const req = createRequire((process.env.UB_PLAYWRIGHT || 'C:/Users/user/AppData/Local/npm-cache/_npx/ccf626deb4330fb0/node_modules') + '/package.json');
const { chromium } = req('playwright');
const OUT = new URL('./', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const [name, query, vw, vh, dpr, x, y, w, h, sy] = process.argv.slice(2);
const b = await chromium.launch({ args: process.env.SW ? [] : ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: +dpr, isMobile: +vw < 800, hasTouch: +vw < 800 });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:4180/?' + query);
await p.waitForSelector(/freeze=/.test(query) ? 'html[data-frozen]' : 'html[data-ready]', { timeout: 30000 });
if (sy) await p.evaluate((s) => window.scrollTo(0, s), +sy);
await p.waitForTimeout(250);
const geo = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => +v.toFixed(2)); }; return { stage: r('#stage'), photo: r('#photo'), header: r('.site-header'), rail: r('#rail') }; });
await p.screenshot({ path: OUT + name + '.png', clip: { x: +x, y: +y, width: +w, height: +h } });
console.log(name, JSON.stringify(geo));
await b.close();
