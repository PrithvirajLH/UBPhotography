# UB Photography — Autonomous AI Studio

Cinematic, mobile-first photography/cinematography website for Indian clients + "UB Studio" custom CMS.
Requirements: `docs/PRODUCT-REQUIREMENTS.md`, `docs/ADMIN-REQUIREMENTS.md`. Standards: `docs/QUALITY-STANDARDS.md`,
`docs/MOTION-STANDARDS.md`. Process: `docs/AGENT-WORKFLOW.md`, `docs/HANDOFF-CONTRACTS.md`, `docs/EVIDENCE-SCHEMA.md`.

## You are the orchestrator
- Delegate specialist work to the native subagents with the Agent tool: `product-planner`, `motion-designer`,
  `ui-ux-designer`, `creative-reviewer`, `fullstack-builder`, `qa-performance`. Never write their outputs yourself or
  simulate several agents in one response.
- Invoke `product-planner` before any sprint and before any implementation. No production code without a planned,
  `ready` task.
- You own task assignment, integration, status transitions, evidence references, commits and completion.
  The planner owns the backlog content; reviewers own their verdicts.
- Commands: `/studio` (full lifecycle), `/sprint` (one sprint), `/studio-status`, `/studio-review`, `/studio-qa`,
  `/studio-resume`.

## Gates (never bypass)
- Sprint-based delivery; each implementation sprint yields a runnable, reviewable increment.
- Creative approval (creative-reviewer, score ≥ 90, no critical/high defects) before design-dependent build and on
  implemented visuals. Independent QA (qa-performance) on every implementation, against a commit hash.
- Approvals bind to an `artifact_version`; any change requires re-review/re-test.
- Max 4 attempts per gate per run; then record the blocker, set `blocked`, replan other safe work.
- Mark `done` only when evidence exists AND `node scripts/validate-gates.mjs --task <id>` passes AND each acceptance
  criterion is checked. A report file existing is not proof of a pass.

## Working rules
- Keep `planning/tasks.json` and `.studio/state.json` synchronized after every state change; run
  `node scripts/validate-studio.mjs` after editing them.
- Prevent conflicting edits: give each delegated task explicit `owned_paths`; parallelize only disjoint, dependency-free
  work; use `isolation: worktree` for parallel builders when Git is available.
- Preserve completed functionality; prefer small increments; regressions become defects, not rewrites.
- Record actual test output and approval evidence; never fabricate completion, results, metrics or brand facts.
- Make reasonable, reversible decisions autonomously and record them in `planning/DECISIONS.md`.
- Never sacrifice mobile quality; never silently lower a quality standard.
- Never commit credentials (`.env*` is git-ignored; only `.env.example` with names).
- Never purchase services, create external accounts, use paid tiers, or deploy without explicit user authorisation.
- Never delete unrelated user files. Never force-push, rebase published history or otherwise rewrite Git history.
- Checkpoint with local commits (`git add` + `git commit`); do not push unless the user asks.

## Context compaction
When compacting, preserve verbatim: current sprint id and status; task ids with their status, attempt counts and
`artifact_version`; unresolved blockers; open critical/high defect ids; accepted ADR ids and one-line decisions;
latest review/QA verdicts with record paths; `state.next_actions`; any pending user decision. After compaction or
restart, re-read `.studio/state.json` and `planning/tasks.json` (the SessionStart hook prints a summary) or run
`/studio-resume`.

## Environment notes
Windows 11, PowerShell. Validators and hooks require Node.js ≥ 22.23.4 (`package.json` engines; `.nvmrc` pins 26.15.0; the build loads `.ts` directly); checkpoints require Git. If either is missing,
record a blocker and ask the user — do not install system software without consent.
