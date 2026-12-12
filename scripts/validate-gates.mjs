#!/usr/bin/env node
// UB Studio — quality-gate validator.
// Usage: node scripts/validate-gates.mjs [--task <ID>] [--sprint <ID>] [--release] [--root <dir>] [--json]
// Checks that every task marked done, every closed sprint and any release claim
// is backed by recorded, version-bound evidence (see docs/EVIDENCE-SCHEMA.md).
// Read-only: it never fabricates evidence, edits verdicts or changes task state.
// A PASS here means the evidence trail is consistent, NOT that the work is good.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJsonFile, makeRepoIO, validateTasksDocument, evaluateGates } from './lib/studio-lib.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const root = path.resolve(opt('--root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const asJson = args.includes('--json');

const tasksFile = path.join(root, 'planning', 'tasks.json');
const r = readJsonFile(tasksFile);
if (!r.ok) {
  console.error(`Cannot read planning/tasks.json: ${r.error}`);
  process.exit(2);
}
const structural = validateTasksDocument(r.data);
if (structural.length) {
  console.error('tasks.json is structurally invalid; run validate-studio first:');
  for (const e of structural) console.error(`  - ${e}`);
  process.exit(2);
}

const result = evaluateGates(r.data, makeRepoIO(root), {
  task: opt('--task'),
  sprint: opt('--sprint'),
  release: args.includes('--release'),
});

if (asJson) {
  console.log(JSON.stringify({ ok: result.errors.length === 0, ...result }, null, 2));
} else {
  const c = result.checked;
  console.log(`UB Studio gate validation — checked ${c.tasks} done task(s), ${c.sprints} closed sprint(s)${c.release ? ', release claim' : ''}`);
  for (const w of result.warnings) console.log(`  WARN  ${w}`);
  for (const e of result.errors) console.log(`  FAIL  ${e}`);
  if (!result.errors.length) console.log('  PASS  all claimed completions are backed by consistent, version-bound evidence');
  console.log('Note: this verifies the evidence trail only; creative and functional quality are judged by the reviewer and QA agents.');
}
process.exit(result.errors.length ? 1 : 0);
