import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as budgets from '../../../scripts/check-budgets.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any -- the script is untyped plain ESM; results are asserted structurally */
const checkBudgets = budgets.checkBudgets as (o: any) => any;
const { OUTPUT_SUBPATH, BUDGETS } = budgets as any;

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '../../../scripts/check-budgets.mjs');

// Fixture trees are written to the OS temp dir; Windows file scanning can make that slow.
vi.setConfig({ testTimeout: 30000 });

type Files = Record<string, string | Buffer>;

function fixture(files: Files, { emptyOutput = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'ub-budgets-'));
  const assets = join(root, OUTPUT_SUBPATH);
  mkdirSync(assets, { recursive: true });
  if (emptyOutput) return root;
  for (const [rel, content] of Object.entries(files)) {
    const p = join(assets, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return root;
}

const run = (root: string, extra: Record<string, unknown> = {}) => {
  const lines: string[] = [];
  const result = checkBudgets({ root, log: (l: string) => lines.push(l), ...extra });
  return { result, out: lines.join('\n') };
};

// Incompressible bytes: gzip size is ~ raw size (+ ~0.03 %), so "59 KB" really is ~59 KB gzip.
const blob = (kb: number) => randomBytes(kb * 1000);
const page = (head = '', body = '<h1>x</h1>') => `<!doctype html><html><head><meta charset="utf-8">${head}</head><body>${body}</body></html>`;

describe('check-budgets: JS budget (C-0014-1)', () => {
  it('passes a 59 KB initial JS fixture', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/app.js"></script>'), '_astro/app.js': blob(59) });
    const { result, out } = run(root);
    expect(result.code).toBe(0);
    expect(out).toContain('PASS');
  });

  it('fails a 61 KB initial JS fixture with a non-zero code', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/app.js"></script>'), '_astro/app.js': blob(61) });
    const { result, out } = run(root);
    expect(result.code).toBe(1);
    expect(out).toMatch(/FAIL: initial JS .*> 60\.00 KB/);
  });

  it('follows static imports and modulepreload but not dynamic import()', () => {
    const root = fixture({
      'index.html': page('<script type="module" src="/_astro/a.js"></script><link rel="modulepreload" href="/_astro/c.js">'),
      '_astro/a.js': 'import{x}from"./b.js";const l=()=>import("./lazy.js");',
      '_astro/b.js': Buffer.concat([Buffer.from('export const x=1;/*'), blob(30), Buffer.from('*/')]),
      '_astro/c.js': blob(30),
      '_astro/lazy.js': blob(100),
    });
    const { result, out } = run(root);
    expect(result.code).toBe(1); // 30 + 30 = 60+ KB with overhead
    expect(result.routes[0].totals.js).toBeGreaterThan(60000);
    expect(out).toContain('excluded: /_astro/lazy.js - lazy dynamic import()');
  });

  it('adds declared third-party sizes and fails an undeclared third-party script', () => {
    const files = { 'index.html': page('<script src="https://static.example.test/beacon.js"></script><script type="module" src="/_astro/app.js"></script>'), '_astro/app.js': blob(40) };
    const undeclared = run(fixture(files));
    expect(undeclared.result.code).toBe(1);
    expect(undeclared.out).toContain('undeclared third-party script');
    const declared = run(fixture(files), { thirdParty: [{ match: 'static.example.test', name: 'beacon', gzipBytes: 21000 }] });
    expect(declared.result.code).toBe(1);
    expect(declared.result.routes[0].totals.jsThirdParty).toBe(21000);
    const small = run(fixture(files), { thirdParty: [{ match: 'static.example.test', name: 'beacon', gzipBytes: 5000 }] });
    expect(small.result.code).toBe(0);
  });
});

describe('check-budgets: three.js assertion (C-0005-4)', () => {
  it('fails when a three module is in the initial graph', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/app.js"></script>'), '_astro/app.js': 'import"./three.module.abc.js";', '_astro/three.module.abc.js': 'export const REVISION=1;' });
    const { result, out } = run(root);
    expect(result.code).toBe(1);
    expect(out).toContain('three.js module in the initial graph');
  });

  it('fails on three content under an innocuous chunk name', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/a.js"></script>'), '_astro/a.js': 'window.__THREE__="170";' });
    expect(run(root).result.code).toBe(1);
  });

  it('allows a lazily imported three chunk', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/a.js"></script>'), '_astro/a.js': 'const l=()=>import("./three.module.js");', '_astro/three.module.js': 'window.__THREE__="1";' });
    expect(run(root).result.code).toBe(0);
  });
});

