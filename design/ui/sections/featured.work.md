# featured.work — layouts and states

Spec version: ui-home-v1 (S1-008). Specimen: `s-featured.html`. On the home page it is Room I, stacked, on the wall.

## 1. Fields (content model §4.3)
`heading` (T1 80, default "On the wall"), `intro` (T2 300/4), `project_ids` (1–12, order set by the owner), `cta`
(optional link to Work, "See all work"). Each card renders the project's `cover`, `number` ("No."), `category`, `title` and `year`, plus the credit taken from the cover's media item.

**DEF-S1-002-02.** The card shows its own story's cover, and "No. 02" is that story's catalogue number. On the home page, featured shows No.02–No.04, so the first scroll never repeats the Easel's first frame.
**Recommendation (open question to the planner):** the content model has no project number field. The design assumes a derived, read-only catalogue number in first-publish order, which never changes once assigned.

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **stacked** (default) | One card per row. Mat at full content width (390: 350 wide, 4:5); label below. | Two columns of cards (mat 4:5, label below) | The "hang line": the print takes 5/12, alternating left and right; the label sits beside it at the bottom, in the opposite columns | Same, in the 1344 container |
| **mosaic** | Same as stacked | First card full width, then 2 columns | First card 7/12 (tall), the next two stacked in 5/12 | Same |
| **carousel** | Horizontal scroller, cards 85vw, scroll-snap, Prev/Next + "n of m" below. Manual only, no autoplay. | Cards 45vw | Cards ≈ 30vw; 3 visible plus a peek | Same |

Cards with 1 project: the stacked and mosaic layouts render the single card at the stacked size. A carousel with 1 project renders as stacked, with no controls.
The "See all work" link sits after the cards as a line button.
"+n" (more projects) appears only on overflow, when the section holds more projects than the layout shows (12 max). This is DEF-S1-002-04.

## 3. Themes, motion
- **Themes:** wall (default), smoke, ink.
- **Motion:** `none`, `reveal.rise` and `reveal.fade` (variants.md). Tier 4 and reduced motion show the rest state.
- **Carousel scroll:** smooth scroll only when motion is allowed; otherwise it jumps.

## 4. Images
- Covers use the 4:5 crop at 320/480/828. Each thumb is ≤ 40 KB at 640 (ADR-0014).
- `sizes`: `calc(100vw - 64px)` below 768, 45vw at md, 40vw at lg. At DPR 1 and 390 the browser picks 480 w (28–29 KB each in the JPEG stand-in).
- All covers are lazy and never preloaded.

## 5. States
| State | Behaviour |
|---|---|
| Loading | Mats are drawn with the dominant colour. |
| Empty (no published projects among `project_ids`) | The section is not rendered. |
| Partial (some unpublished) | Only the published projects render, and the layout re-flows. |
| Error | Per card: the dominant-colour box with text intact. |

## 6. Accessibility
- The whole card is one link, named by the title (`aria-labelledby`) and described by the meta line.
- The credit is inside the link and read as the description. **Open question:** the credit could move outside the link in production.
- Carousel: `aria-roledescription="carousel"`; Prev and Next are buttons that are `aria-disabled` at the ends. The scroller can be scrolled by keyboard and by swipe. Focus stays on the button.
- Targets: whole card ≥ 44; Prev/Next 44×44.
