# Roadmap — UB Photography

Owner: product-planner. Deliverable-based sprints (not calendar). The planner may split, merge or reorder sprints with
justification recorded in `DECISIONS.md`. Machine-readable source: `tasks.json` → `sprints`.

## Vision
**UB Photography is a curated digital exhibition of photography and film that turns admiration into a conversation.**
A visitor on a mid-range Android phone on a patchy network sees real photography instantly, feels the craft through an
original, photography-derived cinematic experience, trusts what they see because every fact is real, and can start a
WhatsApp chat, a call, an email or an inquiry from anywhere in two taps or fewer. Behind it, UB Studio lets the owner
run the whole site — work, pages, contact details, inquiries — without a developer.

Principles (trade-off order): (1) contact is never far — all four channels ≤ 2 taps on mobile from any page;
(2) photography first, effects second — a real photo is the LCP element, 3D is progressive enhancement;
(3) real or placeholder, never invented; (4) shallow and predictable — every public page ≤ 2 navigation steps from home;
(5) owner-run — every public content element is editable in UB Studio.

Primary audience: Indian prospective clients on mobile (WhatsApp-first); secondary: agencies/brands on desktop; plus the
owner/editor in UB Studio. IA hypothesis, journeys and brand-fact list: `planning/sprints/S0-ia-and-journeys.md`
(approved by the user, UD-002, 2026-12-12).

## Sprints (refined by S0-007, 2026-12-12)

Each implementation sprint ends with a **runnable increment** and a **demo script**. The script is recorded in the sprint's
integration task and summarised below. Task-level detail: `tasks.json`, `PRODUCT-BACKLOG.md`; graph: `DEPENDENCIES.md`.

| Sprint | Runnable / reviewable increment | Integration task (demo) | Key gates | User tasks |
|---|---|---|---|---|
| S0 Discovery & architecture (**closed**, `8d3469a`) | Vision, IA, ADRs 0002–0015 (+ S0-007 amendments), content model, risks, free-tier assessment, S1–S8 backlog | — (planning sprint) | User approval of IA and infrastructure (done) | S0-008 (done) |
| S1 Creative direction & motion (**10/10 done**, closure recommended; retro `retrospectives/S1-retrospective.md`) | Offline prototypes `ui-home` and `motion-signature` + versioned spec set (`design/HANDOFF-S1.md`) | S1-010 | Creative ≥ 90 on S1-002, 003, 005, 006, 007, 008 | none (optional owner preference) |
| S2 Foundation + homepage slice (**planned**, `sprints/S2-plan.md`) | `npm ci && npm run build && npm run preview` serves the cinematic homepage across Tiers 1–4 on the static seed adapter (raw WebGL2 Tiers 1/2, ADR-0017 Amendment 1) | S2-017 | QA on every build task; creative on S2-010/011/012 and the design tasks S2-014/015/018/019; C-0014-3 Lighthouse; C-0005-1 ≤ 40 KB | S2-016 device check #1 (owner; LAN firewall consent) |
| S3 Portfolio & films | Work, collections, project stories, gallery viewer, films added; spike reports decide the provisional ADRs | S3-014 | QA + creative; spikes QA-verified | S3-001 UA-1, S3-002 UA-4, S3-003 UA-8, S3-004 UA-6, S3-008 consent |
| S4 Brand, contact, public completion | Complete public site: about, services, contact + inquiry pipeline, legal, SEO, conversion counters | S4-015 | QA + creative; security (S4-009) | S4-001 brand facts, S4-003 privacy/retention, S4-004 UA-7, S4-005 UA-5, S4-006 UA-3, S4-014 device #2 |
| S5 UB Studio: media & projects | Owner signs in (TOTP), uploads 50 photos, curates projects; admin on the Neon dev branch | S5-012 | QA + creative (admin rubric); security S5-004/005/007 + independent S5-010 | S5-001 UA-2, S5-002 Git provider / Workers Builds, S5-003 U1/U2/U5 |
| S6 UB Studio: page builder & publishing | Edit → preview → publish → live, with status and timed unpublish; public site renders Neon snapshots | S6-008 | QA + creative; security S6-003 | — (uses S5-002) |
| S7 UB Studio: history, settings, inquiries | Restore, settings, inquiry inbox with retention, audit; ADMIN §7 owner list as e2e | S7-006 | QA + creative; owner acceptance e2e (S7-005) | — (uses S4-003, S5-003) |
| S8 Hardening & release readiness | Release candidate passing every gate; production deployment only if the user approves | S8-008 | All gates; security S8-003; a11y S8-002 | S8-006 device #3, S8-007 final brand facts, S8-009 UA-9 deploy (optional for closure) |

### Progress (2026-12-18)
- **S0** closed (8/8). **S1** 10/10 done; `validate-gates --sprint S1` PASS; 6 creative gates passed in 9 attempts (mean
  approved score 92.7); ADR-0016, ADR-0017 + Amendment 1 accepted; HANDOFF-S1 at `f8adbcf`. The orchestrator closes S1.
