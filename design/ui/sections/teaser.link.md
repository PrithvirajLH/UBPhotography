# teaser.link — layouts and states

Spec version: **ui-home-v1.3** (S2-022, ds-v1.3; was ui-home-v1.2, S2-020, approved at 09668b2, REV-S2-020-01; v1.1 S2-019 approved at 091ed4d, REV-S2-019-01). Specimen: `s-teaser.html`. The v1.1 deltas are DOM order (§2.1, DEF-S1-008-01) and the layout enum (§2, PD-008); every look is unchanged.

**v1.2 change note (S2-020; PD-012, PD-014; source REV-S2-019-01 §5):** (1) **DEF-S2-019-01**: a bottom block padding for `section.teaser` at ≥ 768 (§2.2). (2) **DEF-S2-019-02**: the motion list in §3 is copied verbatim from `design/motion/variants.md` §3 (it listed a "rise" reveal that does not exist in the registry). Nothing else changed.

**v1.3 change note (S2-022; REV-S2-020-01 DEF-S2-020-08, low; PD-018):** §2.2 row 320–767 for smoke and ink teasers: `padding-bottom: layout.section.gap.base` (64 px) under the CTA link, so a coloured teaser room on a phone has equal upper and lower insets (it had about 64 px above the print and 0 under the 44 px CTA box). Wall teasers and every ≥ 768 value are unchanged. Nothing else changed.

The home page uses three teasers:

| Room | Teaser | Theme | Layout | Image |
|---|---|---|---|---|
| III | Films | ink | media-left | Firework poster (16:9) with the Play pill under it |
| IV | Commissions (services) | wall | media-right | Mehndi print |
| V | The photographer (about) | wall | media-left | Lamp-flame print, labelled "Demo image in place of the owner's portrait" (PLACEHOLDER) |

Each of these teasers carries a print, so the services and about rooms are not text-only runs (DEF-S1-002-05). The two extra prints are lazy and outside the load budget (see `design/ui/pages/home/README.md` §5).

## 1. Fields (content model §4.3)
| Field | Limit | Notes |
|---|---|---|
| `heading` | T1 80 | H2 |
| `body` | T2 300/4 | |
| `media` | optional image, or a film poster when the target is a film | |
| `target` | internal page/project/film or external URL | |
| `cta_label` | T1 40 | Default "Read more" |
| `layout` | closed set: `media-left` (default) · `media-right` · `text-only` | See §2. `overlay` is removed (PD-008); a stored `overlay` is upcast on read to `media-left` |

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **media-left** (default) | Print first **visually** (mat full content width, 4:5 or 16:9 for film), wall label, then room · heading · body · link. The DOM order differs: see §2.1 | 8-col grid: print 4 cols, text 4 cols | 12-col: print cols 1–6, text 8–12, bottom-aligned | In the container |
| **media-right** | Same order as media-left (print first) on phones, so the image always leads | Mirrored | Mirrored | Mirrored |
| **text-only** | Room · heading · body · link, measure ≤ 60ch (DOM order = visual order) | Text at cols 3–8 | Text at cols 4–10 | Same |

**Removed value (PD-008, Q7 resolved):** `overlay` is no longer in the enum. The S2 registry upcasts a stored `teaser.link.layout = overlay` to `media-left` on read (R-039: old drafts and fixtures keep validating), and Studio never offers it. `s-teaser.html` keeps one specimen of a stored legacy `overlay` value (`data-stored-layout="overlay"`) to show the upcast result.

### 2.1 DOM order versus visual order (v1.1, DEF-S1-008-01)
The heading leads in the DOM, so heading navigation files each room's print, wall label and Play link under that room's H2, never under the previous room. The print still leads visually on phones, by grid placement only.

| Order | DOM (every layout and width) | Visual 320–767 (media-left, media-right) | Visual ≥ 768 |
|---|---|---|---|
| 1 | `.t-head`: room label (`p.room`), then the H2 | `.print` (row 1) | Print in its columns, spanning all rows, bottom-aligned |
| 2 | `.print`: the matted print and its wall label (credit; for a film, the Play pill) | `.t-head` (row 2) | `.t-head` in the text columns (row 2) |
| 3 | `.t-body`: body text and the CTA link | `.t-body` (row 3) | `.t-body` under it (row 3); row 1 takes the spare height, so the text block sits at the bottom as in v1 |

- **Markup:** `<section aria-labelledby="<id>-h"><div class="t-wrap"><div class="t-head"><p class="room">Room III</p><h2 id="<id>-h">…</h2></div><figure class="print">…</figure><div class="t-body"><p>…</p><a class="link-view">…</a></div></div></section>`.
- **Grid:** `.t-wrap` is a one-column grid below 768 (print row 1, head row 2, body row 3). At ≥ 768 it is the 8- or 12-column grid with `grid-template-rows: 1fr auto auto`; the print spans rows 1–3 and `align-items: end` keeps v1's bottom alignment. `text-only` has no print, so its order is head, body in both DOM and view.
- **Focus order** is unchanged and still equals the visual order: the Play pill (inside the print) comes before the CTA link (inside `.t-body`), in the DOM and on screen. Only the non-focusable room label and H2 moved, so no focusable element is out of visual sequence.
- **Spacing is unchanged:** `.t-head` carries v1's 20 px top padding (below 768) and the H2's 10 px bottom margin; `.t-body` has none. For `text-only`, the hairline rule moves from the old body block to `.t-head`.
- **Proof:** `tools/structure.mjs` (`headings`, `filing`, `visual`); README v1.1 table; `screenshots/measure.json` → `v11`.

