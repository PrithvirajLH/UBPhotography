# Contact sheet (WhatsApp, Call, Form, Email)

- **ds-v1.1** (delta, DEF-S1-007-03: the ≥ 768 right panel uses only approved motion, an opacity fade ≤ 150 ms, instead of an unlisted translateX; the icon boxes are tokenised) · Shell. It opens from the header Contact button and from every in-page contact action (`CTA.action` = `whatsapp` / `call` / `email` / `inquiry` opens the sheet or goes straight to the channel, per S1-008).
- **Source decisions:** UD-002 D2 (pattern A, ≤ 2 taps) and D3 (order **WhatsApp, Call, Form, Email**); `site_settings.channel_order` (default D3).
- **Resolves DEF-S1-002-03:** the title and channel names are set in the display serif. **Resolves DEF-S1-002-07** for its night-band twin (`cta-band.md`).
- **Fixed surface:** `component.sheet.bg` (paper `#FBF9F4`).

## 1. Anatomy (390, bottom sheet)
```
┌──────────────────── 390 ────────────────────┐  max-height min(92svh, 640px); padding 8 16 16+safe-area
│                  ───── (grab 40×4, decorative)│
│ Start a conversation                    [✕] │  title: type.sheet.title (Serif 30/1.1) · Close 44×44
│┌──────────────────────────────────────────┐ │
││[◯] WhatsApp                            › │ │  PRIMARY row: accent fill, white text, ≥ 64 high
││    Usually the quickest reply · +91 …    │ │  name: type.channel.name (Serif 22/1.2) · detail: type.fine (Sans 14)
│└──────────────────────────────────────────┘ │  gap 8
│┌──────────────────────────────────────────┐ │
││[◯] Call                                › │ │  row: component.sheet.row (wall tone), ink text
││    +91 XXXXX XXXXX · hours PLACEHOLDER   │ │
│└──────────────────────────────────────────┘ │
││[◯] Send an inquiry                     › │ │
││    A short form, about a minute          │ │
││[◯] Email                               › │ │
││    owner email PLACEHOLDER               │ │
│ (polite live note, ≥ 1 line reserved)       │
│ Serving PLACEHOLDER region · Typical reply … │  type.fine, ink.muted
└─────────────────────────────────────────────┘
```
- **Row anatomy:** a grid of `44px 1fr auto`, gap 12, padding 10 / 12.
  - A 44 × 44 icon box: `component.row.iconBg` (paper) on standard rows, `component.row.iconBg.primary` (white 16 %) on the primary row; 22 px line glyph (16.34:1 and 5.44:1).
  - A name and detail stack.
  - A 20 px chevron, `aria-hidden`.
- **Icons** are simple line glyphs drawn for UB. **No WhatsApp logo artwork** is used (trademark; REV-S1-002-01 §4).

## 2. Typography (DEF-S1-002-03)
| Part | Token | Before (D1 prototype) | Now |
|---|---|---|---|
| Sheet title "Start a conversation" | `type.sheet.title` | Sans 700 22 | **Instrument Serif 400, 30 / 1.1** (32 from 768) |
| Channel names | `type.channel.name` | Sans 700 18 | **Instrument Serif 400, 22 / 1.2** |
| Detail line | `type.fine` | Sans 14 | unchanged (Sans 400 14 / 1.45, `color.ink.muted`; white on the primary row) |
| Footnote (region, reply time) | `type.fine` | Sans 14 | unchanged |
The serif names make the most-used conversion surface speak in D1's display voice. The detail lines stay in the UI sans for legibility at 14 px.

## 3. Variants
| Variant | When | Change |
|---|---|---|
| **bottom sheet** | < 768 | Fixed to the bottom, full width, the max height above, and a decorative grab bar. Rows stack |
| **right panel** | ≥ 768 | Fixed to the right, `layout.sheet.width.md` 420 px, full height, padding 24, no grab bar |
| **placeholder rows** | any channel value is still `PLACEHOLDER — owner to supply` | The row stays visible and focusable. Its detail shows "+91 XXXXX XXXXX" plus a PLACEHOLDER tag. Activating it **does not dial or open WhatsApp**: it announces "This contact detail has not been supplied yet. Please use the inquiry form." in the polite note (G-10: no fake `tel:`) |
| **reduced channel set** | `channel_order` is a permutation; a channel whose value is absent and not a placeholder is omitted | Order follows `channel_order`. The first row is always the primary (accent) row |
| **no-JS** | JS unavailable | No dialog: Contact links to the page's `#contact` section (contact band) or `/contact`, where the same four rows are rendered (`cta-band.md`). The tap count is unchanged |

