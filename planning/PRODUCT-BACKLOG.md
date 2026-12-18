# Product Backlog (human-readable mirror)

Source of truth: `planning/tasks.json` (owner of content: product-planner; status and evidence: orchestrator). This mirror was
regenerated from tasks.json by S0-007 on 2026-12-12 and re-synced on 2026-12-17 after commits 463f584 (39 builder
amendment conditions C-A-* folded into acceptance criteria on 19 tasks; S4-009 / S5-004 migration ordering) and 65ebaf5
(S1-003 done), and refined on 2026-12-17 for UD-003, UD-004 and UD-005 (see "User decisions of 2026-12-17" below). Full scope, acceptance criteria, owned paths and traceability
(builder conditions C-xxxx-n, risks, S0-005 §11.3 items) are in each task record. Sprint goals and demos: `ROADMAP.md`;
graph and lanes: `DEPENDENCIES.md`.

## Epics
| Epic | Name | Sprints |
|---|---|---|
| E00-DISCOVERY | Discovery, architecture, planning | S0 |
| E01-CREATIVE | Visual identity, design system, motion direction | S1 |
| E02-FOUNDATION | App foundation, registry, security baseline, QA harness | S2 |
| E03-HOME | Cinematic homepage and signature experience | S1, S2 |
| E04-PORTFOLIO | Work, collections, project stories, gallery viewer, films | S2, S3 |
| E05-BRAND-CONTACT | About, services, contact, inquiries, legal, SEO, conversion | S3, S4 |
| E06-STUDIO-MEDIA | UB Studio: DB, auth, shell, media, projects | S4, S5 |
| E07-STUDIO-BUILDER | UB Studio: page builder, preview, publishing, media delivery | S5, S6 |
| E08-STUDIO-ADVANCED | UB Studio: versions, settings, inquiries inbox, audit, owner acceptance | S6, S7 |
| E09-RELEASE | Security verification, hardening, regression, release candidate | S5, S8 |
| E10-PLATFORM | Platform spikes and user-approval tasks (accounts, deployment, device checks, owner decisions) | S2, S3, S4, S5, S8 |

## S0 — Discovery & architecture (8 tasks, sprint closed)

Goal: Product vision, IA hypothesis, architecture ADRs, content model and section registry contract, risk register, free-tier assessment, refined S1-S8 backlog.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S0-001 | Repository, environment and toolchain audit | planning | product-planner | — | — | done |
| S0-002 | Product vision, audience, information architecture hypothesis and conversion journeys | planning | product-planner | user | S0-001 | done |
| S0-003 | Free-tier, commercial-use infrastructure assessment | research | product-planner | user | S0-001 | done |
| S0-004 | Architecture strategy ADRs (with fullstack-builder technical assessment) | planning | product-planner | — | S0-002, S0-003 | done |
| S0-005 | Content model and section registry contract | planning | product-planner | — | S0-002, S0-004 | done |
| S0-006 | Technical risk register and mitigations | planning | product-planner | — | S0-004 | done |
| S0-007 | Refined release roadmap and S1-S8 backlog with acceptance criteria | planning | product-planner | — | S0-002, S0-004, S0-005, S0-006 | done |
| S0-008 | User approval: QA browser binaries and project devDependency downloads; Claude Code restart for hooks | ops | user | user | S0-001 | done |

## S1 — Creative direction & motion prototypes (10 tasks, all done; closure recommended, retrospective `retrospectives/S1-retrospective.md`)

Goal: Three visual directions and three motion concepts, the selected signature direction (ADR-0016), signature motion spec with tiers/budgets/tokens (ADR-0017), design system tokens and components, mobile-first homepage and shell designs, Tier 1-4 motion prototypes; creative approval >= 90 on each.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S1-001 | Licensed demonstration asset set and licence log | research | ui-ux-designer | — | S0-002, S0-005 | done |
| S1-002 | Visual research and three visual directions (mobile 390 px first) | design | ui-ux-designer | creative | S0-002, S0-005, S0-008, S1-001 | done |
| S1-003 | Motion research and three original photography-derived motion concepts | motion | motion-designer | creative | S0-002, S0-004, S0-005 | done |
| S1-004 | ADR-0016: selected visual direction and signature motion concept | planning | product-planner | — | S1-002, S1-003 | done |
| S1-005 | Signature motion specification, tiers 1-4, budgets and motion tokens (with motion-accessibility criteria) | motion | motion-designer | creative | S1-004 | done |
| S1-006 | Signature motion prototypes for Tiers 1-4 with emulation measurements | motion | motion-designer | creative | S1-005, S1-001, S0-008 | done |
| S1-007 | Design system: tokens.json and core component specifications | design | ui-ux-designer | creative | S1-004, S1-005 | done |
| S1-008 | Homepage and global shell designs, mobile-first (S2 section layouts at every breakpoint) | design | ui-ux-designer | creative | S1-007, S1-005, S0-008 | done |
| S1-009 | ADR-0017: motion budget refinement and registry enum binding (motion/theme names) | planning | product-planner | — | S1-005, S1-007 | done |
| S1-010 | S1 integration: design handoff index and sprint demo | ops | orchestrator | — | S1-006, S1-008, S1-009 | done |

