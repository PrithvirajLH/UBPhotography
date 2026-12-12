# Sprint S0 — Discovery & architecture: retrospective

- **Author:** product-planner · **Date:** 2026-12-12 · **Checkpoint commit:** `8d3469a`
- **Sprint result:** 8 of 8 mandatory tasks `done`; `node scripts/validate-gates.mjs --sprint S0` passes (orchestrator
  report). Sprint closure (status `closed`, `retrospective` path in `sprints[]`) is the orchestrator's action.
- **Evidence used (nothing else):** `git log --oneline -25`; S0 task records in `planning/tasks.json` (evidence,
  acceptance, attempt_count); `.studio/state.json` notes; `planning/DECISIONS.md`; `planning/RISK-REGISTER.md`;
  `docs/technical/S0-adr-concurrence.md`; the orchestrator's observations relayed in the retrospective brief (marked
  **[O]** below).

## 1. Metrics

| Metric | Value | Source |
|---|---|---|
| Tasks planned at sprint start | 7 (S0-001 … S0-007) | S0-plan §1 |
| Tasks added during sprint | 1 (S0-008, from the S0-001 audit findings) | S0-plan §1 |
| Tasks done | 8 / 8 (all mandatory) | tasks.json |
| Recorded `attempt_count` | 0 on all 8 tasks; `state.gate_attempts` = `{}` | tasks.json, state.json |
| Actual rework rounds | S0-004: 2 rounds after a failed orchestrator AC1 review (Options missing in ADR-0011…0015; external URLs missing in ADR-0004, ADR-0012), plus 2 builder OBJECT items resolved before done. Other tasks: 0 recorded | S0-004 evidence.tests; **[O]** |
| Formal gates (creative / QA) in S0 | none required (planning sprint); 3 user approvals (S0-002, S0-003 via UD-002; S0-008 (a)+(b)) | tasks.json approvals |
| Defects in `defects[]` | 0 | tasks.json |
| Defects actually found | 1 tooling defect (high-impact class: guard-paths judged paths against the tool cwd; could falsely allow denied roles), fixed in `31c3b6e` with 8 regression tests; `node --test scripts/tests/` 38 pass, 0 fail. Not recorded in `defects[]` | state.json note; R-008; **[O]** |
| User decisions recorded | UD-001 (mobile first), UD-002 D1–D11, S0-008 (a) and (b) | DECISIONS.md, tasks.json |
| ADRs | 14 accepted (ADR-0002 … ADR-0015); 6 amended by S0-007 (0003, 0006, 0007, 0008, 0009, 0010); 4 planning decisions PD-001 … PD-004 | DECISIONS.md |
| Builder concurrence | CONCUR 2 (0004, 0012); CONCUR-WITH-CONDITIONS 10; OBJECT 2 (0011, 0015), both resolved with evidence (A25, A26); 58 builder conditions mapped to tasks | S0-adr-concurrence.md; S0-004/S0-007 evidence |
| Risks | 41 rows (R-001 … R-041): 36 open, 2 mitigated (R-001, R-009), 3 closed (R-010, R-011, R-013) | RISK-REGISTER.md |
| Backlog produced | 91 tasks for S1–S8 (99 total); dependency graph acyclic | S0-007 evidence; validate-studio |
| Commits in sprint | 14 (`5bccf0d` … `8d3469a`), including 1 out-of-task tooling fix (`31c3b6e`) | git log |
| `validate-studio` | 52 passed, 0 warnings, 0 errors (start and end of sprint) | S0-001, S0-007 evidence; this retro |

## 2. What went well
1. **Plans followed the real environment.** The S0-001 audit found the missing toolchain (Node, Git, browsers, hook PATH)
   before anything depended on it; each gap became a risk (R-009 … R-013) or a user task (S0-008) and was resolved with
   recorded consent (R-001, R-009 mitigated; R-010, R-011, R-013 closed).
2. **Hook enforcement was verified, not assumed** **[O]**. In a fresh session, guard-paths blocked a product-planner
   Write to `design/ui/__guard_probe.txt`; the file was not created (S0-008 evidence). R-013 closed.
3. **The verification found a real defect** **[O]**. Paths were judged relative to the tool cwd, not the project root:
   this falsely blocked the planner when cwd was `planning/`, and could have falsely **allowed** denied roles. It was
   fixed in `31c3b6e` with 8 regression tests (38/38 pass), and the residual was moved to R-008.
4. **Independent builder concurrence caught two real incompatibilities** before any code existed: the jsx-a11y peer
   range vs ESLint 10 (ADR-0011) and preview `frame-ancestors` (ADR-0015). Both were resolved with npm registry and
   Cloudflare evidence (A25, A26).