### 2.2 Bottom block padding (v1.2 at ≥ 768, DEF-S2-019-01; v1.3 below 768 on coloured bands, DEF-S2-020-08)
At ≥ 768 the print spans all three grid rows and bottom-aligns, so its wall label (credit line) is the lowest content in the section. In v1.1 the section had no bottom padding and the credit touched the band's lower edge (0 px on ink at 1440). v1.2 adds:

| Theme | 320–767 | 768–1023 | ≥ 1024 (1024, 1440, 1920) |
|---|---|---|---|
| **smoke, ink** (a coloured band) | **v1.3: `padding-bottom: layout.section.gap.base` (64 px)** under the CTA link (the last row), equal to the band's top inset at this width (v1.2: 0, so the 44 px CTA box touched the band edge with about 12 px of band under its text) | **`padding-bottom: layout.section.gap.base` (64 px)**, equal to the band's top inset at this width | **`padding-bottom: layout.section.gap.lg` (96 px)**, equal to the band's top inset |
| **wall** | unchanged: 0 | **`padding-bottom: space.6` (24 px)** | **`padding-bottom: space.6` (24 px)** |

- **Why `layout.section.gap.base` and not `space.8` below 768 (v1.3).** The band's top inset below 1024 is `layout.section.gap.base` (64 px; `.teaser` top padding), so the same token makes the room symmetric, the same rule as at 768 and the contact band. `space.8` (40 px) is the 768–1023 page margin, not a vertical rhythm token, and would leave the room unbalanced (64 px above the print against 40 px under the link). The cost is 64 px of page length per coloured teaser on phones (one on the home page, `#films`).
- **Why these values.** A smoke or ink teaser is a coloured room, so its lower inset matches its upper inset and the band reads as one framed room, like the contact band (64 / 96 top and bottom). A wall teaser sits on the same wall as its neighbours, so the band edge is invisible; 24 px keeps the credit clear of the next section's edge when that section is a coloured band, without doubling the 96 px room gap. `text-only` follows the same rule (its last row is the CTA link).
- **Measured** (ui-home v1.2 working copy, Chromium, `screenshots/measure.json` → `s2020.teaserGap`): gap from the lowest visible content to the section's lower edge for `#films` (ink) is **65.3 px at 768, 97.3 px at 1024, 1440 and 1920** (v1.1: 1.3 px); for the wall teasers `#services` and `#about` it is **25.3–27.5 px** (v1.1: 1.3–3.5 px). 390 is unchanged (12.4 px). Capture: `screenshots/s2-020-films-1440-chromium.png` (also `-768`, `-1024`).
- **Measured v1.3** (ui-home v1.3 working copy, Chromium, `tools/s2-022-measure.mjs` → `screenshots/s2-022-after.json` `teasers`): `#films` (ink) at 390 × 844 and 320: `padding-bottom` 64px, **gap from the CTA link box to the band's lower edge 64.0 px** (v1.2: 0), lowest visible content 81.5 px (the link text sits inside its 44 px box). `#services` and `#about` (wall) at 320 and 390: 0 / 17.5 px, unchanged. 768 (65.5 / 25.5) and 1440 (97.5 / 25.5) unchanged. Capture: `screenshots/s2-022-films-390x844-chromium.png`.
- **CSS (prototype `css/site.css`):** `.teaser{padding-bottom:var(--space-6)}` and `.teaser[data-surface="smoke"],.teaser[data-surface="ink"]{padding-bottom:var(--layout-section-gap-base)}` from 768; the smoke/ink value becomes `--layout-section-gap-lg` from 1024. No new token.

- **Film teaser:** the poster is a matted 16:9 print. The Play pill ("Play film 3:20", `radius.pill`, the approved D1 pattern) sits below the print, in the wall label, never over the photograph. The pill links to the Films page. No video loads on the home page.
- **About teaser:** no portrait, client names or awards appear until the owner supplies them. The prototype's demo image is visibly labelled as a stand-in.

## 3. Themes, motion
- **Themes:** wall, smoke, ink.
- **Motion (v1.2, DEF-S2-019-02):** `none`, `reveal.fade`, `reveal.exposure`. Copied verbatim from `design/motion/variants.md` §3, row `teaser.link`, `about.profile` (l.78, unchanged since `bff462f`; ADR-0017 part F; also identical at the S2-018 approved `a6ae2b2`). The registry binds this list from variants.md §3, never from this file (PD-014). Tier 4 and reduced motion show the rest state.

## 4. Images
- 4:5 at 320/480/828. Film posters are 16:9 at 640/828/1280.
- `sizes` is `calc(100vw - 64px)` below 768, 45vw at md, and 46vw at lg. All lazy.

## 5. States
| State | Behaviour |
|---|---|
| Media missing | Renders as text-only, with no empty frame. |
| Target unpublished | The teaser is hidden, and Studio warns the owner. |
| Loading / error | Dominant-colour box. |

## 6. Accessibility
- **Heading order (v1.1, WCAG 2.2 SC 1.3.1, 2.4.6):** the room label and H2 come first in the DOM (§2.1). A screen-reader user who jumps to "Films" by heading lands before the poster, and the poster's alt text, its credit and the Play pill are read after the "Films" H2, never under the previous room's heading. The room label ("Room III") is a plain paragraph read just before the H2; it is not part of the section's name (`aria-labelledby` points to the H2 only).
- The link text is the CTA label ("See the services"), followed by an arrow glyph that is `aria-hidden`. Labels are unique on the page.
- The Play pill is a link whose name is "Play film 3:20 Demo". It is 56 tall.
- The poster's alt text describes the frame.
