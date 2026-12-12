# S0-003: Free-tier, commercial-use infrastructure assessment

- **Task:** S0-003 · **Sprint:** S0 · **Author:** product-planner · **Written:** 2026-12-12
- **Status of this document:** draft for **user approval** (`required_approvals: user`). Nothing here is decided until
  the user approves it and S0-004 records the ADRs.
- **Method:** I read vendor pricing, docs and terms pages with WebFetch/WebSearch. **Every source was accessed on 2026-12-12.**
  Each claim is tagged with a source id `[Sx]` (see §11). If a source did not state something, it is marked
  **unverified**, and I did not fill it in from memory. Where I estimate something myself, it is labelled *(planner
  arithmetic)*.
- **What this task did not do:** no accounts were created, nothing was purchased or deployed, nothing was installed, no
  CLI was run against a vendor, and no other planning file was edited.
- **Not legal advice:** commercial-use findings are based on the terms text quoted here. Where it matters, the owner should read
  the terms before accepting them.

## 0. Planning assumptions used for sizing (to be confirmed by S0-002/S0-004)
- Low-traffic Indian small-business portfolio, mostly on mobile. Assumed traffic is a **PLACEHOLDER (owner to supply)**.
  For sizing I use 10,000 page views/month. At about 1.5 MB of media per view, that is about 15 GB/month of media
  egress *(planner arithmetic)*.
- Public pages are prerendered or cached and must still render photos, text and contact without client JS
  (`ARCHITECTURE-PRINCIPLES.md` §3). Only admin, the inquiry endpoint and revalidation need per-request compute.
- The candidate framework is Next.js (App Router), which is not yet decided (S0-004). Hosting notes call out
  Next.js-specific constraints where they matter.
- Admin users: 1–3 (owner and staff). Auth MAU limits are therefore irrelevant. MFA, RLS and signed URLs are the
  deciding factors.
- No online payments are planned. This matters for Cloudflare's free-service restriction on collecting card data, see C1.

---

## 1. Hosting (static + SSR)

| Criterion | **C1 Cloudflare Workers Free** (+ static assets) | **N1 Netlify Free** (credit-based) | **V1 Vercel Hobby** |
|---|---|---|---|
| Free-tier limits | 100,000 Worker requests/day; 10 ms CPU per HTTP request; 50 subrequests/invocation; **static-asset requests "free and unlimited"** [S1][S2]. KV free: 100k reads/day, 1k writes/day, 1 GB; D1 5 GB [S1] | 300 credits/month, hard limit, no purchase on Free. Bandwidth 20 credits/GB, 10k requests 2 credits, production deploy 15 credits, functions 10 credits/GB-h; form submissions not metered [S5]. ≈ 15 GB bandwidth **or** ≈ 20 deploys per month in total *(planner arithmetic)* | 100 GB fast data transfer, 1M function invocations, 4 active-CPU-h, 5,000 image transformations, 50k Web Analytics events/month [S8] |
| Commercial use on free tier | **Permitted. No restriction found.** The Self-Serve Subscription Agreement's only Free-Services-specific restriction is §2.2.1(h): do not "process or collect personal or business credit card information" on a property receiving Free Services [S4]. UB takes no payments, so this does not apply. | **No restriction found** in Terms of Use [S6]. The governing Self-Serve Subscription Agreement (PDF) could not be read, so this is **unverified** [S7] | **Prohibited.** ToS §4: "You shall only use the Services under a Hobby plan for your personal or non-commercial use." [S9] |
| Inactivity pausing | None stated [S1][S2] | None for inactivity. **The whole team pauses when credits run out**: no web requests, no form submissions, a "Site not available" page, and it resumes at the next cycle [S10]. Community reports describe projects staying paused after reset, a known credit-flag bug per user reports **(unverified officially)** [S11] | Hobby team "can be paused" when it exceeds limits, waits 30 days and "doesn't resume on its own" [S8a] |
| Failure modes | Over 100k/day: Error 1027, or the Worker is bypassed if the route is set "fail open". Over CPU: Error 1102 [S2]. Daily reset 00:00 UTC. **Bundle size:** the official limits page (dateModified 2026-11-25) reads "Worker size (uncompressed) | 64 MiB | 64 MiB" and "There is no compressed size limit" [S2]. The OpenNext docs still say "3 MiB on the Workers Free plan" (compressed) [S3]. The official Cloudflare page takes precedence, but the S0-004 spike must confirm it on a real deploy. **Terms risk:** the CDN may be limited if it serves "video or a disproportionate percentage of pictures" without Paid Services such as the Developer Platform, Images or Stream [S12]. See §3 | Credit exhaustion takes the **whole site offline**, including the inquiry form. A photography site serving images from Netlify would use up about 15 GB quickly *(planner arithmetic)* | Plan not eligible |
| Lock-in | Moderate. Workers runtime with Node compatibility; Next.js runs through the open-source `@opennextjs/cloudflare` adapter (Node.js runtime, supports Next 15 latest minor and all Next 16, App Router, SSR, ISR, image optimisation) [S3] | Low–moderate. Standard Next.js adapter. Netlify Forms are vendor-specific (avoid) | n/a |
| India edge | **22 Indian cities**, including Mumbai, New Delhi, Bangalore, Chennai, Hyderabad, Kolkata and Pune [S13] | India PoP (Mumbai) reportedly only on the Enterprise "High Performance" edge; a feature request for India nodes is open. Forum sources only, **unverified** [S14] | `bom1` Mumbai compute region exists [S15]. India PoP count not stated (**unverified**) |
| Security features | Free DDoS protection; Turnstile, Web Analytics and R2 on the same account (see below). WAF detail on Free: **unverified** | DDoS: **unverified** | n/a |
| Verdict | **Recommended**, subject to a CPU/bundle spike | **Fallback host**, but only with media served from R2, never from Netlify bandwidth | **Excluded** (non-commercial only) |

