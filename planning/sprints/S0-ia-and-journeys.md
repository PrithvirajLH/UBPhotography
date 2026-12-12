# S0-002 — Product vision, audience, IA hypothesis and conversion journeys

- **Task:** S0-002 · **Agent:** product-planner · **Written:** 2026-12-12 · **Status of this document:** draft hypothesis,
  awaiting user approval (`required_approvals: user`).
- **Inputs:** `docs/PRODUCT-REQUIREMENTS.md` (§2, §3, §5, §6, §8, §9), `docs/ADMIN-REQUIREMENTS.md`,
  `docs/QUALITY-STANDARDS.md`, `planning/sprints/S0-plan.md`.
- **Out of scope:** visual design, motion design, final copywriting. Labels below are working labels, not final copy.
- **Brand-fact rule:** nothing in this document is a brand fact unless it appears in `docs/PRODUCT-REQUIREMENTS.md`.
  Every unknown is written exactly as `PLACEHOLDER - owner to supply`.

---

## 1. Vision

> **UB Photography is a curated digital exhibition of photography and film that turns admiration into a conversation.**
> A visitor on a mid-range Android phone on a patchy network sees real photography instantly, feels the craft through
> an original, photography-derived cinematic experience, trusts what they see because every fact is real, and can
> start a WhatsApp chat, a call, an email or an inquiry from anywhere in two taps or fewer. Behind it, UB Studio lets
> the owner run the whole site — work, pages, contact details, inquiries — without a developer.

Vision principles (used to resolve trade-offs, in priority order):
1. **Contact is never far.** Every public page exposes all four contact channels within ≤ 2 taps on mobile.
2. **Photography first, effects second.** Photos are the LCP element; 3D/motion is progressive enhancement and never
   blocks content (P1, P2, P18).
3. **Real or placeholder, never invented.** No fabricated clients, testimonials, awards, prices or contact details.
4. **Shallow and predictable.** Every public page ≤ 2 navigation steps from home; few page templates; stable URLs.
5. **Owner-run.** Every public content element maps to something editable in UB Studio (validated in S0-005).

---

## 2. Audience segments

| ID | Segment | Context | Primary need | Primary conversion | Design implication |
|---|---|---|---|---|---|
| A1 | Indian prospective clients (individuals/families booking shoots or events) | Mobile, mid-range Android dominant, iPhone significant, variable 4G, often arriving from Instagram, WhatsApp-shared links or Google search | "Is this photographer's style right for me, and can I reach them quickly?" | WhatsApp tap, then call | Instant photo on first paint; WhatsApp first in contact order (hypothesis); low-data media; 44 px targets |
| A2 | Agencies, brands, collaborators | Desktop more common, reviewing portfolio depth and films; may share link internally | Breadth by category, film quality, professional credits, a written channel | Email, inquiry form | Work index filterable by category; films given first-class nav; `mailto:` visible; OG cards for link sharing |
| A3 | Owner / editor | UB Studio on desktop, occasionally mobile | Publish work, curate featured items, update contact data, triage inquiries without code | n/a (admin) | Every IA node is section-registry driven (no hard-coded categories/services); inquiry inbox |
| A4 | Search and social crawlers (non-human, but they gate A1 discovery) | Google, WhatsApp/Instagram/X link previews | Crawlable, structured pages | n/a | P14 metadata/structured data, P15 per-page OG; server-rendered content |

Assumptions to validate later (not facts): A1 is the majority of traffic; WhatsApp is the preferred first channel
(stated in PRODUCT-REQUIREMENTS §3); category mix of work is unknown — `PLACEHOLDER - owner to supply`.

---

## 3. Information architecture hypothesis

### 3.1 Page tree (public)

