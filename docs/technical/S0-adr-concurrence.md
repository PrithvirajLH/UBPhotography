# S0-004 Builder Concurrence Review of ADR-0002 ... ADR-0015

- **Author:** fullstack-builder · **Date:** 2026-12-12 · **Inputs:** `planning/DECISIONS.md` (S0-004 section, UD-001, UD-002),
  `docs/technical/S0-stack-assessment.md` ("BA"), ARCHITECTURE-PRINCIPLES, QUALITY-STANDARDS, MOTION-STANDARDS, ADMIN-REQUIREMENTS.
- **Nothing installed, no code written, no accounts.** Facts come from read-only `npm view` and the pages cited below, all
  accessed 2026-12-12. "unverified" means I could not confirm it. Condition ids (C-nnnn-k) are written as testable
  statements so the planner can lift them into S1/S2/S5 spike or acceptance criteria.
- **Headline:** I withdraw BA's Next.js 16 and dnd-kit and Tailwind recommendations. They were conditional on a host that the user
  has since ruled out (UD-002). I concur with Astro 7 on Workers Free, no Tailwind, React Aria, and the 60 KB JS budget (feasible,
  with a measurement condition). Two narrow objections (ADR-0011 lint row, ADR-0015 `frame-ancestors`). The hard risk in the set is
  the Better Auth password hash on a 10 ms CPU budget, and ADR-0006 already handles it with a spike; I add conditions on how to
  measure it, because `wrangler dev` does not enforce the limit.

## Verdict table

| ADR | Verdict |
|---|---|
| 0002 Runtime/toolchain | CONCUR-WITH-CONDITIONS |
| 0003 Astro 7 on Workers | CONCUR-WITH-CONDITIONS |
| 0004 No Tailwind | CONCUR |
| 0005 Raw Three + GSAP core | CONCUR-WITH-CONDITIONS |
| 0006 Neon + Better Auth | CONCUR-WITH-CONDITIONS |
| 0007 R2 + presigned PUT | CONCUR-WITH-CONDITIONS |
| 0008 Image pipeline | CONCUR-WITH-CONDITIONS |
| 0009 Mux video | CONCUR-WITH-CONDITIONS |
| 0010 React Aria | CONCUR-WITH-CONDITIONS |
| 0011 Testing stack | OBJECT (one row: the a11y lint plugin) |
| 0012 Repo layout | CONCUR |
| 0013 Dev workflow | CONCUR-WITH-CONDITIONS |
| 0014 Budgets | CONCUR-WITH-CONDITIONS |
| 0015 Threat model | OBJECT (one row: `frame-ancestors 'none'` on all routes) |

---

## Facts verified for this review (2026-12-12)

| # | Fact | Source |
|---|---|---|
| V1 | Workers Free: 10 ms CPU/request, 64 MiB uncompressed Worker size ("no compressed size limit"), 50 subrequests/invocation (R2, KV, D1 calls count as subrequests; whether Images calls count is not stated), 1,000 internal-service subrequests, 1 s startup, 128 MB memory, 100,000 req/day, 6 simultaneous connections | https://developers.cloudflare.com/workers/platform/limits/ |
| V2 | Workers Static Assets supports `_headers` (100 rules, 2,000 chars/line). It applies to assets served without the Worker, **not** to responses the Worker generates | https://developers.cloudflare.com/workers/static-assets/headers/ |
| V3 | Astro `security.csp` ("Added in astro@6.0.0"), off by default, emits a `<meta>` element with hashes of Astro-emitted scripts/styles. External scripts/styles are not hashed automatically (supply hashes or allow hosts). `<ClientRouter />` unsupported. Not available in `dev` | https://docs.astro.build/en/reference/configuration-reference/ |
| V4 | `@neondatabase/serverless`: HTTP `neon()` `sql.transaction([...])` is a **non-interactive** batch; interactive transactions need the WebSocket `Pool`/`Client`, which must be created and closed inside one request on edge runtimes | https://neon.com/docs/serverless/serverless-driver |
| V5 | Workers Builds: build variables/secrets are available to build/deploy commands but **not** to the Worker at runtime; Node version selection is on a separate "override default versions" page, default not stated | https://developers.cloudflare.com/workers/ci-cd/builds/configuration/ |
| V6 | Resend: without a verified domain, `onboarding@resend.dev` delivers only to the Resend account's own email (403 otherwise) | https://resend.com/docs/knowledge-base/403-error-resend-dev-domain |
| V7 | Better Auth: default hash is pure-JS scrypt (`@noble/hashes`); `password.hash/verify` is replaceable; its Cloudflare guide warns the client IP header is not what it reads by default, so rate limiting collapses into one bucket per path unless configured | https://better-auth.com/docs/guides/cloudflare ; community CPU reports (not primary): https://answeroverflow.com/m/1344293536778031144 |
| V8 | `eslint-plugin-jsx-a11y@6.10.2` peer `eslint ^3 \|\| ... \|\| ^9` (**excludes 10**). `eslint-plugin-astro@3.2.3` peer `eslint >=10` (jsx-a11y peers optional). `eslint-plugin-jsx-a11y-x@0.2.1` (MIT) peer `eslint ^9 \|\| ^10`. `typescript-eslint@8.75.0` peer `eslint ^8.57 \|\| ^9 \|\| ^10`, `typescript >=4.8.4 <6.1.0`. `@astrojs/check@0.9.12` peer `typescript ^5 \|\| ^6` | `npm view`, 2026-12-12 |
| V9 | `@astrojs/react@7.1.10` has an **optional** peer `oxc-transform-react >=0.145.0 <0.157.0` (latest on registry is 0.162.0, MIT, so the optional peer is out of range if installed). `@astrojs/cloudflare@15.0.0` depends on `@cloudflare/vite-plugin ^2.0.3` and `vite ^8.4.2` | `npm view`, 2026-12-12 |
| V10 | `react-aria-components@1.23.0` modified 2026-12-02. `@dnd-kit/core` last modified 2024-12-05. `better-auth@1.7.30` depends on `kysely` and `@noble/hashes` (so "no ORM" still has Kysely inside Better Auth) | `npm view`, 2026-12-12 |

---

## ADR-0002 Runtime, package manager, toolchain: CONCUR-WITH-CONDITIONS

**Reasoning.** Node 26 on dev machines is fine because production runs on workerd, not Node. npm, `~5.9.3` TypeScript and the
`>=22.23.4` engines floor agree with BA §1. `@astrojs/check` accepts TS 5 or 6 (V8), so the pin does not fight Astro tooling.
Open items are about the build environment and one peer-range hazard.

**Conditions**
- C-0002-1: A recorded `npm install && npm run build && npm test` on Node 26.15.0 in the S2 scaffold exits 0 (this is the R-012 closer, as the ADR says).
- C-0002-2: The Node major used by Workers Builds is read from its "override default versions" page or observed in a build log, and `.node-version` (or the documented override) pins a version satisfying `>=22.23.4`. Today the default is unknown (V5).
- C-0002-3: `npm install` produces no ERESOLVE and needs no `--legacy-peer-deps`. This covers the ESLint 10 / jsx-a11y mismatch (see ADR-0011) and the optional `oxc-transform-react` peer (do not install it; if installed, it must be inside `>=0.145.0 <0.157.0`).
- C-0002-4: Add `kysely` (MIT, transitive via better-auth) to the licence list; it is not in the ADR table.

**Evidence:** BA §1; V5, V8, V9, V10.

## ADR-0003 Astro 7 on Workers Free, React 19 only for UB Studio: CONCUR-WITH-CONDITIONS

**Reasoning.** I concur. BA §2.3 and §15 Q1 made Astro the preferred option if the host is Workers, and UD-002 fixed the host.
Prerendered HTML and assets are served without a Worker invocation and without a CPU limit, which removes the exposure that
Next on Workers would carry (every request through the Worker, ISR cache bindings, nonce CSP forcing dynamic rendering). Workers
Free has no compressed bundle limit and 64 MiB uncompressed (V1), so BA's "3 MB gzip" worry was wrong and is withdrawn; a Worker
containing Astro SSR, Better Auth, Zod and the Neon driver will fit. Sharing the registry and Zod schemas between `.astro`
renderers and the React admin is workable because both are plain TS. Using the same `.astro` renderers for draft preview is a good
design.

Technical points the ADR does not yet state:
1. **Admin routing with a static shell.** `/studio` is one prerendered page with a `client:only` island. Deep links
   (`/studio/pages/abc`) either need every route prerendered, a hash/query router, or an SPA fallback. A Workers Assets
   `not_found_handling: single-page-application` setting is global to the Worker and would rewrite public 404s to the SPA shell. Pick
   a hash router or a single `/studio/` entry with query routing, or a prerendered catch-all limited to `/studio/*`.
2. **Preview CPU.** The draft preview renders a whole page in the Worker after an auth check and a Neon read. I/O wait does not count
   as CPU, but Astro SSR + Zod parse of a large draft + session verification is plausible at 3-8 ms and could breach 10 ms for page
   with many sections. The ADR's trigger (b) covers it, but the measurement must be on a deployed Free Worker (condition C-0003-2).
3. **Publish latency and takedown.** Rebuild-to-live is minutes. `unpublish` of a project, testimonial or image (a takedown request)
   must have a bounded and visible time-to-effect. Workers Builds is 1 concurrent build (A7), so two publishes in quick succession queue.
4. **Build-time secrets and failure mode.** Build variables are not visible to the runtime Worker (V5); the build needs its own
   read-only `ub_build` DB URL, and the runtime needs its own secrets. A failed build (Neon down, snapshot invalid) must leave
   the previous deployment live; that is Workers Builds' behaviour, but it must be tested, not assumed.
5. **Admin status.** "Live in about N minutes" needs a build-status source. That means either a Cloudflare API token (a new
   secret with Workers Builds read scope) or a post-deploy callback. Neither is designed yet.
6. **Request-cap exposure.** The Worker-routed traffic (`/api/**`, `/media/**` until a domain exists) shares the 100,000/day cap (V1).
   Past the cap, Cloudflare returns Error 1027 for Worker routes (and the planner's `/media/**` proxy then breaks images on pages
   that are otherwise static). Static HTML remains up.
7. **Test files** under `src/pages/` would be routed as endpoints by Astro; tests must live outside `src/pages` (see ADR-0012).

