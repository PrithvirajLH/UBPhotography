# Dev workflow (S2-001)

Windows 11, Node 26.15.0, npm 11.21.3. No Docker, no ffmpeg, no global installs (ADR-0013). One Astro project, one lockfile (ADR-0012).

## Commands

| Command | What it does |
|---|---|
| `npm install` (or `npm ci` for a clean tree) | Installs from the public npm registry. Never `--legacy-peer-deps`. Network is needed only here. |
| `npm run dev` | `astro dev` on http://localhost:4321/ . First start can take about 40 s while Vite optimises dependencies. |
| `npm run build` | Runs `prebuild` (`scripts/prebuild.mjs`), then `astro build`. Output goes to `.cloudflare/output/v1/` (not `dist/`). |
| `npm run preview` | `astro preview` serves the production build on Cloudflare's workerd runtime at http://localhost:4321/ . Needs no account. |
| `npm run check` | `astro check` (TypeScript, strict) |
| `npm run lint` | ESLint 10 over `.astro`, `.ts`, `.tsx`, `.mjs` |
| `npm test` | Vitest through `getViteConfig` (`tests/unit`, `tests/integration`, `src/**/*.test.ts`) |
| `npm run licences` | `scripts/check-licences.mjs`: fails on any installed package whose licence is not on the allowlist |
| `npx playwright test tests/integration` | Playwright smoke against the preview server (builds first: `npm run build`) |

Pre-handoff sequence for builders: `npm run lint`, `npm run check`, `npm test`, `npm run build`, `npm run budgets` (once S2-002 lands).

## Cloudflare adapter 15 differs from ADR-0003's text

`@astrojs/cloudflare` 15.0.0 no longer reads `wrangler.jsonc` and refuses to build if one exists without `cloudflare.config.ts`
(error: "Found `wrangler.jsonc` but no `cloudflare.config.ts`"). Worker settings now live in `cloudflare.config.ts`
(`defineConfig` from the `cf` package). `wrangler` is not installed; local preview is `astro preview` on workerd. The Astro docs
(https://docs.astro.build/en/guides/integrations-guide/cloudflare/, accessed 2026-12-18) describe this. Deploys use `cf deploy`
and are out of scope for S2. Never run `cf login`, `wrangler login` or any command that asks for an account.

## Node version (C-0002-2, part 1)

`.node-version` is `26.15.0` and `package.json` `engines.node` is `>=22.23.4`. Cloudflare Workers Builds default Node.js is
**24.22.1**, overridable with `NODE_VERSION` or `.node-version`/`.nvmrc`
(https://developers.cloudflare.com/workers/ci-cd/builds/build-image/, accessed 2026-12-18). 24.22.1 satisfies `engines` and the `cf`
package range (`^22.23.0 || ^24.22.0 || ^26.12.0`). Whether the build image can install 26.15.0 is unobserved; S6-004 checks the build log.

## Telemetry off (reproducible offline runs)

Set these in the shell before running tools (names only; none is a secret):

```powershell
$env:ASTRO_TELEMETRY_DISABLED = "1"
$env:CF_SEND_TELEMETRY = "false"
$env:WRANGLER_SEND_METRICS = "false"
$env:DO_NOT_TRACK = "1"
```

Astro also supports `astro telemetry disable`, which writes a user-level config. The environment variables avoid touching the user profile.

## Prebuild runner (PD-009)

`scripts/prebuild.mjs` runs `tokens` (S2-003), `media:seed` (S2-006), `headers` (S2-008) in that order. A step whose script file is
missing prints `SKIPPED <step> (<task id> not landed)`; it is never silent. S2-017 fails if any skip remains. Asserted by
`tests/unit/s2-001/prebuild.test.ts`.

## Offline fakes convention (C-0013-2)

See `tests/unit/fakes/README.md`. `tests/unit/setup.ts` makes global `fetch` throw, so tests run with no network. Services get an
in-process fake or a documented `UB_LIVE_*` opt-in skip.

## Lint (PD-009 fragments)

`eslint.config.mjs` only composes `config/eslint/{base,boundaries,tokens,security}.mjs`. `tokens.mjs` (S2-003) and `security.mjs`
(S2-005) are empty stubs. `boundaries.mjs` enforces ADR-0012 (public pages/sections/layouts must not import `studio` or `motion`;
`src/scripts-client` must not import `zod`, `better-auth`, `@neondatabase/serverless`). `src/pages/studio/**` and `src/pages/api/**`
are the admin/server exceptions. `eslint-plugin-jsx-a11y-x` applies to `.tsx`/`.jsx`; its coverage parity with jsx-a11y on the real
React admin is confirmed when the admin lands (C-0011-1 follow-up).

## Install-script note

npm 11 reports `workerd` (and earlier `esbuild`) postinstall scripts as "not yet covered by allowScripts". Both work without running
them in this tree (build, preview and tests pass), so no approval was recorded. Do not run `npm install-scripts approve` without the orchestrator.

## No KV or Images bindings (ADR-0003, ADR-0018, PD-010)

`astro.config.mjs` sets `session: false` and the adapter option `imageService: 'passthrough'`; `cloudflare.config.ts` declares no bindings.
The built `.cloudflare/output/v1/workers/*/worker.config.json` therefore declares only `ASSETS`. Asserted by
`tests/integration/build-bindings.test.ts` (fails if the build output is missing, so run `npm run build` first).
