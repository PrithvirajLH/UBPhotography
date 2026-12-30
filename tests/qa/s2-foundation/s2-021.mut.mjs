// QA-S2-021-01 mutation runner. usage (cwd = clean worktree at 98f8322): node s2-021.mut.mjs <outdir>
// Applies one source mutation at a time, runs the builder's suites, restores the file, records exit code and the failing tests.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const T = 'src/lib/content/types.ts';
const S = 'src/lib/richtext/schema.ts';
const L = 'src/lib/richtext/limits.ts';
const muts = [
  ['M1-prefix-regex-externalurl', T, "return validateUrl(value, ['https']).ok;", "return /^https:\\/\\//.test(value);"],
  ['M2-bypass-normaliser-T1', T, 'export const normalisePlainLine: (input: string) => string = normaliseT1;', "export const normalisePlainLine: (input: string) => string = (s) => s.normalize('NFC').trim();"],
  ['M3-raise-maxNodes-limits', L, 'maxNodes: 500,', 'maxNodes: 5000,'],
  ['M3b-raise-maxNodes-wrapper-only', T, 'return strictRichText({ maxBlocks: limits.maxBlocks, maxChars: limits.maxChars });', 'return strictRichText({ maxBlocks: limits.maxBlocks, maxNodes: 5000, maxChars: limits.maxChars });'],
  ['M4-swap-strictRichText-hand-rolled', T, 'return strictRichText({ maxBlocks: limits.maxBlocks, maxChars: limits.maxChars });', 'return z.array(block).max(limits.maxBlocks);'],
  ['M4b-swap-strictRichText-default-RichText', T, 'return strictRichText({ maxBlocks: limits.maxBlocks, maxChars: limits.maxChars });', 'return RichText as unknown as ReturnType<typeof strictRichText>;'],
  ['M5-drop-tag-richHref', T, "tag(richHref, { class: 'T4', max: 2048 });", ''],
  ['M5b-drop-tag-textnode', T, "tag(textNode.shape.v, { class: 'T3', max: 2000 });", ''],
  ['M5c-drop-tag-externalurl', T, "{ class: 'T4', max: 2048 },\n);\nexport type ExternalUrl", '{ class: "S-ID" },\n);\nexport type ExternalUrl'],
  ['M6-cycle-schema-imports-types', S, "from '../content/refs'", "from '../content/types'"],
  ['M7-T2-uses-T1', T, 'export const normalisePlainBlock: (input: string) => string = normaliseT2;', 'export const normalisePlainBlock: (input: string) => string = normaliseT1;'],
  ['M8-externalurl-allows-mailto', T, "return validateUrl(value, ['https']).ok;", "return validateUrl(value, ['https', 'mailto']).ok;"],
  ['M9-externalurl-no-canonicalise', T, '.check(z.overwrite((s) => canonicaliseUrl(s)))', '.check(z.overwrite((s) => s.trim()))'],
  ['M10-local-hand-rolled-richtext', T, 'return strictRichText({ maxBlocks: limits.maxBlocks, maxChars: limits.maxChars });', "return z.array(z.strictObject({ t: z.enum(['p', 'ul', 'ol', 'quote', 'h']), c: z.array(z.any()).optional() }));"],
];
const results = [];
for (const [name, file, from, to] of muts) {
  const orig = fs.readFileSync(file, 'utf8');
  if (!orig.includes(from)) { results.push({ name, applied: false }); continue; }
  fs.writeFileSync(file, orig.replace(from, to));
  const r = spawnSync('npx', ['vitest', 'run', 'tests/unit/content', 'tests/unit/sections', 'tests/unit/sanitise', '--reporter=dot'], { encoding: 'utf8', shell: true });
  fs.writeFileSync(file, orig);
  const log = r.stdout + r.stderr;
  fs.writeFileSync(`${out}/${name}.txt`, log);
  const fails = [...new Set([...log.matchAll(/FAIL\s+(\S+) > (.*)/g)].map((m) => `${m[1]} > ${m[2]}`.slice(0, 140)))];
  const tests = (log.match(/Tests\s+(.*)/) || [])[1];
  results.push({ name, applied: true, exit: r.status, tests, firstFails: fails.slice(0, 3), failCount: fails.length });
}
fs.writeFileSync(`${out}/mutation-summary.json`, JSON.stringify(results, null, 1));
for (const x of results) console.log(x.name, x.applied ? `exit=${x.exit} killed=${x.exit !== 0} ${x.tests ?? ''}` : 'NOT APPLIED');
