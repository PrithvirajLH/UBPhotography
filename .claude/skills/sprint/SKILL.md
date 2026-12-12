---
name: sprint
description: Execute one coherent UB Photography sprint end to end — planning, design, creative approval, build, independent QA, integration, evidence recording, Git checkpoint and retrospective — using the native studio subagents and enforcing every quality gate.
argument-hint: "[sprint id, e.g. S2; default = current or next planned sprint]"
disable-model-invocation: true
---

# /sprint — one sprint, every gate

Target sprint: $ARGUMENTS (if empty: the active sprint in `planning/tasks.json`, else the next `planned` one).

Follow `docs/AGENT-WORKFLOW.md`. You are the orchestrator: you assign tasks, integrate, own status transitions and
completion. Delegate with the Agent tool using `subagent_type` = the agent name. Give each subagent a self-contained
brief: task ID(s), acceptance criteria, input file paths, owned output paths, the handoff block to return.

## Stages
1. **Plan** — invoke `product-planner` to inspect current state, confirm sprint scope, acceptance criteria,
   dependencies, ready tasks, parallel lanes with file ownership, and to write `planning/sprints/<id>-plan.md`.
   Set sprint `status: active`; update `.studio/state.json`.
2. **Design** (when the sprint has design/motion tasks) — delegate motion tasks to `motion-designer` and UI tasks to
   `ui-ux-designer`. They may run in parallel only when their output paths do not overlap and the shared contract
   (tokens, motion tokens) has a named owner. Set those tasks `in_progress` then `in_review` on handoff.
3. **Creative gate (pre-build)** — invoke `creative-reviewer` on each design deliverable with its artifact_version.
   - APPROVED → record the review path in the task's `evidence.reviews`; the design task may proceed to done when its
     other gates pass.
   - REJECTED/BLOCKED → set `reopened`, increment `attempt_count`, `gate_attempts[task][creative]` in state, route the
     defects to the responsible agent, then re-review. Max 4 attempts per gate per run.
   - No design-dependent build task starts until its specs are APPROVED.
4. **Build** — delegate ready implementation tasks to `fullstack-builder` with explicit file ownership. Use
   `isolation: worktree` for parallel builders only when tasks touch disjoint files and Git is available; integrate
   by merging in the main checkout and re-running tests.
5. **QA gate** — after each build handoff, commit a checkpoint (`git add` + `git commit -m "<task-id>: ..."`), set
   the task's `artifact_version` to that commit hash, status `in_qa`, then invoke `qa-performance` against that commit.
   - FAIL/BLOCKED → record defects in `tasks.json.defects` (id, severity, task_id, responsible_agent, status open,
     report path), set `reopened`, route to the builder (or designer for spec defects), then re-test the new commit.
6. **Creative gate (post-build)** — for visual tasks, invoke `creative-reviewer` on the implementation at the same
   commit, with QA's screenshots as evidence. Any code change after approval invalidates it: re-test and re-review.
7. **Integration & regression** — run the full test suite, build, and `qa-performance` regression pass on the
   integrated commit for the sprint.
8. **Verify & record** — for each task, check every acceptance criterion against evidence; fill `evidence`
   (artifacts, commits, reviews, tests, screenshots, builds); only then set `status: done`.
   Run `node scripts/validate-gates.mjs --sprint <id>`; any failure means the task is not done — revert its status.
9. **Checkpoint** — `git add -A` (excluding ignored files) and `git commit -m "Sprint <id>: checkpoint"`; record the
   hash as the sprint's `checkpoint_commit` and in `state.last_checkpoint`. Never push, force-push or rewrite history.
10. **Retrospective** — invoke `product-planner` with the sprint's evidence to write
    `planning/retrospectives/<id>-retrospective.md` and refine upcoming sprints.
11. **Close** — set sprint `status: closed` with `retrospective` path only if
    `node scripts/validate-gates.mjs --sprint <id>` passes. Otherwise leave it active, record blockers, and replan
    independent safe work.

## Gate failure policy
Up to 4 review/correction attempts per gate per run. On the 4th failure: record the exact blocker on the task
(`blockers`, `status: blocked`), add it to `state.blocked_tasks`, never mark done, never lower a threshold, and move
to other independent ready tasks.

## Report at the end
Sprint id, tasks done (with evidence), tasks blocked (with blockers), review verdicts and scores, QA verdicts,
open defects, the checkpoint commit, the actual validator output, and the next deliverable.
