#!/usr/bin/env node
// SessionStart hook (startup | resume | compact): prints a compact studio state summary
// that Claude Code adds to context. Always exits 0 so it can never block a session.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  const root = process.env.CLAUDE_PROJECT_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const read = (p) => { try { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8').replace(/^﻿/, '')); } catch { return null; } };
  const state = read('.studio/state.json');
  const doc = read('planning/tasks.json');
  if (!state || !doc) process.exit(0);

  const tasks = Array.isArray(doc.tasks) ? doc.tasks : [];
  const by = (st) => tasks.filter((t) => st.includes(t.status));
  const fmt = (t) => `${t.id} [${t.status}] ${t.title}${t.blockers?.length ? ` — blockers: ${t.blockers.map((b) => (typeof b === 'string' ? b : b.description)).join('; ')}` : ''}`;
  const openDefects = (doc.defects || []).filter((d) => !['verified', 'closed', 'wont_fix'].includes(d.status));
  const done = tasks.filter((t) => t.status === 'done').length;

  const lines = [
    'UB STUDIO STATE (from .studio/state.json and planning/tasks.json — verify before acting):',
    `Phase: ${state.phase} | Current sprint: ${state.current_sprint} | Release: ${doc.release?.status ?? 'unknown'}`,
    `Tasks: ${done}/${tasks.length} done (counts only; not a quality claim). Last checkpoint: ${state.last_checkpoint ?? 'none'}`,
  ];
  const active = by(['in_progress', 'in_review', 'in_qa', 'reopened']);
  if (active.length) lines.push('Active:', ...active.slice(0, 10).map((t) => `  - ${fmt(t)}`));
  const blocked = by(['blocked']);
  if (blocked.length) lines.push('Blocked:', ...blocked.slice(0, 10).map((t) => `  - ${fmt(t)}`));
  if (openDefects.length) lines.push(`Open defects: ${openDefects.map((d) => `${d.id}(${d.severity})`).join(', ')}`);
  if (Array.isArray(state.next_actions) && state.next_actions.length) lines.push('Next actions:', ...state.next_actions.slice(0, 8).map((a) => `  - ${a}`));
  lines.push('You are the orchestrator. Follow CLAUDE.md and docs/AGENT-WORKFLOW.md. Use /studio-resume to continue safely.');
  process.stdout.write(lines.join('\n').slice(0, 9000) + '\n');
} catch {
  // never block a session
}
process.exit(0);
