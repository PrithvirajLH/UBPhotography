# Sprint S2 — Foundation & cinematic homepage slice: plan

- **Status:** planned. The orchestrator activates S2 after closing S1 (S1 retrospective §7). · **Planner:** product-planner ·
  **Written:** 2026-12-18 · **Repository state at writing:** `6824a70` (no `package.json` and no application code yet)
- **Goal:** The first runnable product increment. An Astro 7 project on the Cloudflare adapter (ADR-0002, ADR-0003,
  ADR-0012, ADR-0013) with the toolchain, QA harness, build-failing budgets, token pipeline, section registry,
  sanitisation library and security headers. On it, the cinematic homepage vertical slice renders from the static seed
  adapter across motion Tiers 1–4, built from the approved S1 designs as patched by S2-018/S2-019. In parallel, the S3
  page and motion designs (dual-track, PD-001).
- **Increment (runnable, reviewable):** `npm ci && npm run build && npm run preview` serves the homepage locally:
  JavaScript-free HTML with a real (licensed) photograph as the LCP element, the shell and Contact sheet, six home
  sections, and the Easel signature on the raw WebGL2 renderer (Tiers 1/2), the DOM path (Tier 3) and the still (Tier 4).
  Independently QA-tested on one integrated commit (S2-017). No deployment and no account.
- **Binding inputs:** `design/HANDOFF-S1.md` (approved versions), ADR-0002 … ADR-0015, ADR-0016, ADR-0017 + Amendment 1
  (raw WebGL2, ≤ 40 KB gate, `mobileT2Route` unset, part G flash reading), PD-005 … PD-009, UD-001 (390 px first),
  UD-002 D1–D11, UD-004, UD-005, QUALITY-STANDARDS G-01 … G-12, MOTION-STANDARDS, content model (`S0-content-model.md`,
  including §3.4 `catalogue_no` and §14). **Amended 2026-12-18** by the S2-001 deviation decisions: ADR-0018 (adapter 15
  toolchain, `.cloudflare/output/v1/`), ADR-0002 Amendment 1 (licences), PD-010 … PD-013, new task S2-020 (§12).

## 1. Scope
In scope: S2-001 … S2-020 (20 tasks, all mandatory; 1 user task). Out of scope: deployment, any Cloudflare/Neon/Mux/R2
account, preview URLs (S3-003), the inquiry form (S4-008), the Neon adapter (S6-006), page designs beyond S3 (S3-013
onward), admin anything.

## 2. Tasks and order (authoritative text in `planning/tasks.json`)

| Wave | ID | Title (short) | Agent | Depends on | Approvals | Status now |
|---|---|---|---|---|---|---|
| 0 | **S2-001** | Scaffold: Astro 7 + Cloudflare adapter, toolchain, lint, tests, QA devDependencies, PD-009 extension points | fullstack-builder | S0-004, S0-008 (done) | qa | **ready** |
| 0 | **S2-018** | Motion spec v3 + Easel prototype v2 (DEF-S1-005-08, DEF-S1-006-01…07) | motion-designer | S1-006, S1-008 (done) | creative | **ready** |
| 0 | **S2-019** | Homepage design patch ui-home v1.1 (DEF-S1-008-01…05) | ui-ux-designer | S1-008 (done) | creative | **ready** |
| 0 | **S2-015** | S3 motion specs (gallery, viewer, film facade, chips, slideshow) | motion-designer | S1-005, S1-006 (done) | creative | **ready** |
| 1 | S2-013 | Independent QA harness (Playwright projects, axe, Lighthouse on compressed responses) | qa-performance | S2-001, S0-008 | — | backlog |
| 1 | S2-004 | Section registry core (24 types, upcasters, PD-007, PD-008) | fullstack-builder | S2-001, S1-009 | qa | backlog |
| 1 | S2-002 | Budget script (build-failing, per-route) | fullstack-builder | S2-001 | qa | backlog |
| 1 | S2-006 | Seed media pipeline (sharp) + `<Picture>`; real-photo budget validation | fullstack-builder | S2-001, S1-001 | qa | backlog |
| 1 | S2-014 | S3 page designs (dual-track) | ui-ux-designer | S1-007, S1-008, **S2-019** | creative | backlog |
| 2 | S2-003 | Token pipeline + hard-coded value lint + fonts | fullstack-builder | S2-001, S1-007, S1-010, **S2-002** | qa | backlog |
| 2 | S2-005 | Sanitisation library | fullstack-builder | S2-001 | qa | backlog |
| 2 | S2-007 | Static seed adapter → LiveSnapshot, PLACEHOLDER rules | fullstack-builder | S2-004, S2-005, S2-006 | qa | backlog |
| 2 | S2-009 | Motion runtime, GPU registry, lazy loader; motion budget ± GSAP; Amendment 1 concurrence | fullstack-builder | S2-002, S1-006, S1-009, S2-018, **S2-020** | qa | backlog |
| 2 | S2-008 | Security headers, hash CSP, secrets guard | fullstack-builder | S2-001 | qa | backlog |
| 3 | S2-010 | Global shell + Contact sheet | fullstack-builder | S2-003, S2-007, S1-008, **S2-019** | qa, creative | backlog |
| 4 | S2-011 | Homepage sections (Tier 4 path first) | fullstack-builder | S2-010, S2-006, S2-004, S2-019, **S2-020** | qa, creative | backlog |
| 5 | S2-012 | Signature Tiers 1–3 on the homepage | fullstack-builder | S2-009, S2-011, S2-018, **S2-020** | qa, creative | backlog |
| 2 | S2-020 | Design-system + section-spec patch: ds wording, section motion lists, teaser padding, viewer.md DA-3/4/6, signature.experience v4, token republish, check-tokens baseline (PD-012, PD-014) | ui-ux-designer | S2-018, S2-019 | creative | backlog |
| 6 | S2-017 | S2 integration: regression + demo | qa-performance | S2-002, 003, 005, 007, 008, 010, 011, 012, 013, **020** | qa | backlog |
| 7 | S2-016 | **User task:** owner device check #1 | user | S2-017 | user | backlog |

