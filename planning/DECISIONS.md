# Architecture & Product Decisions (ADRs)

Owner: product-planner (records); fullstack-builder (technical assessment); user (decisions requiring authorisation).
Format: `ADR-NNNN — Title` · Status (proposed | accepted | superseded by ADR-x) · Date · Context · Options · Decision ·
Consequences · Sources (URL + access date).

**ADR completeness checklist (mandatory before any ADR handoff; added by the S0 retrospective, P-01).** Each ADR has one
bold-labelled line for every field: `**Status:**`, `**Date:**`, `**Context:**`, `**Options:**` (at least 2, including
"do nothing / status quo" where meaningful, each with its main trade-off), `**Decision:**`, `**Consequences:**`,
`**Licence / cost:**` (technical ADRs) and `**Sources:**` (every external claim has a full `https://` URL and an access
date; internal ids such as A-, S- or BA § refs are in addition to, never instead of, a URL). Technical ADRs also have a
`**Builder concurrence:**` line (CONCUR | CONCUR-WITH-CONDITIONS | OBJECT, with record path) or "pending — relayed with
<task id>". The planner runs a mechanical check (count of each label = count of ADR headings in the changed range) and
reports the counts in the handoff. In S0, missing Options (ADR-0011…0015) and missing URLs (ADR-0004, ADR-0012) cost two
rework rounds on S0-004.

---

## ADR-0001 — Native Claude Code multi-agent studio
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** The project needs specialised planning, design, review, build and QA roles with independent gates and
  persistent state across sessions.
- **Decision:** Use six native project subagents in `.claude/agents/`, orchestration as project skills in
  `.claude/skills/`, file-based state (`.studio/state.json`, `planning/tasks.json`), evidence records validated by
  `scripts/validate-gates.mjs`, and per-agent `PreToolUse` hooks restricting file-tool writes to each role's paths.
  Studio subagents cannot spawn subagents; the main session orchestrates.
- **Consequences:** Hooks and validators require Node.js. Shell-based writes are not hook-guarded (see R-008).
  Structural validation does not replace creative or functional verification.
- **Sources:** https://code.claude.com/docs/en/sub-agents, https://code.claude.com/docs/en/skills,
  https://code.claude.com/docs/en/hooks, https://code.claude.com/docs/en/permissions (accessed 2026-12-12).

## UD-001 — User direction: mobile users are the first priority (2026-12-12)
- **Source:** user, in session (orchestrator recorded verbatim intent: "1st preference is mobile users").
- **Decision:** In every trade-off (layout, contact pattern, motion tier, media weight, performance budget, review
  scoring), the mobile visitor's experience wins over desktop. Desktop is designed as an enhancement of mobile.
- **Consequences:** product-planner, ui-ux-designer, motion-designer, creative-reviewer and qa-performance treat mobile
  results as the primary pass/fail signal; open S0-002 decisions (e.g. D2 contact pattern) are evaluated mobile-first.

## UD-002 — User decisions on S0-002 (IA) and S0-003 (infrastructure) (2026-12-12)
- **Source:** user, in session via structured questions; recorded by orchestrator. Binds to commit e62393b.
- **S0-002:** D1 page list approved as proposed (Films remains its own top-level item, D4); D2 Pattern A — one
  always-visible Contact button opening a sheet (≤ 2 taps); D3 order WhatsApp, Call, Form, Email; D5 no prices, one
  Services page; D6 city/region only, no street address; D7 brand facts as marked placeholders for now; D8 team drafts
  placeholder privacy/image-copyright text for owner review (not legal advice); D9 owner HAS real testimonials to supply
  (testimonials section is IN scope, content owner-supplied, never fabricated); D10 social links only, no embeds;
  D11 English only for first release (i18n-ready structure).
- **S0-003:** I1 recommended set approved for planning (Cloudflare Workers hosting, Neon Postgres, Better Auth + TOTP,
  Cloudflare R2, Resend, Turnstile, Cloudflare Web Analytics + own counters); I2 Neon Singapore; I3 a payment card may
  be added to Cloudflare for R2 with a usage alert IF required (account creation itself remains a separate approval);
  I4 Mux Free for films (accepts badge and 10-video cap; YouTube click-to-load facade is the fallback beyond the cap);
  I5 owner has NO domain yet — R2 custom domain and Resend sending domain depend on a future domain purchase decision;
  I6 Cloudflare Web Analytics + own anonymous counters.
- **Not approved by this:** any account creation, purchase, domain registration or deployment (each a separate task).

## UD-003 — Owner preference: visual direction D1 "Salon" (2026-12-17)
- **Date:** 2026-12-17 · **approved_by:** user (project owner) · **Source:** orchestrator session; verbatim answer "D1".
  Recorded by product-planner. Repository state: S1-002 `in_review` at `cf6d43a` (creative attempt 1).
- **What it decides:** the owner prefers direction **D1 "Salon"** (`design/ui/directions/D1`) of the three S1-002
  directions (D1 Salon, D2 Projection Room, D3 Almanac). It is a binding **input** to S1-004 (ADR-0016): ADR-0016 must
  cite it and state whether the selected direction matches it.
- **What it does not decide:** it does **not** replace, pre-empt or score the S1-002 creative gate (creative-reviewer,
  score ≥ 90, no open critical/high, bound to the artifact_version). It does not select a signature motion concept
  (S1-003 outcome, recorded separately in ADR-0016), and it approves no tokens or component designs (S1-007/S1-008).
- **If D1 is not approved by the creative gate:** ADR-0016 stays `proposed`, the review findings are applied to D1 within the
  4-attempt limit, or the orchestrator returns to the user before any other direction is selected.
- **Applied to:** S1-004 scope, acceptance criteria and traceability (`planning/tasks.json`). Reversible (a later user
  decision may change the preference).

## UD-004 — Owner-approved first-release scope additions from the Pic-Time review (2026-12-17)
- **Date:** 2026-12-17 · **approved_by:** user (project owner) · **Source:** orchestrator session. The owner shared a
  Pic-Time client gallery (third-party wedding-delivery platform) and asked what UB could adopt. The orchestrator recommended
  five additions; the owner answered "add those recommended features", then, the same day, **"remove 2, 3"**.
- **Approved for the first release (3 features):**
  1. **F1 Ceremony chapters in wedding stories.** Optional chapter grouping on project-story sections (text.block,
     story.media, gallery.grid, film.feature), with chapter labels the owner edits in UB Studio (free text; Haldi, Mehendi,
     Sangeet, Baraat, Pheras, Reception are UI suggestions only, never a hard-coded list), shown as a sticky chip bar that
     scrolls sideways on mobile and jumps to each chapter. Tasks: S2-004, S2-007, S2-014, S2-015, **S3-015** (new), S4-013,
     S5-009, S5-011, S6-001, S6-002, S3-014.
  4. **F4 Viewer "Play" slideshow.** Visible Pause/Stop control (WCAG 2.2.2), keyboard control, screen-reader announcement,
     respects reduced motion, never autoplays on load. Tasks: S2-014, S2-015, S3-011 (controller hook), **S3-016** (new),
     S3-014.
  5. **F5 Optional light watermark on public renditions.** Owner switch in UB Studio, **off by default**; applied in the
     media pipeline as separate `wm-` renditions (ADR-0008), so stored originals stay clean; must meet the ADR-0014 image
     budgets. Tasks: S2-004, S2-007, S2-014, **S3-017** (new, seed path), S6-005, S6-007, **S7-007** (new, admin path),
     S3-014, S7-006.
- **Considered and removed by the owner ("remove 2, 3", 2026-12-17):** F2 wedding cover-story opening (full-bleed cover with
  couple names, date, venue) and F3 share to WhatsApp from the viewer and project pages (Web Share API + wa.me fallback).
  No tasks, criteria, content-model fields or risks were added for them. This does **not** affect the existing WhatsApp
  contact channel (UD-002 D3 order WhatsApp, Call, Form, Email), which is unchanged. Either feature needs a new user
  decision to return.
- **Possible later phase, not approved for the first release:** a client-delivery portal (private galleries, favourites,
  downloads, face/selfie search). Concerns to resolve before any planning: face search processes biometric data, which needs
  explicit, informed consent from every person searched for under India's Digital Personal Data Protection Act 2023 (consent
  must be "free, specific, informed, unconditional and unambiguous", s.6) and would very likely depend on a paid face-recognition
  service (no purchase without user approval); private galleries and downloads add auth for clients, storage growth and
  bandwidth beyond the free tiers. The **print shop remains a non-goal** (PRODUCT-REQUIREMENTS §8).
- **Planner implementation defaults (reversible; recorded so the builder does not guess):**
  - F1: ≤ 12 chapters per project; label 1–40 characters (T1); chapter is a section-level attribute (`chapter_id`) only in
    project documents, not per media item; sections of one chapter must be contiguous and in chapter-list order (new
    publish rule PR-17); the chip bar shows only when ≥ 2 chapters have a visible section and `chapter_nav = auto`; anchors
    `#chapter-<slug>` stay stable across label renames once published. No new section type (the catalogue stays at 24).
  - F4: interval fixed in code by the S2-015 motion spec (default 5 s, 4–8 s range), not owner-editable; stops at the
    last item (no loop); video items pause the slideshow and are never autoplayed; live-region behaviour follows the WAI-ARIA
    APG carousel pattern (per-slide announcements off while rotating).
  - F5: watermarked widths 1080, 1440, 1920 (AVIF + WebP) plus the OG JPEG; 320/640/828, LQIP and dominant colour stay
    clean, because small renditions gain little protection and the 828 w hero carries the tightest budget (≤ 100 KB). Cost
    per photo when enabled: 3 × 2 + 1 = **7** extra unique transformations against the 5,000/month Images Free quota
    (ADR-0008), so enabling it for 200 published photos uses about 1,400 *(planner arithmetic)*; the admin shows a pre-flight
    estimate and blocks when the remaining quota is insufficient. Owner controls: on/off and position (bottom-right default,
    bottom-left) only; the mark is a developer-committed raster asset from the design system (no owner upload in v1). The
    S2-014 design may change the width list with a recorded reason; the arithmetic is then recomputed.
- **Content-model impact:** amended in `planning/sprints/S0-content-model.md` §13 (project `chapters`, `chapter_nav`;
  section `chapter_id`; `SectionDefinition.chapterable`; site settings `watermark`; `wm-` rendition profiles; PR-17, PR-18).
- **Proposed doc change (for the orchestrator; planner cannot edit `docs/`):** add to `docs/PRODUCT-REQUIREMENTS.md` the
  capabilities "P20 Ceremony chapters with a chapter jump bar on wedding stories", "P21 Optional slideshow in the photo viewer
  (user-started, pausable)", "P22 Optional owner-controlled light watermark on public images (off by default)"; and to
  `docs/ADMIN-REQUIREMENTS.md` §2 "edit and order project chapters" and §4 "watermark on/off with quota estimate". Add the
  client portal to the later-phase list next to §8 non-goals.
- **Sources (accessed 2026-12-17):** Cloudflare, *Images — Bind to Workers API*: `.draw()` "Draws an overlay image over
  another image", options `opacity`, `repeat`, a side (`left`, `right`, `top`, `bottom`) and `composite`; "each unique
  combination of source image and parameters is billed only once per calendar month" —
  https://developers.cloudflare.com/images/transform-images/bindings/ . W3C, *WCAG 2.2 SC 2.2.2 Pause, Stop, Hide* —
  https://www.w3.org/TR/WCAG22/#pause-stop-hide . W3C WAI, *ARIA APG Carousel pattern* (live region off while rotating) —
  https://www.w3.org/WAI/ARIA/apg/patterns/carousel/ . W3C, *WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum)* —
  https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum . Government of India, *Digital Personal Data Protection Act,
  2023*, s.6 consent — https://www.meity.gov.in/data-protection-framework . Free-plan coverage of the binding remains
  **unverified** (ADR-0008; measured in S3-005).

## UD-005 — Owner decision: placeholder testimonials in the homepage designs (2026-12-17)
- **Date:** 2026-12-17 · **approved_by:** user (project owner) · **Source:** orchestrator session; verbatim answer
  "yes add placeholder testimonials", to the question whether to add placeholder testimonials to the S1-008 homepage designs.
- **What it decides:** the S1-008 homepage design includes the `testimonials` section (content-model §4.3 #20) shown with
  generic, obviously fictional, visibly tagged PLACEHOLDER quotes and attributions (G-10), never presented as real clients and
  containing no real names of people or businesses. The spec shows PR-06 provenance (permission_confirmed; permission_note
  admin-only) and the zero-testimonials state (section not rendered).
- **What it does not decide:** it does not change UD-002 D9 or PR-06. Real testimonials remain owner-supplied with
  `permission_confirmed=true` (S3-008 consent task, S4-007 build). The public seed keeps testimonials hidden with zero items
  until real ones exist (S2-007), because a placeholder quote on a public page could be read as a real client endorsement.
  *Planner interpretation; if the owner wants labelled placeholder testimonials visible in the runnable S2–S4 public
  increments too, that is a new user decision.*
- **Applied to:** S1-008 (scope, AC count 6 → 7 home section types, three UD-005 AC), S3-013 (AC), S4-007 (AC).

---

# S0-004 — Architecture strategy ADRs (ADR-0002 … ADR-0015)

- **Task:** S0-004 · **Author:** product-planner · **Date:** 2026-12-12 · **Repository state at writing:** `cf91c21`
  (no `package.json`, no application code; nothing installed by this task).
- **Builder technical assessment:** `docs/technical/S0-stack-assessment.md` (fullstack-builder, 2026-12-12), cited as
  "BA §n". BA was written **before** the user approved the infrastructure set (UD-002), so it assumes Supabase and leaves
  hosting open. Where these ADRs diverge from BA, the ADR says so and why. The orchestrator should relay each
  "Divergence from BA" paragraph to fullstack-builder; an objection with evidence re-opens that ADR.
- **Binding user decisions honoured:** UD-001 (mobile users first) and UD-002 (IA D1–D11; infrastructure I1–I6: Cloudflare
  Workers hosting, Neon Postgres Singapore, Better Auth + TOTP, Cloudflare R2, Resend, Turnstile, Cloudflare Web
  Analytics + own counters, Mux Free for films with badge and 10-asset cap, YouTube click-to-load facade as fallback,
  **no domain yet**). No ADR creates an account, spends money or deploys. Each of those stays a separate user task.
- **Evidence conventions:** "verified" means read from the cited primary source on 2026-12-12. "registry" means a read-only
  `npm view <pkg> version license engines.node peerDependencies` run by product-planner on 2026-12-12 (Node v26.15.0,
  npm 11.21.3), source https://registry.npmjs.org/. "bundlephobia" means https://bundlephobia.com/api/size?package=<pkg@ver>
  (whole-entry gzip, not tree-shaken, so a ceiling rather than a measurement). **unverified** means it could not be
  confirmed. Nothing is filled in from memory. Infrastructure facts carry the source ids `[S1]…[S63]` of
  `planning/sprints/S0-infrastructure-assessment.md` §11.
- **Statuses:** each ADR is `accepted` for planning purposes. ADRs with a "Re-open trigger" are provisional on a
  measured spike. If a trigger fires, the ADR moves back to `proposed` and the fallback named in it is evaluated.

### Sources used in ADR-0002 … ADR-0015 (all accessed 2026-12-12)

| Id | URL | Used for |
|---|---|---|
| A1 | https://registry.npmjs.org/ (via `npm view`; package list in ADR-0002) | Versions, licences, `engines.node`, peer ranges |
| A2 | https://nodejs.org/en/about/previous-releases | v26 "LTS" (first released 2026-05-05); v24 and v22 "LTS"; v25 and v20 "EOL" |
| A3 | https://gsap.com/standard-license | GSAP Standard "no charge" licence, effective 2025-04-30, last modified 2025-05-30 |
| A4 | https://docs.astro.build/en/guides/integrations-guide/cloudflare/ | Adapter v15 needs Astro ≥ 7.4; Workers only (no Pages); static assets matched first, then fallback to the Worker; per-page on-demand rendering; `cloudflare-binding`/`compile` image services; KV for sessions (`session: false` opt-out) |
| A5 | https://www.cloudflare.com/press/press-releases/2026/cloudflare-acquires-astro-to-accelerate-the-future-of-high-performance-web-development/ | Cloudflare acquired the Astro team (2026-01-16) and states Astro stays open source (MIT per secondary report https://cybersecuritynews.com/cloudflare-acquired-astro/) |
| A6 | https://developers.cloudflare.com/workers/platform/limits/ (dateModified 2026-11-25) | Free: 10 ms CPU/request, 100,000 requests/day, 64 MiB uncompressed size ("no compressed size limit"), 1 s startup, 128 MB memory, 50 subrequests |
| A7 | https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/ (dateModified 2026-10-28) | Workers Builds Free: 3,000 build minutes/month, 1 concurrent build, 20 min timeout; Deploy Hooks 10/min per Worker |
| A8 | https://developers.cloudflare.com/images/transform-images/bindings/ | Images binding: raw bytes in, `format` (AVIF/WebP/JPEG) required, input ≤ 20 MB, unique transformations billed once per month, `.info()` free |
| A9 | https://developers.cloudflare.com/images/pricing/ | Free: 5,000 unique transformations/month; over the limit, error 9422 and no charge; transforms images stored outside Images (e.g. R2). Free-plan eligibility of the **binding** specifically: **unverified** (page silent) |
| A10 | https://developers.cloudflare.com/r2/api/s3/presigned-urls/ | Presigned PUT supported; expiry 1 s to 7 days; S3 API domain only (not custom domains); CORS needed for browser use; Content-Type bound into the signature; maximum size enforcement **not addressed** |
| A11 | https://www.better-auth.com/docs/authentication/email-password | Default hash is scrypt; custom `emailAndPassword.password.{hash,verify}` |
| A12 | https://answeroverflow.com/m/1344293536778031144 and https://flaviocopes.com/native-email-password-authentication-cloudflare-workers/ (community, **not primary**) | Reports of Better Auth sign-in exceeding the Workers Free 10 ms CPU limit because of password hashing |
| A13 | https://neon.com/docs/extensions/pg-extensions (last updated 2026-12-11) | `pgcrypto` supported (1.3 on PG14–17, 1.4 on PG18–19) |
| A14 | https://www.mux.com/blog/free-plan | Free: ≤ 10 on-demand assets, 100,000 delivery minutes/month up to 1080p, no card, "Mux" badge in the corner of Mux Player, "MP4 support" listed; behaviour at limits not stated |
| A15 | https://www.mux.com/docs/guides/enable-static-mp4-renditions | Static MP4 renditions (270p–2160p, or `highest`), URL `https://stream.mux.com/{PLAYBACK_ID}/{name}`; free-plan availability **unverified**; "additional storage fees" apply (on Free: **unverified**) |
| A16 | https://www.mux.com/docs/guides/get-images-from-a-video | Poster URL `https://image.mux.com/{PLAYBACK_ID}/thumbnail.{png|jpg|webp}` with `time`, `width`, `height`, `fit_mode` |
| A17 | https://www.mux.com/docs/guides/upload-files-directly | Direct uploads: server creates the upload, browser PUTs to the authenticated URL; `cors_origin`; resumable; UpChunk recommended; max size and expiry **not stated** |
| A18 | https://www.videosdk.live/developer-hub/hls/native-hls-playback (secondary) | Chrome/Edge on Android lack native HLS, so an hls.js fallback is needed. Chrome desktop native HLS: **unverified** (sources conflict) |
| A19 | https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md | Lighthouse mobile default: simulated "Slow 4G", 150 ms RTT, 1,638.4 Kbps down, 4x CPU slowdown |
| A20 | https://react-aria.adobe.com/dnd | React Aria drag and drop: keyboard (Enter, Tab, Escape) and screen-reader support, touch screen-reader double-tap, `onReorder` in GridList/ListBox |
| A21 | https://v5.docs.astro.build/en/reference/experimental-flags/csp/ (Astro 5 docs) | Hash-based CSP delivered via `<meta>`; not active in dev mode. Current Astro 7 status and config key: **unverified** |
| A22 | https://bundlephobia.com/api/size?package=… | Whole-entry gzip: hls.js 1.7.5 178.7 KB; @mux/mux-player 3.14.1 313.5 KB; better-auth 1.7.30 208.8 KB; react-aria-components 1.23.0 283.2 KB; aws4fetch 1.0.20 3.0 KB |
| A23 | https://registry.npmjs.org/tailwindcss, https://registry.npmjs.org/@tailwindcss/postcss, https://registry.npmjs.org/size-limit, https://registry.npmjs.org/happy-dom (via read-only `npm view … version license`, accessed 2026-12-12) | tailwindcss 4.3.5 MIT; @tailwindcss/postcss 4.3.5 MIT; size-limit 14.3.0 MIT; happy-dom 21.0.4 MIT |
| A24 | https://docs.astro.build/en/basics/project-structure/ (accessed 2026-12-12) | "the only directory reserved by Astro is `src/pages/`", which is "a **required** sub-directory"; `src/components`, `src/layouts`, `src/styles` are conventions "not required"; `public/` holds files that "do not need to be processed during Astro's build process" |
| A25 | https://registry.npmjs.org/eslint-plugin-jsx-a11y, https://registry.npmjs.org/eslint-plugin-jsx-a11y-x, https://registry.npmjs.org/eslint-plugin-astro, https://registry.npmjs.org/eslint, https://registry.npmjs.org/kysely, https://registry.npmjs.org/better-auth (via read-only `npm view <pkg>@<ver> version license peerDependencies peerDependenciesMeta engines.node`, accessed 2026-12-12) | eslint-plugin-jsx-a11y 6.10.2 MIT, peer `eslint ^3 \|\| ^4 \|\| ^5 \|\| ^6 \|\| ^7 \|\| ^8 \|\| ^9` (excludes 10); eslint-plugin-jsx-a11y-x 0.2.1 MIT, peer `eslint ^9.0.0 \|\| ^10.0.0`, engines `^20.9.0 \|\| >=21.1.0`; eslint-plugin-astro 3.2.3 MIT, peer `eslint >=10.0.0`, with `eslint-plugin-jsx-a11y >=6.10.2` and `eslint-plugin-jsx-a11y-x >=0.2.0` both optional; eslint 10.17.0 MIT; kysely 0.29.9 MIT, engines `>=22.0.0`; better-auth 1.7.30 depends on `kysely ^0.28.17 \|\| ^0.29.0` |
| A26 | https://developers.cloudflare.com/workers/static-assets/headers/ (dateModified 2026-11-12; accessed 2026-12-12) | `_headers` rules "are not applied to responses generated by your Worker code"; for SSR set headers in the Worker script; the file lives in the static asset directory; up to 100 rules, 2,000 characters per line |
| A27 | https://www.postgresql.org/docs/current/sql-insert.html (accessed 2026-12-12; cited by S0-005 as [PG-INSERT], re-read by S0-007) | "all forms of `ON CONFLICT` also require `SELECT` privilege on any column whose values are read"; "Use of the `RETURNING` clause requires `SELECT` privilege on all columns mentioned in `RETURNING`" (used by the S0-007 ADR-0006 amendment) |
| A28 | https://developers.cloudflare.com/workers/static-assets/redirects/ (dateModified 2026-08-25; accessed 2026-12-12; cited by S0-005 as [CF-REDIR], re-read by S0-007) | `_redirects` is "limited to 2,000 static redirects and 100 dynamic redirects, for a combined total of 2,100"; redirects "are not applied to requests served by your Worker code" (used by the S0-007 ADR-0003 amendment) |

---

## ADR-0002 — Runtime, package manager and toolchain baseline (Node.js v26, R-012)
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** The dev machine runs Node v26.15.0 and npm 11.21.3, with no pnpm, yarn or corepack (S0-001). R-012:
  dependencies may not declare Node 26. Production code runs on the Cloudflare **workerd** runtime (ADR-0003), not Node,
  so Node only runs build, dev and test tooling. BA §1.
- **Options:** (a) Node 26 LTS locally and in builds; (b) downgrade to Node 24 LTS (needs user consent to install);
  (c) Node 26 locally and Node 24 in CI/build.
- **Decision:** (a), with (c) allowed. `package.json` sets `engines.node: ">=22.23.4"`, the highest minimum among the
  selected packages (astro and @astrojs/react). Package manager is **npm** with a committed `package-lock.json`, so nothing
  extra is installed. **TypeScript is pinned to `~5.9.3`** with `strict: true` (BA §1 finding 3: the
  `typescript-eslint@8.75.0` peer range is `>=4.8.4 <6.1.0`, so npm `latest` 7.0.2 is outside the lint stack's declared
  range; registry A1 confirms both). The Node version used by Cloudflare Workers Builds is **unverified**. The S2 scaffold
  pins it (`.node-version`) to a v24 or v26 LTS line that satisfies the engines below.
- **Node 26 evidence (R-012), registry A1, 2026-12-12.** Every selected package either declares a range that admits
  26.15.0 or declares none:

  | Package | Version | Licence | `engines.node` | Node 26.15 OK? |
  |---|---|---|---|---|
  | astro | 7.5.1 | MIT | >=22.23.4 | yes (range) |
  | @astrojs/cloudflare | 15.0.0 | MIT | none declared (peer astro ^7.5.0) | yes (no constraint) |
  | @astrojs/react | 7.1.10 | MIT | >=22.23.4 | yes (range) |
  | wrangler | 4.173.1 | MIT OR Apache-2.0 | >=22.19.0 | yes (range) |
  | react, react-dom | 19.3.1 | MIT | >=0.10.0 / none | yes |
  | typescript | ~5.9.3 (pinned; 7.0.2 is `latest`) | Apache-2.0 | >=16.20.0 (7.0.2 record) | yes |
  | three | 0.187.0 | MIT | none declared | yes (browser library) |
  | gsap | 3.15.1 | GSAP Standard "no charge" | none declared | yes (browser library) |
  | zod | 4.6.7 | MIT | none declared | yes |
  | better-auth | 1.7.30 | MIT | none declared | yes (no constraint) |
  | @neondatabase/serverless | 1.2.2 | MIT | >=19.0.0 | yes (range) |
  | @electric-sql/pglite | 0.6.3 | Apache-2.0 | none declared | yes (WASM) |
  | sharp | 0.35.6 | Apache-2.0 (binaries bundle LGPL-3.0-or-later libvips, BA §1) | >=20.9.0 | yes (range); win32-x64 prebuilt per BA §1 |
  | aws4fetch | 1.0.20 | MIT | none declared | yes (last published 2024-08; small and stable) |
  | react-aria-components | 1.23.0 | Apache-2.0 | none declared | yes |
  | @tiptap/react | 3.35.2 | MIT | none declared | yes |
  | hls.js | 1.7.5 | Apache-2.0 | none declared | yes (browser library) |
  | @mux/upchunk | 3.5.0 | MIT | none declared | yes (browser library) |
  | vitest | 5.1.2 | MIT | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 | yes (names 26) |
  | @playwright/test | 1.66.0 | Apache-2.0 | >=20 | yes (range); browsers installed under S0-008 |
  | @axe-core/playwright | 4.14.1 | MPL-2.0 | >=22.12.0 | yes (range) |
  | axe-core | 4.14.1 | MPL-2.0 | >=4 | yes |
  | lighthouse | 13.8.0 | Apache-2.0 | >=22.19 | yes (range) |
  | @lhci/cli | 0.17.0 | Apache-2.0 | >=22.19.0 | yes (range) |
  | eslint | 10.17.0 | MIT | ^20.19.0 \|\| ^22.13.0 \|\| >=24 | yes (range) |
  | typescript-eslint | 8.75.0 | MIT | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | yes (range) |
  | eslint-plugin-astro | 3.2.3 | MIT | ^22.22.3 \|\| ^24.16.0 \|\| >=26.3.0 | yes (names 26) |
  | eslint-plugin-jsx-a11y-x | 0.2.1 (replaces eslint-plugin-jsx-a11y 6.10.2, whose peer range excludes ESLint 10; see ADR-0011) | MIT | ^20.9.0 \|\| >=21.1.0 | yes (range) [A25] |
  | kysely (transitive, via better-auth `^0.28.17 \|\| ^0.29.0`) | 0.29.9 | MIT | >=22.0.0 | yes (range) [A25] |

  A declared range proves compatibility on paper only. The practical evidence that closes R-012 is the exit codes of
  `npm install`, `npm run build` and `npm test` in the S2 scaffold. nodejs.org lists Node v26 as "LTS" [A2].
- **Consequences:** No Node downgrade is needed, so there is no user install task. Dependencies are pinned (`~` or exact)
  and reviewed when added (R-007). Licence allowlist for npm dependencies: MIT, ISC, BSD-2/3, Apache-2.0,
  MIT OR Apache-2.0, MPL-2.0 (unmodified, dev only), LGPL only for dynamically linked native binaries in build/dev
  tooling (sharp/libvips), plus one named exception, the GSAP Standard licence (ADR-0005). **GPL and AGPL are rejected**
  (e.g. `ffmpeg-static`, BA §6.2). Transitive dependencies are covered by the same allowlist. Kysely (MIT [A25]) is
  bundled inside Better Auth, so "no ORM" in ADR-0006 means no ORM in our own code; Better Auth's internal query builder
  is accepted.
- **Re-open trigger:** an `npm install` or build failure attributable to Node 26. Then use Node 24 LTS, which needs user
  consent to install.
- **Licence / cost:** all tools are free. npm registry downloads are covered by S0-008(b) (QA tools) and by the S2
  scaffold task.
- **Sources:** A1, A2, A25, BA §1; builder concurrence `docs/technical/S0-adr-concurrence.md` (V8, V10, C-0002-3, C-0002-4).
- **Amendment 1 (S2-001 licence allowlist, 2026-12-18; decision and status unchanged).** BlueOak-1.0.0, CC0-1.0 and 0BSD join
  the allowlist; argparse (PSF-2.0) becomes a named exception; the `@img/sharp-*` prefix exception implements the existing
  LGPL clause. Full text, reasons and conditions: "ADR-0002 Amendment 1" in the S2-001 deviations section at the end of this
  file. **The `wrangler` 4.173.1 row above is superseded by ADR-0018** (wrangler is not installed; `cf` 1.1.0 replaces it).

## ADR-0003 — Framework and rendering model: Astro 7 on Cloudflare Workers; React 19 only for UB Studio
- **Status:** accepted (provisional; re-open triggers below) · **Date:** 2026-12-12
- **Context:** UD-002 I1 fixes hosting to **Cloudflare Workers Free**: 10 ms CPU per request, 100,000 requests/day, and
  static-asset requests free and unlimited [A6][S1]. UD-001 makes a mid/low-end Android phone on Indian 4G the primary
  client, so client JS is the scarcest resource. Principle 3 requires meaningful HTML without client JS. The admin needs
  a rich interactive UI (page builder, media library, bulk upload). BA §2 recommends Next.js 16, **but** it also says
  "If only Cloudflare Workers or Pages qualifies, treat Astro-for-public (plus a small API) as a first-class option"
  (BA §15 Q1) and "Astro (static-first …) is the safer fit if the host ends up being Workers" (BA §2.3).
- **Options:**
  1. **Next.js 16.5.1** (MIT) via `@opennextjs/cloudflare` (MIT, BA §2.3). Strong admin ecosystem. However, every page
     request runs through the Worker (routing and ISR cache live in the Worker), which counts against the 10 ms CPU and
     100k/day limits. The React + Next router baseline is estimated at about 100–110 KB gzip on every public page
     (BA §2.1, unverified). ISR on Workers needs extra cache/queue bindings, and nonce CSP disables static optimisation
     (BA §2.2).
  2. **Astro 7.5.1** (MIT) + `@astrojs/cloudflare` 15.0.0 (MIT), with React 19 islands only inside `/studio`. Pages are
     prerendered to static HTML by default. The adapter serves static assets first and falls back to the Worker only
     for on-demand routes [A4]. Public pages carry no framework JS by default. Cloudflare has owned the Astro team since
     2026-01-16 and states Astro stays open source [A5]. That is a maintenance signal and also a vendor-concentration
     note (see consequences).
  3. SvelteKit 3.5.2 or React Router 8.5.4 (MIT, BA §2.1). No JS-budget advantage over (2). SvelteKit has a weaker admin
     ecosystem than React, and React Router has the same Worker-per-request cost as (1).
- **Decision:** **Option 2.**
  - **Public site:** Astro pages, **prerendered at build** (`output: 'static'` by default; on-demand only where marked).
    Section renderers are `.astro` components with no client JS. The interactive public pieces (contact sheet, gallery
    viewer, tier selector, inquiry form enhancement) are small vanilla-TS scripts or native HTML (`<dialog>`, `popover`),
    never a framework runtime. Public pages never import React.
  - **UB Studio (`/studio/**`):** a React 19.3.1 single-page app mounted with `client:only="react"` in a prerendered
    shell page, talking to JSON API endpoints. Admin HTML is therefore static, and only `/api/**` and the draft-preview
    route run on the Worker. Per-request CPU is then limited to validation and DB I/O, the work most likely to fit 10 ms.
  - **On-demand (Worker) routes, and only these:** `/api/**` (inquiry POST, upload signing/finalize, admin CRUD, publish,
    auth), `/studio/preview/**` (draft preview, auth-gated, `Cache-Control: private, no-store`), and `/media/**` (R2 proxy
    while no custom domain exists; ADR-0007).
  - **Publishing model:** publish writes an immutable published snapshot to Postgres, then calls a **Workers Builds
    Deploy Hook**. The build reads published snapshots, prerenders every public page and deploys. Workers Builds Free
    gives 3,000 build minutes/month, 1 concurrent build, a 20 min timeout and Deploy Hooks at 10/min per Worker [A7]. The
    admin shows "Publishing — live in about N minutes" with the build status. Drafts never enter the build, which reads
    only snapshots.
  - **Fallback publishing model (if a trigger fires):** public routes switch to on-demand rendering from the published
    snapshot with edge caching. Renderers stay the same; only the data adapter and the route `prerender` flags change.
  - Astro sessions are off (`session: false`) unless a later ADR needs them. Better Auth manages its own session, and
    this avoids a dependency on the KV write quota [A4].
- **Divergence from BA:** BA's primary pick is Next.js 16. I diverge for three reasons. (i) The user has since fixed
  hosting to Workers Free (UD-002), which is BA's own condition for preferring Astro (BA §2.3, §15 Q1). (ii) UD-001 makes
  the public JS budget the dominant constraint, and BA itself calls Next's baseline "the largest single line item"
  (BA §2.2). (iii) Prerendered static assets are served without a Worker invocation [A4][S1], which removes the per-view
  CPU and 100k/day exposure that BA flags as unverified for Next on Workers. What BA valued in Next is kept: one React
  codebase sharing the registry, Zod schemas and renderer map (principle 2). The registry and schemas are plain TypeScript
  shared by the Astro renderers and the React admin. The admin previews drafts through the **same** `.astro` renderers via
  the preview route, so there is one renderer per section type and no duplicate React renderers. BA's Next-specific items
  (draftMode, revalidateTag, the `next/image` loaderFile and the Next CSP trade-off) are replaced by ADR-0003, ADR-0008 and
  ADR-0015.
- **Consequences:** Public pages are served as static files from the CDN. That gives the best TTFB at Cloudflare's 22
  Indian cities [S13] and does not depend on Neon cold starts (R-017 then affects only admin and inquiry). Publish-to-live
  latency becomes the build time (minutes, not seconds), a product behaviour the admin UI must state. Workers Builds
  requires connecting a Git provider repository, so it needs account and deployment approvals (S0-007 UA tasks; UD-002
  "not approved by this"). Vendor concentration on Cloudflare (host, framework steward, storage, captcha, analytics) is
  accepted. Portability is kept through standard Postgres, S3-compatible storage and an MIT framework that also deploys
  to other hosts (principle 7).
- **Re-open triggers** (measured in the hosting spike that S0-007 must plan; it needs UA-1 and UA-8 approvals):
  (a) a request for a static page is shown to invoke the Worker; (b) p95 CPU of `/api/**` or the preview route exceeds
  10 ms on Workers Free; (c) build + deploy of the seed site takes over 10 min, or projected monthly build minutes exceed
  50 % of 3,000; (d) a required feature cannot be built with Astro + React islands within 2 attempts. Fallback order:
  on-demand rendering + edge cache (publishing), then the Netlify Free host ([S5], UD-002 fallback), then re-evaluate
  Next.js.
- **Licence / cost:** Astro, the adapter and React are MIT. Workers Free and Workers Builds Free cost $0 [A6][A7]. No
  paid plan is assumed.
- **Sources:** A4, A5, A6, A7, S1, S3, S13; BA §2.1–2.3, §15 Q1–Q2.
- **Amendment (S0-007, 2026-12-12).** Proposed in `planning/sprints/S0-content-model.md` §11.1; applied by S0-007. The
  decision (Option 2) and status are unchanged; these lines add detail.
  1. The on-demand (Worker) route list gains **`/studio/preview/media/**`**: authenticated, `Cache-Control: private,
     no-store`, serving renditions of unpublished media to the draft preview (see the ADR-0007 amendment). The full list
     is now `/api/**`, `/studio/preview/**` (including `/studio/preview/media/**`) and `/media/**`.
  2. **Slug-change redirects** are emitted at build into the static `_redirects` file. Cloudflare allows 2,000 static and
     100 dynamic rules and does not apply `_redirects` to requests served by Worker code [A28]. That is acceptable because
     only public, prerendered routes are ever redirected. The generator must fail the build above the static-rule limit
     (task S4-011).
  3. **Workers Builds prerequisite made explicit.** The Deploy Hook model needs a Git-provider repository connected to
     Workers Builds. That is now user task **S5-002**, which chooses either (a) Git provider + push + Workers Builds or
     (b) the fallback publishing model already named above. S6-004 implements whichever the user picks (R-021).
  - Sources: A28; S0-005 §3.13, §11.1; RISK-REGISTER R-021.
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0003-1 … C-A-0003-5,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0003). Added to S3-005, S4-011, S6-004.
- **Amendment note (P-07, 2026-12-12; from the builder concurrence, decision and status unchanged).** The amendment covered
  only the rule *count*. Cloudflare follows a `_redirects` rule "whether or not an asset matches" and silently ignores
  malformed lines [W1], so the generator also (a) flattens chains (`a->b`, `b->c` becomes `a->c`, `b->c`), (b) on a revert
  (`a->b`, then `b->a`) keeps the **later rule and drops the earlier** (planner choice between the two options the builder
  offered: it keeps the newest owner intent and never fails a publish for a revert), (c) drops, with a build warning, any
  rule whose source is a currently published route, (d) validates slugs with the content-model validator and fails rather
  than emitting a line that would be ignored, and (e) warns at 1,500 and fails above 2,000 static rules, counting rules
  emitted by Astro `redirects` config and the adapter into the same file. A 301 cached by a browser cannot be recalled; a
  wrong rename is corrected with a new rule (known limitation).
  - Sources: W1 = https://developers.cloudflare.com/workers/static-assets/redirects/ (accessed 2026-12-12);
    `docs/technical/S0-adr-concurrence.md` "S0-007 amendments" ADR-0003.

