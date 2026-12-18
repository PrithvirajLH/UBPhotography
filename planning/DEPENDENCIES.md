# Dependencies & Critical Path

Owner: product-planner. The graph the machine checks is `tasks.json` (`dependencies`); `validate-studio` rejects unknown
ids and cycles. This document explains the graph, the critical path and the safe parallel lanes. Last refined: S2 review routing
(2026-12-18; S2-009/S2-011/S2-012/S3-011 += S2-020; S2-004 AC gate; PD-014). Before: S2-001 deviation
decisions (2026-12-18; new S2-020, S2-017 += S2-020). Before that: S2 plan (2026-12-18; S2-003 += S2-002, S2-010 += S2-019;
lanes in `sprints/S2-plan.md` §3). Earlier: S1-004
(2026-12-17; UD-004 edges for S3-015..017 and S7-007). Previous: S0-007 (2026-12-12). Per-task file ownership is in each task's `owned_paths`.

## Rules used in the graph
1. **Design before build.** Every build task that renders a design depends on the design task that produces the approved
   spec. Under dual-track (DECISIONS PD-001), that design task sits in the previous sprint.
2. **Approvals before action.** Every task that needs an account, a deployment or an owner fact lists the `user` task as a
   dependency. User tasks complete with a recorded decision (approved, declined or deferred), and dependents branch on
   the outcome (PD-004).
3. **Playwright.** Every task needing Playwright browsers depends on S0-008 (done), either directly (S1-002, S1-006,
   S1-008, S2-001, S2-013) or through S2-001/S2-013. Checked mechanically by S0-007: 0 tasks without that path.
4. **Integration closes the sprint.** Each implementation sprint ends with a QA integration task (S2-017, S3-014, S4-015,
   S5-012, S6-008, S7-006, S8-008). Each depends on all of its sprint's build tasks and carries the demo script. The next
   sprint's build tasks depend on it, so a sprint never builds on an unverified increment.

## Critical path (longest dependency chain, 43 tasks, computed from tasks.json)
```
S0-001 → S0-002 → S0-004 → S0-005
→ S1-001 → S1-002 → S1-004 → S1-005 → S1-007 → S1-008 → S1-010
→ S2-003 → S2-010 → S2-011 → S2-012 → S2-017
→ S3-004 (UA-6 Mux) → S3-007 → S3-012 → S3-014
→ S4-002 → S4-003 (privacy approval) → S4-010 → S4-011 → S4-015
→ S5-003 (U1/U2/U5) → S5-005 → S5-006 → S5-008 → S5-009 → S5-012
→ S6-001 → S6-004 → S6-005 → S6-008
→ S7-001 → S7-004 → S7-005 → S7-006
→ S8-001 → S8-008 → S8-006 → S8-009
```
**Schedule risks on the path:** the S1 creative gates (S1-002, S1-005, S1-007, S1-008 each need ≥ 90; up to 4 attempts);
the user approvals S3-004, S4-003 and S5-003 (ask at sprint start so a reply never waits on the path); S2-012 (XL signature
build, R-002); S6-004 (publishing, R-021, which also needs S5-002).

## Sprint 0 (unchanged)
```
S0-001 ──┬──► S0-002 ──┬──────────────► S0-005 ──┐
         │             │                 ▲        │
         └──► S0-003 ──┴──► S0-004 ──────┘        ├──► S0-007
                              └──► S0-006 ────────┘
S0-001 ──► S0-008 (user approvals; feeds S1 screenshots and all QA)
```

## Sprint 1 — creative direction (plan: `sprints/S1-plan.md`)
```
S1-001 (ui) ──► S1-002 (ui) ──┐
                              ├──► S1-004 (planner ADR-0016) ──► S1-005 (motion) ──┬──► S1-006 (motion) ──────┐
S1-003 (motion) ──────────────┘                                                    └──► S1-007 (ui) ──► S1-008 (ui) ──┤
                                                              S1-005 + S1-007 ──► S1-009 (planner ADR-0017) ─────────┴──► S1-010 (orchestrator)
```
Ready now: **S1-001** (ui-ux-designer) and **S1-003** (motion-designer), in parallel, with disjoint files.

