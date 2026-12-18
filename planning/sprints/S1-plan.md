# Sprint S1 — Creative direction & motion: plan

- **Status:** planned (the orchestrator activates it after S0 closes) · **Planner:** product-planner (S0-007) · **Written:** 2026-12-12 · **Revised:** 2026-12-12 by the S0
  retrospective (§4: PD-005 prototype serving and review screenshots, P-02 handoff self-check; S1-001/002/003/006/008
  refined in `tasks.json`)
- **Goal:** An original, photography-derived creative direction for UB Photography that is approved before any
  design-dependent build: three visual directions and three motion concepts; the selected direction (ADR-0016); the
  signature motion spec with tiers, budgets and tokens (budgets and enum names bound in ADR-0017); the design-system
  tokens and core components; mobile-first homepage and shell designs; Tier 1–4 motion prototypes. Every artifact is
  creative-approved (score ≥ 90, no open critical/high defect).
- **Increment (reviewable, runnable):** static prototypes `design/prototypes/ui-directions/` (S1-002),
  `design/prototypes/ui-home/` and
  `design/prototypes/motion-signature/` run offline from their READMEs at real widths, plus the versioned spec set indexed
  in `design/HANDOFF-S1.md`. S1 contains no application code (S2 is the first build sprint).
- **Binding inputs:** UD-001 (mobile first: 390 px is designed and reviewed first), UD-002 D1–D11 (page list, Pattern A
  Contact button, channel order WhatsApp → Call → Form → Email, no prices, D7/D9 placeholder and testimonial rules), ADR-0004
  (tokens → CSS), ADR-0005 (raw Three.js + GLSL lazy chunk, GSAP optional behind an adapter, no scroll-jacking), ADR-0014
  (budgets), MOTION-STANDARDS, QUALITY-STANDARDS §1 rubric, content model §4.2–§4.4 (section catalogue, provisional enums),
  S0-002 IA and journeys.

## 1. Scope
In scope: S1-001 … S1-010. Out of scope: production code, `package.json`, installs, account creation, page designs for
S3+ (they follow the dual-track plan in S2, PD-001), admin design (S4-013 onward).

## 2. Tasks (authoritative text in `planning/tasks.json`)

| Order | ID | Title | Agent | Depends on | Approvals | Status |
|---|---|---|---|---|---|---|
| 1a | S1-001 | Licensed demo asset set + licence log | ui-ux-designer | S0-002, S0-005 (done) | — (orchestrator count check) | **ready** |
| 1b | S1-003 | Motion research + 3 motion concepts | motion-designer | S0-002, S0-004, S0-005 (done) | creative | **ready** |
| 2 | S1-002 | Visual research + 3 visual directions (390 px first) | ui-ux-designer | S1-001, S0-008 | creative | backlog |
| 3 | S1-004 | ADR-0016: selected direction + concept | product-planner | S1-002, S1-003 | — | backlog |
| 4 | S1-005 | Signature motion spec, tiers, budgets, tokens, variant names | motion-designer | S1-004 | creative | backlog |
| 5a | S1-006 | Motion prototypes Tier 1–4 + emulation measurements | motion-designer | S1-005, S1-001, S0-008 | creative | backlog |
| 5b | S1-007 | Design system tokens.json + component specs | ui-ux-designer | S1-004, S1-005 | creative | backlog |
| 6a | S1-008 | Homepage + global shell designs (all S2 section variants) | ui-ux-designer | S1-007, S1-005, S0-008 | creative | backlog |
| 6b | S1-009 | ADR-0017: motion budgets + registry enum binding | product-planner | S1-005, S1-007 | — | backlog |
| 7 | S1-010 | S1 integration: HANDOFF-S1 index + demo + checkpoint | orchestrator | S1-006, S1-008, S1-009 | — | backlog |

Critical path inside S1: S1-001 → S1-002 → S1-004 → S1-005 → S1-007 → S1-008 → S1-010.

## 3. Parallel lanes and owned paths
The guard hook (`scripts/hooks/guard-paths.mjs`) lets both designers write anywhere under `design/prototypes/`. To prevent
conflicting edits, **ownership is split by subfolder** for this sprint. Every brief carries these `owned_paths` and the
other lane's paths as `do_not_touch`.

| Lane | Agent | Tasks | owned_paths | do_not_touch |
|---|---|---|---|---|
| A — visual | ui-ux-designer | S1-001 → S1-002 → S1-007 → S1-008 | `design/ui/**`, `design/design-system/**`, `design/prototypes/_shared/**`, `design/prototypes/ui-*/**` | `design/motion/**`, `design/prototypes/motion-*/**` |
| B — motion | motion-designer | S1-003 → S1-005 → S1-006 | `design/motion/**`, `design/prototypes/motion-*/**` | `design/ui/**`, `design/design-system/**`, `design/prototypes/ui-*/**`, `design/prototypes/_shared/**` (read-only) |
| C — records | product-planner | S1-004, S1-009 | `planning/DECISIONS.md`, `planning/sprints/S0-content-model.md` (addendum to §4.2 only) | `design/**` |
| D — integration | orchestrator | S1-010 | `design/HANDOFF-S1.md`, `.studio/state.json`, `planning/tasks.json` (status/evidence) | approved artifacts (read-only) |
| Gate | creative-reviewer | reviews of S1-002, S1-003, S1-005, S1-006, S1-007, S1-008 | `evidence/reviews/**`, `evidence/screenshots/S1-*/**` | everything else |

Shared-folder rules:
- `design/prototypes/_shared/` (licensed assets and `LICENCES.md`) is written only by ui-ux-designer (S1-001). Motion
  prototypes **copy** the assets they need into `design/prototypes/motion-signature/assets/` (the licence row is
  referenced, not duplicated). This keeps each prototype self-contained and offline.
