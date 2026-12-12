// Run: node --test scripts/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateGates, validateTasksDocument, detectCycles, normalizeCreativeScore, parseFrontmatter, validateAgentFrontmatter,
} from '../lib/studio-lib.mjs';

// ---------------------------------------------------------------- fixtures

function baseTask(overrides = {}) {
  return {
    id: 'S2-001', epic: 'E-HOME', sprint: 'S2', title: 'Homepage hero slice', type: 'implementation',
    business_objective: 'x', priority: 'P0', complexity: 'M', recommended_agent: 'fullstack-builder',
    dependencies: [], scope: ['x'], out_of_scope: ['y'], deliverables: ['src/app/page.tsx'],
    acceptance_criteria: ['AC1'], required_tests: ['e2e'], required_approvals: ['creative', 'qa'],
    security: 'n/a', accessibility: 'AA', performance: 'LCP<=2.5s', mandatory: true,
    evidence: {
      artifacts: ['src/app/page.tsx'], commits: ['abc1234'],
      reviews: ['evidence/reviews/REV-S2-001-01.json'], tests: ['evidence/tests/QA-S2-001-01.json'],
    },
    artifact_version: 'abc1234', status: 'done', blockers: [], attempt_count: 1,
    ...overrides,
  };
}

function doc(tasks, extra = {}) {
  return {
    schema: 'ubstudio.tasks/v1',
    sprints: [{ id: 'S2', name: 'Foundation', status: 'active', mandatory: true }],
    tasks, defects: [], release: { status: 'not_ready' }, ...extra,
  };
}

const fullScores = {
  original_art_direction: { score: 19, max: 20 }, photographic_storytelling: { score: 18, max: 20 },
  mobile_ux: { score: 18, max: 20 }, motion_craftsmanship: { score: 14, max: 15 },
  accessibility: { score: 9, max: 10 }, client_conversion: { score: 9, max: 10 },
};
// 87 / 95 = 91.6

function review(overrides = {}) {
  return {
    schema: 'ubstudio.review/v1', id: 'REV-S2-001-01', type: 'creative_review', task_id: 'S2-001',
    artifact: 'http://localhost:3000/', artifact_version: 'abc1234', reviewer: 'creative-reviewer',
    reviewed_at: '2026-12-01T10:00:00Z', evidence_inspected: ['evidence/screenshots/S2-001/home-375.png'],
    scores: fullScores, overall_score: 91.6, verdict: 'APPROVED', defects: [], ...overrides,
  };
}

function qa(overrides = {}) {
  return {
    schema: 'ubstudio.qa/v1', id: 'QA-S2-001-01', type: 'qa_report', task_id: 'S2-001',
    artifact_version: 'abc1234', tester: 'qa-performance', tested_at: '2026-12-01T11:00:00Z',
    environment: { kind: 'emulation', browsers: ['chromium'] },
    summary: { total: 2, passed: 2, failed: 0, blocked: 0 },
    cases: [{ id: 'C1', status: 'pass' }, { id: 'C2', status: 'pass' }],
    verdict: 'PASS', defects: [], ...overrides,
  };
}

function io(records, existing = ['src/app/page.tsx']) {
  return {
    loadRecord: (p) => (p in records ? { ok: true, data: records[p] } : { ok: false, error: 'file not found' }),
    exists: (p) => existing.includes(p) || p in records,
  };
}

const goodRecords = () => ({
  'evidence/reviews/REV-S2-001-01.json': review(),
  'evidence/tests/QA-S2-001-01.json': qa(),
});

// ------------------------------------------------------------------- tests

test('fully evidenced done task passes', () => {
  const r = evaluateGates(doc([baseTask()]), io(goodRecords()));
  assert.deepEqual(r.errors, []);
  assert.equal(r.checked.tasks, 1);
});

test('done task without evidence fails', () => {
  const t = baseTask({ evidence: {} });
  const r = evaluateGates(doc([t]), io({}));
  assert.ok(r.errors.some((e) => e.includes('evidence.artifacts is empty')));
  assert.ok(r.errors.some((e) => e.includes('no recorded commits')));
  assert.ok(r.errors.some((e) => e.includes('evidence.reviews is empty')));
});

test('referenced report file that does not exist fails', () => {
  const recs = goodRecords();
  delete recs['evidence/tests/QA-S2-001-01.json'];
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('QA record') && e.includes('not found')));
});

test('rejected creative review blocks completion', () => {
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-01.json'] = review({ verdict: 'REJECTED' });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('verdict is REJECTED')));
});

test('later rejection supersedes earlier approval for the same version', () => {
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-02.json'] = review({ id: 'REV-S2-001-02', verdict: 'REJECTED', reviewed_at: '2026-12-02T10:00:00Z' });
  const t = baseTask();
  t.evidence.reviews.push('evidence/reviews/REV-S2-001-02.json');
  const r = evaluateGates(doc([t]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('REV-S2-001-02') && e.includes('REJECTED')));
});