**Conditions**
- C-0003-1 (S1/S2 spike, needs UA approvals): On a deployed Workers Free Worker, a prerendered public page request and a static asset request do not appear as Worker invocations in the dashboard/analytics (the ADR's trigger (a)), and 20 consecutive requests to `/` return `cf-cache-status`/headers consistent with static serving.
- C-0003-2: p95 and max **CPU time** (not wall time) of `/api/auth/*` sign-in, the draft preview of a 12-section page, and an inquiry POST are each under 10 ms on a deployed Free Worker, read from Workers observability. `wrangler dev` results are not accepted as evidence because workerd locally does not enforce the limit.
- C-0003-3: A written admin-routing decision (hash router / query routing / limited prerendered catch-all) with a test that a deep link reloads correctly and that an unknown public URL still returns the public 404 page.
- C-0003-4: A seed-site build + deploy via Workers Builds takes ≤ 10 min (ADR trigger (c)); the publish flow coalesces rapid publishes (at most one queued build) and the admin shows `queued | building | live | failed` with the source of that status named in the ADR or S5 design.
- C-0003-5: A test publishes, then unpublishes, a project and shows the public page is gone after the next build, with the elapsed time recorded; a failed build leaves the previous site serving.
- C-0003-6: Build variables and runtime secrets are listed by name in `.env.example` and `docs/technical/`, split by "build" vs "runtime".

**Evidence:** V1, V5; BA §2.1-2.3, §15 Q1; ARCHITECTURE-PRINCIPLES 3, 7.

## ADR-0004 No Tailwind: CONCUR

**Reasoning.** BA §3 said the planner can drop Tailwind with no effect elsewhere. Astro scoped CSS plus cascade layers plus CSS Modules in the
admin works with React Aria (it exposes `data-*` state attributes for plain CSS). It removes the Oxide native binary I had flagged as
unverified on Windows. The only cost is slower admin building, which I accept.

**Conditions (non-blocking, testable)**
- C-0004-1: "No hard-coded visual values outside tokens" is enforced by an executable check in `npm run lint` (a small script or stylelint), not by review alone. If stylelint is chosen, list it as a new dependency with licence.

**Evidence:** BA §3; V3 (scoped styles are hashed fine by Astro CSP).

## ADR-0005 Raw Three.js + GLSL lazy chunk, GSAP core lazy, CSS/WAAPI: CONCUR-WITH-CONDITIONS

**Reasoning.** Same as BA §4. Under Astro, R3F would pull React into the public motion chunk, so the stricter gate is correct. The
adapter around GSAP is sensible given the licence's discretionary termination (https://gsap.com/standard-license, 2026-12-12).
Honest sizing: BA's 185.7 KB figure for `three` is whole-entry. A `WebGLRenderer` + `ShaderMaterial` + one mesh typically
tree-shakes well below that, but I have not measured it, so I cannot yet promise the ≤ 250 KB with 15 % margin (≤ 212 KB). GSAP core is ~27 KB
whole-entry (BA §4.2), which is 11 % of the 250 KB motion budget; for a scene whose choreography is a few timed tweens, a
~1 KB internal tween helper on `requestAnimationFrame`/WAAPI could replace it.

**Conditions**
- C-0005-1 (S1 spike): The built Tier 1/2 chunk (three + scene + GLSL + GSAP core if used) is ≤ 212 KB gzip (250 KB with the ADR's 15 % margin rule), measured by the budget script on real build output.
- C-0005-2: Include a variant without GSAP in the same spike; GSAP stays only if it is justified by a motion spec that WAAPI/own tween cannot deliver, otherwise remove it (saves ~25 KB).
- C-0005-3: After 50 mount/unmount cycles of the scene, `renderer.info.memory` geometries/textures and `renderer.info.programs` return to baseline (GPU registry test), and a forced `WEBGL_lose_context` triggers the Tier 4 fallback after repeated failure.
- C-0005-4: The initial-route `<script>` references the motion chunk only via a dynamic `import()` string that is gated on tier + idle; the budget script proves the initial route graph contains no `three` module.

**Evidence:** BA §4.1-4.3; MOTION-STANDARDS §3; GSAP licence URL above.

## ADR-0006 Neon + Better Auth + mandatory TOTP: CONCUR-WITH-CONDITIONS

**Reasoning.** The risk call is right and the principle "hash strength is never lowered to fit the limit" is correct. My read of the
evidence: Better Auth's default scrypt is pure JS (V7). Pure-JS scrypt at N=16384 on a Workers isolate is, in my experience and in the
community reports (not primary), tens to hundreds of milliseconds, so it will not fit 10 ms. I classify "default scrypt fits
Workers Free" as infeasible until measured otherwise, and the spike order is a sound way to resolve it.

Spike order (a) bcrypt in Postgres via `pgcrypto`, then (b) passkeys: I concur, with these engineering notes:
- (a) bcrypt (`crypt()`/`gen_salt('bf', 12)`) **truncates at 72 bytes**. Enforce a 72-byte maximum on the server (UTF-8 bytes, not characters) or pre-hash with HMAC-SHA-256 before the DB call; otherwise two long passwords collide.
- (a) moves CPU to Neon compute, which is metered (100 CU-hours free). A login flood costs CU-hours and Worker requests; **rate-limit before the hash**, and use the WebSocket Pool or HTTP `neon()` (single statement is fine over HTTP).
- (a) sends the plaintext to the database. TLS protects transit, but statement logging or `pg_stat_statements` could capture it. Use bound parameters and confirm Neon logging does not store parameters (unverified).
- (b) passkey verification is a P-256 signature check through WebCrypto, which should be a few ms, and a single-owner admin makes passkey-first reasonable. Registration, recovery and device-loss flow are the real design cost; TOTP + backup codes are then the recovery factor.
- Both (a) and (b) can be measured in the same spike session; do not make (b) wait on (a) failing.
- PBKDF2 via `crypto.subtle` is not a way out: it is native and fast, but the iteration count a 10 ms budget allows is far below OWASP guidance (unverified exact Workers cap). Do not propose it without numbers.

Other technical points:
1. **Better Auth tables.** Better Auth needs its own tables (user, session, account, verification, twoFactor, rate limit). They must be created in `db/migrations/*.sql` (the Better Auth CLI can emit the schema), and the ADR's three roles do not cover Better Auth's own DB access. Add a fourth role (e.g. `ub_auth`) that is the only role able to read `account.password`; `ub_app` must not.
2. **"No ORM".** Better Auth bundles Kysely (V10). That is acceptable but should be stated.
3. **`set_config` over HTTP.** `sql.transaction([...])` is a non-interactive batch (V4), so `select set_config('app.user_id', $1, true)` as the first statement of a batch does apply to the following statements in that transaction. That covers simple writes. Anything that needs to branch on a read inside the transaction needs the WebSocket Pool, created and closed per request (V4).
4. **Better Auth rate limiting on Workers.** Default storage is in-memory and the client IP header must be configured to `CF-Connecting-IP` (V7); otherwise the limit is one shared bucket per path and does not work across isolates. Use database storage and set the IP header.
5. **Role-per-connection.** `ub_build`, `ub_app`, `ub_inquiry`, `ub_auth` each need their own connection string secret (names in `.env.example`).

**Conditions**
- C-0006-1 (auth spike on a deployed Free Worker): sign-in (password + TOTP) p95 CPU < 10 ms and no 1102 errors over 50 sequential attempts, with the bcrypt cost ≥ 12 and no weakening. Report cost, measured ms and method. If neither (a) nor (b) passes, the outcome is a user decision (ADR option (c)); I add: also record the option of running admin APIs on the fallback host.
- C-0006-2: A unit test shows passwords > 72 bytes are rejected (or pre-hashed) before reaching `crypt()`; a test shows the plaintext is never logged (log capture).
- C-0006-3: Rate limiting runs before password hashing (test: 20 wrong logins return 429 without calling the hash), with database-backed storage and `CF-Connecting-IP` as the IP source.
- C-0006-4: Migration set includes Better Auth tables; an integration test (PGlite or Neon branch) proves `ub_app` cannot `SELECT` password hashes and `ub_inquiry` cannot `SELECT` anything.
- C-0006-5: The `set_config` + RLS pattern is proven on a Neon branch (not only PGlite) with one write and one denied write, for both the HTTP batch form and the Pool form.
- C-0006-6: Public build role `ub_build` can read published snapshots and cannot read any draft table (test).

**Evidence:** V4, V7, V10; ADR's A11-A13; BA §5.2.

## ADR-0007 R2 + presigned PUT + `/media/**` proxy: CONCUR-WITH-CONDITIONS

**Reasoning.** `aws4fetch` signing is WebCrypto HMAC, cheap on CPU. Presigned PUT cannot enforce size (the ADR says so), so finalize
checks. Points to add: (1) temp objects under `uploads/tmp/` need an **R2 lifecycle rule** (expiry by prefix) so abandoned
uploads do not eat the 10 GB free quota; (2) the planner's 5,000 requests/day proxy estimate assumes about 10,000 *monthly* views;
a single viral day (a few thousand visitors x 15-30 images) can exceed the 100,000/day cap (V1), after which images on static pages
break (Error 1027). Mitigation: put long-lived `Cache-Control` on responses **and** use `caches.default` in the proxy (Cache API calls are
counted too, 50/request, V1), and have the page degrade gracefully (CSS background colour + dominant colour placeholders are already in the design).
(3) Proxy streams objects, so CPU is low, but it must handle `If-None-Match`/ETag and return 304s.

**Conditions**
- C-0007-1: R2 bucket has a lifecycle rule that deletes `uploads/tmp/*` after ≤ 24 h (verified in the bucket config), and the finalize path deletes on failure.
- C-0007-2: Presigned URL test: a PUT with a different `Content-Type`, an expired URL, and a different key each return 403 from R2; CORS allows only the site origin.
- C-0007-3: `/media/**` returns `Cache-Control: public, max-age=31536000, immutable`, `ETag`, 304 on revalidation, `nosniff`, and a correct `Content-Type`; a unit test covers range/HEAD behaviour. A load check shows the Worker request count for a 30-image gallery page view (expected 30 until a domain exists) and the page remains usable if the proxy returns 5xx (placeholder colours visible, no layout shift).
- C-0007-4: The ADR records the traffic ceiling in pages/day at which Worker requests hit 100,000/day (planner arithmetic with the real images-per-page count), and an alert/runbook for it.

**Evidence:** V1; A6, A10 (cited in ADR); BA §6.3.

## ADR-0008 Image pipeline (Images binding at ingest, sharp at build): CONCUR-WITH-CONDITIONS

**Reasoning.** sharp cannot run on Workers, so BA §6.1's "sharp at finalize" is withdrawn for admin uploads, and seed assets via sharp
at build is correct. Using the Images binding at ingest and storing results (so quota is spent once at ingest, not per view) is a
sound pattern. The ladder trim to six widths is fine. Risks:
1. **Free-plan eligibility of the binding is unverified** (the ADR says so). It must be settled in the hosting spike with a deployed Worker.
2. **Subrequest budget.** One finalize = 1 R2 GET + 13 transforms + 13 R2 PUT + 1 R2 HEAD + deletes ≈ 28-30 operations. The free limit is 50 per invocation, and R2 calls count (V1); whether Images calls count is not stated. Retries or an extra ladder step would breach it. Finalize must be **batched and idempotent** (for example, 4-6 renditions per call, client-driven loop with a per-asset state machine) and not rely on one big request. Wall time of 13 transforms of a 20 MB input could also be long; batching helps.
3. **Metadata stripping** by the binding is unverified (ADR says QA tests a GPS fixture). Good.
4. **Quality control.** The hero budget (100 KB at 828 w AVIF) depends on the AVIF `quality` parameter being settable; confirm in the spike.
5. **Local dev.** The binding probably needs a Cloudflare connection or a local sharp-backed shim in `wrangler dev` (unverified). Provide an in-process fake behind the same interface for tests.

**Conditions**
- C-0008-1 (hosting spike): on a Free account, `env.IMAGES` transforms a 5 MB JPEG to AVIF (quality set explicitly) and WebP without an error; the transformation count in the dashboard rises by the expected number.
- C-0008-2: Finalize is split so no single invocation makes more than 40 subrequests; a test with a simulated mid-way failure resumes without duplicating or leaving orphans, and re-running a finished asset does not double-spend quota (same params are not rebilled per A9).
- C-0008-3: On error 9422 the asset shows "processing, retry next cycle", cannot be published (test).
- C-0008-4: GPS-tagged fixture: every stored rendition has zero EXIF GPS tags (read with an EXIF parser in the test); ICC/orientation applied correctly.
- C-0008-5: With three real, grain-rich photographs from the owner-supplied or licensed set, the hero AVIF at 828 w is ≤ 100 KB at the chosen quality with acceptable visual check, or the ADR records the measured size and the creative reviewer accepts a quality floor. If a real photo cannot reach 100 KB, that is raised as a budget exception candidate (user decision), not silently ignored.
- C-0008-6: Focal point per breakpoint is applied with `object-position` + `aspect-ratio` only; a test checks no additional encodes happen when a focal point changes.

**Evidence:** V1; ADR's A8, A9; BA §6.1.

## ADR-0009 Mux Free: CONCUR-WITH-CONDITIONS

**Reasoning.** Hosted encoding fits the no-ffmpeg constraint, and native-first playback (HLS on Safari, MP4 elsewhere,
hls.js only as a lazy desktop enhancement) respects the JS budget. The BA's Supabase 50 MB limit disappears. Gaps:
1. **The 10-asset cap counts every asset.** Ambient muted loops (ADR-0014, Tier 2 mobile) are Mux assets too, so loops and films
   share ten slots. The ADR needs an allocation rule (for example, at most 2 ambient loops; the rest films).
   A loop of ≤ 1.5 MB could be a repo static asset instead (outside the CMS) if slots run out.
2. **CSP and CORS.** Playback needs `media-src`/`img-src`/`connect-src` for `stream.mux.com` and `image.mux.com`, and the upload PUT needs the storage host Mux returns for direct uploads; `youtube-nocookie.com` in `frame-src` only on the facade page. These are not in ADR-0015.
3. **MP4 static renditions on Free** are unverified (ADR says so) and block the "no player JS on Android" claim. If they are unavailable, Android Chrome needs hls.js (178.7 KB whole-entry, A22), which breaks the plan on exactly the reference device class for films; only the lazy-after-tap load keeps it inside budget. That makes this spike result an important input to ADR-0014.
4. The Mux badge/attribution requirement with our own `<video>` is correctly flagged.

**Conditions**
- C-0009-1 (video spike on a free Mux account, no card): request `static_renditions` 480p and 720p on a test asset; the MP4 URL plays in Chrome Android emulation and iOS Safari without hls.js; record the result and any "additional storage fee" notice.
- C-0009-2: The admin shows "n / 10 Mux assets used" including ambient loops, and blocks creation of an 11th; the ADR records the allocation split.
- C-0009-3: ADR-0015's CSP lists the Mux and YouTube hosts per page type; a Playwright test confirms the player works under the production CSP with no violations in the console.
- C-0009-4: On a Slow-4G, Save-Data profile, a page with a film makes zero requests to Mux media hosts before tap (network log assertion) except the poster image.
- C-0009-5: If hls.js is needed on Android, a measured light-build size is recorded and it loads only after tap, outside the initial route (budget script).

**Evidence:** ADR's A14-A18, A22; BA §6.2.

## ADR-0010 React Aria Components instead of dnd-kit: CONCUR-WITH-CONDITIONS

**Reasoning.** I accept the planner's reasoning and withdraw my dnd-kit recommendation. dnd-kit classic's last release was 2024-12-05 (V10); React Aria Components was modified 2026-12-02 (V10), is Apache-2.0, and documents keyboard and screen-reader drag-and-drop with `onReorder`
(https://react-aria.adobe.com/dnd, via ADR A20). It also supplies dialogs, menus and combobox that I would otherwise hand-build, which is an
accessibility win. Move up/down buttons stay the primary control. Cost: size. The whole-entry 283 KB gzip figure is a ceiling; with per-component imports it is much lower, but I have not measured it, and the admin's 350 KB initial budget must also hold React + ReactDOM (~45 KB gzip typical, unmeasured), Zod (admin side) and app code. Touch reordering on a phone is a UD-001 concern for the admin: React Aria supports touch drag, but long-press discoverability is poor, so the buttons matter.

**Conditions**
- C-0010-1 (S5 or an earlier admin-shell spike): the admin initial JS (React, ReactDOM, React Aria components actually used, Zod, app shell) is ≤ 350 KB gzip, and Tiptap plus the drag-and-drop chunk are separate dynamic imports; measured by the budget script.
- C-0010-2: Playwright keyboard-only test: reorder a 5-section list using only Move up/down buttons, and separately with the drag keyboard flow, with the result announced in an `aria-live` region; passes axe with zero serious/critical.
- C-0010-3: A 390 px touch emulation test reorders via buttons without horizontal scroll.
- C-0010-4: `react-aria-components` is imported by path/named imports; a bundle-analysis check shows no whole-package barrel in the output.

**Evidence:** V10; https://react-aria.adobe.com/dnd (A20); BA §9.

## ADR-0011 Testing stack: OBJECT (one row)

**Reasoning.** Vitest, Playwright, axe, Lighthouse, PGlite and the budget script match BA §10 and I concur with all of them except the lint row.
**Objection:** the lint row lists `eslint@10.17.0` with `eslint-plugin-jsx-a11y@6.10.2`. That plugin's peer range tops out at ESLint 9 (V8),
so `npm install` fails with ERESOLVE (or forces `--legacy-peer-deps`). The Astro plugin (`eslint-plugin-astro@3.2.3`) requires ESLint >= 10 and
treats jsx-a11y as an optional peer, with `eslint-plugin-jsx-a11y-x` listed as the alternative (V8).

**Exact change requested:** replace `eslint-plugin-jsx-a11y 6.10.2` with `eslint-plugin-jsx-a11y-x` (0.2.1, MIT, peer `eslint ^9 || ^10`, V8) in the table and in ADR-0002's table, or, if rule parity is
unacceptable, pin ESLint 9 and drop `eslint-plugin-astro >=10` (not recommended). I will confirm rule coverage on the React admin in the S2 scaffold.

**Other conditions**
- C-0011-1: `npm install` on the pinned lint set exits 0 with no peer warnings treated as errors; `npm run lint` exits 0 on the scaffold, covering `.astro`, `.ts` and React `.tsx`.
- C-0011-2: Lighthouse is run against a server that serves **compressed** responses (a deployed workers.dev preview, or a local server with gzip/brotli). `wrangler dev` may serve assets uncompressed, which would inflate transfer size and the JS/CSS results. The independent `check-budgets.mjs` gzip measurement stays the authority for the JS budget.
- C-0011-3: PGlite is verified to support `CREATE ROLE`, `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`, policies and `pgcrypto` for the migration tests; any feature it lacks moves to the Neon-branch test (C-0006-5).
- C-0011-4: Vitest runs Astro-aware modules through `getViteConfig`; tests live outside `src/pages/` (see ADR-0012).

**Evidence:** V8; BA §10; A19 (ADR).

## ADR-0012 Repository layout: CONCUR

**Reasoning.** Same rules as BA §11, mapped to Astro conventions. One caution rather than a condition: files in `src/pages/` become routes
(`.ts` files become endpoints), so colocated `*.test.ts` files must not sit there, and underscore-prefixed or `tests/` placement is required. Also, `src/studio/` (React) must never be imported from `src/pages/*.astro` other than as the single `client:only` island; the lint boundary rule should encode that exception.

**Evidence:** BA §11; ARCHITECTURE-PRINCIPLES layout section.

## ADR-0013 Development workflow (no Docker, no ffmpeg): CONCUR-WITH-CONDITIONS

**Reasoning.** Correct: nothing in the chosen stack needs Docker or ffmpeg. `wrangler`/workerd and `@cloudflare/vite-plugin` are installed
from npm (V9). Unverified items the ADR already marks: local R2/KV emulation, and I add the Images binding locally, Windows behaviour of
workerd under Node 26, and local Mux/Turnstile (both have documented test modes, unverified here).

**Conditions**
- C-0013-1: In the S2 scaffold on this Windows machine, `astro dev`, `astro build` and the wrangler preview start and serve a page with exit 0 and no Docker; the exact commands go in `docs/technical/`.
- C-0013-2: Every dev dependency path that touches an external service has an in-process fake or a documented skip (R2, Images, Mux, Turnstile, Resend), so the unit and integration suites run offline.
- C-0013-3: The `npm run budgets` step runs on the production build output (not the dev server).

**Evidence:** V9; BA §1, §5.1.

## ADR-0014 Performance budgets: CONCUR-WITH-CONDITIONS

**Reasoning.** The 60 KB initial-route JS budget is **feasible**, not aspirational. With no framework runtime on public pages, the public JS is
a contact `<dialog>` controller, a gallery viewer, a tier bootstrap that dynamically imports the motion chunk, the inquiry enhancement and two
beacons. Hand-written TypeScript of that scope is normally in the 8-25 KB gzip range, leaving real headroom for the analytics beacon. The
planner's LCP arithmetic is reasonable (about 240 KB critical bytes at the Lighthouse Slow-4G profile of 1,638.4 Kbps, A19); in fact module
scripts do not block image paint, so the LCP-critical bytes are closer to HTML + CSS + font + hero (about 180 KB). Astro also gives Brotli at the edge, so gzip is a conservative measure.
My BA's 170 KB belonged to a Next.js baseline that no longer applies; it is withdrawn.

Where I see risk, with numbers:
- **Cloudflare Web Analytics beacon** size is unverified and it is an external script. Astro CSP does not hash external scripts (V3), so it needs a host allow-list in `script-src` (static.cloudflareinsights.com), a `connect-src` entry, and its inclusion in the 60 KB. Whether it works on a `*.workers.dev` hostname before a domain exists is unverified.
- **Hero 100 KB (AVIF, 828 w)** is achievable for smooth, low-noise images; film-grain or high-texture images at AVIF quality 50 can exceed 120 KB (planning experience, not measured). It is a defect-trigger per the ADR, so I want it validated on real seed images early (C-0008-5).
- **Full-view images** (mobile ≤ 180 KB at 1080 w, desktop ≤ 400 KB at 1920 w) are borderline for detailed photographs and are exactly where quality choices will be argued. Measure.
- **Tier 1 motion chunk ≤ 250 KB** is plausible with raw Three but unmeasured (C-0005-1).
- **Admin ≤ 350 KB** is plausible, unmeasured (C-0010-1).
- Page weight at load, home, ≤ 700 KB: my sum for a representative mobile first view is HTML 20 + CSS 30 + fonts ≤ 60 + JS ≤ 60 + hero ~100 + six thumbnails ~240 = ~510 KB, so there is headroom if thumbnails are strictly lazy.
- Font budget (≤ 80 KB, one preload ≤ 30 KB) is feasible for a Latin-only subset (D11 says English only); no Devanagari face is budgeted.
- INP stays field-only per QUALITY; TBT is the lab proxy and must not be labelled INP.

**Conditions**
- C-0014-1: `scripts/check-budgets.mjs` measures per-route initial JS by following the built HTML's script/modulepreload graph, adds third-party scripts by declared size, and **fails the build** above 60 KB; a test fixture with a 61 KB script proves it fails.
- C-0014-2: The CF Web Analytics beacon's real transfer size is recorded; if the beacon is > 10 KB gzip or cannot run before a domain exists, it is removed from the initial route (loaded on idle or after interaction) and the first-party counters carry the measurement.
- C-0014-3: S2 home page on the scaffold, Lighthouse mobile preset (A19), meets Performance ≥ 90 and LCP ≤ 2.5 s with the real hero image, reported as lab figures (not INP).
- C-0014-4: The budget table is validated against three real seed photographs (hero, thumbnail, full view) in S1/S2; any number the real assets cannot meet is reported as a measured exception for a user decision, not relaxed by the builder.
- C-0014-5: The budgets exclude nothing silently: the check script prints the per-route totals for JS, CSS, HTML, fonts, images before interaction.

**Evidence:** A19 (ADR); V3; BA §12; QUALITY-STANDARDS §3.

## ADR-0015 Threat model and security controls: OBJECT (one row)

**Reasoning.** The control set is thorough and matches BA §13 re-mapped to the stack. Specific technical findings:

1. **Objection: `frame-ancestors 'none'` on all routes** conflicts with the admin preview. The preview route is the same-origin page shown inside `/studio` (an iframe is the standard way to show a draft at 390 px and 1440 px). With `frame-ancestors 'none'` (and any `X-Frame-Options: DENY`) the preview cannot render. **Exact change requested:** `frame-ancestors 'none'` for all routes except `/studio/preview/**`, which gets `frame-ancestors 'self'` (and `X-Frame-Options: SAMEORIGIN`); the preview route remains auth-gated, `no-store`, `noindex`, and `/studio` itself stays `'none'`.
2. **Header mechanism is now known.** `_headers` works for static assets (V2) and does **not** apply to Worker-generated responses. So static pages and the prerendered `/studio` shell get headers from `public/_headers`, and `/api/**` and `/studio/preview/**` (Worker responses) must set their own headers in code. Put both in one shared header table (single source) and test both paths.
3. **Hash-based CSP key exists:** `security.csp` (Astro >= 6, V3) emits a `<meta>` with hashes. It does not hash external scripts, so Turnstile, the CF beacon and (on the facade) YouTube need host allow-lists; `<ClientRouter />` is unsupported (not used here). Whether it also covers inline `client:only` hydration scripts for the admin is unverified, so `/studio` may need its CSP from `_headers` instead.
4. **Rate-limit key:** hashing `CF-Connecting-IP` must use a keyed hash (HMAC with a server secret, rotated), not a bare hash, because the IPv4 space is trivially reversible.
5. **Better Auth** must be configured with the client IP header and DB-backed rate limits (C-0006-3), and its trusted-origin list set to the site origin, since CSRF protection depends on it.
6. **Resend without a domain** (UD-002 I5): sandbox sender `onboarding@resend.dev` can deliver only to the Resend account owner's own email (V6). That fits "notify the owner" if the Resend account is registered with the owner's inbox. State it in the ADR, and make store-first (already decided) the source of truth.
7. **Turnstile** hostnames must include the `workers.dev` hostname while there is no domain (unverified), and a test key is used in dev/CI.

**Conditions**
- C-0015-1: A Playwright test loads the draft preview inside the `/studio` iframe at 390 px and 1440 px with no CSP or frame violations, and a test shows `/studio` and public pages cannot be framed by another origin.
- C-0015-2: A header test asserts for each of public static page, `/studio` shell, `/api/*` and `/studio/preview/*` the full header set (HSTS, nosniff, Referrer-Policy, Permissions-Policy, CSP, and `Cache-Control: private, no-store` where specified), against the production build.
- C-0015-3: The production CSP has no `unsafe-inline`/`unsafe-eval` in `script-src` on public pages; the browser console shows zero CSP violations in the Playwright journeys (home, gallery, contact sheet, inquiry with Turnstile, film playback).
- C-0015-4: The inquiry rate-limit key is HMAC-SHA-256 of the IP with a secret; the test shows the stored value is not a plain hash of the IP.
- C-0015-5: The authorization matrix test (unauthenticated, non-admin, admin) covers every mutating and protected-read endpoint listed in the route table, generated from the route table so a new endpoint without a test fails CI.
- C-0015-6: A secrets guard test fails if any server-only secret name appears in `dist/` client assets or in a module reachable from `src/studio` or `src/scripts-client`.

**Evidence:** V2, V3, V6, V7; BA §13; ADR's A21.

---

## Summary for the planner

### OBJECT items and the exact change requested
1. **ADR-0011 (and the matching row in ADR-0002's table):** replace `eslint-plugin-jsx-a11y 6.10.2` with `eslint-plugin-jsx-a11y-x` 0.2.1 (MIT, peer `eslint ^9 || ^10`), because 6.10.2 does not accept ESLint 10 (peer `... ^9`) while `eslint-plugin-astro@3.2.3` requires ESLint >= 10. Alternative (not preferred): pin ESLint 9 and drop that Astro plugin.
2. **ADR-0015 header row "Transport / framing / sniffing":** change `frame-ancestors 'none'` for all routes to `'none'` everywhere **except** `/studio/preview/**`, which gets `frame-ancestors 'self'` + `X-Frame-Options: SAMEORIGIN` (so the admin can frame the draft preview); also state that `_headers` covers only static assets and Worker routes set their own headers (V2).

### Divergences from BA I explicitly accept
Next.js 16 to Astro 7 (ADR-0003); Tailwind to none (0004); dnd-kit to React Aria (0010); JS budget 170 KB to 60 KB (0014); sharp-at-finalize to Images binding (0008); supabase to Neon/Better Auth/R2/Mux. I also correct my own BA: the "3 MB gzip" Workers Free bundle limit does not exist on the current docs (64 MiB uncompressed, V1).

### Conditions list (all testable)
- 0002: C-0002-1 build/test on Node 26 exit 0; C-0002-2 Workers Builds Node version pinned and recorded; C-0002-3 clean `npm install` (no ERESOLVE, no `--legacy-peer-deps`); C-0002-4 add `kysely` to licence list.
- 0003: C-0003-1 static pages do not invoke the Worker; C-0003-2 p95/max CPU < 10 ms for sign-in, 12-section preview and inquiry POST on a deployed Free Worker; C-0003-3 admin routing decision and deep-link/404 test; C-0003-4 build <= 10 min, coalesced publishes, status source defined; C-0003-5 unpublish takedown timing and failed-build-keeps-old-site test; C-0003-6 build vs runtime secrets named.
- 0004: C-0004-1 hard-coded-value check in lint.
- 0005: C-0005-1 motion chunk <= 212 KB gzip; C-0005-2 GSAP-free variant measured; C-0005-3 dispose/context-loss tests; C-0005-4 no `three` in the initial route graph.
- 0006: C-0006-1 sign-in CPU spike (bcrypt cost >= 12, passkeys measured in parallel); C-0006-2 72-byte limit and no plaintext logging; C-0006-3 rate limit before hash, DB-backed, `CF-Connecting-IP`; C-0006-4 Better Auth tables migrated, fourth role, `ub_app` cannot read hashes; C-0006-5 `set_config`+RLS proven on Neon branch; C-0006-6 `ub_build` cannot read drafts.
- 0007: C-0007-1 R2 lifecycle on `uploads/tmp/`; C-0007-2 presigned PUT negative tests; C-0007-3 `/media` caching/ETag/degradation; C-0007-4 traffic ceiling recorded with runbook.
- 0008: C-0008-1 Images binding on Free; C-0008-2 finalize <= 40 subrequests, idempotent, resumable; C-0008-3 9422 handling; C-0008-4 GPS-free renditions; C-0008-5 real-photo hero size check; C-0008-6 focal point costs no encode.
- 0009: C-0009-1 Mux static MP4 on Free spike; C-0009-2 10-asset counter includes loops, allocation rule; C-0009-3 CSP hosts and no violations; C-0009-4 zero Mux media bytes before tap; C-0009-5 hls.js light build measured and lazy.
- 0010: C-0010-1 admin initial JS <= 350 KB; C-0010-2 keyboard-only reorder + axe; C-0010-3 390 px touch reorder; C-0010-4 no barrel import.
- 0011: C-0011-1 clean lint install; C-0011-2 Lighthouse on compressed responses; C-0011-3 PGlite role/RLS/pgcrypto support verified; C-0011-4 Vitest with `getViteConfig`.
- 0012: (no conditions) tests not under `src/pages/`; admin island exception in the boundary lint.
- 0013: C-0013-1 dev/build/preview on this Windows machine without Docker; C-0013-2 offline fakes for external services; C-0013-3 budgets run on production build.
- 0014: C-0014-1 budget script fails at 61 KB (fixture); C-0014-2 CF beacon measured, deferred if > 10 KB or unusable pre-domain; C-0014-3 Lighthouse mobile >= 90 and LCP <= 2.5 s on the S2 home; C-0014-4 budgets validated on three real photos with exceptions reported, not relaxed; C-0014-5 per-route totals printed.
- 0015: C-0015-1 preview iframe works and cross-origin framing blocked; C-0015-2 per-route-type header test; C-0015-3 no `unsafe-inline` scripts and zero CSP violations in journeys; C-0015-4 HMAC IP key; C-0015-5 generated authorization matrix; C-0015-6 secrets guard.

### Risk notes the planner may wish to add (for S0-006)
- Better Auth hash vs 10 ms CPU (already proposed); Workers Free 100,000 req/day cap affecting `/media/**` and `/api/**` (Error 1027); `ub_auth` role and Better Auth schema missing from the migration plan; Mux 10-slot contention between films and ambient loops; Resend sandbox only reaches the account owner's inbox until a domain exists.

## New dependencies implied by this review (nothing installed)

| Name | Version (registry 2026-12-12) | Licence | Reason |
|---|---|---|---|
| eslint-plugin-jsx-a11y-x | 0.2.1 | MIT | replaces eslint-plugin-jsx-a11y for ESLint 10 (ADR-0011 request) |
| kysely (transitive of better-auth) | ^0.28.17 or ^0.29.0 | MIT (unverified, not queried) | Better Auth's DB layer; record in licence list |

## Sources (all accessed 2026-12-12)
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/headers/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://docs.astro.build/en/reference/configuration-reference/
- https://neon.com/docs/serverless/serverless-driver
- https://better-auth.com/docs/guides/cloudflare ; https://answeroverflow.com/m/1344293536778031144 (community)
- https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- https://gsap.com/standard-license
- https://react-aria.adobe.com/dnd
- npm registry via read-only `npm view` (astro, @astrojs/*, eslint-plugin-*, typescript-eslint, react-aria-components, @dnd-kit/core, better-auth, @neondatabase/serverless, @cloudflare/vite-plugin, oxc-transform-react)

---

## S0-007 amendments (2026-12-12)

- **Author:** fullstack-builder · **Date:** 2026-12-12 · **Task:** S0 retrospective item P-07 (builder concurrence on the S0-007 amendment notes).
- **Inputs read:** the six "Amendment (S0-007, 2026-12-12)" notes in `planning/DECISIONS.md` (ADR-0003, 0006, 0007, 0008, 0009, 0010),
  `planning/sprints/S0-content-model.md` §3.15, §7.1, §11.1, RISK-REGISTER R-025 and R-041, and my S0-004 conditions above.
- **Assessment only.** Nothing installed, no code, no accounts. Condition ids here are `C-A-<adr>-<n>` ("A" = amendment) and are
  written as testable statements. Web facts were read on 2026-12-12 (sources at the end of this section).
- **Headline:** no OBJECT. All six amendments are sound in direction. Four need conditions that change what gets built:
  (1) the live set must be keyed by `<assetId>/<hash16>` pairs, not asset ids alone, otherwise a replaced or taken-down rendition stays
  reachable; (2) Better Auth must run on the Neon WebSocket `Pool` (per request), not an HTTP dialect, and the S3-006 spike must measure
  that exact wiring; (3) the authenticated preview-media route must not do a full database session lookup per image; (4) Mux text tracks
  exist only in the HLS stream, so captions for the native MP4 path need a self-hosted WebVTT `<track>`.
  One earlier statement of mine is corrected below (the `caches.default` suggestion in C-0007-3).

### Verdict table (amendments)

| ADR amendment | Verdict |
|---|---|
| 0003 (`/studio/preview/media/**` on-demand route; `_redirects` slug redirects; Workers Builds prerequisite) | CONCUR-WITH-CONDITIONS |
| 0006 (four roles incl. `ub_auth`; `ub_inquiry` function-only; `ub_build` exact reads; owner/editor in `admin_users`) | CONCUR-WITH-CONDITIONS |
| 0007 (live-set `/media` proxy; authenticated preview-media route) | CONCUR-WITH-CONDITIONS |
| 0008 (content-hash keys; `favicon` profile; raster-only CMS logos) | CONCUR-WITH-CONDITIONS |
| 0009 (≤ 10 Mux assets, ≤ 2 loops; captions as Mux text tracks) | CONCUR-WITH-CONDITIONS |
| 0010 (exact rich-text allowlist, `quote`, `ilink`) | CONCUR-WITH-CONDITIONS |

OBJECT items: none. No exact change is demanded of the planner; the conditions below are additions to acceptance criteria.

### Facts verified for this section (2026-12-12)

| # | Fact | Source |
|---|---|---|
| W1 | `_redirects`: 2,000 static + 100 dynamic = 2,100 rules; 1,000 characters per declaration; "not applied to requests served by your Worker code"; "Redirects are always followed, whether or not an asset matches the request" (a redirect beats a matching static asset and beats `_headers`); duplicate sources: top-most wins; one splat per rule; malformed lines are silently ignored; loops and chains are not addressed in the docs; statuses 301/302/303/307/308/200 | https://developers.cloudflare.com/workers/static-assets/redirects/ |
| W2 | Better Auth Postgres: `database` accepts a `pg` `Pool`, or a Kysely `PostgresDialect` wrapping a Pool, or a Kysely instance (`type: "postgres"`); `database.schemaName` selects a non-`public` schema, and the role must already have access to it. The page says nothing about transactions, Neon or Workers | https://better-auth.com/docs/adapters/postgresql |
| W3 | Neon serverless driver: `Pool`/`Client` are node-postgres-compatible; on Workers they must be created, used and closed inside one request ("WebSocket connections can't outlive a single request"); HTTP `neon()` is one fetch per query, no sessions, no interactive transactions; its `transaction([...])` accepts `isolationLevel`/`readOnly` options. Kysely compatibility with the driver is not stated on the page | https://neon.com/docs/serverless/serverless-driver |
| W4 | Neon roles: roles created with SQL get only basic `public` schema privileges, no `neon_superuser`, therefore no `BYPASSRLS`/`CREATEROLE`; `CREATE ROLE x NOLOGIN` is supported; passwords must be plaintext in the SQL (hashed passwords rejected); connection strings are per role and per branch; roles are branch-scoped, a password reset applies only to that branch; pooled sessions survive a password reset until closed | https://neon.com/docs/manage/roles |
| W5 | PostgreSQL: a `SECURITY DEFINER` function runs with its owner's privileges; set `search_path` to exclude untrusted-writable schemas and put `pg_temp` **last**; EXECUTE is granted to `PUBLIC` by default, so `REVOKE ALL ... FROM PUBLIC` then `GRANT EXECUTE` to named roles, in the same transaction as `CREATE FUNCTION` | https://www.postgresql.org/docs/current/sql-createfunction.html |
| W6 | Cache API: "Workers deployed to custom domains have access to functional `cache` operations" (so not on `workers.dev`); the page does not say whether `cache.put` counts as a subrequest | https://developers.cloudflare.com/workers/runtime-apis/cache/ |
| W7 | R2 free tier: 10 GB-month, 1 M Class A, 10 M Class B per month, free egress. `GetObject` is Class B; the pricing page does not address 404 misses, and the FAQ exempts only 401/some 403, so a miss is most likely billed (inference) | https://developers.cloudflare.com/r2/pricing/ |
| W8 | Mux Free plan: up to 10 on-demand video assets; text tracks created from a source URL in the `inputs` array or later via `POST /video/v1/assets/{id}/tracks` once the asset is `ready`; SRT and WebVTT accepted; the guide says tracks are enabled "in the stream URL" (HLS) and does not say MP4 static renditions carry them; direct upload of a WebVTT file is not described (a URL is) | https://www.mux.com/docs/changelog/video-free-plan ; https://www.mux.com/docs/guides/add-subtitles-to-your-videos |
| W9 | Workers Free limits (V1, re-read 2026-12-12): 10 ms CPU/request, 50 subrequests/invocation, 100,000 requests/day, 1 s startup, 128 MB memory | https://developers.cloudflare.com/workers/platform/limits/ |

---

### ADR-0003 amendment: CONCUR-WITH-CONDITIONS

**Reasoning.** The limits in the amendment are right (W1: 2,000 static, 100 dynamic, not applied to Worker responses). Public pages are
prerendered, so slug redirects on them are served by the asset layer, and `/api`, `/studio`, `/media` are never redirect sources.
Adding `/studio/preview/media/**` to the Worker route list is consistent with the rest.

The limits are handled, but the amendment covers only the *count*. Three failure modes that W1 makes real are not covered:

1. **A redirect beats a live page.** Cloudflare follows a redirect "whether or not an asset matches" (W1). If a project is renamed
   `a -> b` and later a new project takes slug `a`, the old rule `a -> b` silently shadows the new page. Likewise a revert
   (`a -> b`, then `b -> a`) is a loop, which the docs do not address, and a visible redirect loop on a published page. The generator must
   treat the *current published route set* as the authority and drop or reject any rule whose source is a live route.
2. **Chains.** Renaming twice gives `a -> b`, `b -> c`. Chain semantics are undocumented (W1). Flatten at generation: `a -> c`, `b -> c`.
3. **Silent loss.** "Malformed lines are ignored" (W1). A slug containing a space, `:`, `*` or `#` would produce a rule that is dropped
   or reinterpreted as a placeholder or splat. Slugs are constrained by the content model, but the generator must validate rather than trust.

Permanence: a 301 is cached hard by browsers. Use 301 for slug changes, but the redirect table needs an owner "delete redirect"
operation (already in §7.2). A wrong rename is corrected with a new rule, since a browser that cached the 301 will not re-ask. That is a
known limitation, not a blocker.

Headroom: the 2,100 combined limit is per `_redirects` file, and the Astro `redirects` config and the adapter can emit rules into the same
file, so the budget is shared. A single-photographer site will not approach 2,000, so failing the build at the limit is correct; add a
lower soft warning.

Workers Builds prerequisite (item 3): concur; it matches my C-0003-4 and the earlier note that build variables are not available at
runtime (V5).

**Conditions** (S4-011 unless stated)
- C-A-0003-1 (S4-011): The generator is a pure function with unit tests proving: (a) it fails the build with a clear message when static
  rules exceed 2,000 (and warns at 1,500); (b) it never emits a dynamic rule (no `:name`, no `*`), so the 100-rule dynamic limit is not in
  play; (c) every emitted line is ≤ 1,000 characters.
- C-A-0003-2 (S4-011, S6-004): Chain and loop safety: given `a->b, b->c` the output is `a->c, b->c`; given `a->b, b->a` the build fails
  (or the later rule wins and the earlier is dropped, planner's choice, but never both emitted); given a rule whose source equals a
  currently published route, the rule is dropped and a build warning is printed.
- C-A-0003-3 (S4-011): Source and target are percent-encoded or rejected by the same slug validator the content model uses; a fixture with
  a space, `#`, `*`, `:` and a non-ASCII character produces a correct rule or a build failure, never a silently ignored line. The test
  re-parses the generated file with the documented line grammar and asserts the rule count equals the input count.
- C-A-0003-4 (S3-005, deployed spike): one `_redirects` rule for a prerendered path returns the expected status and `Location` and does
  **not** appear as a Worker invocation; a rule for a path that a Worker route handles is shown not to apply (W1 confirmed empirically, so
  nobody later redirects `/media/**` or `/studio/**` and expects it to work).
- C-A-0003-5 (S6-004): `redirects` rows read by `ub_build` carry `created_at` and a deletion path; after an owner deletes a redirect, the
  next build omits it (test with a seed fixture).

**Evidence:** W1; S0-005 §3.13, §11.1; my C-0003-4, C-0003-5, C-0003-6.

---

### ADR-0006 amendment: CONCUR-WITH-CONDITIONS

Sub-verdicts: (1) four roles with `ub_auth` CONCUR-WITH-CONDITIONS; (2) `ub_inquiry` function-only CONCUR-WITH-CONDITIONS;
(3) `ub_build` exact reads CONCUR; (4) roles in `admin_users` CONCUR-WITH-CONDITIONS.

#### 1. Can Better Auth run under a separate `ub_auth` connection?

**Yes.** Better Auth takes one `database` option (W2), which is what we want: one adapter, one connection, bound to the `ub_auth`
credential. There is no conflict with the other roles because Better Auth never touches the app tables, and the app touches Better Auth's
tables by only two separated paths: session validation (`auth.api.getSession`, as `ub_auth`) and the display read `user(id, name, email)`
(column-level `SELECT`, as `ub_app`). The validated `user.id` is what the Worker then passes to `ub_app` as `app.user_id`.

Wiring that works on Workers Free:
- **Use the Neon WebSocket `Pool` for Better Auth, not HTTP.** Better Auth's database layer is a `pg`-shaped `Pool` or a Kysely
  `PostgresDialect` over one (W2). Neon's `Pool` is node-postgres-compatible (W3) and supports interactive transactions; HTTP `neon()` does
  not. Better Auth's docs do not say whether its adapter wraps multi-statement operations in transactions, so I treat that as unknown and
  require the `Pool`. I do not recommend a Kysely-over-HTTP dialect (a community package may exist; I have not verified it, and HTTP has no
  interactive transactions by W3).
- **Construct per request.** WebSocket connections cannot outlive a request (W3), so `betterAuth({ database: new Pool({ connectionString:
  env.DATABASE_URL_AUTH }) })` is built inside the request handler (endpoint or middleware for `/api/auth/*` and for the session check), and
  the pool closed with `ctx.waitUntil(pool.end())`. This costs a WebSocket handshake and Better Auth initialisation on every authenticated
  request. I/O wait is not CPU, but the object construction is, which is why S3-006 must measure this wiring.
- **Dedicated schema.** `database.schemaName: "auth"` (W2) puts Better Auth's tables in schema `auth`. `ub_app` gets `USAGE` on `auth` plus a
  column-level `SELECT (id, name, email)` on `auth."user"` and nothing else; no other role has `USAGE` on `auth`. "Only `ub_auth` can read
  `account.password` and `twoFactor`" becomes a schema-level fact that is easy to test. The schema must exist already (W2), which our
  migration creates; the Better Auth CLI is used only to generate SQL that we review and commit.
- **Two credentials on the Worker.** Neon connection strings are per role (W4), so the Worker holds separate secrets:
  `DATABASE_URL_APP` (HTTP `neon()`, batched `set_config` + RLS statements), `DATABASE_URL_AUTH` (WebSocket `Pool`), `DATABASE_URL_INQUIRY`
  (HTTP `neon()`, single statement). `neon(url)` is one fetch per query with no session (W3), so roles never share session state. `ub_build`
  is **not** a Worker secret at all: it exists only as a Workers Builds build variable (V5). That is a real separation benefit and should be
  stated.
- **Honest limitation.** All runtime secrets sit in one Worker environment. The role split protects against SQL-level bugs, a mis-routed
  query, an injection in one endpoint and a compromised read path; it does not protect against arbitrary code execution inside the Worker.
  Say so in the ADR. Keep each credential reachable from exactly one module (a `db/` factory), enforced by the import-boundary lint.
- **Hash verification stays on `ub_auth`.** With ADR-0006 (a), Better Auth's `password.hash/verify` hooks are replaced by SQL calls to
  `pgcrypto` `crypt()` on the `ub_auth` connection. `ub_auth` needs `EXECUTE` on those specific functions and nothing broader.
- **Neon role facts that matter:** SQL-created roles have no `BYPASSRLS` and no `neon_superuser` (W4), which is what we want for `ub_app`
  and `ub_inquiry`. The default project owner role does have them, so it is a migration-only credential, never a runtime secret. Roles and
  passwords are per branch (W4), so each branch used for tests or previews needs its own role setup, and the runbook must say so.

**Conditions** (S5-004, S5-005; S3-006 for the spike wiring)
- C-A-0006-1 (S3-006): The auth CPU spike uses the production wiring: Better Auth on a per-request Neon `Pool` with the `ub_auth` role built
  inside the handler, plus the `ub_app` HTTP lookup that follows it. It reports p95/max CPU for (i) sign-in and (ii) one authenticated
  request (session check + `ub_app` batch) on a deployed Free Worker. An HTTP-only or in-process measurement is not accepted. Extends C-0006-1
  and C-0003-2.
- C-A-0006-2 (S5-004): Better Auth tables live in schema `auth`; an integration test asserts `ub_app` has `USAGE` on `auth` and column
  `SELECT` on `auth."user"(id,name,email)` only; `has_column_privilege('ub_app','auth.account','password','SELECT')` and the same for the
  `twoFactor` secret and backup-code columns are false; `ub_inquiry` and `ub_build` have no `USAGE` on `auth`.
- C-A-0006-3 (S5-004): A generated privilege-matrix test loops over every role in {`ub_build`,`ub_app`,`ub_inquiry`,`ub_auth`} and every
  table, column, sequence, view and function in the app schemas, and compares `has_*_privilege` results with a golden file generated from
  S0-005 §7.1. Any difference fails. This turns §7.1 into an executable spec and catches a forgotten `PUBLIC` grant.
- C-A-0006-4 (S5-005): Only the Worker's `db/` factory reads `DATABASE_URL_*`; a lint or unit test fails if another module references them.
  `DATABASE_URL_BUILD` appears only in the build-variable section of `.env.example` and `docs/technical/`, never as a runtime secret
  (extends C-0003-6).
- C-A-0006-5 (S5-004): No role password appears under `db/migrations/`. Migrations create roles `NOLOGIN` (or without password); a runbook
  step sets passwords out of band (W4 requires plaintext in the statement, so they must not be committed). A grep test over `db/migrations/`
  for `PASSWORD` fails the build.
- C-A-0006-6 (S5-005): If a spike or Better Auth's docs show its adapter issues multi-statement transactions, the suite includes one such
  operation (for example enabling 2FA) end to end on the `Pool` path to prove it commits atomically; otherwise record "no transactions used"
  in `docs/technical/`.
- C-A-0006-7 (S5-005): `ub_app` RLS policies derive the caller's role from `admin_users` (join on `current_setting('app.user_id', true)`)
  and treat `app.role` only as a hint, or the ADR records that `app.role` is client-asserted and RLS is a second layer only. The Worker sets
  both settings, so a policy trusting `app.role` adds no defence against a Worker bug that sets the wrong value; deriving it from
  `admin_users` does. This is a hardening request, not a spec contradiction.

#### 2. Can the SECURITY DEFINER functions be made safe?

**Yes**, with the standard recipe (W5) and four choices the amendment leaves open. The design (no table privileges for `ub_inquiry`, only
`EXECUTE`) is correct: `ON CONFLICT DO UPDATE` and `RETURNING` need `SELECT` on the columns read, so any table-level design would
contradict "cannot SELECT anything" ([PG-INSERT] in S0-005 §7.1; I accept it).

**search_path pinning.** Each function has `SET search_path = pg_catalog, pg_temp` with every object schema-qualified in the body (for
example `inq_data.inquiries`), or `SET search_path = pg_catalog, inq_data, pg_temp`. `pg_temp` goes **last** (W5). Never include `public`.
No dynamic SQL (`EXECUTE format(...)`). `gen_random_uuid()` is in `pg_catalog` on supported Postgres versions, so no extension schema is needed.

**REVOKE from PUBLIC.** EXECUTE is granted to `PUBLIC` by default (W5). One migration transaction does `CREATE FUNCTION ... SECURITY DEFINER
SET search_path = ...; REVOKE ALL ON FUNCTION <full signature> FROM PUBLIC; GRANT EXECUTE ON FUNCTION <full signature> TO ub_inquiry;` so
there is no window where the function is world-executable. Add `ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` for
the migration role so a later function cannot be exposed by omission; spell the full signature, because an added overload is a separate
object with default privileges.

**Owner role.** Use a dedicated **`ub_definer`**: `NOLOGIN`, not superuser, no `BYPASSRLS`, `CREATEROLE`, `CREATEDB`; it owns only these two
functions (not the tables). Neon allows `CREATE ROLE ... NOLOGIN` by SQL and SQL-created roles have no `BYPASSRLS` (W4). Grant it only
`USAGE` on the data schema, `INSERT` (column list) on `inquiries`, and `SELECT, INSERT, UPDATE, DELETE` on `rate_limit_counters` (DELETE for
pruning). Do not make it the table owner and do not reuse the project owner role (which has `BYPASSRLS`, W4). Consequences: (a) because
`ub_definer` is not the table owner, RLS on `inquiries` applies to it, so the migration adds `CREATE POLICY ... FOR INSERT TO ub_definer
WITH CHECK (true)` plus table `CHECK` constraints on length and format as a second layer; (b) to `ALTER FUNCTION ... OWNER TO ub_definer`
the creator must be a member of `ub_definer`, so the migration does `GRANT ub_definer TO <migration role>` and the runbook notes it.

**Minimising what `ub_inquiry` can see.** Put the two functions in a dedicated schema (for example `inq_api`) and give `ub_inquiry` `USAGE` on
that schema only; revoke `USAGE` on `public` and the data schemas from it, and `REVOKE TEMPORARY ON DATABASE ... FROM PUBLIC`. Then "zero
table, column, sequence or view privileges" holds literally (schema `USAGE` is not a table privilege). The functions return a UUID or a small
status (`allowed boolean, retry_after int`), never a row. Raise on NULL or over-long arguments inside the function instead of using `STRICT`
(which silently returns NULL on NULL input and hides a caller bug). The rate-limit function prunes expired buckets in the same call (a
bounded `DELETE` with a row cap) so the table cannot grow without bound on a 0.5 GB free database.

**Neon HTTP fit.** Each call is one `neon()` fetch (W3). Per inquiry: Turnstile siteverify (1), rate limit (1), submit (1), Resend (1) = 4
subrequests, far below 50 (W9). No `Pool` is needed on this route.

**Conditions** (S4-009 for the functions; S5-004 extends the matrix)
- C-A-0006-8 (S4-009): A catalog test over `pg_proc` for every `prosecdef` function in the app schemas asserts: `proconfig` has a
  `search_path` ending in `pg_temp` and not containing `public`; `proacl` has no `PUBLIC` entry; the owner is `ub_definer`; `ub_definer` is
  not superuser, not `rolbypassrls`, and `rolcanlogin = false`; the only grantee with EXECUTE (besides the owner) is `ub_inquiry`.
- C-A-0006-9 (S4-009): Hostile-`search_path` test (R-041's control): as a role that can create objects in a scratch schema and in
  `pg_temp`, create shadow tables, functions and operators with the names the function body uses, set a hostile `search_path`, call the
  function as `ub_inquiry`, and assert the row lands in the real table and the shadow objects are untouched. Run on PGlite and, because
  C-0011-3 may show PGlite cannot model roles faithfully, once on a Neon branch.
- C-A-0006-10 (S4-009): `ub_inquiry` privilege test: `has_table_privilege`, `has_column_privilege` and `has_sequence_privilege` are false
  for every table, view and sequence in the database; direct `SELECT`, `INSERT`, `UPDATE` fail with `42501`; `ub_app` and `ub_build` calling
  the two functions fail with `42501`; `ub_inquiry` cannot `CREATE` in any schema.
- C-A-0006-11 (S4-009): Function behaviour: NULL/over-length arguments raise; the rate-limit function returns `(allowed, retry_after)`
  only; 100 calls with one key and limit 5 allow exactly 5; expired buckets are pruned and the table stays within the stated cap in a flood
  test (10,000 distinct keys, then the window passes).
- C-A-0006-12 (S4-009): The RLS policy for `ub_definer` on `inquiries` exists and `ub_definer` is not the table owner
  (`pg_class.relowner`); a test inserts via the function successfully and a row violating a `CHECK` is rejected.
- C-A-0006-13 (S5-004): The migration creates each function, revokes `PUBLIC` and grants `ub_inquiry` in one transaction (a test parses the
  migration, or applies it while a second connection polls `has_function_privilege('public', ...)` and asserts it was never true).
  `ALTER DEFAULT PRIVILEGES` for functions is present.

#### 3. `ub_build` reads exactly `live_snapshots`, `live_media_ids`, `redirects`: CONCUR

The narrowing is right and testable (C-0006-6). A plain Postgres view runs with its owner's privileges unless `security_invoker` is set, so
`live_media_ids` can expose ids from `media_asset` without `ub_build` having `SELECT` on it. That is the intended mechanism and is safe
only if the view exposes nothing but `(asset_id, hash16)` and derives from the **live snapshots' references**, not from a mutable
`media_asset.status`.
- C-A-0006-14 (S5-004, S6-004): `live_media_ids` is defined over `live_snapshots` content, has columns `(asset_id, hash16)` only, does not
  set `security_invoker`, and a test flips a `media_asset` to archived/draft without republishing and shows the view output is unchanged.

#### 4. Owner/editor in `admin_users`: CONCUR-WITH-CONDITIONS

Sound; the default "no inquiry PII for editors" (U1, S5-003) is the safe choice. The one technical point is C-A-0006-7. Also keep the
existing rules: a Better Auth user with no active `admin_users` row gets 403 everywhere (C-0015-5), and `ub_app` queries fail closed when
`app.user_id` is unset (§7.1).

**Evidence for ADR-0006:** W2, W3, W4, W5, W9; S0-005 §3.15, §7.1, §11.1; R-025, R-041; my C-0006-1 to C-0006-6.

---

### ADR-0007 amendment: CONCUR-WITH-CONDITIONS

**Reasoning.** A build-time live set gives a proxy that never calls the database, which is the right design for the Free CPU and
subrequest limits. I have two corrections to the *granularity* of the set and one new concern about the preview route.

#### 1. Does the live-set proxy stay within Workers Free limits with no DB call?

Yes, by arithmetic, per request (W9):
- **CPU:** one anchored regex match, one `Set` lookup, one R2 `get` (or `head`) with the conditional/range options from the request
  headers, `writeHttpMetadata`, and a streamed body. R2 and body streaming are I/O, not CPU. Expected well under 1 ms against the 10 ms
  limit. It must still be measured on a deployed Worker, because `wrangler dev` does not enforce it (C-0003-2 principle).
- **Subrequests:** exactly one (the R2 operation) of 50, and zero for any request the live set rejects (404 without touching R2).
- **Startup and memory:** the live set is a generated module of a few hundred to a few thousand short strings (tens of KB) loaded into a
  `Set` at module scope: negligible against the 1 s startup and 128 MB limits. It ships in the same bundle as Astro SSR and Better Auth,
  so an isolate started for `/media` evaluates the whole bundle. That cold-start cost is bounded by the startup limit, not the per-request
  CPU limit, but it should be measured once.
- **No DB:** confirmed possible, since the set is compiled in at publish and the proxy holds no credentials.
- **Request cap:** every image is still a Worker request while `/media/**` is Worker-served (100,000/day; my C-0007-4).

**Corrections to the amendment and to my own earlier note.**
1. **The set must contain `(assetId, hash16)` pairs, not asset ids.** With ids only, after a replacement (ADR-0008 amendment) the *old*
   rendition set at `/media/<assetId>/<oldHash16>/...` stays reachable, because the id is still live. If the owner replaces a photo because
   it was wrong or private, or someone asked for its removal, the old bytes keep being served until deleted from R2, and the immutable
   cache header means any copy already fetched lives a year. With pairs, a replacement changes the live pair at the next build and the old
   URL returns 404 from the Worker without an R2 call. Pairs also remove a cost: with ids only, a crawler or attacker who knows one live id
   can request random `<hash16>` values, each an R2 `get` miss, most likely billed as Class B (W7, inference) and counted as a
   subrequest, bounded by the 100,000/day cap but avoidable. `live_media_ids` already derives from the snapshot (C-A-0006-14); expose
   `hash16` there.
2. **Strict path grammar.** The proxy matches `/media/<assetId>/<hash16>/<file>` with one anchored regex (`assetId` charset and length
   fixed, `hash16` = 16 lowercase hex, `file` from a closed allowlist of rendition names and extensions), rejects `%2e`, `%2f`, `..`,
   double slashes and any query-driven key, and **never maps a URL to an R2 prefix that contains originals or `uploads/tmp/`**. Originals
   must live under a key prefix the proxy cannot produce.
3. **Cache API.** My C-0007-3 and ADR-0007 note suggested `caches.default` in the proxy. Cloudflare documents functional cache operations
   on custom domains (W6), so on `workers.dev` (the launch default, UA-3) it must not be relied on. Browser caching via `Cache-Control:
   public, max-age=31536000, immutable` plus `ETag`/304 is the only mechanism to promise until a domain exists. `caches.default` becomes an
   optional enhancement, not a dependency.
4. **Takedown semantics.** Removing a pair takes effect at the next successful deploy; copies already in browsers remain. Acceptable, but
   state it next to the unpublish timing of C-0003-5.

#### 2. The authenticated `/studio/preview/media/**` route

Concur with the intent (`private, no-store`, `noindex`). Technical problem: a preview page with 30 images makes 30 requests to this route,
and if each does a full Better Auth session lookup (WebSocket handshake + query as `ub_auth`), that is 30 database round trips, 30 Pool
constructions and a CPU risk against the 10 ms limit, plus Neon compute use. Do not do that. Options (S6-003 records one): (a) Better
Auth's cookie cache, so a signed cookie is verified without a database call (I did not read that documentation in this review, so this is
"to confirm"), with revocation lag up to its `maxAge`; or (b) a short-lived (for example ≤ 10 minutes), path-scoped, HMAC-signed preview
token in an `HttpOnly; Secure; SameSite=Strict` cookie, set by the preview page route (which did the full session check) and verified with
WebCrypto, no DB call. Either way the media route checks expiry and scope, and the preview HTML route still does the full check.
`no-store` means every preview image is re-fetched; for a single owner that is cheap against the daily cap and the right privacy default.

**Conditions**
- C-A-0007-1 (S6-004, S6-005): The compiled live set holds `(assetId, hash16)` pairs derived from `live_media_ids`; a test replaces an asset,
  rebuilds, and shows the old `/media/<id>/<oldHash16>/<file>` returns 404 with **zero R2 calls** (spy on the binding) while the new one
  returns 200; an unpublished asset also returns 404 with zero R2 calls.
- C-A-0007-2 (S6-005): Path-grammar fuzz test: encoded dots/slashes, `..`, extra segments, uppercase hex, wrong extension, original-file
  and `uploads/tmp/` names, over-long segments and query strings all return the same 404 (identical body and headers; no oracle for
  "exists but unpublished"), and none reaches R2.
- C-A-0007-3 (S3-005 first, then S6-005): On a deployed Free Worker, `/media/**` p95 and max CPU < 10 ms for a hit, a 304, a HEAD and a
  Range request, from Workers observability; R2 subrequests per request = 1 for hits and 0 for rejections; cold-start startup time of the
  full bundle recorded against the 1 s limit.
- C-A-0007-4 (S6-005): The proxy does not depend on `caches.default`; behaviour on `workers.dev` is identical with the Cache API stubbed
  out. Any later Cache API use on a custom domain is a separate measured change.
- C-A-0007-5 (S6-003): The preview-media route makes **no database call on the hot path** after the first authenticated preview request
  (spy on the DB factory: 0 calls for 30 consecutive image requests with a valid token/cookie); rejects a missing, expired or out-of-scope
  token with 401/403; returns `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`; p95 CPU < 10 ms on a deployed Worker.
  Revocation lag is documented (≤ token lifetime) and sign-out clears the token.
- C-A-0007-6 (S6-005): A `/media/**` response never reveals an unpublished asset id in headers or body; a pair that was live in the previous
  deployment but not the current one returns 404 after deploy. The runbook states that a dashboard rollback restores the old live set, so
  hard-deleting R2 renditions still referenced by a recent deployment can break a rolled-back site (see C-A-0008-2 grace period).

**Evidence:** W6, W7, W9; S0-005 §5.6, §7.3, §11.1; ADR-0015 draft leakage; my C-0007-3, C-0007-4.

---

### ADR-0008 amendment: CONCUR-WITH-CONDITIONS

**Reasoning.** Content-hash keys are the right fix for replacement under immutable caching, and they cooperate with the pair-keyed live set
(the pair is the unit of publish and of takedown). Sixteen hex characters (64 bits) of the *source* hash is enough as a cache
discriminator; it is not a security boundary and the ADR should not describe it as one. `assetId` must be an unguessable random id (UUID or
similar), not a counter; add that to the content model if it is not already so.

Points to add:
1. **Garbage collection of superseded renditions.** Replacement leaves the old rendition set in R2 (counts against 10 GB, W7). Delete it
   after the first successful deploy that no longer references it, with a grace period covering a rollback window (C-A-0007-6). The
   amendment does not say who deletes them.
2. **Hash input.** Hash the validated source bytes, so the same upload twice yields the same key (idempotent finalize, my C-0008-2) and a
   re-encode with different parameters does not change the key unless the parameter set is in the rendition file name.
3. **`favicon` profile.** PNG at 32, 180, 192, 512 is 4 transformations, only for the chosen asset: fine (13 + 4 = 17 for that asset).
   Two traps: the favicon `<link>` appears on every page, so it goes through the `/media` proxy as a Worker request (browser-cached; one per
   visitor per cache lifetime; count it in the C-0007-4 traffic ceiling); and a chosen favicon is not in the live set until the next build, so
   the head must fall back to the committed static favicon until then. Do not generate `favicon.ico`; PNG links plus `apple-touch-icon`
   (180) are sufficient for the target browsers.
4. **Logos, raster-only.** Concur (same reason as no SVG at ingest: SVG can carry script). The amendment defines a favicon profile but not a
   logo profile. A logo needs transparency: output formats must preserve alpha (AVIF and WebP do; JPEG does not), and a logo should be a small
   width ladder (for example 1x/2x/3x of the header height), not the 13-transformation photo ladder. A developer-committed cleaned SVG is the
   right route for an SVG logo (U2 default).

**Conditions**
- C-A-0008-1 (S5-007): Rendition key = `<assetId>/<hash16>/<profile>-<width>.<ext>` where `hash16` is the first 16 hex characters of the
  SHA-256 of the validated source bytes; uploading the same bytes twice gives identical keys and no duplicate R2 objects; a replacement with
  different bytes gives a different `hash16` while `assetId` and all entity references are unchanged.
- C-A-0008-2 (S5-007, S6-004): After a replacement and a successful publish, the superseded rendition set is deleted after a documented
  grace period; a fake-R2 test shows no orphaned prefix remains after it and the *current* set is never deleted, including after a rollback
  to the previous snapshot inside the grace period.
- C-A-0008-3 (S5-007): The `favicon` profile produces exactly four PNGs (32, 180, 192, 512) for the favicon asset only, counted as 4 in the
  quota ledger; choosing another asset does not re-transform the previous one; a GPS-tagged favicon source yields stripped output (extends
  C-0008-4).
- C-A-0008-4 (S5-007, S7-002): A `logo` profile (alpha-preserving, small width ladder, no JPEG output) is defined and counted; a test with a
  transparent PNG shows stored renditions keep an alpha channel; an SVG upload (any MIME) is rejected at ingest with a message pointing to
  the developer-committed route.
- C-A-0008-5 (S6-004): Head output uses the committed static favicon when no favicon pair is live and the media URL when one is; neither
  case leaves a broken `<link>` (test on both builds).

**Evidence:** W7; S0-005 §3.1, §5.6, §11.1; my C-0008-2, C-0008-4.

---

### ADR-0009 amendment: CONCUR-WITH-CONDITIONS

**Reasoning.** The allocation (≤ 10 Mux assets, ≤ 2 ambient loops, further loops as committed static assets, further films via the YouTube
facade) closes my C-0009-2 and matches the Free plan's 10-asset cap (W8). The counter must be authoritative on the server, because two
concurrent uploads can both see "9 / 10".

The captions line needs a design change. Per the Mux guide, text tracks are enabled "in the stream URL", the HLS stream; the guide does not
say MP4 static renditions carry them (W8). The point of ADR-0009 is that a film plays natively as MP4 on Android without hls.js. If
captions exist only in HLS, the MP4 path has **no captions**, which fails the prerecorded-captions requirement for films with speech
(WCAG 2.2 AA is the project standard). So:
- **Primary caption path for the native MP4 `<video>`:** a self-hosted WebVTT file in R2, served as `text/vtt` through the `/media` proxy
  (a live-set pair under the same rules), referenced by `<track kind="captions" srclang=...>`. WebVTT is plain text; validate it as data
  (size limit, UTF-8, cue text limited to the WebVTT subset); the browser renders it, we never inject it as HTML.
- **Mux text track:** an optional addition for the HLS path (Safari). Mux creates the track from a source **URL**, and the track API needs
  the asset to be `ready` (W8), so the Worker hands Mux a short-expiry presigned GET URL to the uploaded VTT, then deletes the temp object.
  Direct upload of a file for a track is not documented.
The S3-007 spike settles whether MP4 renditions expose Mux tracks; I expect not, so plan for the self-hosted track.

**Conditions**
- C-A-0009-1 (S5-008): The "n / 10" counter and the 2-loop sub-cap are enforced server-side in one database transaction (or a counter row
  with a check constraint), so two concurrent creates cannot exceed 10 or 2; a concurrency test with two simultaneous 11th (or 3rd loop)
  requests lets exactly one through. A slot is released only after the Mux delete API call succeeds (fake Mux that fails the delete: the slot
  is not freed).
- C-A-0009-2 (S3-007): The spike records (a) whether the static MP4 rendition exposes any caption track (expected no, per W8), (b) whether a
  Mux text track can be created from a presigned R2 URL on a Free account, and (c) the asset state in which tracks can be added. The result
  decides whether the self-hosted `<track>` is primary or the only path.
- C-A-0009-3 (S3-012, S5-008): A film on the native MP4 path with captions enabled shows cues in Chromium (Playwright, Android emulation) and
  iOS Safari (owner device task), with a keyboard-reachable caption toggle; the `<track>` is served as `text/vtt` with `nosniff` via the
  proxy. A film without a caption file shows a visible "no captions" warning in the admin before publish.
- C-A-0009-4 (S5-008): WebVTT upload validation: non-UTF-8, missing `WEBVTT` header, oversize (stated cap, for example 256 KB), cue text with
  HTML outside the WebVTT subset, or script-like payloads are rejected or reduced to plain text; tests with hostile files.

**Evidence:** W8, W9; S0-005 §11.1; my C-0009-1 to C-0009-5.

---

### ADR-0010 amendment: CONCUR-WITH-CONDITIONS

**Reasoning.** An exact, closed allowlist (blocks: paragraph, `h2`, `h3`, lists, quote; inline: `link`, `ilink`; marks `b`, `i`) is the right
shape for "page-builder content is data only". Storing internal links by entity id with the href computed at build avoids stored relative
paths, a validation simplification and a rename-safety win. Gaps:
1. **`ilink` target state.** If the target is unpublished, deleted or not in the snapshot, the behaviour must be defined. Recommended:
   publish-time validation (S6-004) blocks publishing the *source* document with a visible "link target not live" message, and the renderer
   degrades to plain text with no `href` as a backstop.
2. **URL allowlist matching.** "`https://wa.me/`" described as a prefix is bypassable by string-prefix checks (`https://wa.me@evil.example/`,
   `https://wa.me.evil.example/`, backslash and userinfo tricks, mixed case, control characters). Parse with `new URL()` and compare
   `protocol`, `hostname` and empty `username`/`password`; never a string prefix. Same care for `https:` (no `javascript:` even with
   whitespace tricks, no `data:`), `mailto:` and `tel:` (strict character sets).
3. **Editor is not the authority.** Tiptap can be configured to the same node set (`Heading.configure({ levels: [2, 3] })`, no
   underline/strike/code) and ProseMirror drops unknown nodes on paste, but the *server* Zod schema is the contract (S2-005). Pasted Word or
   web HTML is normalised by the editor schema and still validated on save.
4. **Depth and size.** The AST needs limits (nodes, depth, characters) so a crafted document cannot exhaust CPU during Zod parse on the
   10 ms Worker.
5. **External link attributes.** External `https:` links render `rel="noopener noreferrer"`; no `target` is stored.

**Conditions**
- C-A-0010-1 (S2-005): Zod tests accept exactly the listed nodes and reject: heading levels 1 and 4-6, `code`, `strike`, `underline`, `image`,
  `html`, unknown node types and marks, extra properties (strict objects), and any link `href` string beginning with `/` or `#`.
- C-A-0010-2 (S2-005): URL tests parse with `URL` and cover `javascript:`, `data:`, `vbscript:`, whitespace/newline/tab-obfuscated and
  uppercase schemes, `https://wa.me@evil.example/`, `https://wa.me.evil.example/`, backslash and userinfo forms, over-long URLs, and
  malformed `tel:`/`mailto:`; only the allowlisted forms pass.
- C-A-0010-3 (S2-005, then S3-005): Size limits are in the schema (max nodes, depth, characters), tested at the limit and one over; parsing a
  limit-sized document is benchmarked (reported) and re-measured on a deployed Worker under S3-005 (target well under 10 ms CPU).
- C-A-0010-4 (S6-004, S2-004): `ilink` resolution is defined: publishing a document whose `ilink` target is not live in the resulting
  snapshot set is blocked with an error naming the link; the renderer outputs a non-link `<span>` (no `href`) if it still meets a dangling
  target; unit tests cover both. No relative path string from user input is ever stored or emitted.
- C-A-0010-5 (S6-002): Editor mapping test: pasting hostile HTML (scripts, styles, `javascript:` anchors, images, tables, Word markup) into
  the editor yields only allowlisted nodes in the saved AST, and the server rejects a hand-crafted POST containing extra nodes.

**Evidence:** S0-005 §6.2, §6.3, §11.1; my C-0010-1 to C-0010-4; BA §8.

---

### New conditions: where they attach (for the planner)

| Task | Conditions to add to the acceptance criteria |
|---|---|
| S3-005 (hosting spike) | C-A-0003-4 (redirect on asset layer, none on Worker routes); C-A-0007-3 first measurement (CPU, subrequests, startup of a `/media`-shaped route); C-A-0010-3 deployed re-measure of a limit-sized AST parse |
| S3-006 (auth CPU spike) | C-A-0006-1 (production wiring: per-request Neon `Pool` as `ub_auth`, then `ub_app` HTTP lookup) |
| S3-007 (Mux video spike) | C-A-0009-2 (captions in MP4? track from a presigned URL?) |
| S3-012 (film player) | C-A-0009-3 (self-hosted `<track>` on the native MP4 path) |
| S2-004 / S2-005 (registry, sanitisation) | C-A-0010-1, C-A-0010-2, C-A-0010-3, C-A-0010-4 (renderer backstop) |
| S4-009 (inquiry pipeline, functions) | C-A-0006-8, -9, -10, -11, -12. Ordering note: S4-009 precedes S5-004, so the first migration set (roles `ub_inquiry` and `ub_definer`, schema `inq_api`, the two functions, `inquiries`, counters) ships in S4-009 and S5-004 adds the other roles and the matrix; S5-004 must extend, not redo it |
| S4-011 (`_redirects`) | C-A-0003-1, C-A-0003-2, C-A-0003-3 |
| S5-004 (migrations, four roles, RLS) | C-A-0006-2, -3, -5, -13, -14 (view definition) |
| S5-005 (auth) | C-A-0006-4, -6, -7 |
| S5-007 (media ingest) | C-A-0008-1, C-A-0008-2 (GC), C-A-0008-3, C-A-0008-4 |
| S5-008 (media UI, Mux counter) | C-A-0009-1, C-A-0009-4 |
| S6-003 (preview media route) | C-A-0007-5 |
| S6-004 (publish pipeline) | C-A-0003-2 (publish side), C-A-0003-5, C-A-0007-1, C-A-0008-2, C-A-0008-5, C-A-0010-4 (publish validation), C-A-0006-14 |
| S6-005 (live-set proxy) | C-A-0007-1, -2, -3, -4, -6 |
| S6-002 (editor) | C-A-0010-5 |
| S7-002 (branding) | C-A-0008-4 (logo profile), C-A-0008-5 |
| S5-010 / S8-003 (security verification and review) | Re-run C-A-0006-3 (privilege matrix), C-A-0006-8 (catalog test), C-A-0007-2 (path fuzz) as independent checks; confirm no `DATABASE_URL_BUILD` in runtime secrets (C-A-0006-4) |

### Corrections to my own S0-004 text
- C-0007-3 and the ADR-0007 note suggested `caches.default`; per W6 it is functional only on custom domains, so it is an optional
  enhancement after a domain exists (C-A-0007-4 supersedes that part).
- Kysely licence: the ADR-0006 amendment states MIT [A25]; I have not independently queried it. Run `npm view kysely license` when
  dependencies are installed (S2-001) and record it on the licence list (C-0002-4).

### New dependencies implied
None beyond S0-004. `kysely` stays transitive via `better-auth`; Better Auth is given a `Pool` from `@neondatabase/serverless` (already
planned), so no extra Kysely dialect package is required.

### Sources for this section (all accessed 2026-12-12)
- https://developers.cloudflare.com/workers/static-assets/redirects/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/runtime-apis/cache/
- https://developers.cloudflare.com/r2/pricing/
- https://better-auth.com/docs/adapters/postgresql
- https://neon.com/docs/serverless/serverless-driver
- https://neon.com/docs/manage/roles
- https://www.postgresql.org/docs/current/sql-createfunction.html
- https://www.mux.com/docs/changelog/video-free-plan
- https://www.mux.com/docs/guides/add-subtitles-to-your-videos
