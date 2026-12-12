# Sprint S0 — Discovery & architecture: plan

- **Status:** active (set by orchestrator) · **Planner:** product-planner · **Written:** 2026-12-12
- **Goal:** Lock product vision, IA hypothesis, conversion journeys, free-tier infrastructure, architecture ADRs, the
  content model / section registry contract and the risk register, then produce a refined, testable S1–S8 backlog —
  grounded in the real environment (S0-001 audit).
- **Increment:** S0 is a planning sprint; its reviewable increment is the set of planning documents below, plus
  `tasks.json` passing `validate-studio`. No application code is written in S0.

## 1. Confirmed scope
In scope: tasks S0-001 … S0-008 (S0-008 added by this plan from S0-001 findings).
Out of scope: visual design, motion design, application code, dependency installation, account creation, deployment,
final copywriting. Brand facts the owner has not supplied stay `PLACEHOLDER — owner to supply`.

## 2. Tasks, acceptance criteria and owned paths

| ID | Title | Agent | Depends on | Approvals | Owned paths (writer) |
|---|---|---|---|---|---|
| S0-001 | Environment & toolchain audit | product-planner | — | — | `planning/sprints/S0-environment-audit.md`; `planning/RISK-REGISTER.md` (rows R-009..R-013) |
| S0-008 | User approval: QA browsers, devDependency downloads, Claude Code restart | user (via orchestrator) | S0-001 | user | orchestrator only: `planning/tasks.json` (evidence/status), `.studio/state.json` |
| S0-002 | Vision, audience, IA hypothesis, conversion journeys | product-planner | S0-001 | **user** | `planning/sprints/S0-ia-and-journeys.md`; `planning/ROADMAP.md` (§Vision only) |
| S0-003 | Free-tier commercial-use infrastructure assessment | product-planner | S0-001 | **user** | `planning/sprints/S0-infrastructure-assessment.md` |
| S0-004 | Architecture ADRs (+ builder technical assessment) | product-planner (+ fullstack-builder input) | S0-002, S0-003 | — | planner: `planning/DECISIONS.md` (ADR-0002+); builder: `docs/technical/S0-stack-assessment.md` (assessment only, no code, no installs) |
| S0-005 | Content model & section registry contract | product-planner | S0-002, S0-004 | — | `planning/sprints/S0-content-model.md` |
| S0-006 | Risk register | product-planner | S0-004 | — | `planning/RISK-REGISTER.md` |
| S0-007 | Refined roadmap, S1–S8 backlog, S1 plan | product-planner | S0-002, S0-004, S0-005, S0-006 | — | `planning/tasks.json` (content), `planning/PRODUCT-BACKLOG.md`, `planning/DEPENDENCIES.md`, `planning/ROADMAP.md` (§Sprints, §Critical path), `planning/sprints/S1-plan.md` |

Acceptance criteria (authoritative text is in `planning/tasks.json`; summarised here):

- **S0-001** — every tool listed with exact version or "not installed"; each missing prerequisite is a risk entry or a
  user-approval task; nothing installed without consent. *Delivered this invocation; awaiting orchestrator verification.*
- **S0-008** — user approve/decline recorded with date separately for (a) Playwright Chromium/Firefox/WebKit download and
  (b) project-local QA devDependency downloads; after Claude Code restart, a guarded out-of-scope write is observed
  blocked (or R-013 stays open with a blocker); if (a) declined, Chromium-only fallback is planned and labelled.
- **S0-002** — traceability table maps every capability P1–P19 to ≥ 1 page/section (no unmapped rows); every journey
  reaches form/WhatsApp/tel:/mailto: in ≤ 2 taps on mobile, counted tap-by-tap; every public page ≤ 2 navigation steps
  from home; unknown brand facts marked `PLACEHOLDER — owner to supply`; no fabricated clients/testimonials/awards/
  contacts; ends with an explicit "User decisions" list.
- **S0-003** — ≥ 2 options per category (hosting; DB/auth/storage; image/video delivery; email; spam protection;
  analytics), each with free-tier limits, commercial-use permission, inactivity pausing, lock-in, failure modes, source URL
  + access date; recommended set with rationale and fallback; states whether local dev needs Docker/ffmpeg; account
  creation only as separate user-approval tasks.
- **S0-004** — each ADR: context, options, decision, consequences, licence, cost, sources; builder assessment referenced;
  no conflict with `docs/ARCHITECTURE-PRINCIPLES.md`; numeric initial-route JS (gzip KB) and media budgets; Docker/ffmpeg
  need stated (R-010/R-011); Node v26 support checked (R-012).
- **S0-005** — every public capability expressible with the section catalogue; every admin capability in
  `docs/ADMIN-REQUIREMENTS.md` maps to entity/operation (traceability table); no field accepts arbitrary HTML/JS; alt text
  required for publish; media has focal point, dimensions, renditions.
- **S0-006** — covers WebGL low-end Android, iOS Safari, free-tier limits, content/licensing, brand facts, toolchain gaps
  (R-009..R-013), security/privacy, motion accessibility; every risk has L/I/owner/mitigation/trigger/status; every
  high-impact risk has a task id, ADR id or user decision.
- **S0-007** — all tasks carry every `EVIDENCE-SCHEMA.md` field; graph acyclic (`validate-studio` passes); every
  implementation task requires `qa`, every user-facing visual task requires `creative`; each implementation sprint has a
  runnable increment and demo script; browser-dependent tasks depend on S0-008.

