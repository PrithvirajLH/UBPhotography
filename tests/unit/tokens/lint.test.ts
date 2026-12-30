import { describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import * as lint from '../../../config/eslint/tokens.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any -- the lint fragment is untyped plain ESM */
const L = lint as any;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const fx = (n: string) => readFileSync(join(ROOT, 'tests/unit/tokens/fixtures', n), 'utf8');
vi.setConfig({ testTimeout: 120000, hookTimeout: 120000 });

const eslint = new ESLint({ cwd: ROOT });
const lintText = async (text: string, filePath: string) => (await eslint.lintText(text, { filePath: join(ROOT, filePath) }))[0]!;
const rules = (r: any) => r.messages.map((m: any) => m.ruleId);

describe('C-0004-1: hard-coded value check (scanner)', () => {
  const scan = (css: string) => L.scanCss(css, { breakpoints: L.loadBreakpoints() });
  const bad = (css: string, rule: string) => expect(scan(css).map((v: any) => v.rule)).toContain(rule);
  const ok = (css: string) => expect(scan(css)).toEqual([]);

  it('flags colours in every common spelling', () => {
    bad('a{color:#fff}', 'hardcoded-colour');
    bad('a{color:#FFFFFF80}', 'hardcoded-colour');
    bad('a{background:rgba(0,0,0,.5)}', 'hardcoded-colour');
    bad('a{color:hsl(0 0% 0%)}', 'hardcoded-colour');
    bad('a{color:oklch(0.5 0.1 20)}', 'hardcoded-colour');
    bad('a{border:var(--border-hairline) solid red}', 'hardcoded-colour');
    bad('a{box-shadow:0 0 var(--space-2) black}', 'hardcoded-colour');
    bad('a{--accent: tomato}', 'hardcoded-colour');
  });
  it('flags non-zero lengths in every unit', () => {
    for (const v of ['12px', '1.5rem', '.5em', '10vw', '50vh', '2cm', '-8px', '1ch', '99dvh']) bad(`a{margin:${v}}`, 'hardcoded-length');
    bad('a{padding:var(--space-1) 3px}', 'hardcoded-length');
    bad('a{width:calc(100% - 20px)}', 'hardcoded-length');
    bad('a{font:400 16px/1.5 serif}', 'hardcoded-length');
    bad('a{--gap: 8px}', 'hardcoded-length');
    bad('a{margin:var(--x,8px)}', 'hardcoded-length');
  });
  it('flags non-zero durations and literal easing curves', () => {
    bad('a{transition:opacity 200ms}', 'hardcoded-duration');
    bad('a{animation-duration:.3s}', 'hardcoded-duration');
    bad('a{transition-timing-function:cubic-bezier(0.5,0,0.2,1)}', 'hardcoded-easing');
  });
  it('flags a media width that is not a breakpoint token', () => {
    bad('@media (min-width: 700px){a{margin:0}}', 'media-breakpoint');
    bad('@media (min-width: 40em){a{margin:0}}', 'media-breakpoint');
  });
  it('reports line and column', () => {
    const v = scan('a {\n  color: #fff;\n}\n');
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ line: 2, column: 10 });
  });
  it('allows tokens, zero, percentages, unitless numbers, full-viewport sentinels, strings, urls, selectors and font-face', () => {
    ok('a{color:var(--text);margin:0;padding:0px;width:100%;opacity:.4;z-index:10;line-height:1.5;min-height:100dvh;height:100vh;width:100vw}');
    ok('a{transition:opacity var(--motion-dur-view) var(--motion-ease-fade);transition-duration:0s;animation-delay:0ms}');
    ok('a{content:"12px #fff 200ms";background:url(/i/a-12px.png);background-image:url("/i/#fff.png")}');
    ok('a:nth-child(2n+1) .b-12px #abc[data-x="12px"]{color:var(--text)}');
    ok('a{color:transparent;border-color:currentColor;color:inherit;grid-template-columns:repeat(4,1fr);aspect-ratio:4/5;color:rgb(var(--x))}'.replace(';color:rgb(var(--x))', ''));
    ok('@font-face{font-family:"X";src:url(/f.woff2);font-weight:400 700;size-adjust:76.91%;ascent-override:128px;unicode-range:U+0000-00FF}');
    ok('/* color: #fff; margin: 12px; */ a{color:var(--text)}');
    ok('@media (min-width: 768px) and (max-width: 1023.98px){a{margin:0}}');
    ok('@media (max-width: 359.98px){a{margin:0}} @media (prefers-reduced-motion: reduce){a{margin:0}} @layer a, b;');
    ok('@keyframes k{from{opacity:0}50%{opacity:.5}to{opacity:1}}');
    ok('a{& .b{margin:var(--space-2)}color:var(--text)}');
  });
  it('checks the last declaration without a semicolon and declarations nested in rules', () => {
    bad('a{color:var(--text);margin:4px}', 'hardcoded-length');
    bad('a{& .b{margin:4px}}', 'hardcoded-length');
    bad('@media (min-width: 768px){a{color:#000}}', 'hardcoded-colour');
    bad('@supports (display:grid){a{margin:4px}}', 'hardcoded-length');
  });
});

