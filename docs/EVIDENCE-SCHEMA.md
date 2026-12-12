# Evidence Schema

All evidence is file-based and referenced from `planning/tasks.json`. `scripts/validate-gates.mjs` checks these
structures deterministically. **A record's existence proves nothing by itself** — gates check verdicts, counts,
recomputed scores and version binding. Structural validity is not creative or functional verification.

Paths are repository-relative with forward slashes. Times are ISO 8601 UTC.

## Task (`planning/tasks.json` → `tasks[]`)
```jsonc
{
  "id": "S2-003",                 // S<sprint>-<nnn>, unique, never reused
  "epic": "E03-HOME",
  "sprint": "S2",                 // must exist in sprints[]
  "title": "...",
  "type": "planning|research|design|motion|implementation|qa|ops",
  "business_objective": "...",
  "priority": "P0|P1|P2|P3",
  "complexity": "XS|S|M|L|XL",
  "recommended_agent": "product-planner|motion-designer|ui-ux-designer|creative-reviewer|fullstack-builder|qa-performance|orchestrator|user",
  "dependencies": ["S2-001"],     // valid ids, acyclic
  "scope": ["..."], "out_of_scope": ["..."], "deliverables": ["..."],
  "acceptance_criteria": ["..."], // non-empty
  "required_tests": ["..."],
  "required_approvals": ["creative", "qa", "user"],   // implementation tasks MUST include "qa"
  "security": "...", "accessibility": "...", "performance": "...",
  "mandatory": true,              // required for sprint closure
  "artifact_version": "a1b2c3d",  // commit hash (or design label) the current approvals must match
  "evidence": {
    "artifacts": ["path", "..."],         // deliverables that exist on disk
    "agent_outputs": ["path to saved handoff, optional"],
    "design_specs": ["design/..."],
    "reviews": ["evidence/reviews/REV-S2-003-01.json"],
    "tests": ["evidence/tests/QA-S2-003-01.json"],
    "screenshots": ["evidence/screenshots/S2-003/..."],
    "performance": ["evidence/performance/S2-003/..."],
    "builds": [{ "command": "npm run build", "exit_code": 0, "commit": "a1b2c3d", "at": "..." }],
    "commits": ["a1b2c3d"],
    "approvals": [{ "type": "user", "approved_by": "owner", "date": "...", "artifact_version": "a1b2c3d", "note": "..." }]
  },
  "status": "backlog|ready|in_progress|in_review|in_qa|done|blocked|reopened|deferred",
  "blockers": ["text"] ,          // or [{ "description": "...", "status": "open|resolved" }]
  "attempt_count": 0
}
```

## Defect (`tasks.json` → `defects[]`)
```json
{ "id": "DEF-S2-003-01", "task_id": "S2-003", "severity": "critical|high|medium|low",
  "status": "open|in_progress|fixed|verified|closed|wont_fix", "found_by": "qa-performance",
  "responsible_agent": "fullstack-builder", "summary": "...", "report": "evidence/tests/QA-S2-003-01.md",
  "found_in": "a1b2c3d", "fixed_in": null, "verified_in": null }
```
Blocking = severity critical/high AND status not in {verified, closed}. Critical/high may not be `wont_fix`.

## Sprint (`tasks.json` → `sprints[]`)
```json
{ "id": "S2", "name": "...", "goal": "...", "status": "planned|active|closed|cancelled", "mandatory": true,
  "plan": "planning/sprints/S2-plan.md", "retrospective": "planning/retrospectives/S2-retrospective.md",
  "checkpoint_commit": "a1b2c3d" }
```
Closing requires: all mandatory tasks done, retrospective file exists, checkpoint commit recorded.

## Release (`tasks.json` → `release`)
`{ "status": "not_ready|candidate|ready|approved", "approval": { "approved_by", "date", "commit" } }`
`ready`/`approved` require all mandatory sprints closed and no blocking defects; `approved` requires the user record.

## Creative review record — `evidence/reviews/REV-<task>-<nn>.json`
```json
{
  "schema": "ubstudio.review/v1", "id": "REV-S2-003-01", "type": "creative_review", "task_id": "S2-003",
  "artifact": "http://localhost:3000/ or design/...", "artifact_version": "a1b2c3d",
  "reviewer": "creative-reviewer", "reviewed_at": "2026-12-12T10:00:00Z",
  "evidence_inspected": ["evidence/screenshots/S2-003/home-375-chromium.png"],
  "applicable_categories": ["original_art_direction", "..."],
  "scores": { "original_art_direction": { "score": 18, "max": 20, "notes": "..." } },
  "normalization": "sum(score)/sum(max) over applicable categories x 100, 1 decimal",
  "overall_score": 91.6,
  "verdict": "APPROVED|REJECTED|BLOCKED",
  "defects": [{ "id": "DEF-S2-003-02", "severity": "medium", "status": "open", "location": "...",
                "description": "...", "required_correction": "...", "responsible_agent": "fullstack-builder" }],
  "re_review_requirements": "...",
  "report": "evidence/reviews/REV-S2-003-01.md"
}
```
Gate: latest record for the task's current `artifact_version` must be APPROVED, from `creative-reviewer`, list
inspected evidence, have category maxima matching the rubric, a stated score equal to the recomputed score (±0.5),
score ≥ 90, and no unresolved critical/high defects.

## QA report record — `evidence/tests/QA-<task>-<nn>.json`
```json
{
  "schema": "ubstudio.qa/v1", "id": "QA-S2-003-01", "type": "qa_report", "task_id": "S2-003",
  "artifact_version": "a1b2c3d", "tester": "qa-performance", "tested_at": "2026-12-12T11:00:00Z",
  "environment": { "kind": "emulation|desktop|physical", "os": "...", "node": "...", "browsers": ["chromium"],
                   "viewports": [320, 375, 1440], "network": "...", "cpu_throttle": "4x", "physical_devices": [] },
  "summary": { "total": 12, "passed": 12, "failed": 0, "blocked": 0 },
  "cases": [{ "id": "TC-01", "title": "...", "criterion": "G-01", "expected": "...", "actual": "...",
              "status": "pass|fail|blocked", "evidence": ["..."] }],
  "performance": { "lab": { "lighthouse_performance": 93, "lighthouse_accessibility": 98, "lcp_s": 1.9, "cls": 0.02,
                            "tbt_ms": 120, "report": "evidence/performance/S2-003/lh-mobile.json" },
                   "field": null, "fps": { "value": 58, "method": "...", "device": "..." } },
  "defects": [],
  "verdict": "PASS|FAIL|BLOCKED",
  "report": "evidence/tests/QA-S2-003-01.md"
}
```
Gate: latest record for the current `artifact_version` must be PASS from `qa-performance`, with integer counts that
add up and match the cases, total > 0, failed = 0, blocked = 0, an environment block, and no unresolved
critical/high defects.

Templates: `evidence/templates/`.