describe('check-budgets: motion code in initial route (ADR-0017 part C)', () => {
  it('fails inline motion bootstrap above 1.8 KB gzip and passes below', () => {
    const big = (n: number) => `<script data-motion>/*${randomBytes(n).toString('base64')}*/</script>`;
    expect(run(fixture({ 'index.html': page(big(2600)) })).result.code).toBe(1);
    expect(run(fixture({ 'index.html': page(big(900)) })).result.code).toBe(0);
  });

  it('fails a lazily loaded motion chunk above 40 KB gzip (Amendment 1 E2) and passes 39 KB', () => {
    const mk = (kb: number) => ({ 'index.html': page(), '_astro/motion-chunk.abc.js': blob(kb) });
    expect(run(fixture(mk(39))).result.code).toBe(0);
    const over = run(fixture(mk(41)));
    expect(over.result.code).toBe(1);
    expect(over.out).toMatch(/FAIL: motion chunk .* > 40\.00 KB/);
  });

  it('fails when the lazy WebGL motion chunk is in the initial graph', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/_astro/motion-chunk.js"></script>'), '_astro/motion-chunk.js': 'x' });
    const { out } = run(root);
    expect(out).toContain('must load lazily');
  });
});

describe('check-budgets: CSS, HTML, fonts, images (C-0014-5)', () => {
  it('enforces CSS <= 30 KB, HTML <= 40 KB, fonts <= 80 KB', () => {
    const css = (kb: number) => ({ 'index.html': page('<link rel="stylesheet" href="/_astro/a.css">'), '_astro/a.css': blob(kb) });
    expect(run(fixture(css(29))).result.code).toBe(0);
    expect(run(fixture(css(31))).out).toMatch(/FAIL: CSS .*> 30\.00 KB/);
    expect(run(fixture({ 'index.html': page('', `<!--x-->${randomBytes(41000).toString('base64')}`) })).out).toMatch(/FAIL: HTML/);
    const fonts = (kb: number) => ({
      'index.html': page('<link rel="stylesheet" href="/_astro/f.css">'),
      '_astro/f.css': '@font-face{font-family:A;src:url(/fonts/a.woff2)}@font-face{font-family:B;src:url(/fonts/b.woff2)}',
      'fonts/a.woff2': blob(kb / 2),
      'fonts/b.woff2': blob(kb / 2),
    });
    expect(run(fixture(fonts(78))).result.code).toBe(0);
    expect(run(fixture(fonts(82))).out).toMatch(/FAIL: fonts/);
  });

  it('enforces font preload size/count and family count', () => {
    const root = fixture({
      'index.html': page('<link rel="preload" as="font" href="/fonts/a.woff2"><link rel="preload" as="font" href="/fonts/b.woff2">'),
      'fonts/a.woff2': blob(31),
      'fonts/b.woff2': blob(5),
    });
    const { out } = run(root);
    expect(out).toContain('2 font preloads');
    expect(out).toMatch(/font preload \/fonts\/a\.woff2/);
    const three = fixture({ 'index.html': page('<link rel="stylesheet" href="/s.css">'), 's.css': '@font-face{font-family:A;src:url(/a.woff2)}@font-face{font-family:B;src:url(/a.woff2)}@font-face{font-family:C;src:url(/a.woff2)}', 'a.woff2': 'x' });
    expect(run(three).out).toContain('3 font families');
  });

  it('counts eager images, skips lazy images but lists them, and caps the LCP image at 100 KB', () => {
    const root = fixture({
      'index.html': page('', '<img src="/i/hero.avif" fetchpriority="high"><img src="/i/lazy.avif" loading="lazy"><img src="/i/e.avif">'),
      'i/hero.avif': blob(101),
      'i/lazy.avif': blob(500),
      'i/e.avif': blob(10),
    });
    const { result, out } = run(root);
    expect(result.routes[0].totals.images).toBe(111000);
    expect(out).toContain('excluded: /i/lazy.avif');
    expect(out).toMatch(/FAIL: LCP image/);
  });

  // DEF-S2-002-01: images referenced only through CSS url() are counted, never silently 0.
  it('fails a 2 MB image referenced only by a stylesheet url(), and the report lists it with its bytes', () => {
    const root = fixture({
      'index.html': page('<link rel="stylesheet" href="/_astro/s.css">', '<div class="bg"></div>'),
      '_astro/s.css': '.bg{background:url(../i/bg.jpg) center/cover}',
      'i/bg.jpg': blob(2000),
    });
    const { result, out } = run(root);
    expect(result.code).toBe(1);
    const item = result.routes[0].imageItems.find((i: { name: string }) => i.name === '/i/bg.jpg');
    expect(item.bytes).toBe(2000000);
    expect(result.routes[0].totals.images).toBe(2000000);
    expect(out).toMatch(/image \/i\/bg\.jpg\s+2000\.00 KB\s+\[counted: css url\(\) in \/_astro\/s\.css\]/);
    expect(out).toMatch(/FAIL: page weight at load/);
  });

  it('counts url() images from <style> blocks and inline style attributes, skips data: URIs and font urls', () => {
    const root = fixture({
      'index.html': page('<style>.a{background-image:url("/i/a.png")}@font-face{font-family:F;src:url(/f.woff2)}</style>', '<div style="background:url(\'/i/b.png\')"></div><div style="background:url(data:image/png;base64,AAAA)"></div>'),
      'i/a.png': blob(5),
      'i/b.png': blob(7),
      'f.woff2': blob(1),
    });
    const { result, out } = run(root);
    const names = result.routes[0].imageItems.map((i: { name: string }) => i.name).sort();
    expect(names).toEqual(['/i/a.png', '/i/b.png']);
    expect(result.routes[0].totals.images).toBe(12000);
    expect(out).toContain('[counted: css url() in inline <style>]');
    expect(out).toContain('[counted: css url() in inline style attribute]');
  });

  it('does not double count an image used by both <img> and CSS url(), and flags missing or external CSS images', () => {
    const root = fixture({
      'index.html': page('<link rel="stylesheet" href="/s.css">', '<img src="/i/a.png">'),
      's.css': '.a{background:url(/i/a.png)}.b{background:url(/i/gone.png)}.c{background:url(https://cdn.example.test/x.png)}',
      'i/a.png': blob(3),
    });
    const { result, out } = run(root);
    expect(result.routes[0].totals.images).toBe(3000);
    expect(out).toContain('missing image /i/gone.png');
    expect(out).toContain('external CSS url() image');
    expect(out).toContain('excluded: https://cdn.example.test/x.png - external CSS url() image');
  });

  it('applies 700 KB to home and 900 KB to other routes', () => {
    const imgs = (kb: number) => ({ 'i/a.avif': blob(kb) });
    const body = '<img src="/i/a.avif">';
    const root = fixture({ 'index.html': page('', body), 'about/index.html': page('', body), ...imgs(800) });
    const { result } = run(root);
    const home = result.routes.find((r: { route: string }) => r.route === '/');
    const about = result.routes.find((r: { route: string }) => r.route === '/about/');
    expect(home.failures.join()).toContain('page weight');
    expect(about.failures.join()).not.toContain('page weight');
  });

  it('prints per-route totals for JS, CSS, HTML, fonts and images, the budget table with sources, and writes a JSON report', () => {
    const root = fixture({ 'index.html': page('<link rel="stylesheet" href="/a.css">'), 'a.css': 'a{}' });
    const { result, out } = run(root);
    expect(out).toMatch(/route\s+JS\s+CSS\s+HTML\s+Fonts\s+Images\s+Weight/);
    expect(out).toContain('ADR-0014: initial-route JS <= 60 KB gzip');
    expect(out).toContain(BUDGETS.motionChunkT12.source);
    expect(result.report.routes[0].totals).toEqual(expect.objectContaining({ js: 0, css: expect.any(Number), html: expect.any(Number), fonts: 0, images: 0 }));
  });
});