## S2 — Foundation & cinematic homepage slice (20 tasks, sprint active: `sprints/S2-plan.md`)

Goal: Foundation scaffold (toolchain, QA devDependencies, budgets, tokens, registry, sanitisation, security headers) and the cinematic homepage vertical slice across motion tiers on the static seed adapter; dual-track S3 designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S2-001 | Foundation scaffold: Astro 7 + Cloudflare adapter, toolchain, lint, tests, QA devDependencies | implementation | fullstack-builder | qa | S0-004, S0-008 | ready |
| S2-002 | Performance budget script (build-failing) with per-route report | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-003 | Design-token pipeline (tokens.json -> tokens.css) and hard-coded value lint | implementation | fullstack-builder | qa | S2-001, S1-007, S1-010, S2-002 | backlog |
| S2-004 | Section registry core: shared types, SectionDefinition, typed renderer map, upcaster harness | implementation | fullstack-builder | qa | S2-001, S1-009 | backlog |
| S2-005 | Security: sanitisation library (T1/T2 normalisers, rich-text AST, URL allowlist, phone/email, JSON-LD serialiser) | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-006 | Seed media pipeline (sharp) and <Picture> component; real-photo budget validation | implementation | fullstack-builder | qa | S2-001, S1-001 | backlog |
| S2-007 | Static seed adapter -> LiveSnapshot and seed content with PLACEHOLDER labelling | implementation | fullstack-builder | qa | S2-004, S2-005, S2-006 | backlog |
| S2-008 | Security baseline: response headers, hash-based CSP, framing rules, secrets guard | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-009 | Motion runtime: TierController, GPU registry, lazy loader; motion chunk budget measured with and without GSAP | implementation | fullstack-builder | qa | S2-002, S1-006, S1-009, S2-018, S2-020 | backlog |
| S2-010 | Global shell: header, navigation, Contact button + sheet, footer, skip link, PLACEHOLDER label | implementation | fullstack-builder | qa, creative | S2-003, S2-007, S1-008, S2-019 | backlog |
| S2-011 | Homepage sections and composition (Tier 4 path first): hero.cinematic, signature.experience still, featured.work, collections.strip, teaser.link, contact.cta | implementation | fullstack-builder | qa, creative | S2-010, S2-006, S2-004, S2-019, S2-020 | backlog |
| S2-012 | Signature experience Tiers 1-3 on the homepage (disposal, context loss, motion accessibility) | implementation | fullstack-builder | qa, creative | S2-009, S2-011, S2-018, S2-020 | backlog |
| S2-013 | Independent QA harness: Playwright projects, axe, Lighthouse on compressed responses | qa | qa-performance | — | S2-001, S0-008 | backlog |
| S2-014 | S3 page designs (dual-track): work index, collection, project story, films, gallery viewer, film player states | design | ui-ux-designer | creative | S1-007, S1-008, S2-019 | backlog |
| S2-015 | S3 motion specs: gallery reveals, viewer transitions, film facade transitions | motion | motion-designer | creative | S1-005, S1-006 | ready |
| S2-016 | User task: owner physical-device check #1 (S2 homepage) on a mid-range Android phone and an iPhone | ops | user | user | S2-017 | backlog |
| S2-017 | S2 integration: regression on the integrated commit and sprint demo (runnable homepage increment) | qa | qa-performance | qa | S2-002, S2-003, S2-005, S2-007, S2-008, S2-010, S2-011, S2-012, S2-013, S2-020 | backlog |
| S2-018 | Motion spec v3 and Easel prototype v2: S1-006 review fixes before the motion build | motion | motion-designer | creative | S1-006, S1-008 | ready |
| S2-019 | Homepage design patch (ui-home v1.1): S1-008 review fixes before the homepage build | design | ui-ux-designer | creative | S1-008 | ready |
| S2-020 | Design-system and section-spec patch: skip-link/matted-print wording, section motion lists (DEF-S2-019-02), teaser padding (DEF-S2-019-01), viewer.md DA-3/4/6, signature.experience v4 alignment (DEF-S2-018-04), token republish and check-tokens baseline at the S2-018 approved version | design | ui-ux-designer | creative | S2-018, S2-019 | backlog |

