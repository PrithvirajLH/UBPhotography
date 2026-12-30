# Home page — composition, first viewport, budget and maps (S1-008; current version: Status row)

| | |
|---|---|
| Status | **Approved: ui-home v1.3** at `548c1c4` (S2-022, REV-S2-022-01, 92.9). **In review: ui-home v1.4** (S2-024; viewer-caption and chapter-bar specimens only, no page composition change). Not self-approved. The change tables are in `design/prototypes/ui-home/README.md`. |
| Version history | 2026-12-18 ui-home-v1 approved at `3a2b7a7` (S1-008, REV-S1-008-01, 92.5) · 2026-12-18 ui-home-v1.1 approved at `091ed4d` (S2-019, REV-S2-019-01, 96.3) · 2026-12-18 ui-home v1.2 approved at `09668b2` (S2-020, REV-S2-020-01, 90.6) · 2026-12-30 ui-home v1.3 approved at `548c1c4` (S2-022, REV-S2-022-01, 92.9) · 2026-12-30 ui-home v1.4 in review (S2-024) |
| S2-024 change note | ds-v1.4 / ui-home v1.4 (S2-024; REV-S2-022-01 §6 O-2): the title, Status, Design system and Motion authority rows now name the current versions; the old v1.1 status text moved to the dated Version history row. Nothing else in this file changed. |
| S2-022 change note | ui-home v1.3 (S2-022; REV-S2-020-01 DEF-S2-020-01; OD-004): the Tier 4 row of the motion table states the v4 swap rule (334 ms between swap-applying frames). It said "≥ 250 ms apart" (the withdrawn v2 value). Nothing else in this file changed. |
| Direction | D1 Salon (UD-003), palette `salon`, accent `sindoor` |
| Design system | **Approved: ds-v1.3** at `548c1c4` (REV-S2-022-01; `tokens.md` §20). **In review: ds-v1.4** (S2-024; `tokens.md` §21). Earlier change logs: `tokens.md` §18–§19 |
| Motion authority | `design/motion/` at `1e56ddc` (motion-spec-v4.1, portfolio-motion-v3; S2-023, REV-S2-023-01; the check-tokens baseline from ds-v1.4). Not modified by this design |
| Prototype | `design/prototypes/ui-home/`. Run `node design/prototypes/ui-home/serve.mjs` and open http://127.0.0.1:4175/ |

Placeholder content (G-10):
- Every invented fact carries a visible PLACEHOLDER tag: story titles, captions, counts, copy, testimonials, contact details, service area, handles and the wordmark.
- The demo photographs are CC0 1.0 from Wikimedia Commons (Unsplash origin), credited on every image and in the prototype README, and labelled "Demo image".
- No client name, testimonial, award, phone number or email address is invented.

## 1. Composition (mobile first; seed order from the content model §4, with signature first)
| # | Section | Layout | Theme | Room | Content (demo) |
|---|---|---|---|---|---|
| 1 | `signature.experience` | stage-full | wall | — | 5 story covers No.01–05; H1 "Photographs that keep the feeling of the day." |
| 2 | `featured.work` | stacked | wall | I "On the wall" | Stories **No. 06–08** (v1.1): none of their covers is an Easel frame, so no photograph appears twice on the page (featured.work.md §1.2, DEF-S1-008-03). Card link names "No. 06, Two rings, one morning" etc.; credits outside the links. See all work |
| 3 | `collections.strip` | strip | smoke | II "Collections" | 5 collections, room numerals i–v |
| 4 | `teaser.link` (films) | media-left | ink | III "Films" | Firework poster 16:9, Play pill below the print. v1.1: room label and H2 first in the DOM, print first on screen (teaser.link.md §2.1) |
| 5 | `teaser.link` (services) | media-right | wall | IV "Commissions" | Mehndi print (DEF-S1-002-05) |
| 6 | `teaser.link` (about) | media-left | wall | V "The photographer" | Lamp-flame print as a labelled stand-in for the owner portrait (DEF-S1-002-05) |
| 7 | `testimonials` | stack | smoke | VI "From the visitors' book" | 3 placeholder items (UD-005). Zero state: not rendered. |
| 8 | `contact.cta` | panel | ink | Visitors' desk | WhatsApp, Call, Send an inquiry, Email |

