# S2-013 AC1 — clean-checkout run (orchestrator)

- Commit: 5342a8d (harness as committed; c32029e changes only 3 lint fixes in tests/qa).
- Method: `git worktree add <scratchpad>/wt-s2013 5342a8d`, then from a clean tree, in Git Bash on Windows 11, Node 26.15.0:
  - `npm ci` → exit 0 (ci.log)
  - `npm run build` → exit 0 (build.log)
  - `node tests/qa/probe-preview.mjs` → exit 0 (probe.log)
  - `QA_BROWSERS=chromium,firefox,webkit QA_WIDTHS=390,1440 node tests/qa/run-playwright.mjs` → exit 0, 18 passed (pw.log)
  - `node tests/qa/run-lighthouse.mjs --task S2-013-cleancheck --path / --runs 1` → exit 1, "LIGHTHOUSE RUN FAILED: Invalid URL" (lh.log).
    Cause: Git Bash (MSYS) rewrites the bare `/` argument into a Windows path. Not a harness defect.
  - Same command with `MSYS_NO_PATHCONV=1` → exit 0; content-encoding br; perf 100, a11y 100, LCP 0.60 s, CLS 0, TBT 0 ms (simulated, emulation) (lh2.log, lh-mobile-1.*).
- Follow-up (low, docs): tests/qa/README.md should note `MSYS_NO_PATHCONV=1` when invoking from Git Bash, or run it from PowerShell.
- Executed by the orchestrator, not qa-performance. This is AC1 reproducibility evidence only; QA-S2-013-01 stays the QA record.
