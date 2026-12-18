# Contact journey — ≤ 2 taps to every channel (S1-008, ui-home-v1)

The rule: from any public page on mobile, a visitor reaches WhatsApp, Call, the inquiry form or Email in at most two taps. The Contact button is in the sticky header on every page, so it is always visible without scrolling. The rows are always in the same order: **WhatsApp, Call, Form, Email**.

## 1. Tap-count table (390×844, measured in `screenshots/measure.json` → `sheet`)
| From | Channel | Tap 1 | Tap 2 | Taps | Evidence |
|---|---|---|---|---|---|
| Any page, any scroll position | WhatsApp | Header **Contact** (y 57–101, 117×44) | Sheet row **WhatsApp** (y 393–482, primary) | 2 | `ui-home-sheet-open-390-chromium.png` |
| Any page | Call | Contact | Row **Call** (y 490–579) | 2 | same |
| Any page | Inquiry form | Contact | Row **Send an inquiry** (y 587–655) → inquiry-form.html#inquiry | 2 | same |
| Any page | Email | Contact | Row **Email** (y 663–752) | 2 | same |
| Home, at the contact band | Any channel | Row in the band (panel layout) | — | 1 | `ui-home-sec-contact-390-chromium.png` |
| Menu open | WhatsApp / Call / Email | Quick button in the menu | — | 1 (2 counting the Menu tap) | `ui-home-menu-open-390-chromium.png` |
| Menu open | Contact link | Closes the menu and opens the sheet | Row | 3 counting the Menu tap. This is not the primary route; the header Contact is always visible. | |
| 320×568 | All four | Contact (89×44) | All four rows fit in the viewport after tap 1 | 2 | `ui-home-sheet-open-320-chromium.png` |

All four rows are inside the viewport after tap 1 at 390×844 (`inViewport: true` for each row) and at 320×568 (capture).

In production, the WhatsApp row opens `https://wa.me/91XXXXXXXXXX?text=<prefill>`, Call opens `tel:+91XXXXXXXXXX`, and Email opens `mailto:`, all with values from site settings (+91 Indian format). Until the owner supplies the values, every row shows a PLACEHOLDER detail and a polite note instead of a fake link (G-10).

## 2. Sheet behaviour (contact-sheet.md, ds-v1.1)
| Behaviour | Spec | Measured (Chromium, 390) |
|---|---|---|
| Opens from | Header Contact, footer Contact, menu Contact, "More ways to reach us" (banner), "Plan a shoot" (hero) | |
| Trigger state | `aria-haspopup="dialog"`, `aria-controls`, `aria-expanded` → true while open | `expanded: "true"` after open, `"false"` after close |
| Focus on open | Moves to the sheet's Close button (first control) | `focused: "Close"` |
| Tab inside | Close → WhatsApp → Call → Send an inquiry → Email → wraps (native modal `dialog`) | Tabbing after Close goes `WhatsApp, Call, Send an inquiry, Email, WhatsApp`. The wrap from Email goes to the browser chrome and back; Chromium's top-layer modal keeps the page inert. |
| Escape | Closes the sheet | `open: false` |
| Focus on close | Returns to the trigger | `focusedIsContact: true` |
| Scrim tap | Closes | Implemented |
| Inquiry row | Closes the sheet, then navigates to the form | Implemented |
| Motion | 240 ms translateY in, 200 ms out; ≥ 768 opacity ≤ 150 ms; reduced motion = instant | `html[data-motion]` |

Captures:
- WebKit and Firefox at 390: `ui-home-sheet-open-390-webkit.png` and `ui-home-sheet-open-390-firefox.png`;
- desktop panel: `ui-home-sheet-open-1024-chromium.png`.