## 3. Dependencies and critical path
```
S0-001 ─┬─► S0-008 (user)                                   [needed before S1 screenshots; not on S0 critical path]
        ├─► S0-002 ─(user approval)─┬────────────► S0-005 ──┐
        │                           │                ▲       │
        └─► S0-003 ─(user approval)─┴─► S0-004 ──────┘       ├─► S0-007
                                           └──► S0-006 ──────┘
```
**Critical path:** S0-001 → {S0-002, S0-003} → *user approval of both* → S0-004 → S0-005 → S0-007.
The user's approvals of S0-002 and S0-003 sit on the critical path; they should be requested together in one message.

Mitigation for user latency (optional, orchestrator's call): while approvals are pending, the orchestrator may brief
fullstack-builder to write the candidate-stack technical assessment (`docs/technical/S0-stack-assessment.md`) — it is an
input to S0-004, does not depend on IA/infra choices for compatibility/licence checks, and does not change any task
status. S0-004 itself still starts only when S0-002 and S0-003 are `done`.

## 4. Ready tasks and execution order
1. **S0-001** — delivered; orchestrator verifies AC and records evidence (`planning/sprints/S0-environment-audit.md`).
2. After S0-001 is `done`, these become ready together:
   - **Lane A:** S0-002 (planner) — files: `planning/sprints/S0-ia-and-journeys.md`, `planning/ROADMAP.md` §Vision.
   - **Lane B:** S0-003 (planner) — files: `planning/sprints/S0-infrastructure-assessment.md`.
   - **Lane C:** S0-008 (user via orchestrator) — no planner files.
   Lanes A and B have disjoint files and can run as two concurrent planner invocations; neither edits `tasks.json`.
3. Request user approval for S0-002 and S0-003 in one batch (see §5).
4. S0-004 (planner + builder input) — sequential.
5. S0-005 and S0-006 — can run in parallel after S0-004 (disjoint files: content-model doc vs. risk register).
6. S0-007 — last; sole writer of `planning/tasks.json` content during its run.

`planning/tasks.json` is a shared file: the orchestrator edits status/evidence; the planner edits content only in S0-007
(and in this plan). Never run a planner content edit and an orchestrator status edit concurrently.

## 5. User-approval points (what the user must decide, and when)

| When | Task | The user decides | If declined / no answer |
|---|---|---|---|
| **Now** (S0-001 complete) | S0-008 | (a) Allow `npx playwright install` to download Chromium, Firefox and WebKit (project-local cache, official CDN). (b) Allow project-local npm devDependency downloads for QA tooling (Playwright, axe-core, Lighthouse) once licences are recorded in S0-004. (c) Restart Claude Code from a new terminal so hooks can run `node` (R-013). | (a) declined → Chromium-only QA via installed Chrome/Edge, labelled; Firefox/WebKit reported "not performed"; G-08 cannot fully pass → release risk. (c) not done → write guards unverified; orchestrator diff-reviews every handoff. |
| **After S0-002 draft** | S0-002 | Approve or change the IA hypothesis (page list, navigation, primary contact actions and their order: WhatsApp / call / form / email). Supply brand facts or accept placeholders: business name spelling/logo, photographer bio, city/region served, services list (and whether INR prices are shown), WhatsApp number, phone, email, social handles, legal text owner. | IA unchanged as hypothesis is not acceptable for `done`; S0-004 waits. Brand facts may stay placeholders (R-005) — this does not block S0. |
| **After S0-003 draft** (same message as S0-002) | S0-003 | Approve the recommended free-tier infrastructure set and fallbacks (no accounts created yet). Confirm acceptance of any listed limitations (e.g. inactivity pausing, bandwidth caps, commercial-use terms). | S0-004 waits; planner re-assesses with the user's constraints. |
| **Later** (created in S0-007) | separate tasks | Creating each external account; any Docker/ffmpeg install if S0-004 requires it; any deployment. | Not requested in S0. |

## 6. Risks touched by this sprint
New from S0-001: R-009 (no Playwright browsers / QA packages), R-010 (no Docker), R-011 (no ffmpeg), R-012 (Node v26
compatibility), R-013 (Claude Code PATH lacks node → hooks possibly inactive). Existing: R-004 (free-tier terms, S0-003),
R-005 (brand facts, S0-002), R-007 (licences, S0-004).

## 7. Exit criteria
- All eight mandatory S0 tasks `done`; `node scripts/validate-gates.mjs --sprint S0` passes.
- User approval records exist for S0-002, S0-003 and S0-008 (approve or recorded decline with fallback plan).
- `node scripts/validate-studio.mjs` passes; `planning/sprints/S1-plan.md` exists.
- Retrospective `planning/retrospectives/S0-retrospective.md` written; checkpoint commit recorded by the orchestrator.

## 8. Demo script (review walkthrough)
1. `node scripts/validate-studio.mjs` → 0 errors; show task count and "no cycles".
2. Open `planning/sprints/S0-environment-audit.md` → tool table and missing-prerequisite mapping.
3. Open `planning/sprints/S0-ia-and-journeys.md` → P1–P19 traceability, tap counts to contact.
4. Open `planning/sprints/S0-infrastructure-assessment.md` → recommended set, fallbacks, dated sources.
5. Open `planning/DECISIONS.md` → ADR-0002+ with builder assessment references and budgets.
6. Open `planning/sprints/S0-content-model.md` → section catalogue and admin traceability.
7. Open `planning/RISK-REGISTER.md` and `planning/sprints/S1-plan.md` → S1 ready tasks with owned paths.