## 4. States
| Element | default | hover | focus-visible | active | disabled | loading |
|---|---|---|---|---|---|---|
| Sheet | closed (not rendered open) / open | — | — | — | n/a | n/a: content is static from site settings and needs no fetch |
| Primary row | `accent.<a>.light.fill`, white text (7.43:1; neel 9.44:1); boundary vs paper 7.07:1 | `fillHover` | ring on the paper gutter (16.34:1); rows keep 8 px gaps so the ring never overlaps a neighbour | `fillActive` | n/a | n/a |
| Standard row | `component.sheet.row` (wall) with ink text 14.86:1. Row vs paper 1.10:1 is decorative: rows are identified by their text and icon | `color.hover.tint` over the row | ring | tint 0.12 | n/a | n/a |
| Placeholder row | as its type, with a PLACEHOLDER tag | same | same | same | **not disabled**: it stays operable and explains itself | n/a |
| Close | ink glyph | tint | ring | tint 0.12 | n/a | n/a |
- **"Send an inquiry"** links to `#inquiry` on the current page if an inquiry form is present, otherwise to `/contact#inquiry`. The sheet closes and focus moves to the form heading.

## 5. Layout
- **390 (designed first):** the sheet is about 520 px tall with four rows (title 33 + 4 × 72 rows + gaps + note + footnote). It sits in the bottom 62 % of an 844 px viewport, so every row is within the thumb zone.
- **320 × 568:** about 520 px fits under `min(92svh, 640px)` = 522. If text zoom makes it taller, the sheet scrolls internally (`overflow: auto`) and the title row stays at the top of the scroll.
- **360–414:** same as 390.
- **768+:** right panel, 420 wide, rows unchanged. The scrim covers the rest of the page.
- **1024+:** same as 768. The panel aligns to the viewport edge, not the container.

## 6. Keyboard
- Opened with `showModal()`. Focus starts on **Close** (D1 behaviour, verified in three engines in REV-S1-002-01).
- Tab order: Close → rows in channel order → any links in the footnote. Focus is trapped by the native modal, and the background is inert.
- **Escape** closes. Close (Enter/Space) closes.
- Following a channel link closes the sheet first, except `tel:`, `mailto:` and `wa.me`, which leave the page; the sheet then stays open so Back returns to it.
- **On close, focus returns to the opener** (header Contact or the in-page CTA).

## 7. Touch
- **Tap the scrim** (outside the sheet box) to close.
- **No swipe-to-dismiss.** It is a gesture-only path with a scroll conflict, and Close plus a scrim tap are sufficient.
- Rows are ≥ 64 px tall and full width.
- `wa.me` links open WhatsApp (app or web). `tel:` opens the dialer with the E.164 number.

## 8. ARIA
- `<dialog id="contact-sheet" aria-labelledby="sheet-title">`; title `<h2 id="sheet-title">`.
- The rows sit in a `<ul role="list">`. Each row is an `<a>` whose name is the channel name plus its detail ("WhatsApp, usually the quickest reply, +91 …"). The PLACEHOLDER tag text is included ("Placeholder").
- **Live note:** `<p role="status" aria-live="polite">`, empty until needed, used for placeholder-row explanations.
- The opener's `aria-expanded` mirrors the open state.

## 9. Content limits
| Content | Source and limit |
|---|---|
| Title | Fixed UI copy "Start a conversation" (20 characters). Not CMS |
| Channel names | Fixed UI copy: WhatsApp, Call, Send an inquiry, Email |
| WhatsApp / phone | `PhoneE164`, displayed grouped as "+91 98XXX XXXXX". Real numbers only from site settings; placeholders render as non-dialable text |
| Email | `Email` ≤ 254 characters. At 390 a long address wraps (`overflow-wrap: anywhere`) and is never truncated |
| Call hours | T1 80 |
| Region served | T1 120 |
| Response note | T1 160 |
| WhatsApp prefill | `whatsapp_prefill_template` T1 200 with `{page_title}` only, URL-encoded into `https://wa.me/<digits>?text=` |
Detail lines may wrap to 2 lines. Rows grow; they never truncate.

## 10. Motion and Tier 4
- **T1–T3:** the sheet enters with a 240 ms translateY from 100 % to 0 (`motion["ease.sheet.in"]`) and leaves in 200 ms (`ease.sheet.out`). The scrim fades over 200 ms.
- **Interruption:** a close during the entrance reverses the same animation (motion-tokens §4).
- **Reduced motion / T4:** opacity ≤ 150 ms, or none (`motion["sheet.reduced"]`).
- **The ≥ 768 right panel uses an opacity fade ≤ 150 ms** (`motion["sheet.reduced"]`, already approved in motion-tokens §7), and none under reduced motion or at T4 (ds-v1.1, DEF-S1-007-03). A 240 ms translateX slide would be a new motion derivation not listed in motion-tokens §7, so it is not used; it is recorded as a proposal for the motion-designer to accept or reject in a later motion-spec version.

## 11. Tokens used
`component.sheet.bg`, `component.sheet.row`, `component.row.iconBg`, `component.row.iconBg.primary`, `type.sheet.title`, `type.channel.name`, `type.fine`, `accent.*.light.*`, `color.ink`, `color.ink.muted`, `color.hover.tint`, `color.scrim`, `color.placeholder.light`, `size.channel.row`, `size.icon.m`, `layout.sheet.*`, `motion["dur.sheet"]`, `motion["ease.sheet.in"]`, `motion["ease.sheet.out"]`, `motion["sheet.translate"]`, `motion["sheet.reduced"]`, focus ring.