test('approval bound to an older version is stale', () => {
  const t = baseTask({ artifact_version: 'def5678' });
  const r = evaluateGates(doc([t]), io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('no creative review bound to current artifact_version "def5678"')));
  assert.ok(r.errors.some((e) => e.includes('no QA report bound to current artifact_version')));
});

test('score below 90 fails even when verdict says APPROVED', () => {
  const low = { ...fullScores, original_art_direction: { score: 12, max: 20 } }; // 80/95 = 84.2
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-01.json'] = review({ scores: low, overall_score: 84.2 });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('< 90')));
});

test('stated overall score must match recomputed score', () => {
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-01.json'] = review({ overall_score: 97 });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('does not match recomputed')));
});

test('approved review with an open high defect fails', () => {
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-01.json'] = review({ defects: [{ id: 'D1', severity: 'high', status: 'open' }] });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('unresolved high D1')));
});

test('review issued by the wrong agent fails', () => {
  const recs = goodRecords();
  recs['evidence/reviews/REV-S2-001-01.json'] = review({ reviewer: 'ui-ux-designer' });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('must be issued by creative-reviewer')));
});

test('QA report with failures or blocked cases fails', () => {
  const recs = goodRecords();
  recs['evidence/tests/QA-S2-001-01.json'] = qa({
    summary: { total: 3, passed: 1, failed: 1, blocked: 1 },
    cases: [{ id: 'C1', status: 'pass' }, { id: 'C2', status: 'fail' }, { id: 'C3', status: 'blocked' }],
  });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('1 failed case')));
  assert.ok(r.errors.some((e) => e.includes('1 blocked case')));
});

test('QA summary inconsistent with cases fails', () => {
  const recs = goodRecords();
  recs['evidence/tests/QA-S2-001-01.json'] = qa({ summary: { total: 5, passed: 5, failed: 0, blocked: 0 } });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('does not match listed cases')));
});

test('record for a different task is not accepted', () => {
  const recs = goodRecords();
  recs['evidence/tests/QA-S2-001-01.json'] = qa({ task_id: 'S2-999' });
  const r = evaluateGates(doc([baseTask()]), io(recs));
  assert.ok(r.errors.some((e) => e.includes('is for task S2-999')));
});

test('unresolved blocking defect in backlog prevents completion', () => {
  const d = doc([baseTask()], { defects: [{ id: 'DEF-1', task_id: 'S2-001', severity: 'critical', status: 'fixed' }] });
  const r = evaluateGates(d, io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('DEF-1')));
});

test('verified blocking defect does not prevent completion', () => {
  const d = doc([baseTask()], { defects: [{ id: 'DEF-1', task_id: 'S2-001', severity: 'critical', status: 'verified' }] });
  assert.deepEqual(evaluateGates(d, io(goodRecords())).errors, []);
});

test('open blockers prevent completion', () => {
  const r = evaluateGates(doc([baseTask({ blockers: ['waiting on licensed assets'] })]), io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('open blocker')));
});

test('done task with undone dependency fails', () => {
  const dep = baseTask({ id: 'S2-000', status: 'in_progress', evidence: {} });
  const t = baseTask({ dependencies: ['S2-000'] });
  const r = evaluateGates(doc([dep, t]), io(goodRecords()), { task: 'S2-001' });
  assert.ok(r.errors.some((e) => e.includes('dependency S2-000 is in_progress')));
});

test('user approval gate requires a version-bound user record', () => {
  const t = baseTask({ required_approvals: ['qa', 'user'] });
  let r = evaluateGates(doc([t]), io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('user approval required')));
  t.evidence.approvals = [{ type: 'user', approved_by: 'owner', date: '2026-12-01', artifact_version: 'abc1234' }];
  r = evaluateGates(doc([t]), io(goodRecords()));
  assert.deepEqual(r.errors, []);
});

test('implementation task must require QA', () => {
  const r = evaluateGates(doc([baseTask({ required_approvals: ['creative'] })]), io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('must require QA')));
});

test('closing a sprint with incomplete mandatory tasks fails', () => {
  const open = baseTask({ id: 'S2-002', status: 'in_qa', evidence: {} });
  const d = doc([baseTask(), open], { sprints: [{ id: 'S2', status: 'closed', mandatory: true, retrospective: 'r.md', checkpoint_commit: 'abc' }] });
  const r = evaluateGates(d, io(goodRecords(), ['src/app/page.tsx', 'r.md']));
  assert.ok(r.errors.some((e) => e.includes('[sprint S2]') && e.includes('S2-002 (in_qa)')));
});

