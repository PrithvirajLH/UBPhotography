# S0 Technical Stack Assessment (input to ADR task S0-004)

- **Author:** fullstack-builder · **Date:** 2026-12-12 · **Status:** assessment only. It records no decision; the planner
  records ADRs.
- **Scope rules followed:** no code written, no dependency installed. Package facts come from read-only `npm view`
  registry queries (no `npm install`). Web facts come from the pages cited in section 15, all accessed 2026-12-12.
- **Environment (S0-001):** Node v26.15.0, npm 11.21.3, Windows 11, no Docker, no ffmpeg, no Playwright browsers.
  Chrome 159 and Edge 159 are installed.
- **Conventions:** "verified" means read from a primary source on 2026-12-12. "unverified" means not confirmed.
  Bundle sizes come from the bundlephobia API (whole-entry gzip, not tree-shaken, so they overstate real usage). They
  are planning figures only, and the S1/S2 spikes must replace them with measured build output.

---

## 0. Summary of recommendations

| Area | Recommendation | Main alternative |
|---|---|---|
| Framework | **Next.js 16 App Router** (16.5.1, MIT). Gate: an S2 spike measures its baseline JS against the budget in section 12. | **Astro 7** for the public site if the Next baseline cannot fit the budget, or if the host rules out Node runtime features |
| React | React 19.3.1 | n/a |
| Language | TypeScript strict, **pinned 5.9.x**. Do not take `latest` (7.0.2), because the lint toolchain does not yet declare support. | 6.0.x |
| Styling | Design tokens in `tokens.json` compiled to CSS custom properties; **Tailwind CSS 4.3.5** as the utility layer, plus hand-written CSS files for art-directed layout and motion | Pure CSS Modules with tokens (zero framework) |
| 3D | **Raw Three.js (0.187) + hand-written GLSL** in a lazy chunk. R3F and drei are conditional on an S1 size spike. | R3F 9.8 without drei |
| Motion | CSS and WAAPI first. **GSAP core** (free for commercial use under the Standard licence) only inside the lazy motion chunk. No ScrollTrigger pinning, no smooth-scroll library. | Motion (MIT) |
| Data, auth, storage | **Supabase** (Postgres, Auth, Storage), accessed **only from the server** via `@supabase/supabase-js` and `@supabase/ssr`. Storage is used through a thin S3-style interface. | Neon or plain Postgres with Auth.js. Final choice belongs to S0-003 and the user. |
| Local dev without Docker | **Repository interface with a static-data adapter** through S2-S4, so no DB is needed until S5. S5 targets a hosted Supabase dev project, which needs a user-approved account, or Docker Desktop. | PGlite for logic tests |
| Media | **Pre-generated renditions with sharp** at upload-finalize and at build for seed assets. `next/image` with a custom `loaderFile`. No runtime optimiser and no Supabase image transforms. | Host-side optimiser, if the host allows commercial use and sharp |
| Video | Owner uploads a pre-encoded H.264 MP4. The poster is captured client-side. No ffmpeg in S2-S4. | Hosted video service (cost unverified) |
| Registry | Zod 4 (4.6.7) discriminated union with `z.strictObject` and closed enums, a typed renderer map, and per-version upcasters | Valibot (unverified size advantage) |
| Rich text | **Restricted JSON AST** (Zod-validated) rendered by our own React renderer. No stored HTML. Tiptap 3 (MIT) in the admin only, emitting JSON. | Markdown-subset textarea |
| Testing | **Vitest 5.1**, Testing Library, **Playwright 1.66**, **@axe-core/playwright 4.14**, **Lighthouse 13.8 and @lhci/cli 0.17** | n/a |
| Repo layout | Single Next app, `src/` with route groups, no monorepo | pnpm workspaces (unnecessary) |
| Hosting implication | **Vercel Hobby is not usable for this commercial site.** Cloudflare Workers free has hard limits (section 2.3). Resolve in S0-003 before the framework ADR is final. | n/a |

---

## 1. Node 26 and Windows compatibility

Node v26 is the current LTS line per the S0-001 audit. The check below reads the `engines.node` field from the npm
registry. It proves the declared range only, not a tested run.

| Package | Version | Declared Node range | OK on v26.15.0 |
|---|---|---|---|
| next | 16.5.1 | >=20.9.0 | Yes by range; Node 26 not named in docs (unverified in practice) |
| astro | 7.5.1 | >=22.23.4 | Yes |
| @sveltejs/kit | 3.5.2 | >=22.17 | Yes |
| react-router | 8.5.4 | >=22.22.0 | Yes |
| vitest | 5.1.2 | ^22.12 or ^24 or >=26 | Yes (names 26) |
| jsdom | 31.2.0 | ^22.22.2 or ^24.15 or >=26 | Yes (names 26) |
| @playwright/test | 1.66.0 | >=20 | Yes |
| @axe-core/playwright | 4.14.1 | >=22.12 | Yes |
| lighthouse and @lhci/cli | 13.8.0 and 0.17.0 | >=22.19 | Yes |
| @supabase/supabase-js | 2.120.0 | >=22.0.0 | Yes. Hosting must run Node 22 or newer. |
| sharp | 0.35.6 | >=20.9 | Yes. Windows x64 prebuilt binaries confirmed. |
| eslint | 10.17.0 | ^20.19 or ^22.13 or >=24 | Yes |
| size-limit | 14.3.0 | ^22.19 or ^24.5 or >=26 | Yes |
| sanitize-html | 2.18.2 | >=22.12 | Yes |

Findings:

1. **No declared incompatibility with Node 26 anywhere.** Many 2026 packages require Node 22.12 or newer, so the
   project `engines` should read `>=22.19`. Hosting and CI should run Node 24 LTS or 22 LTS. Developing on 26 while
   hosting runs 24 is acceptable, but CI should run the same major as the host. Record this in the ADR (R-012).
2. **No pnpm or corepack on this machine.** npm 11 workspaces and lockfile are sufficient for one app. Recommend npm,
   which adds nothing to install.
