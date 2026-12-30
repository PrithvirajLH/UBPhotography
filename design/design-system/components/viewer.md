# Viewer controls and slideshow Play/Pause (UD-004 F4)

- **ds-v1.2** (ds-v1.1 delta, DEF-S1-007-03: "Q-V1" renamed Q6, and §5 now states the decision plainly: a manual step stops the slideshow) · The full-screen photo viewer opened from `gallery-tile.md`. Controller: S3-011. Slideshow: S3-016. Motion: motion-tokens §4–§5, §7 (values unchanged since `bff462f`; §3/§7 wording as motion-spec-v4 at `a6ae2b2`) and `design/motion/portfolio.md` (portfolio-motion-v2 at `67ddcb4`).
- **ds-v1.2 change (S2-020, PD-014; source: REV-S2-015-01 rulings DA-3 and DA-4, REV-S2-015-02 DA-6):** doc alignment only, no new behaviour beyond these three rulings. **DA-3:** §3 loading row (200 ms step to the LQIP, then a 150 ms sharpen). **DA-4:** §9 limiter scope (every rendered viewer change plus the open, completion times). **DA-6:** §4 fixed caption reservation with a **102 px cap** (designer's choice and reasons in §4.1). A scope note on the film item (§2) records why the D1 "pill below the poster" rule of `matted-print.md` does not change the viewer facade here.
- **ds-v1.3 change (S2-022; REV-S2-020-01 DEF-S2-020-06, low):** §4.1 only. It places the 64 × 44 "More" box inside the reservation R (bottom-right corner, out of the text flow) and gives the arithmetic that closes at both caps. **The caps stay 102 / 66 px**, so `design/ui/pages/project/viewer.md` §2 (S2-014) stays valid. No other behaviour changed.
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
| **film item** | video item | The photo area shows the poster with a Play film pill (`button.md` play pill, centred on the **poster**, which is the one approved overlay pattern). **Never autoplays.** Reaching it during a slideshow **pauses** the slideshow ("Slideshow paused at a film"). **Scope note (ds-v1.2, unchanged behaviour):** this is the viewer's player facade, approved in `design/motion/portfolio.md` §2.1, V7 and §4 F1–F6 at `67ddcb4`, where the pill is removed with the poster when the film starts. It is not a print on the wall: matted prints, including the `teaser.link` film poster, put the pill below the poster in the wall label (`matted-print.md` poster row, D1). Moving the viewer pill off the poster would change an approved motion spec, so it is raised as an open question, not changed here |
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
| **Captions taller than the cap: collapsed, with "More"** | Standard: the caption is clamped to **2 lines** (ellipsis), and the credit row follows on 1 line. Compact: the caption is clamped to **1 line**, then the credit row. A **"More"** text button (`type.ui` 600, underlined, `component.viewer.text` on `component.viewer.bg`, **64 × 44**, `aria-expanded="false"`, `aria-controls` = the caption) sits at the right end of the credit row, inside the block, **placed as in "More box placement" below**; the credit is truncated before it (`text-overflow: ellipsis`). **The PLACEHOLDER tag is never truncated:** it is laid out as a non-shrinking item (`flex: none`) at the start of the credit row in the collapsed state, so the demo label stays visible (G-10) |
| **More box placement (ds-v1.3, DEF-S2-020-06)** | Out of the text flow, anchored to R's **bottom-right corner**: right edge = R's right edge − 8 px (− `env(safe-area-inset-right)` when larger), **bottom edge = R's bottom edge**, box **64 × 44**, label centred in the box. So the target occupies the bottom padding, which is plain ink. Every text line that shares the box's vertical span ends **72 px (64 + 8 gap) before R's inner right edge**: in the standard cap that is only the credit row (the box spans y 58–102 and the 2-line caption ends at 50.6); in the compact cap it is the caption line and the credit row (the box spans y 22–66). The focus ring is drawn inside the box (`outline-offset: −2px`) because R clips its overflow |
| **Arithmetic (collapsed, R = cap)** | **Standard 102:** text stack 10 (top padding) + 2 × 20.3 (caption) + 4 (gap) + 20.3 (credit row) = **74.9**, + 10 bottom padding = 84.9; More box y = 102 − 44 = **58 → 102**. Height used = max(84.9, 58 + 44) = **102 ≤ 102** ✓. At 390: More x 318–382; credit text ends at x ≤ 306 (390 − 12 − 72). **Compact 66:** text stack 10 + 20.3 + 4 + 20.3 = **54.6**, + 10 = 64.6; More box y = 66 − 44 = **22 → 66**. Height used = max(64.6, 66) = **66 ≤ 66** ✓. At 844 × 390: More x 772–836; caption and credit text end at x ≤ 760 (844 − 12 − 72). The ds-v1.2 text implied More inside the credit row's flow (20 + 40.6 + 44 = 104.6 > 102; 20 + 20.3 + 44 + 4 = 88.3 > 66); that reading is withdrawn. Measured geometry figure: `design/prototypes/ui-home/viewer-caption.html` (specimen) |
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
| Tab / Shift+Tab | Toolbar (Play, Zoom, Close) → caption links → Prev → Next. Native modal focus trap |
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
