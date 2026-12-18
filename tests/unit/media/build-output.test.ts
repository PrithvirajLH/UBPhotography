import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanBuildOutput, BUILD_ROOT, ASSETS_DIR } from '../../../src/lib/media/scan-build-output.mjs';

const root = join(__dirname, '../../..');
const tmp = () => mkdtempSync(join(tmpdir(), 'ub-scan-'));

describe('scanBuildOutput (ADR-0002 Amendment 1)', () => {
  it('fails on a missing directory', () => {
    expect(() => scanBuildOutput(join(tmp(), 'nope'))).toThrow(/missing/);
  });
  it('fails (does not pass vacuously) when it reads 0 files', () => {
    const d = tmp();
    mkdirSync(join(d, 'empty'));
    expect(() => scanBuildOutput(d)).toThrow(/0 files/);
  });
  it('passes on a clean tree and counts files', () => {
    const d = tmp();
    writeFileSync(join(d, 'index.html'), '<p>hi</p>');
    writeFileSync(join(d, 'a.js'), 'export const x = 1;');
    expect(scanBuildOutput(d)).toEqual({ filesScanned: 2, matches: [] });
  });
  it.each([
    ['a module path', 'node_modules/sharp/lib.js', 'x'],
    ['an @img/sharp package', '@img/sharp-linux-x64/sharp.node', 'x'],
    ['a libvips binary name', 'libvips-cpp.so.42', 'x'],
    ['an import of sharp', 'worker.mjs', 'import s from "sharp";'],
    ['a require of sharp', 'worker.js', 'const s = require("sharp");'],
    ['a libvips string inside a wasm/native file', 'blob.node', 'xx libvips-cpp xx'],
    ['an @img/sharp reference in a source map', 'w.js.map', '{"sources":["node_modules/@img/sharp-win32-x64"]}'],
  ])('flags %s', (_label, file, content) => {
    const d = tmp();
    mkdirSync(join(d, file, '..'), { recursive: true });
    writeFileSync(join(d, file), content);
    expect(scanBuildOutput(d).matches.length).toBeGreaterThan(0);
  });
});

// Runs against the real production build. In CI/QA set REQUIRE_BUILD_OUTPUT=1 after `npm run build`: a missing
// directory or zero files then FAILS. Without it the test is skipped visibly so `npm test` works before a build.
const required = process.env['REQUIRE_BUILD_OUTPUT'] === '1';
describe.runIf(required || existsSync(join(root, BUILD_ROOT)))('production build output has no sharp/libvips (S2-006)', () => {
  it('assets directory exists with files (ADR-0018 output path) and nothing under .cloudflare/output/v1 matches', () => {
    const assets = join(root, ASSETS_DIR);
    expect(existsSync(assets), `missing ${ASSETS_DIR}; run npm run build`).toBe(true);
    expect(scanBuildOutput(assets).filesScanned).toBeGreaterThan(0);
    const all = scanBuildOutput(join(root, BUILD_ROOT));
    expect(all.filesScanned).toBeGreaterThan(0);
    expect(all.matches).toEqual([]);
  });
  it('the seed renditions were copied into the build assets', () => {
    expect(existsSync(join(root, ASSETS_DIR, 'media-seed', 'seed-weathered-pots', 'seed-weathered-pots-828.avif'))).toBe(true);
  });
});
