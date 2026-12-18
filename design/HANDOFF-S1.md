# HANDOFF-S1 — approved design versions that S2 builds from

Sprint S1 (design and motion foundations), task S1-010. Compiled by the orchestrator on 2026-12-18.
S2 build tasks may start **only from the versions listed here**. Any change to a listed path needs a new creative
review bound to its new version. `node scripts/validate-gates.mjs --task <id>` passes for every row.

## 1. Approved artifacts

| Area | Paths | Approved version | Review (verdict, score) | Task |
|---|---|---|---|---|
| Licensed demo assets + licence log | `design/prototypes/_shared/` (`LICENCES.md`, 30 CC0 photos) | `13a6633` | orchestrator count/licence check (30/30 rows, 5/5 CC0 spot-check via Commons API) | S1-001 |
| Visual research + three directions (D1 Salon selected) | `design/ui/research.md`, `design/ui/directions/`, `design/prototypes/ui-directions/` | `cf6d43a` | `evidence/reviews/REV-S1-002-01.json` (APPROVED 90.0) | S1-002 |
| Motion research + three concepts (C "The Easel" selected, A fallback) | `design/motion/research.md`, `design/motion/concepts.md` | `8ed9a9e` | `evidence/reviews/REV-S1-003-03.json` (APPROVED 94.1) | S1-003 |
| ADR-0016: D1 Salon + Concept C | `planning/DECISIONS.md` ADR-0016 | `8191b7a` | ADR checklist (planner) | S1-004 |
| Signature motion spec, tiers, budgets, tokens, variants | `design/motion/signature-spec.md`, `tiers.md`, `budgets.md`, `motion-tokens.md`, `variants.md` | `bff462f` (spec v2) | `evidence/reviews/REV-S1-005-02.json` (APPROVED 95.3) | S1-005 |
| Signature motion prototype, Tiers 1–4 + reduced | `design/prototypes/motion-signature/` (measurements in its `README.md` §3, `results/`) | `da1e8eb` | `evidence/reviews/REV-S1-006-01.json` (APPROVED 90.6) | S1-006 |
| Design system ds-v1 (superseded by ds-v1.1 below) | `design/design-system/` | `030c7ff` | `evidence/reviews/REV-S1-007-01.json` (APPROVED 93.8) | S1-007 |
| **Design system ds-v1.1 (current)** — `tokens.json` (360 tokens), `tokens.md`, 20 component specs, `tools/check-tokens.mjs` | `design/design-system/` | `3a2b7a7` | `evidence/reviews/REV-S1-008-01.json` (ds-v1.1 APPROVED) | S1-008 |
| Homepage + global shell (390 first), 7 section specs, prototype ui-home-v1 | `design/ui/pages/home/`, `design/ui/shell/`, `design/ui/sections/`, `design/prototypes/ui-home/` | `3a2b7a7` | `evidence/reviews/REV-S1-008-01.json` (APPROVED 92.5) | S1-008 |
| ADR-0017: motion budgets + registry enum binding; Amendment 1 (raw WebGL2, 40 KB gate, `mobileT2Route` unset, binding §8.3 flash reading) | `planning/DECISIONS.md` ADR-0017 (+ Amendment 1), PD-006..PD-008 | `dac1255`; amendment `d3431c4` | ADR checklist (planner); builder concurrence pending in S2-009 | S1-009 |

## 2. Binding decisions S2 must respect
- Renderer: raw WebGL2 for Tiers 1/2 (`three` not installed); ≤ 40 KB gzip gate; three.js fallback only on evidence
  (ADR-0017 Amendment 1 E1–E4).
- Enum mapping: `transition.shutter` → `entrance.hang`, `concept.s1` → `easel`, `surface.paper` → `surface.wall`
  (ADR-0017 table).
- Registry: `overlay` removed from teaser.link layout and caption_display, with upcasters (PD-008); project
  `catalogue_no` read-only, first-publish order (PD-007).
- Flash counting: per field position, increases/decreases separately; ≤ 2 per window; literal count also reported
  (ADR-0017 Amendment 1 part G).

## 3. Open defects carried into S2 (must land before the dependent build task)
- **S2-018** (motion spec v3 + prototype fixes, creative re-review) — before S2-009/S2-012:
  DEF-S1-006-01/02/03 (medium), DEF-S1-006-04..07 (low), DEF-S1-005-08 (low).
- **S2-019** (homepage design patch, creative re-review) — before S2-011:
  DEF-S1-008-01 (medium, teaser heading order), DEF-S1-008-02..05 (low).
- DEF-S1-003-17/18 (low) remain open as recorded in `planning/tasks.json`.

## 4. Sprint demo (S1-plan §7) — executed 2026-12-18
Run headless (Playwright Chromium) against the committed prototypes; log and captures in `evidence/demo/S1-010/`
(`demo-log.txt`, `demo-script.mjs`, 8 PNGs).

1. **ui-home at 390 and 1440:** no horizontal overflow at either width; Contact visible in the first viewport
   (390: y 57, 44 px tall; 1440: y 47, 44 px); one real photo in the first viewport; PLACEHOLDER tags present (34).
2. **Contact sheet:** opened with 1 tap; focus moved to Close; channels in order WhatsApp, Call, Send an inquiry,
   Email — each reached with a 2nd tap, all inside the viewport at 390. Escape closed it and focus returned to Contact.
3. **motion-signature Tier 1 → 4 and reduced motion:** `?tier=1` and `?tier=2` render the WebGL canvas; `?tier=3`
   uses the DOM/CSS path; `?tier=4` and `?reduced=1` resolve to Tier 4 (no canvas, instant swap).
4. **FPS readout and measurement table:** live HUD after one Next transition — T1 median 16.7 ms (60 FPS), p95 42.5 ms;
   T2 16.7 / 16.8 ms; T3 16.7 / 16.7 ms (desktop emulation, not a device). Measurement tables:
   `design/prototypes/motion-signature/README.md` §3.1–3.11.
5. **tokens.json and enum mapping:** `design/design-system/tokens.json` meta.version `ds-v1.1`, 360 tokens;
   enum mapping table in `planning/DECISIONS.md` ADR-0017 (lines ~1363–1365).

## 5. Not covered by S1
No production code exists yet (S2 is the first build sprint). All frame-time figures are desktop emulation; physical
device confirmation is scheduled in S2-016. Brand facts, real contact details and testimonials remain placeholders.