## S3 — Portfolio, collections & cinematography (17 tasks, sprint planned)

Goal: Portfolio, collections, project stories, gallery viewer and films; platform spikes (hosting, auth CPU, video) under user approvals; dual-track S4 designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S3-001 | User approval (UA-1): create the Cloudflare account (Workers Free) | ops | user | user | S2-017 | backlog |
| S3-002 | User approval (UA-4): create the Neon account and project (region Singapore, Free plan) | ops | user | user | S2-017 | backlog |
| S3-003 | User approval (UA-8): deploy spike and preview Workers to workers.dev (non-production) | ops | user | user | S3-001 | backlog |
| S3-004 | User approval (UA-6): create the Mux Free account (no card) | ops | user | user | S2-017 | backlog |
| S3-005 | Hosting spike on a deployed Workers Free Worker: static serving, CPU of preview/inquiry routes, Images binding, Neon latency | research | fullstack-builder | qa | S3-001, S3-002, S3-003, S2-004, S2-017 | backlog |
| S3-006 | Auth CPU spike: Better Auth sign-in with bcrypt-in-Postgres vs passkeys on a deployed Free Worker | research | fullstack-builder | qa | S3-001, S3-002, S3-003, S2-001 | backlog |
| S3-007 | Video spike on Mux Free: static MP4 renditions without hls.js, attribution terms, hls.js light-build size | research | fullstack-builder | qa | S3-004, S2-001 | backlog |
| S3-008 | User approval (R-029 consent): consent and licence confirmation for owner-supplied portfolio media and testimonials | ops | user | user | S1-001 | backlog |
| S3-009 | Work index and collection pages: work.index, collection.projects, category filter (N2, N3) | implementation | fullstack-builder | qa, creative | S2-014, S2-015, S2-017, S3-008 | backlog |
| S3-010 | Project story template: text.block, story.media, gallery.grid, project.credits, project.next (N4) | implementation | fullstack-builder | qa, creative | S2-014, S2-015, S2-017, S3-008 | backlog |
| S3-011 | Accessible gallery viewer: swipe, keyboard, zoom, captions (P6, P17) | implementation | fullstack-builder | qa, creative | S3-010, S2-020 | backlog |
| S3-012 | Films: films.index, film.feature, poster-first native playback, YouTube facade, CSP hosts (N5, P7) | implementation | fullstack-builder | qa, creative | S3-007, S2-014, S2-015, S2-017, S3-008 | backlog |
| S3-013 | S4 page designs (dual-track): about, services, contact + inquiry form states, testimonials, recognition, social, legal, 404 | design | ui-ux-designer | creative | S1-007, S1-008 | backlog |
| S3-014 | S3 integration: regression on the integrated commit and sprint demo (runnable portfolio increment) | qa | qa-performance | qa | S3-009, S3-010, S3-011, S3-012, S3-005, S3-006, S3-007, S3-015, S3-016, S3-017 | backlog |
| S3-015 | Ceremony chapters on project stories: chapter grouping, anchors and sticky chip bar (UD-004 F1) | implementation | fullstack-builder | qa, creative | S3-010, S2-014, S2-015, S2-004, S2-007 | backlog |
| S3-016 | Viewer slideshow: Play/Pause with WCAG 2.2.2 control, keyboard, announcements and reduced motion (UD-004 F4) | implementation | fullstack-builder | qa, creative | S3-011, S2-014, S2-015 | backlog |
| S3-017 | Optional light watermark in the seed media pipeline with budget measurement (UD-004 F5, seed path) | implementation | fullstack-builder | qa, creative | S2-006, S2-014, S2-007 | backlog |

## S4 — Brand, services, contact & public completion (15 tasks, sprint planned)

