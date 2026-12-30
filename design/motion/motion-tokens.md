# S1-005 — Motion tokens (values for S1-007 to publish)

- **Version:** **motion-spec-v4.1** (S2-018 attempt 2; v4.1 = S2-023, change note at the end) · **Owner of values:** motion-designer · **Publisher:** ui-ux-designer, in
  `design/design-system/tokens.json` (S1-007; HANDOFF-CONTRACTS "Motion ↔ UI").
- **v4 changes** (S2-018; no v3 of this file existed, the number follows signature-spec). **For S2-020 to republish:**

  | Change | Token | Old → new | Source |
  |---|---|---|---|
  | **Changed (tightening)** | `t4.swap.minSpacingMs` (tokens.json `motion.flash.t4SwapMinSpacingMs`) | **250 → 334 ms**, now measured between the frame timestamps that apply swaps, so ≤ 3 swaps start in any half-open 1000 ms window | DEF-S2-018-03, ADR-0017 PN-2 |
  | Wording only | §3 `flash.window.*` description; §7 "Viewer slide" and "Live-region announcements" rows | no value changes | DA-2, DA-4 (PD-016; `portfolio.md` §0.4 / §0.5) |

  **No other token value changed** (the 2 / 1000 ms window values, every duration, easing and alpha are as in v2).
- **v2 changes** (REV-S1-005-01):

  | Change | Tokens | Defect |
  |---|---|---|
  | Added | `easel.hold.closed` 40; `easel.ramp.in` 80 | DEF-01, DEF-03 |
  | Changed | `easel.open` 408 → 368; `easel.complete` 200 → 220 | DEF-01 |
  | Changed | `easel.lamp` moved up-left, outside the stage | DEF-03 |
  | Changed | `easel.alpha.shadow` 0.24 → 0.20, one value; `easel.alpha.cross` removed (uses the shadow value) | DEF-03 |
  | Added | `easel.shadow.sigmaRatio` 0.266 | DEF-03 |
  | Renamed | `flash.bucket` → `flash.window.maxStarts` / `flash.window.ms` (sliding window); `t4.swap.min` → `t4.swap.minSpacingMs` | DEF-02 |
  | Changed | E1 values in `easel.rest.edge` | DEF-04 |

  The cycle totals are unchanged: 768 ms (T1/T2) and 720 ms (T3).
- **Rules:**
  - Names follow MOTION-STANDARDS §4 (`ease.*`, durations by class).
  - If the UI lane needs a different name, rename through S1-007 and record the alias here in the next version.
  - **Values change only by a new version of this file.**
- **Not owner-editable.** UB Studio exposes only the closed variant enum (`variants.md`), with no keyframes, easings or
  timelines. This is the ADR-0005 GSAP-licence guardrail, which still applies even though GSAP is not used.

## 1. Easing
| Token | Value | CSS custom property (suggested) | Used by | Character |
|---|---|---|---|---|
| `ease.blade.close` | `cubic-bezier(0.50, 0.00, 0.20, 1.00)` | `--motion-ease-blade-close` | Easel close | Mechanical push: builds, then lands softly at the centre-line |
| `ease.blade.slot` | `cubic-bezier(0.20, 0.00, 0.00, 1.00)` | `--motion-ease-blade-slot` | Easel slot beat | Quick part, hard deceleration into the dwell |
| `ease.blade.open` | `cubic-bezier(0.16, 0.84, 0.28, 1.00)` | `--motion-ease-blade-open` | Easel open (beat 2) | Long deceleration, **no overshoot** (all y ∈ [0, 1]) |
| `ease.exposure` | `cubic-bezier(0.12, 0.60, 0.24, 1.00)` | `--motion-ease-exposure` | Falloff decay; `reveal.exposure` | Density builds fast, then a long tail, like a print developing to completion |
| `ease.fade` | `cubic-bezier(0.25, 0.10, 0.25, 1.00)` | `--motion-ease-fade` | Opacity changes, captions, view transitions | Neutral |
| `ease.rise` | `cubic-bezier(0.20, 0.70, 0.20, 1.00)` | `--motion-ease-rise` | ≤ 12 px translate reveals | Settles |
| `ease.sheet.in` / `ease.sheet.out` | `cubic-bezier(0.20, 0.80, 0.20, 1.00)` / `cubic-bezier(0.40, 0.00, 1.00, 1.00)` | `--motion-ease-sheet-in/out` | Contact sheet, menu | Matches the D1 prototype's 240 ms sheet |
| `ease.linear` | `linear` | `--motion-ease-linear` | `drift.depth` (scroll progress) | Progress mapping only |
| `retarget.hermite` | Cubic Hermite from (p₀, v₀) to (1, 0) over D | — (JS only) | Easel completion and retargets at T1/T2 | Velocity-matched, so there is no visible kink when interrupted |