5. **User decisions were batched.** S0-002 and S0-003 were approved together (UD-002), as S0-plan §3 recommended, which
   kept the user off the critical path for longer than one round.
6. **Traceability was checked mechanically.** P1–P19 19/19, 11/11 IA pages, 77/77 admin capabilities, 58/58 builder
   conditions, 19/19 risk §3 items, 13/13 content-model rows were mapped to ids (S0-005, S0-007 evidence).
7. **Evidence was bound to commits.** Every S0 task has `artifact_version` equal to the commit that produced it.

## 3. What did not go well
1. **S0-004 failed its first AC review** **[O]**. Options lines were missing in ADR-0011 … 0015 and external URLs in
   ADR-0004 and ADR-0012. The format line at the top of DECISIONS.md already listed Options, but nothing enforced it,
   and the planner did not self-check before handoff. Cost: 2 extra rounds.
2. **Builder concurrence came after the ADRs were drafted** **[O]**. The 2 OBJECT items reached the planner as a
   separate loop after S0-004 was otherwise complete, which lengthened the critical path (S0-004 → S0-005 → S0-007).
3. **Rework and defects were not recorded in the structured fields.** `attempt_count` is 0 for S0-004 despite 2 rework
   rounds, and the guard-paths defect has no `DEF-` record. The retrospective had to rebuild these numbers from prose
   in `evidence.tests` and state notes. Gate metrics for later sprints will be wrong if this continues.
4. **The planner had no permitted scratch space** **[O]**. guard-paths blocks writes outside `planning/` (the session
   scratchpad included), so temporary generator scripts were written under `planning/` and then deleted. This works,
   but a forgotten file could be committed, and it is invisible to reviewers.
5. **One ADR amendment is still without builder concurrence.** The ADR-0006 amendment (`ub_auth` role, SECURITY
   DEFINER inquiry functions) was applied by S0-007 and is marked "concurrence not obtained yet" (DECISIONS.md
   ADR-0006 amendment; R-025, R-041). It must not reach S4-009 / S5-004 unreviewed.
6. **A tooling fix landed outside any task** (`31c3b6e`). It was the right fix, but it had no task id, no QA record,
   and no defect record.

## 4. Process changes (concrete, with owner)

| # | Change | Owner | Applies from | Status |
|---|---|---|---|---|
| P-01 | **ADR completeness checklist.** Every ADR has a bold-labelled line for Status, Date, Context, Options (≥ 2), Decision, Consequences, Licence/cost, Sources (full URL + access date) and, for technical ADRs, Builder concurrence. The planner counts each label against the ADR headings and reports the counts in the handoff. | product-planner | S1-004, S1-009 | **Applied** (DECISIONS.md header) |
| P-02 | **AC self-check map in every handoff.** Each specialist returns a list of its acceptance criteria, each with the file and section that satisfies it, plus any mechanical counts the AC implies. A handoff without the map is returned unreviewed, and that does not count as a gate attempt. | orchestrator (brief template); each agent | S1 | **Applied** to S1-plan §4; orchestrator to add it to briefs. Proposed `docs/HANDOFF-CONTRACTS.md` change below |
| P-03 | **Builder concurrence inside the ADR task.** For any technical ADR, the orchestrator briefs fullstack-builder in the same task, before the planner's final draft. The ADR is not handed off for AC review until the concurrence verdict is recorded. For non-technical ADRs (S1-004, S1-009), the matching reviewer is the motion-designer and ui-ux-designer who own the names and budgets. | orchestrator | S1-009 onward; first technical case S4-009 | Recommended |
| P-04 | **Record rework and defects in the structured fields.** Each failed orchestrator AC review increments `attempt_count` (it counts toward the 4-attempt limit). Each defect found, including tooling defects, gets a `DEF-` record even if it is fixed in the same session. Retroactive record for S0: `DEF-S0-008-01` (guard-paths cwd resolution, severity high, found in the S0-008 verification, fixed_in `31c3b6e`, verified by 8 regression tests), status `verified`. | orchestrator (owns evidence and defects) | now (retroactive) and S1 | Recommended. The planner does not edit evidence or defects |
| P-05 | **No out-of-task fixes.** A fix to tooling, hooks or validators gets a task id (an `ops` task, which may be created and closed in the same session) with a regression-test requirement before it is committed. | orchestrator + product-planner | S1 | Recommended; the planner will create the task on request |
| P-06 | **Planner workspace.** Use `planning/.tmp/` for temporary scripts and intermediate outputs. It is inside the planner's guard scope and must be git-ignored. Rules: never referenced as evidence; emptied by the planner before each handoff; the orchestrator checks `git status` for it. | orchestrator (adds `planning/.tmp/` to `.gitignore`; the planner must not edit `.gitignore`) | next planner invocation | **Recommended** — until the ignore entry exists, the planner keeps using inline `node -e` (as in this retrospective) and creates no temp files |
| P-07 | **Close ADR-0006 amendment concurrence early.** Relay the ADR-0006 (and ADR-0007, ADR-0008) amendments to fullstack-builder as a standalone review during S1, when the builder is idle, not "with S4-009". An OBJECT with evidence re-opens the ADR, and the planner revises it before S4 planning. | orchestrator | during S1 (builder idle lane) | Recommended; tracked by R-025 and R-041 |