Notes:
- C1 design consequence: public routes must be **prerendered or served from cache as static assets** (unlimited and
  free). Dynamic Worker invocations are reserved for admin, the inquiry POST and on-publish revalidation. This keeps
  the 100k/day and 10 ms CPU limits safe, and it matches progressive enhancement. Whether Next.js SSR of admin pages
  stays within 10 ms CPU on Free is **unverified**. This becomes a measured spike (proposed task below). Local
  `wrangler dev` does not necessarily enforce production CPU limits (**unverified**), so the spike must measure on a
  real deployment, which in turn needs a user-approved account and deployment task.
- **Render Free (4th option, also checked):** spins down after 15 min without traffic (≈ 1 min wake-up), 750 instance-hours/month,
  free Postgres expires after 30 days, and the docs say "Do not use them for production applications" [S62].
  **Excluded** for production.
- Vercel Hobby is excluded entirely. The restriction was re-confirmed at https://vercel.com/terms §4: "You shall only use
  the Services under a Hobby plan for your personal or non-commercial use." [S9] That includes Vercel Web Analytics and Vercel Image Optimization on Hobby,
  because the plan-level non-commercial restriction covers every Hobby service [S9].

## 2. Database + auth (+ RLS, MFA)

| Criterion | **NE Neon Free** (Postgres) + **Better Auth** (in-app library) | **SB Supabase Free** (Postgres + Auth + Storage) |
|---|---|---|
| Free-tier limits | 1 GB Postgres per project (20 GB account total); 100 CU-hours/project/month (≈ 400 h at 0.25 CU); 5 GB public egress/project/month, **shared across Postgres, Object Storage and Functions**; 10 branches/project; 100 projects; Object Storage 5 GB/project; managed auth up to 60k MAU [S16][S17] | 500 MB database (shared CPU, 500 MB RAM); 5 GB egress + 5 GB cached egress; 1 GB file storage, **50 MB max upload (cannot be raised on Free)**; 50k MAU; 500k Edge Function invocations; 2 active projects; **no automatic backups**; 1-day log retention; **image transformations not included** [S18][S19] |
| Commercial use | **No restriction found** in the ToS [S20]. Free is described as for "Prototypes, side projects, and small teams", which describes an audience and does not restrict use [S16] | **No free-plan restriction found.** Terms limit use to "Customer's internal business purposes" and describe the Services as "designed and offered primarily for business and professional use" [S21]. Note: the fetched terms page carried no "last updated" date, and one extraction contained an unexplained reference to another vendor's name. Re-read the terms before approval [S21] |
| Inactivity pausing | **No pausing.** Compute **scales to zero after 5 min of inactivity (cannot disable)** and restarts on the next query (cold start; latency not stated, **unverified**) [S16][S17] | **Pauses after 1 week** of insufficient database activity; restorable for up to **1 year** after pausing [S22]. An older 2024 changelog said 90 days, and the current docs say 1 year [S22]. Whether a paused project serves any requests is **unverified** (assume no) |
| Failure modes | CU-hours used up → compute suspended until next period. Egress used up → compute suspended and **HTTP 402**. Storage cap → writes fail, data kept [S17] | Paused project → admin, inquiry storage and auth fail until the owner restores it manually. Free-plan behaviour on exceeding quotas is **not documented** (**unverified**) [S23][S24] |
| Lock-in | Low. Standard Postgres. Better Auth is MIT-licensed [S25] and runs inside the app, so its tables live in our own DB and are portable to any Postgres | Moderate. Standard Postgres, but RLS policies typically use `auth.uid()`/`auth.jwt()` and Supabase Auth/Storage APIs. Region cannot be changed after creation [S26] |
| India latency | **No India region.** Nearest is Singapore `aws-ap-southeast-1` (region requests via support) [S27]. Mumbai–Singapore RTT is **unverified** | **Mumbai `ap-south-1` available** [S26] |
| MFA | Better Auth two-factor plugin: **TOTP** (authenticator app) and OTP via email/phone, plus backup codes [S28]. No cost (library) | **TOTP is free and on by default:** "TOTP MFA API is free to use and is enabled on all Supabase projects by default." [S60]. Phone MFA is a paid add-on on Pro/Team [S30] |
| RLS | Standard Postgres RLS is available, since it is a Postgres feature. With in-app auth, policies key off a per-transaction setting (for example `set_config`). The pattern and its effort must be confirmed by fullstack-builder in S0-004 (**unverified** for Neon specifically) | Native and documented. AAL2 can be enforced by a restrictive policy `(select auth.jwt()->>'aal') = 'aal2'` [S29] |
| Signed URLs | n/a (storage is separate, see §3) | `createSignedUrl` with expiry for private buckets; individual URLs cannot be revoked (rotate the key or move the object) [S31]. Signed **upload** URLs are not covered on the fetched page (**unverified**) |
| Resumable uploads | n/a (see R2 in §3a) | TUS supported ("Supabase Storage implements the TUS protocol"), 6 MB chunk size, upload URL valid up to 24 h [S61]. **Availability on Free is not stated** (**unverified**). The 50 MB Free file cap still applies [S19] |
| Verdict | **Recommended** (no pausing, portable) | **Fallback** (best India locality and native RLS, but 7-day pausing) |

