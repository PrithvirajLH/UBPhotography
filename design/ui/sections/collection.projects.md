# collection.projects — layouts and states

Spec version: **ui-portfolio-v1.1** (S2-014 rework attempt 2: 2 / 4-item grid rule, DEF-S2-014-09), draft for creative review. **S2-026 change (REV-S2-014-02 DEF-S2-014-14):** the 2 / 4-item row states how cols 2–11 are computed from the current container. The rule itself is unchanged. Specimen: `design/prototypes/ui-portfolio/s-collection-projects.html`; template: `collection.html`. Component: `components/project-card.md`.

## 1. Fields (content model §4.3 #6)
`heading` (T1 80, default "Stories in this collection"), `show_count` (bool). Pinned on every collection page (max 1). Items come from the collection's `project_order` (projects not listed are appended by date, newest first). Each card shows cover, "No. nn", category, title, year, location, credit.
- `show_count` adds "4 stories" in `type.label`, `--muted`, under the heading (a derived number, never typed by the owner).

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **grid** (default) | one column, cover 256 × 320 | one column, card 350, cover 326 × 408, 48 apart | 2 columns, mat 8 | 3 columns, mat 12 | as 1024 |

- **Grid with 2 or 4 items at ≥ 1024** (v1.1, DEF-S2-014-09): 2 columns in cols 2–11 of the container (four items = a 2 × 2 hang) instead of a 3-up row with one orphan. **Cols 2–11 are measured on the current container** (S2-026, DEF-S2-014-14), not on the 1344 maximum. With C = min(viewport − 2 × margin, 1344), the inline padding is margin + (C + gutter) / 12, and the content max-width is 1344 − (1344 + 24) / 6 = 1116. Measured in `collection.html` (4-up, and 2-up with two cards removed in the DOM): at 1024 the grid spans x 127.3–896.7, which equals cols 2–11 (127.3–896.7, ±0 px; it was 0–1024 including padding, with cards 48–976 on cols 1–12); at 1440, 162–1278; at 1920, 402–1518. Other counts keep 3 columns; a last row of 1 or 2 (7, 8, 10 … items) is accepted and left-aligned, as a salon wall is hung left to right, because a per-count layout table would grow without limit for little gain. Same rule on `work.index` grid.
| **list** | index rows 96 tall (as work.index list) | same | number 48, thumb 80 × 100 | 12-col row | same |
| **mosaic** | one column (no tiny tiles) | one column | 2 columns, first card spans both | the approved featured.work mosaic: first card cols 1–7 over two rows, next two cols 8–12 (`elevation.print.rest.lg` on the first) | same |

- Mosaic with 1 item renders as grid; with 2 items the second fills cols 8–12 alone. Items 4+ continue as the 3-column grid under the mosaic block.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink`.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.stagger`**. Mosaic: the large first card is item 0 (`portfolio.md` §1.2).

## 4. States
| State | Behaviour |
|---|---|
| default / loading | as work.index (covers on `dominant_color`, CLS 0) |
| one project | one card; `show_count` reads "1 story" |
| **empty** | a collection with 0 published projects: the section renders the heading and "Stories for this collection are being hung. Meanwhile, see all work." with a "See all work" link (it is pinned, so it never vanishes). Studio warns before publishing an empty collection |
| hover / focus / active | `project-card.md` §3 |

## 5. Keyboard, touch, ARIA
As work.index §5. `<ol role="list">`. No paging: a collection lists all its projects (categories are expected to hold ≤ 40; beyond 48 the S3 builder applies work.index paging with the same control).

## 6. Content limits
heading T1 80; items 0–200; titles wrap, never truncate.

## 7. Tokens
As work.index §7 plus `elevation.print.rest.lg`.
