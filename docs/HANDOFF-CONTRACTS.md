# Handoff Contracts

Every delegation is a contract. The orchestrator sends a **brief**; the agent returns a **handoff block**. A handoff
missing required fields is returned to the agent, not patched by the orchestrator.

## Orchestrator → agent brief (all agents)
```
TASK BRIEF
task: <id> — <title> | sprint: <id> | attempt: <n of 4>
goal: <business objective>
acceptance_criteria: [...]
inputs: [paths to specs, approved reviews, prior handoffs, defects to fix]
owned_paths: [paths this agent may write for this task]
do_not_touch: [paths owned by parallel tasks]
artifact_version_under_review/test: <commit or label>   # reviewers and QA only
return: <handoff block name below>
```

## Handoff blocks
The full templates live in each agent definition. Required fields:

| Block | From | Required fields |
|---|---|---|
| PLANNER HANDOFF | product-planner | sprint, action, changed_files, ready_tasks (id, agent, depends_on, files_owned), parallel_lanes, decisions_needed_from_user, risks_changed, blockers, validation |
| MOTION HANDOFF | motion-designer | task, artifact_version, deliverables, prototype_run, measurements (labelled emulation/physical), tiers_specified, open_questions, needs_review_by |
| UI HANDOFF | ui-ux-designer | task, artifact_version, deliverables, prototype_run, breakpoints_covered, tokens, states_covered, a11y_notes, open_questions, needs_review_by |
| REVIEW HANDOFF | creative-reviewer | task, artifact, artifact_version, verdict, score + applicable categories, record path, defects, re_review |
| BUILD HANDOFF | fullstack-builder | task, defect_fixes, changed_files, new_dependencies (licence), commands_run (exit codes), how_to_run, spec_versions_implemented, deviations_from_spec, known_limitations, ready_for |
| QA HANDOFF | qa-performance | task, artifact_version (commit), verdict, summary, record path, environment, performance_lab, field_data, defects, retest_requirements |

**Common field: `ac_map`.** This is required in every handoff block that delivers work against a task: planner, motion,
UI and build. It lists each acceptance criterion of the task with `met` / `partial` / `not_met` and the file path (with
a section or line) that shows it. The orchestrator re-checks each row independently; a self-check is not a pass.
This was added after the S0 retrospective (P-02).

## Cross-agent contracts
- **Design → Build:** builder implements only spec versions with an APPROVED creative review; tokens come only from
  `design/design-system/tokens.json`; motion from `design/motion/*` at the approved version.
- **Motion ↔ UI:** motion-designer owns motion values; ui-ux-designer publishes them in the token file. Disagreements
  are resolved by the orchestrator with creative-reviewer input, recorded in `planning/DECISIONS.md`.
- **Build → QA:** QA tests a commit hash, never a working tree. The builder's `how_to_run` must work from a clean checkout
  plus documented env var names.
- **QA/Review → Orchestrator:** verdicts are recorded as JSON per `EVIDENCE-SCHEMA.md`. The orchestrator references
  them in the task; it never edits them.
- **Defects:** each has id `DEF-<task>-<nn>`, severity, responsible agent, reproduction/location, required correction.
  The fixing agent references defect ids in its handoff; the original gate verifies them.
