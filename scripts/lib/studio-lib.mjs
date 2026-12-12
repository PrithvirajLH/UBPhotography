// UB Studio — shared deterministic validation library.
// Pure functions + small fs helpers. No third-party dependencies.
// This library performs STRUCTURAL validation only. It cannot judge creative
// quality or functional correctness; it only checks that recorded evidence is
// present, internally consistent, and bound to the right artifact version.

import fs from 'node:fs';
import path from 'node:path';

export const AGENT_SPEC = {
  'product-planner': { model: 'opus', color: 'cyan' },
  'motion-designer': { model: 'opus', color: 'purple' },
  'ui-ux-designer': { model: 'opus', color: 'blue' },
  'creative-reviewer': { model: 'opus', color: 'yellow' },
  'fullstack-builder': { model: 'sonnet', color: 'green' },
  'qa-performance': { model: 'sonnet', color: 'red' },
};
export const AGENTS = Object.keys(AGENT_SPEC);
export const ASSIGNEES = [...AGENTS, 'orchestrator', 'user'];

export const SKILLS = ['studio', 'sprint', 'studio-status', 'studio-review', 'studio-qa', 'studio-resume'];

export const MODEL_ALIASES = ['opus', 'sonnet', 'haiku', 'fable', 'inherit'];
export const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];
export const REQUIRED_AGENT_FIELDS = ['name', 'description', 'tools', 'model', 'color'];
export const REQUIRED_SKILL_FIELDS = ['name', 'description'];

export const TASK_STATUSES = ['backlog', 'ready', 'in_progress', 'in_review', 'in_qa', 'done', 'blocked', 'reopened', 'deferred'];
export const TASK_TYPES = ['planning', 'research', 'design', 'motion', 'implementation', 'qa', 'ops'];
export const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];
export const COMPLEXITIES = ['XS', 'S', 'M', 'L', 'XL'];
export const APPROVAL_TYPES = ['creative', 'qa', 'user'];
export const SPRINT_STATUSES = ['planned', 'active', 'closed', 'cancelled'];
export const RELEASE_STATUSES = ['not_ready', 'candidate', 'ready', 'approved'];

export const SEVERITIES = ['critical', 'high', 'medium', 'low'];
export const BLOCKING_SEVERITIES = ['critical', 'high'];
export const DEFECT_STATUSES = ['open', 'in_progress', 'fixed', 'verified', 'closed', 'wont_fix'];
export const RESOLVED_DEFECT_STATUSES = ['verified', 'closed'];

export const MIN_CREATIVE_SCORE = 90;
export const RUBRIC = {
  original_art_direction: 20,
  photographic_storytelling: 20,
  mobile_ux: 20,
  motion_craftsmanship: 15,
  accessibility: 10,
  client_conversion: 10,
  admin_usability: 5,
};

export const REQUIRED_TASK_FIELDS = [
  'id', 'epic', 'sprint', 'title', 'type', 'business_objective', 'priority', 'complexity',
  'recommended_agent', 'dependencies', 'scope', 'out_of_scope', 'deliverables',
  'acceptance_criteria', 'required_tests', 'required_approvals', 'security', 'accessibility',
  'performance', 'evidence', 'status', 'blockers', 'attempt_count', 'mandatory',
];

export const REQUIRED_STATE_FIELDS = [
  'schema', 'project', 'phase', 'current_sprint', 'active_tasks', 'blocked_tasks',
  'gate_attempts', 'last_checkpoint', 'next_actions', 'stop_conditions', 'updated_at',
];

export const REQUIRED_FILES = [
  'CLAUDE.md', 'README.md', '.gitignore', '.claude/settings.json', '.studio/state.json',
  'docs/PRODUCT-REQUIREMENTS.md', 'docs/QUALITY-STANDARDS.md', 'docs/MOTION-STANDARDS.md',
  'docs/ADMIN-REQUIREMENTS.md', 'docs/ARCHITECTURE-PRINCIPLES.md', 'docs/AGENT-WORKFLOW.md',
  'docs/HANDOFF-CONTRACTS.md', 'docs/ACCEPTANCE-CRITERIA.md', 'docs/EVIDENCE-SCHEMA.md',
  'planning/ROADMAP.md', 'planning/PRODUCT-BACKLOG.md', 'planning/DEPENDENCIES.md',
  'planning/RISK-REGISTER.md', 'planning/DECISIONS.md', 'planning/STATUS.md', 'planning/tasks.json',
  'scripts/validate-studio.mjs', 'scripts/validate-gates.mjs',
];

