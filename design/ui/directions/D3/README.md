# D3 — "Almanac": an indigo field almanac

- **Task:** S1-002 · **Label:** `ui-dir-v1` (D3) · **Status:** proposal for creative review (not recommended as the base; its numbered index is recommended as the Work `list` layout, see `../README.md` §4).
- **Prototype:** `design/prototypes/ui-directions/d3/home.html` and `d3/story.html`
- **Order of design:** 390 × 844 first (§6), then 320–414, then 768 and 1440 (§7). UD-001.
- **Everything shown is PLACEHOLDER**, and the photos are CC0 demo images credited on each image (G-10).

## 1. Idea
UB as a printed **field almanac**: a book of journeys and occasions with numbered sections (01 Index of work, 02
Collections …) and numbered figures (Fig. 1 …), with text that refers to them, "(fig. 2)". Photographs **bleed off one
edge** of the page, never both, like a plate running into the gutter of a book. Colour comes from two Indian dye
materials: **neel indigo** ink on unbleached cotton paper, and **turmeric** for action on indigo. A heavy, tight grotesk
carries the headlines and a calm serif carries the reading.

Why it converts: it reads as considered and authored, which suits agencies and brands (segment A2), and the index makes
the depth of work scannable on a phone in seconds. The indigo Contact block and the turmeric WhatsApp row are the two
strongest marks on the page.

## 2. Typography (≤ 2 families)

| Role | Family | Weight | Licence | Source URL | woff2 (latin subset, measured) |
|---|---|---|---|---|---|
| Display, UI labels, buttons, wordmark | **Schibsted Grotesk** | 700 (static) | SIL OFL 1.1 | https://fonts.google.com/specimen/Schibsted+Grotesk · https://github.com/schibsted/schibsted-grotesk | 25,148 B |
| Reading text, captions | **Source Serif 4** | 400, 400 italic | SIL OFL 1.1 | https://fonts.google.com/specimen/Source+Serif+4 · https://github.com/adobe-fonts/source-serif | 20,088 B + 20,092 B |
| **Total** | 2 families, 3 files | | | | **65,328 B = 63.8 KiB ≤ 80 KB ✔** |

- The variable Schibsted file (46.8 KB) was rejected: with the serif it would total 87 KB, over budget. The static 700
  cut keeps D3 within budget.
- **Preload:** Schibsted Grotesk 700 (24.6 KiB ≤ 30 KB).
- **Devanagari:** none in either family. A Hindi companion is needed later (Q5).

### Type scale
| Role | 390 px | 1440 px |
|---|---|---|
| H1 (grotesk 700, −0.035 em) | 46 / 1.0 | 76 |
| Section H2 | 34 / 1.05 | 60 |
| Index title | 22 (lead 28) / 1.15 | 30 (lead 44) |
| UI label (Fig., kicker, facts) | 14 / 1.2, 700 caps | 14 |
| body.l (lede) | 19 / 1.55 | 19–21 |
| **body (serif)** | **18 / 1.6** (17 in the shared form/contact copy) | 18–20 |
| captions | 15 serif; credits 14 italic | same |
Body text is ≥ 16 px (measured ≥ 17 px everywhere).

## 3. Colour system and contrast

| Role | Hex | Use |
|---|---|---|
| `surface.cotton` | `#EDE8DD` | page |
| `surface.cotton-light` | `#F7F4EE` | sheet, menu |
| `ink.indigo` | `#1F2846` | text, Contact block, bands, focus ring |
| `ink.indigo-muted` | `#4A5170` | captions, meta |
| `accent.turmeric` | `#E8A923` | action **on indigo** (primary channel, play, submit), focus ring on indigo |
| `accent.turmeric-ink` | `#8A5A00` | numbers and PLACEHOLDER tags on paper (turmeric itself is too light for text on paper) |
| `band.text` / `band.muted` | `#EDE8DD` / `#B3B7CB` | text on indigo |
| `rule` | `#C9C2B2` | hairlines |

Computed by `tools/contrast.mjs`:

| Use | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| Body text (indigo) on cotton paper | `#1F2846` | `#EDE8DD` | 11.85:1 | 4.5:1 (body) | pass |
| Body text on light paper (sheet) | `#1F2846` | `#F7F4EE` | 13.19:1 | 4.5:1 (body) | pass |
| Secondary text (meta, captions, credit) on paper | `#4A5170` | `#EDE8DD` | 6.36:1 | 4.5:1 (small) | pass |
| Contact button label (paper) on indigo | `#F7F4EE` | `#1F2846` | 13.19:1 | 4.5:1 (body) | pass |
| Text on indigo band | `#EDE8DD` | `#1F2846` | 11.85:1 | 4.5:1 (body) | pass |
| Secondary text on indigo band | `#B3B7CB` | `#1F2846` | 7.28:1 | 4.5:1 (small) | pass |
| Turmeric accent text on indigo | `#E8A923` | `#1F2846` | 6.99:1 | 4.5:1 (small) | pass |
| Indigo label on turmeric (primary channel, play) | `#1F2846` | `#E8A923` | 6.99:1 | 4.5:1 (body) | pass |
| Turmeric fill vs indigo band (component) | `#E8A923` | `#1F2846` | 6.99:1 | 3:1 (ui) | pass |
| Indigo button vs paper (component) | `#1F2846` | `#EDE8DD` | 11.85:1 | 3:1 (ui) | pass |
| Input text on input | `#1F2846` | `#FFFFFF` | 14.48:1 | 4.5:1 (body) | pass |
| Input border vs input | `#5A6080` | `#FFFFFF` | 6.14:1 | 3:1 (ui) | pass |
| Input fill vs indigo band | `#FFFFFF` | `#1F2846` | 14.48:1 | 3:1 (ui) | pass |
| Error text on indigo band | `#FFB3A6` | `#1F2846` | 8.45:1 | 4.5:1 (small) | pass |
| Error border vs indigo band | `#FF8D7A` | `#1F2846` | 6.44:1 | 3:1 (ui) | pass |
| Focus ring (indigo) vs paper | `#1F2846` | `#EDE8DD` | 11.85:1 | 3:1 (ui) | pass |
| Focus ring on indigo (turmeric) vs indigo | `#E8A923` | `#1F2846` | 6.99:1 | 3:1 (ui) | pass |
| PLACEHOLDER banner text | `#EDE8DD` | `#1F2846` | 11.85:1 | 4.5:1 (small) | pass |
| Index numbers (turmeric-dark) on paper | `#8A5A00` | `#EDE8DD` | 4.85:1 | 4.5:1 (small) | pass |
| Primary channel in sheet: muted text on indigo | `#B3B7CB` | `#1F2846` | 7.28:1 | 4.5:1 (small) | pass |
| Turmeric PLACEHOLDER tag on indigo | `#E8A923` | `#1F2846` | 6.99:1 | 4.5:1 (small) | pass |

**21 pairs, 0 failures.** Turmeric `#E8A923` is **never** used as text on paper (about 1.9:1). The darker
`#8A5A00` (4.85:1) takes that role; it is the tightest pair in the system. No text sits on photographs.

## 4. Grid and spacing
- **390 px: 6 columns**, 16 px margins, 8 px gutters. The 6-column grid enables asymmetric splits a 4-column grid cannot:
  index rows are 32 px number | title | 96 px thumbnail; collection tiles run 4+2 / 2+4 / 4 centred; the story duo is 7/5.
- Images bleed: the hero is `bleed-r` (16 px left margin, flush right), the story's fig. 2 is `bleed-l` (flush left, 48 px
  right), and fig. 3 is full width.
- **768:** 32 px margins, 16 px gutters. **1024 and up: 12 columns**, 48 px margins, 24 px gutters, with a left "index
  rail" (columns 1–2) carrying section numbers and content in columns 3–12.
- Sections open with a 2 px indigo rule and are 96 px apart on desktop.

## 5. Image treatment
- No mats, no rounding, no filters. Each figure is numbered ("Fig. 1") and captioned below in serif. Credits are italic.
- Aspect rules: the hero is 4:5 on mobile and 21:9 on desktop (a wide "plate"). The lead index image is 3:2; index
  thumbnails and collection tiles are 4:5; plates are 3:2; the story uses 4:5 / 3:2 / 4:5 + 4:5.
- Text refers to figures with links: "(fig. 2)" jumps to the figure (`scroll-padding-top` keeps it clear of the header).

## 6. 390 px designs (first)

