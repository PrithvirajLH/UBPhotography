import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import globals from 'globals';

export default [
  {
    ignores: [
      'dist/**',
      '.astro/**',
      '.wrangler/**',
      '.cloudflare/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'design/**',
      'evidence/**',
      'planning/**',
      'docs/**',
      '.studio/**',
      '.claude/**',
      'public/**',
      'scripts/tests/**',
      'scripts/hooks/**',
      'scripts/lib/**',
      'scripts/validate-*.mjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs['flat/recommended'],
  {
    files: ['**/*.{ts,tsx,jsx}'],
    ...jsxA11y.configs.recommended,
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,tsx,astro}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
