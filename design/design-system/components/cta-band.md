# CTA band ("Visitors' desk")

- **ds-v1.1** (delta, DEF-S1-007-03: the icon box on ink uses `component.row.iconBg.ink` instead of reusing a disabled token) · Renders `contact.cta` (all page kinds except Contact) and the channel list of `contact.channels` (Contact page and 404). This is D1's night band. Its default theme is `surface.ink`, the ADR-0016 borrowing reviewed here as specified.
- **Resolves DEF-S1-002-07:** both night-band pairs are raised to ≥ 3:1.

## 1. Anatomy (390, `surface.ink`)
```
┌──────────────────── 390 ────────────────────┐ padding 64 20 64 (space.10 / margin.base)
│ VISITORS' DESK                               │ kicker: type.label, --muted (#B8B0A2, 8.00:1)
│ Planning something like this?                │ H2: type.display.l (Serif 38), --text (14.86:1)
│ WhatsApp is usually quickest. …  PLACEHOLDER │ body: type.body, --text
│┌──────────────────────────────────────────┐ │
││[◯] WhatsApp                            › │ │ PRIMARY row: accent.<a>.ink.fill #C93A2B (3.38:1 vs ink; text 5.09:1)
│└──────────────────────────────────────────┘ │
│┌──────────────────────────────────────────┐ │ standard rows: transparent, 1 px border color.line.ink #7A7366 (3.66:1)
││[◯] Call                                › │ │ names: type.channel.name (Serif 22) · detail: type.fine, --muted
│└──────────────────────────────────────────┘ │
│  … Send an inquiry · Email                   │
│ (polite note)                                │
└─────────────────────────────────────────────┘
```
- **Row anatomy:** the same as the contact-sheet rows (`contact-sheet.md` §1): ≥ 64 tall, 44 px icon box (`component.row.iconBg.ink` → `color.ink.raised` `#2E2B25` on ink, decorative; glyph 12.19:1; primary row `component.row.iconBg.primary`), Serif 22 name, Sans 14 detail, chevron.

## 2. Variants
| Variant | Section field | Change |
|---|---|---|
| **panel** (default) | `layout: panel` | As drawn: heading, body, all chosen channels as rows |
| **banner** | `layout: banner` | One line of heading and the primary row only, then "More ways to reach us" (a text button) which opens the contact sheet. For short pages |
| **inline** | `layout: inline` | Heading plus channel rows in a 2 × 2 grid at ≥ 768 (stacked at 390) |
| **themes** | `surface.ink` (default), `surface.wall`, `surface.smoke` | On wall and smoke, rows look exactly like sheet rows (standard rows `color.smoke`/`color.wall` tone with ink text; primary `accent.<a>.light.fill`) |
| **channels subset** | `channels` (ordered subset of whatsapp, call, inquiry, email; ≥ 1) | Only the chosen rows, in the given order. The first is the primary row |
| **contact.channels** | Contact page | `list` (stacked) or `grid` (2 × 2 at ≥ 768). It adds region, call hours and response note lines as chosen by the `show_*` booleans |

## 3. States (rows)
| State | Primary row (ink) | Standard row (ink) |
|---|---|---|
| default | fill `#C93A2B`, white text | transparent, border `#7A7366`, text `#F2EEE6` |
| hover (pointer) | `fillHover` `#D5422F` (text 4.52:1) | `color.hover.tint.ink` |
| focus-visible | light ring `#F2EEE6` on the ink gap (14.86:1) | same |
| active | `fillActive` `#C23426` | tint 0.16 |
| disabled | n/a. Placeholder rows stay operable and explain themselves (`contact-sheet.md` §3) | same |
| loading | n/a (static) | n/a |
- **Empty:** if site settings resolve no channel at all, which is impossible while the four placeholders exist, the section is not rendered and a publish warning is shown (S4). The header Contact always remains.

## 4. Layout
- **390:** stacked; rows are full width with 8 px gaps.
- **320:** row names (fixed copy) fit; detail lines wrap.
- **768:** `inline` and `grid` go to 2 columns.
- **1024+:** a 5 / 6 split (D1 §7): heading and body in cols 1–5, rows in cols 7–12. Max width 1280.

## 5. Keyboard
Rows are links in channel order. There are no extra stops.

## 6. Touch
Rows are ≥ 64 px tall and full width (390), with 8 px gaps.

## 7. ARIA
- `<section aria-labelledby>` with the H2.
- Rows sit in a `<ul role="list">`, each an `<a>` named by channel and detail.
- The polite note is the same pattern as the sheet.
- WhatsApp opens `https://wa.me/<digits>?text=<encoded prefill>`; Call opens `tel:+91…`; Email opens `mailto:`; Inquiry opens `#inquiry` or `/contact#inquiry`.

## 8. Content limits
| Field | Limit |
|---|---|
| `heading` | T1 80 |
| `body` | T2 200/3 |
| `channels` | 1–4 |
| (`contact.channels`) `intro` | T2 300/4 |
| Region / hours / response note | T1 120 / T1 80 / T1 160 |

## 9. Motion and Tier 4
Section motion `none` or `reveal.fade` (`variants.md` §3). Nothing else moves.

## 10. Tokens used
`palette.*.surface.ink.*`, `accent.*.ink.*`, `color.line.ink`, `color.hover.tint.ink`, `component.row.iconBg.ink`, `component.row.iconBg.primary`, `type.label`, `type.display.l`, `type.body`, `type.channel.name`, `type.fine`, `size.channel.row`, `space.10`, focus ring.