| Node | Route (working) | Template | Purpose |
|---|---|---|---|
| N1 Home | `/` | Home (section-registry page) | Cinematic opening with photography visible immediately, signature immersive experience, featured work, collections strip, films teaser, services teaser, about teaser, contact CTA |
| N2 Work (portfolio index) | `/work` | Index | All collections (categories) + grid of every published project, filter chips by category (filtering is in-page, not a navigation) |
| N3 Collection | `/collections/[category-slug]` | Collection | One editable category: intro + its projects + selected images (mixed photo/video gallery) |
| N4 Project story | `/projects/[project-slug]` | Story | Narrative of mixed media with captions, credits, gallery viewer, inline contact CTA, next project |
| N5 Films | `/films` | Index | Cinematography: film projects with poster frames, lazy video, no autoplay audio; each links to its N4 story |
| N6 About | `/about` | Section page | Photographer story — owner-supplied facts only |
| N7 Services | `/services` | Section page | Owner-supplied services as sections with anchors (`#<service>`); INR prices optional; each service has "Enquire about this" |
| N8 Contact | `/contact` | Section page | Inquiry form + WhatsApp + phone + email + region served + response expectations |
| N9 Privacy | `/privacy` | Legal | Privacy policy covering inquiry data (owner to confirm text) |
| N10 Image copyright | `/copyright` | Legal | Image copyright and usage notice (owner to confirm text) |
| N11 Not found | `404` | System | Recovery links: Work, Films, Contact + contact channels |
| — System (non-page) | `/sitemap.xml`, `/robots.txt` | Generated | P14 |
| — Not public | `/preview/...` (auth/token), `/studio/...` (UB Studio) | Admin | Never in nav, sitemap or index; `noindex`, not cacheable |

Design notes:
- **Project URLs are flat** (`/projects/[slug]`), not nested under a category, because categories are owner-editable
  (P4) and a project may change category; this keeps URLs and shared links stable. A project can appear in several
  collections without duplicate URLs (canonical = `/projects/[slug]`).
- **Films are projects** whose media includes video; `/films` is a filtered index, and film detail uses the N4 story
  template. One template fewer to design, build and test.
- **Services is one page with anchors**, not one page per service, to keep depth shallow and page count low. Revisit
  if the owner supplies many services with long content (decision D5).
- **No testimonials/awards/press section by default.** The section types may exist in the registry (S0-005), but stay
  unpublished unless the owner supplies real, permissioned content (decision D9).
- **No journal/blog** in the initial release (not in P1–P19; adds content burden).

### 3.2 Navigation

| Surface | Mobile (320–767 px) | Desktop (≥ 1024 px) |
|---|---|---|
| Header | Wordmark (→ Home) · **Contact** button (persistent) · Menu button | Wordmark · Work · Films · Services · About · **Contact** (CTA styling) |
| Menu (mobile overlay, disclosure) | Work · Films · Services · About · Contact; then WhatsApp / Call / Email links; social links | n/a |
| Persistent contact affordance | Fixed, always visible (does not depend on scroll direction): opens the **Contact sheet** (see 3.3) | Header Contact CTA opens the same sheet; `/contact` also linked |
| Footer (all pages) | Work · Films · Services · About · Contact · Privacy · Image copyright · social links · phone / WhatsApp / email (as text links) · region served | same |
| In-page CTAs | Home contact section; end of every project story; each service block; films index footer | same |

Working nav labels are hypotheses; final copy is out of scope.

### 3.3 Contact sheet (global component, hypothesis "Pattern A")

A modal sheet (accessible dialog) opened from the persistent Contact button on any page. Contents, in hypothesis
order (decision D3): **WhatsApp** (`https://wa.me/<number>?text=<prefill>`), **Call** (`tel:+91…`), **Send an
inquiry** (→ `/contact#inquiry` with focus on the first field, or the form inline in the sheet — builder/designer
choice, same tap count), **Email** (`mailto:`). The prefilled WhatsApp text may include the current page or project
title (owner-editable template; wording `PLACEHOLDER - owner to supply`).

Progressive enhancement: without JavaScript the Contact button is a plain link to `/contact`, where all four channels
are visible at the top of the page — the tap count is unchanged.

Alternative "Pattern B" (decision D2): a persistent bottom bar with **WhatsApp** and **Call** as direct 1-tap
actions plus a **More** button opening the sheet for form/email. Pattern B converts faster but permanently occupies
screen area over the photography; creative-reviewer should evaluate both in S1.

### 3.4 Navigation depth check (≤ 2 navigation steps from Home)

A navigation step = one link activation that changes the route. Opening the mobile menu or the contact sheet is a
disclosure, not a navigation step; its extra tap is counted explicitly in the "mobile taps" column for transparency.