3. **TypeScript 7.0.2 is the npm `latest` tag.** `typescript-eslint@8.75.0` declares `typescript >=4.8.4 <6.1.0`, and
   `eslint-config-next@16.5.1` declares `>=4.8.4 <6.1.0`. TS 7 is therefore outside the declared range of the lint
   stack. Pin `typescript@~5.9.3` (6.0.3 is also in range) and revisit later.
4. **Windows:** sharp ships a win32-x64 prebuilt binary (`@img/sharp-win32-x64`, with libvips under LGPL-3.0-or-later),
   so no compiler is needed. Playwright supports WebKit on Windows. Next dev with Turbopack (the default bundler
   per the Next docs) runs on Windows. Line endings: `.gitattributes` is present and `core.autocrlf=false`, so
   scripts and generated files must not assume CRLF. Use `node` scripts, not bash scripts, for the build chain.

---

## 2. Framework

### 2.1 Candidates (verified 2026-12-12)

| | Next.js 16.5.1 | Astro 7.5.1 | SvelteKit 3.5.2 | React Router 8.5.4 (Remix successor) |
|---|---|---|---|---|
| Licence | MIT | MIT | MIT | MIT |
| Recent release | 2026-12-12 | 2026-12-11 | 2026-12-08 | 2026-12-09 |
| Baseline client JS | Full React runtime plus Next router. About 100-110 KB gzip typical (**unverified for 16.5; measure**) | Near zero for static HTML. JS only in islands. | Small Svelte runtime, tens of KB | React plus router, similar to Next |
| SSR and static HTML | Server Components, SSG, ISR, on-demand revalidation | Static-first, SSR via adapters | SSR and prerender | SSR |
| Rich admin SPA in same codebase | Strong. The React ecosystem covers dnd-kit, Tiptap and R3F. | Possible but admin islands are awkward. | Good, but the ecosystem for dnd and rich text is smaller. | Good |
| Image component | `next/image`, with `loaderFile` for custom loaders (verified) | `astro:assets` (sharp at build) | Community libraries | None built in |
| Draft preview and revalidate | `draftMode()`, `revalidateTag` | Needs SSR route or rebuild | Custom | Custom |
| Fit for tight JS budget | Needs a spike | Best | Good | Needs a spike |
| Fit for free hosts | Node features need a Node host. Workers needs an adapter (see 2.3). | Excellent on static and Workers | Good | Good |
| Maintenance | Very active | Very active | Active | Active (Remix v2 `@remix-run/react` last modified 2026-06, treat as legacy) |

### 2.2 Analysis

- The requirements pair a motion-heavy public site with a large, interactive admin: drag-and-drop page builder, media
  library, bulk upload. Keeping both in one React codebase (Next) lets them share the section registry, Zod schemas
  and the renderer map, which is exactly principle 2. Astro would split the stack: Astro for public pages and
  separate React islands for the admin. That is workable but duplicates the build setup.
- **JS budget risk is the real trade-off.** Next's shared baseline is the largest single line item against the 170 KB
  initial-route budget I propose in section 12. Mitigations: Server Components for all section renderers (zero client JS
  for static sections), `supabase-js` and Zod kept off public routes, and no client state libraries. **If the S2 spike
  shows the Next 16.5 baseline gzip above 115 KB, the planner should reopen the choice in favour of Astro for the
  public site.**
- **CSP:** per the Next docs, nonce CSP forces dynamic rendering for every page, disables static optimisation and
  ISR, and breaks CDN caching, which works against performance (verified, `nextjs.org/docs/app/guides/content-security-policy`).
  Hash-based CSP via experimental SRI keeps static generation, but it is experimental. Recommendation: strict nonce
  CSP on `/studio/**` (dynamic anyway), and on public pages a static CSP header with `object-src 'none'`,
  `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'`, and either SRI (if it proves stable in the S2
  spike) or `script-src 'self' 'unsafe-inline'`. The planner should record this as an explicit trade-off.
- **Caching rules for the draft guarantee:** public pages use ISR with tag revalidation on publish. Drafts only render
  via `draftMode()` behind auth on a `/studio/preview/**` route with `Cache-Control: private, no-store`. Never put
  drafts in a shared cache.
- **Next 16 specifics worth knowing (verified):** Turbopack is the default bundler. `next build` no longer runs the
  linter, so lint must be its own script. `images.qualities` is a required allowlist. The `proxy.ts` file replaces
  `middleware.ts` in the docs. Minimum TypeScript is 5.1.

### 2.3 Hosting constraints that change the framework decision (hand-off to S0-003)

- **Vercel Hobby is restricted to non-commercial personal use.** The Terms of Service and the fair-use guidelines state
  this (confirmed through search results quoting `vercel.com/terms` and `vercel.com/docs/limits/fair-use-guidelines`;
  the plan page itself I fetched did not repeat the sentence). A paid client's business site falls outside it. Free
  Vercel is therefore **not** a candidate without the user's consent to a paid plan.
- **Cloudflare Workers free plan** (verified via search snippet of `developers.cloudflare.com/workers/platform/limits`):
  10 ms CPU per invocation, 3 MB compressed bundle, 100,000 requests/day, 128 MB memory. Next on Workers goes through
  `@opennextjs/cloudflare` 1.21.0 (MIT). Whether Next plus supabase-js fits 3 MB gzip is **unverified**. **sharp does
  not run on Workers**, so image processing must happen at build time or in another Node runtime.
- **Cloudflare Pages** limits (verified): 500 builds/month, 20,000 files, 25 MiB per asset. Static export loses ISR,
  route handlers and draft mode, so admin APIs would need a separate backend.
- **Implication:** the framework ADR and the hosting ADR are coupled. Astro (static-first with small server endpoints)
  is the safer fit if the host ends up being Workers or Pages. Next is the better fit if a Node host with commercial
  free terms exists. The planner should not finalise one without the other.

---

## 3. Styling

| Option | Licence and version | Fit | Risks |
|---|---|---|---|
| Tailwind CSS 4 + `@tailwindcss/postcss` | MIT, 4.3.5 | Utility CSS, unused styles removed at build, `@theme` can be generated from `tokens.json`. Fast to build the admin. | Native (Oxide) binary dependency (Windows supported, but I did not run it); utility sprawl can make art-directed pages harder to read |
| CSS Modules + custom properties | n/a | No extra dependency, full control over art direction | More hand-written CSS; admin takes longer |
| CSS-in-JS runtime (styled-components, Emotion) | n/a | n/a | **Reject**: runtime JS cost and no server-component support |

