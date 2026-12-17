# Focus ring

- **ds-v1** · Used by every focusable element. **One ring for the whole site**, so a keyboard user learns one cue.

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
- **Never clipped.** Containers that hold focusable children avoid `overflow: hidden`, or give 5 px of padding (3 + 2) so the ring is not cut. Examples are the chip bar's scroller, the rail and plate grids. The chip bar gives its scroller `padding-block: 2px` plus the 2 px offset, inside its 48 px height (`chapter-bar.md`).
- **Not obscured (SC 2.4.11).** `scroll-padding-top` (72 / 88) and the chapter `scroll-margin-top` (120 / 136) keep focused elements below the sticky header and bar.
- **Photos:** a focused gallery tile or card shows the ring outside the tile, on the surface, never over the photograph.
- **Windows High Contrast / forced colours:** an outline is used rather than a box-shadow, so the ring survives `forced-colors: active` and takes the `Highlight` system colour.

## 5. Keyboard, touch, ARIA, content
- **Keyboard:** applies to all Tab stops.
- **Touch:** not shown.
- **ARIA:** none needed.
- **Content limits:** n/a.

## 6. 390 and up
Identical at every width. The 2 px offset needs 5 px of free space around controls, which the 8 px minimum gap between targets provides.

## 6a. Motion and Tier 4
The ring is never animated, and it is identical at every tier, under reduced motion and at Tier 4.

## 7. Tokens used
`border.focus.width`, `border.focus.offset`, `radius.focus`, `palette.*.*.focus`, `color.ink`, `color.night.text`, `layout.scrollPadding.*`.
