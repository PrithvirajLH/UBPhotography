// Builds evidence/tests/QA-S2-021-01.json and .md from the cases below (counts derived, never typed).
import fs from 'node:fs';
const E = 'evidence/tests/S2-021';
const cases = [
  ['TC-01', 'AC1 walk: all 24 definitions + page/project/site_settings roots are strictRichText; offender fixture fails', 'C-A-0010-3 rich text',
    'registry-sanitisation walk finds 4 roots (about.profile:bio, legal.document:body, services.list:items[].details, text.block:body), every one identical to schema.ts `block`; hand-rolled fixture reported as offender. Mutation M10 (hand-rolled AST in richText()) kills 23 tests; M4 and M4b (z.array(block) / default RichText) are killed by the limit tests; my probe confirms the same four fields reject 501 nodes.',
    'pass', ['ac6-vitest.txt', 'probe-run.txt', 'mutations/M10-local-hand-rolled-richtext.txt']],
  ['TC-02', 'AC2 limits reach registry fields (text.block.body and legal.document.body): node, depth, char, block, text-node at limit and one over', 'C-A-0010-3 limits',
    '5 cases x 2 fields = 10 pass (500 nodes ok / 501 rejected; 4000 chars ok / 4001 rejected on text.block; 20000 / 20001 on legal; blocks; 2000-char node). Depth: the grammar cannot nest past 3, so the test proves block>link>text parses and link-in-link is rejected by shape (not by the depth counter); accepted, see observation O-3. `git diff a9ac967 98f8322 -- src/sections` is empty, so no limit changed. My probe: 501 nodes rejected on all 4 rich-text fields, 20,001 rejected on legal, astral and NFC-expanded text counted in code points after normalisation, 5000 x 100-node blocks rejected in < 2 s.',
    'pass', ['ac6-vitest.txt', 'probe-run.txt', 'diffstat.txt']],
  ['TC-03', 'AC3 exactly one rich-text AST in src/', 'single AST',
    'Builder grep test passes; my `git grep z.literal(ul|ol|quote|ilink) 98f8322 -- src` returns only src/lib/richtext/schema.ts (lines 34, 44-46).',
    'pass', ['ac6-vitest.txt']],
  ['TC-04', 'AC4 URL parity: registry link and ExternalUrl vs validateUrl/canonicaliseUrl, named hostile forms', 'URL parity',
    'Builder table: 46 inputs (builder handoff says 48; AC needs >= 30) x 2 field shapes, all parity assertions pass, including MAILTO:, Tel:, HTTPS://WA.ME/ (canonicalised to lowercase), javascript:, data:, vbscript:, //x, ?bcc=, tel with letters, wa.me.evil.example, xwa.me, whitespace and control characters. ExternalUrl is https-only (validateUrl(x, ["https"])): wa.me, mailto and tel are rejected. My probe: 74 further hostile inputs (userinfo, wa.me@evil, ports, trailing dot, fullwidth host, bidi, IP literals, IDN, 2048/2049-length, mailto CRLF and BCC) all agree with validateUrl on accept/reject and on canonical output; canonical output is idempotent; lookalike hosts never classify as wa.me; non-string input rejected. Mutations M1 (prefix regex), M8 (ExternalUrl allows mailto) and M9 (no canonicalise) are killed.',
    'pass', ['ac6-vitest.txt', 'probe-run.txt', 'mutations/M1-prefix-regex-externalurl.txt', 'mutations/M8-externalurl-allows-mailto.txt', 'mutations/M9-externalurl-no-canonicalise.txt']],
  ['TC-05', 'AC5 normaliser parity: 80 code points x 4 input shapes for T1 and T2; no flagged character survives', 'normaliser parity',
    'Table has 80 code points (builder handoff says 79), 4 shapes each, T1 and T2: all equal normaliseT1/normaliseT2; normalisePlainLine === normaliseT1 and normalisePlainBlock === normaliseT2 by identity; ZWJ/ZWNJ kept (Devanagari test). My probe: hostile string (bidi, controls, U+0085, U+2028/9, U+00AD, NUL) through 92 T1/T2 tagged string schemas found by walking all 24 definitions and SiteSettings: every result equals the S2-005 normaliser and hasForbiddenChars is false. Mutations M2 (bypass T1) and M7 (T2 uses T1) are killed (85 and 83 failing tests).',
    'pass', ['ac6-vitest.txt', 'probe-run.txt', 'mutations/M2-bypass-normaliser-T1.txt', 'mutations/M7-T2-uses-T1.txt']],
  ['TC-06', 'AC6 regression: vitest sections+sanitise+content, check, lint, build, budgets, Zod absent from client graphs', 'no regression',
    'Fresh worktree at 98f8322, npm ci exit 0. `npx vitest run tests/unit/sections tests/unit/sanitise tests/unit/content`: exit 0, 961/961, 17 files. `npm run check`: exit 0, 0 errors/0 warnings/0 hints. `npm run lint`: exit 0. `npm run build`: exit 0 and postbuild budgets PASS. `npm run budgets`: exit 0, route JS 0.00 KB. client-graph.test.ts passes; no .js file in the build output and no "zod" in any JS. No test file in the diff is modified or deleted (diff is 2 added files); no .skip/.only added. Test count before = 1064 - 197 new = 867 (derived from the 197 tests in the two new files).',
    'pass', ['ac6-vitest.txt', 'check.txt', 'lint.txt', 'build.txt', 'budgets.txt', 'diffstat.txt']],
  ['TC-07', 'AC7 no import cycle among content, richtext and sanitise; DFS positive control', 'import cycle',
    'import-cycles.test.ts passes (no cycle, refs.ts imports only zod, schema.ts reaches content only through refs.ts). The positive control is a synthetic a>b>c>a map, so it proves the DFS but not the real graph; I closed that gap with mutation M6 (schema.ts imports ../content/types again): the real-graph test fails (2 tests).',
    'pass', ['ac6-vitest.txt', 'mutations/M6-cycle-schema-imports-types.txt']],
  ['TC-08', 'AC8 / R-061: 5 consecutive full `npm test` runs, 0 timeouts', 'R-061',
    '5 runs on a fresh checkout: exit 0, 31 files, 1064/1064, durations 4.66-4.93 s, 0 lines mentioning timeout. Caveat: the five runs were back to back, so only the first started with a cold Vite cache; the S2-005 rework (OD-005) owns the cold-start fix and boundaries.test.ts now warms ESLint under an explicit COLD timeout with no assertion removed.',
    'pass', ['full-runs-summary.txt', 'full-run-1.txt', 'full-run-2.txt', 'full-run-3.txt', 'full-run-4.txt', 'full-run-5.txt']],
  ['TC-09', 'AC9 graph: S2-007, S2-011 and S2-017 depend on S2-021', 'ordering',
    'planning/tasks.json: all three list S2-021 in dependencies.', 'pass', []],
  ['TC-10', 'Diff scope: only types.ts, refs.ts, one import line in schema.ts, two new tests; no dependency change', 'scope',
    'git diff a9ac967 98f8322 --stat: 5 files (refs.ts +66, types.ts -182/+, schema.ts 1 line, 2 new test files). src/sections, package.json and package-lock.json unchanged. types.ts export surface is 60 names before and 60 after, none missing and none added. No prefix regex remains for URLs (the remaining regexes are Id, slug, PhoneE164, Email, DateOnly).',
    'pass', ['diffstat.txt']],
  ['TC-11', 'Mutation testing: 5+ mutations must be killed by the builder suites', 'test strength',
    '14 mutations run, 13 killed. Required five: prefix regex (M1, 7 failing tests), normaliser bypass (M2, 85), raised maxNodes (M3 limits.ts, 5), swapped strictRichText import (M4 z.array(block): 6 failing; M4b default RichText: 3), dropped tag (M5 richHref 8, M5b textNode 4, M5c ExternalUrl 1). Also M6 cycle (2), M7 (83), M8 (2), M9 (1), M10 (23). Survivor M3b (`maxNodes: 5000` passed only through the registry wrapper) is an equivalent mutant: strictRichText clamps to min(field, 500), so the ceiling holds. Note: my first M4/M4b attempts referenced a symbol that was not imported and "failed" on a ReferenceError; they were superseded by M4-proper and M4b-proper runs and are not counted as kills.',
    'pass', ['mutations/mutation-summary.json', 'mutations/M3-raise-maxNodes-limits.txt', 'mutations/M3b-raise-maxNodes-wrapper-only.txt', 'mutations/M4-proper-handrolled-z.arrayblock.txt', 'mutations/M4b-proper-default-RichText.txt']],
  ['TC-12', 'Hostile probes (tests/qa/s2-foundation/s2-021.probe.test.ts): URLs, bidi/control, 501 nodes, 20,001 chars', 'hostile input',
    '12 probe tests, 12 pass (vitest --reporter=verbose, exit 0). Findings: U+061C and U+180E are not rejected by validateUrl (see DEF-S2-021-02); the stored value is still clean (percent-encoded or dropped), so this is low. U+2028/U+FEFF trailing are trimmed like any whitespace, same as validateUrl.',
    'pass', ['probe-run.txt']],
  ['TC-13', 'Rich-text and structured strings outside the AC list: Email and PhoneE164 against S2-005 validators', 'C-A-0010-3 intent (exploratory)',
    'registry `Email` accepts "a@b.co" + U+202E, zero-width U+200B inside the domain, a leading NUL, a trailing U+0085, "a@b..co", "a@b.co." and "a@[1.2.3.4]"; S2-005 `validateEmail` rejects all of them. PhoneE164 is stricter than the library (canonical E.164 only), no gap. Not one of the S2-021 AC items (AC5 names T1/T2 strings), so it does not fail the task, but it is the same class of gap that S2-021 closes and the email feeds mailto rendering (DR-8). Logged as DEF-S2-021-03.',
    'pass', ['probe-run.txt']],
];
const defects = [
  { id: 'DEF-S2-021-02', severity: 'low', status: 'open', responsible_agent: 'fullstack-builder', found_in: '98f8322',
    summary: 'src/lib/security/sanitise/url.ts FORBIDDEN_RAW omits U+061C (ALM) and U+180E, which T1/T2 normalisers treat as forbidden. A U+061C in a path is accepted and stored percent-encoded (%D8%9C); U+180E in a host is dropped silently by host parsing (https://exa<U+180E>mple.com/ is stored as https://example.com/). Registry and library agree (parity holds); the gap is in the S2-005 library.',
    repro: ['In a worktree at 98f8322 with npm ci, run node -e or a vitest case: validateUrl("https://example.com/\\u061C") and validateUrl("https://exa\\u180Emple.com/")', 'or run tests/qa/s2-foundation/s2-021.probe.test.ts (copied to tests/unit/, vitest --reporter=verbose) and read the ACCEPTED lines'],
    expected: 'Rejected like U+202E and U+200E, or documented as out of scope', actual: 'Both accepted; stored value is canonical and contains no raw character, so impact is cosmetic' },
  { id: 'DEF-S2-021-03', severity: 'medium', status: 'open', responsible_agent: 'fullstack-builder', found_in: '98f8322',
    summary: 'The registry `Email` constructor (src/lib/content/types.ts, SiteSettings.email) does not delegate to S2-005 validateEmail. It accepts bidi, zero-width and control characters and malformed domains that validateEmail rejects.',
    repro: ['Worktree at 98f8322, npm ci. In a vitest file import { Email } from src/lib/content/types and { validateEmail } from src/lib/security/sanitise/phone', 'Compare Email.safeParse(x).success with validateEmail(x).ok for x in: "a@b.co\\u202E", "a@b.c\\u200Bo", "\\u0000a@b.co", "a@b.co\\u0085", "a@b..co", "a@b.co.", "a@[1.2.3.4]"', 'Registry accepts all seven, validateEmail rejects all seven'],
    expected: 'Registry Email result equals validateEmail (same stance as ExternalUrl and the T1/T2 fields)', actual: 'Registry accepts; stored email can carry a bidi override or a NUL into mailto rendering (S2-011) and CTAs',
    note: 'Outside the nine S2-021 ACs (AC4 lists URL-typed fields; AC5 lists T1/T2), so it does not fail this gate. Route to the planner: fold into S2-007/S2-011 before the contact section binds to site_settings.email, or a one-line S2-021 follow-up.' },
  { id: 'DEF-S2-021-04', severity: 'low', status: 'open', responsible_agent: 'fullstack-builder', found_in: '98f8322',
    summary: 'Builder handoff counts are off by a few: the URL parity table has 46 inputs, not 48, and the normaliser table has 80 code points, not 79. Both still exceed the AC minimum (>= 30 inputs; every listed code point). Documentation only.',
    repro: ['Count entries of URL_INPUTS and CODE_POINTS in tests/unit/content/registry-sanitisation.test.ts at 98f8322 (verbose vitest lists 46 "rich-text link href" and 80 "produces exactly" cases)'],
    expected: 'Handoff numbers equal the test table', actual: '46 and 80' },
];
const summary = { total: cases.length, passed: cases.filter((c) => c[4] === 'pass').length, failed: cases.filter((c) => c[4] === 'fail').length, blocked: cases.filter((c) => c[4] === 'blocked').length };
const rec = {
  schema: 'ubstudio.qa/v1', id: 'QA-S2-021-01', type: 'qa_report', task_id: 'S2-021', artifact_version: '98f8322', tester: 'qa-performance',
  tested_at: new Date().toISOString(),
  environment: { kind: 'desktop', os: 'Windows 11 Pro 10.0.26300; fresh git worktree at 98f8322, npm ci (public registry), npm run build', node: 'v26.15.0', browsers: [], viewports: [], network: 'none (no browser or server used)', cpu_throttle: 'none', physical_devices: [],
    note: 'Library/registry change with no rendered output: no browser, viewport, Lighthouse or FPS run was needed or performed. Lab performance fields are therefore null.' },
  summary,
  cases: cases.map(([id, title, criterion, actual, status, evidence]) => ({ id, title, criterion, expected: title, actual, status, evidence: evidence.map((e) => `${E}/${e}`) })),
  performance: { lab: null, field: null, fps: null },
  defects, verdict: summary.failed === 0 && summary.blocked === 0 ? 'PASS' : 'FAIL', report: 'evidence/tests/QA-S2-021-01.md',
};