describe('check-budgets: no vacuous pass, production output only (C-0013-3)', () => {
  it('exits non-zero when the build output directory is missing', () => {
    const root = mkdtempSync(join(tmpdir(), 'ub-budgets-none-'));
    const { result, out } = run(root);
    expect(result.code).toBe(2);
    expect(out).toContain('build output directory not found');
  });

  it('never falls back to a stale dist/', () => {
    const root = mkdtempSync(join(tmpdir(), 'ub-budgets-dist-'));
    mkdirSync(join(root, 'dist'));
    writeFileSync(join(root, 'dist/index.html'), page());
    expect(run(root).result.code).toBe(2);
  });

  it('exits non-zero for an empty output directory and for 0 HTML routes', () => {
    expect(run(fixture({}, { emptyOutput: true })).result.code).toBe(2);
    const noRoutes = run(fixture({ '_astro/a.js': 'x' }));
    expect(noRoutes.result.code).toBe(2);
    expect(noRoutes.out).toContain('0 prerendered HTML routes');
  });

  it('fails when prerendered HTML carries dev-server markers', () => {
    const root = fixture({ 'index.html': page('<script type="module" src="/@vite/client"></script>') });
    expect(run(root).result.code).toBe(1);
  });

  it('CLI: exits 2 on a missing directory, 1 over budget, 0 within budget, and refuses URLs', () => {
    const cli = (root: string, ...args: string[]) => spawnSync(process.execPath, [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
    expect(cli(mkdtempSync(join(tmpdir(), 'ub-cli-'))).status).toBe(2);
    expect(cli(fixture({ 'index.html': page('<script type="module" src="/a.js"></script>'), 'a.js': blob(61) })).status).toBe(1);
    expect(cli(fixture({ 'index.html': page() })).status).toBe(0);
    const url = spawnSync(process.execPath, [SCRIPT, 'http://localhost:4321'], { encoding: 'utf8' });
    expect(url.status).toBe(2);
    expect(url.stderr).toContain('refusing');
  });
});
