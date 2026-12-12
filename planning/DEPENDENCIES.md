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
Critical path: S0-001 → S0-002/S0-003 → S0-004 → S0-005 → S0-007.
Parallel lane: S0-002 and S0-003 (disjoint output files) after S0-001.

## Cross-sprint dependencies (initial)
- S1 design work depends on S0-002 (IA) and S0-004 (motion/rendering ADRs).
- S2 build depends on S1 creative approval of tokens, homepage design and signature motion spec.
- S5–S7 admin depend on the S0-005 content model and the S2 section registry.

## External dependencies
- Owner-supplied brand facts and real photography/films (placeholders until supplied).
- Prerequisite tooling: Node.js LTS, Git, Playwright browsers (user consent to install).
