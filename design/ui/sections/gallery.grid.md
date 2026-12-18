# gallery.grid — layouts, states and the viewer

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Specimen: `design/prototypes/ui-portfolio/s-gallery-grid.html`; in context: `project.html` (filmstrip in Sangeet, uniform in Reception), `collection.html` (masonry). Components: `components/gallery-tile.md` (ds-v1, followed as written) and the viewer: **`design/ui/pages/project/viewer.md`** (page-level spec, including the DA-6 caption reservation). Chapterable in project docs.

## 1. Fields (content model §4.3 #10)
`source` (`project` · `items`), `items` (1–60 MediaRef image/video; **P** when `items`), `heading` (T1 80), `viewer` (bool, default true), `caption_display` (`below` · `none`).
- `source: project` uses the project's ordered media set (≤ 200; paginates at 60 with "Show more photographs", gallery-tile.md §8).
- Under the heading: "15 items, including a film" in `type.fine` `--muted`, plus one "PLACEHOLDER Demo images" tag while demo media is shown.

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **uniform** (default) | 3 columns, tiles 88 × 110 | 3 columns, gap 8, tiles 111 × 139 (4:5) | 4 columns | 7 columns on a story, 6 on a collection page | as 1024, container 1344 |
| **masonry** | 2 columns, intrinsic aspect | 2 columns, gap 8 | 3 columns | 4 columns | as 1024 |
| **filmstrip** | tiles 140 wide, inner scroll | 140 wide (4:5), scroll-snap proximity, inner scroll only | 180 wide | 220 wide, strip starts at the container edge | as 1024 |
| **editorial** | 1-up whole frame, then 2-up 4:5, repeating | 1-up 350, 2-up 169 each | same rhythm | 12-col: whole frames span 6, 4:5 tiles span 3 | as 1024 |

- **Overflow "+n"** (uniform only): more than 12 items at < 768 (16 at 768, 21 at ≥ 1024) → the 12th cell is "+n" (n = remaining incl. that cell), `color.paper` with a 1 px rule, Serif 28; it opens the viewer at that item. ≤ 12 items: every item shows its photo (DEF-S1-002-04). In the prototype, Reception has 15 items: 11 photos + "+4".
- **Video tile:** same box as a photo tile; the poster fills it above a 24 px ink strip "Film · 0:42" inside the tile (never text on the image). Name: "Play film 9 of 15 in the viewer: The evening, in motion, 0:42".
- **Tiles are plates:** unmatted, square, no shadow, `dominant_color` until decode. Whole-frame tiles (masonry, editorial 1-up) keep their `width`/`height` attribute ratio, so the box is final before decode (CLS 0; a prototype bug where masonry tiles collapsed to 0 px before decode was found by measurement and fixed by not overriding the attribute ratio).
- Hint "Tap a photograph to view it full screen." once per gallery, `type.fine`, `aria-hidden`.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink`.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.stagger`** (each tile `<li>` incl. "+n"; heading and hint not animated). Viewer motion: `portfolio.md` §2–§3.

## 4. States
| State | Behaviour |
|---|---|
| default / hover / focus / active | gallery-tile.md §3: hover = 2 px `--text` outline at offset 0 (pointer only); focus = standard ring outside the tile (8 px gap holds it); active = 2 px `--accent-text` outline |
| loading | final boxes, `dominant_color`, lazy below the fold |
| error | `dominant_color` stays; the tile still opens the viewer, which shows the error text and the alt (viewer.md §5) |
| empty | not rendered (needs ≥ 1 item to publish) |
| **viewer off** | tiles are `<figure>`s with the caption below each tile (`type.fine`), no buttons, no hint; `alt` on the image |

## 5. Keyboard, touch, ARIA
- `<ul role="list">` of `<li><button class="gt" aria-label="Open photograph 3 of 15 in the viewer: <alt>">` with `alt=""` on the image.
- Filmstrip: buttons in order, the scroller follows focus (`scrollIntoView({block:'nearest'})`), `overscroll-behavior-x: contain`, `touch-action: pan-x pan-y pinch-zoom`; document never scrolls sideways (0 overflow at 9 widths).
- Focus returns to the originating tile when the viewer closes (measured: Escape → focus on `data-index` 2 at all five viewer sizes).

## 6. Responsive images
Thumbs from the 320/480/640 rungs: `sizes="(min-width:1024px) 14vw, (min-width:768px) 22vw, 31vw"` (uniform), filmstrip fixed widths, masonry 47vw/31vw/24vw. ≤ 40 KB each at 640 w. The viewer loads the 828 / 1080 / 1280 whole-frame renditions (1080+ are the watermarked set when the watermark is on; `pages/project/watermark.md`).

## 7. Content limits
items 1–60 (project source ≤ 200); heading T1 80; alt T1 250 (in the button name); caption T1 300 (viewer, or below tiles when the viewer is off).

## 8. Tokens
`space.2`, `image.aspect.plate`, `color.paper`, `color.rule`, `color.ink`, `color.night.text`, `type.display.m`, `type.fine`, `layout.margin.*`, `layout.container.max`, `--wait`, focus ring.