Why Neon over Supabase despite Supabase's Mumbai region: a low-traffic business site may get no inquiries and no
admin logins for over a week. Under Supabase Free, that pauses the project, which **silently breaks the inquiry form
and the CMS**. That conflicts with business objective #1 (inquiries) and R-004. The latency cost of Singapore affects
only admin actions and the inquiry POST, because public pages are prerendered and cached at Indian edges. Keep-alive
pings to defeat pausing are **not** proposed: whether they are acceptable under Supabase's terms is **unverified**,
and they would be fragile.

## 3. Media storage, image delivery and transformations

### 3a. Object storage

| Criterion | **R2 Cloudflare R2** | **SBS Supabase Storage** | **NOS Neon Object Storage** |
|---|---|---|---|
| Free limits | 10 GB-month Standard storage, 1M Class A and 10M Class B ops/month, **egress free** [S32] | 1 GB, 50 MB max file, counts toward 5 GB egress [S18][S19] | 5 GB/project, but egress is shared in the 5 GB project cap [S16][S17] |
| Commercial use | As C1 [S4] | As SB [S21] | As NE [S20] |
| Pausing | None stated | Pauses with the project (SB) | Compute suspension on egress cap (NE) [S17] |
| Failure modes / billing | **Activation goes through an "R2 subscription" checkout flow; free-tier usage appears on invoices at $0.00** [S33]. Whether a **payment method is required** is **unverified**. Usage beyond the free tier is billed, and **no hard cap was found** (**unverified**), so this is a spend risk. `r2.dev` URLs are "rate-limited" and "for development purposes" only. Production needs a **custom domain that is a zone on the same Cloudflare account** (partial CNAME setup allowed) [S34] | 1 GB is too small for originals plus renditions of a photo portfolio *(planner arithmetic: 300 originals × ~15 MB ≈ 4.5 GB)*. 50 MB cap blocks film uploads | 5 GB egress is too small to serve portfolio media *(planner arithmetic vs. ~15 GB/month)* |
| Lock-in | Low (S3-compatible API, per `ARCHITECTURE-PRINCIPLES.md` §7). S3 presigned URLs for scoped uploads/downloads: **unverified** (page not fetched) | Moderate | Moderate (new product; GA Sept 2026 per a third-party tracker, **unverified**) [S35] |
| India edge | Cloudflare network, 22 Indian cities [S13] (when served via the custom-domain zone) | CDN for public buckets [S31]. India PoPs **unverified** | **unverified** |
| Verdict | **Recommended** (needs user decision on billing setup, D3) | Fallback for small admin assets only | Not recommended for media |

**Cloudflare CDN terms caveat (applies to R2, Workers and Images):** non-Enterprise customers must use Paid Services
"(e.g., the Developer Platform, Images, and Stream)" to serve video and large files via the CDN. Cloudflare may limit
the CDN if it serves "video or a disproportionate percentage of pictures…" without them [S12]. Cloudflare's 2023
terms-update post names R2 as a qualifying host [S36]. Whether **free-tier** R2 and Workers usage counts as a "Paid
Service" under the current wording is **unverified**. This is recorded as a new risk (§9, proposed R-014), mitigated
by serving video from Mux (§4) rather than from R2.

### 3b. Image delivery and transformations

| Criterion | **PG Pre-generated renditions** (stored in R2) | **CFI Cloudflare Images transformations** | **CL Cloudinary Free** | (Supabase / Vercel) |
|---|---|---|---|---|
| Free limits | No vendor quota. Uses R2 storage/ops (§3a) | **5,000 unique transformations/month**. Images storage is **paid only**; Free transforms images stored elsewhere, e.g. R2 [S37] | 25 credits/month; 1 credit = 1,000 transformations **or** 1 GB storage **or** 1 GB bandwidth; 3 users; no card [S38] | Supabase: transformations not on Free [S18]. Vercel Hobby: non-commercial [S9] |
| Commercial use | n/a (own pipeline) | As C1 [S4] | Use "solely for your business purposes for websites and mobile applications" that you own or operate. Resale prohibited [S39]. No free-plan-specific restriction found | Excluded |
| Pausing | None | None | None stated | — |
| Failure modes | Pipeline bug → missing renditions (caught by QA). Re-crop requires regeneration | Over 5,000: cached variants still serve; new ones return **error 9422** (no charge); `onerror` can redirect to the original [S37]. Default source must be the same zone [S40] | Behaviour at credit exhaustion **unverified** [S39]. 25 GB of bandwidth credit is shared with storage and transforms | — |
| Lock-in | Lowest (plain files, any CDN) | Moderate (URL format), originals stay portable in R2 | High (URL API, managed storage) | — |
| India edge | Cloudflare (via R2 custom domain) [S13] | Cloudflare [S13] | **unverified** | — |
| Verdict | **Recommended**: fixed widths × AVIF/WebP/JPEG + focal-point crops generated at upload/publish time, with explicit width/height stored in DB (supports CLS ≤ 0.1 and the focal-point requirements in ADMIN §1) | **Fallback 1** (zero-code fallback, quota-limited) | **Fallback 2** | Excluded |

Where renditions are generated (browser-side WASM encoder in the admin, a Node script using `sharp`, or a server
route) is an **S0-004 media-pipeline ADR** decision. It needs the builder's licence and fitness check (R-007).
`sharp` is a native npm package and would **not** run inside a Workers request (**unverified** for current versions).
**Neither path needs Docker or ffmpeg.**

