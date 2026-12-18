# tests/qa - independent QA harness (S2-013)

QA-owned. Builders never edit this folder; QA never edits `src/**` or the root `playwright.config.ts`.
Uses only the project-local, exactly pinned packages from `npm ci` (Playwright 1.66.0, lighthouse 13.8.0, @axe-core/playwright 4.14.1)
and the S0-008 browsers (chromium-1259, firefox-1586, webkit-2405). Nothing is downloaded. Every target is 127.0.0.1.

## Run from a clean checkout of a commit
```
git checkout <commit>            # or: git worktree add ../qa-wt <commit>
npm ci
npm run build                    # produces .cloudflare/output/v1/workers/default/assets/
node tests/qa/probe-preview.mjs  # records whether `astro preview` compresses (see below)
node tests/qa/run-playwright.mjs # 27 projects (3 browsers x 9 viewports): smoke + axe WCAG 2.2 AA
node tests/qa/run-lighthouse.mjs # Lighthouse mobile preset on a compressed response
```
Runners fail (non-zero exit) if the build output directory is missing or has zero files.

| Command | Purpose |
|---|---|
| `node tests/qa/run-playwright.mjs -- --project "chromium-*"` | args after `--` go to `npx playwright test` |
| `QA_BROWSERS=chromium QA_WIDTHS=320,1440 node tests/qa/run-playwright.mjs` | project filter by env |
| `QA_PATHS=/,/about node tests/qa/run-playwright.mjs -- a11y` | extra routes for axe |
| `node tests/qa/run-playwright.mjs --server preview` | run the suite against `astro preview` instead of the static server |
| `node tests/qa/run-lighthouse.mjs --task S2-017 --path / --runs 3` | output to `evidence/performance/<task>/` |
| `node tests/qa/make-record.mjs cases.json` | builds `evidence/tests/QA-<task>-<nn>.json` (ubstudio.qa/v1); refuses to overwrite |

Env: `QA_BASE_URL` (must be localhost), `QA_WORKERS` (default 4), `QA_JSON` (JSON reporter path). Default ports 4397 (Playwright), 4398 (Lighthouse), 4399 (probe).
Servers are started and stopped by the runners (by PID, process tree on Windows).

## Compression: `astro preview` vs the local static server (C-0011-2)
`probe-preview.mjs` starts `astro preview` (workerd, ADR-0018) and requests `/` with `Accept-Encoding: br, gzip`, `gzip`, `identity`;
result is in `evidence/performance/S2-013/preview-compression.json`. Finding on the S2-001 scaffold: **`astro preview` returns no
`content-encoding` header (uncompressed)**. Lighthouse therefore runs against `lib/common.mjs` `startCompressingServer`, which serves
`.cloudflare/output/v1/workers/default/assets/` on 127.0.0.1 using Node built-ins (`http`, `zlib`), brotli or gzip for text/JSON/SVG types.
`run-lighthouse.mjs` asserts `content-encoding` is `br` or `gzip` on the target page and refuses to run otherwise; the encoding is in `lighthouse-run.log`.

Differences from `astro preview` (workerd): no Worker code runs (no SSR routes, middleware, API endpoints, bindings); `_headers` rules are not applied
(so security headers/cache headers are NOT testable here: use `astro preview` for those); no redirects; `.html` fallback only; `Cache-Control: no-cache`;
compression is applied on the fly with default zlib levels (real Cloudflare edge compression ratios differ). Dynamic/Worker behaviour must be tested with
`--server preview`; Lighthouse numbers are for the static assets only.

## Labelling rules
All viewport runs are Playwright viewport **emulation** on a desktop Windows browser (`environment.kind` = `emulation` or `desktop`; never `physical`
unless a human supplies device evidence). Lighthouse mobile is simulated throttling. TBT is reported as TBT only; INP is "not measurable in lab".

## Evidence conventions
Records: `evidence/tests/QA-<task>-<nn>.json` + `.md` (never overwritten; increment nn). Lighthouse/Playwright output: `evidence/performance/<task>/`.
Screenshots: `evidence/screenshots/<task>/`. Playwright raw output: `test-results/qa/` (git-ignored).

## Known limitations
See the S2-013 QA report: 9 viewports use representative heights; Firefox/WebKit `isMobile` is not applied (Firefox unsupported); the static server does not apply `_headers`.
