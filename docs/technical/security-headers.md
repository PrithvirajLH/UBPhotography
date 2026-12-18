# Security headers and CSP (S2-008)

Single source: `src/lib/security/headers.ts` (`SECURITY_HEADERS`, `PUBLIC_RULES`, `applySecurityHeaders`). `scripts/build-headers.mjs`
(prebuild step `headers`, PD-009) renders it to `public/_headers`; Worker code calls `applySecurityHeaders()` ([A26]). `public/_headers`
is generated and committed; a test fails if it drifts from the table. Edit the table, never the file.

## Header table (public static pages, path `/*`)
| Header | Value |
|---|---|
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` (no `preload`; add only with a registered domain) |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=()` |
| X-Frame-Options | `DENY` |
| Content-Security-Policy | see below (header half) |

## CSP: two policies, intersected by the browser
1. **Astro `<meta http-equiv="content-security-policy">`** from `security.csp` in `astro.config.mjs`: `script-src 'self' <sha256 hashes>`,
   `style-src 'self' <sha256 hashes>`, `style-src-attr 'unsafe-inline'`. Only the build knows inline script/style hashes, so Astro owns it.
   Page content stays static (no nonces). No `unsafe-inline`/`unsafe-eval` in `script-src`.
2. **Header** (`CSP_HEADER_DIRECTIVES`): `img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; manifest-src 'self';
   worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'; frame-ancestors 'none'`.
   `frame-ancestors` is ignored in a `<meta>`, so it must be a header. The header has no `default-src`/`script-src`/`style-src` on purpose:
   they would intersect with and block the hashed inline code the meta policy allows.

**Astro key (A21 resolved).** `security.csp` (boolean or object: `algorithm`, `directives`, `styleDirective`, `scriptDirective`), added in
astro@6.0.0, delivered only as a `<meta>` tag, not supported in `dev` (use build + preview). Source:
https://docs.astro.build/en/reference/configuration-reference/ (accessed 2026-12-18); the schema was also read in the installed
astro 7.5.1 (`dist/core/config/schemas/base.js`, `dist/core/csp/config.js`). `script-src`/`style-src` cannot go in `directives`; use
`scriptDirective`/`styleDirective`, with `kind: 'attribute'` for the `-attr` variants.

**Picture / `img-src data:` (S2-006).** `<Picture>` sets an inline `style="...background-image:url(data:...)"` LQIP. That needs two things:
`img-src data:` (header; images only, the sole `data:` in the policy) and `style-src-attr 'unsafe-inline'` (meta; covers style
*attributes* only, never `<style>` elements or scripts). Cleaner alternative for a later change (not made here, S2-006 files are not S2-008's):
emit the LQIP as a hashed `<style>` block with a per-image class, or a `/media-seed/<id>/lqip.webp` file, then drop both allowances.

**LCP preload.** `<link rel=preload as=image>` is governed by `img-src 'self'`; same-origin renditions load. Verified with `img-src` and no violations.

**Later tasks add hosts here**: Turnstile, Mux, Cloudflare beacon (script hosts go in `scriptDirective.resources`, other hosts in the header table).

## Built `_headers` and the adapter rule
`@astrojs/cloudflare` 15 prepends `/_astro/*` → `Cache-Control: public, max-age=31536000, immutable` to the built `_headers` **only if no user
rule sets Cache-Control on a matching path** (`dist/utils/headers.js`). The `/*` rule therefore carries no Cache-Control. Result:
`.cloudflare/output/v1/workers/default/assets/_headers` holds the adapter rule plus the table's `/*` rule; no path receives two values for one header.
HTML Cache-Control is not set in S2 (Cloudflare default); revisit in S8.

## Adapter configuration (PD-010, ADR-0003/0008/0018)
`astro.config.mjs`: `session: false`, `cloudflare({ imageService: 'passthrough' })`. `cloudflare.config.ts`: name `ub-photography`,
compatibilityDate `2026-12-01`, no bindings (unchanged by S2-008). Built worker config checked: `.cloudflare/output/v1/workers/<default|prerender>/worker.config.json`
declares only `ASSETS` (`tests/integration/build-bindings.test.ts`).

## Tests
`tests/integration/security/`: `headers-built.test.ts` (vitest, reads the build output), `secrets-guard.test.ts` (+ `secrets-guard.ts`),
`config.test.ts`, `headers.spec.ts` (Playwright against `astro preview`: `npm run build && npx playwright test tests/integration/security --project chromium`).
The static test server does not apply `_headers`; use `astro preview` / `--server preview` for header checks.