fs.writeFileSync('evidence/tests/QA-S2-021-01.json', JSON.stringify(rec, null, 2) + '\n');
const md = [];
const mutations = JSON.parse(fs.readFileSync(E + '/mutations/mutation-summary.json', 'utf8'));
md.push('# QA-S2-021-01: registry hardening (section fields delegate to the S2-005 sanitisation library)');
md.push('');
md.push('- Task: S2-021, attempt 1 of 4. Artifact version: `98f8322` (main with builder branch fd20d95 merged). Tester: qa-performance. Verdict: **' + rec.verdict + '**');
md.push('- Summary: ' + summary.total + ' cases, ' + summary.passed + ' passed, ' + summary.failed + ' failed, ' + summary.blocked + ' blocked. Open defects: 0 critical, 0 high, 1 medium (DEF-S2-021-03, outside the S2-021 ACs), 2 low.');
md.push('- Record: `evidence/tests/QA-S2-021-01.json`. Logs: `evidence/tests/S2-021/`. Tooling: `tests/qa/s2-foundation/s2-021.probe.test.ts`, `s2-021.mut.mjs`, `build-s2-021-records.mjs`.');
md.push('');
md.push('## Environment (desktop, no browser)');
md.push('Windows 11 Pro 10.0.26300, Node v26.15.0. Fresh git worktree at 98f8322 in the session scratchpad, `npm ci` from the public registry (exit 0, 657 packages), then build, lint, check, vitest. No browser, viewport, Lighthouse, FPS or physical-device test applies: the change is server/build-side with no rendered output. Field data: none.');
md.push('');
md.push('## Commands and exit codes');
md.push('| Command | Exit | Result |');
md.push('|---|---|---|');
md.push('| npm ci | 0 | 657 packages (evidence/tests/S2-021/npm-ci.txt) |');
md.push('| npm run lint | 0 | no findings |');
md.push('| npm run check | 0 | 107 files, 0 errors, 0 warnings, 0 hints |');
md.push('| npm run build (postbuild budgets) | 0 | PASS: 1 route, JS 0.00 KB |');
md.push('| npm run budgets | 0 | PASS |');
md.push('| npx vitest run tests/unit/sections tests/unit/sanitise tests/unit/content | 0 | 17 files, 961/961 |');
md.push('| npm test x5 | 0 x5 | 31 files, 1064/1064 each, 4.66-4.93 s, 0 timeouts |');
md.push('| vitest tests/unit/qa021-probe.test.ts (copy of my probe) | 0 | 12/12 |');
md.push('| node s2-021.mut.mjs, plus the M4 re-run | n/a | 14 mutations, 13 killed, 1 equivalent survivor |');
md.push('');
md.push('## Cases');
for (const c of rec.cases) {
  md.push('### ' + c.id + ' ' + c.status.toUpperCase() + ': ' + c.title);
  md.push('- Criterion: ' + c.criterion);
  md.push('- Actual: ' + c.actual);
  if (c.evidence.length) md.push('- Evidence: ' + c.evidence.map((e) => '`' + e + '`').join(', '));
  md.push('');
}
md.push('## Mutation table');
md.push('| Mutation | Result |');
md.push('|---|---|');
for (const r of mutations) md.push('| ' + r.name + ' | exit ' + r.exit + ', ' + (r.tests ?? '') + ' |');
md.push('| M4-proper (z.array(block), imports fixed) | exit 1, 6 failed / 961 |');
md.push('| M4b-proper (default RichText, imports fixed) | exit 1, 3 failed / 961 |');
md.push('');
md.push('The first M4 and M4b rows (exit 1, 301 passed) died on an unimported symbol, not on an assertion, so only the two proper rows count. M3b is an equivalent mutant (strictRichText clamps to the 500-node ceiling).');
md.push('');
md.push('## Rulings on the four deviations');
md.push('1. **refs.ts and the one-line schema.ts change: acceptable.** The AC itself prescribes refs.ts for the cycle. refs.ts imports only zod, types.ts re-exports 60 names before and 60 after with none missing, schema.ts differs by one import line, src/sections is untouched, and the real-graph mutation M6 proves the cycle test fails if the import returns.');
md.push('2. **Tagging rich-text strings in types.ts: acceptable.** `tag(textNode.shape.v, T3)` and `tag(richHref, T4)` register classes on S2-005 schema instances without altering parsing (S2-005 suites pass). The tags exist only once types.ts has been imported, which is harmless because only the registry invariants read them. Dropping either tag is killed (M5, M5b).');
md.push('3. **legal.document.body declared 120 / 30,000 but clamped to 100 / 20,000: acceptable, with a follow-up.** The effective limit is correct (verified 100 blocks, 20,000 ok and 20,001 rejected) and the AC requires the literals to stay unchanged. The literals mislead any future reader (they appear nowhere else in src/ or docs). The planner should align them in a task that owns src/sections/definitions. Not a defect against S2-021.');
md.push('4. **Hrefs stored in canonical form: acceptable.** The AC requires canonical output identical to canonicaliseUrl. Examples: https://example.com becomes https://example.com/, MAILTO:Hello@Example.COM becomes mailto:Hello@example.com, HTTPS://WA.ME/... becomes lowercase. Canonicalisation is idempotent (74 probe inputs). Renderers and seeds must compare against the canonical form.');
md.push('');
md.push('## Defects');
for (const d of defects) {
  md.push('### ' + d.id + ' (' + d.severity + ', ' + d.status + ', responsible: ' + d.responsible_agent + ')');
  md.push(d.summary);
  md.push('- Repro: ' + d.repro.join(' | '));
  md.push('- Expected: ' + d.expected);
  md.push('- Actual: ' + d.actual);
  if (d.note) md.push('- Note: ' + d.note);
  md.push('');
}
md.push('## Observations');
md.push('- O-1: the builder claims 79 code points and 48 URL inputs; actual 80 and 46 (DEF-S2-021-04).');
md.push('- O-2: the DFS positive control in import-cycles.test.ts is a synthetic map; the real-graph guard was shown to work by mutation M6.');
md.push('- O-3: AC2 asks for a document exceeding the depth limit to be rejected. With the S2-005 grammar (link children hold text nodes only) depth 3 is the maximum reachable, so the builder proves the limit by rejecting a nested link by shape. The raw-input depth guard (guardRawRichText) is not on the registry path; the schema is bounded and rejected 5000 x 100-node input in under 2 s.');
md.push('- O-4: vitest prints ENOENT noise for node_modules/typescript/lib/typescript.js.map while loading sourcemaps. It does not change any exit code.');
md.push('- O-5: the five full runs were back to back on one fresh checkout; only run 1 began with a cold Vite cache.');
md.push('');
md.push('## Process incident (disclosed)');
md.push("My first command reused a scratchpad folder name (`wt`) that belongs to another agent's worktree (at c54554e). `git worktree add` failed, but the chained `npm ci` still ran there and removed or partly reinstalled its node_modules. I stopped my process, then re-ran `npm ci` in that folder. It finished with exit 0, the lockfile is byte-identical to the one I tested, and `git status` there shows only that agent's own untracked file. That agent may have seen a transient failure in that worktree between about 23:00 and 23:08 local time. No tracked files were changed anywhere. My own worktree was removed and pruned.");
fs.writeFileSync('evidence/tests/QA-S2-021-01.md', md.join('\n') + '\n');
console.log(summary, rec.verdict);
