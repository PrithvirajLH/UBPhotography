# Product Backlog (human-readable mirror)

Source of truth: `planning/tasks.json`. This file is regenerated/updated by product-planner after each refinement.

## Epics (initial)
| Epic | Name | Sprints |
|---|---|---|
| E00-DISCOVERY | Discovery, architecture, planning | S0 |
| E01-CREATIVE | Visual identity, design system, motion direction | S1 |
| E02-FOUNDATION | App foundation, section registry, auth contracts | S2 |
| E03-HOME | Cinematic homepage & signature 3D | S2 |
| E04-PORTFOLIO | Collections, project stories, galleries, films | S3 |
| E05-BRAND-CONTACT | About, services, contact, inquiries, SEO | S4 |
| E06-STUDIO-MEDIA | Admin shell, media library, uploads, projects | S5 |
| E07-STUDIO-BUILDER | Page builder, drafts, preview, publishing | S6 |
| E08-STUDIO-ADVANCED | Versions, rollback, inquiries, settings, SEO config | S7 |
| E09-RELEASE | Optimisation, accessibility, security, regression | S8 |

## Sprint 0 tasks
| ID | Title | Agent | Depends on | Status |
|---|---|---|---|---|
| S0-001 | Repository, environment and toolchain audit | product-planner | — | ready |
| S0-002 | Vision, audience, IA hypothesis, conversion journeys | product-planner | S0-001 | backlog |
| S0-003 | Free-tier commercial-use infrastructure assessment | product-planner | S0-001 | backlog |
| S0-004 | Architecture ADRs (with builder assessment) | product-planner | S0-002, S0-003 | backlog |
| S0-005 | Content model & section registry contract | product-planner | S0-002, S0-004 | backlog |
| S0-006 | Risk register | product-planner | S0-004 | backlog |
| S0-007 | Refined roadmap and S1–S8 backlog | product-planner | S0-002, S0-004, S0-005, S0-006 | backlog |
| S0-008 | User approval: QA browsers, devDependency downloads, Claude Code restart | user (via orchestrator) | S0-001 | backlog |

Sprint plan: `planning/sprints/S0-plan.md`. Environment audit: `planning/sprints/S0-environment-audit.md`.

Sprints S1–S8 tasks: to be created in S0-007.
