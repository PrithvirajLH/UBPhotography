import { test, expect } from '@playwright/test';
import { SECURITY_HEADERS } from '../../../src/lib/security/headers';

// C-0015-2 (public static part) and C-0015-3 against `astro preview` (workerd applies the built _headers).
// Run: npm run build && npx playwright test tests/integration/security --project chromium
test.describe('public static page security headers (production build via astro preview)', () => {
  test('home carries the full header table', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    const h = res.headers();
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect(h[k.toLowerCase()], k).toBe(v);
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['x-frame-options']).toBe('DENY');
  });

  test('hashed assets keep the adapter immutable Cache-Control and still get security headers', async ({ request }) => {
    const home = await (await request.get('/')).text();
    const css = /href="(\/_astro\/[^"]+\.css)"/.exec(home)?.[1];
    test.skip(!css, 'home inlines its CSS; no /_astro/ asset to probe yet');
    const res = await request.get(css!);
    expect(res.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
  });
});

test.describe('CSP violations', () => {
  test('home journey logs zero CSP violations and no console errors', async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error' || /content security policy/i.test(m.text())) problems.push(m.text()); });
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`));
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  test('Picture LQIP pattern (inline style attribute with a data: background) is allowed; script data:/inline is not', async ({ page }) => {
    const violations: string[] = [];
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP ${e.violatedDirective}`));
    });
    page.on('console', (m) => { if (m.text().startsWith('CSP ')) violations.push(m.text()); });
    await page.goto('/');
    const px = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
    const ok = await page.evaluate(async (src) => {
      const d = document.createElement('div');
      d.setAttribute('style', `width:4px;height:4px;background-image:url(${src})`);
      document.body.append(d);
      return getComputedStyle(d).backgroundImage.startsWith('url(');
    }, px);
    expect(ok).toBe(true);
    expect(violations).toEqual([]);
    // negative control: an inline script must be blocked (no unsafe-inline in script-src)
    await page.evaluate(() => {
      const s = document.createElement('script');
      s.textContent = 'window.__ran = true';
      document.head.append(s);
    });
    expect(await page.evaluate(() => (window as unknown as { __ran?: boolean }).__ran)).toBeUndefined();
    expect(violations.some((v) => v.includes('script-src'))).toBe(true);
  });
});
