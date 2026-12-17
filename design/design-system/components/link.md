# Link

- **ds-v1** · Used by: body text, wall labels, cards, the menu, the footer, chapter chips (`chapter-bar.md`) and the "Next story" banner.
- **Rule:** a link navigates, either to a page or to an in-page anchor. Contact channel rows are links (`tel:`, `https://wa.me/<digits>`, `mailto:`, `#inquiry`) and are specified in `contact-sheet.md`.

## 1. Anatomy and variants
| Variant | Look (390) | Target | Tokens |
|---|---|---|---|
| **inline** (inside body text) | `--accent-text`, underline 1 px at offset 4 px | line height of the text (17 × 1.55 = 26 px); WCAG 2.5.8 inline exception | `type.body`, `--accent-text` |
| **standalone "view"** ("View the story →") | `--text`, Sans 600 16, underline offset 5 px, 18 px arrow SVG | ≥ 44 px tall (inline-flex, `min-height: 44px`) | `type.ui`, `--text` |
| **block link** (whole card, room row, Next banner) | No underline on the block; the title carries the name. The arrow or "View the story" text is the visible cue | whole block (≥ 96 px tall) | see `project-card.md` |
| **nav** (header ≥ 1024) | `--text`, Sans 600 16, no underline; current page gets a 2 px underline in `--accent-text` plus `aria-current="page"` | 44 px tall, 12 px side padding | `type.ui` |
| **menu** | Serif 34 (`type.menu.link`), hairline below | 56 px row | `type.menu.link`, `color.rule` |
| **footer** | `--text`, Sans 16, underline offset 4 px | 44 px row | `type.ui` (400) |
- **On `surface.ink`:** inline links use `--accent-text` (`#EE7A66`); standalone and footer links use `--text`.

## 2. States
| State | Look |
|---|---|
| default | as above |
| hover (pointer only) | underline thickens to 2 px; standalone and nav links gain an underline |
| focus-visible | ring (`focus-ring.md`). Inline links get the same ring with `outline-offset: 2px`, and `box-decoration-break: clone` keeps the ring around every line of a wrapped link |
| active | colour `--text` (accent links) or `--muted` (text links), within 80 ms |
| disabled | **Not used for navigation.** If a target is not live (unresolved `InternalRef`), the renderer drops the link and shows the text only (content-model §2.7). An `aria-disabled` link never appears on public pages |
| loading | n/a: navigation is native. The 200 ms cross-document view transition (`motion["dur.view"]`) is the only feedback; none under reduced motion |
| visited | not styled (portfolio browsing is not task-based; keeps one accent colour) |

## 3. Layout
- **390:**
  - Standalone links sit on their own line with ≥ 8 px above and below.
  - Links in wall labels are standalone "view" links, never inline links within the 14 px label text, so the target stays at 44 px.
- **768 / 1024+:** unchanged; the nav variant appears from 1024.

## 4. Keyboard
- Native `<a href>`; Enter activates.
- In-page anchors move focus to the target heading (it carries `tabindex="-1"`). The heading is not hidden by the sticky header thanks to `layout.scrollPadding.*`.

## 5. Touch
- Tap to follow. No hover previews, and no long-press behaviour beyond the browser's own.

## 6. ARIA
- The accessible name is the link text. Generic text ("View the story") gets context with `aria-describedby` pointing to the card title, or the whole card is one link named by its title.
- External links (`ExternalUrl`, social) open in the same tab by default. If a link ever opens a new tab, its name ends with "(opens in a new tab)" (visually hidden).
- `aria-current="page"` on the current nav item; `aria-current="true"` on the active chapter chip.

## 7. Content limits
| Field | Limit |
|---|---|
| Nav labels (`primary_nav`, `footer_nav`) | T1 30 |
| Social link label | T1 40 |
| `cta_label` | T1 40 |
| Chapter label | T1 1–40 |

Links are never truncated.

## 8. Motion and Tier 4
- Tone change (80 ms) only. The route cross-fade belongs to the view-transition rule (none under reduced motion).

## 9. Tokens used
`type.body`, `type.ui`, `type.menu.link`, `--accent-text`, `--text`, `--muted`, `color.rule`, `border.chip.active`, `layout.scrollPadding.*`, `motion["dur.instant"]`, `motion["dur.view"]`.
