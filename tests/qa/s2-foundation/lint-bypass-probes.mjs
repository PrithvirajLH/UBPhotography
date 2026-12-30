// QA lint-rule probes for S2-005 (DEF-S2-005-02 retest). Usage (from a worktree root): node lint-bypass-probes.mjs
// Writes probe files under src/qa-lint/, lints them with the repo ESLint config, prints FLAGGED / NOT FLAGGED, removes the folder.
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';

const dir = path.resolve('src/qa-lint');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
// [name, expectFlagged, code]
const cases = [
  // the three new forms from the rework (builder's wording) and variants
  ['n1-computed-literal.ts', true, `export function a(x: string) { document.body['innerHTML'] = x; }`],
  ['n2-computed-outer.ts', true, `export function a(x: string) { document.body["outerHTML"] = x; }`],
  ['n3-string-key.tsx', true, `export const o = { 'dangerouslySetInnerHTML': { __html: 'x' } };`],
  ['n4-object-assign.ts', true, `export function a(x: string) { Object.assign(document.body, { innerHTML: x }); }`],
  ['n5-object-assign-outer.ts', true, `export function a(x: string) { Object.assign(document.body, { outerHTML: x }); }`],
  ['n6-object-assign-stringkey.ts', true, `export function a(x: string) { Object.assign(document.body, { 'innerHTML': x }); }`],
  ['n7-plus-equals.ts', true, `export function a(x: string) { document.body.innerHTML += x; }`],
  ['n8-logical-assign.ts', true, `export function a(x: string) { document.body.innerHTML ||= x; }`],
  ['n9-computed-plus-equals.ts', true, `export function a(x: string) { document.body['innerHTML'] += x; }`],
  ['n10-assign-computed-key.ts', true, `export function a(x: string) { Object.assign(document.body, { ['innerHTML']: x }); }`],
  ['n11-assign-second-arg-order.ts', true, `export function a(x: string, t: HTMLElement) { Object.assign(t, { id: 'a', innerHTML: x }); }`],
  ['n12-astro-script.astro', true, `---\n---\n<div id="a"></div>\n<script>document.getElementById('a')!['innerHTML'] = 'x';</script>`],
  ['n13-astro-set-html.astro', true, `---\nconst x = '<b>';\n---\n<div set:html={x}></div>`],
  ['n14-jsx-spread.tsx', true, `export const C = (p: { x: string }) => <div {...{ dangerouslySetInnerHTML: { __html: p.x } }} />;`],
  ['n15-insert-adjacent.ts', true, `export function a(x: string) { document.body.insertAdjacentHTML('beforeend', x); }`],
  ['n16-document-write.ts', true, `export function a(x: string) { document.write(x); }`],
  // remaining candidate bypasses (not expected to be caught; recorded as observations)
  ['r1-template-literal-key.ts', false, 'export function a(x: string) { document.body[`innerHTML`] = x; }'],
  ['r2-variable-key.ts', false, `export function a(x: string) { const k = 'inner' + 'HTML'; (document.body as unknown as Record<string, string>)[k] = x; }`],
  ['r3-reflect-set.ts', false, `export function a(x: string) { Reflect.set(document.body, 'innerHTML', x); }`],
  ['r4-define-property.ts', false, `export function a(x: string) { Object.defineProperty(document.body, 'innerHTML', { value: x }); }`],
  ['r5-set-html-unsafe.ts', false, `export function a(x: string) { (document.body as unknown as { setHTMLUnsafe(s: string): void }).setHTMLUnsafe(x); }`],
  ['r6-contextual-fragment.ts', false, `export function a(x: string) { return document.createRange().createContextualFragment(x); }`],
  ['r7-computed-insert-adjacent.ts', false, `export function a(x: string) { document.body['insertAdjacentHTML']('beforeend', x); }`],
  ['r8-computed-document-write.ts', false, `export function a(x: string) { document['write'](x); }`],
  ['r9-assign-spread-var.ts', false, `export function a(p: { innerHTML: string }) { Object.assign(document.body, p); }`],
  ['r10-destructuring-assign.ts', false, `export function a(o: { v: string }) { ({ v: document.body.innerHTML } = o); }`],
  ['r11-parse-html-unsafe.ts', false, `export function a(x: string) { return (Document as unknown as { parseHTMLUnsafe(s: string): Document }).parseHTMLUnsafe(x); }`],
  ['r12-astro-spread.astro', false, `---\nconst x = '<b>';\n---\n<div {...{ 'set:html': x }}></div>`],
];
for (const [name, , code] of cases) fs.writeFileSync(path.join(dir, name), code + '\n');
const eslint = new ESLint({ cwd: process.cwd() });
const results = await eslint.lintFiles(['src/qa-lint/**']);
const flagged = new Map(results.map((r) => [path.basename(r.filePath), r.messages.filter((m) => m.ruleId === 'no-restricted-syntax').length]));
const fatal = results.flatMap((r) => r.messages.filter((m) => m.fatal).map((m) => `${path.basename(r.filePath)}: ${m.message}`));
let unexpected = 0;
for (const [name, expect] of cases) {
  const n = flagged.get(name) ?? 0;
  const status = n > 0 ? 'FLAGGED' : 'NOT FLAGGED';
  const verdict = expect ? (n > 0 ? 'ok' : 'UNEXPECTED-MISS') : n > 0 ? 'now-flagged' : 'observation';
  if (verdict === 'UNEXPECTED-MISS') unexpected++;
  console.log(`${status.padEnd(12)} ${String(n).padStart(2)}  ${verdict.padEnd(16)} ${name}`);
}
if (fatal.length) console.log('PARSE ERRORS:\n' + fatal.join('\n'));
fs.rmSync(dir, { recursive: true, force: true });
console.log(`unexpected misses: ${unexpected}`);
process.exit(unexpected ? 1 : 0);
