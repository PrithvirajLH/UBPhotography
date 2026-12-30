# Matted print, picture/figure and wall label

- **ds-v1.2** (ds-v1.1 delta: teaser.link `overlay` rendering rule, DEF-S1-007-02) · The unit of the whole site (D1 §1). Used by:
- **ds-v1.2 change (S2-020, PD-012; source: S2-019 / REV-S2-019-01 §6 "Component wording"):** the **poster** row now states the ui-home v1.1 rule (`design/ui/sections/teaser.link.md` v1.1, D1): the Play pill sits **below the poster, in the wall label, never over the photograph**. The ds-v1 wording that placed the pill on the poster is withdrawn. Nothing else changed.
- **ds-v1.4 change (S2-024; REV-S2-014-01 §6 CR-4):** the **pair / triptych** row only. Below 768 a triptych is **1 + 2** (the first print full width, the other two below as a pair), not 3 × 109; **3-up from 768**. Matches `design/ui/sections/story.media.md` §2 (S2-014, approved at `ee1437d`). DOM and reading order unchanged; no token change.
  - `hero.cinematic`;
  - `signature.experience`: its rest composition, which is the Tier 4 Easel still, with the rail in `easel-rail.md`;
  - `featured.work` (through `project-card.md`);
  - `story.media`, `project.next`, `teaser.link` media and the `film.feature` poster.
- **Supplies DEF-S1-002-01's values.** The 390 hero mat becomes perceptible through `elevation.print.hero` / `elevation.easel.e1` (E1 band 1.75:1) and the lamp-side hairline (1.38:1). S1-008 renders it.

## 1. Anatomy (390)
```
<figure class="print">                            margin 0 (hero/Easel: full width) or 0 20 (inset prints)
  ┌───────────── mat (color.paper) ─────────────┐  padding image.mat.base 12 · ONE flat colour (+E5 on Easel blades only)
  │ ┌─────────────────────────────────────────┐ │  hairline top + left (lamp side) · E1 shadow down-right
  │ │  <picture><img> photo (4:5 or whole)   │ │  sits on dominant_color until decoded
  │ └─────────────────────────────────────────┘ │
  └─────────────────────────────────────────────┘
  <figcaption class="wall-label">                 padding-top 12 (space.3) · inset 20 when the print is full width
    NO. 02 · WEDDINGS                             label row: "No." in --accent-text, category in --text (type.label)
    Hands, henna and gold                         title (optional): type.display.m (Serif 28)
    Caption up to 300 characters …                caption: type.fine 14 / 1.45, --text
    Photo · <credit> · PLACEHOLDER Demo image     credit: type.fine, --muted
  </figcaption>
</figure>
```
- **The wall label is always below the print** (or beside it at ≥ 1024). It is **never overlaid** on the photograph. `caption_display: overlay` renders as `below` in D1, and **`teaser.link` layout `overlay` renders as `media-left`** (ds-v1.1, DEF-S1-007-02). The S1-008 registry note (`design/ui/sections/README.md` §3) records both.
- **"No."** is the story number. "n of m" is the frame number, shown only in the Easel rail or the viewer (PC-7, DEF-S1-002-02).

## 2. Variants
| Variant | Mat (390 / 768 / ≥ 1024) | Aspect | Elevation | Width at 390 |
|---|---|---|---|---|
| **hero** (`hero.cinematic` `framed`) | 12 / 16 / 18 | 4:5 (art-directed) → 3:2 at ≥ 1024 | `elevation.print.hero` (`.lg` ≥ 1024); `entrance.hang` may fade it | full width: stage 390 × 482, photo 366 × 458 |
| **easel rest** (`signature.experience`) | 12 / 16 / 18 (stage m) | per frame; photo window max 366 × 458 | **`elevation.easel.e1` + `e3`** on `.easel`, static at every tier; E4 / E4c strips and E5 on the blades (`../tokens.md` §8.2) | full width (W = viewport) |
| **inset** (`story.media` `inset`, featured prints) | 12 / 16 / 18 | 4:5 | `elevation.print.rest` | 350 (inside 20 px margins) |
| **pair / triptych** | `image.mat.pair` 8 | 4:5 each | `elevation.print.rest` | pair: 2 × 169 with a 12 gutter. **Triptych (ds-v1.4, CR-4): 1 + 2 below 768**: the first print full width (350), the second and third below it as a pair (2 × 169, gutter 12), so every photograph stays ≥ 153 px wide (3 × 109 would leave 93 px photographs). **3-up from 768** (one row, gutter 16 at 768, 24 from 1024). DOM order First, Second, Third in both arrangements |
| **wide** (`story.media` `full-bleed` with a landscape frame) | 12; the mat spans the viewport | **whole frame** (intrinsic), never cropped | `elevation.print.rest` (top hairline + E1 bottom band) | full width |
| **offset-left / offset-right** | 12 / 16 / 18 | 4:5 | `print.rest` | 350 at 390; at ≥ 1024 cols 2–7 or 6–11 |
| **poster** (film) | 12 / 16 / 18 | 16:9 | `print.rest` | 350. **The Play pill (`button.md` play pill) sits below the poster, as the first item of the wall label, and never over the photograph** (`teaser.link.md` v1.1 §2, D1: no text or control on a photograph). DOM order inside the figure: mat (poster) → figcaption (Play pill, label row, credit) |
| **on ink** | mat unchanged (`color.paper`) | — | shadow invisible on ink, but the mat edge is 16.34:1 | — |
- **`hero.cinematic` `full-bleed`:** D1 renders it as a hero print with a 12 px mat spanning the viewport. A truly matless edge-to-edge photo is not offered in D1 (it would break the print language), and the S1-008 registry note records this. The `split` layout is the ≥ 1024 7 / 5 composition.

