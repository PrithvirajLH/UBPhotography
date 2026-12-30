# ui-home — homepage and global shell prototype (ui-home v1.4, ds-v1.4; approved: v1.3 at 548c1c4)

## v1.3 → v1.4 change table (S2-024; REV-S2-022-01, REV-S2-014-01; PD-019, PD-022; not an approval)
Two specimens and the shared css only. The homepage composition is unchanged.
| # | Item | v1.3 (548c1c4) | v1.4 | Files | Proof (`screenshots/s2-024-measure.json`) |
|---|---|---|---|---|---|
| 1 | **DEF-S2-022-01** (medium) More / Next gap | More bottom = R bottom: 0 px to Next | More at R bottom − 8: **8 px** to Next at 390 × 844, 844 × 390, 375 × 667 and 320 × 568; Next's ring ends 3 px below More; the clamped caption also ends 72 px before R's inner edge; Prev / Next are focusable stand-ins with the site ring | `viewer-caption.html` | `viewer.*.moreToNextGap` 8, `nextFocus.ringToMoreClear` 3; `s2-024-viewer-caption-*-{chromium,more-next-crop,next-focus,more-focus}.png` |
| 2 | **DEF-S2-022-02** More label | label centred in the box, 15.3 px below the credit-row centre (390) | label line box = credit-row line box (20.3 px; padding-top 4.6 / 20.3): centre −0.6 px from the credit-row centre at every size | `viewer-caption.html` | `viewer.*.labelCentreMinusCreditCentre` |
| 3 | **CR-2** heading landing | `scroll-margin-top` 126 / 142 on the heading | `scroll-margin-top: var(--layout-chapterBar-height)` (54) + root 72 / 88: lands at **126.0–126.2** (390) and **141.7–142.5** (1440) | `css/site.css` | `chapterBar.*.jump`, `jumpSmooth`; `s2-024-chipbar-jump-{390,1440}-chromium.png` |
| 4 | **CR-3** ring in the bar | `border-bottom` (53 px scroller), inline-flex chip on the baseline | inset box-shadow rule (scroller 54), `li { display:flex; align-items:center }`; a 40-character placeholder chip added (2 lines): ring bottom = scroller bottom for 1-line and 2-line chips at 390 and 1440 | `css/site.css`, `chapter-bar.html` | `chapterBar.*.chip-1`, `chip-3`; `s2-024-chipbar-focus-{1line,2line}-{390,1440}-chromium.png` |
| 5 | **OQ-7** sticky end | bar and chapters loose in `<main>` | bar and chapters share `.story-body`; an "after the story" placeholder section shows the bar leaving with the last chapter | `chapter-bar.html`, `css/site.css` | `chapterBar.*.stickyEnd`; `s2-024-chipbar-sticky-end-*.png` |
| 6 | chip jump script | native fragment jump | specimen script: focus to the heading, `scrollIntoView` (smooth, auto under reduced motion), as chapter-bar.md §5 / §9 | `chapter-bar.html` | `jump.*.focusOnHeading` |
| 7 | tokens.css | generated from ds-v1.3 | regenerated from ds-v1.4 (header line only differs: no `$value` changed); the same file is copied byte for byte to ui-portfolio | `css/tokens.css` | SHA-256 equal |

Measurements: `node tools/s2-024-measure.mjs http://127.0.0.1:4177/ http://127.0.0.1:4185/ > screenshots/s2-024-measure.json` (needs both servers). Also checked: hero print shadow at 1024 / 1440 / 1920 equals the `print.hero.lg` constant (tokens.md §8.3, DEF-S2-022-03); the ui-portfolio triptych at 390 / 768 (CR-4); 0 px horizontal overflow on both specimens at 320 and 375.