Recommendation: `tokens.json` is the source of truth. A small Node script (`scripts/build-tokens.mjs`) generates
`src/styles/tokens.css` (custom properties) and a Tailwind `@theme` block, so designers' tokens flow to both. Use
Tailwind for layout and spacing utilities and the admin. Use plain CSS files (in `@layer`) for hero, gallery and
motion CSS where art direction matters. Budget: CSS for the initial route at most 30 KB gzip. The planner can pick the
no-Tailwind alternative without affecting any other area.

---

## 4. 3D and motion

### 4.1 Three.js, R3F, drei

| Package | Version | Licence | Whole-entry gzip (bundlephobia) | Notes |
|---|---|---|---|---|
| three | 0.187.0 (2026-10-30) | MIT | 185.7 KB | Tree-shaking cuts this, but a WebGLRenderer + a custom `ShaderMaterial` scene still tends to land in the low hundreds of KB. **Measure.** |
| @react-three/fiber | 9.8.2 (2026-12-06) | MIT | 57.7 KB | Peer `react >=19 <19.4` (React 19.3.1 satisfies this; the upper bound will bind on a future React 19.4 upgrade) |
| @react-three/drei | 10.7.9 | MIT | 521 KB (barrel) | **Do not use as a barrel.** Individual helpers import large dependencies. |
| @react-three/postprocessing | 3.2.2 | MIT | unverified | Adds `postprocessing`. Conflicts with Tier 3 (no post-processing) and the 250 KB budget. |

**The 250 KB gzip Tier 1 motion budget is tight.** Three (even tree-shaken) plus R3F plus GSAP could already approach or
exceed it before any scene code is written. Raw Three.js with a hand-written render loop avoids the 58 KB R3F
reconciler, and gives direct control over the disposal, context-loss and `document.hidden` rules in the motion
standards. Recommendation:

- **Default: raw Three.js + custom GLSL**, one lazy chunk (`import()` after first contentful paint and idle), loaded
  only when the tier selector picks Tier 1 or 2 and the container is near the viewport.
- **S1 spike (required before the ADR is final):** build the thinnest viable scene both ways (raw and R3F, no drei) and
  record the gzip chunk size and frame time on a mid-range Android emulation profile. Pick R3F only if the chunk fits
  250 KB with margin.
- Tier 3 and Tier 4 are CSS and 2D only, with a 30 KB gzip cap, and never import `three`.
- Shaders live as `.glsl` or `.frag` files imported as strings (a `raw` loader rule) so they get linted and reviewed as
  files. GLSL stays within WebGL2.
- Write a pure `TierController` module (capability signals in, tier out, hysteresis inside) with unit tests that run
  in Node, as the motion standards require measured-frame-time adjustment.

### 4.2 GSAP licence (verified)

Source: `https://gsap.com/standard-license` (accessed 2026-12-12). GSAP is owned by Webflow and distributed under the
"Standard 'no charge' licence". The page says commercial use is covered, and that formerly paid plugins (ScrollTrigger,
SplitText, MorphSVG, and others) are free to use commercially. Restrictions: no use in visual no-code animation tools
that compete with Webflow's visual animation builder without written consent; no reverse engineering to build a
competing product; no removing proprietary notices; Webflow can terminate the licence for non-compliance.

- UB Studio's page builder only lets the owner choose **from a closed list of approved motion variants**. It is not a
  visual animation builder, so the risk is **low**, but the planner should record it in the ADR. If the studio ever
  lets users author keyframes, the licence would need re-review.
- The licence is not OSI-approved. The npm `license` field is `Standard 'no charge' license: https://gsap.com/standard-license`
  (and `SEE LICENSE AT ...` for `@gsap/react` 2.1.2). Licence-checker tools will flag it, so keep it in the
  allowlist file.
- Size: `gsap@3.15.1` whole-entry gzip is 27.4 KB (bundlephobia). Import core only inside the motion chunk.
- **Alternatives:** Motion 15.0.2 (MIT, 70.5 KB whole-entry gzip, the `animate` mini API is far smaller but I did not
  verify its size), the Web Animations API, and CSS `animation-timeline` for scroll-linked effects where browser
  support allows (unverified for the baseline browsers).
- Recommendation: CSS transitions and WAAPI for UI micro-motion (zero JS), and GSAP core only inside the lazy motion
  chunk for choreographed sequences. No ScrollTrigger pin or scrub that moves the page under the user, because that
  would breach "no scroll hijacking".
- **Reject Lenis 1.3.30 (MIT, 6.3 KB) and similar smooth-scroll libraries.** They replace native wheel scrolling,
  which conflicts with the motion standard "native scrolling is sacred".

### 4.3 Motion engineering notes

- One owner per animated property, with `gsap.context()` or `useGSAP` cleanup on unmount and route change. `@gsap/react`
  2.1.2 is the official hook (peer React >=17).
- A GPU resource registry (a small class holding every geometry, material, texture and render target) so `dispose()`
  is one call. Test it by counting objects in `renderer.info` after unmount.
- Handle `webglcontextlost` (call `preventDefault`) and `webglcontextrestored`; on repeated failure, fall back to
  Tier 4.
- Frame-time measurement uses `requestAnimationFrame` deltas over a rolling 2 s window, exposed through a
  `window.__ubPerf` hook that is compiled out of production or gated, so QA can read frame stats and `renderer.info`
  (draw calls, texture memory) in Playwright. This is a testability requirement. The motion-standards frame and
  draw-call budgets cannot be verified otherwise.

---

## 5. Data, authentication, storage

Final provider choice belongs to S0-003 and the user. This section covers the engineering implications of the
leading candidate, Supabase.

### 5.1 Supabase facts

