# Ceremony chapter chip bar (UD-004 F1)

- **ds-v1.1** · Project stories only. Builder task S3-015; content model §3.4 `chapters`, `chapter_nav`, §3.7 `chapter_id`, §13.1.
- **ds-v1.1 delta (DEF-S1-007-01):** the scroller's block padding is 5 px (was 2), so the bar is 54 px (was 48) and the focus ring is never clipped. Chips are 8 px apart (was 4). Chapter `scroll-margin-top` is 126 / 142 (was 120 / 136). Rendered proof: `design/prototypes/ui-home/chapter-bar.html` and the capture `ui-home-chipbar-focus-390-chromium.png`.
- **Purpose:** jump between ceremonies (for example Haldi, Sangeet, Pheras: owner-written labels, never a fixed list) on a phone.

## 1. Anatomy (390)
```
┌───────────────────────── header 56 ─────────────────────────┐ y 0–56
├─────────────────────────────────────────────────────────────┤
│ ↕ 5 px block padding (room for the focus ring)              │
│ Haldi    Mehendi    Sangeet    Baraat    Pheras    Rec│     │ y 56–110: bar 54 high (5 + chip 44 + 5), sticky under the header
│ ════                                                        │ active chip: 2 px accent underline + aria-current
│ ↕ 5 px                                                      │
└─────────────────────────────────────────────────────────────┘ 1 px --rule bottom border (decorative)
```
- **Bar:** `<nav aria-label="Chapters">`, `position: sticky; top: var(--layout-header-height)` (56 / 72), z-index `z.chapterBar` (30), background `--bg` of the story surface, height **54** (`layout.chapterBar.height`), reserved in the layout so there is no CLS with or without JS.
- **Scroller:** an inner `<ul>` with `overflow-x: auto`, `scrollbar-width: none`, padding-inline 20 (margin), **`padding-block: 5px`** (`layout.chapterBar.paddingBlock` = ring 3 + offset 2), and **gap 8** (`size.chip.gap`).
  - **Why 5 px:** `overflow-x: auto` forces `overflow-y` to clip too, so anything drawn outside the scroller's padding box is cut. The ring reaches 5 px outside the chip; 5 px of block padding holds all four sides of it. The inline sides are held by the 20 px inline padding at the ends and by the 8 px gap between chips (the ring ends 3 px before the neighbouring chip and never touches its underline).
- **Chip:** `<a href="#chapter-<anchor>">` with label `type.chip` (Sans 600 15 / 1.2). Height **44** (`size.chip.height`), padding 0 12, **max width 240** (`size.chip.maxWidth`).
  - A label wider than that wraps to **2 lines** at 14 px / 1.2 (2 × 16.8 = 34 px inside 44). **Never truncated, never clipped.**
  - No pill background and no rounded corners: chips are text tabs in D1's label voice.
- **Colours:** inactive `--muted`; active `--text` with a 2 px `--accent-text` underline (`border.chip.active`).
- **Overflow cue:** the next chip is partly visible at the right edge, which signals that the bar scrolls. **No gradient mask over chips**, so nothing is ever covered.

## 2. Variants
| Variant | When | Change |
|---|---|---|
| **hidden** | `chapter_nav = off`, or fewer than 2 chapters with a visible section | not rendered (no reserved space) |
| **scrolling** | chips wider than the viewport (typical at 390) | inner horizontal scroll only. Document `scrollWidth` equals the viewport width (S3-015 AC) |
| **fits** | all chips fit (common at ≥ 1024) | chips left-aligned to the story text column; no scroll |
| **12 chapters × 40 characters** (worst case) | — | each chip wraps to 2 lines at 240 px; the bar scrolls; nothing overlaps (verified by layout math: 12 × 240 + 11 × 8 = 2,968 px of inner scroll) |
| **on ink** | story section theme `surface.ink` (the bar takes the theme of the first chapter section) | `--bg` ink, active underline `#EE7A66` (6.23:1), inactive `#B8B0A2` (8.00:1) |
| **no-JS** | JS off | All chips are working in-page links. No active-chip tracking and no auto-scroll of the bar. Still sticky (CSS only) |

