import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fixture = (name: string) => readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)), 'utf8');
const eslint = new ESLint({ cwd: root });

async function lint(name: string, virtualPath: string) {
  const [res] = await eslint.lintText(fixture(name), { filePath: `${root}${virtualPath}` });
  return res!.messages.filter((m) => m.ruleId === 'no-restricted-syntax');
}

// DEF-S2-005-01: first ESLint call is a cold start (16-20 s measured); warm once under a generous timeout.
const COLD = 120_000;
beforeAll(async () => {
  await eslint.lintText('export const warm = 1;\n', { filePath: `${root}src/lib/__warm.ts` });
}, COLD);

describe('security lint (ban on raw HTML injection)', { timeout: COLD }, () => {
  it('fails on set:html with content in an .astro file', async () => {
    const m = await lint('set-html.astro.txt', 'src/pages/__fixture.astro');
    expect(m.length).toBeGreaterThan(0);
    expect(m[0]!.message).toMatch(/set:html/);
  });
  it('fails on dangerouslySetInnerHTML with content in a .tsx file', async () => {
    const m = await lint('dangerous.tsx.txt', 'src/components/__fixture.tsx');
    expect(m.length).toBeGreaterThan(0);
    expect(m[0]!.message).toMatch(/dangerouslySetInnerHTML/);
  });
  it('fails on innerHTML assignment', async () => {
    const m = await lint('inner-html.ts.txt', 'src/lib/__fixture.ts');
    expect(m.length).toBeGreaterThan(0);
  });
  it('passes a clean .astro file', async () => {
    expect(await lint('clean.astro.txt', 'src/pages/__fixture.astro')).toEqual([]);
  });
  it('fails on computed/string-key innerHTML and outerHTML assignment', async () => {
    expect(await lint('inner-html-computed.ts.txt', 'src/lib/__fixture.ts')).toHaveLength(2);
  });
  it('fails on a string-keyed dangerouslySetInnerHTML property', async () => {
    const m = await lint('dangerous-string-key.tsx.txt', 'src/components/__fixture.tsx');
    expect(m.length).toBeGreaterThan(0);
    expect(m[0]!.message).toMatch(/dangerouslySetInnerHTML/);
  });
  it('fails on Object.assign with innerHTML/outerHTML', async () => {
    expect(await lint('object-assign.ts.txt', 'src/lib/__fixture.ts')).toHaveLength(2);
  });
});
