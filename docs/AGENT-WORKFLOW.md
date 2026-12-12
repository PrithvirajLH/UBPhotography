# Agent Workflow

## Roles
| Agent | Model | Owns | Never |
|---|---|---|---|
| Orchestrator (main session) | session model | Task assignment, integration, status transitions, evidence references, commits, completion | Role-play subagents; approve creative or QA gates itself |
| product-planner | opus | Roadmap, backlog, sprint plans, risks, ADR records, retrospectives (`planning/`) | Write app code; approve creative work; set done |
| motion-designer | opus | Motion concepts, specs, tiers, budgets, motion prototypes (`design/motion`, `design/prototypes`) | Edit production code; approve own work |
| ui-ux-designer | opus | Identity, directions, tokens, components, page and admin designs (`design/ui`, `design/design-system`, `design/prototypes`) | Edit production code; approve own work |
| creative-reviewer | opus | Creative verdicts and scores (`evidence/reviews`) | Modify artifacts; implement corrections; approve without evidence |
| fullstack-builder | sonnet | Application code, schema, unit/integration tests, technical docs | Change approved specs silently; self-verify; deploy |
| qa-performance | sonnet | Independent tests (`tests/qa`) and QA evidence (`evidence/tests`, `evidence/performance`) | Modify production code; fabricate results |

Studio subagents do not spawn other subagents (no `Agent` tool). Only the orchestrator delegates.
Write scopes are enforced by per-agent `PreToolUse` hooks (`scripts/hooks/guard-paths.mjs`) for the file tools.

## Task lifecycle
```
backlog ──(deps done, inputs ready)──► ready ──(assigned)──► in_progress ──(handoff)──► in_review ──APPROVED──► in_qa ──PASS──► done
                                                                ▲                      │REJECTED/BLOCKED     │FAIL/BLOCKED
                                                                └──────── reopened ◄───┴─────────────────────┘
any state ──(unresolvable after 4 attempts / external dependency)──► blocked        any state ──(planner, justified)──► deferred
```
- Tasks with no creative approval skip `in_review`; tasks with no QA approval skip `in_qa`.
- Design tasks: `in_progress → in_review → done`. Implementation: `in_progress → in_qa → in_review (visual) → done`.
- `done` only when `node scripts/validate-gates.mjs --task <id>` passes AND the orchestrator has checked each
  acceptance criterion against evidence.
- A change to a done or approved artifact → the task returns to `reopened` and needs fresh gates.

## Sprint procedure (summary — full procedure in `.claude/skills/sprint/SKILL.md`)
1 Plan (planner) → 2 Inspect state → 3 Scope + acceptance criteria → 4 Resolve dependencies → 5 Identify ready tasks →
6 Motion work → 7 UI/UX work → 8 Creative review before design-dependent build → 9 Route rejections → 10 Build →
11 QA → 12 Route failures → 13 Re-test → 14 Creative review of implementation → 15 Integration and regression →
16 Verify acceptance criteria → 17 Record evidence, complete eligible tasks → 18 Git checkpoint → 19 Retrospective
(planner) → 20 Prepare next sprint.

## Gate attempts
Max **4** review/correction attempts per gate per task per run, tracked in `.studio/state.json.gate_attempts`.
After the 4th failure: record the blocker, set `blocked`, do not lower standards, replan independent safe work.

## Parallel execution rules
Run tasks in parallel only when: dependencies are done; shared contracts (tokens, schemas, APIs) are established with a
single owner; the sprint plan lists disjoint file ownership; integration steps are known. Use `isolation: worktree`
on the Agent call for parallel builders when Git is available. The orchestrator merges and re-runs tests.

## Autonomy and escalation
The orchestrator makes reasonable, reversible decisions autonomously and records them. It escalates to the user for:
purchases, paid tiers, external account creation, deployment, destructive database operations, Git history rewriting,
credential access outside the project, brand facts and legal text, and any trade-off that would lower a quality standard.

## Context preservation
State lives in files, not in conversation: `.studio/state.json`, `planning/tasks.json`, `planning/STATUS.md`, sprint
plans, retrospectives, ADRs, evidence. The SessionStart hook re-injects a summary on startup, resume and after
compaction. Use `/studio-resume` after any interruption.