Bold dependencies were added by this plan (see §10). Ready now: **S2-001, S2-015, S2-018, S2-019**; every other S2 task has
at least one dependency that is not done.

**Critical path inside S2 (by effort):** S2-001 → S2-004 (L) → S2-007 → S2-010 → S2-011 → S2-012 (XL) → S2-017 → S2-016.
By task count the S2-001 → S2-002 → S2-003 → S2-010 chain is equally long, so S2-002 and S2-003 have little slack too. The
project-wide critical path stays 43 tasks (`DEPENDENCIES.md`). **Off-path but gated:** S2-018 → S2-009 → S2-012. S2-018 has
a creative gate (up to 4 attempts). If it is not done by the time S2-011 is done, it becomes the path to S2-012, so it is
started first in the motion lane.

## 3. Parallel lanes and owned paths

Up to **three builder worktrees** run at once (CLAUDE.md: `isolation: worktree`), plus one QA lane and two design lanes.
Lane ownership is the union of each task's `owned_paths` in `tasks.json`. Every brief carries those paths as
`owned_paths` and the other lanes' paths as `do_not_touch`. The shared root files follow **PD-009**.

| Lane | Agent | Tasks in order | owned_paths (union; per-task detail in tasks.json) |
|---|---|---|---|
| **B0 scaffold** (alone, first) | fullstack-builder | S2-001 | `package.json`, `package-lock.json`, `astro.config.mjs`, `cloudflare.config.ts` (ADR-0018; `wrangler.jsonc` not created), `tsconfig.json`, `.node-version`, `.env.example`, `eslint.config.mjs`, `config/eslint/`, `vitest.config.ts`, `playwright.config.ts`, `src/pages/index.astro` (placeholder), `src/layouts/`, `scripts/check-licences.mjs`, `scripts/prebuild.mjs`, `tests/unit/` (setup only), `tests/integration/` (smoke only), `docs/technical/{dev-workflow,licences,env-vars}.md` |
| **B1 contracts → home** (critical) | fullstack-builder | S2-004 → S2-007 → S2-010 → S2-011 → S2-012 | S2-004 `src/sections/definitions/`, `src/sections/upcasters/`, `src/sections/index.ts`, `src/lib/content/types.ts`, `tests/unit/sections/` · S2-007 `src/content/`, `src/lib/data/static/`, `src/lib/data/types.ts`, `tests/unit/seed/` · S2-010 `src/layouts/Base.astro`, `src/components/shell/`, `src/scripts-client/contact-sheet.ts`, `tests/unit/shell/` · S2-011 `src/sections/renderers/{hero-cinematic,signature-experience,featured-work,collections-strip,teaser-link,contact-cta}.astro`, `src/pages/index.astro`, `src/scripts-client/carousel.ts`, `src/sections/rules/featured-no-repeat.ts`, `tests/unit/featured-work/` (PD-011) · S2-012 `src/motion/scene/`, `src/motion/shaders/`, `src/motion/tier3/`, `tests/unit/motion/scene/`, `src/sections/renderers/signature-experience.astro` (motion mount only) |
| **B2 budgets → tokens → motion runtime** | fullstack-builder | S2-002 → S2-003 → S2-009 | S2-002 `scripts/check-budgets.mjs`, `tests/unit/check-budgets/` · S2-003 `scripts/build-tokens.mjs`, `src/styles/`, `src/assets/fonts/`, `public/fonts/`, `tests/unit/tokens/`, `config/eslint/tokens.mjs` · S2-009 `src/motion/{tier-controller,gpu-registry,loader,animate}.ts`, `src/scripts-client/tier-bootstrap.ts`, `tests/unit/motion/` (excluding `scene/`), `docs/technical/motion-budget.md`, `docs/technical/S0-adr-concurrence.md` (dated note only) |
| **B3 media → sanitise → headers** | fullstack-builder | S2-006 → S2-005 → S2-008 | S2-006 `scripts/process-seed-media.mjs`, `src/components/Picture.astro`, `src/lib/media/`, `public/media-seed/`, `tests/unit/media/`, `docs/technical/budget-validation.md` · S2-005 `src/lib/richtext/`, `src/lib/security/sanitise/`, `tests/unit/sanitise/`, `config/eslint/security.mjs` · S2-008 `src/lib/security/headers.ts`, `public/_headers`, `scripts/build-headers.mjs`, `tests/integration/security/`, `docs/technical/security-headers.md`, `astro.config.mjs` (CSP section + adapter `session`/`imageService`), `cloudflare.config.ts` (PD-010) |
| **Q QA** | qa-performance | S2-013, then the QA gate of each build task as it lands, then S2-017 | `tests/qa/`, `evidence/tests/`, `evidence/performance/`, `evidence/screenshots/` (S2-017) |
| **M motion design** | motion-designer | S2-018 → S2-015 (S2-015 may run as a second instance in parallel; paths are disjoint) | S2-018 `design/motion/signature-spec.md`, `design/motion/budgets.md`, `design/prototypes/motion-signature/` · S2-015 `design/motion/portfolio.md` |
| **U UI design** | ui-ux-designer | S2-019 → S2-014; S2-020 after S2-018 is approved (a second instance may run it in parallel with S2-014; paths disjoint) | S2-019 `design/ui/sections/{teaser.link,featured.work,README}.md`, `design/ui/shell/{a11y-map,README}.md`, `design/ui/pages/home/README.md`, `design/design-system/tokens.md`, `design/prototypes/ui-home/` · S2-014 `design/ui/pages/{work,collection,project,films}/`, `design/ui/sections/<type>.md` for the 9 S3 types, additive rows in `design/ui/sections/README.md`, `design/prototypes/ui-portfolio/` · S2-020 `design/design-system/components/{skip-link,matted-print}.md`, `design/design-system/tools/check-tokens.mjs` |
| **Gate** | creative-reviewer | reviews of S2-018, S2-019, S2-015, S2-014, S2-020, S2-010, S2-011, S2-012 | `evidence/reviews/**`, `evidence/screenshots/S2-0nn/**` |
| **Records** | product-planner | ADR-0005 / ADR-0017 part D note after S2-009; re-plans | `planning/**` |

