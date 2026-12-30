# UB Photography design tokens (ds-v1.4)

- **Task:** S1-007 (ds-v1, APPROVED 93.8 at `030c7ff`, REV-S1-007-01) · **Patch:** S1-008 · **Label:** `ds-v1.1` · **Owner:** ui-ux-designer · **Date:** 2026-12-18 · **Status:** ds-v1.1 ready for creative re-review together with S1-008. This document is not an approval. **Section 18 lists every ds-v1.1 change** (DEF-S1-007-01, -02, -03 and the Q6 design decision). **ds-v1.2** (S2-020, PD-012 / PD-014 / PD-016) republishes one motion token value from motion-spec-v4 and moves the validator's motion baseline to `a6ae2b2`; **section 19 lists every ds-v1.2 change**. **ds-v1.3** (S2-022, REV-S2-020-01) republishes the Easel rest-edge tokens `elevation.easel.e1.lgReference`, `elevation.easel.e4c` and `elevation.easel.chamfer` from signature-spec v4 §1.2, re-points `elevation.print.hero.lg`, republishes the v4 `flash.window.maxStarts` description and qualifies the "no text on a photograph" rule; **section 20 lists every ds-v1.3 change**. **ds-v1.4** (S2-024, REV-S2-022-01 / REV-S2-014-01; PD-019, PD-020, PD-022) changes descriptions and documentation only, with no `$value` change: the viewer More / Next spacing, the chapter-heading scroll margin, the chip-bar rule and sticky end, the triptych below 768, the watermark master location, the viewer film pill slot, the hero shadow rule, and the motion-spec-v4.1 republish with the validator baseline moved to `1e56ddc`; **section 21 lists every ds-v1.4 change**.
- **Single source of truth:** `design/design-system/tokens.json`. The builder converts it to `tokens.css` in S2-003. This file explains every token. Section 13 lists them all, and section 12 holds the full contrast table. Both are generated from tokens.json and checked by the validator.
- **Direction:** D1 "Salon" (ADR-0016; owner preference UD-003). Working names and values come from `design/ui/directions/D1/README.md` §2–§4 at `cf6d43a`. Section 14 lists every change from those working names.
- **Motion:** the `motion` group is copied verbatim from `design/motion/motion-tokens.md` **motion-spec-v4.1 at commit `1e56ddc`** (S2-023, REV-S2-023-01 APPROVED 94.1; ds-v1.4). ds-v1.2 and ds-v1.3 cited motion-spec-v4 at `a6ae2b2`, which has the same values (v4.1 changed one description cell, §21); until ds-v1.2 it cited motion-spec-v2 at `bff462f`, and the only value that differs from v2 is `t4.swap.minSpacingMs` (§19). The Easel rest-edge values come from `signature-spec.md` §1.2 and the hero print shadow name from `variants.md` §2 at the same commit (section 11).
- **Validate:** `node design/design-system/tools/check-tokens.mjs`. It needs Node ≥ 20 and Git, and exits 1 on any failure. `--write` regenerates the two generated blocks, and `--md` prints the contrast table.
  Last run (ds-v1.4, S2-024): 360 tokens, every reference resolves, 45 motion rows verbatim at `1e56ddc` (51 tokens), 9 breakpoints, 2 families, 73,252 B fonts, one 21,032 B preload, 2 palettes, **238 contrast pairs and 0 failures**.
- **Placeholders:** no brand fact is defined here. The wordmark tokens style a typographic PLACEHOLDER (brand facts B1/B2), and every placeholder renders with the PLACEHOLDER label component (`components/placeholder-label.md`).

## Contents
1. How the builder consumes tokens · 2. Colour · 3. Theme binding (RN-07) · 4. Typography and fonts · 5. Space, grid and breakpoints ·
6. Sizes and targets · 7. Borders, radius and the focus ring · 8. Elevation and the matted print · 9. Image composition ·
10. Z-index and layers · 11. Motion · 12. Contrast table (generated) · 13. Token inventory (generated) · 14. Changes from the D1 working names ·
15. Carried defects · 16. Self-check against the acceptance criteria (not approval) · 17. Open questions · 18. ds-v1.1 change log · 19. ds-v1.2 change log · 20. ds-v1.3 change log · 21. ds-v1.4 change log

---

## 1. How the builder consumes tokens (S2-003)
- **Format.** The file uses a DTCG-style structure: every token has `$type`, `$value` and `$description`. A `{path}` value is a reference, and `$extensions.ub` records sources and extra data such as per-breakpoint values, byte sizes and spec cells. Group keys that contain dots (for example `motion["easel.slot.dwell"]`) are single names, kept verbatim from the motion spec.
- **Custom properties.** Use `--<group>-<path with dots as hyphens>`, for example `--color-ink-muted`, `--space-4`, `--type-display-xl-size`. Motion tokens use the `cssVar` given in `$extensions.ub.cssVar`, as the motion spec suggests (`--motion-ease-blade-close`). Tokens with `cssVar: null` are JS-only or derived.
- **Theme application.** Every option is a closed enum, so no free colour value ever reaches the page:
  ```css
  html[data-palette="salon"][data-accent="sindoor"][data-grain="off"] { /* palette and accent primitives */ }
  [data-surface="wall"]  { --bg; --text; --muted; --rule; --line; --focus; --error; --error-border; --placeholder;
                           --accent-fill; --accent-fill-hover; --accent-fill-active; --on-accent; --accent-text }
  [data-surface="smoke"] { … }   [data-surface="ink"] { … uses accent.<name>.ink }
  ```
  Components read only the role variables (`--bg`, `--accent-fill` …), never palette primitives. A section's `theme` field sets `data-surface` on its root. The header, contact sheet, menu, viewer and inputs use fixed component tokens (`component.*`) and ignore the section theme.
- **Responsive values** live in `$extensions.ub.responsive` keyed by min-width (`768`, `1024`, `1440`). The base value is the **390 px (mobile) value**, so the CSS is written mobile-first with `min-width` queries only.
- **CSS budget.** The token layer is **estimated** at ≤ 4 KB gzip (not measured; S2-003 measures it with the budget script). For scale, the whole D1 prototype stylesheet, tokens and components together, measured 6.3 KB gzip (D1 README §11) against the ADR-0014 30 KB budget.

## 2. Colour
### 2.1 Primitives (`color.*`)
| Token | Hex | Role |
|---|---|---|
| `color.wall` | `#F2EEE6` | Warm gallery wall: the default surface and the header |
| `color.smoke` | `#E6E0D5` | Deeper warm wall, "a second room". It gives sections rhythm, and a mat reads more strongly on it (1.25:1 against 1.10:1) |
| `color.stone.wall` / `color.stone.smoke` | `#ECEBE7` / `#DEDCD6` | Cool grey walls for palette `salon.stone` |
| `color.paper` | `#FBF9F4` | **The mat** (one flat colour at every tier, palette and surface), the contact sheet, the menu and the Next banner |
| `color.white` | `#FFFFFF` | Input fill and text on accent fills |
| `color.ink` / `color.ink.muted` | `#1D1B17` / `#57514A` | Text and secondary text on light surfaces. Ink is also the `surface.ink` background and the viewer background |
| `color.night.text` / `color.night.muted` | `#F2EEE6` / `#B8B0A2` | Text and secondary text on ink |
| `color.rule` (+ `.smoke`, `.stone`, `.ink`) | `#D6CFC0` … | **Decorative** hairlines only. A rule is never the only boundary of a control |
| `color.line.strong` / `color.line.ink` | `#6E6656` / `#7A7366` | **UI boundaries** (≥ 3:1) on light surfaces and on ink |
| `color.sindoor` (+ `.hover`, `.active`) | `#A3241A` / `#8A1E16` / `#741911` | The action colour on light surfaces (default accent) |
| `color.sindoor.safelight` (+ `.hover`, `.active`) | `#C93A2B` / `#D5422F` / `#C23426` | The action fill on ink: sindoor lifted like a darkroom safelight |
| `color.sindoor.lamp` | `#EE7A66` | Accent text on ink |
| `color.neel` family | `#2E3F8F` … `#A9B6F5` | Alternative accent (indigo) with the same six roles |
| `color.error.light` / `color.error.ink.text` / `color.error.ink.border` | `#8F1A12` / `#FFB4A8` / `#FF8F7E` | Error text and borders. Always paired with "!" and words |
| `color.placeholder.light` / `color.placeholder.ink` | `#A3241A` / `#FFB4A8` | PLACEHOLDER label. This colour is **fixed**: it does not follow the accent choice, so a placeholder never looks like a link |
| `color.disabled.*` | `#E0DACE` / `#57514A`, `#2E2B25` / `#B8B0A2` | Disabled fill and text, kept ≥ 4.5:1 |
| `color.hover.tint` / `.ink` | `rgba(29,27,23,.06)` / `rgba(242,238,230,.08)` | Hover tint, on pointer devices only |
| `color.scrim` | `rgba(10,10,10,.55)` | Dialog backdrop |
| `color.img.wait` | `#D9D2C5` | Image-wait colour when there is no `dominant_color` |

### 2.2 Roles per surface (`palette.<p>.<surface>.*`)
Each surface defines the same roles: `bg`, `text`, `muted`, `rule`, `line`, `focus`, `error`, `errorBorder`, `placeholder` and `tone`. `tone` is `light` or `ink`, and it selects `accent.<name>.light` or `accent.<name>.ink`. That gives every role on every surface one defined value, and the validator checks each pairing.

### 2.3 Accents (`accent.<name>.<tone>.*`)
Each accent has `fill`, `fillHover`, `fillActive`, `onFill` and `text`.
- **One action colour per site**, as D1 requires. The accent colours the Contact button, primary buttons, the primary channel row, links, room numbers, the "No." of a wall label and the active chip underline. Nothing else is saturated.
- **On ink, the accent lifts to "safelight".** This is how the ADR-0016 borrowing is mapped to D1 tokens. D2's dark film treatment used an amber safelight. D1 keeps its one sindoor hue and raises it to a lighter, red-safelight tone on the dark surface (`#C93A2B` fill, `#EE7A66` text). The site therefore never shows two different action hues on one screen: the header Contact button stays `#A3241A` on the wall while the band below it uses `#C93A2B`.
- `neel` (indigo `#2E3F8F`) is the owner's second choice. All of its pairs pass on every surface (section 12).

### 2.4 Decisions and rationale
- **Dark-on-warm-light stays the base.** Body text is 14.86:1 on the wall, so it stays readable on mid-range LCD phones in bright daylight (UD-001; D1 README §3).
- **No text is ever set on a photograph.** Labels sit on the wall or the mat. The only control ever drawn over a photograph is the Play pill of the **gallery viewer's film facade** (opaque ink, centred on the film poster inside the viewer; `design/motion/portfolio.md` §2.1 at `67ddcb4`, `components/viewer.md` §2 "film item"), and it is removed with the poster when the film starts. **Wall prints never carry it over the image:** a film poster on the wall (the `teaser.link` film room, featured and story prints) puts the Play pill below the print, in the wall label (D1; `sections/teaser.link.md` v1.1; `components/matted-print.md` poster row). The other viewer controls sit on the ink viewer chrome, never on the image. *(ds-v1.3, S2-022, REV-S2-020-01 DEF-S2-020-03: was "the film Play pill", unqualified.)*
- **DEF-S1-002-07 is resolved by raising both pairs, not by calling them decorative.** The channel-row border on night was `#4A463E` at 1.83:1 and is now `color.line.ink` `#7A7366` at **3.66:1**. The vermilion primary row on night was `#A3241A` at 2.31:1 and is now `color.sindoor.safelight` `#C93A2B` at **3.38:1**, with white text at 5.09:1. Section 15 gives the details.

## 3. Theme binding (RN-07 → content-model §4.2)
### 3.1 Final names and the provisional → final mapping
| Setting | Provisional (S0-005 §4.2) | **Final value** | Upcaster | Meaning |
|---|---|---|---|---|
| Section `theme` | `surface.paper` | **`surface.wall`** | `surface.paper` → `surface.wall` | The warm (or stone) gallery wall. **The default.** It is renamed because `paper` is the mat colour (`color.paper`), and a section "on paper" would make every mat in it invisible (1.00:1) |
| Section `theme` | `surface.smoke` | **`surface.smoke`** | identity | Deeper wall tone, a "second room" (`#E6E0D5`; stone `#DEDCD6`) |
| Section `theme` | `surface.ink` | **`surface.ink`** | identity | The dark film treatment borrowed from D2 (ADR-0016 decision 3), mapped to D1 ink `#1D1B17` with safelight accents |
| `site_settings.theme.palette` | "≤ 3 S1-approved palettes" (no names) | **`salon`** (default), **`salon.stone`** | — (new field values) | Wall tones: warm or cool. Mat, ink and accents are identical, so E5 and every Easel value hold in both |
| `site_settings.theme.accent` | "S1 token names" | **`sindoor`** (default), **`neel`** | — | The one action colour |
| `site_settings.theme.grain` | `off` · `subtle` | **`off`** (default), **`subtle`** | identity | See 3.3 |

- **Closed enums.** An unknown value fails validation; it is never silently mapped (the same rule as `variants.md` §4). Saving always writes final names.
- **Upcaster test cases for S2:**
  1. A section with `theme: 'surface.paper'` reads as `surface.wall`.
  2. `surface.smoke` and `surface.ink` read unchanged.
  3. `surface.mat` (or any other value) fails.
  4. Round trip: an upcast document saves with final names only.
  5. Site settings without `palette` or `accent` read as `salon` / `sindoor`.

### 3.2 Allowed themes per section type (after the rename; default first)
| Section type | Allowed (final) | Default | Change from §4.3 |
|---|---|---|---|
| `hero.cinematic`, `featured.work`, `collections.strip`, `work.index`, `collection.projects`, `text.block`, `story.media`, `gallery.grid`, `project.credits`, `project.next`, `teaser.link`, `about.profile`, `services.list`, `contact.channels`, `testimonials`, `recognition.list`, `social.links` | wall, smoke, ink | wall | rename only |
| `signature.experience` | **wall**, smoke, ink | **wall** | **`surface.wall` added.** The approved D1 hero, which is the Easel rest state, sits on the wall (D1 §9). §4.3 listed only ink and smoke, so the S2 registry task must add wall. This is the one list change |
| `films.index`, `film.feature` | ink, smoke | **ink** | rename only. Films get the cinematic dark room by default |
| `contact.cta` | ink, wall, smoke | **ink** | rename only. This is the D1 "Visitors' desk" night band |
| `inquiry.form` | wall, ink | wall | rename only |
| `legal.document`, `notfound.recovery` | wall, ink | wall | rename only |

- **The mat never changes with the theme.** A matted print on `surface.ink` is a paper mat on a dark wall (16.34:1). On smoke the mat edge is 1.25:1 plus E1 (section 8).
- **The header is always `surface.wall`** of the active palette, so Contact keeps one look on every page.

### 3.3 Grain (`theme.grain.*`)
- **`off` (default):** flat surfaces.
- **`subtle`:** a static 96 × 96 px greyscale-alpha noise tile (`grain-96.webp`, ≤ 3 KB, committed by the developer in S2-003), with per-pixel alpha ≤ 0.035, as a `background-image` on section surfaces.
- **Never applied to:** photographs, mats, the Easel stage, the header, the contact sheet, the menu, inputs, buttons or the viewer.
- **Never animated.** Film-grain animation would be motion outside the approved spec.
- The worst grain pixel still passes every text and focus pair (section 12, rows "grain subtle worst pixel").

