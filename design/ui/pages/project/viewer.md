# Gallery viewer — page-level spec (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review, **v1.1 (S2-014 rework attempt 2)**. Delta from v1: film-pill position marked conditional (DEF-S2-014-06), viewer film loading/playing states drawn and the pill kept inside its slot (DEF-03), compact-cap More band (DEF-07, ds-v1.3 §4.1 at 548c1c4), Tab order incl. film controls (CR-7 accepted). Builds on `design/design-system/components/viewer.md` (ds-v1.2 as committed at 09668b2 by S2-020, in review; §4.1 there adopts the same DA-6 reservation and 102 / 66 px caps as this page) and `design/motion/portfolio.md` §2–§3 (approved). This file is the S3 page-level application; the details that still differ from viewer.md are listed in §8. Builder tasks: S3-011 (viewer), S3-016 (slideshow).
- **Prototype:** `design/prototypes/ui-portfolio/project.html`, opened from any gallery tile. Query aids (prototype only): `?viewer=g-reception:2` open · `&play=1` playing · `&ended=1` ended · index 7 long caption (More) · `&more=1` expanded · index 8 film item · `&zoom=1` zoomed · `?viewer=g-reception:5&err=1` error · `:0` first item.

## 1. Anatomy at 390 × 844 (measured)
```
y 0–56     toolbar     "3 of 15" (type.ui, viewer.muted 8.00:1) · [▶ Play] 96×44 at x 178 · Zoom 44×44 · Close 44×44 (x 334)
y 56–686   photo area  630 tall, object-fit: contain, never cropped, nothing drawn over it
y 686–788  caption     RESERVED 102 px for this viewer instance (§2): caption type.fine 14/1.45 viewer.text; credit + PLACEHOLDER tag (viewer.muted / placeholder.ink 10.11:1)
y 788–844  nav row     Prev 56×56 (x 12) · centre slot (film Play pill on film items, **never on the poster**: CR-1 bound by portfolio-motion-v3 at `1e56ddc` and component `viewer.md` §2 ds-v1.4) · Next 56×56 (x 322)   + safe-area-inset-bottom
```
A 3:2 photograph shows at 390 × 260; a 4:5 at 390 × 488; a 2:3 at 390 × 585 — all whole, inside the 630 px area.

## 2. Fixed caption reservation (DA-6) — the chosen cap
**Rule.** The photo area keeps **one height for the whole viewer instance**: at open, the caption block is reserved at the height of the **tallest caption + credit among this gallery's items**, measured once in an off-screen sizer at the caption width, **capped**:

| Viewport | Cap (`R` max) | What the cap holds | More |
|---|---|---|---|
| < 1024, or ≥ 1024 portrait, height ≥ 400 | **102 px** = 10 + 4 lines × 20.3 + 10 (four lines of `type.fine`, credit included) | a caption of up to 3 lines plus a 1-line credit | items taller than the cap show **collapsed**: caption clamped to 2 lines, then the credit row on 1 line: the **PLACEHOLDER tag leads the row and never shrinks** (`flex: none`), only the credit text ellipsises, and a **More** button (64 × 44) ends the row: anchored at R's right − 8 and **bottom − 8** (y 50–94), so it is **8 px from the Next target**; the clamped caption and the credit row end 72 px before R's inner edge, and the label's line box is the credit row's (ds-v1.4 §4.1, DEF-S2-022-01 / -02; G-10) |
| < 1024 and height < 400 (landscape phones) | **66 px** (2 lines + gap + padding) | a 1-line caption plus the credit row | caption clamped to **1 line**, then the credit row. More (64 × 44) is anchored at R's right − 8 and **bottom − 8** and spans y 14–58, so it is **8 px from the Next target**; **both the caption line and the credit row end 72 px before R's inner edge** (64 + 8), and the label sits on the credit row (ds-v1.4 §4.1; was bottom 0, y 22–66, in ds-v1.3). Measured at 844 × 390 in the S2-024 specimen (`design/prototypes/ui-home/viewer-caption.html`): R 66, no text under More, tag inside the block |
| ≥ 1024 landscape (1440 × 900) | **no reservation**: the caption is a fixed 320 px column to the right of the photo, so the photo box never depends on the caption | the whole caption (300 characters ≈ 7 lines at 17 px) | **never shown** |

