import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { ENABLED_SECTION_TYPES, SECTION_TYPES, defineRendererMap, rendererMap, type SectionType } from '../../../src/sections';

describe('typed renderer map: runtime', () => {
  it('the shipped map has a renderer for every enabled type (none enabled yet)', () => {
    expect(ENABLED_SECTION_TYPES).toEqual([]);
    for (const type of ENABLED_SECTION_TYPES as readonly SectionType[]) expect(typeof (rendererMap as Record<string, unknown>)[type]).toBe('function');
  });

  it('defineRendererMap throws at runtime when a dynamically built map lacks a renderer', () => {
    const enabled = ['hero.cinematic', 'text.block'] as const;
    const partial = { 'hero.cinematic': () => null } as unknown as Parameters<typeof defineRendererMap<typeof enabled>>[1];
    expect(() => defineRendererMap(enabled, partial)).toThrow(/text\.block.*without a renderer/);
  });

  it('every one of the 24 types is a valid enable target', () => {
    expect(SECTION_TYPES).toHaveLength(24);
  });
});

// The compiler is the real gate: compile virtual fixtures against the real registry and assert diagnostics.
describe('typed renderer map: compile-time (type-check fixture)', () => {
  const dir = path.resolve(__dirname);
  const registry = '../../../src/sections';
  const header = `import { defineRendererMap, type RendererMapFor, type SectionRenderer } from '${registry}';
const hero: SectionRenderer<'hero.cinematic'> = () => null;
const text: SectionRenderer<'text.block'> = () => null;
`;
  const cases: Record<string, { code: string; errors: boolean }> = {
    'complete.ts': { errors: false, code: `export const m = defineRendererMap(['hero.cinematic', 'text.block'] as const, { 'hero.cinematic': hero, 'text.block': text });` },
    'missing.ts': { errors: true, code: `export const m = defineRendererMap(['hero.cinematic', 'text.block'] as const, { 'hero.cinematic': hero });` },
    'wrong.ts': { errors: true, code: `export const m = defineRendererMap(['hero.cinematic'] as const, { 'hero.cinematic': text });` },
    'unknown.ts': { errors: true, code: `export const m = defineRendererMap(['hero.fake'] as const, { 'hero.fake': hero });` },
    'missing-for.ts': { errors: true, code: `export const m: RendererMapFor<'hero.cinematic' | 'text.block'> = { 'hero.cinematic': hero };` },
  };

  it('fails on a fixture section type enabled without a renderer, passes when complete', { timeout: 120_000 }, () => {
    const virtual = new Map(Object.entries(cases).map(([name, c]) => [path.join(dir, `__virtual_${name}`), header + c.code]));
    const options: ts.CompilerOptions = {
      strict: true, noUncheckedIndexedAccess: true, noEmit: true, skipLibCheck: true, types: [],
      target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    };
    const host = ts.createCompilerHost(options);
    const realGet = host.getSourceFile.bind(host);
    const realExists = host.fileExists.bind(host);
    const realRead = host.readFile.bind(host);
    host.fileExists = (f) => virtual.has(path.normalize(f)) || realExists(f);
    host.readFile = (f) => virtual.get(path.normalize(f)) ?? realRead(f);
    host.getSourceFile = (f, lang, ...rest) => {
      const text = virtual.get(path.normalize(f));
      return text !== undefined ? ts.createSourceFile(f, text, lang) : realGet(f, lang, ...rest);
    };
    const program = ts.createProgram([...virtual.keys()], options, host);
    for (const [name, c] of Object.entries(cases)) {
      const file = program.getSourceFile(path.join(dir, `__virtual_${name}`))!;
      const diagnostics = [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)];
      const messages = diagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
      if (c.errors) expect(diagnostics.length, `${name} should not compile`).toBeGreaterThan(0);
      else expect(messages, `${name} should compile`).toEqual([]);
    }
  });
});
