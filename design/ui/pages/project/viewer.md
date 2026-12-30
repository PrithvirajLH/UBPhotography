# Gallery viewer — page-level spec (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review, **v1.1 (S2-014 rework attempt 2)**. Delta from v1: film-pill position marked conditional (DEF-S2-014-06), viewer film loading/playing states drawn and the pill kept inside its slot (DEF-03), compact-cap More band (DEF-07, ds-v1.3 §4.1 at 548c1c4), Tab order incl. film controls (CR-7 accepted). Builds on `design/design-system/components/viewer.md` (ds-v1.2 as committed at 09668b2 by S2-020, in review; §4.1 there adopts the same DA-6 reservation and 102 / 66 px caps as this page) and `design/motion/portfolio.md` §2–§3 (approved). This file is the S3 page-level application; the details that still differ from viewer.md are listed in §8. Builder tasks: S3-011 (viewer), S3-016 (slideshow).
- **Change note, v1.2 (S2-026, ui-portfolio-v1.1):** these changes come from REV-S2-024-01 (DEF-S2-024-01 with O-6, OQ-2 and OQ-4), REV-S2-014-02 (DEF-S2-014-11) and REV-S2-023-01 (O-2).
  - §1 adds the nav-row stacking and inset-ring rule, which covers the viewport bottom edge.
  - §2's two More cells now say "8 px from the nav row", and the compact cell states the single 844 × 390 nav layout.
  - §3 adds the < 768 landscape row and the 844 × 390 row.
  - §4 adds the slot Tab order, the pill fit row and the complete film states (playing sets, cues, ended, error, slideshow toggle, CR-1 fallback).

  Caps, R values and photo areas are unchanged. The ui-portfolio prototype now places More at R − 8, as §2 and component §4.1 require (OQ-2).
- **Prototype:** `design/prototypes/ui-portfolio/project.html`, opened from any gallery tile. Query aids (prototype only): `?viewer=g-reception:2` open · `&play=1` playing · `&ended=1` ended · index 7 long caption (More) · `&more=1` expanded · index 8 film item (`&vfilm=loading|playing|ended|error`, `&cc=1` captions on) · `&zoom=1` zoomed · `?viewer=g-reception:5&err=1` error · `:0` first item.

## 1. Anatomy at 390 × 844 (measured)
```
y 0–56     toolbar     "3 of 15" (type.ui, viewer.muted 8.00:1) · [▶ Play] 96×44 at x 178 · Zoom 44×44 · Close 44×44 (x 334)
y 56–686   photo area  630 tall, object-fit: contain, never cropped, nothing drawn over it
y 686–788  caption     RESERVED 102 px for this viewer instance (§2): caption type.fine 14/1.45 viewer.text; credit + PLACEHOLDER tag (viewer.muted / placeholder.ink 10.11:1)
y 788–844  nav row     Prev 56×56 (x 12) · centre slot (film Play pill on film items, **never on the poster**: CR-1 bound by portfolio-motion-v3 at `1e56ddc` and component `viewer.md` §2 ds-v1.4) · Next 56×56 (x 322)   + safe-area-inset-bottom
```
A 3:2 photograph shows at 390 × 260; a 4:5 at 390 × 488; a 2:3 at 390 × 585 — all whole, inside the 630 px area.

