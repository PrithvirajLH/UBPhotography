# Studio Status

_Written from `planning/tasks.json` and the review and gate records it cites. Task counts are not quality claims._
Updated: 2026-12-31 by the orchestrator. This is the hand-over checkpoint before the project moves to the owner's device (option B, 2026-12-30).

- **Phase:** sprint_active. **Current sprint: S2** (Foundation & cinematic homepage slice).
- **S0:** closed (8/8). **S1:** closed (10/10).
- **Backlog:** 118 tasks, 40 done.
- **Release:** `not_ready`. Nothing is deployed, and no accounts or purchases have been made.
- **Main checks at hand-over (`00ed874`):**
  - lint: 0 errors
  - type check: 0 errors
  - build: exit 0, budgets PASS
  - tests: vitest 1268/1268
  - `validate-studio`: 0 errors
  - `validate-gates`: PASS

## S2: 22 done, 1 in review, 2 ready, 7 backlog

**Done.** Every task below passes `validate-gates --task`. The Gate column shows the last verdict.

| Task | What | Gate @ version | Record |
|---|---|---|---|
| S2-001 | Scaffold | QA PASS @ `7d57e13` | `evidence/qa/QA-S2-001-02.json` |
| S2-002 | Performance budget script | QA PASS @ `c32029e` | `evidence/tests/QA-S2-002-01.json` |
| S2-004 | Section registry core | QA PASS @ `ef99b25` | `evidence/tests/QA-S2-004-01.json` |
| S2-005 | Sanitisation library | QA PASS (attempt 2) @ `679b747` | `evidence/tests/QA-S2-005-02.json` |
| S2-006 | Seed media pipeline + `<Picture>` | QA PASS @ `c32029e` | `evidence/tests/QA-S2-006-01.json` |
| S2-007 | Static seed adapter + PLACEHOLDER seed content | QA PASS (attempt 2) @ `b3fc285` | `evidence/tests/QA-S2-007-02.json` |
| S2-008 | Security headers, CSP, secrets guard | QA PASS (attempt 2) @ `dab3b84` | `evidence/tests/QA-S2-008-02.json` |
| S2-013 | QA harness | QA self-test + clean checkout | `evidence/tests/QA-S2-013-01.json` |
| S2-014 | S3 page designs | creative 94.7 @ `ee1437d` | `evidence/reviews/REV-S2-014-02.json` |
| S2-015 | S3 motion specs | creative 92.9 @ `67ddcb4` | — |
| S2-018 | Motion spec v4 / prototype v3 | creative 94.1 @ `a6ae2b2` | `evidence/reviews/REV-S2-018-02.json` |
| S2-019 | ui-home v1.1 | creative 96.3 @ `091ed4d` | — |
| S2-020 | ds-v1.2 patch | creative 90.6 @ `09668b2` | `evidence/reviews/REV-S2-020-01.json` |
| S2-021 | Registry delegates to sanitisation | QA PASS @ `98f8322` | `evidence/tests/QA-S2-021-01.json` |
| S2-022 | ds-v1.3 / ui-home v1.3 | creative 92.9 @ `548c1c4` | `evidence/reviews/REV-S2-022-01.json` |
| S2-023 | Motion amendment (pill in nav slot) | creative 94.1 @ `1e56ddc` | `evidence/reviews/REV-S2-023-01.json` |
| S2-024 | ds-v1.4 patch | creative 94.1 @ `25ffa39` | `evidence/reviews/REV-S2-024-01.json` |
| S2-025 | Foundation QA follow-ups | QA PASS @ `c54554e` | `evidence/tests/QA-S2-025-01.json` |
| S2-026 | Viewer film playing state + page fixes | creative 91.8 @ `8e5a88a` | `evidence/reviews/REV-S2-026-01.json` |
| S2-027 | Motion text patch v3.1 | creative 95.3 @ `5828b4a` | `evidence/reviews/REV-S2-027-01.json` |
| S2-028 | Email/URL parity, legal literals | QA PASS @ `8084a3d` | `evidence/tests/QA-S2-028-01.json` |
| S2-030 | Budget script CSS url() follow-ups | QA PASS @ `b0f2ef2` | `evidence/tests/QA-S2-030-01.json` |

**In review: S2-003** (token pipeline and fonts).
- QA attempt 1 failed 21/22 at `14b9f2a` (DEF-S2-003-02: the motion tier-4 rules missed `<html>`).
- The rework was merged at `00ed874`.
- **Next step:** QA attempt 2 at `00ed874`.
- The new test `tests/unit/tokens/motion-root.test.ts` launches Chromium through playwright-core. On a fresh machine, run `npx playwright install chromium` first, with the owner's consent.

**Ready:**
- S2-009: motion runtime (fullstack-builder).
- S2-029: motion keydown CR (motion-designer). It owns design/motion/portfolio.md, and the MOTION_COMMIT is currently `5828b4a`.

**Backlog:**
- S2-010: shell. Needs S2-003, and DEF-S2-003-01 must be fixed first.
- S2-011: homepage.
- S2-012: signature tiers 1–3.
- S2-016: owner device check.
- S2-017: integration.
- S2-031: lint hardening, S3.
- S2-032: baseline move, if needed.

## Open medium defects (no critical or high open)
- **DEF-S2-003-01:** check-budgets counts the url-less fallback `@font-face` blocks as font families. It must land before or with S2-010, otherwise the build fails once `global.css` is on a page.
- **DEF-S2-003-02:** fixed in `16e8d18` and awaiting QA verification.
- **DEF-S2-026-01:** the viewer credit row is clipped at 568×320 by a 2-line caption cue. Fix before S3-011.

29 defects are open in total; the rest are low. Their routing is in `tasks.json` (`carried_to`) and in `.studio/state.json` `next_actions`.

## Owner decisions and inputs (none blocking right now)
- Install Node 26.15.0 on the new device. `package.json` requires ≥ 22.23.4.
- Review the claim-like placeholder copy before launch (DEF-S2-007-03). Examples: "WhatsApp is usually quickest" and the services list.
- Real brand facts B1–B26 (contact details, portrait, categories) are needed before S4.
- S3 spikes need your explicit approval to create the free Cloudflare, Neon and Mux accounts and to deploy the spike. Nothing will be created without it.
- Still open from earlier: S2-016 device check, OD-001 override, PD-015 chapter bar height, stone/neel palette.

## Resume on the new device
1. `git pull`, then `npm ci`, then `npm run build`.
2. Start Claude Code in the repo and run `/studio-resume`.
3. First actions:
   - S2-003 QA attempt 2.
   - The planner routes the open items listed in `next_actions`.
   - Then S2-009, S2-029, and the DEF-S2-003-01 fix ahead of S2-010.