export const REQUIRED_DIRS = [
  'planning/sprints', 'planning/retrospectives', 'design/motion', 'design/ui', 'design/prototypes',
  'design/design-system', 'evidence/reviews', 'evidence/tests', 'evidence/screenshots', 'evidence/performance',
];

// ---------------------------------------------------------------- fs helpers

export function readJsonFile(file) {
  try {
    const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
    return { ok: true, data: JSON.parse(text) };
  } catch (e) {
    return { ok: false, error: e.code === 'ENOENT' ? 'file not found' : e.message };
  }
}

/** Resolve a repo-relative path safely; returns null if it escapes the root. */
export function resolveInside(root, rel) {
  if (typeof rel !== 'string' || rel.trim() === '') return null;
  const abs = path.resolve(root, rel);
  const relBack = path.relative(root, abs);
  if (relBack.startsWith('..') || path.isAbsolute(relBack)) return null;
  return abs;
}

export function makeRepoIO(root) {
  return {
    loadRecord(rel) {
      const abs = resolveInside(root, rel);
      if (!abs) return { ok: false, error: `path escapes repository: ${rel}` };
      return readJsonFile(abs);
    },
    exists(rel) {
      const abs = resolveInside(root, rel);
      return !!abs && fs.existsSync(abs);
    },
  };
}

// ------------------------------------------------------------- frontmatter

/**
 * Minimal YAML frontmatter reader. Reads top-level `key: value` scalars;
 * keys with an empty value introduce a nested block (recorded as `{__block: true}`).
 * Rejects tabs in indentation, duplicate keys and malformed delimiters.
 */
export function parseFrontmatter(text) {
  const src = text.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) return { ok: false, error: 'file must start with a "---" frontmatter line' };
  const end = src.indexOf('\n---', 4);
  if (end === -1) return { ok: false, error: 'missing closing "---" frontmatter line' };
  const after = src.slice(end + 4);
  if (after.length && !after.startsWith('\n')) return { ok: false, error: 'closing "---" must be on its own line' };
  const lines = src.slice(4, end).split('\n');
  const data = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\t/.test(line) || /^ *\t/.test(line)) return { ok: false, error: `line ${i + 2}: tab indentation is not valid YAML` };
    if (/^\s/.test(line) || line.startsWith('- ')) continue; // nested content
    const m = line.match(/^([A-Za-z][\w-]*):(?:\s+(.*))?$/);
    if (!m) return { ok: false, error: `line ${i + 2}: expected "key: value", got "${line}"` };
    const [, key, raw = ''] = m;
    if (Object.prototype.hasOwnProperty.call(data, key)) return { ok: false, error: `duplicate key "${key}"` };
    let value = raw.trim();
    if (value === '') { data[key] = { __block: true }; continue; }
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else if (/^[>|][-+]?$/.test(value)) {
      data[key] = { __block: true }; continue;
    } else if (value.startsWith('"') || value.startsWith("'")) {
      return { ok: false, error: `line ${i + 2}: unterminated quoted value for "${key}"` };
    }
    data[key] = value;
  }
  return { ok: true, data, body: after.replace(/^\n/, '') };
}

