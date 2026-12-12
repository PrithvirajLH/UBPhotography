---
name: studio-review
description: Invoke the independent creative-reviewer subagent on the latest relevant UB Photography design artifacts or implemented interface, then record its verdict as version-bound evidence in the backlog.
argument-hint: "[task id, e.g. S1-003; default = tasks in_review]"
disable-model-invocation: true
---

# /studio-review — independent creative review

Target: $ARGUMENTS (if empty: every task with `status: in_review` whose `required_approvals` includes `creative`).

1. For each target task, gather: acceptance criteria, deliverable paths, the approved specs it must match, its
   `artifact_version` (commit hash, or a design version label for uncommitted design work — prefer committing first),
   previous review records, and available screenshots. If a running app is required, start the dev server
   in the background and give the reviewer the URL.
2. Invoke the **creative-reviewer** subagent with the Agent tool (`subagent_type: creative-reviewer`). Brief it with
   the task ID, artifact paths/URL, artifact_version, specs, evidence locations and the required output files
   (`evidence/reviews/REV-<task>-<nn>.json` + `.md`). Do not suggest a verdict.
3. Read the record it wrote. Verify the JSON exists and matches `docs/EVIDENCE-SCHEMA.md`. Do not edit it.
4. Append the record path to the task's `evidence.reviews`. Then:
   - APPROVED: keep the task moving to its next gate (QA or done check).
   - REJECTED/BLOCKED: set `reopened`, increment `attempt_count` and `state.gate_attempts[task].creative`, add critical
     and high defects to `tasks.json.defects`, and route corrections to the responsible agent.
5. Run `node scripts/validate-studio.mjs`. Report verdicts, scores, defects and next steps.