## 3. States
| State | Look |
|---|---|
| default (inactive) | `--muted` label (6.77:1 on wall; 8.00:1 on ink) |
| **active (current chapter)** | `--text` label, a 2 px `--accent-text` underline at the chip's bottom (6.43:1 on wall, 6.23:1 on ink; ≥ 3:1 as a UI indicator), and `aria-current="true"`. **Shown by the underline as well as the colour, never by colour alone** |
| hover (pointer) | `--text` label |
| focus-visible | the standard ring (3 px, offset 2) drawn whole inside the 54 px bar: 5 px block padding above and below the 44 px chip, and an 8 px gap to each neighbour. The bar never clips it, and the ring never touches another chip (capture `ui-home-chipbar-focus-390-chromium.png`) |
| active (pressed) | `--text`, within 80 ms |
| disabled | n/a. Hidden sections create no chips (§13.1) |
| loading | n/a. Server-rendered links. The IntersectionObserver enhancement starts after load; until then no chip is marked active, which is the correct no-JS state |

## 4. Layout
- **390:** the bar spans the viewport at y 56–110. The story heading under it uses `scroll-margin-top: 126px` (`layout.scrollPadding.chapters.base` = 56 + 54 + 16).
- **320:** the same. A single 40-character label (2 lines at 240 px) fits within 320 − 40.
- **768:** the same, with a 40 px inline padding.
- **1024+:** `top: 72`, bar y 72–126. Chips align to the story text column (cols 4–9). `scroll-margin-top: 142px` (72 + 54 + 16).
- **The Contact button stays visible and tappable** in the header above the bar (G-12; S3-015 AC).

## 5. Keyboard
- Chips are links in chapter order, one Tab stop each. Enter follows the link.
- **On activation:** the page scrolls to `#chapter-<anchor>`, and **focus moves to the chapter heading** (it has `tabindex="-1"`), which is not obscured (SC 2.4.11).
- The active chip is scrolled into view **inside the bar** without moving the page. The bar's own scroll uses `scrollLeft`, never `scrollIntoView` on the page.
- No arrow-key roving: it is a list of links, not tabs.

## 6. Touch
- Tap a chip (44 px tall, 8 px apart, with 12 px padding each side, so adjacent targets are 8 px apart and labels ≥ 32 px apart).
- Horizontal swipe on the bar scrolls the bar only (`overscroll-behavior-x: contain` on the scroller; the page is unaffected).

## 7. ARIA
- `<nav aria-label="Chapters"><ul role="list"><li><a href="#chapter-haldi" aria-current="true">Haldi</a></li>…`.
- Each chapter section starts with `<h2 id="chapter-<anchor>" tabindex="-1">` (`section-heading.md` chapter variant).
- No live region. The focus move announces the heading.

## 8. Content limits
| Field | Limit |
|---|---|
| `chapters` | ≤ 12, ordered |
| `label` | T1 **1–40** characters, escaped text (T1). Markup renders literally (S3-015 AC) |
| `anchor` | Slug ≤ 40, unique per project, stable after publish |

## 9. Motion and Tier 4
- **Chip jump:** `scrollIntoView({behavior: 'smooth'})` (user-initiated, native), and `behavior: 'auto'` under reduced motion (motion-tokens §7). The active-chip change is instant.
- **No sticky shadow** appears on scroll.

## 10. Tokens used
`layout.chapterBar.height`, `layout.chapterBar.paddingBlock`, `layout.header.height.*`, `layout.scrollPadding.chapters.*`, `size.chip.*` (incl. `size.chip.gap`), `type.chip`, `border.chip.active`, `z.chapterBar`, `--bg`, `--text`, `--muted`, `--accent-text`, `--rule`, `motion["dur.instant"]`, focus ring.
