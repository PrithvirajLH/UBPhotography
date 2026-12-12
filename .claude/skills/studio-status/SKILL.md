---
name: studio-status
description: Report the UB Photography studio status from persistent evidence — current sprint, completed, active and blocked tasks, review and QA status, outstanding defects, next deliverable and release progress. Use when the user asks where the project stands.
allowed-tools:
  - Read
  - Grep
  - Glob
  - "Bash(node scripts/validate-studio.mjs *)"
  - "Bash(node scripts/validate-gates.mjs *)"
  - "Bash(git status *)"
  - "Bash(git log *)"
  - "PowerShell(node scripts/validate-studio.mjs *)"
  - "PowerShell(node scripts/validate-gates.mjs *)"
  - "PowerShell(git status *)"
  - "PowerShell(git log *)"
---

# /studio-status — evidence-based status report

Read-only. Do not change any file.

1. Read `.studio/state.json`, `planning/tasks.json`, `planning/STATUS.md`, the active sprint plan and the newest
   retrospective. Run `git log --oneline -5` and `git status --short` if Git is available.
2. Run `node scripts/validate-gates.mjs --json` and `node scripts/validate-studio.mjs --json` if Node.js is available;
   otherwise say they could not run.
3. Report, using only what those sources show:
   - **Current sprint** — id, goal, status.
   - **Completed work** — tasks `done`, each with its evidence references. Flag any done task the gate validator rejects.
   - **Active tasks** — `in_progress`, `in_review`, `in_qa`, `reopened` with agent and attempt count.
   - **Blocked tasks** — with exact blockers.
   - **Review status** — latest creative verdict and score per task under review (from `evidence/reviews/*.json`).
   - **QA status** — latest QA verdict and counts per task (from `evidence/tests/*.json`).
   - **Outstanding defects** — open defects by severity.
   - **Next deliverable** — from `state.next_actions` and the sprint plan.
   - **Overall release progress** — closed mandatory sprints / total mandatory sprints, and done mandatory tasks /
     total mandatory tasks, as raw counts. Do not invent percentages beyond these ratios and do not estimate effort.
4. State clearly that counts reflect recorded evidence, not a quality judgement.
