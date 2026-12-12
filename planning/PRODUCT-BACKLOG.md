# Product Backlog (human-readable mirror)

Source of truth: `planning/tasks.json` (owner of content: product-planner; status and evidence: orchestrator). This mirror was
regenerated from tasks.json by S0-007 on 2026-12-12. Full scope, acceptance criteria, owned paths and traceability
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

## S0 — Discovery & architecture (8 tasks, sprint active)

Goal: Product vision, IA hypothesis, architecture ADRs, content model and section registry contract, risk register, free-tier assessment, refined S1-S8 backlog.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S0-001 | Repository, environment and toolchain audit | planning | product-planner | — | — | done |
| S0-002 | Product vision, audience, information architecture hypothesis and conversion journeys | planning | product-planner | user | S0-001 | done |
| S0-003 | Free-tier, commercial-use infrastructure assessment | research | product-planner | user | S0-001 | done |
| S0-004 | Architecture strategy ADRs (with fullstack-builder technical assessment) | planning | product-planner | — | S0-002, S0-003 | done |
| S0-005 | Content model and section registry contract | planning | product-planner | — | S0-002, S0-004 | done |
| S0-006 | Technical risk register and mitigations | planning | product-planner | — | S0-004 | done |
| S0-007 | Refined release roadmap and S1-S8 backlog with acceptance criteria | planning | product-planner | — | S0-002, S0-004, S0-005, S0-006 | in_progress |
| S0-008 | User approval: QA browser binaries and project devDependency downloads; Claude Code restart for hooks | ops | user | user | S0-001 | done |

## S1 — Creative direction & motion prototypes (10 tasks, sprint planned)

Goal: Three visual directions and three motion concepts, the selected signature direction (ADR-0016), signature motion spec with tiers/budgets/tokens (ADR-0017), design system tokens and components, mobile-first homepage and shell designs, Tier 1-4 motion prototypes; creative approval >= 90 on each.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S1-001 | Licensed demonstration asset set and licence log | research | ui-ux-designer | — | S0-002, S0-005 | ready |
| S1-002 | Visual research and three visual directions (mobile 390 px first) | design | ui-ux-designer | creative | S0-002, S0-005, S0-008, S1-001 | backlog |
| S1-003 | Motion research and three original photography-derived motion concepts | motion | motion-designer | creative | S0-002, S0-004, S0-005 | ready |
| S1-004 | ADR-0016: selected visual direction and signature motion concept | planning | product-planner | — | S1-002, S1-003 | backlog |
| S1-005 | Signature motion specification, tiers 1-4, budgets and motion tokens (with motion-accessibility criteria) | motion | motion-designer | creative | S1-004 | backlog |
| S1-006 | Signature motion prototypes for Tiers 1-4 with emulation measurements | motion | motion-designer | creative | S1-005, S1-001, S0-008 | backlog |
| S1-007 | Design system: tokens.json and core component specifications | design | ui-ux-designer | creative | S1-004, S1-005 | backlog |
| S1-008 | Homepage and global shell designs, mobile-first (S2 section layouts at every breakpoint) | design | ui-ux-designer | creative | S1-007, S1-005, S0-008 | backlog |
| S1-009 | ADR-0017: motion budget refinement and registry enum binding (motion/theme names) | planning | product-planner | — | S1-005, S1-007 | backlog |
| S1-010 | S1 integration: design handoff index and sprint demo | ops | orchestrator | — | S1-006, S1-008, S1-009 | backlog |

## S2 — Foundation & cinematic homepage slice (17 tasks, sprint planned)