**Why these lanes are safe.**
- The lanes start only after S2-001 is done and QA-passed, so the extension points exist (PD-009).
- Within a wave, no two tasks share a file. The only nested paths are serial within one lane, or across lanes with a
  dependency between them: `tests/unit/motion/` (S2-009) ⊃ `scene/` (S2-012, after S2-009); `src/layouts/` (S2-001) ⊃
  `Base.astro` (S2-010, after S2-001); `src/pages/index.astro` (S2-001 placeholder, then S2-011);
  `signature-experience.astro` (S2-011, then S2-012 mount only); `design/ui/sections/README.md` (S2-019, then S2-014).
- **Cross-lane joins:** S2-007 waits for S2-005 and S2-006 (B3). S2-010 waits for S2-003 (B2) and S2-019 (U). S2-012
  waits for S2-009 (B2) and S2-018 (M). The orchestrator merges each completed task into `main`, and dependent lanes then
  merge `main` into their worktree before starting the next task. No rebase of published history.
- **Wiring rule:** S2-009 does not edit layouts, pages or renderers. S2-012 wires the tier bootstrap into the
  signature-experience renderer. So S2-009 can run in B2 at the same time as S2-010/S2-011 in B1.
- **Dependency changes (PD-009):** at most one in-flight worktree may change `package.json` dependencies,
  `package-lock.json` or `docs/technical/licences.md`. It merges first.
- **Single writer for `planning/tasks.json`** (S1 retrospective P-15): the planner is not invoked while the orchestrator
  holds uncommitted status edits.

**Merge order recommendation (critical lane first):** S2-001 → {S2-004, S2-002, S2-006 in completion order} → S2-005 →
S2-003 → S2-007 → S2-008 → S2-010 → S2-009 → S2-011 → S2-012 → S2-017. QA tests each task at its own commit and S2-017
re-tests everything on the integrated commit.

## 4. Gates
- **QA (qa-performance)** on every implementation task (S2-001 … S2-012) against a commit hash; G-01 … G-12 where the
  task's ACs list them; lab and emulation labelled; TBT never reported as INP. QA gates use the S2-013 harness once it
  exists; before then (S2-001, and S2-002/004/006 if they land first) QA runs the task's own required tests plus a
  Playwright smoke with the project-local 1.66.0.
- **Creative (creative-reviewer, ≥ 90, no open critical/high, bound to `artifact_version`)** on S2-018, S2-019, S2-015,
  S2-014 (designs) and S2-010, S2-011, S2-012 (implemented visuals; 390 px reviewed first, UD-001). The reviewer captures
  review evidence into `evidence/screenshots/S2-0nn/` from the version under review. For prototypes it uses
  `npx -y playwright@1.66.0 …`; for the built site, the project-local `npx playwright` (S1 retrospective P-08).
- **Max 4 attempts per gate.** Escalate after attempt 2 if the score gap exceeds 10 points (as in S1). A near-threshold
  approval (< 92) that carries a medium defect triggers a planner check for a follow-up task (P-16).
- **Handoffs** carry the `ac_map` (S0 retrospective P-02). Builder handoffs also list the commands run with their exit
  codes, `npm ls --depth=0` changes, new licence rows, and any PD-009 file touched.
- **Numbers reviewers must check** ship with a script or worked calculation (P-14): S2-018 `results/*`; S2-006
  `docs/technical/budget-validation.md`; S2-009 `docs/technical/motion-budget.md`.

## 5. Decisions, purchases, accounts and installs (flags)

