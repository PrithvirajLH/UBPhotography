# hero.cinematic — layouts and states

Spec version: **ui-home-v1.2** (S2-020, ds-v1.2; was ui-home-v1, S1-008, approved at 3a2b7a7 and unchanged in v1.1). **v1.2 change note (S2-020; PD-014; source REV-S2-019-01 §6 observation):** the §3 motion list now carries the full `variants.md` §3 row verbatim (v1 omitted `reveal.exposure`), says where each value may apply, and drops the wrong "≥ 1024 only" qualifier on `drift.depth` (variants.md §2 defines it at 390 too). Nothing else changed. Specimens: `s-hero.html` (every layout, wall and ink) and `home-hero-first.html`
(the home page with the hero in place of the Easel). On the home page `signature.experience` comes first. The hero is the
alternative first section, and it is also what the Easel falls back to when fewer than three source images are published.

## 1. Fields (content model §4.2)
| Field | Limit | Rendered as |
|---|---|---|
| `media` | 1 image, required (focal point and per-breakpoint crops) | Matted print (`components/matted-print.md`) with a wall label |
| `ambient_video` | optional, ≤ 8 s, muted, no audio track | Not drawn on the home page in S1. When present it replaces the still only at Tier 1/2 after first paint, and the still remains the LCP and the Tier 3/4 state (S2 motion task). |
| `kicker` | T1 60 | `type.label`, muted |
| `headline` | T1 90, required | H1 (`type.display.xl`) when first on the page, otherwise H2 |
| `subhead` | T1 200 | `type.body.l`, measure ≤ 60ch |
| `ctas` | ≤ 2; the first is a line button, the second a text link. A CTA whose target is "contact" opens the contact sheet. | |

The headline is never set on the photograph (D1). It sits on the wall under the print.

## 2. Layouts × breakpoints
`--W` is the mat's box width and `ar` the photo window ratio. Mat 12/16/18 per breakpoint. The height cap is `78svh − header − banner`, the same as the Easel, so the photo and the Contact button stay in the first viewport.

| Layout | 320 / 390 | 768 | 1024 | 1440 | 1920 |
|---|---|---|---|---|---|
| **framed** (default) | Edge-to-edge mat, 4:5 photo (390: 366×458), wall label, text below | Inset print W = viewport − 2m, 4:5, height-capped | 10/12 of track, whole frame 3:2, `elevation.print.hero.lg`; text at cols 4–11 | Same; photo ≈ 1100 wide | Track capped at container max (1344), centred |
| **split** | Same as framed below 1024 (the story stays vertical on phones) | Same as framed | Grid 7fr / 5fr: print left (3:2), text right, bottom-aligned | Same | Same, inside the container |
| **full-bleed** | Same as framed below 768 | Viewport-wide mat (W = 100vw), 4:5 height-capped | 21:9 rendition, photo spans W − 2m. When the height cap applies, object-fit crops about the focal point (`--fx/--fy`). | Photo 1404 wide, height ≤ 78svh | 1884 wide |

Wall label: the story number and title ("No. 01 · Weddings · Hands, henna and gold"), then the credit. It aligns to the print's left edge below 1024 and to the container at ≥ 1024.

## 3. Themes and motion
- **Themes:** wall (default), smoke, ink (`s-hero.html` shows ink).
- **Motion variants (v1.2):** `none`, `entrance.hang`, `reveal.exposure`, `drift.depth`. Copied verbatim from `design/motion/variants.md` §3, row `hero.cinematic` (l.71, unchanged since `bff462f`; ADR-0017 part F; also identical at the S2-018 approved `a6ae2b2`). The registry binds this list from variants.md §3, never from this file (PD-014).
  - **How the values apply** (variants.md §2 shared rules, restated, not changed): `entrance.hang` is the one first-paint exception and never animates the photo (the LCP). `reveal.exposure` and `drift.depth` are never applied to elements in the initial viewport at load, so **when the hero is the first section (`home-hero-first.html`, or the Easel fallback) `reveal.exposure` is allowed by the registry but has no visible effect: the print renders at rest**. It animates only for a hero placed below the first viewport. `drift.depth` runs at Tier 1/2 only (static at Tier 3/4), ±8 px at 390 and ±16 px at ≥ 1024, on the print wrapper.
  - **Home composition:** the prototype uses `none`; `entrance.hang` is the recommended value when the hero is first.
- **Tier 4:** the rest composition shown, with nothing hidden and nothing offset.
- **Reduced motion:** identical to Tier 4.

## 4. Images
| Breakpoint | Rendition | Notes |
|---|---|---|
| < 1024 | 4:5 crop at 320/480/828 | The 828 w is the LCP candidate when the hero is first (AVIF ≤ 100 KB; the JPEG stand-in is 96,228 B). Preloaded with `media="(max-width: 1023.98px)"`. |
| ≥ 1024 framed / split | Original 3:2 at 640/828/1280 | `sizes`: 10/12 or 7/12 of the track |
| ≥ 1024 full-bleed | 21:9 crop at 828/1280/1920 | `sizes="100vw"`. Desktop-only bytes do not count toward the mobile 700 KB. |

## 5. States
| State | Behaviour |
|---|---|
| Loading | The mat and shadow are drawn at once. The photo box shows the dominant colour, and the width/height attributes reserve space (CLS 0). |
| Empty (no media) | Not publishable: Studio blocks publish with "Add a photograph to the hero" (S2-008). The public site never draws an image-less hero. |
| Error (image fails) | The dominant-colour box stays with the alt text available to assistive tech. The headline and CTAs render normally. |
| Success | As drawn. |

## 6. Accessibility
- The headline is H1 only when the section is first in `main`.
- Alt text comes from the media item and is required.
- CTAs are ≥ 44 px tall. The "Plan a shoot" text link carries `aria-haspopup="dialog"` when it opens the contact sheet.
- Focus order: kicker and headline are skipped (not focusable), then See the work, then Plan a shoot.
