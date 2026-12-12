# S0-001 — Repository, environment and toolchain audit

- **Task:** S0-001 · **Sprint:** S0 · **Author:** product-planner · **Audited:** 2026-12-12 (~15:53 UTC, from npm log timestamp)
- **Machine:** Windows 11 Pro 10.0.26300 (build 26300, 64-bit), 12th Gen Intel Core i7-12700K (20 logical CPUs),
  31.8 GB RAM, 123.8 GB free on C:. Shells: Windows PowerShell 5.1.26100.10248; Git Bash (Claude Code Bash tool).
- **Method:** read-only probes. Nothing was installed, no accounts were created, no `.env` or credential file was read.
  Only boolean "is set" checks were made for Git identity; values were not printed.

## 1. Commands run (verbatim) and real output

PowerShell, after refreshing PATH from the registry (the Claude Code Git Bash PATH contains no Node.js entry — see §4):
```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
node --version; npm --version; npx --version; git --version
pnpm --version; yarn --version; corepack --version
(Get-Command python).Source; python --version; py --version
claude --version; winget --version
(Get-Command node).Source; (Get-Command git).Source; $PSVersionTable.PSVersion.ToString()
```
Output:
```
--- node      v26.15.0
--- npm       11.21.3
--- npx       11.21.3
--- git       git version 2.56.1.windows.2
--- pnpm      not found
--- yarn      not found
--- corepack  not found
--- python    C:\Users\user\AppData\Local\Microsoft\WindowsApps\python.exe
              Python was not found; run without arguments to install from the Microsoft Store, or disable this
              shortcut from Settings > Apps > Advanced app settings > App execution aliases.
--- py        not found
--- claude    2.1.346 (Claude Code)
--- winget    v1.30.320
--- where node  C:\Program Files\nodejs\node.exe
--- where git   C:\Program Files\Git\cmd\git.exe
--- PS        5.1.26100.10248
```

Browsers — probe of standard install paths and file `VersionInfo.ProductVersion`:
```powershell
foreach ($p in $paths) { if (Test-Path $p) { "$p => FOUND " + (Get-Item $p).VersionInfo.ProductVersion } else { "$p => not present" } }
Get-ChildItem "$env:LOCALAPPDATA\ms-playwright"; [bool]$env:PLAYWRIGHT_BROWSERS_PATH
npm ls -g --depth=0; npm config get prefix
```
Output:
```
C:\Program Files\Google\Chrome\Application\chrome.exe => FOUND 159.0.8154.58
C:\Program Files (x86)\Google\Chrome\Application\chrome.exe => not present
C:\Users\user\AppData\Local\Google\Chrome\Application\chrome.exe => not present
C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe => FOUND 159.0.4402.55
C:\Program Files\Microsoft\Edge\Application\msedge.exe => not present
C:\Program Files\Mozilla Firefox\firefox.exe => not present
C:\Program Files (x86)\Mozilla Firefox\firefox.exe => not present
C:\Users\user\AppData\Local\Mozilla Firefox\firefox.exe => not present
--- Playwright cache: C:\Users\user\AppData\Local\ms-playwright => not present
--- PLAYWRIGHT_BROWSERS_PATH env set: False
--- npm ls -g: npm error enoent ENOENT: no such file or directory, lstat 'C:\Users\user\AppData\Roaming\npm'
--- npm global prefix: C:\Users\user\AppData\Roaming\npm   (directory does not exist => no global npm packages)
```

Optional CLIs (`Get-Command <name>`):
```
docker => not found        supabase => not found     vercel => not found     netlify => not found
wrangler => not found      gh => not found           ffmpeg => not found
wsl => C:\WINDOWS\system32\wsl.exe   (wsl.exe --list --quiet returned no distributions)
code => C:\Users\user\AppData\Local\Programs\Microsoft VS Code\bin\code.cmd
```

Git and repository:
```
git config --global user.name / user.email  -> set: False / False
git config --local  user.name / user.email  -> set: True / True   (values not printed)
git config --get core.autocrlf              -> false   (.gitattributes present)
git status --short --branch                 -> ## main;  M .studio/state.json;  M planning/tasks.json  (orchestrator's S0 activation, uncommitted)
git log --oneline -20                       -> 57e8da8 Record bootstrap checkpoint in studio state
                                               0a3162f Bootstrap UB Photography autonomous AI studio
git remote -v                               -> (none)
git ls-files | Measure-Object               -> 53 tracked files
Test-Path package.json                      -> False (no application code or npm project yet)
```

Bash tool PATH (`echo "$PATH" | tr ':' '\n' | grep -i -E "node|git"`; `command -v node`):
```
/c/Users/user/AppData/Roaming/Code/User/globalStorage/github.copilot-chat/debugCommand
PATH has node in bash: no
```

Studio validators (PowerShell, PATH refreshed):
```
node scripts/validate-studio.mjs   -> 52 passed, 0 warning(s), 0 error(s).  exit=0   (baseline before planning edits)
node --test scripts/tests/          -> tests 30, pass 30, fail 0
```

## 2. Tool inventory

