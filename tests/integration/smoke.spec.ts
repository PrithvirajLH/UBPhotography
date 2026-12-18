import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// S2-001 smoke: the placeholder page against `npm run build && npm run preview` (run by `npx playwright test tests/integration`).
test.describe('placeholder home page', () => {
  test('renders meaningful HTML with JavaScript disabled', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'UB Photography' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await context.close();
  });

  test('ships zero JavaScript and has no serious or critical axe violations', async ({ page }) => {
    const scripts: string[] = [];
    page.on('response', (r) => { if (r.request().resourceType() === 'script') scripts.push(r.url()); });
    await page.goto('/');
    expect(scripts).toEqual([]);
    expect(await page.locator('script').count()).toBe(0);
    const results = await new AxeBuilder({ page }).analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad).toEqual([]);
  });
});