- **S2** planned: ready now S2-001, S2-015, S2-018, S2-019; three builder lanes after the scaffold (PD-009 shared-file
  protocol); no account, purchase or deployment needed; one user task (S2-016).
- Release: not_ready (1 of 9 mandatory sprints closed; S1 pending closure).

### Demo scripts (summary; full steps in each integration task's acceptance criteria)
- **S1:** prototypes at 390 and 1440 px; Contact sheet tap count; Tier 1→4 switch with FPS readout; reduced motion; the
  Tier 4 still without WebGL; measurement table; tokens and the enum mapping.
- **S2:** build + preview (no skipped prebuild step); JS disabled at 390 px (photo, nav, Contact visible); Contact taps;
  forced tiers and reduced motion; WebGL off; 1440 Easel geometry and rail ends; `npm run budgets` table; Lighthouse
  mobile report and flash count; S3 designs (S2-plan §7).
- **S3:** home → Work → filter → project at 390 px; gallery viewer (swipe, keys); film playback with zero Mux bytes before
  tap; spike HOLDS/FIRED outcomes; Lighthouse on /work and a project; ceremony chapter chip bar, viewer slideshow and
  seed watermark on/off (UD-004: S3-015, S3-016, S3-017).
- **S4:** Services → "Enquire about this" → submit with JS on and off; stored row and faked notification; 429 state with
  alternatives; privacy label, sitemap, robots, JSON-LD; conversion counters.
- **S5:** invitation → TOTP → sign-in; 50-photo upload with retry; alt text and focal point with zero re-encodes; project
  reorder by keyboard; Mux counter; authorization matrix and brute-force 429.
- **S6:** add, reorder (keyboard), hide and edit home sections; preview at 390/1440 in the iframe; publish with
  queued → building → live timing; timed unpublish; draft URL returns 404 anonymously.
- **S7:** change the WhatsApp number and SEO title and publish; restore yesterday's homepage; inquiry note, status and CSV
  export with formula guard; audit rows; watermark on/off with quota estimate (UD-004: S7-007).
- **S8:** full public journey at 390 px; full owner journey; Lighthouse table for every template; security and
  accessibility summaries; release summary with lab and field data kept separate.

### Changes to the S0 roadmap and why
1. **Dual-track design (PD-001).** S3–S7 designs move one sprint earlier (S2-014/015, S3-013, S4-013, S5-011, S6-007), so
   each build sprint starts from approved specs instead of waiting on a creative gate.
2. **Platform spikes placed in S3 (PD-002).** The hosting, auth-CPU and video spikes need accounts and a deployment
   approval. The S2 increment needs neither, so the spikes run in S3 in a parallel builder lane, before the first Worker
   data route (S4-009) and before the admin (S5).
3. **Motion budget gate in S2, pre-signal in S1 (PD-003).** The build-output measurement (C-0005-1) needs the S2 budget
   script; S1-006 provides a labelled prototype measurement first.
4. **Explicit user tasks (PD-004).** UA-1…UA-9 from S0-003 §10, plus Git provider/Workers Builds (R-021), privacy and
   retention (R-028), media consent (R-029), brand facts (R-005), owner device checks (R-006) and U1/U2/U5. Each is placed
   in the sprint that first needs it and always completes with a recorded decision and a named fallback.
5. **Security tasks** in S2 (S2-005, S2-008), S4 (S4-009), S5 (S5-004, S5-005, S5-007, S5-010), S6 (S6-003) and S8 (S8-003).
6. No sprint was merged or removed; the S0 sprint goals were refined in `tasks.json`.

## Critical path (computed from tasks.json, 43 tasks)
S0 content model → S1 direction (S1-001 → 002 → 004 → 005 → 007 → 008 → 010) → S2 tokens → shell → home → signature
(S2-003 → 010 → 011 → 012 → 017) → S3 video spike → films (S3-004 → 007 → 012 → 014) → S4 privacy approval → legal → SEO
(S4-002 → 003 → 010 → 011 → 015) → S5 auth → shell → media → projects (S5-003 → 005 → 006 → 008 → 009 → 012) → S6 drafts →
publish → media delivery (S6-001 → 004 → 005 → 008) → S7 versions → audit → owner acceptance (S7-001 → 004 → 005 → 006) →
S8 hardening → release candidate → device check → deployment decision (S8-001 → 008 → 006 → 009).
Full chain and schedule risks: `DEPENDENCIES.md`.

**UD-004 check (2026-12-17, recomputed from tasks.json, 103 tasks):** the longest chain is unchanged (43 tasks to S8-009).
S3-016 (slideshow, after S3-010 → S3-011) is as long as the films chain into S3-014, so it has no slack by task count: a
slip in S3-010/S3-011/S3-016 delays the S3 demo. S7-007 has one task of slack before S7-006. UD-004 approved features
F1, F4 and F5 only (F2 cover story and F3 share to WhatsApp removed by the owner); the client portal is a possible later phase.