| Tool | Version / state | Needed for | Status |
|---|---|---|---|
| Node.js | **v26.15.0** (`C:\Program Files\nodejs`) — "Latest LTS", codename Lithium, per nodejs.org (accessed 2026-12-12) | Validators, hooks, app build, QA | OK (meets ≥ 20) |
| npm | **11.21.3** | Dependencies, scripts | OK |
| npx | **11.21.3** | Playwright, Lighthouse, tsc, eslint | OK |
| Git | **2.56.1.windows.2**; repo-local identity set; no remote | Checkpoints, worktrees | OK |
| pnpm | not installed | Not required (npm is sufficient; ADR S0-004 to confirm) | n/a |
| yarn | not installed | Not required | n/a |
| corepack | not installed (not shipped on PATH with this Node build) | Only if pnpm/yarn chosen | n/a |
| Python | **not installed** (only the Microsoft Store alias stub exists); `py` not found | Not required by any planned task | n/a — re-evaluate only if an ADR introduces a Python tool |
| Claude Code | **2.1.346** (`claude --version`; matches `.studio/state.json.environment.claude_code_version`) | Studio | OK |
| winget | v1.30.320 | Only for user-approved installs | present |
| Google Chrome | **159.0.8154.58** | Manual checks; Playwright `channel: 'chrome'` | OK |
| Microsoft Edge | **159.0.4402.55** | Manual checks; Playwright `channel: 'msedge'` | OK |
| Firefox (desktop) | not installed | Not required if Playwright Firefox is installed | covered by S0-008 |
| Playwright browsers (Chromium, Firefox, WebKit) | **not installed** (no `%LOCALAPPDATA%\ms-playwright`, `PLAYWRIGHT_BROWSERS_PATH` unset) | QA G-08 cross-browser e2e; review screenshots | **missing — R-009, S0-008** |
| Playwright / Lighthouse / axe-core npm packages | not installed (no `package.json`, no global packages) | QA from S1 prototypes / S2 | planned project devDependencies; download consent in S0-008 |
| Docker | not installed; WSL present but no distribution | Only if a containerised local DB (e.g. local Supabase stack) is chosen | **R-010** (ADR S0-004 decides) |
| ffmpeg | not installed | Video posters/renditions if processed locally | **R-011** (ADR S0-004 media pipeline decides) |
| Supabase / Vercel / Netlify / Wrangler CLIs | not installed | Only with account/deployment, which need user approval | n/a until a user-approval task exists |
| GitHub CLI (`gh`) | not installed | Not required (no pushes planned) | n/a |
| VS Code | present (`code.cmd`) | Optional | n/a |

## 3. Repository state
- Branch `main`, two commits (`0a3162f` bootstrap, `57e8da8` checkpoint record), no remote, 53 tracked files.
- No `package.json`, no `src/`, no `tests/`; `design/*` and `evidence/*` directories are empty except templates.
- Uncommitted: `.studio/state.json`, `planning/tasks.json` (orchestrator S0 activation) plus this sprint's planning files.
- Secrets hygiene: `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `service-account*.json`.
  No `.env.example` exists yet (expected — no env vars are defined before S2). **Env var names recorded: none yet.**

## 4. Findings that affect the studio itself
1. **Claude Code process PATH does not contain Node.js.** The Bash tool PATH has no Node or Git directory; Node is
   found only after re-reading PATH from the registry. Studio hooks are configured as `command: node`
   (`.claude/settings.json` SessionStart/PostToolUse; `guard-paths.mjs` PreToolUse in each agent). If the Claude Code
   process cannot spawn `node`, these hooks fail with a non-blocking error, meaning **write-scope enforcement and
   state-JSON checks may be silently inactive** in this session. The likely cause is that Claude Code was started before
   Node.js was installed (consistent with `state.next_actions[0]`). → **R-013**; fix = restart Claude Code from a new
   terminal (no install needed), then verify a guarded write is blocked.
2. Node v26 is the current LTS line; some libraries may not yet declare `engines` support for v26 → **R-012** (low).

## 5. Missing prerequisites and how each is handled

| Missing item | Needed by | Handling | Consent needed |
|---|---|---|---|
| Playwright browser binaries (Chromium, Firefox, WebKit) + project devDependency downloads (Playwright, axe-core, Lighthouse) | S1 prototype screenshots, all QA from S2 | **S0-008** user-approval task; **R-009** | Yes — network download (`npx playwright install`) |
| Node on the Claude Code process PATH | Hooks (guard-paths, check-state-json, session-context) | **R-013**; orchestrator asks user to restart Claude Code | No install; user restart |
| Docker (local containerised DB) | Only if S0-004 picks a local Supabase/Postgres container | **R-010**; S0-004 must choose a Docker-free dev path or raise a user-approval task | Yes, if chosen |
| ffmpeg | Only if S0-004 picks local video processing | **R-011**; S0-004 media ADR decides (hosted processing vs. licensed npm binary vs. user install) | Yes, if a system install is chosen |
| Python, pnpm, yarn, Firefox desktop, gh, deployment CLIs | Not required by current plan | No action; recorded as not installed | — |

## 6. Acceptance criteria check (self-assessment for the orchestrator to verify)
| Criterion | Result | Evidence |
|---|---|---|
| Audit lists each tool with exact version or 'not installed' | Met | §1 raw output, §2 table |
| Each missing prerequisite is a risk entry or a user-approval task | Met | §5 → R-009..R-013 in `planning/RISK-REGISTER.md`; S0-008 in `planning/tasks.json` |
| No software installed without user consent | Met | §1 commands are read-only probes; no install/download command was run |

Source: Node.js release table — https://nodejs.org/en/about/previous-releases (accessed 2026-12-12): v26 "Lithium",
latest v26.15.0, LTS.