Goal: Foundation scaffold (toolchain, QA devDependencies, budgets, tokens, registry, sanitisation, security headers) and the cinematic homepage vertical slice across motion tiers on the static seed adapter; dual-track S3 designs.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S2-001 | Foundation scaffold: Astro 7 + Cloudflare adapter, toolchain, lint, tests, QA devDependencies | implementation | fullstack-builder | qa | S0-004, S0-008 | backlog |
| S2-002 | Performance budget script (build-failing) with per-route report | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-003 | Design-token pipeline (tokens.json -> tokens.css) and hard-coded value lint | implementation | fullstack-builder | qa | S2-001, S1-007, S1-010 | backlog |
| S2-004 | Section registry core: shared types, SectionDefinition, typed renderer map, upcaster harness | implementation | fullstack-builder | qa | S2-001, S1-009 | backlog |
| S2-005 | Security: sanitisation library (T1/T2 normalisers, rich-text AST, URL allowlist, phone/email, JSON-LD serialiser) | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-006 | Seed media pipeline (sharp) and <Picture> component; real-photo budget validation | implementation | fullstack-builder | qa | S2-001, S1-001 | backlog |
| S2-007 | Static seed adapter -> LiveSnapshot and seed content with PLACEHOLDER labelling | implementation | fullstack-builder | qa | S2-004, S2-005, S2-006 | backlog |
| S2-008 | Security baseline: response headers, hash-based CSP, framing rules, secrets guard | implementation | fullstack-builder | qa | S2-001 | backlog |
| S2-009 | Motion runtime: TierController, GPU registry, lazy loader; motion chunk budget measured with and without GSAP | implementation | fullstack-builder | qa | S2-002, S1-006, S1-009 | backlog |
| S2-010 | Global shell: header, navigation, Contact button + sheet, footer, skip link, PLACEHOLDER label | implementation | fullstack-builder | qa, creative | S2-003, S2-007, S1-008 | backlog |
| S2-011 | Homepage sections and composition (Tier 4 path first): hero.cinematic, signature.experience still, featured.work, collections.strip, teaser.link, contact.cta | implementation | fullstack-builder | qa, creative | S2-010, S2-006, S2-004 | backlog |
| S2-012 | Signature experience Tiers 1-3 on the homepage (disposal, context loss, motion accessibility) | implementation | fullstack-builder | qa, creative | S2-009, S2-011 | backlog |
| S2-013 | Independent QA harness: Playwright projects, axe, Lighthouse on compressed responses | qa | qa-performance | — | S2-001, S0-008 | backlog |
| S2-014 | S3 page designs (dual-track): work index, collection, project story, films, gallery viewer, film player states | design | ui-ux-designer | creative | S1-007, S1-008 | backlog |
| S2-015 | S3 motion specs: gallery reveals, viewer transitions, film facade transitions | motion | motion-designer | creative | S1-005, S1-006 | backlog |
| S2-016 | User task: owner physical-device check #1 (S2 homepage) on a mid-range Android phone and an iPhone | ops | user | user | S2-017 | backlog |
| S2-017 | S2 integration: regression on the integrated commit and sprint demo (runnable homepage increment) | qa | qa-performance | qa | S2-002, S2-003, S2-005, S2-007, S2-008, S2-010, S2-011, S2-012, S2-013 | backlog |

## S3 — Portfolio, collections & cinematography (14 tasks, sprint planned)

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
| S3-011 | Accessible gallery viewer: swipe, keyboard, zoom, captions (P6, P17) | implementation | fullstack-builder | qa, creative | S3-010 | backlog |
| S3-012 | Films: films.index, film.feature, poster-first native playback, YouTube facade, CSP hosts (N5, P7) | implementation | fullstack-builder | qa, creative | S3-007, S2-014, S2-015, S2-017, S3-008 | backlog |
| S3-013 | S4 page designs (dual-track): about, services, contact + inquiry form states, testimonials, recognition, social, legal, 404 | design | ui-ux-designer | creative | S1-007, S1-008 | backlog |
| S3-014 | S3 integration: regression on the integrated commit and sprint demo (runnable portfolio increment) | qa | qa-performance | qa | S3-009, S3-010, S3-011, S3-012, S3-005, S3-006, S3-007 | backlog |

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

## S7 — UB Studio: history, inquiries & SEO (6 tasks, sprint planned)

Goal: Version history and restore, site/studio settings, inquiries inbox with retention, audit viewer; owner acceptance list as e2e tests.

| ID | Title | Type | Agent | Approvals | Depends on | Status |
|---|---|---|---|---|---|---|
| S7-001 | Version history, restore, refreshMedia and pruning (PB15-PB16) | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S5-003 | backlog |
| S7-002 | Site and studio settings (ST1-ST5, ST13): navigation, branding (raster logo, favicon profile), contact details, social links, SEO defaults, theme within tokens | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S5-003 | backlog |
| S7-003 | Inquiries inbox (ST9-ST12): status, notes, CSV export with formula guard, retention and deletion control | implementation | fullstack-builder | qa, creative | S6-008, S6-007, S4-009, S4-003, S5-003 | backlog |
| S7-004 | Audit viewer and audit completeness for publish, restore and delete | implementation | fullstack-builder | qa, creative | S7-001, S7-003 | backlog |
| S7-005 | Owner acceptance list OA1-OA10 as end-to-end tests (ADMIN §7) | qa | qa-performance | qa | S7-001, S7-002, S7-003, S7-004 | backlog |
| S7-006 | S7 integration: regression on the integrated commit and sprint demo (feature-complete UB Studio) | qa | qa-performance | qa | S7-005 | backlog |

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

## Counts
| Sprint | Tasks | of which user tasks |
|---|---|---|
| S0 | 8 | 1 |
| S1 | 10 | 0 |
| S2 | 17 | 1 |
| S3 | 14 | 5 |
| S4 | 15 | 6 |
| S5 | 12 | 3 |
| S6 | 8 | 0 |
| S7 | 6 | 0 |
| S8 | 9 | 3 |
| **Total** | 99 | 19 |
