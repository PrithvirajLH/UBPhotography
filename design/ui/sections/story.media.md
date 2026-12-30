# story.media — layouts and states

Spec version: **ui-portfolio-v1.1** (S2-014 rework attempt 2: full-bleed fill and portrait behaviour, DEF-S2-014-01; was ui-portfolio-v1), draft for creative review. **S2-026 change (REV-S2-014-02 DEF-S2-014-12):** §2.1 adds the full-bleed label alignment for a narrowed print at ≥ 1024. Nothing else changed. Specimen: `design/prototypes/ui-portfolio/s-story-media.html`. Component: `components/matted-print.md`. Chapterable in project docs.

## 1. Fields (content model §4.3 #9)
`items` (1–3 MediaRef, image or film video; **P**), `caption_display` (`below` · `none`; PD-008 removed `overlay`, upcast to `below`). Each item brings `alt_text`, `caption`, `credit`, `focal_point`, `crops`.
- Layout ↔ item count: `full-bleed`, `inset`, `offset-left`, `offset-right` use **1** item; `pair` **2**; `triptych` **3**. Studio offers only the layouts that match the count; a stored mismatch renders the first n items the layout takes (extra items are not shown, Studio warns).
- A film item renders as a 16:9 poster print with the Play pill below it (`film.feature.md` facade, without title/synopsis).

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **full-bleed** (1, whole frame) | mat 12 spans the viewport, photo whole frame (intrinsic), never cropped | photo 366 wide (3:2 → 366 × 244) | mat 16, viewport wide | in the 1344 container, mat 18 | as 1024 |
| **inset** (default; 1) | 4:5 print 280 wide (mat 12) | 350 wide, photo 326 × 408 | 75 % of the track, centred | cols 4–9 | as 1024 |
| **offset-left** (1) | as inset | as inset (350) | 75 % aligned left | print cols 2–7, wall label cols 9–11 bottom-aligned | as 1024 |
| **offset-right** (1) | as inset | as inset | 75 % aligned right | print cols 6–11, wall label cols 2–4 right-aligned | as 1024 |
| **pair** (2) | 2 × 4:5, mat 8, gutter 12 (photos 118 wide) | 2 × 169 (photos 153 × 191) | gutter 16 | cols 2–11, gutter 24 | as 1024 |
| **triptych** (3) | **1 + 2**: first print full width (4:5), two below as a pair | same (first 350, then 2 × 169) | 3 in a row, gutter 16 | 3 across cols 1–12, gutter 24 | as 1024 |

- **Full-bleed is the whole frame, never cropped, and fills its track** (v1.1, DEF-S2-014-01). The 4:5 print rule does not apply to it (`.mat:not(.sm-wide)`). The mat's width is `min(track, (100svh − 200px) × ratio + 2 × mat)`, where ratio = the media item's width / height, and the photo fills the mat at its own ratio. So a landscape frame always takes the full track; it narrows only when its height would exceed the viewport under the header and the chip bar (100svh − 200 px), and a portrait frame narrows to the height cap and centres. **The layout width comes from CSS only; the `sizes` attribute never sets it.** Measured (`design/prototypes/ui-portfolio/screenshots/fullbleed.json`; 0 crops, rendered ratio = intrinsic ratio everywhere):

  | Viewport | Landscape 3:2 photo (mat) | Portrait 2:3 photo (mat) | File at DPR 1 / 2.75 (landscape) |
  |---|---|---|---|
  | 320 × 568 | 296 × 197 (320) | 245 × 368 (269, height-capped) | 640 / 828 |
  | 390 × 844 | **366 × 244** (390) | 366 × 549 (390) | 640 / 828 |
  | 768 × 1024 | 736 × 491 (768) | 549 × 824 (581, height-capped) | 828 / 1280 |
  | 1024 × 768 | 852 × 568 (888, height-capped) | 379 × 568 (415) | 1280 / 1280 |
  | 1440 × 900 | **1050 × 700** (1086, height-capped) | 467 × 700 (503) | 1280 / 1280 |
  | 1920 × 1080 | 1308 × 872 (1344, container) | 587 × 880 (623) | 1280 / 1280 (production ladder adds 1920 w) |
- **Triptych at 390 is "1 + 2", not 3 × 109** (matted-print.md lists 3 × 109). Three 93 px photographs are too small to read on a phone; the 1 + 2 arrangement keeps every photo ≥ 153 px wide. Raised as **CR-4** for the design-system owner (S2-020); the DOM order is unchanged.
- **offset-left/right at < 1024 equal inset** (as matted-print.md says); the asymmetry is a desktop composition.

