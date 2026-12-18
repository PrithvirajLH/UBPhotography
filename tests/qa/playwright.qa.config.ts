import { defineConfig, devices } from '@playwright/test';
import { BROWSERS, VIEWPORTS } from './viewports';

// QA-owned Playwright config (root playwright.config.ts stays builder-owned). Uses installed browsers only; never downloads.
// Target: QA_BASE_URL (default http://127.0.0.1:4397), started by tests/qa/run-playwright.mjs (compressing static server or astro preview).
// Projects: <browser>-<width> = 27 projects. Filter with: --project "chromium-*" or QA_BROWSERS=chromium QA_WIDTHS=320,1440.
// All viewport runs are Playwright viewport EMULATION on a desktop browser, not physical devices.
const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:4397';
if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(base)) throw new Error(`QA_BASE_URL must be localhost: ${base}`);
const browsers = (process.env.QA_BROWSERS ?? BROWSERS.join(',')).split(',');
const widths = process.env.QA_WIDTHS ? process.env.QA_WIDTHS.split(',').map(Number) : null;
const dev = { chromium: devices['Desktop Chrome'], firefox: devices['Desktop Firefox'], webkit: devices['Desktop Safari'] } as const;

export default defineConfig({
  testDir: './specs',
  outputDir: '../../test-results/qa',
  fullyParallel: true,
  workers: Number(process.env.QA_WORKERS ?? 4),
  retries: 0,
  reporter: [['list'], ['json', { outputFile: process.env.QA_JSON ?? '../../test-results/qa/report.json' }]],
  use: { baseURL: base, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: BROWSERS.filter((b) => browsers.includes(b)).flatMap((b) =>
    VIEWPORTS.filter((v) => !widths || widths.includes(v.w)).map((v) => ({
      name: `${b}-${v.w}`,
      use: { ...dev[b], viewport: { width: v.w, height: v.h }, hasTouch: v.w < 1024, isMobile: b !== 'firefox' && v.w < 768 },
    }))),
});
