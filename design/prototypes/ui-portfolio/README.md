# ui-portfolio — S3 portfolio prototype (S2-014, ui-portfolio-v1.1; S2-026 viewer film state and low fixes)

Static, self-contained HTML/CSS/JS prototype of the S3 portfolio pages in direction D1 Salon, design system ds-v1.1. Designed at 390 px first. Draft for creative review; not approved.

## Run
```
node design/prototypes/ui-portfolio/serve.mjs      # http://127.0.0.1:4185/  (index.html lists every page)
```
Pages are generated: `node design/prototypes/ui-portfolio/tools/build-pages.mjs` (edit content and templates there, not the HTML).

## Pages
| Page | What it shows |
|---|---|
| `work.html`, `work-list.html`, `work-empty.html` | work.index grid (12 of 14 + Show more), list, empty |
| `collection.html` | collection: hero, intro, collection.projects grid, masonry gallery, banner |
| `project.html` | the full story: 6 chapters, chip bar, every story section type, viewer, film facade, credits, inline contact CTA, next |
| `project-2ch.html`, `project-12ch.html` | chip bar with 2 chapters, and 12 chapters with 40-character labels |
| `films.html`, `film-states.html` | films.index feature-first on ink; all eight player states |
| `s-*.html` (9) | one specimen per section type with every layout variant |
| `wm-1080.html`, `wm-1920.html`, `wm-og.html`, `wm-master.html` | watermark mock-ups on light/dark/busy photographs, OG, and the master mark |

## Query aids (prototype only)
`project.html?viewer=g-reception:2` opens the viewer at item 3; add `&play=1` (playing), `&ended=1` with `:14` (ended), `&zoom=1`, `&more=1` with `:7` (long caption expanded), `&err=1`, `&focus=play`. `:8` is the film item. `films.html?filmfail=1` makes Play fail (focus moves to Try again). `project.html?viewer=g-reception:8&vfilm=loading|playing|ended|error` (`&cc=1` captions on) draw the viewer film states (S2-026, player-states.md §7); `&focus=next` focuses Next. `<html data-motion="still">` or OS reduced motion = Tier 4.

## Files
- `css/tokens.css`, `css/shell.css`, `js/shell.js`, `assets/fonts/` — copied unchanged from `ui-home` (header, contact sheet, menu, footer, tokens).
- `css/portfolio.css`, `js/portfolio.js` — the S3 sections, chip bar, viewer, slideshow, film facade, Stage B stand-in (`data-tier`).
- `css/watermark.css`, `assets/watermark/` — watermark geometry and the placeholder mark (SVG + 1600 px PNG).
- `assets/img/` + `assets/renditions.csv` — 216 renditions of the 30 CC0 demo photographs (incl. one 2:3 portrait crop of `event-lamp-flame-dark` for the full-bleed portrait test, labelled on the page) in `../_shared/` (licences: `../_shared/LICENCES.md`), made by `tools/resize.ps1` (GDI+ JPEG; production uses AVIF).
- `tools/fullbleed.mjs` (full-bleed geometry and file choice at 6 widths × DPR 1 / 2.75 → `screenshots/fullbleed.json`, tracked), `tools/rework-checks.mjs` (film error focus, viewer film states, compact More band, films pill, collection grid → `screenshots/viewer-film.json`, tracked).
- `tools/s2-026-measure.mjs` (S2-026: viewer film states at 320 × 568, 390 × 844, 844 × 390, 1440 × 900; Next ring vs More here and in the ui-home specimen; More placement; story-media label, films pill, collection grid; overflow → `screenshots/s2-026-measure.json`, tracked; run with `UB_BASE` and `UB_HOME`).
- `tools/capture.mjs` (screenshots, Playwright 1.66.0 via `npx -y playwright@1.66.0`, found by `tools/pw.mjs`), `tools/measure.mjs` (writes `screenshots/measure.json`, tracked), `tools/strips.mjs`, `tools/render-mark.mjs`.
- `screenshots/*.png` are working captures and are git-ignored; regenerate with `node tools/capture.mjs widths sections viewer chips films wm pages`.

## Placeholders
Every brand fact, title, caption, credit role, chapter label, location and date is labelled PLACEHOLDER; photographs carry "Demo image" and their CC0 credit. No client names, testimonials, awards or contact details are invented. There is no licensed demo video: "playing" states show the poster as a stand-in frame.

## Measured (screenshots/measure.json)
- 0 horizontal overflow across 19 pages × 9 widths (320–1920).
- Chip bar 54 px; header + bar 110 px at 390 × 844; focused chip ring inside the scroller at 320/390/768/1440 with 2, 6, 12 chapters; chapter jump lands the heading at 126 (390) / 142 (1440).
- Viewer photo area constant across steps at 320 × 568, 375 × 667, 390 × 844, 768 × 1024, 1440 × 900; caption reservation 102 px below 1024.
- Full-bleed: whole frame at every width, 0 crops; 366 × 244 at 390, 1050 × 700 at 1440 × 900 (`fullbleed.json`).
- Weight at load, 390 × 844, DPR 2.75: work 732,540 B · collection 690,678 B · project 879,279 B · films 608,735 B (all ≤ 921,600 B).
