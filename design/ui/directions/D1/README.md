# D1 — "Salon": the exhibition wall

- **Task:** S1-002 · **Label:** `ui-dir-v1` (D1) · **Status:** proposal for creative review. **This is the recommended direction** (see `../README.md`).
- **Prototype:** `design/prototypes/ui-directions/d1/home.html` and `d1/story.html` (run: `../../../prototypes/ui-directions/README.md`)
- **Order of design:** 390 × 844 first (§6), then 320–414 checks, then 768 and 1440 enhancements (§7). UD-001.
- **Everything shown is PLACEHOLDER:** wordmark, copy, numbers, contact details. Photos are CC0 demo images, credited on each image, and are not UB Photography's work (G-10).

## 1. Idea
The site is a **gallery wall**. Each photograph hangs as a matted print with a museum **wall label** beside or beneath
it: number, title, category, credit. Sections are **rooms** (Room I On the wall, Room II Collections, Room III Films …).
The interface is almost silent: warm wall, paper mats, ink type and a single **vermilion** (sindoor) used only for action:
Contact, room numbers and links. The matted print is also the rest state of the approved motion concept C, "The Easel"
(§9), so D1 and the motion layer are one idea.

Why it converts: it reads as *curated* (trust), the wall label gives every photograph context in five seconds, and the
one vermilion button is the only saturated UI colour on the screen. The eye goes from the photograph to Contact.

## 2. Typography (≤ 2 families; ADR-0014)

| Role | Family | Weight/style | Licence | Source URL | woff2 (latin subset, measured) |
|---|---|---|---|---|---|
| Display (headlines, titles, room names, wordmark monogram) | **Instrument Serif** | 400, 400 italic | SIL OFL 1.1 | https://fonts.google.com/specimen/Instrument+Serif · https://github.com/Instrument/instrument-serif | 21,032 B + 22,128 B |
| Text and UI (body, labels, buttons, form) | **Instrument Sans** (variable, wght 400–700) | 400–700 | SIL OFL 1.1 | https://fonts.google.com/specimen/Instrument+Sans · https://github.com/Instrument/instrument-sans | 30,092 B |
| **Total** | 2 families, 3 files | | | | **73,252 B = 71.5 KiB ≤ 80 KB ✔** |

- **Preload:** Instrument Serif 400 (20.5 KiB ≤ 30 KB) because it sets the wordmark and the first headline. The other two
  files load with `font-display: swap`. Fallbacks: Iowan Old Style / Georgia, and system-ui.
- The italic is optional (+21.6 KiB). It is used only for the Roman room numerals. Dropping it leaves 50 KiB.
- **Devanagari readiness (PRD §8):** Instrument has no Devanagari. A future Hindi release would pair with an OFL
  Devanagari face (for example Tiro Devanagari Hindi or Noto Serif Devanagari) loaded only on Hindi routes. Open question Q5.

### Type scale (CSS px; line-height)
| Token (working name) | 390 px | 1440 px | Family |
|---|---|---|---|
| display.xl (H1) | 44 / 1.02 | 72–84 / 0.98 | Serif 400 |
| display.l (section H2) | 38 / 1.05 | 56 | Serif 400 |
| display.m (print title, story H2) | 28 / 1.1 | 40 | Serif 400 |
| display.s (room list, services H3) | 24–26 / 1.1 | 26 | Serif 400 |
| body.l (lede, about) | 18 / 1.5 | 18–20 | Sans 400 |
| **body (reading text)** | **17 / 1.55** | 17–18 | Sans 400 |
| label (wall label, kicker, room no.) | 14 / 1.4, 600, +0.08–0.16 em caps | 14 | Sans 600 |
| fine (credits, hints) | 14 / 1.4 | 14 | Sans 400 |
| tag (PLACEHOLDER chip) | 12, 700, caps | 12 | Sans 700 |
Body text is never below 16 px (measured 17 px at every width by `tools/check-layout.mjs`). Secondary text is never below 14 px.

## 3. Colour system and contrast (WCAG 2.2 AA)

| Role (working token) | Hex | Use |
|---|---|---|
| `surface.wall` | `#F2EEE6` | page background (warm gallery white) |
| `surface.paper` | `#FBF9F4` | mats, sheet, menu |
| `ink` | `#1D1B17` | text, focus ring, night band |
| `ink.muted` | `#57514A` | labels, meta, credits |
| `accent.sindoor` | `#A3241A` | Contact button, primary channel, room numbers, links (action only) |
| `night.text` / `night.muted` | `#F2EEE6` / `#B8B0A2` | text on the contact band |
| `rule` | `#D6CFC0` | hairlines (decorative; never the only boundary of a control) |
| `error.on-night` / border | `#FFB4A8` / `#FF8F7E` | form errors (form sits on the night band) |