| Task | Flag | What is needed | When it blocks | Default / fallback |
|---|---|---|---|---|
| **S2-016** | **User task (owner)** | The owner checks the homepage on their own mid-range Android phone and an iPhone, following a 10-step checklist. The orchestrator serves the build on the local network: the preview is bound to a LAN address, which **may need a Windows Defender Firewall inbound rule**. That is a system change, made only with the owner's explicit consent at the time and removed afterwards. No deployment and no account. Relates to the open owner question "Wi-Fi viewing servers for phone?" (`state.next_actions`). | After S2-017 passes. It is the last S2 task. | PD-004: if the owner declines or is unavailable, the record says "not performed", R-006 stays open, and S2 can still close. Ask early (at S2 start) so the answer is ready. |
| S2-006 | Possible **user decision** (budget exception) | If any of the 3 `budget-test` photos exceeds 100 KB as an 828 w AVIF at the chosen quality, the measured size goes to the user as a budget exception. The builder may not relax the budget (QUALITY-STANDARDS; ADR-0014). | S2-011's LCP AC, only if the exception occurs | Pick another licensed hero, or keep the budget and lower quality within the creative bar. Never a silent relaxation. |
| S2-007 | **Open owner question, default applies** | UD-005 interpretation: placeholder testimonials appear in the S1-008 designs, but the public seed keeps `testimonials` hidden with zero items (UD-002 D9). If the owner wants labelled placeholder testimonials visible in the runnable S2–S4 builds, that is a new user decision. | Never: the default is the current AC | Hidden, zero items (current S2-007 AC) |
| S2-004 / S2-003 | **Open owner question, default applies** | Keep the `salon.stone` palette option and the `neel` accent? (`state.next_actions` question 1) | Never: ADR-0017 part F binds both as approved | Keep both. Removing them later is an enum tightening with an upcaster (R-039 pattern). |
| S2-001 | **Network (npm registry)**; project-local installs only | `npm install` from the public npm registry. Expected packages (exact versions chosen and licence-checked by the builder per ADR-0002/0003/0011): `astro` 7.x, `@astrojs/cloudflare` 15, `cf` (replaces wrangler per ADR-0018; `workerd` arrives as an npm dependency of the adapter tooling), `typescript`, ESLint 10 + `typescript-eslint` + `eslint-plugin-astro` + `eslint-plugin-jsx-a11y-x`, `vitest`, `zod`, `sharp` (pulls the `@img/sharp-win32-x64` prebuilt as an npm optional dependency), one EXIF reader for tests, and the S0-008(b) user-approved QA packages `@playwright/test` 1.66.0, `@axe-core/playwright` + `axe-core` 4.14.1, `lighthouse` 13.8.0, `@lhci/cli` 0.17.0. **No global install, no browser download** (the Playwright packages do not fetch browsers on install; the S0-008 builds are reused), **no `cf login` / `wrangler login`**. | — | Persistent registry failure → blocker for the user (R-054). Never `--legacy-peer-deps` (C-0002-3) or another registry. |
| S2-003 | No network | Fonts are already vendored and subset (`design/prototypes/ui-directions/assets/fonts/`, tokens.md §4). They are copied, so no subsetting tool and no Python is needed. A font-metrics devDependency for the fallback overrides is optional and is a serialized dependency change (PD-009). | — | — |
| S2-008 / S2-001 | Web reading only | The builder verifies the Astro 7 CSP config key (A21, unverified) and the Workers Builds default Node version from documentation pages (cite URL + access date). This needs no install and no account. | — | If unreachable: "not reachable on <date>" (P-13). S2-008 falls back to hash CSP via the shared header table. |
| S2-013 | No new install | Lighthouse launches the S0-008 Playwright Chromium through `CHROME_PATH`. No Chrome download or system Chrome. | — | — |
| all | **Nothing needs an external account, purchase, paid tier or deployment in S2.** | No task is blocked on the user today. | — | — |

## 6. Exit criteria
1. S2-001 … S2-020 are `done` and `node scripts/validate-gates.mjs --sprint S2` passes. S2-016 counts as done with a
   recorded owner outcome, which may be "performed" or "not performed / declined" (PD-004).
2. Every implementation task (S2-001 … S2-012) has a QA PASS bound to its `artifact_version` (commit hash). S2-017 passes
   on one integrated commit, and the S2-001 … S2-012 suites all pass there.
3. S2-010, S2-011, S2-012, S2-014, S2-015, S2-018, S2-019 and S2-020 each have a creative APPROVED review (≥ 90, no open
   critical/high) bound to their current `artifact_version`.
4. On the integrated commit, `npm run budgets` passes every ADR-0014 budget (initial JS ≤ 60 KB gzip, CSS ≤ 30 KB,
   HTML ≤ 40 KB, fonts ≤ 80 KB, home weight at load ≤ 700 KB). The Tier 1/2 chunk is ≤ 40 KB gzip on the raw WebGL2
   path (C-0005-1), with no `three` module in any route graph. Lighthouse mobile preset on the home page shows
   Performance ≥ 90, Accessibility ≥ 95, LCP ≤ 2.5 s and CLS ≤ 0.1 (C-0014-3; lab, compressed responses). The §8.3
   flash count (binding reading) is ≤ 2 per 1000 ms window at every tier.
5. The defects carried into S2 (DEF-S1-005-08, DEF-S1-006-01 … 07, DEF-S1-008-01 … 05) are `verified`, or re-carried
   with a planner decision. No critical or high defect is open.
6. Builder concurrence on ADR-0017 Amendment 1 part E is recorded (S2-009). An OBJECT re-opens part E before S2-012.
   The GSAP outcome (C-0005-2) is recorded, and the planner has written the ADR-0005 / ADR-0017 part D note. Builder
   concurrence on PD-009 is recorded in the S2-001 handoff (recorded 2026-12-18: CONCUR-WITH-CONDITIONS, conditions met by
   PD-010). Builder concurrence on ADR-0018 decisions 2 and 4 is recorded in the S2-008 handoff.
7. The demo (§7) has been executed and recorded on the integrated commit.
8. A checkpoint commit is recorded, and product-planner has written `planning/retrospectives/S2-retrospective.md`.

## 7. Demo script (run by qa-performance in S2-017 and recorded; the orchestrator presents it)
1. From a clean checkout of the integrated commit, run `npm ci && npm run build && npm run preview`. Show exit codes and
   the build log with no `SKIPPED` prebuild step (PD-009).
