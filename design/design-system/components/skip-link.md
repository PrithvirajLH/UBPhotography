# Skip link

- **ds-v1** · Shell. The first focusable element on every public page (content-model §4.4 shell; DR-7: cannot be removed).

## 1. Anatomy (390)
- An `<a class="skip" href="#main">Skip to content</a>` placed before the header.
- **Hidden until focused:** it rests off-screen, not `display: none`.
- **On focus:** it appears at the top-left, 8 px from the edges, with 12 × 16 px padding, `component.skip.bg` (ink) and `component.skip.text` (wall), in `type.ui`. Its height is 44 px.

## 2. Variants
One. On pages that have a chapter bar, a second skip target is not added; the chips themselves are the in-page navigation.

## 3. States
| State | Look |
|---|---|
| default | off-screen (`top: -100px`), not visible, still in the accessibility tree |
| hover | n/a: it is only visible while focused; when visible, the underline thickens on hover |
| focus-visible | visible at `top: 8px`, z-index `z.skip` (100), above the sticky header, plus the focus ring (ink on wall, 14.86:1). The label (wall on ink) is 14.86:1 |
| active | `color.ink.muted` background, within 80 ms |
| disabled | n/a: always available |
| loading | n/a |

## 4. Layout
Identical at every width. At 320 the box measures about 160 × 44, which fits.

## 5. Keyboard
- First Tab stop.
- Enter moves focus to `<main id="main" tabindex="-1">`. The next Tab then reaches the first link in main.
- The order is skip link → wordmark → Contact → Menu (≥ 1024: nav items before Contact).

## 6. Touch
n/a in practice. Screen-reader users on touch reach it by swipe navigation, and it works the same way.

## 7. ARIA
Plain link text. `main` is the landmark target and carries no extra role.

## 8. Content limits
Fixed UI copy, "Skip to content" (15 characters). It is not CMS-editable.

## 9. Motion and Tier 4
None. It appears instantly.

## 10. Tokens used
`component.skip.bg`, `component.skip.text`, `type.ui`, `z.skip`, `size.target.min`, focus ring.
