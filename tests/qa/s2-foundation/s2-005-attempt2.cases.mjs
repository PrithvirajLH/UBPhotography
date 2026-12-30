// Case file for QA-S2-005-02 (attempt 2). Usage: node s2-005-attempt2.cases.mjs <out.json>
import fs from 'node:fs';
const A = 'evidence/tests/S2-005/attempt2/';
const c = (id, title, criterion, expected, actual, status, evidence) => ({ id, title, criterion, expected, actual, status, evidence });
const V = '679b747';
const o = {
  id: 'QA-S2-005-02', task_id: 'S2-005', artifact_version: V,
  report: 'evidence/tests/QA-S2-005-02.md',
  environment: {
    kind: 'desktop', os: 'Windows 11 Pro 10.0.26300; clean git worktree at 679b747, npm ci (public registry), npm run build', node: 'v26.15.0',
    browsers: [], viewports: [], network: 'none (no browser or server used)', cpu_throttle: 'none', physical_devices: [],
    note: 'Retest of attempt-1 defects for a library/lint/test change. No UI: no browser, viewport, Lighthouse or harness run was needed or performed.',
  },
  cases: [
    c('TC-01', 'DEF-S2-005-01: three consecutive cold full vitest runs at the default config', 'attempt-1 defect DEF-S2-005-01 (and DEF-S2-021-01)',
      'node_modules/.vite, node_modules/.vitest and .eslintcache cleared before each run; all 3 runs exit 0; vitest config unchanged',
      'Run 1: exit 0, 860/860. Run 2: exit 0, 860/860. Run 3: exit 0, 860/860 (durations 6.1 s, 4.9 s, 4.9 s). Attempt 1 failed 3/3 with 837/839. tests/unit/sanitise/lint.test.ts and tests/unit/s2-001/boundaries.test.ts pass; vitest.config.ts is not in the diff since attempt 1 (only my two probe files changed after 554ee7b)',
      'pass', [A + 'vitest-cold-run1.txt', A + 'vitest-cold-run2.txt', A + 'vitest-cold-run3.txt', A + 'vitest-summary.txt']),
    c('TC-02', 'Repo gates: build, lint, astro check', 'regression',
      'npm run build 0 (postbuild budgets PASS); npm run lint 0; npm run check 0 errors',
      'build exit 0; lint exit 0; check exit 0 with 0 errors, 0 warnings', 'pass', [A + 'build.txt', A + 'lint.txt', A + 'check.txt']),
    c('TC-03', 'DEF-S2-005-02: the three reported bypass forms are now flagged, with variants', 'attempt-1 defect DEF-S2-005-02',
      'el["innerHTML"]=x, string-key "dangerouslySetInnerHTML", Object.assign(el,{innerHTML|outerHTML}) all flagged',
      'All flagged by the repo ESLint config, 16 of 16 expected: computed literal innerHTML and outerHTML, string-key dangerouslySetInnerHTML (tsx), Object.assign with identifier key, outerHTML, string key, computed key and a key after another property; also +=, ||=, computed +=, an Astro <script> block, Astro set:html, a JSX spread carrying dangerouslySetInnerHTML, insertAdjacentHTML and document.write',
      'pass', [A + 'lint-bypass-probes.txt', 'tests/qa/s2-foundation/lint-bypass-probes.mjs']),
    c('TC-04', 'Attempt-1 acceptance criteria still hold: own S2-005 probe re-run', 'AC1-AC4, AC6, C-A-0010-1..4',
      'the 138 independent probe tests (URL vectors, bidi/control, strict AST, ilink backstop, limits at/over, JSON-LD, phone/email) pass',
      '138/138 pass at 679b747. LOCAL benchmark (Node v26.15.0, Windows desktop, 100 blocks / 500 nodes / 19,800 characters): median 0.40 ms, p95 0.57 ms (attempt 1 on a loaded machine: 0.70 / 1.61 ms). Not a deployed measurement (S3-005)',
      'pass', [A + 'probe-s2-005-rerun.txt']),
    c('TC-05', 'Mutation spot checks on the security lint rule', 'test strength',
      'each mutation of config/eslint/security.mjs makes lint.test.ts fail by behaviour (not by a config crash)',
      'Killed: R1 remove computed-assignment selector (1 failed); R2 Object.assign identifier-key regex broken (1 failed); R3 Object.assign string-key regex broken (1 failed); R4 string-key dangerouslySetInnerHTML selector removed (1 failed); R5 set:html name changed (1 failed); R6 plain .innerHTML= selector removed (1 failed); R8 computed selector loses outerHTML (1 failed). 7 of 7 killed, tracked tree clean afterwards. Two earlier attempts that deleted a selector line crashed the config instead and were discarded, not counted',
      'pass', [A + 'mutations.txt']),
    c('TC-06', 'Remaining bypass forms (observation only)', 'DEF-S2-005-02 follow-up',
      'list any remaining computed or bypass forms',
      '12 forms are still not flagged: template-literal key document.body[`innerHTML`]=, variable or concatenated key, Reflect.set, Object.defineProperty, setHTMLUnsafe, parseHTMLUnsafe, createContextualFragment, document["write"](), el["insertAdjacentHTML"](), Object.assign(el, variable), destructuring assignment target, Astro spread {...{"set:html": x}}. Recorded as DEF-S2-005-03 (low); a lint rule cannot be exhaustive, and none is in the acceptance criteria',
      'pass', [A + 'lint-bypass-probes.txt']),
  ],
  defects: [
    { id: 'DEF-S2-005-03', severity: 'low', status: 'open', responsible_agent: 'fullstack-builder', found_in: V,
      summary: 'Remaining raw-HTML sink forms that the security lint rule does not flag (see TC-06 for the list), e.g. document.body[`innerHTML`] = x, Reflect.set(el, "innerHTML", x), Object.defineProperty, setHTMLUnsafe, createContextualFragment, document["write"](x), Astro spread set:html.',
      repro: ['git worktree add <dir> 679b747; npm ci', 'copy tests/qa/s2-foundation/lint-bypass-probes.mjs to <dir> and run: node lint-bypass-probes.mjs', 'see the r1..r12 lines marked "NOT FLAGGED observation"'],
      expected: 'Ideally flagged, or documented as out of scope of the rule (also consider no-restricted-properties and a code-review note)',
      actual: '12 forms not flagged; none is required by the S2-005 acceptance criteria, hence low' },
  ],
};
fs.writeFileSync(process.argv[2], JSON.stringify(o, null, 2));
