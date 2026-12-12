#!/usr/bin/env node
// PostToolUse hook for Edit|Write. When a studio JSON file changes, verify it still parses and,
// for planning/tasks.json and .studio/state.json, that it is structurally valid.
// Exit 2 reports the problem back to Claude (the edit already happened; nothing loops).
// Any other file: exit 0 immediately.

import fs from 'node:fs';
import path from 'node:path';
import { readJsonFile, validateTasksDocument, validateState } from '../lib/studio-lib.mjs';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let input;
  try { input = JSON.parse(raw || '{}'); } catch { process.exit(0); }
  const target = input.tool_input?.file_path;
  if (!target) process.exit(0);
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = path.relative(root, path.resolve(input.cwd || root, target)).replace(/\\/g, '/').replace(/^\.claude\/worktrees\/[^/]+\//, '');
  const watched = rel === 'planning/tasks.json' || rel === '.studio/state.json' || /^evidence\/.+\.json$/.test(rel);
  if (!watched) process.exit(0);

  const abs = path.resolve(input.cwd || root, target);
  const r = readJsonFile(abs);
  if (!r.ok) {
    process.stderr.write(`${rel} is no longer valid JSON (${r.error}). Fix it before continuing.\n`);
    process.exit(2);
  }
  let errors = [];
  if (rel === 'planning/tasks.json') errors = validateTasksDocument(r.data);
  if (rel === '.studio/state.json') {
    const tasksPath = path.join(path.dirname(path.dirname(abs)), 'planning', 'tasks.json');
    const t = fs.existsSync(tasksPath) ? readJsonFile(tasksPath) : { ok: false };
    errors = validateState(r.data, t.ok ? t.data : null);
  }
  if (errors.length) {
    process.stderr.write(`${rel} failed structural validation:\n${errors.slice(0, 20).map((e) => `  - ${e}`).join('\n')}\n`);
    process.exit(2);
  }
  process.exit(0);
});
