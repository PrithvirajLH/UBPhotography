---
name: studio
description: Start or resume the full UB Photography autonomous development lifecycle. Reads persistent studio state, invokes the product-planner, and runs sprints through design, review, build, QA and retrospective until release readiness, an explicit stop condition, or a genuine blocker.
argument-hint: "[optional focus or stop condition, e.g. 'stop after S1']"
disable-model-invocation: true
---

# /studio — full autonomous lifecycle

You are the **orchestrator** (see `CLAUDE.md`). Specialist work is done by the six native subagents through the
Agent tool. Never role-play a subagent's output yourself.

User arguments (focus / stop condition): $ARGUMENTS

## 1. Restore context
1. Read `.studio/state.json`, `planning/tasks.json`, `planning/STATUS.md`, `planning/ROADMAP.md`, the latest
   `planning/sprints/*` and `planning/retrospectives/*`.
2. Run `git status` and `git log --oneline -10` (if Git is unavailable, record that as a blocker for checkpoints and continue
   only with work that does not need a checkpoint).
3. Run `node scripts/validate-studio.mjs` and `node scripts/validate-gates.mjs`. If either fails, fix state
   inconsistencies (or route them to the owner) before starting new work. Never "fix" a gate by editing verdicts.

## 2. Loop
Repeat until a stop condition:
1. If no sprint is active, activate the next planned sprint in `tasks.json` and `state.json`.
2. Run the sprint exactly as defined in `.claude/skills/sprint/SKILL.md` (the `/sprint` procedure), including all gates.
3. After the sprint's retrospective, re-read the plan. Continue to the next sprint.

## 3. Stop conditions (stop, record state, report)
- Release readiness: all mandatory sprints closed and `node scripts/validate-gates.mjs --release` passes → set
  `release.status` to `ready` and ask the user for release approval. Never deploy.
- A decision only the user can make (purchase, paid tier, account creation, deployment, brand facts, legal content,
  destructive database action, history rewrite).
- A gate unresolved after 4 attempts in this run with no other safe independent work available.
- The user's stop condition in the arguments, or the user interrupts.
- Missing prerequisites that cannot be installed without user consent (e.g. Node.js, Git, browsers).

## 4. Before stopping, always
- Update `.studio/state.json` (`phase`, `current_sprint`, `active_tasks`, `blocked_tasks`, `gate_attempts`,
  `next_actions`, `updated_at`) and `planning/STATUS.md` from real evidence.
- Run both validators and include their actual output in your report.
- Report: sprints completed this run, tasks done (with evidence paths), blocked items with exact blockers, decisions
  needed from the user, and the next command to run (`/studio` or `/studio-resume`).
