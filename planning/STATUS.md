# Studio Status

_Written from `planning/tasks.json` facts (and the review/gate records it cites). Counts are not quality claims._
Updated: 2026-12-18 by product-planner (S1 retrospective / S2 plan). The orchestrator owns status transitions.

- **Phase:** sprint_active. `sprints[S1].status` is still `active` with all tasks done; closure is recommended
  (`planning/retrospectives/S1-retrospective.md` §7). The orchestrator closes it.
- **S0 Discovery & architecture:** **closed**. 8/8 done; checkpoint `8d3469a`; retrospective
  `planning/retrospectives/S0-retrospective.md`.
- **S1 Creative direction & motion:** **10/10 done**. `validate-gates --sprint S1` PASS (re-run 2026-12-18 at `6824a70`).
  `checkpoint_commit` and `retrospective` fields are not set yet (orchestrator).
  - Creative gates (score @ artifact_version, attempts): S1-002 90.0 @ `cf6d43a` (1); S1-003 94.1 @ `8ed9a9e` (3);
    S1-005 95.3 @ `bff462f` (2); S1-006 90.6 @ `da1e8eb` (1); S1-007 93.8 @ `030c7ff` (1); S1-008 92.5 @ `3a2b7a7` (1)
  - Records: S1-001 assets @ `13a6633`; S1-004 ADR-0016 @ `8191b7a`; S1-009 ADR-0017 @ `dac1255`; S1-010 HANDOFF-S1 +
    demo @ `f8adbcf` (`design/HANDOFF-S1.md`, `evidence/demo/S1-010/demo-log.txt`)
  - Decisions: ADR-0016 (D1 "Salon" + Concept C "The Easel"); ADR-0017 + Amendment 1 (raw WebGL2 Tiers 1/2, ≤ 40 KB
    gzip gate, `mobileT2Route` unset, binding §8.3 flash reading; builder concurrence pending in S2-009); PD-006 … PD-009
- **S2 Foundation & cinematic homepage slice:** **planned** (`planning/sprints/S2-plan.md`). 19 tasks: 4 `ready`, 15 `backlog`.
  - Ready: **S2-001** scaffold (fullstack-builder), **S2-018** motion spec v3 + prototype v2 (motion-designer),
    **S2-015** S3 motion specs (motion-designer), **S2-019** ui-home v1.1 (ui-ux-designer)
  - User task: S2-016 owner device check (after S2-017). No S2 task needs an account, purchase or deployment.
- **S3–S8:** planned; 68 tasks, all `backlog`.
- **Backlog total:** 105 tasks (18 done, 4 ready, 83 backlog).
- **Defects (`defects[]`, 53):** 0 open critical/high. 15 recorded `open`:
  - carried to S2-018: DEF-S1-005-08 (low), DEF-S1-006-01/02/03 (medium), DEF-S1-006-04/05/06/07 (low)
  - carried to S2-019: DEF-S1-008-01 (medium), DEF-S1-008-02/03/04/05 (low)
  - DEF-S1-003-17/18 (low): still `open` in `defects[]` but verified by the reviewer in REV-S1-005-01. The orchestrator
    should update the records (S1 retrospective P-11).
- **Release:** `not_ready`.
- **Open user decisions (none block S2 start):** domain name (future purchase, not needed in S2); brand facts B1–B26
  and real testimonials (`PLACEHOLDER — owner to supply`); S2-016 device check and LAN/firewall consent (ask at S2
  start); default-applies questions: placeholder testimonials in public builds (default hidden), `salon.stone` + `neel`
  options (default keep).
