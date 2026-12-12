# Architecture Principles

Concrete technology choices are made as ADRs in `planning/DECISIONS.md` during Sprint 0 (planner + builder). These
principles constrain every ADR.

1. **Simplest architecture that meets the standards.** Add a technology only with a written reason, licence check,
   maintenance check and cost check.
2. **Content contracts first.** A schema-driven section registry (see `ADMIN-REQUIREMENTS.md` §6) is established before
   pages multiply. Static seed content and CMS content share the same validated schemas.
3. **Server-rendered, progressively enhanced.** Pages render meaningful HTML (photos, text, contact) without WebGL or
   client JS; motion and 3D are enhancements loaded later.
4. **Performance budgets are architecture.** Images go through an optimisation pipeline (responsive sizes, modern
   formats, explicit dimensions, focal-point crops). Video is lazy, poster-first, streamed in appropriate formats.
5. **Security by default.** Least privilege, server-side authorization, row-level policies, validated input, secrets in
   environment variables only, `.env.example` documents names not values.
6. **Free-tier, commercial-use infrastructure.** Each service's free-tier limits and commercial-use terms are cited
   with access date. No paid upgrade, purchase, account creation or deployment without user authorisation.
7. **Portable.** Avoid lock-in where cheap to do so: standard Postgres, S3-compatible storage semantics, framework
   features over vendor-only features when equivalent.
8. **Observable.** Meaningful error handling and logging; user-facing errors are helpful, never leak internals.
9. **Testable.** Pure logic separated from IO; independent QA tests live in `tests/qa/`; builder tests live beside code.
10. **Incremental.** Each sprint ends with a runnable, reviewable increment; no big-bang rewrites; completed features are
    preserved and regression-tested.
11. **Accessible by construction.** Semantic HTML first; ARIA only to fill gaps; keyboard parity for every interaction.

## Candidate stack to evaluate (not yet decided)
Next.js (App Router) + TypeScript strict; Tailwind CSS and/or custom CSS with design tokens; Three.js + React Three
Fiber; GSAP (verify current licence terms for commercial use); GLSL; PostgreSQL via Supabase (auth, storage, RLS — verify
free-tier limits and pausing behaviour); Zod; dnd-kit; Playwright + axe-core + Lighthouse for QA. Hosting candidates must
have a free tier permitting commercial use — verify current terms before recommending (some popular hobby tiers do not).

## Repository layout conventions (to be confirmed by ADR)
```
src/            application code (builder)
tests/unit|integration   builder tests      tests/qa/   QA-owned independent tests
docs/technical/ builder technical documentation
design/         design and motion specs/prototypes (designers)
evidence/       review, test, screenshot, performance evidence (reviewers/QA)
planning/       roadmap, backlog, ADRs, retrospectives (planner)
.studio/        orchestrator state
```