Surfaces alternate wall → smoke → ink → wall → wall → smoke → ink. The two adjacent wall rooms (IV and V) are separated by the section gap and by their rooms' prints facing opposite ways.
The alternative first section is `hero.cinematic` framed (`home-hero-first.html`). Every other variant is in `design/ui/sections/`.

## 2. First viewport at 390×844 (AC2, DEF-S1-002-09)
Measured in Chromium (`screenshots/measure.json` → `firstView`; capture `screenshots/ui-home-390x844-firstview-chromium.png`).

| Element | Box (x, y, w × h) | Visible? |
|---|---|---|
| Demo banner | 0, 0, 390 × 51 | yes (demo builds only) |
| Header | 0, 51, 390 × 56 | yes |
| **Contact button** | 213, 57, 117 × 44 | **yes** |
| Easel stage | 0, 107, 390 × 482 | yes |
| **Photo (LCP)** | 12, 119, 366 × 458 | **yes** |
| Rail (Full frame, Prev, 1 of 5, Next) | 20, 601, 350 × 44 | yes |
| Wall label (No. 01 · Weddings, title, caption, credit) | from y 645 | yes, through "View the story" |
| H1 title block | y 884 | first scroll |

The LCP element is `img.easel-img` (PerformanceObserver: `IMG.easel-img`, start ≈ 64–88 ms on localhost).
The LCP rendition at DPR ≥ 2 is `wedding-hands-held-ceremony-4x5-828`. The production target is **828 w AVIF ≤ 100 KB**; the prototype's JPEG stand-in is **96,228 B**. At DPR 1 the browser picks the 480 w file (28,195 B).
- The LCP image is preloaded with `imagesrcset` and `fetchpriority="high"`, limited to `max-width: 1023.98px`.
- The serif 400 font is preloaded (21,032 B).

Other viewports:
- **375×667:** the stage is 413 tall and the photo 311×389. Contact and the rail are visible.
- **320×568:** the stage is 336 tall and the photo 250×312. The rail is at y 455–499 and is visible; the label starts at y 499.
- **1440×900:** the stage is 1200×596 with a 3:2 photo of 840×560. Contact is in the 72 px header.

## 3. Horizontal scroll (AC4)
`measure.json` → `overflow` covers 12 pages × 9 widths (320, 360, 375, 390, 414, 768, 1024, 1440, 1920): 108 checks, **0 with scrollWidth > clientWidth**.
Captures `screenshots/ui-home-<w>-audit-chromium.png` for all nine widths. Each capture carries the on-page audit badge "viewport w · scrollWidth w · no horizontal scroll". The ≤ 414 and 1440 captures are full-page.

## 4. Typography and targets at 390 (AC6)
| Check | Result (measure.json) |
|---|---|
| Body text | Reading paragraphs and captions use `type.body` 17 px or `type.body.l` 18 px. Minimum measured reading paragraph: 17 px. |
| Smaller text | 14 px only for credits, meta, labels and hints (`type.fine` / `type.label`). 12–13 px only for PLACEHOLDER tags and the demo banner. |
| Targets under 24×24 | none (index, testimonials, contact, form) |
| Primary controls | ≥ 44 on the smaller side: Contact, Menu, rail buttons, line buttons, cards, room rows (76), channel rows (68–89), submit (52) |

## 5. Page weight at load, mobile (AC7, ADR-0014)
Method: Playwright Chromium, 390×844, cold cache, no scrolling, `load` + 1.5 s, all response bodies summed (`tools/measure.mjs`).
Lazy images below the fold are not requested until scrolled near (`loading="lazy"`).

| Resource | DPR 1 | DPR 2.75 (high-density Android) |
|---|---|---|
| **Total, v1.1** (measure.json → `weight`) | **340,893 B (333 KiB)**, 7 images | **569,434 B (556 KiB)**, 7 images |
| Total, v1 (for comparison) | 355,063 B, 8 images | 619,263 B, 8 images |
| Budget | ≤ 700 KB (716,800 B) | ≤ 700 KB |