| Node | Path from Home | Navigation steps | Mobile taps (incl. menu open) | ≤ 2 steps? |
|---|---|---|---|---|
| N1 Home | — | 0 | 0 | Yes |
| N2 Work | Home → Work (menu / header) | 1 | 2 (Menu, Work) | Yes |
| N3 Collection | Home → collections strip item | 1 | 1 | Yes |
| N3 Collection (alt) | Home → Work → collection | 2 | 3 | Yes |
| N4 Project story (featured) | Home → featured item | 1 | 1 | Yes |
| N4 Project story (any published project) | Home → Work → project card (Work lists every published project) | 2 | 3 | Yes |
| N4 Film story | Home → Films → film card | 2 | 3 | Yes |
| N5 Films | Home → Films (menu / header) or films teaser | 1 | 1–2 | Yes |
| N6 About | Home → About (menu / header / about teaser) | 1 | 1–2 | Yes |
| N7 Services | Home → Services (menu / header / services teaser) | 1 | 1–2 | Yes |
| N8 Contact | Home → Contact (header / footer / sheet) | 1 | 1–2 | Yes |
| N9 Privacy | Home → footer link | 1 | 1 | Yes |
| N10 Image copyright | Home → footer link | 1 | 1 | Yes |
| N11 404 | n/a (error state) | — | — | n/a |

Constraint carried into S0-005/S0-007: **the Work index must list every published project** (paginate or "load more"
within the same page if needed, but never require an intermediate page). Result: every public page is reachable in
≤ 2 navigation steps.

---

## 4. Traceability: capability P1–P19 → IA node

| Cap | Capability | IA node(s) / section(s) | Notes |
|---|---|---|---|
| P1 | Cinematic homepage | N1 Home (opening section) | Real photo is LCP; no blocking loader |
| P2 | Signature immersive 3D experience | N1 Home (signature section); optional reuse as N4 transition/hero variant | Tiered (4 motion tiers); 3D chunk lazy, never in initial critical path; Tier fallback is a still photo |
| P3 | Featured photography | N1 Home (featured work section); N2 Work (featured first) | Curated in UB Studio (featured flag + order) |
| P4 | Photography collections by category | N2 Work (category list + filter); N3 Collection; N1 collections strip | Categories are data, not routes hard-coded in code |
| P5 | Individual project stories | N4 Project story | Mixed media narrative with captions and credits |
| P6 | Mixed photo + video galleries | N4 (gallery sections + viewer); N3 (collection gallery) | Accessible viewer: swipe on touch, arrow keys/Esc on desktop |
| P7 | Cinematography and films | N5 Films; N4 film stories; N1 films teaser | Posters, lazy video, no autoplay audio, captions where speech exists |
| P8 | About the photographer | N6 About; N1 about teaser | Owner-supplied facts only |
| P9 | Photography services | N7 Services; N1 services teaser | Prices optional, INR if shown (D5) |
| P10 | Contact and booking | N8 Contact; global Contact sheet; header/menu/footer; in-page CTAs | ≤ 2 taps on mobile from any page (§5) |
| P11 | Client inquiry form | N8 Contact (`#inquiry`); optionally inline in Contact sheet | Validated, spam-protected, rate-limited, stored, owner notified; inline success state (no extra page) |
| P12 | WhatsApp / telephone / email | Contact sheet; N8; mobile menu; footer; N11 | `wa.me`, `tel:` +91 format, `mailto:` |
| P13 | Social media integration | Footer (all pages); mobile menu; N6 About | Links only in initial release (hypothesis, D10) |
| P14 | SEO | All public nodes N1–N10; `/sitemap.xml`; `/robots.txt` | Organization/LocalBusiness on N1/N8; CreativeWork on N4; VideoObject on film N4/N5; canonical per node; `/preview` and `/studio` noindex |
| P15 | Social sharing metadata | All public nodes; per-project OG image on N4 | Important for WhatsApp/Instagram-shared links (A1, A4) |
| P16 | Accessible navigation | Global shell on every node (skip link, landmarks, header, menu, footer) | See §6 |
| P17 | Responsive image viewing | N1, N3, N4, N5 (all image grids and viewer) | srcset, AVIF/WebP, focal points, zoom in viewer |
| P18 | Fast mobile loading | Global (every node); budgets per template in S0-004 ADR | See §7 |
| P19 | Legal pages | N9 Privacy; N10 Image copyright; linked in footer and from inquiry form consent text | Owner to confirm text (D8) |

Unmapped rows: **none** (19 of 19 mapped).

---

## 5. Conversion journeys (mobile, tap-by-tap)