## ADR-0004 — Styling: design tokens → CSS custom properties; Astro scoped CSS + cascade layers; no Tailwind
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** Art-directed exhibition pages, a strict CSS budget, and tokens owned by ui-ux-designer in
  `design/design-system/tokens.json` (MOTION-STANDARDS §4, HANDOFF Design → Build). BA §3.
- **Options:** (1) Tailwind CSS 4.3.5 (MIT [A23]) utilities + a token-generated `@theme` (BA recommendation); (2) tokens →
  CSS custom properties, Astro component-scoped `<style>`, global `@layer` files, and CSS Modules for the React admin (no
  framework); (3) a CSS-in-JS runtime (BA rejects it: runtime JS, poor SSR fit).
- **Decision:** **Option 2.** `scripts/build-tokens.mjs` (Node, no dependency) generates `src/styles/tokens.css` from
  `tokens.json`. Public components use Astro scoped styles. Shared layers are `reset, tokens, base, layout, components,
  motion, utilities`. The admin uses CSS Modules (built into Vite) over the same tokens. Visual values are never
  hard-coded outside tokens (lint/QA check). `prefers-reduced-motion` and Save-Data are handled in CSS where possible.
- **Divergence from BA:** BA recommends Tailwind but says "The planner can pick the no-Tailwind alternative without
  affecting any other area" (BA §3). My reasons: Astro already scopes CSS per component, which provides most of
  Tailwind's benefit (no dead CSS, no naming collisions); it removes one build dependency with a native binary (BA §3:
  Oxide on Windows unverified); and it keeps art-directed CSS readable (BA §3 risk). The cost is slower admin building,
  mitigated by React Aria Components (ADR-0010), whose unstyled accessible primitives are styled with CSS Modules.
- **Consequences:** The CSS budget of ≤ 30 KB gzip on the initial route (ADR-0014) is enforced by the budget script.
  Designers' tokens reach both the public site and the admin from one file.
- **Licence / cost:** none (no dependency); $0.
- **Sources:** A23 (Tailwind version and licence, npm registry, accessed 2026-12-12); BA §3; MOTION-STANDARDS §4; HANDOFF-CONTRACTS.

## ADR-0005 — 3D and motion libraries: raw Three.js + GLSL lazy chunk; GSAP core in that chunk; CSS/WAAPI for UI motion
- **Status:** accepted (R3F option conditional on an S1 spike) · **Date:** 2026-12-12
- **Context:** MOTION-STANDARDS §2–§5 (tiers; Tier 1/2 lazy chunk ≤ 250 KB gzip; Tier 3 ≤ 30 KB; no scroll hijacking;
  disposal and context-loss rules); principle 3; UD-001; R-002, R-003. BA §4.
- **Options:** (1) raw `three` 0.187.0 (MIT) + hand-written GLSL; (2) `@react-three/fiber` 9.8.2 (MIT), with or without
  drei; (3) for motion: GSAP 3.15.1, Motion 15.0.2 (MIT), WAAPI/CSS; (4) smooth-scroll libraries (Lenis 1.3.30).
- **Decision:**
  - **3D:** raw Three.js + GLSL files in one lazy chunk under `src/motion/`. It is dynamically imported after first
    contentful paint **and** idle, and only when the tier selector picks Tier 1/2 and the stage is near the viewport.
    Tier 3 is CSS/2D (≤ 30 KB, never imports `three`). Tier 4 is a static art-directed composition with 0 KB of motion JS.
    Required pieces: a pure, unit-tested `TierController` (capability signals → tier; measured rolling ~2 s frame time;
    hysteresis); a GPU resource registry so disposal is one call; `webglcontextlost`/`webglcontextrestored` handling; a
    render loop paused offscreen and on `document.hidden`; and a QA perf hook (`window.__ubPerf`, gated out of
    production) exposing frame stats and `renderer.info` (BA §4.3).
  - **R3F is not used by default.** Under Astro (ADR-0003), R3F would add React, ReactDOM and the R3F reconciler to the
    public motion chunk. An S1 spike may adopt it only if the measured chunk stays ≤ 250 KB gzip with at least 15 %
    margin and frame time meets Tier 2 on the mid-range Android emulation profile. **The drei barrel import and
    `@react-three/postprocessing` are rejected** (BA §4.1: the drei barrel is 521 KB; post-processing conflicts with
    Tier 3).
  - **Motion:** CSS transitions/animations and WAAPI for UI micro-motion (0 KB). **GSAP core** is used only inside the
    lazy motion chunk, for choreographed sequences, with `gsap.context()` cleanup on unmount and route change. No
    ScrollTrigger pin or scrub that moves the page, and **no Lenis or any other smooth-scroll or scroll-jacking library**
    (MOTION-STANDARDS §1.3).
  - **GSAP licence (verified [A3]; effective 2025-04-30, last modified 2025-05-30):** Webflow's Standard "no charge"
    licence. The FAQ says "Commercial usage is covered under the standard license", and the formerly members-only plugins
    can be used commercially at no charge. Restrictions: no "Prohibited Use" without written consent, meaning tools that
    let "users to build visual animations without code" and that "materially assists in creating a solution that
    competes with Webflow's visual animation building capabilities"; no reverse engineering to create competitive
    products; no removing proprietary notices. Webflow "may terminate this GSAP License … in its discretion".
    **Assessment:** UB Studio offers only a closed enum of pre-built motion variants per section (ADMIN-REQUIREMENTS
    §3/§6). The owner cannot author keyframes or timelines, so it is not a visual animation builder (BA §4.2 agrees; risk
    low). **Guardrail:** any future feature letting CMS users compose animations (keyframes, easing, timelines) needs a
    licence re-review ADR before it is planned. The npm licence string is non-OSI ("Standard 'no charge' license",
    registry A1) and is a named exception in the licence allowlist (ADR-0002). Because Webflow can terminate the licence
    at its discretion, motion code calls GSAP through a thin internal `animate()`/`timeline()` adapter so it can be
    replaced by WAAPI or Motion (MIT) if needed.
- **Agreement with BA:** matches BA §4.1–4.3 (raw Three by default, GSAP core lazy only, Lenis and the drei barrel
  rejected). The additions are the swap adapter (termination risk) and the stricter R3F gate that follows from ADR-0003.
- **Consequences:** 3D code is imperative (no React), so motion-designer specs target Three.js primitives. Bundle
  measurements in S1 replace BA's bundlephobia ceilings (three is 185.7 KB whole-entry, BA §4.1).
- **Re-open trigger:** the S1 spike chunk exceeds 250 KB gzip even with raw Three. Then motion-designer and builder reduce
  scope or propose an ADR. Budgets are not raised without a user decision (QUALITY-STANDARDS preamble).
- **Licence / cost:** three is MIT. GSAP uses the Standard no-charge licence (non-OSI, terminable; recorded above). $0.
- **Sources:** A1, A3; BA §4.1–4.3; MOTION-STANDARDS §1–§5.
- **Amendment (S1-009, 2026-12-18):** ADR-0017 part D recommends removing GSAP from the motion chunk (no sequence in the
  approved S1-005 spec needs it, `motion-tokens.md` §6 at `bff462f`), conditional on the S2-009 measurement (C-0005-2).
  The `animate()`/`timeline()` adapter stays. The renderer question (three.js vs raw WebGL2) is ADR-0017 part E,
  pending S1-006. Until those are recorded, this ADR's text stands.
- **Amendment (S1-006 follow-up, 2026-12-18) — partial supersession:** ADR-0017 Amendment 1 part E **supersedes the
  "3D: raw Three.js + GLSL" bullet of this ADR** for the signature experience. Tier 1/2 renders on raw WebGL2 with the
  same GLSL; `three` is not installed. Everything else in that bullet stands (one lazy chunk under `src/motion/`, loaded
  after FCP + idle and near the viewport; pure `TierController`; GPU resource registry; context-loss handling; paused
  render loop; `__ubPerf` gated out of production). The R3F rules and the motion/GSAP bullets are unchanged (GSAP stays
  under ADR-0017 part D). The C-0005-1 gate on the raw path is ≤ 40 KB gzip; C-0005-3 is restated against GPU registry
  counts instead of `renderer.info`. The re-open trigger above is replaced by the fallback rule in Amendment 1 part E.

## ADR-0006 — Data and authentication: Neon Postgres (Singapore) + Better Auth with mandatory TOTP; Zod contracts
- **Status:** accepted (sign-in method provisional on the CPU spike) · **Date:** 2026-12-12
- **Context:** UD-002 I1/I2: Neon Free Postgres in Singapore and Better Auth + TOTP. Neon Free gives 1 GB per project,
  100 CU-hours and 5 GB egress, scales to zero after 5 min and does not pause [S16][S17]. Workers Free allows 10 ms CPU
  [A6]. ADMIN-REQUIREMENTS §5 requires server-side checks, RLS as defence in depth, Zod and an audit trail. BA §5 (written
  for Supabase), §7.
- **Options:** (1) Neon + Better Auth (user-approved); (2) Supabase (BA default; UD-002 rejected it for 7-day pausing
  [S22]); (3) Neon + Auth.js (BA fallback). Driver: `@neondatabase/serverless` 1.2.2 (MIT, HTTP/WebSocket, works on
  Workers) or `pg` over Hyperdrive (Hyperdrive free-tier terms not assessed, **unverified**). ORM: none or Drizzle.
- **Decision:**
  - **Database:** Neon Postgres (region Singapore, account under UA-4), accessed **only server-side** from Workers via
    `@neondatabase/serverless`. Plain SQL migrations in `db/migrations/*.sql` (portable, principle 7). **No ORM** for v1
    (BA §5.2 agrees). Typed repository functions in `src/lib/data/` return Zod-parsed results.
  - **Data access by phase:** in S2–S4, public pages read a **static-data adapter**: seed content in `src/content/`,
    validated by the same Zod schemas (BA §5.1 option d). The Neon adapter arrives with the admin in S5. Public builds
    always read **published snapshots** only. The public build role has no read path to draft tables.
  - **Roles and RLS (defence in depth):** three DB roles.
    - `ub_build`: SELECT on published snapshot tables/views only.
    - `ub_app` (admin API): RLS-enabled tables. Each request runs in a transaction that first calls
      `set_config('app.user_id', …, true)` and `set_config('app.role', …, true)`; policies check those settings and deny
      by default.
    - `ub_inquiry`: INSERT only on `inquiries` and the rate-limit counters; no SELECT.

    The migration owner role is never used at runtime. Whether `set_config` works inside Neon HTTP transactions is
    **unverified** and goes to the S5 spike.
  - **Authentication:** Better Auth 1.7.30 (MIT) with email + password, **TOTP 2FA mandatory for every admin**, and backup
    codes [S28]. Login errors are generic. Admin accounts are created only by invite or seed (no public sign-up route).
    **CPU risk:** Better Auth hashes with scrypt by default [A11], and community reports say this exceeds the Workers
    Free 10 ms CPU limit [A12, not primary]. **Hash strength will not be lowered to fit the limit.** A measured spike
    decides the sign-in method, in this order:
    (a) custom `password.hash/verify` [A11] that delegates bcrypt (cost ≥ 12) to Neon through `pgcrypto`
    `crypt()`/`gen_salt('bf', 12)` [A13]. Hashing then runs on database compute, not Worker CPU. The plaintext travels
    only over TLS inside one parameterised statement and is never logged.
    (b) passkeys (WebAuthn) as the primary factor, with TOTP and backup codes for recovery.
    (c) if neither fits 10 ms at p95, a **user decision** between Workers Paid (a purchase) and hosting the admin APIs on
    the UD-002 fallback host. A new risk is proposed for S0-006 (see handoff).
  - **Authorization chain for every mutation:** verify the session server-side → check the role against `admin_users`
    → validate with a Zod `strictObject` → write in an RLS-scoped transaction → write an audit row for publish, restore
    and delete (append-only table with an INSERT-only policy) (BA §5.2, adapted).
  - **Contracts:** Zod 4.6.7 (MIT) for the section registry and entity schemas. BA §7's design is adopted: discriminated
    union, `z.strictObject`, closed enums, typed renderer map, per-version upcasters. Zod runs in the build, the Worker
    and the admin bundle, and **never in public client JS** (BA §7). The details are S0-005's deliverable.
- **Divergence from BA:** BA §5 assumes Supabase (supabase-js, Supabase Auth, `auth.uid()` RLS, a service-role key). The
  user chose Neon + Better Auth after BA was written (UD-002), so the role/`set_config` pattern above replaces BA's
  Supabase-specific mechanics. BA's principles are kept: server-only access, RLS as the second layer, deny by default,
  published snapshots, upcasters. BA §15 Q9 (mandatory MFA) is answered: TOTP is mandatory.
- **Consequences:** Admin and inquiry latency includes the Singapore round trip plus any Neon cold start (R-017;
  measure). Auth tables live in our own Postgres, so they are portable. PGlite 0.6.3 (Apache-2.0) runs migration and
  repository tests in-process with no Docker. RLS behaviour is verified against a Neon dev branch in S5, because PGlite's
  fidelity for roles and RLS is **unverified**.
- **Re-open triggers:** the auth spike ends at outcome (c); or the `set_config` pattern does not work over the
  serverless driver. In the second case, fall back to explicit per-request ownership checks plus RLS via `SET ROLE`,
  recorded as a new ADR.
- **Licence / cost:** Better Auth, the Neon driver and Zod are MIT; PGlite is Apache-2.0; Neon Free costs $0 [S16]. The
  only possible future cost comes through user decision (c).
- **Sources:** A1, A6, A11, A12, A13, S16, S17, S22, S25, S27, S28; BA §5.1–5.2, §7, §15 Q5/Q9.
- **Amendment (S0-007, 2026-12-12).** Proposed by S0-006 (R-025) and S0-005 §3.15, §7.1, §11.1; applied by S0-007. Status
  unchanged (accepted; sign-in method still provisional on the S3-006 spike). This amendment changes the role list above.
  The original text stays for history, and where the two conflict this amendment wins.
  1. **Four runtime roles, not three.** Add **`ub_auth`**, used only by the Better Auth adapter. It is the **only** runtime
     role that can read `account.password` and the `twoFactor` secrets and backup codes. `ub_app` has no privilege on
     those columns (builder condition C-0006-4). Better Auth 1.7.30 brings **Kysely** (`kysely ^0.28.17 || ^0.29.0`, MIT
     [A25]) as its query layer; it runs server-side only and is on the licence allowlist (C-0002-4).
  2. **`ub_inquiry` gets no table privileges.** The original line "INSERT only on `inquiries` and the rate-limit counters;
     no SELECT" cannot work: a rate-limit UPSERT needs `ON CONFLICT`, and Postgres requires SELECT for any column read by
     `ON CONFLICT` and for `RETURNING` [A27]. Instead `ub_inquiry` may only `EXECUTE` two `SECURITY DEFINER` functions,
     `ub_submit_inquiry` and `ub_rate_limit_hit`. Each is owned by a non-login role, has a fixed `search_path` and has
     `EXECUTE` revoked from `PUBLIC`. C-0006-4's "`ub_inquiry` cannot SELECT anything" then holds literally. The new risk
     R-041 covers misconfiguration of these functions.
  3. **`ub_build` reads exactly** `live_snapshots`, `live_media_ids` and `redirects` (this narrows "published snapshot
     tables/views"). C-0006-6 tests that it cannot read any draft, version, inquiry or auth table.
  4. **Admin roles** `owner` and `editor` live in `admin_users` (application layer, checked server-side before RLS). Whether
     an editor may read inquiry PII is user decision U1 (task S5-003); the default is no.
  - Tasks: S4-009 (functions, first migration), S5-004 (full migration set, privilege matrix), S5-005 (auth).
  - Sources: A25, A27; S0-005 §3.15, §7.1, §11.1; RISK-REGISTER R-025, R-041; `docs/technical/S0-adr-concurrence.md` C-0006-4.
  - Builder concurrence on this amendment has not been obtained yet. The orchestrator relays it to fullstack-builder with
    S4-009; an objection with evidence re-opens this ADR. *(Superseded by the dated concurrence line below.)*
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0006-1 … C-A-0006-14,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0006; sub-verdicts: `ub_auth` and
  `ub_inquiry` function-only CONCUR-WITH-CONDITIONS, `ub_build` exact reads CONCUR, roles in `admin_users`
  CONCUR-WITH-CONDITIONS). Added to S3-006, S4-009, S5-004, S5-005, S6-004 and re-run in S5-010, S8-003.
- **Amendment note (P-07, 2026-12-12; from the builder concurrence, decision and status unchanged).**
  1. **Per-role connection strings.** Neon connection strings are per role and per branch [W4], so the Worker holds three
     runtime secrets, each read only by the `db/` factory (`src/lib/data/neon/`): `DATABASE_URL_APP` (HTTP `neon()`,
     batched `set_config` + RLS statements), `DATABASE_URL_AUTH` (WebSocket `Pool`, Better Auth only) and
     `DATABASE_URL_INQUIRY` (HTTP `neon()`, single statement). `DATABASE_URL_BUILD` is **not** a runtime secret; it exists
     only as a Workers Builds build variable. The Neon project owner role (which has `BYPASSRLS`) is a migration-only
     credential. Roles and passwords are per Neon branch [W4]; passwords are set out of band, never in a migration
     (C-A-0006-4, C-A-0006-5).
  2. **Limitation, stated explicitly.** All runtime secrets sit in one Worker environment. The role split protects against
     SQL-level bugs, a mis-routed query, an injection in one endpoint and a compromised read path; it does **not** protect
     against arbitrary code execution inside the Worker (for example a compromised dependency), which can read every runtime
     secret. Controls for that case are dependency hygiene, CSP and the single-module credential boundary (RISK-REGISTER
     R-044).
  3. **Better Auth wiring.** Better Auth runs on a per-request Neon WebSocket `Pool` as `ub_auth` (not an HTTP dialect;
     HTTP has no interactive transactions [W2][W3]), constructed inside the handler and closed with
     `ctx.waitUntil(pool.end())`; its tables live in schema `auth` (`database.schemaName`), on which only `ub_app` has
     `USAGE` with column `SELECT` on `auth."user"(id, name, email)`. The S3-006 spike measures this exact wiring
     (C-A-0006-1, C-A-0006-2).
  4. **SECURITY DEFINER specifics.** The two inquiry functions are owned by a dedicated `ub_definer` (`NOLOGIN`, no
     `BYPASSRLS`/`CREATEROLE`/`CREATEDB`, owns only the functions, not the tables), live in schema `inq_api` (the only schema
     `ub_inquiry` can use), pin `search_path` with `pg_temp` last and never `public`, and are created, revoked from `PUBLIC`
     and granted in one transaction, with `ALTER DEFAULT PRIVILEGES` revoking function `EXECUTE` from `PUBLIC` [W5]. Because
     `ub_definer` is not the table owner, an RLS `FOR INSERT TO ub_definer` policy and `CHECK` constraints apply. **Ordering:**
     this first migration set ships in **S4-009**; S5-004 extends it with new migrations and never redoes it (C-A-0006-8 …
     C-A-0006-13).
  5. **RLS role source (planner choice for C-A-0006-7).** `ub_app` policies derive the caller's admin role from
     `admin_users` joined on `app.user_id`; `app.role` is a hint only. This adds defence against a Worker bug setting the
     wrong role. Reversible.
  - Sources (all accessed 2026-12-12): W2 = https://better-auth.com/docs/adapters/postgresql ; W3 =
    https://neon.com/docs/serverless/serverless-driver ; W4 = https://neon.com/docs/manage/roles ; W5 =
    https://www.postgresql.org/docs/current/sql-createfunction.html ; `docs/technical/S0-adr-concurrence.md` "S0-007
    amendments" ADR-0006; RISK-REGISTER R-025, R-041, R-044.

## ADR-0007 — Object storage and uploads: Cloudflare R2, presigned PUT, server-generated keys
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** UD-002 I1/I3/I5: R2 (a card may be added with a usage alert if required; account creation is separate) and
  **no domain yet**. The R2 custom domain is therefore unavailable, and `r2.dev` is dev-only and rate-limited [S34]. R2
  Free: 10 GB-month, 1M Class A and 10M Class B operations, free egress [S32]. ADMIN-REQUIREMENTS §1/§5 require validated
  uploads and signed URLs scoped to session and role. BA §6.3, §13.2.
- **Options:** uploads either browser → presigned S3 PUT (direct to R2) or browser → Worker → R2 binding (the Worker
  streams the body). Public delivery via an R2 custom domain, a Worker `/media/**` proxy, or `r2.dev`.
- **Decision:**
  - **Uploads:** after the auth and role check, the admin API issues a **presigned PUT** URL on the R2 S3 endpoint. It is
    signed in the Worker with `aws4fetch` 1.0.20 (MIT, 3.0 KB [A22]), expires in ≤ 15 min, binds `Content-Type` into the
    signature [A10], and uses a server-generated object key (`uploads/tmp/<uuid>`). Bucket CORS is limited to the site
    origin. Presigned URLs cannot enforce a maximum size ([A10] does not address it), so the server-side **finalize** step
    checks the object size with `HEAD`, sniffs magic bytes from the first KB via a ranged GET, and enforces the allowlist
    and limits (ADR-0008, ADR-0014) before handing off to the rendition pipeline. On failure it deletes the temp object.
    Bulk upload uses a client queue with concurrency 3, per-file and overall progress, and retry with backoff (BA §6.3).
  - **Public delivery:** until a domain exists, a Worker route `/media/<key>` streams immutable rendition objects from the
    R2 **binding** with `Cache-Control: public, max-age=31536000, immutable`, the correct `Content-Type` and `nosniff`.
    Seed/demo media ships as Workers static assets (no Worker invocation). When the owner approves a domain (I5, a
    purchase decision), rendition URLs switch to the R2 custom domain. One `mediaUrl()` helper produces every URL, so the
    switch is a config change. Originals are private and never served publicly.
  - **Interface:** `put / signUpload / head / get / delete / publicUrl` (BA §5.1 consequence 2), with S3-compatible
    semantics.
- **Divergence from BA:** BA assumed Supabase Storage with signed upload URLs; UD-002 replaces it with R2. The
  `/media/**` Worker proxy is new. Each proxied image costs one Worker request: about 10,000 views × ~15 images, roughly
  5,000 requests/day at the S0-003 sizing assumption *(planner arithmetic)*, well under 100,000/day [A6]. The proxy is
  removed once a custom domain exists.
- **Consequences:** R2 activation may require a payment method (unverified [S33]). UD-002 I3 allows that with a usage
  alert, so the UA-2 task must include the alert. Cloudflare's CDN terms on a "disproportionate percentage of pictures"
  (proposed R-014 [S12]) also apply to the proxy. Video is never served from R2 (ADR-0009).
