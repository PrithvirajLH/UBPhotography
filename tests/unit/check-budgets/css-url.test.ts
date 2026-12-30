import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import * as budgets from '../../../scripts/check-budgets.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any -- the script is untyped plain ESM; results are asserted structurally */
const checkBudgets = budgets.checkBudgets as (o: any) => any;
const decodeEntities = (budgets as any).decodeEntities as (v: string) => string;
const { OUTPUT_SUBPATH } = budgets as any;

vi.setConfig({ testTimeout: 30000 });

function fixture(files: Record<string, string | Buffer>) {
  const root = mkdtempSync(join(tmpdir(), 'ub-budgets-css-'));
  const assets = join(root, OUTPUT_SUBPATH);
  mkdirSync(assets, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const p = join(assets, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return root;
}
const run = (root: string) => {
  const lines: string[] = [];
  const result = checkBudgets({ root, log: (l: string) => lines.push(l) });
  return { result, out: lines.join('\n'), failures: result.routes[0].failures as string[] };
};
const blob = (kb: number) => randomBytes(kb * 1000);
const page = (head = '', body = '') => `<!doctype html><html><head><meta charset="utf-8">${head}</head><body><h1>x</h1>${body}</body></html>`;
const names = (r: any) => r.routes[0].imageItems.map((i: { name: string }) => i.name).sort();

describe('check-budgets: CSS url() guards (DEF-S2-025-01 mutation pins)', () => {
  it('an external CSS url() image FAILS the route (not only listed in excluded)', () => {
    const root = fixture({ 'index.html': page('<style>.c{background:url(https://cdn.example.test/x.png)}</style>', '<p></p>') });
    const { result, failures } = run(root);
    expect(result.code).toBe(1);
    expect(failures.some((f) => /external CSS url\(\) image before interaction https:\/\/cdn\.example\.test\/x\.png/.test(f))).toBe(true);
  });

  it('a protocol-relative external CSS url() image also fails', () => {
    const root = fixture({ 'index.html': page('<style>.c{background:url(//cdn.example.test/x.png)}</style>') });
    expect(run(root).result.code).toBe(1);
  });

  it('data: url() values add no image and no problem', () => {
    const root = fixture({
      'index.html': page('<style>.d{background:url(data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=)}.e{background:url("data:image/png;base64,AAAA")}</style>'),
    });
    const { result, failures } = run(root);
    expect(result.code).toBe(0);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual([]);
    expect(result.routes[0].totals.images).toBe(0);
  });

  it('#fragment-only url() (SVG filter/mask/paint refs) adds no image and no problem', () => {
    const root = fixture({ 'index.html': page('<style>.f{filter:url(#blur)}.g{mask:url("#m")}.h{fill:url(\'#grad\')}</style>') });
    const { result, failures } = run(root);
    expect(result.code).toBe(0);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual([]);
  });

  it('a #fragment or ?query suffix is stripped and the file still counts', () => {
    const root = fixture({
      'index.html': page('<style>.a{background:url(/i/a.png#x)}.b{background:url(/i/b.png?v=3)}</style>'),
      'i/a.png': blob(2),
      'i/b.png': blob(3),
    });
    const { result, failures } = run(root);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual(['/i/a.png', '/i/b.png']);
    expect(result.routes[0].totals.images).toBe(5000);
  });
});

describe('check-budgets: style attribute entities (DEF-S2-025-02)', () => {
  it('decodeEntities handles named, decimal and hex entities in one pass', () => {
    expect(decodeEntities('url(&quot;/b.jpg&quot;)')).toBe('url("/b.jpg")');
    expect(decodeEntities('&#39;a&#x27;&apos;')).toBe("'a''");
    expect(decodeEntities('a&amp;b')).toBe('a&b');
    expect(decodeEntities('&amp;quot;')).toBe('&quot;');
    expect(decodeEntities('&bogus; &#0; &#xD800;')).toBe('&bogus; &#0; &#xD800;');
  });

  it('style="background-image:url(&quot;/img/a.avif&quot;)" resolves and counts its bytes', () => {
    const root = fixture({
      'index.html': page('', '<div style="background-image:url(&quot;/img/a.avif&quot;)"></div>'),
      'img/a.avif': blob(4),
    });
    const { result, failures, out } = run(root);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual(['/img/a.avif']);
    expect(result.routes[0].totals.images).toBe(4000);
    expect(out).toContain('[counted: css url() in inline style attribute]');
  });

  it('numeric and apostrophe entities also resolve (&#39; &#x22;)', () => {
    const root = fixture({
      'index.html': page('', '<div style="background:url(&#39;/img/a.png&#39;)"></div><div style="background:url(&#x22;/img/b.png&#x22;)"></div>'),
      'img/a.png': blob(1),
      'img/b.png': blob(2),
    });
    const { result, failures } = run(root);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual(['/img/a.png', '/img/b.png']);
  });

  it('a genuinely missing entity-quoted file still fails closed, with the decoded path', () => {
    const root = fixture({ 'index.html': page('', '<div style="background:url(&quot;/img/gone.jpg&quot;)"></div>') });
    const { result, failures } = run(root);
    expect(result.code).toBe(1);
    expect(failures).toContain('missing image /img/gone.jpg');
  });
});

describe('check-budgets: CSS @import is a stylesheet, not an image (DEF-S2-025-02)', () => {
  it('@import url("x.css") and @import "y.css" count no image and no missing-image failure', () => {
    const root = fixture({
      'index.html': page('<link rel="stylesheet" href="/s.css">'),
      's.css': '@import url("x.css");@import "y.css";@import url(z.css) screen;.a{color:red}',
      'x.css': '.x{color:blue}',
      'y.css': '.y{color:blue}',
      'z.css': '.z{color:blue}',
    });
    const { result, failures } = run(root);
    expect(failures).toEqual([]);
    expect(result.code).toBe(0);
    expect(names(result)).toEqual([]);
  });

  it('follows the imported sheet: its bytes count as CSS and its url() images and cycles are handled', () => {
    const root = fixture({
      'index.html': page('<link rel="stylesheet" href="/css/s.css">'),
      'css/s.css': '@import "a.css";',
      'css/a.css': '@import url(b.css);.a{background:url(../i/a.png)}',
      'css/b.css': '@import "a.css";@import "s.css";.b{background:url(../i/b.png)}',
      'i/a.png': blob(2),
      'i/b.png': blob(3),
    });
    const { result, failures } = run(root);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual(['/i/a.png', '/i/b.png']);
    expect(result.routes[0].totals.images).toBe(5000);
    const cssNames = result.routes[0].cssItems.map((c: { name: string }) => c.name).sort();
    expect(cssNames).toEqual(['/css/a.css', '/css/b.css', '/css/s.css']);
  });

  it('@import from an inline <style> block resolves against the page', () => {
    const root = fixture({ 'index.html': page('<style>@import url("/c/x.css");</style>'), 'c/x.css': '.x{background:url(/i/a.png)}', 'i/a.png': blob(1) });
    const { result, failures } = run(root);
    expect(failures).toEqual([]);
    expect(names(result)).toEqual(['/i/a.png']);
  });

  it('a missing or external imported stylesheet fails closed', () => {
    const missing = run(fixture({ 'index.html': page('<style>@import "nope.css";</style>') }));
    expect(missing.result.code).toBe(1);
    expect(missing.failures.some((f) => /missing stylesheet \/nope\.css/.test(f))).toBe(true);
    const ext = run(fixture({ 'index.html': page('<style>@import url(https://fonts.example.test/a.css);</style>') }));
    expect(ext.result.code).toBe(1);
    expect(ext.failures.some((f) => /external CSS @import/.test(f))).toBe(true);
  });
});