Goal: About, services, contact, inquiry pipeline, legal, SEO and conversion measurement: public site complete; owner decisions on brand facts, privacy/retention, domain, email and Turnstile; dual-track S5 admin designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S4-001 | User approval (B1-B26 / U4): supply brand facts or confirm labelled placeholders; confirm inquiry form fields | ops | user | user | S3-014 | backlog |
| S4-002 | Draft placeholder privacy notice, image-copyright notice and inquiry retention proposal (not legal advice) | planning | product-planner | — | S3-014 | backlog |
| S4-003 | User approval (R-028 / U3): approve the privacy notice, image-copyright notice and inquiry retention period | ops | user | user | S4-002 | backlog |
| S4-004 | User approval (UA-7): create the Turnstile widget and the Cloudflare Web Analytics site | ops | user | user | S3-001 | backlog |
| S4-005 | User approval (UA-5): create the Resend account registered to the owner's own inbox (sandbox until a domain exists) | ops | user | user | S3-014 | backlog |
| S4-006 | User approval (UA-3): domain decision: register/transfer a domain to Cloudflare, or launch on workers.dev for now | ops | user | user | S3-014 | backlog |
| S4-007 | About and Services pages: about.profile, services.list, testimonials, recognition.list, social.links (N6, N7) | implementation | fullstack-builder | qa, creative | S3-013, S4-001, S3-014 | backlog |
| S4-008 | Contact page: contact.channels and inquiry.form UI with progressive enhancement (N8, P10, P12) | implementation | fullstack-builder | qa, creative | S3-013, S4-001, S3-014 | backlog |
| S4-009 | Security: inquiry pipeline — POST /api/inquiry, SECURITY DEFINER functions, HMAC rate-limit key, Turnstile, store-then-notify | implementation | fullstack-builder | qa | S2-005, S2-008, S3-002, S3-014 | backlog |
| S4-010 | Legal pages and 404: legal.document with review-state label, notfound.recovery (N9, N10, N11, P19) | implementation | fullstack-builder | qa, creative | S3-013, S4-003, S3-014 | backlog |
| S4-011 | SEO and sharing: metadata, OG/Twitter, sitemap, robots, canonical, JSON-LD, _redirects (P14, P15) | implementation | fullstack-builder | qa | S4-007, S4-008, S4-010, S4-006 | backlog |
| S4-012 | Conversion measurement: anonymous first-party counters and Web Analytics beacon budget check | implementation | fullstack-builder | qa | S4-004, S4-008, S4-009 | backlog |
| S4-013 | S5 UB Studio designs (dual-track): shell, sign-in + TOTP, media library, bulk upload, metadata/alt/focal point, projects/collections, Mux counter | design | ui-ux-designer | creative | S1-007 | backlog |
| S4-014 | User task: owner physical-device check #2 (complete public site) on a mid-range Android phone and an iPhone | ops | user | user | S4-015 | backlog |
| S4-015 | S4 integration: public-site regression on the integrated commit and sprint demo (public site complete) | qa | qa-performance | qa | S4-007, S4-008, S4-009, S4-010, S4-011, S4-012 | backlog |

## S5 — UB Studio: media & projects (12 tasks, sprint planned)

Goal: UB Studio foundation: migrations/roles/RLS, authentication with TOTP, admin shell, media ingest and library, projects/collections; independent security verification; dual-track S6 designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S5-001 | User approval (UA-2): enable R2 with a usage alert and the uploads/tmp lifecycle rule | ops | user | user | S4-015 | backlog |
| S5-002 | User approval (R-021 Git provider): Git-provider account + push of this repository + Workers Builds connection, OR choose the ADR-0003 fallback publishing model | ops | user | user | S4-015 | backlog |
| S5-003 | User approval (U1/U2/U5): UB Studio policy decisions: editor role and inquiry access (U1), logo format (U2), version-history retention (U5) | ops | user | user | S4-015 | backlog |
| S5-004 | Security: database migrations, four DB roles, RLS, Better Auth tables, admin_users and invitations | implementation | fullstack-builder | qa | S3-002, S3-006, S4-009 | backlog |
| S5-005 | Security: UB Studio authentication and authorization — Better Auth + mandatory TOTP, invitations, DB-backed rate limits, generated authorization matrix | implementation | fullstack-builder | qa | S5-004, S3-006, S5-003 | backlog |
| S5-006 | UB Studio shell: React island, admin routing decision, sign-in/TOTP screens, admin bundle budget | implementation | fullstack-builder | qa, creative | S5-005, S4-013 | backlog |
| S5-007 | Security: media ingest — presigned R2 upload, finalize state machine (<= 40 subrequests), Images binding renditions, safety checks | implementation | fullstack-builder | qa | S5-001, S5-004, S5-005, S3-005 | backlog |
| S5-008 | Media library UI: bulk upload with progress, search/filter, alt/caption, focal point, replace, archive/delete safeguards, usage, Mux uploads and slot counter (M1-M18) | implementation | fullstack-builder | qa, creative | S5-006, S5-007, S3-007 | backlog |
| S5-009 | Projects, collections and taxonomy management (PJ1-PJ8): ordered media, featured, cover, metadata, publish state | implementation | fullstack-builder | qa, creative | S5-006, S5-008 | backlog |
| S5-010 | S5 security verification: authorization matrix, auth abuse, upload negative tests, headers (independent) | qa | qa-performance | qa | S5-005, S5-006, S5-007 | backlog |
| S5-011 | S6 page-builder designs (dual-track): section list, editors from registry hints, preview frame, publish dialog and status | design | ui-ux-designer | creative | S4-013 | backlog |
| S5-012 | S5 integration: regression on the integrated commit and sprint demo (admin media + projects increment) | qa | qa-performance | qa | S5-008, S5-009, S5-010 | backlog |