## Sprint 2 — foundation + homepage (builder lanes after the S2-001 scaffold)
```
S2-018 (motion spec v3 + proto v2; after S1-006, S1-008) ─┬─────────────► S2-009
                                                          └──────────────────────────────► S2-012
S2-001 ─┬─► S2-002 ─► S2-009 ─┐
        ├─► S2-003 ─┐         │
        ├─► S2-004 ─┼─► S2-007 ─► S2-010 ─► S2-011 ─► S2-012 ─► S2-017 ─► S2-016 (owner device)
        ├─► S2-005 ─┘    ▲              ▲
        ├─► S2-006 ──────┘              │
        │   S2-019 (ui-home v1.1; after S1-008) ─► S2-011, and ─► S2-014
        ├─► S2-008 ─────────────────────────────────────────────► S2-017
        └─► S2-013 (QA harness) ─────────────────────────────────► S2-017
Design track (parallel): S2-018 (motion) ∥ S2-019 (ui) first, then S2-014 (ui, S3 pages, after S2-019), S2-015 (motion, S3 motion)
S2-018 + S2-019 ─► S2-020 (ds wording + check-tokens baseline; ui-ux-designer) ─► S2-017
S2-020 ─► S2-009, S2-011, S2-012 (PD-014, 2026-12-18); S2-020 ─► S3-011 (DA-6); S2-004 ⇢ S2-020 is an AC gate on QA entry only
```
Parallel lanes once S2-001 is done — **superseded by `sprints/S2-plan.md` §3 (2026-12-18)**; kept for history:
- L1 builder: S2-002 → S2-009 (`scripts/check-budgets.mjs`, `src/motion/` runtime)
- L2 builder: S2-004 → S2-005 (`src/sections/definitions`, `src/lib/richtext`, `src/lib/security/sanitise`)
- L3 builder: S2-006, then S2-008 (`scripts/process-seed-media.mjs`, `src/components/Picture.astro`, `src/lib/security/headers.ts`)
- L4 QA: S2-013 (`tests/qa/`)
- L5 designers: S2-014 (`design/ui/pages/{work,collection,project,films}`, `design/prototypes/ui-portfolio/`), S2-015 (`design/motion/portfolio.md`)
- L6 motion-designer (S1-006 follow-up, 2026-12-18): **S2-018** (`design/motion/signature-spec.md`, `design/motion/budgets.md`,
  `design/prototypes/motion-signature/`). Disjoint from S2-015 (`design/motion/portfolio.md`), so S2-018 ∥ S2-015 is safe;
  S2-018 goes first because it gates S2-009. Can start as soon as S1-006 and S1-008 are `done` (no S2-001 needed).
- L7 ui-ux-designer (S1-008 follow-up, 2026-12-18): **S2-019** (`design/ui/sections/{teaser.link,featured.work,README}.md`,
  `design/ui/shell/{a11y-map,README}.md`, `design/ui/pages/home/README.md`, `design/design-system/tokens.md`,
  `design/prototypes/ui-home/`). S2-014 owns all of `design/ui/sections/`, so S2-014 now depends on S2-019 (serial,
  same agent); S2-019 ∥ S2-018 is safe (disjoint paths, different agents).

S2-003 and S2-007 are short joins. S2-010 → S2-011 → S2-012 is serial because they share `src/pages/index.astro` and the
home layout.

## Sprint 3 — portfolio + platform spikes
- Ask at sprint start (user, in parallel): S3-001 (UA-1), S3-002 (UA-4), S3-004 (UA-6), S3-008 (consent); then S3-003 (UA-8, after S3-001).
- Builder lane A (portfolio): S3-009 ∥ S3-010 → S3-011; S3-012 after S3-007.
- Builder lane B (spikes, `spikes/**`, `docs/technical/spikes/**`): S3-005, S3-006, S3-007.
- Builder lane C (UD-004 additions, 2026-12-17): S3-015 (chapters; after S3-010, S2-014, S2-015, S2-004, S2-007),
  S3-016 (slideshow; after S3-011, S2-014, S2-015), S3-017 (seed watermark; after S2-006, S2-014, S2-007).
  S3-015 and S3-016 touch the project-story and viewer files of lane A, so they run after or inside lane A, never in
  parallel with S3-010/S3-011 on the same files; S3-017 is pipeline-only and can run in parallel with lane A.
- Design lane: S3-013 (S4 pages).
- Close: S3-014. **Edges added 2026-12-17 (UD-004):** S3-015 → S3-014, S3-016 → S3-014, S3-017 → S3-014.
- **Slack into S3-014 (longest-path depth in tasks.json, counted in tasks):** S3-012 (films chain S3-004 → S3-007 →
  S3-012) 19, S3-005/S3-006 19, **S3-016 19 (S3-010 → S3-011 → S3-016): no slack; it ties with the films chain**, so a
  slip in S3-011 or S3-016 now delays S3-014 as directly as a Mux (S3-004) delay. S3-015 18 (1 slack), S3-017 13.
  The critical path itself is unchanged (43 tasks).

