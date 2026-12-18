# Home page — composition, first viewport, budget and maps (S1-008, ui-home-v1)

| | |
|---|---|
| Status | Draft for independent creative review (S1-008 attempt 1). Not self-approved. |
| Direction | D1 Salon (UD-003), palette `salon`, accent `sindoor` |
| Design system | ds-v1.1 (tokens.md §18 change log) |
| Motion authority | `design/motion/` at bff462f (not modified) |
| Prototype | `design/prototypes/ui-home/`. Run `node design/prototypes/ui-home/serve.mjs` and open http://127.0.0.1:4175/ |

Placeholder content (G-10):
- Every invented fact carries a visible PLACEHOLDER tag: story titles, captions, counts, copy, testimonials, contact details, service area, handles and the wordmark.
- The demo photographs are CC0 1.0 from Wikimedia Commons (Unsplash origin), credited on every image and in the prototype README, and labelled "Demo image".
- No client name, testimonial, award, phone number or email address is invented.

## 1. Composition (mobile first; seed order from the content model §4, with signature first)
| # | Section | Layout | Theme | Room | Content (demo) |
|---|---|---|---|---|---|
| 1 | `signature.experience` | stage-full | wall | — | 5 story covers No.01–05; H1 "Photographs that keep the feeling of the day." |
| 2 | `featured.work` | stacked | wall | I "On the wall" | Stories No.02–04 (no repeat of frame 1), See all work |
| 3 | `collections.strip` | strip | smoke | II "Collections" | 5 collections, room numerals i–v |
| 4 | `teaser.link` (films) | media-left | ink | III "Films" | Firework poster 16:9, Play pill below the print |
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
| H1 title block | y 870 | first scroll |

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
| HTML | 36,465 | 36,465 |
| CSS (tokens.css + site.css, unminified) | 53,434 | 53,434 |
| JS (site.js, unminified; includes the prototype capture aids) | 18,791 | 18,791 |
| Fonts (3 woff2) | 73,252 | 73,252 |
| Images | 173,121 (8) | 437,321 (8) |
| **Total** | **355,063 B (347 KiB)** | **619,263 B (605 KiB)** |
| Budget | ≤ 700 KB (716,800 B) | ≤ 700 KB |

Zero-testimonials home at DPR 2.75: 617,716 B.

Images at load, DPR 2.75 (bytes):

| Image | Bytes | Note |
|---|---|---|
| hands-held 4x5-828 | 96,228 | LCP |
| candles 4x5-828 | 96,185 | Featured |
| jal-mahal 4x5-828 | 92,677 | Featured |
| gurudongmar 4x5-828 | 93,537 | Featured (fetched early by Chromium's lazy-load distance margin) |
| bridal 4x5-320 | 14,485 | Collection thumb |
| sparkler 4x5-320 | 14,697 | Collection thumb |
| tea hill 4x5-320 | 14,371 | Collection thumb |
| brick 4x5-320 | 15,141 | Collection thumb |

The fifth thumb (pendant, 13,774 B) loads on scroll.

At DPR 1 the four 4:5 images are 480 w files (28,120–29,477 B each).
The pendant thumb, the films poster, the mehndi and lamp prints, and Easel frames 2–5 load only on scroll or request.

The JPEG stand-ins are larger than the production AVIF will be, so production should come in lower. Production also minifies the CSS and JS and drops the prototype-only capture aids.

## 6. Motion cost per tier (home)
| Tier | Easel | Sections | Shell |
|---|---|---|---|
| 1–3 | Per the motion spec (`design/motion/signature-spec.md`); live in the S1-006 prototype | Variants from `variants.md` (the prototype keeps `none`) | Sheet 240/200 ms translateY |
| 4 and reduced motion | Rest composition, instant swaps after decode, ≥ 250 ms apart | Rest, nothing hidden | Instant |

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

## 9. Open questions
1. **Planner:** "No." needs a derived catalogue-number field (read-only, first-publish order) on projects. The content model has none.
2. **Motion-designer:** confirm that `signature.experience stage-inset` may use W = viewport − 2m below 600 (280 at 320 = PC-5), and that the chamfer lines are omitted at rest.
3. **S2 registry:** adopt the Q7 recommendation (drop the `overlay` values, keep `full-bleed`).
4. **Owner (carried):** may placeholder testimonials appear in public builds? The default is designs only (UD-005).
5. **Owner:** an owner portrait for the about teaser, and the real phone/WhatsApp/email values.