## S6 — UB Studio: page builder & publishing (8 tasks, sprint planned)

Goal: Page builder, draft preview, publish pipeline with status, public media delivery, Neon adapter swap; dual-track S7 designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S6-001 | Document drafts API: saveDraft with revision, section add/remove/reorder/hide, registry validation (PB1-PB14 server side) | implementation | fullstack-builder | qa | S5-012, S5-009 | backlog |
| S6-002 | Page builder UI: add/remove/reorder/hide sections, editors from registry hints, enum-only visual settings | implementation | fullstack-builder | qa, creative | S6-001, S5-011 | backlog |
| S6-003 | Security: draft preview route and preview media route (auth-gated, no-store, same-origin framing only) | implementation | fullstack-builder | qa | S6-001, S5-006 | backlog |
| S6-004 | Publish pipeline: snapshot, live set, redirects, coalesced publish jobs, Deploy Hook build, status, unpublish | implementation | fullstack-builder | qa | S6-001, S5-002, S5-004 | backlog |
| S6-005 | Public media delivery: live-set /media proxy, caching, graceful degradation, traffic-ceiling runbook | implementation | fullstack-builder | qa | S6-004, S5-007 | backlog |
| S6-006 | Neon data adapter for public builds, seed-to-database import, and publish UI wiring | implementation | fullstack-builder | qa, creative | S6-004, S6-002 | backlog |
| S6-007 | S7 designs (dual-track): version history and restore, inquiries inbox, site and studio settings, SEO settings, audit viewer | design | ui-ux-designer | creative | S5-011 | backlog |
| S6-008 | S6 integration: security and regression on the integrated commit and sprint demo (edit -> preview -> publish increment) | qa | qa-performance | qa | S6-002, S6-003, S6-004, S6-005, S6-006 | backlog |

## S7 — UB Studio: history, inquiries & SEO (7 tasks, sprint planned)

Goal: Version history and restore, site/studio settings, inquiries inbox with retention, audit viewer; owner acceptance list as e2e tests.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S7-001 | Version history, restore, refreshMedia and pruning (PB15-PB16) | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S5-003 | backlog |
| S7-002 | Site and studio settings (ST1-ST5, ST13): navigation, branding (raster logo, favicon profile), contact details, social links, SEO defaults, theme within tokens | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S5-003 | backlog |
| S7-003 | Inquiries inbox (ST9-ST12): status, notes, CSV export with formula guard, retention and deletion control | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S4-009, S4-003, S5-003 | backlog |
| S7-004 | Audit viewer and audit completeness for publish, restore and delete | implementation | fullstack-builder | qa, creative | S7-001, S7-003 | backlog |
| S7-005 | Owner acceptance list OA1-OA10 as end-to-end tests (ADMIN §7) | qa | qa-performance | qa | S7-001, S7-002, S7-003, S7-004 | backlog |
| S7-006 | S7 integration: regression on the integrated commit and sprint demo (feature-complete UB Studio) | qa | qa-performance | qa | S7-005, S7-007 | backlog |
| S7-007 | Watermark in the admin media pipeline and the UB Studio on/off setting (UD-004 F5, admin path) | implementation | fullstack-builder | qa, creative | S7-002, S5-007, S6-003, S6-004, S6-005, S6-007, S3-017 | backlog |

## S8 — Hardening & release readiness (9 tasks, sprint planned)

Goal: Performance, accessibility and security hardening, backup/exit runbook, terms re-check, owner device check, full regression and release candidate; production deployment only with user approval (S8-009).

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S8-001 | Performance hardening pass across every public template and the admin | implementation | fullstack-builder | qa, creative | S7-006 | backlog |
| S8-002 | Accessibility audit: axe on every page and admin screen, manual keyboard and screen-reader spot checks | qa | qa-performance | qa | S7-006 | backlog |
| S8-003 | Security review: full headers and CSP, authorization matrix, secrets guard, dependency audit, deployed-Worker CPU re-measurement | qa | qa-performance | qa | S7-006, S3-003 | backlog |
| S8-004 | Exit/backup runbook: export R2 originals and Neon data to owner-controlled storage, plus one restore test | implementation | fullstack-builder | qa | S7-006 | backlog |
| S8-005 | Pre-launch terms check: Cloudflare CDN/Developer Platform terms for image-heavy sites, Mux Free attribution, Resend/Neon free terms | research | product-planner | — | S7-006 | backlog |
| S8-006 | User task: owner physical-device check #3 (release candidate, public site and UB Studio) | ops | user | user | S8-008 | backlog |
| S8-007 | User approval (B1-B26 final): confirm final brand facts and accept or replace every remaining placeholder before release | ops | user | user | S7-006, S4-001 | backlog |
| S8-008 | Full regression and release-candidate verification (sprint demo) | qa | qa-performance | qa | S8-001, S8-002, S8-003, S8-004, S8-005, S8-007 | backlog |
| S8-009 (optional) | User approval (UA-9): production deployment of the release candidate | ops | user | user | S8-008, S8-006, S4-003, S4-004, S4-005, S4-006, S5-002 | backlog |

