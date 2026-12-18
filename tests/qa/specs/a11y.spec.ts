import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// WCAG 2.2 AA tag set. Page list extends as routes ship; QA adds routes here.
const PAGES = (process.env.QA_PATHS ?? '/').split(',');
for (const p of PAGES) {
  test(`axe WCAG 2.2 AA: ${p}`, async ({ page }) => {
    await page.goto(p);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))).toEqual([]);
  });
}