test('non-mandatory incomplete task does not block sprint closure', () => {
  const opt = baseTask({ id: 'S2-002', status: 'deferred', mandatory: false, evidence: {} });
  const d = doc([baseTask(), opt], { sprints: [{ id: 'S2', status: 'closed', mandatory: true, retrospective: 'r.md', checkpoint_commit: 'abc' }] });
  assert.deepEqual(evaluateGates(d, io(goodRecords(), ['src/app/page.tsx', 'r.md'])).errors, []);
});

test('closed sprint requires retrospective and checkpoint', () => {
  const d = doc([baseTask()], { sprints: [{ id: 'S2', status: 'closed', mandatory: true }] });
  const r = evaluateGates(d, io(goodRecords()));
  assert.ok(r.errors.some((e) => e.includes('without a retrospective')));
  assert.ok(r.errors.some((e) => e.includes('without a checkpoint_commit')));
});

test('release ready with open mandatory sprint fails', () => {
  const d = doc([], {
    sprints: [{ id: 'S2', status: 'active', mandatory: true }, { id: 'S9', status: 'planned', mandatory: false }],
    release: { status: 'ready' },
  });
  const r = evaluateGates(d, io({}), { release: true });
  assert.ok(r.errors.some((e) => e.includes('[release]') && e.includes('S2 (active)')));
  assert.ok(!r.errors.some((e) => e.includes('S9')));
});

test('release approved requires a user approval record', () => {
  const d = doc([], { sprints: [{ id: 'S2', status: 'closed', mandatory: true, retrospective: 'r.md', checkpoint_commit: 'a' }], release: { status: 'approved' } });
  const r = evaluateGates(d, io({}, ['r.md']), { release: true });
  assert.ok(r.errors.some((e) => e.includes('approved without user approval')));
});

test('gate evaluation never mutates the document', () => {
  const d = doc([baseTask({ evidence: {} })]);
  const before = JSON.stringify(d);
  evaluateGates(d, io({}));
  assert.equal(JSON.stringify(d), before);
});

// ------------------------------------------------- structural helpers

test('cycle detection finds a dependency loop', () => {
  const cycles = detectCycles([{ id: 'A', dependencies: ['B'] }, { id: 'B', dependencies: ['C'] }, { id: 'C', dependencies: ['A'] }]);
  assert.equal(cycles.length, 1);
  assert.deepEqual(cycles[0], ['A', 'B', 'C', 'A']);
});

test('structural validation reports unknown dependency, cycle and bad status', () => {
  const a = baseTask({ id: 'A', dependencies: ['B'], status: 'finished' });
  const b = baseTask({ id: 'B', dependencies: ['A', 'ZZZ'] });
  const errs = validateTasksDocument(doc([a, b]));
  assert.ok(errs.some((e) => e.includes('invalid status "finished"')));
  assert.ok(errs.some((e) => e.includes('dependency "ZZZ" does not exist')));
  assert.ok(errs.some((e) => e.startsWith('dependency cycle')));
});

test('critical defect cannot be wont_fix', () => {
  const errs = validateTasksDocument(doc([baseTask()], { defects: [{ id: 'D', severity: 'critical', status: 'wont_fix' }] }));
  assert.ok(errs.some((e) => e.includes('cannot be wont_fix')));
});

test('normalization uses applicable categories only', () => {
  assert.equal(normalizeCreativeScore({ admin_usability: { score: 5, max: 5 }, accessibility: { score: 8, max: 10 } }).score, 86.7);
  assert.ok(normalizeCreativeScore({ made_up: { score: 1, max: 1 } }).errors.length > 0);
  assert.ok(normalizeCreativeScore({ accessibility: { score: 10, max: 20 } }).errors.some((e) => e.includes('max must be 10')));
});

test('frontmatter parser and agent validation', () => {
  const text = '---\nname: qa-performance\ndescription: "Independent QA engineer that runs real tests and records evidence."\ntools: Read, Bash\nmodel: sonnet\ncolor: red\nhooks:\n  PreToolUse:\n    - matcher: "Edit"\n---\nBody';
  const fm = parseFrontmatter(text);
  assert.ok(fm.ok);
  assert.deepEqual(validateAgentFrontmatter('qa-performance', fm.data), []);
  assert.equal(fm.body, 'Body');
  const bad = parseFrontmatter('---\nname: a\nname: b\n---\n');
  assert.ok(!bad.ok);
  const wrong = parseFrontmatter('---\nname: qa-performance\ndescription: short\ntools: Read, Agent\nmodel: gpt\ncolor: magenta\n---\n');
  const errs = validateAgentFrontmatter('qa-performance', wrong.data);
  assert.ok(errs.some((e) => e.includes('model "gpt"')));
  assert.ok(errs.some((e) => e.includes('color "magenta"')));
  assert.ok(errs.some((e) => e.includes('must not spawn subagents')));
});