Computed by `node design/prototypes/ui-directions/tools/contrast.mjs` (WCAG relative luminance). Run it with `--md` to
reproduce this table.

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body text on wall | `#1D1B17` | `#F2EEE6` | 14.86:1 | 4.5:1 (body) | pass |
| Body text on mat paper | `#1D1B17` | `#FBF9F4` | 16.34:1 | 4.5:1 (body) | pass |
| Secondary text (labels, meta, credit) on wall | `#57514A` | `#F2EEE6` | 6.77:1 | 4.5:1 (small) | pass |
| Secondary text on mat paper (sheet) | `#57514A` | `#FBF9F4` | 7.44:1 | 4.5:1 (small) | pass |
| Contact button label on vermilion | `#FFFFFF` | `#A3241A` | 7.43:1 | 4.5:1 (body) | pass |
| Vermilion link text / room numbers on wall | `#A3241A` | `#F2EEE6` | 6.43:1 | 4.5:1 (small) | pass |
| Contact band: text on night | `#F2EEE6` | `#1D1B17` | 14.86:1 | 4.5:1 (body) | pass |
| Contact band: secondary text on night | `#B8B0A2` | `#1D1B17` | 8.00:1 | 4.5:1 (small) | pass |
| Input text on input (white) | `#1D1B17` | `#FFFFFF` | 17.19:1 | 4.5:1 (body) | pass |
| Input border vs input fill | `#6E6656` | `#FFFFFF` | 5.68:1 | 3:1 (ui) | pass |
| Input fill vs night band (field boundary) | `#FFFFFF` | `#1D1B17` | 17.19:1 | 3:1 (ui) | pass |
| Error text on night band | `#FFB4A8` | `#1D1B17` | 10.11:1 | 4.5:1 (small) | pass |
| Error border vs night band | `#FF8F7E` | `#1D1B17` | 7.76:1 | 3:1 (ui) | pass |
| Focus ring (ink) vs wall | `#1D1B17` | `#F2EEE6` | 14.86:1 | 3:1 (ui) | pass |
| Focus ring around vermilion button (ring sits on the 2 px wall-tone offset gap) | `#1D1B17` | `#F2EEE6` | 14.86:1 | 3:1 (ui) | pass |
| Focus ring on night (paper) vs night | `#F2EEE6` | `#1D1B17` | 14.86:1 | 3:1 (ui) | pass |
| PLACEHOLDER banner text | `#F2EEE6` | `#1D1B17` | 14.86:1 | 4.5:1 (small) | pass |
| Play button label (paper) on ink pill | `#FBF9F4` | `#1D1B17` | 16.34:1 | 4.5:1 (body) | pass |
| Sheet channel text on wall-tone row | `#1D1B17` | `#F2EEE6` | 14.86:1 | 4.5:1 (body) | pass |
| Primary channel (WhatsApp) text on vermilion | `#FFFFFF` | `#A3241A` | 7.43:1 | 4.5:1 (body) | pass |
| PLACEHOLDER tag (vermilion) on wall | `#A3241A` | `#F2EEE6` | 6.43:1 | 4.5:1 (small) | pass |
| PLACEHOLDER tag on night band | `#FFB4A8` | `#1D1B17` | 10.11:1 | 4.5:1 (small) | pass |

**22 pairs, 0 failures.** No information is carried by colour alone: errors have a "!" prefix, text and a 2 px border,
and the primary channel is also first and labelled. **No text is ever set on a photograph** in D1; labels sit on wall or mat.

## 4. Grid and spacing
- **390 px:** 4 columns, 20 px outer margin, 12 px gutter. The hero stage spans the viewport with a 12 px mat (the Easel
  geometry, §9). Featured prints sit inside the margins with a 12 px mat. Vertical rhythm: sections are 64 px apart, label
  blocks 10 px under prints, and prints 48 px apart.
- **768 px:** 40 px margin, 16 px mat; featured prints in two columns.
- **1024 px and up:** 12 columns, 48 px margin, 24 px gutter, 18 px mat. **One hang line:** prints alternate left/right
  (columns 2–6 and 7–11) with the wall label in the opposite columns, bottom-aligned to the print, the way labels hang
  beside frames. Section heads use a 3/9 split (room number | title).
- Spacing steps used: 4, 8, 10, 12, 16, 20, 24, 28, 40, 48, 56, 64, 96, 104. These are consolidated into the S1-007 scale.