| Fact | Value | Source (accessed 2026-12-12) |
|---|---|---|
| Free projects | 2 active | supabase.com/pricing |
| Free DB size | 500 MB per project | supabase.com/pricing |
| Free storage | 1 GB | supabase.com/pricing |
| Free egress | 5 GB plus 5 GB cached | supabase.com/pricing |
| Max upload size (free) | 50 MB global limit | supabase.com/docs/guides/storage/uploads/file-limits |
| Inactivity pause | Paused after 1 week of inactivity | supabase.com/pricing |
| Image transformations | **Pro plan and above only** | supabase.com/docs/guides/storage/serving/image-transformations |
| Commercial use on free plan | **Unverified.** The pricing page does not say. An unofficial GitHub discussion says yes. S0-003 must check the Terms of Service. | search result, not primary |
| MFA | TOTP and phone factors exist; whether TOTP is free on the free plan is **unverified** (the MFA page has no pricing) | supabase.com/docs/guides/auth/auth-mfa |
| Local stack | `supabase start` **requires a Docker-compatible runtime** (Docker Desktop, Rancher, Podman). The non-Docker `supabase stack` is experimental, on Linux and Apple-silicon macOS only. | supabase.com/docs/guides/local-development |

Consequences:

1. **Pausing:** a portfolio site with low write traffic will pause after a week of inactivity. A paused database breaks
   anything that reads at request time. Mitigation: public pages are statically generated or ISR-cached from
   published content and do not need the database at request time, which is another reason for the ISR design.
   Inquiries are the exception; the inquiry endpoint must fail gracefully (show the WhatsApp and phone options) and
   queue or retry. A keep-alive ping to avoid pausing is a policy question for the user. I would not add one
   without checking the terms.
2. **1 GB storage and 5 GB egress are small for a photography business.** Rough sizing: a photo stored as an original
   downscaled to a long edge of 3840 px (about 3-6 MB) plus 8 renditions (about 1-1.5 MB in total, AVIF and WebP) is about
   5-7 MB per photo, so about 150-200 photos fit in 1 GB. This is an estimate, not a measurement. Egress via a CDN
   in front of storage matters. The ADR should pick an S3-compatible store with generous or free egress if
   S0-003 confirms one, and keep the storage code behind a small interface (`put`, `signUpload`, `publicUrl`,
   `delete`) so the provider can change.
3. **50 MB per-file limit** is below typical camera-original video files. Video needs the pre-encoded approach in
   section 6.2.
