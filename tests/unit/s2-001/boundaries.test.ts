import { beforeAll, describe, it, expect } from 'vitest';
import { ESLint } from 'eslint';

// ADR-0012 import boundaries, linted from virtual file paths so no fixture needs to sit under src/pages/.
const eslint = new ESLint({ cwd: process.cwd(), overrideConfigFile: 'eslint.config.mjs' });

async function messages(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).filter((m) => m.ruleId === 'no-restricted-imports');
}

// DEF-S2-021-01: the first ESLint call is a cold start (16-20 s measured); warm once under a generous timeout.
const COLD = 120_000;
beforeAll(async () => {
  await messages('export const warm = 1;\n', 'src/lib/__warm.ts');
}, COLD);

describe('import-boundary lint (ADR-0012)', { timeout: COLD }, () => {
  it('rejects src/studio imported from a public page', async () => {
    expect(await messages("import { App } from '../studio/App';\nexport const x = App;\n", 'src/pages/about.ts')).toHaveLength(1);
  });

  it('rejects src/motion imported from a public page', async () => {
    expect(await messages("import { go } from '../motion/scene';\nexport const x = go;\n", 'src/pages/index.ts')).toHaveLength(1);
  });

  it.each(['zod', 'better-auth', '@neondatabase/serverless'])('rejects %s in a client script', async (mod) => {
    expect(await messages(`import * as m from '${mod}';\nexport const x = m;\n`, 'src/scripts-client/contact-sheet.ts')).toHaveLength(1);
  });

  it('allows the admin island under src/pages/studio and ordinary imports', async () => {
    expect(await messages("import { App } from '../../studio/App';\nexport const x = App;\n", 'src/pages/studio/index.ts')).toHaveLength(0);
    expect(await messages("import { a } from './a';\nexport const x = a;\n", 'src/pages/about.ts')).toHaveLength(0);
  });
});
