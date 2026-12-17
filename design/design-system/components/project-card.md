# Project card

- **ds-v1** · Used by `featured.work` (`stacked`, `mosaic`, `carousel` layouts), `work.index` (`grid`, `list`), `collection.projects` (`grid`, `list`, `mosaic`) and `project.next` (`card`). The card always shows **the project's cover** (`project.cover`) and its story number, so the card and the story stay continuous (DEF-S1-002-02 rule).

## 1. Anatomy
### 1.1 Print variant (390)
```
<li><a class="card" href="/projects/<slug>">              one block link (≥ 96 px; whole card is the target)
  ┌──── mat 12 (paper) ────┐                               matted print, 4:5 cover, elevation.print.rest
  │   cover photo 326×408  │                               width 350 (inside 20 px margins)
  └────────────────────────┘
  NO. 03 · EVENTS AND FESTIVALS                            type.label: "No." --accent-text · category --text
  A night of small flames                                  title: type.display.m (Serif 28/1.1), h3
  Events · 2026 · <location>  PLACEHOLDER                   meta: type.fine, --muted (category · year · location)
  View the story →                                         standalone cue: type.ui, --text, underline (part of the link)
  Photo · <credit>  PLACEHOLDER Demo image                  credit: type.fine, --muted
</a></li>
```
### 1.2 Index-row variant (the D3 borrowing, ADR-0016; D1 typefaces)
```
┌──────────────────────────────────────────────────┐ row ≥ 96 high, hairline below (color.rule), padding 8 0
│ 03   A night of small flames            [64×80]  │ number: type.numeral with font-style normal (Serif 22, tabular), --accent-text
│      Events and festivals · 2026                 │ title: type.display.s (Serif 24); meta: type.fine --muted
└──────────────────────────────────────────────────┘ thumb: matted 64 × 80 (4:5) with a 4 px mat, alt=""
```
Grid: `36px 1fr 64px`, gap 12. The number is the project's position in the list (01–48), not the story "No.". It is labelled visually only and hidden from screen readers.

## 2. Variants
| Variant | Layout value | 390 | ≥ 768 | ≥ 1024 |
|---|---|---|---|---|
| **print** | `featured.work: stacked` | one column, 48 px apart | two columns, 56 px row gap, mats 16 | **hang line:** alternating sides (print cols 2–6 / 7–11), label in the opposite columns, bottom-aligned (D1 §7) |
| **print, grid** | `work.index: grid`, `collection.projects: grid` | one column | 2 columns, mat 8 (`image.mat.pair`) | 3 columns, mat 12 |
| **print, mosaic** | `mosaic` | one column (mosaic collapses on mobile; no tiny tiles) | 2 columns | 12-col mosaic: first card spans 7 cols, next two span 5. Composition by S1-008 |
| **carousel** | `featured.work: carousel` | horizontal scroller of print cards at 85 % width, scroll-snap `x mandatory`, **no autoplay**, with Prev/Next buttons (44 × 44) under it and "n of m" text | same | 3 visible |
| **index row** | `work.index: list`, `collection.projects: list` | as drawn | same, thumb 80 × 100 | number col 3, title cols 4–9, meta cols 10–11, thumb col 12 |
| **next** | `project.next: card` | print variant with the label "NEXT · No. 04" | — | — |
| **placeholder** | `provenance.is_placeholder` | meta line ends with a "PLACEHOLDER project" tag | same | same |

## 3. States
| State | Print card | Index row |
|---|---|---|
| default | as drawn | as drawn |
| hover (pointer) | **No change on the photo.** "View the story" underline goes to 2 px and the title gains a 1 px underline | `color.hover.tint` row background |
| focus-visible | ring around the whole card (outside the mat and label, on the surface) | ring around the row |
| active | title `--muted` within 80 ms | tint 0.12 |
| disabled | n/a: unpublished projects are never listed | n/a |
| loading | the mat at final size on `dominant_color` until the cover decodes (CLS 0). Text is server-rendered | thumb on `dominant_color` |
| **empty** (no projects) | The section is not rendered on public pages (`featured.work` needs 1–12 ids to publish). `work.index` with zero projects shows "New work is being hung. Meanwhile, start a conversation." plus the Contact text button (S1-008 copy) | same |
| load more (`work.index`) | — | a line button "Show more work" (48 high) after `page_size` items. While loading: label "Loading…", `aria-busy`, and focus moves to the first new card |

## 4. Layout
- **390 (designed first):** print cards are 350 wide (cover 326 × 408 inside the 12 px mat). The label stack is about 170 px. Index rows are 96 px.
- **320:** cover 256 × 320. A 100-character title wraps to about 4 lines of Serif 28, which is acceptable; nothing truncates.
- **768 / 1024+:** see the variant table. Desktop never shows fewer facts than mobile.
- **`sizes`:**
  - print: `(min-width:1024px) 40vw, (min-width:768px) 45vw, calc(100vw - 64px)`;
  - index thumb: `80px`.

## 5. Keyboard
- One Tab stop per card (the block link).
- **Carousel:** the scroller is not a Tab stop. Cards are links in order, and Prev/Next buttons move the scroll by one card, **without moving focus** (a focus move would announce off-screen cards).

## 6. Touch
- The whole card is the target. Carousel: native horizontal swipe, plus the buttons.
- **No hover-only information:** every fact is printed.

## 7. ARIA
- `<ul role="list">` of `<li><a>`. The link's accessible name is the title only, through `aria-labelledby="<title id>"`, and `aria-describedby` points to the meta line. "View the story" is visible text inside the link and is not repeated.
- Cover `alt=""` (decorative inside a named link). The cover's alt text is used on the story page.
- **Carousel:** `<section aria-roledescription="carousel" aria-label="<heading>">`, with Prev/Next named "Previous project" / "Next project". There is no live region, because the user scrolls it.

## 8. Content limits
| Field | Limit |
|---|---|
| `project.title` | T1 100 |
| `subtitle` | T1 200 (not on cards) |
| `summary` | T2 300/4 (shown only on the `work.index` list variant at ≥ 768, full text) |
| Category name | T1 60 |
| `date` | year shown (precision honoured) |
| `location_label` | T1 80 |
| Cover `credit` | T1 120 |
| `featured.work.project_ids` | 1–12 |
| `work.index.page_size` | 12–48 |

## 9. Motion and Tier 4
| Variant | Motion |
|---|---|
| `reveal.stagger` | Cards: opacity plus a 12 px rise, 60 ms step, ≤ 6 staggered |
| `reveal.exposure` | The cover exposes on its mat (600 ms), and the label follows 120 ms later |
| Carousel | Scroll-snap is native scrolling (no JS animation) |
- **Reduced motion / T4:** all static.

## 10. Tokens used
`elevation.print.rest(.lg)`, `image.mat.*`, `image.aspect.print`, `component.mat.bg`, `type.label`, `type.display.m`, `type.display.s`, `type.fine`, `type.ui`, `--accent-text`, `--text`, `--muted`, `color.rule`, `color.hover.tint`, `space.9`, `size.room.row`, `size.thumb.index`, motion variant tokens, focus ring.