## Sprint 4 — public completion
- User tasks at sprint start: S4-001 (brand facts/U4), S4-004 (UA-7), S4-005 (UA-5), S4-006 (UA-3); S4-002 (planner) → S4-003 (user).
- Builder lanes: S4-007 ∥ S4-008 ∥ S4-009 (disjoint renderers vs `src/pages/api/inquiry.ts` + `db/migrations/0001`); then S4-010, S4-011, S4-012.
- Design lane: S4-013 (S5 admin).
- Close: S4-015 → S4-014 (owner device check #2).

## Sprint 5 — UB Studio foundation
S5-001, S5-002, S5-003 (user, at sprint start) · S5-004 → S5-005 → S5-006 → {S5-007 → S5-008 → S5-009} · S5-010 (QA security)
after S5-005/006/007 · design lane S5-011 · close S5-012.

## Sprint 6 — page builder and publishing
S6-001 → {S6-002 ∥ S6-003 ∥ S6-004} → S6-005 (after S6-004), S6-006 (after S6-002 + S6-004) · design lane S6-007 · close S6-008.

## Sprint 7 — history, settings, inquiries
{S7-001 ∥ S7-002 ∥ S7-003} → S7-004 → S7-005 (owner acceptance e2e) → S7-006.
S7-002 → S7-007 (admin watermark + on/off setting, UD-004 F5; also after S5-007, S6-003, S6-004, S6-005, S6-007, S3-017)
→ S7-006. **Edge added 2026-12-17 (UD-004):** S7-007 → S7-006. Slack: S7-007 depth 37 vs S7-005 38 (1 task).

## Sprint 8 — hardening and release
{S8-001 ∥ S8-002 ∥ S8-003 ∥ S8-004 ∥ S8-005} + S8-007 (user) → S8-008 → S8-006 (owner device #3) → S8-009 (user: production
deployment, optional for sprint closure).

## External dependencies (user tasks, by sprint)
| Sprint | Task | What | First dependent |
|---|---|---|---|
| S2 | S2-016 | Owner device check #1 | none (closes S2) |
| S3 | S3-001 / S3-002 / S3-003 / S3-004 | UA-1 Cloudflare, UA-4 Neon, UA-8 spike deploys, UA-6 Mux | S3-005, S3-006, S3-007 |
| S3 | S3-008 | Media consent / demo-only confirmation (R-029) | S3-009, S3-010, S3-012 |
| S4 | S4-001 | Brand facts B1–B26 + U4 | S4-007, S4-008 |
| S4 | S4-003 | Privacy, copyright, retention (U3, R-028) | S4-010, S7-003, S8-009 |
| S4 | S4-004 / S4-005 / S4-006 | UA-7 Turnstile + Analytics, UA-5 Resend, UA-3 domain | S4-012, S8-009, S4-011 |
| S4 | S4-014 | Owner device check #2 | none |
| S5 | S5-001 / S5-002 / S5-003 | UA-2 R2, Git provider / Workers Builds (R-021), U1/U2/U5 | S5-007, S6-004, S5-005 |
| S8 | S8-006 / S8-007 / S8-009 | Owner device check #3, final brand facts, UA-9 production deploy | S8-009, S8-008, — |

## S1-006 / S1-008 follow-up dependency changes (2026-12-18)
- Added **S2-018** (deps S1-006, S1-008) and **S2-019** (deps S1-008).
- S2-009 += S2-018; S2-012 += S2-018 (REV-S1-006-01: DEF-S1-006-01/02/03 fixed before S2-009/S2-012).
- S2-011 += S2-019 (REV-S1-008-01: DEF-S1-008-01 fixed before S2 builds teaser.link); S2-014 += S2-019 (shared
  `design/ui/sections/` ownership).
- `node scripts/validate-studio.mjs`: 105 tasks, dependencies valid, no cycles. Critical path unchanged at 43 tasks
  (S2-018 → S2-009 is off the path: S1-008 → S2-018 → S2-009 → S2-012 is shorter than S1-008 → S1-010 → S2-003 → S2-010 →
  S2-011 → S2-012). Slack note: S2-018 has a creative gate (up to 4 attempts); if it slips past S2-011, it becomes the
  path to S2-012.

## S2 plan dependency changes (2026-12-18)
- **S2-003 += S2-002**: the S2-003 font AC ("total woff2 <= 80 KB, one preload <= 30 KB") reads the budget script output.
- **S2-010 += S2-019**: ui-home v1.1 changes the footer DRAFT-tag rule and the skip link over the demo banner, which
  S2-010 builds in `src/components/shell/`. Before this change, S2-011 claimed those parts but did not own the files.
- Wiring rule (no edge): S2-009 does not edit layouts, pages or renderers; S2-012 wires the tier bootstrap into
  `signature-experience.astro` after S2-011, so S2-009 runs in parallel with S2-010/S2-011.
- Lanes (S2-plan §3): B1 S2-004 → S2-007 → S2-010 → S2-011 → S2-012 (critical); B2 S2-002 → S2-003 → S2-009;
  B3 S2-006 → S2-005 → S2-008; Q S2-013 then QA gates, then S2-017; M S2-018 → S2-015; U S2-019 → S2-014.
  Shared root files follow PD-009.
- `node scripts/validate-studio.mjs`: 105 tasks, dependencies valid, no cycles. Project critical path recomputed from
  tasks.json: unchanged at 43 tasks (S1-010 → S2-003 → S2-010 → S2-011 → S2-012 → S2-017 → S3-004 …). Inside S2, by
  effort: S2-001 → S2-004 → S2-007 → S2-010 → S2-011 → S2-012 → S2-017 → S2-016.

## S2-001 deviation dependency changes (2026-12-18)
- **New S2-020** (ui-ux-designer; deps S2-018, S2-019): ds-v1 `skip-link.md` and `matted-print.md` wording aligned to
  ui-home v1.1, and the `check-tokens.mjs` motion baseline moved from `bff462f` to S2-018's approved version (PD-012).
- **S2-017 += S2-020**: the integration run requires `check-tokens` exit 0 on the integrated commit.
- No edge from S2-020 to S2-010/S2-011: their PD-012 precedence ACs name ui-home v1.1 as the source, so the builders do not
  wait for the wording patch. Files are disjoint (`design/design-system/components/{skip-link,matted-print}.md`,
  `design/design-system/tools/check-tokens.mjs`; no other task owns them).
- **Ownership (no edge):** `cloudflare.config.ts` → S2-008 (PD-010); `src/sections/rules/featured-no-repeat.ts` and
  `tests/unit/featured-work/` → S2-011 (PD-011). Both disjoint from every other S2 task's `owned_paths`.
- Critical path recomputed from tasks.json: unchanged at 43 tasks. S2-020's chain to S2-017 (… S1-008 → S2-018 → S2-020 →
  S2-017) is shorter than the S1-010 → S2-003 → S2-010 → S2-011 → S2-012 → S2-017 chain. `validate-studio`: 106 tasks,
  dependencies valid, no cycles.

