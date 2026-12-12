# Risk Register

Owner: product-planner. Scale: Likelihood/Impact = L/M/H.

| ID | Risk | L | I | Owner | Mitigation | Trigger | Status |
|---|---|---|---|---|---|---|---|
| R-001 | Node.js and Git not installed on the development machine; validators, tests, builds and checkpoints cannot run | H | H | orchestrator | User installs Node.js LTS and Git (or consents to install) before Sprint 0 work that needs them | Any validator/test/commit step | mitigated 2026-12-12 (Node v26.15.0, Git 2.56.1 installed with user consent) |
| R-002 | WebGL performance on mid/low-end Android degrades experience | H | H | motion-designer | Tiers 1–4, measured-FPS downgrade, Tier 4 excellence, budgets | FPS < 50 on Tier 2 test | open |
| R-003 | iOS Safari WebGL/video quirks (memory limits, autoplay policies, context loss) | M | H | motion-designer / builder | Texture caps, context-loss handling, muted inline poster-first video | QA WebKit failures | open |
| R-004 | Free-tier limits or terms (commercial use, project pausing, bandwidth) | M | H | product-planner | S0-003 assessment with sources; fallbacks per service | Terms change or limits hit | open |
| R-005 | Missing owner-supplied brand facts and real portfolio media | H | M | orchestrator | Labelled placeholders; licensed demo assets; user-approval tasks | Content needed for review | open |
| R-006 | Physical-device testing unavailable to agents | H | M | qa-performance | Emulation labelled honestly; request owner device checks at S2, S4, S8 | Release readiness | open |
| R-007 | Third-party library licence terms (e.g. animation libraries) restrict commercial use | L | H | fullstack-builder | Licence check in ADRs before install | New dependency | open |
| R-008 | Agents writing outside their role via shell commands (hooks only guard file tools) | M | M | orchestrator | Diff review per handoff; ownership in briefs; QA scans | Unexpected changes in `git status` | open |
