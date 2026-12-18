# Environment variables (names only)

Mirrors `.env.example`. Real values live in `.env.local` (git-ignored), `.dev.vars` (git-ignored) or the Cloudflare dashboard. Never commit values (C-0003-6, G-11).

## Build group (read while `astro build` runs, locally or in Workers Builds)

| Name | Purpose |
|---|---|
| `ASTRO_TELEMETRY_DISABLED` | Set to `1` to turn off Astro telemetry |
| `CF_SEND_TELEMETRY` | Set to `false` to turn off Cloudflare CLI telemetry |
| `WRANGLER_SEND_METRICS` | Legacy Wrangler switch, honoured by `cf` as a fallback |
| `DO_NOT_TRACK` | Set to `1`; honoured by `cf` |
| `NODE_VERSION` | Optional Workers Builds override of the Node version (dashboard build variable) |

Reserved for later sprints: `PUBLIC_SITE_URL`, `DATABASE_URL_BUILD`.

## Runtime group (read by the Worker; Worker secrets or bindings)

Nothing is required in S2. Names reserved for S5 and later (commented out in `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`,
`TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`.
Server-only names never use a `PUBLIC_` prefix, so they cannot reach client bundles.

## Test opt-ins

`UB_LIVE_<SERVICE>` (for example `UB_LIVE_TURNSTILE`) enables a live-service test that is skipped by default (C-0013-2).