**Counting rule.** A tap is one touch activation. Scrolling, swiping through photos and typing are not taps. The
contact path is counted from the moment the visitor decides to make contact, at any scroll position on any public
page (the Contact button is fixed and always visible). The journey "reaches the contact action" when the `wa.me`,
`tel:` or `mailto:` link is activated, or when the inquiry form is displayed with focus in its first field. Filling
in and submitting the form is listed separately and is not part of the ≤ 2 count. Discovery taps (browsing before the
decision) are listed for context, not counted against the limit.

Pattern A (hypothesis) is used for all counts below; Pattern B would reduce WhatsApp and Call to 1 tap.

| # | Journey (segment, entry) | Discovery (not counted) | Contact tap 1 | Contact tap 2 | Contact action reached | Taps | ≤ 2? |
|---|---|---|---|---|---|---|---|
| J1 | A1 opens a WhatsApp/Instagram-shared link to a project story → WhatsApp | Lands on N4, scrolls story | Contact button | "WhatsApp" in sheet | `wa.me` opens WhatsApp with prefilled project title | 2 | Yes |
| J1b | Same, using in-page CTA at end of story | Scrolls to end of N4 | In-page "WhatsApp" CTA | — | `wa.me` | 1 | Yes |
| J2 | A1 searches Google for a photographer in their region, lands on a collection → Call | Lands on N3, scrolls | Contact button | "Call" in sheet | `tel:+91…` dialler opens | 2 | Yes |
| J3 | A1 lands on Home, browses featured work → inquiry form | N1 → taps featured project (N4) | Contact button | "Send an inquiry" | N8 `#inquiry` form displayed, focus on first field | 2 | Yes |
| J3b | Same, from Home directly | On N1 | Contact button | "Send an inquiry" | Form displayed | 2 | Yes |
| J4 | A1 reads Services, wants a specific service → form pre-selected | N1 → Menu → Services (N7), scrolls to service | "Enquire about this" on service block | — | N8 form displayed with service pre-selected, focus on first empty field | 1 | Yes |
| J5 | A2 (agency) reviewing Films on mobile → Email | N5 → film story N4 | Contact button | "Email" in sheet | `mailto:` opens mail app | 2 | Yes |
| J6 | A1 on About, wants to call | On N6 | Contact button | "Call" | `tel:` | 2 | Yes |
| J7 | Any visitor hits a broken link (404) → WhatsApp | On N11 | "WhatsApp" link shown on 404 | — | `wa.me` | 1 | Yes |
| J8 | Visitor without JavaScript (or JS failed) → any channel | Any page | Contact button (plain link) | Channel link at top of N8 | `wa.me` / `tel:` / `mailto:` / form | 2 | Yes |
| J9 | Visitor opens mobile menu first, then decides to contact | Menu open | (Menu already open) "WhatsApp" link in menu | — | `wa.me` | 1 (+1 menu-open tap = 2) | Yes |

