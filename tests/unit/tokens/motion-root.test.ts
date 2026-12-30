import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright-core';

// DEF-S2-003-02. Computed-style check in a real browser (the pinned playwright-core, chromium already installed; no installs).
// A real browser, not a CSS-text or selector-list check, because the defect was that the selectors matched descendants of <html> but never <html>.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const motionCss = readFileSync(resolve(ROOT, 'src/styles/layers/motion.css'), 'utf8');
// Authored html motion that the layer must override, in an unlayered-free layer declared earlier so the motion layer order decides.
const authored = `@layer reset, tokens, base, layout, components, motion, utilities;
@layer base { html { transition: opacity 500ms linear; animation: x 700ms linear 3; scroll-behavior: smooth; } @keyframes x { from { opacity: .5 } to { opacity: 1 } } }`;
const page = (attrs: string) => `<!doctype html><html lang="en" ${attrs}><head><style>${authored}\n${motionCss}</style></head><body><p>x</p></body></html>`;
const rootStyle = (p: import('playwright-core').Page) =>
  p.evaluate(() => {
    const c = getComputedStyle(document.documentElement);
    return { t: c.transitionDuration, a: c.animationDuration, n: c.animationIterationCount, s: c.scrollBehavior };
  });

describe('motion layer applies to the <html> element itself (DEF-S2-003-02)', () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await chromium.launch();
  });
  afterAll(async () => {
    await browser?.close();
  });
  const cases: Array<[string, string, boolean]> = [
    ['no data-motion attribute', '', true],
    ['data-motion=reduce', 'data-motion="reduce"', true],
    ['data-motion=auto (motion allowed)', 'data-motion="auto"', false],
  ];
  for (const [name, attrs, zeroed] of cases) {
    it(`${name}: html is ${zeroed ? 'zeroed' : 'untouched'}`, async () => {
      const ctx = await browser.newContext({ reducedMotion: 'no-preference' });
      const p = await ctx.newPage();
      await p.setContent(page(attrs));
      const s = await rootStyle(p);
      if (zeroed) expect(s).toEqual({ t: '0s', a: '0s', n: '1', s: 'auto' });
      else expect(s).toEqual({ t: '0.5s', a: '0.7s', n: '3', s: 'smooth' });
      await ctx.close();
    });
  }
});
