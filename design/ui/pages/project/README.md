# Project story — composition, chapters, contact path, budget (S2-014, ui-portfolio-v1)

| | |
|---|---|
| Status | **ui-portfolio-v1.1** (S2-014 rework attempt 2, after REV-S2-014-01): draft for independent creative review. Not self-approved. Delta: full-bleed whole frame (DEF-01), film error focus (DEF-02), viewer film states (DEF-03), lows DEF-07–10; CR-2/3/4/7 accepted and applied in this prototype and these specs (the design-system component edits are routed to the ds patch) |
| Direction | D1 Salon (UD-003), palette `salon`, accent `sindoor`; design system **ds-v1.1** (not modified) |
| Motion authority | `design/motion/portfolio.md` at 67ddcb4 (approved; §0.2 tier contract) and `variants.md` §3 at bff462f. Not modified |
| Prototype | `design/prototypes/ui-portfolio/project.html` (six chapters), `project-2ch.html`, `project-12ch.html`. Run `node design/prototypes/ui-portfolio/serve.mjs` → http://127.0.0.1:4185/ |
| Related | Viewer: [viewer.md](viewer.md) · Watermark: [watermark.md](watermark.md) · Film states: `../films/player-states.md` · Sections: `../../sections/*.md` |
| Measurements | `design/prototypes/ui-portfolio/screenshots/measure.json` (Playwright 1.66.0 Chromium, desktop emulation; designer's numbers, not review evidence) |

Placeholder content (G-10): every brand fact, caption, credit role, chapter label, location and date carries a visible PLACEHOLDER tag. The 30 photographs are CC0 1.0 demo images from `design/prototypes/_shared/` (credited on every image, "Demo image" tag). Captions describe the photograph only; no place, client or event is invented (LICENCES.md restriction). No demo video is licensed: the film states use the poster as a stand-in frame, labelled.

## 1. Composition (seed order, content model §4.4, with chapters; 390 first)
| # | Section | Layout | Theme | Chapter | Demo content |
|---|---|---|---|---|---|
| 1 | `hero.cinematic` (approved home type, reused unchanged) | framed | wall | — | Cover No. 01; wall label "No. 01 · Weddings" + credit; kicker "Weddings · 2026 · location"; **H1 = project title** "Hands, henna and gold"; subhead |
| — | **chapter chip bar** | — | wall | — | Haldi · Mehendi · Sangeet · Baraat · Pheras · Reception (owner labels, PLACEHOLDER) |
| 2 | `text.block` | standard | wall | none (intro) | "About this story" |
| 3 | `story.media` | inset | wall | **1 Haldi** | spices flat lay |
| 4 | `text.block` | narrow | wall | Haldi | one paragraph |
| 5 | `story.media` | pair | wall | **2 Mehendi** | mehndi plate · wreath |
| 6 | `story.media` | full-bleed | wall | **3 Sangeet** | lanterns (whole frame: 366 × 244 at 390, 1050 × 700 at 1440 × 900; v1 cropped it to 4:5, DEF-01) |
| 7 | `gallery.grid` | filmstrip | wall | Sangeet | 5 photographs |
| 8 | `film.feature` | inset | ink | **4 Baraat** | "A night of small flames" (Mux) |
| 9 | `story.media` | triptych | wall | **5 Pheras** | rings · two bouquets |
| 10 | `text.block` | standard | wall | Pheras | "The vows" (H3) |
| 11 | `gallery.grid` | uniform | wall | **6 Reception** | 15 items incl. 1 film; "+4" at 390 |
| 12 | `project.credits` | list | wall | — | roles, date, location (PLACEHOLDER) |
| 13 | `contact.cta` (approved home type, reused) | inline | ink | — | **inline contact CTA**: WhatsApp, Call, Send an inquiry, Email |
| 14 | `project.next` | banner | smoke | — | No. 02 "A night of small flames" |

- **Every photograph appears once on the page** (30 distinct demo photographs; the next-story cover is the one repeat-free choice left). Surfaces: wall → ink (film) → wall → ink (contact) → smoke (next).
- The hero H1 is the project title (`type.display.xl`, T1 100, `text-wrap: balance`).

## 2. First viewport at 390 × 844 (measured)
Demo banner 0–51 (demo builds only) · header 51–107 with **Contact 213, 57, 117 × 44** · hero print from 119 (photo 366 × 458, the **LCP**: `wedding-hands-held-ceremony-4x5-828`, 94,178 B JPEG stand-in; production 828 w AVIF ≤ 100 KB, preloaded with `imagesrcset`/`fetchpriority="high"`) · wall label · kicker · H1 at about y 740. At DPR 1 the 320 w file loads (14,523 B).

## 3. Ceremony chapters (UD-004 F1, P20)

### 3.1 Rules taken from the content model (§13.1)
- The bar renders when `chapter_nav = auto` and **≥ 2 chapters have a visible section**; hidden sections create no chips. Labels are owner-written (1–40 characters, escaped), never an enum.
- The **first visible section of each chapter** carries the chapter heading: "Chapter 3 of 6" (`type.label`, `--accent-text`) and `<h2 id="chapter-<anchor>" tabindex="-1">` with the label (`type.display.m`). The section's own heading becomes H3 (`text.block.md` §2.1). Chapter headings are never animated.
- Sections without `chapter_id` before the first chapter (the intro) belong to no chapter; no chip is active while they are under the activation line.

### 3.2 Placement and sticky range
- The bar is in the normal flow **directly after the hero** and before the first story section. Its 54 px are **reserved in the layout** (it is server-rendered, no JS needed), so it causes no layout shift with or without JS (CLS 0; measured in-flow height 54 at every width).
- `position: sticky; top: var(--layout-header-height)` (56 / 72), `z.chapterBar` 30 under the header's 40.
- **The sticky range ends with the last chapter.** The bar and the story sections are wrapped in one `.story-body` container, so the bar scrolls away with the end of the Reception chapter and does not cover the credits, the contact band or the next story (in the first draft it stuck over them with "Reception" still active). `chapter-bar.md` does not state where the stickiness ends; recorded as **OQ-7** for the S2-020 owner.

### 3.3 Geometry (PD-015) — measured at 320 × 568, 390 × 844, 768 × 1024 and 1440 × 900 with 2, 6 and 12 chapters
| Measure | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|
| Bar height (`layout.chapterBar.height`) | **54** | **54** | **54** | **54** |
| Header + bar coverage from the top | 56 + 54 = **110** | **110** (≤ 110 of 844) | 110 | 72 + 54 = 126 |
| Chip height | 44 | 44 | 44 | 44 |
| Gap between chips | 8 | 8 | 8 | 8 |
| Focused chip ring (3 px + 2 px offset) vs scroller box | ring 56–110 inside 56–110 | same | same | 72–126 inside 72–126 |
| Document `scrollWidth` | 320 | 390 | 768 | 1440 |
| Inner scroll width, 6 / 12 chapters | 549 / 3,008 | 549 / 3,008 | fits / 3,048 | fits / 3,406 |
| Heading after a chip jump (focus on the H2) | — | **y 126**, active chip = target | — | **y 142** |

Captures (working, git-ignored): `ui-portfolio-chips{2,6,12}-{320,390,768,1440}.png`, `ui-portfolio-chips-focus-390.png`, `ui-portfolio-chips-focus-12ch-390.png` (a wrapped 40-character chip with its whole ring), `ui-portfolio-chips-jump-390.png`.

Two ds-v1.1 implementation details the prototype had to correct to reach these numbers (values unchanged, both raised for the design-system owner):
- **CR-2 (scroll offset).** The shell sets `scroll-padding-top: 72 / 88` on the root, and the ds-v1.1 spec puts `scroll-margin-top: 126 / 142` on the chapter heading. The browser **adds** the two, so a chip jump landed the heading at **y 198 / 230** (measured), hidden 72 px lower than intended. Fix used here: the heading's `scroll-margin-top` is **`layout.chapterBar.height` (54)**, so 72 + 54 = **126** and 88 + 54 = **142**, exactly the token values. (Raising the root padding to 126 instead was tried and rejected: the browser then treats a focused chip inside the sticky bar as obscured and scrolls the page, unsticking the bar.) Affects `tokens.md` §5.2, `chapter-bar.md` §4, `section-heading.md` (chapter variant) and probably the ui-home `chapter-bar.html` specimen.
- **CR-3 (ring clip by 1 px).** The bar's 1 px bottom rule as a `border-bottom` on a 54 px border-box bar leaves a **53 px** scroller, so the ring's lower edge was clipped by 1 px (measured ring bottom 110 vs scroller bottom 109). Fix used: the rule is an inset `box-shadow`, so the scroller is the full 54. A 2-line (wrapped) chip also sat 2 px low because the `<a>` was an inline-flex on a text baseline (ring bottom 112); fix: `li { display: flex; align-items: center }`. With both, the ring is whole for 1-line and 2-line chips.

### 3.4 Behaviour by width
| Width | Bar | Chips |
|---|---|---|
| 320 | full width, scrolls inside (6 chapters: 549 px), next chip peeks at the right edge (overflow cue, no gradient mask) | a 40-character label wraps to 2 lines at 14 / 1.2 inside the 240 px max (never truncated) |
| 390 (origin) | as 320; 2 chapters fit without scrolling | as 320 |
| 768 | inline padding 40; 6 chapters fit | — |
| 1024 / 1440 | `top: 72`; **fits** variant: chips start at the story text column (cols 4–9, x 390 at 1440); 12 × 40-character chapters still scroll inside | — |
| 1920 | as 1440 in the capped container | — |

### 3.5 States and interaction (motion: `portfolio.md` §5 C1–C5, followed as written)
- **Active chip:** `--text` label + 2 px `--accent-text` underline + `aria-current="true"` (never colour alone). Updates instantly (`dur.ack`), no sliding indicator. The active chip is scrolled into view **inside the bar** with `scroller.scrollTo` (never `scrollIntoView`, so the page does not move), suspended while a pointer is on the bar or focus is in it.
- **Jump:** chip click → `pushState('#chapter-…')` → heading `focus({preventScroll:true})` → `scrollIntoView({block:'start', behavior})`, `behavior` = `auto` at Tier 4 / reduced motion, `smooth` otherwise; C4 suppression until the target crosses the line.
- **Robustness note for the motion owner (OQ-6):** the C2 activation-line observer as a 1 px band misses jumps where a heading crosses the line between two frames (a fling, the End key, a programmatic scroll): it never intersects the band, so no callback fires (seen in the prototype). The prototype observes the band **from the top of the viewport to the line** (any heading entering or leaving it reports) and adds a `scrollend` one-shot backstop. Same rule (last heading above the line), no per-frame listener.
- **No JS:** chips are plain in-page links (instant), bar still sticky, no active chip.
- **2 chapters** (`project-2ch.html`): both chips fit at 320. **12 chapters × 40 characters** (`project-12ch.html`): every chip wraps to 2 lines at 240, inner scroll 3,008 px at 390, nothing overlaps, page width unchanged.
- **Contact stays visible and tappable** in the header above the bar (measured: Contact 117 × 44 visible after scrolling 3,000 px on every template).

## 4. Contact path (G-12) and the inline CTA
- **≤ 2 taps at 390 on every page:** tap 1 = header **Contact** (always visible, sticky) → contact sheet; tap 2 = WhatsApp / Call / Send an inquiry / Email, all four rows inside 390 × 844 (measured rows at y 393, 490, 587, 663). Same on `work.html`, `collection.html`, `films.html`.
- **Inline contact CTA on project stories:** `contact.cta` **inline** on ink after the credits ("Planning a wedding like this?") with the four channels as rows: one tap from the story itself. It sits before `project.next`, so a visitor who finishes the story meets the enquiry before the next story.

## 5. Focus order and accessibility
- Tab order at 390 (measured first 14 stops): Skip to content → wordmark → **Contact** → Menu → 6 chips → filmstrip tiles … → Play film → Film credits → Transcript → Reception tiles → contact rows → next story. Order equals visual order.
- One H1 (title); chapters are H2; section headings under a chapter are H3.
- Visible focus: 3 px ring, 2 px offset, ink on wall (14.86:1) / light on ink (14.86:1); never clipped (chips: §3.3; tiles: the 8 px gap; film bar: drawn inset).
- Targets: every control ≥ 44 × 44 at 390 and 1440 (measured 0 under 44 on the four templates; at 320 only the shell's Menu button is 41 × 44, the approved `breakpoint.sm` tweak).
- Type: reading text 17 px (18 at ≥ 1024), secondary ≥ 14 px, only the PLACEHOLDER tag is 12 (measured).
- Images: every story print and tile has `alt_text`; tiles carry it in the button name with `alt=""` on the image; posters are named "Poster for the film …".
- Reduced motion / Tier 4: every reveal is visible from first paint, the viewer and slideshow cut instantly, the chip jump is instant. Nothing is hidden or hover-only.

## 6. Performance (ADR-0014): LCP, weight at load, images
Measured at 390 × 844, cold cache, no scrolling, prototype JPEG stand-ins (AVIF in production is smaller), **uncompressed** HTML/CSS/JS bytes (production gzip/brotli is about 70 % smaller):

| Template | DPR | Total at load | Images at load (count) | Images bytes | Fonts | CSS | JS | HTML |
|---|---|---|---|---|---|---|---|---|
| project.html | 1 | 428,397 B | 11 | 187,836 | 51,124 | 87,248 | 45,190 | 56,999 |
| project.html | 2.75 | **879,279 B** (≤ 921,600 = 900 KB) | 11 | 638,718 | 51,124 | 87,248 | 45,190 | 56,999 |

- The 11 images at load are the hero (828 w), the Haldi, Mehendi and Sangeet prints (828 w each), the 5 filmstrip thumbs (480 w) and the film poster (828 w): Chromium fetches lazy images within its load-distance margin. The 15 Reception tiles and the next-story cover load on scroll.
- **Density cap rule:** below 768, full-width prints declare `sizes` of `300px` so a DPR 2.75 phone takes the 828 w rung (≤ 100 KB), not 1080 w (`story.media.md` §6). Without it the template measured 979,900 B at load (over the ceiling).
- Font budget: the two Instrument files the shell already loads (serif 400 preloaded 21,032 B + sans variable 30,092 B); the italic is not used on S3 pages.
- Motion cost per tier: reveals are CSS + the lazy `motion-lite` module after load + idle (≤ 0.8 KB, not on the initial route; never fetched at Tier 4), the ≤ 0.1 KB Stage B hook on the initial route, the chip-bar script ≤ 2 KB on the initial route, the viewer and slideshow in a lazy chunk loaded on gallery proximity (`portfolio.md` §10). Tier 4 runs no WAAPI at all.
- **C-0007-4 input (images per page):** project story at load 11 images; per full scroll 32 (30 photographs + 1 poster + 1 next cover) thumbnails/prints, plus 1 viewer rendition per photograph viewed.

## 7. States (page level)
| State | Behaviour |
|---|---|
| loading | server-rendered; every image box final, `dominant_color` until decode; no spinner anywhere |
| no chapters / `chapter_nav = off` | no bar, no chapter headings; story sections flow with section headings as H2 |
| one visible chapter | no bar (needs ≥ 2), the chapter heading still renders |
| empty project body | cannot publish an empty story (cover and summary are P); the hero alone would render |
| error (image) | `dominant_color` stays; alt exposed; the viewer shows the error text (viewer.md) |
| watermark on | renditions ≥ 1080 w carry the mark (watermark.md); thumbnails and the 828 w rungs stay clean |
