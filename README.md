# UB Photography — Autonomous AI Studio

This repository hosts the UB Photography website and UB Studio CMS, developed by a native Claude Code multi-agent
studio. **Bootstrap stage:** the agent system is configured; no website code exists yet.

## Prerequisites
- Claude Code (bootstrapped with v2.1.346)
- Node.js LTS ≥ 20 (validators, hooks, and later the app)
- Git (sprint checkpoints, worktrees)

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
# open a new terminal so PATH updates, then in this folder:
git init
git add -A
git commit -m "Bootstrap UB Photography AI studio"
```

## Verify the studio
```powershell
node scripts/validate-studio.mjs     # structure, agents, skills, JSON, task graph
node scripts/validate-gates.mjs      # evidence behind any done task / closed sprint / release claim
node --test scripts/tests/           # tests for the gate validator
```
Inside Claude Code, run `/agents` to confirm the six agents are listed, and `/` to see the studio commands.

## Start and resume development
```powershell
claude
```
then:
| Command | Purpose |
|---|---|
| `/studio` | Start or resume the full lifecycle (planner first, sprint by sprint, until release readiness or a blocker) |
| `/sprint [S<n>]` | Run one sprint with every gate |
| `/studio-status` | Evidence-based status report |
| `/studio-review [task]` | Independent creative review |
| `/studio-qa [task]` | Independent QA run |
| `/studio-resume` | Restore context after restart/compaction and continue safely |

## The six agents (`.claude/agents/`)
| Agent | Model | Role |
|---|---|---|
| product-planner | opus | Roadmap, backlog, dependencies, risks, ADRs, retrospectives |
| motion-designer | opus | Original 3D/motion concepts, specs, tiers, budgets, prototypes |
| ui-ux-designer | opus | Identity, design system, mobile-first pages, admin UX |
| creative-reviewer | opus | Independent scoring and APPROVED/REJECTED/BLOCKED verdicts |
| fullstack-builder | sonnet | Implementation, CMS, data, security, unit/integration tests |
| qa-performance | sonnet | Independent tests, accessibility, performance, security evidence |

## Layout
```
.claude/agents, .claude/skills, .claude/settings.json   studio configuration
.studio/state.json                                       orchestrator state
docs/                                                    requirements, standards, workflow, evidence schema
planning/                                                roadmap, backlog (tasks.json), ADRs, sprints, retrospectives
design/                                                  motion, ui, prototypes, design-system
evidence/                                                reviews, tests, screenshots, performance, templates
scripts/                                                 validators, hooks, tests
```

## Safety
Project permissions require confirmation for pushes, history rewriting, deletions, deployments, database CLIs, global
installs and network downloads; force-push and history-destroying commands are denied; `.env` files and private keys are
unreadable. Bypass-permissions mode is disabled for this project. Nothing is purchased or deployed without the owner's
explicit approval.