export function validateAgentFrontmatter(fileBase, fm) {
  const errors = [];
  for (const f of REQUIRED_AGENT_FIELDS) {
    if (fm[f] === undefined || fm[f] === '') errors.push(`missing required field "${f}"`);
  }
  if (typeof fm.name === 'string') {
    if (fm.name !== fileBase) errors.push(`name "${fm.name}" does not match filename "${fileBase}.md"`);
    if (fm.name.includes(':') || fm.name.startsWith('-')) errors.push('name must not contain ":" or start with "-"');
  }
  if (fm.model !== undefined && typeof fm.model === 'string' && !MODEL_ALIASES.includes(fm.model) && !/^claude-[a-z0-9-]+$/.test(fm.model)) {
    errors.push(`model "${fm.model}" is not a supported alias or model id`);
  }
  if (fm.color !== undefined && !COLORS.includes(fm.color)) errors.push(`color "${fm.color}" is not supported`);
  if (typeof fm.description === 'string' && fm.description.length < 40) errors.push('description is too short to drive delegation');
  const spec = AGENT_SPEC[fileBase];
  if (spec) {
    if (fm.model !== spec.model) errors.push(`expected model "${spec.model}", found "${fm.model}"`);
    if (fm.color !== spec.color) errors.push(`expected color "${spec.color}", found "${fm.color}"`);
  }
  if (typeof fm.tools === 'string' && /\bAgent\b|\bTask\b/.test(fm.tools)) {
    errors.push('studio agents must not spawn subagents (remove Agent/Task from tools); the orchestrator owns delegation');
  }
  return errors;
}

// ------------------------------------------------------------ task graph

export function detectCycles(tasks) {
  const graph = new Map(tasks.map((t) => [t.id, Array.isArray(t.dependencies) ? t.dependencies : []]));
  const WHITE = 0, GREY = 1, BLACK = 2;
  const color = new Map([...graph.keys()].map((k) => [k, WHITE]));
  const cycles = [];
  const stack = [];
  function visit(id) {
    color.set(id, GREY);
    stack.push(id);
    for (const dep of graph.get(id) || []) {
      if (!graph.has(dep)) continue;
      if (color.get(dep) === GREY) {
        cycles.push([...stack.slice(stack.indexOf(dep)), dep]);
      } else if (color.get(dep) === WHITE) {
        visit(dep);
      }
    }
    stack.pop();
    color.set(id, BLACK);
  }
  for (const id of graph.keys()) if (color.get(id) === WHITE) visit(id);
  return cycles;
}

