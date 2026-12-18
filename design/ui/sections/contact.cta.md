# contact.cta — layouts and states

Spec version: ui-home-v1 (S1-008). Specimen: `s-contact-cta.html`. On the home page it is the last section: panel layout, on ink. Component: `design/design-system/components/cta-band.md`, ds-v1.1, with the icon box set to `component.row.iconBg.ink`.

## 1. Fields (content model §4.4)
`heading` (T1 80), `body` (T2 200/3), `channels` (ordered subset of whatsapp, call, inquiry, email; default all four, in the order WhatsApp, Call, Form, Email). Phone and email values come from site settings, never from the section.

**G-10.** Until the owner supplies the numbers, every channel detail reads "+91 XXXXX XXXXX" or "owner email address" with a PLACEHOLDER tag. The rows never link to a fake `tel:`, `wa.me` or `mailto:` target. A tap shows a polite note: "WhatsApp: this contact detail has not been supplied yet (PLACEHOLDER). Please use the inquiry form."

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **panel** (default) | Kicker · heading · body, then 4 channel rows (WhatsApp is the primary row, sindoor fill; the other rows are outlined). Each row is ≥ 68 tall with a 44 px icon box. | Same, rows max 560 wide | 5fr text / 6fr rows | Same in the container |
| **banner** | Kicker + heading, then the WhatsApp row and a "More ways to reach us" link (opens the contact sheet) | 2 columns | Heading left, row right, in one line | Same |
| **inline** | Panel content on the page's own surface (wall or smoke) with no band background, for use inside a page | Rows in 2 columns | Heading above, the 4 rows side by side in one line | Same |

## 3. Themes, motion
- **Themes:** ink (default), wall, smoke.
- **Motion:** `none` and `reveal.fade`. Tier 4 shows the rest state.

## 4. States
| State | Behaviour |
|---|---|
| A channel is not configured in settings | Its row is omitted; the other rows keep their order. |
| No channels configured | The section is not rendered. The header Contact button then opens the sheet with the form row only. |
| Placeholder detail | Tagged, with a polite note on tap (above). |

## 5. Accessibility
- Rows are a list of links. Each row's accessible name is the channel plus its detail line.
- The chevron is `aria-hidden`.
- Contrast (validated in check-tokens.mjs): white on sindoor fill 5.44:1; night text on `iconBg.ink` 12.19:1.
- Targets: rows ≥ 68 tall.