**Nav row: stacking and focus rings (v1.2, S2-026; REV-S2-024-01 DEF-S2-024-01 and O-6).** Two rules close the defect, and S3-011 builds both:
1. **Stacking.** The nav row's controls (Prev, the centre slot and Next) are positioned with `z-index: 1`, so they paint **above R**. R has to be positioned to anchor More (component `viewer.md` §4.1), and without this rule it painted over the top of Next's ring. Nothing in R can cover a nav control or its ring.
2. **Every nav-row ring stays inside the 56 px row.** The rings never depend on the viewport edge or on `safe-area-inset-bottom` (O-6: the row is the last thing on screen, and the inset is 0 on many Android phones and on desktop).
   - **Prev and Next** (56 × 56 targets that fill the row) draw the site ring **inset**: the same 3 px ring (`border.focus.width`), with `outline-offset` = −(`border.focus.width` + `border.focus.offset`) = **−5 px**. The ring sits 2–5 px inside the target edge, so 2 px of ink separate it from R above, the viewport bottom below and the screen sides.
   - **Slot controls** (the film pill, film controls and Try again) are **44 px tall**, so their normal outside ring (2 + 3 = 5 px) ends 1 px inside the row.
   - The same applies at ≥ 768, where Prev and Next sit at the photo edges.

   **Measured** (`design/prototypes/ui-portfolio/screenshots/s2-026-measure.json` → `ring`; the same in the ui-home specimen):
   - At 390 × 844, Next's ring is x 324–376, y 790–842: **10 px clear of More** (More's bottom edge is at y 780), 2 px above the viewport bottom, and whole. `elementFromPoint` on each of the four ring bars returns Next, not R.
   - At 320 × 568 it is also 10 px clear.
   - At 844 × 390 Next is at the photo edge (§3), 94 px from More. The specimen at 844 × 390 keeps Next in the row (the < 768 compact case), and there it is again 10 px clear.

   This replaces the component §4.1 sentence "Next's outside focus ring (3 + 2 = 5 px) therefore ends 3 px below the More box". The More-to-Next target gap (8 px) is unchanged. The `focus-ring.md` §4 rule "the ring reaches 5 px outside the element" gains this viewer exception; it is routed as an open item, because that section is outside S2-026's paths.

## 2. Fixed caption reservation (DA-6) — the chosen cap
**Rule.** The photo area keeps **one height for the whole viewer instance**: at open, the caption block is reserved at the height of the **tallest caption + credit among this gallery's items**, measured once in an off-screen sizer at the caption width, **capped**:

| Viewport | Cap (`R` max) | What the cap holds | More |
|---|---|---|---|
| < 1024, or ≥ 1024 portrait, height ≥ 400 | **102 px** = 10 + 4 lines × 20.3 + 10 (four lines of `type.fine`, credit included) | a caption of up to 3 lines plus a 1-line credit | items taller than the cap show **collapsed**: caption clamped to 2 lines, then the credit row on 1 line: the **PLACEHOLDER tag leads the row and never shrinks** (`flex: none`), only the credit text ellipsises, and a **More** button (64 × 44) ends the row: anchored at R's right − 8 and **bottom − 8** (y 50–94), so 8 px of ink separate it from the nav row: from the **Next target** where Prev and Next sit in the row (< 768 wide), or from the centre slot at ≥ 768, where they sit at the photo edges (§3); the clamped caption and the credit row end 72 px before R's inner edge, and the label's line box is the credit row's (ds-v1.4 §4.1, DEF-S2-022-01 / -02; G-10) |
| < 1024 and height < 400 (landscape phones) | **66 px** (2 lines + gap + padding) | a 1-line caption plus the credit row | caption clamped to **1 line**, then the credit row. More (64 × 44) is anchored at R's right − 8 and **bottom − 8** and spans y 14–58, so **8 px of ink separate it from the nav row**. **Both the caption line and the credit row end 72 px before R's inner edge** (64 + 8), and the label sits on the credit row (ds-v1.4 §4.1; was bottom 0, y 22–66, in ds-v1.3). **Nav layout (OQ-4, one statement in all three documents):** at **844 × 390** (≥ 768 wide) Prev and Next sit **at the photo edges, vertically centred, 56 × 56**, outside the image box, and the nav row 334–390 holds only the centre slot, so More is 8 px above the slot row. Only **below 768 wide** (for example 667 × 375 or 568 × 320) do Prev and Next stay in the row, where More is 8 px from the **Next target**. Measured at 844 × 390 in the ui-portfolio viewer: R 268–334, More 772–836 × 282–326, slot row from 334, Prev 0–56 and Next 788–844 at y 134–190 (centre 162 = photo centre). The ui-home specimen (`design/prototypes/ui-home/viewer-caption.html`) deliberately keeps Next in the row at 844 × 390 to test the < 768 case: R 66, no text under More, tag inside the block, More 8 px from Next |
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
| < 768 wide, landscape (667 × 375, 568 × 320) | compact cap 66; Prev / Next stay **in the nav row** at the edges (as 390); slot W = viewport − 152 |
| 768 × 1024 | Prev / Next move to the photo edges, vertically centred, 56 × 56, outside the image box (photo area 656 × 810); caption below with the same cap, inline padding 56; nav row keeps 56 px for the film pill |
| **844 × 390** (≥ 768, < 400 tall; OQ-4) | **Prev / Next at the photo edges, vertically centred, 56 × 56, outside the image box** (the ≥ 768 rule; Prev x 0–56, Next x 788–844, y 134–190); photo area 732 × 212 (x 56–788, y 56–268); R = compact cap 66 (y 268–334); **the nav row 334–390 holds only the centre slot**, centred under the photo (W 820). Same layout as component `viewer.md` §3 and `design/motion/portfolio.md` §2.1 table at `5828b4a` (line 429) |
| 1024+ landscape, 1440 × 900 | columns: Prev 72 · photo · Next 72 · caption 320. Caption text at `type.body` 17. Toolbar right-aligned; Play at x 1228 |
| 1920 | as 1440; the photo area simply grows |

