# D2 — "Projection Room": the screening room and the contact sheet

- **Task:** S1-002 · **Label:** `ui-dir-v1` (D2) · **Status:** proposal for creative review (not recommended as the base; its film treatment is recommended as the `surface.ink` theme, see `../README.md` §4).
- **Prototype:** `design/prototypes/ui-directions/d2/home.html` and `d2/story.html`
- **Order of design:** 390 × 844 first (§6), then 320–414, then 768 and 1440 (§7). UD-001.
- **Everything shown is PLACEHOLDER**, and the photos are CC0 demo images credited on each image (G-10).

## 1. Idea
UB as a **screening room**. The page is projection black, photographs run **full-bleed, edge to edge** like frames on a
screen, and work is laid out as a **contact sheet**: a 2-column grid with 2 px black gutters and edge-print numbering
(FR 01, FR 02 …). Sections are reels (Reel 01 Selected work, Reel 02 Films). One **safelight amber** marks every action.
Films get first-class treatment: a large 16:9 poster with a 72 px amber play disc. Type is condensed, uppercase and
cinematic, like title cards.

Why it converts: dark surrounds make photographs look luminous on OLED phones, films are unmistakably part of the offer
(cinematography is half the business), and amber is the only warm UI colour on screen, so Contact and Plan a shoot
are impossible to miss.

## 2. Typography (≤ 2 families)

| Role | Family | Weight | Licence | Source URL | woff2 (latin subset, measured) |
|---|---|---|---|---|---|
| Display (titles, reels, buttons, frame numbers, wordmark) | **Barlow Condensed** | 600 | SIL OFL 1.1 | https://fonts.google.com/specimen/Barlow+Condensed · https://github.com/jpt/barlow | 22,308 B |
| Text and UI | **Barlow** | 400, 500 | SIL OFL 1.1 | https://fonts.google.com/specimen/Barlow · https://github.com/jpt/barlow | 22,196 B + 22,008 B |
| **Total** | 2 families, 3 files | | | | **66,512 B = 65.0 KiB ≤ 80 KB ✔** |

- **Preload:** Barlow Condensed 600 (21.8 KiB ≤ 30 KB), which sets the H1 and the Contact label.
- Barlow is one superfamily cut in two widths (two Google Fonts families). It counts as 2 families under ADR-0014.
- **Devanagari:** none. A Hindi release would need a companion face (Q5).

### Type scale
| Role | 390 px | 1440 px |
|---|---|---|
| H1 (uppercase condensed) | 56 / 0.92 | 104 |
| Section H2 | 44 / 0.95 | 72 |
| Frame title, film title | 21–28 / 1.05 | 28–32 |
| Reel label / frame number | 15, +0.14–0.2 em, amber | 15 |
| body.l (lede) | 18 / 1.5 | 18–20 |
| **body** | **17 / 1.55** | 17–19 |
| secondary (edge print, meta, credits) | 14 | 14 |
Body text is ≥ 16 px (measured 17 px everywhere).

## 3. Colour system and contrast

| Role | Hex | Use |
|---|---|---|
| `surface.ink` | `#0E0E0D` | page (projection black) |
| `surface.ink-raised` | `#1A1917` | sheet, frame captions, contact band |
| `text` | `#EDE9E0` | screen white |
| `text.muted` | `#A8A296` | edge print, meta, credits |
| `accent.safelight` | `#F2A63A` | every action: Contact, Plan a shoot, play, primary channel, reel labels |
| `on-accent` | `#121110` | text on amber |
| `rule` | `#3A3833` | hairlines (decorative) |
| `focus` | `#FFFFFF` | focus ring |
| `error` | `#FF9A85` | form errors |