## 3. States
| State | Look |
|---|---|
| default | mat, photo, label as drawn |
| hover (pointer) | **No change on the photo** (no zoom, overlay or filter). If the print is inside a link (card, Next), only the link's text cue reacts (`link.md`) |
| focus-visible | only when the print is inside a link. The ring goes around the whole figure, outside the mat, on the surface |
| active | the link text cue's active tone |
| disabled | n/a |
| **loading** | The mat renders at once with its final size: explicit `width` and `height`, and an `aspect-ratio` from the crop. The photo area shows `dominant_color` (or `color.img.wait`) until decode, with no LQIP blur filter. **CLS 0** |
| error (image failed) | The `dominant_color` stays, and the alt text shows in the browser's broken-image area. The label still renders. No retry UI |
| placeholder (demo media) | the credit line carries the PLACEHOLDER tag (`placeholder-label.md` §2.3) |

## 4. Layout and image composition
- **390 (designed first):**
  - The hero/Easel stage spans the viewport; the photo is the LCP `<img>` (`fetchpriority="high"`, `sizes="100vw"`, 828 w rendition ≤ 100 KB).
  - Inset prints use `sizes="(min-width:1024px) 40vw, calc(100vw - 64px)"`.
  - Prints in a stack are 48 px apart (`space.9`); the label sits 12 px under the mat.
- **Focal point:** `object-fit: cover; object-position: <focal.x*100>% <focal.y*100>%` from `crops.mobile` (or `MediaRef.crop_override`). Wide frames use `object-fit: contain` inside their intrinsic ratio, so they never crop.
- **320:** mats stay 12 and photos shrink. At 320 × 568 the stage is 387 tall (signature-spec §1.1).
- **768:** 16 px mats; two-column featured prints.
- **1024+:** 18 px mats.
  - The hero is a 7 / 5 split with a 3:2 print and `elevation.print.hero.lg`.
  - Featured and story prints hang on one line, alternating sides, with the wall label beside each print and bottom-aligned (D1 §4).
  - Prints wider than 600 px use `elevation.print.rest.lg`.
- **Mat drawn inside the track** at ≥ 1024, so mats never overrun the 48 px margin (DEF-S1-002-06 rule for S1-008).

## 5. Keyboard
- A standalone print is not focusable.
- Inside a link (card) it is one Tab stop.
- Inside the Easel the rail is the control (`easel-rail.md`). Inside a gallery, the tile is the control (`gallery-tile.md`).

## 6. Touch
- A tap on a standalone print does nothing. **A tap on the Easel photo never starts a cycle** (signature-spec §2.1).
- Inside a link, the whole figure is the target.
- **Pinch zoom always works** (`touch-action` keeps `pinch-zoom`).

## 7. ARIA
- `<figure>` containing `<picture>`/`<img alt="<alt_text>">`, with `<figcaption>` as the last child (PC-6).
- Alt text comes from `media.alt_text` (T1 250, required to publish, PR-01) or `MediaRef.alt_override`.
- The label's "No." and category are text, not a heading. The title is an `<h3>` (or `<h2>` when the print leads its section).
- The credit is plain text; the licence link is a link.

## 8. Content limits
| Field | Limit |
|---|---|
| `alt_text` / `alt_override` | T1 250 (not visible) |
| `caption` / `caption_override` | T1 300. At 390 / 14 px that is up to about 7 lines, so the label shows the full caption with no clamp |
| `credit` | T1 120 |
| `location_label` | T1 80 (optional label line) |
| Project title | T1 100 |
| Category name | T1 60 |
| Licence attribution | T1 200 |

## 9. Motion and Tier 4
| Variant | Motion |
|---|---|
| `reveal.exposure` | The photo fades in on the mat over 600 ms, and the label follows 120 ms later |
| `drift.depth` | Translates the whole print wrapper ±8 px (±16 at ≥ 1024). Never the image inside the mat |
| `entrance.hang` | Fades `elevation.print.hero` only (480 ms on its `::after` layer). The photo (the LCP) is never animated |
- **E1 is never animated.**
- **Under reduced motion or Tier 4** every print is at rest from first paint, shadow included (`variants.md` §2).

## 10. Tokens used
`component.mat.bg` (`color.paper`), `image.mat.*`, `image.aspect.*`, `image.wait.source`, `color.img.wait`, `elevation.print.*`, `elevation.easel.*`, `type.label`, `type.display.m`, `type.fine`, `--accent-text`, `--text`, `--muted`, `space.3`, `space.9`, `layout.margin.*`, motion variant tokens.