## Builder amendment conditions (C-A-*) in acceptance criteria

Commit 463f584 added 39 builder conditions from the ADR amendment concurrence (`docs/technical/S0-adr-concurrence.md`,
ids `C-A-<adr>-<n>`) to the acceptance criteria of 19 tasks. The full text of each condition is in the task's
`acceptance_criteria` in `planning/tasks.json`; ADR amendment notes are in `planning/DECISIONS.md` (ADR-0003, -0006,
-0007, -0008, -0009, -0010). Ids that appear on more than one task are applied first on the earlier task and re-run
(independently or on the release set) on the later ones.

| Task | C-A conditions | What they add (summary) |
|---|---|---|
| S2-004 | C-A-0010-4 | No free-text field for internal links/relative paths in any of the 24 section definitions; internal links are typed `ilink` references |
| S2-005 | C-A-0010-1, C-A-0010-2, C-A-0010-3, C-A-0010-4 | Rich-text AST node allowlist; URL validation via `new URL()` (protocol, hostname, no credentials); AST size/depth/character limits; non-live `ilink` renders as non-link text |
| S3-005 | C-A-0003-4, C-A-0007-3, C-A-0010-3 | Deployed-spike checks: one `_redirects` rule on a prerendered path; `/media`-shaped stub CPU; rich-text AST parse CPU at the size limit on a Free Worker |
| S3-006 | C-A-0006-1 | Auth spike uses production wiring (Better Auth built per request on a per-request Neon client) |
| S3-007 | C-A-0009-2 | Evidence on caption-track exposure of the 480p/720p static MP4 renditions |
| S3-012 | C-A-0009-3 | Native MP4 films with a caption file show cues in Chromium (Android emulation) and WebKit |
| S4-009 | C-A-0006-8, C-A-0006-9, C-A-0006-10, C-A-0006-11, C-A-0006-12, C-A-0006-13 | pg_proc catalog test for SECURITY DEFINER functions (fixed search_path); hostile search_path test (R-041); ub_inquiry privilege test; function NULL/over-length and rate-limit behaviour; INSERT RLS policy for ub_definer, not table owner; create/REVOKE/GRANT in one transaction in 0001 (first applied here) |
| S4-011 | C-A-0003-1, C-A-0003-2, C-A-0003-3 | Redirect generator is a pure, unit-tested function; chain and loop safety; source/target validated by the slug validator and encoded or rejected |
| S5-004 | C-A-0006-2, C-A-0006-3, C-A-0006-5, C-A-0006-13, C-A-0006-14 | Better Auth tables in schema `auth` with column-level grants; generated privilege-matrix test with golden file; no role password under `db/migrations/`; one-transaction REVOKE/GRANT across the full set (incl. 0001); `live_media_ids` view shape |
| S5-005 | C-A-0006-4, C-A-0006-6, C-A-0006-7 | Only the Worker db factory reads the database URLs (no `DATABASE_URL_BUILD` at runtime); multi-statement transaction handling if the adapter needs it; RLS derives admin role from `admin_users` via `app.user_id` |
| S5-007 | C-A-0008-1, C-A-0008-2, C-A-0008-3, C-A-0008-4 | Rendition key grammar `<assetId>/<hash16>/<profile>-<width>.<ext>`; rendition GC after the first publish that no longer references a set; favicon profile (four PNGs); `logo` profile (alpha-preserving, quota-counted) |
| S5-008 | C-A-0009-1, C-A-0009-2, C-A-0009-3, C-A-0009-4 | Mux "n / 10" counter and 2-loop sub-cap enforced server-side; owner WebVTT in R2 is the primary caption path, a Mux text track for HLS only if the S3-007 spike (C-A-0009-2) shows it works; caption files stored under the live-set key grammar as `text/vtt`; WebVTT upload validation (UTF-8, header, 256 KB cap, cue text) |
| S5-010 | C-A-0006-3, C-A-0006-4, C-A-0006-8, C-A-0007-2 | Independent re-runs: privilege matrix against the S5-004 golden file; runtime secret list; pg_proc catalog test; `/media` path-grammar checks |
| S6-002 | C-A-0010-5 | Editor mapping test: pasted hostile HTML maps only to allowed AST nodes |
| S6-003 | C-A-0007-5 | Preview-media route makes no database call on the hot path after the first authenticated request |
| S6-004 | C-A-0003-2, C-A-0003-5, C-A-0006-14, C-A-0007-1, C-A-0008-2, C-A-0008-5, C-A-0010-4 | Redirect flattening at publish; redirect `created_at` and deletion path; live set read only from `live_media_ids`; compiled (assetId, hash16) live-set module; publish triggers rendition GC; favicon head fallback; publish blocked on non-live `ilink` targets |
| S6-005 | C-A-0007-1, C-A-0007-2, C-A-0007-3, C-A-0007-4, C-A-0007-6, C-A-0008-2 | Proxy checks (assetId, hash16) pairs; path-grammar fuzz test; deployed `/media/**` CPU < 10 ms p95/max; no dependence on `caches.default`; no unpublished asset id leak, takedown runbook; renditions referenced by a recent deployment kept for the C-A-0008-2 grace period (rollback safety) |
| S7-002 | C-A-0008-4, C-A-0008-5 | Logo setting accepts raster only via the `logo` profile; static favicon stays until the chosen favicon pair is live |
| S8-003 | C-A-0006-3, C-A-0006-4, C-A-0006-8, C-A-0007-2 | Release-set re-runs: privilege matrix (zero diff), runtime secret list, pg_proc catalog test, `/media` fuzz test against the deployed release Worker |

