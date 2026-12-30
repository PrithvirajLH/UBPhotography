# films.index — layouts and states

Spec version: **ui-portfolio-v1.1** (S2-014 rework attempt 2: feature pill in the label column at ≥ 1024, DEF-S2-014-08), draft for creative review. **S2-026 change (REV-S2-014-02 DEF-S2-014-13):** the feature-first 1024 cell adds "never above the poster top". Nothing else changed. Specimen: `design/prototypes/ui-portfolio/s-films-index.html`; template: `films.html` (feature-first, ink). Player states: `design/ui/pages/films/player-states.md`.

## 1. Fields (content model §4.3 #7)
`heading` (T1 80, default "Films"), `intro` (T2 400/6), `limit` (int 1–50; used when the section appears on Home). Items: projects with `show_in_films = true`, in Work order; each item is that project's first `film`-role video (its `film.feature`, or the first film item in its media).
- Card facts: poster (16:9), "Film · 3:20" (+ "· YouTube" when the provider is YouTube), film title, "From story No. 01 · Weddings · 2026", poster credit.
- **Heading level:** H1 on the Films page (work.index §1 rule).

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **feature-first** (Films default) | feature: full-width 16:9 poster in a 12 mat (poster 296 × 166), Play pill and wall label below; then cards in one column | feature poster 366 × 206; cards one column, poster 326 × 183 | feature full width; cards 2 columns | feature poster cols 1–8 (mat 18); cols 9–12 bottom-aligned hold the **Play pill first**, then the wall label (v1.1, DEF-S2-014-08: at 1440 × 900 the pill sits at y ≈ 525–580, in the first viewport, beside the poster, never on it). **The column never starts above the poster top (S2-026, DEF-S2-014-13):** the print is top-aligned and the column's first row is at least the mat (18 px). When the pill and label are taller than the print (1024 × 768: column 382 px, print 359 px), the column starts at the poster top, so the **pill top sits 12 px below the poster top** (the pill's own 12 px top margin), and the label runs on below the print; otherwise they stay bottom-aligned. Measured at 1024 × 768: mat top 367.9, poster top 385.9, pill top 397.9 (≥ poster top; it was 380, above the mat top 391 and the poster top 409); at 1280 × 720 the pill top is 95 px below the poster top; at 1440 × 900 the pill is at y 525–581 (unchanged, first viewport); cards 3 columns | as 1024 |
| **grid** | one column of film cards | one column | 2 columns | 3 columns | as 1024 |
| **list** | rows 96 tall: number · title + "Film · 3:20 · from No. 01" · 96 × 62 poster thumb (16:9 in a 4 mat) | same | thumb 128 × 80 | 12-col row, thumb cols 11–12 | same |

- **The feature item plays in place** (it is a film facade, `film.feature.md` §2–§4: tap-to-play, no autoplay). **Cards and rows are links** to the story's film (`/projects/<slug>#film-<section-id>`), so a visitor watching a film also sees its story and the inline contact CTA. Names: "Lanterns overhead, film, 2:05".
- No text on posters. The duration lives in the wall label.

## 3. Themes and motion
- Theme: `surface.ink` (default), `surface.smoke` (content model §14.5; films never sit on the wall).
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.stagger`**. Feature-first: the feature card is item 0 (`portfolio.md` §1.2). The facade itself has no motion (F1–F7 are instant swaps).

## 4. States
| State | Behaviour |
|---|---|
| default | posters on `dominant_color`; the feature poster is eager and may be the LCP (measured on `films.html`: `film-poster`, 828 w at DPR 2.75) |
| one film | feature-first renders only the feature; grid/list render one item |
| **empty** | no project has `show_in_films`: Films page shows the heading and "Films are being edited. Meanwhile, see the photographs." with a "See all work" link. On Home the section is not rendered |
| feature playing / error | `pages/films/player-states.md` |
| YouTube item (beyond the Mux cap of 10) | the label adds "· YouTube"; the feature facade shows the privacy note under the pill ("Plays from YouTube (youtube-nocookie.com). Nothing loads from YouTube until you press Play.") |

## 5. Keyboard, touch, ARIA
- Feature: Play pill (`<button>`, 56 tall) is the keyboard and screen-reader control; a tap on the poster does the same (pointer convenience; the poster is not focusable). Then the player chrome (player-states.md).
- Cards: one block link each, `<ul role="list">`. Poster `alt=""` inside links (the name carries the title).

## 6. Content limits
heading T1 80; intro T2 400/6; film title T1 100 (wraps); synopsis T2 400/6 (feature only).

## 7. Tokens
`image.aspect.film`, `image.mat.*`, `elevation.print.rest`, `type.display.*`, `type.label`, `type.fine`, `radius.pill` (Play pill), `color.sindoor` (pill disc), `size.button.height`, `--text`, `--muted`, `--accent-text`, focus ring.
