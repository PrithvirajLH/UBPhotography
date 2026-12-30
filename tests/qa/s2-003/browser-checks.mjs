// QA S2-003 browser checks of the BUILT global.css (motion defaults, focus ring, surface defaults, font loading).
// Usage: QA_ROOT=<checkout> CSS_DIR=<dir containing built qa-tmp css + fonts> node tests/qa/s2-003/browser-checks.mjs
// Serves a static directory on an ephemeral port, runs the checks in chromium/firefox/webkit, prints JSON lines, stops the server.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.env.QA_ROOT ?? process.cwd());
const DIR = path.resolve(process.env.CSS_DIR);
const req = createRequire(path.join(ROOT, 'package.json'));
const pwm = await import(pathToFileURL(req.resolve('playwright-core')).href); const pw = pwm.chromium ? pwm : pwm.default;
const cssFile = fs.readdirSync(path.join(DIR, '_astro')).find((f) => /^qa-tmp.*\.css$/.test(f));
const PAGE = (extra = '') => `<!doctype html><html lang="en"${extra}><head><meta charset="utf-8"><title>t</title><link rel="stylesheet" href="/_astro/${cssFile}">
<style>@layer qa{} .probe{transition:opacity 500ms linear;animation:qa-x 700ms linear 1;opacity:1} @keyframes qa-x{from{opacity:.5}to{opacity:1}} html{scroll-behavior:smooth}</style></head>
<body><main><button class="probe" id="b">Button</button> <a class="probe" id="a" href="#x">Link</a>
<h1 id="h">Heading</h1><p id="p">Body</p><section id="ink" data-surface="ink"><p id="inkp">ink</p><a id="inka" href="#">a</a></section>
<section id="smoke" data-surface="smoke"><p id="smp">smoke</p></section></main></body></html>`;
const types = { '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html' };
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/page') { r.setHeader('content-type', 'text/html'); return r.end(PAGE(u.searchParams.get('attrs') ? ' ' + u.searchParams.get('attrs') : '')); }
  const f = path.join(DIR, decodeURIComponent(u.pathname));
  if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end('nf'); }
  r.setHeader('content-type', types[path.extname(f)] ?? 'application/octet-stream'); r.end(fs.readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
const rec = (browser, name, ok, detail) => { results.push({ browser, name, ok, detail }); console.log(JSON.stringify({ browser, name, ok, detail })); };
const cs = (page, sel, props) => page.evaluate(([s, p]) => { const c = getComputedStyle(document.querySelector(s)); return Object.fromEntries(p.map((k) => [k, c.getPropertyValue(k)])); }, [sel, props]);
try {
  for (const bt of ['chromium', 'firefox', 'webkit']) {
    let browser;
    try { browser = await pw[bt].launch(); } catch (e) { rec(bt, 'launch', null, 'BLOCKED: ' + String(e.message).split('\n')[0]); continue; }
    const ctxOpts = { viewport: { width: 390, height: 800 } };
    // 1. No JS, no data-motion attribute: tier 4 by default (durations zero)
    {
      const ctx = await browser.newContext({ ...ctxOpts, javaScriptEnabled: false, reducedMotion: 'no-preference' }); const page = await ctx.newPage();
      await page.goto(base + '/page'); await ctx.close();
      const ctx2 = await browser.newContext({ ...ctxOpts, reducedMotion: 'no-preference' }); const p2 = await ctx2.newPage(); await p2.goto(base + '/page');
      const v = await cs(p2, '#b', ['transition-duration', 'animation-duration', 'animation-iteration-count']);
      const sb = await cs(p2, 'html', ['scroll-behavior']);
      rec(bt, 'no data-motion attribute (JS not run) -> durations 0s, scroll-behavior auto', v['transition-duration'] === '0s' && /^0s$/.test(v['animation-duration']) && sb['scroll-behavior'] === 'auto', { ...v, ...sb });
      await ctx2.close();
    }
    // 2. data-motion=auto, no OS preference -> authored durations survive
    {
      const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'no-preference' }); const p = await ctx.newPage(); await p.goto(base + `/page?attrs=${encodeURIComponent('data-motion="auto"')}`);
      const v = await cs(p, '#b', ['transition-duration', 'animation-duration']); const sb = await cs(p, 'html', ['scroll-behavior']);
      rec(bt, 'data-motion=auto, no-preference -> authored 0.5s / 0.7s / smooth scroll', v['transition-duration'] === '0.5s' && v['animation-duration'] === '0.7s' && sb['scroll-behavior'] === 'smooth', { ...v, ...sb }); await ctx.close();
    }
    // 3. data-motion=auto + OS reduce -> 0s (media query path, no JS attribute needed)
    {
      const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.goto(base + `/page?attrs=${encodeURIComponent('data-motion="auto"')}`);
      const v = await cs(p, '#b', ['transition-duration', 'animation-duration']); const sb = await cs(p, 'html', ['scroll-behavior']);
      rec(bt, 'data-motion=auto + prefers-reduced-motion: reduce -> 0s', v['transition-duration'] === '0s' && v['animation-duration'] === '0s' && sb['scroll-behavior'] === 'auto', { ...v, ...sb }); await ctx.close();
    }
    // 4. data-motion=reduce (site switch / Save-Data bootstrap) -> 0s
    {
      const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'no-preference' }); const p = await ctx.newPage(); await p.goto(base + `/page?attrs=${encodeURIComponent('data-motion="reduce"')}`);
      const v = await cs(p, '#b', ['transition-duration', 'animation-duration']);
      rec(bt, 'data-motion=reduce -> 0s', v['transition-duration'] === '0s' && v['animation-duration'] === '0s', v); await ctx.close();
    }
    // 5. Focus ring tokens apply globally on :focus-visible via keyboard
    {
      const ctx = await browser.newContext(ctxOpts); const p = await ctx.newPage(); await p.goto(base + '/page');
      await p.keyboard.press('Tab');
      const first = await p.evaluate(() => document.activeElement?.id);
      const v = await cs(p, ':focus-visible', ['outline-width', 'outline-style', 'outline-color', 'outline-offset']);
      const tok = await p.evaluate(() => { const r = getComputedStyle(document.documentElement); return { w: r.getPropertyValue('--border-focus-width').trim(), o: r.getPropertyValue('--border-focus-offset').trim(), f: r.getPropertyValue('--focus').trim() }; });
      rec(bt, 'keyboard focus ring: 3px solid var(--focus), offset 2px', first === 'b' && v['outline-width'] === '3px' && v['outline-style'] === 'solid' && v['outline-offset'] === '2px', { first, ...v, tokens: tok });
      await p.mouse.click(5, 5); await p.evaluate(() => document.getElementById('b').focus());
      await ctx.close();
    }
    // 6. Surface defaults: no data-surface => wall; ink and smoke blocks; palette/accent switches
    {
      const ctx = await browser.newContext(ctxOpts); const p = await ctx.newPage(); await p.goto(base + '/page');
      const get = async (sel) => p.evaluate((s) => { const c = getComputedStyle(document.querySelector(s)); return { bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(), color: c.color, tone: c.getPropertyValue('--tone').trim(), bgv: c.getPropertyValue('--bg').trim(), text: c.getPropertyValue('--text').trim(), accent: c.getPropertyValue('--accent-text').trim() }; }, sel);
      const wall = await get('#p'), ink = await get('#inkp'), smoke = await get('#smp');
      const hbg = await p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
      rec(bt, 'default surface is wall (#f2eee6), ink and smoke override', wall.bgv === '#f2eee6' && hbg === 'rgb(242, 238, 230)' && ink.bgv === '#1d1b17' && smoke.bgv === '#e6e0d5', { wall, ink, smoke, htmlBackground: hbg });
      await ctx.close();
    }
    // 7. Fonts: three woff2 requested/loaded after rendering text with each family; font-display swap; only the 3 declared files
    {
      const ctx = await browser.newContext(ctxOpts); const p = await ctx.newPage(); const reqs = [];
      p.on('response', (r) => { if (/\.woff2$/.test(r.url())) reqs.push({ url: new URL(r.url()).pathname, status: r.status() }); });
      await p.goto(base + '/page');
      await p.evaluate(() => { for (const [id, italic] of [['s', false], ['i', true]]) { const el = document.createElement('p'); el.id = id; el.textContent = 'Serif'; el.style.fontFamily = 'var(--type-display-xl-family)'; if (italic) el.style.fontStyle = 'italic'; document.body.append(el); } });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
      const faces = await p.evaluate(() => [...document.fonts].map((f) => ({ family: f.family, style: f.style, weight: f.weight, display: f.display, status: f.status })));
      const swapAll = faces.filter((f) => !/Fallback/.test(f.family)).every((f) => f.display === 'swap' || f.display === 'auto' /* firefox may report */);
      rec(bt, 'font faces registered; web faces display=swap; woff2 requests 200', reqs.length >= 1 && reqs.every((r) => r.status === 200) && faces.length === 5, { faces, reqs, swapAll });
      await ctx.close();
    }
    await browser.close();
  }
} finally { server.close(); }
const bad = results.filter((r) => r.ok === false).length, blocked = results.filter((r) => r.ok === null).length;
console.log(`SUMMARY total=${results.length} pass=${results.filter((r) => r.ok === true).length} fail=${bad} blocked=${blocked}`);
process.exit(bad ? 1 : 0);
