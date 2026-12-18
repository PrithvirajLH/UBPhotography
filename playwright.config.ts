import { defineConfig, devices } from '@playwright/test';

// Uses the browsers installed under S0-008 (chromium-1259, firefox-1586, webkit-2405). Never downloads browsers.
// QA suites live in tests/qa/ (QA-owned) and run against a production build (`npm run build && npm run preview`).
const PORT = Number(process.env.PREVIEW_PORT ?? 4321);

export default defineConfig({
  testDir: 'tests',
  testMatch: ['qa/**/*.spec.ts', 'integration/**/*.spec.ts'],
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run preview -- --port ' + PORT,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