export function validateTasksDocument(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object') return ['tasks document is not an object'];
  for (const key of ['schema', 'sprints', 'tasks', 'defects', 'release']) {
    if (doc[key] === undefined) errors.push(`tasks.json missing top-level "${key}"`);
  }
  const sprints = Array.isArray(doc.sprints) ? doc.sprints : [];
  const tasks = Array.isArray(doc.tasks) ? doc.tasks : [];
  const defects = Array.isArray(doc.defects) ? doc.defects : [];
  if (!Array.isArray(doc.sprints)) errors.push('"sprints" must be an array');
  if (!Array.isArray(doc.tasks)) errors.push('"tasks" must be an array');
  if (!Array.isArray(doc.defects)) errors.push('"defects" must be an array');

  const sprintIds = new Set();
  for (const s of sprints) {
    if (!s.id) { errors.push('sprint without id'); continue; }
    if (sprintIds.has(s.id)) errors.push(`duplicate sprint id ${s.id}`);
    sprintIds.add(s.id);
    if (!SPRINT_STATUSES.includes(s.status)) errors.push(`sprint ${s.id}: invalid status "${s.status}"`);
    if (typeof s.mandatory !== 'boolean') errors.push(`sprint ${s.id}: "mandatory" must be boolean`);
  }
  const active = sprints.filter((s) => s.status === 'active');
  if (active.length > 1) errors.push(`more than one active sprint: ${active.map((s) => s.id).join(', ')}`);

  const ids = new Set();
  for (const t of tasks) {
    const label = t.id || '(task without id)';
    for (const f of REQUIRED_TASK_FIELDS) if (t[f] === undefined) errors.push(`task ${label}: missing field "${f}"`);
    if (!t.id) continue;
    if (ids.has(t.id)) errors.push(`duplicate task id ${t.id}`);
    ids.add(t.id);
    if (t.status !== undefined && !TASK_STATUSES.includes(t.status)) errors.push(`task ${t.id}: invalid status "${t.status}"`);
    if (t.type !== undefined && !TASK_TYPES.includes(t.type)) errors.push(`task ${t.id}: invalid type "${t.type}"`);
    if (t.priority !== undefined && !PRIORITIES.includes(t.priority)) errors.push(`task ${t.id}: invalid priority "${t.priority}"`);
    if (t.complexity !== undefined && !COMPLEXITIES.includes(t.complexity)) errors.push(`task ${t.id}: invalid complexity "${t.complexity}"`);
    if (t.recommended_agent !== undefined && !ASSIGNEES.includes(t.recommended_agent)) errors.push(`task ${t.id}: unknown recommended_agent "${t.recommended_agent}"`);
    if (t.sprint !== undefined && !sprintIds.has(t.sprint)) errors.push(`task ${t.id}: sprint "${t.sprint}" does not exist`);
    if (t.dependencies !== undefined && !Array.isArray(t.dependencies)) errors.push(`task ${t.id}: dependencies must be an array`);
    if (Array.isArray(t.required_approvals)) {
      for (const a of t.required_approvals) if (!APPROVAL_TYPES.includes(a)) errors.push(`task ${t.id}: unknown approval type "${a}"`);
    } else if (t.required_approvals !== undefined) errors.push(`task ${t.id}: required_approvals must be an array`);
    if (t.acceptance_criteria !== undefined && (!Array.isArray(t.acceptance_criteria) || t.acceptance_criteria.length === 0)) {
      errors.push(`task ${t.id}: acceptance_criteria must be a non-empty array`);
    }
    if (t.attempt_count !== undefined && (!Number.isInteger(t.attempt_count) || t.attempt_count < 0)) errors.push(`task ${t.id}: attempt_count must be a non-negative integer`);
    if (t.evidence !== undefined && (typeof t.evidence !== 'object' || Array.isArray(t.evidence) || t.evidence === null)) errors.push(`task ${t.id}: evidence must be an object`);
    if (t.mandatory !== undefined && typeof t.mandatory !== 'boolean') errors.push(`task ${t.id}: mandatory must be boolean`);
  }
  for (const t of tasks) {
    if (!t.id || !Array.isArray(t.dependencies)) continue;
    for (const d of t.dependencies) {
      if (d === t.id) errors.push(`task ${t.id}: depends on itself`);
      else if (!ids.has(d)) errors.push(`task ${t.id}: dependency "${d}" does not exist`);
    }
  }
  for (const c of detectCycles(tasks.filter((t) => t.id))) errors.push(`dependency cycle: ${c.join(' -> ')}`);

  const defectIds = new Set();
  for (const d of defects) {
    if (!d.id) { errors.push('defect without id'); continue; }
    if (defectIds.has(d.id)) errors.push(`duplicate defect id ${d.id}`);
    defectIds.add(d.id);
    if (!SEVERITIES.includes(d.severity)) errors.push(`defect ${d.id}: invalid severity "${d.severity}"`);
    if (!DEFECT_STATUSES.includes(d.status)) errors.push(`defect ${d.id}: invalid status "${d.status}"`);
    if (d.task_id && !ids.has(d.task_id)) errors.push(`defect ${d.id}: task "${d.task_id}" does not exist`);
    if (d.responsible_agent && !ASSIGNEES.includes(d.responsible_agent)) errors.push(`defect ${d.id}: unknown responsible_agent "${d.responsible_agent}"`);
    if (d.status === 'wont_fix' && BLOCKING_SEVERITIES.includes(d.severity)) errors.push(`defect ${d.id}: ${d.severity} defects cannot be wont_fix`);
  }
  if (doc.release && !RELEASE_STATUSES.includes(doc.release.status)) errors.push(`release: invalid status "${doc.release.status}"`);
  return errors;
}

export function validateState(state, tasksDoc) {
  const errors = [];
  if (!state || typeof state !== 'object') return ['state.json is not an object'];
  for (const f of REQUIRED_STATE_FIELDS) if (state[f] === undefined) errors.push(`state.json missing field "${f}"`);
  if (tasksDoc && Array.isArray(tasksDoc.sprints) && state.current_sprint) {
    if (!tasksDoc.sprints.some((s) => s.id === state.current_sprint)) errors.push(`state.current_sprint "${state.current_sprint}" is not a sprint in tasks.json`);
  }
  if (tasksDoc && Array.isArray(tasksDoc.tasks)) {
    const ids = new Set(tasksDoc.tasks.map((t) => t.id));
    for (const k of ['active_tasks', 'blocked_tasks']) {
      if (Array.isArray(state[k])) for (const id of state[k]) if (!ids.has(id)) errors.push(`state.${k} references unknown task "${id}"`);
    }
  }
  return errors;
}

