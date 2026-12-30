# work.index — layouts and states

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Design system ds-v1.1 (unchanged). Specimen: `design/prototypes/ui-portfolio/s-work-index.html`; template: `work.html`, `work-list.html`, `work-empty.html`. Component: `components/project-card.md` (print and index-row variants).

## 1. Fields (content model §4.3 #5)
`heading` (T1 80, default "Work"), `intro` (T2 400/6), `show_category_filter` (bool), `page_size` (int 12–48, default 12), `order` (`manual` · `date_desc`). Pinned on the Work page (max 1). Each item renders the project's `cover`, `catalogue_no` ("No. 06", PD-007 format), category, title, year, location (if set) and the cover's credit.

**Heading level.** On the Work page `work.index` is normally the first section with a heading. When no `hero.cinematic` precedes it, its heading renders as the page **H1** (`type.display.xl`) and the room label is omitted; otherwise it is an H2 with the room label "All work". The same rule applies to `films.index` on Films. One H1 per page.

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **grid** (default) | one column of print cards, cover 256 × 320 in a 12 mat | one column, card 350 wide, cover 326 × 408, cards 48 apart (`space.9`) | 2 columns, gutter 24, mat 8 (`image.mat.pair`), 56 row gap | 3 columns in the 1344 container, gutter 24, mat 12, title 32 px | same as 1024; 1440 title 34 px; 1920 container capped, margins grow |
| **list** | index rows: 36 px number · title + meta · 64 × 80 thumb, ≥ 96 tall | same | number 48, thumb 80 × 100 | 12-col row: number col 3, title + meta cols 4–10 (meta beside the title), thumb col 12 | same |

- The list number is the item's **position in the list** (01–48), visual only (`aria-hidden`). The story number "No. nn" is in the meta line.
- With exactly 2 or 4 projects the ≥ 1024 grid uses 2 columns (collection.projects.md §2 rule, v1.1).
- Nothing truncates: a 100-character title wraps (about 4 lines of Serif 28 at 320).

### 2.1 Collection link row (`show_category_filter = true`)
A `<nav aria-label="Browse by collection">` directly under the heading: "All work" (current, `aria-current="page"`) followed by one link per collection, in category `position` order. It reuses the chip geometry of `chapter-bar.md` (54 px row, 44 px chips, 8 px apart, 5 px block padding, 2 px `--accent-text` underline on the current item) but is **not sticky** and sits on hairlines above and below.
- **Decision (open question OQ-3):** the row links to the collection pages (`/collections/<slug>`); it does not filter the list in place. Each category already has exactly one collection (content model §3.5), so this avoids a second, duplicate filtered view, works without JS on a static build and keeps one URL per view. If the planner wants in-page filtering, it needs `aria-pressed` toggle buttons and a results count; not designed here.
- 390: the row scrolls sideways inside itself (document `scrollWidth` = viewport, measured 0 overflow at 9 widths). ≥ 1024: the chips sit in the container and usually fit.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink` (content model §14.5).
- Motion (verbatim from `design/motion/variants.md` §3): **`none`, `reveal.stagger`**. Reveal targets and T3/T4 rows: `design/motion/portfolio.md` §1.2 (each card or row; Tier 4 = visible from first paint).

## 4. States
| State | Behaviour |
|---|---|
| default | as §2 |
| loading | server-rendered; covers sit on `dominant_color` with final boxes (CLS 0); the first cover is eager, the rest lazy |
| **Show more work** | when more than `page_size` projects exist: a line button "Show more work" (48 tall) with a polite status line "Showing 12 of 14 stories" above it. On press: label "Loading…", `aria-busy="true"`, then the next page is appended, the status reads "Showing all 14 stories", the button is removed when nothing is left, and **focus moves to the first new card**. Without JS the button is a link to `?page=2` (S3 builder: static pages `/work/page/2`) |
| all shown | "All 14 stories are shown." in `type.fine` (no button) |
| **empty** | 0 published projects: heading, then "New work is being hung. Meanwhile, start a conversation." (`type.body.l`) and a line button **Contact** that opens the contact sheet. The pinned section never disappears (it is the page) |
| error | n/a on a static page (data resolved at build) |
| hover / focus / active | `project-card.md` §3 (no change on the photo; underline weights; ring around the card or row) |

## 5. Keyboard, touch, ARIA
- One Tab stop per card or row (block link). Name: "No. 06, Two rings, one morning"; the meta line is the description (`aria-describedby`). The credit sits after the link (featured.work.md §6 rule).
- The list is an `<ol role="list">` (order matters).
- Touch: whole card is the target (≥ 96 tall).

## 6. Content limits
| Field | Limit | Behaviour |
|---|---|---|
| heading | T1 80 | wraps |
| intro | T2 400/6 | `type.body`, measure 64ch |
| items | 1–200 projects, paged by `page_size` | |
| collection labels in the row | category name T1 60 | a chip wraps to 2 lines at 240 px (chapter-bar.md rule) |

## 7. Tokens
`layout.margin.*`, `layout.gutter.*`, `layout.container.max`, `layout.chapterBar.height`, `size.chip.*`, `size.room.row`, `size.button.height`, `image.mat.*`, `elevation.print.rest`, `type.display.xl|l|m|s`, `type.label`, `type.fine`, `type.numeral`, `border.chip.active`, `--accent-text`, `--muted`, `--rule`, focus ring.