## 4. Typography and fonts (ADR-0014)
### 4.1 Families, licences and files
| Family | Role | Licence | URLs | File (latin subset, measured) | Loading |
|---|---|---|---|---|---|
| **Instrument Serif** 400 | Display: H1–H3, titles, room names, **sheet title and channel names (DEF-S1-002-03)**, menu links, wordmark monogram | SIL OFL 1.1 (https://openfontlicense.org/open-font-license-official-text/) | https://fonts.google.com/specimen/Instrument+Serif · https://github.com/Instrument/instrument-serif | `instrument-serif-400.woff2` **21,032 B** | **Preload** (the only one), `font-display: swap` |
| Instrument Serif 400 italic | Roman room numerals, testimonial quotes | SIL OFL 1.1 | same | `instrument-serif-400-italic.woff2` **22,128 B** | swap, no preload |
| **Instrument Sans** variable (wght 400–700) | Text and UI | SIL OFL 1.1 | https://fonts.google.com/specimen/Instrument+Sans · https://github.com/Instrument/instrument-sans | `instrument-sans-var.woff2` **30,092 B** | swap, no preload |
| **Total** | **2 families, 3 files** | | | **73,252 B = 73.3 kB = 71.5 KiB ≤ 80 KB** ✔ | one preload of 21,032 B ≤ 30 KB ✔ |

- **Byte sizes are measured, not estimated.** They are the Google Fonts API v5/v4 latin-subset files already vendored in `design/prototypes/ui-directions/assets/fonts/`, with their OFL texts. REV-S1-002-01 §1 verified the signatures, byte sizes and licence texts. S2-003 copies these files and their `OFL-*.txt` into `public/fonts/`, and the budget script re-measures them.
- **Fallbacks:** `"Iowan Old Style", Georgia, serif` and `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. S2-003 adds metric overrides (`size-adjust`, `ascent-override`, `descent-override`) for the fallbacks so the swap causes no layout shift. The builder computes the values from the font files (open question Q3).

### 4.2 Subset plan
1. **Subset = the Google Fonts "latin" range:** `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`. It is declared as `unicode-range` on each `@font-face`.
2. **What it covers:** English UI and copy, curly quotes, en and em dashes, ellipsis, `·`, `‹ ›`, `×`, the digits used in `+91 XXXXX XXXXX` and `dd/mm/yyyy`, Roman numerals as letters, and `€`/`™`.
3. **Not included, on purpose:**
   - **₹ (U+20B9):** UD-002 D5 says no prices are shown. If ₹ ever appears, it falls back to the system font (Noto Sans on Android, which has the glyph) at no font cost.
   - **Latin Extended** (IAST diacritics such as ā, ś in names): renders in the fallback face. Adding a latin-ext face is an open question (Q4), because it would add bytes to any route that uses it.
   - **Devanagari:** a Hindi release (D11 i18n-ready) needs an OFL Devanagari face loaded only on Hindi routes (D1 README §2, Q5 there).
4. **Icons are inline SVG**, so arrows such as → (U+2192, outside the subset) are never typeset.
5. **Optional further subsetting** in S2-003 (dropping unused OpenType features) may shave bytes but is **not counted**. The budget rests on the measured 73,252 B.

### 4.3 Type scale (mobile-first; base = 390 px)
| Token | Family | 390 (base) | 768 | 1024 | 1440 | Weight / tracking | Use and content limit |
|---|---|---|---|---|---|---|---|
| `type.display.xl` | Serif | **44 / 1.02** | 56 / 1.0 | 72 / 0.98 | 84 / 0.98 | 400, −0.01em, `text-wrap: balance` | H1: hero headline T1 90, story title T1 100 |
| `type.display.l` | Serif | **38 / 1.05** | 46 | 56 / 1.02 | — | 400 | Section H2 (room title) T1 80; contact band H2 |
| `type.display.m` | Serif | **28 / 1.1** | 32 | 40 / 1.05 | — | 400 | Print and card title (project title T1 100), story H2, Next title |
| `type.display.s` | Serif | **24 / 1.15** | — | 26 | — | 400 | Room list, services H3 (T1 60), testimonial quote (T2 600) |
| `type.sheet.title` | Serif | **30 / 1.1** | 32 | — | — | 400 | Contact sheet title (DEF-S1-002-03) |
| `type.channel.name` | Serif | **22 / 1.2** | — | — | — | 400 | Channel names (DEF-S1-002-03) |
| `type.menu.link` | Serif | **34 / 1.1** | — | — | — | 400 | Menu links (nav label T1 30) |
| `type.numeral` | Serif italic | **22 / 1.0** | — | — | — | 400 italic | Roman room numerals |
| `type.wordmark.mono` / `.sub` | Serif / Sans | 30 / 12 | — | — | — | 400, +0.02em / 600, +0.2em caps (+0.12em < 360) | PLACEHOLDER wordmark (`wordmark_text` T1 40) |
| `type.body.l` | Sans | **18 / 1.5** | — | 20 | — | 400 | Lede, about, owner intro |
| `type.body` | Sans | **17 / 1.55** | — | 18 | — | 400 | Reading text. **Never below 16 px** |
| `type.ui` | Sans | **16 / 1.25** | — | — | — | 600 | Buttons, nav, field labels |
| `type.input` | Sans | **17 / 1.4** | — | — | — | 400 | Inputs (≥ 16 px, so iOS does not zoom) |
| `type.label` | Sans | **14 / 1.4** | — | — | — | 600, +0.1em caps (room +0.16em) | Wall label "No.", kicker, facts |
| `type.fine` | Sans | **14 / 1.45** | — | — | — | 400 | Credits, hints, notes. **Smallest reading size** |
| `type.chip` | Sans | **15 / 1.2** (14 when wrapped) | — | — | — | 600 | Chapter chip (label T1 1–40) |
| `type.tag` | Sans | **12 / 1.0** | — | — | — | 700, +0.1em caps | PLACEHOLDER tag. The only text below 14 px; uppercase bold |
| `type.banner` | Sans | **13 / 1.35** | — | — | — | 600 | Demo banner (demo builds only) |

- **Rules:**
  - Reading text is ≥ 16 px and secondary text ≥ 14 px at every width. This was measured at 17 / 14 px in the D1 prototype at 9 widths.
  - Sizes are set in `rem` (base 16 px), so browser text zoom scales them (SC 1.4.4).
  - Headings use `text-wrap: balance`, and body text uses `text-wrap: pretty` where supported.
  - Line length is ≤ `layout.measure.text` (64ch).
- **Why the step values are not fluid `clamp()`:** they reproduce the approved prototype exactly at 390, 768, 1024 and 1440, and they avoid viewport-unit type, which scales badly with zoom.

## 5. Space, grid and breakpoints
### 5.1 Spacing scale (`space.0`–`space.12`)
`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96, 128` px.
- **Consolidated from D1 §4:**
  - 10 → 8 or 12 (label offset under a print = `space.3` 12).
  - 28 → 24 or 32 (hero text top = `space.7` 32).
  - 56 → 48 or 64 (contact band padding = `space.10`).
  - 104 → 96 (desktop section gap = `space.11`).
- The mat widths 12, 16 and 18 are geometry from the Easel (`image.mat.*`), not spacing steps. 18 deliberately sits off the scale.

### 5.2 Grid (mobile-first)
| Range | Columns | Margin | Gutter | Mat | Header | Section gap |
|---|---|---|---|---|---|---|
| **< 768 (base; designed at 390)** | 4 | 20 | 12 | 12 | 56 | 64 |
| 768–1023 | 8 | 40 | 16 | 16 | 56 | 64 |
| ≥ 1024 | 12 | 48 | 24 | 18 | 72 | 96 |
| ≥ 1440 | 12 | 48 | 24 | 18 | 72 | 96. Content track capped at `layout.container.max` 1344 px; margins grow at 1920 |

- **Easel stage width W** (signature-spec §1.1): the viewport below 600, the viewport − 80 for 600–1023, and min(1200, track) from 1024 (`layout.stage.maxW`).
- **Sticky offsets:**
  - `scroll-padding-top` is 72 / 88 (header + 16).
  - A chapter heading reached by a chip jump **lands at 126 / 142** (header + chip bar **54** + 16; ds-v1.1, was 120 / 136; `layout.scrollPadding.chapters.*`), so focused content is never hidden under the header or the bar (SC 2.4.11).
  - **How (ds-v1.4, CR-2, REV-S2-014-01):** the chapter heading takes **`scroll-margin-top: 54px` = `layout.chapterBar.height`**, not 126 / 142. The browser **adds** an element's `scroll-margin-top` to the root `scroll-padding-top`, so the heading lands at 72 + 54 = **126** below 1024 and 88 + 54 = **142** from 1024. (Setting 126 / 142 on the heading, as ds-v1.1–v1.3 read, lands it at 198 / 230, measured in S2-014. Raising the root padding to 126 instead is rejected: the browser then treats a focused chip in the sticky bar as obscured and scrolls the page.) Token values unchanged; `layout.scrollPadding.chapters.*` now name the landing position, not the property value.

### 5.3 Breakpoints (`breakpoint.*`)
| Token | px | Kind | Behaviour |
|---|---|---|---|
| `breakpoint.xs` | 320 | verify | Smallest supported width. Rail fits exactly (PC-5: 280 = 320 − 40) |
| `breakpoint.sm` | **360** | query (`max-width: 359.98px` tweak only) | Below 360 the wordmark tracking tightens to 0.12em and the Contact icon hides; the label stays |
| `breakpoint.base` | 375 | verify | — |
| `breakpoint.primary` | **390** | design origin | Every component is specified here first (UD-001) |
| `breakpoint.phone.l` | 414 | verify | — |
| `breakpoint.md` | **768** | query | 8 columns, 40 margin, 16 mat, sheet becomes a 420 px right panel |
| `breakpoint.lg` | **1024** | query | 12 columns, 72 header, inline nav, 18 mat, desktop compositions |
| `breakpoint.xl` | **1440** | query | `display.xl` 84 px |
| `breakpoint.xxl` | 1920 | verify | Container capped; no new layout |

## 6. Sizes and targets (`size.*`)
- **Every control is designed at ≥ 44 × 44 CSS px** (`size.target.min`). `size.target.floor` (24 px, WCAG 2.5.8) documents the floor; nothing in this system is designed at it.
- **Measured anchors:**
  | Element | Size |
  |---|---|
  | Header Contact | 44 high |
  | Menu button, Close | 44 × 44 |
  | Buttons | 48 high |
  | Submit | 52 high |
  | Inputs | 48 high |
  | Channel rows | ≥ 64 |
  | Menu rows | 56 |
  | Room-list rows | 96 |
  | Rail controls | 44 (Full frame 104 wide; counter ≥ 64) |
  | Chips | 44 high inside a **54** bar (5 px block padding keeps the focus ring whole; ds-v1.1), **8** px apart |
  | Viewer toolbar | 56; Prev/Next 56 × 56 |
- **Spacing between adjacent targets is ≥ 8 px** (rail PC-4, chips via `size.chip.gap` 8 since ds-v1.1, channel rows), so no adjacent pair needs the 24 px spacing exception. A 3 px ring at a 2 px offset reaches 5 px outside its target, so an 8 px gap leaves 3 px between a ring and the neighbouring target.

## 7. Borders, radius and the focus ring
- **Borders (`border.*`):**
  - hairline 1 px (decorative rules, tag border);
  - control 1.5 px (line buttons, inputs);
  - error 2 px;
  - active chip underline 2 px.
- **Radius (`radius.*`):** **0 everywhere** (prints, mats, buttons, inputs, sheet, tiles, chips). This is the D1 "printed and hung" language; it avoids SaaS rounded cards. The exceptions:
  - `radius.pill` (999 px) for the film Play pill, the approved D1 pattern;
  - `radius.focus` 2 px on the focus outline;
  - `radius.grab` 2 px on the sheet grab bar.
- **Focus ring (`components/focus-ring.md`):** `outline: 3px solid var(--focus); outline-offset: 2px`.
  - `--focus` is ink on light surfaces and night-text on ink.
  - The 2 px offset gap shows the surface colour, so the ring is always measured against the surface. That is 12.54–14.86:1 on every light surface (16.34:1 on paper) and 14.86:1 on ink, which meets **≥ 3:1 against adjacent colours** everywhere. That includes accent fills: the ring around the sindoor Contact button sits on the wall-tone gap, not on the red.
  - The ring is **never animated** (motion-tokens §7) and never removed. `:focus-visible` only; mouse clicks do not show it.

## 8. Elevation and the matted print (DEF-S1-002-01 values)
### 8.1 One lamp for the whole site
- The Easel has one lamp, up-left and outside the stage (`motion["easel.lamp"]`).
- D1's prints now follow the same lamp. Every print casts a short shadow **down and to the right**, and its lamp-side edges (top, left) carry a 1 px hairline.
- This replaces D1's prototype print shadow (`0 18px 30px -22px`, which fell straight down) and the hero's `box-shadow: none`. That is the change that makes the 390 hero mat visible (DEF-S1-002-01).

### 8.2 Easel rest edges (`elevation.easel.*`; signature-spec v4 §1.2 at `a6ae2b2`; ds-v1.3)
| Token | Value (390 default) | Where | Rule |
|---|---|---|---|
| `elevation.easel.e1` | `3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` | `.easel` element; on the wall below the stage | **Static at every tier, never animated, never drawn by the canvas.** σ = 1.07 (blur/2), offset 4.55 / 3.68, α₀ = `easel.alpha.shadow` 0.20. **1.75:1 against the mat over the first 2 px**, 1.51 at 4 px, gone by 8 px, so the rail (12 px below) is untouched |
| `elevation.easel.e1.lgReference` | `8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)` | ≥ 1024, at the v4 desktop reference geometry (1440 × 900: W 891, H 606, u 8); bottom and right edges | o_y 5.72, o_x 8.41, σ 2.14 (spec v4 §1.2 "Desktop"). Reference only: the controller computes E1 per geometry from o = 1.5 × edge / 159 (= (edge − lamp)·h_e/(z_L − h_e)), blur 0.535u, and writes it as a custom property. *(ds-v1.3: was `11.3px 7.5px 4.2px` for W 1200 × H 800, a geometry that never renders.)* |
| `elevation.easel.e2` | `none` (optional `0 1px 0 0 rgba(0,0,0,.14)`) | bottom edge | Off, as recommended: E1 carries the bottom edge |
| `elevation.easel.e3` | `0 -1px 0 0 rgba(0,0,0,.10)` | top edge of the stage, which is lamp-side | 1 px at α 0.10, drawn above the stage over the wall: **1.38:1** against the mat (recomputed; the spec quotes 1.34:1) |
| `elevation.easel.e4.top` | 7-stop gradient of 0.20·Φ((3.20 − d)/2.15) | 16 px strip on the photo under the top blade | α at the edge 0.186, extent 7.4 px |
| `elevation.easel.e4.left` | 7-stop gradient of 0.20·Φ((1.30 − d)/1.07) | strip on the photo beside the left blade | α at the edge 0.178, extent 3.4 px |
| `elevation.easel.e4.bottom` / `.right` | `none` | — | Cast away from the photo; chamfer line only |
| `elevation.easel.e4c` | 7-stop gradient of 0.20·Φ((1.59 − d)/1.07) (390). ≥ 1024 reference (1440 × 900): o 2.02, σ 2.14, α₀ 0.20, gradient in `$extensions.ub.lg.value` | Corner strips on the left and right blade tops, under the top blade's edge: **12 × 5 px at 390, 18 × 8 px at 1440** (width = the side mat; height ⌈o + 2.5σ + 0.5⌉) | Cross-shadow. **Always drawn together with the top blade's chamfer line over the same span; omit both or neither** (spec v4 §1.2). *(ds-v1.3: strip was a fixed 12 × 6 px.)* |
| `elevation.easel.e5` | `linear-gradient(to bottom right, rgba(0,0,0,0), rgba(0,0,0,0.0235))` | blade tops (the visible mat) | Darkening only, ≤ 6/255, ΔL ≤ 0.050 on `#FBF9F4` |
| `elevation.easel.chamfer` | object: `factor` `0.92 + 0.08·N·L` plus the static black α per line, `from → to`. **390:** top 0.050 → 0.056, left 0.046 → 0.055, bottom 0.002 → 0.012, right 0.003 → 0.019. **1440:** top 0.041 → 0.051, left 0.047 → 0.052, bottom 0.004 → 0.020, right 0.001 → 0.008 | The blades' inner bevels at rest, every tier (Tier 4 included); the top line runs the full stage width across the E4c corners | α = 1 − factor, linear along each line (top and bottom left → right; left and right top → bottom). Mean width 1.5 px: weight 1 for the first 1.0 px from the blade's inner edge, linear to 0 at 2.0 px. Other geometries: the shared rest function (spec §3.5). CSS: `--elevation-easel-chamfer-<390\|1440>-<edge>-<from\|to>`. *(ds-v1.3: was the factor only, "no static default is published".)* |

- **Gradient stops** are at o + σ·{−2.5, −1.5, −0.75, 0, 0.75, 1.5, 2.5} with α₀·Φ values (spec §3.5). Positions are measured from the photo edge, and negative positions fall under the blade.
- **These are the 390, 4:5 defaults, plus the published 1440 × 900 references** for E1 (`e1.lgReference`), E4c (`$extensions.ub.lg`) and the chamfer lines. For other aspects and breakpoints the controller (≤ 0.3 KB, shared by T4, T3 and T1/2) writes the values as custom properties on the stage; the published values are the checkpoints it must reproduce.

### 8.3 Print elevations (`elevation.print.*`)
| Token | Value | Use |
|---|---|---|
| `elevation.print.rest` | `-1px 0 0 0 rgba(0,0,0,.10), 0 -1px 0 0 rgba(0,0,0,.10), 3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` | Featured and story prints, project cards, film poster, below 1024 and for any print ≤ 600 px wide |
| `elevation.print.rest.lg` | same hairlines + `6px 6px 3px 0 rgba(0,0,0,.20)` | Prints wider than 600 px at ≥ 1024. Derivation: see the note under this table (ds-v1.1, DEF-S1-007-03) |
| `elevation.print.hero` | same as `print.rest` | **`hero.cinematic` print shadow** (`variants.md` §2). It is a separate token because `entrance.hang` may fade it 0 → 1 over 480 ms. The fade is opacity only, on a `::after` layer that carries the shadow. E1 is a different element and is never animated |
| `elevation.print.hero.lg` | same hairlines + `8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)` | Hero ≥ 1024 (3:2 whole frame). *(ds-v1.3: was `11.3px 7.5px 4.2px`; decision in the note below and §20)* |
| `elevation.none` | `none` | Sheet, menu, chips, buttons, tiles |

- **How the print shadows follow the one lamp (ds-v1.1, DEF-S1-007-03).** A print is treated as its own small stage under the Easel lamp (signature-spec §3.3). The lamp sits at (−0.5 W, −0.5 H) from the print's top-left corner at height z_L = 160u, the print stands h_e = 1u off the wall, and u = clamp(W / 97.5, 4, 8).
  - Offset o = D·h_e / (z_L − h_e), where D is the lamp's distance to the casting edge: 1.5 H for the bottom edge and 1.5 W for the right edge. So **o_y = H / 106** and **o_x = W / 106**.
  - Blur = 2σ = 2 × 0.266 × R_L·h_e / (z_L − h_e) = **0.535u**.
  - `print.rest` is the 390 stage (W 390, H 482, u 4): o_x 3.68, o_y 4.55, blur 2.14, so `3.7px 4.6px 2.1px`, the same numbers as E1. It is one constant for every print up to 600 px wide. A 350 px inset print would compute 3.3 / 4.1 / 2.1; the 0.4 px difference is invisible, and one constant keeps every print on the site consistent.
  - `print.rest.lg` is a representative 636 × 636 px print: o_x = o_y = 636 / 106 = **6.0**, u = 6.5, blur 3.5, **rounded down to 3** so the edge stays crisp. One constant for prints 600–900 px wide.
  - `print.hero.lg` is the Easel `e1.lgReference` (ds-v1.3: the v4 desktop geometry W 891, H 606, u 8): **8.41 / 5.72 / 4.28**. It stays defined as the Easel reference rather than a separate constant because both large prints obey the same 78svh height rule at ≥ 1024: the framed hero mat at 1440 × 900 measures 927 × 630 (ui-home prototype), whose formula gives 8.75 / 5.94 / 4.28, within 0.4 px of the Easel value. The old 11.3 / 7.5 / 4.2 described a 1200 × 800 print that never renders (2.5 px too long at 1440).
  - **One rule (ds-v1.4, DEF-S2-022-03): `elevation.print.hero.lg` is a constant.** The build applies the token value as written at every width ≥ 1024; it does **not** compute the hero shadow per geometry (only the Easel E1 is computed at runtime, signature-spec §3.5). The lamp formula for the rendered hero mat differs from the constant by **1.1 px at 1024 × 768** (772.5 × 527: 7.29 / 4.97 / 4.23), **0.4 px at 1440 × 900** (927 × 630: 8.75 / 5.94 / 4.28) and **2.3 px at 1920 × 1080** (1137.6 × 770.4: 10.73 / 7.27 / 4.28), each the largest single-axis offset difference. **The 2.3 px shortfall at 1920 is accepted:** the direction and blur are the same, the shadow stays a soft edge under 11 px, and one constant keeps the two largest prints under one lamp at the spec's reference desktop (1440 × 900).

### 8.4 Mat constraints (signature-spec §1.2 (a)–(d), kept)
- (a) **The mat is one flat colour (`color.paper`) plus E5.** No texture, grain, gradient or border is ever added at rest. Theme grain never reaches it.
- (b) **E1–E5 are identical at every tier, Tier 4 included.** The `hero.cinematic` print uses `elevation.print.hero` instead.
- (c) `color.paper` is not themeable. No palette or surface changes it, so E5's cap (6/255) stays valid. If a future version changes it, E5 is recomputed (spec §6.1).
- (d) Every Easel shadow uses `motion["easel.alpha.shadow"]` (0.20). S1-006 may tune it between 0.18 and 0.24 as one value, and the print elevations follow by reference in CSS (`--motion-easel-alpha-shadow`).
- **Mat widths:** `image.mat.base` 12, `.md` 16, `.lg` 18 (stage m); `image.mat.pair` 8 for pairs and triptychs.

### 8.5 What the visitor sees at 390 (the DEF-S1-002-01 fix, values only; S1-008 renders it)
| Edge | Without (D1 prototype) | With ds-v1 |
|---|---|---|
| Hero/Easel mat, top edge (against the header area) | 1.10:1 | E3 hairline **1.38:1** |
| Hero/Easel mat, bottom edge | 1.10:1 (with a decorative `rule` border) | E1 band **1.75:1** for 2 px, fading by 8 px |
| Featured print, right and bottom | straight-down soft shadow | E1-geometry band **1.75:1** |
| Featured print, top and left | 1.10:1 | hairline **1.38:1** (1.56:1 on smoke) |

Geometry is unchanged: 390 × 482 stage, 12 px mat, 366 × 458 photo (signature-spec §1.1).

## 9. Image composition (`image.*`)
- **Aspect ratios:**
  - hero and Easel photo 4:5 below 1024 (art-directed crop), 3:2 whole frame from 1024;
  - featured prints, cards and plates 4:5;
  - landscape story frames keep their **whole frame** (`intrinsic`) and are never cropped to fill;
  - film posters 16:9.
