# collections.strip — layouts and states

Spec version: ui-home-v1 (S1-008). Specimen: `s-collections.html`. On the home page it is Room II, strip, on smoke.

## 1. Fields (content model §4.3)
`heading` (T1 80, default "Collections"), `source` (`all` | `selected`), `collection_ids` (≤ 20 when selected).
Each row shows the collection's room numeral (lower-case roman, derived from order), its title, a project count, and a thumbnail (the collection cover).

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **strip** (default; the "room list") | Rows ≥ 76 tall: numeral (`type.numeral`, accent) · title (`type.display.s`) with count · 64×80 matted thumb at the right. Hairline separators. | Same as 390 (rows span the 8-col track) | Five columns: a matted 4:5 print each, numeral and title below | Same in the 1344 container |
| **grid** | 2 columns of matted 4:5 prints; numeral, title and count below | 3 columns | 5 columns | Same |

**DEF-S1-002-06.** At ≥ 1024 the mat is padding inside each grid track (`box-sizing: border-box`), so mats never run into the 32 px gutter. Visible in `screenshots/ui-home-1440-audit-chromium.png` and `ui-home-s-collections-1440-chromium.png`.
With more than 5 collections the lg strip wraps to further rows of 5. Nothing is ever hidden behind a "more" control, because the limit is 20.

## 3. Themes, motion
- **Themes:** smoke (home), wall, ink.
- **Motion:** `none` and `reveal.fade`. Tier 4 shows the rest state.

## 4. Images
- Thumbs at 4:5 in 320/480 renditions. Strip below 1024 uses `sizes="64px"`, so DPR 1–3 picks the 320 w file (13.7–15.1 KB each in the JPEG stand-in).
- At ≥ 1024, `sizes` is ≈ 220px. Images are lazy.

## 5. States
| State | Behaviour |
|---|---|
| Empty (no published collections) | The section is not rendered. |
| Collection with 0 published projects | The row is omitted. |
| Loading | Dominant-colour thumbs. |
| Error | Dominant-colour box. |

## 6. Accessibility
- Each row is one link. The numeral is `aria-hidden`, so the accessible name is the title plus the count.
- Rows are 76 tall on mobile (≥ 44 target).
- List semantics: `ul role="list"`, because Safari drops list semantics when `list-style` is none.