### 6.1 Home at 390 × 844: first viewport
| y (px) | Element |
|---|---|
| 0–44 | PLACEHOLDER banner |
| 44–102 | Header: `ub.` (turmeric-ink full stop) + italic serif `photography` (placeholder) · **Contact** (indigo block, 44 high) · Menu; 2 px indigo rule |
| 102–148 | "FIG. 01" |
| 148–615 | **Hero**, 374 × 467 (4:5), bleeding off the right edge, the LCP `<img>` |
| 615–660 | Caption: "LANDSCAPES AND TRAVEL · PLACEHOLDER photo · Sudarshan Bhat · CC0" |
| 660–844 | H1 "Light, land and the people in it." (placeholder) |
Measured: 468 px of photo visible, and Contact visible at 320–414.

### 6.2 Home: full order
Hero, H1, lede, **Browse the index** (indigo) / Ask about a date → **01 Index of work** (`featured.work` as a list: lead
item with a 3:2 image, then numbered rows with 4:5 thumbnails) → **02 Collections** (asymmetric tiles) → **03 Films**
(indigo band, 3:2 poster with a turmeric "Play" block) → **04 Services** (numbered 4.1–4.3) → **05 About** (text only) →
**06 Contact** (indigo band, turmeric WhatsApp row, form) → footer.

### 6.3 Project story at 390
Title first (kicker, H1, facts: Figures / Region / Year) → Fig. 1 bleeding right → intro with a "(fig. 2)" link → Fig. 2
bleeding left → serif body (18 px) → Fig. 3 full width → **duo** Figs. 4–5 (7/5) → **Plates** (2-column 3:2, labelled
"Fig. n") → credits → contact band → **Next · 02** row.
Note: D3 puts the **title before the cover** on the story page (book order), which is the opposite of D1/D2.

## 7. Desktop (1440 × 900)
The hero puts the H1 in columns 1–4, with the 21:9 plate in columns 5–12 bleeding right. Section numbers sit on the left
rail. The index becomes a 4-column row (number | title | category · year | thumbnail). Collections form an offset
12-column mosaic. The film poster sits in columns 3–11. Contact is a 5/6 split. In the story, the title is in columns
1–8, Fig. 1 in columns 3–12, text in columns 4–9 (≤ 66 ch), Fig. 2 in columns 1–6, and the duo in columns 6–12.

## 8. Wordmark (placeholder)
`ub.` in Schibsted Grotesk 700 at 30 px, −0.04 em, with the full stop in turmeric-ink, followed by `photography` in Source
Serif 4 italic at 19 px. PLACEHOLDER until the owner supplies a logo. Lowercase is a proposal only; name styling is a
brand fact for the owner to decide.

## 9. Fit with "The Easel"
It works with adaptation: the mat would be `surface.cotton-light` and the stage would need to drop the one-sided bleed
(the Easel stage spans the viewport symmetrically, concepts §4.9a). The almanac's bleed language and the Easel's centred
mat are different ideas, so the signature section would read as an inserted plate rather than the page's own grammar.

## 10. Accessibility
- Shared shell behaviour as D1 §10. Focus ring: 3 px indigo on paper (11.85:1), turmeric on indigo bands (6.99:1).
- Targets ≥ 44 px (index rows ≥ 120 px tall, play block 52 px, plates full-tile buttons). 0 under 24 px in 3 engines.
- The "(fig. 2)" link is inline in a sentence (SC 2.5.8 inline exception) and is also underlined.
- The serif reading text (18 px / 1.6) is the most comfortable long-read setting of the three directions.

## 11. Performance
- **LCP:** the hero `<img>` 4:5, `landscape-gurudongmar-lake-peaks-4x5-828.jpg` 93,537 B (≤ 100 KB). Desktop 21:9 at 1920 w
  is 188,255 B (≤ 200 KB).
- **No scroll, 390 × 844:** DPR 1: 12 images, 354 KB total; **DPR 2.75: 12 images, 636 KB (≤ 700 KB ✔)**; story DPR 2.75:
  818 KB (≤ 900 KB ✔, the heaviest page of the three, because the story starts with text and so more figures fall
  inside the load-ahead distance).
- Fonts 63.8 KiB, 1 preload. CSS gzip 2.5 + 3.8 KB. JS 2.8 KB gzip.

## 12. Risks
Indigo and turmeric can tip into "heritage craft" cliché if the owner's work is mostly modern weddings; the almanac voice
needs the owner to write captions (it is weaker with empty captions); and a title-first story delays the first
photograph on mobile (240–461 px of photo visible on the story's first viewport, versus 458 in D1).