## 2. Durations (classes per MOTION §4)
| Token | ms | Class | Use |
|---|---|---|---|
| `dur.instant` | 80 | instant (≤ 100) | Press feedback (background tone), pressed state |
| `dur.ack` | 0 (next frame) | instant | Counter "n of m", `aria-pressed`: no transition |
| `easel.slot` | 72 | instant | Slot beat |
| `easel.slot.dwell` | 48 (T1/T2) / 0 (T3) | instant | DEF-S1-003-19 legibility |
| `easel.hold.closed` | 40 | instant | Closed hold under full cover: the swap frame. Requests retarget here |
| `easel.ramp.in` | 80 (linear) | instant | Rim and grain 0 → 1 at the start of a cycle (shadows need no ramp: they are continuous) |
| `easel.converge` | 120 | instant–quick (inside the open) | Rim and grain → 0. Each edge's shadow reaches its rest value with its geometry |
| `dur.quick.caption` | 150 | quick | Caption out at close start; caption in at handback; LQIP → photo fade |
| `easel.complete` | 220 | quick | Completion of a reveal interrupted by a new request. It never reverses the aperture (DEF-S1-003-18, DEF-S1-005-01) |
| `dur.view` | 200 | quick | Route cross-fade |
| `easel.close` | 240 (upper pair 0–200, lower pair 40–240) | quick | Easel close |
| `dur.sheet` | 240 in / 200 out | quick | Contact sheet, menu |
| `dur.reveal` | 360 | standard | `reveal.fade`, `reveal.stagger` items |
| `easel.open` | 368 (lower pair 0–328, upper pair 40–368, after the dwell) | standard | Open, beat 2 |
| `easel.falloff` | 420 (from `closed`) | standard | Falloff decay |
| `dur.reveal.exposure` | 600 | cinematic (non-blocking) | `reveal.exposure` |
| `easel.cycle` (derived) | 768 T1/T2 · 720 T3 | — | Not a token to set. It is close 240 + hold 40 + slot 72 + dwell 48/0 + open 368 |

- **Cinematic durations** (≥ 600 ms) are used only for non-blocking entry reveals.
- The Easel cycle hides the photo fully, or all but the slot, for **about 200 ms** (200–400 ms at T1/T2: upper pair
  closed → dwell end). It is longer only during a decode or burst hold, and it runs only on request, while the counter
  acknowledges at once.

