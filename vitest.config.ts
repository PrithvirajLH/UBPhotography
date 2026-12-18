/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// C-0011-4 / ADR-0012: Astro-aware modules are tested through getViteConfig. Tests never live under src/pages/.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts', 'src/**/*.test.ts'],
    exclude: ['tests/qa/**', 'node_modules/**', 'dist/**'],
    environment: 'node',
    setupFiles: ['tests/unit/setup.ts'],
  },
});
