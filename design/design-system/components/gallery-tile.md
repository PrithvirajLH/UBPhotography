# Gallery tile

- **ds-v1** · `gallery.grid` (P, K, A, H). One tile per media item (1–60 items, or the project media set when `source: project`). It opens the viewer (`viewer.md`) when `viewer = true` (the default).
- **Includes the DEF-S1-002-04 rule:** a "+n" tile appears only on real overflow.

## 1. Anatomy (390, `uniform`)
```
heading (section-heading.md) + optional "PLACEHOLDER Demo images" tag
┌──────┐ ┌──────┐ ┌──────┐      3 columns, gap 8 (space.2), inside 20 px margins → tiles 111 × 139 (4:5)
│ img  │ │ img  │ │ img  │      <button class="tile"> with the image as content; no mat on tiles (plates)
└──────┘ └──────┘ └──────┘      tile background: dominant_color until decoded
┌──────┐ ┌──────┐ ┌──────┐
│ img  │ │ ▶ 0:42│ │  +5  │     video tile: "Film" tag + duration in a solid ink chip under the image, not over it
└──────┘ └──────┘ └──────┘     "+n" overflow tile: only when items > visible cap (see §2)
Tap a photograph to view it full screen.                     fine, --muted (hint; once per gallery)
```
- **Tiles are "plates":** unmatted, square-cornered, no shadow, so a grid of many images stays quiet. **No text, icon or scrim ever sits on the photograph.** The video marker is a 24 px ink strip below the image, inside the tile: "Film · 0:42" in `type.fine`, `--text` on ink (14.86:1).

## 2. Variants
| Variant | Layout | 390 | ≥ 768 | ≥ 1024 |
|---|---|---|---|---|
| **uniform** | 4:5 crops (focal point) | 3 columns, gap 8 | 4 columns | 7 columns (story) or 6 (collection) |
| **masonry** | intrinsic aspect, columns | 2 columns, gap 8 | 3 | 4 |
| **filmstrip** | one row, horizontal scroll, 4:5 | tiles 140 wide, inner scroll, snap proximity | 180 wide | 220 wide |
| **editorial** | alternating 1-up whole frame / 2-up 4:5 | 1-up width 350, 2-up 169 each | same rhythm, wider | 12-col composition (S1-008) |
| **overflow ("+n")** | `uniform` with more than 12 items at 390 (more than 21 at ≥ 1024) | the 12th cell becomes "+n" (n = remaining). It opens the viewer at item 12. **With ≤ 12 items every item shows its photo** (DEF-S1-002-04) | cap 16 | cap 21 |
| **viewer off** | `viewer = false` | tiles are `<figure>`s, not buttons, and show their caption below (`type.fine`) | | |
| **placeholder** | demo media | one tag in the heading ("PLACEHOLDER Demo images"). Each viewer caption carries the credit tag | | |
- **"+n" tile:** `color.paper` background, 1 px `color.rule` border, "+5" in `type.display.m` (Serif 28), `--text`. The accessible name is "Show 5 more photographs in the viewer".

## 3. States
| State | Look |
|---|---|
| default | image on `dominant_color` |
| hover (pointer) | **No zoom, no overlay.** A 2 px `--text` outline appears just outside the tile edge (`outline-offset: 0`), so it never covers photo pixels. It is visibly different from the 3 px offset focus ring |
| focus-visible | ring outside the tile on the surface (3 px with a 2 px offset; the 8 px gap holds it) |
| active | the same 2 px outside outline in `--accent-text`, within 80 ms |
| disabled | n/a (tiles exist only for published `ready` media) |
| loading | the tile has its final size (`aspect-ratio` from the layout or intrinsic), `dominant_color` until decode, `loading="lazy"` and `decoding="async"` below the fold. CLS 0 |
| error | `dominant_color` stays. The button still opens the viewer, which shows the alt text and caption |
| empty | `items` is 0 or the project has no media: the section is not rendered (it needs ≥ 1 to publish) |

## 4. Layout
- **390 (designed first):** uniform tiles 111 × 139 (3 × 111 + 2 × 8 = 349 ≈ 350). Thumbnails come from the 320 / 640 w renditions (`sizes="(min-width:1024px) 14vw, (min-width:768px) 22vw, 31vw"`), each ≤ 40 KB at 640 w (ADR-0014).
- **320:** tiles 88 × 110 (still ≥ 44 targets).
- **Filmstrip:** the strip scrolls inside itself only (document `scrollWidth` = viewport). A right-edge fade is not used: the partially visible next tile is the cue.
- **768 / 1024+:** columns as in the variant table.

## 5. Keyboard
- Each tile is a native `<button>`, one Tab stop, Enter/Space to open the viewer at that item.
- **Focus return:** when the viewer closes, focus returns to the originating tile (S3-011 rule), even if the visitor navigated to another item in the viewer.
- **Filmstrip:** tiles are buttons in order, and the scroller follows focus (native `scrollIntoView` on focus, `block: nearest`). No arrow-key roving.

## 6. Touch
- Tap opens the viewer. No long-press and no double-tap zoom on the tile (the viewer has zoom).
- The filmstrip uses native horizontal scrolling with `touch-action: pan-x pan-y pinch-zoom`.

## 7. ARIA
- `<ul role="list">` of `<li><button class="tile" aria-label="Open photograph 3 of 24 in the viewer: <alt>">`, with the image `alt=""` inside (the name is on the button).
- Video tiles: "Play film 2 of 24 in the viewer: <title>, 0:42".
- "+n": "Show 5 more photographs in the viewer".
- The hint "Tap a photograph to view it full screen" is `aria-hidden="true"`, because each button name already says it.

## 8. Content limits
| Field | Limit |
|---|---|
| Items | 1–60; project media ≤ 200 (a project-source gallery paginates at 60 with "Show more photographs", a line button) |
| `heading` | T1 80 |
| `alt_text` | T1 250 (in the button name) |
| `caption` | T1 300 (viewer only, or below the tile when the viewer is off) |
| Video duration | derived `duration_s`, shown as m:ss |

## 9. Motion and Tier 4
- `reveal.stagger`: 60 ms steps, max 6; at T3 opacity only.
- Opening the viewer is a 240 ms opacity fade on the viewer layer. **No thumbnail fly-in.** Instant at T4.

## 10. Tokens used
`space.2`, `image.aspect.plate`, `image.wait.source`, `color.img.wait`, `color.paper`, `color.rule`, `type.display.m`, `type.fine`, `--text`, `--accent-text`, `--muted`, `layout.margin.*`, `motion["variant.revealStagger.step"]`, `motion["viewer.open"]`, focus ring.