Computed by `tools/contrast.mjs`:

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body text on screen black | `#EDE9E0` | `#0E0E0D` | 15.94:1 | 4.5:1 (body) | pass |
| Secondary text (edge print, meta, credit) on black | `#A8A296` | `#0E0E0D` | 7.61:1 | 4.5:1 (small) | pass |
| Body text on surface | `#EDE9E0` | `#1A1917` | 14.50:1 | 4.5:1 (body) | pass |
| Secondary text on surface (sheet rows) | `#A8A296` | `#1A1917` | 6.92:1 | 4.5:1 (small) | pass |
| Amber button label | `#121110` | `#F2A63A` | 9.24:1 | 4.5:1 (body) | pass |
| Amber text (frame numbers, links) on black | `#F2A63A` | `#0E0E0D` | 9.46:1 | 4.5:1 (small) | pass |
| Amber text on surface | `#F2A63A` | `#1A1917` | 8.61:1 | 4.5:1 (small) | pass |
| Amber button vs black (component boundary) | `#F2A63A` | `#0E0E0D` | 9.46:1 | 3:1 (ui) | pass |
| Input text on input | `#EDE9E0` | `#24231F` | 12.98:1 | 4.5:1 (body) | pass |
| Input border vs page | `#8A857A` | `#0E0E0D` | 5.26:1 | 3:1 (ui) | pass |
| Input border vs input fill | `#8A857A` | `#24231F` | 4.28:1 | 3:1 (ui) | pass |
| Error text on black | `#FF9A85` | `#0E0E0D` | 9.39:1 | 4.5:1 (small) | pass |
| Focus ring (white) vs black | `#FFFFFF` | `#0E0E0D` | 19.31:1 | 3:1 (ui) | pass |
| Focus ring around amber button (ring sits on the 2 px black offset gap) | `#FFFFFF` | `#0E0E0D` | 19.31:1 | 3:1 (ui) | pass |
| PLACEHOLDER banner text | `#EDE9E0` | `#2A2925` | 12.02:1 | 4.5:1 (small) | pass |
| Ghost button border vs black | `#EDE9E0` | `#0E0E0D` | 15.94:1 | 3:1 (ui) | pass |
| Frame-number chip on thumbnails (solid chip, never on the photo) | `#EDE9E0` | `#0E0E0D` | 15.94:1 | 4.5:1 (small) | pass |
| Next-reel title (40 px) over photo: worst case = white pixel × 0.55 opacity under a 60 % black scrim = `#383838` | `#FFFFFF` | `#383838` | 11.73:1 | 3:1 (large) | pass |

**18 pairs, 0 failures.** The one place text meets a photograph (the "Next reel" banner) uses a dimmed image plus a
gradient scrim. Its worst case is computed above.

**Outdoor-legibility caveat (honest):** a dark UI passes WCAG by a wide margin, but in direct sunlight on a mid-range LCD
phone, dark pages reflect more glare and look washed out. This is why D2 is not the recommended base.

## 4. Grid and spacing
- **390 px:** text uses a 16 px margin. Photographs ignore the margin and run full-bleed. The **contact-sheet grid** has 2
  columns with 2 px gutters; the lead frame spans both columns at 3:2, and the others are 4:5 with captions on
  `surface.ink-raised`.
- **768 px:** 3 columns, with the lead frame spanning 2 × 2.
- **1024 px and up:** 4-column contact sheet; text on a 7/5 split; a 48 px margin. Section heads are flex (title left,
  intro right).
- Rhythm: sections 64 px apart (112 px on desktop); frames are separated only by 2 px of black, like a strip.

## 5. Image treatment
- **Full-bleed, no mat, no rounding, no filters.** A frame's edge is the screen's edge.
- Hero: 4:5 portrait crop on mobile (390 × 488), 16:9 on desktop (capped at `100vh − 220 px` so the title shows).
- Story "scenes": alternating full-bleed 4:5, a 2-up strip, and full-bleed landscape at its own shape. The contact
  strip of all 8 frames uses a 4-column grid with **solid** number chips.
- Captions: an "edge print" line under each frame (frame number in amber, category and credit in muted), never over the photo.
- Loading: dominant colour behind each image; explicit dimensions.

## 6. 390 px designs (first)

### 6.1 Home at 390 × 844: first viewport
| y (px) | Element |
|---|---|
| 0–44 | PLACEHOLDER banner |
| 44–100 | Header: boxed `UB` monogram + `PHOTOGRAPHY` (placeholder) · **CONTACT** (amber, 44 high) · Menu |
| 100–588 | **Hero frame**, full-bleed 390 × 488 (4:5), the LCP `<img>` |
| 588–658 | Edge print: "FR 01 · Events and festivals · PLACEHOLDER photo · Igor Ovsyannykov · CC0" |
| 658–844 | Kicker and H1 "EVERY FRAME, A FEELING." (placeholder copy) |
Measured: 488 px of photo visible, and Contact fully visible at 320–414.

