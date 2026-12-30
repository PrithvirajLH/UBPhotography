# Work page — composition and budget (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review. Prototype `design/prototypes/ui-portfolio/work.html` (grid, 12 of 14 then Show more), `work-list.html` (list), `work-empty.html` (no projects). Section: `../../sections/work.index.md`.
- Placeholder: all project titles, years and locations are demo PLACEHOLDER content (story numbers No. 01–14; the first eight match the home prototype).

## 1. Composition (390 first)
| # | Section | Layout | Theme | Notes |
|---|---|---|---|---|
| 1 | `work.index` (pinned) | grid | wall | **H1 "Work"** (no hero on this page), intro, "Browse by collection" link row, 12 cards, status line, Show more work |
| 2 | `contact.cta` (approved home type) | banner | ink | "Tell us about your day" + Contact |

The home sections reused on Work in the S0 seed (`featured.work` etc.) are not part of this design: the index is the page. (CL-1: the S0 seed lists motion values for home types on this page outside variants.md §3; DEF-S2-019-02 already tracks the home lists.)

## 2. First viewport at 390 × 844
Header · H1 "Work" · intro (2 lines) · link row (54) · first card: cover 326 × 408 = **LCP** (`wedding-hands-held-ceremony-4x5`, 828 w at DPR 2.75, 94,178 B stand-in; 320 w at DPR 1, 14,523 B).

## 3. Weight at load (measured 390 × 844, cold, uncompressed text, JPEG stand-ins)
| Template | DPR | Total | Images (count) | Image bytes |
|---|---|---|---|---|
| work.html | 1 | 300,547 B | 6 | 86,370 |
| work.html | 2.75 | **732,540 B** (≤ 921,600) | 6 | 518,363 |

CSS 87,248 (shell 38,934 is a full copy of the home prototype CSS; the build ships only used rules) · JS 45,190 · fonts 51,124 · HTML 30,615. C-0007-4: 6 images at load; 12 covers per page of results.

## 4. Contact ≤ 2 taps
Header Contact → sheet → 4 channels (measured on work.html), and the closing banner.

## 5. States
Default 12 of 14 with Show more (loading: "Loading…", `aria-busy`; then focus on card 13); all shown; list layout; **empty** ("New work is being hung…" + Contact). See work.index.md §4.

## 6. Accessibility
Focus order: skip → wordmark → Contact → Menu → collection links → cards → Show more → contact banner. One H1. Each card is one link (≥ 96 tall). Text ≥ 17 / 14 px (measured).
