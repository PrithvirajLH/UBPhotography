# Testimonial card

- **ds-v1** · Renders items of `testimonials` (content-model §4.3 #20; allowed in H, A, S, P, C).
- **Decisions:** UD-002 D9 (real testimonials are owner-supplied, never fabricated), PR-06 (`permission_confirmed = true` to publish) and **UD-005** (S1-008 home designs show visibly tagged PLACEHOLDER quotes; the public seed keeps the section hidden with zero items).
- **D1 language:** a page from a gallery **visitors' book**. It is not a SaaS card: no box shadow, no rounded corners, no stars, no avatar circle, no giant quotation-mark graphic.

## 1. Anatomy (390)
```
──────────────────────────────────────────────  1 px --rule top border (decorative), padding-top 20
 PLACEHOLDER — sample quote, not a real client   placeholder state only (placeholder-label.md, block form)
 "Sample quote text, up to 600 characters,      quote: Instrument Serif italic, type.display.s (24/1.15), --text
  in the visitor's own words."                    curly quotes are typographic characters in the text, not graphics
 SAMPLE NAME · Wedding, 2026                     attribution: type.label (14 caps 600) --text · context: type.fine --muted
 Read the story →                                optional link to project_id (link.md standalone)
```
- **The italic serif uses the italic file** that is already loaded for room numerals (`font.file.serif400italic`), so no new font cost.

## 2. Variants
| Variant | Layout value | 390 | ≥ 768 | ≥ 1024 |
|---|---|---|---|---|
| **single** | `single` | one card, full width (350) | max 640, cols 2–7 | cols 4–9 (centred measure ≤ 36ch) |
| **stack** | `stack` | cards stacked 40 px apart | 2 columns | 3 columns, top-aligned |
| **carousel** | `carousel` (manual, **no autoplay**) | horizontal scroller, 85 % card width, snap; Prev/Next (44) + "n of m" below | 2 visible | 3 visible |
| **on ink** | `surface.ink` | quote `#F2EEE6` (14.86:1); context `#B8B0A2`; rule `color.rule.ink` | | |

## 3. Content states (UD-005)
| State | When | Render |
|---|---|---|
| **real** | owner-supplied item with `permission_confirmed = true` (PR-06) | as drawn, without the PLACEHOLDER label. `permission_note` is admin-only and stripped from the snapshot |
| **PLACEHOLDER** | design mocks (S1-008) and any demo build that shows samples | The block label "**PLACEHOLDER** — sample quote, not a real client" sits above **every** placeholder quote (not once per section). The attribution is generic and obviously fictional ("SAMPLE NAME", "Sample couple"), with no real person's or business's name. Copy is written by S1-008 and is never presented as an endorsement |
| **empty** (zero items, or none permissioned) | public seed until real ones exist (S2-007) | **The section is not rendered at all.** No heading, no "No testimonials yet" text, no reserved space. The admin preview (S4) shows a note; that is out of scope here |
| **one item** | 1 item | `single` layout regardless of the chosen layout; the carousel controls are hidden |

## 4. Interaction states
- The card itself is not interactive. The states apply to its optional "Read the story" link and to the carousel controls.

| State | "Read the story" link | Carousel Prev/Next |
|---|---|---|
| default | standalone link (`link.md`) | icon button 44 × 44 |
| hover | 2 px underline | tint |
| focus-visible | ring | ring |
| active | `--muted` | tint 0.12 |
| disabled | n/a: no link is rendered if `project_id` is not live | at the ends: `aria-disabled="true"`, no wrap |
| loading | n/a (server-rendered) | n/a: scrolling is native |

## 5. Layout
- **390:** quote at 24 / 1.15. A 600-character quote is about 19 lines at 350 px, so long quotes are allowed and **never truncated**. The S4 editor hint suggests ≤ 300 characters.
- **320:** 24 px holds (about 15 characters per line minimum); acceptable for display text.
- **768 / 1024+:** see variants.

## 6. Keyboard
- Links in order.
- **Carousel:** the scroller is not focusable. Prev/Next scroll by one card without moving focus. Each card's link is reachable by Tab, and focusing it scrolls it into view (`scrollIntoView({block: 'nearest', inline: 'nearest'})`, instant under reduced motion).

## 7. Touch
Native horizontal swipe (carousel) plus the buttons. No autoplay.

## 8. ARIA
- `<figure>` with `<blockquote>` and `<figcaption>` for the attribution (the correct quote semantics).
- The placeholder label is the first child of the figure, so it is read before the quote.
- **Carousel:** `<section aria-roledescription="carousel" aria-label="<heading>">`; each card is a `<div role="group" aria-roledescription="slide" aria-label="2 of 5">`. There is no live region, because nothing rotates by itself.

## 9. Content limits
| Field | Limit |
|---|---|
| `quote` | T2 600 / 8 lines |
| `attribution_name` | T1 80 (P) |
| `attribution_context` | T1 100 |
| `project_id` | optional |
| Items | 1–12 |
| `heading` | T1 80 |
| `permission_note` | T1 200, admin only, never rendered |

## 10. Motion and Tier 4
`none` or `reveal.fade` (`variants.md` §3). The carousel uses native scrolling only.

## 11. Tokens used
`type.display.s` (italic file), `type.label`, `type.fine`, `--text`, `--muted`, `--rule`, `color.rule.ink`, `color.placeholder.*`, `space.8`, `size.target.min`, `font.file.serif400italic`, focus ring.
