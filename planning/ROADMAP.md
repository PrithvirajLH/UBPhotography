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
(status: draft, awaiting user approval under S0-002).

## Sprints
| Sprint | Deliverable (runnable/reviewable increment) | Key gates |
|---|---|---|
| S0 Discovery & architecture | Vision, IA hypothesis, ADRs, content model + section registry contract, risks, free-tier assessment, refined backlog | User approval of IA and infrastructure |
| S1 Creative direction & motion | 3 visual directions, 3 motion concepts, selected signature direction, tokens, mobile-first key screens, Tier 1–4 prototypes | Creative approval ≥ 90 |
| S2 Foundation + homepage slice | App foundation, auth/content contracts, section registry, cinematic homepage across tiers | QA + creative |
| S3 Portfolio & films | Collections, project stories, mixed galleries, cinematography | QA + creative |
| S4 Brand, services, contact | About, services, contact/booking, inquiry pipeline, SEO; public site complete | QA + creative |
| S5 UB Studio: media & projects | Admin shell, auth, media library, uploads, projects/collections | QA + creative (admin) |
| S6 UB Studio: page builder | Sections add/remove/reorder/hide, editing, drafts, preview, publish | QA + creative (admin) |
| S7 UB Studio: history & settings | Version history, rollback, inquiries, SEO/site settings | QA + creative (admin) |
| S8 Hardening & release readiness | Performance, accessibility, security, full regression, release candidate | All gates; user approval for any deployment |

## Critical path (initial hypothesis)
S0 content model → S1 approved direction → S2 section registry + homepage → S3/S4 public pages → S5 admin auth/media →
S6 page builder → S7 versioning → S8 release.