## 5. Image treatment
- **Matted print:** paper mat of 12 px (390) / 16 px (768) / 18 px (desktop) and a soft, low shadow (one offset, one
  blur). No rounded corners, filters, duotone or grain on photographs. Natural colour.
- **Aspect rules:** the hero is 4:5 on mobile (art-directed crop with a focal point), 3:2 whole frame on desktop. Featured
  prints are 4:5. Landscape story frames keep their whole frame on mobile (`print--wide`), never cropped to fill. Pairs are
  4:5 + 4:5. Plates are 4:5 thumbnails.
- **Focal point:** crops come from the S0-005 `focal_point` / `crops[breakpoint]` fields. In the prototype the crops are
  made by `tools/resize.ps1` with recorded focal values.
- **Captions:** the wall label (number, title, category, credit), always below the print, never overlaid.
- **Loading state:** every image sits on its `dominant_color` until decoded (`--img-wait`), so no white flashes and no
  layout shift (explicit width/height everywhere).

## 6. 390 px designs (designed first)

### 6.1 Home at 390 × 844: first viewport (no scrolling)
| y (px) | Element |
|---|---|
| 0–44 | PLACEHOLDER banner (2 lines at 390; 3 lines at 320) |
| 44–100 | Header 56 px: wordmark `UB │ PHOTOGRAPHY` (placeholder) · **Contact** (vermilion, 44 px high) · Menu (44 × 44) |
| 100–582 | **Hero print**: stage 390 wide, 12 px mat, photo 366 × 458 (4:5), the LCP `<img>` |
| 582–650 | Wall label: "No. 01 · Weddings · PLACEHOLDER photo · Saad · CC0" |
| 650–844 | Kicker and the first line of the H1 begin |
A real (CC0 demo) photograph and the Contact button are both fully visible above the fold (measured: 458 px of photo
visible; Contact 44 px high in the viewport at 320, 360, 375, 390 and 414 widths).

### 6.2 Home: full order (390)
Banner → header → hero print and label → H1, lede, "See the work" / "Plan a shoot" → **Room I On the wall**
(`featured.work` `stacked`: three matted prints, each with a wall label and "View the story") → **Room II Collections**
(`collections.strip` as a room list: italic Roman numeral, name, count, 64 × 80 thumbnail, rows ≥ 96 px) → **Room III
Films** (matted poster, "Play film 3:20" pill, tap-to-play facade, 0 video bytes) → **Room IV Commissions** (services
teaser, each with "Ask about this" opening the sheet) → **Room V The photographer** (text-only about teaser, no portrait
until supplied) → **Visitors' desk** (night band: all four channels in D3 order plus the inquiry form) → footer.
Testimonials are omitted until the owner supplies real, permissioned quotes (UD-002 D9).

### 6.3 Project story at 390
Cover print (4:5) with label "No. 02 · 1 of 7" → title (Serif 44) → facts row (Category / Place / Year, all
PLACEHOLDER) → owner's intro (lede 18 px) → inset print (4:5) with label → body text (17 px) → **pair** of 4:5 prints (8 px
mats) → **wide** print (3:2 whole frame, mat spans the viewport) → **plates** (3-column 4:5 grid, "+1" tile; viewer specified
in S1-007) → credits (client named only with permission) → **Visitors' desk** ("Planning something like this?") → **Next**
banner (No. 03, title, thumbnail).

## 7. Desktop enhancement (1440 × 900)
- Header gains the inline nav (Work, Films, Services, About) and keeps the vermilion Contact. Height 72.
- Hero becomes a 7/5 split: a large print (3:2, ~778 px wide) on the left and the H1 (Serif 84) bottom-aligned on the right.
- On the wall: prints alternate sides along one hang line, labels on the opposite side (§4).
- Collections: five prints in a row with mats and labels.
- Contact: 5/6 split, with channels on the left and the form on the right.
- Story: cover print left and title/facts right; text in columns 4–9 (≤ 64 ch); inset left, pair right, wide centred;
  plates in 7 columns.
- Desktop adds space and alternation, not new content. Every desktop feature exists on mobile.

## 8. Wordmark (typographic placeholder)
`UB` in Instrument Serif 30 px, a 1 px × 22 px hairline, then `PHOTOGRAPHY` in Instrument Sans 600, 12 px, +0.2 em tracking.
The accessible name is "UB Photography (placeholder wordmark), home". It is **PLACEHOLDER** until the owner supplies a
logo and confirms the name's spelling (brand fact B1/B2). At < 360 px the tracking tightens and the Contact icon hides;
the label stays.

## 9. Fit with the approved motion concept (C "The Easel", context only, not designed here)
- The home hero **is** the Easel rest state: a stage spanning the viewport, a 12 px `surface.paper` mat, and the photo as
  a DOM `<img>` at 366 × 458 for 4:5 (concepts §4.4a/§4.9a). The motion layer adds blades over the mat. The photo never
  changes layer.
