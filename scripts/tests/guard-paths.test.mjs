// Run: node --test scripts/tests/
// Executes the real PreToolUse hook as a child process, as Claude Code does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOOK = path.join(ROOT, 'scripts', 'hooks', 'guard-paths.mjs');

function run(role, filePath, cwd = ROOT) {
  const r = spawnSync(process.execPath, [HOOK, role], {
    input: JSON.stringify({ cwd, tool_name: 'Write', tool_input: { file_path: filePath } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT },
    encoding: 'utf8',
  });
  return { code: r.status, err: r.stderr };
}

const P = (...p) => path.join(ROOT, ...p);

test('planner may write planning/ (absolute and relative)', () => {
  assert.equal(run('product-planner', P('planning', 'DECISIONS.md')).code, 0);
  assert.equal(run('product-planner', 'planning/DECISIONS.md').code, 0);
});

test('planner blocked outside planning/', () => {
  const r = run('product-planner', P('design', 'ui', 'x.txt'));
  assert.equal(r.code, 2);
  assert.match(r.err, /may only write to planning\//);
});

test('regression: cwd in a subfolder does not strip the folder prefix (false block)', () => {
  assert.equal(run('product-planner', P('planning', 'DECISIONS.md'), P('planning')).code, 0);
  assert.equal(run('product-planner', 'DECISIONS.md', P('planning')).code, 0);
});

test('regression: cwd in a subfolder does not let builder into a denied folder (false allow)', () => {
  const r = run('fullstack-builder', P('planning', 'tasks.json'), P('planning'));
  assert.equal(r.code, 2);
  assert.equal(run('fullstack-builder', 'tasks.json', P('planning')).code, 2);
});

test('builder may write src/, not evidence/ or hooks', () => {
  assert.equal(run('fullstack-builder', P('src', 'pages', 'index.astro')).code, 0);
  assert.equal(run('fullstack-builder', P('evidence', 'tests', 'x.json')).code, 2);
  assert.equal(run('fullstack-builder', P('scripts', 'hooks', 'guard-paths.mjs')).code, 2);
});

test('writes outside the project are blocked', () => {
  const r = run('product-planner', path.resolve(ROOT, '..', 'outside.txt'));
  assert.equal(r.code, 2);
  assert.match(r.err, /outside the project/);
});

test('worktree paths are judged inside the worktree', () => {
  assert.equal(run('fullstack-builder', P('.claude', 'worktrees', 'w1', 'src', 'a.ts')).code, 0);
  assert.equal(run('fullstack-builder', P('.claude', 'worktrees', 'w1', 'planning', 'a.md')).code, 2);
});

test('unknown role refused', () => {
  assert.equal(run('nobody', P('planning', 'x.md')).code, 2);
});
