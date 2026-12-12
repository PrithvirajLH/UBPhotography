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
