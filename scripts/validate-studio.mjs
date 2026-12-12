#!/usr/bin/env node
// UB Studio — structural configuration validator.
// Usage: node scripts/validate-studio.mjs [--root <dir>] [--json]
// Exit 0 = structure valid, 1 = errors found. Read-only: never modifies files.
// Structural validity says nothing about creative or functional quality.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AGENTS, SKILLS, REQUIRED_FILES, REQUIRED_DIRS, REQUIRED_SKILL_FIELDS,
  readJsonFile, parseFrontmatter, validateAgentFrontmatter, validateTasksDocument, validateState,
} from './lib/studio-lib.mjs';

const args = process.argv.slice(2);
const rootArg = args.indexOf('--root');
const root = path.resolve(rootArg >= 0 ? args[rootArg + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const asJson = args.includes('--json');

const errors = [];
const warnings = [];
const passed = [];
const ok = (m) => passed.push(m);

// 1. Required files and directories
for (const f of REQUIRED_FILES) fs.existsSync(path.join(root, f)) ? ok(`exists: ${f}`) : errors.push(`missing file: ${f}`);
for (const d of REQUIRED_DIRS) {
  const p = path.join(root, d);
  fs.existsSync(p) && fs.statSync(p).isDirectory() ? ok(`dir: ${d}`) : errors.push(`missing directory: ${d}`);
}

// 2. Agents: exactly the six intended definitions; unrelated agents are tolerated, never touched
const agentDir = path.join(root, '.claude', 'agents');
const seenNames = new Map();
const agentFiles = fs.existsSync(agentDir) ? fs.readdirSync(agentDir, { recursive: true }).filter((f) => String(f).endsWith('.md')) : [];
for (const rel of agentFiles) {
  const file = path.join(agentDir, String(rel));
  const base = path.basename(String(rel), '.md');
  const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  if (!fm.ok) { errors.push(`agent ${rel}: invalid frontmatter: ${fm.error}`); continue; }
  const name = fm.data.name;
  if (name) {
    if (seenNames.has(name)) errors.push(`agent name "${name}" defined twice (${seenNames.get(name)} and ${rel})`);
    seenNames.set(name, String(rel));
  }
  if (AGENTS.includes(base)) {
    const errs = validateAgentFrontmatter(base, fm.data);
    errs.length ? errs.forEach((e) => errors.push(`agent ${base}: ${e}`)) : ok(`agent ${base}: frontmatter valid`);
    if (fm.body.trim().length < 1500) errors.push(`agent ${base}: system prompt body is too short to be comprehensive`);
    for (const section of ['Definition of done', 'Handoff', 'Constraints']) {
      if (!new RegExp(`#+\\s*${section}`, 'i').test(fm.body)) errors.push(`agent ${base}: missing "${section}" section`);
    }
  } else {
    warnings.push(`unrelated agent left untouched: ${rel}`);
  }
}
const intendedPresent = AGENTS.filter((a) => seenNames.has(a));
if (intendedPresent.length === AGENTS.length) ok('all six studio agents present with unique names');
for (const a of AGENTS) if (!seenNames.has(a)) errors.push(`missing studio agent: ${a}`);

// 3. Orchestration skills
for (const s of SKILLS) {
  const file = path.join(root, '.claude', 'skills', s, 'SKILL.md');
  if (!fs.existsSync(file)) { errors.push(`missing skill: .claude/skills/${s}/SKILL.md`); continue; }
  const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  if (!fm.ok) { errors.push(`skill ${s}: invalid frontmatter: ${fm.error}`); continue; }
  const missing = REQUIRED_SKILL_FIELDS.filter((f) => !fm.data[f]);
  if (missing.length) errors.push(`skill ${s}: missing ${missing.join(', ')}`);
  else if (fm.data.name !== s) errors.push(`skill ${s}: name "${fm.data.name}" must equal directory name`);
  else ok(`skill /${s}: frontmatter valid`);
}

// 4. JSON files parse
const jsonFiles = ['.claude/settings.json', '.studio/state.json', 'planning/tasks.json'];
const parsed = {};
for (const f of jsonFiles) {
  const r = readJsonFile(path.join(root, f));
  if (r.ok) { parsed[f] = r.data; ok(`json parses: ${f}`); } else errors.push(`invalid JSON ${f}: ${r.error}`);
}
for (const dir of ['evidence/reviews', 'evidence/tests', 'evidence/performance', 'evidence/templates']) {
  const p = path.join(root, dir);
  if (!fs.existsSync(p)) continue;
  for (const f of fs.readdirSync(p).filter((x) => x.endsWith('.json'))) {
    const r = readJsonFile(path.join(p, f));
    if (!r.ok) errors.push(`invalid JSON ${dir}/${f}: ${r.error}`);
  }
}

// 5. Settings safety
const settings = parsed['.claude/settings.json'];
if (settings) {
  const perms = settings.permissions || {};
  if (perms.defaultMode === 'bypassPermissions') errors.push('settings: defaultMode must not be bypassPermissions');
  if (!Array.isArray(perms.deny) || perms.deny.length === 0) errors.push('settings: permissions.deny must not be empty');
  if (!Array.isArray(perms.ask) || perms.ask.length === 0) errors.push('settings: permissions.ask must not be empty');
  const allow = Array.isArray(perms.allow) ? perms.allow : [];
  for (const r of allow) if (/^(Bash|PowerShell)(\(\*\))?$/.test(r)) errors.push(`settings: overly broad allow rule "${r}"`);
  if (!(perms.deny || []).some((r) => /push.*(--force|-f)/.test(r))) errors.push('settings: force-push must be denied');
  if (!errors.some((e) => e.startsWith('settings:'))) ok('settings: permission safeguards present');
}

// 6. Tasks and state
const tasksDoc = parsed['planning/tasks.json'];
if (tasksDoc) {
  const errs = validateTasksDocument(tasksDoc);
  errs.length ? errs.forEach((e) => errors.push(`tasks.json: ${e}`)) : ok(`tasks.json: ${tasksDoc.tasks.length} tasks, dependencies valid, no cycles`);
}
const state = parsed['.studio/state.json'];
if (state) {
  const errs = validateState(state, tasksDoc);
  errs.length ? errs.forEach((e) => errors.push(`state.json: ${e}`)) : ok('state.json: required fields present');
}

// Report
if (asJson) {
  console.log(JSON.stringify({ ok: errors.length === 0, errors, warnings, passed }, null, 2));
} else {
  console.log(`UB Studio structural validation — ${root}`);
  for (const p of passed) console.log(`  PASS  ${p}`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
  for (const e of errors) console.log(`  FAIL  ${e}`);
  console.log(`\n${passed.length} passed, ${warnings.length} warning(s), ${errors.length} error(s).`);
  console.log('Note: structural validation only. It does not verify creative quality or functional behaviour.');
}
process.exit(errors.length ? 1 : 0);
