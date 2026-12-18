# Studio Status

_Written from `planning/tasks.json` facts and the review/gate records it cites. Counts are not quality claims._
Updated: 2026-12-18 by the orchestrator (mid-S2 checkpoint).

- **Phase:** sprint_active. **Current sprint: S2** (Foundation & cinematic homepage slice).
- **S0:** closed (8/8). **S1:** closed (10/10; `validate-gates --sprint S1` PASS).
- **Backlog total:** 108 tasks, 24 done.
- **Release:** `not_ready`. Nothing deployed; no accounts or purchases.

## S2 — 6 done / 6 in review / 1 in progress / 9 backlog

**Done** (all `validate-gates --task` PASS):

| Task | What | Gate | Evidence |
|---|---|---|---|
| S2-001 | Scaffold | QA PASS @ `7d57e13` | `evidence/tests/QA-S2-001-02.json` |
| S2-013 | QA harness | QA self-test 9/9 + clean-checkout run | `evidence/tests/QA-S2-013-01.json`, `evidence/performance/S2-013/clean-checkout/` |
| S2-015 | S3 motion specs | creative 92.9 @ `67ddcb4` | — |
| S2-018 | Motion spec v4 / prototype v3 | creative 94.1 @ `a6ae2b2` | `evidence/reviews/REV-S2-018-02.json` |
| S2-019 | ui-home v1.1 | creative 96.3 @ `091ed4d` | — |
| S2-020 | ds-v1.2 patch | creative 90.6 @ `09668b2`; AC2 amended by PD-018; OD-003 | `evidence/reviews/REV-S2-020-01.json` |

**In review:**
- S2-002 (budgets), S2-005 (sanitisation) and S2-006 (media pipeline): merged on main. QA attempt 1 is in progress at `c32029e`.
- S2-008 (security headers / CSP): merged at `3a5165f`. QA is queued.
- S2-004 (section registry @ `ef99b25`): the PD-014 gate was released when S2-020 finished. QA is queued; its scope is set by PD-017.
- S2-014 (S3 page designs @ `4625b7b`): creative attempt 1 is in progress.

**In progress:** S2-022 (ds-v1.3 / ui-home v1.3 patch; DEF-S2-020-01, -03..-08). Its owner is ui-ux-designer.

**Backlog (dependency-gated):**
- S2-003 (after S2-002)
- S2-021 (after S2-005; PD-017)
- S2-007, S2-009, S2-010, S2-011, S2-012, S2-017
- S2-016 (owner device check)

**Integrated main** (orchestrator re-run at `3a5165f`):
- lint 0
- build 0, with postbuild budgets PASS
- vitest 857/857. Two ESLint-based tests time out under machine load (DEF-S2-021-01, medium); they pass when run alone.

## Decisions this run
- **OD-001:** hero budget kept; the over-budget demo photo is replaced; per-image quality floor q58.
- **OD-002:** the CSP is split into a header policy plus a hashed meta policy; `style-src-attr 'unsafe-inline'` is allowed temporarily for the LQIP.
- **OD-003:** S2-020 owned_paths now include ui-home.
- **Planner decisions:** PD-017 (S2-021 registry hardening) and PD-018 (S2-020 AC2 amendment).
- **Risks:** R-061 added.

## Defects
- 0 open critical/high.
- Open medium: DEF-S2-021-01 (ESLint test timeouts) and DEF-S2-020-01 (easel-rail 250 → 334 ms wording, in S2-022).
- The rest are low and carried to S2-012, S2-022 or S3-011.

## Blocked / waiting
- **Possible permission prompts (2026-12-18):** three background agents have each been idle for more than 40 minutes on a pending command. Each command is shown below:
  - the QA agent: lint-bypass probe files in a scratch worktree
  - the S2-014 creative reviewer: local prototype server on port 4189
  - the S2-022 designer: local prototype server on port 4177

  The orchestrator does not approve or work around these. They resume when the owner answers.

## Open owner decisions (none block current work)
- Wi-Fi viewing servers for the phone (LAN exposure and firewall prompt)
- The S2-016 device check
- OD-001 override: allow a budget exception instead of swapping the photo
- PD-015 chapter bar 54 px (default kept)
- Placeholder testimonials in builds (default hidden)
- `salon.stone` and `neel` (default kept)
- Real contact details and portrait; brand facts B1–B26 before S4