## 4. Controls, states, keyboard, touch (viewer.md as written, plus the details below)
- **Play / Pause** (UD-004 F4): one toggle, same position and size (96 × 44); visible word "Play" / "Pause" + glyph; **accessible name "Play slideshow" / "Pause slideshow"** (visible word + visually hidden " slideshow", so the name contains the label, SC 2.5.3). Never hover-only. States drawn: **paused/stopped** (`ui-portfolio-viewer-open-*.png`), **playing** (`…-playing-*.png`, name "Pause slideshow", slide region `aria-live="off"`, status "Slideshow playing"), **ended** (`…-ended-*.png`, at 15 of 15: name "Play slideshow", status "Slideshow ended", Next `aria-disabled`; measured in `viewer.slideshowEnd`). Single item: no Play, no Prev/Next.
- **Slideshow timing:** 5 s dwell (`motion.slideshow.interval`), 200 ms change at T1–T3, instant at T4; **a manual step stops the slideshow** (measured: after → while playing, name back to "Play slideshow", status "Slideshow paused", region polite and rewritten "Film 9 of 15: …"); pauses on zoom, tab hidden, and on reaching a film ("Slideshow paused at a film").
- **Zoom:** "Zoom in" / "Zoom out" 44 × 44; 2× (pinch 1–3×); drag or arrow keys pan; swipe does not navigate while zoomed; Prev/Next reset zoom.
- **Keyboard:** ← / → step (pan when zoomed), Escape closes and stops, Tab order **Play → Zoom → Close → More (when shown) → Prev → centre slot → Next** (CR-7, accepted), native modal trap. On film items the slot holds **the film pill**; while the film plays it holds **Pause film → Captions → (Mute) → Full screen** below W 416, or **Pause film → Seek → Captions → Mute → Full screen** at W ≥ 416; on error it holds **Try again** (player-states.md §7.4). More is not shown while a film plays or errors. The slideshow toggle and Zoom stay in the order, `aria-disabled`, while a film is open (§4 film item). On open focus goes to **Close**; on close focus returns to the originating tile (measured at all five sizes).
- **Touch:** horizontal swipe with the gesture tokens (start > 20 px from the photo edges, commit |dx| ≥ 32 and ≥ 1.5 |dy| within 500 ms); no swipe-down-to-close; pinch zoom; double-tap not required.
- **Loading:** counter and caption update at once; the photo area shows the target's `dominant_color` (LQIP at T1–T3) until decoded, then the change (DA-3 timings apply: 200 ms to the LQIP, 150 ms sharpen). No spinner.
- **Error:** the photo area shows "This photograph could not be loaded." and the alt text, centred, `type.fine`; caption, credit and navigation continue (`…-error-*.png`).
- **Film item** (`…-film-*.png`): the poster is shown whole like a photograph. **Pill position: nav-row centre slot (CR-1, resolved in ds-v1.4).** CR-1 was accepted on design merit (REV-S2-014-01 §6) and now binds: the motion-designer's position-only amendment (portfolio-motion-v3 §2.1 / V7) was approved at `1e56ddc` (S2-023, REV-S2-023-01), and component `viewer.md` §2 states the slot in ds-v1.4 (S2-024; DEF-S2-014-06). S3-011 builds the **Play film pill in the nav-row centre slot**, below the photo, never on the poster (D1; it also keeps the photo area free). The poster-centre fallback is withdrawn. It never autoplays; reaching it during a slideshow pauses the show.
  - **Pill fit row (v1.2, S2-026; REV-S2-023-01 O-2; component `viewer.md` §2 states the same rule).** The slot pill is the `button.md` play pill in `type.ui` 16 / 600, **44 px tall** in the viewer. Its visible label is the first of these whose pill fits the slot width W:
    1. "Play film 0:42" at right padding 20;
    2. the same at right padding 12;
    3. "Play film" at 20;
    4. "Play film" at 12.

    The accessible name is always "Play film 0:42", and "Loading film" uses the same steps. The label is never truncated, it keeps ≥ 12 px to the pill border on each side, and the pill stays ≥ 8 px from Prev and Next. **At 320 × 568** (W 168) the pill reads "Play film", 144 px wide, with label-to-border 58 / 20 px and 20 px to Prev and Next. "Loading film" is 165 px wide with a 12 px right padding and 9.5 px to Prev and Next. The full label fits from 326 px wide (step 2) and with the 20 px padding from 334 px (step 1). Table: player-states.md §7.5.
  - **States (v1.2, DEF-S2-014-11; was DEF-03):**
    - *poster*: the pill.
    - *loading* (F2): "Loading film", `aria-disabled`, static muted disc; focus stays; no live region.
    - *playing* (F3): the pill is replaced **in the same slot** by the film controls, and the set depends on W:
      - **< 200** (320–351): Pause film · Captions · Full screen, 148 px;
      - **200–415** (360–414 phones): Pause film · Captions · Mute · Full screen, 200 px;
      - **≥ 416** (landscape phones from 568, every viewport ≥ 768): the full bar, Pause film · elapsed · Seek · total · Captions · Mute · Full screen, ≤ 640 px.

      Every control is 44 × 44 with 8 px gaps. Below W 416 the reduced set is justified in player-states.md §7.1: Seek, time and volume are in native full screen. The picture plays in the photo area (prototype: the poster as a labelled stand-in frame). **Caption cues take the caption text's place in R**, centred: 2 lines at the standard cap, 1 joined line at the compact cap, at the top of the column at ≥ 1024 landscape. **They are never over the picture.** The credit row stays as one line; More is hidden. A gallery with a film item reserves R ≥ 85 px (standard) so the playing block fits. Focus moves to Pause film if it was on the pill (or `body`).
    - *paused*: "Play film".
    - *ended* (F4): "Play film again", the last frame stays, no auto-advance, focus stays, nothing is announced.
    - *error* (F4): the poster returns; "This film could not be played. Check your connection and try again." replaces the caption text in R; a **Try again** button (44 tall) takes the slot; focus moves to Try again if it was on a removed control or `body`; "This film could not be played." is announced once in the viewer's polite status region.
    - *step away* (V7): pauses the film and re-renders the slot.
    - **Slideshow toggle while a film is open:** from the press until a step away or an error, it is **`aria-disabled`** (still focusable, described as unavailable), and so is Zoom. Hiding it would move the toolbar; leaving it live would cut the film off at the 5 s dwell. This is an S3-016 input through the S3-011 controller (player-states.md §7.6).
    - The slot's max width is the nav row minus Prev, Next and 16 px, so nothing in it can cover Prev or Next.
    - If CR-1 failed (PD-020 fallback), only the poster and loading pill would move to the poster centre; playing, ended and error are unchanged (player-states.md §7.8).

    Measured and captured at 320 × 568, 390 × 844, 844 × 390 and 1440 × 900: every target 44 px, the minimum gap 8 px, 0 controls or cues over the picture or in the photo area, and no horizontal overflow (`s2-026-viewer-film-{poster,loading,playing,ended,error}-*.png`; numbers in `screenshots/s2-026-measure.json`). Full table: `../films/player-states.md` §7.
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
