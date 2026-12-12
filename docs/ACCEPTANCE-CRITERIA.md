# Acceptance Criteria

## 1. Writing criteria (planner)
Each criterion is observable and testable: *Given / When / Then* or a measurable threshold, with the evidence type that
proves it (screenshot, test case, Lighthouse report, review score). Vague words ("nice", "fast", "intuitive") must be
replaced by measurable statements.

## 2. Global criteria (apply to every user-facing task unless the task explicitly excludes one with reason)
| ID | Criterion | Evidence |
|---|---|---|
| G-01 | No horizontal scroll or clipped content at 320, 360, 375, 390, 414, 768, 1024, 1440, 1920 px | QA screenshots |
| G-02 | All functionality operable by touch and keyboard; no hover-only features | QA cases |
| G-03 | axe-core: 0 serious/critical violations; visible focus; logical order | QA a11y report |
| G-04 | `prefers-reduced-motion` respected; Tier 4 fallback renders complete content | QA cases + review |
| G-05 | Works with WebGL unavailable (photos, navigation, contact intact) | QA case |
| G-06 | Lighthouse mobile Performance ≥ 90, Accessibility ≥ 95 on the page(s) in scope (lab) | Lighthouse JSON |
| G-07 | LCP ≤ 2.5 s, CLS ≤ 0.1 (lab); INP reported only from field data | Lighthouse JSON |
| G-08 | Chromium, Firefox, WebKit pass the task's e2e cases (or documented as unsupported on this OS) | QA report |
| G-09 | Creative review APPROVED, score ≥ 90, no open critical/high defects (visual tasks) | Review record |
| G-10 | No placeholder presented as real fact; placeholders visibly labelled | Review + QA |
| G-11 | No secrets committed; no new dependency without licence recorded | Build handoff + QA scan |
| G-12 | Contact (WhatsApp, phone, email or form) reachable in ≤ 2 taps from the page on mobile | QA case |

## 3. Admin-specific global criteria
| ID | Criterion |
|---|---|
| A-01 | Every mutation rejected server-side for anonymous and unauthorised users (tested via direct requests) |
| A-02 | Drafts/unpublished content return 404/401 publicly and are not cached publicly |
| A-03 | Loading, empty, error and success states implemented per design |
| A-04 | Reordering possible with drag and with keyboard-accessible controls |
| A-05 | Destructive actions require confirmation and are reversible or blocked when content is in use |

## 4. Sprint exit criteria
- Every mandatory task in the sprint is `done` and passes `node scripts/validate-gates.mjs --sprint <id>`.
- Integrated build passes tests; regression QA PASS on the sprint's integrated commit.
- Checkpoint commit recorded; retrospective written.

## 5. Release criteria
- All mandatory sprints closed; `node scripts/validate-gates.mjs --release` passes.
- No open critical/high defects anywhere.
- Owner acceptance list in `ADMIN-REQUIREMENTS.md` §7 passes in QA.
- Explicit user approval recorded before any deployment.