- **Licence / cost:** aws4fetch is MIT. R2 Free costs $0 within the limits; over-limit billing has no confirmed hard cap
  (proposed R-016).
- **Sources:** A6, A10, A22, S12, S32, S33, S34; BA §5.1, §6.3, §13.2.
- **Amendment (S0-007, 2026-12-12).** Proposed in S0-005 §11.1; applied by S0-007. The decision and status are unchanged.
  1. **The live-set media proxy.** `/media/**` serves only `/media/<assetId>/<hash16>/<file>` where `assetId` is in a
     **build-time live set**, compiled into the Worker from `live_media_ids` at publish. Any other key returns 404 without
     a database call, so unpublished renditions are never publicly reachable (A-02; ADR-0015 "draft leakage") and the
     proxy adds no per-request DB CPU (R-015). `<hash16>` is the content hash from the ADR-0008 amendment.
  2. **Preview media route.** Renditions of unpublished media reach the draft preview only through the authenticated
     **`/studio/preview/media/**`** route (`Cache-Control: private, no-store`, `noindex`), added to ADR-0003's on-demand list.
  - Tasks: S6-003 (preview media), S6-005 (proxy, C-0007-3, C-0007-4).
  - Sources: S0-005 §5.6, §7.3, §11.1; ADR-0015 controls table.
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0007-1 … C-A-0007-6,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0007). Added to S3-005, S6-003, S6-004,
  S6-005 and re-run in S8-003.
- **Amendment note (P-07, 2026-12-12; corrections from the builder concurrence, decision and status unchanged).**
  1. **Live set = `(assetId, hash16)` pairs, not asset ids** (corrects item 1 above). With ids only, a replaced or
     taken-down rendition at `/media/<assetId>/<oldHash16>/…` stays reachable while the id is live, and random `hash16`
     probes each cost an R2 miss (most likely billed as Class B [W7], inference). With pairs, the old URL returns 404 from
     the Worker with zero R2 calls after the next build. `live_media_ids` exposes `(asset_id, hash16)` derived from the live
     snapshots. The proxy uses one anchored path regex and a closed file allowlist, and no URL can map to originals or
     `uploads/tmp/` (C-A-0007-1, C-A-0007-2).
  2. **`caches.default` only on custom domains.** Cloudflare documents functional Cache API operations for Workers on
     custom domains [W6], so on `workers.dev` (the launch default, no domain) it must not be relied on. This **corrects
     builder condition C-0007-3** and the earlier `caches.default` suggestion (also RISK-REGISTER R-024): browser caching
     (`Cache-Control: public, max-age=31536000, immutable` + ETag/304) is the only promised mechanism until a domain exists;
     the Cache API is an optional, separately measured enhancement afterwards (C-A-0007-4).
  3. **Preview media auth approach (to confirm).** `/studio/preview/media/**` must not run a full Better Auth session lookup
     per image (30 images = 30 Pool constructions and DB round trips against the 10 ms CPU limit). S6-003 records one of:
     (a) Better Auth's cookie cache (signed cookie verified without a DB call; **to confirm** from Better Auth's
     documentation, which the builder did not read), with revocation lag up to its `maxAge`; or (b) a short-lived
     (≤ 10 min), path-scoped, HMAC-signed preview token in an `HttpOnly; Secure; SameSite=Strict` cookie set by the fully
     checked preview page route and verified with WebCrypto. The preview HTML route keeps the full session check
     (C-A-0007-5).
  4. **Takedown semantics.** Removing a pair takes effect at the next successful deploy; browser copies remain; a dashboard
     rollback restores the previous live set, so renditions it references are kept for the ADR-0008 GC grace period
     (C-A-0007-6).
  - Sources (all accessed 2026-12-12): W6 = https://developers.cloudflare.com/workers/runtime-apis/cache/ ; W7 =
    https://developers.cloudflare.com/r2/pricing/ ; W9 = https://developers.cloudflare.com/workers/platform/limits/ ;
    `docs/technical/S0-adr-concurrence.md` "S0-007 amendments" ADR-0007; RISK-REGISTER R-015, R-016, R-024, R-043.

## ADR-0008 — Image pipeline: pre-generated renditions (AVIF/WebP + JPEG OG), focal points, no runtime optimiser
- **Status:** accepted (ingest engine provisional on a spike) · **Date:** 2026-12-12
- **Context:** Principle 4; P17; ADMIN §1 (focal point per breakpoint, alt text required to publish); CLS ≤ 0.1; LCP
  ≤ 2.5 s; UD-001. `sharp` is a native Node addon and cannot run inside a Workers request (BA §2.3, infra §8a 5c).
  Supabase transforms are Pro-only (BA §6.1). Cloudflare Images Free gives 5,000 unique transformations/month; over the
  limit it returns error 9422 and charges nothing [A9]. The Images binding accepts raw bytes ≤ 20 MB and outputs
  AVIF/WebP/JPEG [A8].
- **Options:** (1) sharp at build for seed assets; (2) the Cloudflare Images binding at upload-finalize, with results
  persisted to R2; (3) browser-side WASM/canvas encoding in the admin; (4) on-the-fly transformations per request;
  (5) Cloudinary.
- **Decision:**
  - **Seed/demo assets:** `scripts/process-seed-media.mjs` runs **sharp 0.35.6** locally at build time (BA §6.1), and the
    output is committed or generated into static assets. sharp is a dev dependency only (LGPL libvips, dynamically
    linked; ADR-0002).
  - **Admin uploads (ingest):** the finalize step calls the **Cloudflare Images binding** once per rendition and **writes
    the results to R2**. Public pages only reference stored renditions, so the 5,000/month quota is spent at ingest and
    never per view. Ladder (widths in px): **320, 640, 828, 1080, 1440, 1920** × **AVIF + WebP** = 12 renditions, plus 1
    JPEG 1200×630 OG crop = **13 unique transformations per photo**, or about 380 photos/month within 5,000 *(planner
    arithmetic)*. Never upscale. On error 9422 the asset stays "processing — retry next cycle" in the admin with a visible
    message (no silent failure), and it cannot be published until its renditions exist. Whether the free plan covers the
    binding is **unverified** ([A9] is silent), so it is part of the hosting spike. Fallbacks: option (3) for WebP + JPEG
    only (in-browser AVIF quality and speed on low-end phones are unverified), or option (5), which needs an account.
  - **Metadata per asset (input to S0-005):** width, height, aspect ratio, focal point `{x,y}` in 0..1 with optional
    per-breakpoint overrides, dominant colour, an inline placeholder of ≤ 300 bytes, alt text (required to publish),
    caption, rendition manifest. Focal crops use CSS `object-position` + `aspect-ratio`, so they need no extra encodes; only
    the OG image is pre-cropped (BA §6.1).
  - **Rendering:** a `<Picture>` Astro component emits `<picture>` with AVIF/WebP `srcset` + `sizes`, explicit
    `width`/`height`, and `loading="lazy"` for everything except the LCP image, which gets `fetchpriority="high"`, a
    preload, and is never lazy. Astro's image service is set to `compile`/passthrough, so no runtime optimisation happens
    [A4].
  - **Ingest safety:** magic-byte allowlist of JPEG, PNG, WebP and AVIF. HEIC is excluded for v1 because binding support is
    **unverified**; owner guidance is to export JPEG. **No SVG.** Limits are ≤ 20 MB per photo [A8] and ≤ 80 MP, checked
    with the binding's free `.info()` call [A8]. Uploads are always re-encoded, and EXIF/GPS is stripped from renditions.
    How the binding handles metadata is **unverified**, so QA checks a GPS-tagged fixture. Originals stay private.
- **Divergence from BA:** BA ran sharp at upload-finalize in a Node runtime (BA §6.1). Workers (UD-002) cannot run sharp,
  so ingest moves to the Images binding. BA's ladder of 8 widths is trimmed to 6 to fit the free quota. 2560 is dropped
  because 1920 at DPR ≤ 2 covers the common case of 1440-px-wide layouts. 480 is dropped because 640 covers 360–414 CSS px
  at DPR 1.5. The photo upload cap is 20 MB (the binding's input limit) instead of BA's 25 MB.
- **Consequences:** Images are fully static at view time, with no per-view quota and no lock-in to a URL API. Changing a
  focal point costs no encode; changing the ladder costs re-ingest quota.
- **Licence / cost:** sharp is Apache-2.0 (with LGPL libvips binaries, build-only). Cloudflare Images Free costs $0 and
  stops with 9422 at the limit, without charging [A9].
- **Sources:** A4, A8, A9; S37, S40; BA §2.3, §6.1, §12.
- **Amendment (S0-007, 2026-12-12).** Proposed in S0-005 §11.1; applied by S0-007. The decision and status are unchanged.
  1. **Content-hash keys.** Rendition object keys include the first 16 hex characters of the source content hash. Replacing
     an asset (ADMIN §1 "media replacement keeps references") therefore produces new immutable URLs while the entity
     reference stays the same, and long-lived caches never serve a stale image.
  2. **`favicon` profile.** PNG at 32, 180, 192 and 512 px means 4 transformations, generated only for the asset chosen as
     the favicon (ADMIN §4 branding). The per-photo ladder (13 transformations) is unchanged.
  3. **Logos through the CMS are raster only** (JPEG/PNG/WebP/AVIF), consistent with the existing "No SVG" ingest rule. An
     SVG logo, if the owner has one, is committed by the developer as a cleaned static asset and is not CMS-editable. This
     is user decision U2 (task S5-003), with that default.
  - Tasks: S5-007 (keys, favicon profile), S7-002 (branding settings).
  - Sources: A8; S0-005 §3.1, §11.1, §11.4 (U2); ADMIN-REQUIREMENTS §1, §4.
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0008-1 … C-A-0008-5,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0008). Added to S5-007, S6-004, S7-002.
- **Amendment note (P-07, 2026-12-12; from the builder concurrence, decision and status unchanged).**
  1. **Key and hash.** Key = `<assetId>/<hash16>/<profile>-<width>.<ext>`; `hash16` = first 16 hex characters of the
     SHA-256 of the validated **source** bytes (same upload twice gives the same key); `assetId` is a random UUID, not a
     counter. `hash16` is a cache discriminator, not a security boundary (C-A-0008-1).
  2. **Rendition GC.** Replacement leaves the old rendition set in R2 (10 GB-month free [W7]). A GC routine (S5-007), run
     on publish completion (S6-004), deletes a superseded set only after the first successful deploy that no longer
     references it **plus a documented grace period covering the rollback window**; the current set is never deleted
     (C-A-0008-2).
  3. **Logo rendition profile.** A `logo` profile is added: alpha-preserving formats only (AVIF/WebP; no JPEG), a small
     width ladder (1x/2x/3x of the header logo height), counted in the quota ledger. SVG stays rejected at ingest; an SVG
     logo is developer-committed (U2 default) (C-A-0008-4).
  4. **Favicon.** The 4-PNG profile is unchanged; no `favicon.ico`; the head falls back to the committed static favicon
     until a chosen favicon pair is live after the next build. Favicon requests via `/media` count toward the R-024 traffic
     ceiling (C-A-0008-3, C-A-0008-5).
  - Sources (accessed 2026-12-12): W7 = https://developers.cloudflare.com/r2/pricing/ ;
    `docs/technical/S0-adr-concurrence.md` "S0-007 amendments" ADR-0008; RISK-REGISTER R-016, R-043.

## ADR-0009 — Video pipeline: Mux Free (direct upload, hosted encoding), native playback first, click-to-load
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** UD-002 I4: Mux Free for films (≤ 10 assets, 100,000 delivery minutes/month, 1080p cap, badge in Mux Player
  accepted) and a YouTube privacy-enhanced click-to-load facade beyond the cap [A14][S45]. P7 requires lazy video, poster
  frames and no autoplay audio. There is no ffmpeg on the machine (R-011). Chrome/Edge on Android lack native HLS [A18].
  hls.js is 178.7 KB gzip whole-entry and Mux Player is 313.5 KB [A22], both heavy for UD-001 devices.
- **Options:** (1) the Mux Player web component; (2) native `<video>`: HLS where
  `canPlayType('application/vnd.apple.mpegurl')` passes (iOS/Safari), a Mux static MP4 rendition elsewhere, and hls.js
  only as a lazily loaded enhancement; (3) MP4 in R2 (rejected: CDN video clause risk [S12], no adaptive bitrate);
  (4) transcoding ourselves with ffmpeg (rejected: R-011, GPL builds).
- **Decision:** **Option 2.**
  - **Upload:** the admin API creates a Mux **direct upload** server-side (`cors_origin` = site origin). The browser PUTs
    the file straight to Mux, resumable via **@mux/upchunk** 3.5.0 (MIT) [A17]. Mux does all encoding, so **no ffmpeg is
    used anywhere**. Each asset requests static MP4 renditions at **720p and 480p** (`static_renditions`) [A15].
    Availability on the free plan is **unverified** (the blog lists "MP4 support" [A14]), so the hosting/video spike checks
    it. If unavailable, mobile falls back to the hls.js light build, loaded lazily on tap.
  - **Posters:** `https://image.mux.com/{PLAYBACK_ID}/thumbnail.webp?time=…&width=…` [A16], or an owner-uploaded poster
    through ADR-0008. The poster is a normal `<img>` with explicit dimensions. It can be the LCP element; the video never
    is.
  - **Playback:** a tap-to-play facade with `preload="none"`. The `<video>` source is attached only on tap (films) or when
    the element nears the viewport (ambient muted loops; tier rules in ADR-0014). No autoplay with sound. WebVTT captions
    where there is speech (QUALITY §4). The mobile default source is the 480p or 720p MP4, chosen by viewport and
    `navigator.connection` where present. On desktop, hls.js may be lazily loaded for adaptive bitrate at Tier 1 only.
  - **Badge:** Mux documents the badge "in the corner of Mux Player" [A14]. Whether it appears without Mux Player is
    **unverified**. Our own `<video>` must not be used to evade plan terms: before launch, read the Mux Free terms on
    attribution, and if attribution is required, show it in our player. creative-reviewer assesses it, as S0-003 §4
    requires.
  - **Cap handling:** the admin shows "x / 10 films on Mux Free". Beyond 10, the owner chooses the YouTube facade:
    thumbnail image plus a click-to-load `youtube-nocookie.com` iframe, with no third-party JS before the tap.
- **Divergence from BA:** BA §6.2 proposed owner-uploaded pre-encoded MP4 in Supabase with a poster captured in the
  browser. UD-002 chose Mux, which removes the 50 MB cap and the encoding burden. BA's playback rules are kept: preload
  none, source attached late, no autoplay audio, captions, click-to-load facade.
- **Consequences:** No video bytes come from R2, which avoids the [S12] video clause. A Mux account (UA-6) is needed before
  the first video feature. Behaviour at the 10-asset and minute limits is not documented (proposed R-018). The player
  chrome is ours, so its accessibility (keyboard, captions toggle, focus) is our responsibility and is QA-tested.
- **Licence / cost:** @mux/upchunk is MIT; hls.js is Apache-2.0 (optional). Mux Free costs $0 with no card [A14].
  Static-rendition storage fees on Free are **unverified**. With no card on file no charge can be taken, but the spike
  confirms this.
- **Sources:** A14, A15, A16, A17, A18, A22, S12, S41, S42, S45; BA §6.2.
- **Amendment (S0-007, 2026-12-12).** Proposed in S0-005 §11.1 to satisfy builder condition C-0009-2 ("the ADR records
  the allocation split"); applied by S0-007. The decision and status are unchanged.
  1. **Mux allocation split.** At most 10 Mux assets in total, of which **at most 2 are ambient loops**. Further loops ship
     as developer-committed static assets within the ADR-0014 loop budget (≤ 480p, ≤ 1.5 MB). Films beyond the cap use the
     YouTube click-to-load facade. The admin counter "n / 10 Mux assets used" counts loops and films and blocks an 11th.
  2. **Captions** are Mux text tracks created from owner-uploaded WebVTT files. Whether native `<video>` playback of the
     static MP4 exposes them is checked in the S3-007 video spike.
  - Tasks: S3-007 (spike), S3-012 (player), S5-008 (counter and allocation rule).
  - Sources: A14; S0-005 §11.1; `docs/technical/S0-adr-concurrence.md` C-0009-2; RISK-REGISTER R-018.
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0009-1 … C-A-0009-4,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0009). Added to S3-007, S3-012, S5-008.
- **Amendment note (P-07, 2026-12-12; corrections from the builder concurrence, decision and status unchanged).**
  1. **Captions need a self-hosted WebVTT for the MP4 path** (corrects item 2 above). Mux documents text tracks as enabled
     "in the stream URL" (HLS) and does not say static MP4 renditions carry them [W8]. Since the native MP4 path is the
     Android default, Mux tracks alone would leave it without captions (WCAG 2.2 AA prerecorded captions). The **primary**
     caption path is an owner-uploaded WebVTT file stored in R2, validated as data (UTF-8, `WEBVTT` header, size cap,
     WebVTT cue subset), served as `text/vtt` with `nosniff` through the `/media` proxy as a live-set pair, and referenced by
     `<track kind="captions">`. A Mux text track (created from a short-expiry presigned URL once the asset is `ready` [W8])
     is an optional addition for the HLS path. S3-007 decides "primary" vs "only" path (C-A-0009-2 … C-A-0009-4).
  2. **Server-side Mux slot counter.** "n / 10" and the ≤ 2-loop sub-cap are enforced server-side in one database
     transaction (or a counter row with a `CHECK`), so two concurrent uploads cannot both pass at 9 / 10; a slot is freed
     only after the Mux delete API call succeeds (C-A-0009-1).
  - Sources (accessed 2026-12-12): W8 = https://www.mux.com/docs/changelog/video-free-plan and
    https://www.mux.com/docs/guides/add-subtitles-to-your-videos ; `docs/technical/S0-adr-concurrence.md` "S0-007
    amendments" ADR-0009; RISK-REGISTER R-018, R-042.

## ADR-0010 — Admin UI primitives, page-builder reordering and rich text
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** ADMIN §3 requires drag-and-drop **and** accessible move-up/move-down reordering. QUALITY §4 sets WCAG 2.2
  AA. The S0-004 accessibility note says "chosen UI primitives must support accessible patterns". QUALITY §6 forbids
  arbitrary HTML. BA §8, §9.
- **Options:** (1) `@dnd-kit/core` 6.3.1 + `/sortable` 10.0.0 (MIT; last published Dec 2024, registry A1) plus
  hand-built dialogs and menus; (2) **React Aria Components** 1.23.0 (Apache-2.0): accessible primitives including drag
  and drop with keyboard and screen-reader support and `onReorder` [A20]; (3) Radix (not assessed). Rich text: Tiptap
  3.35.2 (MIT) or a markdown-subset textarea.
- **Decision:**
  - **React Aria Components** for the admin primitives (dialogs, menus, listbox, combobox, grid list, toasts) and for
    reordering (GridList + `useDragAndDrop`/`onReorder`). **Explicit Move up / Move down buttons are the primary, tested
    control**, and drag is the enhancement (BA §9). Ordering logic is a pure, unit-tested `reorder(list, from, to)`.
    Admin chunks import components individually; the bundlephobia whole-entry size of 283.2 KB [A22] is a ceiling.
  - **Rich text:** a restricted JSON AST validated by Zod and rendered by our own renderer, which emits only known
    elements, never uses `dangerouslySetInnerHTML` (lint rule), and limits `href` to `https:`, `mailto:`, `tel:` and
    `https://wa.me/`. BA §8 is adopted in full. The editor is Tiptap 3 with a minimal extension set, in the admin chunk
    only, mapped to the AST. If Tiptap's measured admin chunk breaks the admin budget (ADR-0014), the fallback is a
    textarea with bold/italic/link buttons.
  - The public site uses native HTML (`<dialog>`, `<details>`, `popover`, buttons and links) and no UI library.
- **Divergence from BA:** BA picks dnd-kit classic. I prefer React Aria because dnd-kit has had no release for two years
  (BA §9 notes this), while React Aria is maintained, Apache-2.0, and covers drag-and-drop accessibility and every other
  admin primitive in one library [A20]. dnd-kit remains the fallback.
- **Consequences:** Admin styling uses CSS Modules over the tokens (ADR-0004). Admin accessibility is reviewed by
  creative-reviewer (admin rubric) and tested by QA; keyboard-only reordering is an ADMIN §7 acceptance test.
- **Licence / cost:** Apache-2.0 and MIT; $0.
- **Sources:** A1, A20, A22; BA §8, §9.
- **Amendment (S0-007, 2026-12-12).** Proposed in S0-005 §6.2 and §11.1; applied by S0-007. The decision and status are
  unchanged. This amendment makes the rich-text AST allowlist exact:
  - **Blocks:** paragraph, heading (**levels 2–3 only**), bulleted and numbered lists, **`quote`**.
  - **Inline:** `link` (href allowlist unchanged: `https:`, `mailto:`, `tel:`, `https://wa.me/`) and **`ilink`**, an internal
    link stored by entity id whose href is computed at build. Relative path strings are never stored.
  - **Marks:** `b` and `i` only.
  - Anything else is rejected by the Zod schema (tests in S2-005; editor mapping in S6-002).
  - Sources: S0-005 §6.2, §11.1; BA §8.
- **2026-12-12 — Builder concurrence on S0-007 amendment: CONCUR-WITH-CONDITIONS, conditions C-A-0010-1 … C-A-0010-5,
  see `docs/technical/S0-adr-concurrence.md`** (section "S0-007 amendments", ADR-0010). Added to S2-004, S2-005, S3-005,
  S6-002, S6-004.
- **Amendment note (P-07, 2026-12-12; from the builder concurrence, decision and status unchanged).**
  1. **`wa.me` URL parsing.** "`https://wa.me/`" is **not** a string prefix check (bypassable by
     `https://wa.me@evil.example/`, `https://wa.me.evil.example/`, backslash, userinfo, mixed-case and control-character
     tricks). Every href is parsed with `new URL()` and `protocol`, `hostname` and empty `username`/`password` are compared;
     `tel:` and `mailto:` use strict character sets; external links render `rel="noopener noreferrer"` with no stored
     `target` (C-A-0010-2).
  2. **AST limits.** The schema caps node count, depth and characters so a crafted document cannot exhaust the 10 ms
     Worker CPU during parse; measured locally (S2-005) and on a deployed Worker (S3-005) (C-A-0010-3).
  3. **Dangling `ilink`.** Publishing a document whose `ilink` target is not live is blocked with an error naming the link
     (S6-004); the renderer outputs a non-link `<span>` as a backstop (S2-005) (C-A-0010-4). The server Zod schema, not the
     editor, is the contract (C-A-0010-5).
  - Sources: `docs/technical/S0-adr-concurrence.md` "S0-007 amendments" ADR-0010 (internal review; no new external claim);
    RISK-REGISTER R-046.

## ADR-0011 — Testing stack and licences (unblocks S0-008(b))
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** QUALITY §3–§5, §7; principle 9. S0-008(b) approved the QA devDependencies "once licences are recorded in
  these ADRs". Playwright 1.66 browsers are already installed (Chromium, Firefox, WebKit; S0-008). BA §10.
- **Options** (only alternatives that were actually assessed are listed):
  1. Component-test DOM: jsdom 31.2.0 vs happy-dom 21.0.4 (both MIT [A23]; BA §10). jsdom is chosen as BA's default; happy-dom stays a drop-in fallback if jsdom proves slow or incompatible.
  2. Bundle-budget enforcement: `size-limit` 14.3.0 (MIT [A23]; BA §10) vs a ~40-line custom Node script. The custom script is chosen: no dependency and no per-package config (BA §10 preference).
  3. Browser coverage: full Playwright browsers (Chromium, Firefox, WebKit) vs a Chromium-only `channel: 'chrome'/'msedge'` fallback (BA §10; R-009). Full browsers are chosen; the fallback is unnecessary because S0-008(a) installed them.
  4. Lab performance profile: Lighthouse simulated mobile default vs the DevTools-throttling preset [A19]. The simulated default is chosen; the reasons are in ADR-0014.
  5. JSX accessibility lint plugin (raised by the builder concurrence, OBJECT on ADR-0011): (a) `eslint-plugin-jsx-a11y` 6.10.2, rejected because its peer `eslint ^3 … ^9` excludes ESLint 10, while `eslint-plugin-astro` 3.2.3 requires `eslint >=10.0.0`, so the set fails with ERESOLVE [A25]; (b) pin ESLint 9 and drop `eslint-plugin-astro` 3.2.3, rejected because it loses `.astro` linting; (c) `eslint-plugin-jsx-a11y-x` 0.2.1 (MIT, peer `eslint ^9.0.0 || ^10.0.0`), chosen. `eslint-plugin-astro` 3.2.3 lists it as an optional peer (`>=0.2.0`) alongside jsx-a11y [A25]. Rule parity with jsx-a11y is **unverified**; the builder confirms coverage on the React admin in the S2 scaffold (C-0011-1).

  Not assessed, so no comparison is claimed: Jest instead of Vitest, and Cypress instead of Playwright. Playwright, axe-core and Lighthouse are the candidates named in ARCHITECTURE-PRINCIPLES. Vitest is BA §10's pick and declares Node 26 support (ADR-0002). No requirement surfaced that would justify opening those comparisons.
- **Decision (all dev dependencies; registry A1, 2026-12-12):**

  | Layer | Package | Version | Licence | Notes |
  |---|---|---|---|---|
  | Unit/integration | vitest | 5.1.2 | MIT | Node ^22.12 \|\| ^24 \|\| >=26 |
  | Admin component tests | @testing-library/react + jsdom | 16.3.3 / 31.2.0 (BA §10) | MIT | admin only |
  | SQL/repository tests | @electric-sql/pglite | 0.6.3 | Apache-2.0 | in-process Postgres, no Docker; RLS fidelity unverified |
  | E2E, cross-browser, screenshots | @playwright/test | 1.66.0 | Apache-2.0 | matches the installed browser builds |
  | Accessibility | @axe-core/playwright, axe-core | 4.14.1 | **MPL-2.0** | file-level copyleft; used unmodified as dev tools, so no obligation on our code (BA §10); do not vendor or modify axe files |
  | Performance (lab) | lighthouse, @lhci/cli | 13.8.0 / 0.17.0 | Apache-2.0 | mobile preset; run against `astro build` + `wrangler dev`/preview, never `astro dev` |
  | Lint | eslint, typescript-eslint, eslint-plugin-astro, eslint-plugin-jsx-a11y-x | 10.17.0 / 8.75.0 / 3.2.3 / 0.2.1 | MIT | peer ranges checked pairwise [A25]: all accept ESLint 10. Install must exit without ERESOLVE and without `--legacy-peer-deps` (C-0002-3, C-0011-1) |
  | Budgets | custom `scripts/check-budgets.mjs` (gzip of built assets per route) | — | — | no dependency (BA §10 preference) |

  Independent QA tests live in `tests/qa/` (QA-owned). Builder tests live in `tests/unit`, `tests/integration` and beside
  the code. Lab metrics are labelled lab, and TBT is never reported as INP (QUALITY §3).
- **Agreement with BA:** the same tools as BA, except that the Next-specific run commands become Astro/wrangler and the
  JSX a11y lint plugin becomes `eslint-plugin-jsx-a11y-x` (builder concurrence OBJECT resolved; option 5).
- **Transitive licence note:** `kysely` 0.29.9 (MIT [A25]) arrives through better-auth and is on the allowlist (ADR-0002).
- **Consequences:** With these licences recorded, the S0-008(b) condition is met. Installation happens in the S2
  scaffold, because `package.json` must exist first. A Lighthouse temp-dir cleanup problem on Windows is **unverified**
  (BA §10), so the QA harness tolerates cleanup failures.
- **Licence / cost:** MIT / Apache-2.0 / MPL-2.0; $0. Lighthouse mobile reference profile: simulated Slow 4G, 150 ms RTT,
  1,638.4 Kbps, 4x CPU [A19].
- **Sources:** A1, A19, A23, A25; BA §10; builder concurrence `docs/technical/S0-adr-concurrence.md` (ADR-0011 OBJECT, V8).
- **Superseded in part by ADR-0018 (2026-12-18):** "`wrangler dev`/preview" in the Lighthouse row and "Astro/wrangler" in
  the BA agreement line now read `astro preview` (workerd, @astrojs/cloudflare 15) or a local compressing static server over
  the build output (C-0011-2 unchanged: compressed responses only). The tool choices and licences are unchanged.

## ADR-0012 — Repository layout: single Astro project, no monorepo
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** ARCHITECTURE-PRINCIPLES "Repository layout conventions (to be confirmed by ADR)"; BA §11; ADR-0003.
- **Options:**
  1. A single Astro project with npm and no workspaces.
  2. A monorepo with pnpm/npm workspaces, splitting the public site, admin and shared registry into packages. BA rejects this in its §0 summary ("pnpm workspaces (unnecessary)") and in §11 ("no monorepo (one deployable, one lockfile)").

  Option 2 is rejected for four reasons: ADR-0003 deploys one Worker; pnpm and corepack are not installed (S0-001); the shared registry and schemas are reachable through path imports inside one project; and workspaces add configuration without removing any risk. Option 1 is chosen.
- **Decision:** one deployable and one lockfile, using npm without workspaces:
  ```
  astro.config.mjs  wrangler.jsonc  tsconfig.json  package.json  package-lock.json  .env.example (names only)
  public/                  files served as-is without build processing (favicon, robots fallback, processed seed media output)
  src/
    pages/                 Astro routes: index, work/, projects/[slug], films/, about, services, contact, legal/
      studio/              prerendered admin shell (client:only React app); studio/preview/[...] (on-demand, auth, no-store)
      api/                 on-demand endpoints: inquiry, auth, media (sign/finalize), video (mux upload), content, publish
      media/[...key].ts    R2 proxy (until a custom domain exists, ADR-0007)
    layouts/  components/  Astro, no client JS by default
    sections/              registry: definitions/ (Zod), renderers/ (.astro), upcasters/, index.ts
    content/               static seed content (validated by the same schemas)
    studio/                React admin app (never imported by public pages)
    lib/                   data/ (repository interfaces; adapters: static, neon), media/, video/, auth/, security/,
                           richtext/, email/, analytics/
    motion/                lazy chunk: tier-controller.ts (pure), scene/, shaders/*.glsl, gpu-registry.ts
    scripts-client/        small public enhancements (contact sheet, gallery viewer, tier bootstrap, conversion beacons)
    styles/                tokens.css (generated), layers
  db/migrations/           plain SQL, including roles and RLS policies
  scripts/                 existing validators + build-tokens.mjs, check-budgets.mjs, process-seed-media.mjs
  tests/unit  tests/integration (builder)   tests/qa (QA-owned)
  design/  evidence/  planning/  docs/technical/  .studio/   (unchanged)
  ```
  Import boundaries are enforced by lint (`no-restricted-imports`) and the budget script. Public pages, `src/components`
  and `src/sections` must not import `src/studio` or `src/motion` (except through the lazy loader). Client scripts must
  not import `zod` at runtime, `better-auth`, `@neondatabase/serverless` or any other server-only module. Astro reserves and requires only src/pages/; src/components, src/layouts and src/styles are conventions, and public/ holds files not processed by the build [A24].