v1.1 per type is in `screenshots/measure.json` → `weight["index.html@dpr1"].byType`. Zero-testimonials home at DPR 2.75: 567,887 B. The v1 per-type split was HTML 36,465 · CSS 53,434 · JS 18,791 · fonts 73,252 · images 173,121 / 437,321.

Images at load, DPR 2.75 (bytes):

| Image | Bytes | Note |
|---|---|---|
| hands-held 4x5-828 | 96,228 | LCP |
| rings 4x5-828 | 58,403 | Featured No. 06 (v1.1) |
| leather bag 4x5-828 | 93,126 | Featured No. 07 (v1.1) |
| Chandrashila 4x5-828 | 93,366 | Featured No. 08 (v1.1) |
| bridal 4x5-320 | 14,485 | Collection thumb |
| sparkler 4x5-320 | 14,697 | Collection thumb |
| tea hill 4x5-320 | 14,371 | Collection thumb |

In v1.1 the brick (15,141 B) and pendant (13,774 B) thumbs load on scroll (v1 fetched brick at load).

At DPR 1 the 4:5 images are 480 w files (featured covers 25,083–29,987 B each). The table lists the seven v1.1 images loaded at DPR 2.75 (measure.json → weight["index.html@dpr2.75"].images).
The pendant thumb, the films poster, the mehndi and lamp prints, and Easel frames 2–5 load only on scroll or request.

The JPEG stand-ins are larger than the production AVIF will be, so production should come in lower. Production also minifies the CSS and JS and drops the prototype-only capture aids.

## 6. Motion cost per tier (home)
| Tier | Easel | Sections | Shell |
|---|---|---|---|
| 1–3 | Per the motion spec (`design/motion/signature-spec.md`); live in the S1-006 prototype | Variants from `variants.md` (the prototype keeps `none`) | Sheet 240/200 ms translateY |
| 4 and reduced motion | Rest composition, instant swaps after decode, at least 334 ms between swap-applying frames (`motion.t4.swap.minSpacingMs`, signature-spec v4 at a6ae2b2), so at most 3 swaps start in any 1000 ms window; earlier requests are deferred and the latest request wins | Rest, nothing hidden | Instant |

The prototype ships no motion library. ADR-0017 records the GSAP removal recommendation.