// ----------------------------------------------------------- gate checks

function openBlockers(blockers) {
  if (!Array.isArray(blockers)) return [];
  return blockers.filter((b) => typeof b === 'string' ? b.trim() !== '' : b && b.status !== 'resolved');
}

function isOpenBlockingDefect(d) {
  return BLOCKING_SEVERITIES.includes(d.severity) && !RESOLVED_DEFECT_STATUSES.includes(d.status);
}

/** Recompute the normalized creative score; returns {score, errors}. */
export function normalizeCreativeScore(scores) {
  const errors = [];
  if (!scores || typeof scores !== 'object' || Object.keys(scores).length === 0) return { score: null, errors: ['scores missing'] };
  let got = 0, max = 0;
  for (const [cat, v] of Object.entries(scores)) {
    if (!(cat in RUBRIC)) { errors.push(`unknown rubric category "${cat}"`); continue; }
    if (!v || typeof v.score !== 'number' || typeof v.max !== 'number') { errors.push(`category "${cat}" needs numeric score and max`); continue; }
    if (v.max !== RUBRIC[cat]) errors.push(`category "${cat}" max must be ${RUBRIC[cat]}, found ${v.max}`);
    if (v.score < 0 || v.score > v.max) errors.push(`category "${cat}" score ${v.score} outside 0..${v.max}`);
    got += v.score; max += v.max;
  }
  if (max === 0) return { score: null, errors: [...errors, 'no applicable categories'] };
  return { score: Math.round((got / max) * 1000) / 10, errors };
}

function sortByTime(records, field) {
  return [...records].sort((a, b) => String(a.data[field] || '').localeCompare(String(b.data[field] || '')));
}

function checkCreativeGate(task, io) {
  const errors = [];
  const refs = Array.isArray(task.evidence?.reviews) ? task.evidence.reviews : [];
  if (refs.length === 0) return [`creative approval required but evidence.reviews is empty`];
  const records = [];
  for (const ref of refs) {
    const r = io.loadRecord(ref);
    if (!r.ok) { errors.push(`review record ${ref}: ${r.error}`); continue; }
    if (r.data.type !== 'creative_review') continue;
    if (r.data.task_id !== task.id) { errors.push(`review record ${ref} is for task ${r.data.task_id}, not ${task.id}`); continue; }
    records.push({ ref, data: r.data });
  }
  const forVersion = records.filter((r) => r.data.artifact_version === task.artifact_version);
  if (forVersion.length === 0) {
    errors.push(`no creative review bound to current artifact_version "${task.artifact_version}"` +
      (records.length ? ` (reviews exist for: ${[...new Set(records.map((r) => r.data.artifact_version))].join(', ')}; re-review required)` : ''));
    return errors;
  }
  const latest = sortByTime(forVersion, 'reviewed_at').at(-1);
  const d = latest.data;
  if (d.verdict !== 'APPROVED') errors.push(`latest creative review ${latest.ref} verdict is ${d.verdict}, not APPROVED`);
  if (d.reviewer !== 'creative-reviewer') errors.push(`creative review ${latest.ref} must be issued by creative-reviewer (found "${d.reviewer}")`);
  if (!Array.isArray(d.evidence_inspected) || d.evidence_inspected.length === 0) errors.push(`creative review ${latest.ref} lists no inspected evidence`);
  const { score, errors: scoreErrors } = normalizeCreativeScore(d.scores);
  for (const e of scoreErrors) errors.push(`creative review ${latest.ref}: ${e}`);
  if (score !== null) {
    if (typeof d.overall_score !== 'number' || Math.abs(d.overall_score - score) > 0.5) {
      errors.push(`creative review ${latest.ref}: stated overall_score ${d.overall_score} does not match recomputed ${score}`);
    }
    if (score < MIN_CREATIVE_SCORE) errors.push(`creative review ${latest.ref}: normalized score ${score} < ${MIN_CREATIVE_SCORE}`);
  }
  const blocking = (Array.isArray(d.defects) ? d.defects : []).filter(isOpenBlockingDefect);
  if (blocking.length) errors.push(`creative review ${latest.ref}: unresolved ${blocking.map((x) => `${x.severity} ${x.id}`).join(', ')}`);
  return errors;
}