Upload-time generation options compatible with the recommended Cloudflare host (for the S0-004 ADR):
(i) **seed/build assets:** `sharp` in a local Node script (`scripts/process-seed-media.mjs`, per builder assessment),
with no host involvement; (ii) **admin uploads:** call Cloudflare Images transformations once at ingest for each rendition and
persist the results to R2, so quota is spent only at ingest (≈ 5,000 renditions/month, e.g. ~400 photos × 12 renditions *(planner
arithmetic)*). Whether an ingest-time transformation via a Worker binding counts against the same 5,000 quota is
**unverified**; (iii) browser-side encoding in the admin (builder flags AVIF canvas support as unverified; thumbnails/posters only);
(iv) if S0-004 requires server-side `sharp` at ingest, the host must be a Node runtime. See §8a.

## 4. Video delivery

| Criterion | **MX Mux Video Free** | **YT YouTube embed** (privacy-enhanced, click-to-load facade) | **R2V MP4 files in R2** | **CFS Cloudflare Stream** |
|---|---|---|---|---|
| Free limits | **Up to 10 on-demand assets** (any duration); **100,000 delivery minutes/month**; delivery **capped at 1080p**; no card required; auto-captions, Mux Player, engagement analytics [S41][S42][S43] | No quota stated (**unverified**) | R2 limits (§3a) | **No free tier.** $5/month per 1,000 minutes stored (prepaid), $1 per 1,000 minutes delivered [S44] |
| Commercial use | No restriction mentioned. Mux's own examples include "a portfolio site" [S42] | Owners may "use your Content to promote your business or artistic enterprise" and show videos "through the embeddable YouTube player". No selling ads/sponsorships on pages where YouTube content is the primary basis [S45] | Cloudflare CDN video clause risk (§3a) [S12] | Paid |
| Pausing | None stated | None | None | — |
| Branding | **Small "Mux" badge in the corner of Mux Player on Free**. Adding a card removes it (no re-upload) and keeps the free minutes [S42] | YouTube player chrome and branding; related-video behaviour (**unverified** for current player) | None | — |
| Failure modes | What happens at the 10-asset or minute limit is **not stated** (**unverified**) [S42] | Third-party script weight and cookies on play (performance and privacy). Embed can be blocked by networks | No adaptive bitrate; owner must supply pre-encoded files (no local ffmpeg, R-011); terms risk | — |
| Lock-in | Moderate (assets re-uploadable; standard HLS playback) | Moderate | Low | — |
| India edge | Mux CDN India presence **unverified** | **unverified** | Cloudflare [S13], subject to terms risk | — |
| Verdict | **Recommended** for films and hero loops: hosted encoding plus adaptive streaming means **no ffmpeg locally** | **Fallback** if the 10-asset cap or badge is unacceptable | Not recommended until Cloudflare confirms free-tier R2 video is permitted | Excluded (paid) |

Creative impact: the Mux badge and YouTube chrome are user-facing visuals. creative-reviewer must assess them
during design (S1+). Whether to add a card to remove the badge is decision **D4**. Posters: Mux thumbnail images
are **unverified** (page not fetched). Otherwise the owner uploads a poster image, which goes through the image pipeline.

## 5. Transactional email (inquiry notifications, admin auth emails)

