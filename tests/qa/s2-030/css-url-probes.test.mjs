// QA-owned (S2-030 attempt 1). Independent probes of scripts/check-budgets.mjs CSS url()/@import handling.
// Run: node --test tests/qa/s2-030/css-url-probes.test.mjs   (QA_BUDGETS overrides the script path, used for mutation runs)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const scriptPath = resolve(process.env.QA_BUDGETS ?? 'scripts/check-budgets.mjs');
const budgets = await import(pathToFileURL(scriptPath).href);
const { checkBudgets, OUTPUT_SUBPATH, decodeEntities } = budgets;
let tmp;
before(() => { tmp = mkdtempSync(join(tmpdir(), 'qa030-')); });
after(() => { rmSync(tmp, { recursive: true, force: true }); });

let n = 0;
function fixture(files) {
  const root = join(tmp, `f${n++}`);
  const assets = join(root, OUTPUT_SUBPATH);
  for (const [rel, body] of Object.entries(files)) {
    const p = join(assets, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
  }
  return root;
}
const page = (head = '', body = '') => `<!doctype html><html><head><meta charset="utf-8">${head}</head><body><h1>x</h1>${body}</body></html>`;
const blob = (kb) => randomBytes(kb * 1000);
function run(files) {
  const lines = [];
  const result = checkBudgets({ root: fixture(files), log: (l) => lines.push(l) });
  const r = result.routes[0];
  return { result, r, failures: r.failures, out: lines.join('\n'), imgs: r.imageItems.map((i) => i.name).sort(), css: r.cssItems.map((c) => c.name).sort() };
}

test('Q1 double-encoded &amp;quot; in style attr is decoded exactly once (stays &quot; text, not a quote)', () => {
  assert.equal(decodeEntities('&amp;quot;'), '&quot;');
  // url(&amp;quot;/b.jpg&amp;quot;) decodes once to url(&quot;/b.jpg&quot;): not a valid quoted form; must not silently
  // resolve to a different real file nor crash. Either fail-closed or count; it must not be silent 0 with exit 0 and no note.
  const { result, failures, imgs } = run({ 'index.html': page('', '<div style="background:url(&amp;quot;/b.jpg&amp;quot;)"></div>'), 'b.jpg': blob(2) });
  const silentZero = result.code === 0 && imgs.length === 0;
  assert.equal(silentZero, false, `double-encoded url silently ignored: ${JSON.stringify(failures)}`);
});

test('Q2 single-encoded entity quote resolves /b.jpg (regression of QA-S2-025 extra-entity repro)', () => {
  const { result, imgs, failures } = run({ 'index.html': page('', '<div style="background:url(&quot;/b.jpg&quot;)"></div>'), 'b.jpg': blob(2) });
  assert.deepEqual(failures, []);
  assert.equal(result.code, 0);
  assert.deepEqual(imgs, ['/b.jpg']);
});

test('Q3 three-sheet @import chain with image in the last sheet is counted', () => {
  const { failures, imgs, css, r } = run({
    'index.html': page('<link rel="stylesheet" href="/c/1.css">'),
    'c/1.css': '@import "2.css";.one{color:red}',
    'c/2.css': "@import url('3.css');.two{color:red}",
    'c/3.css': '.three{background:url(../i/deep.png)}',
    'i/deep.png': blob(4),
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(imgs, ['/i/deep.png']);
  assert.deepEqual(css, ['/c/1.css', '/c/2.css', '/c/3.css']);
  assert.equal(r.totals.images, 4000);
});

test('Q4 @import cycle terminates, no double count, images counted once', () => {
  const { failures, imgs, css, r } = run({
    'index.html': page('<link rel="stylesheet" href="/a.css">'),
    'a.css': '@import "b.css";.a{background:url(/i/x.png)}',
    'b.css': '@import "a.css";@import "b.css";.b{background:url(/i/x.png)}',
    'i/x.png': blob(3),
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(imgs, ['/i/x.png']);
  assert.deepEqual(css, ['/a.css', '/b.css']);
  assert.equal(r.totals.images, 3000);
});

test('Q5 inline <style> @import is followed relative to the page, bytes counted as CSS', () => {
  const { failures, imgs, css } = run({
    'index.html': page('<style>@import url(/s/x.css);</style>'),
    's/x.css': '.x{background:url(y.png)}',
    's/y.png': blob(2),
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(imgs, ['/s/y.png']);
  assert.ok(css.includes('/s/x.css'));
});

test('Q6 @import is never listed as an image (all three syntaxes, with media query)', () => {
  const { failures, imgs } = run({
    'index.html': page('<link rel="stylesheet" href="/s.css">'),
    's.css': '@import url(a.css) screen and (min-width:10px);@import "b.css" print;@import \'c.css\';',
    'a.css': '.a{}', 'b.css': '.b{}', 'c.css': '.c{}',
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(imgs, []);
});

test('Q7 fail-closed: missing @import and external @import exit 1 with a named reason (not silent)', () => {
  const m = run({ 'index.html': page('<link rel="stylesheet" href="/s.css">'), 's.css': '@import "gone.css";' });
  assert.equal(m.result.code, 1);
  assert.ok(m.failures.some((f) => /missing stylesheet \/gone\.css/.test(f)));
  const e = run({ 'index.html': page('<link rel="stylesheet" href="/s.css">'), 's.css': '@import url(//fonts.example.test/a.css);' });
  assert.equal(e.result.code, 1);
  assert.ok(e.failures.some((f) => /external CSS @import/.test(f)));
});

test('Q8 @import-looking text inside a non-import url() image still counts (no over-stripping)', () => {
  const { failures, imgs } = run({
    'index.html': page('<style>.a{background:url(/i/a.png)}@import "nope-in-text.css"</style>'),
    'i/a.png': blob(1),
  });
  // trailing @import without semicolon is still an @import -> missing sheet must fail closed; image still counted
  assert.deepEqual(imgs, ['/i/a.png']);
  assert.ok(failures.some((f) => /missing stylesheet/.test(f)));
});

test('Q9 numeric entity forms of quote and amp resolve', () => {
  const { failures, imgs } = run({
    'index.html': page('', '<div style="background:url(&#34;/i/a.png?x=1&#38;y=2&#34;)"></div>'),
    'i/a.png': blob(1),
  });
  assert.deepEqual(failures, []);
  assert.deepEqual(imgs, ['/i/a.png']);
});

test('Q10 <img src> external image fails the route (HTML path, pins mutant M1b)', () => {
  const { result, failures } = run({ 'index.html': page('', '<img src="https://cdn.example.test/p.jpg" alt="x" width="10" height="10">') });
  assert.equal(result.code, 1);
  assert.ok(failures.some((f) => /external image before interaction https:\/\/cdn\.example\.test\/p\.jpg/.test(f)));
});

test('Q11 <img src="data:..."> adds no image and no problem (HTML path, pins mutant M2c)', () => {
  const { result, failures, imgs } = run({ 'index.html': page('', '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="x" width="1" height="1">') });
  assert.deepEqual(failures, []);
  assert.equal(result.code, 0);
  assert.deepEqual(imgs, []);
});