**Proposed `docs/` change (orchestrator to apply; the planner may not edit `docs/`):** in `docs/HANDOFF-CONTRACTS.md`,
add to the common handoff fields: `ac_map: [{criterion, satisfied_by: "<path>#<section>", check: "<count or command>"}]`
(P-02). Optional extension of `scripts/validate-studio.mjs` (builder-owned): warn when an ADR heading in
`planning/DECISIONS.md` lacks any P-01 label.

## 5. Refinements to upcoming sprints

### S1 readiness — confirmed
- **S1-001** (ui-ux-designer) — `ready`. Dependencies S0-002 and S0-005 are done. Inputs exist (IA, content model §4).
- **S1-003** (motion-designer) — `ready`. Dependencies S0-002, S0-004 and S0-005 are done. Inputs exist (ADR-0005,
  ADR-0014, MOTION-STANDARDS).
- Both can start in parallel. Lane A owns `design/ui/**`, `design/design-system/**`, `design/prototypes/_shared/**`
  and `design/prototypes/ui-*/**`. Lane B owns `design/motion/**` and `design/prototypes/motion-*/**`. The files are
  disjoint (S1-plan §3).
- S1-002 also depends on S0-008, which is done. It becomes ready as soon as S1-001 is done.

### Changes made to `planning/tasks.json` (S1 only; no S0 record, status or evidence touched; verified byte-identical)
| Task | Change | Why |
|---|---|---|
| S1-001 | Scope: download assets only from sources that need no account, payment or trial | CLAUDE.md (no accounts or spend); avoids an unplanned user-approval stop |
| S1-002, S1-006, S1-008 | Scope: prototype runs with Node only (dependency-free `serve.mjs` if modules are used; vendored libraries with licence). Required test: exact Playwright CLI capture command. AC: review-evidence screenshots are captured by creative-reviewer into `evidence/screenshots/<task-id>/` | S1 forbids installs and `package.json`; `file://` blocks module scripts; Python is not installed (S0-001); designers cannot write `evidence/` (guard-paths); reviewer independence. PD-005 |
| S1-003 | Scope: concepts are documents; no prototype or screenshots required | Removes ambiguity about whether S1-003 needs the S0-008 browsers |
| S1-006 | AC: tier and reduced-motion selectable by URL query | The Playwright `screenshot` CLI has no reduced-motion flag (checked with `--help`, 2026-12-12) |

### Changes made to `planning/sprints/S1-plan.md`
- Increment now also lists `design/prototypes/ui-directions/` (S1-002), which was missing.
- §4 now covers PD-005 (serving, screenshot ownership and command, URL-selectable tiers) and the P-02 handoff self-check.
- No change to order, lanes, critical path, gates or exit criteria.

### Later sprints
- **S4-009 / S5-004:** must not start until the ADR-0006 amendment concurrence (P-07) is recorded. No `tasks.json`
  dependency was added, because concurrence is an orchestrator relay, not a task. If the orchestrator prefers a tracked
  item, the planner will add an `S1`-sprint, non-mandatory planning task "ADR-0006/0007/0008 amendment concurrence"
  on request.
- **All sprints:** sprint plans S2+ will include the P-02 AC-map requirement and the P-05 rule in their §4 when they
  are written.

## 6. Risks
- No new risks. **R-008** (shell writes are not hook-guarded; guard correctness) stays open. P-05 and P-06 support its
  mitigation.
- **R-025 / R-041:** P-07 brings their first review forward from S4 to S1.
- **R-002, R-030, R-031, R-040, R-029, R-037, R-007** are watched in S1 (S1-plan §8), unchanged.

## 7. Open items carried forward
1. ADR-0006/0007/0008 amendment builder concurrence (P-07). Owner: orchestrator.
2. Retroactive `DEF-S0-008-01` record and the `planning/.tmp/` ignore entry (P-04, P-06). Owner: orchestrator.
3. User decisions still open (state.json): domain name (a future purchase decision); brand facts B1–B26 and real
   testimonials (`PLACEHOLDER — owner to supply`). Neither blocks S1.