## 7. States
| State | Home behaviour | Capture |
|---|---|---|
| Loading | Every image box shows its dominant colour and keeps its reserved size (CLS 0). Text renders with font-display swap. | `ui-home-loading-390-chromium.png` |
| Empty | Any section whose required content is empty is not rendered. Testimonials at zero: `home-zero-testimonials.html`. | `ui-home-zero-testimonials-390-chromium.png`, `-1440-` |
| Error | An image failure leaves the dominant-colour box and keeps the alt text. A failed Easel swap keeps the current frame and announces it. A placeholder channel shows a polite note. | sections/*.md §States |
| Success | As drawn | all captures |

## 8. Defect map
| Id | Resolution | Where |
|---|---|---|
| DEF-S1-002-01 | The 12 px paper mat plus E1 (static, below), E3 top hairline, E4 strips and E4c corners on the Easel. The hero uses `elevation.print.hero` / `.hero.lg`. The mat edge is visible at 390. | `css/site.css` (.stage, .photo-win, .e4c, .hero-print .mat); `ui-home-390x844-firstview-chromium.png`; sections/signature.experience.md §4 |
| DEF-S1-002-02 | "No." = story. "n of m" = frame, only in the rail and viewer. Cards show their own story's cover. The wall label names the frame's story. | sections/README.md §2, featured.work.md §1; captures `ui-home-easel-frame3-390-chromium.png` |
| DEF-S1-002-04 | "+n" only on overflow | featured.work.md §2 |
| DEF-S1-002-05 | Services and about teasers each carry a print, within budget (lazy) | teaser.link.md; `ui-home-sec-services-390-chromium.png`, `ui-home-sec-about-390-chromium.png` |
| DEF-S1-002-06 | The ≥ 1024 collection mats are padding inside their grid tracks and never cross the gutter | collections.strip.md §2; `ui-home-s-collections-1440-chromium.png` |
| DEF-S1-002-08 | Event date is a `type="text"` dd/mm/yyyy field with the hint "Day / month / year, for example 25/03/2027". It normalises on blur and gives specific errors. Locale-independent. | `inquiry-form.html`; `ui-home-form-date-en-IN-390-chromium.png`, `ui-home-form-date-en-US-390-chromium.png`, `ui-home-form-errors-en-IN/en-US-390-chromium.png` (identical by design) |
| DEF-S1-002-09 | The rail sits directly under the stage with the wall label right below it. At 390×844 the photo, Contact and rail are all above the fold. | §2 above |
| DEF-S1-007-01 | ds-v1.1 chapter bar is 54 px with 5 px padding-block and an 8 px chip gap; scroll margins 126/142 | components/chapter-bar.md; `chapter-bar.html`; `ui-home-chipbar-focus-390-chromium.png` |
| DEF-S1-007-02 | teaser `overlay` renders as media-left, plus the Q7 recommendation | sections/README.md §3; tokens.md §9, §17 Q7; matted-print.md |
| DEF-S1-007-03 | Consistency fixes (row icon-box tokens, type.error, form copy, sheet panel fade, section-heading intro, focus-ring arithmetic, lamp derivation) | tokens.md §18 items 3a–3g |
| Q6 | viewer.md §5: a manual step stops the slideshow | components/viewer.md |
| **DEF-S1-008-01** (v1.1) | Teaser room label and H2 first in the DOM; print first on screen by grid rows | teaser.link.md §2.1; a11y-map §2 (DOM heading list); measure.json → `v11.headings`, `v11.filing`, `geometryV1vsV11` |
| **DEF-S1-008-02** (v1.1) | Footer label nowrap; Draft tag follows or drops left-aligned below | shell/README.md §1 item 5; measure.json → `v11.footer` |
| **DEF-S1-008-03** (v1.1) | No-repeat rule against the Easel plus a Studio hint; featured shows No. 06–08 | featured.work.md §1.2; measure.json → `v11.images` (0 repeats) |
| **DEF-S1-008-04** (v1.1) | Specimen counters start at the drawn frame ("2 of 5", "3 of 5") | s-signature.html; measure.json → `v11.counters` |
| **DEF-S1-008-05** (v1.1) | Skip link after the banner in the DOM, shown under it over the wall header | a11y-map §1; shell/README.md §1; measure.json → `v11.tab.skip@390` |
| Decision 4 (v1.1) | Card link name = "No. nn, title"; credit outside the link | featured.work.md §6; measure.json → `v11.names`, `v11.credits` |
| PD-007 / PD-008 (v1.1) | `catalogue_no` with "No. " + two digits; Q7 resolved (overlay values removed with upcasters, full-bleed kept) | featured.work.md §1.1; sections/README.md §3; tokens.md §17 |

## 9. Open questions
1. ~~Planner: catalogue number~~ — decided by PD-007 (`catalogue_no`, featured.work.md §1.1).
2. **Motion-designer:** confirm that `signature.experience stage-inset` may use W = viewport − 2m below 600 (280 at 320 = PC-5), and that the chamfer lines are omitted at rest.
3. ~~S2 registry: Q7~~ — decided by PD-008 (sections/README.md §3).
6. **ds patch (v1.1):** align `components/skip-link.md` §1/§3 ("top-left, 8 px from the edges") with the v1.1 placement under the demo banner (a11y-map §1). Out of this task's paths.
7. **Planner / S2-009:** the featured.work no-repeat rule (featured.work.md §1.2) needs the renderer and the Studio hint in the S2 registry/Studio tasks.
4. **Owner (carried):** may placeholder testimonials appear in public builds? The default is designs only (UD-005).
5. **Owner:** an owner portrait for the about teaser, and the real phone/WhatsApp/email values.