### 2.1 Wall label
- **Full-bleed label at ≥ 1024 (S2-026, DEF-S2-014-12).** The label is centred under the print, and its width is **min(cols 4–9, the print's mat width)**.
  - A **landscape** print is wider than cols 4–9, so the label keeps cols 4–9.
  - A **narrowed** print is a portrait (or any frame) that has hit the 100svh − 200 px height cap. It is centred and narrower than cols 4–9, so the label takes **exactly the mat's box**: label left = print (mat) left and label right = print right, ±1 px.
  - CSS: `grid-column: 1 / -1; justify-self: center; width: min((100% − gutter) / 2, (100svh − 200px) × R + 2 × mat)`, with R on the figure.
  - Measured in `s-story-media.html` (`#m1p`, 2:3):
    - at 1024 × 768, mat x 305–719 = label 305–719;
    - at 1440 × 900, mat 469–971 = label 469–971 (it was 390–1050, 79 px left of the print);
    - at 1920 × 1080, 649–1271 = 649–1271.
  - The landscape `#m1` label stays on cols 4–9 (1440: 390–1050).
  - Below 1024 the label keeps the section margin, as before.
- One label under the group (beside the print for offset-* at ≥ 1024): each caption in `type.body` (17), credits in `type.fine` `--muted`. With 2–3 items each caption starts with its position word: pair "**Left:** / **Right:**" (true at every width); triptych "**First:** / **Second:** / **Third:**" (reading order, true in both the 1 + 2 and the 3-across arrangements). `caption_display = none` removes captions **and keeps credits** (licence attribution and the PLACEHOLDER tag must stay visible).

### 2.2 Chapter start
First section of a chapter: chapter heading block above the prints (text.block.md §2.1), 24 px gap to the print.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink` (the mat stays paper on ink; edge 16.34:1).
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.exposure`, `drift.depth`**. Exposure: every `<picture>` in the section together, then the label; drift: the print wrapper, ±8 / ±16 px, never the image inside the mat (`portfolio.md` §1.2–1.3). A film item freezes drift on play (F7).

## 4. States
| State | Behaviour |
|---|---|
| loading | boxes final from `width`/`height` (4:5 via `aspect-ratio`, whole frame via the attribute ratio); `dominant_color` until decode; lazy below the fold; CLS 0 |
| error | `dominant_color` stays; alt text is still exposed; the label shows as normal |
| empty | cannot publish (items P) |
| not tappable | story prints do not open the viewer (only `gallery.grid` does). No hover change on photos |

## 5. Keyboard, touch, ARIA
- `<section>` labelled by its chapter heading when it starts a chapter, otherwise `aria-label="Photographs"`. One `<figure>` with the images (each with its own `alt`) and one `<figcaption>`.
- No focus stops unless a film item is present (its Play pill).

## 6. Responsive images
- 4:5 prints: focal-point crop (`crops["4:5"]` or `focal_point`), `sizes="(min-width:1024px) 42vw, (min-width:768px) 75vw, 300px"` (pair 45vw/30vw; triptych first item full). **The 300px below 768 is a deliberate density cap**: a DPR 2.75 phone fetches the 828 w (ADR-0014 ≤ 100 KB), not 1080 w; 828 for a 326 px print is 2.5×, visually identical on phones (measured page weights in `pages/project/README.md` §6).
- Full-bleed: whole-frame ladder; `sizes` states the real rendered width at ≥ 768, including the height cap: `(min-width:1024px) min(1308px, calc(100vw - 132px), calc((100vh - 200px) * R)), (min-width:768px) min(calc(100vw - 32px), calc((100vh - 200px) * R)), 300px` with R = the item's width / height written by the renderer (1308 = 1344 container − 2 × 18 mat; 132 = 2 × 48 margin + 2 × 18 mat; 32 = 2 × 16 mat). Below 768 the 300px is the same density cap as the 4:5 prints (it picks the 828 w file for a 366 px photo at DPR 2.75: 2.26 device px per CSS px); it is a file choice only, the layout is CSS.
- **Open question OQ-1** (pipeline): if 4:5 crops are drawn with `object-position` from the shared landscape ladder (C-0008-6, no extra encode), a 326 × 408 crop at DPR 2.75 needs a source ≥ 1122 px tall, i.e. the 1920 w landscape file (~200 KB). The prototype uses true 4:5 encodes. The planner/builder should decide between per-aspect encodes and height-aware `sizes` before S3-010.

## 7. Content limits
items 1–3; caption T1 300 each (wraps; with 3 long captions the label is long, never clipped); credit T1 120; alt T1 250.

## 8. Tokens
`image.mat.base|md|lg|pair`, `image.aspect.print|wide|film`, `elevation.print.rest(.lg)`, `type.body`, `type.fine`, `layout.gutter.*`, `layout.container.max`, `motion["variant.driftDepth.range"]`, `--wait`.
