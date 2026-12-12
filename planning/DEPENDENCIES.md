# Dependencies & Critical Path

Owner: product-planner. The machine-checked graph is `tasks.json` (`dependencies`); `validate-studio` rejects unknown
ids and cycles. This document explains the graph and parallel lanes.

## Sprint 0
```
S0-001 ──┬──► S0-002 ──┬──────────────► S0-005 ──┐
         │             │                 ▲        │
         └──► S0-003 ──┴──► S0-004 ──────┘        ├──► S0-007
                              └──► S0-006 ────────┘
```
Critical path: S0-001 → S0-002/S0-003 (+ user approval of both) → S0-004 → S0-005 → S0-007.
Parallel lanes after S0-001: S0-002 and S0-003 (disjoint output files) and S0-008 (user approval; no planner files).
S0-008 (Playwright browsers, QA devDependency downloads, Claude Code restart) is off the S0 critical path but gates
S1 screenshot-based creative review and all S2+ QA. Details: `planning/sprints/S0-plan.md`.

## Cross-sprint dependencies (initial)
- S1 design work depends on S0-002 (IA) and S0-004 (motion/rendering ADRs).
- S2 build depends on S1 creative approval of tokens, homepage design and signature motion spec.
- S5–S7 admin depend on the S0-005 content model and the S2 section registry.

## External dependencies
- Owner-supplied brand facts and real photography/films (placeholders until supplied).
- Prerequisite tooling: Node.js v26.15.0 LTS and Git 2.56.1 present (S0-001); Playwright browsers not installed (S0-008,
  R-009); Docker (R-010) and ffmpeg (R-011) absent — needed only if S0-004 ADRs choose them.