## 3. Easel choreography tokens
| Token | Value | Notes |
|---|---|---|
| `easel.stagger.pair` | 40 ms | The upper pair leads on close; the lower pair leads on open |
| `easel.hold.burst` | 333 ms | Stay at aperture 0 while requests arrive < 333 ms apart **during covering**. Not applied once the slot has opened |
| `easel.hold.decode` | 800 ms | Maximum closed hold for a pending decode, then LQIP |
| `easel.slot.width` / `.height` | 12 % of W / 40 % of the photo-window height | Centred |
| `easel.overlap` | 2 px | Blades overlap at the centre-line when closed |
| `easel.unit` (u) | clamp(W / 97.5, 4, 8) px | Heights: upper 2u, lower 1u |
| `easel.lamp` | x **−0.5 W**, y **−0.5 H** (from the stage's top-left; up-left, outside), z 160u, R 160u | One lamp for rest, motion, slot, E1 and falloff. Penumbra 8.10 px upper and 4.03 px lower at 390 |
| `easel.shadow.sigmaRatio` | σ = 0.266 × penumbra width | Gaussian edge, shared by the GLSL and the CSS rest strips |
| `easel.easelHeight` (h_e) | 1u | Drives E1 (offset 4.55 px, σ 1.07 at 390) |
| `easel.alpha.falloff` | ≤ 10/255 (8-bit cap after dither) | Compositing space (DEF-S1-003-17) |
| `easel.alpha.shadow` | **0.20** (S1-006 may tune 0.18–0.24, always as one value) | Every shadow: E1, E4, E4c and motion. Area-bounded on the photo |
| `easel.alpha.gradient` (E5) | ≤ 6/255 | ΔL ≤ 0.05 on `#FBF9F4`; recompute if the mat changes |
| `easel.rim` (T1) | Blinn–Phong exponent 32, output ≤ `#FFFFFF` | |
| `easel.grain` (T1) | ±1.5 % encoded, moving blades only | → 0 in the convergence |
| `easel.rest.edge` (E1–E5, E4c) | derived values in `signature-spec.md` §1.2. Computed at runtime from the lamp and geometry (§3.5) and written as CSS custom properties | S1-007 publishes the 390 defaults as elevation tokens: E1 `3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` |
| `flash.window.maxStarts` | 2 | Sliding window: an event may start at t only if fewer than 2 recorded events lie in (t − `flash.window.ms`, t]. Wall clock, never paused (spec §5.2). **Easel (Tiers 1–3):** the events are cycle starts. **Easel Tier 4 (v4.1 wording, S2-023):** each swap is a **counted** flash event too (spec §6.3 "Tier 4 swap" row), paced by `t4.swap.minSpacingMs` rather than by this 2-start window, so ≤ 3 swaps start in any half-open 1000 ms window (spec §5.2). **Viewer (v4 wording, DA-4):** it covers **every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier** (`portfolio.md` §0.5 at 67ddcb4), and the viewer records **completion times** (the frame a fade finishes, or the frame of an instant cut or close), which can only make the window stricter |
| `flash.window.ms` | 1000 | — |
| `t4.swap.minSpacingMs` | **334 ms** (v4; was 250) | Tier 4 swap spacing, measured between the **frame timestamps** that apply swaps: a swap is applied only in a frame ≥ 334 ms after the frame of the previous swap, so **≤ 3 swaps start in any half-open 1000 ms window** after frame quantisation (60 Hz gives 350 ms). Earlier requests are deferred; the latest wins (spec §5.2, tiers.md §4) |
| `gesture.edge` / `.commit` / `.ratio` / `.time` / `.abort.dy` | 20 px / 32 px / 1.5 / 500 ms / 24 px | Swipe (spec §2.2) |

## 4. Sequencing, ownership and interruption rules
1. **One owner per property.** No two timelines ever animate the same property of the same element.

   | Property | Sole owner |
   |---|---|
   | Blade geometry (canvas uniforms, or T3 transforms) | Easel controller |
   | Canvas `visibility` and DOM blade `visibility` | Handoff (the same rAF, spec §4.1) |
   | Caption opacity | Easel controller |
   | `<img>` `srcset`, `alt`, size | Easel controller, only at `closed` (T1–T3) or at the decoded swap (T4) |
   | Section reveal transforms and opacity | Reveal controller (IntersectionObserver) |
   | Print-wrapper `translate` | `drift.depth` (CSS view timeline) |

   A section has exactly one motion variant, so a reveal and drift never share an element.
2. **Interruptible at any frame.** Every sequence declares its interruption behaviour:

   | Sequence | On a new request or a cancel |
   |---|---|
   | Easel cycle | Spec §5.1: retarget only while covering (closing or aperture 0); while revealing, a Hermite completion (≤ 220 ms) that never reverses the aperture, then the next cycle under the sliding-window limiter; instant finish when offscreen, hidden or reduced motion |
   | Reveals | Once started they run to the end (≤ 600 ms). If the element leaves the viewport they stay at the end state, never reverse. Reduced motion → `finish()` |
   | Sheet and menu | Reverse from the current progress (`animation.reverse()` on the same animation; no second timeline) |
   | View transition | The browser skips it if a new navigation starts |
   | Slideshow cross-fade | A manual step `finish()`es the running fade, then applies the manual target and stops the slideshow |
3. **No competing timelines.** Starting a new animation on an owned property first `commitStyles()`es and `cancel()`s the
   previous one (WAAPI), or hands its current value and velocity to the Hermite (own tween).
4. **Staggers are capped:** at most 6 staggered items (`reveal.stagger`) and 3 (`entrance.hang`). Later items join the
   last slot, so no group takes more than 360 ms + duration.
5. **Nothing animates over a photograph being viewed.** The Easel moves only around the photo, on request. Reveals end
   before the visitor can study the image (≤ 600 ms after entry). There are no overlays on the photo at rest.
6. **Animate transform and opacity only.** No layout properties, no `filter` on photographs, and no `clip-path`
   animation.

## 5. Triggers
| Trigger | Allowed for | Rule |
|---|---|---|
| Viewport entry | `reveal.*` | `IntersectionObserver`, threshold 0.2, `rootMargin: 0px 0px -8% 0px`, once. **Never** for elements in the initial viewport at load (they render in their final state). Hidden initial states exist only under `html[data-motion="auto"]` with the reduced-motion media query false, so content is never hidden without JS |
| First paint | `entrance.hang` (hero only) | CSS animation, ≤ 600 ms total. Never on the photo itself |
| User input | Easel, sheet, menu, viewer, slideshow start | Pointer, touch or key on a labelled control (spec §2) |
| Route change | View transition | Cross-document `@view-transition { navigation: auto; }`, 200 ms root cross-fade, header excluded; disabled under reduced motion |
| Scroll position (observed) | `drift.depth` only | `animation-timeline: view()`. No JS scroll listeners anywhere in motion code |
| Time | **Only** the slideshow, after the visitor presses Play | 5 s interval (S2-015 sets 4–8 s). No autoplay on load, ever |

## 6. Sequence inventory: does it need GSAP? (AC7; input to C-0005-2)
| Sequence | Tier(s) | Engine | GSAP required? | Reason |
|---|---|---|---|---|
| Easel cycle (blade uniforms, falloff, rim and grain ramps, convergence) | T1/T2 | **Own tween** (~1 KB: rAF progress, bezier evaluation, Hermite retarget) inside the chunk | **No** | About 6 scalar progress values on one clock. Velocity-matched retargeting is simpler to own than to express with GSAP overwrite modes. Render-on-demand needs direct control of the rAF loop |
| Easel cycle (DOM bodies and edge strips, falloff element) | T3 | **WAAPI** (`element.animate`, `commitStyles`, `cancel`) | **No** | Compositor-thread transforms and opacity; robust on constrained devices; 0 KB library |
| Easel handoff and caption | T1–T3 | CSS transition plus a class toggle in the same rAF | No | Two properties |
| Easel Tier 4 swap | T4 | Shell controller (≤ 1 KB), no animation | No | Instant |
| `reveal.fade` / `reveal.exposure` / `reveal.stagger` | T1–T3 | CSS transitions plus IntersectionObserver class toggles (stagger via `transition-delay` from a CSS index variable) | No | Declarative; 0 KB |
| `entrance.hang` | T1–T3 | CSS `@keyframes` | No | Runs before JS |
| `drift.depth` | T1/T2 | CSS scroll-driven animation (`animation-timeline: view()`); none where unsupported | No | Observes native scroll on the compositor |
| Contact sheet, menu | all (opacity-only or none at T4) | CSS transitions on native `<dialog>` | No | D1 prototype pattern |
| Viewer open/close, slideshow cross-fade | T1–T3 (T4 instant) | WAAPI | No | Single-property fades |
| Route transitions | T1–T3 | View Transitions API (CSS) | No | 0 KB; progressive |

- **Conclusion for C-0005-2:** no sequence requires GSAP. The recommendation is to **remove GSAP from the chunk**, which
  saves about 27 KB and leaves the chunk at a 177 KB planning figure instead of 203.4 KB. Keep ADR-0005's internal
  `animate()` / `timeline()` adapter over the own tween and WAAPI, so the swap path stays open.
- This is an input. The builder measures the GSAP-free variant in S1-006/S2-009, and the planner records the outcome.

## 7. Page transitions and microinteractions (agreed shape; S1-007 publishes, S1-008 places)
| Interaction | T1–T3 | T4 / reduced motion |
|---|---|---|
| Route change | 200 ms root cross-fade (`ease.fade`). The header is persistent (`view-transition-name: header`, not animated) | None |
| Button press (all) | Background tone change, 80 ms. No scale or bounce | Instant |
| Focus ring | Never animated | Never animated |
| Contact sheet / menu open | 240 ms translateY from 100 % to 0 (`ease.sheet.in`), scrim opacity 200 ms | Opacity ≤ 150 ms, or none |
| Easel counter / Full frame pressed | Next frame (`dur.ack`) | Next frame |
| Chapter chip jump (F1) | `scrollIntoView({behavior: 'smooth'})`: user-initiated, native | `behavior: 'auto'` |
| Viewer open from a plate | 240 ms opacity on the viewer layer. The thumbnail does not fly in (no FLIP over the photo) | Instant |
| Viewer slide (slideshow or manual) | 200 ms cross-fade. The same sliding-window rule as the Easel (≤ 2 in any (t − 1000, t] window) applies to **every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier** (`portfolio.md` §0.5, the viewer limiter VL; v4, DA-4). Viewer entries are **completion times** | Instant (the limiter still applies to instant cuts) |
| Form error summary | No motion; focus moves (UI pattern) | Same |
| Live-region announcements | Settled states only. **For the viewer (v4, DA-2), the settled state is the accepted logical position:** it is announced ≤ 100 ms after the request, in the same task, even while the pixels are deferred (fade, decode or the viewer limiter VL); intermediate pixels and superseded requests are never announced (`portfolio.md` §0.4) | Same |

## 8. Suggested `tokens.json` shape (for the UI lane; the structure is S1-007's call)
```json
{
  "motion": {
    "ease":  { "blade": { "close": "cubic-bezier(0.50,0.00,0.20,1.00)", "slot": "cubic-bezier(0.20,0.00,0.00,1.00)",
               "open": "cubic-bezier(0.16,0.84,0.28,1.00)" }, "exposure": "cubic-bezier(0.12,0.60,0.24,1.00)",
               "fade": "cubic-bezier(0.25,0.10,0.25,1.00)", "rise": "cubic-bezier(0.20,0.70,0.20,1.00)" },
    "dur":   { "instant": 80, "quickCaption": 150, "view": 200, "sheet": 240, "reveal": 360, "revealExposure": 600 },
    "easel": { "close": 240, "slot": 72, "slotDwell": { "t1": 48, "t2": 48, "t3": 0 }, "holdClosed": 40, "rampIn": 80, "open": 368, "falloff": 420,
               "converge": 120, "complete": 220, "staggerPair": 40, "holdBurst": 333, "holdDecode": 800,
               "lamp": { "xOfW": -0.5, "yOfH": -0.5, "zU": 160, "rU": 160 }, "sigmaRatio": 0.266, "easelHeightU": 1,
               "alpha": { "falloffMax255": 10, "shadow": 0.20, "gradientMax255": 6 } },
    "flash": { "windowMaxStarts": 2, "windowMs": 1000, "t4SwapMinSpacingMs": 334 }
  }
}
```

## v4.1 change note (S2-023, 2026-12-30; S2-022 open question 3, REV-S2-022-01 O-5, OD-004; description only)
- **What:** the §3 `flash.window.maxStarts` description cell (line 90) now also names **Tier 4 Easel swaps as counted
  flash events**, paced by `t4.swap.minSpacingMs` (≤ 3 swaps per window), as approved in signature-spec v4 §5.2
  (REV-S2-018-02). Before, the cell named only Tier 1–3 cycle starts and the viewer, so a reader could miss Tier 4.
- **Invariance:** the first cell (`flash.window.maxStarts`) and the value cell (**2**) are unchanged, so the check-tokens
  verbatim check 3 still matches; no other token, value or row changed. The note is appended here so every line number
  stays as at `a6ae2b2`. This file is now **motion-spec-v4.1**. **For S2-024 to republish:** the
  `motion.flash.window.maxStarts` `$description` takes the new cell verbatim (PD-019).