2. Open `/` at 390×844 with JavaScript disabled. Show the real photograph, the navigation and the Contact link visible in
   the first viewport, and the PLACEHOLDER labels on brand facts.
3. Enable JavaScript and open the Contact sheet. Count the taps to WhatsApp, Call, Form and Email (each ≤ 2, order per
   UD-002 D3). Press Escape and show focus returning to the trigger. Show that the placeholder numbers are non-dialable.
4. Show the debug flag (non-production build) forcing Tier 1, 2, 3 and 4 in turn, with the `__ubPerf` tier reasons
   visible. Toggle OS reduced motion and show Tier 4. Show the pause control on running motion.
5. Disable WebGL and show the Tier 4 still with the photographs, navigation and Contact intact. (The S1 demo did not
   record this step; S1 retrospective §3.8.)
6. Resize to 1440×900 and show the desktop Easel geometry (even mat, gap below the header) and the rail ends that do not
   wrap.
7. Run `npm run budgets` and show the per-route table, including the motion chunk on the raw WebGL2 path.
8. Show the Lighthouse mobile report (lab, compressed responses) and the §8.3 flash-count summary.
9. Show the S2-014 / S2-015 approved S3 designs (prototype at 390 px) as the next sprint's input.

## 8. Notes for specific tasks
- **`docs/technical/S0-adr-concurrence.md` (builder-owned) is updated in S2-009**, not by the planner or the orchestrator.
  S2-009 adds a dated note under C-0005-1 and C-0005-3 recording that ADR-0017 Amendment 1 part E restates them for the
  raw WebGL2 path, with the builder's verdict; the original text stays unchanged (S2-009 AC, `owned_paths`).
- **S2-001** carries the PD-009 extension points, exact pins (P-08) and telemetry-off notes. If any command asks for
  `cf login`, `wrangler login` or a Cloudflare account, the builder stops and reports a blocker.
- **S2-003** copies the vendored fonts into `public/fonts/` (tokens.md §4). Its font AC reads the S2-002 budget output,
  hence the new dependency.
- **S2-009** measures the GSAP-free and GSAP-core variants in the same build (PD-006). The planner then writes the
  ADR-0005 / ADR-0017 part D note. The retained-image memory report uses the S2-018 `budgets.md` v3 bound.
- **S2-010** builds the shell from S1-008 plus the v1.1 patch (footer DRAFT-tag rule, skip link over the demo banner), so
  it depends on S2-019.
- **S2-012** is the largest task (XL) and the main schedule risk (R-002, R-050). If attempt 1 fails QA or creative review
  on more than one AC group (lifecycle, accessibility, parity/geometry), the planner will split the remaining work
  instead of re-running the whole task.
- **S2-014** edits only the 9 S3 section specs and must not touch the home specs that S2-019 approved.
- **S2-016**: ask the owner at S2 start, so the reply is ready when S2-017 passes.

## 9. Risks watched this sprint
R-002 (Tier 2 frame rate), R-006 (no physical devices: S2-016), R-007 (GSAP licence: S2-009 outcome), R-012 (Node 26 peer
ranges: S2-001), R-030 (motion accessibility, flash reading), R-031 (budgets on real assets: S2-002, S2-006, S2-009),
R-037 (placeholders: S2-007, S2-010), R-040 (enum names: S2-004), R-050 (raw WebGL2 plumbing), R-051 (review fixes before
the build: dependency-enforced), and the new R-052 (shared root files), R-053 (tool pinning), R-054 (network installs) and
R-055 (session interruption); added 2026-12-18: R-056 (adapter 15 toolchain, auto-provisioned bindings, output path),
R-057 (npm audit moderates) and R-058 (check-tokens baseline red on HEAD).

## 10. Changes made to `planning/tasks.json` with this plan
- `backlog` → `ready`: S2-001, S2-015. All their dependencies are done.
- Dependencies added: S2-003 += S2-002; S2-010 += S2-019. Graph acyclic; project critical path unchanged at 43 tasks.
- AC, scope and `owned_paths` refinements on S2-001, 002, 003, 005, 006, 008, 009, 010, 011, 012, 013, 014, 016 and 017
  (PD-009, P-08, P-13, the concurrence note, the wiring rule, font paths, the shell v1.1 parts, LAN consent). No status
  other than the two above changed. No evidence, `defects[]` or `artifact_version` changed. No S1 task was touched.

## 11. Hand-off to S3
S3 build tasks start from the S2-017 integrated commit and from the S2-014 / S2-015 approved designs. The S3 platform
spikes (S3-001 … S3-004) need user approvals (UA-1, UA-4, UA-8, UA-6). The orchestrator should ask for them near the end
of S2, so the S3 spike lane does not wait on a reply.

## 12. S2-001 deviation decisions (2026-12-18)
Decisions in `planning/DECISIONS.md` (section "S2-001 deviations"): ADR-0018, ADR-0002 Amendment 1, PD-010 … PD-013.
- **Build output and commands (ADR-0018).** `npm run build` writes `.cloudflare/output/v1/`; client-served files are in
  `.cloudflare/output/v1/workers/default/assets/`. `npm run preview` is `astro preview` on workerd. Every task that reads the
  build reads that path and fails on a missing directory or zero files (S2-002, S2-006, S2-008, S2-013, S2-017). The demo
  (§7 step 1) is unchanged in wording.
