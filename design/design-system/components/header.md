# Header (wordmark, Contact button, Menu button, desktop nav)

- **ds-v1.1** (delta, found while designing the S1-008 shell: the desktop nav gap is 8, not 4, to meet the ≥ 8 px target-spacing rule and keep focus rings clear of neighbours, the same rule as DEF-S1-007-01) · Shell, on every public page (content-model §4.4; DR-7: Contact cannot be removed). Contact pattern A (UD-002 D2): one always-visible Contact button that opens the contact sheet, so any channel is ≤ 2 taps away (G-12).
- **Fixed surface:** always `surface.wall` of the active palette. It ignores section themes, so Contact looks the same everywhere.

## 1. Anatomy (390 × 56)
```
┌──────────────────────── 390 ────────────────────────┐
│ 16 │ UB │ PHOTOGRAPHY  ············ [▢ Contact] 8 [≡] │ 8
└─────────────────────────────────────────────────────┘  1 px rule bottom (decorative)
```
| Part | Spec |
|---|---|
| Wordmark (PLACEHOLDER) | `UB` in `type.wordmark.mono` (Serif 30), a 1 × 22 px hairline in `currentColor`, then `PHOTOGRAPHY` in `type.wordmark.sub` (Sans 600 12, +0.2em caps). The link is ≥ 44 px tall and points to the home page. Replaced by `site_settings.logo` (raster, max height 32 px) when the owner supplies one |
| **Contact button** | Primary button variant, **44 px high**, padding 0 14px, a 20 px chat glyph and the label "Contact" (`type.ui`). Fill `accent.<a>.light.fill` |
| Menu button | Icon button, 44 × 44, two-line glyph (24 px), hidden name "Menu". Hidden from 1024 |
| Desktop nav (≥ 1024) | `<nav aria-label="Main">` with 1–7 `primary_nav` items as nav links, placed before Contact |
| Rule | 1 px `color.rule` bottom border (decorative) |
- **Sticky:** `position: sticky; top: 0; z-index: z.header (40)`. It never hides on scroll. Hide-on-scroll would move the Contact button away and add motion.

## 2. Variants
| Variant | When | Change |
|---|---|---|
| **base** | < 1024 | as drawn; height `layout.header.height.base` 56 |
| **narrow** | < 360 | The Contact glyph hides (the label stays), the wordmark sub-line tracking drops to 0.12em, and the left padding becomes 12 px. Measured fit at 320 in the D1 prototype: wordmark 150 + Contact 92 + Menu 44 + gaps |
| **desktop** | ≥ 1024 | Height 72 (`layout.header.height.lg`), padding 0 40px, inline nav, no Menu button. Contact stays the last item and keeps its label and size |
| **with logo** | owner logo supplied | The `logo` image replaces the typographic wordmark, max height 32 / 40 px, with alt = `business_name` |
| **demo banner** | demo builds only | The PLACEHOLDER banner (`placeholder-label.md` §2.1) sits above the header in normal flow. Production never depends on it (signature-spec PC-1b) |

## 3. States
| Element | default | hover (pointer) | focus-visible | active | disabled | loading |
|---|---|---|---|---|---|---|
| Wordmark link | ink | underline under `PHOTOGRAPHY` 1 px | ring | ink.muted, 80 ms | n/a (always available) | n/a |
| **Contact** | accent fill, white label | `fillHover` | ring on the wall gap (14.86:1) | `fillActive` | **never disabled**: contact is core access | n/a. The sheet opens instantly with no network; without JS it is a plain link to `#contact` |
| Menu | ink glyph | `color.hover.tint` | ring | tint 0.12 | n/a | n/a |
| Nav item | ink, no underline | underline | ring | ink.muted | n/a | n/a |
| Nav item, current page | 2 px accent underline + `aria-current="page"` | — | ring | — | — | — |
- **Expanded state:** while the sheet or menu is open, `aria-expanded="true"` is set on its opener. The page behind is inert (modal dialog), so the header is not operable until the dialog closes.

## 4. Layout
- **390 (designed first):** flex row, gap 8, padding `0 8px 0 16px`.
  - The wordmark takes the free space (`margin-right: auto`).
  - Contact and Menu sit flush right, with **Contact under the right thumb** but not in the corner, where the Menu button is.
- **320–414:** the narrow variant applies below 360. From 360 to 414 the layout matches 390 (Contact x ≈ 254–346 at 390).
- **768:** same as 390, with the extra width given to the wordmark side.
- **1024+:** 72 px. Wordmark left; nav and Contact right (nav gap **8**, ds-v1.1; nav-to-Contact 16). Nav links are 44 px tall with 8 px inline padding.
- At 1920 the header content aligns to `layout.container.max` (1344) while the rule spans the full width.

## 5. Keyboard
| Element | Behaviour |
|---|---|
| Tab order | skip link → wordmark → (≥ 1024 nav items) → **Contact** → Menu. Contact is the 2nd stop after the skip link at < 1024 (D1 §10; signature-spec §2.1) |
| Contact | Enter or Space opens the contact sheet (`contact-sheet.md`) with focus on its Close button. On close, focus returns to Contact |
| Menu | Enter or Space opens the menu dialog with focus on Close |

## 6. Touch
- Contact, Menu and the wordmark are each ≥ 44 × 44 with ≥ 8 px gaps. A single tap opens the dialog.
- **The tap count to any channel is 2** (Contact → channel row) from every page at 390 (G-12).

## 7. ARIA
- `<header>` (banner landmark) contains the wordmark `<a aria-label="UB Photography (placeholder wordmark), home">`. The wordmark name becomes `business_name + ", home"` once the owner supplies it.
- **Contact:**
  - JS on: `<a href="#contact" aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">` (progressive enhancement: the link becomes a dialog opener).
  - JS off: it stays a link to the page's `#contact` section or `/contact`.
  - Its name is the visible "Contact", and the glyph is `aria-hidden`.
- **Menu:** `<button aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false">` with the hidden name "Menu".
- **Desktop nav:** `<nav aria-label="Main">`.

## 8. Content limits
| Field | Limit |
|---|---|
| `wordmark_text` | T1 40, set in the sub-line position after the monogram. About 163 px is free at 390 and about 113 px at 320. Texts longer than one line switch to 0.12em tracking and wrap: at most 2 lines at 390 (about 42 characters) and 3 lines at 320 (3 × 12 = 36 px, inside the 44 px link and the 56 px header). Never truncated |
| `business_name` | T1 80 (accessible name only) |
| `primary_nav` | 1–7 items, T1 30 each. At 1024 seven 12-character items fit; longer labels wrap the nav to a second row and the header grows to 88 px. Better: the owner is told in UB Studio to keep labels short (S4) |
| "Contact" label | fixed UI copy |

## 9. Motion and Tier 4
- None. The header is persistent across route changes (`view-transition-name: header`, not animated; motion-tokens §7).

## 10. Tokens used
`layout.header.height.*`, `type.wordmark.*`, `type.ui`, `accent.*.light.*`, `color.rule`, `color.hover.tint`, `size.button.height.header`, `size.target.min`, `size.icon.*`, `z.header`, `breakpoint.sm`, `breakpoint.lg`, focus ring.