- **Divergence from BA:** BA §11's layout was Next-specific (`app/` route groups, `supabase/migrations/`). It is renamed to
  Astro conventions and `db/migrations/` (provider-neutral). The rules themselves (single app, import boundaries,
  `.env.example` with names only) are BA's.
- **Consequences:** The owned paths in CLAUDE.md and the agent definitions (`src/`, `tests/`) stay valid. Root config
  files are builder-owned.
- **Licence / cost:** n/a.
- **Sources:** A24 (Astro project structure, accessed 2026-12-12); BA §0, §11; ARCHITECTURE-PRINCIPLES layout section; S0-001 (pnpm/corepack absent).
- **Superseded in part by ADR-0018 (2026-12-18):** the root file `wrangler.jsonc` in the layout above is replaced by
  `cloudflare.config.ts`; build output is `.cloudflare/output/v1/` (git-ignored), not `dist/`. One project, one lockfile and
  the `src/` layout are unchanged.

## ADR-0013 — Development workflow: Docker NOT required; ffmpeg NOT required (R-010, R-011)
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** There is no Docker and no WSL distribution (R-010), and no system ffmpeg (R-011) on the machine (S0-001).
  S0-003 §8 found that neither is needed for the recommended set. BA §5.1 (Docker only needed for local Supabase), §6.2.
- **Options:**
  - Local database and tests (BA §5.1 consequence 4):
    - (a) Docker Desktop with a local Supabase/Postgres stack. Rejected: a system install needing user consent (R-010), and Supabase is no longer the provider (UD-002).
    - (b) A hosted dev database, now a Neon dev branch [S16]. Chosen from S5; needs UA-4.
    - (c) PGlite 0.6.3 in-process (Apache-2.0 [A1]). Chosen for migration and repository tests; RLS fidelity unverified.
    - (d) Defer the database until S5 using the static adapter. Chosen for S2–S4.
  - Video processing (BA §6.2):
    - (e) `ffmpeg-static` 5.3.0. Rejected: GPL-3.0-or-later.
    - (f) `@ffmpeg-installer/ffmpeg` 1.1.0. Rejected: LGPL-2.1 but last published 2022 (stale).
    - (g) `@ffmpeg/ffmpeg` 0.12.15 (WASM). Rejected: slow and memory-heavy, and the core codec licence is unverified.
    - (h) A user-approved system ffmpeg install (R-011). Rejected as unnecessary.
    - (i) Hosted encoding by Mux (UD-002 I4; [A14][A17]). Chosen.
- **Decision:**
  - **Docker is not required.** Local dev is `astro dev` (Vite), with Cloudflare bindings emulated locally by the
    adapter and the workerd tooling from npm (`wrangler` 4.173.1, MIT OR Apache-2.0). Whether this version emulates R2/KV
    locally without an account is **unverified**; the S2 scaffold confirms it. S2–S4 also have a static-adapter path that
    needs no bindings at all. Database: S2–S4 need none (static adapter, ADR-0006). SQL tests use PGlite in-process. From
    S5 on, development uses a Neon dev **branch**, which requires the UA-4 account approval (planned by S0-007).
  - **ffmpeg is not required.** Video encoding, renditions and posters come from Mux (ADR-0009). Image renditions come
    from sharp (seed assets, local) and the Cloudflare Images binding (ingest) (ADR-0008). Playwright bundles its own
    ffmpeg (`ffmpeg-1013`, installed with the browsers under S0-008 consent) for its video recording only; the
    application does not depend on it.
  - **Scripts are Node (`.mjs`), not bash**, because of Windows and `.gitattributes` `eol=lf` (BA §1 finding 4).
  - **Workflow:** feature branches/worktrees per lane (CLAUDE.md), local commits only. Before every BUILD HANDOFF the
    builder runs `npm run lint`, `npm run check` (astro check / tsc), `npm test`, `npm run build` and `npm run budgets`.
    QA runs Playwright, axe and Lighthouse against a production build of a commit hash.
- **Consequence for AC5:** neither Docker nor ffmpeg is required, so **no user-approval install task is added**. S0-006
  can close R-010 and R-011 by citing this ADR (planner recommendation; the status change belongs to S0-006). The account
  tasks (Neon UA-4, Mux UA-6, Cloudflare UA-1/UA-2/UA-7) and deployments (UA-8/UA-9) remain for S0-007 to create.
- **Licence / cost:** wrangler is MIT OR Apache-2.0; $0.
- **Sources:** A1, A4, A14, A17, S16; S0-003 §8; BA §1, §5.1, §6.2.
- **Superseded in part by ADR-0018 (2026-12-18):** "the workerd tooling from npm (`wrangler` 4.173.1)" and "wrangler is MIT OR
  Apache-2.0" now read: workerd via `@astrojs/cloudflare` 15 / `@cloudflare/vite-plugin`, configured by `cloudflare.config.ts`
  with the `cf` 1.1.0 CLI (MIT OR Apache-2.0). C-0013-1 now reads "`astro dev`, `astro build` and `astro preview`". Docker
  and ffmpeg remain not required; the bindings-emulation question (R2/KV without an account) stays unverified and is not
  needed in S2 (no bindings, ADR-0018). Cost unchanged ($0).

## ADR-0014 — Performance budgets (initial; mobile-first, UD-001)
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** QUALITY §3 leaves the initial-route JS budget to this ADR. MOTION-STANDARDS §3 gives the motion budgets,
  which are inherited unchanged. UD-001 makes a mid/low-end Android phone on Indian 4G the reference. The reference lab
  profile is the Lighthouse mobile default: simulated Slow 4G, 150 ms RTT, 1,638.4 Kbps (≈ 205 KB/s) and 4x CPU slowdown
  [A19]. BA §12 proposed 170 KB of JS for a Next.js baseline. ADR-0003 removes that baseline, so this ADR sets a tighter
  budget. It is stricter than BA, and nothing is lowered.
- **Options:**
  - Budget set:
    - (1) BA §12's proposal: initial-route JS ≤ 170 KB gzip (hard fail > 190 KB), home page ≤ 1.0 MB, hero ≤ 120 KB, poster ≤ 100 KB, photo upload ≤ 25 MB. Rejected as the binding set. It was sized around a Next.js baseline of about 100–110 KB (BA §2.1, unverified), which ADR-0003 removes, and the feasibility check below shows it costs about 0.5 s more transfer on the reference profile, against UD-001.
    - (2) The tighter set in the table below. Chosen. Tightening is allowed; loosening needs a user decision (QUALITY-STANDARDS preamble).
  - Reference lab profile [A19]:
    - (a) Lighthouse simulated mobile default: "Slow 4G", 150 ms RTT, 1,638.4 Kbps, 4x CPU. Chosen: it is the default of the tool QA runs and the mobile preset BA §12 also names.
    - (b) Lighthouse DevTools-throttling preset: 562.5 ms HTTP RTT, 1,474.56 Kbps down, 4x CPU. Not the gate profile; QA may run it as an extra harsher diagnostic, labelled as such.
- **Decision.** All sizes are compressed transfer size (gzip for JS/CSS/HTML; encoded bytes for images and fonts),
  measured on the production build by `scripts/check-budgets.mjs` (which fails the build) and independently by QA with
  Lighthouse:

  | Budget | Number | Notes |
  |---|---|---|
  | **Initial-route JS, every public page** | **≤ 60 KB gzip** in total (first-party + third-party executed before or at `load`) | Includes the Cloudflare Web Analytics beacon (size **unverified**, to be measured) and the conversion counters. Excludes the lazy motion, video and Turnstile chunks. The build fails above 60 KB |
  | Initial-route CSS | ≤ 30 KB gzip | as BA §12 |
  | HTML document | ≤ 40 KB gzip | prerendered |
  | Web fonts | ≤ 2 families, ≤ 80 KB woff2 total on the initial route, 1 preload ≤ 30 KB, self-hosted, subsetted, `font-display: swap` | |
  | Third-party JS before interaction | 0 KB, except the analytics beacon (inside the 60 KB) | Turnstile loads on first form focus; YouTube only on tap |
  | Motion chunk, Tier 1/2 | ≤ 250 KB gzip, lazy after FCP + idle, never on the critical path | MOTION-STANDARDS §3 (inherited) |
  | Motion chunk, Tier 3 | ≤ 30 KB gzip | inherited |
  | Motion JS, Tier 4 | 0 KB | inherited |
  | 3D textures (transfer) | Tier 1 ≤ 800 KB, Tier 2 ≤ 300 KB, Tier 3 ≤ 100 KB | initial values; the S1 motion ADR may refine them but not loosen them without a user decision |
  | Video player JS | 0 KB on iOS/Safari (native HLS) and for MP4 playback. hls.js enhancement ≤ 180 KB gzip, desktop Tier 1 only, after tap | [A22] whole-entry 178.7 KB; measure the light build |
  | **LCP hero image** | **mobile ≤ 100 KB** (AVIF, 828 w); desktop ≤ 200 KB (1920 w) | `fetchpriority="high"`, preloaded, explicit dimensions |
  | Gallery/grid thumbnail | ≤ 40 KB at 640 w (AVIF) | lazy below the fold |
  | Full-view image (viewer) | mobile ≤ 180 KB at 1080 w; desktop ≤ 400 KB at 1920 w | |
  | OG image | ≤ 300 KB, JPEG 1200×630 | not loaded by the page |
  | Video poster | mobile ≤ 80 KB (828 w); desktop ≤ 150 KB (1920 w) | may be the LCP element; the video never is |
  | Video bytes before interaction | **0 bytes** for films (tap to play). Ambient muted loops: never on Tier 3/4, with Save-Data, or when `effectiveType` is below 4g. On mobile, Tier 2 only, ≤ 480p MP4 and ≤ 1.5 MB per loop, after `load` and only in the viewport. On desktop, Tier 1, ≤ 720p | |
  | **Page weight at load, home (mobile, no scroll or interaction)** | **≤ 700 KB** | other public templates ≤ 900 KB; the motion chunk and textures count against their own budgets |
  | Admin (`/studio`) initial JS | ≤ 350 KB gzip; Tiptap and drag-and-drop split per screen | not a Lighthouse gate, but it must stay usable on mobile |
  | Upload limits (admin) | photo ≤ 20 MB and ≤ 80 MP (JPEG/PNG/WebP/AVIF); video through Mux direct upload ≤ 4 GB per file (owner guidance; Mux maximum **unverified**); ≤ 10 Mux assets | ADR-0008, ADR-0009 |
  | CLS | ≤ 0.1 (QUALITY §3) via explicit dimensions and reserved space for fonts and embeds | |
  | Frame time, draw calls, texture memory | MOTION-STANDARDS §3, per tier | measured via `__ubPerf` (ADR-0005) |

  **Feasibility check (planner arithmetic, mobile reference profile):** the critical bytes for LCP are about HTML 20 +
  CSS 30 + one font 30 + hero 100 + JS 60 = 240 KB. At 205 KB/s that is about 1.2 s, plus about 4 round trips × 150 ms =
  0.6 s, so about 1.8 s against the 2.5 s LCP target. That leaves about 0.7 s for CPU work (4x throttled) and server time.
  A Next.js-sized 170 KB JS baseline would add about 0.5 s of transfer plus parse and execute time on a 4x-throttled CPU,
  which is why this budget is tighter than BA §12.
- **Consequences:** Budgets are architecture (principle 4). A task that exceeds them has a defect; that is not a reason
  to re-plan the budget. Raising any number requires a user decision recorded as an ADR. Later ADRs may tighten numbers.
- **Divergence from BA:** JS 60 KB (BA: 170 KB, framework-driven), home page weight 700 KB (BA: 1.0 MB), hero 100 KB
  (BA: 120 KB), poster 80 KB (BA: 100 KB), photo cap 20 MB (BA: 25 MB; binding limit). All are stricter, for UD-001.
- **Licence / cost:** n/a.
- **Sources:** A19, A22; QUALITY-STANDARDS §3; MOTION-STANDARDS §3; BA §12.
- **Amendment (S1-009, 2026-12-18):** ADR-0017 binds the per-tier motion budgets (part A, all at or below the rows
  above), the strict reading of the "3D textures (transfer)" row for every motion feature (part B), and counts the
  ≤ 1.8 KB of initial-route motion code inside the 60 KB budget (part C). No number in this ADR changed.

## ADR-0015 — Threat model summary and security controls (admin, uploads, public inquiry endpoint)
- **Status:** accepted · **Date:** 2026-12-12
- **Context:** QUALITY §6; ADMIN §5; principle 5; BA §13, adopted and re-mapped to the UD-002 stack. Assets: owner
  credentials and sessions, the integrity of published content, media (originals private), inquiry PII (name, phone,
  email, message), and secrets (Neon URLs, R2 keys, Mux tokens, Resend key, Turnstile secret, auth secret). Actors:
  anonymous visitors and bots, a compromised admin session, a network attacker, a compromised dependency.
- **Options:**
  - Rate limiting (BA §13.3): an in-memory limiter, rejected because it does not work on serverless/Workers; `@upstash/ratelimit` 2.2.4 (MIT), rejected because Upstash free terms are unverified and it adds a vendor; a Postgres counter table, chosen.
  - Spam protection (S0-003 §6): Turnstile, chosen (UD-002); hCaptcha Basic as fallback; reCAPTCHA, rejected (10k/month quota, extra Google account) [S51][S52][S53].
  - Public-page CSP (BA §2.2): nonce CSP, rejected because it forces dynamic rendering; `unsafe-inline`, rejected by default; hash-based CSP, chosen [A21].
  - Rich content: stored HTML plus a sanitiser (BA §8: `sanitize-html` or DOMPurify), rejected in favour of a restricted JSON AST.
- **Decision — controls:**

  | Surface | Threat | Control |
  |---|---|---|
  | Admin | Credential stuffing / brute force | Better Auth rate limiting (configuration to verify), strong hash that is never weakened (ADR-0006), **mandatory TOTP**, backup codes, generic errors, no public sign-up |
  | Admin | Session theft / fixation / CSRF | `HttpOnly; Secure; SameSite=Lax` cookies; rotation on login; sign-out revokes; Origin/Host check on every mutating `/api/**`; no state change via GET; re-authentication for destructive actions |
  | Admin | Missing authorization / IDOR | Server-side session and role check on every endpoint (deny by default); RLS roles (ADR-0006) as the second layer; tests call every mutation unauthenticated and as a non-admin and expect 401/403 |
  | Admin | Secret leakage | Secrets only as Worker secrets or in `.env` (git-ignored); `.env.example` lists names only; server-only modules lint-guarded from client graphs; never `PUBLIC_*` |
  | Admin | Stored XSS via content | Data-only sections, enum-only visual settings, restricted rich-text AST, no `dangerouslySetInnerHTML` or `set:html` with content, CSP |
  | Admin | Draft leakage / caching | Builds read published snapshots only; preview is on-demand, auth-gated, `Cache-Control: private, no-store`, `noindex`; test: an anonymous request for a draft URL returns 404 with no shared-cache header |
  | Admin | Audit tampering | Append-only `audit_log` (INSERT-only policy) for publish, restore and delete |
  | Uploads | Polyglot / script-bearing files | Magic-byte allowlist (JPEG/PNG/WebP/AVIF; MP4/MOV only via Mux); no SVG; renditions always re-encoded; originals private and never served as uploaded |
  | Uploads | Pixel flood / oversized files | ≤ 20 MB and ≤ 80 MP checked at finalize (`HEAD` + binding `.info()`); signed URL expiry ≤ 15 min; per-session concurrency and daily quota |
  | Uploads | Path / name tricks | Server-generated UUID keys; filenames stored as escaped text only |
  | Uploads | Cost exhaustion | Signed URLs only for authenticated admins; R2 usage alert (UA-2); Images quota shown in the admin; Mux 10-asset counter |
  | Uploads | Privacy (EXIF GPS) | GPS/EXIF stripped from public renditions (QA fixture test) |
  | Inquiry endpoint | Bots / spam | Honeypot + minimum fill time + **Turnstile** server-side `siteverify`. The token check fails closed while the page stays usable through WhatsApp/tel/mailto |
  | Inquiry endpoint | Flooding / rate-limit evasion | Postgres counter table (hashed `CF-Connecting-IP` + time window, INSERT/UPSERT via the `ub_inquiry` role) with per-IP and global limits; payload ≤ 8 KB; Zod `strictObject` with length caps |
  | Inquiry endpoint | Header / email injection | CR/LF stripped; Resend API with a templated plain-text body; recipient fixed to the owner; user input never in `From` |
  | Inquiry endpoint | PII exposure | INSERT-only role, reads by admins only, minimum fields, privacy notice (owner-reviewed placeholder, D8), retention per owner policy (DPDP implications **unverified**; S0-006 risk) |
  | Inquiry endpoint | Data loss | **Store first, then notify**; an email failure is logged and visible in the admin inbox (S0-003 §5) |
  | Inquiry endpoint | Errors / DB cold start or outage | Generic message plus WhatsApp/tel/mailto alternatives, which have no DB dependency; details only in server logs, with PII redacted |
  | All | Transport / framing / sniffing | HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation denied). **Framing:** CSP `frame-ancestors 'none'` (plus `X-Frame-Options: DENY`) on every route, including public pages, the `/studio` shell and `/api/**`, **except `/studio/preview/**`**. That route gets `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN` so the `/studio` editor can show the draft in a same-origin iframe; it stays auth-gated, `Cache-Control: private, no-store` and `noindex`. **Header delivery:** Cloudflare `_headers` (in the static asset directory) applies only to static-asset responses and "not … to responses generated by your Worker code" [A26]. Prerendered public pages and the `/studio` shell get headers from `_headers`; `/api/**`, `/studio/preview/**` and `/media/**` (Worker responses) must set every header in code. Both paths draw on one shared header table and are tested (C-0015-1, C-0015-2) |
  | All | Script injection | **CSP.** Public pages: hash-based CSP via Astro's built-in CSP in a `<meta>` tag [A21] (current Astro 7 config key **unverified**, S2 spike), with `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`. `frame-ancestors` must be sent as a **header** (it is not valid in `<meta>`), via Workers static-asset headers or the Worker (mechanism **unverified**, S2 spike). `/studio/**` and `/api/**` get a strict CSP header from the Worker. No `unsafe-inline` for scripts unless the spike proves hashes unworkable, and that fallback needs a recorded ADR |
  | Supply chain | Compromised dependency | Lockfile committed, minimal dependencies, `npm audit` in CI, pinned versions, licence allowlist (ADR-0002) |

- **Divergence from BA:** BA §13's controls are adopted. Its Supabase-specific items (service-role key, `getUser()`, anon
  policies, Supabase Storage signed URLs) are replaced by Better Auth sessions, Postgres roles, R2 presigned URLs and Mux
  direct uploads. BA's Next CSP trade-off (BA §2.2, §15 Q8) is resolved differently: static Astro pages can use hash-based
  CSP without forcing dynamic rendering, so `unsafe-inline` is not accepted by default.
- **Consequences:** Security tests are required in S2 (headers, CSP, inquiry endpoint), S5 (auth, uploads, authorization
  matrix) and S8 (full review); S0-007 plans them.
- **Licence / cost:** Turnstile Free (unlimited [S51]) and Resend Free (100/day [S46]); $0. Resend needs a verified
  sending domain, and the owner has none (UD-002 I5). Until then, notification email is limited or unavailable (exact
  behaviour **unverified**), and the admin inbox is the source of truth.
- **Sources:** A10, A11, A13, A21, A26; S46, S51; BA §2.2, §13; builder concurrence `docs/technical/S0-adr-concurrence.md` (ADR-0015 OBJECT item 1, V2).

---

### Builder concurrence (2026-12-12)
- `docs/technical/S0-adr-concurrence.md` (fullstack-builder) gives these verdicts:
  - CONCUR: ADR-0004, ADR-0012.
  - CONCUR-WITH-CONDITIONS: ADR-0002, 0003, 0005, 0006, 0007, 0008, 0009, 0010, 0013, 0014.
  - OBJECT: ADR-0011 (lint row) and ADR-0015 (framing row). Both are resolved above: `eslint-plugin-jsx-a11y-x` 0.2.1 [A25], and the `/studio/preview/**` framing exception with Worker-set headers [A26].
- The builder withdraws Next.js 16, dnd-kit and the 170 KB budget.
- The builder's conditions C-xxxx-n are **not** acceptance criteria of S0-004. S0-007 lifts them into backlog acceptance criteria and spikes, and S0-006 lifts the related risks. This section only records them.

### Conformance check: ADR-0002 … ADR-0015 vs `docs/ARCHITECTURE-PRINCIPLES.md`

| # | Principle | Conforms? | Evidence |
|---|---|---|---|
| 1 | Simplest architecture; each technology has a reason, licence, maintenance and cost check | Yes | ADR-0002 table (licence, engines, last publish); no ORM, no Tailwind, no R3F, no Docker; every ADR has Licence / cost |
| 2 | Content contracts first; seed and CMS content share schemas | Yes | ADR-0006 (Zod registry, static adapter, published snapshots); ADR-0003 (one renderer per section for public and preview); details in S0-005 |
| 3 | Server-rendered, progressively enhanced; HTML without WebGL/JS | Yes | ADR-0003 prerendered Astro pages with no framework JS; ADR-0005 3D lazy after FCP; ADR-0009 poster-first |
| 4 | Performance budgets are architecture; image pipeline; poster-first video | Yes | ADR-0008, ADR-0009, ADR-0014 (numbers, build-failing script) |
| 5 | Security by default (least privilege, server authz, RLS, validation, env secrets) | Yes | ADR-0006 roles/RLS/authz chain; ADR-0007 presigned scope; ADR-0015 |
| 6 | Free-tier commercial-use infra cited; no spend, accounts or deploy without the user | Yes | UD-002 set only; sources S1–S63, A6–A9, A14; accounts and deploys left to S0-007 user tasks; Workers Paid only via user decision (ADR-0006 c) |
| 7 | Portable (standard Postgres, S3 semantics, framework features over vendor features) | Yes, with recorded concentration | Plain SQL migrations, S3 presigned URLs, MIT framework; Cloudflare concentration accepted and recorded (ADR-0003) |
| 8 | Observable; helpful errors that do not leak internals | Yes | ADR-0015 error rows; ADR-0008 visible ingest states; ADR-0003 publish status |
| 9 | Testable; pure logic separated; QA tests in `tests/qa/` | Yes | ADR-0005 pure TierController; ADR-0010 pure reorder; ADR-0011; ADR-0012 |
| 10 | Incremental; runnable increment per sprint | Yes | ADR-0006 static adapter in S2–S4, Neon from S5; ADR-0003 fallback changes only the adapter |
| 11 | Accessible by construction | Yes | Native HTML public UI (ADR-0010); React Aria admin with keyboard drag-and-drop and move buttons; axe + Lighthouse accessibility (ADR-0011) |
| — | Candidate stack list ("not yet decided") | Deviations allowed (the list is candidates only) | Next.js → Astro (ADR-0003); Supabase → Neon/Better Auth/R2 (UD-002); R3F → raw Three (ADR-0005); dnd-kit → React Aria (ADR-0010); Tailwind → none (ADR-0004) |
| — | Layout conventions ("to be confirmed by ADR") | Confirmed | ADR-0012, with additions (`db/migrations/`, root configs) |

### S0-004 acceptance criterion → evidence map

| Criterion | Evidence |
|---|---|
| Context, options, decision, consequences, licence and cost, with source URLs and access dates | Every ADR from 0002 to 0015 has these headings; source table A1–A22 (accessed 2026-12-12) plus the S-ids from S0-003 §11; unverified items are marked |
| Builder assessment referenced in each technical ADR; disagreements explained | "BA §n" in every ADR; "Divergence from BA" paragraphs in ADR-0003, 0004, 0006, 0007, 0008, 0009, 0010, 0012, 0014 and 0015; agreement stated in 0005 and 0011 |
| No conflict with ARCHITECTURE-PRINCIPLES | Conformance table above |
| Initial-route JS budget and image/video budgets stated as numbers | ADR-0014 (JS ≤ 60 KB gzip; mobile hero ≤ 100 KB; mobile poster ≤ 80 KB; 0 video bytes before interaction; and the rest of the table) |
| Development workflow ADR states the Docker/ffmpeg requirement, with a user task if required | ADR-0013: neither is required, so no install task is needed; R-010 and R-011 cross-referenced |
| Node v26 support checked for selected dependencies (R-012) | ADR-0002 table (registry `engines.node`, 2026-12-12) + [A2] |

---

# S0-007 — Backlog planning decisions and ADR amendment index (2026-12-12)

- **Task:** S0-007 · **Author:** product-planner · **Repository state at writing:** `5aa6b70`.

### ADR amendments applied by S0-007
Each one is a dated "Amendment (S0-007, 2026-12-12)" note inside its ADR. Nothing was rewritten silently, and no status
changed.

| ADR | Amendment | Origin | Implementing tasks |
|---|---|---|---|
| ADR-0003 | `/studio/preview/media/**` added to the on-demand routes; slug redirects via `_redirects` [A28]; Workers Builds Git prerequisite becomes user task S5-002 | S0-005 §11.1; R-021 | S4-011, S5-002, S6-003, S6-004 |
| ADR-0006 | Fourth role `ub_auth` (only reader of `account.password` / `twoFactor`); Better Auth brings Kysely; `ub_inquiry` only via SECURITY DEFINER functions [A27]; `ub_build` reads exactly 3 tables; `owner`/`editor` admin roles | S0-006 R-025; S0-005 §3.15, §7.1, §11.1 | S4-009, S5-004, S5-005 |
| ADR-0007 | Live-set `/media/<assetId>/<hash16>/<file>` proxy; authenticated preview media route | S0-005 §11.1 | S6-003, S6-005 |
| ADR-0008 | Content-hash rendition keys; `favicon` profile (4 PNG); raster-only logos through the CMS | S0-005 §11.1 | S5-007, S7-002 |
| ADR-0009 | ≤ 10 Mux assets with ≤ 2 ambient loops; captions as Mux text tracks | S0-005 §11.1; C-0009-2 | S3-007, S3-012, S5-008 |
| ADR-0010 | Rich-text AST: h2–h3, lists, `quote`, `link`, `ilink`; marks `b`, `i` | S0-005 §6.2, §11.1 | S2-005, S6-002 |

The orchestrator should relay the ADR-0006, ADR-0007 and ADR-0008 amendments to fullstack-builder before S4-009 and S5-004.
An objection backed by evidence re-opens the ADR.

### PD-001 — Dual-track design (accepted, reversible)
- **Context:** Under the S0 roadmap each sprint designed and then built its own pages, so builders would wait on creative
  approval every sprint. The design → build contract (HANDOFF-CONTRACTS) requires an APPROVED spec before build.
- **Decision:** Designers work one sprint ahead. S2 contains the S3 page designs (S2-014, S2-015), S3 the S4 designs
  (S3-013), S4 the S5 admin designs (S4-013), S5 the S6 builder designs (S5-011), and S6 the S7 designs (S6-007). S1 stays
  the creative-direction sprint.
- **Consequences:** Every build task depends on a design task from the previous sprint. A design rejection that runs past
  4 attempts blocks only the next sprint's builds, which can then be re-planned.

### PD-002 — Platform spikes in S3, after the first runnable increment (accepted, reversible)
- **Context:** ADR-0003/0006/0008/0009 are provisional on measurements that need accounts and a deployment (UA-1, UA-4,
  UA-6, UA-8). The S2 homepage needs none of them, because it uses the static adapter and local preview.
- **Decision:** The hosting, auth-CPU and video spikes (S3-005, S3-006, S3-007) and their user approvals (S3-001…S3-004)
  run in S3. They sit in a builder lane parallel to the portfolio build and must finish before S4-009 (the first Worker
  data route) and S5 (admin).
- **Consequences:** If the user declines an approval, the spikes report "not measured", the ADRs stay provisional and a
  user decision is raised before S5 (R-015, R-020). This does not block the S2 or S3 increments.

### PD-003 — Motion chunk budget gated in S2, pre-signalled in S1 (accepted)
- **Context:** The builder condition C-0005-1 asks for an "S1 spike" measured by "the budget script on real build output".
  That script exists only once the S2 scaffold exists (C-0014-1), and builders cannot write in `design/` (guard-paths).
- **Decision:** S1-006 records prototype measurements (labelled prototype, emulation) as a pre-signal. The gating
  measurement is S2-009, which runs before the signature scene build (S2-012). A miss sends the work back to
  motion-designer and the builder to reduce scope; the budget is never raised (ADR-0005 re-open trigger).

### PD-004 — User-approval tasks always complete with a recorded decision (accepted)
- Every `user` task finishes when the decision (approved, declined or deferred) is recorded, and each names its fallback.
  Dependent tasks list the approval task as a dependency and branch on its outcome, so no task starts on an assumed
  approval and a decline does not stall a sprint without a plan. S8-009 (production deployment) is the only
  non-mandatory task: S8 can close with a release candidate even if deployment is declined.

### PD-005 — S1 prototypes run with Node only; review screenshots belong to the reviewer (accepted, reversible; S0 retrospective, 2026-12-12)
- **Context:** S1 prototypes (S1-002, S1-006, S1-008) must run offline and be screenshotted with Playwright, but S1 has no
  `package.json` and no installs (S1 plan §1). Chromium refuses ES-module scripts loaded from `file://` (opaque origin),
  and Python is not installed (S0-001 audit §1), so `python -m http.server` is not available. Designers cannot write to
  `evidence/` (guard-paths roles), and review evidence should be captured independently of the author.
- **Options:** (a) require `npx serve`/`http-server` (a network download of an unvetted tool per run); (b) classic
  scripts only (three.js no longer ships a UMD build, so this forces an old version); (c) a dependency-free Node static
  server shipped in the prototype folder plus vendored single-file libraries; (d) postpone runnable prototypes to S2.
- **Decision:** (c). Each prototype that needs HTTP ships a small `serve.mjs` using only `node:http`/`node:fs`, bound to
  `127.0.0.1`, documented in its README. Third-party libraries are vendored as single files with version, source URL and
  licence recorded in the README (three: MIT; GSAP per ADR-0005/R-007). Review-evidence screenshots are captured by
  creative-reviewer into `evidence/screenshots/<task-id>/` with
  `npx -y playwright@1.66 screenshot --viewport-size="<w>,<h>" <url> <file>` (same Playwright version as the browsers
  installed under S0-008). Designer working captures stay inside `design/prototypes/<prototype>/screenshots/`.
- **Consequences:** No project manifest or install in S1; prototypes stay self-contained. Vendored files are prototype
  assets only and never enter `src/` (S2-001 installs production dependencies through `package.json`). Reversible: S2
  replaces prototype serving with the Astro dev server.