Form completion (after the form is reached, not counted above): fields typed, then 1 tap "Send". Hypothesis fields:
name, phone or WhatsApp number, email (at least one of phone/email required), service (from owner's list), date
(optional), location/city, message, privacy consent checkbox linking N9. Spam protection and rate limiting per P11
(mechanism chosen in S0-003/S0-004); success shown inline with the same WhatsApp/Call alternatives.

Measurement (PRODUCT-REQUIREMENTS §9): every contact action fires an analytics event with the source node and journey
entry — `contact_sheet_open`, `whatsapp_tap`, `call_tap`, `email_tap`, `form_view`, `form_submit` — using the
privacy-respecting analytics option chosen by ADR. No personal data in events.

Desktop note: `tel:` is shown as readable text plus link (many desktops cannot dial); the WhatsApp link opens WhatsApp
Web or desktop app; email is shown as text as well as `mailto:` so agencies can copy it.

---

## 6. Accessibility notes (IA level; target WCAG 2.2 AA)

- Every node uses the same shell: **skip link** "Skip to content" as first focusable element → `<main id>`;
  landmarks `header`, `nav` (labelled "Primary"; footer nav labelled "Footer"), `main`, `footer`.
- Mobile menu: a disclosure button with `aria-expanded`/`aria-controls`; Esc closes; focus returns to the button.
- Contact sheet: modal dialog (`role="dialog"`, `aria-modal`, labelled heading), focus moved in and trapped, Esc and
  close button, focus restored on close; channel links have text labels (not icon-only) with accessible names such as
  "WhatsApp UB Photography" (final copy later).
- Gallery viewer (P6): dialog semantics, arrow keys + Esc, swipe on touch, visible position "n of m", captions and alt
  text from CMS; never information by colour alone.
- Films: no autoplay with audio; captions/transcripts where speech exists; controls keyboard-operable.
- Target size ≥ 24 CSS px, aim 44 px for all header, sheet, menu and CTA targets.
- `prefers-reduced-motion`: P2 falls back to a still photograph and static layout; page transitions become instant.
- Shallow depth (§3.4) and a consistent nav order on every page support predictable navigation (WCAG 3.2.3).
- Inquiry form: visible labels, error messages linked via `aria-describedby`, errors summarised and focused on submit,
  no CAPTCHA puzzle that lacks an accessible alternative (S0-003 choice must respect this).

## 7. Performance notes (IA level)

- **Only N1 carries the signature 3D experience** (optionally a lighter variant on N4). The 3D chunk is lazy-loaded
  after the LCP photo and never in the initial critical path; the LCP element on N1 is a real photograph (poster
  image) served via srcset/AVIF/WebP.
- **N6 About, N7 Services, N8 Contact, N9, N10, N11 do not require heavy media above the fold.** N8 in particular
  must have the contact channels above the fold with no hero media required.
- N3/N4/N5: first image eager with correct dimensions (CLS ≤ 0.1), the rest lazy; video is click-to-play with poster
  frames, no video bytes before interaction.
- The Contact sheet and menu are tiny client components; the inquiry form's JS (validation, spam token) loads only on
  N8 or when the sheet's inline form is opened.
- Flat project URLs and few templates (Home, Index, Collection, Story, Section page, Legal) keep the number of route
  bundles small; per-template JS/media budgets are set numerically in the S0-004 ADR.
- Targets are those in `docs/QUALITY-STANDARDS.md` §3 (unchanged): Lighthouse mobile Performance ≥ 90, Accessibility
  ≥ 95, LCP ≤ 2.5 s, CLS ≤ 0.1 (lab), INP ≤ 200 ms (field only).

---

## 8. Brand facts required (owner-supplied)

Only "UB Photography" as the business name and the general nature of the business (photography and cinematography,
Indian clients, multiple categories) come from `docs/PRODUCT-REQUIREMENTS.md`. Everything else is unknown.

| # | Fact | Used on | Value |
|---|---|---|---|
| B1 | Exact business name styling (e.g. capitalisation, spacing) for "UB Photography" | All | Name from requirements; exact styling `PLACEHOLDER - owner to supply` |
| B2 | Logo / wordmark files and favicon | Header, footer, OG images | `PLACEHOLDER - owner to supply` |
| B3 | Photographer name(s) and how to credit them | N6, N4 credits, structured data | `PLACEHOLDER - owner to supply` |
| B4 | Photographer bio / story | N6, N1 teaser | `PLACEHOLDER - owner to supply` |
| B5 | Photographer portrait (with permission) | N6 | `PLACEHOLDER - owner to supply` |
| B6 | City / region based in, and regions served / travel policy | N8, N1, LocalBusiness data | `PLACEHOLDER - owner to supply` |
| B7 | Whether to show a street address (or region only) | N8, structured data | `PLACEHOLDER - owner to supply` |
| B8 | Photography categories (collection names) | N2, N3, N1 | `PLACEHOLDER - owner to supply` |
| B9 | Services list and descriptions | N7, form service list | `PLACEHOLDER - owner to supply` |
| B10 | Whether prices are shown; if yes, INR amounts and wording | N7 | `PLACEHOLDER - owner to supply` |
| B11 | WhatsApp number (+91 format) | Sheet, N8, menu, footer, `wa.me` | `PLACEHOLDER - owner to supply` |
| B12 | Phone number (+91 format), and call hours if any | Sheet, N8, footer, `tel:` | `PLACEHOLDER - owner to supply` |
| B13 | Email address for inquiries | Sheet, N8, footer, `mailto:`, notifications | `PLACEHOLDER - owner to supply` |
| B14 | Inquiry notification recipient (if different from B13) | Form pipeline | `PLACEHOLDER - owner to supply` |
| B15 | Expected response time statement (if any) | N8, form success | `PLACEHOLDER - owner to supply` |
| B16 | Social media profiles (platforms and handles/URLs) | Footer, menu, N6, Organization `sameAs` | `PLACEHOLDER - owner to supply` |
| B17 | Default WhatsApp prefilled message wording | `wa.me?text=` | `PLACEHOLDER - owner to supply` |
| B18 | Portfolio photographs and films, with client/subject consent to publish | N1–N5 | `PLACEHOLDER - owner to supply` (licensed demonstration assets until then, labelled PLACEHOLDER) |
| B19 | Project credits/metadata (client names only with permission, dates, locations) | N4 | `PLACEHOLDER - owner to supply` |
| B20 | Testimonials (real, attributable, with permission) — or none | Optional section | `PLACEHOLDER - owner to supply` (omitted if none) |
| B21 | Awards / publications / press (real only) — or none | Optional section | `PLACEHOLDER - owner to supply` (omitted if none) |
| B22 | Legal entity / copyright holder name for the copyright notice | N10, footer | `PLACEHOLDER - owner to supply` |
| B23 | Privacy policy text, or approval of a drafted text the owner reviews; data retention period for inquiries | N9, form consent | `PLACEHOLDER - owner to supply` |
| B24 | Image copyright / usage notice text | N10 | `PLACEHOLDER - owner to supply` |
| B25 | Languages the owner works in (for future Hindi/regional content, and for the About page) | N6, future i18n | `PLACEHOLDER - owner to supply` |
| B26 | Domain name (no registration without separate approval) | Canonicals, OG, sitemap | `PLACEHOLDER - owner to supply` |

Unsupplied facts stay visibly labelled `PLACEHOLDER` in the UI and CMS (PRODUCT-REQUIREMENTS §6) and are tracked under
risk R-005. They do not block S0.

## 9. Self-check against S0-002 acceptance criteria

| AC | Result | Pointer |
|---|---|---|
| Every capability P1–P19 maps to ≥ 1 page/section; no unmapped row | Pass (19/19) | §4 |
| Each journey reaches form / WhatsApp / `tel:` / `mailto:` in ≤ 2 taps on mobile, counted tap-by-tap | Pass (J1–J9, max 2) | §5 |
| Every public page reachable in ≤ 2 navigation steps from Home | Pass (max 2) | §3.4 |
| Brand facts list marks every unknown as `PLACEHOLDER - owner to supply` | Pass (B1–B26) | §8 |
| No fabricated clients, testimonials, awards or contact details | Pass — none stated anywhere; testimonials/awards omitted unless supplied | §3.1, §8 |
| Ends with an explicit "User decisions" list | Pass | §10 |

---

## 10. User decisions (decisions requested from the user)

Please answer each; "accept recommendation" is a valid answer. Brand facts may be deferred — they stay placeholders.

- **D1 — IA approval.** Do you approve the page list and navigation in §3 (Home, Work, Collections, Project stories,
  Films, About, Services, Contact, Privacy, Image copyright), or what should change?
- **D2 — Mobile contact pattern.** Pattern A (one always-visible "Contact" button opening a sheet: every channel in
  2 taps — recommended for a cleaner photo-first screen) or Pattern B (always-visible WhatsApp + Call bar: 1 tap,
  covers part of the photography)? Or let the creative review in S1 decide between them?
- **D3 — Contact channel order.** Is the order WhatsApp, Call, Inquiry form, Email correct for your clients?
- **D4 — Films in navigation.** Keep "Films" as its own top-level menu item (recommended), or merge films into "Work"?
- **D5 — Services and prices.** Should the Services page show INR prices (exact, "starting from", or none)? Is one
  Services page enough, or do you have many services that each need their own page?
- **D6 — Location.** Show only the city/region you serve, or also a street address?
- **D7 — Brand facts.** Will you supply now, or defer as placeholders: B1 name styling, B2 logo, B3–B5 photographer
  name/bio/portrait, B6 region, B8 categories, B9 services, B11 WhatsApp, B12 phone, B13 email, B16 social links?
- **D8 — Legal text.** Will you provide the privacy policy and image-copyright text, or should we draft placeholder
  text for you (or your adviser) to review and approve before launch? (A draft is not legal advice.)
- **D9 — Testimonials and awards.** Do you have real testimonials or awards you have permission to publish? If not,
  these sections are left out.
- **D10 — Social media.** Links only (recommended for speed), or do you want embedded feeds (e.g. Instagram), which
  slow the page and may be dropped if they break performance targets?
- **D11 — Language.** Confirm English-only for the first release (structure will allow Hindi/regional later).