## Migration ordering: S4-009 first, S5-004 extends

- **S4-009 ships the first migration**, `db/migrations/0001_inquiry.sql`: roles `ub_inquiry` and `ub_definer`, schema
  `inq_api` with `ub_submit_inquiry` and `ub_rate_limit_hit`, and tables `inquiries` and `rate_limit_counters`. It must
  apply cleanly to a fresh PGlite database and a fresh Neon test branch, with no role password in the file
  (C-A-0006-13 first applied here).
- **S5-004 extends and never redoes it** (S5-004 depends on S4-009): new migrations are numbered 0002 onward;
  `git diff <S4-009 artifact_version> -- db/migrations/0001_inquiry.sql` must be empty; the full set applies in order on
  fresh PGlite and Neon; privileges of `ub_inquiry` and `ub_definer` after the full set equal those after 0001 alone
  (matrix diff test). C-A-0006-5 and C-A-0006-13 are re-verified over the full set, including 0001.
- Source: ADR-0006 amendment in `planning/DECISIONS.md`; ordering ACs in the S4-009 and S5-004 records.

## User decisions of 2026-12-17 (UD-003, UD-004, UD-005)

- **UD-003 — owner prefers visual direction D1 "Salon".** Input to S1-004 (ADR-0016). It does not replace the S1-002 creative gate (in review at cf6d43a).
- **UD-004 — first-release additions (3 of the 5 recommended; owner removed F2 cover story and F3 share to WhatsApp).**
  - F1 Ceremony chapters with a sticky chip bar on wedding stories: new **S3-015**; criteria added to S2-004, S2-007, S2-014, S2-015, S4-013, S5-009, S5-011, S6-001, S6-002, S3-014.
  - F4 Viewer Play slideshow (WCAG 2.2.2, keyboard, announcements, reduced motion, no autoplay): new **S3-016**; criteria added to S2-014, S2-015, S3-011 (controller hook), S3-014.
  - F5 Optional light watermark, off by default, applied as separate `wm-` renditions: new **S3-017** (seed path) and **S7-007** (admin path); criteria added to S2-004, S2-007, S2-014, S6-005, S6-007, S3-014, S7-006.
  - Later phase only (not planned): client-delivery portal (private galleries, favourites, downloads, face/selfie search; DPDP Act 2023 biometric consent and paid-service dependency). Print shop stays a non-goal.
  - New risks R-047 (chip bar), R-048 (slideshow accessibility), R-049 (watermark versus budgets and quota). Content-model amendment: `sprints/S0-content-model.md` §13 (PR-17, PR-18).
- **UD-005 — placeholder testimonials in the S1-008 homepage designs.** Generic, fictional, visibly tagged PLACEHOLDER items, PR-06 provenance shown, zero-testimonial state specified; criteria added to S1-008, S3-013, S4-007. The public seed keeps testimonials hidden until real, permissioned ones exist (UD-002 D9).

## S1-006 / S1-008 follow-ups (2026-12-18)
- **ADR-0017 Amendment 1:** Tier 1/2 renderer is raw WebGL2 (prototype 11.0 KB vs 156.8 KB gzip on three.js, 0-pixel
  difference, desktop emulation); C-0005-1 gate on that path ≤ 40 KB; C-0005-3 restated against GPU registry counts;
  `mobileT2Route` unset; part G binds the §8.3 flash-counting reading. Supersedes ADR-0005's "raw Three.js" bullet.
  Builder concurrence pending (S2-009 AC).
