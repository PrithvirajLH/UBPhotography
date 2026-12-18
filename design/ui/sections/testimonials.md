# testimonials — layouts, placeholders, provenance and the zero state

Spec version: ui-home-v1 (S1-008). Specimens:
- `s-testimonials.html` shows every layout with placeholder items.
- `home-zero-testimonials.html` shows the home page with zero items, so the section is not rendered.
- `index.html` shows the home page with three placeholder items (Room VI, stack, smoke).

Owner decision UD-005: placeholder testimonials are allowed in designs. Whether they may appear in public builds is still an open owner question; the default is designs only.

## 1. Fields (content model §4.4)
| Field | Limit | Public? |
|---|---|---|
| `heading` | T1 80, default "From the visitors' book" | yes |
| `items[]` | 1–12 | |
| `items[].quote` | T2 600/8 | yes |
| `items[].attribution_name` | T1 80 | yes |
| `items[].attribution_context` | T1 100 (e.g. "Wedding · Jaipur · 2026") | yes |
| `items[].project_id` | optional link to the project | yes, as a "View the story" link when the project is published |
| `items[].permission_confirmed` | boolean, **must be true to publish** (PR-06) | **never rendered** |
| `items[].permission_note` | T1 200, admin only (who gave permission, when, how) | **never rendered**, never sent to the public site |

## 2. PR-06 provenance annotation
- **Publish gate (S2 renderer and Studio).** An item renders publicly only if `permission_confirmed = true`. Studio shows the note field beside the checkbox and blocks publish with: "Confirm you have the client's permission to publish this quote."
- **Public layout.** The public layout never states or implies a permission claim. It shows no "verified client" badge and no "used with permission" line.
- **Placeholders.** While the content is a placeholder, a visible `PLACEHOLDER · not a real client` tag sits where a permission claim might otherwise go, above each quote, on every item at every breakpoint.

Each placeholder item in the prototype is annotated as follows. These values are spec annotations only; none of them appears in the DOM.

| Item | quote | attribution_name | attribution_context | permission_confirmed | permission_note |
|---|---|---|---|---|---|
| 1 | "PLACEHOLDER — client quote to be supplied by the owner." | "PLACEHOLDER — client name" | "Wedding · year to be supplied" | false (placeholder; cannot publish) | "PLACEHOLDER — record who gave permission and when" |
| 2 | "PLACEHOLDER — a second client quote, to be supplied by the owner with the client's permission." | same | "Event · year to be supplied" | false | same |
| 3 | "PLACEHOLDER — a longer sample, to show how two or three sentences sit on the page …" | same | "Product shoot · year to be supplied" | false | same |

No real names and no invented praise appear anywhere. The text is obviously fictional (UD-005).

## 3. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **stack** (default) | Items one after another, hairline above each. Tag · quote (`type.display.s` italic, 24) · name (`type.label` caps) · context (`type.fine`) | 2 columns | 3 columns, aligned to the top | In the container |
| **single** | One item, larger measure | Same | Cols 4–9 | Same |
| **carousel** | Scroller with 85vw slides, Prev/Next and "n of m". Manual only; no autoplay ever (QUALITY-STANDARDS). | 2 visible | 3 visible | Same |

With 1 item, any layout renders as single. The section is Room VI on the home page, placed before the contact band.

## 4. Zero state (UD-002 D9)
When there are no items with `permission_confirmed = true`, or the section is hidden, the section is **not rendered at all**: no heading, no empty box, no layout gap. The neighbouring sections close up, and the contact band follows the about teaser directly.
Captures: `screenshots/ui-home-zero-testimonials-390-chromium.png` and `ui-home-zero-testimonials-1440-chromium.png`. The DOM check is that `home-zero-testimonials.html` contains no `#visitors` element.

## 5. Themes, motion, states
- **Themes:** smoke (home), wall, ink.
- **Motion:** `none` and `reveal.fade`. Tier 4 shows the rest state.
- **Loading:** text only, so there is no loading state.
- **Error:** an item with a missing quote is never publishable.

## 6. Accessibility
- Each item is a `figure` with a `blockquote` and a `figcaption`. The tag is ordinary text before the quote, so it is read first.
- Carousel slides are `role="group"` with `aria-roledescription="slide"` and the label "n of m".
- Text sizes: the quote is 24 px; the context line is 14 px (meta, not reading text).