function checkQaGate(task, io) {
  const errors = [];
  const refs = Array.isArray(task.evidence?.tests) ? task.evidence.tests : [];
  if (refs.length === 0) return ['QA approval required but evidence.tests is empty'];
  const records = [];
  for (const ref of refs) {
    const r = io.loadRecord(ref);
    if (!r.ok) { errors.push(`QA record ${ref}: ${r.error}`); continue; }
    if (r.data.type !== 'qa_report') continue;
    if (r.data.task_id !== task.id) { errors.push(`QA record ${ref} is for task ${r.data.task_id}, not ${task.id}`); continue; }
    records.push({ ref, data: r.data });
  }
  const forVersion = records.filter((r) => r.data.artifact_version === task.artifact_version);
  if (forVersion.length === 0) {
    errors.push(`no QA report bound to current artifact_version "${task.artifact_version}"` +
      (records.length ? ` (reports exist for: ${[...new Set(records.map((r) => r.data.artifact_version))].join(', ')}; re-test required)` : ''));
    return errors;
  }
  const latest = sortByTime(forVersion, 'tested_at').at(-1);
  const d = latest.data;
  if (d.verdict !== 'PASS') errors.push(`latest QA report ${latest.ref} verdict is ${d.verdict}, not PASS`);
  if (d.tester !== 'qa-performance') errors.push(`QA report ${latest.ref} must be issued by qa-performance (found "${d.tester}")`);
  const s = d.summary || {};
  if (![s.total, s.passed, s.failed, s.blocked].every(Number.isInteger)) {
    errors.push(`QA report ${latest.ref}: summary needs integer total/passed/failed/blocked`);
  } else {
    if (s.total !== s.passed + s.failed + s.blocked) errors.push(`QA report ${latest.ref}: summary counts do not add up`);
    if (s.total === 0) errors.push(`QA report ${latest.ref}: zero test cases executed`);
    if (s.failed > 0) errors.push(`QA report ${latest.ref}: ${s.failed} failed case(s)`);
    if (s.blocked > 0) errors.push(`QA report ${latest.ref}: ${s.blocked} blocked case(s)`);
    if (Array.isArray(d.cases)) {
      const count = (st) => d.cases.filter((c) => c.status === st).length;
      if (d.cases.length !== s.total || count('pass') !== s.passed || count('fail') !== s.failed || count('blocked') !== s.blocked) {
        errors.push(`QA report ${latest.ref}: summary does not match listed cases`);
      }
    } else errors.push(`QA report ${latest.ref}: cases array missing`);
  }
  if (!d.environment || typeof d.environment !== 'object') errors.push(`QA report ${latest.ref}: environment missing`);
  const blocking = (Array.isArray(d.defects) ? d.defects : []).filter(isOpenBlockingDefect);
  if (blocking.length) errors.push(`QA report ${latest.ref}: unresolved ${blocking.map((x) => `${x.severity} ${x.id}`).join(', ')}`);
  return errors;
}

function checkUserGate(task) {
  const approvals = Array.isArray(task.evidence?.approvals) ? task.evidence.approvals : [];
  const ok = approvals.some((a) => a && a.type === 'user' && a.approved_by && a.date && a.artifact_version === task.artifact_version);
  return ok ? [] : [`user approval required: evidence.approvals needs {type:"user", approved_by, date, artifact_version:"${task.artifact_version}"}`];
}