- **PD-006:** S1-006 AC4 with-GSAP figure deferred to S2-009 C-0005-2 (both variants recorded there). **PD-007:**
  derived, read-only `catalogue_no` (first-publish order, never reused): ACs on S2-004, S2-007, S5-004, S6-004.
  **PD-008:** Q7 decided: `overlay` removed from teaser.link layout and caption_display, with upcasters; hero
  `full-bleed` kept (S2-004).
- **New tasks:** S2-018 motion spec v3 + Easel prototype v2 (DEF-S1-005-08, DEF-S1-006-01..07, delta 2, delta 10,
  E2/E3 figures, E4c corner stubs, stage inset below 600); S2-019 ui-home v1.1 (DEF-S1-008-01..05, featured-card credit
  outside the link, catalogue_no naming, Q7 marked resolved). Both need creative re-review.
- **Changed ACs:** S1-006 (AC4; playwright pin), S1-002/S1-008 (playwright pin in required_tests), S2-009, S2-011,
  S2-012, S2-016, S2-017 (see DECISIONS.md and tasks.json traceability). New risks R-050, R-051.

## S1 retrospective and S2 plan (2026-12-18)
- S1: 10/10 done; 6 creative gates, 9 attempts, mean approved score 92.7; 13 defects (4 medium, 9 low) carried to S2-018
  and S2-019. Retrospective: `retrospectives/S1-retrospective.md` (process changes P-08 … P-16).
- S2 ready now: S2-001 (builder), S2-018 and S2-015 (motion-designer), S2-019 (ui-ux-designer). Lanes, exit criteria and
  demo: `sprints/S2-plan.md`. PD-009 sets the shared-file protocol for parallel builder lanes.
- New edges: S2-003 += S2-002; S2-010 += S2-019. New risks R-052 … R-055.

## S2-001 deviation decisions (2026-12-18)
- ADR-0018: `@astrojs/cloudflare` 15 uses `cloudflare.config.ts` and the `cf` CLI (wrangler not installed); local preview is
  `astro preview` on workerd; build output `.cloudflare/output/v1/`; `session: false` and `imageService: 'passthrough'`
  (S2-008). ADR-0002 Amendment 1: BlueOak-1.0.0, CC0-1.0, 0BSD accepted; argparse (PSF-2.0) and `@img/sharp-*` exceptions
  accepted with conditions. PD-010: `cloudflare.config.ts` → S2-008; `scripts/` scoped per file. PD-011: featured.work
  no-repeat rule (S2-011 render, S2-007 seed, S5-011 design, S6-002 Studio hint). PD-012: new S2-020 (ds wording +
  check-tokens baseline). PD-013: npm audit moderates accepted as R-057.
- ACs refined: S2-001 (wording only), S2-002, S2-006, S2-007, S2-008, S2-010, S2-011, S2-013, S2-016, S2-017, S3-003,
  S3-005, S5-010, S5-011, S6-002. New risks R-056 … R-058.

## S2 review routing (2026-12-18)
- ADR-0017 **PN-1**: the gallery viewer layer-memory guard uses reading M (transient layer only; ceilings unchanged; sum rule,
  ≤ 2 retained photos, S3-011 measures at 390 DPR 2.75 and 1440 DPR 2). **PN-2**: Tier 4 swaps tightened to ≤ 3 per 1000 ms
  window (DEF-S2-018-03). PD-014: S2-020 grows (XS → S) with DEF-S2-019-01/02, viewer.md DA-3/4/6, DEF-S2-018-04 and token
  republish; S2-009/S2-011/S2-012/S3-011 += S2-020; S2-004 gated by AC. PD-015: chapter bar AC 48 → 54 px (approved
  ds-v1.1 focus-ring fix, compensating limits). PD-016: motion DA-1/2/4/5 and DEF-S2-015-09 folded into the S2-018 rework;
  DEF-S2-018-06/07/01/02 carried to S2-012.
- ACs refined: S2-004, S2-009, S2-011, S2-012, S2-014, S2-018, S2-020, S3-011, S3-015, S3-016. New risks R-059, R-060.

## Counts
| Sprint | Tasks | of which user tasks |
|---|---|---|
| S0 | 8 | 1 |
| S1 | 10 | 0 |
| S2 | 20 | 1 |
| S3 | 17 | 5 |
| S4 | 15 | 6 |
| S5 | 12 | 3 |
| S6 | 8 | 0 |
| S7 | 7 | 0 |
| S8 | 9 | 3 |
| **Total** | 106 | 19 |