- **Sources:** S0-001 audit (`planning/sprints/S0-environment-audit.md` §1, Python not installed); guard-paths role table
  (`scripts/hooks/guard-paths.mjs`); `npx -y playwright@1.66 screenshot --help` run by the planner 2026-12-12 (shows `--viewport-size <size>`, `-b,
  --browser`, `--wait-for-timeout`, `--full-page`; no reduced-motion flag, so Tier 4 / reduced-motion captures need a
  URL parameter in the prototype, e.g. `?tier=4&reduced=1`); https://playwright.dev/docs/test-cli (states the current
  CLI is listed by `npx playwright --help`; accessed 2026-12-12);
  https://html.spec.whatwg.org/multipage/webappapis.html#fetch-a-single-module-script (module scripts are fetched with
  CORS; accessed 2026-12-12). Applied to S1-002, S1-006, S1-008 in `planning/tasks.json`.
- **Amendment (2026-12-18, DEF-S1-006-06):** the capture command is pinned to an exact version:
  `npx -y playwright@1.66.0 screenshot ...`. The range form `playwright@1.66` now resolves to 1.66.1, whose Chromium
  build (1260) is not installed (S0-008 installed 1259), so it fails with "Executable doesn't exist" (REV-S1-006-01
  environment note). Applied to the `required_tests` text of S1-002, S1-006, S1-008 and the new S2-018 and S2-019 in
  `planning/tasks.json`; the S0-008 evidence record is unchanged (it is history). Installing 1.66.1 browsers would need a
  user approval (S0-008 precedent), so the exact pin is the reversible fix.

---

# S1-004 — Creative direction ADR

## ADR-0016 — Visual direction D1 "Salon" and signature motion concept C "The Easel"
- **Status:** accepted (2026-12-17). Reversible: a later ADR may supersede it, for example if S1-005/S1-007/S1-008
  cannot pass their creative gates on this basis within 4 attempts, or the owner changes UD-003.
- **Date:** 2026-12-17 · Recorded by product-planner under S1-004 (attempt 1).
- **Context:** S1-005 (motion specification) and S1-007 (tokens and components) need one binding visual direction and one
  signature motion concept. Both S1 creative gates have passed:
  | Gate | Record | Verdict | Score | artifact_version | Spec |
  |---|---|---|---|---|---|
  | S1-002 visual directions (G-09, attempt 1) | `evidence/reviews/REV-S1-002-01.json` (+ `.md`) | APPROVED | **90.0** (72 / 80), 0 critical, 0 high, 2 medium, 7 low | `cf6d43a` | `design/ui/directions/D1/README.md`; recommendation `design/ui/directions/README.md` §4 |
  | S1-003 motion concepts (attempt 3) | `evidence/reviews/REV-S1-003-03.json` (+ `.md`) | APPROVED | **94.1** (80 / 85), 0 critical, 0 high, 3 low | `8ed9a9e` | `design/motion/concepts.md` §4 (Concept C) and §6.2 (recommendation) |
  Owner input: **UD-003** (this file, 2026-12-17) records that the owner prefers D1 "Salon".
- **Options:**
  - *Visual direction:*
    1. **D1 "Salon"** (warm wall `#F2EEE6`, ink, sindoor vermilion `#A3241A` for action; matted prints, rooms, wall
       labels). Trade-off: calmer and less dramatic for films and night events than D2. **Chosen.**
    2. **D2 "Projection Room"** (projection black, safelight amber, full-bleed, condensed caps). Rejected as the base:
       it is the commonest portfolio idiom (dark full-bleed) and is glare-prone on mid-range phones outdoors
       (REV-S1-002-01.md "Judgement on D1 versus D2 and D3"; directions README §3). Its full-bleed habit conflicts with
       the Easel's 12 px paper mat, so the hero and the rest of the page would speak two languages (D2 README §9).
       Its strength (film weight) is kept through the `surface.ink` borrowing below.
    3. **D3 "Almanac"** (cotton paper, neel indigo, turmeric; heavy grotesk with serif reading text, one-sided bleed).
       Rejected as the base: its one-sided bleed fights the centred Easel stage, so the signature section would read as
       an inserted plate (D3 README §9), and its voice depends on captions the owner may not write (REV-S1-002-01.md).
       Its strength (scannable depth) is kept through the index-row borrowing below.
    4. *Status quo (no selection):* rejected; S1-005 and S1-007 cannot start, and S1-004 is on the critical path
       (`planning/DEPENDENCIES.md`).
  - *Signature motion concept:*
    1. **C "The Easel"**: the photograph stays the native-density DOM `<img>` at every moment; the 3D layer (one lamp
       lighting bevelled blades at two heights, "the lamp through the aperture", §4.3a) acts only around the photo;
       2 draw calls, 0 textures, ≤ 6.5 MB GPU on mobile, 0 frames at rest (concepts §6.2). Trade-off: the Tier 2 vs
       Tier 3 difference at 390 px is small and still unproven (DEF-S1-003-19, S1-006). **Chosen.**
    2. **A "Developing Tray"**: rejected as primary, **kept as the fallback**. Matrix 30 / 40 vs C's 40 / 40
       (concepts §6.1). It uses photo-in-canvas mode, so native-density rendering costs texture memory and frame time
       (concepts §1.4, §1.6; cost score 3), and it serves the photograph less directly (3 vs 5).
    3. **B "Coincidence"**: rejected, **not recommended** (23 / 40). Photo-in-canvas mode with the same cost problem, plus
       the weakest 390 px touch usability (2) and the highest accessibility risk (2) (concepts §3.11, §6.1).
    4. *Status quo (no signature motion):* rejected; PRD P2 requires a signature experience, and C was approved at 94.1.
- **Decision:**
  1. **D1 "Salon"** is the base visual direction for S1-007 tokens, S1-008 page designs and all later UI work.
  2. **Concept C "The Easel"** is the signature motion concept for S1-005 and S1-006; **Concept A** is the recorded
     fallback (used only if C fails S1-006's measurements or the S1-005 gate within the attempt limit, via a superseding
     ADR). B is not to be used.
  3. **Borrowings, adopted provisionally** (designer recommendation, directions README §4): D2's dark **`surface.ink`**
     theme option for `films.index`, `film.feature` and the contact band; D3's **numbered index row** as the `list` layout
     of `work.index` / `featured.work`, using D1's typefaces. REV-S1-002-01 approved these **in principle only**; they
     are not approved designs until reviewed as rendered in S1-007 and S1-008. Final theme names are an S1-007 output
     (directions README §7 Q2).
  4. **Matches UD-003: yes.** The selected direction (D1) is the owner's stated preference, and D1 passed the creative
     gate independently (90.0, no critical/high), so the UD-003 condition for staying `proposed` does not apply and no
     further user decision is needed before acceptance. UD-003 did not select the motion concept; C rests on
     REV-S1-003-03 alone.
  5. **Why D1 and C fit together:** D1's matted print is the Easel rest state (directions README §3 row "Fit with the
     approved Easel motion concept", D1 5 vs D2 2 vs D3 3; REV-S1-002-01: D1's Tier 4 state "is the designed hero, not a
     fallback"). The direction and the motion are one idea, the print as the hang, at every tier including Tier 4.
