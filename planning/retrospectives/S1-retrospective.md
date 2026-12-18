# Sprint S1 — Creative direction & motion prototypes: retrospective

- **Author:** product-planner · **Date:** 2026-12-18 · **Checkpoint commits:** `f8adbcf` (S1-010 increment: HANDOFF-S1 +
  demo), `6824a70` (S1-010 done; all S1 tasks done)
- **Sprint result:** 10 of 10 mandatory tasks `done`. `node scripts/validate-gates.mjs --sprint S1` reports
  "checked 10 done task(s) … PASS" (re-run by the planner on 2026-12-18 at `6824a70`). Closing the sprint (status `closed`,
  `retrospective` and `checkpoint_commit` in `sprints[]`) is the orchestrator's action; the recommendation is in §7.
- **Evidence used (nothing else):** `git log` (`8d3469a..6824a70`, 55 commits); S1 task records in `planning/tasks.json`
  (evidence, acceptance, attempt_count, artifact_version) and `defects[]`; `.studio/state.json` (`gate_attempts`, notes);
  `evidence/reviews/REV-S1-*.json|.md`; `design/HANDOFF-S1.md`; `evidence/demo/S1-010/demo-log.txt`;
  `planning/DECISIONS.md` (ADR-0016, ADR-0017 + Amendment 1, PD-006…PD-008, UD-003…UD-005); the orchestrator's incident
  list in the retrospective brief (marked **[O]**).

## 1. Metrics