4. **No Docker means no local Supabase stack.** Options: (a) Docker Desktop, a system install needing user consent
   (R-010); (b) a hosted dev project (needs an account, the user's consent); (c) plain Postgres via **PGlite 0.6.3**
   (Apache-2.0, WASM) for repository and migration tests (RLS and `auth.uid()` fidelity **unverified**; would need
   shims); (d) defer the database until S5 by building S2-S4 against the static-data adapter. **Recommend (d),
   plus (c) for migration and logic tests, then (b) or (a) at S5 once the user decides.** Migrations are written as
   plain `.sql` files in `supabase/migrations/` so they stay portable to any Postgres.

### 5.2 Client libraries and access pattern

- `@supabase/supabase-js` 2.120.0 (MIT, Node >=22) and `@supabase/ssr` 0.12.7 (MIT). Whole-entry supabase-js is
  57.9 KB gzip, which is more than a third of the JS budget, so **it must never appear in public-route client bundles**.
  Use it only in server components, route handlers and server actions. The admin may use it in the browser only for
  signed-URL uploads, via a small fetch wrapper rather than the whole library.
- Authorization chain for every mutation: (1) server verifies the session with `getUser()` (not trusting cookie
  contents alone); (2) server checks the role in an `admin_users` table; (3) Zod validates input; (4) the write runs
  with the user's JWT so **RLS policies apply** as defence in depth. The service-role key is used only for narrowly
  scoped server tasks (publish job, audit log, inquiry insert) and never reaches the client. Add a lint rule and a
  unit test that fails if `SUPABASE_SERVICE_ROLE_KEY` is referenced under a `'use client'` module graph.
- Public read model: a `published_snapshots` table (JSON per page version) readable by the anon role through RLS, and
  drafts in separate tables with no anon policy. Public pages read only snapshots.
- Alternatives: **Neon, or any managed Postgres, plus Auth.js or Better Auth** and an S3 store; more pieces to wire,
  but portable. A direct `pg` 8.23.1 (MIT) or `postgres` 4.3.0 driver on the server would drop the PostgREST layer.
  Drizzle ORM 0.45.4 (Apache-2.0) is optional; I do not recommend it for v1 (extra layer; section 5.1 already gives portable
  SQL).

---

## 6. Media pipeline

### 6.1 Images

**Constraints:** AVIF and WebP, `srcset` and `sizes`, explicit dimensions, focal points, LCP image prioritised, cheap
free-tier hosting, no Docker/ffmpeg locally.

| Approach | Verdict |
|---|---|
| Host-side runtime optimiser (`next/image` default) | Depends on the host's free quota and commercial terms. Vercel's free quota is 5,000 transformations per month and the plan is non-commercial. Not portable. |
| Supabase image transformations | **Pro plan only.** Out. |
| **sharp 0.35.6 pre-generated renditions** (Apache-2.0; prebuilt binaries use LGPL-3.0 libvips, which is fine when dynamically linked in a server-side tool) | **Recommended.** Works on Windows. Requires a Node runtime (not Workers) at upload-finalize, or a build-time script for seed assets. |
| Client-side encode in the browser | AVIF encode is not reliably available in canvas across browsers (unverified), and it needs a worker and is slow on low-end phones. Only use for thumbnails and posters. |

Design:

- **Rendition ladder (widths, px):** 320, 480, 640, 828, 1080, 1440, 1920, 2560. Formats AVIF (quality about 50)
  and WebP (about 75), plus one JPEG 1600 px for Open Graph. Never upscale. The 3840 px long-edge original is kept
  only when the owner ticks "keep original" (storage is scarce).
- **Metadata stored per asset:** width, height, aspect ratio, focal point `{x,y}` in 0..1, dominant colour, optional
  blur placeholder of 16 px or less inlined as base64 (under 300 bytes), alt text, caption, `rendition_manifest`.
- **Focal point and per-breakpoint crop:** apply with CSS `object-position` and `aspect-ratio` per breakpoint. This
  needs no extra encode. Pre-crop only the OG image.
- **Rendering:** `next/image` with `images.loaderFile` (documented in the Next 16 Image reference) mapping to the
  rendition URLs, so we keep the responsive `srcset`, lazy loading and `fetchpriority` handling without runtime
  optimisation. `images.qualities` must be set explicitly (required in Next 16, verified). The LCP hero image uses
  `priority`, never lazy-load.
- **Placeholder:** use CSS background colour plus the tiny base64. Avoid `blurhash` (decoder JS) and `plaiceholder`
  (last released 2023-05).
- **Safety on ingest:** sharp `limitInputPixels` (propose 80 MP), `failOn: 'error'`, always re-encode (never serve the
  uploaded bytes), strip EXIF, ICC kept only as sRGB. GPS data stripped for privacy by default.

### 6.2 Video

- **No ffmpeg on this machine (R-011).** Options: (a) `ffmpeg-static` 5.3.0, licensed **GPL-3.0-or-later**, a GPL
  binary that I do not recommend adding; (b) `@ffmpeg-installer/ffmpeg` 1.1.0 (LGPL-2.1, last published 2022, stale);
  (c) `@ffmpeg/ffmpeg` 0.12.15 (MIT wrapper, WASM, slow and memory-heavy; core codec licence **unverified**);
  (d) a hosted video service (free-tier terms **unverified**, S0-003); (e) no server-side transcoding.
- **Recommendation: (e) for S2-S6.** Owner guidance: upload H.264 MP4 (AAC audio muted or optional), 1080p maximum,
  within the Supabase 50 MB limit or the chosen store's limit. The admin captures a **poster frame client-side**
  (`<video>` seek to a time, draw to canvas, export JPEG), then the server runs the poster through the same sharp
  pipeline. Mobile playback uses a single MP4 plus poster. `preload="none"`, and the `<video>` source is attached
  only when the element nears the viewport or the user taps play. No autoplay with audio. Captions via WebVTT
  tracks when speech exists. Streaming formats (HLS) would need a service; defer until the owner's real video
  volume is known.
- Videos over the file limit are a documented limitation, with the fallback of linking out to a hosted player
  (YouTube/Vimeo embeds cost third-party JS, so use a click-to-load facade).

### 6.3 Upload mechanics

Signed upload URLs scoped to the session and role; the browser uploads straight to storage; a server step then
validates (magic-byte sniff, extension allowlist, size, pixel dimensions) and runs sharp. Bulk upload: client queue
with concurrency 3, per-file and overall progress, retry with backoff. Resumable (tus-js-client 4.3.1, MIT) is
**optional**, only needed for files above about 6 MB on flaky mobile networks; Supabase supports TUS (not covered in
the page I could fetch, **unverified** details). Keep SVG uploads out entirely for v1 (the logo is a fixed asset
shipped in the repo or an uploaded raster/PNG).

---

## 7. CMS section registry (Zod)

- **Zod 4.6.7** (MIT, 2026-12-12). Whole-entry gzip is 88.9 KB per bundlephobia. Zod stays on the server and in the
  admin chunk. Public pages receive already-validated, serialisable data and never import Zod. The inquiry form
  uses native HTML validation plus a small hand-rolled client check, and the server's Zod schema is the authority.
  Valibot is the smaller alternative; I have not verified its size, and nothing here argues for switching.
- **Contract:**
  - `SectionDefinition` per type with `type`, `version`, `schema` (a `z.strictObject` so unknown keys are rejected),
    `layoutVariants`, `motionVariants`, `themeOptions` as `z.enum` or `as const` tuples, `defaults`, `editor` hints.
  - `SectionInstance` and `Page` schemas built as a `z.discriminatedUnion('type', [...])` generated from the registry
    array. A registry unit test asserts every definition's `defaults` parse against its own schema.
  - **Typed renderer map:** `{ [K in SectionType]: (props: SectionProps<K>) => JSX.Element }`. TypeScript then fails the build
    when a section type has no renderer, or a renderer has no definition.
  - **Version migrations:** `upcasters: { [fromVersion]: (old) => new }` run on read, so stored drafts and snapshots from
    older section versions keep working. Tested with fixture JSON.
- **Media references** are IDs only (`mediaId` plus an optional per-use focal override). The renderer resolves
  them, and publish validation checks that every referenced image has alt text (the Admin requirement) and that the
  asset is not archived.
- **Static seed content** lives in `src/content/*.ts` and is parsed through the same schemas in a unit test and at
  build time. When the CMS arrives, only the data-source adapter changes.
- **Free-text fields** use bounded `z.string().max(n)` and are rendered as text nodes. Colours or styles are
  selected from enums, never accepted as free CSS.

---

## 8. Rich text without arbitrary HTML

**Recommendation: never store or render HTML.** Rich text is a restricted JSON tree:

```
RichText = Block[]
Block    = { t:'p', c: Inline[] } | { t:'h', level:2|3, c: Inline[] } | { t:'ul'|'ol', items: Inline[][] }
Inline   = { t:'text', v: string, marks?: ('b'|'i')[] } | { t:'link', href: string, c: Inline[] } | { t:'br' }
```

- Zod validates the tree (depth and length limits, `href` limited to `https:`, `mailto:`, `tel:` and `https://wa.me/`;
  `javascript:` and `data:` are rejected). The renderer is our own React component that emits only known elements,
  with `rel="noopener noreferrer"` on external links, and **never uses `dangerouslySetInnerHTML`**. An ESLint rule
  (`react/no-danger`) enforces this.
- **Editor:** Tiptap 3.35.2 (MIT) with a minimal extension set emitting its JSON, mapped to the tree above, in the admin
  chunk only. Cost: a ProseMirror dependency in the admin (unverified size). Lighter fallback: a plain textarea with
  explicit bold/italic/link buttons.
- **Why not HTML plus a sanitiser:** a sanitiser has to be correct for every parser quirk forever. A schema-validated
  tree sidesteps this. If an HTML import is ever required, use `sanitize-html` 2.18.2 (MIT, server only, explicit
  allowlist) rather than `isomorphic-dompurify` 4.10.0 (pulls in jsdom). `dompurify` 3.5.1 is `(MPL-2.0 OR Apache-2.0)`.
- **JSON-LD:** serialise with `JSON.stringify` and escape `<` as `<` so content cannot break out of the script tag.
- **Other injection points:** alt text, captions and SEO fields are plain text. Filenames are never used as storage keys
  (use generated IDs) or rendered unescaped.

---

## 9. Drag and drop and page builder

- **dnd-kit classic** (`@dnd-kit/core` 6.3.1 and `@dnd-kit/sortable` 10.0.0, MIT): 14.2 KB and 3.7 KB gzip
  (bundlephobia). It has a built-in keyboard sensor and screen-reader announcements. **Both were last published
  in December 2024**, so there are no releases for two years; stable but quiet. The rewrite `@dnd-kit/react` 0.5.4 (MIT)
  is pre-1.0 but actively released (2026-12-12). Recommend the classic packages for v1, with ordering logic in a pure
  `reorder(list, from, to)` function that has unit tests, and the **accessible Move up / Move down buttons as the
  primary, tested control**. Drag is the enhancement. Both live in the admin chunk only.
- Alternative: no drag library at all (move buttons only). Fails the stated requirement, so I only note it as a
  fallback if a React 19 incompatibility appears.

---

## 10. Testing stack

| Layer | Tool | Version and licence | Notes |
|---|---|---|---|
| Unit and integration | **Vitest** | 5.1.2, MIT | Node ^22.12, ^24 or >=26. Colocate tests as `src/**/*.test.ts` plus `tests/unit` and `tests/integration`. |
| Component | Vitest + `@testing-library/react` 16.3.3 (MIT) + jsdom 31.2 (MIT) or happy-dom 21.0.4 | | Keep logic tests in Node, with no DOM. |
| E2E | **Playwright** | 1.66.0, Apache-2.0 | Chromium, Firefox, WebKit need `npx playwright install` (S0-008 consent). Fallback `channel: 'chrome' or 'msedge'` uses the installed Chrome 159 and Edge 159, labelled Chromium-only. |
| Accessibility | **@axe-core/playwright** 4.14.1 (MPL-2.0), `axe-core` 4.14.1 | MPL-2.0 is file-level copyleft. As an unmodified dev dependency it adds no obligation to our code. Record in the licence list. | Plus `eslint-plugin-jsx-a11y` 6.10.2 (MIT). The Lighthouse accessibility score of 95 or more is a separate gate, and axe does not replace manual checks. |
| Performance | **Lighthouse** 13.8.0 and `@lhci/cli` 0.17.0 | Apache-2.0, Node >=22.19 | Run against `next build && next start`, never `next dev`. Mobile preset. Lab only: TBT reported as a proxy, **never labelled INP**. A Windows-specific problem I cannot confirm here: Lighthouse CI has had temp-directory cleanup errors on Windows in the past (**unverified**), so the QA harness should tolerate a failed cleanup. |
| Bundle budgets | `size-limit` 14.3.0 (MIT, Node >=22.19) or a ~40-line custom Node script reading `.next` build output and gzipping | | Fails the build when a budget is exceeded. I lean to the custom script, which needs no dependency and no per-package config. |
| Lint | ESLint 10.17.0 with `eslint-config-next` 16.5.1 and `typescript-eslint` 8.75 | MIT | `eslint-config-next` peer range lists `eslint >=9`, so ESLint 10 should be fine, but the combination is **unverified until the S2 install**. Fall back to ESLint 9 if a plugin blocks. |
| Types | `typescript@~5.9.3`, `@types/node@^22` (the 26.x types exist, but they should match the host) | Apache-2.0 | See section 1. |

Independent QA tests live in `tests/qa/` (QA-owned). Builder tests never go there. The Lighthouse and Playwright
configs sit in the repo root, owned by QA or the builder as the orchestrator assigns.

---

## 11. Repository layout (proposal for ADR confirmation)

Single Next.js app, no monorepo (one deployable, one lockfile).

```
src/
  app/
    (public)/            public routes: home, work, projects/[slug], films, about, services, contact, legal
    studio/              UB Studio (noindex, own layout, strict CSP, dynamic)
    api/                 inquiry, upload-sign, upload-finalize, revalidate (all Zod-validated, rate-limited)
    sitemap.ts robots.ts
  components/            presentational components, server-first
  sections/              registry: definitions/, renderers/, upcasters/, index.ts (SectionType map)
  content/               static seed pages and projects (validated by the same schemas)
  lib/
    data/                repository interfaces + adapters: static, supabase
    media/               rendition ladder, loader, focal point helpers, ingest (sharp)
    auth/ security/      session, role checks, rate limit, headers, CSP
    richtext/            schema + renderer
  motion/                lazy chunk: tier controller, scene, shaders (*.glsl), gpu registry
  styles/                tokens.css (generated), globals, layers
supabase/migrations/     plain SQL, incl. RLS policies and seed
scripts/                 build-tokens.mjs, check-budgets.mjs, process-seed-media.mjs (existing validators stay)
tests/unit tests/integration   builder tests    tests/qa/  QA-owned
docs/technical/          setup, env var names, data model, runbooks
```

Rules: the `motion/` and `studio/` module graphs must not be imported by `(public)` initial-route code. An import
boundary lint rule (`no-restricted-imports`, or `eslint-plugin-boundaries`, unverified) plus the budget script enforce
it. `.env.example` lists variable names only.

---

## 12. Proposed initial budgets (to be confirmed by ADR and measured in S1/S2)

The standards set no numbers for initial-route JS ("budget set in Sprint 0 ADR"); the motion budgets are given. All
JS figures are **gzip transfer size**. Mobile reference: Lighthouse mobile preset (Moto-class CPU 4x throttle, slow 4G).

| Budget | Proposal | Reasoning |
|---|---|---|
| Initial-route JS, public pages (framework + app + hydration, excluding lazy chunks) | **<= 170 KB gzip** (hard fail >190 KB) | A common mid-range-mobile guideline and compatible with Lighthouse mobile >= 90; Next baseline is estimated 100-110 KB (**unverified**), leaving about 60 KB for app code |
| Initial-route CSS | <= 30 KB gzip | |
| Fonts | <= 2 families, <= 90 KB woff2 total, subsetted, self-hosted, `font-display: swap`, preload only the primary face | Mobile Indian networks; no third-party font CDN |
| Lazy motion and 3D chunk (Tier 1/2) | **<= 250 KB gzip** (from MOTION-STANDARDS), loaded after FCP and idle, never on the critical path | Inherited. Risky with `three` (section 4.1); the S1 spike decides |
| Tier 3 chunk | <= 30 KB gzip (inherited) | |
| Tier 4 | 0 KB of motion JS beyond CSS | |
| Admin (`/studio`) initial JS | <= 350 KB gzip, with Tiptap and dnd-kit split per screen | Not in the Lighthouse gate, but it must stay usable on mobile |
| Third-party JS on public pages | 0 KB by default; analytics only if privacy-respecting and <= 5 KB (ADR) | |
| Total transferred, home page first view, mobile | <= 1.0 MB before interaction, with the hero image included | Planning figure |
| Hero/LCP image | <= 120 KB (AVIF, mobile width 828 px), <= 200 KB (desktop 1920 px); `fetchpriority=high`, explicit width/height | LCP <= 2.5 s |
| Gallery thumbnail | <= 40 KB at 480 px | |
| Video poster | <= 100 KB; video bytes not requested until interaction or near-viewport | |
| Upload limits (admin) | Photo <= 25 MB and <= 80 MP; video <= 50 MB (Supabase free limit), MP4/H.264 | |
| Frame, draw call, texture memory | As in MOTION-STANDARDS section 3 | Verified by the `__ubPerf` hook (section 4.3) |
| CLS | <= 0.1 via explicit image dimensions, reserved space for fonts and embeds | |

Enforcement: `scripts/check-budgets.mjs` in CI and in the pre-handoff checklist. QA verifies independently with
Lighthouse and Playwright.

---

## 13. Threat-model sketch

Assets: owner credentials and session, published content integrity, stored media, inquiry PII (name, phone, email,
message), service keys. Actors: anonymous visitors and bots, a malicious or compromised authenticated user, a
network attacker, a compromised dependency.

### 13.1 Admin (UB Studio)

| Threat | Control |
|---|---|
| Credential stuffing and brute force | Provider rate limits, long passwords, MFA (TOTP) mandatory for the owner account, generic login errors |
| Session theft and fixation | `HttpOnly`, `Secure`, `SameSite=Lax` cookies; short JWT lifetime; sign out revokes; re-auth for destructive actions |
| CSRF on mutations | Server actions or POST routes with an Origin check plus `SameSite`; no state change via GET |
| Missing authorization (IDOR) | Server-side role check on every mutation and every protected read; RLS as the second layer; deny by default; tests that call each mutation unauthenticated and as a non-admin |
| Service-role key leak | Server-only module, never imported from client code, lint and test guard, not in `NEXT_PUBLIC_*` |
| Stored XSS via content | Data-only sections, a restricted rich-text AST, no `dangerouslySetInnerHTML`, enum-only visual settings, CSP |
| Draft or unpublished content leaked or cached | Public reads only from published snapshots; preview behind auth with `no-store`; test that a draft URL returns 404 anonymously and sets no shared cache headers |
| Audit tampering | Append-only `audit_log` (insert-only RLS), written server-side for publish, restore and delete |
| Dependency compromise | Lockfile committed, `npm audit` in CI, minimal dependencies, GSAP and others pinned |

### 13.2 Uploads

| Threat | Control |
|---|---|
| Executable, polyglot or script-bearing files (SVG with script, HTML disguised as image) | Allowlist (JPEG, PNG, WebP, AVIF, HEIC optional; MP4) by magic-byte sniff, not extension or the client `Content-Type`; no SVG; always re-encode with sharp and never serve the original bytes |
| Decompression and pixel-flood DoS | `limitInputPixels` (80 MP), size caps at the signed-URL stage and server stage, processing timeout, concurrency cap |
| Path traversal and name tricks | Server-generated object keys (UUID), original filename stored as escaped text only |
| Storage abuse and cost exhaustion | Signed URLs only for authenticated admins, per-session quotas, bucket size alert, bucket policy denies anonymous writes |
| Privacy leak (EXIF GPS) | Strip EXIF by default on all renditions |
| Wrong content-type served | `X-Content-Type-Options: nosniff`, correct content types, `Content-Disposition` for originals |
| Hard delete breaks pages | Soft delete, and block when usage count > 0 (Admin requirement) |

### 13.3 Public inquiry endpoint

| Threat | Control |
|---|---|
| Bot spam | Honeypot field, a minimum-fill-time check, and a CAPTCHA alternative such as Cloudflare Turnstile (`@marsidev/react-turnstile` 1.7.0 MIT; free-tier terms **unverified**, S0-003). The Turnstile script is third-party JS and is loaded only when the user focuses the form. |
| Rate-limit evasion and flooding | Per-IP and global limits. On serverless hosts an in-memory limiter does not work. Options: a Postgres counter table via RPC (no extra service, portable), or `@upstash/ratelimit` 2.2.4 (MIT; Upstash free terms **unverified**). Recommend the Postgres counter at first. Also a payload cap (for example 8 KB) and a Zod `strictObject`. |
| Header and email injection | Strip CR/LF from every field used in headers; send notification email through a provider API with a templated body, never raw header strings; never use user input as `From` |
| Stored XSS or injection in the owner's inbox | Treat the message as text everywhere; escape on render; plain-text email |
| PII exposure | Insert-only anon policy (no read), reads only for admins; the minimum fields; a retention note in the privacy policy (owner to confirm; India's data-protection requirements are **unverified** here and need the owner's legal review) |
| Cross-origin form posting | `Origin` and `Host` check, CORS closed |
| Notification relay abuse | Notification only to the owner's address; no user-controlled recipient |
| Error leakage | Generic user-facing errors with the WhatsApp, phone and email alternatives shown; details only in server logs, with PII redacted |
| Database paused or down | Show a fallback that keeps contact paths usable (WhatsApp and phone do not depend on the DB) |

### 13.4 Headers and transport (all routes)

`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (deny camera, microphone, geolocation), `frame-ancestors 'none'`, and CSP per section 2.2.
`/studio/**` gets `noindex` plus `Cache-Control: private, no-store`.

---

## 14. Dependency and licence list (proposed, nothing installed)

| Package | Version (2026-12-12) | Licence | Use | Notes |
|---|---|---|---|---|
| next | 16.5.1 | MIT | framework | gated on S2 baseline spike |
| react, react-dom | 19.3.1 | MIT | UI | R3F peer upper bound `<19.4` |
| typescript | ~5.9.3 | Apache-2.0 | types | do not take 7.x yet |
| tailwindcss, @tailwindcss/postcss | 4.3.5 | MIT | styling | optional (section 3) |
| three | 0.187.0 | MIT | 3D | lazy chunk only |
| gsap | 3.15.1 | Standard "no charge" (not OSI); Webflow-owned | choreography | lazy chunk only; see section 4.2 |
| zod | 4.6.7 | MIT | registry and validation | server/admin only |
| @supabase/supabase-js, @supabase/ssr | 2.120.0, 0.12.7 | MIT | data, auth, storage | server only; needs Node >=22; provider pending S0-003 |
| sharp | 0.35.6 | Apache-2.0 (binaries include LGPL-3.0 libvips) | renditions | Node runtime only |
| @dnd-kit/core, /sortable | 6.3.1, 10.0.0 | MIT | page builder | admin only |
| @tiptap/react (+ pm, starter-kit) | 3.35.2 | MIT | rich-text editor | admin only; optional |
| vitest, @testing-library/react, jsdom | 5.1.2, 16.3.3, 31.2.0 | MIT | tests | dev |
| @playwright/test | 1.66.0 | Apache-2.0 | e2e | browser download needs consent |
| @axe-core/playwright (axe-core) | 4.14.1 | MPL-2.0 | a11y tests | dev, unmodified |
| lighthouse, @lhci/cli | 13.8.0, 0.17.0 | Apache-2.0 | perf lab | dev |
| eslint, eslint-config-next, typescript-eslint, eslint-plugin-jsx-a11y | 10.17.0, 16.5.1, 8.75.0, 6.10.2 | MIT | lint | combination verified by range only |
| Not recommended | | | | `lenis` (scroll hijack), `@react-three/drei` barrel, `ffmpeg-static` (GPL-3.0), `isomorphic-dompurify`, `blurhash`, Vercel Hobby |

---

## 15. Open questions for the planner (S0-004)

1. **Hosting decides the framework.** Does S0-003 find a free host that permits commercial use and runs a Node
   runtime? If only Cloudflare Workers or Pages qualifies, treat Astro-for-public (plus a small API) as a first-class
   option, and say where sharp runs (build script, or a separate Node step).
2. Is the Next baseline gate (<= 115 KB gzip shared JS in an S2 spike) acceptable as an ADR re-open trigger?
3. Is the user happy to spend S1 time on a raw-Three vs R3F size spike before the 3D ADR is final?
4. Initial-route JS of 170 KB gzip: accepted as the Sprint 0 number? (The standards leave it to the ADR.)
5. Local dev path: defer the DB to S5 (recommended), or ask the user now about Docker Desktop (R-010)?
6. Storage and egress: is 1 GB / 5 GB (Supabase free) acceptable for the first release, or should S0-003 pick an
   S3-compatible store with larger free quotas?
7. Video scope: is "owner uploads pre-encoded H.264 MP4 under the file limit, poster captured in-browser" acceptable
   for v1 (no ffmpeg, R-011)?
8. CSP stance: strict nonce on `/studio` only, with SRI or `unsafe-inline` for public pages. Accepted as the
   recorded trade-off?
9. MFA: does the user want it mandatory? It depends on S0-003 confirming TOTP on the free plan.
10. Do both Tailwind and token-generated CSS stay, or does the planner prefer the zero-framework CSS option?
11. Pin `typescript@~5.9.3` and `engines: ">=22.19"` as ADR items?
12. Analytics option (PRODUCT-REQUIREMENTS section 9) is not assessed here; it needs its own entry in S0-003 or S0-004.

---

## 16. Sources (accessed 2026-12-12) and failures

Used:
- GSAP licence: https://gsap.com/standard-license
- GSAP install page: https://gsap.com/docs/v3/Installation/
- Next.js installation: https://nextjs.org/docs/app/getting-started/installation
- Next.js CSP guide: https://nextjs.org/docs/app/guides/content-security-policy
- Next.js Image reference: https://nextjs.org/docs/app/api-reference/components/image
- Supabase pricing: https://supabase.com/pricing
- Supabase image transformations: https://supabase.com/docs/guides/storage/serving/image-transformations
- Supabase storage file limits: https://supabase.com/docs/guides/storage/uploads/file-limits
- Supabase local development: https://supabase.com/docs/guides/local-development
- Supabase MFA: https://supabase.com/docs/guides/auth/auth-mfa
- sharp install: https://sharp.pixelplumbing.com/install
- Vercel plans and fair use: https://vercel.com/docs/plans/hobby, https://vercel.com/docs/limits/fair-use-guidelines, https://vercel.com/terms (the last via search result only)
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits (via search snippet)
- npm registry metadata for every package version, licence, engines and peer range above (`npm view`, read-only)
- Bundlephobia API size figures: https://bundlephobia.com/api/size?package=<name@version>

Failed, partial or unverified:
- **Vercel Hobby non-commercial sentence:** the fetched Hobby and fair-use pages did not contain it. Confirmed only
  through search results quoting the Terms. S0-003 should fetch https://vercel.com/terms directly.
- **Supabase commercial use on free plan:** no primary source found. The pricing page is silent.
- **Supabase TOTP MFA on the free plan:** the MFA page has no plan information.
- **Supabase TUS resumable upload details:** not covered by the file-limits page.
- **Next.js on Node 26:** no source names Node 26. Only the minimum (20.9) is documented, and no incompatibility
  reports were found.
- **Next 16.5 shared-JS baseline, three tree-shaken size, Tailwind native binary on Windows, Lighthouse CI on Windows,
  `@opennextjs/cloudflare` fit inside 3 MB, Motion `animate` mini size, Valibot size, Tiptap size:** all unverified;
  each needs a measurement in the S1 or S2 spike.
- **Bundlephobia numbers are whole-entry and not tree-shaken**, so they overstate real usage. Treat them as ceilings.
- No GitHub, Awwwards or reference sites were consulted.
