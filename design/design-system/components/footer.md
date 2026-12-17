# Footer

- **ds-v1** · Shell, on every page (content-model §4.4). It holds footer nav, contact text links, region, the Privacy and Image-copyright links (DR-7: cannot be removed; P12, P16, P19), the copyright notice, the footer note, social links, demo photo credits and the **Reduce motion switch**.
- **Surface:** `surface.wall`. A `color.rule` top border separates it from a wall section; on an ink section above it the change of tone is enough.

## 1. Anatomy (390)
```
┌──────────────────── 390 ────────────────────┐ padding 44 20 32
│ UB │ PHOTOGRAPHY  (wordmark link, 44 high)   │
│                                              │
│ Work            Films                        │ footer nav: 2 columns, rows 44 (type.ui 400, underline)
│ Services        About                        │
│ Contact         Privacy [draft]              │
│ Image copyright [draft]                      │
│                                              │
│ WhatsApp · Call · Email                      │ contact text links (44 rows); placeholders non-dialable
│ Serving <region> PLACEHOLDER                 │ type.fine, muted
│ Instagram · YouTube                          │ social links (≤ 10)
│ Reduce motion                       [■◯] Off │ motion-switch.md
│ <footer_note>                                │ type.fine
│ Demo photographs: CC0 … not UB's work        │ type.fine (demo builds; G-10)
│ © 2026– <copyright_holder> PLACEHOLDER        │ type.fine
└─────────────────────────────────────────────┘
```

## 2. Variants
| Variant | When | Change |
|---|---|---|
| **base** | < 1024 | Single column of groups; nav in 2 columns (`minmax(0,1fr)` each) |
| **desktop** | ≥ 1024 | 12-column grid: wordmark and region (cols 1–3), nav in 3 columns (cols 4–8), contact, social and switch (cols 9–12); credits and copyright span cols 4–12 below |
| **production** | real brand facts present and no demo media | The demo credit line disappears, and placeholder tags disappear field by field as facts are supplied |

## 3. States
| Element | default | hover | focus-visible | active | disabled | loading |
|---|---|---|---|---|---|---|
| Footer link | ink, underline offset 4 | 2 px underline | ring | ink.muted | n/a (unresolved targets are dropped, content-model §2.7) | n/a |
| Contact link (real value) | ink | 2 px underline | ring | ink.muted | n/a | n/a |
| Contact text (placeholder) | text with a PLACEHOLDER tag, **not a link** | — | not focusable | — | — | — |
| Switch | see `motion-switch.md` | | | | | |

## 4. Layout
- **390:** groups are separated by 16 px. Each link row is ≥ 44 px tall.
- **320:** nav labels (T1 30) wrap within their column. Nothing is truncated.
- **768:** nav in 3 columns.
- **1024+:** as in the variant table.
- **1920:** aligned to the container (1344).

## 5. Keyboard
DOM order: wordmark → nav → contact links → social → switch → any links in credits. All of these are native links or buttons.

## 6. Touch
44 px rows, with 16 px between the two nav columns.

## 7. ARIA
- `<footer>` (contentinfo) with `<nav aria-label="Footer">`.
- The copyright line is plain text.
- Social links are named by the label or the platform ("Instagram"). External links open in the same tab.

## 8. Content limits
| Field | Limit |
|---|---|
| `footer_nav` | ≤ 12 items, T1 30 |
| `region_served` | T1 120 |
| `social_links` | ≤ 10, label T1 40 |
| `footer_note` | T1 200 |
| `copyright_holder` | T1 120 |
| `copyright_year_start` | int (shown as "2026–<current year>", or a single year when equal) |
| Privacy and Image copyright links | fixed |

## 9. Motion and Tier 4
None.

## 10. Tokens used
`type.ui`, `type.fine`, `type.wordmark.*`, `color.rule`, `--text`, `--muted`, `layout.margin.*`, `layout.columns.*`, `size.target.min`, focus ring.
