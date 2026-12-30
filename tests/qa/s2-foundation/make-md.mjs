// Renders evidence/tests/QA-<task>-01.md from the JSON record so the two always agree. QA-owned.
import fs from 'node:fs';

for (const t of ['S2-002', 'S2-005', 'S2-006']) {
  const r = JSON.parse(fs.readFileSync(`evidence/tests/QA-${t}-01.json`, 'utf8'));
  const L = [];
  L.push(`# QA report ${r.id} - ${t} (attempt 1 of 4)`, '');
  L.push(`- Verdict: **${r.verdict}**`, `- Artifact version (commit): ${r.artifact_version} (main with S2-002, S2-005, S2-006 and S2-004 merged; S2-004 not under test)`);
  L.push(`- Tester: ${r.tester}; run at ${r.tested_at}`, `- Summary: total ${r.summary.total}, passed ${r.summary.passed}, failed ${r.summary.failed}, blocked ${r.summary.blocked}`, '');
  L.push('## Environment', '', `- Kind: ${r.environment.kind} (no physical device used)`, `- OS: ${r.environment.os}`, `- Node: ${r.environment.node}`, `- Browsers: ${r.environment.browsers.join(', ')}`, `- Viewports: ${r.environment.viewports.join(', ')} px (Playwright emulation)`, `- Note: ${r.environment.note}`, '');
  L.push('## Performance (lab)', '', 'Lighthouse was not run for this task: build tooling / library / assets only, no new UI. Field data: none. INP: not measurable in lab. FPS: not applicable.', '');
  L.push('## Cases', '');
  for (const c of r.cases) {
    L.push(`### ${c.id} ${c.title} - ${c.status.toUpperCase()}`, '', `- Criterion: ${c.criterion}`, `- Expected: ${c.expected}`, `- Actual: ${c.actual}`, `- Evidence: ${c.evidence.map((e) => '`' + e + '`').join(', ')}`, '');
  }
  L.push('## Defects', '');
  if (!r.defects.length) L.push('None.', '');
  for (const d of r.defects) {
    L.push(`### ${d.id} (${d.severity}, ${d.status}, responsible: ${d.responsible_agent})`, '', d.summary, '', 'Steps:', ...d.repro.map((s, i) => `${i + 1}. ${s}`), '', `- Expected: ${d.expected}`, `- Actual: ${d.actual}`, '');
  }
  L.push('## Reproduce', '', '```', 'git worktree add <dir> c32029e && cd <dir> && npm ci && npm run build', 'node tests/qa/s2-foundation/fit-fixtures.mjs <dir>/fx        # S2-002 fixtures', 'copy tests/qa/s2-foundation/*.probe.test.ts to tests/unit/qa-probes/ ; REQUIRE_BUILD_OUTPUT=1 npx vitest run tests/unit/qa-probes', 'tests/qa/s2-foundation/mut.sh <label> <file> <sed> <tests...>   # mutation checks', '```', '');
  fs.writeFileSync(`evidence/tests/QA-${t}-01.md`, L.join('\n'));
}