- The header is 56 px with Contact before the stage in DOM order (concepts §1.2). The stage never covers the header.
- The lamp gradient and blade shadow have a natural home: the paper mat and the wall.
- D1 adds no motion of its own. The prototype has only a 240 ms sheet entrance, removed under reduced motion.

## 10. Accessibility behaviour
- **Focus order (home):** skip link → wordmark → Contact → Menu → hero CTAs → featured items → room list → film play →
  service links → about → channels → form fields → submit → footer. Contact is reached in 2 Tab stops after the skip link.
- **Visible focus:** a 3 px ink ring with a 2 px offset (14.86:1 against the wall); paper ring on the night band.
  `scroll-padding-top` keeps focused items clear of the sticky header (SC 2.4.11).
- **Targets:** all ≥ 44 × 44 CSS px (Contact 44 high, menu 44 × 44, channel rows ≥ 64, inputs 48, submit 52, room rows
  ≥ 96). Measured: 0 targets under 24 px at 9 widths in Chromium, Firefox and WebKit (`tools/check-layout.mjs`).
- **Contact sheet:** native `<dialog>` (modal, inert background). It opens with Close focused; Escape, the Close button
  or a scrim tap closes it, and focus returns to the opener. Labelled "Start a conversation". Rows are links with visible
  names. Placeholder rows announce, through a polite live region, that the detail is not yet supplied.
- **Menu:** a native `<dialog>` with the same behaviour. The menu button has `aria-haspopup="dialog"`, `aria-controls`
  and `aria-expanded`.
- **No JS:** Contact is a link to `#contact`, where all four channels are listed. The tap count is unchanged.
- **Screen-reader text for imagery:** every meaningful photo uses the S1-001 draft alt text (production alt text is
  written per owner image in UB Studio). Thumbnails inside labelled links or buttons have `alt=""` so names are not
  doubled. Plates are buttons named "Open photograph n of 7 in the viewer".
- **Form:** visible labels, hints tied by `aria-describedby`, `aria-invalid` on errors, a focused error summary with links
  to each field, a busy state on submit, and a focused success message (role status).
- **Reduced motion / Tier 4:** D1 is complete with no motion. `prefers-reduced-motion` or `?reduced=1` removes the
  sheet animation. The Tier 4 Easel still is exactly the hero shown.

## 11. Performance notes (ADR-0014)
- **LCP element:** the hero `<img>` (4:5, `fetchpriority="high"`, explicit dimensions, no JS dependency). Rendition budget
  ≤ 100 KB at 828 w (AVIF in production). The prototype JPEG stand-in is `wedding-hands-held-ceremony-4x5-828.jpg` at
  96,228 B (≤ 100 KB even as JPEG). Desktop uses the 3:2 1280 w file (165 KB ≤ 200 KB).
- **Images per view at 390 × 844:** 1 above the fold. Measured with no scroll (Chromium, lazy images inside the browser's
  load-ahead distance included): home DPR 1: 10 images, 350 KB total transfer; **home DPR 2.75: 9 images, 577 KB total
  (≤ 700 KB ✔)**; story DPR 2.75: 598 KB (≤ 900 KB ✔). These are JPEG stand-ins, so production AVIF will be smaller.
- **Fonts:** 71.5 KiB on the initial route (≤ 80 KB), 1 preload of 20.5 KiB.
- **JS / CSS / HTML (prototype, gzip):** `proto.js` 2.8 KB (dialogs and form; budget 60 KB); CSS 2.5 + 3.8 = 6.3 KB (budget 30 KB); home HTML 4.8 KB (budget 40 KB). There is no motion JS.
- **Motion cost per tier (context; S1-005 owns it):** Tier 1/2 is the lazy Easel chunk after load + idle (≤ 250 KB gzip,
  0 KB textures); Tier 3 is CSS/WAAPI ≤ 30 KB; Tier 4 is 0 KB. D1 itself adds 0 KB.

## 12. Risks and limits
- A warm light wall can feel "bridal" only. Mitigated by the night band and ink theme for films and events (D2's strength
  can be the `surface.ink` theme option, see `../README.md` §4).
- Mats cost about 6 % of photo width on mobile (24 of 390 px). This is accepted as the Easel constraint
  (concepts §4.9a: ≥ 94 % width for full frames).
- Serif display at 44 px with thin strokes: checked legible at 320 px. The owner's real headlines may be longer, so the
  H1 is capped at 90 characters (content model T1 90) and uses `text-wrap: balance`.