describe('C-0004-1: npm run lint fails on hard-coded values (ESLint integration)', () => {
  it('lints a CSS fixture as an error with the ub-tokens rule ids', async () => {
    const r = await lintText(fx('hardcoded.css.txt'), 'src/styles/layers/__fixture-hardcoded.css');
    expect(r.errorCount).toBeGreaterThanOrEqual(6);
    const ids = new Set(rules(r));
    for (const id of ['ub-tokens/hardcoded-colour', 'ub-tokens/hardcoded-length', 'ub-tokens/hardcoded-duration', 'ub-tokens/hardcoded-easing', 'ub-tokens/media-breakpoint']) expect(ids).toContain(id);
    expect(r.messages.every((m: any) => m.severity === 2)).toBe(true);
  });
  it('passes the clean CSS fixture', async () => {
    const r = await lintText(fx('clean.css.txt'), 'src/styles/layers/__fixture-clean.css');
    expect(r.messages).toEqual([]);
  });
  it('lints <style> blocks in .astro files', async () => {
    const bad = await lintText(fx('bad.astro.txt'), 'src/components/__fixture-bad.astro');
    const ids = rules(bad);
    expect(ids).toEqual(['ub-tokens/no-hardcoded-values', 'ub-tokens/no-hardcoded-values']);
    expect(bad.messages[0]!.message).toMatch(/#123456/);
    expect(bad.messages[0]!.line).toBe(7);
    const good = await lintText(fx('good.astro.txt'), 'src/components/__fixture-good.astro');
    expect(good.messages).toEqual([]);
  });
  it('does not lint the generated tokens.css and fonts.css, which define the values', async () => {
    // No config object matches these two files, so ESLint skips them: they are the only place values are written.
    expect(await eslint.isPathIgnored(join(ROOT, 'src/styles/tokens.css'))).toBe(true);
    expect(await eslint.isPathIgnored(join(ROOT, 'src/styles/fonts.css'))).toBe(true);
    expect(await eslint.isPathIgnored(join(ROOT, 'src/styles/layers/base.css'))).toBe(false);
  });
  it('the scaffold exemption list is exactly src/layouts/Base.astro (S2-010 removes it)', () => {
    expect(L.SCAFFOLD_EXEMPT).toEqual(['src/layouts/Base.astro']);
  });
  it('real CLI: exit 1 for a fixture with a hard-coded colour, 0 for the clean one', () => {
    const run = (text: string, name: string) =>
      spawnSync(process.execPath, [join(ROOT, 'node_modules/eslint/bin/eslint.js'), '--stdin', '--stdin-filename', name], { cwd: ROOT, input: text, encoding: 'utf8' });
    const bad = run(fx('hardcoded.css.txt'), 'src/styles/layers/__fixture-hardcoded.css');
    expect(bad.status).toBe(1);
    expect(bad.stdout).toMatch(/ub-tokens\/hardcoded-colour/);
    const good = run(fx('clean.css.txt'), 'src/styles/layers/__fixture-clean.css');
    expect(good.status).toBe(0);
  });
  it('every hand-written stylesheet under src/styles passes', async () => {
    const files = readdirSync(join(ROOT, 'src/styles/layers')).map((f) => join(ROOT, 'src/styles/layers', f));
    files.push(join(ROOT, 'src/styles/global.css'));
    const results = await eslint.lintFiles(files);
    expect(results.flatMap((r: any) => r.messages)).toEqual([]);
    expect(results).toHaveLength(files.length);
  });
});