- **Consequences:**
  - S1-005 and S1-007 may become `ready` once the orchestrator closes S1-004 (S1-007 also needs S1-005).
  - **Integration points carried as open defects (not resolved by this ADR):**
    - **DEF-S1-002-01** (medium, → S1-008): at 390 px the 12 px mat `#FBF9F4` on the wall `#F2EEE6` is 1.10:1 with no
      shadow, so the mat, which is the Easel rest state, is barely visible. S1-005 (rest-state/mat motion tokens) and
      S1-007 (mat/wall tokens, elevation) must give S1-008 a visible mat; S1-008 must show it fixed.
    - **DEF-S1-002-09** (low, → S1-008): the Easel stage controls (Prev, n of m, Next, 44 px) are not placed in D1's
      390 × 844 layout. S1-005 defines the controls' behaviour; S1-007 specifies the component; S1-008 places them.
    - DEF-S1-002-02, -04, -05, -06, -08 (→ S1-008) and DEF-S1-002-03, -07 (→ S1-007), per `planning/tasks.json`
      `defects[]`; 2 medium and 7 low in total.
    - **DEF-S1-003-17, -18** (low, → S1-005) and **DEF-S1-003-19** (low, → S1-006: Tier 2 lamp legibility at 390 px).
  - The renderer choice (ADR-0005's three.js ~177 KB vs raw WebGL2 ~23 KB, concepts §8 Q3) is **not** decided here; it
    is S1-006's measurement and ADR-0017's (S1-009) decision. The motion chunk budget is never raised (PD-003, ADR-0014).
  - "What would change the recommendation" (directions README §4): if the owner later states that films and night events
    are the core of the business, D2's base becomes stronger; travel/editorial would favour D3. Either would be a new
    user decision and a superseding ADR, re-opening S1-007/S1-008.
  - Irreversibility: low while in S1 (design documents only). Cost of reversal grows from S2-010 onwards, when the
    tokens and the home layout are built.
- **Licence / cost:** no spend. D1 fonts are SIL OFL 1.1 (2 families, 73,252 B; verified in REV-S1-002-01.md §1);
  prototype photos are licensed per `design/prototypes/_shared/LICENCES.md`. Concept C adds no library
  beyond ADR-0005 (GSAP not needed, concepts §6.2).
- **Builder concurrence:** not required (design ADR, no technical stack change). Technical feasibility of C is measured
  in S1-006 and decided in ADR-0017 (S1-009) with builder input.
- **Sources:** internal only; this ADR makes no external claim. `evidence/reviews/REV-S1-002-01.json` / `.md`
  (`cf6d43a`), `evidence/reviews/REV-S1-003-03.json` / `.md` (`8ed9a9e`), `design/ui/directions/README.md` §3–§4 and
  §7, `design/ui/directions/D1/README.md`, `D2/README.md` §9, `D3/README.md` §9, `design/motion/concepts.md` §1.4, §4,
  §6.1–§6.2, UD-003, `planning/tasks.json` (S1-004, `defects[]`), all read 2026-12-17. External references behind the
  directions and concepts are cited in `design/ui/research.md` and `design/motion/research.md`.

---

# S1-009 — Motion budget refinement and registry enum binding

## ADR-0017 — Final per-tier motion budgets, texture-transfer reading, GSAP recommendation, and final motion/theme enum names
- **Status:** accepted for parts A, B, C and F. Part D (GSAP) is accepted as a **recommendation** that takes effect only
  once the builder confirms it by measurement in S2-009. Part E (renderer) was **pending S1-006 measurement** and is now
  decided by **Amendment 1** below (accepted 2026-12-18, builder concurrence pending), which also adds part G (the binding
  §8.3 flash-counting reading). Reversible:
  a later ADR may tighten any number or supersede a name, with an upcaster. Loosening any number needs a user decision.
- **Date:** 2026-12-18 · Recorded by product-planner under S1-009 (attempt 1). Repository state at writing: `32c3716`.
- **Context:** MOTION-STANDARDS §3 says its budgets are "initial; refined by ADR in Sprint 1". ADR-0014 lets later ADRs
  tighten numbers, and says only a user decision can loosen them. RN-07 / R-040 require motion and theme enum names to be
  bound once, after S1 approval and before S2 code (S2-004 registry, S2-009 motion runtime). The two approved inputs are:
  | Input | Record | Verdict | Score | artifact_version | Files used |
  |---|---|---|---|---|---|
  | S1-005 motion specification (motion-spec-v2) | `evidence/reviews/REV-S1-005-02.json` (+ `.md`) | APPROVED | **95.3** | `bff462f` | `design/motion/budgets.md`, `tiers.md`, `motion-tokens.md`, `variants.md`, `signature-spec.md` |
  | S1-007 design system (ds-v1) | `evidence/reviews/REV-S1-007-01.json` (+ `.md`) | APPROVED | **93.8** | `030c7ff` | `design/design-system/tokens.md` §3.1–§3.3, §17 |
  Questions from those inputs that are addressed to the planner: concepts §8 Q1 (texture-transfer reading), Q3 (renderer),
  Q5 (initial-route motion bytes); `motion-tokens.md` §6 (C-0005-2, GSAP); `tokens.md` §17 Q2 (`surface.wall` for the
  Easel section) and Q6 (slideshow manual step; design side decided in REV-S1-007-01).
- **Options:**
  - *Budgets:*
    1. **Bind the approved S1-005 allocations as sub-budgets under unchanged MOTION §3 / ADR-0014 ceilings.** Chosen.
       Trade-off: two levels of number (ceiling for every motion feature, allocation for the Easel) must both be checked.
    2. *Status quo:* keep only the MOTION §3 initial values. Rejected: the builder would have no Easel allocations, no
       212 KB gate tied to the spec and no texture-transfer reading, so S2-009 and S2-012 could pass a scene far looser
       than the approved design.
    3. Lower the tier ceilings themselves to the Easel allocations (for example T2 texture memory 64 → 17.4 MB).
       Rejected for now: that would constrain every future motion feature on the evidence of one concept whose numbers
       are still estimates. A later ADR can do it once S2-012 measures.
    4. Loosen any ceiling. Not available to the planner (ADR-0014, QUALITY preamble). No looser number was proposed.
  - *Texture-transfer reading (Q1):* the **strict reading** (`budgets.md` §5) **(chosen)** versus one of the partial
    readings E, X or S (concepts §1.6b). The partial readings each leave a gap: X ignores speculative fetches, E is
    per-view rather than session-cumulative, and S counts viewed frames that Tier 4 also fetches.
  - *GSAP (C-0005-2):* (a) **remove GSAP from the chunk, keep the `animate()`/`timeline()` adapter** (recommended); (b)
    keep GSAP core per ADR-0005 (status quo). Trade-off of (a): the adapter wraps the own tween and WAAPI instead, so a
    later sequence that truly needs GSAP costs about 27 KB and a new measurement.
  - *Enum names:* (a) **bind the S1-005 and S1-007 final names, with upcasters on read** (chosen); (b) keep the
    provisional names. Rejected: `transition.shutter` promises a shutter iris that research rejected, and
    `surface.paper` is the mat colour, so every mat in such a section would be invisible (1.00:1, `tokens.md` §3.1); (c)
    rename without upcasters. Rejected: seed fixtures and any stored drafts written with provisional names would fail the
    closed enums (R-039).
- **Decision:**
  - **A. Binding per-tier motion budgets.** Every number below is at or below its ceiling. All sizes are gzip transfer
    size, MB = 10⁶ bytes. All numbers remain budgets or estimates until measured (S1-006 pre-signal, S2-009 and S2-012
    gates; PD-003).

    | Budget | Ceiling (source) T1 / T2 / T3 / T4 | **ADR-0017 T1** | **T2** | **T3** | **T4** | ≤ ceiling |
    |---|---|---|---|---|---|---|
    | Frame time (presented rAF Δt while drawing) | ≤ 16.7 / ≤ 16.7 with ≥ 50 FPS floor / ≤ 20 ms / — (MOTION §3) | mean ≤ 16.7 ms, ≤ 5 % of frames > 16.7 ms (S2-012 pass criterion) | mean ≤ 16.7 ms target; ≤ 20.0 ms hard (the 50 FPS floor) | mean ≤ 20 ms (main-thread proxy) | no animation | ✓ equal |
    | Draw calls per frame | ≤ 100 / ≤ 50 / ≤ 15 / — (MOTION §3) | Easel **2** (≤ 3 with contingency) | **2** (≤ 3) | 0 WebGL | 0 | ✓ |
    | Texture memory, motion-caused (strict, `budgets.md` §3) | ≤ 128 / ≤ 64 / ≤ 16 MB / — (MOTION §3) | mobile ≤ 6.4; desktop ≤ 20.4 MB | mobile ≤ 3.4; desktop ≤ 9.6 MB | ≤ 1.8 MB of layers | 0 | ✓ |
    | Texture memory, all-inclusive (plus current and next decoded photo) | same | mobile 20.4; desktop 64.6 MB | 17.4 MB | **15.8 MB** (DPR 3, 2:3 worst case; T3 margin rule below) | — | ✓ |
    | Max texture size | 4096 / 2048 / 1024 / — (MOTION §3) | 4096; 0 textures used (≤ 256² grain only if adopted) | 2048; 0 used | 1024; 0 used | — | ✓ equal |
    | Canvas DPR / pixel cap | DPR ≤ 2 / ~1.5 / — (MOTION §2) | ≤ 2.0 / ≤ 2.5 Mpx; buffer side ≤ 4096 | ≤ 1.5 / ≤ 1.2 Mpx; side ≤ 2048 | no canvas | no canvas | ✓ |
    | Motion JS, lazy | ≤ 250 / same chunk / ≤ 30 / 0 KB (MOTION §3, ADR-0014) | build gate **≤ 212 KB** (C-0005-1); planning 183 KB on the three.js path (range 163–198), ~29 KB on the raw WebGL2 path | same chunk | **≤ 8 KB** (planning 6) | **0 KB** | ✓ |
    | Initial-route JS added by motion | inside the 60 KB total (ADR-0014) | **≤ 1.8 KB** (head bootstrap ≤ 0.8 + Tier 4 shell controller ≤ 1), counted inside the 60 KB (part C) | same | same | same | ✓ |
    | 3D texture transfer (strict reading, part B) | ≤ 800 / ≤ 300 / ≤ 100 KB / — (ADR-0014) | 0 KB textures; speculative prefetch capped at 800 KB at runtime | 0; cap 300 KB | 0; cap 100 KB, renditions ≤ 100 KB only | 0 (never prefetches) | ✓ equal |
    | Motion bytes before `load` | home ≤ 700 KB total (ADR-0014) | 0 (chunk after `load` + idle) | 0 | 0 | 0 | ✓ |
    | Luminance events | ≤ 3 flashes per second (WCAG 2.2 SC 2.3.1) | ≤ 2 cycle starts in any sliding (t − 1000, t] window | same | same | swaps ≥ 250 ms apart (≤ 2 flash pairs/s) | ✓ |
    | Long tasks caused by motion | > 200 ms is the R-002 trigger | **0 tasks > 200 ms** (hard); each init task ≤ 50 ms at 4× CPU (target) | same | same | same | ✓ |
    | Frames at rest | — | 0 | 0 | 0 | 0 | — (new, tighter) |

    Sub-allocations with no MOTION or ADR-0014 ceiling are bound as written in `budgets.md` §1 at `bff462f`, and may only
    be tightened: CPU work per transition frame (≤ 2 ms unthrottled, ≤ 6 ms at 4× CPU; T3 ≤ 1 ms; T4 ≤ 50 ms per swap
    task); GPU time (T1 ≤ 8 ms, T2 ≤ 4 ms where timer queries exist); fragment cost (T1 ShadowLight ≤ 48 ALU and blades
    ≤ 32 ALU; T2 ≤ 40 / ≤ 20 ALU; 0 texture fetches; overdraw ≤ 2.0); triangles ≤ 200; 0 post-processing passes and
    render targets; JS heap held by motion (T1/T2 ≤ 5 MB, T3 ≤ 1 MB, T4 ≤ 0.2 MB); input → acknowledgement ≤ 100 ms at
    every tier; input → blade close start ≤ 253 ms at T1–T3 (inside the S1-003 target of ≤ 300 ms).

    **Not budget numbers.** The `tiers.md` §3.2 downgrade triggers (T1 mean > 18.0 ms, T2 > 20.0 ms, T3 > 22.0 ms on the
    main-thread proxy) and the §3.4 upgrade prediction (≤ 12.2 ms) are measurement tolerances for the runtime
    `TierController`. They do not relax a budget. QA judges S2-012 against the budget rows above, never against a
    trigger.

    **T3 margin rule (bound):** if S1-006 or S2-012 measures T3 layers above 1.8 MB, T3 stops pre-decoding frame n + 1
    and decodes on request behind the closed blades (hold ≤ 800 ms), as `budgets.md` §3 specifies.

    **Re-open trigger (unchanged from ADR-0005 / PD-003):** if S2-009 measures the T1/T2 chunk above 212 KB, scope is
    reduced in the `budgets.md` §2 order: (1) the raw WebGL2 path (subject to part E); (2) drop rim and grain code. No
    budget is raised.
  - **B. Texture-transfer reading (concepts Q1): the strict reading binds every motion feature, present and future.**
    "3D textures (transfer)" in ADR-0014 means the cumulative encoded bytes over the whole page session of (a) every
    resource the motion layer fetches or decodes in order to upload it to the GPU or draw it with WebGL (textures, image
    data, LUTs, grain, models), plus (b) every speculative byte the motion layer fetches on the visitor's behalf that the
    visitor has not viewed. Excluded: DOM photo renditions that the visitor requests and views; ADR-0014's image rows
    govern those. Runtime enforcement follows `budgets.md` §5: count on issue at `transferSize` (or at the ADR-0014
    rendition maximum if unknown), credit back on display, one outstanding prefetch, never exceed 800 / 300 / 100 KB
    uncredited, Tier 4 never prefetches. Consequence: photo-in-canvas concepts (fallback A, rejected B) would count every
    uploaded frame under (a); any future use of A must show its numbers under this reading.
  - **C. Initial-route motion bytes (concepts Q5):** the ≤ 1.8 KB of motion code on the initial route (the inline tier
    bootstrap ≤ 0.8 KB and the Tier 4 shell controller ≤ 1 KB) counts **inside** the ADR-0014 60 KB initial-route JS
    budget. `scripts/check-budgets.mjs` (S2-002) attributes it to the route like any other first-party script.
  - **D. GSAP (C-0005-2): recommendation to remove GSAP from the motion chunk.** `motion-tokens.md` §6 shows that no
    sequence in the approved spec needs GSAP. The Easel uses an own tween (about 1 KB) at T1/T2 and WAAPI at T3; reveals,
    entrance and drift are CSS. Removing it saves about 27 KB (chunk planning figure 177 KB instead of 203.4 KB).
    **Condition:** the builder confirms by measurement. S2-009 builds the GSAP-free variant and the GSAP variant in the
    same build (S2-009 AC C-0005-2) and records the sizes in `docs/technical/motion-budget.md`. If the GSAP-free variant
    delivers every sequence of the approved spec, GSAP is not installed and the ADR-0005 GSAP licence exception becomes
    unused. If a sequence cannot be delivered without GSAP, GSAP stays per ADR-0005, inside the 212 KB gate. Either way
    the internal `animate()` / `timeline()` adapter is kept (R-007) and the outcome is recorded as a dated note on this
    ADR and on ADR-0005. Until S2-009 reports, ADR-0005's text stands.
  - **E. Renderer (concepts Q3: three.js versus raw WebGL2): pending S1-006 measurement; decided by an ADR-0017
    amendment before S1-010.** Not decided here. Input for that amendment: the S1-006 measurements (frame time per tier,
    prototype JS gzip for each path, visual parity at 390 and 1440 px) and the motion-designer's proposed trigger in
    concepts §8 Q3 (raw WebGL2 if it reaches the same frame time and visual result at < 25 % of the three.js chunk
    size; otherwise three.js stays), which the amendment will evaluate and either accept or change with reasons. The
    same amendment records the `tiers.md` rule M2 flag (`mobileT2Route`), which stays unset (mobile T2 renders
    `easel.lite`) unless S1-006 finds T2 and T3 indistinguishable at 390 px (DEF-S1-003-19). Until the amendment,
    ADR-0005's raw three.js stands, and both paths fit every part A budget. **Decided 2026-12-18 by Amendment 1 part E
    (raw WebGL2; `mobileT2Route` unset).**
  - **F. Final enum names (RN-07).** Closed enums; an unknown value fails validation and is never silently mapped;
    upcasters run on read; saving writes final names only. Full contract, per-type lists and test cases:
    `planning/sprints/S0-content-model.md` §14.

    | Vocabulary | Provisional (content model §4.2 / §4.3) | **Final** | Upcaster | Approved source |
    |---|---|---|---|---|
    | Motion variant | `none` | `none` | identity | `variants.md` §1 row 1 @ `bff462f` |
    | Motion variant | `reveal.fade` | `reveal.fade` | identity | row 2 @ `bff462f` |
    | Motion variant | `reveal.exposure` | `reveal.exposure` | identity | row 3 @ `bff462f` |
    | Motion variant | `reveal.stagger` | `reveal.stagger` | identity | row 4 @ `bff462f` |
    | Motion variant | `drift.depth` | `drift.depth` | identity | row 5 @ `bff462f` |
    | Motion variant | `transition.shutter` | **`entrance.hang`** | `transition.shutter` → `entrance.hang` | row 6 @ `bff462f` |
    | Motion variant | `signature.stage` | `signature.stage` | identity | row 7 @ `bff462f` |
    | `signature.experience.concept` | `concept.s1` (placeholder) | **`easel`** (`tray` reserved for fallback A, disabled) | `concept.s1` → `easel` | `variants.md` §1 @ `bff462f`; ADR-0016 |
    | Section `theme` | `surface.paper` | **`surface.wall`** | `surface.paper` → `surface.wall` | `tokens.md` §3.1 @ `030c7ff` |
    | Section `theme` | `surface.smoke` | `surface.smoke` | identity | `tokens.md` §3.1 @ `030c7ff` |
    | Section `theme` | `surface.ink` | `surface.ink` | identity | `tokens.md` §3.1 @ `030c7ff` |
    | `site_settings.theme.palette` | "≤ 3 S1-approved palettes" | **`salon`** (default); `salon.stone` = **owner option, pending decision; default salon/sindoor** | missing → `salon` | `tokens.md` §3.1, §17 Q1 @ `030c7ff` |
    | `site_settings.theme.accent` | "S1 token names" | **`sindoor`** (default); `neel` = **owner option, pending decision; default salon/sindoor** | missing → `sindoor` | `tokens.md` §3.1, §17 Q1 @ `030c7ff` |
    | `site_settings.theme.grain` | `off` · `subtle` | `off` (default) · `subtle` | identity | `tokens.md` §3.1, §3.3 @ `030c7ff` |

    **Registry list changes (S2-004):** `hero.cinematic` motion list becomes `none`, `entrance.hang`, `reveal.exposure`,
    `drift.depth` (rename only). `signature.experience` themes become **`surface.wall` (default)**, `surface.smoke`,
    `surface.ink`: `surface.wall` is **added** (`tokens.md` §17 Q2; content model §4.3 listed only ink and smoke). Every
    other change is a rename. Every motion list still contains `none`, and every final variant keeps a Tier 4 /
    reduced-motion equivalent, so G-04 holds by construction.
- **Consequences:**
  - S2-004 and S2-009 have fixed contracts: S2-004 binds the part F enums and upcasters (test cases `variants.md` §4 and
    `tokens.md` §3.1); S2-009 implements the `tiers.md` selection and runtime rules and gates the part A JS rows.
  - If the owner declines `salon.stone` or `neel` (tokens Q1), the enums shrink to one value each. That is a tightening,
    recorded as a dated note here. If any stored site settings already use a removed value by then, an upcaster maps it
    to the default (`salon` / `sindoor`). If the owner keeps them, nothing changes.
  - **Slideshow manual step (tokens §17 Q6), decided on the design side by REV-S1-007-01:** a manual step stops the
    slideshow, keeping the approved `motion-tokens.md` §4 at `bff462f`, because it is more predictable and friendlier to
    WCAG 2.2.2. The planner amended the S3-016 keyboard acceptance criterion to match (`planning/tasks.json`, S3-016).
    The stale note in `design/design-system/components/viewer.md` §"Manual step while playing" (Q-V1) and `tokens.md`
    §17 Q6 are design files; the designer should mark them resolved in the next ds version (DEF-S1-007-03 already lists
    "Q-V1 vs Q6").
  - Open and **not** decided by this ADR: part E (renderer, M2 flag); `easel.alpha.shadow` tuning within 0.18–0.24
    (S1-006, by a motion-spec version bump); tokens Q1 (owner), Q3/Q4 (builder, owner), Q7 (whether `caption_display:
    overlay` and `hero.cinematic` `full-bleed` stay in the layout enums; S1-008 / S2-004); concepts Q4 (`fallback_media`
    = frame 0).
  - R-040 likelihood falls from M to L (names bound); it stays `open` until S2-004's upcaster tests pass.
  - Irreversibility: low. Names and budgets are documents until S2-004 and S2-009 build them; after that a rename needs a
    registry version bump and an upcaster.
- **Licence / cost:** no new dependency and no spend. Part D, if confirmed, removes the only non-OSI licence (GSAP
  Standard "no charge", ADR-0005) from the public motion chunk.
- **Builder concurrence:** pending — relayed with S2-009 (part A JS rows, part D measurement, part E inputs) and S2-004
  (part F binding). An objection backed by evidence re-opens the affected part.
- **Sources:** internal: `design/motion/budgets.md` §1–§6, `tiers.md` §2–§4, `motion-tokens.md` §4 and §6,
  `variants.md` §1–§4, `concepts.md` §1.6b and §8 (all at `bff462f`); `design/design-system/tokens.md` §3.1–§3.3 and
  §17 (at `030c7ff`); `evidence/reviews/REV-S1-005-02.json` / `.md`, `evidence/reviews/REV-S1-007-01.json` / `.md`
  (designer-decision row "Q6"); `docs/MOTION-STANDARDS.md` §2–§3; ADR-0005, ADR-0014, ADR-0016, PD-003; all read
  2026-12-18. External: WCAG 2.2 Understanding SC 2.3.1 "Three Flashes or Below Threshold" ("Web pages do not contain
  anything that flashes more than three times in any one second period"),
  https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html (accessed 2026-12-18); WCAG 2.2
  Understanding SC 2.2.2 "Pause, Stop, Hide", https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
  (accessed 2026-12-18).

#### ADR-0017 planner notes (dated; S3-011 and S2-018 bind to them)

**PN-1 (2026-12-18) — Part A texture memory for the gallery viewer's transitions: reading M (motion-caused, the strict
reading) is the guard's reading; no ceiling changes.** Recorded by product-planner from DEF-S2-015-04 and the REV-S2-015-01
Q3 ruling; the S2-015 spec (portfolio-motion-v2, `design/motion/portfolio.md` §2.5–§2.6 at `67ddcb4`, APPROVED 92.9 in
REV-S2-015-02) presents both readings and proposes M.
- **Question.** The viewer's cross-fades (V1 open, V3 change, S2 slide) create a transient compositor layer. Is that layer
  alone checked against the MOTION §3 texture-memory ceiling (T1 128 / T2 64 / T3 16 MB; 16 MB before Stage B), reading
  **M** (8.1–11.85 MB at 390 × 844), or the layer plus the current and next decoded photos, reading **I** (19.8–25.9 MB
  at 390)? Under I every Tier 3 phone loses viewer fades; under M every 390 phone keeps them, and Tier 3 or
  not-yet-classified desktops at 1440 × 900 DPR 2 (20.7 MB layer) still cut instantly.
- **Does M loosen part A as written? No, for these reasons (recorded so the reading can be challenged):**
  1. The binding number for every motion feature is the MOTION §3 / ADR-0014 ceiling. Part A option 1 says so explicitly:
     "two levels of number (ceiling for every motion feature, allocation for the Easel)". The two texture-memory rows of
     part A carry **Easel allocations** (6.4 / 3.4 / 1.8 MB motion-caused; 20.4 / 17.4 / 15.8 MB all-inclusive), each
     derived from the Easel's drawing buffer and the Easel's two retained prints in `budgets.md` §3. The viewer has no
     row of its own; only the ceiling binds it, and M keeps that ceiling unchanged at 128 / 64 / 16 MB.
  2. Part A names the strict reading of texture memory "motion-caused (strict, `budgets.md` §3)", and `budgets.md` §3 is
     titled "the strict reading counts every byte the motion layer causes". In the Easel's all-inclusive row, the next
     print counts because the Easel prefetches it and Tier 4 does not. The viewer's current and n ± 1 photos are fetched,
     decoded and retained **at every tier including Tier 4** (S3-011 AC "the next image is preloaded only after the
     current one renders"); turning the motion off removes none of those bytes. They are content memory governed by the
     ADR-0014 image rows and by the ≤ 2 retained-image bound, not bytes the motion causes.
  3. Under I, the guard would switch fades off without lowering memory at all (the same photos stay decoded), so I would
     not protect the budget it is meant to protect; it would only remove the designed T1–T3 behaviour.
  4. The REV-S2-015-01 Q3 ruling (the guard stays ON; exempting viewer fades from the ceiling would be a loosening) is
     respected: under M the viewer is still checked against the unchanged ceiling, and it cuts instantly where the layer
     alone exceeds it.
  **Residual ambiguity, stated openly:** the Easel's all-inclusive row also counts the *current* print, which is present
  at Tier 4 too. A reader could take that as a precedent that "all-inclusive ≤ ceiling" binds every feature. Part A does
  not say so (part B's "every motion feature, present and future" wording covers texture *transfer* only), so M does not
  lower a written number. Choosing I later is a **tightening** that any ADR or the owner may make without a new
  decision; it would switch the guard formula only (`portfolio.md` §2.6, "nothing else changes").
- **Conditions bound with M (they make M no weaker than the Easel precedent where it matters):**
  1. **Sum rule:** the guard's estimate adds every other motion-caused byte live on the same page at that moment (for
     example an Easel's drawing buffer or T3 layers), so concurrent motion features never exceed one tier ceiling together.
  2. **Retained-image bound:** the viewer retains at most 2 decoded photos at every tier (the shown photo and one other:
     the n ± 1 prefetch or the pending target), and releases the outgoing bitmap when its fade ends (portfolio §2.2 V3).
  3. **Measured, not assumed:** S3-011 measures real compositor-layer memory during V1 and V3 at 390 × 844 DPR 2.75 and at
     1440 × 900 DPR 2 (Chromium layers tooling or `chrome://tracing` cc layers, labelled desktop emulation), reports it
     against the estimates, and reports the all-inclusive figure alongside for information. If a measured motion-caused
     figure exceeds the ceiling where the estimate passed, the **guard formula** is corrected and a defect is raised;
     the ceiling is never raised.
  4. The Easel keeps both part A rows exactly as bound (motion-caused and all-inclusive, T3 margin rule unchanged).
- **Binding into tasks:** S3-011 ACs "PN-1 layer-memory guard", "PN-1 measurement" and "Retained decoded images"
  (`planning/tasks.json`). Reversible: low cost (one formula branch). User decision: none required; recorded in the
  planner handoff as an informational item so the owner can ask for reading I (a tightening) if preferred.
- **Sources (read 2026-12-18):** `design/motion/portfolio.md` §2.2 V3, §2.5, §2.6, §3.3 at `67ddcb4`;
  `design/motion/budgets.md` §3 and §3.1 (S2-018 working tree, figures unchanged from the S2-018 v3 text at `0c3584f`);
  `evidence/reviews/REV-S2-015-01.md` (DEF-S2-015-04, ruling Q3); `evidence/reviews/REV-S2-015-02.md` (DEF-S2-015-04
  verified as a flagged proposal; "Record PN-1 on ADR-0017 part A before S3-011"); `docs/MOTION-STANDARDS.md` §3;
  ADR-0014; ADR-0017 parts A and B.

**PN-2 (2026-12-18) — Part A "Luminance events" row, Tier 4 cell: tightened from "swaps ≥ 250 ms apart (≤ 2 flash
pairs/s)" to "at most 3 swaps start in any half-open 1000 ms window after frame quantisation (spacing ≥ 334 ms, or an
explicit ≤ 3-per-window rule)".** Recorded from DEF-S2-018-03 (high, REV-S2-018-01, REJECTED 91.8 at `0c3584f`).
- **Why:** under Amendment 1 part G rule 2 a Tier 4 instant swap is a concurrent opposite change that the literal count
  scores as a pair. With 250 ms spacing, swaps at 0 / 250 / 500 / 750 ms fit in one 1000 ms window, giving a literal count
  of 4, above the part G rule 6 limit of ≤ 3 (WCAG 2.2 SC 2.3.1: no more than three flashes in any one-second period). The
  part A cell's "≤ 2 flash pairs/s" claim was therefore wrong; the prototype's flash tool undercounted it.
- **Nature:** a tightening (fewer swaps per second); no ceiling is loosened, so no user decision is needed (ADR-0014).
  The T4 latency target for an isolated request (≤ 250 ms plus decode, `signature-spec.md` §5.3) is unaffected; rapid
  repeated requests are deferred (latest wins).
- **Binding into tasks:** S2-018 (spec, `tiers.md`, `motion-tokens.md` `t4.swap.minSpacingMs`, prototype, re-run at 390
  and 1440 with A ≤ 2, literal ≤ 3, C ≤ 2), S2-020 (token republish in `tokens.md` / `tokens.json`), S2-009 (runtime unit
  case). The exact value (334 ms or a window rule) is the motion-designer's, inside this bound.
- **Sources (read 2026-12-18):** `evidence/reviews/REV-S2-018-01.md` (DEF-S2-018-03; re-review requirement 1);
  `design/motion/signature-spec.md` §5.2 l.477, `design/motion/tiers.md` §3 rows "Cycle" / "Flash limiter" and test L7,
  `design/motion/motion-tokens.md` §3 `t4.swap.minSpacingMs` = 250 ms; ADR-0017 Amendment 1 part G. External: WCAG 2.2
  Understanding SC 2.3.1, https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html (accessed
  2026-12-18).

### ADR-0017 Amendment 1 — Part E renderer (raw WebGL2), `mobileT2Route` default, and part G binding §8.3 flash reading
- **Status:** accepted 2026-12-18 for parts E and G. Part E is subject to builder concurrence (pending, see below);
  reversible by the fallback rule in part E. Supersedes the "3D: raw Three.js" bullet of ADR-0005 (dated note there).
- **Date:** 2026-12-18 · Recorded by product-planner (S1-006 follow-up, attempt 1). Repository state at writing:
  `714a359`.
- **Context:** ADR-0017 part E left the renderer (concepts.md §8 Q3) and the `tiers.md` rule M2 flag to an amendment
  after S1-006. S1-006 (motion-proto-v1) is creative-APPROVED at 90.6 at `da1e8eb` (`evidence/reviews/REV-S1-006-01.json`
  / `.md`). Inputs, all **desktop emulation** (Chromium headless, ANGLE D3D11, RTX 3060; no physical device):
  | Measure | three.js 0.187.0 path | raw WebGL2 path | Source |
  |---|---|---|---|
  | T1/T2 total gzip incl. shared core + T3 module (esbuild, tree-shaken, gzip -9, KB = 1024 B) | **156.8 KB** | **11.0 KB** (7.0 % of three.js) | `design/prototypes/motion-signature/results/bundle.json` `totals`; README §3.9 |
  | Renderer-specific chunk only (t12 + common + glsl, core external) | 150.15 KB | 4.38 KB (2.9 %) | same |
  | T3 chunk + core | 6.6 KB (shared) | 6.6 KB | same |
  | Frame time T2, 4x CPU, 390 × 844, median / p95 | 16.70 / 16.70 ms | 16.70 / 16.70 ms | README §3.1 (16.7 ms is the 60 Hz vsync floor: CPU cost only) |
  | JS per frame p95, T2 4x / 6x CPU | 1.00 / 1.60 ms | 0.72 / 1.30 ms | README §3.1 |
  | Visual result | — | **0 differing pixels** vs three.js in every compared frame | REV-S1-006-01 `renderer-parity-check.txt` |
  | Tap → first drawn frame, max (bound 253 ms) | 235.0 ms (T2) / 236.1 ms (T1) | **242.9 ms** (T2, reviewer re-run) | REV-S1-006-01 `carried_items.latency` |
  | 50 mount/unmount cycles; context loss | 0 objects left (`renderer.info`); pass | 0 objects left (own GPU registry: programs, buffers, VAOs); pass | README §3.7; REV-S1-006-01 |
  The motion-designer's proposed trigger (concepts.md §8 Q3): raw WebGL2 if it reaches the same frame time and visual
  result at < 25 % of the three.js chunk size; otherwise three.js stays. Rule M2: set `mobileT2Route = 't3'` only if
  S1-006 finds T2 and T3 indistinguishable at 390 px (DEF-S1-003-19). The reviewer found them **distinguishable** (T2
  carries the soft cast shadow, the crisp slot shadow and corner cross-shadows; T3 a hairline only), so M2 is not
  indicated; S2-016 confirms on a physical device. Builder conditions: C-0005-1 (chunk ≤ 212 KB gzip on real build
  output), C-0005-3 (50-cycle disposal and context loss, worded against `renderer.info`), C-0005-4 (no `three` in any
  initial route graph) in `docs/technical/S0-adr-concurrence.md`.
- **Options:**
  1. **Raw WebGL2 for Tier 1/2, same GLSL, `three` not installed (chosen).** Trade-off: we own about 4 KB of GL plumbing
     (program/buffer/VAO set-up, uniforms, resize, dispose, context restore) and its tests instead of relying on
     three.js abstractions; any future feature needing a scene graph, loaders, materials or textures costs a new ADR and
     measurement.
  2. **Status quo: three.js 0.187.0 per ADR-0005.** Trade-off: about 146 KB more gzip JS on every Tier 1/2 visit (on a
     mid-range Android at Slow 4G that is parse/compile and transfer for no visible difference), but a mature,
     widely-maintained renderer with `renderer.info` and documented disposal semantics. Rejected for this scene: it uses
     2 programs, 2 draw calls, 10 triangles and 0 textures, so almost none of three.js is exercised.
  3. **Keep both paths in production behind a flag.** Rejected: double the test and disposal surface for a pixel-identical
     result.
  4. **Accept the trigger as proposed but at a different threshold.** Not needed: the measured ratio (7.0 % total, 2.9 %
     renderer-specific) clears 25 % by a wide margin, so any threshold between 10 % and 25 % gives the same answer. The
     trigger is accepted unchanged.
- **Decision:**
  - **E1. Renderer.** The Q3 trigger is met on all three conditions (same frame time within the emulation's resolution,
    0-pixel visual difference, 7.0 % of the three.js size). Tier 1/2 of the signature experience renders on **raw
    WebGL2** with the approved GLSL. `three` is **not** added to `package.json`. This **supersedes the "3D: raw
    Three.js + GLSL" bullet of ADR-0005** (dated note there); the rest of ADR-0005 stands.
  - **E2. Budget gate (a tightening).** C-0005-1 on the raw path becomes **≤ 40 KB gzip** for the built Tier 1/2 chunk
    (renderer + scene + GLSL + shared motion runtime + Tier 3 module + GSAP core if part D keeps it), measured by the
    budget script on real build output in S2-009 and re-checked in S2-012. 40 KB is about 3.6 × the prototype's 11.0 KB,
    leaving room for the production TierController hysteresis, loader, registry and `animate()` adapter, and still
    protects the 146 KB saving. ADR-0017 part A's 212 KB row now applies only under E4. Per ADR-0017's status line,
    raising 40 KB other than through E4 needs a user decision.
  - **E3. Disposal and context loss restated (C-0005-3).** Without three.js there is no `renderer.info`; the GPU registry
    (S2-009) tracks programs, shaders, buffers, vertex arrays, textures, framebuffers and renderbuffers, and S2-012's
    C-0005-3 AC asserts those counts return to 0 after each of 50 cycles, plus a WeakRef check that no canvas or context
    stays reachable, plus the forced `WEBGL_lose_context` → Tier 4 rule. C-0005-4 is unchanged (and is now trivially
    stronger: no `three` module exists in any graph).
  - **E4. Pre-agreed fallback (reversibility).** If S2-009 or S2-012 shows, with evidence, that the raw path cannot meet
    C-0005-3, a parity or visual criterion of the approved spec, or a QA defect that three.js would demonstrably avoid,
    the planner may switch Tier 1/2 to three.js 0.187.0 by a dated note on this amendment, with the 212 KB gate of part A.
    This restores ADR-0005's accepted position and is declared here in advance, so it is not a later loosening; it is not
    available for convenience or schedule reasons.
  - **E5. `mobileT2Route` default.** The flag is a build-time constant in the TierController config, **default unset
    (`null`)**: mobile Tier 2 renders the canvas path (`easel.lite`). It is not a CMS field. S2-016 (owner device check)
    records whether T2 and T3 look different on a mid-range Android; "no visible difference" triggers a planner
    re-decision of this flag (set to `'t3'`, which saves the Tier 1/2 chunk on mobile T2).
  - **E6. Latency note.** The raw path's worst case (242.9 ms) is 10.1 ms under the 253 ms bound and about 7 ms above
    three.js. This is within the emulation's run-to-run spread and not a reason to choose three.js, but S2-012 QA
    reports tap → first drawn frame per renderer path against the 253 ms bound.
  - **G. Binding §8.3 flash-counting reading (DEF-S1-006-04, ruled by creative-reviewer in REV-S1-006-01).** QA (S2-012,
    S2-017) and the motion-designer (spec v3, S2-018) count flashes this way:
    1. Count per 10° field position (the sliding 341·W/1024 × 256·W/1024 field of spec §8.3), with luminance increases
       and decreases evaluated as separate masks (≥ 25 % of the field), same-sign runs collapsed.
    2. One frame pair contributes **at most one transition per field position**; concurrent opposite changes in one
       field in one frame pair are not a flash by themselves.
    3. A flash is **two opposing transitions over time** at the same field position (WCAG: "a pair of opposing changes in
       relative luminance").
    4. The standard is **not lowered**: ≤ 2 flashes in any 1000 ms window (ADR-0017 part A luminance row, inside WCAG
       2.2 SC 2.3.1's 3).
    5. The **literal count** (concurrent opposite changes counted as a pair) and the method C field-mean count are still
       reported alongside every result.
    6. In the build, **method A > 2 or literal > 3 is a defect** (severity per QUALITY §2; a literal count > 3 fails SC
       2.3.1 outright).
    Bound into S2-012 and S2-017 acceptance criteria, and into the S2-018 spec v3 revision (§8.3 text).
- **Consequences:**
  - `planning/tasks.json`: S2-009 (C-0005-1 restated at 40 KB; builder concurrence AC; `mobileT2Route` default and
    routing tests; GPU registry object coverage; retained-image memory report; depends on S2-018), S2-012 (scope on the
    raw renderer and spec v3; C-0005-3 restated; part G AC; parity, desktop geometry and rail-end ACs carried from
    DEF-S1-006-01/02/03; depends on S2-018), S2-017 (part G AC; renderer and routing check), S2-016 (T2-vs-T3 device
    confirmation), new S2-018 (spec v3 + prototype v2).
  - ADR-0017 part A "Motion JS, lazy" row reads, from now: build gate ≤ 40 KB on the raw path; ≤ 212 KB only under E4.
    The part A re-open order "(1) the raw WebGL2 path" is moot (adopted).
  - R-002 benefits (about 146 KB less JS to parse on mobile Tier 1/2); R-007 adds the raw-GL maintenance note (we own
    the GL plumbing; fallback E4).
  - Concurrence record locations in `docs/technical/S0-adr-concurrence.md` (C-0005-1, C-0005-3 wording) need a dated
    note; that file is outside planner paths, so the orchestrator applies it (proposed text in the S1-006 follow-up
    handoff).
  - Irreversibility: low until S2-012 ships; E4 is the declared way back.
- **Licence / cost:** removes the need for `three` (MIT) in production; no new dependency; $0. Combined with part D, the
  public motion chunk may contain no third-party code at all.
- **Builder concurrence:** pending — relayed with S2-009 (S2-009 AC "ADR-0017 amendment 1 builder concurrence": CONCUR |
  CONCUR-WITH-CONDITIONS | OBJECT, recorded in `docs/technical/motion-budget.md`). An evidence-backed OBJECT re-opens
  part E before S2-012 starts.
- **Sources:** internal (read 2026-12-18): `evidence/reviews/REV-S1-006-01.json` / `.md` (verdict, `carried_items`,
  DEF-S1-006-04 ruling, renderer parity); `design/prototypes/motion-signature/README.md` §3.1, §3.2, §3.3, §3.7, §3.9,
  §3.10 and `results/bundle.json` at `da1e8eb`; `design/motion/concepts.md` §8 Q3, `tiers.md` §2 rule M2,
  `signature-spec.md` §8.3 (at `bff462f`); `docs/technical/S0-adr-concurrence.md` C-0005-1/3/4; ADR-0005, ADR-0014,
  ADR-0017. External: WCAG 2.2 glossary "flash" ("a pair of opposing changes in relative luminance that can cause seizures
  in some people if it is large enough and in the right frequency range"), https://www.w3.org/TR/WCAG22/#dfn-flash
  (accessed 2026-12-18); WCAG 2.2 Understanding SC 2.3.1,
  https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html (accessed 2026-12-18).

# S1-006 / S1-008 follow-ups — planner decisions (2026-12-18)

### PD-006 — S1-006 AC4 "gzip with and without GSAP": with-GSAP figure deferred to S2-009 (accepted)
- **Context:** S1-006 AC4 asked for the Tier 1/2 prototype gzip with and without GSAP, labelled a pre-signal for
  C-0005-1/C-0005-2 and "not the build gate". The prototype uses no GSAP (ADR-0017 part D: no approved sequence needs it,
  `motion-tokens.md` §6), so only the without-GSAP figure exists (`results/bundle.json`: "with GSAP: not measured").
  REV-S1-006-01 rated it DEF-S1-006-08 (low, owner product-planner) and asked for a disposition before S1-006 is done.
- **Options:** (a) **amend AC4 to defer the with-GSAP figure to S2-009** (chosen); (b) require a measurement now
  (vendor GSAP into the prototype and import it unused); (c) leave AC4 as written (S1-006 cannot be marked done).
- **Decision:** (a). A with-GSAP prototype figure would only measure GSAP's own size, because nothing calls it; (b) would
  also change the approved artifact (`da1e8eb`) and force a new creative review for no design information. The binding
  measurement is S2-009 AC C-0005-2, which builds the GSAP-free and the GSAP-core variant in the same real build and now
  must record **both** figures in `docs/technical/motion-budget.md`. The S1-006 AC4 text is amended to say this; S1-006
  status and evidence are untouched.
- **Consequences:** no standard is lowered: the measurement still happens, on real build output rather than a prototype,
  which is the stronger evidence. DEF-S1-006-08 can be closed by the orchestrator as "dispositioned by PD-006" (planner
  recommendation). S1-006 scope line "Prototype JS gzip measured with and without GSAP" is left as historical scope text
  (the brief allowed AC edits only); the AC governs.
- **Sources:** `evidence/reviews/REV-S1-006-01.md` (AC table row 4, DEF-S1-006-08); `results/bundle.json` at `da1e8eb`;
  ADR-0017 part D; S2-009 in `planning/tasks.json` (read 2026-12-18).

### PD-007 — Project catalogue number `catalogue_no`: derived, read-only, first-publish order, never reused (accepted, follow-up to the content model)
- **Context:** the approved S1-008 home design (REV-S1-008-01, 92.5 at `3a2b7a7`) labels each story "No. nn" (wall
  labels, featured cards). The content model (`planning/sprints/S0-content-model.md`) has no such field; the design spec
  calls it `number`. The reviewer endorsed a derived, read-only `catalogue_no` assigned in first-publish order and never
  reused.
- **Options:** (a) **system-assigned, persisted `catalogue_no` at first publish from a monotonic high-water mark**
  (chosen); (b) owner-editable number (rejected: duplicates and gaps become an owner chore, and "No." stops meaning
  catalogue order); (c) compute from the current published order at build time (rejected: deleting or unpublishing a
  project would renumber every later story, so printed or shared "No. 12" references would change).
- **Decision:** (a). `catalogue_no` is a positive integer on the project document, assigned once in the transaction of
  the project's first publish as high-water mark + 1; never edited by the owner; kept on republish, unpublish, rollback
  and restore; never freed by deletion. The seed assigns numbers in seed first-publish order from 1.
- **Consequences:** ACs added to S2-004 (type; absent from the owner-editable schema), S2-007 (seed assignment and
  tests), S5-004 (persisted high-water mark, privilege), S6-004 (assignment at first publish, concurrency) and S2-019
  (design spec renames `number` to `catalogue_no`). **Content-model follow-up (orchestrator to apply, the file is outside
  this brief's paths):** add to `S0-content-model.md` §3.4 `project` a row "`catalogue_no` — integer ≥ 1, system,
  read-only; assigned at first publish (PD-007); not in editor schema", and a line in §14.7 "Catalogue number bound by
  PD-007".
- **Sources:** `evidence/reviews/REV-S1-008-01.md` (designer decision 1); `design/ui/sections/featured.work.md` l.7
  (read 2026-12-18).

### PD-008 — Q7: remove `teaser.link` layout `overlay` and `caption_display` `overlay`, with upcasters; keep hero `full-bleed` (accepted)
- **Context:** `tokens.md` §17 Q7 and content model §14.7 left open whether `caption_display: overlay` and
  `hero.cinematic` `full-bleed` stay. D1's rule is "no text on photographs"; S1-008 renders `teaser.link overlay` as
  `media-left` and `caption_display overlay` as `below` and proposed removal with upcasters
  (`design/ui/sections/README.md` l.47–48). REV-S1-008-01 endorsed removing both overlay values and keeping `full-bleed`
  (D1 renders it as a viewport-wide matted print).
- **Options:** (a) **remove both overlay values, upcast on read** (chosen); (b) keep them and silently render them as
  media-left/below (rejected: the closed-enum rule in ADR-0017 part F forbids silent mapping, and the owner would pick
  an option that never appears); (c) remove without upcasters (rejected: stored drafts or fixtures using `overlay`
  would fail, R-039).
- **Decision:** (a). `teaser.link.layout` = `media-left` · `media-right` · `text-only`; every `caption_display` =
  `below` · `none`. Upcasters: `overlay` → `media-left` (teaser.link layout) and `overlay` → `below` (caption_display).
  `hero.cinematic` keeps `full-bleed`.
- **Consequences:** bound into S2-004 ACs (enum lists, upcaster fixtures, save writes final values); S2-019 marks Q7
  resolved in the design files. It is a tightening of the enums (no user decision needed). **Content-model follow-up
  (orchestrator to apply):** in `S0-content-model.md` §4.3 rows 9 (story.media), 10 (gallery.grid) and 14
  (teaser.link) drop `overlay`; in §14.7 replace the open-question bullet with "Q7 decided by PD-008".
- **Sources:** `evidence/reviews/REV-S1-008-01.md` (designer decision 3; DEF-S1-007-02 verification);
  `design/ui/sections/README.md` l.36, l.47–48; ADR-0017 part F; R-039 (read 2026-12-18).

# S1 retrospective / S2 plan — planner decisions (2026-12-18)

### PD-009 — Shared root files in parallel S2 builder lanes: extension points in S2-001, serialized dependency changes (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18 · Recorded by product-planner (S1 retrospective P-12, S2 plan §3).
- **Context:** S2 is the first build sprint. After S2-001, six builder tasks (S2-002 … S2-006, S2-008) depend only on the
  scaffold, and the S2 plan runs up to three builder worktrees at once (CLAUDE.md: parallelize only disjoint work; use
  worktrees). Their `owned_paths` are disjoint except for root files several of them need: `package.json` scripts
  (S2-002 budgets, S2-003 tokens, S2-006 seed media, S2-008 headers), `package-lock.json` (new dependencies such as
  sharp), `eslint.config.mjs` (S2-003 hard-coded value lint, S2-005 `set:html` ban), `astro.config.mjs` (S2-008 CSP) and
  `docs/technical/licences.md` (one row per dependency). Concurrent edits to these files from separate worktrees produce
  merge conflicts, and a lockfile resolved twice can drift.
- **Options:** (a) **extension points created once in S2-001, plus serialization of any later dependency change**
  (chosen); (b) run all builder tasks serially in one lane (no conflicts, but S2 takes roughly twice as long on the
  critical lane and leaves QA idle); (c) let worktrees edit the shared files freely and resolve conflicts at merge
  (fast to start, but the orchestrator hand-merges `package-lock.json`, which is error-prone and makes the QA commit
  hard to reproduce).
- **Decision:** (a).
  1. `eslint.config.mjs` only composes fragments from `config/eslint/*.mjs`. S2-001 creates stub fragments
     `config/eslint/tokens.mjs` (owned by S2-003) and `config/eslint/security.mjs` (owned by S2-005).
  2. S2-001 pre-declares the S2 npm scripts (`budgets`, `tokens`, `media:seed`, `headers`) and a `prebuild` runner
     (`scripts/prebuild.mjs`) that runs tokens → media:seed → headers and prints `SKIPPED <step> (<task> not landed)`
     for a step whose script does not exist yet. A skip is never silent; S2-017 fails if any skip remains.
  3. S2-001 installs the S2 dependencies known now (zod, sharp, one EXIF test reader) with exact versions and licence
     rows. Any later dependency change (package.json dependencies, `package-lock.json`, `docs/technical/licences.md`
     row) is **serialized**: at most one in-flight worktree may carry a lockfile change, it is merged first, and other
     lanes merge after it.
  4. After S2-001, `astro.config.mjs` is edited only by S2-008 (CSP/security section) in S2. Another task that needs a
     change asks the orchestrator.
  5. `tests/unit/` root files belong to S2-001; each task owns its `tests/unit/<area>/` subfolder.
- **Consequences:** S2-001 grows by a few small files (fragments, prebuild runner) and ACs; S2-002/003/005/006/008/017
  ACs and `owned_paths` are refined (see `planning/tasks.json` traceability "PD-009"). The orchestrator merges completed
  lanes in a fixed order (dependency-changing worktree first). Reversible: if parallel lanes cost more than they save,
  the orchestrator runs builders serially (option b) with no task change.
- **Licence / cost:** none; no new dependency beyond those ADR-0006 (zod) and ADR-0008 (sharp) already name; $0.
- **Builder concurrence:** pending — relayed with S2-001 (the builder may propose a different fragment layout with the
  same guarantees; record CONCUR | CONCUR-WITH-CONDITIONS | OBJECT in the S2-001 handoff).
- **Sources:** internal (read 2026-12-18): `planning/tasks.json` S2-001 … S2-017 `owned_paths`; CLAUDE.md "Working
  rules"; S1 retrospective §4. External: ESLint flat config: the file exports an array of configuration objects, and
  imported configurations can be inserted via `extends` and are merged in order,
  https://eslint.org/docs/latest/use/configure/configuration-files (accessed 2026-12-18); npm scripts: "Pre and post
  commands with matching names will be run for those as well (e.g. premyscript, myscript, postmyscript)",
  https://docs.npmjs.com/cli/v11/using-npm/scripts (accessed 2026-12-18).

---

# S2-001 deviations: planner decisions (2026-12-18)

Recorded by product-planner from the orchestrator brief on the S2-001 build handoff (commit `76cfaf6`, status `in_review`,
QA attempt 1 running in parallel). Files read: `cloudflare.config.ts`, `astro.config.mjs`, `scripts/check-licences.mjs`,
`docs/technical/dev-workflow.md`, `docs/technical/licences.md`. Read-only checks by the planner on 2026-12-18:
`npm audit --json` (0 low, 5 moderate, 0 high, 0 critical), `npm ls css-what svgo`, and
`node design/design-system/tools/check-tokens.mjs` (1 failure: "design/motion/ differs from bff462f").
Nothing in this section changes S2-001's status, evidence or `artifact_version`.

## ADR-0018 — Cloudflare adapter 15 toolchain: `cloudflare.config.ts` + `cf` CLI replace wrangler; build output `.cloudflare/output/v1/`; sessions off, no runtime image service
- **Status:** accepted · **Date:** 2026-12-18 · **Supersedes in part:** the wrangler references in ADR-0002 (dependency
  table row `wrangler` 4.173.1), ADR-0011 (Lighthouse run command "`wrangler dev`/preview"; "Astro/wrangler"), ADR-0012
  (`wrangler.jsonc` in the root layout), ADR-0013 (workerd tooling "`wrangler` 4.173.1"; licence line) and the builder
  concurrence condition **C-0013-1** text ("the wrangler preview"). ADR-0003 is **not** superseded: Option 2, the static
  default, the on-demand route list and "`session: false`" all stand, and this ADR makes the last one enforceable.
- **Context:** ADR-0003 selected Astro 7.5.1 + `@astrojs/cloudflare` 15.0.0. The S2-001 build found that adapter 15 no longer
  reads `wrangler.jsonc`: the build fails with "Found `wrangler.jsonc` but no `cloudflare.config.ts`". The Astro adapter
  guide (verified by the planner, [D1]) states: "The new version of the adapter drops the use of `wrangler` in favor of the
  new `cf` CLI", "Migrate the Wrangler configuration to the new `cloudflare.config.ts`", and "Environment variables and
  bindings are defined in your `cloudflare.config.ts` configuration file". The same page says `astro preview` "runs using
  Cloudflare's `workerd` runtime". It also says that, by default, a KV namespace named `SESSION` and an Images binding named
  `IMAGES` are "automatically provisioned when you deploy", that `imageService` defaults to `'cloudflare-binding'`, and
  that "If your project does not use sessions, you can set `session: false`", after which no KV binding is configured.
  The builder installed `cf` 1.1.0 (MIT OR Apache-2.0, per `docs/technical/licences.md`), did not install wrangler, and
  observed the build output at `.cloudflare/output/v1/` with static assets (prerendered HTML included) at
  `.cloudflare/output/v1/workers/default/assets/`, plus an adapter-generated `_headers` that sets `Cache-Control` only for
  `/_astro/*`. The guide does not name the output directory (it uses `./dist` as an example), so the path is the
  builder's observation on adapter 15.0.0 and must be re-checked on any adapter upgrade. Current `astro.config.mjs` sets
  neither `session: false` nor `imageService`, so both defaults (SESSION KV, IMAGES binding) are live in the build.
- **Options:**
  1. **Adopt the adapter 15 toolchain as built** (`cloudflare.config.ts` via `cf/config`, `cf` CLI as a devDependency,
     `astro preview` on workerd, output in `.cloudflare/output/v1/`), and make the S2 configuration explicit: sessions off,
     image service `passthrough`, no bindings. Trade-off: `cf` 1.1.0 is a young CLI, and every task text that assumed
     wrangler or `dist/` must be corrected (done below).
  2. **Downgrade the adapter to a wrangler-based major (13.x) with wrangler 4.** Trade-off: ADR-0003's source [A4] says
     adapter 15 is the line for Astro ≥ 7.4, and the only older pairing npm itself proposes is `@astrojs/cloudflare`
     13.1.1 with `astro` 5.15.9 (`npm audit` fix, 2026-12-18); this reverses ADR-0003's Astro 7 choice, and none of its
     re-open triggers has fired.
  3. **Keep a `wrangler.jsonc` beside `cloudflare.config.ts` and install wrangler for preview.** Trade-off: two config
     files for one Worker, one of them unread by the adapter (drift risk), plus a large unused dependency.
  4. **Do nothing (keep the ADR text as is).** Trade-off: the build fails; S2-001 cannot pass C-0002-1.
- **Decision:** **Option 1.**
  1. Worker configuration lives in `cloudflare.config.ts` (`defineConfig` from `cf/config`). In S2 it declares the Worker
     name and compatibility date only, and **no bindings** (no KV, R2, D1, Images or secrets). Later bindings (R2 in S5,
     the Images binding for ingest per ADR-0008, secrets via `cf` per [D1]) are added by the task that needs them, each
     named in that task's `owned_paths` and serialized like a dependency change (PD-009/PD-010).
  2. `astro.config.mjs` sets **`session: false`** (ADR-0003) and the adapter option **`imageService: 'passthrough'`**
     (ADR-0008: pre-generated renditions, "Astro's image service is set to `compile`/passthrough, so no runtime
     optimisation happens"). `compile` is allowed only if S2-006 needs Astro's build-time image service, recorded in its
     handoff. `cloudflare-binding` and `cloudflare` are not allowed. Effect: the adapter declares no `SESSION` KV and no
     `IMAGES` binding, so a later `cf deploy` would not auto-provision either resource in the owner's account. Owner of
     the change: **S2-008** (PD-010), verified by a test on the generated Worker configuration.
  3. Local commands: `npm run dev` (`astro dev`), `npm run build` (`astro build`), `npm run preview` (`astro preview` on
     workerd). These replace "`wrangler dev`" and "the wrangler preview" wherever tasks or conditions name them.
  4. Build output: **`.cloudflare/output/v1/`**; client-served files at **`.cloudflare/output/v1/workers/default/assets/`**.
     Every script or test that reads the build (S2-002 budgets, S2-008 built `_headers` and secrets guard, S2-006 bundle
     scan, S2-013 Lighthouse server, S2-017) reads this path, **fails when it is missing or yields zero routes/files**
     (no vacuous pass), and never reads a stale `dist/`.
  5. The adapter-generated `_headers` is part of the output. S2-008 verifies the **built** file contains the security
     rules from the header table and keeps the `/_astro/*` caching rule (or an equivalent rule from the table).
  6. Deploy uses `cf deploy`. It stays out of scope until the user approves it (S3-003 for spike/preview Workers, S5-002 /
     S6-004 for Workers Builds, UA-9 / S8-009 for production). `cf login`, `wrangler login` or any account prompt is a
     stop-and-report blocker, as before.
  7. **C-0013-1 now reads:** "In the S2 scaffold on this Windows machine, `astro dev`, `astro build` and `astro preview`
     (workerd) start and serve a page with exit 0 and no Docker; the exact commands go in `docs/technical/`." The
     measured standard (three commands, exit 0, no Docker) is unchanged; only the command name changes. **C-0011-2** is
     unchanged in substance (Lighthouse only on compressed responses); because whether `astro preview` compresses is not
     yet observed, S2-013 records it and otherwise uses a local compressing static server over the build output.
- **Effect on free-tier and no-account constraints:** unchanged. The target stays Cloudflare Workers Free with static
  assets served before the Worker [A4][A6]; no paid plan, product or account is introduced. Local dev, build, preview and
  tests need no Cloudflare account (builder observation in S2-001; QA attempt 1 confirms or refutes it). The one new
  exposure is deploy-time auto-provisioning of SESSION KV and IMAGES: it would create resources in the owner's account
  (and consume the KV write quota ADR-0003 avoids, and Images free transformations [A9]) without a separate decision.
  Decision 2 removes both before any deploy can happen, and S3-003's approval request must list every resource the deploy
  creates.
- **Consequences:** Task texts updated in `planning/tasks.json` (2026-12-18): S2-001 (AC 7 and AC 14 wording,
  out_of_scope item 4, `owned_paths` notes; no measured standard changed), S2-002, S2-006, S2-008, S2-013, S2-016, S2-017,
  S3-003, S3-005, S5-010. Proposed `docs/` edits for the orchestrator: `docs/technical/S0-adr-concurrence.md` C-0013-1 and
  C-0011-2 (dated note, builder-owned; carry in the next builder task that touches the file, S2-009 already owns a dated
  note there) and the ADR-0012 layout in `docs/ARCHITECTURE-PRINCIPLES.md` if it names `wrangler.jsonc`. New risk R-056.
  Reversible: if `cf` or adapter 15 proves unworkable, Option 2 or 3 is re-evaluated as a new ADR.
- **Licence / cost:** `cf` 1.1.0 MIT OR Apache-2.0 (on the ADR-0002 allowlist), `@astrojs/cloudflare` 15.0.0 MIT; wrangler
  (MIT OR Apache-2.0) is no longer a dependency. $0.
- **Builder concurrence:** originated by fullstack-builder (S2-001 handoff; `docs/technical/dev-workflow.md` "Cloudflare
  adapter 15 differs from ADR-0003's text"). Concurrence on decision 2 (session/imageService) and decision 4 (no vacuous
  pass): pending — relayed with S2-008.
- **Sources:** [D1] https://docs.astro.build/en/guides/integrations-guide/cloudflare/ (accessed 2026-12-18; sections
  "Upgrading to v15", `imageService`, `sessionKVBindingName`, "Sessions", "Preview"); A4, A6, A9 (S0-004 table);
  ADR-0008 decision text; `docs/technical/dev-workflow.md` (S2-001).

### ADR-0002 Amendment 1 — Licence allowlist after the S2-001 install (BlueOak-1.0.0, CC0-1.0, 0BSD; argparse; @img/sharp-*)
- **Status:** accepted (amends ADR-0002; ADR-0002 decision and status unchanged) · **Date:** 2026-12-18
- **Context:** ADR-0002 lists MIT, ISC, BSD-2/3, Apache-2.0, MIT OR Apache-2.0, MPL-2.0 (unmodified, dev only), LGPL only
  for dynamically linked native binaries in build/dev tooling (sharp/libvips), and the GSAP Standard exception. The S2-001
  tree (636 packages) also contains BlueOak-1.0.0 (6 packages: @isaacs/nonrecursive-glob-match, common-ancestor-path,
  graceful-fs, lru-cache, minimatch, sax), CC0-1.0 (3: @speed-highlight/core, mdn-data, language-subtag-registry), 0BSD
  (tslib) and PSF-2.0 (argparse 3.0.4). The builder extended `ALLOWED` and added named exceptions in
  `scripts/check-licences.mjs` and asked the planner to accept or reject each.
- **Options:** (a) accept each with conditions (chosen); (b) reject and replace the parents (astro, eslint, vite tooling
  pull these transitively, so this means dropping core tools); (c) keep the strict list and fail the check (status quo:
  `npm run licences` exits 1 and S2-001 fails C-0002-4).
- **Decision (each item):**
  | Item | Verdict | Reason | Condition |
  |---|---|---|---|
  | BlueOak-1.0.0 | **accept** (allowlist) | OSI-approved [L1] permissive licence with an express patent grant and no copyleft or source-disclosure duty [L1][L2] | none beyond notice retention |
  | 0BSD | **accept** (allowlist) | OSI-approved, public-domain-equivalent; no attribution duty [L1][L3]; tslib may ship in client/Worker bundles, which is fine | none |
  | CC0-1.0 | **accept** (allowlist) | Public-domain dedication with a fallback licence and no copyleft [L4]; FSF-libre, not OSI-approved [L1]; the 3 packages are data (mdn-data, language-subtag-registry) or a dev-time syntax highlighter | CC0 grants **no patent licence** (CC0 §4(a)) [L4]; acceptable for data and dev tooling. A CC0 package that lands in a client or Worker bundle is listed by name in `docs/technical/licences.md` |
  | argparse 3.0.4, PSF-2.0 | **accept** (named exception, package name + exact licence string) | Permissive, no copyleft; requires keeping the copyright notice and licence text [L5]. The SPDX id `PSF-2.0` is **not** marked OSI-approved or FSF-libre on the SPDX list [L1] (the composite `Python-2.0` that contains it is both), which is why it is a named exception and not an allowlist entry; transitive dev tooling (js-yaml) | exception stays keyed to the name `argparse` and the string `PSF-2.0`; another PSF-licensed package needs its own entry |
  | `@img/sharp-*`, Apache-2.0 AND LGPL-3.0-or-later | **accept** (prefix exception) | Already permitted by ADR-0002 ("LGPL only for dynamically linked native binaries in build/dev tooling (sharp/libvips)"); the prebuilt libvips is used unmodified as a separate shared library (ADR-0002 / BA §1 reading) [L6] | sharp runs **only at build time** (S2-006 prebuild); no sharp module or libvips binary may appear in the client or Worker output (new S2-006 AC). If sharp is ever needed at runtime, this amendment is re-opened |
- **Observation (not a change):** `isAllowed()` returns `true` for the name `gsap` regardless of its licence string. GSAP is
  not installed in S2-001. When S2-009 decides GSAP (PD-006), the exception should match the declared licence string as
  argparse does; recorded as a note on S2-009's licence row, no new task.
- **Consequences:** `scripts/check-licences.mjs` as committed at `76cfaf6` matches this decision. Proposed `docs/` change
  for the orchestrator: in `docs/technical/licences.md`, retitle "Allowlist extension (needs planner confirmation)" to
  "Allowlist extension (accepted, ADR-0002 Amendment 1)" and add the CC0 bundle-listing and sharp build-time conditions
  (the file is S2-001-owned; carry it in an S2-001 rework if QA returns one, else in the next serialized licences.md
  change under PD-009). Any further licence outside this list still fails the check and needs a planner decision.
- **Licence / cost:** as above; $0.
- **Builder concurrence:** originated by fullstack-builder (S2-001 handoff, `docs/technical/licences.md`); CONCUR implied
  by the proposal; the sharp build-time condition is relayed with S2-006.
- **Sources:** [L1] https://spdx.org/licenses/ (accessed 2026-12-18: BlueOak-1.0.0 OSI Y; 0BSD OSI Y; CC0-1.0 FSF Y, OSI
  blank; PSF-2.0 both blank; Python-2.0 both Y; LGPL-3.0-or-later both Y); [L2] https://blueoakcouncil.org/license/1.0.0 (not re-fetched; licence text); [L3]
  https://spdx.org/licenses/0BSD.html (not re-fetched; licence text); [L4] https://creativecommons.org/publicdomain/zero/1.0/legalcode (accessed 2026-12-18; §4(a) "No
  trademark or patent rights held by Affirmer are waived, abandoned, surrendered, licensed or otherwise affected");
  [L5] https://docs.python.org/3/license.html (not re-fetched; PSF licence text); [L6] https://sharp.pixelplumbing.com/install (accessed 2026-12-18: "Ready-compiled sharp and
  libvips binaries are provided"; the page does not state the libvips licence or linkage, so the LGPL-3.0-or-later term is
  read from the installed `@img/sharp-*` `package.json` licence fields as listed in `docs/technical/licences.md`, and the
  dynamic-linking reading is BA §1 / ADR-0002's, not re-verified here); internal: `scripts/check-licences.mjs` and `docs/technical/licences.md` at `76cfaf6`.

### PD-010 — `cloudflare.config.ts` ownership and per-file `scripts/` scope (PD-009 builder conditions) (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** The S2-001 builder recorded **CONCUR-WITH-CONDITIONS** on PD-009 (S2-001 handoff, relayed by the
  orchestrator 2026-12-18): (1) assign `cloudflare.config.ts`, which after S2-001 is in nobody's `owned_paths`; (2) scope
  `scripts/` per file, per task. ADR-0018 adds adapter options (`session`, `imageService`) to `astro.config.mjs`, which
  PD-009 already gives to S2-008.
- **Options:** (a) S2-008 owns both `cloudflare.config.ts` and the adapter options (chosen: one task holds every Worker /
  security configuration file, so the session and binding test and the header table are verified together);
  (b) a new tiny config task (adds a node and a QA gate for a few lines); (c) leave it unowned and route each change through
  the orchestrator (status quo; the AC would have no owner).
- **Decision:** (a). After S2-001, `cloudflare.config.ts` is edited in S2 only by **S2-008** (added to its `owned_paths`
  with the session/imageService/no-binding ACs). From S3, the task that adds a binding owns the file for that change, and
  such changes are serialized like dependency changes (PD-009 rule 3). **`scripts/` is never owned as a directory:** each
  task names its script files (S2-001 `scripts/check-licences.mjs`, `scripts/prebuild.mjs`; S2-002
  `scripts/check-budgets.mjs`; S2-003 `scripts/build-tokens.mjs`; S2-006 `scripts/process-seed-media.mjs`; S2-008
  `scripts/build-headers.mjs`), and a task that needs a new script or a shared helper under `scripts/` gets it added to
  its `owned_paths` by the planner first. `scripts/validate-*.mjs` and `scripts/hooks/` remain studio infrastructure,
  outside every builder task.
- **Consequences:** PD-009 builder concurrence is now **recorded: CONCUR-WITH-CONDITIONS, both conditions met** by this
  decision (S2-plan exit criterion 6, PD-009 part). The S2-008 lane (B3) owns one more root file; no lane overlap arises
  because no other S2 task edits it.
- **Licence / cost:** none; $0.
- **Builder concurrence:** CONCUR-WITH-CONDITIONS (PD-009), conditions satisfied here; record: S2-001 build handoff.
- **Sources:** internal: `planning/tasks.json` `owned_paths` (S2-001 … S2-019, read 2026-12-18); `cloudflare.config.ts`
  and `astro.config.mjs` at `76cfaf6`; ADR-0018.

### PD-011 — `featured.work` no-repeat rule: one pure function, rendered in S2-011, hinted in UB Studio (accepted)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** S2-019 (ui-home v1.1, `featured.work.md` §1.2, DEF-S1-008-03) defines: on a page with a
  `signature.experience`, `featured.work` skips each project whose `cover` media id is one of that Easel's `source_media`
  (also the same page's `hero.cinematic` media); skipped at render time, stored `project_ids` untouched; all skipped →
  section not rendered; a Studio hint per skipped project and an all-skipped preview banner. The spec names
  "S2-008 / S4 page builder" for the hint; S2-008 is the security task and the page builder is S6-002 (designs S5-011), so
  the spec's task reference is read as S6-002 / S5-011 (no design edit needed; the hint text is binding, the task id is not).
- **Options:** (a) one pure function in `src/sections/rules/featured-no-repeat.ts`, owned and tested by S2-011, returning
  kept and skipped ids; the renderer and the Studio both call it (chosen); (b) implement in the renderer and re-implement
  in the admin (two copies drift); (c) enforce at save time in the Studio (changes stored data, contradicts the spec).
- **Decision:** (a). ACs added: S2-011 (render rule + unit tests), S2-007 (seed content satisfies the rule, so the seed
  featured section renders No. 06–08 and skips none), S5-011 (hint and banner designed at 390 px), S6-002 (hint and banner
  implemented from the same function, accessible). Applies to this page only, never across pages.
- **Consequences:** S2-011 `owned_paths` += `src/sections/rules/featured-no-repeat.ts`, `tests/unit/featured-work/`
  (disjoint from S2-004's `src/sections/definitions/`, `upcasters/`, `index.ts`). The S6 admin imports a public-section
  rule, which is allowed by the ADR-0012 boundary (studio may import sections; the reverse is banned).
- **Licence / cost:** none; $0.
- **Builder concurrence:** pending — relayed with S2-011.
- **Sources:** `design/ui/sections/featured.work.md` §1.2 and `design/ui/pages/home/README.md` item 7 at `091ed4d`
  (S2-019 artifact_version, read 2026-12-18).

### PD-012 — Design-system wording patch and `check-tokens` motion baseline: new task S2-020; precedence until it lands (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** S2-019 left two ds-v1 component texts contradicting the approved shell/section specs:
  `components/skip-link.md` ("top-left, 8 px from the edges") vs `shell/a11y-map.md` §1 v1.1 (after the demo banner,
  static position under it), and `components/matted-print.md` ("the Play pill sits centred on the poster") vs
  `teaser.link.md` v1.1 and D1 (pill below the poster in the wall label, never over the photograph). Separately,
  `design/design-system/tools/check-tokens.mjs` hard-checks that `design/motion/` is unchanged since `bff462f`; the S2-018
  work-in-progress swept into `6b0726c` already changed `design/motion/budgets.md` and `signature-spec.md`, so the check
  **fails on HEAD today** ("design/motion/ differs from bff462f"; planner run 2026-12-18). At S2-019's artifact_version
  `091ed4d` the motion directory is unchanged, so the check passes there.
- **Options:** (a) one small ui-ux-designer task S2-020 after S2-018 and S2-019, gating only S2-017, with explicit
  precedence ACs on the builders meanwhile (chosen); (b) fold into S2-014 (mixes a design-system change that the S2 build
  reads with a large S3 page-design approval; S2-014 forbids home-spec edits); (c) fold into S2-019 (in review; any change
  voids its approval).
- **Decision:** (a). Until S2-020 is done: **ui-home v1.1 shell/section specs take precedence over ds-v1 component text**
  (S2-010 skip-link AC, S2-011 Play-pill AC), and creative reviewers run `check-tokens.mjs` at the artifact_version under
  review; on commits after `6b0726c` and before S2-020, the single failure "design/motion/ differs from bff462f" is a known
  baseline gap (R-058), not a token defect, provided every other check passes. S2-020 moves the baseline to S2-018's
  approved artifact_version and must exit 0.
- **Consequences:** new task S2-020 (deps S2-018, S2-019; S2-017 += S2-020); new risk R-058. Not on the critical path
  (S2-018 → S2-009 → S2-012 → S2-017 is longer).
- **Licence / cost:** none; $0.
- **Builder concurrence:** n/a (design-system task).
- **Sources:** `design/design-system/components/skip-link.md`, `matted-print.md` (poster row),
  `design/ui/shell/a11y-map.md` §1, `design/ui/sections/teaser.link.md` (film teaser paragraph),
  `design/design-system/tools/check-tokens.mjs` (`MOTION_COMMIT = 'bff462f'`), read 2026-12-18.

### PD-013 — `npm audit` moderate findings (css-what via svgo via astro): accepted residual risk, no downgrade (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** `npm audit` on the S2-001 tree reports 5 moderate, 0 high, 0 critical: `css-what` 7.0.0 (GHSA-4x64-245j-54h4
  selector delimiter re-emission; GHSA-2xp8-p559-r942 and GHSA-9j36-46c5-8qff stack exhaustion on deeply nested
  selectors; fixed in 8.1.0) reached through `css-select` 6.0.0 → `svgo` 4.1.0 → `astro` 7.5.1, and reported up to
  `@astrojs/cloudflare`. npm's only offered fix is `astro` 5.15.9 / adapter 13.1.1 (semver-major downgrade). S2-001 AC 12
  (G-11) requires high/critical findings fixed or listed as defects; moderates are not covered by it.
- **Options:** (a) accept as a tracked risk, no downgrade, re-check each integration (chosen); (b) downgrade to Astro 5
  (reverses ADR-0003, breaks adapter 15, ADR-0018); (c) force `css-what@8.1.0` via `package.json` `overrides` (a major
  bump under `css-select` 6 with no upstream support; possible SVG optimisation breakage; a serialized dependency change);
  (d) record as defects (G-11 does not require it; would block on an upstream fix outside our control).
- **Decision:** (a), recorded as **R-057**. Exposure reasoning: svgo runs in the Astro build over SVG files we commit; no
  untrusted selector or SVG input reaches it in S2–S4, and it is not part of the client or Worker output (S2-008 and S2-006
  output scans read the build). Option (c) may be tried later as a serialized PD-009 change if astro does not ship a fixed
  svgo by S3 end. Re-open when: any finding becomes high/critical; svgo or css-what appears in the Worker or client
  bundle; or admin uploads start accepting SVG (S5; ADR-0008 already rasterises logos, so SVG upload stays out).
- **Consequences:** S2-017 gains an AC: `npm audit` on the integrated commit shows 0 high/critical and the moderate list
  matches R-057 (or new findings are raised). No defect is opened.
- **Licence / cost:** none; $0.
- **Builder concurrence:** n/a (disposition only); the builder may propose option (c) with test evidence.
- **Sources:** https://github.com/advisories/GHSA-4x64-245j-54h4, https://github.com/advisories/GHSA-2xp8-p559-r942,
  https://github.com/advisories/GHSA-9j36-46c5-8qff (advisory URLs as returned by `npm audit --json`, run by the planner
  2026-12-18; affected range `>=2.0.0 <8.1.0` / `>=3.0.0 <8.1.0`); `npm ls css-what svgo` (2026-12-18).

---

# S2 review routing: planner decisions (2026-12-18, after REV-S2-015-01/-02, REV-S2-018-01, REV-S2-019-01)

Recorded by product-planner from the orchestrator brief (items 1–11). Nothing here changes a task's status, evidence,
`artifact_version`, attempt count or the `defects[]` list. ADR-0017 notes PN-1 and PN-2 are recorded under ADR-0017.

### PD-014 — S2-020 carries the S2-019 section-spec defects, the viewer.md doc alignment and the signature.experience v4 alignment; S2-004 gated by AC, S2-009/S2-011/S2-012/S3-011 by dependency (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** REV-S2-019-01 (APPROVED 96.3) raised DEF-S2-019-02 (medium: three section specs list motion values outside
  `variants.md` §3, "fix before S2-004/S2-009 bind these lists") and DEF-S2-019-01 (low: teaser bottom padding at ≥ 768).
  REV-S2-015-01 ruled DA-3, DA-4 and DA-6 onto `viewer.md` (ui-ux-designer). REV-S2-018-01 assigned DEF-S2-018-04
  (medium: `signature.experience.md` §2/§3 contradict motion spec v3) to the planner to schedule before S2-011/S2-012.
  The orchestrator already carried both S2-019 defects to S2-020 and extended its `owned_paths`. S2-020 depends on S2-018
  (rejected at `0c3584f`, rework in progress).
- **Options for the S2-004 ordering:** (a) S2-004 depends on S2-020: literal, but chains the registry core behind the
  S2-018 rework, a second creative review and S2-020's review, delaying S2-007 → S2-010 → S2-011 for a fix that touches
  no source S2-004 should read; (b) **explicit AC gate (chosen)**: S2-004 binds the lists from `variants.md` §3 /
  ADR-0017 part F (the authoritative source, unchanged since `bff462f`) with exact-set unit tests, never from
  `design/ui/sections/*.md`, and the orchestrator does not move S2-004 to `in_qa` until S2-020 is done, when QA diffs
  the registry against the corrected specs; (c) split the section-spec fixes into a new task without the S2-018
  dependency: rejected because `defects[]` already routes them to S2-020 and the split adds a review cycle.
- **Decision:**
  1. S2-020 (complexity XS → S) adds DEF-S2-019-02 (verbatim lists, plus the `hero.cinematic.md` observation),
     DEF-S2-019-01, viewer.md DA-3/DA-4/DA-6, DEF-S2-018-04 and the republishing of any motion token S2-018 changes
     (expected `t4.swap.minSpacingMs`, PN-2). `owned_paths` += `design/design-system/components/viewer.md`,
     `design/ui/sections/signature.experience.md`, `design/ui/sections/hero.cinematic.md`, and `tokens.md` /
     `tokens.json` restricted to republished motion values.
  2. S2-004: AC gate as option (b).
  3. S2-009 += S2-020 (S2-009 already waits on S2-018, so the cost is S2-020's own cycle); S2-011 += S2-020 and
     S2-012 += S2-020 (DEF-S2-018-04 before S2-011/S2-012); S3-011 += S2-020 (DA-6 is a hard prerequisite, DEF-S2-015-08).
     Graph re-validated: acyclic.
- **Consequences:** S2-011 now waits for S2-018 approval + S2-020; with S2-012 already behind S2-018, the critical path
  becomes S2-018 (rework, re-review) → S2-020 (design, review) → S2-011 → S2-012 → S2-017 (see DEPENDENCIES.md). R-059
  records the schedule risk. The S2-019 review's PD-012 precedence notes still apply to S2-010.
- **Licence / cost:** none; $0. **Builder concurrence:** n/a.
- **Sources (read 2026-12-18):** `evidence/reviews/REV-S2-019-01.md` §5–§7; `evidence/reviews/REV-S2-015-01.md` rulings
  DA-3/DA-4 and DEF-S2-015-06; `evidence/reviews/REV-S2-015-02.md`; `evidence/reviews/REV-S2-018-01.md` DEF-S2-018-04 and
  ruling Q6; `design/motion/variants.md` §3 (l.71–78, unchanged since `bff462f`); `design/motion/portfolio.md` §12.2.

### PD-015 — CL-2: chapter bar height AC reconciled to the approved 54 px (`layout.chapterBar.height`), explicitly, with compensating limits (accepted; owner may object)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** S2-014 and S3-015 ACs say "height ≤ 48 px at 390". `design/design-system/components/chapter-bar.md`
  (ds-v1.1) specifies 54 px: REV-S1-007-01 found (DEF-S1-007-01, medium) that a 48 px bar with 2 px block padding clips
  the chip focus ring under `overflow-x: auto`; the fix raised the padding to 5 px (54 px bar, scroll-margin 126 / 142),
  and REV-S1-008-01 verified it with a 390 focus capture. The 48 px figure was written by the planner when the UD-004 F1
  ACs were drafted; it does not appear in `docs/QUALITY-STANDARDS.md`, `docs/ACCEPTANCE-CRITERIA.md`,
  `docs/PRODUCT-REQUIREMENTS.md` P20 or UD-004 (grep, 2026-12-18).
- **Options:** (a) keep ≤ 48 px and require an inset focus ring (DEF-S1-007-01 option b): reopens an approved design and
  moves the ring inside 44 px chips; (b) **adopt 54 px as the AC, bound to the token, never more (chosen)**; (c) leave
  the conflict: S2-014 or S3-015 would fail an AC that the approved design cannot meet.
- **Decision:** (b). This **is** a 6 px relaxation of a planner-authored AC figure and is recorded as such (not silent).
  It is not a change to any standard in `docs/`, and it is made to keep a WCAG focus-visibility fix, not to speed
  delivery. Compensating limits added to both ACs: header plus bar ≤ 110 px of a 390 × 844 viewport; a keyboard-focused
  chip shows a complete, unclipped ring (capture); scroll-margin-top 126 / 142 px so focused headings are not obscured
  (WCAG 2.2 SC 2.4.11, already an S3-015 AC).
- **Consequences:** S2-014 AC "UD-004 F1" and S3-015 AC "At 320 and 390 px …" amended. Portfolio motion C2 reads
  `layout.scrollPadding.chapters.*`, so it follows automatically. If the owner prefers a 48 px bar, option (a) becomes a
  ds patch with creative re-review before S3-015.
- **Sources (read 2026-12-18):** `design/design-system/components/chapter-bar.md` l.4, l.17, l.42–51;
  `evidence/reviews/REV-S1-007-01.md` DEF-S1-007-01 (l.85, l.91); `evidence/reviews/REV-S1-008-01.md` l.71;
  `design/motion/portfolio.md` §12 CL-2. External: WCAG 2.2 Understanding SC 2.4.11 "Focus Not Obscured (Minimum)",
  https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html (accessed 2026-12-18).

### PD-016 — Motion doc-alignment items folded into the S2-018 rework; DEF-S2-018-06 split (spec in S2-018, built-scene pass in S2-012); DEF-S2-018-07 and -01/-02 to S2-012 (accepted, reversible)
- **Status:** accepted · **Date:** 2026-12-18
- **Context:** REV-S2-015-01/-02 routed DA-1 (`signature-spec.md` §8.2 Play/Pause 96 × 44, top toolbar), DA-2 and DA-4
  (`motion-tokens.md` §7 wording), DA-5 (`tiers.md` §2 tier read contract) and DEF-S2-015-09 (shell-side motion-lite
  import with one shared `selectTier`) to the motion-designer. REV-S2-018-01 (REJECTED 91.8, high DEF-S2-018-03) requires
  edits to `tiers.md` and `motion-tokens.md`, which S2-018 did not own, plus DEF-S2-018-05; DEF-S2-018-06 and -07 "may be
  carried to S2-012".
- **Options:** (a) **fold DA-1/2/4/5 and DEF-S2-015-09 into the S2-018 rework (chosen)**: one revision of the four motion
  files and one re-review (REV-S2-018-02); S2-018 owns all four files for the rework anyway; (b) a new motion task after
  S2-018: a second revision and review of the same files, and S2-009 would bind the tier contract from a task that is
  not yet approved; (c) defer to a motion v5 in S3: S2-009 implements the tier bootstrap in S2, so DA-5 must exist first.
- **Decision:** (a). S2-018 `owned_paths` += `design/motion/tiers.md`, `design/motion/motion-tokens.md`; ACs added for
  DEF-S2-018-03 (counter, rule, re-run), T4 latency re-check, DEF-S2-018-05, DA-1, DA-2, DA-4, DA-5 + DEF-S2-015-09; the
  AC6 "§1.5" text corrected to the §6.3/§8.3 WCAG threshold (REV-S2-018-01 ruling Q1; no standard changed).
  DEF-S2-018-06: S2-018 adds the 1920 case and method to §6.4 (spec text only, not a gate condition); S2-012 carries the
  ≤ 0.5 CSS px pass on the built scene. DEF-S2-018-07 and DEF-S2-018-01/-02 become S2-012 ACs. Token values changed by
  S2-018 are republished by S2-020 (PD-014).
- **Consequences:** the S2-018 rework grows by text-only changes in two more files; the gate attempt count is unchanged
  (attempt 2 of 4 next). Risk: a larger diff for the re-review (R-059). Motion spec gates S2-009 (tier contract) and
  S2-012 bind to the approved v4.
- **Licence / cost:** none; $0. **Builder concurrence:** n/a (spec routing).
- **Sources (read 2026-12-18):** `evidence/reviews/REV-S2-018-01.md` (defects table, rulings Q1–Q6, re-review
  requirements); `evidence/reviews/REV-S2-015-01.md` rulings DA-1–DA-4; `evidence/reviews/REV-S2-015-02.md` DEF-S2-015-08
  to -10; `design/motion/portfolio.md` §12.2 (DA-1 … DA-6), §13 (Q1, Q5).

### OD-001 — S2-006 seed hero budget: keep the budget; replace the over-budget demo photo (accepted by orchestrator, reversible; owner may override)
- **Status:** accepted 2026-12-18 (orchestrator, under S2-plan §5 fallback "pick another licensed hero, or keep the budget and lower quality within the creative bar"; no budget exception taken).
- **Context:** S2-006 measured at AVIF q60: the ranakpur dome hero 828w = 103,489 B (> 100 KB, ADR-0014), its 640w thumbnail 62,637 B (> 40 KB; fitting needs q49, a visible drop), and the weathered-pots 640w thumbnail 40,871 B (fits at q59). All other seed renditions pass. The creative bar for encode quality has no numeric value in the specs.
- **Decision:** (1) No budget is relaxed. (2) The dome photo is not shipped as a seed; it stays in the measured budget-test set as a documented "heavy photo" sample, and the test pins that it exceeds at q60. (3) A lighter licensed budget-test photo replaces it in the shipped seed set. (4) Per-image quality overrides are allowed only down to q58 and only where needed to fit a budget; the pots 640w thumbnail uses q59. Every override is listed in docs/technical/budget-validation.md and pinned in tests. (5) The creative-reviewer judges encode quality visually on the implemented homepage (S2-011) at 390 px; a visible artefact is a defect.
- **Consequences:** real client photos in S4/S5 may also exceed at q60; an adaptive "highest quality that fits, floor q58" rule is a candidate for the S4/S5 upload pipeline (planner to consider). The owner can instead ask for a documented budget exception or a different photo choice.
- **Sources:** S2-006 build handoff (commit 3e593e0), docs/technical/budget-validation.md, S2-plan §5, ADR-0014.

# S2 build findings routing: planner decisions (2026-12-18, after the S2-005 and S2-006 build handoffs)

### PD-017 — Registry C-A-0010-3 gaps go to a new task S2-021; S2-004 QA stays scoped to its own ACs; OD-001 and S2-002 follow-ups placed (accepted, reversible)
- **Status:** accepted 2026-12-18 (planner).
- **Context:** The S2-005 builder found that `src/lib/content/types.ts` (S2-004, in_review at `ef99b25`, QA gated on S2-020 by PD-014) (a) builds section rich text with a local AST that lacks the C-A-0010-3 node, depth and total limits, (b) validates links with prefix regexes for mailto/tel/wa.me without uppercase-scheme canonicalisation, so it can disagree with `src/lib/security/sanitise/url.ts`, and (c) uses a T1 normaliser that misses U+200E, U+200F, U+061C, U+2060 and U+180E, which `normaliseT1/T2` cover. S2-006 recorded known limitations under OD-001, and S2-002's budget script classifies motion code by name.
- **Decision:**
  1. **New task S2-021** (fullstack-builder, S, P0) instead of folding into S2-007: S2-007 owns seed content and `src/lib/data/`, not the registry; a separate task keeps file ownership disjoint and gives QA one small, testable diff. `richText()` keeps its name and signature and wraps `strictRichText`; normalisers and URL fields delegate to the S2-005 library; parity tables prove identical results. Dependencies: S2-005 only. S2-004 is a code dependency (already on main), not a gate dependency, so S2-021 does not wait behind S2-020. **The orchestrator moves S2-021 to ready as soon as S2-005 is done, without a re-plan.** S2-007, S2-011 and S2-017 now depend on S2-021.
  2. **S2-004 QA is not failed retroactively.** C-A-0010-3 was never an S2-004 AC. S2-004 QA checks only its own ACs at `ef99b25`; QA that notices the gaps cites S2-021. S2-021 QA re-runs the full sections suite, which covers regression of S2-004's ACs on the hardened code.
  3. **Serialisation:** S2-021 and any S2-004 rework (for example after the PD-014 diff against S2-020) both touch `src/lib/content/types.ts` and `tests/unit/sections/`; they never run in parallel, and the second to land rebases and re-runs both suites.
  4. **OD-001 (a) head slot:** S2-010 adds a named `head` slot to `src/layouts/Base.astro`; S2-011 moves the hero preload into `<head>` (0 preloads in `<body>`) and may change `src/components/Picture.astro` for preload placement only, after S2-006 is done.
  5. **OD-001 (b) adaptive encode:** AC on S5-007 (media ingest): q60, then q59, then q58, keep the highest quality that fits; never below q58; at most 3 attempts per rendition, counted in the C-0008-2 subrequest limit; over budget at q58 is flagged to the owner, never published silently. No budget is relaxed.
  6. **OD-001 (c)** (CSP `img-src data:`): already with the S2-008 builder; no planning change.
  7. **Flaky boundaries test:** risk R-061 and an S2-021 AC (5 consecutive green full runs; no assertion removed, no rule disabled). Until then, one rerun is allowed and recorded; two timeouts in a row is a defect.
  8. **S2-002 naming coupling:** S2-009 AC: motion modules match MOTION_NAME (`motion|tier`, `data-motion`) and lazy chunks match `motion-chunk|easel|webgl`; the budget report shows 0 motion chunks unclassified.
- **Consequences:** S2-007 starts one small task later than before (S2-021 can run while S2-004 waits for S2-020, so the critical path through S2-020 is unchanged). No quality threshold changes. No status of an existing task changes.
- **Sources:** S2-005 build handoff (merged at 38c7746), OD-001 (S2-006 handoff 3e593e0), S2-002 `scripts/check-budgets` naming rules, C-A-0010-3, content-model §6.

### OD-002 — S2-008 CSP: two intersecting policies; `style-src-attr 'unsafe-inline'` until the Picture LQIP is reworked (accepted by orchestrator, reversible)
- **Status:** accepted 2026-12-18 (orchestrator, on S2-008 builder evidence at 24b7abb; subject to S2-008 QA).
- **Context:** Astro 7 `security.csp` (docs.astro.build configuration reference, accessed 2026-12-18) delivers hashes only through a `<meta>` tag, which ignores `frame-ancestors`. S2-006's `<Picture>` puts its LQIP in an inline `style` attribute as a `data:` URL.
- **Decision:** (1) Two policies that the browser intersects. The `_headers` policy carries every directive except script-src and style-src, including `frame-ancestors 'none'` and `img-src 'self' data:`; it has no default-src. The Astro meta carries the hashed script-src and style-src, with no `unsafe-inline` for scripts or `<style>`. (2) `style-src-attr 'unsafe-inline'` (attributes only) is allowed temporarily for the LQIP. (3) ADR-0018 decision 4 condition: no user `_headers` rule may set Cache-Control on a path matching `/_astro/*` (the adapter would drop its immutable rule), and `base` stays `/`.
- **Consequences:** The LQIP should move to a hashed `<style>` rule or class, or to a file, so the `style-src-attr` allowance can be removed. Routed to the planner, with S2-011 as the candidate since it owns Picture placement. A header-only CSP check does not show script-src; QA reads the built meta as well.
- **Sources:** S2-008 build handoff (24b7abb), docs/technical/security-headers.md, ADR-0018, S2-006 handoff.

### OD-003 — S2-020 owned_paths include design/prototypes/ui-home/ (orchestrator, task assignment; closes DEF-S2-020-02)
- **Status:** accepted 2026-12-18.
- **Context:** The S2-020 brief, as dispatched by the orchestrator, allowed "design/prototypes/ui-home/ (only if a capture or small CSS change is needed)". The task record's owned_paths did not list it. The designer changed 7 prototype files so the approved spec changes would render and survive a rebuild: the teaser padding, the v4 Easel geometry, and `sizes` generated by build-pages.
- **Decision:** Add `design/prototypes/ui-home/` to S2-020 owned_paths, matching the dispatched brief. No other task owned those files at the time (S2-014 owns ui-portfolio). The creative review covered the changed prototype (REV-S2-020-01).
- **Consequences:** AC4 ("diff in owned_paths") is met against the corrected record. Future briefs must keep the record's owned_paths and the brief identical.

### PD-018 — REV-S2-020-01 routing: S2-020 AC2 amended to wall prints; new task S2-022 (ds-v1.3 / ui-home v1.3 patch) gates S2-011, S2-012 and S3-011 (accepted, reversible)
- **Status:** accepted 2026-12-18 (product-planner, on the orchestrator's request).
- **Context:** REV-S2-020-01 approved S2-020 at 90.6 (`09668b2`) with 1 medium and 7 low defects. AC2's grep clause ("no text in design/design-system/ still says the pill is centred on the poster") is literally unmet only because `viewer.md:35` describes the gallery viewer's film-facade Play pill, a player control approved in `design/motion/portfolio.md` §2.1 at `67ddcb4` and removed with the poster when the film starts. The reviewer marked AC2 "met in substance" and ruled (ruling 1) that the planner amends AC2 to wall prints. `tokens.md:68` is generic and could be misread for teasers.
- **Decision:**
  1. **S2-020 AC2** now forbids any design-system text saying that a *wall print's* (matted-print / teaser) Play pill is centred on or drawn over the poster, requires every remaining Play-pill grep hit to be listed and classified, and excludes the approved viewer film facade by name. The generic `tokens.md:68` sentence is qualified in S2-022. S2-020 required_tests and AC6 (section reference `§5` → `§3`, observation O-3) are corrected in the same edit.
  2. **New task S2-022** (ui-ux-designer, creative, S2, depends on S2-020) carries DEF-S2-020-01 (medium), -03 (tokens.md part), -04, -05, -06, -07, -08 and observation O-2 (spec record of ≥ 1024 title rewrap). Its ACs include the reviewer's re-review evidence (§9): the easel-rail.md diff, `git grep -n "250 ms" design/design-system design/ui` with historical notes only, a check-tokens run, viewer §4.1 geometry at 390 × 844 and 844 × 390, and a #films capture at 390.
  3. **Graph:** S2-011, S2-012 and S3-011 += S2-022 (they bind to easel-rail, the Easel tokens, teaser.link and viewer §4.1).
  4. **DEF-S2-020-06 / S2-014:** S2-022 prefers a More placement that keeps the 102 / 66 px caps so `design/ui/pages/project/viewer.md` (S2-014, in review at `4625b7b`) stays valid. If the caps change, the matching page edit goes to S2-014's rework if it is still open, otherwise to S2-022 after S2-014 is done (conditional owned path, §2 cap table only). Ruling 4 is added to S2-014 as an AC: its page viewer matches viewer.md §4.1 on the compact cap and the PLACEHOLDER tag, and README §4 gains the collapsed viewer caption as the second ellipsis exception (S2-014's own path).
  5. **O-2** becomes a spec AC on S2-022 (line counts and wall-label position at 1024 × 768 and 1440 × 900, intended or changed with a reason) and a verification AC on S2-011 (the build matches the recorded figures). Design intent belongs to the designer and creative review; the build only reproduces it.
- **Why the standard is not lowered:** the wall-print rule (D1: no control over a wall photograph) is unchanged and is now checked more strictly (every hit classified). The only exclusion is a control already approved under its own review, and the generic sentence that caused the ambiguity is corrected by a reviewed task. No threshold in QUALITY-STANDARDS or MOTION-STANDARDS changes.
- **Alternatives rejected:** moving the viewer facade pill (out of S2-020 scope, voids an approved motion spec); routing the low defects to S2-011 as build ACs (builders would build from stale specs; DEF-01 is medium and the reviewer requires it fixed before S2-011/S2-012 start); waiting for S2-014 before S2-022 (adds a serial review to the S2 critical path).
- **Consequences:** one more creative review (S2-022) before S2-011 and S2-012 (R-059 updated). S2-022 can run beside S2-014's review: owned paths are disjoint while S2-014 is not done.
- **Sources:** evidence/reviews/REV-S2-020-01.md §3, §5, §6, §8, §9; OD-003; PD-012; PD-016.

### OD-004 — S2-022 owned_paths extended to two stale Tier 4 swap-rule lines (orchestrator, task assignment)
- **Status:** accepted 2026-12-30.
- **Context:** S2-022 AC2 requires `git grep -n "250 ms" design/design-system design/ui` to show historical notes only. Two current-rule lines outside S2-022's owned_paths still say "≥ 250 ms apart": design/ui/pages/home/README.md:102 and design/ui/shell/a11y-map.md:79. No active task owns either file.
- **Decision:** Add those two files to S2-022 owned_paths, limited to the Tier 4 swap-rule line in each. Both must state the v4 rule (334 ms between swap-applying frames, motion.t4.swap.minSpacingMs). The edits are covered by the S2-022 creative review.
- **Consequences:** AC2 can be met in full. The motion-spec inconsistency at signature-spec.md:633 ("≤ 4 swaps per window") is outside design/ui and design/design-system; it is routed to the motion-designer separately.

### OD-005 — The ESLint test-timeout fix moves from S2-021 to the S2-005 rework (orchestrator, task assignment)
- **Status:** accepted 2026-12-30.
- **Context:** S2-005 QA attempt 1 failed only on DEF-S2-005-01: tests/unit/sanitise/lint.test.ts and tests/unit/s2-001/boundaries.test.ts time out at 5 s on a cold ESLint start. This is the same failure as DEF-S2-021-01 (R-061), which was assigned to S2-021. S2-021 cannot start until S2-005 is done.
- **Decision:** The S2-005 rework (attempt 2) owns both test files, for the timeout or warm-up change only. It must fix DEF-S2-005-01 and DEF-S2-021-01 together, with no assertion removed, no case skipped and no rule disabled. The pass bar is 3 consecutive cold full `npx vitest run` passes with the default config. Both files are removed from S2-021's owned_paths; its AC8 (5 consecutive runs) stays as the regression check.
- **Consequences:** S2-021 is unblocked as soon as S2-005 passes QA. The low defect DEF-S2-005-02 (computed-key lint bypasses) is folded into the same rework.

### PD-019 — REV-S2-022-01 / REV-S2-014-01 design-system routing: new S2-024 (ds-v1.4) after S2-014 and S2-023; data/build items placed; foundation low defects to S2-025 (accepted, reversible)
- **Status:** accepted 2026-12-30 (product-planner, on the orchestrator's request).
- **Context:** S2-022 was approved at `548c1c4` (92.9) with DEF-S2-022-01 (medium, More box touches the Next target: 0 px gap, must be fixed and re-reviewed before S3-011), -02 and -03 (low) and O-2 (stale home README version rows). REV-S2-014-01 (85.3, rejected) accepted CR-2, CR-3, CR-4, CR-6 and OQ-7 for design-system files. S2-014's rework (attempt 2) is running on its own paths. QA left three low foundation defects unrouted: DEF-S2-002-01, DEF-S2-006-01, DEF-S2-006-02.
- **Decision:**
  1. **New S2-024** (ui-ux-designer, S, creative; depends on S2-022, S2-014, S2-023). Scope: DEF-S2-022-01..03, O-2, CR-2, CR-3, OQ-7, CR-4, CR-6, the CR-1 follow-through in component viewer.md §2, the maxStarts `$description` republish, the check-tokens `MOTION_COMMIT` move to S2-023's approved version, and the ui-portfolio `tokens.css` regeneration. Its ACs include REV-S2-022-01 §8 re-review evidence: the §4.1 diff with the arithmetic at 102 / 66; a measured box table and captures at 390 × 844 and 844 × 390 showing More ≥ 44 px tall inside R and a More-to-Next gap ≥ 8 px; and, if caps or placement change, the page viewer.md §2 edit with a diff of both files' cap rows.
  2. **Coordination with S2-014 (sequencing rule):** S2-024 starts only after S2-014 is done. That makes the three page/prototype paths it needs safe: page `viewer.md` (§2 cap table and the CR-1 marker), `watermark.md` (master path) and ui-portfolio `css/tokens.css`. No S2-024 path overlaps S2-014 while S2-014 is open. Option (a) for DEF-S2-022-01 (keep 102 / 66) is preferred; option (b) is allowed because the page edit sits in S2-024 itself.
  3. **Graph:** S3-010 (CR-4), S3-015 (CR-2/3, OQ-7), S3-017 (CR-6) and S3-011 (DEF-S2-022-01) += S2-024.
  4. **Token pipeline:** S2-003 += AC that object `$value`s (`elevation.easel.chamfer`) emit one custom property per leaf. S2-011 += AC to consume those properties, plus a DEF-S2-022-03 build rule: the §8.3 constant at 548c1c4 applies unless S2-024 is approved before S2-011 enters QA.
  5. **ui-portfolio tokens.css:** regenerated against ds-v1.4 in S2-024, which supersedes the ds-v1.3 regeneration. S2-014's rework may also regenerate it, but that is optional and not a gate.
  6. **New S2-025** (fullstack-builder, XS, qa; depends on S2-002, S2-006) takes DEF-S2-002-01 (CSS `url()` images counted), DEF-S2-006-01 (LCP test asserts fetchpriority on the `<img>`) and DEF-S2-006-02 (`decorative` flag required for `alt=""`). S2-011 += S2-025, because both touch `Picture.astro` and must run in sequence, and S2-011 depends on the alt contract.
- **Why the standard is not lowered:** every re-review requirement is copied into the ACs as written. No token value, contrast pair, budget or motion value changes.
- **Alternatives rejected:** running S2-024 now, beside S2-014, would mean parallel edits to page viewer.md and the ui-portfolio files, or leaving those items open. Folding the foundation defects into S2-011 would widen an already large task and put Picture.astro edits in two lanes.
- **Consequences:** S2-024 is a serial creative review after S2-014's approval. It sits on the S3 critical path (S3-010/011/015/017), not on the S2 homepage path (R-062).
- **Sources:** evidence/reviews/REV-S2-022-01.md §5, §6, §8; evidence/reviews/REV-S2-014-01.md §6; QA-S2-002-01; QA-S2-006-01; PD-018; OD-004.

### PD-020 — CR-1 (DEF-S2-014-06): motion amendment S2-023 and S2-024 gate S3-011; poster-centre fallback (accepted, reversible)
- **Status:** accepted 2026-12-30.
- **Context:** REV-S2-014-01 accepted CR-1 on merit: the viewer film Play pill moves to the nav-row centre slot. Approved portfolio.md §2.1 / V7 (67ddcb4, a6ae2b2) and component viewer.md §2 still put it on the poster, so two specs would reach S3-011.
- **Decision:** New **S2-023** (motion-designer, S, creative; depends on S2-015, S2-018) makes a position-only amendment to portfolio.md §2.1 / V7, with F1–F6 and every value unchanged. It also carries three text-only fixes: signature-spec.md:633 changes "≤ 4 swaps" to "≤ 3", the maxStarts description now names Tier 4 swaps, and OQ-6 (C2 band from the viewport top to the line, plus a `scrollend` backstop) is adopted or rejected with a reason. **S3-011 depends on S2-023 and S2-024** (the viewer.md §2 update sits in S2-024, which already owns viewer.md for §4.1, so one file has one task). S3-015 depends on both for OQ-6 and the chapter-bar CRs. If S2-023 is not approved (4-attempt cap), the pill stays at the poster centre, the planner drops S2-024's dependency on S2-023, and S2-024 records the fallback.
- **Constraint:** any motion value change found to be needed becomes a separate change request with its own review. It does not go into S2-023.
- **Consequence:** `check-tokens.mjs` asserts `design/motion/` equals `a6ae2b2`. From S2-023's first motion edit until S2-024 moves the baseline, that one check fails by design. All other checks must still pass (R-062).
- **Sources:** REV-S2-014-01 §5 DEF-06, §6 CR-1, CR-7, OQ-6; REV-S2-022-01 O-5; OD-004; check-tokens.mjs lines 27, 241–243.

### PD-021 — OQ-1: 4:5 inset-print sources need an ADR-0008 decision before S3-010 (proposed)
- **Status:** proposed 2026-12-30. It needs the fullstack-builder's technical assessment, which the orchestrator relays.
- **Context:** story.media.md OQ-1 and REV-S2-014-01 recommend per-aspect 4:5 encodes, because a 4:5 crop of the landscape ladder at DPR 2.75 needs the 1920 w file (about 200 KB). ADR-0008 / C-0008-6 says focal points are applied with `object-position` + `aspect-ratio` only, with no extra encodes, and a test enforces this.
- **Options:** (a) per-aspect 4:5 ladders generated at the focal point. This amends C-0008-6, because a focal change re-encodes the 4:5 ladder, and it affects R2 storage and admin ingest. (b) Keep one ladder and use height-aware `sizes`. This accepts heavier fetches on 4:5 prints, measured against the budget.
- **Planner recommendation:** (a) for the seed path, as the reviewer recommends, if the builder confirms the budget and the admin re-encode cost. Record it as ADR-0008 Amendment 2.
- **Gate:** S3-010 AC. The decision must be accepted before the build starts, and at 390 DPR 2.75 every 4:5 print must fetch a candidate at least as tall as its device-pixel height. If (a) is chosen, the pipeline change is planned as its own task, or as an S3-010 owned path, in sequence with S3-017 on process-seed-media.mjs.

### OD-006 — S2-023 owned_paths extended to design/motion/budgets.md:45 (orchestrator, task assignment)
- **Status:** accepted 2026-12-30.
- **Context:** S2-023 AC4 requires `git grep -n "4 swaps" design/motion` to return only historical lines. budgets.md:45 (the Tier 4 cell of the "Luminance events" row) still reads "≤ 4 swaps/s (≤ 2 pairs)". That is a v3 leftover contradicting the approved v4 §5.2 (≤ 3). No active task owns budgets.md.
- **Decision:** Add budgets.md to S2-023 owned_paths, limited to that cell plus one v4.1 change note. It is a text-only correction to the already-approved value; no budget value changes.
- **Consequences:** AC4 can be met in full. The S2-023 creative review covers the edit.

### PD-022 — REV-S2-014-02 / REV-S2-023-01 open defects: new S2-026 (ui) and S2-027 (motion); S2-024 scope unchanged; MOTION_COMMIT moves twice (accepted, reversible)
- **Status:** accepted 2026-12-30.
- **Context:** S2-014 (94.7, ee1437d) and S2-023 (94.1, 1e56ddc) are done with open defects DEF-S2-014-11 (medium; viewer film playing state, player-states §7 / viewer §4), DEF-S2-014-12..14 (low), DEF-S2-023-01 (medium; OQ-6 residual one-directional, before S3-015), DEF-S2-023-02..03 (low) and REV-S2-023-01 O-2 (320 px viewer pill label has no inner padding at the 168 px cap). S2-024 (ds-v1.4) is ready and already has 13 scope items. `check-tokens.mjs` diffs the whole of `design/motion/` against `MOTION_COMMIT`.
- **Decision:** (1) **Do not fold into S2-024.** DEF-S2-014-11 is a new state design with four capture sizes. Adding it would widen an S task that gates S3-010, S3-015 and S3-017, and a rejection would hold all three. S2-024 is dispatched unchanged; it gets only an out_of_scope line and a sequencing AC. (2) **New S2-026** (ui-ux-designer, S, creative; depends on S2-014, S2-024, S2-027) covers DEF-S2-014-11..14 and O-2. It edits page viewer.md §4 and component viewer.md §2 after S2-024, so the two never edit those files at once. (3) **New S2-027** (motion-designer, XS, creative; depends on S2-023, so it is ready) covers DEF-S2-023-01..03 as text only, in portfolio.md, signature-spec.md and budgets.md. It does not touch motion-tokens.md, so the verbatim check is unaffected. (4) **Graph:** S3-011 += S2-026, S2-027. S3-012 += S2-026. S3-015 += S2-027. S3-009 += S2-026 (DEF-14). S3-010 += S2-026 (DEF-12).
- **Baseline sequencing:** S2-024 moves `MOTION_COMMIT` a6ae2b2 → 1e56ddc as planned. S2-027 runs in parallel with S2-024 (disjoint: `design/motion/` vs `design/design-system/`, `design/prototypes/ui-home/` and the S2-024 page rows). The orchestrator commits S2-024's artifact_version **before** committing S2-027's edits. If S2-027 lands first, S2-024's check-tokens evidence runs in a clean worktree at S2-024's own commit. If S2-027 is already approved when S2-024's artifact is cut, S2-024 points `MOTION_COMMIT` at S2-027 directly. From S2-027's commit until S2-026 moves `MOTION_COMMIT` to S2-027's artifact_version, the single "design/motion/ differs" check-tokens FAIL is expected (R-062 window rule). Every other check must pass.
- **Alternatives rejected:** folding everything into S2-024 (wider review blast radius, and S2-024's motion baseline would have to wait for S2-027); giving the motion-designer check-tokens.mjs (outside motion-designer's paths).
- **Reversible:** yes. If S2-024 is rejected for reasons unrelated to these items, nothing changes here.
- **Sources:** evidence/reviews/REV-S2-014-02.md §5 (DEF-11..14); evidence/reviews/REV-S2-023-01.md §5 and O-2; design/design-system/tools/check-tokens.mjs lines 27 and 241–243.

## OD-007 — S2-008 not marked done on a PASS record with one AC partly met (2026-12-30, orchestrator)
QA-S2-008-01 is PASS 12/12, but QA states that AC3 ("a module reachable from src/studio or src/scripts-client") is only
partly met: the guard scans those directory trees and does not follow imports (DEF-S2-008-01). The done rule requires each
acceptance criterion to be checked, so the orchestrator does not tick AC3 and does not lower the AC. S2-008 returns to
in_progress for a small rework (gate attempt 2): the guard walks the static import graph from both roots. QA's verdict is
unchanged; a retest is bound to the rework commit. Reversible: if the planner amends AC3, the PASS record suffices.

### PD-023 — S2 open-item routing after S2-021/S2-024/S2-025/S2-027 results: new S2-028 … S2-032; S2-026 absorbs REV-S2-024-01 follow-ups; next build lanes (accepted, reversible)
- **Status:** accepted 2026-12-30.
- **Context:** S2-021 done with DEF-S2-021-02 (low), DEF-S2-021-03 (medium; registry `Email` does not delegate to `validateEmail`, feeds mailto) and QA deviation 3 (legal.document.body literals 120 / 30,000 clamped to 100 / 20,000). DEF-S2-004-01 (build does not type-check), DEF-S2-013-H1 (harness ENOENT), DEF-S2-005-03 (12 lint bypass forms), DEF-S2-027-01 and REV-S2-027-01 OQ-A (keydown recompute), REV-S2-024-01 (APPROVED 94.1 at 25ffa39) DEF-S2-024-01 (medium) + O-6 and OQ-1..OQ-4, and QA-S2-025-01 (PASS) DEF-S2-025-01/-02 (low) are open.
- **Decision:**
  1. **S2-028** (fullstack-builder, XS, qa; deps S2-005, S2-021; ready): DEF-S2-021-03, DEF-S2-021-02 and deviation 3 (literals aligned to 100 / 20,000, since the effective limit is already correct). S2-010, S2-011 and S2-017 depend on it, so no contact email is bound before parity. S2-007 is **not** held: it gains an AC that every seed email passes `validateEmail` directly, so S2-028 cannot break the seed, and the two run in parallel (disjoint files).
  2. **DEF-S2-004-01 → S2-017 AC** (`npm run check` exits 0 on the integrated commit; done-gate command list includes it). Proposed docs change for the orchestrator: add `npm run check` to the done-gate command list in docs/QUALITY-STANDARDS.md / the build handoff template now, so every remaining S2 implementation task is type-checked before S2-017.
  3. **DEF-S2-013-H1 → S2-017 AC**; qa-performance fixes it on its first touch of tests/qa/ (no separate task).
  4. **DEF-S2-005-03 → S2-031** (S3, P3, non-mandatory hardening).
  5. **DEF-S2-025-01/-02 → S2-030** (fullstack-builder, XS, qa; dep S2-025); S2-011 and S2-017 depend on it because DEF-S2-025-02 fails closed on entity-quoted inline styles S2-011 may emit.
  6. **OQ-A + DEF-S2-027-01 → S2-029**, a motion CR (motion-designer, XS, creative; dep S2-027; ready) rather than an S3-015 AC, because it adds a listener and needs its own review (REV-S2-027-01 §6). S3-015 depends on S2-029 and gains the gated item 16 (ii) AC.
  7. **REV-S2-024-01 DEF-S2-024-01 (+O-6), OQ-1, OQ-2, OQ-3, OQ-4 → S2-026** (complexity S → M), as the reviewer ruled. OQ-4 aligns the ui docs to portfolio.md@5828b4a:429; S2-026 never edits design/motion/ (a needed portfolio.md change goes to S2-029). S3-015 += S2-026 (OQ-3). S2-026 is set ready on the orchestrator's statement that S2-024 is approved and being marked done.
- **MOTION_COMMIT sequencing:** S2-026 keeps the 5828b4a target and is not made to wait for S2-029 (it gates S3-009..S3-012). S2-029 runs in parallel (disjoint: design/motion/portfolio.md vs design/ui, design-system, prototypes). The orchestrator commits S2-026's artifact_version before S2-029's edits; if S2-029 is approved first, S2-026 points MOTION_COMMIT at S2-029 instead. Otherwise **S2-032** (ui-ux-designer, XS) moves it to S2-029 afterwards, and is marked deferred if not needed. The R-062/R-063 single expected motion-equality FAIL applies until then; S2-017's check-tokens exit 0 AC closes it.
- **Alternatives rejected:** S2-026 depending on S2-029 (one fewer baseline move but delays the S3 viewer chain); folding the Email fix into S2-007 (S2-007 does not own src/lib/content/types.ts); folding DEF-S2-025-* into S2-011 (S2-011 is L and on the critical path; check-budgets.mjs is outside its paths).
- **Reversible:** yes.
- **Sources:** evidence/tests/QA-S2-021-01.md (deviations, rulings); evidence/reviews/REV-S2-024-01.md §6–§8; evidence/reviews/REV-S2-027-01.md §4–§6; evidence/tests/QA-S2-025-01.md; QA-S2-004-01; QA-S2-005-02; QA-S2-008-01.

## OD-008 — S2-007 may extend the S2-006 seed photo set from 3 to 6 (2026-12-30, orchestrator)
PD-011 needs at least 6 distinct seed photographs (3 Easel prints and 3 featured covers), but S2-006 shipped 3. The S2-007
builder added commit 89aa06e outside its owned_paths. It adds 3 CC0 photographs that are already in the S1-001 licence log to
SEED_SET in src/lib/media/config.mjs, regenerates seed-manifest.json with the unchanged script, and updates two test pins in
tests/unit/media: the exact id list and the count, 3 to 6. All new renditions use global q60 and build budgets PASS. Accepted
because it is reversible and adds no new licence. QA for S2-007 re-runs the S2-006 probes against 89aa06e. Also accepted as
demo data:
- category and project titles from the approved S1-008 design, flagged is_placeholder
- business_name "UB Photography", the project name; B1 styling remains a placeholder
