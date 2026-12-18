# Skip link

- **ds-v1.2** · Shell. The first focusable element on every public page (content-model §4.4 shell; DR-7: cannot be removed).
- **ds-v1.2 change (S2-020, PD-012; source: S2-019 / REV-S2-019-01 §6 "Component wording"):** the placement now states the ui-home v1.1 rule of `design/ui/shell/a11y-map.md` §1 (DEF-S1-008-05). The ds-v1 rule "8 px from the top edge" is withdrawn because it put the ring on the ink demo banner, where it was invisible. Nothing else changed.

## 1. Anatomy (390)
- An `<a class="skip" href="#main">Skip to content</a>` placed before the header.
- **DOM order:** demo banner → skip link → header. The demo banner `p` (G-10 disclosure, not focusable) comes first, so screen readers still read the disclosure first and the skip link is still the first Tab stop. **Without a banner** (production), the skip link is the first element in `body`.
- **Hidden until focused:** it rests off-screen, not `display: none`.
- **On focus:** it appears 8 px from the left edge, **directly under the demo banner**: `.skip:focus { top: auto; margin-top: 6px }`. With `top: auto` the absolutely positioned link takes its static position, which is under the banner whatever the banner's height (2 lines at 390, 1 line at 1440), or **the top of the page (6 px down) when there is no banner**. It has 12 × 16 px padding, `component.skip.bg` (ink) and `component.skip.text` (wall), in `type.ui`. Its height is 44 px.
- **Why 6 px:** the 44 px link plus its 5 px ring (2 offset + 3 ring) needs 54 px, and the header is 56 px (72 at ≥ 1024), so the whole ring lies on the wall header, never on the ink banner (SC 1.4.11, 2.4.7). Measured in ui-home v1.1 (a11y-map §1): at 390 the ring spans y 52.1–106.1 inside the header (51.1–107.1); at 1440, 34.5–88.5 inside 33.5–105.5.

## 2. Variants
One. On pages that have a chapter bar, a second skip target is not added; the chips themselves are the in-page navigation.

## 3. States
| State | Look |
|---|---|
| default | off-screen (`top: -100px`), not visible, still in the accessibility tree |
| hover | n/a: it is only visible while focused; when visible, the underline thickens on hover |
| focus-visible | visible at its static position under the demo banner (`top: auto; margin-top: 6px`; top of page without a banner), 8 px from the left, z-index `z.skip` (100), above the sticky header, plus the focus ring (ink on the wall header, 14.86:1; never on the banner). The label (wall on ink) is 14.86:1. It covers the wordmark while focused and disappears on blur |
| active | `color.ink.muted` background, within 80 ms |
| disabled | n/a: always available |
| loading | n/a |

## 4. Layout
Identical at every width, except that the vertical position follows the banner height (static position). At 320 the box measures about 160 × 44, which fits. Source of truth for the placement: `design/ui/shell/a11y-map.md` §1 (ui-home v1.1) and `shell/README.md` §1.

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
