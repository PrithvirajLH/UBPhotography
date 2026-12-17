# Menu dialog

- **ds-v1** · Shell, below 1024 (at ≥ 1024 the inline header nav replaces it). Holds the primary nav, the channel shortcuts, social links and the **Reduce motion switch** (tiers.md §5: reachable in ≤ 2 taps).
- **Fixed surface:** `component.menu.bg` (paper).

## 1. Anatomy (390, full screen)
```
┌──────────────────── 390 ────────────────────┐
│ UB │ PHOTOGRAPHY                       [✕]  │ 56: same geometry as the header; Close where Menu was
├─────────────────────────────────────────────┤
│ Work                                         │ menu links: type.menu.link (Serif 34/1.1), rows 56, hairline below
│ Films                                        │
│ Services                                     │
│ About                                        │
│ Contact                                      │
│                                              │
│ [WhatsApp] [Call] [Email]                    │ channel chips: line buttons 44 high, 8 gap, wrap
│ (polite note)                                │
│ Instagram · YouTube  PLACEHOLDER              │ social links (type.ui 400, 44 rows)
│ Reduce motion                     [  ◯ ]     │ motion-switch.md
└─────────────────────────────────────────────┘
```

## 2. Variants
| Variant | When | Notes |
|---|---|---|
| **full screen** | < 768 | Fixed inset 0, padding 0 8 24 16, internal scroll |
| **full screen, wide** | 768–1023 | Same, with content max width 560 at the left margin (40) |
| **hidden** | ≥ 1024 | Not rendered. The Menu button is hidden too. The motion switch lives in the footer |
| **no social** | `show_social_in_menu = false` or no `social_links` | The social row is omitted |

## 3. States
| Element | default | hover | focus-visible | active | disabled | loading |
|---|---|---|---|---|---|---|
| Dialog | closed / open | — | — | — | n/a | n/a: static content |
| Menu link | ink Serif 34 | 2 px underline | ring (ink on paper, 16.34:1) | ink.muted | n/a | n/a |
| Current page link | `aria-current="page"` and a 2 px `--accent-text` rule under the label | — | ring | — | — | — |
| Channel chip | line button: border and label ink | tint | ring | tint 0.12 | n/a. A placeholder channel stays operable and explains itself in the polite note, as in the sheet | n/a |
| Close | ink glyph | tint | ring | tint 0.12 | n/a | n/a |

## 4. Layout
- **390:** links start 16 px under the head; five 56 px links take 280 px. Channel chips sit under them, then social links, then the switch. The total height is about 600 px, which fits at 844.
- **320 × 568:** the dialog scrolls internally. The head row (with Close) is not sticky inside the dialog, but Escape and the browser Back both close it.
- **768:** same, with a 560 max width.

## 5. Keyboard
- `showModal()` puts focus on **Close**.
- Tab order: Close → links → channel chips → social links → switch.
- Escape closes, and focus returns to the Menu button.
- Choosing a link closes the dialog and navigates. For in-page anchors, focus moves to the target heading.

## 6. Touch
- Rows are full width and 56 px tall. Chips are 44 px tall with 8 px gaps.
- **No swipe-to-close.**

## 7. ARIA
- `<dialog id="site-menu" aria-label="Menu">` containing `<nav aria-label="Menu">` with `<ul>`.
- The wordmark in the dialog head is `aria-hidden` (a duplicate of the header).
- Channel chips are links with visible names. The opener carries `aria-haspopup="dialog"`, `aria-controls` and `aria-expanded`.

## 8. Content limits
| Content | Limit |
|---|---|
| `primary_nav` | 1–7 items, T1 30. At Serif 34, a 30-character label wraps to 2 lines at 390 and the row grows |
| `social_links` | ≤ 10, `label` T1 40 or the platform name |
| Contact | always present (DR-7) |

## 9. Motion and Tier 4
- **T1–T3:** the same as the sheet (240 ms translateY in, 200 ms out; motion-tokens §7).
- **Reduced motion / T4:** opacity ≤ 150 ms, or none.

## 10. Tokens used
`component.menu.bg`, `type.menu.link`, `type.ui`, `size.menu.row`, `size.target.min`, `color.rule`, `color.ink`, `color.hover.tint`, `--accent-text`, `motion["dur.sheet"]`, `motion["ease.sheet.*"]`, `motion["sheet.reduced"]`, focus ring.
