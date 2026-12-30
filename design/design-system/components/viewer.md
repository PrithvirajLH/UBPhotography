# Viewer controls and slideshow Play/Pause (UD-004 F4)

- **ds-v1.2** (ds-v1.1 delta, DEF-S1-007-03: "Q-V1" renamed Q6, and §5 now states the decision plainly: a manual step stops the slideshow) · The full-screen photo viewer opened from `gallery-tile.md`. Controller: S3-011. Slideshow: S3-016. Motion: motion-tokens §4–§5, §7 (values unchanged since `bff462f`; §3/§7 wording as motion-spec-v4 at `a6ae2b2`) and `design/motion/portfolio.md` (portfolio-motion-v2 at `67ddcb4`).
- **ds-v1.2 change (S2-020, PD-014; source: REV-S2-015-01 rulings DA-3 and DA-4, REV-S2-015-02 DA-6):** doc alignment only, no new behaviour beyond these three rulings. **DA-3:** §3 loading row (200 ms step to the LQIP, then a 150 ms sharpen). **DA-4:** §9 limiter scope (every rendered viewer change plus the open, completion times). **DA-6:** §4 fixed caption reservation with a **102 px cap** (designer's choice and reasons in §4.1). A scope note on the film item (§2) records why the D1 "pill below the poster" rule of `matted-print.md` does not change the viewer facade here.
- **ds-v1.3 change (S2-022; REV-S2-020-01 DEF-S2-020-06, low):** §4.1 only. It places the 64 × 44 "More" box inside the reservation R (bottom-right corner, out of the text flow) and gives the arithmetic that closes at both caps. **The caps stay 102 / 66 px**, so `design/ui/pages/project/viewer.md` §2 (S2-014) stays valid. No other behaviour changed.
- **ds-v1.4 change (S2-024; REV-S2-022-01 §5 DEF-S2-022-01 (medium) and -02; REV-S2-014-01 §6 CR-1 / DEF-S2-014-06, viewer.md part; PD-019, PD-020):** two sections. **§4.1 (DEF-S2-022-01, -02):** the More box moves up from R's bottom edge to **R's bottom − 8 px**, so 8 px of ink separate it from the Next nav target at both caps (tokens.md §6). The collapsed caption also keeps clear of the box, and the label's line box now coincides with the credit row's, so More reads as the end of that row. The arithmetic is restated at 102 and 66. **The caps stay 102 / 66 px, and the photo areas and R are unchanged, so `design/ui/pages/project/viewer.md` §2 stays valid** (its cap rows are not edited). **§2 film item (CR-1, DA-7):** the Play film pill moves from the poster centre to the **nav-row centre slot**, as approved in `design/motion/portfolio.md` portfolio-motion-v3 §2.1 / V7 at `1e56ddc` (S2-023, REV-S2-023-01). F1–F6 are unchanged. The ds-v1.2 scope note is withdrawn. No other behaviour changed. Specimen: `design/prototypes/ui-home/viewer-caption.html` (ui-home v1.4).
- **S2-026 change (ui-portfolio-v1.1; REV-S2-023-01 O-2, REV-S2-024-01 OQ-1 and OQ-4):** three rows only, with no new behaviour beyond them and no token change.
  - **§2 film item:** adds the **pill fit** rule. The 320 slot (168 px) keeps ≥ 12 px between label and border and ≥ 8 px to Prev and Next, by dropping the duration from the visible label when it does not fit; the name keeps it. This is the same rule as page `viewer.md` §4 and `films/player-states.md` §7.5.
  - **§3:** adds a **compact landscape** row that states the single 844 × 390 nav layout (Prev and Next at the photo edges; the nav row holds only the slot), as page `viewer.md` §2 / §3 and `design/motion/portfolio.md` §2.1 at `5828b4a` (line 429) state it.
  - **§5:** the **Tab** row now follows CR-7 (More when shown; the centre slot between Prev and Next).

  §4.1's sentence on Next's outside ring is superseded by page `viewer.md` §1 (the nav row stacks above R, and Prev and Next use an inset ring; DEF-S2-024-01). That section is outside this patch, so the sentence is left in place and routed (see the page change note).
- **Fixed surface:** `component.viewer.*` (ink). Photos are viewed on near-black with **no overlays on the photograph**. Every control sits in the chrome above and below the image.

## 1. Anatomy (390 × 844)
```
┌──────────────────────── 390 ────────────────────────┐
│ 3 of 24            [▶ Play]  [⊕]  [✕]               │ toolbar 0–56: counter (type.ui, viewer.muted) · Play/Pause 96×44 ·
├─────────────────────────────────────────────────────┤             Zoom 44×44 · Close 44×44 (8 px gaps, 12 px right margin)
│                                                     │
│              photo (object-fit: contain)            │ photo area: flexible, 56 → caption top; no mat in the viewer
│                                                     │
├─────────────────────────────────────────────────────┤
│ Caption up to 300 characters …                      │ caption: type.fine 14/1.45, viewer.text; credit + PLACEHOLDER tag
│ Photo · <credit> · PLACEHOLDER Demo image            │ (viewer.muted). Fixed height R ≤ 102 px per viewer (§4.1)
├─────────────────────────────────────────────────────┤
│ [ ‹ ]                                       [ › ]   │ nav row 56: Prev / Next 56×56 at the edges (thumb zone), padding 12
└─────────────────────────────────────────────────────┘ + safe-area-inset-bottom
```
| Control | Spec |
|---|---|
| **Play / Pause** (one button, same position) | Line button on ink: 1.5 px `viewer.text` border, **96 × 44**, glyph (▶ or ❚❚, 20 px) and the **visible word** "Play" or "Pause". Accessible name "Play slideshow" / "Pause slideshow" (the name changes; no `aria-pressed`, per the APG carousel pattern) |
| Zoom | Icon button 44 × 44: "⊕" or "⊖", named "Zoom in" / "Zoom out" |
| Close | Icon button 44 × 44, "✕", named "Close viewer" |
| Prev / Next | Icon buttons **56 × 56** (`size.viewer.nav`), chevrons, named "Previous photograph" / "Next photograph" |
| Counter | "3 of 24" text, `type.ui`, `component.viewer.muted` (8.00:1) |
| Live regions (visually hidden) | **(a) slide region:** "Photograph 3 of 24: <alt>", `aria-live="polite"` normally and **`off` while the slideshow plays**. **(b) status region:** "Slideshow playing" / "Slideshow paused" / "Slideshow ended", `aria-live="polite"` |

## 2. Variants
| Variant | When | Change |
|---|---|---|
| **photo** | image item | as drawn |
| **film item** | video item | **(ds-v1.4, CR-1.)** The photo area shows the poster whole, like a photograph, with **nothing painted over it**. The Play film pill (`button.md` play pill, ≥ 44 px tall) sits in the **nav-row centre slot between Prev and Next, never on the poster** (`design/motion/portfolio.md` portfolio-motion-v3 §2.1 and V7 at `1e56ddc`). This is the same D1 rule as the wall label of `matted-print.md`: the control sits below the photograph. **Slot:** centred in the nav row. Its maximum width is the row minus Prev, Next and an **8 px gap on each side**, so the pill and anything that later fills the slot stay **≥ 8 px clear of Prev and Next** (tokens.md §6). At 320 that is 320 − 2 × 12 − 2 × 56 − 2 × 8 = **168 px**. At ≥ 768, where Prev and Next move to the photo edges, the slot keeps the nav row and sits centred under the photo. **Pill fit (S2-026, O-2):** in the viewer the pill is 44 px tall in `type.ui` 16 / 600. Its visible label is the first of these whose pill fits the slot: (1) "Play film 0:42" at right padding 20; (2) the same at 12; (3) "Play film" at 20; (4) "Play film" at 12. The accessible name is always "Play film 0:42", and "Loading film" uses the same steps. The label is never truncated, it keeps ≥ 12 px to the border on each side, and the pill stays ≥ 8 px from Prev and Next. At 320 the pill reads "Play film" (144 px; 20 px to Prev and Next) and "Loading film" (165 px, 12 px padding; 9.5 px to Prev and Next). **Order:** in the DOM and Tab order the slot lies between Prev and Next (Prev > film pill > Next; CR-7). **Never autoplays.** Reaching a film item during a slideshow **pauses** the slideshow ("Slideshow paused at a film"). **Playing:** F1–F6 are unchanged (portfolio.md §4). F2 relabels the pill "Loading film" in place. F3 / F6 remove the poster facade from the photo area and the pill from the slot in the same frame, and the player controls then take the slot (page `viewer.md` §4, `films/player-states.md` §7). Stepping away pauses the film (V7). The pill never fades with the slide. *Supersedes the ds-v1.2 / v1.3 text "centred on the poster" and its scope note (DEF-S2-014-06).* |
| **zoomed** | Zoom pressed or pinch | Image at 2× (pinch 1–3×). One-finger drag or arrow keys pan. Swipe does not navigate. Prev/Next buttons still work and reset zoom. Starting zoom pauses the slideshow |
| **single item** | 1 item | no Prev/Next, no Play; the counter reads "1 of 1" |
| **≥ 768** | — | Caption to the right of the photo when the viewport is landscape and ≥ 1024 wide (a 320 px column). Otherwise below. Prev/Next move to the vertical centre at the photo edges, still 56 × 56, outside the image box |
| **placeholder** | demo media | the credit line carries the PLACEHOLDER tag in `color.placeholder.ink` (10.11:1) |

## 3. States
| State | Play/Pause | Prev / Next | Zoom / Close |
|---|---|---|---|
| default | "Play", outline | chevron `viewer.text` | glyph |
| **playing** | "Pause" (same position, same size), outline. The slide region is set to `aria-live="off"`; status says "Slideshow playing" | enabled | enabled |
| hover (pointer) | `color.hover.tint.ink` | tint | tint |
| focus-visible | light ring `#F2EEE6` (14.86:1) | same | same |
| active | tint 0.16, within 80 ms | tint 0.16 | tint 0.16 |
| disabled | Single item: not rendered. At the last item while stopped, Play stays enabled and starts again from photograph 1 | **At the ends:** `aria-disabled="true"`, `color.disabled.text.ink`. **No wrap-around** | n/a |
| loading | — | The counter updates at once. **DA-3 (ds-v1.2):** a 200 ms step to the LQIP (`viewer.slide`), then a 150 ms sharpen to the photo (`dur.quick.caption`) when decoded; instant cuts via `dominant_color` at T4. **No spinner.** The slideshow waits for decode before advancing, so it never shows a blank frame (motion-tokens §2 owns both values; portfolio.md V3/V4) | — |
| error | — | The photo area shows "This photograph could not be loaded." (`type.fine`) with the alt text; navigation continues | — |
| ended | Reaching the last item stops the slideshow: "Play" again, status "Slideshow ended", slide region back to polite | — | — |
| **compact landscape** (S2-026, OQ-4; viewport < 400 tall) | unchanged (toolbar) | **≥ 768 wide (844 × 390):** Prev and Next at the photo edges, vertically centred, 56 × 56, outside the image box (the ≥ 768 variant); the nav row holds **only the centre slot**, centred under the photo; More (R − 8) is 8 px above the slot row. **< 768 wide (667 × 375, 568 × 320):** Prev and Next stay in the nav row at the edges, and More is 8 px from Next. Same statement as page `viewer.md` §2 / §3 and portfolio.md §2.1 at `5828b4a` | unchanged |

## 4. Layout
- **390 (designed first):** described in §1. The photo area is 844 − 56 (toolbar) − R (the caption reservation, §4.1) − 56 (nav) − safe area. With R at its 102 px cap and a 34 px home-indicator inset it is 596 px tall, so a 4:5 photo shows at full width, 390 × 488, whatever the caption.
- **320 × 568:** toolbar 56, nav 56, R ≤ 102, leaving at least 354 px for the photo (a 4:5 photo shows at 283 × 354).
- **768 / 1024+:** see variants. The photo is always `contain`ed, never cropped.

### 4.1 Fixed caption reservation (ds-v1.2, DA-6)
Adopts `design/motion/portfolio.md` §2.1 at `67ddcb4` ("Fixed caption reservation"): **the photo area keeps one height for the whole viewer instance**, so it never changes size between items and no photograph is cropped or rescaled by a step (the condition for portfolio.md's one-transition-per-field flash bound, DEF-S2-015-06 / -08).

| Rule | Value |
|---|---|
| Reservation **R** | **R = min(tallest caption block of this gallery's items, cap).** The caption block is the caption plus the credit line (with its PLACEHOLDER tag), measured once at open in an off-screen sizing element at the caption's real width. One R per viewer instance |
| When it is recomputed | **Only on resize or orientation change** (the same moments as the portfolio.md §2.6 guard), never on a step, never on slideshow advance |
| **Cap, standard** (viewport ≥ 400 px tall, caption below the photo) | **102 px** = 4 lines of `type.fine` 14 / 1.45 (4 × 20.3 = 81.2) + 10 px top and bottom padding, rounded up |
| **Cap, compact** (viewport < 400 px tall, for example a phone in landscape) | **66 px** = 2 lines (40.6) + 4 px gap + 20 px padding, rounded up |
| Shorter captions | Sit at the top of the reserved block; the rest of the block is ink |
| **Captions taller than the cap: collapsed, with "More"** | Standard: the caption is clamped to **2 lines** (ellipsis), and the credit row follows on 1 line. Compact: the caption is clamped to **1 line**, then the credit row. A **"More"** text button (`type.ui` 600, underlined, `component.viewer.text` on `component.viewer.bg`, **64 × 44**, `aria-expanded="false"`, `aria-controls` = the caption) sits at the right end of the credit row, inside the block, **placed as in "More box placement" below**. The credit is truncated before it (`text-overflow: ellipsis`), and so is the clamped caption (ds-v1.4). **The PLACEHOLDER tag is never truncated:** it is laid out as a non-shrinking item (`flex: none`) at the start of the credit row in the collapsed state, so the demo label stays visible (G-10) |
| **More box placement (ds-v1.4, DEF-S2-022-01; was ds-v1.3, DEF-S2-020-06)** | Out of the text flow, anchored inside R: right edge = R's right edge − 8 px (− `env(safe-area-inset-right)` when larger), **bottom edge = R's bottom edge − 8 px**, box **64 × 44**. The 8 px under the box is plain ink, and the nav row starts at R's bottom edge, so **More and the 56 × 56 Next target are 8 px apart** (tokens.md §6: adjacent targets ≥ 8 px apart; WCAG 2.2 SC 2.5.8). Next's outside focus ring (3 + 2 = 5 px) therefore ends 3 px below the More box and never overlaps it. **In the collapsed state, the clamped caption and the credit row both end 72 px (64 + 8 gap) before R's inner right edge at both caps.** The box's vertical span reaches caption line 2 in the standard cap (box from y 50, line 2 ends at 50.6), so the whole clamped caption is kept clear, as in the compact cap. Open ("Less"): full width, as before. **Label (DEF-S2-022-02):** `type.ui` 600, underlined. Its line box is **the credit row's line box**: line-height 20.3 px (`type.fine` 14 × 1.45), with a box `padding-top` = credit-row top − box top (**4.6 px** standard, **20.3 px** compact), centred horizontally. So the label centre equals the credit-row centre at both caps, and More reads as the end of that row. The focus ring is drawn inside the box (`outline-offset: −2px`), because R clips its overflow |
| **Arithmetic (collapsed, R = cap; ds-v1.4)** | **Standard 102:** text stack 10 (top padding) + 2 × 20.3 (caption, y 10 → 50.6) + 4 (gap) + 20.3 (credit row, y **54.6 → 74.9**) = **74.9**, + 10 bottom padding = 84.9. More box: bottom 102 − 8 = **94**, top 94 − 44 = **50**, so y **50 → 94**; label line y 50 + 4.6 = **54.6 → 74.9** (centre 64.75 = credit-row centre 64.75). Ink under the box: 102 − 94 = **8**, and More-to-Next gap = **8 ≥ 8** ✓. Height used = max(84.9, 94 + 8) = **102 ≤ 102** ✓. At 390: More x 318–382; caption and credit text end at x ≤ 306 (390 − 12 − 72). **Compact 66:** text stack 10 + 20.3 (caption, y 10 → 30.3) + 4 + 20.3 (credit row, y **34.3 → 54.6**) = **54.6**, + 10 = 64.6. More box: bottom 66 − 8 = **58**, top **14**, so y **14 → 58**; label line y 14 + 20.3 = **34.3 → 54.6** (centre 44.45 = credit-row centre). Ink under the box **8**, More-to-Next gap **8 ≥ 8** ✓. Height used = max(64.6, 58 + 8) = **66 ≤ 66** ✓. At 844 × 390: More x 772–836; caption and credit text end at x ≤ 760 (844 − 12 − 72). **Caps, R and photo areas are unchanged from ds-v1.3** (390 × 844: 630; 375 × 667: 453; 320 × 568: 354; 844 × 390: 212, page `viewer.md` §2). Withdrawn readings: ds-v1.2 (More inside the credit row's flow: 104.6 > 102, 88.3 > 66) and ds-v1.3 (box bottom = R bottom: 0 px to Next). Measured geometry: `design/prototypes/ui-home/viewer-caption.html` (specimen) |
| "More" pressed | Visitor action at rest: the caption block grows to the full text **instantly** (no animation), the photo area shrinks for as long as it stays open, and the button reads "Less" (`aria-expanded="true"`). A step, slideshow advance, zoom or close first collapses it back (instantly, before the change), so the photo area is constant during every change. Focus stays on the button |
| Screen readers | The full caption and credit are always in the DOM; clamping is visual only. The caption is referenced by `aria-describedby` (§7) |
| **390 × 844** | R ≤ 102. Photo area ≥ 596 px (with a 34 px safe-area inset): 4:5 at 390 × 488 and 2:3 at 390 × 585, both at full width. A 300-character caption (about 6 lines at 366 px) collapses to 2 lines + credit row + "More" |
| **1440 × 900** (landscape, ≥ 1024 wide) | **No reservation and no "More":** the caption sits in the 320 px column to the right of the photo (§2 "≥ 768" variant), at full length, scrolling inside its column if it ever exceeds the photo height. The photo area is 900 − 56 − 56 = 788 px tall at every step. Portrait or < 1024 wide viewports use the standard cap |

**Chosen cap and why (designer's decision, recorded for S2-014 and the reviewer).** The reservation needs a cap because one long caption would otherwise shrink every photograph in the gallery (REV-S2-015-02 photographic_storytelling observation). I chose **102 px (4 lines)**, not the ~140 px (7 lines) that the ds-v1.1 text implied:
- At 390 × 844 a 7-line reservation still lets a 4:5 frame fill the width (558 px area ≥ 488), but it shrinks taller frames: a 2:3 portrait drops to 372 × 558 (−4.6 %), and a 9:16 phone frame to 314 × 558. With 102 px both 4:5 and 2:3 stay at full width.
- On shorter screens, common on mid-range Android phones with the browser toolbar showing (for example a 360 × 640 viewport), the photo area is 426 px with the 102 cap against 388 px with 140: the 4:5 photo shows at 341 × 426 instead of 310 × 388 (+10 % on each side, +21 % in area).
- Four lines hold a typical 120–200 character caption plus its credit at 390 in full, so most galleries never show "More"; the rare long caption is one tap away and is always complete for screen readers.
- The same values are used by S2-014's in-progress viewer prototype (`design/prototypes/ui-portfolio/js/portfolio.js`, `CAP_STD = 102`, `CAP_COMPACT = 66`), so the component and the S3 page agree.

**Coordination note (S2-014).** S2-014 owns the S3 viewer page spec (`design/ui/pages/project/viewer.md`, in progress in parallel) and `design/prototypes/ui-portfolio/`. This section is the component rule that page spec cites. Two details for S2-014 to match in its approved version: (1) the compact cap clamps the caption to **1** line (2 lines + the credit row do not fit in 66 px); (2) the PLACEHOLDER tag must not be lost to the credit ellipsis in the collapsed row. If S2-014's approved page spec settles on different cap values, this section is versioned to match (no silent divergence).

## 5. Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | **Play slideshow → Zoom → Close → More (when shown) → Prev → centre slot → Next** (CR-7; S2-026, OQ-1). The centre slot holds the film pill on film items; while the film plays it holds the film controls in their visual order (Pause film → Seek at slot ≥ 416 → Captions → Mute → Full screen), and on error it holds Try again (page `viewer.md` §4, `films/player-states.md` §7.4). While a film is open, Play slideshow and Zoom stay in the order with `aria-disabled`. Native modal focus trap |
| ← / → | Previous / next photograph while focus is anywhere in the viewer (dialog-scoped listener, plain keys only, `repeat` ignored). When zoomed, the arrows pan instead |
| Enter / Space | Activate the focused button (Play ↔ Pause toggles in place; focus stays) |
| Escape | **Closes the viewer and stops the slideshow.** Focus returns to the originating gallery tile (S3-011 rule) |
- **On open:** focus goes to **Close**. Nothing plays.
- **Manual step while playing: a manual step stops the slideshow.** Prev, Next, an arrow key or a swipe while the slideshow plays `finish()`es the running fade, shows the requested photograph, and **stops the slideshow**: Pause becomes "Play slideshow" and the status reads "Slideshow paused". The interval is not restarted. This is the approved motion spec (motion-tokens §4 at `bff462f`), and it is the design decision for open question **Q6** (`../tokens.md` §17, ds-v1.1; endorsed in REV-S1-007-01 §5). It is more predictable and friendlier to SC 2.2.2. The S3-016 AC wording "restart the interval" is to be amended by the planner to match.

## 6. Touch
- Tap the buttons. **Horizontal swipe** on the photo moves to prev/next, using the Easel gesture thresholds (`motion["gesture.*"]`: start > 20 px from the edges, commit at |dx| ≥ 32 with |dx| ≥ 1.5 |dy| within 500 ms).
- **No swipe-down-to-close** (Close and Escape suffice, and it would conflict with pan).
- Pinch zooms the image. When zoomed, a one-finger drag pans.
- Double-tap is not required for anything (zoom also has its button).

## 7. ARIA
- `<dialog class="viewer" aria-label="Photo viewer, <gallery heading or project title>">`, opened with `showModal()`.
- The image is `<img alt="<alt_text>">`. The caption is a `<p>` referenced by `aria-describedby` on the dialog content region.
- The slide region and status region are `<p class="vh">` elements with `aria-live` as in §1 (WAI-ARIA APG carousel: rotation announcements off while playing).
- Buttons are native, with names as listed. Play/Pause changes its name and visible text together.

## 8. Content limits
| Field | Limit |
|---|---|
| `alt_text` | T1 250 |
| `caption` | T1 300 |
| `credit` | T1 120 |
| Licence attribution | T1 200 |
| Video title | T1 100 |
| Items | 1–60 (≤ 200 for project galleries) |
| Slideshow interval | `motion["slideshow.interval"]` 5 s (S2-015 sets 4–8 s; not owner-editable) |

## 9. Motion and Tier 4
| Moment | T1–T3 | T4 / reduced motion |
|---|---|---|
| Viewer open | 240 ms opacity on the viewer layer (no FLIP of the thumbnail) | instant |
| Slide change (manual or slideshow) | 200 ms cross-fade | **instant cut, no pan, zoom or crossfade** |
- **Viewer limiter (ds-v1.2, DA-4):** the sliding-window rule (≤ 2 in any (t − 1000, t] window, `motion["flash.window.*"]`) covers **every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier (S2-015 §0.5)**, instant cuts at T4 included. The limiter records **completion times**: the frame a fade finishes, or the frame of an instant cut or close, which can only make the window stricter (`design/motion/portfolio.md` §0.5 VL at `67ddcb4`; motion-tokens v4 §3/§7). A limited change that would exceed the window waits until `nextAllowed`; the latest request wins and superseded targets are never rendered. Close is never delayed, but it is recorded and counts against the next open. The order is finish, record, then check (portfolio.md §0.5). The logical position is still announced ≤ 100 ms after the request (motion-tokens v4 §7, DA-2).
- **No autoplay, ever:** the slideshow starts only on an explicit Play.
- **It pauses** on `visibilitychange` (hidden), on zoom and on reaching a video. Nothing else in the viewer moves.

## 10. Tokens used
`component.viewer.*`, `size.viewer.*`, `size.target.min`, `type.ui`, `type.fine`, `border.control`, `color.hover.tint.ink`, `color.disabled.text.ink`, `color.placeholder.ink`, `motion["viewer.open"]`, `motion["viewer.slide"]`, `motion["slideshow.interval"]`, `motion["gesture.*"]`, `motion["flash.window.*"]`, focus ring.
