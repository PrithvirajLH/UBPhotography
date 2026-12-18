import { chromium } from 'playwright';
const out = [];
const log = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };
const b = await chromium.launch();
async function page(vp, opts = {}) { const c = await b.newContext({ viewport: vp, deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' }); return [c, await c.newPage()]; }
// 1. ui-home at 390 and 1440
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const [c, p] = await page({ width: w, height: h }, { touch: w < 500 });
  await p.goto('http://127.0.0.1:4175/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const contact = [...document.querySelectorAll('button,a')].find(e => /contact/i.test(e.textContent) && e.getBoundingClientRect().top < 120);
    const cb = contact && contact.getBoundingClientRect();
    const imgs = [...document.images].filter(i => { const b = i.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0 && b.width > 200; });
    return { overflowX: document.documentElement.scrollWidth > innerWidth, contact: cb ? { y: Math.round(cb.top), h: Math.round(cb.height), inView: cb.bottom <= innerHeight } : null, firstViewPhotos: imgs.length, firstPhoto: imgs[0] ? imgs[0].currentSrc.split('/').pop() : null, placeholderTags: (document.body.innerText.match(/PLACEHOLDER/g) || []).length }; });
  await p.screenshot({ path: `demo/1-home-${w}.png` });
  log(`STEP1 ui-home ${w}x${h}: overflowX=${m.overflowX} contact=${JSON.stringify(m.contact)} firstViewPhotos=${m.firstViewPhotos} firstPhoto=${m.firstPhoto} PLACEHOLDER tags=${m.placeholderTags}`);
  if (w === 390) {
    // 2. Contact sheet: tap Contact (tap 1), then list channels (tap 2 each)
    const btn = p.locator('header').getByText(/^\s*contact\s*$/i).first(); await btn.click(); await p.waitForTimeout(800);
    const sheet = await p.evaluate(() => { const d = [...document.querySelectorAll('dialog')].find(x => x.open); if (!d) return null;
      const items = [...d.querySelectorAll('a,button')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && !/close/i.test(e.textContent + (e.getAttribute('aria-label') || '')); }).map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), h: Math.round(e.getBoundingClientRect().height), inView: e.getBoundingClientRect().bottom <= innerHeight }));
      return { focused: (document.activeElement.textContent || document.activeElement.getAttribute('aria-label') || '').trim().slice(0, 20), items }; });
    await p.screenshot({ path: 'demo/2-sheet-390.png' });
    log(`STEP2 contact sheet open after 1 tap; focus on "${sheet && sheet.focused}"; channels (each = tap 2): ${sheet && sheet.items.map(i => `${i.t} [${i.h}px${i.inView ? '' : ', below fold'}]`).join(' | ')}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    const after = await p.evaluate(() => ({ open: [...document.querySelectorAll('dialog')].some(x => x.open), focus: (document.activeElement.textContent || '').trim().slice(0, 20) }));
    log(`STEP2 Escape: sheet open=${after.open}; focus returned to "${after.focus}"`);
  }
  await c.close();
}
// 3/4. motion-signature tiers 1->4, reduced, HUD
for (const q of ['?tier=1', '?tier=2', '?tier=3', '?tier=4', '?reduced=1']) {
  const [c, p] = await page({ width: 390, height: 844 }, { touch: true, dpr: 2, reduced: q === '?reduced=1' });
  await p.goto('http://127.0.0.1:4180/' + q, { waitUntil: 'load' }); await p.waitForTimeout(2500);
  const s = await p.evaluate(() => ({ tier: document.documentElement.dataset.tier || document.body.dataset.tier || null, canvas: !!document.querySelector('canvas'), hud: (document.querySelector('[class*=hud],[id*=hud],[data-hud]') || {}).textContent || '' }));
  // trigger one transition
  const next = p.getByRole('button', { name: /next/i }).first(); if (await next.count()) { await next.click(); await p.waitForTimeout(1200); }
  const hud2 = await p.evaluate(() => (document.querySelector('[class*=hud],[id*=hud],[data-hud]') || {}).textContent || '');
  await p.screenshot({ path: `demo/3-motion-${q.replace(/[?=&]/g, '')}.png` });
  log(`STEP3 motion ${q}: data-tier=${s.tier} canvas=${s.canvas} HUD="${(hud2 || s.hud).replace(/\s+/g, ' ').trim().slice(0, 140)}"`);
  await c.close();
}
await b.close();
import('fs').then(fs => fs.writeFileSync('demo/demo-log.txt', out.join('\n') + '\n'));
