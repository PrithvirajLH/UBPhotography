---
name: studio-resume
description: Restore UB Photography orchestration context from persistent project state after a restart, compaction or interruption, inspect unfinished tasks, reconcile state with Git and evidence, and safely continue without rebuilding completed work.
disable-model-invocation: true
---

# /studio-resume — safe continuation

1. **Restore** — read `CLAUDE.md`, `.studio/state.json`, `planning/tasks.json`, `planning/STATUS.md`, the active
   sprint plan, the newest retrospective, and `planning/DECISIONS.md` (accepted ADRs are binding).
2. **Reconcile with reality**
   - `git status` and `git log --oneline -15`: compare `state.last_checkpoint` and task `artifact_version`s with actual commits.
   - Uncommitted changes: identify which task they belong to (from file ownership in the sprint plan). Do not discard
     them. If ownership is unclear, record it and ask the user before touching them.
   - Run `node scripts/validate-studio.mjs` and `node scripts/validate-gates.mjs`.
   - Any task marked `done` that fails the gate validator → set it to `reopened` with the validator message as a blocker.
   - Any approval whose `artifact_version` no longer matches the task's current version → re-review/re-test required.
3. **Classify unfinished work**
   - `in_progress` with a returned handoff on disk → move to the next gate.
   - `in_progress` with no handoff → re-delegate the task to its agent with the existing partial work as input
     (do not restart from scratch; tell the agent what already exists).
   - `in_review` / `in_qa` → run the pending gate (`/studio-review` or `/studio-qa` procedure).
   - `blocked` → check whether the blocker is now resolved; if not, leave it.
4. **Never rebuild completed functionality.** Done tasks that pass the gate validator are not re-implemented;
   regressions are handled as new defects.
5. Update `.studio/state.json` (`next_actions`, `updated_at`) and summarise: where we are, what was reconciled, what
   happens next. Then continue with the `/sprint` procedure for the active sprint unless a stop condition applies.
