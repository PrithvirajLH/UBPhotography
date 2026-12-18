// ADR-0012 import boundaries. Admin island exception: src/pages/studio/** and src/studio/** may use the studio app.
const studioMotion = [
  { group: ['**/studio', '**/studio/**'], message: 'ADR-0012: public pages and sections must not import src/studio.' },
  { group: ['**/motion', '**/motion/**'], message: 'ADR-0012: import src/motion only through the lazy loader.' },
];

const serverOnly = [
  { name: 'zod', message: 'ADR-0012: client scripts must not import zod at runtime.' },
  { name: 'better-auth', message: 'ADR-0012: server-only module in a client script.' },
  { name: '@neondatabase/serverless', message: 'ADR-0012: server-only module in a client script.' },
];

export default [
  {
    files: [
      'src/pages/**/*.{ts,tsx,astro}',
      'src/components/**/*.{ts,tsx,astro}',
      'src/sections/**/*.{ts,tsx,astro}',
      'src/layouts/**/*.{ts,tsx,astro}',
    ],
    ignores: ['src/pages/studio/**', 'src/pages/api/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: studioMotion }] },
  },
  {
    files: ['src/scripts-client/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: serverOnly,
          patterns: [
            { group: ['**/studio', '**/studio/**'], message: 'ADR-0012: client scripts must not import src/studio.' },
            { group: ['**/lib/auth/**', '**/lib/security/**', '**/lib/data/neon*'], message: 'ADR-0012: server-only module.' },
          ],
        },
      ],
    },
  },
];
