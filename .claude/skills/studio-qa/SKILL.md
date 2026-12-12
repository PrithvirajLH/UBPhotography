---
name: studio-qa
description: Invoke the independent qa-performance subagent to run applicable automated, browser, accessibility, performance and security tests against a specific commit of the UB Photography project, then record the resulting evidence and defects.
argument-hint: "[task id, e.g. S2-004; default = tasks in_qa]"
disable-model-invocation: true
---

# /studio-qa — independent QA

Target: $ARGUMENTS (if empty: every task with `status: in_qa`).

1. Confirm the work under test is committed. If the working tree has uncommitted changes for the task, create a
   checkpoint commit first (never push). Set the task's `artifact_version` to that commit hash.
2. Invoke the **qa-performance** subagent with the Agent tool (`subagent_type: qa-performance`). Brief it with the
   task ID, commit hash, acceptance criteria, `required_tests`, the builder's handoff (how to run), and required output
   files (`evidence/tests/QA-<task>-<nn>.json` + `.md`, screenshots, performance artifacts). Do not suggest a verdict.
3. Read the record it wrote and check it matches `docs/EVIDENCE-SCHEMA.md` and the commit under test. Do not edit it.
4. Append the record path to the task's `evidence.tests` (and screenshots/performance paths to their evidence lists).
   - PASS: proceed to post-build creative review if required, otherwise to the done check.
   - FAIL/BLOCKED: set `reopened`, increment `attempt_count` and `state.gate_attempts[task].qa`, add defects to
     `tasks.json.defects` with responsible agents, route fixes, then re-test the new commit.
5. Run `node scripts/validate-studio.mjs`. Report results with the record paths and any environment limitations
   (emulation vs physical device, unavailable browsers, lab vs field metrics).
