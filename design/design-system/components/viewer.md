# Viewer controls and slideshow Play/Pause (UD-004 F4)

- **ds-v1.1** (delta, DEF-S1-007-03: "Q-V1" renamed Q6, and §5 now states the decision plainly: a manual step stops the slideshow) · The full-screen photo viewer opened from `gallery-tile.md`. Controller: S3-011. Slideshow: S3-016. Motion: motion-tokens §4–§5, §7 at `bff462f`.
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
│ Photo · <credit> · PLACEHOLDER Demo image            │ (viewer.muted). Height grows with text (≤ ~7 lines)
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
| **film item** | video item | The photo area shows the poster with a Play film pill (`button.md` play pill, centred on the **poster**, which is the one approved overlay pattern). **Never autoplays.** Reaching it during a slideshow **pauses** the slideshow ("Slideshow paused at a film") |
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
| loading | — | The counter updates at once. The photo area shows the target's `dominant_color` (LQIP at T1–T3) until decoded, then the 200 ms cross-fade. **No spinner.** The slideshow waits for decode before advancing, so it never shows a blank frame | — |
| error | — | The photo area shows "This photograph could not be loaded." (`type.fine`) with the alt text; navigation continues | — |
| ended | Reaching the last item stops the slideshow: "Play" again, status "Slideshow ended", slide region back to polite | — | — |

## 4. Layout
- **390 (designed first):** described in §1. The photo area is about 844 − 56 − caption − 56 − safe area. With a 2-line caption it is about 690 px tall, and a 4:5 photo shows at 390 × 488.
- **320 × 568:** toolbar 56, nav 56, caption up to 7 lines (about 140), leaving about 300 px for the photo. If the caption is longer than 4 lines at < 400 px viewport height, it collapses to 2 lines with a "More" text button (44 tall) that expands it in place. The full caption stays in the DOM and is read by screen readers.
- **768 / 1024+:** see variants. The photo is always `contain`ed, never cropped.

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
- **Programmatic slide changes** obey the sliding-window rule (≤ 2 starts in any 1000 ms window).
- **No autoplay, ever:** the slideshow starts only on an explicit Play.
- **It pauses** on `visibilitychange` (hidden), on zoom and on reaching a video. Nothing else in the viewer moves.

## 10. Tokens used
`component.viewer.*`, `size.viewer.*`, `size.target.min`, `type.ui`, `type.fine`, `border.control`, `color.hover.tint.ink`, `color.disabled.text.ink`, `color.placeholder.ink`, `motion["viewer.open"]`, `motion["viewer.slide"]`, `motion["slideshow.interval"]`, `motion["gesture.*"]`, `motion["flash.window.*"]`, focus ring.