- **Focal point and crops:** each crop comes from `media_asset.focal_point` and `crops[breakpoint]` (content-model §2.12), applied with `aspect-ratio` plus `object-position: <x*100>% <y*100>%`. There is no extra encode (C-0008-6). `MediaRef.crop_override` wins per use.
- **Art direction per breakpoint** uses `<picture>` with `media="(min-width: 1024px)"` sources only when the aspect changes (hero 4:5 → 3:2). Otherwise one `srcset` and `sizes`.
- **Captions:** the wall label (`components/matted-print.md`) always sits below or beside the print and is never overlaid on the photo. The content model allows `caption_display: overlay`, but the D1 renderer draws it as `below`. S1-008 records that rule (`design/ui/sections/README.md` §3).
- **`teaser.link` layout `overlay` (ds-v1.1, DEF-S1-007-02).** The content model offers `overlay` (text over media, §4.3 #14). D1 never sets text on a photograph, so **`overlay` renders exactly as `media-left`**: the matted print on the left (on top below 768) and the heading, body and link on the wall beside it (below it, below 768). The rule is in `design/ui/sections/teaser.link.md` §3. **Registry recommendation (S2):** remove `overlay` from the `teaser.link` layout enum and upcast any stored `overlay` to `media-left` (added to Q7). Until S2 decides, this renderer fallback guarantees that no text ever reaches a photograph. **Decided by PD-008 (v1.1 note):** `overlay` is removed from both enums with these upcasters; see §17 Q7.
- **Loading:**
  - Every `<img>` has explicit `width` and `height`, sits on its `dominant_color` until decoded (fallback `color.img.wait`), and never flashes white.
  - The LQIP is used only where the Easel or viewer spec calls for it.
  - No CSS filter is ever applied to photographs.
- **Bandwidth:** the ADR-0014 rendition budgets apply (hero ≤ 100 KB at 828 w; thumbnails ≤ 40 KB at 640 w). Components declare their `sizes` so phones never fetch desktop widths.

## 10. Z-index and layers (`z.*`)
| Layer | Value |
|---|---|
| Base | 0 |
| Print shadow layer | 1 |
| Easel canvas | 2, inside the stage's own stacking context, so it can never cover the rail |
| Chapter bar | 30 |
| Header | 40 |
| Skip link | 100 |

- **The contact sheet, menu and viewer** are native `<dialog>` opened with `showModal()`. They render in the browser **top layer** with an inert background, so they need no z-index.

## 11. Motion (verbatim, motion-spec-v4.1 at `1e56ddc`; motion-spec-v4 at `a6ae2b2` in ds-v1.2–v1.3; motion-spec-v2 at `bff462f` until ds-v1.2)
- **Contents:** 45 table rows of `motion-tokens.md` §1–§3 are carried by 51 tokens.
  - Rows naming several tokens are split: `ease.sheet.in` / `ease.sheet.out`, `easel.slot.width` / `.height`, and the five `gesture.*` values.
  - Every token keeps the spec's exact name as its key.
  - Each carries `$extensions.ub.specKey` and `spec`, the **verbatim first and value cells** of its source row.
  - The validator re-reads the file at `1e56ddc` (`MOTION_COMMIT`; ds-v1.4, was `a6ae2b2` in ds-v1.2–v1.3 and `bff462f` before) with `git show` and compares the strings byte for byte. It also confirms that `design/motion/` in the working copy equals `1e56ddc`.
- **16 rule values** that are not table rows are quoted from the same files at `1e56ddc` (all 16 quotes are still present verbatim there), and each quote is checked as a substring of its source:
  - IntersectionObserver threshold and rootMargin, stagger caps, the slideshow interval;
  - the viewer slide and open timings, sheet translate and reduced-motion rules;
  - the variant parameters from `variants.md` §2;
  - the final variant enum.
- **Names are unchanged.** No alias was needed, so motion-tokens.md needs no new version.
- **Values change only by a new version of motion-tokens.md**, which is then re-copied here.
- **UI integration rules** (from motion-tokens §7; components cite them):
  - button press is an 80 ms tone change only;
  - the focus ring is never animated;
  - the sheet and menu use a 240 ms translateY, or opacity ≤ 150 ms or none under reduced motion;
  - chip jumps use native smooth scrolling, `auto` under reduced motion;
  - the viewer opens with 240 ms opacity and changes slides with a 200 ms cross-fade, both instant at T4;
  - nothing else moves.
- **No component in this system adds motion** beyond those rules: no spinners, progress bars, hover lifts or parallax.

## 12. Contrast table (generated; WCAG 2.2 AA)
<!-- BEGIN:contrast -->
Generated by `node design/design-system/tools/check-tokens.mjs --write` from tokens.json (WCAG 2.2 relative luminance; alpha composited in encoded sRGB). **238 pairs, 0 failures.** "text" needs 4.5:1 (all text is treated as small text, so large display text is checked at the stricter 4.5:1), "ui" and "focus" need 3:1, "decorative" has no requirement and is listed for completeness.

#### salon / surface.wall

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#1D1B17` (palette.salon.surface.wall.text) | `#F2EEE6` (palette.salon.surface.wall.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#57514A` (palette.salon.surface.wall.muted) | `#F2EEE6` (palette.salon.surface.wall.bg) | 6.77:1 | 4.5:1 (text) | pass |
| Error text | `#8F1A12` (palette.salon.surface.wall.error) | `#F2EEE6` (palette.salon.surface.wall.bg) | 7.81:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#A3241A` (palette.salon.surface.wall.placeholder) | `#F2EEE6` (palette.salon.surface.wall.bg) | 6.43:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#1D1B17` (palette.salon.surface.wall.focus) | `#F2EEE6` (palette.salon.surface.wall.bg) | 14.86:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#6E6656` (palette.salon.surface.wall.line) | `#F2EEE6` (palette.salon.surface.wall.bg) | 4.91:1 | 3:1 (ui) | pass |
| Error border | `#8F1A12` (palette.salon.surface.wall.errorBorder) | `#F2EEE6` (palette.salon.surface.wall.bg) | 7.81:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#F2EEE6` (palette.salon.surface.wall.bg) | 4.91:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#1D1B17` (palette.salon.surface.wall.text) | `#E5E1DA` (composite) | 13.23:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#D6CFC0` (palette.salon.surface.wall.rule) | `#F2EEE6` (palette.salon.surface.wall.bg) | 1.34:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#F2EEE6` (palette.salon.surface.wall.bg) | 1.10:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#A3241A` (accent.sindoor.light.text) | `#F2EEE6` (palette.salon.surface.wall.bg) | 6.43:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#A3241A` (accent.sindoor.light.text) | `#F2EEE6` (palette.salon.surface.wall.bg) | 6.43:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.light.onFill) | `#A3241A` (accent.sindoor.light.fill) | 7.43:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.light.onFill) | `#8A1E16` (accent.sindoor.light.fillHover) | 9.22:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.light.onFill) | `#741911` (accent.sindoor.light.fillActive) | 11.11:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#A3241A` (accent.sindoor.light.fill) | `#F2EEE6` (palette.salon.surface.wall.bg) | 6.43:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#8A1E16` (accent.sindoor.light.fillHover) | `#F2EEE6` (palette.salon.surface.wall.bg) | 7.97:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#741911` (accent.sindoor.light.fillActive) | `#F2EEE6` (palette.salon.surface.wall.bg) | 9.60:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#2E3F8F` (accent.neel.light.text) | `#F2EEE6` (palette.salon.surface.wall.bg) | 8.16:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#2E3F8F` (accent.neel.light.text) | `#F2EEE6` (palette.salon.surface.wall.bg) | 8.16:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.light.onFill) | `#2E3F8F` (accent.neel.light.fill) | 9.44:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.light.onFill) | `#24337A` (accent.neel.light.fillHover) | 11.48:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.light.onFill) | `#1C2966` (accent.neel.light.fillActive) | 13.48:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#2E3F8F` (accent.neel.light.fill) | `#F2EEE6` (palette.salon.surface.wall.bg) | 8.16:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#24337A` (accent.neel.light.fillHover) | `#F2EEE6` (palette.salon.surface.wall.bg) | 9.92:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#1C2966` (accent.neel.light.fillActive) | `#F2EEE6` (palette.salon.surface.wall.bg) | 11.65:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#57514A` (color.disabled.text) | `#E0DACE` (color.disabled.fill) | 5.63:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#57514A` (palette.salon.surface.wall.muted) | `#EAE6DE` (composite) | 6.27:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#1D1B17` (palette.salon.surface.wall.focus) | `#EAE6DE` (composite) | 13.77:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#A3241A` (accent.sindoor.light.text) | `#EAE6DE` (composite) | 5.95:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#2E3F8F` (accent.neel.light.text) | `#EAE6DE` (composite) | 7.56:1 | 4.5:1 (text) | pass |

#### salon / surface.smoke

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#1D1B17` (palette.salon.surface.smoke.text) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 13.09:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#57514A` (palette.salon.surface.smoke.muted) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 5.96:1 | 4.5:1 (text) | pass |
| Error text | `#8F1A12` (palette.salon.surface.smoke.error) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 6.88:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#A3241A` (palette.salon.surface.smoke.placeholder) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 5.66:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#1D1B17` (palette.salon.surface.smoke.focus) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 13.09:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#6E6656` (palette.salon.surface.smoke.line) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 4.32:1 | 3:1 (ui) | pass |
| Error border | `#8F1A12` (palette.salon.surface.smoke.errorBorder) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 6.88:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 4.32:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#1D1B17` (palette.salon.surface.smoke.text) | `#DAD4CA` (composite) | 11.68:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#CFC7B7` (palette.salon.surface.smoke.rule) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 1.28:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 1.25:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#A3241A` (accent.sindoor.light.text) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 5.66:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#A3241A` (accent.sindoor.light.text) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 5.66:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.light.onFill) | `#A3241A` (accent.sindoor.light.fill) | 7.43:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.light.onFill) | `#8A1E16` (accent.sindoor.light.fillHover) | 9.22:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.light.onFill) | `#741911` (accent.sindoor.light.fillActive) | 11.11:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#A3241A` (accent.sindoor.light.fill) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 5.66:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#8A1E16` (accent.sindoor.light.fillHover) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 7.02:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#741911` (accent.sindoor.light.fillActive) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 8.46:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#2E3F8F` (accent.neel.light.text) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 7.19:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#2E3F8F` (accent.neel.light.text) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 7.19:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.light.onFill) | `#2E3F8F` (accent.neel.light.fill) | 9.44:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.light.onFill) | `#24337A` (accent.neel.light.fillHover) | 11.48:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.light.onFill) | `#1C2966` (accent.neel.light.fillActive) | 13.48:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#2E3F8F` (accent.neel.light.fill) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 7.19:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#24337A` (accent.neel.light.fillHover) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 8.74:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#1C2966` (accent.neel.light.fillActive) | `#E6E0D5` (palette.salon.surface.smoke.bg) | 10.26:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#57514A` (color.disabled.text) | `#E0DACE` (color.disabled.fill) | 5.63:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#57514A` (palette.salon.surface.smoke.muted) | `#DED8CE` (composite) | 5.53:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#1D1B17` (palette.salon.surface.smoke.focus) | `#DED8CE` (composite) | 12.14:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#A3241A` (accent.sindoor.light.text) | `#DED8CE` (composite) | 5.25:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#2E3F8F` (accent.neel.light.text) | `#DED8CE` (composite) | 6.67:1 | 4.5:1 (text) | pass |

#### salon / surface.ink

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#F2EEE6` (palette.salon.surface.ink.text) | `#1D1B17` (palette.salon.surface.ink.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#B8B0A2` (palette.salon.surface.ink.muted) | `#1D1B17` (palette.salon.surface.ink.bg) | 8.00:1 | 4.5:1 (text) | pass |
| Error text | `#FFB4A8` (palette.salon.surface.ink.error) | `#1D1B17` (palette.salon.surface.ink.bg) | 10.11:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#FFB4A8` (palette.salon.surface.ink.placeholder) | `#1D1B17` (palette.salon.surface.ink.bg) | 10.11:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#F2EEE6` (palette.salon.surface.ink.focus) | `#1D1B17` (palette.salon.surface.ink.bg) | 14.86:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#7A7366` (palette.salon.surface.ink.line) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.66:1 | 3:1 (ui) | pass |
| Error border | `#FF8F7E` (palette.salon.surface.ink.errorBorder) | `#1D1B17` (palette.salon.surface.ink.bg) | 7.76:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.03:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#F2EEE6` (palette.salon.surface.ink.text) | `#2E2C28` (composite) | 12.06:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#3A3630` (palette.salon.surface.ink.rule) | `#1D1B17` (palette.salon.surface.ink.bg) | 1.43:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#1D1B17` (palette.salon.surface.ink.bg) | 16.34:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#EE7A66` (accent.sindoor.ink.text) | `#1D1B17` (palette.salon.surface.ink.bg) | 6.23:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#EE7A66` (accent.sindoor.ink.text) | `#1D1B17` (palette.salon.surface.ink.bg) | 6.23:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.ink.onFill) | `#C93A2B` (accent.sindoor.ink.fill) | 5.09:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.ink.onFill) | `#D5422F` (accent.sindoor.ink.fillHover) | 4.52:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.ink.onFill) | `#C23426` (accent.sindoor.ink.fillActive) | 5.51:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#C93A2B` (accent.sindoor.ink.fill) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.38:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#D5422F` (accent.sindoor.ink.fillHover) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.81:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#C23426` (accent.sindoor.ink.fillActive) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.12:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#A9B6F5` (accent.neel.ink.text) | `#1D1B17` (palette.salon.surface.ink.bg) | 8.76:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#A9B6F5` (accent.neel.ink.text) | `#1D1B17` (palette.salon.surface.ink.bg) | 8.76:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.ink.onFill) | `#5266CD` (accent.neel.ink.fill) | 5.07:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.ink.onFill) | `#586CD2` (accent.neel.ink.fillHover) | 4.68:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.ink.onFill) | `#4D61C6` (accent.neel.ink.fillActive) | 5.47:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#5266CD` (accent.neel.ink.fill) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.39:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#586CD2` (accent.neel.ink.fillHover) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.68:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#4D61C6` (accent.neel.ink.fillActive) | `#1D1B17` (palette.salon.surface.ink.bg) | 3.14:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#B8B0A2` (color.disabled.text.ink) | `#2E2B25` (color.disabled.fill.ink) | 6.56:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#B8B0A2` (palette.salon.surface.ink.muted) | `#25231F` (composite) | 7.30:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#F2EEE6` (palette.salon.surface.ink.focus) | `#25231F` (composite) | 13.56:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#EE7A66` (accent.sindoor.ink.text) | `#25231F` (composite) | 5.69:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#A9B6F5` (accent.neel.ink.text) | `#25231F` (composite) | 7.99:1 | 4.5:1 (text) | pass |

#### salon.stone / surface.wall

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#1D1B17` (palette.salon.stone.surface.wall.text) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 14.41:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#57514A` (palette.salon.stone.surface.wall.muted) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 6.57:1 | 4.5:1 (text) | pass |
| Error text | `#8F1A12` (palette.salon.stone.surface.wall.error) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.57:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#A3241A` (palette.salon.stone.surface.wall.placeholder) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 6.23:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#1D1B17` (palette.salon.stone.surface.wall.focus) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 14.41:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#6E6656` (palette.salon.stone.surface.wall.line) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 4.76:1 | 3:1 (ui) | pass |
| Error border | `#8F1A12` (palette.salon.stone.surface.wall.errorBorder) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.57:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 4.76:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#1D1B17` (palette.salon.stone.surface.wall.text) | `#E0DFDB` (composite) | 12.84:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#D3D1CB` (palette.salon.stone.surface.wall.rule) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 1.28:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 1.13:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#A3241A` (accent.sindoor.light.text) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 6.23:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#A3241A` (accent.sindoor.light.text) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 6.23:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.light.onFill) | `#A3241A` (accent.sindoor.light.fill) | 7.43:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.light.onFill) | `#8A1E16` (accent.sindoor.light.fillHover) | 9.22:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.light.onFill) | `#741911` (accent.sindoor.light.fillActive) | 11.11:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#A3241A` (accent.sindoor.light.fill) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 6.23:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#8A1E16` (accent.sindoor.light.fillHover) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.73:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#741911` (accent.sindoor.light.fillActive) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 9.32:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#2E3F8F` (accent.neel.light.text) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.92:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#2E3F8F` (accent.neel.light.text) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.92:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.light.onFill) | `#2E3F8F` (accent.neel.light.fill) | 9.44:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.light.onFill) | `#24337A` (accent.neel.light.fillHover) | 11.48:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.light.onFill) | `#1C2966` (accent.neel.light.fillActive) | 13.48:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#2E3F8F` (accent.neel.light.fill) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 7.92:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#24337A` (accent.neel.light.fillHover) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 9.62:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#1C2966` (accent.neel.light.fillActive) | `#ECEBE7` (palette.salon.stone.surface.wall.bg) | 11.30:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#57514A` (color.disabled.text) | `#E0DACE` (color.disabled.fill) | 5.63:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#57514A` (palette.salon.stone.surface.wall.muted) | `#E4E3DF` (composite) | 6.09:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#1D1B17` (palette.salon.stone.surface.wall.focus) | `#E4E3DF` (composite) | 13.36:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#A3241A` (accent.sindoor.light.text) | `#E4E3DF` (composite) | 5.78:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#2E3F8F` (accent.neel.light.text) | `#E4E3DF` (composite) | 7.34:1 | 4.5:1 (text) | pass |

#### salon.stone / surface.smoke

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#1D1B17` (palette.salon.stone.surface.smoke.text) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 12.54:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#57514A` (palette.salon.stone.surface.smoke.muted) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 5.71:1 | 4.5:1 (text) | pass |
| Error text | `#8F1A12` (palette.salon.stone.surface.smoke.error) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.59:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#A3241A` (palette.salon.stone.surface.smoke.placeholder) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 5.42:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#1D1B17` (palette.salon.stone.surface.smoke.focus) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 12.54:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#6E6656` (palette.salon.stone.surface.smoke.line) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 4.14:1 | 3:1 (ui) | pass |
| Error border | `#8F1A12` (palette.salon.stone.surface.smoke.errorBorder) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.59:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 4.14:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#1D1B17` (palette.salon.stone.surface.smoke.text) | `#D2D0CB` (composite) | 11.20:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#D3D1CB` (palette.salon.stone.surface.smoke.rule) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 1.11:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 1.30:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#A3241A` (accent.sindoor.light.text) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 5.42:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#A3241A` (accent.sindoor.light.text) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 5.42:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.light.onFill) | `#A3241A` (accent.sindoor.light.fill) | 7.43:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.light.onFill) | `#8A1E16` (accent.sindoor.light.fillHover) | 9.22:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.light.onFill) | `#741911` (accent.sindoor.light.fillActive) | 11.11:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#A3241A` (accent.sindoor.light.fill) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 5.42:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#8A1E16` (accent.sindoor.light.fillHover) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.72:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#741911` (accent.sindoor.light.fillActive) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 8.10:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#2E3F8F` (accent.neel.light.text) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.89:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#2E3F8F` (accent.neel.light.text) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.89:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.light.onFill) | `#2E3F8F` (accent.neel.light.fill) | 9.44:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.light.onFill) | `#24337A` (accent.neel.light.fillHover) | 11.48:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.light.onFill) | `#1C2966` (accent.neel.light.fillActive) | 13.48:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#2E3F8F` (accent.neel.light.fill) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 6.89:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#24337A` (accent.neel.light.fillHover) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 8.37:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#1C2966` (accent.neel.light.fillActive) | `#DEDCD6` (palette.salon.stone.surface.smoke.bg) | 9.83:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#57514A` (color.disabled.text) | `#E0DACE` (color.disabled.fill) | 5.63:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#57514A` (palette.salon.stone.surface.smoke.muted) | `#D6D4CF` (composite) | 5.30:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#1D1B17` (palette.salon.stone.surface.smoke.focus) | `#D6D4CF` (composite) | 11.63:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#A3241A` (accent.sindoor.light.text) | `#D6D4CF` (composite) | 5.03:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#2E3F8F` (accent.neel.light.text) | `#D6D4CF` (composite) | 6.39:1 | 4.5:1 (text) | pass |

#### salon.stone / surface.ink

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body and heading text | `#F2EEE6` (palette.salon.stone.surface.ink.text) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Secondary text (labels, meta, credits, hints) | `#B8B0A2` (palette.salon.stone.surface.ink.muted) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 8.00:1 | 4.5:1 (text) | pass |
| Error text | `#FFB4A8` (palette.salon.stone.surface.ink.error) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 10.11:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label text and its 1 px border | `#FFB4A8` (palette.salon.stone.surface.ink.placeholder) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 10.11:1 | 4.5:1 (text) | pass |
| Focus ring (3 px, on a 2 px surface-colour offset gap) | `#F2EEE6` (palette.salon.stone.surface.ink.focus) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 14.86:1 | 3:1 (focus) | pass |
| UI boundary (input border, line-button border, channel-row border) | `#7A7366` (palette.salon.stone.surface.ink.line) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.66:1 | 3:1 (ui) | pass |
| Error border | `#FF8F7E` (palette.salon.stone.surface.ink.errorBorder) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 7.76:1 | 3:1 (ui) | pass |
| Input field (white fill) boundary vs surface: carried by the input border | `#6E6656` (component.input.border) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.03:1 | 3:1 (ui) | pass |
| Line-button text on hover tint (pointer only) | `#F2EEE6` (palette.salon.stone.surface.ink.text) | `#2E2C28` (composite) | 12.06:1 | 4.5:1 (text) | pass |
| Decorative hairline (never a control boundary) | `#3A3630` (palette.salon.stone.surface.ink.rule) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 1.43:1 | — | listed (decorative) |
| Paper mat vs surface (graphic; the print edge is carried by E1/print.rest) | `#FBF9F4` (color.paper) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 16.34:1 | — | listed (decorative) |
| [sindoor] Accent text (links, room numbers, "No.", active chip) | `#EE7A66` (accent.sindoor.ink.text) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 6.23:1 | 4.5:1 (text) | pass |
| [sindoor] Active chip underline (2 px) / accent rule vs surface | `#EE7A66` (accent.sindoor.ink.text) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 6.23:1 | 3:1 (ui) | pass |
| [sindoor] Button label on fill | `#FFFFFF` (accent.sindoor.ink.onFill) | `#C93A2B` (accent.sindoor.ink.fill) | 5.09:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, hover | `#FFFFFF` (accent.sindoor.ink.onFill) | `#D5422F` (accent.sindoor.ink.fillHover) | 4.52:1 | 4.5:1 (text) | pass |
| [sindoor] Button label on fill, active | `#FFFFFF` (accent.sindoor.ink.onFill) | `#C23426` (accent.sindoor.ink.fillActive) | 5.51:1 | 4.5:1 (text) | pass |
| [sindoor] Fill boundary vs surface (button, primary channel row) | `#C93A2B` (accent.sindoor.ink.fill) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.38:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, hover | `#D5422F` (accent.sindoor.ink.fillHover) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.81:1 | 3:1 (ui) | pass |
| [sindoor] Fill boundary vs surface, active | `#C23426` (accent.sindoor.ink.fillActive) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.12:1 | 3:1 (ui) | pass |
| [neel] Accent text (links, room numbers, "No.", active chip) | `#A9B6F5` (accent.neel.ink.text) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 8.76:1 | 4.5:1 (text) | pass |
| [neel] Active chip underline (2 px) / accent rule vs surface | `#A9B6F5` (accent.neel.ink.text) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 8.76:1 | 3:1 (ui) | pass |
| [neel] Button label on fill | `#FFFFFF` (accent.neel.ink.onFill) | `#5266CD` (accent.neel.ink.fill) | 5.07:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, hover | `#FFFFFF` (accent.neel.ink.onFill) | `#586CD2` (accent.neel.ink.fillHover) | 4.68:1 | 4.5:1 (text) | pass |
| [neel] Button label on fill, active | `#FFFFFF` (accent.neel.ink.onFill) | `#4D61C6` (accent.neel.ink.fillActive) | 5.47:1 | 4.5:1 (text) | pass |
| [neel] Fill boundary vs surface (button, primary channel row) | `#5266CD` (accent.neel.ink.fill) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.39:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, hover | `#586CD2` (accent.neel.ink.fillHover) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.68:1 | 3:1 (ui) | pass |
| [neel] Fill boundary vs surface, active | `#4D61C6` (accent.neel.ink.fillActive) | `#1D1B17` (palette.salon.stone.surface.ink.bg) | 3.14:1 | 3:1 (ui) | pass |
| Disabled control text on disabled fill (exempt; kept >= 4.5) | `#B8B0A2` (color.disabled.text.ink) | `#2E2B25` (color.disabled.fill.ink) | 6.56:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: secondary text | `#B8B0A2` (palette.salon.stone.surface.ink.muted) | `#25231F` (composite) | 7.30:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: focus ring | `#F2EEE6` (palette.salon.stone.surface.ink.focus) | `#25231F` (composite) | 13.56:1 | 3:1 (focus) | pass |
| grain subtle worst pixel: [sindoor] accent text | `#EE7A66` (accent.sindoor.ink.text) | `#25231F` (composite) | 5.69:1 | 4.5:1 (text) | pass |
| grain subtle worst pixel: [neel] accent text | `#A9B6F5` (accent.neel.ink.text) | `#25231F` (composite) | 7.99:1 | 4.5:1 (text) | pass |

#### Contact sheet and menu (paper)

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Sheet title (display serif) and menu links | `#1D1B17` (color.ink) | `#FBF9F4` (component.sheet.bg) | 16.34:1 | 4.5:1 (text) | pass |
| Secondary text (channel detail, notes, region) | `#57514A` (color.ink.muted) | `#FBF9F4` (component.sheet.bg) | 7.44:1 | 4.5:1 (text) | pass |
| Channel name on wall-tone row | `#1D1B17` (color.ink) | `#F2EEE6` (component.sheet.row) | 14.86:1 | 4.5:1 (text) | pass |
| Channel detail on wall-tone row | `#57514A` (color.ink.muted) | `#F2EEE6` (component.sheet.row) | 6.77:1 | 4.5:1 (text) | pass |
| Focus ring vs paper | `#1D1B17` (color.ink) | `#FBF9F4` (component.sheet.bg) | 16.34:1 | 3:1 (focus) | pass |
| Focus ring vs wall-tone row (ring drawn inside the sheet gutter) | `#1D1B17` (color.ink) | `#F2EEE6` (component.sheet.row) | 14.86:1 | 3:1 (focus) | pass |
| PLACEHOLDER label on paper | `#A3241A` (color.placeholder.light) | `#FBF9F4` (component.sheet.bg) | 7.07:1 | 4.5:1 (text) | pass |
| PLACEHOLDER label on wall-tone row | `#A3241A` (color.placeholder.light) | `#F2EEE6` (component.sheet.row) | 6.43:1 | 4.5:1 (text) | pass |
| Channel row vs sheet (row identified by its text; decorative) | `#F2EEE6` (component.sheet.row) | `#FBF9F4` (component.sheet.bg) | 1.10:1 | — | listed (decorative) |
| Menu hairline (decorative) | `#D6CFC0` (color.rule) | `#FBF9F4` (component.menu.bg) | 1.47:1 | — | listed (decorative) |
| [sindoor] Primary channel (WhatsApp) row vs paper | `#A3241A` (accent.sindoor.light.fill) | `#FBF9F4` (component.sheet.bg) | 7.07:1 | 3:1 (ui) | pass |
| [sindoor] Primary channel name and detail on fill | `#FFFFFF` (accent.sindoor.light.onFill) | `#A3241A` (accent.sindoor.light.fill) | 7.43:1 | 4.5:1 (text) | pass |
| [sindoor] Accent text on paper | `#A3241A` (accent.sindoor.light.text) | `#FBF9F4` (component.sheet.bg) | 7.07:1 | 4.5:1 (text) | pass |
| [neel] Primary channel (WhatsApp) row vs paper | `#2E3F8F` (accent.neel.light.fill) | `#FBF9F4` (component.sheet.bg) | 8.97:1 | 3:1 (ui) | pass |
| [neel] Primary channel name and detail on fill | `#FFFFFF` (accent.neel.light.onFill) | `#2E3F8F` (accent.neel.light.fill) | 9.44:1 | 4.5:1 (text) | pass |
| [neel] Accent text on paper | `#2E3F8F` (accent.neel.light.text) | `#FBF9F4` (component.sheet.bg) | 8.97:1 | 4.5:1 (text) | pass |

#### Viewer (ink)

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Caption text | `#F2EEE6` (component.viewer.text) | `#1D1B17` (component.viewer.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Counter and credit | `#B8B0A2` (component.viewer.muted) | `#1D1B17` (component.viewer.bg) | 8.00:1 | 4.5:1 (text) | pass |
| Control icons and Play/Pause label | `#F2EEE6` (component.viewer.text) | `#1D1B17` (component.viewer.bg) | 14.86:1 | 3:1 (ui) | pass |
| Focus ring | `#F2EEE6` (color.night.text) | `#1D1B17` (component.viewer.bg) | 14.86:1 | 3:1 (focus) | pass |
| PLACEHOLDER label | `#FFB4A8` (color.placeholder.ink) | `#1D1B17` (component.viewer.bg) | 10.11:1 | 4.5:1 (text) | pass |

#### Inputs (all surfaces)

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Input text on white | `#1D1B17` (component.input.text) | `#FFFFFF` (component.input.bg) | 17.19:1 | 4.5:1 (text) | pass |
| Hint/placeholder-free empty field: label sits outside; input border vs white | `#6E6656` (component.input.border) | `#FFFFFF` (component.input.bg) | 5.68:1 | 3:1 (ui) | pass |
| Error border vs white fill (light surfaces) | `#8F1A12` (color.error.light) | `#FFFFFF` (component.input.bg) | 9.03:1 | 3:1 (ui) | pass |
| Focus ring (ink) vs white fill | `#1D1B17` (color.ink) | `#FFFFFF` (component.input.bg) | 17.19:1 | 3:1 (focus) | pass |
| Checkbox tick (ink) on white | `#1D1B17` (color.ink) | `#FFFFFF` (component.input.bg) | 17.19:1 | 3:1 (ui) | pass |
| Input fill (white) vs surface.ink: the field boundary on the night band | `#FFFFFF` (component.input.bg) | `#1D1B17` (color.ink) | 17.19:1 | 3:1 (ui) | pass |
| Focus ring (light) vs surface.ink around a field | `#F2EEE6` (color.night.text) | `#1D1B17` (color.ink) | 14.86:1 | 3:1 (focus) | pass |
| Error border vs white fill on surface.ink (supplementary: the error is carried by "!" + text, and the field edge stays 17.19:1) | `#FF8F7E` (color.error.ink.border) | `#FFFFFF` (component.input.bg) | 2.21:1 | — | listed (decorative) |

#### Shell

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Skip link text | `#F2EEE6` (component.skip.text) | `#1D1B17` (component.skip.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Skip link focus ring (ink) on wall | `#1D1B17` (color.ink) | `#F2EEE6` (color.wall) | 14.86:1 | 3:1 (focus) | pass |
| Demo PLACEHOLDER banner text | `#F2EEE6` (component.banner.text) | `#1D1B17` (component.banner.bg) | 14.86:1 | 4.5:1 (text) | pass |
| Film Play pill label (paper) on ink pill | `#FBF9F4` (color.paper) | `#1D1B17` (color.ink) | 16.34:1 | 4.5:1 (text) | pass |
| Film Play pill (ink) vs poster: pill is opaque; boundary vs wall-side mat | `#1D1B17` (color.ink) | `#FBF9F4` (color.paper) | 16.34:1 | 3:1 (ui) | pass |

#### Channel-row icon boxes (ds-v1.1, DEF-S1-007-03)

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Icon glyph (ink) in its paper box, sheet and light bands | `#1D1B17` (color.ink) | `#FBF9F4` (component.row.iconBg) | 16.34:1 | 3:1 (ui) | pass |
| Icon glyph (night text) in its raised-ink box, contact band on ink | `#F2EEE6` (color.night.text) | `#2E2B25` (component.row.iconBg.ink) | 12.19:1 | 3:1 (ui) | pass |
| Raised-ink icon box vs surface.ink (decorative; the row text identifies the channel) | `#2E2B25` (component.row.iconBg.ink) | `#1D1B17` (color.ink) | 1.22:1 | — | listed (decorative) |
| [sindoor] Icon glyph (white) in the primary-row box (white 16 % over the light fill) | `#FFFFFF` (color.white) | `#B2473F` (composite) | 5.44:1 | 3:1 (ui) | pass |
| [neel] Icon glyph (white) in the primary-row box (white 16 % over the light fill) | `#FFFFFF` (color.white) | `#4F5EA1` (composite) | 6.10:1 | 3:1 (ui) | pass |

#### Matted print edges (graphic, from signature-spec §1.2; not SC 1.4.11 components)

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Mat vs wall, no shadow (DEF-S1-002-01 baseline) | `#FBF9F4` (color.paper) | `#F2EEE6` (color.wall) | 1.10:1 | — | listed (decorative) |
| Mat vs E1 band on wall (d 0-2 px, alpha 0.20) | `#FBF9F4` (color.paper) | `#C2BEB8` (composite) | 1.75:1 | — | listed (decorative) |
| Mat vs E1 band on smoke | `#FBF9F4` (color.paper) | `#B8B3AA` (composite) | 1.98:1 | — | listed (decorative) |
| Mat vs E1 band on stone wall | `#FBF9F4` (color.paper) | `#BDBCB9` (composite) | 1.81:1 | — | listed (decorative) |
| Mat vs E3 / print hairline (alpha 0.10, drawn 1 px outside the lamp-side edge over the wall) | `#FBF9F4` (color.paper) | `#DAD6CF` (composite) | 1.38:1 | — | listed (decorative) |
| Mat vs print hairline over smoke | `#FBF9F4` (color.paper) | `#CFCAC0` (composite) | 1.56:1 | — | listed (decorative) |
| Mat vs surface.ink | `#FBF9F4` (color.paper) | `#1D1B17` (color.ink) | 16.34:1 | — | listed (decorative) |
<!-- END:contrast -->

## 13. Token inventory (generated)
<!-- BEGIN:inventory -->
Generated from tokens.json (360 tokens). Every token path is listed with its type, value and purpose. Long values are truncated here; tokens.json is authoritative.

#### color

| Token | Type | Value | Purpose |
|---|---|---|---|
| `color.wall` | color | `#F2EEE6` | Warm gallery wall. surface.wall background in palette salon; header background. |
| `color.smoke` | color | `#E6E0D5` | Deeper warm wall (a second room). surface.smoke background in palette salon. |
| `color.stone.wall` | color | `#ECEBE7` | Cool gallery grey. surface.wall background in palette salon.stone. |
| `color.stone.smoke` | color | `#DEDCD6` | Deeper cool grey. surface.smoke background in palette salon.stone. |
| `color.paper` | color | `#FBF9F4` | Paper. The print mat (one flat colour at every tier, palette and surface), the contact sheet, the menu and the Next banner. Never themed: the E5 cap is computed on it. |
| `color.white` | color | `#FFFFFF` | Input fill and text on accent fills. |
| `color.ink` | color | `#1D1B17` | Ink. Text and focus ring on light surfaces; surface.ink background; viewer background. |
| `color.ink.muted` | color | `#57514A` | Secondary text on light surfaces: labels, meta, credits, hints. |
| `color.ink.raised` | color | `#2E2B25` | Raised ink tone for decorative boxes on surface.ink (channel icon boxes). Same value as disabled.fill.ink but a separate meaning (ds-v1.1, DEF-S1-007-03). |
| `color.night.text` | color | `#F2EEE6` | Text and focus ring on surface.ink (same value as color.wall). |
| `color.night.muted` | color | `#B8B0A2` | Secondary text on surface.ink. |
| `color.rule` | color | `#D6CFC0` | Decorative hairline on wall and paper. Never the only boundary of a control. |
| `color.rule.smoke` | color | `#CFC7B7` | Decorative hairline on surface.smoke (salon). |
| `color.rule.stone` | color | `#D3D1CB` | Decorative hairline in palette salon.stone. |
| `color.rule.ink` | color | `#3A3630` | Decorative hairline on surface.ink. |
| `color.line.strong` | color | `#6E6656` | UI boundary on light surfaces (input border, line-button border on smoke): >= 3:1 on every light surface and on white. |
| `color.line.ink` | color | `#7A7366` | UI boundary on surface.ink (channel-row border, line buttons, chip-bar edge): 3.66:1 against ink. Resolves DEF-S1-002-07 (was #4A463E at 1.83:1). |
| `color.sindoor` | color | `#A3241A` | Accent sindoor: action fill and accent text on light surfaces. |
| `color.sindoor.hover` | color | `#8A1E16` | Sindoor fill, hover (pointer devices only). |
| `color.sindoor.active` | color | `#741911` | Sindoor fill, active/pressed (80 ms tone change). |
| `color.sindoor.safelight` | color | `#C93A2B` | Sindoor lifted for fills on surface.ink ("safelight"): white text 5.09:1, 3.38:1 against ink. Resolves DEF-S1-002-07 (primary row was #A3241A at 2.31:1). |
| `color.sindoor.safelight.hover` | color | `#D5422F` | Safelight fill, hover on surface.ink (white text 4.52:1). |
| `color.sindoor.safelight.active` | color | `#C23426` | Safelight fill, active on surface.ink. |
| `color.sindoor.lamp` | color | `#EE7A66` | Sindoor accent text (links, room numbers, active chip) on surface.ink: 6.23:1. |
| `color.neel` | color | `#2E3F8F` | Accent neel (indigo): action fill and accent text on light surfaces. |
| `color.neel.hover` | color | `#24337A` | Neel fill, hover. |
| `color.neel.active` | color | `#1C2966` | Neel fill, active. |
| `color.neel.safelight` | color | `#5266CD` | Neel lifted for fills on surface.ink: white text 5.07:1, 3.39:1 against ink. |
| `color.neel.safelight.hover` | color | `#586CD2` | Neel safelight fill, hover. |
| `color.neel.safelight.active` | color | `#4D61C6` | Neel safelight fill, active. |
| `color.neel.lamp` | color | `#A9B6F5` | Neel accent text on surface.ink: 8.76:1. |
| `color.error.light` | color | `#8F1A12` | Error text and 2 px error border on light surfaces. Always with the "!" prefix and words; never colour alone. |
| `color.error.ink.text` | color | `#FFB4A8` | Error text on surface.ink. |
| `color.error.ink.border` | color | `#FF8F7E` | Error border on surface.ink. |
| `color.placeholder.light` | color | `#A3241A` | PLACEHOLDER label text and border on light surfaces. Fixed: does not follow the accent choice. |
| `color.placeholder.ink` | color | `#FFB4A8` | PLACEHOLDER label text and border on surface.ink and in the viewer. |
| `color.disabled.fill` | color | `#E0DACE` | Disabled control fill on light surfaces. |
| `color.disabled.text` | color | `#57514A` | Disabled control text (kept >= 4.5:1 although SC 1.4.3 exempts inactive controls). |
| `color.disabled.fill.ink` | color | `#2E2B25` | Disabled control fill on surface.ink. |
| `color.disabled.text.ink` | color | `#B8B0A2` | Disabled control text on surface.ink. |
| `color.hover.tint` | color | `rgba(29,27,23,0.06)` | Hover tint for line/text buttons and rows on light surfaces (pointer devices only). |
| `color.hover.tint.ink` | color | `rgba(242,238,230,0.08)` | Hover tint on surface.ink. |
| `color.scrim` | color | `rgba(10,10,10,0.55)` | Dialog backdrop (contact sheet, menu). |
| `color.img.wait` | color | `#D9D2C5` | Image-wait colour when a media item has no dominant_color (dominant_color is the default). |

#### palette

| Token | Type | Value | Purpose |
|---|---|---|---|
| `palette.salon.surface.wall.bg` | color | `{color.wall}` | surface.wall background. |
| `palette.salon.surface.wall.text` | color | `{color.ink}` | Body and heading text. |
| `palette.salon.surface.wall.muted` | color | `{color.ink.muted}` | Secondary text. |
| `palette.salon.surface.wall.rule` | color | `{color.rule}` | Decorative hairline. |
| `palette.salon.surface.wall.line` | color | `{color.line.strong}` | UI boundary >= 3:1. |
| `palette.salon.surface.wall.focus` | color | `{color.ink}` | Focus ring colour. |
| `palette.salon.surface.wall.error` | color | `{color.error.light}` | Error text. |
| `palette.salon.surface.wall.errorBorder` | color | `{color.error.light}` | Error border. |
| `palette.salon.surface.wall.placeholder` | color | `{color.placeholder.light}` | PLACEHOLDER label. |
| `palette.salon.surface.wall.tone` | string | `light` | Selects the accent set: light surfaces use accent.<name>.light. |
| `palette.salon.surface.smoke.bg` | color | `{color.smoke}` | surface.smoke background. |
| `palette.salon.surface.smoke.text` | color | `{color.ink}` | Body and heading text. |
| `palette.salon.surface.smoke.muted` | color | `{color.ink.muted}` | Secondary text. |
| `palette.salon.surface.smoke.rule` | color | `{color.rule.smoke}` | Decorative hairline. |
| `palette.salon.surface.smoke.line` | color | `{color.line.strong}` | UI boundary >= 3:1. |
| `palette.salon.surface.smoke.focus` | color | `{color.ink}` | Focus ring colour. |
| `palette.salon.surface.smoke.error` | color | `{color.error.light}` | Error text. |
| `palette.salon.surface.smoke.errorBorder` | color | `{color.error.light}` | Error border. |
| `palette.salon.surface.smoke.placeholder` | color | `{color.placeholder.light}` | PLACEHOLDER label. |
| `palette.salon.surface.smoke.tone` | string | `light` | Selects the accent set: light surfaces use accent.<name>.light. |
| `palette.salon.surface.ink.bg` | color | `{color.ink}` | surface.ink background (D2 film treatment mapped to D1 ink). |
| `palette.salon.surface.ink.text` | color | `{color.night.text}` | Body and heading text. |
| `palette.salon.surface.ink.muted` | color | `{color.night.muted}` | Secondary text. |
| `palette.salon.surface.ink.rule` | color | `{color.rule.ink}` | Decorative hairline. |
| `palette.salon.surface.ink.line` | color | `{color.line.ink}` | UI boundary >= 3:1 (channel rows, line buttons, chip-bar edge). |
| `palette.salon.surface.ink.focus` | color | `{color.night.text}` | Focus ring colour (light ring). |
| `palette.salon.surface.ink.error` | color | `{color.error.ink.text}` | Error text. |
| `palette.salon.surface.ink.errorBorder` | color | `{color.error.ink.border}` | Error border. |
| `palette.salon.surface.ink.placeholder` | color | `{color.placeholder.ink}` | PLACEHOLDER label. |
| `palette.salon.surface.ink.tone` | string | `ink` | Selects the accent set: surface.ink uses accent.<name>.ink. |
| `palette.salon.stone.surface.wall.bg` | color | `{color.stone.wall}` | surface.wall (stone) background. |
| `palette.salon.stone.surface.wall.text` | color | `{color.ink}` | Body and heading text. |
| `palette.salon.stone.surface.wall.muted` | color | `{color.ink.muted}` | Secondary text. |
| `palette.salon.stone.surface.wall.rule` | color | `{color.rule.stone}` | Decorative hairline. |
| `palette.salon.stone.surface.wall.line` | color | `{color.line.strong}` | UI boundary >= 3:1. |
| `palette.salon.stone.surface.wall.focus` | color | `{color.ink}` | Focus ring colour. |
| `palette.salon.stone.surface.wall.error` | color | `{color.error.light}` | Error text. |
| `palette.salon.stone.surface.wall.errorBorder` | color | `{color.error.light}` | Error border. |
| `palette.salon.stone.surface.wall.placeholder` | color | `{color.placeholder.light}` | PLACEHOLDER label. |
| `palette.salon.stone.surface.wall.tone` | string | `light` | Selects the accent set: light surfaces use accent.<name>.light. |
| `palette.salon.stone.surface.smoke.bg` | color | `{color.stone.smoke}` | surface.smoke (stone) background. |
| `palette.salon.stone.surface.smoke.text` | color | `{color.ink}` | Body and heading text. |
| `palette.salon.stone.surface.smoke.muted` | color | `{color.ink.muted}` | Secondary text. |
| `palette.salon.stone.surface.smoke.rule` | color | `{color.rule.stone}` | Decorative hairline. |
| `palette.salon.stone.surface.smoke.line` | color | `{color.line.strong}` | UI boundary >= 3:1. |
| `palette.salon.stone.surface.smoke.focus` | color | `{color.ink}` | Focus ring colour. |
| `palette.salon.stone.surface.smoke.error` | color | `{color.error.light}` | Error text. |
| `palette.salon.stone.surface.smoke.errorBorder` | color | `{color.error.light}` | Error border. |
| `palette.salon.stone.surface.smoke.placeholder` | color | `{color.placeholder.light}` | PLACEHOLDER label. |
| `palette.salon.stone.surface.smoke.tone` | string | `light` | Selects the accent set: light surfaces use accent.<name>.light. |
| `palette.salon.stone.surface.ink.bg` | color | `{color.ink}` | surface.ink background (D2 film treatment mapped to D1 ink). |
| `palette.salon.stone.surface.ink.text` | color | `{color.night.text}` | Body and heading text. |
| `palette.salon.stone.surface.ink.muted` | color | `{color.night.muted}` | Secondary text. |
| `palette.salon.stone.surface.ink.rule` | color | `{color.rule.ink}` | Decorative hairline. |
| `palette.salon.stone.surface.ink.line` | color | `{color.line.ink}` | UI boundary >= 3:1 (channel rows, line buttons, chip-bar edge). |
| `palette.salon.stone.surface.ink.focus` | color | `{color.night.text}` | Focus ring colour (light ring). |
| `palette.salon.stone.surface.ink.error` | color | `{color.error.ink.text}` | Error text. |
| `palette.salon.stone.surface.ink.errorBorder` | color | `{color.error.ink.border}` | Error border. |
| `palette.salon.stone.surface.ink.placeholder` | color | `{color.placeholder.ink}` | PLACEHOLDER label. |
| `palette.salon.stone.surface.ink.tone` | string | `ink` | Selects the accent set: surface.ink uses accent.<name>.ink. |

#### accent

| Token | Type | Value | Purpose |
|---|---|---|---|
| `accent.sindoor.light.fill` | color | `{color.sindoor}` | Action fill on light surfaces (Contact, primary buttons, primary channel row). |
| `accent.sindoor.light.fillHover` | color | `{color.sindoor.hover}` | Fill, hover. |
| `accent.sindoor.light.fillActive` | color | `{color.sindoor.active}` | Fill, active. |
| `accent.sindoor.light.onFill` | color | `{color.white}` | Text and icons on the fill. |
| `accent.sindoor.light.text` | color | `{color.sindoor}` | Accent text: links, room numbers, label "No.", active chip underline. |
| `accent.sindoor.ink.fill` | color | `{color.sindoor.safelight}` | Action fill on surface.ink. |
| `accent.sindoor.ink.fillHover` | color | `{color.sindoor.safelight.hover}` | Fill, hover. |
| `accent.sindoor.ink.fillActive` | color | `{color.sindoor.safelight.active}` | Fill, active. |
| `accent.sindoor.ink.onFill` | color | `{color.white}` | Text and icons on the fill. |
| `accent.sindoor.ink.text` | color | `{color.sindoor.lamp}` | Accent text on surface.ink. |
| `accent.neel.light.fill` | color | `{color.neel}` | Action fill on light surfaces (Contact, primary buttons, primary channel row). |
| `accent.neel.light.fillHover` | color | `{color.neel.hover}` | Fill, hover. |
| `accent.neel.light.fillActive` | color | `{color.neel.active}` | Fill, active. |
| `accent.neel.light.onFill` | color | `{color.white}` | Text and icons on the fill. |
| `accent.neel.light.text` | color | `{color.neel}` | Accent text: links, room numbers, label "No.", active chip underline. |
| `accent.neel.ink.fill` | color | `{color.neel.safelight}` | Action fill on surface.ink. |
| `accent.neel.ink.fillHover` | color | `{color.neel.safelight.hover}` | Fill, hover. |
| `accent.neel.ink.fillActive` | color | `{color.neel.safelight.active}` | Fill, active. |
| `accent.neel.ink.onFill` | color | `{color.white}` | Text and icons on the fill. |
| `accent.neel.ink.text` | color | `{color.neel.lamp}` | Accent text on surface.ink. |

#### component

| Token | Type | Value | Purpose |
|---|---|---|---|
| `component.sheet.bg` | color | `{color.paper}` | Contact sheet background. |
| `component.sheet.row` | color | `{color.wall}` | Channel row background in the sheet (the row text identifies it; row vs sheet 1.10:1 is decorative). |
| `component.menu.bg` | color | `{color.paper}` | Menu dialog background. |
| `component.mat.bg` | color | `{color.paper}` | Print mat: one flat colour, identical at every tier, palette and surface. Only E5 may darken it. |
| `component.viewer.bg` | color | `{color.ink}` | Viewer background. |
| `component.viewer.text` | color | `{color.night.text}` | Viewer caption and controls. |
| `component.viewer.muted` | color | `{color.night.muted}` | Viewer secondary text (credit, counter). |
| `component.input.bg` | color | `{color.white}` | Input fill on every surface. |
| `component.input.text` | color | `{color.ink}` | Input text. |
| `component.input.border` | color | `{color.line.strong}` | Input border (1.5 px), 5.68:1 on white. |
| `component.banner.bg` | color | `{color.ink}` | PLACEHOLDER demo banner background (demo builds only). |
| `component.banner.text` | color | `{color.night.text}` | PLACEHOLDER demo banner text. |
| `component.skip.bg` | color | `{color.ink}` | Skip link background. |
| `component.skip.text` | color | `{color.wall}` | Skip link text. |
| `component.row.iconBg` | color | `{color.paper}` | Channel-row icon box on light surfaces and the sheet (decorative; the row text identifies the channel). ds-v1.1. |
| `component.row.iconBg.primary` | color | `rgba(255,255,255,0.16)` | Icon box on the primary (accent-filled) channel row (decorative). ds-v1.1. |
| `component.row.iconBg.ink` | color | `{color.ink.raised}` | Icon box on channel rows on surface.ink: the contact band (decorative). Replaces the reuse of color.disabled.fill.ink (ds-v1.1, DEF-S1-007-03). |

#### font

| Token | Type | Value | Purpose |
|---|---|---|---|
| `font.family.display` | string | `"Instrument Serif", "Iowan Old Style", Georgia, serif` | Display: H1-H3, titles, room names, sheet title, channel names, menu links, wordmark monogram. |
| `font.family.text` | string | `"Instrument Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | Text and UI: body, labels, buttons, forms. |
| `font.file.serif400` | string | `instrument-serif-400.woff2` | Instrument Serif 400, latin subset. PRELOADED (the only preload). |
| `font.file.serif400italic` | string | `instrument-serif-400-italic.woff2` | Instrument Serif 400 italic, latin subset. Roman room numerals and testimonial quotes only. font-display: swap, not preloaded. |
| `font.file.sans` | string | `instrument-sans-var.woff2` | Instrument Sans variable (wght 400-700), latin subset. font-display: swap, not preloaded. |
| `font.budget.totalBytes` | number | `73252` | Measured woff2 total on the initial route (3 files) = 73.3 kB = 71.5 KiB; ADR-0014 limit 80 KB. |
| `font.budget.preloadBytes` | number | `21032` | Measured preload (Instrument Serif 400) = 21.0 kB = 20.5 KiB; ADR-0014 limit 30 KB. |
| `font.display` | string | `swap` | font-display for every face. |
| `font.weight.regular` | number | `400` | Text regular; all serif usage. |
| `font.weight.semibold` | number | `600` | Labels, buttons, field labels, wordmark sub-line. |
| `font.weight.bold` | number | `700` | PLACEHOLDER tag, error summary heading, submit label. |

#### type

| Token | Type | Value | Purpose |
|---|---|---|---|
| `type.display.xl` | typography | `{"fontFamily":"{font.family.display}","fontSize":"44px","lineHeight":1.02,"fontWeight":…` | H1: hero headline (T1 90), story title (T1 100). text-wrap: balance. |
| `type.display.l` | typography | `{"fontFamily":"{font.family.display}","fontSize":"38px","lineHeight":1.05,"fontWeight":…` | Section H2: room title (heading T1 80), contact band H2. |
| `type.display.m` | typography | `{"fontFamily":"{font.family.display}","fontSize":"28px","lineHeight":1.1,"fontWeight":400}` | Print and card title, story H2, Next title. |
| `type.display.s` | typography | `{"fontFamily":"{font.family.display}","fontSize":"24px","lineHeight":1.15,"fontWeight":…` | Room-list names, services H3, testimonial quote. |
| `type.sheet.title` | typography | `{"fontFamily":"{font.family.display}","fontSize":"30px","lineHeight":1.1,"fontWeight":400}` | Contact sheet title in the display serif (DEF-S1-002-03). |
| `type.channel.name` | typography | `{"fontFamily":"{font.family.display}","fontSize":"22px","lineHeight":1.2,"fontWeight":400}` | Channel names (WhatsApp, Call, Send an inquiry, Email) in the sheet, contact band and contact page, in the display serif (DEF-S1-002-03). |
| `type.menu.link` | typography | `{"fontFamily":"{font.family.display}","fontSize":"34px","lineHeight":1.1,"fontWeight":400}` | Menu dialog navigation links. |
| `type.numeral` | typography | `{"fontFamily":"{font.family.display}","fontSize":"22px","lineHeight":1,"fontWeight":400…` | Roman room numerals (italic file). |
| `type.wordmark.mono` | typography | `{"fontFamily":"{font.family.display}","fontSize":"30px","lineHeight":1,"fontWeight":400…` | Wordmark monogram "UB" (PLACEHOLDER wordmark). |
| `type.wordmark.sub` | typography | `{"fontFamily":"{font.family.text}","fontSize":"12px","lineHeight":1,"fontWeight":600,"l…` | Wordmark sub-line "PHOTOGRAPHY"; tracking 0.12em below 360 px. |
| `type.body.l` | typography | `{"fontFamily":"{font.family.text}","fontSize":"18px","lineHeight":1.5,"fontWeight":400}` | Lede, about, owner intro. |
| `type.body` | typography | `{"fontFamily":"{font.family.text}","fontSize":"17px","lineHeight":1.55,"fontWeight":400}` | Reading text. Never below 16 px. |
| `type.ui` | typography | `{"fontFamily":"{font.family.text}","fontSize":"16px","lineHeight":1.25,"fontWeight":600}` | Buttons, nav links, field labels. |
| `type.input` | typography | `{"fontFamily":"{font.family.text}","fontSize":"17px","lineHeight":1.4,"fontWeight":400}` | Input text (>= 16 px prevents iOS zoom on focus). |
| `type.label` | typography | `{"fontFamily":"{font.family.text}","fontSize":"14px","lineHeight":1.4,"fontWeight":600,…` | Wall label "No.", kicker, room number (room uses 0.16em), facts dt. |
| `type.error` | typography | `{"fontFamily":"{font.family.text}","fontSize":"16px","lineHeight":1.35,"fontWeight":600}` | Form field error message, after a "!" glyph, in --error (ds-v1.1, DEF-S1-007-03; replaces the untokenised 600 15). |
| `type.fine` | typography | `{"fontFamily":"{font.family.text}","fontSize":"14px","lineHeight":1.45,"fontWeight":400}` | Credits, hints, notes, channel detail line. Smallest reading size. |
| `type.chip` | typography | `{"fontFamily":"{font.family.text}","fontSize":"15px","lineHeight":1.2,"fontWeight":600}` | Chapter chip label; labels wider than size.chip.maxWidth wrap to 2 lines at 14 px / 1.2. |
| `type.tag` | typography | `{"fontFamily":"{font.family.text}","fontSize":"12px","lineHeight":1,"fontWeight":700,"l…` | PLACEHOLDER tag. Uppercase bold; the only text below 14 px. |
| `type.banner` | typography | `{"fontFamily":"{font.family.text}","fontSize":"13px","lineHeight":1.35,"fontWeight":600…` | Demo PLACEHOLDER banner (demo builds only). |

#### space

| Token | Type | Value | Purpose |
|---|---|---|---|
| `space.0` | dimension | `0px` | None. |
| `space.1` | dimension | `4px` | Hairline gaps, icon-label nudges. |
| `space.2` | dimension | `8px` | Rail gaps, chip gaps, pair gap, plate gap. |
| `space.3` | dimension | `12px` | Mat below 768, gutter at 390, label offset under a print. |
| `space.4` | dimension | `16px` | Field gap, sheet padding. |
| `space.5` | dimension | `20px` | Outer margin below 768. |
| `space.6` | dimension | `24px` | Gutter >= 1024, block spacing. |
| `space.7` | dimension | `32px` | Between a label and the next block. |
| `space.8` | dimension | `40px` | Margin 768-1023. |
| `space.9` | dimension | `48px` | Print-to-print at 390; margin >= 1024. |
| `space.10` | dimension | `64px` | Section gap below 1024. |
| `space.11` | dimension | `96px` | Section gap >= 1024. |
| `space.12` | dimension | `128px` | Hero breathing space >= 1440. |

#### layout

| Token | Type | Value | Purpose |
|---|---|---|---|
| `layout.margin.base` | dimension | `20px` | Outer margin below 768 px. |
| `layout.margin.md` | dimension | `40px` | Outer margin 768-1023. |
| `layout.margin.lg` | dimension | `48px` | Outer margin >= 1024. |
| `layout.gutter.base` | dimension | `12px` | Gutter below 768. |
| `layout.gutter.md` | dimension | `16px` | Gutter 768-1023. |
| `layout.gutter.lg` | dimension | `24px` | Gutter >= 1024. |
| `layout.columns.base` | number | `4` | Columns below 768. |
| `layout.columns.md` | number | `8` | Columns 768-1023. |
| `layout.columns.lg` | number | `12` | Columns >= 1024. |
| `layout.container.max` | dimension | `1344px` | Content track max width (1440 - 2 x 48); margins grow beyond it at 1920. |
| `layout.stage.maxW` | dimension | `1200px` | Easel stage width cap >= 1024 (signature-spec §1.1). |
| `layout.measure.text` | string | `64ch` | Maximum line length for reading text. |
| `layout.section.gap.base` | dimension | `{space.10}` | Vertical gap between sections below 1024 (64 px). |
| `layout.section.gap.lg` | dimension | `{space.11}` | Vertical gap between sections >= 1024 (96 px). |
| `layout.header.height.base` | dimension | `56px` | Header height below 1024. |
| `layout.header.height.lg` | dimension | `72px` | Header height >= 1024. |
| `layout.chapterBar.height` | dimension | `54px` | Chapter chip bar height, reserved (CLS 0) = chip 44 + 2 x paddingBlock 5 (ds-v1.1, DEF-S1-007-01; was 48). |
| `layout.chapterBar.paddingBlock` | dimension | `5px` | Block padding of the chip scroller = focus ring 3 + offset 2, so overflow-x:auto never clips the ring (ds-v1.1, DEF-S1-007-01). |
| `layout.scrollPadding.base` | dimension | `72px` | html scroll-padding-top below 1024 = header 56 + 16. |
| `layout.scrollPadding.lg` | dimension | `88px` | html scroll-padding-top >= 1024 = header 72 + 16. |
| `layout.scrollPadding.chapters.base` | dimension | `126px` | Where a chapter heading lands below 1024 after a chip jump: header 56 + chip bar 54 + 16 (SC 2.4.11; ds-v1.1, was 120). Not set on the heading itself (ds-v1.4, CR-2): the heading takes scroll-margin-top = layout.chapterBar.height (54), which the browser adds to the root scroll-padding-top layout.scrollPadding.base (72), so 72 + 54 = 126. |
| `layout.scrollPadding.chapters.lg` | dimension | `142px` | Where a chapter heading lands >= 1024 after a chip jump: header 72 + chip bar 54 + 16 (ds-v1.1, was 136). Not set on the heading itself (ds-v1.4, CR-2): the heading takes scroll-margin-top = layout.chapterBar.height (54), added to the root scroll-padding-top layout.scrollPadding.lg (88), so 88 + 54 = 142. |
| `layout.sheet.maxHeight` | string | `min(92svh, 640px)` | Contact sheet max height below 768. |
| `layout.sheet.width.md` | dimension | `420px` | Contact sheet as a right panel from 768. |

#### size

| Token | Type | Value | Purpose |
|---|---|---|---|
| `size.target.min` | dimension | `44px` | Minimum designed target for every control. |
| `size.target.floor` | dimension | `24px` | Absolute floor (WCAG 2.5.8); nothing in this system is designed at the floor. |
| `size.icon.s` | dimension | `20px` | Inline icons (Contact glyph, chevrons). |
| `size.icon.m` | dimension | `22px` | Channel and close icons. |
| `size.icon.l` | dimension | `24px` | Menu icon. |
| `size.button.height` | dimension | `48px` | Line, text and primary buttons. |
| `size.button.height.header` | dimension | `44px` | Header Contact button. |
| `size.submit.height` | dimension | `52px` | Form submit. |
| `size.input.height` | dimension | `48px` | Inputs and select. |
| `size.textarea.minHeight` | dimension | `120px` | Message field. |
| `size.channel.row` | dimension | `64px` | Channel row min height. |
| `size.menu.row` | dimension | `56px` | Menu link row. |
| `size.room.row` | dimension | `96px` | Collections room-list row. |
| `size.rail.height` | dimension | `44px` | Easel rail controls (PC-4). |
| `size.rail.fullFrame.width` | dimension | `104px` | Full frame button width (PC-5). |
| `size.rail.counter.minWidth` | dimension | `64px` | Counter "n of m" min width (PC-4). |
| `size.chip.height` | dimension | `44px` | Chapter chip target height. |
| `size.chip.maxWidth` | dimension | `240px` | Chapter chip max width; longer labels wrap to 2 lines. |
| `size.chip.gap` | dimension | `8px` | Gap between chapter chips (ds-v1.1, DEF-S1-007-01; was 4). Meets the >= 8 px target-spacing rule; a focused chip ring (5 px outside) stays 3 px clear of the neighbour. |
| `size.thumb.room` | string | `64px x 80px` | Room-list thumbnail (4:5). |
| `size.thumb.next` | string | `96px x 120px` | Next-story thumbnail below 1024. |
| `size.thumb.index` | string | `64px x 80px` | Index-row thumbnail (list layout). |
| `size.viewer.toolbar` | dimension | `56px` | Viewer top toolbar height. |
| `size.viewer.nav` | dimension | `56px` | Viewer Prev/Next targets. |

#### border

| Token | Type | Value | Purpose |
|---|---|---|---|
| `border.hairline` | dimension | `1px` | Decorative rules, tag border. |
| `border.control` | dimension | `1.5px` | Line buttons, inputs. |
| `border.error` | dimension | `2px` | Error field border, error summary. |
| `border.focus.width` | dimension | `3px` | Focus ring width. |
| `border.focus.offset` | dimension | `2px` | Focus ring offset (the gap shows the surface colour). |
| `border.chip.active` | dimension | `2px` | Active chapter chip underline. |

#### radius

| Token | Type | Value | Purpose |
|---|---|---|---|
| `radius.none` | dimension | `0px` | Default for everything: prints, mats, buttons, inputs, sheet, tiles. |
| `radius.focus` | dimension | `2px` | Focus outline corner. |
| `radius.pill` | dimension | `999px` | Film Play pill only (approved D1 pattern). |
| `radius.grab` | dimension | `2px` | Sheet grab bar. |

#### z

| Token | Type | Value | Purpose |
|---|---|---|---|
| `z.base` | number | `0` | Page flow. |
| `z.raised` | number | `1` | Print shadow pseudo-element. |
| `z.stage` | number | `2` | Easel canvas inside the stage stacking context (never above the rail). |
| `z.chapterBar` | number | `30` | Sticky chapter chip bar, below the header. |
| `z.header` | number | `40` | Sticky header. |
| `z.skip` | number | `100` | Skip link when focused. |
| `z.topLayer` | string | `top-layer` | Contact sheet, menu and viewer are native <dialog> showModal(): browser top layer, no z-index. |

#### breakpoint

| Token | Type | Value | Purpose |
|---|---|---|---|
| `breakpoint.xs` | dimension | `320px` | Smallest supported width (verify). |
| `breakpoint.sm` | dimension | `360px` | Query: below 360 the wordmark tightens and the Contact icon hides. |
| `breakpoint.base` | dimension | `375px` | Verify width. |
| `breakpoint.primary` | dimension | `390px` | Primary design viewport (UD-001). Designs start here. |
| `breakpoint.phone.l` | dimension | `414px` | Verify width. |
| `breakpoint.md` | dimension | `768px` | Query: tablet (8 columns, 40 margin, 16 mat, sheet becomes a right panel). |
| `breakpoint.lg` | dimension | `1024px` | Query: desktop (12 columns, 72 header, inline nav, 18 mat). |
| `breakpoint.xl` | dimension | `1440px` | Query: display.xl 84 px; reference desktop. |
| `breakpoint.xxl` | dimension | `1920px` | Verify width; container capped at 1344 px. |

#### image

| Token | Type | Value | Purpose |
|---|---|---|---|
| `image.mat.base` | dimension | `12px` | Mat below 768 (Easel m). |
| `image.mat.md` | dimension | `16px` | Mat 768-1023. |
| `image.mat.lg` | dimension | `18px` | Mat >= 1024. |
| `image.mat.pair` | dimension | `8px` | Mat for pair/triptych prints and two-up cards. |
| `image.aspect.hero.base` | string | `4/5` | Hero and Easel photo below 1024 (art-directed crop, focal point). |
| `image.aspect.hero.lg` | string | `3/2` | Hero whole frame >= 1024. |
| `image.aspect.print` | string | `4/5` | Featured prints, project cards. |
| `image.aspect.wide` | string | `intrinsic` | Landscape story frames keep their whole frame; never cropped to fill. |
| `image.aspect.film` | string | `16/9` | Film poster. |
| `image.aspect.plate` | string | `4/5` | Gallery tile (uniform, filmstrip). |
| `image.wait.source` | string | `dominant_color` | Every image sits on its dominant_color (fallback color.img.wait) until decoded; explicit width and height always. |

#### elevation

| Token | Type | Value | Purpose |
|---|---|---|---|
| `elevation.easel.e1` | shadow | `3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` | E1 Easel cast shadow on the wall below the stage (390 default) on .easel. Static at every tier, never animated, never drawn by the canvas. 1.75:1 against the mat over d 0-2 px; gone by 8 px (clears the rail). |
| `elevation.easel.e1.lgReference` | shadow | `8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)` | E1 reference >= 1024 at the signature-spec v4 §1.2 desktop geometry (1440 x 900: stage W 891, H 606, u 8): bottom and right edges, o_y 5.72, o_x 8.41, sigma 2.14 (blur 4.28). ds-v1.3 (S2-022, DEF-S2-020-05): was 11.3px 7.5px 4.2px for W 1200 x H 800, a geometry that never renders. Reference only: the controller computes E1 per geometry, o = 1.5 x edge / 159, blur 0.535u. |
| `elevation.easel.e2` | shadow | `none` | E2 contact line: off (recommended; E1 carries the bottom edge). Optional value 0 1px 0 0 rgba(0,0,0,.14). |
| `elevation.easel.e3` | shadow | `0 -1px 0 0 rgba(0,0,0,.10)` | E3 frame-edge hairline on the lamp-side top edge, drawn 1 px above the stage over the wall: alpha 0.10, 1.38:1 against the mat (recomputed; signature-spec quotes 1.34:1). The top edge carries no shadow. |
| `elevation.easel.e4.top` | string | `linear-gradient(to bottom, rgba(0,0,0,0.1988) -2.175px, rgba(0,0,0,0.1866) -0.025px, rg…` | E4 top blade edge strip on the photo (16 px tall, clipped to the photo-window width): 0.20*Phi((3.20 - d)/2.15); alpha at the edge 0.186, extent 7.4 px. Stop positions from the photo edge (negative = under the blade). |
| `elevation.easel.e4.left` | string | `linear-gradient(to right, rgba(0,0,0,0.1988) -1.375px, rgba(0,0,0,0.1866) -0.305px, rgb…` | E4 left blade edge strip on the photo (clipped to the photo-window height): 0.20*Phi((1.30 - d)/1.07); alpha at the edge 0.178, extent 3.4 px. |
| `elevation.easel.e4.bottom` | string | `none` | E4 bottom: cast away from the photo (under the blade). Chamfer line only. |
| `elevation.easel.e4.right` | string | `none` | E4 right: cast away from the photo. Chamfer line only. |
| `elevation.easel.e4c` | string | `linear-gradient(to bottom, rgba(0,0,0,0.1988) -1.085px, rgba(0,0,0,0.1866) -0.015px, rg…` | E4c cross-shadow on the left and right blade tops at the two top corners, under the top blade edge: 0.20*Phi((1.59 - d)/1.07) at 390 (this value), strip = side mat x ceil(o + 2.5 sigma + 0.5) = 12 x 5 px. At >= 1024 (1440 x 900 reference) o 2.02, sigma 2.14, strip 18 x 8 px ($extensions.ub.lg). Always drawn together with the top blade's chamfer line over the same span: omit both or neither (signature-spec v4 §1.2). ds-v1.3 (S2-022, DEF-S2-020-05): strip was a fixed 12 x 6 px. |
| `elevation.easel.e5` | string | `linear-gradient(to bottom right, rgba(0,0,0,0), rgba(0,0,0,0.0235))` | E5 lamp gradient on the blade tops (the mat): darkening only, top-left to bottom-right, alpha 0 -> 6/255. Delta L <= 0.050 on #FBF9F4. Recompute if color.paper changes. |
| `elevation.easel.chamfer` | object | `{"390":{"top":{"from":0.05,"to":0.056},"left":{"from":0.046,"to":0.055},"bottom":{"from…` | Chamfer lines (the blades' inner bevels) at rest, every tier including Tier 4: black alpha = 1 - (0.92 + 0.08 N.L), linear along each line (top and bottom left -> right, left and right top -> bottom). Mean width 1.5 px: weight 1 for the first 1.0 px from the blade's inner edge, linear to 0 at 2.0 px. Static values published by signature-spec v4 §1.2: 390 (W 390, 4:5, u 4) and 1440 (1440 x 900, W 891, 3:2, u 8). Other geometries are computed by the shared rest function (signature-spec §3.5). The top line runs the full stage width, across the E4c corners. ds-v1.3 (S2-022, DEF-S2-020-05): was the factor only, 'no static default is published'. |
| `elevation.print.rest` | shadow | `-1px 0 0 0 rgba(0,0,0,.10), 0 -1px 0 0 rgba(0,0,0,.10), 3.7px 4.6px 2.1px 0 rgba(0,0,0,…` | Matted print at rest below 1024 (featured and story prints, project cards, film poster): E3-style hairlines on the lamp-side top and left edges plus the E1 lamp shadow down-right. One lamp for the whole site. Derivation: the Easel lamp model applied to the print as its own stage (signature-spec §3.3): lamp at (-0.5W, -0.5H), z 160u, h_e 1u, so o_x = 1.5W/159 = W/106, o_y = H/106, blur = 2 x 0.266 x (160u/159) = 0.535u. At the 390 stage (W 390, H 482, u 4) that is 3.7 / 4.6 / 2.1, used as one constant for every print up to 600 px wide. |
| `elevation.print.rest.lg` | shadow | `-1px 0 0 0 rgba(0,0,0,.10), 0 -1px 0 0 rgba(0,0,0,.10), 6px 6px 3px 0 rgba(0,0,0,.20)` | Matted print at rest >= 1024 when the print is wider than 600 px (longer lamp throw). Derivation (ds-v1.1, DEF-S1-007-03): same formula as print.rest for a representative 636 x 636 px print: o_x = o_y = 636/106 = 6.0, u = clamp(636/97.5, 4, 8) = 6.5, blur = 0.535u = 3.5, rounded down to 3 so the edge stays crisp. One constant for prints 600-900 px wide; the hero (W up to 1200) uses print.hero.lg = the Easel lgReference. |
| `elevation.print.hero` | shadow | `-1px 0 0 0 rgba(0,0,0,.10), 0 -1px 0 0 rgba(0,0,0,.10), 3.7px 4.6px 2.1px 0 rgba(0,0,0,…` | hero.cinematic print shadow (variants.md §2), below 1024. Same lamp as E1 but a separate token: entrance.hang may fade it 0 -> 1 on a ::after layer (opacity only). Supplies the DEF-S1-002-01 values: the 390 hero mat reads by its E1 band (1.75:1) and the top hairline. |
| `elevation.print.hero.lg` | shadow | `-1px 0 0 0 rgba(0,0,0,.10), 0 -1px 0 0 rgba(0,0,0,.10), 8.41px 5.72px 4.28px 0 rgba(0,0…` | hero.cinematic print shadow >= 1024: the lamp-side hairlines plus the Easel E1 lgReference (signature-spec v4 §1.2, 1440 x 900). ds-v1.3 (S2-022, DEF-S2-020-05): was 11.3px 7.5px 4.2px (W 1200 x H 800, never rendered); the framed hero mat at 1440 x 900 measures 927 x 630, whose lamp formula (W/106, H/106, 0.535u) gives 8.75 / 5.94 / 4.28, within 0.4 px of this value. |
| `elevation.none` | shadow | `none` | No elevation: sheet, menu, chips, buttons, tiles. Separation comes from scrims, tone and rules. |

#### theme

| Token | Type | Value | Purpose |
|---|---|---|---|
| `theme.surface.options` | enum | `["surface.wall","surface.smoke","surface.ink"]` | Final section theme values (closed enum). Default surface.wall. |
| `theme.surface.upcast` | map | `{"surface.paper":"surface.wall","surface.smoke":"surface.smoke","surface.ink":"surface.…` | Provisional (content-model §4.2) -> final. Any other value fails validation (closed enum). |
| `theme.palette.options` | enum | `["salon","salon.stone"]` | site_settings.theme.palette (<= 3). Default salon. |
| `theme.accent.options` | enum | `["sindoor","neel"]` | site_settings.theme.accent. Default sindoor. |
| `theme.grain.options` | enum | `["off","subtle"]` | site_settings.theme.grain. Default off. |
| `theme.grain.subtle.alpha` | number | `0.035` | Max per-pixel alpha of the static grain tile (black and white noise) over surface backgrounds. Never on photos, mats, the Easel stage, sheet, menu, inputs or buttons. Never animated. |
| `theme.grain.subtle.tile` | string | `grain-96.webp` | 96 x 96 px greyscale-alpha noise tile, <= 3 KB, developer-committed asset (S2-003). |

#### motion

| Token | Type | Value | Purpose |
|---|---|---|---|
| `motion.ease.blade.close` | cubicBezier | `[0.5,0,0.2,1]` | Easel close: mechanical push, lands softly at the centre-line. |
| `motion.ease.blade.slot` | cubicBezier | `[0.2,0,0,1]` | Easel slot beat: quick part, hard deceleration into the dwell. |
| `motion.ease.blade.open` | cubicBezier | `[0.16,0.84,0.28,1]` | Easel open (beat 2): long deceleration, no overshoot. |
| `motion.ease.exposure` | cubicBezier | `[0.12,0.6,0.24,1]` | Falloff decay and reveal.exposure: builds fast, long tail. |
| `motion.ease.fade` | cubicBezier | `[0.25,0.1,0.25,1]` | Opacity changes, captions, view transitions. |
| `motion.ease.rise` | cubicBezier | `[0.2,0.7,0.2,1]` | Translate reveals of 12 px or less. |
| `motion.ease.sheet.in` | cubicBezier | `[0.2,0.8,0.2,1]` | Contact sheet and menu entrance. |
| `motion.ease.sheet.out` | cubicBezier | `[0.4,0,1,1]` | Contact sheet and menu exit. |
| `motion.ease.linear` | cubicBezier | `[0,0,1,1]` | drift.depth progress mapping only. |
| `motion.retarget.hermite` | string | `cubic-hermite:(p0,v0)->(1,0) over D` | JS only. Velocity-matched completion and retargets at T1/T2; no CSS custom property. |
| `motion.dur.instant` | duration | `80ms` | Press feedback (background tone), pressed state. |
| `motion.dur.ack` | duration | `0ms` | Next frame: counter "n of m", aria-pressed. No transition. |
| `motion.easel.slot` | duration | `72ms` | Easel slot beat. |
| `motion.easel.slot.dwell` | durationByTier | `{"t1":"48ms","t2":"48ms","t3":"0ms"}` | Slot dwell: 48 ms at T1/T2, 0 at T3 (DEF-S1-003-19 legibility). |
| `motion.easel.hold.closed` | duration | `40ms` | Closed hold under full cover (the swap frame). Requests retarget here. |
| `motion.easel.ramp.in` | duration | `80ms` | Rim and grain 0 -> 1 at the start of a cycle, linear. |
| `motion.easel.converge` | duration | `120ms` | Rim and grain -> 0; each edge shadow reaches rest with its geometry. |
| `motion.dur.quick.caption` | duration | `150ms` | Caption out/in around a cycle; LQIP -> photo fade. |
| `motion.easel.complete` | duration | `220ms` | Completion of an interrupted reveal; never reverses the aperture. |
| `motion.dur.view` | duration | `200ms` | Route cross-fade. |
| `motion.easel.close` | duration | `240ms` | Easel close: upper pair 0-200 ms, lower pair 40-240 ms. |
| `motion.dur.sheet` | durationInOut | `{"in":"240ms","out":"200ms"}` | Contact sheet and menu: 240 ms in, 200 ms out. |
| `motion.dur.reveal` | duration | `360ms` | reveal.fade and reveal.stagger items. |
| `motion.easel.open` | duration | `368ms` | Open (beat 2) after the dwell: lower pair 0-328 ms, upper pair 40-368 ms. |
| `motion.easel.falloff` | duration | `420ms` | Falloff decay, measured from closed. |
| `motion.dur.reveal.exposure` | duration | `600ms` | reveal.exposure (cinematic, non-blocking entry reveals only). |
| `motion.easel.cycle` | durationByTier | `{"t1":"768ms","t2":"768ms","t3":"720ms"}` | Derived, not settable: close 240 + hold 40 + slot 72 + dwell 48/0 + open 368. |
| `motion.easel.stagger.pair` | duration | `40ms` | Upper pair leads on close; lower pair leads on open. |
| `motion.easel.hold.burst` | duration | `333ms` | Stay at aperture 0 while requests arrive < 333 ms apart during covering. |
| `motion.easel.hold.decode` | duration | `800ms` | Maximum closed hold for a pending decode, then LQIP. |
| `motion.easel.slot.width` | string | `12% of W` | Slot width, centred. |
| `motion.easel.slot.height` | string | `40% of photo-window height` | Slot height, centred. |
| `motion.easel.overlap` | dimension | `2px` | Blade overlap at the centre-line when closed. |
| `motion.easel.unit` | string | `clamp(W / 97.5, 4px, 8px)` | Blade unit u. Upper blade height 2u, lower 1u. |
| `motion.easel.lamp` | object | `{"xOfW":-0.5,"yOfH":-0.5,"zU":160,"rU":160}` | One lamp, up-left outside the stage, for rest, motion, slot, E1 and falloff. |
| `motion.easel.shadow.sigmaRatio` | number | `0.266` | Gaussian edge: sigma = 0.266 x penumbra width (GLSL and CSS rest strips). |
| `motion.easel.easelHeight` | string | `1u` | Easel base height h_e; drives E1. |
| `motion.easel.alpha.falloff` | number | `0.0392` | Falloff alpha cap: <= 10/255 after dither (compositing space). |
| `motion.easel.alpha.shadow` | number | `0.2` | One shadow strength for E1, E4, E4c and motion. S1-006 may tune 0.18-0.24 as one value. |
| `motion.easel.alpha.gradient` | number | `0.0235` | E5 lamp gradient cap: <= 6/255 on the paper mat. |
| `motion.easel.rim` | object | `{"exponent":32,"maxOutput":"#FFFFFF"}` | T1 only: Blinn-Phong rim on lamp-facing chamfers. |
| `motion.easel.grain` | object | `{"amplitudePct":1.5,"scope":"moving blades only"}` | T1 only: +/-1.5% encoded grain on moving blades; never at rest. |
| `motion.easel.rest.edge` | reference | `{elevation.easel.*}` | Rest-state edges E1-E5 and E4c. 390 defaults are published in elevation.easel.*; the controller recomputes them at runtime. |
| `motion.flash.window.maxStarts` | number | `2` | Sliding window: an event may start at t only if fewer than 2 recorded events lie in (t − `flash.window.ms`, t]. Wall clock, never paused (spec §5.2). **Easel (Tiers 1–3):** the events are cycle starts. **Easel Tier 4 (v4.1 wording, S2-023):** each swap is a **counted** flash event too (spec §6.3 "Tier 4 swap" row), paced by `t4.swap.minSpacingMs` rather than by this 2-start window, so ≤ 3 swaps start in any half-open 1000 ms window (spec §5.2). **Viewer (v4 wording, DA-4):** it covers **every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier** (`portfolio.md` §0.5 at 67ddcb4), and the viewer records **completion times** (the frame a fade finishes, or the frame of an instant cut or close), which can only make the window stricter |
| `motion.flash.window.ms` | duration | `1000ms` | Sliding-window length on the wall clock (never paused). |
| `motion.t4.swap.minSpacingMs` | duration | `334ms` | Tier 4 minimum spacing between swaps, measured between the frame timestamps that apply swaps (<= 3 swaps start in any half-open 1000 ms window). ds-v1.2: republished from motion-tokens.md v4 at a6ae2b2 (was 250ms; DEF-S2-018-03, ADR-0017 PN-2). |
| `motion.gesture.edge` | dimension | `20px` | Swipe must start more than 20 px from both viewport edges. |
| `motion.gesture.commit` | dimension | `32px` | Swipe commits at \|dx\| >= 32 px. |
| `motion.gesture.ratio` | number | `1.5` | Swipe commits only if \|dx\| >= 1.5 x \|dy\|. |
| `motion.gesture.time` | duration | `500ms` | Swipe commits only within 500 ms of pointerdown. |
| `motion.gesture.abort.dy` | dimension | `24px` | Swipe aborts if \|dy\| > 24 px before the commit. |
| `motion.trigger.reveal.threshold` | number | `0.2` | IntersectionObserver threshold for reveal.* (once). |
| `motion.trigger.reveal.rootMargin` | string | `0px 0px -8% 0px` | IntersectionObserver rootMargin for reveal.*. |
| `motion.stagger.reveal.max` | number | `6` | At most 6 staggered items in reveal.stagger; later items join the last slot. |
| `motion.stagger.hang.max` | number | `3` | At most 3 staggered items in entrance.hang. |
| `motion.slideshow.interval` | duration | `5s` | Slideshow advance interval after the visitor presses Play (S2-015 may set 4-8 s). Never autoplay. |
| `motion.viewer.slide` | duration | `200ms` | Viewer slide cross-fade (manual or slideshow); instant at T4. |
| `motion.viewer.open` | duration | `240ms` | Viewer layer opacity on open from a plate; no FLIP over the photo. |
| `motion.sheet.translate` | string | `translateY(100%) -> 0` | Contact sheet / menu: 240 ms translateY from 100 % to 0 with ease.sheet.in; scrim opacity 200 ms. |
| `motion.sheet.reduced` | string | `opacity <= 150ms or none` | Contact sheet / menu at T4 or reduced motion. |
| `motion.variant.revealStagger.step` | durationByTier | `{"t1":"60ms","t2":"60ms","t3":"40ms"}` | reveal.stagger step: 60 ms at T1-2, 40 ms at T3 (max 4 staggered at T3). |
| `motion.variant.revealStagger.rise` | dimension | `12px` | reveal.stagger translateY at T1-2 (opacity only at T3). |
| `motion.variant.revealExposure.labelDelay` | duration | `120ms` | reveal.exposure: wall label follows the photo 120 ms later (T1-2). |
| `motion.variant.driftDepth.range` | object | `{"below1024":"8px","from1024":"16px"}` | drift.depth translate +8 to -8 px at 390, +16 to -16 at >= 1024. |
| `motion.variant.entranceHang.shadowFade` | duration | `480ms` | entrance.hang fades elevation.print.hero 0 -> 1 with ease.exposure (T1-2). |
| `motion.variant.entranceHang.stagger` | duration | `80ms` | entrance.hang label/H1/CTA stagger (max 3), each 360 ms ease.rise. |
| `motion.variant.options` | enum | `["none","reveal.fade","reveal.exposure","reveal.stagger","drift.depth","entrance.hang",…` | Final motion variant names (variants.md §1). Upcaster: transition.shutter -> entrance.hang; concept.s1 -> easel. |
<!-- END:inventory -->

## 14. Changes from the D1 working names (D1 README §2–§4 → ds-v1)
| D1 working name / value | ds-v1 token | Change |
|---|---|---|
| `surface.wall` `#F2EEE6` | `color.wall` → `palette.salon.surface.wall.bg` | name kept as the theme value |
| `surface.paper` `#FBF9F4` | `color.paper`, `component.mat.bg`, `component.sheet.bg`, `component.menu.bg` | not a theme option (see 3.1) |
| `ink`, `ink.muted` | `color.ink`, `color.ink.muted` | same values |
| `accent.sindoor` `#A3241A` | `color.sindoor` → `accent.sindoor.light.fill` / `.text` | same value; hover `#8A1E16` and active `#741911` added |
| `night.text` / `night.muted` | `color.night.text` / `color.night.muted` → `surface.ink` roles | same values; the night band is now the `surface.ink` theme |
| `rule` `#D6CFC0` | `color.rule` | same value; smoke, stone and ink variants added |
| `error.on-night` / border `#FFB4A8` / `#FF8F7E` | `color.error.ink.text` / `.border` | same values; `color.error.light` `#8F1A12` added for forms on the wall |
| `--channel-border` `#4A463E` (night) | `color.line.ink` `#7A7366` | **raised from 1.83:1 to 3.66:1 (DEF-S1-002-07)** |
| Primary row on night `#A3241A` | `color.sindoor.safelight` `#C93A2B` | **raised from 2.31:1 to 3.38:1 (DEF-S1-002-07)** |
| Sheet title and channel names in Sans 700, 22 / 18 px | `type.sheet.title` Serif 30, `type.channel.name` Serif 22 | **DEF-S1-002-03** |
| Hero mat `box-shadow: none` + rule border | `elevation.print.hero` / `elevation.easel.e1` + `e3` | **DEF-S1-002-01 values** |
| Print shadow `0 1px 0 …, 0 18px 30px -22px` (straight down) | `elevation.print.rest` | lamp-consistent (one lamp, down-right) |
| Spacing 10, 28, 56, 104 | `space.3`/`space.2`, `space.6`/`space.7`, `space.9`/`space.10`, `space.11` | consolidated |
| `.ph` tag 11–12 px | `type.tag` 12 px 700 caps + 1 px border | boxed tag (`components/placeholder-label.md`) |

## 15. Carried defects (resolved here; the reviewer verifies)
| Defect | Resolution | Where |
|---|---|---|
| **DEF-S1-002-03** (low): sheet title and channel names in generic sans bold | `type.sheet.title` (Instrument Serif 400, 30 / 1.1; 32 from 768) for the sheet title, and `type.channel.name` (Instrument Serif 400, 22 / 1.2) for channel names in the sheet, contact band, contact page and menu channel list. Detail lines stay `type.fine` Sans 14 | §4.3; `components/contact-sheet.md` §2 |
| **DEF-S1-002-07** (low): two night-band pairs unlisted (border 1.83:1; vermilion row 2.31:1) | Both are **raised to ≥ 3:1**, and both are listed in §12 with every other ink-surface pair: `color.line.ink` `#7A7366` 3.66:1, and `color.sindoor.safelight` `#C93A2B` 3.38:1 (white text 5.09:1). The row background vs sheet on paper (1.10:1) is listed as decorative, because rows are identified by their text | §2.4, §12 groups "salon / surface.ink", "salon.stone / surface.ink" and "Contact sheet and menu" |
| **DEF-S1-002-01** (medium, rendered in S1-008): 390 hero mat invisible | Values supplied: E1 `3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` (1.75:1 against the mat over 0–2 px), E3 top hairline α 0.10 (1.38:1 recomputed), E4 / E4c per-edge rest gradients, E5 cap, and the separate `elevation.print.hero`. The mat stays one flat colour at every tier | §8; `components/matted-print.md` |
| DEF-S1-002-08 (low, S1-008): date shows mm/dd/yyyy | Field component specified as a text input in dd/mm/yyyy with a hint and lenient parsing (no native picker dependency) | `components/form-field.md` §5 |
| DEF-S1-002-09 (low, S1-008): Easel controls not placed | Rail component specified (PC-1..PC-9) | `components/easel-rail.md` |
| DEF-S1-002-04 (low, S1-008): "+1" plate tile | "+n" only on overflow is specified in the tile component | `components/gallery-tile.md` §2 |

## 16. Self-check against the acceptance criteria (designer's map, not approval)
| AC | Status | Evidence |
|---|---|---|
| 1 Valid JSON; every token documented; motion verbatim with the version cited | met | Validator: JSON parses; 353/353 paths in §13; 45 rows verbatim at `bff462f` (§11) |
| 2 Theme options bound to final names (surface.*, ≤ 3 palettes, accent, grain) with the mapping table | met | §3.1 mapping and upcaster cases; §3.2 per-type lists; `theme.*` tokens |
| 3 Breakpoints 320–1920; mobile-first spacing and type | met | §5.3; §4.3 base = 390; §5.1–5.2 |
| 4 Contrast table for every text/surface pair meets AA; focus ≥ 3:1 | met | §12: 233 pairs, 0 failures, recomputable with the validator |
| 5 ≤ 2 families, licences and URLs, subset plan, ≤ 80 KB, one preload ≤ 30 KB | met | §4.1–4.2: 73,252 B measured; preload 21,032 B |
| 6 Component specs complete (anatomy, variants, 6 states, keyboard, touch, ARIA, limits, 390 first) | met (designer's view) | `components/README.md` index and conventions; one file per component |
| 7 PLACEHOLDER label component | met | `components/placeholder-label.md` |
| 8 Creative review ≥ 90 | pending | creative-reviewer |

## 17. Open questions
- **Q1 (owner):** is a second palette (`salon.stone`) and a second accent (`neel`) wanted at all? Both are fully specified and pass contrast. Removing them only shortens two enums.
- **Q2 (planner/S2):** the registry must add `surface.wall` to `signature.experience` (§3.2). This is the only theme-list change beyond renames.
- **Q3 (builder, S2-003):** compute fallback-font metric overrides from the font files and record the values in a ds-v1.x patch (no visual change).
- **Q4 (owner):** will names or places with diacritics (IAST) appear? If so, add a latin-ext face, measure it against the 80 KB route budget, and record the result.
- **Q5 (motion-designer, S1-006):** if `easel.alpha.shadow` is tuned away from 0.20, the print elevations follow by CSS reference, but the static strings in `elevation.*` must be regenerated in the same version bump.
- **Q6, decided on the design side (ds-v1.1; endorsed in REV-S1-007-01 §5):** **a manual step (Prev, Next, an arrow key or a swipe) stops the slideshow**, exactly as motion-tokens §4 at `bff462f` says. `components/viewer.md` §5 now states this plainly. The planner still has to amend the S3-016 AC ("restart the interval") to match. That is a planning change, not a design one.
- **Q7 — RESOLVED by PD-008 (2026-12-18; recorded in ui-home-v1.1, S2-019).** Decision: remove `teaser.link` layout `overlay` and `caption_display` `overlay` from the S2 enums, with upcasters on read (`overlay` → `media-left` for `teaser.link`; `overlay` → `below` for `caption_display`), and keep `hero.cinematic` `full-bleed`. Resulting enums: `teaser.link.layout` = `media-left` · `media-right` · `text-only`; `caption_display` = `below` · `none`. See `design/ui/sections/README.md` §3. No token changes. The original question, kept for the record: D1 renders `caption_display: overlay` as `below` and **`teaser.link` `overlay` as `media-left`** (ds-v1.1, DEF-S1-007-02), because no text is ever set on a photograph. It renders `hero.cinematic` `full-bleed` as a viewport-wide matted print. **S1-008 recommendation:** remove both `overlay` values from the S2 enums with upcasters (`overlay` → `below`; `overlay` → `media-left`), and keep `full-bleed`, which is a real, distinct composition at ≥ 768 (`design/ui/sections/hero.cinematic.md`). The S2 registry task decides.

## 18. ds-v1.1 change log (S1-008 patch; re-review required)
ds-v1 was approved at `030c7ff` (REV-S1-007-01, 93.8). ds-v1.1 changes only what the review asked for. No colour, type size, spacing step, elevation value or motion token changed, so every ds-v1 contrast figure stands.

| # | Defect / item | Change | Files |
|---|---|---|---|
| 1 | **DEF-S1-007-01** (medium) chip-bar focus ring clipped; 4 px gap | **Option (a):** the scroller's `padding-block` is **5 px** (ring 3 + offset 2), so `overflow-x: auto` clips nothing. The chip stays 44, so the bar is **54** (`layout.chapterBar.height` 48 → 54; new `layout.chapterBar.paddingBlock` 5). The sticky bar now occupies y 56–110 at 390. Chapter `scroll-margin-top` 120 / 136 → **126 / 142** (`layout.scrollPadding.chapters.*`). Chip gap 4 → **8** (new `size.chip.gap`), which meets the ≥ 8 px rule with no exception; a focused chip's ring ends 3 px before the neighbouring chip. The 12-chapter worst case scrolls 12 × 240 + 11 × 8 = 2,968 px. The `focus-ring.md` §4 example arithmetic is corrected. Rendered proof: `design/prototypes/ui-home/chapter-bar.html`, capture `ui-home-chipbar-focus-390-chromium.png` | tokens.json; §5.2, §6 here; `components/chapter-bar.md` §1–§4, §6, §10; `components/focus-ring.md` §4, §6 |
| 2 | **DEF-S1-007-02** (low) `teaser.link` `overlay` had no D1 rule | `overlay` renders as `media-left`; recommendation to remove it in S2 with an upcaster | §9, Q7 here; `components/matted-print.md` §1; `design/ui/sections/teaser.link.md` |
| 3a | DEF-S1-007-03: "fine 16" | The section intro is `type.body` (17 / 1.55). `type.fine` is 14 and is not used for intros | `components/section-heading.md` §1 |
| 3b | DEF-S1-007-03: untokenised field error | New **`type.error`** (Sans 600 16 / 1.35, after "!", in `--error`) replaces "600 15" | tokens.json; `components/form-field.md` §1, §3, §12 |
| 3c | DEF-S1-007-03: "Name" vs "Your name" | The anatomy now uses **"Your name"**, as in the §2 field table | `components/form-field.md` §1 |
| 3d | DEF-S1-007-03: "Q-V1" vs Q6 | Renamed **Q6**, and the decision is stated plainly (item 4) | `components/viewer.md` §5 |
| 3e | DEF-S1-007-03: a disabled token used for a decorative icon box | New **`color.ink.raised`** `#2E2B25` and **`component.row.iconBg.ink`** for the contact band's icon boxes, plus `component.row.iconBg` (paper) and `component.row.iconBg.primary` (white 16 %), so every icon box is tokenised. Glyph contrast rows were added to the validator (12.19:1, 16.34:1, 5.44:1 and 6.10:1) | tokens.json; §12; `components/cta-band.md` §1, §10; `components/contact-sheet.md` §1, §11; `tools/check-tokens.mjs` |
| 3f | DEF-S1-007-03: the ≥ 768 panel moved on `translateX`, which is not in motion-tokens §7 | The ≥ 768 right panel now uses **only approved motion**: an opacity fade ≤ 150 ms (`motion["sheet.reduced"]`), or none under reduced motion. The bottom sheet below 768 keeps the 240 ms translateY. A translateX slide is recorded as a proposal for the motion-designer, not used | `components/contact-sheet.md` §10 |
| 3g | DEF-S1-007-03: `print.rest.lg` derivation not stated | Lamp-formula derivation for `print.rest`, `print.rest.lg` and `print.hero.lg` (§8.3 note and both `$description`s) | tokens.json; §8.3 |
| 4 | **Q6** design decision | A manual step stops the slideshow (motion spec kept). The S3-016 AC amendment stays with the planner | `components/viewer.md` §5; Q6 here |
| 5 | Same rule as DEF-S1-007-01, found while designing the S1-008 shell | The ≥ 1024 header nav gap was 4; it is now **8**, so nav targets meet the ≥ 8 px spacing rule and a focused nav link's ring never touches its neighbour | `components/header.md` §1, §4 |

**Validator:** `node design/design-system/tools/check-tokens.mjs` passes after the patch: 360 tokens, all documented, 238 contrast pairs, 0 failures, motion verbatim at `bff462f`.

## 19. ds-v1.2 change log (S2-020 patch; re-review required)
ds-v1.1 was approved with S1-008 / S2-019. ds-v1.2 makes the design system agree with the approved motion spec v4
(`a6ae2b2`, REV-S2-018-02) and with the ui-home v1.1 shell and section specs (REV-S2-019-01). **Decisions:** PD-012,
PD-014, PD-016. **Sources:** REV-S2-019-01 (DEF-S2-019-01, -02, §6 observations), REV-S2-018-01 / -02 (DEF-S2-018-04,
the token republish, the check-tokens baseline), REV-S2-015-01 / -02 (DA-3, DA-4, DA-6).

**Token values: exactly one change, republished from motion-tokens.md v4 §3 (DEF-S2-018-03, ADR-0017 PN-2).** No colour,
type, space, radius, elevation, z-index or breakpoint value changed, and no contrast pair was added or removed (238 pairs,
0 failures, as before).

| Token | Old → new | `$extensions.ub.spec` (verbatim value cell of motion-tokens.md §3 at `a6ae2b2`) | Meaning |
|---|---|---|---|
| `motion.t4.swap.minSpacingMs` (the motion-tokens v4 table calls it "tokens.json `motion.flash.t4SwapMinSpacingMs`", after its suggested §8 shape; in this file the token keeps its spec name `t4.swap.minSpacingMs`) | **250ms → 334ms** | `**334 ms** (v4; was 250)` | A Tier 4 swap is applied only in a frame ≥ 334 ms after the frame that applied the previous swap, so ≤ 3 swaps start in any half-open 1000 ms window (a tightening) |

| # | Item | Change | Files |
|---|---|---|---|
| 1 | Validator baseline (PD-012, R-058) | `MOTION_COMMIT` `bff462f` → **`a6ae2b2`** (S2-018's approved artifact_version). Every other check is unchanged. Result: 45 rows of motion-tokens.md §1–§3 carried by 51 tokens (same counts as at `bff462f`), 16 quotes found, `design/motion/` equals `a6ae2b2`, contrast 238 / 0, exit 0 | `tools/check-tokens.mjs` (constant and header comment only) |
| 2 | Token republish | The value above; `meta.version` ds-v1.1 → **ds-v1.2**; `meta.motionSource` → motion-spec-v4 / `a6ae2b2`; `meta.changelog` names this section. The generated inventory row (§13) was regenerated with `--write` | `tokens.json`, §13 here, header and §11 citations here |
| 3 | Skip link placement (PD-012; S2-019 open item) | States the ui-home v1.1 rule of `shell/a11y-map.md` §1: DOM banner → skip link → header; focused at its static position under the banner (`top: auto; margin-top: 6px`), top of page without a banner. "8 px from the top edge" withdrawn | `components/skip-link.md` |
| 4 | Film poster Play pill (PD-012; S2-019 open item) | The poster row says the pill sits **below the poster in the wall label, never over the photograph** (`teaser.link.md` v1.1, D1) | `components/matted-print.md` |
| 5 | DA-3 | Viewer loading row: a 200 ms step to the LQIP (`viewer.slide`), then a 150 ms sharpen (`dur.quick.caption`); instant cuts via `dominant_color` at T4 | `components/viewer.md` §3 |
| 6 | DA-4 | Viewer limiter: every rendered viewer change (manual and slideshow) plus the open, with close recorded, at every tier; completion times | `components/viewer.md` §9 |
| 7 | DA-6 | Fixed caption reservation per viewer instance, **cap 102 px** (compact 66 px below 400 px tall), "More" defined at 390 and 1440, coordination note for S2-014 | `components/viewer.md` §1, §4, §4.1 |
| 8 | Film item scope note | The viewer's film facade keeps its approved behaviour (portfolio.md at `67ddcb4`); the note explains why the D1 wall-print rule does not change it. No behaviour change | `components/viewer.md` §2 |

**Section specs changed in the same patch (ui-home v1.2; outside this file):** `design/ui/sections/featured.work.md`,
`collections.strip.md`, `teaser.link.md` (motion lists verbatim from `variants.md` §3, DEF-S2-019-02; teaser bottom
padding ≥ 768, DEF-S2-019-01), `hero.cinematic.md` (full `variants.md` §3 row), `signature.experience.md` (motion spec v4
rows, `sizes`, E4c with the chamfer lines, 334 ms; DEF-S2-018-04). Prototype: `design/prototypes/ui-home/` (CSS for the
teaser padding and the v4 Easel geometry, `sizes` in `tools/build-pages.mjs`, pages regenerated).

**Known stale text, deferred (no value change allowed in this patch):** §8.2 still describes `elevation.easel.e1.lgReference`
for W 1200 × H 800, `elevation.easel.e4c` as 12 × 6 px strips, and the chamfer as "no static default is published".
signature-spec v4 §1.2 now publishes the 1440 E1 (`8.41px 5.72px 4.28px`), the 5 px / 8 px E4c strips and static chamfer
values. Until a ds token patch republishes them, **`design/ui/sections/signature.experience.md` v1.2 §4 is the reference for
those static values**, and the build computes them with the shared rest function in any case (open question for the planner).
The §8.2 heading's "at `bff462f`" refers to values that are unchanged at `a6ae2b2`.

**Validator:** `node design/design-system/tools/check-tokens.mjs` exits 0 after the patch (all checks passed).

## 20. ds-v1.3 change log (S2-022 patch; re-review required)
ds-v1.2 was approved with S2-020 at `09668b2` (REV-S2-020-01, 90.6). ds-v1.3 closes that review's design-system
carry-overs before S2-011 / S2-012 (homepage build) and S3-011 (viewer build) bind to these specs. **Decision:** PD-018.
**Source:** REV-S2-020-01 §5 (DEF-S2-020-01, -03, -04, -05, -06, -07, -08), §6 rulings 1–3, §8 O-2. **Motion source
unchanged:** motion-spec-v4 at `a6ae2b2`; `design/motion/` is not edited; the validator baseline is unchanged.

**Token values: only the Easel rest-edge values republished from signature-spec v4 §1.2 at `a6ae2b2`, plus
`elevation.print.hero.lg`.** No colour, type, space, radius, z-index, breakpoint or motion value changed, and no contrast
pair was added or removed (238 pairs, 0 failures, as before). Token count unchanged (360).

| Token | ds-v1.2 (`09668b2`) | **ds-v1.3** | signature-spec v4 §1.2 at `a6ae2b2` (value by value) |
|---|---|---|---|
| `elevation.easel.e1.lgReference` | `11.3px 7.5px 4.2px 0 rgba(0,0,0,.20)` (W 1200 × H 800, never rendered) | **`8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)`** (W 891, H 606, u 8) | "Desktop (v3; 1440 × 900: W = 891, H = 606, u = 8): … o_y = 5.72, o_x = 8.41 and σ = 2.14 (CSS `box-shadow: 8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)`)" → o_x 8.41 = 8.41 ✓, o_y 5.72 = 5.72 ✓, blur 2σ 4.28 = 4.28 ✓, α 0.20 ✓ |
| `elevation.easel.e4c` `$value` (390) | 7-stop gradient of 0.20·Φ((1.59 − d)/1.07) | **unchanged** (the 390 profile was already v4) | o 1.59 ✓, σ 1.07 ✓, α₀ 0.20 ✓ |
| `elevation.easel.e4c` strip (390) | 12 × 6 px (`$extensions.ub.strip`, description) | **12 × 5 px** | "⌈o + 2.5σ + 0.5⌉ = 5 px at 390" ✓; "2 × 12 × 5 px at 390" ✓ |
| `elevation.easel.e4c` ≥ 1024 | not published | **`$extensions.ub.lg`: o 2.02, σ 2.14, α₀ 0.20, strip 18 × 8 px, gradient stops at o + σ·{−2.5 … 2.5}** | "o 2.02, σ 2.14 (1440)" ✓; "8 px at 1440" ✓; "2 × 18 × 8 px at 1440" ✓ |
| `elevation.easel.e4c` pairing | not stated | "always drawn together with the top blade's chamfer line … omit both or neither" (description) | v3 rule, REV-S1-008-01 ✓ |
| `elevation.easel.chamfer` `$value` | `"0.92 + 0.08 * N.L"` (string; "no static default is published") | **object** (`$type` string → object): `factor` `0.92 + 0.08 * N.L`; `390` top 0.050 → 0.056, left 0.046 → 0.055, bottom 0.002 → 0.012, right 0.003 → 0.019; `1440` top 0.041 → 0.051, left 0.047 → 0.052, bottom 0.004 → 0.020, right 0.001 → 0.008 | 390: 0.050/0.056 ✓, 0.046/0.055 ✓, 0.002/0.012 ✓, 0.003/0.019 ✓; 1440: 0.041/0.051 ✓, 0.047/0.052 ✓, 0.004/0.020 ✓, 0.001/0.008 ✓; ramp "weight 1 for the first 1.0 px … linear to 0 at 2.0 px" ✓ (description) |
| `elevation.print.hero.lg` | hairlines + `11.3px 7.5px 4.2px` | hairlines + **`8.41px 5.72px 4.28px`** | Not a spec value: a UI decision (below) |

**`print.hero.lg` decision (designer, recorded for the reviewer):** changed, and it stays defined as the Easel
`e1.lgReference`. Reason: the old value was the lamp formula for a 1200 × 800 print that never renders. Both large prints
obey the 78svh height rule at ≥ 1024, so they share the geometry: the framed hero mat measures **927 × 630 at 1440 × 900**
(ui-home prototype, `tools/s2-022-measure.mjs` → `hero`), and the formula (W/106, H/106, 0.535u) gives 8.75 / 5.94 / 4.28,
within 0.4 px of the new value; the old value was 2.5 px long on x. At 1024 × 768 (772.5 × 527: 7.29 / 4.97 / 4.23) and
1920 × 1080 (1137.6 × 770.4: 10.73 / 7.27 / 4.28) the new value is within 1.1 px and 2.3 px (at 1920 the old value happened to be closer, 0.6 px, because 1920 × 1080 approaches its 1200 px width; 1440 × 900 is the reference desktop of the spec, so the constant follows it). ~~the build computes the exact
value per geometry as for the Easel.~~ *(ds-v1.4, DEF-S2-022-03: struck; it contradicted §8.3. The one rule is §8.3: the build applies the constant at every width ≥ 1024 and the 2.3 px shortfall at 1920 is accepted.)* One constant keeps one lamp for the two largest prints.

| # | Item | Change | Files |
|---|---|---|---|
| 1 | DEF-S2-020-01 (medium) | easel-rail §9: "at least 334 ms between swap-applying frames (`motion.t4.swap.minSpacingMs`, signature-spec v4 at a6ae2b2)"; change note | `components/easel-rail.md` |
| 2 | DEF-S2-020-03 (tokens.md part; ruling 1) | §2.4: the only Play pill over a photograph is the **gallery viewer's film facade** (portfolio.md §2.1 at `67ddcb4`); wall prints carry the pill in the wall label (D1, teaser.link.md v1.1) | this file §2.4 |
| 3 | DEF-S2-020-04 (ruling 3) | `motion.flash.window.maxStarts.$description` = the v4 description cell of motion-tokens.md §3 at `a6ae2b2`, verbatim (Easel Tiers 1–3 cycle starts; viewer: every rendered change plus open, close recorded, completion times). Value stays **2**. The §13 row is regenerated. Tier 4 Easel swaps are governed by `t4.swap.minSpacingMs` (≤ 3 per window), which the v4 cell does not restate | `tokens.json`, §13 here |
| 4 | DEF-S2-020-05 (ruling 2) | The table above; §8.2 rows and heading (now "signature-spec v4 §1.2 at `a6ae2b2`"), §8.3 `print.hero.lg` row and derivation note; the ds-v1.2 "known stale text" paragraph of §19 is resolved | `tokens.json`, §8.2, §8.3 here; `sections/signature.experience.md` §4 |
| 5 | DEF-S2-020-06 | viewer §4.1: More box anchored to R's bottom-right corner (right − 8, bottom 0, 64 × 44), text lines that share its vertical span end 72 px before R's inner edge; sums 102 ≤ 102 and 66 ≤ 66. **Caps unchanged (102 / 66)**, so `design/ui/pages/project/viewer.md` §2 (S2-014) stays valid | `components/viewer.md` §4.1 |
| 6 | meta | `meta.version` ds-v1.2 → **ds-v1.3**; `meta.changelog` names this section | `tokens.json` |

**Outside this file, same patch (ui-home v1.3):** `sections/teaser.link.md` §2.2 (DEF-S2-020-08), `sections/signature.experience.md`
(§4 tokens, O-2 record), `design/prototypes/ui-home/` (tokens.css regenerated; `tools/build-tokens-css.mjs` emits object
leaves; `js/site.js` swap rule from the token; `css/site.css` E4c 5 px, chamfer from the token, phone teaser padding;
`viewer-caption.html` geometry specimen; `tools/s2-022-measure.mjs`).

**Validator:** `node design/design-system/tools/check-tokens.mjs` exits 0 after the patch: 360 tokens, 45 motion rows carried
verbatim by 51 tokens at `a6ae2b2`, 16 quotes, `design/motion/` equals `a6ae2b2`, **238 contrast pairs, 0 failures**.

## 21. ds-v1.4 change log (S2-024 patch; re-review required)
ds-v1.3 was approved with S2-022 at `548c1c4` (REV-S2-022-01, 92.9). ds-v1.4 closes that review's design-system defects
(DEF-S2-022-01 medium, -02, -03 low) and its O-2, and adopts the design-system items REV-S2-014-01 accepted (CR-1 with
S2-023, CR-2, CR-3, CR-4, CR-6, OQ-7). It also republishes motion-spec-v4.1 and moves the validator baseline. **Decisions:**
PD-019, PD-020, PD-022. **Motion source:** motion-spec-v4.1 / portfolio-motion-v3 at `1e56ddc` (S2-023, REV-S2-023-01,
94.1). `design/motion/` is not edited. S2-027 had not been committed when this artifact was cut, so `MOTION_COMMIT` is
`1e56ddc` (PD-022 sequencing rule).

**Token values: none changed.** The tokens.json `$value` diff against `548c1c4` is empty. Only two kinds of field changed:
three `$description`s (`motion.flash.window.maxStarts`, `layout.scrollPadding.chapters.base` and `.lg`) and `meta`
(`version`, `motionSource.version` / `commit`, `changelog`). No contrast pair was added or removed (238 pairs, 0 failures),
and the token count is unchanged (360). Item 9 below is the hero shadow rule, which DEF-S2-022-03 resolves in wording only.

| # | Item (review) | Change | Files |
|---|---|---|---|
| 1 | **DEF-S2-022-01** (medium; REV-S2-022-01 §5) | viewer §4.1: the More box sits at **R's bottom − 8 px** (was the bottom edge), so it is **8 px from the 56 × 56 Next target** at both caps, and Next's ring (5 px) ends 3 px below the box. The clamped caption also ends 72 px before R's inner edge, because the box reaches caption line 2 (y 50 against 50.6). Arithmetic restated: **standard 102**: text 74.9 + 10 = 84.9, box y 50 → 94, ink 8, max(84.9, 94 + 8) = 102 ≤ 102; **compact 66**: text 54.6 + 10 = 64.6, box y 14 → 58, ink 8, max(64.6, 58 + 8) = 66 ≤ 66. **The caps (102 / 66), R and the photo areas are unchanged.** Page `viewer.md` §2's cap values stay valid; its two More placement cells are re-worded to match (coordination AC) | `components/viewer.md` §4.1; `design/ui/pages/project/viewer.md` §2; `design/prototypes/ui-home/viewer-caption.html` |
| 2 | **DEF-S2-022-02** (low) | The More label's line box is the credit row's (20.3 px line-height; padding-top 4.6 standard / 20.3 compact), so the label centre equals the credit-row centre. Measured −0.6 px at 390 × 844 (it was +15.3) | `components/viewer.md` §4.1; specimen |
| 3 | **CR-1 / DEF-S2-014-06** (viewer.md part; DA-7) | viewer §2 film item: the Play film pill sits in the **nav-row centre slot**, never on the poster, ≥ 8 px clear of Prev and Next (slot 168 px at 320), Tab order Prev > film pill > Next, F1–F6 unchanged, as in portfolio-motion-v3 §2.1 / V7 at `1e56ddc`. The ds-v1.2 scope note is withdrawn. Page `viewer.md` "pending CR-1" markers resolved (§1, §4; §8 row marked resolved) | `components/viewer.md` §2; `design/ui/pages/project/viewer.md` |
| 4 | **CR-2** (REV-S2-014-01 §6) | §5.2 here, chapter-bar §4 and the section-heading chapter row: the heading's `scroll-margin-top` = `layout.chapterBar.height` (**54**), added by the browser to the root scroll-padding 72 / 88, landing at **126 / 142**. The `layout.scrollPadding.chapters.*` descriptions are restated as landing positions (values unchanged) and the §13 rows regenerated | this file §5.2, §13; `tokens.json`; `components/chapter-bar.md`; `components/section-heading.md`; ui-home `chapter-bar.html`, `css/site.css` |
| 5 | **CR-3** | chapter-bar: the bottom rule is `box-shadow: inset 0 -1px 0 var(--rule)` (the scroller keeps 54 px); `li { display:flex; align-items:center }` | `components/chapter-bar.md` §1, §3; ui-home specimen |
| 6 | **OQ-7** | chapter-bar: the sticky range ends with the last chapter, because the bar and the chapter sections share one container | `components/chapter-bar.md` §1, §4; ui-home specimen |
| 7 | **CR-4** | matted-print: triptych **1 + 2 below 768** (350, then 2 × 169), **3-up from 768** | `components/matted-print.md` §2 |
| 8 | **CR-6** | watermark master committed in `design/design-system/assets/watermark/` (SVG + 1600 PNG + `README.md`, **PLACEHOLDER — owner to supply**), byte-identical to the ui-portfolio copies; page `watermark.md` §4 points at it | `assets/watermark/`; `design/ui/pages/project/watermark.md` |
| 9 | **DEF-S2-022-03** (low) | One rule, quoted from §8.3: "**`elevation.print.hero.lg` is a constant.** The build applies the token value as written at every width ≥ 1024; it does **not** compute the hero shadow per geometry … **The 2.3 px shortfall at 1920 is accepted**". The contradicting §20 sentence ("the build computes the exact value per geometry") is struck with a pointer to §8.3. The ui-home prototype renders the constant at 1024, 1440 and 1920 (measured) | this file §8.3, §20 |
| 10 | **Motion republish** (PD-019, PD-022) | `motion.flash.window.maxStarts.$description` = the motion-tokens.md §3 description cell at `1e56ddc`, verbatim (it now names Tier 4 swaps as counted events). Value stays **2**. §13 row regenerated. `check-tokens.mjs` `MOTION_COMMIT` and its header comment move `a6ae2b2` → **`1e56ddc`**. §11 heading and validator bullet and the header Motion line now cite `1e56ddc` (a consequence of the move) | `tokens.json`; `tools/check-tokens.mjs`; this file header, §11, §13 |
| 11 | **O-2** (REV-S2-022-01 §6) | home README: the Status, Design system and Motion authority rows name the current versions; the old v1.1 text is in a dated Version history row | `design/ui/pages/home/README.md` |
| 12 | tokens.css | ui-home `css/tokens.css` regenerated from ds-v1.4 with `tools/build-tokens-css.mjs` and copied byte for byte to ui-portfolio. That supersedes the ds-v1.3 regeneration relayed in REV-S2-014-01 §6. Only the header line differs from ds-v1.3 | `design/prototypes/ui-home/css/tokens.css`, `design/prototypes/ui-portfolio/css/tokens.css` |
| 13 | meta | `meta.version` ds-v1.3 → **ds-v1.4**; `meta.motionSource` → motion-spec-v4.1 at `1e56ddc`; `meta.changelog` names this section | `tokens.json` |

**Validator:** `node design/design-system/tools/check-tokens.mjs` exits 0 after the patch: 360 tokens, 45 motion rows carried
verbatim by 51 tokens at `1e56ddc`, 16 quotes, `design/motion/` equals `1e56ddc`, **238 contrast pairs, 0 failures**.
