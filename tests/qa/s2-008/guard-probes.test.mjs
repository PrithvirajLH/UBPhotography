// QA-owned (S2-008 attempt 2). Independent probes of the secrets guard import-graph walk (C-0015-6, DEF-S2-008-01).
// Run: node --test tests/qa/s2-008/guard-probes.test.mjs   (QA_GUARD overrides the guard module path, used for mutation runs)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const guardPath = resolve(process.env.QA_GUARD ?? 'tests/integration/security/secrets-guard.ts');
const { scanReachableFromRoots } = await import(pathToFileURL(guardPath).href);
const NAME = 'TURNSTILE_SECRET_KEY';
let tmp;
before(() => { tmp = mkdtempSync(join(tmpdir(), 'qa-guard-')); });
after(() => { rmSync(tmp, { recursive: true, force: true }); });

function tree(id, files) {
  const src = join(tmp, id, 'src');
  for (const [rel, body] of Object.entries(files)) {
    const p = join(src, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
  }
  return { src, roots: [join(src, 'studio'), join(src, 'scripts-client')] };
}
const names = (r) => r.hits.map((h) => h.file.replace(/\\/g, '/').split('/').pop()).sort();

test('P1 three-level chain through index.ts re-exports is flagged', () => {
  const t = tree('p1', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'lib/server/index.ts': `export { k } from './secret';`,
    'lib/mid/index.ts': `export * from '../server';`,
    'lib/top/index.ts': `export * from '../mid';`,
    'studio/a.ts': `import { k } from '../lib/top';\nvoid k;`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['secret.ts']);
});

test('P1b same chain via @/ and ~/ aliases', () => {
  const t = tree('p1b', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'lib/server/index.ts': `export * from '~/lib/server/secret';`,
    'studio/a.ts': `import { k } from '@/lib/server';\nvoid k;`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['secret.ts']);
});

test('P2 .astro page in src/studio importing a server module (frontmatter import) is flagged', () => {
  const t = tree('p2', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'studio/pages/dash.astro': `---\nimport { k } from '../../lib/server/secret';\n---\n<p>{k}</p>`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['secret.ts']);
});

test('P2b secret name written directly in an .astro file under src/studio is flagged', () => {
  const t = tree('p2b', { 'studio/pages/dash.astro': `---\nconst k = import.meta.env.${NAME};\n---` });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['dash.astro']);
});

test('P3 .js specifier resolving to a .ts source is flagged', () => {
  const t = tree('p3', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'studio/a.ts': `import { k } from '../lib/server/secret.js';\nvoid k;`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['secret.ts']);
});

test('P4 import cycle terminates and still flags the secret', () => {
  const t = tree('p4', {
    'lib/a.ts': `import './b';\nexport const a = 1;`,
    'lib/b.ts': `import './c';\nexport const b = 1;`,
    'lib/c.ts': `import './a';\nexport const c = '${NAME}';`,
    'studio/s.ts': `import '../lib/a';`,
  });
  const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
  assert.deepEqual(names(r), ['c.ts']);
  assert.equal(r.modulesScanned, 4);
});

test('P4b a pure cycle with a clean graph terminates with 0 hits', () => {
  const t = tree('p4b', {
    'studio/x.ts': `import './y';`,
    'studio/y.ts': `import './x';`,
  });
  const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
  assert.deepEqual(r.hits, []);
  assert.equal(r.modulesScanned, 2);
});

test('P5 server module NOT reachable from the roots is not flagged', () => {
  const t = tree('p5', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'pages/api/x.ts': `import { k } from '../../lib/server/secret';\nvoid k;`,
    'studio/s.ts': `export const ok = 1;`,
  });
  assert.deepEqual(scanReachableFromRoots(t.roots, t.src, [NAME]).hits, []);
});

test('P6 LIMITATION: non-literal dynamic import is not followed (documented, not a defect)', () => {
  const t = tree('p6', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'studio/s.ts': `const p = '../lib/server/' + 'secret';\nexport const load = () => import(p);`,
  });
  assert.deepEqual(scanReachableFromRoots(t.roots, t.src, [NAME]).hits, []);
});

test('P7 require() and side-effect import and multi-line named import are followed', () => {
  const t = tree('p7', {
    'lib/a.cjs': `module.exports = '${NAME}';`,
    'lib/b.ts': `export const b = '${NAME}B';`,
    'lib/c.ts': `export const c = '${NAME}';`,
    'studio/s.cjs': `const a = require('../lib/a.cjs');\nvoid a;`,
    'studio/t.ts': `import {\n  c,\n} from '../lib/c';\nimport '../lib/b';\nvoid c;`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['a.cjs', 'b.ts', 'c.ts']);
});

test('P8 absent roots are reported, not silently passed', () => {
  const t = tree('p8', { 'lib/x.ts': 'export {};' });
  const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
  assert.equal(r.rootsAbsent.length, 2);
  assert.equal(r.rootsPresent.length, 0);
});

test('P9 bare package specifier named like a server dir is not resolved into src', () => {
  const t = tree('p9', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'studio/s.ts': `import x from 'lib/server/secret';\nvoid x;`,
  });
  assert.deepEqual(scanReachableFromRoots(t.roots, t.src, [NAME]).hits, []);
});

test('P10 dynamic import("literal") of a server module is followed', () => {
  const t = tree('p10', {
    'lib/server/secret.ts': `export const k = '${NAME}';`,
    'studio/d.ts': `export const load = () => import('../lib/server/secret');`,
  });
  assert.deepEqual(names(scanReachableFromRoots(t.roots, t.src, [NAME])), ['secret.ts']);
});