- **S2-008** now also owns `cloudflare.config.ts` and the adapter options: `session: false`, `imageService: 'passthrough'`,
  no bindings, and a test that the generated Worker config has no SESSION KV and no IMAGES binding. It verifies the **built**
  `_headers` (security rules + the adapter's `/_astro/*` caching rule).
- **S2-013**: records whether `astro preview` compresses; if not, Lighthouse uses a local compressing static server over the
  build output (C-0011-2 unchanged).
- **S2-006**: a build-output scan proves sharp/libvips never ship (ADR-0002 Amendment 1).
- **S2-007 / S2-011**: featured.work no-repeat rule (PD-011): seed content satisfies it; S2-011 renders it via one pure
  function that S6-002 reuses for the Studio hint.
- **S2-010 / S2-011**: until S2-020 lands, ui-home v1.1 (a11y-map §1, teaser.link.md) wins over ds-v1 component text for the
  skip link and the Play pill (PD-012).
- **S2-020** (new, ui-ux-designer, after S2-018 approval): aligns `skip-link.md` and `matted-print.md`, moves the
  `check-tokens.mjs` motion baseline; gates S2-017 only. Until then, reviewers treat the single check-tokens line
  "design/motion/ differs from bff462f" on commits after `6b0726c` as the known baseline gap (R-058).
- **S2-017**: + `npm audit` 0 high/critical with moderates matching R-057; + non-zero file counts from the output readers;
  + check-tokens exit 0.
- **S2-001** (in review, QA attempt 1): AC 7 and AC 14 wording changed from wrangler to `astro preview` / `cf` (no measured
  standard changed); status, evidence and `artifact_version` untouched.

## 13. Review routing decisions (2026-12-18; PN-1, PN-2, PD-014 … PD-016)
Inputs: REV-S2-015-01 / -02 (S2-015 APPROVED 92.9 at `67ddcb4`, done), REV-S2-018-01 (S2-018 REJECTED 91.8 at `0c3584f`,
high DEF-S2-018-03), REV-S2-019-01 (S2-019 APPROVED 96.3). Nothing here changes a status, evidence or attempt count.
- **S2-018 rework (attempt 2 next; motion-designer).** Owned paths += `design/motion/tiers.md`, `design/motion/motion-tokens.md`.
  One revision covers DEF-S2-018-03 (counter + Tier 4 ≤ 3 swaps per window, PN-2 tightening; full flash re-run plus 250/267 ms
  alternations from all 7 prints at 390 and 1440: A ≤ 2, literal ≤ 3, C ≤ 2), T4 latency re-check, DEF-S2-018-05, the
  DEF-S2-018-06 §6.4 1920 case (text only), and the doc alignment DA-1, DA-2, DA-4, DA-5 + DEF-S2-015-09 (PD-016). AC6 now cites
  the §6.3/§8.3 WCAG threshold instead of the non-existent §1.5.
- **S2-020 (ui-ux-designer, after S2-018 approval; S).** Adds DEF-S2-019-02 (verbatim `variants.md` §3 lists in featured.work,
  collections.strip, teaser.link; hero.cinematic reconciled), DEF-S2-019-01 (teaser bottom padding ≥ 768), viewer.md DA-3 /
  DA-4 / DA-6 (fixed caption reservation; consider a cap below ~140 px with More), DEF-S2-018-04 (signature.experience.md to
  the v4 geometry, `sizes`, E4c) and republishing any motion token S2-018 changed. It now gates S2-009, S2-011, S2-012 and
  S3-011. Its non-motion items may be drafted before S2-018 approval, but are reviewed at one artifact_version.
- **S2-004** keeps its start; it binds motion lists from `variants.md` §3 only, and enters QA only after S2-020 is done
  (PD-014 AC gate).
- **S2-012** carries DEF-S2-018-06 (1920 parity ≤ 0.5 px on the built scene), DEF-S2-018-07 (T1 vs T4 photo identity, ≥ 12
  loads + a device run) and DEF-S2-018-01/-02 (latency samples, decode outside the input handler).
- **S2-014 / S3-015 (CL-2, PD-015):** the chapter bar AC is now 54 px (`layout.chapterBar.height`, the approved ds-v1.1
  focus-ring fix) instead of ≤ 48 px, with header + bar ≤ 110 px at 390 and an unclipped focus ring. Recorded openly as a
  relaxation of a planner-written figure; the owner may object.
- **S3-011 / S3-016 (prepared now for S3):** PN-1 guard (reading M) and layer measurement at 390 DPR 2.75 and 1440 DPR 2;
  controller `onBeforeChange` with `source`, synchronous `onChange`, `whenReady(index)`; viewer chunk prefetch within one
  viewport; DEF-S2-015-08 (DA-6 as a hard prerequisite), DEF-S2-015-10 (P-grid case c).
- **Order now:** S2-018 rework → REV-S2-018-02 → S2-020 → creative review → S2-011 (after S2-010) and S2-009 → S2-012 → S2-017.
  Builder lanes not gated by design (S2-002, S2-003, S2-004, S2-005, S2-006, S2-007, S2-008, S2-010, S2-013) continue in
  parallel after S2-001. Risk R-059 tracks the longer design chain.

## 14. Build findings routing (2026-12-18; PD-017, R-061)
Nothing here changes the status of an existing task.
- **New S2-021** (fullstack-builder, S; depends on S2-005; backlog, moved to ready by the orchestrator when S2-005 is done).
  Registry rich text, normalisers and URL fields delegate to the S2-005 library (C-A-0010-3), plus the boundaries-test
  timeout fix. Owned: `src/lib/content/types.ts`, `src/lib/content/refs.ts` (if needed), the InternalRef import line in
  `src/lib/richtext/schema.ts` (if needed), `tests/unit/content/`, `tests/unit/sections/` (import moves only),
  `tests/unit/s2-001/boundaries.test.ts` (timeout only). Never parallel with an S2-004 rework.
- **Graph:** S2-007, S2-011 and S2-017 += S2-021.
- **S2-004:** QA checks only its own ACs at `ef99b25`; the registry gaps are S2-021's, not an S2-004 fail reason.
- **OD-001:** (a) S2-010 AC: `head` slot in Base.astro; S2-011 AC: hero preload in `<head>`, 0 in `<body>`, owned path +=
  Picture.astro (preload placement only). (b) S5-007 AC: adaptive encode q60 → q58 floor. (c) with S2-008, no change.
- **S2-009 AC:** follows the check-budgets naming (MOTION_NAME, `motion-chunk|easel|webgl`).
- **Parallel lane now:** S2-021 can run beside S2-008 / S2-013 / S2-014 / S2-020 (disjoint paths); S2-007 waits for S2-021.
- **Order update:** S2-005 QA → S2-021 → S2-007 → S2-010 → S2-011 (S2-011 still also waits for S2-020).

## 15. REV-S2-020-01 routing (2026-12-18; PD-018)
Nothing here changes the status of an existing task.
- **S2-020 AC2** amended to wall prints (ruling 1; the approved viewer film facade is excluded by name; every Play-pill grep hit classified). AC6 reference §5 → §3 (O-3). DEF-S2-020-02 closed by OD-003. S2-020 can be marked done by the orchestrator against `09668b2`.
- **New S2-022** (ui-ux-designer, S, creative; depends on S2-020; backlog, ready when S2-020 is done). ds-v1.3 / ui-home v1.3: DEF-S2-020-01 (medium), -03 (tokens.md:68), -04, -05, -06, -07, -08 and O-2. Owned: `design/design-system/components/easel-rail.md`, `viewer.md` (§4.1), `tokens.md` / `tokens.json` (listed entries only), `design/ui/sections/{teaser.link,signature.experience}.md` (listed sections), `design/prototypes/ui-home/`, and `design/ui/pages/project/viewer.md` (§2 cap table) only after S2-014 is done and only if the caps change.
- **Lane U:** S2-022 runs as a second ui-ux-designer instance beside the S2-014 review/rework; disjoint while S2-014 is not done (S2-014 owns `design/ui/pages/**`, the 9 S3 section specs and README additive rows; S2-022 owns neither). No builder lane owns `design/**`.
- **Graph:** S2-011, S2-012, S3-011 += S2-022. S2-014 += AC for ruling 4 (README §4 second ellipsis exception; page viewer matches viewer.md §4.1). S2-011 += O-2 verification AC.
- **Order update:** S2-020 done → S2-022 → creative review → S2-011 (also after S2-010) → S2-012. S2-022 is off the critical path as long as it is approved before S2-010 is done.

## 16. REV-S2-022-01 / REV-S2-014-01 follow-ups and foundation low defects (2026-12-30; PD-019 … PD-021)
This section changes no existing task status.
- **New S2-023** (motion-designer, S, creative; depends on S2-015 and S2-018, both done, so it is **ready**). It is a position-only amendment for CR-1 (DEF-S2-014-06): the viewer film pill moves to the nav-row centre slot. It also fixes signature-spec.md:633 (≤ 3 swaps), updates the maxStarts description to include Tier 4 swaps, and adopts or rejects OQ-6 (C2 band plus `scrollend`). No motion value may change. Owned paths: `design/motion/{portfolio,signature-spec,motion-tokens}.md`, listed lines only.
- **New S2-024** (ui-ux-designer, S, creative; depends on S2-022, S2-014 and S2-023). ds-v1.4 covers: DEF-S2-022-01 (medium, More/Next ≥ 8 px), DEF-S2-022-02 and -03, O-2 (home README version rows), CR-2, CR-3, OQ-7 (chapter-bar / section-heading / tokens.md §5.2), CR-4 (matted-print triptych 1 + 2), CR-6 (watermark master in `design/design-system/assets/watermark/`), component viewer.md §2 pill position, the maxStarts republish, the check-tokens `MOTION_COMMIT` move to S2-023's version, and the ui-portfolio `tokens.css` regeneration. It touches page `viewer.md` (§2 and the pill marker), `watermark.md` (path) and ui-portfolio `css/tokens.css` only because S2-014 must be done first.
- **New S2-025** (fullstack-builder, XS, qa; depends on S2-002 and S2-006, both done, so it is **ready**). It fixes DEF-S2-002-01 (CSS `url()` images counted by the budget script), DEF-S2-006-01 (LCP test asserts `fetchpriority` on the `<img>`) and DEF-S2-006-02 (`decorative` flag required for `alt=""`). Owned paths: `scripts/check-budgets.mjs`, `tests/unit/check-budgets/`, `src/components/Picture.astro` (alt contract only), and `tests/unit/media/` (alt and LCP tests only).
- **Graph:** S3-011 += S2-023, S2-024 (PD-020). S3-015 += S2-023, S2-024. S3-010 += S2-024 (CR-4) plus the OQ-1 AC (PD-021, proposed: an ADR-0008 decision before the build). S3-017 += S2-024 (CR-6). S2-011 += S2-025, plus ACs for the chamfer per-leaf properties, the DEF-S2-022-03 build rule and the alt contract. S2-003 += the object `$value` AC.
- **Lanes now:** Lane M is S2-023 (motion-designer), Lane U is the S2-014 rework (ui-ux-designer), and Lane B adds S2-025 (fullstack-builder). These three are disjoint. S2-025's only shared file is `Picture.astro`, and S2-011 is ordered after it.
- **Order:** S2-023 ∥ S2-014 rework → creative reviews → S2-024 → creative review → S3-010/011/015/017. S2-025 → QA → S2-011. None of the design tasks gates S2-011, S2-012 or S2-017.

## 17. REV-S2-014-02 / REV-S2-023-01 open-defect routing (2026-12-30; PD-022, R-063)
This section changes no existing task status.
- **S2-024 scope is unchanged** and it can be dispatched now. It gets one out_of_scope line and a sequencing AC: its artifact is committed before S2-027's edits, and its check-tokens evidence runs at its own commit.
- **New S2-026** (ui-ux-designer, S, creative, backlog; depends on S2-014, S2-024, S2-027): DEF-S2-014-11 (medium, viewer film playing state in player-states.md §7 and page viewer.md §4, with captures at 320/390/844x390/1440), REV-S2-023-01 O-2 (320 pill inner padding >= 12 px), and DEF-S2-014-12/-13/-14 (low). It also moves `MOTION_COMMIT` to S2-027's artifact_version.
- **New S2-027** (motion-designer, XS, creative, **ready**; depends on S2-023): DEF-S2-023-01 (OQ-6 residual in both directions plus the upward-jump hook at 390/1440 with and without scrollend), DEF-S2-023-02 (Film pill press row in §2.3) and DEF-S2-023-03 (stale header and date). Text only; motion-tokens.md is untouched.
- **Graph:** S3-009 += S2-026; S3-010 += S2-026; S3-011 += S2-026, S2-027; S3-012 += S2-026; S3-015 += S2-027.
- **Lanes now:** Lane U is S2-024 (owns design/design-system/**, design/prototypes/ui-home/**, home README rows and the page viewer.md §2 / watermark.md / ui-portfolio tokens.css rows). Lane M is S2-027 (owns design/motion/portfolio.md, signature-spec.md and budgets.md only). They are disjoint. Lane B (fullstack) is unchanged.
- **Order:** S2-024 ∥ S2-027 → creative reviews → commit S2-024 before S2-027 → S2-026 → creative review → S3-009/010/011/012/015. Between S2-027's commit and S2-026, check-tokens has one expected FAIL (motion equality); every other check must pass.

## 18. Open-item routing and next lanes (2026-12-30; PD-023)

- **New tasks:** S2-028 (registry Email → validateEmail, URL U+061C/U+180E, legal body literals; fullstack, XS, ready), S2-029 (motion CR: C2 keydown recompute OQ-A + DEF-S2-027-01; motion, XS, ready), S2-030 (check-budgets url() follow-ups DEF-S2-025-01/-02; fullstack, XS, ready once S2-025 is done), S2-031 (lint bypass hardening DEF-S2-005-03; S3, P3, optional), S2-032 (MOTION_COMMIT → S2-029, only if S2-026 did not already; backlog).
- **S2-026** absorbs REV-S2-024-01 DEF-S2-024-01 (+O-6) and OQ-1..OQ-4 (now M) and is ready. **S2-017** gains `npm run check` (DEF-S2-004-01) and the run-playwright ENOENT fix (DEF-S2-013-H1). **S2-007** gains a seed `validateEmail` AC.
- **Graph:** S2-010 += S2-028; S2-011 += S2-028, S2-030; S2-017 += S2-028, S2-030; S3-015 += S2-026, S2-029.
- **Ready now:** S2-003, S2-007, S2-009, S2-028 (fullstack-builder); S2-030 (fullstack, after S2-025 done); S2-026 (ui-ux, after S2-024 done); S2-029 (motion).
- **Lanes (disjoint owned_paths; worktrees):**
  - B1 S2-003: scripts/build-tokens.mjs, src/styles/, src/assets/fonts/, public/fonts/, config/eslint/tokens.mjs, tests/unit/tokens/; the only lane that may edit package.json scripts / the prebuild chain. Object `$value` (elevation.easel.chamfer) emits one custom property per leaf (AC6).
  - B2 S2-007: src/content/, src/lib/data/static/, src/lib/data/types.ts, tests/unit/seed/.
  - B3 S2-028 then S2-030 (both XS, one builder): src/lib/content/types.ts (Email), src/lib/security/sanitise/url.ts, src/sections/definitions/pages.ts (one line), tests/unit/content/ (new file), tests/unit/sanitise/url*.test.ts; then scripts/check-budgets.mjs, tests/unit/check-budgets/.
  - B4 S2-009: src/motion/*, src/scripts-client/tier-bootstrap.ts, tests/unit/motion/, docs/technical/motion-budget.md, docs/technical/S0-adr-concurrence.md (additions).
  - U S2-026 (ui-ux) and M S2-029 (motion): disjoint; commit S2-026 before S2-029 (PD-023).
- **S2-008 rework serialisation:** S2-008 owns tests/integration/security/ (the secrets guard lives there), src/lib/security/headers.ts, astro.config.mjs and cloudflare.config.ts. No new lane touches those files; B3 touches src/lib/security/sanitise/url.ts only, which is disjoint. B4's bootstrap script must not be hand-inlined outside the S2-008 hash pipeline; merge B4 after the S2-008 rework lands and rerun the built-_headers test on the merge. If capacity is limited, order B1, B2, B3, B4 (S2-003 and S2-007 gate S2-010 on the critical path).
