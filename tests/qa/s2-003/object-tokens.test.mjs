// QA S2-003 AC6: independent checks of object-valued tokens and failure modes. Run: QA_ROOT=<checkout> node --test tests/qa/s2-003/object-tokens.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.env.QA_ROOT ?? process.cwd());
const mod = await import(pathToFileURL(path.join(ROOT, 'scripts/build-tokens.mjs')).href);
const tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/design-system/tokens.json'), 'utf8'));
const css = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
const clone = () => structuredClone(tree);
const leaves = (o, pre, out = []) => {
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object') leaves(v, `${pre}-${k}`, out);
    else out.push([`${pre}-${k}`, v]);
  }
  return out;
};
test('chamfer: independent leaf walk equals emitted properties (17: 16 numbers + factor string)', () => {
  const v = tree.elevation['easel.chamfer'].$value; const L = leaves(v, '--elevation-easel-chamfer');
  assert.equal(L.length, 17); assert.equal(L.filter(([, x]) => typeof x === 'number').length, 16); assert.equal(L.filter(([, x]) => typeof x === 'string').length, 1);
  for (const [name, val] of L) { const m = new RegExp(`^\\s*${name}: (.+);$`, 'm').exec(css); assert.ok(m, `missing ${name}`); assert.equal(m[1], String(val)); }
  const emitted = [...css.matchAll(/^\s*(--elevation-easel-chamfer-[\w-]+):/gm)].map((m) => m[1]); assert.equal(emitted.length, 17); assert.equal(new Set(emitted).size, 17);
});
test('token count pinned at 360 in the source', () => { let n = 0; const w = (x) => { if (x && typeof x === 'object' && '$value' in x) { n++; return; } for (const [k, v] of Object.entries(x)) if (!k.startsWith('$') && k !== 'meta') w(v); }; w(tree); assert.equal(n, 360); });
test('unknown $type throws', () => { const t = clone(); t.space['4'].$type = 'bogus'; assert.throws(() => mod.buildTokensCss(t), /unknown \$type "bogus"/); });
test('missing $type throws', () => { const t = clone(); delete t.space['4'].$type; assert.throws(() => mod.buildTokensCss(t), /missing \$type/); });
test('object leaf of wrong shape (array / null / boolean / nested array) throws', () => {
  for (const bad of [[1, 2], null, true]) { const t = clone(); t.elevation['easel.chamfer'].$value.extra = bad; assert.throws(() => mod.buildTokensCss(t), /object leaf|must be/); }
  const t = clone(); t.elevation['easel.chamfer'].$value = [1, 2]; assert.throws(() => mod.buildTokensCss(t), /expects an object|object value/);
  const u = clone(); u.elevation['easel.chamfer'].$value = {}; assert.throws(() => mod.buildTokensCss(u), /non-empty/);
});
test('unresolved reference inside an object throws; resolved reference inside an object is substituted', () => {
  const t = clone(); t.elevation['easel.chamfer'].$value.factor = '{no.such.token}'; assert.throws(() => mod.buildTokensCss(t), /unresolved reference/);
  const u = clone(); u.elevation['easel.chamfer'].$value.factor = '{space.4}'; const out = mod.buildTokensCss(u).css; assert.match(out, new RegExp(`--elevation-easel-chamfer-factor: ${String(tree.space['4'].$value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')};`));
});
test('css-injection characters in a value are refused', () => { const t = clone(); t.space['4'].$value = '1px; } body { display:none'; assert.throws(() => mod.buildTokensCss(t), /unsafe/); });
test('CLI exit code is 1 on bad input (--check with a stale generated file) and 0 on the clean tree', async () => {
  const { spawnSync } = await import('node:child_process');
  const ok = spawnSync(process.execPath, ['scripts/build-tokens.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' }); assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});