## v1.2 → v1.3 change table (S2-022; REV-S2-020-01; PD-018; not an approval)
| # | Item | v1.2 (09668b2) | v1.3 | Files | Proof |
|---|---|---|---|---|---|
| 1 | **DEF-S2-020-07** tokens.css | generated from ds-v1.1 (`--motion-t4-swap-minSpacingMs: 250ms`, old E1 lg reference, chamfer factor only) | regenerated from ds-v1.3: **334ms**, `--elevation-easel-e1-lgReference: 8.41px 5.72px 4.28px`, `--elevation-print-hero-lg` (same E1), `--elevation-easel-chamfer-<390\|1440>-<edge>-<from\|to>`. The generator now emits one property per leaf of an object value | `css/tokens.css`, `tools/build-tokens-css.mjs` | `git diff css/tokens.css` |
| 2 | **DEF-S2-020-07** Tier 4 swap | `setTimeout` with a 250 ms literal | spacing read from `--motion-t4-swap-minSpacingMs` (fallback 1000 ms if absent); a swap is applied only inside a `requestAnimationFrame` callback whose timestamp is ≥ the spacing after the frame of the previous swap; the latest request wins | `js/site.js` | `s2-022-after.json` → `swaps`: four Next presses 60 ms apart give label swaps 365 and 372 ms apart (v1.2: 250 and 263) |
| 3 | **DEF-S2-020-07** E4c at 390 | 12 × 6 px | **12 × 5 px**; chamfer line values read from the token (390 and 1440 sets) | `css/site.css` | `s2-022-after.json` → `easel` (390: 12 × 5, 1440: 18 × 8) |
| 4 | **DEF-S2-020-08** phone teaser inset | smoke / ink teaser padding-bottom 0 below 768 | **`layout.section.gap.base` (64 px)** below 768; wall teasers and ≥ 768 unchanged | `css/site.css` | `s2-022-after.json` → `teasers` (#films 390 / 320: 64.0 px under the CTA box, v1.2 0; wall 0; 768 / 1440 unchanged); `screenshots/s2-022-films-390x844-chromium.png` |
| 5 | **DEF-S2-020-06** viewer caption geometry | — | new specimen `viewer-caption.html` (not the viewer: frame, R block, collapsed caption, More) for components/viewer.md §4.1 | `viewer-caption.html` | `s2-022-after.json` → `viewer`; `screenshots/s2-022-viewer-caption-{390x844,844x390,375x667,320x568}-chromium.png` |
| 6 | O-2 record | — | first views at 1024 × 768 and 1440 × 900 measured (no layout change) | — | `s2-022-after.json` → `o2`; `screenshots/s2-022-o2-firstview-*-chromium.png` |
| 7 | print.hero.lg | hero ≥ 1024 shadow 11.3 / 7.5 / 4.2 | 8.41 / 5.72 / 4.28 (ds-v1.3 token, through tokens.css) | — | `s2-022-after.json` → `hero` |

Measurements: `node tools/s2-022-measure.mjs http://127.0.0.1:4177/ > screenshots/s2-022-after.json` (`s2-022-before.json` is the same script on the v1.2 files). Overflow on the touched pages: `node tools/s2-022-overflow.mjs`: 0 px on index, home-hero-first, s-teaser, s-signature and viewer-caption at 320 × 568, 375 × 667, 390 × 844, 844 × 390, 1024 × 768 and 1440 × 900.

## v1.1 → v1.2 change table (S2-020; PD-012, PD-014, PD-016; not an approval)
| # | Item | v1.1 (091ed4d) | v1.2 | Files | Proof |
|---|---|---|---|---|---|
| 1 | **DEF-S2-019-01** (low) teaser bottom padding | `section.teaser` padding-bottom 0 at ≥ 768; credit 1.3 px from the band edge | ≥ 768: wall `space.6` (24); smoke / ink = the band's top inset (64 at 768, 96 from 1024). 390 unchanged | `css/site.css` (teaser, 768 and 1024 blocks) | `measure.json` → `s2020.teaserGap` (#films 65.3 / 97.3 / 97.3 px at 768 / 1024 / 1440); `screenshots/s2-020-films-{768,1024,1440}-chromium.png` |
| 2 | **DEF-S2-018-04** (medium) Easel ≥ 1024 | Stage W = min(1200, track), H from 78svh: 1200 × 596 at 1440, photo 840 × 560, side mats 180; E1 `lgReference`; E4c 6 px without chamfer | signature-spec v4 §1.1: H first, W from H, even 18 px mat, 24 px gap; **891 × 606, photo 855 × 570 at 1440 × 900** (production; demo with banner 840 × 572). E1 from the lamp formula (8.41 / 5.72 / 4.28 at 1440). E4c 8 px profile at ≥ 1024, always with the chamfer lines (static v4 values, 390 set below 1024). Title block aligned to the stage width | `css/site.css` (stage, Easel ≥ 1024) | `measure.json` → `s2020.easel`; `screenshots/s2-020-easel-1440x900-{production,demo}-chromium.png`, `s2-020-easel-zoom2x-top{left,right}-1440-production-chromium.png`, `s2-020-easel-zoom3x-topleft-390-chromium.png` |
| 3 | Easel `sizes` | `calc(100vw - 24px)` / `(min-width: 1440px) 1164px, calc(100vw - 132px)` | Photo-window width per breakpoint (signature.experience.md §5); preload `imagesizes` identical | `tools/build-pages.mjs` (`EASEL_SIZES_*`), pages regenerated | 1024 × 768 DPR 1 picks 828 w; 1440 × 900 picks 1280 w |

390 first view: the only pixel change is the chamfer lines inside the stage (max channel delta 14); 0 horizontal overflow on index, s-signature, s-teaser, home-zero-testimonials and home-hero-first at 320, 375, 390 and 1440 (`s2020.overflow`). The motion lists of the section specs are documentation only (the prototype renders `none`).


Version: **ui-home-v1.1** (S2-019, attempt 1). ui-home-v1 (S1-008) was approved at 3a2b7a7 (REV-S1-008-01, 92.5). v1.1 fixes the review's five defects and applies PD-007 and PD-008; tokens.json is unchanged.

## v1 → v1.1 change table
| # | Item | v1 (3a2b7a7) | v1.1 | Files | Proof |
|---|---|---|---|---|---|
| 1 | **DEF-S1-008-01** (medium) teaser heading order | Print, wall label and Play link came before the room label and H2 in the DOM, so heading navigation filed the films poster under "Collections" | DOM order is `.t-head` (room + H2) → `.print` → `.t-body` (body + link) in every layout. Below 768 a one-column grid puts the print in row 1, so the print still leads visually; ≥ 768 uses `grid-template-rows: 1fr auto auto` with the print spanning all rows. Focus order unchanged | `tools/build-pages.mjs` (teaser), `css/site.css` (teaser) | Heading list and filing in `screenshots/measure.json` → `v11.headings`, `v11.filing`; `geometryV1vsV11`: all 65 teaser instances (13 × 5 widths) have identical element geometry to v1; index 390 films and about section captures are pixel-identical |
| 2 | **DEF-S1-008-02** (low) footer Draft tag | "Image copyright" wrapped at 320/390 and its tag floated mid-cell | Label in `span.fl` (nowrap); the link wraps as a flex row (gap 6 / 2), so the tag follows on the line or drops left-aligned under the label. One column and wrapping allowed below 320 CSS px (reflow) | `build-pages.mjs` (footer), `site.css` (.foot-nav) | `v11.footer`: label 1 line at 320/390/1440, tag `leftAlignedBelow: true`; names unchanged (`v11.footerNames`) |
| 3 | **DEF-S1-008-03** (low) photographs shown twice | Featured showed stories No. 02–04 = Easel frames 2–4 | Featured shows stories **No. 06–08** with three new demo covers (rings, leather bag, Chandrashila); the rule and Studio hint are in featured.work.md §1.2 | `build-pages.mjs` (STORIES), `tools/resize.ps1` (3 manifest rows), `assets/img/` (9 new renditions), `assets/renditions.csv` | `v11.images`: 0 repeats on index (16 photographs), zero-testimonials (16) and hero-first (12) |
| 4 | **DEF-S1-008-04** (low) specimen counters | Stage-inset (No. 02) and ink (No. 03) specimens showed "1 of 5" | The section carries `data-start`; site.js starts the counter (and Prev state) at the drawn frame: "2 of 5", "3 of 5" | `build-pages.mjs` (signature), `js/site.js` | `v11.counters` |
| 5 | **DEF-S1-008-05** (low) skip-link ring on the banner | Focused link at top 8 px on the ink banner; ink ring invisible; box 50 tall | Banner first in the DOM, then the skip link (still the first Tab stop); `top: auto; margin-top: 6px` places it under the banner over the wall header; `type.ui` makes it 44 tall per skip-link.md | `build-pages.mjs` (header), `site.css` (.skip), `site.js` (focus-map marker) | `v11.tab.skip@390/1440`: ring entirely on the header (14.86:1); a11y-map §1 |
| 6 | Card link name and credit (designer decision 4) | Name = title, credit inside the link (read as description) | Name is exactly "No. 06, Two rings, one morning" (`aria-label` from the same fields); the credit is a sibling `p.credit` after the link, under the print (≥ 1024: in the print's columns via a subgrid link) | `build-pages.mjs` (card), `site.css` (.card-credit, stacked grid) | `v11.names`, `v11.credits` (outside the link, visible, below the print at 390 and 1440) |
| 7 | `catalogue_no` (PD-007) | Spec field `number`; template printed `No. ${no}` | Stories carry `catalogue_no` (integer); `catNo()` renders "No. " + two-digit minimum everywhere (Easel, hero, cards, "All prints") | `build-pages.mjs` | featured.work.md §1.1 |
| 8 | Q7 (PD-008) | `overlay` rendered as media-left, pending S2 | `overlay` removed from the enum; the specimen is relabelled "stored legacy overlay → upcast to media-left" | `build-pages.mjs` (s-teaser labels) | sections/README.md §3, tokens.md §17 |
| 9 | Tools | — | New: `tools/structure.mjs` (headings, filing, names, credits, Tab stops, skip box, G-12 taps, footer, repeats, counters), `tools/geometry.mjs` (v1 vs v1.1 geometry), `tools/pixdiff.mjs`. `measure.mjs` now skips credits in the reading-size check (credits are `type.fine` by rule) | `tools/` | — |

Unchanged (re-checked against v1 by the same tools): G-12 taps (Contact 117 × 44 at y 57; all four rows in view after one tap at 390 × 844 and 320 × 568; identical boxes), the Tab sequence (35 stops at 390, 38 at 1440; only the three card names differ), the header, Easel, collections, visitors, contact band, hero, chapter bar and form (identical geometry at 5 widths; byte-identical section captures at 390 for most), 0 overflow in 108 checks, LCP element, every target ≥ 44, reading text ≥ 17 px.
Page weight at load, 390 × 844: **340,893 B at DPR 1 and 569,434 B at DPR 2.75** (v1: 355,063 / 619,263), 7 images (v1: 8; the old Gurudongmar early fetch is gone), within 716,800 B.

This is a static, self-contained HTML/CSS/JS prototype of the UB Photography home page and shell in the D1 Salon direction, built mobile first. It is a **design prototype, not production code**. Every brand fact is a visibly tagged PLACEHOLDER (G-10).

## Run
```
node design/prototypes/ui-home/serve.mjs          # http://127.0.0.1:4175/  (Node >= 20 built-ins only; bound to 127.0.0.1)
```
No package.json and no npm install are needed. The pages also open from `file://`, but use the server for correct `srcset` and font behaviour.

| Page | What it shows |
|---|---|
| http://127.0.0.1:4175/index.html | Home, Easel first (default composition) |
| http://127.0.0.1:4175/home-zero-testimonials.html | Home with zero testimonials (the section is not rendered) |
| http://127.0.0.1:4175/home-hero-first.html | Home with `hero.cinematic framed` first |
| http://127.0.0.1:4175/s-hero.html … s-signature, s-featured, s-collections, s-teaser, s-contact-cta, s-testimonials | Every layout variant of the 7 section types |
| http://127.0.0.1:4175/chapter-bar.html | ds-v1.1 chapter chip bar specimen (DEF-S1-007-01) |
| http://127.0.0.1:4175/inquiry-form.html | Inquiry form fragment with the dd/mm/yyyy date field (DEF-S1-002-08); try `?demo=errors` and `?demo=date` |

Query aids (prototype only, not part of the design):
- `?sheet=open`, `?menu=open`: open the contact sheet or the menu
- `?motion=reduce`: force reduced motion
- `?frame=3`, `?fullframe=1`: set the Easel frame or turn on full frame
- `?focusmap=1`: numbered Tab stops
- `?landmarks=1`: landmark boxes
- `?audit=1`: overflow badge
- `?eager=1`: load every image (used for full-page captures)

**Live Easel motion (Tiers 1–3):** the S1-006 prototype at `design/prototypes/motion-signature/` (its own server on port 4180). This prototype only draws the Easel's rest state, which is also the Tier 4 still, and does not copy or edit S1-006 files.

## Files
| Path | Role |
|---|---|
| `index.html`, `home-*.html`, `s-*.html`, `chapter-bar.html`, `inquiry-form.html` | Generated static pages (do not edit by hand) |
| `css/tokens.css` | Generated from `design/design-system/tokens.json` by `tools/build-tokens-css.mjs` |
| `css/site.css` | Prototype stylesheet: mobile base, then 600 / 768 / 1024 / 1440 enhancements |
| `js/site.js` | Dialogs, Easel Tier 4 swaps, carousels, motion switch, form validation, capture aids |
| `assets/img/` + `assets/renditions.csv` | Resized demo renditions (no originals shipped), made by `tools/resize.ps1` (Windows GDI+) |
| `assets/fonts/` | Instrument Serif 400 / italic and Instrument Sans variable (woff2), with OFL licence texts |
| `tools/build-pages.mjs` | Regenerates every page from shared shell and section templates: `node design/prototypes/ui-home/tools/build-pages.mjs` |
| `tools/measure.mjs` | Designer measurements (overflow, first viewport, type, targets, weight, LCP, sheet/menu keyboard). Output: `screenshots/measure.json` |
| `tools/capture.mjs`, `tools/find-overflow.mjs` | Working captures (`screenshots/`) and an overflow finder |
| `tools/s2-022-measure.mjs`, `tools/s2-022-overflow.mjs` | v1.3 working measurements (O-2, teasers, E4c, hero shadow, viewer caption geometry, swap spacing) and overflow on the touched pages |
| `viewer-caption.html` | Geometry specimen for `components/viewer.md` §4.1 (hand-written, not generated) |
| `serve.mjs` | Static server on port 4175 |

The tools use Playwright 1.66 from the npx cache (`npx -y playwright@1.66.0 --version` fetches it), or `PW_MODULE=<path to playwright package>`. Nothing is installed into the project.

Single captures can use the brief's command, for example:
`npx -y playwright@1.66.0 screenshot --viewport-size="390,844" http://127.0.0.1:4175/index.html ui-home-390-chromium.png`

## Image formats and budget
Production serves AVIF (with WebP/JPEG fallbacks) from the S2 pipeline. This prototype serves **JPEG files at the same widths as a conservative stand-in**: JPEG is heavier than AVIF at equal quality, so the measured weights are upper bounds. LCP: `wedding-hands-held-ceremony-4x5-828.jpg`, 96,228 B (target AVIF ≤ 100 KB). See `design/ui/pages/home/README.md` §5 for the measured page weight.

## Image licences and credits
Every photograph is CC0 1.0 Universal (public domain dedication), from Wikimedia Commons and originally published on Unsplash. The full records (source URLs, licence text, release notes, alt text) are in `design/prototypes/_shared/LICENCES.md`. All images are used as **PLACEHOLDER demo imagery only**, never as UB Photography's or a client's work. Identifiable people do not appear (hands only, faces out of frame).

| Rendition prefix | Photographer | Commons file page | Unsplash original |
|---|---|---|---|
| wedding-hands-held-ceremony | Saad | https://commons.wikimedia.org/wiki/File:Groom_takes_bride%27s_hand_in_India_(Unsplash).jpg | https://unsplash.com/photos/EeN8KSwYMjw |
| event-prayer-candles | Igor Ovsyannykov | https://commons.wikimedia.org/wiki/File:Burning_Prayer_Candles_(Unsplash).jpg | https://unsplash.com/photos/SmnfIVyT-UE |
| architecture-jal-mahal-jaipur | Bhushan Sadani | https://commons.wikimedia.org/wiki/File:Jaipur,_India_(Unsplash).jpg | https://unsplash.com/photos/sHlYyhfD5Hc |
| landscape-gurudongmar-lake-peaks | Sudarshan Bhat | https://commons.wikimedia.org/wiki/File:Gurudongmar_Lake,_India_(Unsplash).jpg | https://unsplash.com/photos/avFAINgEOQ0 |
| product-spices-flatlay-dark | Kirsty Hughes | https://commons.wikimedia.org/wiki/File:Fragrant_Spices_(Unsplash).jpg | https://unsplash.com/photos/PRm0l_NcpFs |
| wedding-mehndi-hands-ritual-plate | Pablo Heimplatz | https://commons.wikimedia.org/wiki/File:Groom_hands_in_India_(Unsplash).jpg | https://unsplash.com/photos/3lW7xgA6gp4 |
| event-lamp-flame-dark | Hans Vivek | https://commons.wikimedia.org/wiki/File:Inner_Flame_(Unsplash).jpg | https://unsplash.com/photos/UiMkBvDQSAA |
| event-firework-burst-night | Adam Whitlock | https://commons.wikimedia.org/wiki/File:Fireworks_over_water_(Unsplash).jpg | https://unsplash.com/photos/4D19wPnXD2w |
| wedding-bridal-bouquet-roses | Orio Nguyen | https://commons.wikimedia.org/wiki/File:Flowers_2_(Unsplash).jpg | https://unsplash.com/photos/pTrHHGrxeOE |
| event-sparkler-sparks-dark | Jenu Prasad | https://commons.wikimedia.org/wiki/File:Detail_of_burning_sparkler.jpg | https://unsplash.com/photos/WMVUz2xVkyg |
| landscape-tea-hill-munnar | Bhupesh Talwar | https://commons.wikimedia.org/wiki/File:Munnar,_India_(Unsplash).jpg | https://unsplash.com/photos/-lk96OJC_qc |
| architecture-brick-arcade-dehradun | Aman | https://commons.wikimedia.org/wiki/File:Forest_Research_Institute,_Dehradun,_India_(272763).jpg | https://unsplash.com/photos/tbqRvplP_20 |
| product-wire-wrapped-pendant | Michael Kelly | https://commons.wikimedia.org/wiki/File:Twisted_wire_jewelry_(Unsplash).jpg | https://unsplash.com/photos/51j9zGKT074 |
| wedding-rings-succulent (v1.1) | Artsy Vibes | https://commons.wikimedia.org/wiki/File:The_rings_(Unsplash).jpg | https://unsplash.com/photos/rb4Fse4yjNM |
| product-leather-duffel-bag (v1.1) | Harsh Jadav | https://commons.wikimedia.org/wiki/File:Leather_duffel_bag_on_the_ground_(Unsplash).jpg | https://unsplash.com/photos/BvTUSOqEcGE |
| landscape-chandrashila-stone-hut (v1.1) | Aditya Siva | https://commons.wikimedia.org/wiki/File:Chandrashila,_Tungnath,_India_(Unsplash).jpg | https://unsplash.com/photos/HlQi14Q_iO0 |

Licence: https://creativecommons.org/publicdomain/zero/1.0/legalcode.en. CC0 does not clear trademark, publicity or property rights (CC0 §4).

## Font licences
Instrument Serif and Instrument Sans are licensed under the SIL Open Font License 1.1. The texts are in `assets/fonts/OFL-instrumentserif.txt` and `assets/fonts/OFL-instrumentsans.txt`. The fonts were copied from `design/prototypes/ui-directions/` (read only).
