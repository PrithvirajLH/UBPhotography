# Focus ring

- **ds-v1.1** · Used by every focusable element. **One ring for the whole site**, so a keyboard user learns one cue.
- **S2-026 change (ui-portfolio-v1.1; REV-S2-024-01 OQ-3):** §4's "Not obscured" line now gives the CR-2 values of `chapter-bar.md` ds-v1.4: `scroll-margin-top` 54 on the heading, added to the root 72 / 88, landing at 126 / 142. The old line put "scroll-margin-top 126 / 142" on the heading. Nothing else changed.
- **ds-v1.1 delta (DEF-S1-007-01):** the §4 chip-bar example was arithmetically wrong (2 px padding cannot hold a ring that reaches 5 px out). The chip bar now gives 5 px of block padding and 8 px gaps, and §4 and §6 state the rule exactly. There is still no inset-ring exception anywhere.

## 1. Anatomy
`outline: var(--border-focus-width) solid var(--focus); outline-offset: var(--border-focus-offset); border-radius: var(--radius-focus)`. That is a 3 px solid ring, a 2 px gap that shows the surface colour, and 2 px corners.

## 2. Variants (by surface)
| Surface | Ring colour | Against the gap and the outer surface | Result |
|---|---|---|---|
| `surface.wall` (salon / stone) | `color.ink` `#1D1B17` | 14.86:1 / 14.41:1 | pass ≥ 3:1 |
| `surface.smoke` (salon / stone) | `color.ink` | 13.09:1 / 12.54:1 | pass |
| `surface.ink`, viewer | `color.night.text` `#F2EEE6` | 14.86:1 | pass |
| Contact sheet, menu (paper) | `color.ink` | 16.34:1 | pass |
| Inputs (white fill), ring outside the field | `color.ink` on a light surface; `color.night.text` on ink | ≥ 14.86:1 | pass |
| Around an accent fill (Contact, primary) | the surface ring colour, on the surface-colour gap | the ring never touches the red or indigo | pass |
| Worst grain pixel (`grain: subtle`) | as above | ≥ 11.63:1 (`../tokens.md` §12) | pass |

## 3. States
- **default:** no ring.
- **hover:** no ring, since the ring is for keyboard focus only.
- **focus-visible:** ring shown.
- **active:** the ring stays while the element is pressed by keyboard.
- **disabled:** disabled elements are not focusable (buttons get `disabled`). `aria-disabled` items are focusable and show the ring.
- **loading:** the ring stays on a busy button.
- Mouse and touch clicks do not show the ring (`:focus-visible` heuristics). Programmatic focus after a dialog closes, or on an error summary, does show it.

## 4. Rules
- **Never removed** (`outline: none` is banned unless an equivalent replaces it) and **never animated** (motion-tokens §7).
- **Never clipped.** The ring reaches **5 px** outside the element (3 px ring + 2 px offset). Any container that clips (`overflow: hidden`, or `overflow-x: auto`, which also clips the block axis) must leave at least 5 px of its own padding around each focusable child, on every clipped side.
  - **Chip bar (worked example, ds-v1.1):** the scroller has `padding-block: 5px` around 44 px chips, so the bar is 5 + 44 + 5 = **54 px**; the inline ends have 20 px padding; chips are **8 px** apart, so a ring (5 px) ends 3 px before the next chip. Nothing is cut and no ring touches a neighbour (`chapter-bar.md` §1; capture `design/prototypes/ui-home/screenshots/ui-home-chipbar-focus-390-chromium.png`).
  - **Carousels** (featured.work, testimonials): the scroller has `padding-block: 8px` and 20 px inline padding, for the same reason.
  - Rails and plate grids do not clip, so they need no padding beyond their 8 px gaps.
- **Not obscured (SC 2.4.11).** The root `scroll-padding-top` (**72 / 88**, `layout.scrollPadding.base` / `.lg`) keeps focused elements below the sticky header. The chapter heading's `scroll-margin-top` is **54 px** (`layout.chapterBar.height`), which the browser adds to the root padding, so a chip jump lands the heading at **126 / 142** below the header and the chapter bar (`chapter-bar.md` ds-v1.4, CR-2). 126 / 142 is the landing position (`layout.scrollPadding.chapters.*`), not a value set on the heading.
- **Photos:** a focused gallery tile or card shows the ring outside the tile, on the surface, never over the photograph.
- **Windows High Contrast / forced colours:** an outline is used rather than a box-shadow, so the ring survives `forced-colors: active` and takes the `Highlight` system colour.

## 5. Keyboard, touch, ARIA, content
- **Keyboard:** applies to all Tab stops.
- **Touch:** not shown.
- **ARIA:** none needed.
- **Content limits:** n/a.

## 6. 390 and up
Identical at every width. The ring needs 5 px of free space around a control (3 px ring + 2 px offset). The 8 px minimum gap between targets provides it, with 3 px to spare before the neighbour, and clipping containers add the 5 px padding described in §4.

## 6a. Motion and Tier 4
The ring is never animated, and it is identical at every tier, under reduced motion and at Tier 4.

## 7. Tokens used
`border.focus.width`, `border.focus.offset`, `radius.focus`, `palette.*.*.focus`, `color.ink`, `color.night.text`, `layout.scrollPadding.*`.