### 6.2 Home: full order
Hero → H1, lede, **Plan a shoot** (amber) / Watch films (ghost) → **Reel 01 Selected work** (contact sheet: 1 wide + 4
frames + an "All work" tile) → **Reel 02 Films** (full-bleed 16:9 poster, 72 px play disc, tap-to-play note) → **Index:
Collections** (numbered list rows, 64 px) → **Bookings: Services** (three tiles) → **Director's note: About** (text only) →
**Bookings open** contact band (four channels, amber WhatsApp row, form) → footer.

### 6.3 Project story at 390
Full-bleed cover with "FR 01 / 08" → title (56 px condensed) and facts (Frames / Place / Year) → intro → **Scene 02**
full-bleed 4:5 → title-card paragraph (17 px, ~24 em measure) → **2-up strip** (Scenes 03–04) → **Scene 05** full-bleed
landscape → **All 8 frames** (4-column contact strip, solid number chips; viewer in S1-007) → **end credits** (centred,
cinema style) → contact band "Planning a night like this?" → **Next reel** banner (dimmed photo with scrim, 40 px title).

## 7. Desktop (1440 × 900)
Inline nav, with Contact as an amber block. The hero runs full-bleed 16:9 under the header with the H1 at 104 px below it
on a 7/5 split with the lede and CTAs. The contact sheet has 4 columns. The film poster runs full width with a 104 px
play disc. Collections sit in two columns of index rows, and services in 3 tiles. Contact is a 5/6 split. In the story,
scenes are offset (50 % width at column 2), the strip sits right, the contact strip has 8 columns and the end credits
3 columns.

## 8. Wordmark (placeholder)
`UB` boxed in a 2 px frame (like a reel can label) + `PHOTOGRAPHY` at +0.22 em, both Barlow Condensed 600.
PLACEHOLDER until the owner supplies a logo.

## 9. Fit with "The Easel"
The Easel's mat would be dark (`surface.ink-raised`) and its blades dark grey. The concept works, but its light-paper
print metaphor is weaker on black: the "white border becomes the exhibition mat" idea (concepts §4.2) loses its paper.
D2's full-bleed habit also conflicts with the 12 px mat. The hero must become a matted stage when the signature section
is used, so the hero and the rest of the page then speak two languages. This is the second reason D2 is not the base.

## 10. Accessibility
- Focus order, dialogs, no-JS fallback, form states and alt-text rules are the same as D1 §10 (shared shell).
- Focus ring: 3 px white with a 2 px offset (19.31:1 on black).
- Targets: all ≥ 44 px (Contact 44 high, play 72 px, channel rows ≥ 64, collection rows ≥ 64). 0 targets under 24 px
  (checked in Chromium, Firefox and WebKit).
- Uppercase condensed display is used only for short titles (≤ 6 words). Body copy is sentence case, Barlow 17 px.
- `color-scheme: dark` is set so native form controls (date picker) render dark.
- Reduced motion / Tier 4: complete with no motion. The film is a poster plus a button, with 0 video bytes before a tap.

## 11. Performance
- **LCP:** the hero `<img>` 4:5, `event-prayer-candles-4x5-828.jpg` 96,185 B (≤ 100 KB as JPEG). Desktop 16:9 at 1920 w is
  186,572 B (≤ 200 KB).
- **No scroll, 390 × 844:** DPR 1: 7 images, 259 KB total; **DPR 2.75: 7 images, 549 KB (≤ 700 KB ✔)**; story DPR 2.75:
  684 KB (≤ 900 KB ✔).
- Fonts 65.0 KiB, 1 preload. CSS gzip 2.5 + 3.5 KB. JS 2.8 KB gzip.
- Full-bleed frames make every image wider than in D1/D3, so D2 is the most bandwidth-sensitive direction on dense screens.

## 12. Risks
Outdoor glare (§3); the hero's language conflicts with the Easel (§9); and uppercase condensed type can read as
"sports/event poster" if overused. Dark sites are also the commonest photography-portfolio idiom (research R13), so
D2 is the least distinctive of the three.