export function checkTaskDone(task, doc, io) {
  const errors = [];
  const ev = task.evidence || {};
  if (!Array.isArray(ev.artifacts) || ev.artifacts.length === 0) errors.push('evidence.artifacts is empty');
  else for (const a of ev.artifacts) if (!io.exists(a)) errors.push(`evidence artifact not found: ${a}`);
  const approvals = Array.isArray(task.required_approvals) ? task.required_approvals : [];
  if ((approvals.length || task.type === 'implementation') && !task.artifact_version) errors.push('artifact_version is required to bind approvals');
  if (task.type === 'implementation' && (!Array.isArray(ev.commits) || ev.commits.length === 0)) errors.push('implementation task has no recorded commits');
  if (task.type === 'implementation' && !approvals.includes('qa')) errors.push('implementation tasks must require QA approval');
  if (approvals.includes('creative')) errors.push(...checkCreativeGate(task, io));
  if (approvals.includes('qa')) errors.push(...checkQaGate(task, io));
  if (approvals.includes('user')) errors.push(...checkUserGate(task));
  const blockers = openBlockers(task.blockers);
  if (blockers.length) errors.push(`${blockers.length} open blocker(s)`);
  const defects = (doc.defects || []).filter((d) => d.task_id === task.id && isOpenBlockingDefect(d));
  if (defects.length) errors.push(`unresolved blocking defects: ${defects.map((d) => `${d.id} (${d.severity}, ${d.status})`).join(', ')}`);
  const byId = new Map((doc.tasks || []).map((t) => [t.id, t]));
  for (const dep of task.dependencies || []) {
    const dt = byId.get(dep);
    if (dt && dt.status !== 'done') errors.push(`dependency ${dep} is ${dt.status}, not done`);
  }
  return errors;
}

/**
 * Evaluate quality gates. Never mutates the document.
 * @returns {{errors: string[], warnings: string[], checked: {tasks:number, sprints:number, release:boolean}}}
 */
export function evaluateGates(doc, io, opts = {}) {
  const errors = [];
  const warnings = [];
  const tasks = Array.isArray(doc.tasks) ? doc.tasks : [];
  const sprints = Array.isArray(doc.sprints) ? doc.sprints : [];
  let checkedTasks = 0, checkedSprints = 0, checkedRelease = false;

  const wantTask = (t) => (!opts.task || t.id === opts.task) && (!opts.sprint || t.sprint === opts.sprint);
  for (const t of tasks) {
    if (!wantTask(t)) continue;
    if (t.status === 'done') {
      checkedTasks++;
      for (const e of checkTaskDone(t, doc, io)) errors.push(`[task ${t.id}] ${e}`);
    }
    if (Number.isInteger(t.attempt_count) && t.attempt_count > 4 && t.status !== 'blocked' && t.status !== 'done') {
      warnings.push(`[task ${t.id}] attempt_count ${t.attempt_count} exceeds 4 per run; record a blocker`);
    }
  }

  for (const s of sprints) {
    if (opts.task || (opts.sprint && s.id !== opts.sprint)) continue;
    if (s.status !== 'closed') continue;
    checkedSprints++;
    const incomplete = tasks.filter((t) => t.sprint === s.id && t.mandatory !== false && t.status !== 'done');
    if (incomplete.length) errors.push(`[sprint ${s.id}] closed with incomplete mandatory tasks: ${incomplete.map((t) => `${t.id} (${t.status})`).join(', ')}`);
    if (!s.retrospective) errors.push(`[sprint ${s.id}] closed without a retrospective reference`);
    else if (!io.exists(s.retrospective)) errors.push(`[sprint ${s.id}] retrospective not found: ${s.retrospective}`);
    if (!s.checkpoint_commit) errors.push(`[sprint ${s.id}] closed without a checkpoint_commit`);
  }

  if ((opts.release || (!opts.task && !opts.sprint)) && doc.release) {
    const st = doc.release.status;
    if (st === 'ready' || st === 'approved') {
      checkedRelease = true;
      const open = sprints.filter((s) => s.mandatory && s.status !== 'closed');
      if (open.length) errors.push(`[release] ${st} while mandatory sprints are not closed: ${open.map((s) => `${s.id} (${s.status})`).join(', ')}`);
      const openDefects = (doc.defects || []).filter(isOpenBlockingDefect);
      if (openDefects.length) errors.push(`[release] unresolved blocking defects: ${openDefects.map((d) => d.id).join(', ')}`);
      if (st === 'approved') {
        const a = doc.release.approval;
        if (!a || !a.approved_by || !a.date || !a.commit) errors.push('[release] approved without user approval record {approved_by, date, commit}');
      }
    }
  }
  return { errors, warnings, checked: { tasks: checkedTasks, sprints: checkedSprints, release: checkedRelease } };
}
