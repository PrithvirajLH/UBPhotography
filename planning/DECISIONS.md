# Architecture & Product Decisions (ADRs)

Owner: product-planner (records); fullstack-builder (technical assessment); user (decisions requiring authorisation).
Format: `ADR-NNNN — Title` · Status (proposed | accepted | superseded by ADR-x) · Date · Context · Options · Decision ·
Consequences · Sources (URL + access date).

---

## ADR-0001 — Native Claude Code multi-agent studio
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** The project needs specialised planning, design, review, build and QA roles with independent gates and
  persistent state across sessions.
- **Decision:** Use six native project subagents in `.claude/agents/`, orchestration as project skills in
  `.claude/skills/`, file-based state (`.studio/state.json`, `planning/tasks.json`), evidence records validated by
  `scripts/validate-gates.mjs`, and per-agent `PreToolUse` hooks restricting file-tool writes to each role's paths.
  Studio subagents cannot spawn subagents; the main session orchestrates.
- **Consequences:** Hooks and validators require Node.js. Shell-based writes are not hook-guarded (see R-008).
  Structural validation does not replace creative or functional verification.
- **Sources:** https://code.claude.com/docs/en/sub-agents, https://code.claude.com/docs/en/skills,
  https://code.claude.com/docs/en/hooks, https://code.claude.com/docs/en/permissions (accessed 2026-12-12).

## UD-001 — User direction: mobile users are the first priority (2026-12-12)
- **Source:** user, in session (orchestrator recorded verbatim intent: "1st preference is mobile users").
- **Decision:** In every trade-off (layout, contact pattern, motion tier, media weight, performance budget, review
  scoring), the mobile visitor's experience wins over desktop. Desktop is designed as an enhancement of mobile.
- **Consequences:** product-planner, ui-ux-designer, motion-designer, creative-reviewer and qa-performance treat mobile
  results as the primary pass/fail signal; open S0-002 decisions (e.g. D2 contact pattern) are evaluated mobile-first.

## UD-002 — User decisions on S0-002 (IA) and S0-003 (infrastructure) (2026-12-12)
- **Source:** user, in session via structured questions; recorded by orchestrator. Binds to commit e62393b.
- **S0-002:** D1 page list approved as proposed (Films remains its own top-level item, D4); D2 Pattern A — one
  always-visible Contact button opening a sheet (≤ 2 taps); D3 order WhatsApp, Call, Form, Email; D5 no prices, one
  Services page; D6 city/region only, no street address; D7 brand facts as marked placeholders for now; D8 team drafts
  placeholder privacy/image-copyright text for owner review (not legal advice); D9 owner HAS real testimonials to supply
  (testimonials section is IN scope, content owner-supplied, never fabricated); D10 social links only, no embeds;
  D11 English only for first release (i18n-ready structure).
- **S0-003:** I1 recommended set approved for planning (Cloudflare Workers hosting, Neon Postgres, Better Auth + TOTP,
  Cloudflare R2, Resend, Turnstile, Cloudflare Web Analytics + own counters); I2 Neon Singapore; I3 a payment card may
  be added to Cloudflare for R2 with a usage alert IF required (account creation itself remains a separate approval);
  I4 Mux Free for films (accepts badge and 10-video cap; YouTube click-to-load facade is the fallback beyond the cap);
  I5 owner has NO domain yet — R2 custom domain and Resend sending domain depend on a future domain purchase decision;
  I6 Cloudflare Web Analytics + own anonymous counters.
- **Not approved by this:** any account creation, purchase, domain registration or deployment (each a separate task).