| Metric | Value | Source |
|---|---|---|
| Tasks planned at sprint start | 10 (S1-001 … S1-010) | S1-plan §2 |
| Tasks added to S1 during the sprint | 0. Follow-up work went to S2 as S2-018 and S2-019; UD-004 added S3-015, S3-016, S3-017 and S7-007 (backlog 99 → 105 tasks) | tasks.json, DEPENDENCIES.md |
| Tasks done | 10 / 10 (all mandatory) | tasks.json |
| Creative gates | 6 tasks (S1-002, 003, 005, 006, 007, 008); **9 attempts**; 6 APPROVED, 3 REJECTED | state.json `gate_attempts` |
| First-attempt approvals | 4 / 6 (S1-002, S1-006, S1-007, S1-008) | state.json |
| Mean approved score | 92.7 (range 90.0 – 95.3) | state.json |
| Approvals within 1 point of the threshold | 2 / 6 (S1-002 90.0; S1-006 90.6) | state.json |
| Orchestrator AC reviews (non-creative tasks) | S1-001, S1-004, S1-009, S1-010: all passed on the first review (`attempt_count` 0) | tasks.json |
| Defects recorded | 52 S1 defects (`DEF-S1-0nn-nn`): 3 high, 17 medium, 32 low | tasks.json `defects[]` |
| Defect status (recorded) | 36 verified (all 3 high among them), 1 closed (DEF-S1-006-08, by PD-006), 15 open (4 medium, 11 low) | tasks.json |
| Defect status (actual) | **13 open** (4 medium, 9 low), all carried: 8 to S2-018 (DEF-S1-005-08, DEF-S1-006-01…07), 5 to S2-019 (DEF-S1-008-01…05). The other 2 recorded as `open` (DEF-S1-003-17, -18) were verified by the reviewer in REV-S1-005-01 (see §3.5) | REV-S1-005-01.md l.45–46; tasks.json |
| Open critical/high at close | 0 | tasks.json |
| ADRs / decisions | ADR-0016 accepted; ADR-0017 accepted (parts A, B, C, F; D as recommendation); ADR-0017 Amendment 1 accepted (parts E, G; builder concurrence pending in S2-009); PD-006, PD-007, PD-008; user decisions UD-003, UD-004, UD-005 | DECISIONS.md |
| Risks | R-047 … R-051 added; R-040 likelihood M → L | RISK-REGISTER.md §1.8, §1.9, §8, §9 |
| `validate-studio` | 52 passed, 0 warnings, 0 errors (every task's evidence and at this retrospective) | tasks.json evidence; §8 |

**Note on the "actual open" count.** 15 defects carry `status: open` in `defects[]`: 13 carried to S2-018/S2-019, plus
DEF-S1-003-17 and DEF-S1-003-18. The latter two were carried to S1-005 and the reviewer recorded both as **verified** in
REV-S1-005-01 (-18 "conditional on DEF-02"; DEF-S1-005-02 was then verified in REV-S1-005-02). Their records were never
updated. Corrected count: **13 genuinely open** (4 medium, 9 low) and 2 stale. The orchestrator should set
DEF-S1-003-17/18 to `verified` (§4 P-11).

### 1.1 Gate statistics per task

| Task | Agent | Gate | Attempts | Scores (verdict, artifact_version) | Defects raised (H/M/L) | Review records |
|---|---|---|---|---|---|---|
| S1-001 | ui-ux-designer | orchestrator count check | 1 | pass (30 assets / 30 licence rows, `13a6633`) | 0 | tasks.json evidence |
| S1-002 | ui-ux-designer | creative | 1 | **90.0** APPROVED `cf6d43a` | 0 / 2 / 7 | REV-S1-002-01 |
| S1-003 | motion-designer | creative | **3** | 80.0 REJECTED `9be4d56` → 89.4 REJECTED `a8b8660` → **94.1** APPROVED `8ed9a9e` | 2 / 7 / 10 | REV-S1-003-01, -02, -03 |
| S1-004 | product-planner | orchestrator AC review | 1 | pass (ADR-0016, `8191b7a`) | 0 | tasks.json evidence |
| S1-005 | motion-designer | creative | **2** | 87.1 REJECTED `6dbbddd` (slot-flash high defect DEF-S1-005-01) → **95.3** APPROVED `bff462f` | 1 / 3 / 4 | REV-S1-005-01, -02 |
| S1-006 | motion-designer | creative | 1 | **90.6** APPROVED `da1e8eb` (AC4 dispositioned by PD-006) | 0 / 3 / 5 | REV-S1-006-01 |
| S1-007 | ui-ux-designer | creative | 1 | **93.8** APPROVED `030c7ff` (ds-v1) | 0 / 1 / 2 | REV-S1-007-01 |
| S1-008 | ui-ux-designer | creative | 1 | **92.5** APPROVED `3a2b7a7` (includes ds-v1.1) | 0 / 1 / 4 | REV-S1-008-01 |
| S1-009 | product-planner | orchestrator AC review | 1 | pass (ADR-0017, `dac1255`) | 0 | tasks.json evidence |
| S1-010 | orchestrator | validate-gates + demo | 1 | pass (`f8adbcf`) | 0 | evidence/demo/S1-010 |

By lane: the motion lane needed 6 creative attempts for 3 tasks (3 rejections); the visual lane needed 3 attempts for 3
tasks (0 rejections). All three rejections were on motion **specifications** (concepts, then the spec), and the blocking
findings were mostly quantitative or definitional: an incomplete flash count (DEF-S1-003-02, high; DEF-S1-005-01, high,
the slot-flash case), the rest-state rendition resolution at Tier 1/2 (DEF-S1-003-01, high; DEF-S1-003-13), the
texture-budget reading (DEF-S1-003-04), the latency-window semantics (DEF-S1-005-02) and shadow geometry
(DEF-S1-005-03/-04). One was about originality: Tier 2/3 read as a commodity inset reveal (DEF-S1-003-03, -12).

## 2. What went well
1. **The direction was chosen once and held.** ADR-0016 (D1 "Salon" + Concept C "The Easel") was accepted on the first
   orchestrator review and matched the owner's stated preference (UD-003). Every later artifact built on it without a
   re-open.
2. **The creative gate caught real defects before any code existed.** 3 high defects (2 in S1-003, 1 in S1-005: the slot-flash
   case) were found and verified fixed inside S1. The binding flash-counting reading (ADR-0017
   Amendment 1 part G) came out of the S1-006 review, so S2 QA has an unambiguous seizure-safety test.
3. **Prototype measurements changed the architecture for the better.** S1-006 measured the raw WebGL2 path at 11.0 KB gzip
   against 156.8 KB for three.js with 0-pixel difference (desktop emulation). ADR-0017 Amendment 1 adopted raw WebGL2 and
   a ≤ 40 KB gate, about 146 KB less JavaScript for mobile Tier 1/2 visitors (UD-001).
4. **ADR completeness (S0 P-01) worked.** S1-004 and S1-009 both passed on the first review (S0-004 needed two rework
   rounds).
5. **Structured gate records (S0 P-04) worked.** `attempt_count` (S1-003: 2, S1-005: 1) and `state.gate_attempts` match the
   review files, so this retrospective was computed from fields, not prose.
6. **Review evidence stayed independent** **[O]**. Designer working captures (up to ~90 MB for S1-008) were git-ignored;
   reviewers captured their own evidence into `evidence/screenshots/S1-0nn/` (PD-005).
7. **No conflicting edits to `planning/tasks.json`** **[O]**. Planner and orchestrator edits were sequenced, never
   concurrent. The one visible cost was a short window where `state.json` and `tasks.json` disagreed (commit `d60d643`,
   "pending tasks.json update"), which was closed in the next commit.
8. **Review follow-ups became tracked work, not prose.** Open defects were carried to named S2 tasks (S2-018, S2-019) with
   ACs, and R-051 guards against building from the old versions.
9. **The owner's scope changes were absorbed without disturbing S1.** UD-004 (chapters, slideshow, watermark) and UD-005
   (placeholder testimonials in the designs) were planned into S1-008, S2–S7 within a day, with the critical path
   re-checked (unchanged at 43 tasks).

## 3. What did not go well
1. **Motion specifications took 6 attempts for 3 tasks.** S1-003 needed 3 attempts (80.0 → 89.4 → 94.1) and S1-005
   needed 2 (87.1 → 95.3). Most blocking findings were numbers the reviewer recomputed differently: how flashes are
   counted, the resolution the canvas really draws at rest, which reading of the texture budget applies, when a latency
   window starts. The designer had no reproducible calculation file for these numbers, so the reviewer re-derived them
   by hand, and each disagreement cost a full attempt.
2. **The session interruption killed background agents** **[O]**. Agents running on 2026-12-12 were found dead on
   2026-12-17 and resumed via SendMessage. No work was lost (files remained in the working tree), but S1-001 and the
   planner fold-in waited five days, and nothing in state told the next session which agents had been in flight.
3. **A shared tool cache was changed by an unpinned command** **[O]**. A reviewer's `npx playwright@1.66` resolved to
   1.66.1, which wants Chromium build 1260; this machine has 1259 (S0-008). Captures failed until the command was pinned to
   `playwright@1.66.0` (DEF-S1-006-06). Any `@major.minor` or caret range can silently move again.
4. **Large working files appeared without a rule** **[O]**. Designer captures reached ~33 MB (S1-002) and ~90 MB (S1-008)
   and were git-ignored one incident at a time (two separate `.gitignore` lines).
5. **Two defect records went stale.** DEF-S1-003-17 and -18 were verified in REV-S1-005-01 but are still `open` in
   `defects[]`. A carried defect's verification in a later task's review was not copied back to the record.
6. **Sandboxed Chromium sometimes drops sockets on external sites** **[O]**. Spot checks against external pages (for
   example licence sources) were unreliable. Review evidence against `127.0.0.1` prototypes was not affected.
7. **Thin approval margins.** Two of six approvals were within 1 point of 90 (S1-002 90.0, S1-006 90.6), and both carried
   medium defects forward (S1-006's three now block S2-009/S2-012 through S2-018). The gate held, but the follow-up work
   cost an extra design task in S2.
8. **The S1-plan §7 demo step "disable WebGL and show the Tier 4 still" is not in the recorded demo log.** The S1-010 AC
   (5 steps) did not include it and the log covers `?tier=4` and `?reduced=1` only. The behaviour is covered by S1-006's
   Tier 4 routing measurement and is a step in the S2 demo, so it is noted, not reopened.

## 4. Process changes for S2 (concrete, with owner)

Status of the S0 changes: P-01 (ADR checklist) applied and effective; P-02 (AC map in every handoff; `ac_map` added to
`docs/HANDOFF-CONTRACTS.md` in `6c8fc90`) applied; P-04 (structured attempts/defects) applied, with the gap in §3.5;
P-05 (no out-of-task fixes) held, with no unticketed tooling commit in `8d3469a..6824a70`; P-06 (`planning/.tmp/`) applied and
git-ignored; P-07 (amendment concurrence) done in `6cea9ed`; P-03 (builder concurrence inside the ADR task) carries
into S2 as the ADR-0017 Amendment 1 concurrence AC on S2-009.

| # | Change | Owner | Applies from | Status |
|---|---|---|---|---|
| P-08 | **Exact version pins, project-local binaries.** No `npx -y <pkg>@<range>` after S2-001: QA devDependencies are pinned exactly (no `^`/`~`) in `package.json`, and builder, QA and reviewers use the project-local `npx playwright` / `npx lighthouse`. Designers' prototype captures (outside the project install) keep `npx -y playwright@1.66.0`, exact. No browser download without user consent. | fullstack-builder (S2-001 AC), qa-performance (S2-013 AC), creative-reviewer; orchestrator in briefs | S2-001 | **Applied** to S2-001 and S2-013 ACs; S1-plan line 81 pinned |
| P-09 | **Interruption recovery record.** When the orchestrator starts a background agent, it adds `{task, agent, started_at, owned_paths, worktree}` to `state.active_tasks`, and removes it on handoff. After any restart, `/studio-resume` lists in-flight agents, checks `git status` in each owned path or worktree, and resumes through SendMessage with the original brief plus the current diff. | orchestrator | S2 start | Recommended |
| P-10 | **One ignore rule for working captures; evidence size cap.** Replace the two incident-specific `.gitignore` lines with `design/prototypes/*/screenshots/*.png` (keep `measure.json` and other text results committed). Any single evidence file over 5 MB (for example a Lighthouse HTML report) needs a reason in the handoff; prefer JSON plus a summary. | orchestrator (`.gitignore`); qa-performance, creative-reviewer | S2 start | Recommended |
| P-11 | **Copy carried-defect verifications back the same session.** When a review verifies a defect that was carried from another task, the orchestrator sets that `DEF-` record to `verified` (`verified_in`, `verification_note`) in the commit that records the review. Immediate fix: DEF-S1-003-17 → verified in `6dbbddd` (REV-S1-005-01 l.45); DEF-S1-003-18 → verified in `bff462f` (REV-S1-005-01 l.46, conditional on DEF-S1-005-02, verified in REV-S1-005-02 l.30). | orchestrator (owns `defects[]`) | now | Recommended; the planner does not edit `defects[]` |
| P-12 | **Shared-file protocol for parallel builders (PD-009).** S2 runs up to three builder worktrees at once. Root files that several tasks need (`package.json`, `package-lock.json`, `eslint.config.mjs`, `astro.config.mjs`, `docs/technical/licences.md`) get extension points in S2-001 (eslint fragments, pre-declared scripts, a visible-skip prebuild runner, known dependencies installed up front). Any later dependency change is serialized: one in-flight worktree with a lockfile change at a time. | orchestrator (merge order), fullstack-builder (S2-001 ACs) | S2-001 | **Applied** to S2-001/002/003/005/006/008/017 ACs and owned_paths; PD-009 |
| P-13 | **Local-only evidence; explicit network handling.** Every review or QA evidence run targets `127.0.0.1`/`localhost`. External fetches (documentation, licence pages) are retried once; if still unreachable, the record says "not reachable on <date>", and nothing is inferred. `npm install`/`npm ci` failures from the registry are retried once; persistent failure is a blocker for the user, never a reason to switch registries or use `--legacy-peer-deps`. | all agents; orchestrator in briefs | S2 | **Applied** to S2-013 AC; recommended for briefs |
| P-14 | **Reproducible numbers in specifications.** Any numeric claim in a motion or design spec that a reviewer must check (contrast, luminance, latency bounds, flash counts, budgets) ships with a script or worked calculation under the prototype's `results/` or `tools/` and states its colour space, start/end events and units. | motion-designer, ui-ux-designer | S2-018, S2-015, S2-014 | Recommended (S2-018 ACs already require `results/luminance.txt`, `results/parity.csv` and the flash tool re-run) |
| P-15 | **Single writer for `planning/tasks.json`, written down.** The orchestrator does not invoke the planner while it holds uncommitted status or evidence edits to `tasks.json`/`state.json`, and the planner never runs concurrently with an orchestrator status change. This formalises what worked in S1. | orchestrator | S2 | Recommended |
| P-16 | **Near-threshold approvals get a carried-defect check.** When an approval scores below 92 and carries a medium defect, the orchestrator asks the planner in the same session whether a follow-up design task is needed before the dependent build (as S2-018/S2-019 were), instead of discovering it at sprint end. | orchestrator + product-planner | S2 creative gates | Recommended |

**Proposed `docs/` change (orchestrator to apply; the planner may not edit `docs/`):** in `docs/AGENT-WORKFLOW.md` (or
`docs/HANDOFF-CONTRACTS.md` common rules), add P-08 ("tools are pinned exactly and run project-local; no `npx -y
<pkg>@<range>`") and P-13 ("evidence runs target localhost only; unreachable external sources are recorded as such").

## 5. Refinements to upcoming sprints
- **S2 sprint plan written:** `planning/sprints/S2-plan.md` (goal, order, lanes with disjoint `owned_paths`, exit criteria,
  demo script, user flags).
- **`planning/tasks.json` S2 changes** (no S1 task, evidence, `defects[]` or `artifact_version` touched; verified by a
  script that compares every non-S2 task byte for byte):
  - Status `backlog` → `ready`: **S2-001** (deps S0-004, S0-008 done) and **S2-015** (deps S1-005, S1-006 done). S2-018
    and S2-019 were already `ready`.
  - New dependencies: **S2-003 += S2-002** (its font AC reads the budget script output); **S2-010 += S2-019** (the v1.1
    patch changes the footer and skip link, which S2-010 owns in `src/components/shell/`). Neither lengthens the critical
    path (still 43 tasks).
  - PD-009 extension points and exact pins on S2-001; ownership clarifications on S2-002, S2-003 (`public/fonts/` per
    tokens.md §4; fonts are copied, not subset), S2-005, S2-006, S2-008 (`astro.config.mjs` CSP section), S2-009
    (`docs/technical/S0-adr-concurrence.md` dated note), S2-012 (wires the motion mount into the signature-experience
    renderer; C-0005-4 re-check on the wired route), S2-013 (QA config in `tests/qa/`, Lighthouse on the Playwright
    Chromium), S2-014 (only the 9 S3 section specs), S2-016 (LAN firewall consent), S2-017 (no skipped prebuild step).
- **Content model and S1 plan:** PD-007 and PD-008 applied to `planning/sprints/S0-content-model.md` (§3.4 `catalogue_no`;
  §4.3 rows 9, 10, 14 without `overlay`; §14.7 Q7 decided and catalogue number bound). `planning/sprints/S1-plan.md` §4
  pins `playwright@1.66.0`.

## 6. Risks
- **Added:** R-052 (parallel builder lanes collide on shared root files; PD-009), R-053 (unpinned tool resolution and
  shared caches), R-054 (network-dependent installs in a sandbox that drops sockets), R-055 (session interruption leaves
  agents dead with no in-flight record).
- **Unchanged and watched in S2:** R-002, R-007, R-030, R-031, R-037, R-040, R-050, R-051, R-006, R-012.

## 7. S1 close-out recommendation — S1-plan §6 exit criteria, item by item

| # | Exit criterion (S1-plan §6) | Met? | Evidence |
|---|---|---|---|
| 1 | S1-001 … S1-010 are `done`, and `validate-gates --sprint S1` passes | **Yes** | tasks.json: 10/10 `done`; `node scripts/validate-gates.mjs --sprint S1` → "checked 10 done task(s) … PASS" (planner re-run, 2026-12-18, `6824a70`) |
| 2 | Each design/motion task has an APPROVED review (≥ 90, no open critical/high) bound to its current `artifact_version` | **Yes** | S1-002 90.0 @ `cf6d43a`; S1-003 94.1 @ `8ed9a9e`; S1-005 95.3 @ `bff462f`; S1-006 90.6 @ `da1e8eb`; S1-007 93.8 @ `030c7ff`; S1-008 92.5 @ `3a2b7a7`; each task's `artifact_version` equals its approved review's version; 0 open critical/high defects. Note: `tokens.json` changed after S1-007 (ds-v1 → ds-v1.1 in `3a2b7a7`); ds-v1.1 is covered by REV-S1-008-01, and HANDOFF-S1 cites that review |
| 3 | ADR-0016 and ADR-0017 are accepted; ADR-0017 budgets ≤ MOTION §3 / ADR-0014 | **Yes** | DECISIONS.md: ADR-0016 accepted 2026-12-17; ADR-0017 accepted (parts A, B, C, F; D as a recommendation confirmed by S2-009 measurement); Amendment 1 accepted for E and G with builder concurrence **pending in S2-009** (permitted by the P-01 checklist). Part A ≤ ceilings verified in the S1-009 evidence |
| 4 | `design/HANDOFF-S1.md` lists every approved artifact version S2 builds from | **Yes** | HANDOFF-S1 §1 (commit `f8adbcf`), §3 lists open defects carried to S2-018/S2-019 |
| 5 | Checkpoint commit recorded; retrospective written by product-planner | **Yes** once the orchestrator records it | Checkpoint `f8adbcf` / `6824a70`; this file. `sprints[S1].checkpoint_commit` and `.retrospective` are still `null` (orchestrator fields) |

**Recommendation: close S1.** All five criteria are met. When closing, the orchestrator should: set `sprints[S1]`
`status: closed`, `retrospective: "planning/retrospectives/S1-retrospective.md"`, `checkpoint_commit` (the commit that
records this retrospective, or `6824a70`); set `sprints[S2].plan` to `planning/sprints/S2-plan.md` and activate S2; apply
P-11 (DEF-S1-003-17/18 → `verified`). Two follow-ups do **not** block closing: the 13 open low/medium defects are
carried to S2-018/S2-019 with ACs and R-051; the ADR-0017 Amendment 1 builder concurrence is an S2-009 AC.

## 8. Validation
`node scripts/validate-studio.mjs` after this retrospective's planning edits: 52 passed, 0 warnings, 0 errors.