| Criterion | **RS Resend Free** | **BR Brevo Free** | **PM Postmark Developer** |
|---|---|---|---|
| Free limits | 3,000 emails/month, **100/day**, 3 custom domains, 30-day data retention [S46] | **300 emails/day** ("Free email API for developers—300 emails/day to start") [S47]. Brevo branding/footer on Free: **unverified**. Pricing page did not render [S48] | 100 emails/month, never expires, "No overages allowed" [S49] |
| Commercial use | No Free-tier commercial restriction. "Free Tier accounts are subject to usage limits and feature restrictions" [S50] | **unverified** (terms not fetched) | **unverified** (terms not fetched) |
| Pausing | None stated | **unverified** | None ("doesn't expire") [S49] |
| Failure modes | Behaviour at the 100/day cap is **not stated** [S46]. Account suspension "for any reason whatsoever" (§22) [S50]. Needs a verified sending domain (owner's domain, **PLACEHOLDER**) | **unverified** | Hard stop at 100/month |
| Lock-in | Low. Send through a thin adapter interface so the provider is swappable | Low (SMTP/API) | Low |
| Verdict | **Recommended** | **Fallback 1** | **Fallback 2** (very low volume) |

Design rule (for S0-004/S3): an inquiry is **stored first, then notified**. An email failure or quota hit must never
lose an inquiry. It is visible in the admin inbox, and the failure is logged.

## 6. Spam protection (inquiry form)

| Criterion | **TS Cloudflare Turnstile Free** | **HC hCaptcha Basic** | **RC Google reCAPTCHA Essentials** |
|---|---|---|---|
| Free limits | **Unlimited challenges**, up to **20 widgets/account**. Usable "independently without requiring other Cloudflare services" [S51] | Basic volume limit **not stated** [S52] | **10,000 assessments/month per organization** [S53] |
| Commercial use | Free plan is "suitable for personal sites, small to medium businesses, and most production applications" [S51] | **unverified** | **unverified** (behaviour after 10k not stated; Premium requires billing) [S53] |
| Pausing | None | None stated | None stated |
| Privacy | Not stated on fetched page (**unverified**) | Basic "Complies with GDPR, CCPA, LGPD, PIPL, and more" [S52] | **unverified** |
| Failure modes | Third-party script unavailable → server must fail *closed* for the token but keep the page usable; the WhatsApp/tel:/mailto: links remain as alternatives. Accessibility of challenges: **unverified**, QA must test | Same | Same; quota cap |
| Lock-in | Low (verify-token API) | Low | Low |
| Verdict | **Recommended**, always combined with a honeypot field, server-side Zod validation and per-IP rate limiting (QUALITY-STANDARDS §6) | **Fallback** | Not recommended (quota plus extra Google account) |

## 7. Analytics (privacy-friendly, must measure inquiry actions)

Requirement: form submit, WhatsApp tap, call tap and email tap must be measurable (PRODUCT-REQUIREMENTS, "inquiry conversion").

| Criterion | **CWA Cloudflare Web Analytics** + first-party conversion counters | **UM Umami Cloud Hobby** | **VWA Vercel Web Analytics (Hobby)** |
|---|---|---|---|
| Free limits | Free. Soft limit 10 sites/account; 6 months of access; unsampled ingestion with query-time sampling [S54][S55]. **No custom events** ("Not yet…") [S55] | 100k events/month, 1 website, 6-month retention, **custom events included**. Collection pauses at the limit until next month. Self-host is free under MIT [S56] | 50k events; **custom events not on Hobby** [S57] |
| Commercial use | As C1 [S4] | "nothing in these Legal Terms restricts commercial use of the Services" [S58] | **Prohibited** (Hobby) [S9] |
| Pausing | None | Collection pauses at the event limit [S56] | Collection pauses after the limit + 3-day grace, resumes after 7 days [S57] |
| Privacy | "does not collect or use your visitors' personal data"; works without Cloudflare proxy/DNS [S54]. Cookie use **not stated** (**unverified**) [S55][S59] | Cookie use: **unverified** (not on fetched pages) | — |
| Lock-in | Low | Low (MIT self-host path) | — |
| Verdict | **Recommended.** Page views and Core Web Vitals come from CWA. The four inquiry actions are counted first-party in our own Postgres (anonymous counters: action, page, timestamp; **no PII**, no cookies). No extra vendor | **Fallback** (one more account, but adds custom events) | Excluded |

Indian privacy law (DPDP Act) implications for the inquiry form (personal data) and analytics are **unverified/out of
scope here**. They are flagged for S0-006 (risk register) and need an owner-supplied privacy notice
(`PLACEHOLDER — owner to supply`).

---

## 8. Recommended set, rationale and fallbacks

| Component | Recommended | Rationale | Fallback |
|---|---|---|---|
| Hosting | **Cloudflare Workers Free** (static assets + OpenNext Worker if Next.js) | Only free tier checked that explicitly permits commercial use and has unlimited static requests and 22 Indian edge cities [S1][S4][S13] | **Netlify Free**, with media kept on R2 to protect the 300-credit cap [S5][S10] |
| Database | **Neon Free Postgres** (Singapore) | No inactivity pausing; standard Postgres; portable [S16][S17] | **Supabase Free** (Mumbai), accepting 7-day pausing [S22][S26] |
| Auth (+ MFA) | **Better Auth** (MIT, in-app) with TOTP 2FA + backup codes; Postgres RLS as defence in depth | No vendor auth lock-in, MFA at no cost [S25][S28] | **Supabase Auth** (TOTP free [S60]; native RLS/AAL2 [S29]) |
| Media storage | **Cloudflare R2** (custom-domain zone) | 10 GB free, **zero egress**, Indian edges, S3-compatible [S32][S34] | Supabase Storage (1 GB, 50 MB/file) for small assets only [S18][S19] |
| Image delivery | **Pre-generated renditions** (AVIF/WebP/JPEG, fixed widths, focal crops) in R2 | No quota, portable, explicit dimensions | Cloudflare Images transformations (5,000 unique/month) [S37] → Cloudinary Free [S38] |
| Video delivery | **Mux Video Free** (≤ 10 assets, 100k min/month, 1080p, badge) | Hosted encoding plus adaptive streaming; no ffmpeg; avoids Cloudflare CDN video clause [S41][S42][S12] | YouTube privacy-enhanced embed behind a click-to-load facade [S45] |
| Transactional email | **Resend Free** (100/day, 3,000/month) | Simple API, commercial not restricted [S46][S50] | Brevo Free (300/day) [S47] → Postmark Developer (100/month) [S49] |
| Spam protection | **Cloudflare Turnstile Free** + honeypot + rate limit + Zod | Unlimited, free, same account as hosting [S51] | hCaptcha Basic [S52] |
| Analytics | **Cloudflare Web Analytics** + first-party anonymous conversion counters | Free, no personal data, no extra vendor [S54][S55] | Umami Cloud Hobby (custom events) [S56] |

**Vendor/account count for the recommended set:** 4 accounts: Cloudflare (hosting, R2, Turnstile, Web Analytics), Neon,
Resend, Mux. Better Auth is a library (no account).

**Local development: Docker and ffmpeg (R-010, R-011)**
- **Docker: not required.** The recommended stack has no containerised service. Development options for S0-004 to
  choose between: (a) a Neon dev **branch** (needs the user-approved Neon account), or (b) an in-process Postgres for
  tests/offline dev (for example PGlite; licence and fidelity **unverified**, builder to check in S0-004). R-010 can be
  closed by the S0-004 data ADR if either is chosen.
- **ffmpeg: not required.** Video encoding, renditions and streaming are done by Mux. Image renditions do not use
  ffmpeg. R-011 can be closed by the S0-004 media ADR if Mux is accepted. If the user rejects Mux and chooses
  self-hosted MP4, the owner must supply pre-encoded files or approve an ffmpeg install (separate user task).

**Cost guardrails (no spend):** prefer accounts with no payment method. Where a vendor needs a card (possibly R2,
**unverified**), that is a user decision (D3) and must come with a usage alert/budget task before any upload.

## 8a. Answers to the open questions in `docs/technical/S0-stack-assessment.md` (fullstack-builder, relayed by orchestrator)

| # | Builder question | Answer from primary source (accessed 2026-12-12) |
|---|---|---|
| 1 | Vercel Hobby non-commercial? | **Confirmed.** https://vercel.com/terms §4: "You shall only use the Services under a Hobby plan for your personal or non-commercial use." [S9] |
| 2 | Supabase free-plan commercial use? | **No free-plan-specific restriction found.** Terms limit use to "Customer's internal business purposes" and describe the Services as "designed and offered primarily for business and professional use" [S21]. The pricing page is silent [S18]. Running one's own business website is consistent with that wording (planner reading, not legal advice) |
| 3 | Supabase TOTP MFA on Free? | **Yes.** "TOTP MFA API is free to use and is enabled on all Supabase projects by default." [S60] Phone MFA is a paid add-on [S30] |
| 4 | Supabase TUS resumable uploads on Free? | TUS is supported (6 MB chunks, 24 h upload URL) [S61]. **Free-plan availability is not stated (unverified).** The Free 50 MB per-file cap applies regardless [S19] |
| 5a | Workers Free limits | Official page: **10 ms CPU per HTTP request**, **100,000 requests/day**, Worker size **64 MiB uncompressed, "no compressed size limit"** [S2]. The builder's "3 MB gzip" figure matches the OpenNext docs [S3], **not** the current official Cloudflare limits page. Treat 64 MiB as authoritative; confirm in the hosting spike |
| 5b | Is there a free AND commercial-use **Node runtime** host? | **Only Netlify Free** among those checked: Netlify Functions run on AWS Lambda Node.js (new sites default to Node 24 per a July 2026 changelog, via search summary) [S63], and no commercial restriction was found [S6], **but** the 300-credit hard cap pauses the whole site [S5][S10], and running `sharp` in Netlify Functions is **unverified**. Vercel Hobby: Node runtime but non-commercial [S9]. Render Free: "Do not use them for production applications" [S62]. Cloudflare Workers: not a full Node runtime, so native `sharp` cannot run there (**unverified**, consistent with builder assessment) |
| 5c | Implication for Next.js vs Astro and where `sharp` runs | Not decided here (S0-004). Infrastructure facts: on the recommended Cloudflare host, `sharp` can run only **outside the request path** (local seed script, i), and admin-upload renditions need option (ii) or (iii) in §3b. If S0-004 requires `sharp` at ingest on the server, the only free and commercial host found is Netlify Free, with its credit cap. That suggests a static-first public site (Astro, or Next with full prerender) as the lower-risk pairing with Workers Free. The 10 ms CPU limit remains the deciding spike metric for Next SSR admin pages |
| 6 | An S3-compatible store with larger free quotas than Supabase (1 GB / 5 GB egress)? | **Yes: Cloudflare R2.** 10 GB-month storage, 1M Class A + 10M Class B ops/month, **egress free** [S32]. S3-compatible. Production needs a custom-domain zone on Cloudflare [S34]. Card requirement and over-quota billing cap **unverified** (D3). Neon Object Storage (5 GB) shares a 5 GB/month egress cap [S16][S17], so it is not suitable for media |

Consequences for the builder's proposals: the builder's default of **Supabase** for data/auth/storage conflicts
with this assessment's recommendation (Neon + Better Auth + R2), mainly because of 7-day pausing [S22] and the 1 GB
storage / 50 MB file / 5 GB egress limits [S18][S19]. The builder's own fallback (Neon or plain Postgres) aligns with
it. The builder's upload limit "video ≤ 50 MB (Supabase free limit)" no longer binds if video goes to Mux (§4). If
S0-004 keeps Supabase, D2 must be decided by the user with the pausing consequence stated. Better Auth was assessed
here instead of Auth.js (builder fallback). The builder should compare the two in S0-004 (licence, MFA support, maintenance).

## 9. Risks: proposed changes for S0-006 (I did not edit RISK-REGISTER.md)
- **R-004** (free-tier terms): update mitigation to "S0-003 assessment done; fallbacks per component in §8". Trigger
  unchanged.
- **Proposed R-014:** Cloudflare CDN terms limit serving video or a "disproportionate percentage of pictures" without
  Paid Services; free-tier R2/Workers qualification unverified [S12][S36]. L: L–M, I: H. Mitigation: video on Mux;
  ask Cloudflare or read the Developer Platform terms before launch. Fallback storage/CDN path.
- **Proposed R-015:** Workers Free 10 ms CPU and bundle-size limit (sources conflict: 3 MiB compressed vs. 64 MiB
  uncompressed) may not fit Next.js SSR for admin [S2][S3]. L: M, I: H. Mitigation: prerender public routes; a
  hosting spike on a real deployment before S2 build. Fallback Netlify.
- **Proposed R-016:** R2 billing beyond the free tier with no confirmed hard cap; possible card requirement [S32][S33].
  L: L, I: M. Mitigation: usage alert, rendition size budgets, user decision D3.
- **Proposed R-017:** Neon has no India region; admin/inquiry latency to Singapore plus scale-to-zero cold start [S17][S27].
  L: M, I: L. Mitigation: public pages cached at edge; inquiry POST tolerant of 1–2 s; measure in spike.
- **Proposed R-018:** Mux Free 10-asset cap and badge [S42]. L: M, I: M. Mitigation: curate ≤ 10 films; D4; YouTube facade fallback.
- **Proposed R-019:** Third-party email daily cap (Resend 100/day) during spam bursts [S46]. L: L, I: M. Mitigation: Turnstile +
  rate limit; inquiries stored before notifying.

## 10. Decisions requested from the user

1. **D1: Approve the recommended infrastructure set in §8** (or name the components to change). Approving it
   creates **no accounts** and authorises **no spend or deployment**.
2. **D2: Database locality vs. pausing:** accept Neon (Singapore, no pausing) over Supabase (Mumbai, pauses after
   7 days of low activity)?
3. **D3: R2 billing setup:** if Cloudflare requires a payment method to enable R2, may one be added (with a usage
   alert and no paid features), or should media use a fallback?
4. **D4: Mux badge:** accept the "Mux" badge on Free, or later approve adding a card to remove it (free minutes
   continue per [S42]), or use the YouTube facade instead?
5. **D5: Domain:** does the owner already own a domain (`PLACEHOLDER — owner to supply`)? A domain is needed as a
   Cloudflare zone for the R2 custom domain [S34] and for the Resend sending domain. Registering one is a
   **purchase** and needs explicit approval.
6. **D6: Analytics approach:** accept Cloudflare Web Analytics + anonymous first-party conversion counters (no cookies
   set by us), or prefer Umami?

**Future user-approval tasks (each separate; proposed for S0-007 to create. No IDs assigned here; none executed):**

| # | Proposed task | Approval needed for | Earliest need |
|---|---|---|---|
| UA-1 | Create Cloudflare account | account creation | hosting spike (before S2 build) |
| UA-2 | Enable R2 subscription on Cloudflare (D3) | account feature + possible payment method | first media upload feature |
| UA-3 | Add/transfer owner domain to Cloudflare as a zone (D5) | DNS change; **purchase** if a new domain | R2 custom domain / email domain |
| UA-4 | Create Neon account and project (region Singapore) | account creation | S2 data work / dev branch |
| UA-5 | Create Resend account and verify sending domain (DNS records) | account creation + DNS | inquiry notification feature |
| UA-6 | Create Mux account (Free) | account creation | first video feature |
| UA-7 | Create Turnstile widget and Web Analytics site in the Cloudflare account | service enablement | inquiry form / launch |
| UA-8 | First deployment (spike/preview) to Cloudflare Workers | deployment | hosting spike |
| UA-9 | Production deployment | deployment | release |

**Proposed non-user task for S0-007:** "Hosting spike: deploy a minimal Next.js-on-Workers build with one prerendered
page, one admin SSR page and one POST route; record measured CPU ms, bundle size and cold-start latency to Neon"
(depends on UA-1, UA-4, UA-8; agent fullstack-builder; QA required).

## 11. Sources (all accessed 2026-12-12)

| Id | URL | Used for |
|---|---|---|
| S1 | https://developers.cloudflare.com/workers/platform/pricing/ | Workers Free requests, CPU, static assets, KV/D1 |
| S2 | https://developers.cloudflare.com/workers/platform/limits/ | Error 1027/1102, fail open/closed, 64 MiB size, subrequests |
| S3 | https://opennext.js.org/cloudflare | Next.js support; "3 MiB on the Workers Free plan" |
| S4 | https://www.cloudflare.com/terms/ | Self-Serve agreement; Free Services §2.2.1(h) |
| S5 | https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ | Netlify Free credits and costs |
| S6 | https://www.netlify.com/legal/terms-of-use/ | No commercial restriction found |
| S7 | https://www.netlify.com/legal/self-serve-subscription-agreement/ | **Could not be read** (PDF did not extract) |
| S8 | https://vercel.com/docs/plans/hobby | Hobby limits |
| S8a | https://vercel.com/docs/limits/fair-use-guidelines | Hobby pausing |
| S9 | https://vercel.com/legal/terms and https://vercel.com/terms (both fetched) | §4 Hobby non-commercial |
| S10 | https://docs.netlify.com/manage/accounts-and-billing/billing/resume-paused-projects/ | Netlify pause behaviour |
| S11 | https://answers.netlify.com/t/project-remains-paused-after-credits-reset-300-300-credits-available/166289 | User reports of stuck pauses (community, unofficial) |
| S12 | https://www.cloudflare.com/service-specific-terms-application-services/ | CDN video/pictures clause |
| S13 | https://www.cloudflare.com/network/ | 22 Indian cities |
| S14 | https://answers.netlify.com/t/is-there-a-list-of-where-netlifys-cdn-pops-are-located/855 | Netlify India PoP (forum, unverified) |
| S15 | https://vercel.com/docs/regions | `bom1` Mumbai |
| S16 | https://neon.com/pricing | Neon Free limits |
| S17 | https://neon.com/docs/introduction/free-plan | Neon Free limits and limit behaviour |
| S18 | https://supabase.com/pricing | Supabase Free limits, pausing, no transformations |
| S19 | https://supabase.com/docs/guides/storage/uploads/file-limits | 50 MB Free upload cap |
| S20 | https://neon.com/terms-of-service | Neon ToS (no free restriction found) |
| S21 | https://supabase.com/terms | Supabase terms (internal business purposes) |
| S22 | https://supabase.com/docs/guides/platform/free-project-pausing (and https://supabase.com/changelog/27497-paused-free-plan-projects-are-restorable-for-90-days) | 1-week pause, 1-year restore (older 90-day) |
| S23 | https://supabase.com/docs/guides/platform/billing-on-supabase | Quota behaviour not stated |
| S24 | https://supabase.com/docs/guides/platform/cost-control | Spend cap Pro only |
| S25 | https://github.com/better-auth/better-auth | MIT licence |
| S26 | https://supabase.com/docs/guides/platform/regions | Mumbai region; region immutable |
| S27 | https://neon.com/docs/introduction/regions | Neon regions (no India) |
| S28 | https://www.better-auth.com/docs/plugins/2fa | TOTP/OTP/backup codes |
| S29 | https://supabase.com/docs/guides/auth/auth-mfa | TOTP, phone, AAL2 RLS policy |
| S30 | https://supabase.com/docs/guides/platform/manage-your-usage/advanced-mfa-phone | Phone MFA paid add-on |
| S31 | https://supabase.com/docs/guides/storage/serving/downloads | Signed URLs, revocation, CDN for public buckets |
| S32 | https://developers.cloudflare.com/r2/pricing/ | R2 free tier, free egress |
| S33 | https://developers.cloudflare.com/billing/understand/how-billing-works/ (via search summary; also https://developers.cloudflare.com/r2/get-started) | R2 subscription checkout; $0.00 line items |
| S34 | https://developers.cloudflare.com/r2/buckets/public-buckets/ | Custom-domain zone requirement; r2.dev dev-only |
| S35 | https://neon.com/docs/storage (via search summary; GA date from a third-party tracker) | Neon Object Storage |
| S36 | https://blog.cloudflare.com/updated-tos | 2023 ToS update naming R2 (via search summary) |
| S37 | https://developers.cloudflare.com/images/pricing/ | 5,000 unique transformations; 9422; storage paid |
| S38 | https://cloudinary.com/pricing | Cloudinary Free credits |
| S39 | https://cloudinary.com/tos | Cloudinary business-use licence |
| S40 | https://developers.cloudflare.com/images/transform-images/ | Same-zone default |
| S41 | https://www.mux.com/docs/changelog/video-free-plan | Mux Free 10 assets, 100k minutes |
| S42 | https://www.mux.com/blog/free-plan | 1080p cap, badge, no card, portfolio example |
| S43 | https://www.mux.com/pricing | 100k free delivery minutes |
| S44 | https://developers.cloudflare.com/stream/pricing/ | Stream pricing (no free tier) |
| S45 | https://www.youtube.com/static?template=terms | YouTube business/embed terms |
| S46 | https://resend.com/pricing | Resend Free limits |
| S47 | https://www.brevo.com/features/email-api/ (page title via search) | Brevo 300/day |
| S48 | https://www.brevo.com/pricing/ | **Did not render plan details** |
| S49 | https://postmarkapp.com/pricing | Postmark Developer plan |
| S50 | https://resend.com/legal/terms-of-service | Resend terms |
| S51 | https://developers.cloudflare.com/turnstile/plans/ | Turnstile Free |
| S52 | https://www.hcaptcha.com/pricing | hCaptcha Basic |
| S53 | https://docs.cloud.google.com/recaptcha/docs/compare-tiers | reCAPTCHA 10k/month |
| S54 | https://developers.cloudflare.com/web-analytics/about/ | CWA free, no personal data, no proxy needed |
| S55 | https://developers.cloudflare.com/web-analytics/faq/ | No custom events, 10-site soft limit, retention |
| S56 | https://umami.is/pricing | Umami Hobby, MIT self-host |
| S57 | https://vercel.com/docs/analytics/limits-and-pricing | Vercel WA Hobby |
| S58 | https://umami.is/terms | Umami commercial use |
| S59 | https://www.cloudflare.com/privacypolicy/ | No Web Analytics cookie statement |
| S60 | https://supabase.com/docs/guides/auth/auth-mfa/totp | TOTP free and enabled on all projects |
| S61 | https://supabase.com/docs/guides/storage/uploads/resumable-uploads | TUS, 6 MB chunks, 24 h URL |
| S62 | https://render.com/docs/free | Render Free spin-down; "Do not use them for production applications" |
| S63 | https://www.netlify.com/changelog/tag/functions/ (via search summary) and https://docs.netlify.com/build/functions/configuration/ (via search summary) | Netlify Functions Node runtime (Node 24 default for new sites), 1024 MB default memory |

**Sources that could not be fetched or did not contain the needed facts:** S7 Netlify Self-Serve Subscription
Agreement (PDF not extractable); S48 Brevo pricing and https://www.brevo.com/free-smtp-server/ (no plan text
rendered); https://supabase.com/docs/guides/platform/upgrades (HTTP 404); https://www.netlify.com/pricing/ (no
bandwidth or overage text; replaced by S5); S43 Mux pricing (no Free-plan terms; replaced by S41/S42); S59 (no Web
Analytics cookie statement); `https://cloud.google.com/recaptcha/docs/compare-tiers` (301 redirect, then fetched as
S53). S33, S35, S36 and S47 are based on search-result summaries, not full page reads. Re-verify them before the
S0-004 ADRs cite them as decisive.

## 12. Acceptance-criteria self-check (for orchestrator verification)

| Criterion | Result | Pointer |
|---|---|---|
| Each option lists free-tier limits, commercial use, pausing, lock-in, failure modes with source URL + access date | Met. Gaps are explicitly marked **unverified**, not omitted | §1–§7 tables; §11 (all accessed 2026-12-12) |
| ≥ 2 options per category | Met: hosting 4, DB/auth 2, storage 3, image 3 (+excluded), video 4, email 3, spam 3, analytics 3 | §1–§7 |
| Recommended set with rationale and a fallback for each | Met | §8 |
| States whether local dev needs Docker or ffmpeg (R-010, R-011) | Met: neither required | §8 "Local development" |
| Account creation only as separate user-approval tasks; none created | Met: UA-1…UA-9 proposed, nothing executed | §10 |
| Security: MFA, RLS, signed URLs evaluated | Met (with unverified items marked) | §2, §3a |
| Performance: India edge presence evaluated | Met (unverified items marked) | §1, §2, §3, §4 |
| Required test "Sources accessible and dated" | Partially met: 63 sources dated; non-fetchable sources listed | §11 |