## S2 review routing dependency changes (2026-12-18, PD-014 / PD-016)
- **S2-009 += S2-020**: DEF-S2-019-02 must land before the motion lists are bound (REV-S2-019-01); S2-009 already waits on
  S2-018, so the added wait is S2-020's own cycle.
- **S2-011 += S2-020** and **S2-012 += S2-020**: DEF-S2-018-04 (`signature.experience.md` aligned to motion spec v4) must be
  approved before the homepage still renderer and the Easel build (REV-S2-018-01).
- **S3-011 += S2-020**: DA-6 (fixed caption reservation in `viewer.md` §4) is a hard prerequisite (DEF-S2-015-08). Already
  transitive through S3-010 → S2-017 → S2-020; made explicit.
- **S2-004: no edge, AC gate.** S2-004 binds motion lists from `variants.md` §3 / ADR-0017 F (exact-set tests); the
  orchestrator moves it to `in_qa` only after S2-020 is done, and QA diffs the registry against the corrected section specs.
  Reason: an edge would chain the registry core (S2-004 → S2-007 → S2-010 → S2-011) behind two design reviews for a fix
  in documents S2-004 must not read.
- **File ownership (disjoint):** S2-018 += `design/motion/tiers.md`, `design/motion/motion-tokens.md` (no other open task owns
  them; S2-015 is done). S2-020 += `design/design-system/components/viewer.md`, `design/ui/sections/{signature.experience,
  hero.cinematic}.md`, `tokens.md` / `tokens.json` (republished motion values only; S2-019 is done, so no overlap). S2-014
  owns only the 9 S3 section specs, disjoint from S2-020's five home section specs.
- **Critical path (count of tasks), recomputed from tasks.json:** unchanged at 43 (… S1-010 → S2-003 → S2-010 → S2-011 →
  S2-012 → S2-017 → S3-004 …). **By elapsed time inside S2** the binding chain is now S2-018 (rework + creative attempt 2)
  → S2-020 (design + creative review) → S2-011 → S2-012 → S2-017, because two serial creative reviews precede S2-011 (R-059).
  `validate-studio`: 106 tasks, dependencies valid, no cycles.