- **ds-v1.4 note (S2-024; REV-S2-022-01 DEF-S2-022-01, -02):** only the More placement wording in the two rows above changed. **Caps (102 / 66), R and the photo areas are unchanged**, as are the "What the cap holds" cells; the component rule is `design/design-system/components/viewer.md` §4.1 (ds-v1.4).
- A gallery whose captions are all short reserves less (one caption line + credit = 65 px), so short-caption galleries get bigger photographs.
- Shorter captions sit at the top of the block; the rest is ink.
- The reservation is recomputed only on resize or orientation change (with the §2.6 guard moments), **never on a step**.
- **Why 102 and not the ~140 px tallest caption** (the reviewer's consideration in REV-S2-015-02): measured photo area at 390 × 844 is **630 px** with the cap vs 592 with 140; at 375 × 667 **453** vs 415; at 320 × 568 **354** vs 316. One long caption no longer shrinks every photograph in the gallery; the long text is one tap away.
- **More / Less** (`aria-expanded`, `aria-controls` → the caption): expanding is a visitor action at rest. The block grows to the item's full height **instantly** (the photo area shrinks once, then stays), button reads "Less". **Any step collapses it first** and restores the reserved height, so a change never runs while expanded (portfolio.md §2.1). The full caption is always in the DOM and read by screen readers through `aria-describedby`; collapsing is visual only.
- Measured (`measure.json` → `viewer`): reserved 102 at 390 × 844, 375 × 667, 320 × 568 and 768 × 1024 (tallest caption in the Reception gallery 207 px); the photo area height is **identical across steps** including onto the long-caption item (630 / 453 / 354 / 810); at 1440 × 900 the photo area is 976 × 788 for every item and the caption column grows from 77 to 356 px without touching it.

## 3. Variants by width
| Width | Layout |
|---|---|
| 320 × 568 | as 390; photo area 354; Play stays 96 wide (counter, Play, Zoom, Close fit: x 108–308) |
| 390 (origin) | §1 |
| 768 × 1024 | Prev / Next move to the photo edges, vertically centred, 56 × 56, outside the image box (photo area 656 × 810); caption below with the same cap, inline padding 56; nav row keeps 56 px for the film pill |
| 1024+ landscape, 1440 × 900 | columns: Prev 72 · photo · Next 72 · caption 320. Caption text at `type.body` 17. Toolbar right-aligned; Play at x 1228 |
| 1920 | as 1440; the photo area simply grows |

## 4. Controls, states, keyboard, touch (viewer.md as written, plus the details below)
- **Play / Pause** (UD-004 F4): one toggle, same position and size (96 × 44); visible word "Play" / "Pause" + glyph; **accessible name "Play slideshow" / "Pause slideshow"** (visible word + visually hidden " slideshow", so the name contains the label, SC 2.5.3). Never hover-only. States drawn: **paused/stopped** (`ui-portfolio-viewer-open-*.png`), **playing** (`…-playing-*.png`, name "Pause slideshow", slide region `aria-live="off"`, status "Slideshow playing"), **ended** (`…-ended-*.png`, at 15 of 15: name "Play slideshow", status "Slideshow ended", Next `aria-disabled`; measured in `viewer.slideshowEnd`). Single item: no Play, no Prev/Next.
- **Slideshow timing:** 5 s dwell (`motion.slideshow.interval`), 200 ms change at T1–T3, instant at T4; **a manual step stops the slideshow** (measured: after → while playing, name back to "Play slideshow", status "Slideshow paused", region polite and rewritten "Film 9 of 15: …"); pauses on zoom, tab hidden, and on reaching a film ("Slideshow paused at a film").
- **Zoom:** "Zoom in" / "Zoom out" 44 × 44; 2× (pinch 1–3×); drag or arrow keys pan; swipe does not navigate while zoomed; Prev/Next reset zoom.
- **Keyboard:** ← / → step (pan when zoomed), Escape closes and stops, Tab order **Play → Zoom → Close → More (when shown) → Prev → film pill, or Pause film → Captions → Full screen while the film plays (film items) → Next** (CR-7, accepted), native modal trap. On open focus goes to **Close**; on close focus returns to the originating tile (measured at all five sizes).
- **Touch:** horizontal swipe with the gesture tokens (start > 20 px from the photo edges, commit |dx| ≥ 32 and ≥ 1.5 |dy| within 500 ms); no swipe-down-to-close; pinch zoom; double-tap not required.
- **Loading:** counter and caption update at once; the photo area shows the target's `dominant_color` (LQIP at T1–T3) until decoded, then the change (DA-3 timings apply: 200 ms to the LQIP, 150 ms sharpen). No spinner.
- **Error:** the photo area shows "This photograph could not be loaded." and the alt text, centred, `type.fine`; caption, credit and navigation continue (`…-error-*.png`).
- **Film item** (`…-film-*.png`): the poster is shown whole like a photograph. **Pill position: nav-row centre slot (CR-1, resolved in ds-v1.4).** CR-1 was accepted on design merit (REV-S2-014-01 §6) and now binds: the motion-designer's position-only amendment (portfolio-motion-v3 §2.1 / V7) was approved at `1e56ddc` (S2-023, REV-S2-023-01), and component `viewer.md` §2 states the slot in ds-v1.4 (S2-024; DEF-S2-014-06). S3-011 builds the **Play film pill in the nav-row centre slot**, below the photo, never on the poster (D1; it also keeps the photo area free). The poster-centre fallback is withdrawn. It never autoplays; reaching it during a slideshow pauses the show.
  - **States (DEF-03):** *poster* → pill "Play film 0:42"; *loading* (F2) → the same pill reads "Loading film", `aria-disabled`, static muted disc, focus stays, no live region; *playing* (F3) → the pill is replaced **in the same slot** by a 3-button "Film controls" group (Pause film / Play film, Captions `aria-pressed`, Full screen; 44 × 44, 8 apart = 148 px, fits between Prev and Next at 320), the picture plays in the photo area (prototype: the poster as a labelled stand-in frame, credit tag "Stand-in frame"), focus moves to Pause if it was on the pill; stepping away pauses the film (V7) and re-renders the slot. The slot's max width is the nav row minus Prev, Next and 16 px, so nothing in it can cover Prev or Next. Measured and captured at 320 × 568, 390 × 844 and 1440 × 900 (`ui-portfolio-viewer-film{,-loading,-playing}-*.png`; numbers in `screenshots/viewer-film.json`). Full table: `../films/player-states.md` §7.
- **Placeholder:** the credit line carries the "Demo image" tag in `color.placeholder.ink`.

## 5. ARIA and announcements
`<dialog aria-label="Photo viewer, <gallery heading>">` via `showModal()`; photo area `aria-describedby` → caption; slide region (visually hidden, polite; off while playing): "Photograph 3 of 15: <alt>" / "Film 9 of 15: <title>"; status region (polite): Slideshow playing / paused / paused at a film / ended. Buttons native with the names above.

## 6. Motion and Tier 4 (from portfolio.md, unchanged)
Open: 240 ms opacity on the dialog (no thumbnail flight); change: 200 ms fade of the opaque incoming slide only; ≤ 2 completions per 1000 ms (VL); Tier 4 / reduced motion: instant open and cuts, the slideshow still works (cuts). Nothing is ever painted over the photograph being viewed.

## 7. Contrast (ink surface)
Caption 14.86:1 · counter/credit 8.00:1 · controls and Play label 14.86:1 · focus ring 14.86:1 · PLACEHOLDER 10.11:1 · disabled chevron `color.disabled.text.ink` (8.00:1, shown with `aria-disabled`, still focusable).

## 8. Change requests for viewer.md (S2-020) and open items
| ID | viewer.md section | Request |
|---|---|---|
| ~~CR-5 (DA-6)~~ | §4.1 | **Already adopted in ds-v1.2** (S2-020, 09668b2): same 102 / 66 caps, 1-line compact clamp and un-truncated PLACEHOLDER tag. This page and the prototype match it (both coordination details fixed in the prototype). Only open item: §1 of viewer.md still says "Height grows with text (≤ ~7 lines)" in the anatomy; suggest aligning it to §4.1 |
| **CR-1** (accepted on merit, REV-S2-014-01 §6; **resolved**: portfolio-motion-v3 approved at `1e56ddc`, component `viewer.md` §2 updated in ds-v1.4, S2-024) | §2 film item | *History:* ds-v1.2 kept the pill "centred on the poster" in the viewer and raises moving it as an open question (it would touch the approved motion facade, portfolio.md V7 / F1–F6). This page proposes the **nav-row centre slot** below the photo area (D1 no-control-on-photographs; it also keeps the photo area free). Needs a ruling from the creative reviewer and, if accepted, a motion-designer note that F1–F6 are unchanged except the pill's position (the pill is still removed when the film starts). If refused, the prototype moves the pill onto the poster centre; no other change. `matted-print.md` already says "below the poster" in ds-v1.2 |
| **CR-7** (accepted) | §5 Tab order | "caption links" → "More (when shown)"; add "film pill / film controls (film items)" between Prev and Next. Applied on this page; the component change is routed to the ds patch |
| — | §3 loading | DA-3 wording (150 ms sharpen) as ruled in REV-S2-015-01 |
