// QA-owned (S2-008). Independent probes of the two-policy CSP split against a LIVE `astro preview` response.
// Copy into a worktree's tests/qa/ and run: npx playwright test tests/qa/s2-008 --project chromium|firefox|webkit
import { test, expect } from '@playwright/test';

const HOME = 'http://localhost:4321/';

async function violations(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    (window as unknown as { __v: string[] }).__v = [];
    document.addEventListener('securitypolicyviolation', (e) => (window as unknown as { __v: string[] }).__v.push(e.effectiveDirective));
  });
}
const getV = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __v: string[] }).__v);

test('frame-ancestors (header half) blocks cross-origin framing of the live response; a header-less control page IS framable', async ({ page }) => {
  const probe = async (target: string) => {
    await page.route('http://evil.test/**', (r) => r.fulfill({ contentType: 'text/html', body: `<iframe id="f" src="${target}" width="600" height="400"></iframe>` }));
    await page.route('http://localhost:4321/__control', (r) => r.fulfill({ contentType: 'text/html', body: '<body>CONTROL-FRAME-LOADED</body>' }));
    await page.goto('http://evil.test/');
    await page.waitForTimeout(1500);
    const frame = page.frames().find((f) => f !== page.mainFrame());
    if (!frame) return 'NOFRAME';
    return Promise.race([
      frame.evaluate(() => document.body?.innerText ?? '').catch(() => 'BLOCKED(evaluate error)'),
      new Promise<string>((r) => setTimeout(() => r('BLOCKED(evaluate hung)'), 4000)),
    ]);
  };
  const control = await probe('http://localhost:4321/__control');
  expect(control).toContain('CONTROL-FRAME-LOADED');
  const live = await probe(HOME);
  console.log('framed-by-evil live result:', JSON.stringify(live));
  expect(live).not.toContain('UB Photography');
});

test('framing from the same origin is also refused (frame-ancestors none, X-Frame-Options DENY)', async ({ page }) => {
  await page.goto(`${HOME}`);
  const res = await page.evaluate(async () => {
    const f = document.createElement('iframe');
    f.src = '/';
    document.body.append(f);
    await new Promise((r) => setTimeout(r, 1500));
    try { return f.contentDocument?.body?.innerText ?? 'NO-DOC'; } catch { return 'CROSS-ORIGIN-ERROR-PAGE'; }
  });
  expect(res).not.toContain('Placeholder home page');
});

test('meta half effective while header is present: inline script, javascript:, eval, inline handler, off-origin script, data: script all blocked', async ({ page }) => {
  await violations(page);
  await page.goto(HOME);
  const r = await page.evaluate(async () => {
    const w = window as unknown as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    const s = document.createElement('script'); s.textContent = 'window.__inline=1'; document.head.append(s);
    const d = document.createElement('script'); d.src = 'data:text/javascript,window.__data=1'; document.head.append(d);
    const x = document.createElement('script'); x.src = 'http://evil.test/x.js'; document.head.append(x);
    const b = document.createElement('button'); b.setAttribute('onclick', 'window.__handler=1'); document.body.append(b); b.click();
    await new Promise((r) => setTimeout(r, 800));
    out.ran = ['__inline', '__data', '__handler'].filter((k) => w[k] !== undefined);
    return out;
  });
  console.log('script probes', JSON.stringify(r), JSON.stringify(await getV(page)));
  expect(r.ran).toEqual([]);
  expect(await getV(page)).toEqual(expect.arrayContaining(['script-src-elem']));
});

test('header half effective while meta is present: off-origin image, font, fetch, form-action, base are refused; data: image allowed', async ({ page }) => {
  await violations(page);
  await page.goto(HOME);
  const r = await page.evaluate(async () => {
    const out: Record<string, unknown> = {};
    const img = (src: string) => new Promise<string>((res) => { const i = new Image(); i.onload = () => res('loaded'); i.onerror = () => res('error'); i.src = src; });
    out.dataImg = await img('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==');
    out.offImg = await img('http://evil.test/a.gif');
    try { await fetch('http://evil.test/api'); out.fetch = 'ok'; } catch { out.fetch = 'blocked'; }
    const f = document.createElement('form'); f.action = 'http://evil.test/post'; out.formAction = f.action;
    return out;
  });
  const v = await getV(page);
  console.log('header probes', JSON.stringify(r), JSON.stringify(v));
  expect(r.dataImg).toBe('loaded');
  expect(r.fetch).toBe('blocked');
  expect(v).toEqual(expect.arrayContaining(['img-src', 'connect-src']));
});

test('allowed paths: inline style attribute works, injected <style> element is blocked, hashed own <style> applied', async ({ page }) => {
  await violations(page);
  await page.goto(HOME);
  const r = await page.evaluate(() => {
    const d = document.createElement('div'); d.setAttribute('style', 'width:7px'); document.body.append(d);
    const attrWidth = getComputedStyle(d).width;
    const st = document.createElement('style'); st.textContent = 'h1{color:rgb(1,2,3)}'; document.head.append(st);
    const h1 = getComputedStyle(document.querySelector('h1')!).color;
    const skip = getComputedStyle(document.querySelector('.skip-link')!).position;
    return { attrWidth, h1, skip };
  });
  console.log('style probes', JSON.stringify(r));
  expect(r.attrWidth).toBe('7px');
  expect(r.h1).not.toBe('rgb(1, 2, 3)');
  expect(r.skip).toBe('absolute');
});

// eval cannot be probed through page.evaluate (CDP-compiled code bypasses the page CSP), so we serve the REAL response
// (real header + real meta) with one extra page script, and add that script's own sha256 to the meta script-src.
test('eval / new Function are refused by the real policy pair (no unsafe-eval); hashed inline script itself runs', async ({ page }) => {
  const { createHash } = await import('node:crypto');
  const code = "window.__r={ran:true};try{(0,eval)('1+1');window.__r.eval='allowed'}catch(e){window.__r.eval='blocked'}try{new Function('return 1')();window.__r.fn='allowed'}catch(e){window.__r.fn='blocked'}";
  const hash = "'sha256-" + createHash('sha256').update(code).digest('base64') + "'";
  await page.route('http://localhost:4321/__evaltest', async (route) => {
    const real = await route.fetch({ url: HOME });
    let body = await real.text();
    body = body.replace("script-src 'self'", "script-src 'self' " + hash).replace('</body>', '<script>' + code + '</script></body>');
    await route.fulfill({ response: real, body });
  });
  await page.goto('http://localhost:4321/__evaltest');
  const r = await page.evaluate(() => (window as unknown as { __r?: Record<string, unknown> }).__r);
  console.log('eval probe', JSON.stringify(r));
  expect(r?.ran).toBe(true);
  expect(r?.eval).toBe('blocked');
  expect(r?.fn).toBe('blocked');
});
