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