- **Motion tokens:** motion-designer owns the values (`design/motion/motion-tokens.md`, S1-005). ui-ux-designer copies them
  verbatim into `design/design-system/tokens.json` (S1-007) and cites the approved S1-005 version (HANDOFF-CONTRACTS
  Motion ↔ UI). A disagreement goes to the orchestrator and is recorded in DECISIONS.md.
- **Variant names (RN-07 → R-040):** motion-designer finalises motion-variant names (S1-005 `variants.md`), ui-ux-designer
  finalises theme-option names (S1-007). The planner binds both in ADR-0017 (S1-009) before S2-004 uses them.

Safe parallelism: lanes A and B start together (S1-001 ∥ S1-003). Their files are disjoint, they share no contract until
S1-004, and the only coupling after that (motion tokens) is one-directional (B → A).

## 4. Creative gates
- Rubric: QUALITY-STANDARDS §1; threshold ≥ 90; any open critical/high defect blocks; approval binds to `artifact_version`
  (a design label or commit); max 4 attempts per gate (`.studio/state.json.gate_attempts`).
- Applicable categories:
  - visual directions (S1-002), tokens/components (S1-007) and page designs (S1-008): art direction, storytelling, mobile
    UX, accessibility, conversion;
  - motion concepts, spec and prototypes (S1-003, S1-005, S1-006): art direction, storytelling, mobile UX, motion,
    accessibility.
- Mobile-first review: the reviewer inspects the 390 px screenshots first. A desktop-only strength cannot compensate for
  a mobile defect (UD-001).
- Evidence the reviewer needs: Playwright screenshots captured from the prototypes (browsers installed under S0-008).
  **Refined by the S0 retrospective (PD-005):** creative-reviewer captures the review-evidence screenshots itself into
  `evidence/screenshots/S1-0nn/` from the `artifact_version` under review, with
  `npx -y playwright@1.66.0 screenshot --viewport-size="<w>,<h>" -b <browser> <url> <file>` (no project install; pinned to
  1.66.0 on 2026-12-18 because `@1.66` resolved to 1.66.1, whose browser build is not installed, DEF-S1-006-06). Designers
  may keep working captures in `design/prototypes/<prototype>/screenshots/`; those are not review evidence. Prototypes
  that use ES modules ship a dependency-free `serve.mjs` (`node:http`, `127.0.0.1`) because `file://` blocks module
  scripts and Python is not installed; vendored libraries carry version, source URL and licence in the README. The motion
  prototype selects tier and reduced motion by URL query (`?tier=1..4&reduced=1`) because the CLI has no reduced-motion
  flag.
- Designer handoff self-check (S0 retrospective P-02): before returning, each designer lists every acceptance criterion
  with the file and line/section that satisfies it, and runs any mechanical count the AC implies (assets vs licence rows,
  contrast pairs, viewports captured). A handoff without this map is returned unreviewed.
  Measurements in S1-006 are labelled "desktop emulation" and never presented as device results.
- Rejection routing: defects go back to the owning lane with ids `DEF-S1-0nn-nn`. A REJECTED S1-002 or S1-003 delays
  S1-004 and so the whole sprint. Escalate after attempt 2 if the score gap exceeds 10 points.

## 5. User approvals in S1
- **None required.** S1 needs no account, purchase, deployment or brand fact (wordmark and brand facts stay
  `PLACEHOLDER — owner to supply`).
- **Optional owner input (not a gate):** the orchestrator may show the owner the three directions and the recommendation
  before S1-004. If the owner states a preference, ADR-0016 records it. Creative approval remains the gate.

## 6. Exit criteria
1. S1-001 … S1-010 are `done`, and `node scripts/validate-gates.mjs --sprint S1` passes.
2. Each design/motion task has an APPROVED review (≥ 90, no open critical/high defect) bound to its current
   `artifact_version`.
3. ADR-0016 and ADR-0017 are accepted. The ADR-0017 budgets are all ≤ MOTION-STANDARDS §3 / ADR-0014.
4. `design/HANDOFF-S1.md` lists every approved artifact version that S2 builds from.
5. Checkpoint commit recorded; retrospective `planning/retrospectives/S1-retrospective.md` written by product-planner.

## 7. Demo script (run by the orchestrator in S1-010 and recorded)
1. Open `design/prototypes/ui-home/` at 390×844 and show the first viewport: a real photograph and the Contact button,
   with no scrolling.
2. Open the Contact sheet; count the taps to WhatsApp, Call, Form and Email (each ≤ 2); press Escape; show focus returning.
3. Resize to 1440 px and show the desktop enhancement.
4. Open `design/prototypes/motion-signature/`; switch Tier 1 → 2 → 3 → 4 with the FPS readout visible; toggle reduced
   motion (Tier 4); disable WebGL and show the Tier 4 still.
5. Show the S1-006 measurement table (frame time per tier, prototype JS gzip with and without GSAP, disposal cycle result),
   labelled emulation.
6. Show `tokens.json`, the contrast table and the ADR-0017 enum mapping.

## 8. Risks watched this sprint
R-002 (Tier 2 frame rate), R-030 (motion accessibility), R-031 (budgets: prototype pre-signals), R-040 (enum names),
R-029 (demo licences), R-037 (placeholder labelling), R-007 (GSAP licence: S1-005 states whether GSAP is needed).

## 9. Hand-off to S2
S2 starts with S2-001 (scaffold; no design dependency) immediately. Design-dependent builds (S2-003, S2-004, S2-009,
S2-010 onward) start only from the approved versions in HANDOFF-S1. S2-014 and S2-015 (S3 designs) begin as soon as
S1-007 and S1-008 are approved.
