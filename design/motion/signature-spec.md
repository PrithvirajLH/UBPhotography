# S1-005 — Signature specification: "The Easel" (Concept C)

- **Task:** S1-005 · **Owner:** motion-designer · **Version:** **motion-spec-v2** · **Date:** 2026-12-17 · **Status:** ready for
  creative re-review (gate attempt 2 of 4).
- **Supersedes:** motion-spec-v1 (`6dbbddd`, REV-S1-005-01, 87.1, rejected). §0.1 lists every v2 change and maps each
  defect to the section that fixes it.
- **Builds on:** `design/motion/concepts.md` §1 and §4 at `8ed9a9e` (approved, REV-S1-003-03, 94.1), ADR-0016 (D1 "Salon" +
  Concept C), ADR-0005 (raw Three.js + GLSL lazy chunk, GSAP optional, CSS/WAAPI for UI), ADR-0014 (budgets), UD-001 (390 px
  touch on mid/low-end Android on Indian 4G is the reference), UD-004 (F4 slideshow), MOTION-STANDARDS §1–§6.
- **Companion files (one contract):**
  - `tiers.md`: tier selection, runtime rule, Tier 4.
  - `budgets.md`: numeric budgets and the settled texture-transfer reading.
  - `motion-tokens.md`: easing, durations, sequences, the GSAP decision input.
  - `variants.md`: final names of the content-model §4.2 variants.
- **Brand copy:** none is invented. All labels below are working UI labels for S1-007/S1-008 to finalise.
- **Units:** CSS px unless stated.
  - **α** is always compositing-space alpha: the value the browser uses to blend the canvas (or a CSS layer) over the
    gamma-encoded (sRGB) page. For black, `out = dst × (1 − α)` (§6.1).
  - **L** is WCAG relative luminance (linear light, 0–1).
  - **Φ** is the standard normal CDF.

---

## 0. Change logs

### 0.1 v1 → v2 (REV-S1-005-01)
| Defect | Sev | v2 change | Sections |
|---|---|---|---|
| **DEF-S1-005-01** | high | **The aperture never reverses within a cycle.** Retargeting is allowed only while the aperture is closing or fully closed (area 0). Once the slot opens, a request is a *revealing* request: the current print finishes opening (≤ 220 ms), and the next cycle closes. Slot re-close is removed, so every cycle is exactly one cover transition plus one uncover transition. Added a 40 ms closed hold under full cover (the swap frame), and the open shortens by 40 ms, so the cycle totals are unchanged (768 / 720). **Latency re-derived:** worst case 220 ms from the tap, ≤ 253 ms with frame quantisation. **Area proof** restated per 10° field, with the scaling named (viewport-proportional, 130 × 97.5 CSS px at 390). Added the **slot-aligned alternating test** (334–400 ms, T1/T2/T3) with worked examples. | §5.1–§5.4, §6.3, §8.3, Δ3′, Δ5′ |
| **DEF-S1-005-02** | medium | The limiter is defined normatively as a **sliding window over cycle-start timestamps** on the wall clock (never paused). Tokens renamed to `flash.window.maxStarts` / `flash.window.ms`. Unit cases L1–L7 include the distinguishing case (sliding window gives 1512; a refill bucket would give 2000). | §5.2; `motion-tokens.md` §3; `tiers.md` §7 |
| **DEF-S1-005-03** | medium | **One lamp, consistent everywhere:** the lamp's xy is outside the stage, up-left (−0.5 W, −0.5 H). All shadows fall down-right, at rest and in motion. The shadow profile is a **Gaussian (erf) edge** with σ = 0.266 w. The DOM rest look (E4 edge strips, cross-shadow strips) is the **same function** evaluated at the rest geometry. That gives per-edge rest values, an analytic slot, a start ramp (rim and grain 0 → 1 over 80 ms; shadows continuous by construction) and per-edge convergence (each edge's offset, σ and α is a function of its own geometry). The S1-006 parity captures P0 (t = 0) and P1 (handback) are named. Shadow α is one value (0.20) for rest, motion and cross-shadows. | §1.2, §3.3–§3.5, §4.1, §6.2, §6.4 |
| **DEF-S1-005-04** | medium | **E1 recomputed** with the real shadow geometry, and the method is stated (σ = blur/2, 1-D profile α(d) = α₀·Φ((offset + spread − d)/σ)). v1's recommendation gave only **1.30:1** at 0.5 px. The v2 E1 is the analytic easel shadow from the same lamp: **1.75:1 against the mat for the first 2 px**, fading to 1.14:1 by 6 px. | §1.2 E1 table |
| DEF-S1-005-05 | low | "Never in the initial viewport" is scoped to `reveal.*` and `drift.depth`. `entrance.hang` is the declared first-paint exception. The hero print shadow is named `elev.print.hero`, separate from the Easel's E1, which is never animated. | `variants.md` §2; §1.2 (b) |
| DEF-S1-005-06 | low | Corrected: E4 area (2.3 %, analytic); slot = 5.1 % of the window; H at 390 × 664 svh = 462. W is defined for 600–1023 and ≥ 1024. Banner fit at 320 × 568 is stated with and without the banner. Tier rule "D1" is renamed "DK1". | §1.1, §1.3, §5.1, §6.3; `tiers.md` §2.3 |
| DEF-S1-005-07 | low | **The canvas never draws E1.** E1 is a static DOM shadow on the `.easel` element at every tier. The canvas box equals the stage box at every breakpoint (no 24 px margin), so it can never overlap the rail. | §1.1, §1.2, §3.1, §3.5 |

**Re-verification of items the reviewer verified in v1:**
- **DEF-S1-003-17:** the falloff and gradient numbers are unchanged (10/255 → 0.913, −0.131 EV, ΔL 0.087; 6/255 → ΔL
  0.050). The shadow α changes from 0.24 to 0.20 (factor 0.604, ΔL ≤ 0.396). The cross-shadow α changes from 0.14 to
  0.20 (ΔL 0.375 on the mat). Both remain area-bounded (§6.3).
- **Budgets:** numbers unchanged. The desktop drawing buffer is still pixel-capped at 2.5 Mpx = 20.0 MB, because the
  stage alone is 3.84 Mpx at DPR 2. The ALU figures were re-checked for the erf profile.
- **Texture reading:** unchanged.
- **Rail geometry:** unchanged, except 390 × 664 svh, where the rail is now at 530–574 (H = 462, not 461).
- **The 13 deltas:** retained. Δ3, Δ5 and Δ12 are amended (marked ′).

### 0.2 Deltas from the approved concept (concepts.md @ 8ed9a9e; v1 table, retained and amended)
| # | Concept v3 | This spec | Reason |
|---|---|---|---|
| Δ1 | Stage H = min(488, 78svh − 56) | H = min((W − 2m)·5/4 + 2m, 78svh − header), so **482 px at 390 × 844** (§1.1) | Matches the approved D1 hero. The 4:5 default gets an even 12 px mat |
| Δ2 | "Long-edge (upper) blades" | **Upper pair = top and bottom (h = 2u); lower pair = left and right (h = 1u)** | Fixed by construction on a real easel. It resolves the concept's text/sketch conflict |
| **Δ3′** | Close to a 12 % slot; DOM swap while the slot shows the photo | Close to **fully closed**. A 40 ms closed hold carries the swap under full cover. **The slot is the first beat of the reveal**, showing the new print. **The aperture never re-closes once the slot opens** (v2) | No photo pop in the slot (v1). No slot alternation (DEF-S1-005-01) |
| Δ4 | Falloff −0.14 EV as a linear factor | All magnitudes as compositing-space α; falloff α ≤ 10/255 | DEF-S1-003-17 |
| **Δ5′** | Rule 6: 120 ms completion, measured after it | Completion **220 ms, starting at the tap**. Covering = close plus closed holds. **Worst case 220 ms from the tap** (v2; v1 had 200 ms with a slot rule that is now removed) | DEF-S1-003-18, DEF-S1-005-01 |
| Δ6 | 2nd context loss → T3 | 2nd loss or a failed restore → **T4** for the session | AC6, MOTION §5 |
| Δ7 | Lamp gradient ±0.05 | Darken-only from the lamp side, α ≤ 6/255 | Lightening headroom is only 0.052; exact DOM match |
| Δ8 | `touch-action: pan-y` | `pan-y pinch-zoom` | Keeps pinch zoom (SC 1.4.4) |
| Δ9 | Swipe at \|dx\| ≥ 24 | Commit at \|dx\| ≥ 32 within 500 ms | Fewer false positives |
| Δ10 | Controls under the caption | **Easel rail** 12 px under the stage, then the wall label | DEF-S1-002-09 |
| Δ11 | T1/T2 cycle 720 ms | T1/T2 768 ms (48 ms slot dwell); T3 720 ms | DEF-S1-003-19 |
| **Δ12′** | Lamp in abstract units | px units, u = clamp(W / 97.5, 4, 8). **Lamp xy outside the stage, up-left (v2)**. Gaussian edge profile shared with the DOM rest look. Mobile legibility rule | DEF-S1-003-19, DEF-S1-005-03 |
| Δ13 | T3 blades as full translated divs | Scaled solid body plus a translated fixed-size edge strip | About 23 MB → about 1.5 MB of layers at DPR 2.75 |

---

## 1. Geometry and placement (390 first)

### 1.1 Stage formula
| Symbol | Rule |
|---|---|
| W (stage width) | below 600: the viewport width (0 px side baseboard) · 600–1023: viewport − 2 × 40 (D1 768 margin) · ≥ 1024: min(1200, the track width chosen by the UI lane) |
| m (mat) | 12 below 768 · 16 from 768 to 1023 · 18 from 1024 |
| header | 56 below 1024 · 72 from 1024 (D1 §7) |
| H (stage height) | min((W − 2m)·5/4 + 2m, 78svh − header − banner), rounded. `banner` = 0 in production (see §1.3 for the demo banner) |
| u | clamp(W / 97.5, 4, 8) px |

| Viewport | W | H | Photo window max | 4:5 frame |
|---|---|---|---|---|
| **390 × 844** | 390 | **482** | 366 × 458 | **366 × 458** |
| 375 × 667 | 375 | 463 | 351 × 439 | 351 × 439 |
| 320 × 568 | 320 | 387 | 296 × 363 | 290 × 363 |
| 390 × 664 svh¹ | 390 | **462** | 366 × 438 | 350 × 438 |
| 768 × 1024 | 688 | 743 | 656 × 711 | 569 × 711 |

¹ The iPhone Safari small viewport with both toolbars is an **estimate**; S1-006 records the real value.

- The stage height is the same for every frame of a stage (CLS 0). The photo window changes size only under full cover.
- **The canvas box equals the stage box at every breakpoint** (DEF-S1-005-07). It never extends past the stage, so it can
  never cover the rail, the wall label or a focus ring.

### 1.2 Rest-state edges, from one lamp (input to DEF-S1-002-01; S1-007 tokens them)
- **Lamp (§3.3):** up-left, outside the stage, so every shadow falls **down and to the right**.
- **At 390:** the stage spans the viewport, so the mat meets the wall only along its top and bottom edges.
- **Method:**
  - A shadow edge with offset o, blur σ and strength α₀ has the 1-D profile α(d) = α₀·Φ((o − d)/σ), with d measured into
    the receiving surface from the casting edge.
  - CSS `box-shadow` blur radius b corresponds to σ = b/2 (CSS Backgrounds 3). A spread s adds to o.
  - Contrast is computed after compositing black at α in encoded space (§6.1), with the WCAG formula.

| Edge | Definition (one lamp; values at 390, 4:5) | Element and tiers | Result |
|---|---|---|---|
| **E1 Easel cast shadow** (wall, below the stage) | Easel base height h_e = 1u. o_y = 4.55, o_x = 3.68 (off-screen at 390), σ = 1.07 (CSS blur 2.14), α₀ = 0.20. CSS: `box-shadow: 3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` on `.easel` | DOM only, **static at every tier**, **never drawn by the canvas**, never animated | See the E1 table below: **1.75:1 against the mat** over the first 2 px |
| **E2 Contact line** (bottom edge) | Optional, 1 px, α 0.10–0.18. **Recommended: off**, because E1 now carries the bottom edge | DOM | 1.46:1 at α 0.14 (verified in v1) |
| **E3 Frame-edge hairline** (top edge) | 1 px, α 0.10–0.14 (or `rule` `#D6CFC0`). Recommended α 0.10. The top edge is lamp-side, so it carries no shadow | DOM | 1.34:1 against the mat (`rule`: 1.47:1) |
| **E4 Blade-edge shadows on the photo** (analytic) | **top:** o 3.20, σ 2.15, α at the edge 0.186, extent 7.4 px · **left:** o 1.30, σ 1.07, α at the edge 0.178, extent 3.4 px · **bottom, right:** 0 (cast away from the photo, under the blade) | DOM edge strips at rest (gradients sampled from the same Φ, §3.5); the canvas in motion | Area 2.3 % of the stage (§6.3) |
| **E4c Cross-shadows** (lower blade tops at the two top corners) | Top blade onto the left and right blades: o 1.59, σ 1.07, α₀ 0.20, within the 12 × 12 corner squares | DOM corner strips at rest; the canvas in motion | 2 × 12 × 4 px |
| **E5 Lamp gradient on blade tops** | Darkening only, from the top-left to the bottom-right, α 0 → ≤ 6/255 | DOM and the canvas, identical | ΔL ≤ 0.050 on `#FBF9F4` |

**E1 profile on the wall `#F2EEE6` (computed; d = distance below the stage edge):**
| d (px) | 0.5 | 1 | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|
| α | 0.200 | 0.200 | 0.198 | 0.185 | 0.139 | 0.067 | 0.017 | 0.000 |
| Against the mat | **1.75** | 1.75 | 1.75 | 1.69 | 1.51 | 1.28 | 1.14 | 1.10 |
| Against the bare wall | 1.60 | 1.59 | 1.59 | 1.54 | 1.37 | 1.16 | 1.04 | 1.00 |

- **For comparison, the v1 recommendation** (`0 4px 12px -6px`, α 0.22) gives an edge 2 px inside the stage with σ 6. That
  is α 0.074 at d = 0.5 (**1.30:1**), α 0.035 at d = 4 (1.19:1). The reviewer's figure confirms it, and it is too weak
  for DEF-S1-002-01.
- The v2 E1 is a crisp, short, lamp-consistent edge. It is gone by 8 px, so it clears the rail (12 px gap) with α < 0.001.
- **If S1-007 wants it stronger:** raise h_e to 1.5u (o ≈ 6.8, σ ≈ 1.6, still < 0.01 at 12 px). Do not raise α₀ above
  0.20, so that every shadow keeps one strength.
- **Desktop (≥ 1024; W = 1200, H = 800, u = 8):** E1 shows on the bottom and right edges, with o_y ≈ 7.5, o_x ≈ 11.3 and
  σ ≈ 2.1. In general, o = (edge − lamp_xy)·h_e/(z_L − h_e).

**Constraints the UI lane must keep:**
- (a) The mat is one flat colour plus E5. There is no texture or grain at rest.
- (b) E1–E5 are identical at every tier, Tier 4 included. **E1 is never animated.** The `hero.cinematic` print uses a
  separate token, `elev.print.hero`, which `entrance.hang` may fade in (`variants.md` §2).
- (c) If the mat changes, recompute E5's cap (§6.1).
- (d) All shadow α₀ = `easel.alpha.shadow` (0.20). S1-006 may tune it between 0.18 and 0.24, but always as one value for
  E1, E4, E4c and motion.

### 1.3 The easel rail: control placement (DEF-S1-002-09; verified in v1, one figure corrected)
```
┌──────────────── 390 ────────────────┐ y
│ PLACEHOLDER wordmark   [Contact] [≡]│ 0–56    header (fixed). Contact is the 3rd Tab stop
├─────────────────────────────────────┤
│┌───────────────────────────────────┐│ 56      stage 390 × 482: mat 12, photo 366 × 458 (DOM <img>)
││ ┌───────────────────────────────┐ ││         blades = the visible mat; E3 hairline on top
││ │            photo              │ ││         E4: soft top edge, crisp left edge
││ └───────────────────────────────┘ ││
│└───────────────────────────────────┘│ 538     E1 below the stage (gone by 8 px)
│ [Full frame]          [‹]  3 of 7 [›]│ 550–594 easel rail: 44 px targets, Next under the right thumb
│ No. 02 · Weddings                   │ 604–    wall label (figcaption): story No. + CMS caption + credit
│ CMS caption, up to 4 lines …        │
└─────────────────────────────────────┘ 844
```
| Constraint | Value |
|---|---|
| PC-1 | At **390 × 844**, the whole photo window, Contact and the whole rail are in the first viewport (rail at 550–594). Also met at 390 × 664 svh (H 462, rail **530–574**), 375 × 667 (rail 531–575) and 320 × 568 (rail 455–499; 69 px spare) |
| PC-1b (banner) | The PLACEHOLDER banner is a prototype/demo label. **The production design must not depend on it.** With the 3-line banner at 320 × 568 (about 64 px, demo builds only): (a) **per the §1.1 formula** (H subtracts the banner): H = min(394, 443 − 56 − 64) = 323, stage 120–443, rail **455–499 (69 px spare)**; the photo window shrinks to 296 × 299. (b) If a demo build did *not* subtract it: stage 120–507, rail **519–563 of 568 (about 5 px spare)**. Both fit. (a) is normative. Without the banner (production): stage 56–443, rail 455–499 |
| PC-2 | Rail top = stage bottom + 12 px. E1 fades to α < 0.001 by 8 px, so the rail is untouched |
| PC-3 | The rail is in normal flow. It is never fixed or sticky, never overlaps the stage or the canvas (whose box equals the stage), and never sits on the photo |
| PC-4 | `[Full frame]` at the left margin (20 px). The cluster `[‹ Prev] n of m [Next ›]` is flush right. Targets ≥ 44 × 44 with ≥ 8 px gaps. Prev and Next may be icon-only, named "Previous print" and "Next print". The counter is text, ≥ 64 px wide, and is not a live region |
| PC-5 | Width at 320: 104 + 8 + 44 + 8 + 64 + 8 + 44 = 280 = 320 − 2 × 20 ✓ |
| PC-6 | DOM order: `<figure>` → stage → rail (`role="group"`, "Print controls") → `<figcaption>` (last child) |
| PC-7 | "No." = story in the wall label; "n of m" = frame, in the rail only (DEF-S1-002-02) |
| PC-8 | With 1 frame, no rail. Without JS, the native `<details>` "All n prints" |
| PC-9 | Full frame is hidden when the frame has no owner crop |

---

## 2. Inputs (touch first, then keyboard, then desktop pointer). Unchanged from v1; verified.

### 2.1 Parity table
| Intent | 390 touch (primary) | Keyboard | Desktop pointer |
|---|---|---|---|
| Next print | Tap **Next**; or swipe left on the stage (§2.2) | Tab to the rail → Enter/Space on Next; or → while focus is in the rail | Click Next |
| Previous print | Tap **Prev**; or swipe right | Enter/Space on Prev; or ← in the rail | Click Prev |
| Full frame on/off | Tap **Full frame** (`aria-pressed`) | Enter/Space; or F in the rail | Click Full frame |
| Reduce motion | Menu or footer "Reduce motion" switch (`tiers.md` §5) | Same switch | Same switch |
| Contact | Header Contact (always visible) | 3rd Tab stop, before the stage | Click |

- **Not supported, on purpose:**
  - pointer-follow or hover effects on the stage;
  - drag-to-scrub;
  - long-press;
  - wheel or trackpad gestures;
  - gyroscope (rejected in research §5; no opt-in is offered).
- A tap on the photo never starts a cycle. Whether it follows the section `link` is a UI-lane decision.

### 2.2 Swipe recogniser
- **Setup:** pointer events on the stage element, with `touch-action: pan-y pinch-zoom`.
- **Start:** primary `touch` or `pen` pointer only, starting more than 20 px from both viewport edges.
- **Commit:** |dx| ≥ 32, |dx| ≥ 1.5·|dy| and less than 500 ms since `pointerdown`. One commit per pointer sequence. Left
  means Next, right means Prev.
- **Abort:** `pointercancel`, a second pointer, or |dy| > 24 before the commit.
- Listeners are passive. There is no `preventDefault` on touch or pointer events and no `touchmove` or `wheel` listener.

### 2.3 Keyboard scope (SC 2.1.1, 2.1.4)
- A single `keydown` listener on the rail group handles ←, → and F, plain keys only.
- Ignored: Ctrl, Alt, Meta or Shift, and events with `repeat === true`.
- `preventDefault` only for those three keys. Tab, Shift+Tab and Escape always pass through.
- No document-level handler. F is active only while the rail has focus (the SC 2.1.4 exception).

### 2.4 Scroll is observed, never controlled (MOTION §1.3, AC5)
| Observer | Purpose | Mechanism |
|---|---|---|
| Stage proximity | Lazy-load the T1/2 chunk when the stage is within 1 viewport | `IntersectionObserver`, `rootMargin: 100% 0px` |
| Stage visibility | Complete transitions when offscreen | `IntersectionObserver`, threshold 0 |
| `drift.depth` (other sections) | Scroll-linked transform | CSS `animation-timeline: view()` only |

- No scroll listener and no smooth-scroll library. The Easel never calls `scrollTo`, `scrollIntoView` or a scrolling
  `focus()`. No snap, and no `overscroll-behavior` on the page. Native scroll moves the in-flow stage and its canvas.

---

## 3. Scene (Tier 1/2, drawn only during transitions)

### 3.1 Scene graph
```
<canvas aria-hidden="true" role="presentation">  (no tabindex attribute; CSS pointer-events:none)
  context: WebGL2, alpha:true, premultipliedAlpha:true, depth:false, stencil:false, antialias:false,
           preserveDrawingBuffer:false, powerPreference:"default", failIfMajorPerformanceCaveat:true
  drawingBufferColorSpace: "srgb"
  box: exactly the stage box at every breakpoint; DPR and pixel caps per tiers.md §4
Scene
├─ Camera: orthographic, top-down, 1 unit = 1 CSS px of the stage; static (no camera path)
├─ ShadowLight   full-canvas quad (2 tris). Premultiplied black α: Gaussian-edge shadows of the 4 blades on the
│                paper/photo plane (§3.5), falloff, dither, cap. Does NOT draw E1 (DOM, outside the canvas).   draw 1
└─ Blades ×4     one instanced mesh: bevelled thin box seen from above = top quad + 4 chamfer quads
                 (≈ 10 tris per blade, ≈ 40 total). Per instance: rect, height h, pair id. Opaque:
                 top = mat + E5 + cross-shadow (E4c in motion); chamfers = N·L; rim (T1); grain (T1).            draw 2
Uniforms: uBlade[4] (x0,y0,x1,y1,h), uLamp (x,y,z,R), uShadowA (= 0.20), uFalloffA (≤ 10/255 × ramp),
          uGradA (≤ 6/255), uRim (0..1 ramp, T1), uGrain (0..1 ramp, T1), uMat (sRGB bytes), uDitherSeed
```
- No textures, shadow maps, post-processing or render targets.
- **Draw order:** ShadowLight, then Blades.
- **Raw WebGL2 equivalent (concepts Q3, open):** 2 programs, 1 quad buffer, 1 instance buffer of 4 × 5 floats, 1 uniform
  block.

### 3.2 Blade layout
| Blade | Pair | Height h | Moves on | Rest inner edge | Closed inner edge |
|---|---|---|---|---|---|
| Top | upper | 2u | y | top of the photo window | stage centre-line y + 2 px overlap |
| Bottom | upper | 2u | y | bottom of the photo window | centre-line y − 2 px |
| Left | lower | 1u | x | left of the photo window | centre-line x + 2 px |
| Right | lower | 1u | x | right of the photo window | centre-line x − 2 px |

Each blade's outer extent reaches the stage edge. The upper pair is drawn above the lower pair.

### 3.3 One lamp (DEF-S1-005-03)
- **Lamp:** a disc at **x = −0.5 W, y = −0.5 H** relative to the stage's top-left corner (up-left, outside the stage).
  Height z_L = 160u, radius R_L = 160u. One position for rest, motion, the slot, E1 and the falloff.
- **Penumbra width** of an edge at height h: w = R_L·h / (z_L − h).
  - Upper pair: **8.10 px at 390**.
  - Lower pair: **4.03 px at 390**.
  - These are unchanged from v1, because the formula and heights did not change.
- **Shadow offset** of an edge at distance D from the lamp along its normal: o = D·h / (z_L − h). The shadow is cast away
  from the lamp, which is always down or right.
- **Edge profile:** Gaussian with **σ = 0.266 w**, which matches the slope of the v1 smoothstep at its centre (1.5/w).
  - Upper pair σ = 2.15.
  - Lower pair σ = 1.07.
- **Combination:** `occ = 1 − Π(1 − occ_i)`, which is the same product CSS produces when shadow layers composite.

| Geometry (390, 4:5) | Top (upper) | Left (lower) | Bottom (upper) | Right (lower) |
|---|---|---|---|---|
| **Rest** | o 3.20 onto the photo; α at the edge 0.186; extent 7.4 | o 1.30 onto the photo; α 0.178; extent 3.4 | o 9.00 away from the photo, so 0 | o 3.60 away, so 0 |
| **Slot** (47 × 183, centred) | o 4.94 into the slot (soft) | o 2.31 into the slot (crisp) | cast away: no shadow; the **lit chamfer** faces the lamp | cast away: no shadow; **lit chamfer** |
| **Mid-travel maximum** (edge at the centre-line) | o 6.10 (band ≤ 10.3 px) | o 2.45 (band ≤ 4.6 px) | 0 on the photo | 0 on the photo |
| Cross-shadow on the lower tops (h_rel = 1u) | o 1.59, σ 1.07, top-left and top-right corners | — | none (cast under the bottom blade) | — |

- **What the visitor reads:** one light from the upper left. The top and left edges throw a soft and a crisp shadow
  down-right. The bottom and right chamfers catch the light. At the slot the four edges differ in two ways: softness
  (σ 2.15 vs 1.07) and light versus shadow.
- **Rim specular (T1)** sits on the chamfers that face up-left, which are the bottom and right blades' inner chamfers.

### 3.4 Mobile legibility rule (DEF-S1-003-19, S1-005 part; numbers re-stated for the v2 lamp)
At 390 px, Tier 2, every transition shows all four of these:
- (i) upper-pair penumbra ≥ 8 px and lower-pair ≤ 4 px (8.10 / 4.03; ratio ≥ 2 : 1);
- (ii) shadow α₀ = 0.20 (tunable 0.18–0.24, one value);
- (iii) top-corner cross-shadows on the lower blades (α₀ as in ii);
- (iv) the slot held for 48 ms with a soft top shadow, a crisp left shadow and lit bottom and right chamfers.

If S1-006's 390 captures of T2 and T3 are judged indistinguishable, mobile Tier 2 routes to the Tier 3 path
(`tiers.md` rule M2; a planner decision).

### 3.5 Shader descriptions, and the identical DOM rest look
**Shared edge function** (GLSL and CSS use the same parameters):
`shadowEdge(d; o, σ) = Φ((o − d)/σ)`, where d is the signed distance from the casting edge into the receiver.
- In GLSL, Φ uses the Abramowitz–Stegun 7.1.26 erf approximation (|error| ≤ 1.5 × 10⁻⁷), about 8 ALU.
- In CSS, the rest strips are `linear-gradient`s with **7 stops at o + σ·{−2.5, −1.5, −0.75, 0, 0.75, 1.5, 2.5}** with
  α₀·Φ values. The maximum CDF error is 0.016, which is **α error ≤ 0.004** and gives ΔE00 < 1 on any photo tone.

**ShadowLight (fragment, per pixel p):**
1. For each blade i, compute o_i and σ_i from its current geometry (§3.3), then `occ_i = shadowEdge(d_i(p))`, restricted
   to the receiving side and excluding the blade's own footprint.
2. `aS = uShadowA × (1 − Π(1 − occ_i))`.
3. `aF = uFalloffA × smoothstep(0.35, 1.0, (|p − lamp_xy| − d_min)/(d_max − d_min))`, darkest at the bottom-right
   corner, the one farthest from the lamp.
4. `a = 1 − (1 − aS)(1 − aF)`.
5. Dither ±0.5/255. **Cap after dither** where `aS = 0`: `a ≤ 10/255`.
6. Output `vec4(0, 0, 0, a)`.
- **Cost:** about 42 ALU at T1 and 38 at T2 (4 erf + falloff + dither). 0 fetches.

**Blades (fragment):**
- **Top faces:** `uMat` bytes × (1 − uGradA·g), where g is linear from the top-left corner to the bottom-right (E5,
  encoded space as in CSS). Then × (1 − uShadowA·occ_cross) (E4c).
- **Chamfers (45°, 1.5 px at 390):** `0.92 + 0.08·N·L`, applied as encoded darkening. So far-side chamfers (the top and
  left blades) are slightly darker, and lamp-facing chamfers (bottom and right) match the mat.
- **T1 only:** rim (Blinn–Phong exponent 32) × `uRim`, output ≤ `#FFFFFF`; grain ±1.5 % × `uGrain` on the top faces.
- **Cost:** about 30 ALU at T1 and 18 at T2.

**The DOM rest look is the same function at the rest geometry:**
| Rest element (DOM, all tiers) | Content |
|---|---|
| `.easel` | E1 `box-shadow` (σ = blur/2) |
| Blade bodies ×4 | `uMat` + E5 `linear-gradient` (the same g, the same α ≤ 6/255) |
| Edge strip on the top blade (photo side, clipped to the photo-window width, 16 px) | 7-stop gradient of 0.20·Φ((3.20 − d)/2.15) |
| Edge strip on the left blade (photo side, clipped to the photo-window height) | 0.20·Φ((1.30 − d)/1.07) |
| Edge strips on the bottom and right blades | chamfer line only (α ≈ 0) |
| Corner strips on the left and right blade tops (12 × 6 px, under the top blade's edge) | 0.20·Φ((1.59 − d)/1.07) (E4c) |
| Chamfer lines (1.5 px) | the same `0.92 + 0.08·N·L` values as flat colours |

Rest values for other frame aspects and breakpoints come from the same formulas. The controller computes them in JS
(≤ 0.3 KB, shared by the T4 shell, T3 and T1/2) and writes them as CSS custom properties on the stage. No breakpoint
table can drift from the shader.

**Colour pipeline:** lighting factors apply in encoded space. The canvas emits the token's sRGB bytes (three.js:
`ColorManagement.enabled = false`, `RawShaderMaterial`). This is what makes ΔE00 ≤ 1 at handback achievable.

---

## 4. Timeline (one cycle; tokens in `motion-tokens.md` §2–§3)

### 4.1 390 storyboard, Tier 1/2 (overlay mode; the photo is the DOM `<img>` throughout)
| t (ms) | Phase | Aperture | What the visitor sees |
|---|---|---|---|
| 0 | `request`, start | rest | Tap Next. **Same frame:** the counter shows "4 of 7" and Next shows pressed (ack). The canvas draws the exact rest look (§3.5, rim 0, grain 0) at the DOM positions (±0.5 px), becomes visible, and the DOM blades, edge strips and corner strips hide in the same rAF. Nothing changes on screen: parity capture **P0**. The caption fades out over 150 ms. |
| 0–80 | start ramp | closing | `uRim` and `uGrain` 0 → 1 (`easel.ramp.in`, linear). Shadows need no ramp, because they are continuous functions of the geometry. |
| 0–200 | close, upper pair | closing | Top and bottom blades travel to the centre-line (`ease.blade.close`). The top blade's soft shadow sweeps down over the photo ahead of it. The bottom blade's shadow falls under itself. |
| 40–240 | close, lower pair | closing | Left and right blades follow 40 ms behind. The left blade throws a crisp shadow to the right. At about 160 ms the top blade's cross-shadow appears on the lower blade tops. |
| 240–280 | **closed hold** | **0** | Full cover. At 240 the DOM `srcset`, `sizes`, `alt` and photo-window size switch to frame 4 (decoded beforehand, §4.3). The hold gives the browser one or more frames to paint the new image before any of it is uncovered. Falloff α is at 10/255 (not visible: covered). **Requests here retarget** (§5.1). |
| 280–352 | slot (reveal beat 1) | opening | The lower pair parts to 47 px (12 % of W) and the upper pair to 183 px (40 % of the photo height). The new print shows through the slot. Soft top shadow, crisp left shadow, lit bottom and right chamfers. **From here the aperture only grows.** |
| 352–400 | slot dwell | held | 48 ms (T1/T2 only). |
| 400–768 | open (reveal beat 2) | opening | The lower pair opens 400–728 and the upper pair 440–768 to frame 4's crop (`ease.blade.open`, no overshoot). Falloff ramps to 0 by 660 (`ease.exposure`). |
| 648–768 | end convergence | opening | `uRim` and `uGrain` → 0 (`easel.converge`). Each edge's o, σ and α reach its rest value as that edge's geometry reaches rest. This is per edge by construction, because they are the same functions. |
| 768 | handback | rest | DOM blades and strips show (with the rest values for frame 4's geometry) and the canvas hides in the same rAF: parity capture **P1**. The loop stops. The caption fades in over 150 ms. The live region announces "Print 4 of 7: <alt>". |

### 4.2 Tier 3 (WAAPI)
Close 0–240, closed hold 240–280, slot 280–352, no dwell, open 352–720 (lower 352–680, upper 392–720), convergence
600–720. Edge strips carry the static rest profile while moving (`tiers.md` §4).

### 4.3 Decode and network rules
- **Prefetch:** n + 1 in the direction of travel, after `load` + idle, while the stage is visible, within the speculative
  cap (`budgets.md` §5).
- **Decode before the swap:** a detached `Image` with the same `srcset`/`sizes`, then `decode()`. The swap happens at
  `closed` once the decode has resolved.
- **Pending decode:** the closed hold extends up to 800 ms (`easel.hold.decode`). Then the blades open onto the `lqip`,
  and the photo fades in over 150 ms once decoded.
  - The LQIP is a low-pass version of the same image, so regional mean luminance is preserved and it is not a luminance
    event. The §8.3 capture checks it.
- **Decode failure:** `dominant_color`. The alt text is still announced.

### 4.4 Full frame
- One cycle with the same timings. The crop and whole-frame switch happens at `closed`, under full cover.
- The print is never visibly scaled. `aria-pressed` toggles at the request.

---

## 5. Coalescing, flash limiter and latency (DEF-S1-005-01, -02; DEF-S1-003-18)

### 5.1 Phases (v2: the aperture is monotone within a cycle)
| Phase | Includes | Aperture | A new request… |
|---|---|---|---|
| **Covering** | close (0–240), closed hold (40 ms), decode hold (≤ 800 ms), burst hold | closing or 0 | **retargets**: the latest target wins, with no limiter use and no luminance change. Nothing is uncovered, so nothing can alternate |
| **Revealing** | slot, slot dwell, open, convergence | **only grows** | starts **completion at once**: the current print's remaining open is re-timed to min(remaining, **220 ms**) with a velocity-matched cubic Hermite, so the blades visibly speed up in the next frame. The next cycle's close starts at **max(completion end, limiter-allowed time)**. **The slot never re-closes.** |
| **Rest** | — | full | starts a close in the next frame (the limiter always allows it at rest, §5.3) |

- **Burst hold:** while requests arrive less than 333 ms apart *during covering*, the blades stay at aperture 0. They
  open once, on the latest target, 333 ms after the last request. Once the slot opens, the burst rule no longer applies.
  Later requests are revealing requests.
- **Ignored:** `repeat === true`. Skipped frames are not fetched, decoded or announced.

### 5.2 The flash limiter (normative; DEF-S1-005-02)
> **Definition.** Let S be the list of cycle-start timestamps, taken from `performance.now()` (wall clock, **never
> paused**, including while the document is hidden). A new cycle may start at time t **if and only if** fewer than
> `flash.window.maxStarts` = **2** elements of S lie in the half-open window **(t − 1000, t]**
> (`flash.window.ms` = 1000). Equivalently, t ≥ S[n−2] + 1000, where S[n−2] is the start two cycles back.
>
> This is a **sliding window, not a refill bucket.** There is no fractional token state. A start becomes available
> again exactly 1000 ms after the start it replaces.

- **Tier 4:** a swap may occur at time t only if t ≥ (last swap) + `t4.swap.minSpacingMs` = **250** ms. That gives ≤ 4
  swaps in any half-open 1000 ms window, so ≤ 2 opposing pairs.
- **Unit cases:** L1–L7 in `tiers.md` §7.1. L3 distinguishes the two models: with starts at 0, 512 and 1024 and a request
  at 1336, a sliding window allows 1512, where a refill bucket would give 2000.

### 5.3 Flash count, derived
1. **Monotone aperture** (§5.1). Each cycle produces exactly one *cover* transition (photo → blade tops) and one
   *uncover* transition (blade tops → photo). No request reverses either.
2. **Minimum spacing between transition starts:**
   - cover → uncover ≥ 280 ms (close 240 + closed hold 40);
   - uncover → next cover ≥ 220 ms (completion, which is the shortest possible uncover).
   - So in any 1000 ms window at most **4 transitions start** (at 0, 280, 500 and 780; the next is at ≥ 1000), with at
     most one more still in progress at the window start.
3. **Limiter:** ≤ 2 cycle starts in any window, consistent with (2).
4. **Result:** at most 4 starting and 1 running transitions in any 1000 ms window, so **≤ 2 complete flashes** (opposing
   pairs). The SC 2.3.1 limit is 3. Even counting the running transition, it is 5 transitions, which is fewer than the 6
   that 3 flashes need.

### 5.4 Latency from the tap (re-derived; DEF-S1-003-18 re-verification)
Definitions:
- c = the end of covering at its shortest = close 240 + closed hold 40 = **280 ms** at every tier (the dwell is now in
  the revealing phase).
- r = completion = **220 ms**.

Derivation:
- A request waits on the limiter only if it arrives while cycle n−1 is revealing: T_n ≥ s_{n−1} + c.
- Cycle n−1 itself started after a revealing request on cycle n−2, so s_{n−1} ≥ s_{n−2} + c + r. If the remaining reveal
  was shorter than r, the gap is larger: c + 488 at T1/T2, c + 440 at T3.
- Limiter wait ≤ s_{n−2} + 1000 − T_n ≤ 1000 − 2c − r = 1000 − 560 − 220 = **220 ms**.
- **Wait from tap to close start = max(r, limiter wait) = 220 ms** at every tier.
- With ≤ 2 frames of quantisation (33 ms), the bound is **≤ 253 ms**, under the Q7 target of ≤ 300 ms.
- **At rest the limiter is always free:** s_{n−1} − s_{n−2} ≥ 500 and T ≥ s_{n−1} + 720, so s_{n−2} + 1000 − T < 0.
- A request in covering waits **0**: the running close already serves it.
- **Acknowledgement** (counter and pressed state) happens in the input handler and shows in the next frame (≤ 100 ms).
- **Tier 4:** ≤ 250 ms plus decode time (network-bound, reported separately).

### 5.5 Worked examples: the slot-aligned alternating pattern (the DEF-S1-005-01 case)
**Tier 3, Prev/Next alternating every 350 ms (taps at 0, 350, 700, 1050, 1400, 1750):**
| Tap | Phase of the running cycle | Action | Cycle starts S | Transitions (C = cover, U = uncover) |
|---|---|---|---|---|
| 0 | rest | close 0–240, hold –280, slot 280–352, open –720 | {0} | C 0, U 280 |
| 350 | slot (revealing) | complete to 570; next close allowed (1 start in window) → **570** (wait 220) | {0, 570} | C 570, U 850 |
| 700 | close of cycle 2 (covering) | retarget, wait 0 | | |
| 1050 | open of cycle 2 (revealing) | complete to 1270; limiter: S[n−2] + 1000 = 1000 ≤ 1270 → **1270** (wait 220) | {0, 570, 1270} | C 1270, U 1550 |
| 1400 | close of cycle 3 | retarget, 0 | | |
| 1750 | open of cycle 3 | complete to 1970; limiter: 570 + 1000 = 1570 → **1970** (wait 220) | {…, 1970} | C 1970, U 2250 |

- **Densest window, (280, 1280]:** U 280 is excluded (window open at its start), then C 570, U 850 and C 1270. That is 3
  starts, plus U 280 still running.
- Any 1000 ms window holds ≤ 2 cycle starts and ≤ 4 transitions: **≤ 2 flashes**.
- No slot ever re-closes. **In v1** the same taps re-closed and reopened the 47 × 183 slot about 3 times per second
  without using the limiter.

**Tier 1/2, alternating every 334 ms:**
- Cycle 1: close 0–240, hold –280, slot –352, dwell –400, open –768.
- Tap 334 (slot): completion –554, close at 554.
- Tap 668 (closing): retarget.
- Tap 1002 (cycle 2 open from 954): completion –1222; limiter 0 + 1000 → close at 1222.
- Tap 1336 (closing): retarget.
- Tap 1670 (cycle 3 open from 1622): completion –1890; limiter 554 + 1000 = 1554 → close at 1890.
- S = {0, 554, 1222, 1890}: ≤ 2 starts in any 1000 ms window. Waits 220 / 0 / 220 / 0 / 220 ms.

**Interval 400 ms:** the same structure (alternate taps retarget during covering). Every interval from 334 to 400 ms
gives ≤ 2 flashes per window by §5.3. §8.3 tests it.

---

## 6. Light, shadow and the flash proof in compositing space

### 6.1 Model (unchanged from v1; DEF-S1-003-17 verified)
- Premultiplied black canvas (or CSS rgba black) over gamma-encoded pixels: `out = dst(1 − α)`. Linear factor
  f(V) = lin(V(1 − α))/lin(V), with the worst case at V = 1.
- Linear-light blending would be milder (1 − α). **The encoded case is the worst case, and the bounds cover both.**
- **Cap for a surface colour C and a bound d:** solve L(C) − L(C(1 − α)) = d.

### 6.2 Figures
| Effect | Where | α (compositing) | Worst linear factor | Max ΔL | Flash role |
|---|---|---|---|---|---|
| **Falloff** | Photo and mat | **≤ 10/255 = 0.0392** (after dither) | 0.913 = −0.131 EV | **0.087** | Below 0.10 everywhere (unchanged, verified) |
| v3 figure (record) | — | 0.0925 | 0.802 | 0.198 | Would have counted |
| **Lamp gradient E5** | Blade tops | ≤ 6/255 | — | **0.050** | Static at rest; sub-pixel drift in motion (unchanged) |
| **Rim** (T1) | Lamp-facing chamfers (opaque) | colour ≤ `#FFFFFF` | — | 0.052 | 1.5 px strips |
| **Blade shadows E4 / in motion** | Photo | **α₀ 0.20** (v1: 0.24) | 0.604 | 0.396 | **Area-bounded** (§6.3) |
| **Cross-shadow E4c** | Lower blade tops, top corners | **α₀ 0.20** (v1: 0.14) | — | 0.375 on the mat | Area-bounded: 2 × 12 × 4 px |
| **E1, E3** | Wall | per §1.2 | — | — | Static at every tier; never animated |

### 6.3 Area proof per 10° field (DEF-S1-005-01, -06)
- **Field and scaling (named, binding):** WCAG 2.2 gives the 10° field as a 341 × 256 px rectangle on a 1024 × 768
  reference screen. The area condition is 25 % of that field.
  - **This spec scales the rectangle proportionally to the viewport width**: (341·W/1024) × (256·W/1024) CSS px, which
    is **129.9 × 97.5 = 12,663 px²** at 390. **25 % = 3,166 px².**
  - This is the *most conservative* scaling: the phone screen is treated as if it were the whole reference screen.
  - The alternative, an unscaled 341 × 256 CSS px field (close to a physical 10° at about 30 cm on a 163 CSS-px/in phone:
    2·300·tan 5° = 52.5 mm ≈ 337 CSS px), is larger and therefore laxer. It is not used.
  - The empirical check (§8.3) slides this rectangle over the viewport.

| Changing region (worst placement of the field) | Area in one field (390) | ≥ 25 %? | Consequence |
|---|---|---|---|
| Blade bodies covering or uncovering | up to 100 % | yes | **Counted:** one cover plus one uncover per cycle (§5.3) |
| Slot opening (47 × 183) | 47 × 97.5 = 4,583 = **36.2 %** | yes | **Part of the cycle's uncover**: the aperture only grows (§5.1), so it is not a separate transition |
| Moving shadow bands (top ≤ 10.3 px + left ≤ 4.6 px at a corner) | 129.9 × 10.3 + 4.6 × 87.2 = 1,739 = **13.7 %** | no | Not a flash, at any frequency |
| E4 at rest (top 7.4, left 3.4) | 10.0 % (static) | no | Not a change |
| Cross-shadow corners | ≤ 2 × 48 px² | no | — |
| Falloff | any area | — | Magnitude ≤ 0.087 < 0.10, so never a transition |
| Tier 4 swap | whole stage | yes | Counted: ≤ 4 swaps per window (§5.2) |

- **Whole-stage figures, for the record:** E4 rest area 4,266 px² = **2.3 %** of the stage (v1's 6,592 was wrong; v1's
  E4 was 3,570 = 1.9 %). The slot is **5.1 %** of the photo window (47 × 183 = 8,601 of 167,628).

### 6.4 S1-006 verification (required)
1. **Falloff:** a calibration print (white, mid-grey and black patches) at the falloff peak. Read the composited pixels
   from a Playwright screenshot. **Pass:** L_after / L_before ≥ 0.9075 on white (expected 0.913), and ΔL ≤ 0.10 on
   every patch.
2. **Parity P0** (DEF-S1-005-03): the last DOM-only frame against the first canvas frame at t = 0, using the
   deterministic clock (§8.3). **Parity P1:** the last canvas frame at 768 (720 at T3) against the first DOM frame after
   handback.
   - **Pass:** over every stage pixel, outside a 1 px band on each blade edge, ΔE00 ≤ 1 (p99) and ≤ 2 (max). Inside that
     band, blade-edge geometry within ±0.5 CSS px.
   - Captures at 390 (4:5 and 3:2 full frame) and 1440, for T1 and T2.
3. **E1 profile:** sample the wall below the stage at d = 0.5, 2, 4 and 6 px and compare with the §1.2 table (±0.02 α).

---

## 7. Rendering per tier (summary; full rules in `tiers.md`)

### 7.1 Tier 1 / Tier 2 (lazy WebGL chunk; `easel.full` / `easel.lite`)
| | T1 `easel.full` | T2 `easel.lite` |
|---|---|---|
| Geometry, two heights, Gaussian shadows, cross-shadow, slot, dwell, falloff | ✓ | ✓ |
| Rim specular, grain (with the start ramp and convergence) | ✓ | — |
| Canvas DPR / pixel cap | ≤ 2.0 / ≤ 2.5 Mpx | ≤ 1.5 / ≤ 1.2 Mpx |
| Cycle | 768 ms | 768 ms |

### 7.2 Tier 3 (`easel.css`, WAAPI, ≤ 8 KB)
- **Blade bodies:** solid mat colour plus the E5 gradient along the blade's length, so the gradient is invariant under
  scaling. Sized to the rest mat band and animated with `scaleY()` (top and bottom) or `scaleX()` (left and right) from
  the outer edge.
- **Edge strips:** 16 px, carrying the static rest profile (§3.5). They translate to follow the inner edge.
- **Timing:** pairs staggered 40 ms. Closed hold, slot and open as in §4.2.
- **Falloff:** a 32 × 40 px radial-gradient element (α ≤ 10/255) scaled to the stage. Opacity 1 → 0 over 420 ms.
- **Layers:** `will-change: transform` only during transitions. ≤ 1.6 MB of layers at DPR 2.75 (`budgets.md` §3).
- **Interruption:**
  - Retarget during covering: `commitStyles()`, `cancel()`, then a new animation from the current transform.
  - Revealing requests: completion via `animation.updatePlaybackRate()`, chosen so the remainder ends within 220 ms.
  - Never reversed. A velocity discontinuity is accepted at T3.

### 7.3 Tier 4 (`easel.still`)
- The rest composition (§1.2, §1.3) with instant one-step swaps after off-screen decode, ≥ 250 ms apart.
- 0 KB of motion JS. The ≤ 1 KB shell controller computes the rest values (§3.5).

---

## 8. Motion accessibility contract (AC4; R-030; WCAG 2.2 SC 2.2.2, 2.3.1, 2.4.3)

### 8.1 Reduced motion → Tier 4 at both levels (unchanged; verified)
- **CSS:**
  - Every motion rule sits inside `@media (prefers-reduced-motion: no-preference)` and under
    `html:not([data-motion="reduce"])`.
  - The inline head bootstrap sets `data-motion="reduce"` before first paint (OS setting, site switch or Save-Data).
- **JS:**
  - `TierController` follows `matchMedia(...)` and its `change` event, plus the switch.
  - Under reduce, the chunk and the T3 module are never imported.
  - On a live change to reduce: a running transition `finish()`es to its end state in the same frame, the DOM rest is
    restored, the canvas is disposed, and the tier becomes 4.

### 8.2 Long-running motion register (SC 2.2.2; unchanged; verified)
| Motion | Longest continuous run | Auto-start? | Pause/stop control in the 390 layout |
|---|---|---|---|
| Easel cycle | 768 ms; decode hold ≤ 800 + 150 ms; burst hold = the visitor's own input + 333 ms | No | Not required |
| Entry reveals (`reveal.*`, `entrance.hang`) | ≤ 1.2 s, once | On entry or first paint | Not required |
| `drift.depth` | Only while the visitor scrolls | No | Not required |
| Grain | Inside a transition | No | — |
| **Viewer slideshow (P21 / F4)** | Until stopped or the last item | Visitor-started, then advances by itself (5 s default, 4–8 s) | **Play/Pause toggle** (44 × 44, text and icon, "Pause slideshow" / "Play slideshow") in the viewer's bottom bar at 390, in the right-thumb zone, never over the photo, first in the bar's Tab order. A manual Prev/Next or swipe stops it. Escape closes and stops. `document.hidden` pauses. No animated progress bar. Under reduced motion: instant swaps, and Play stays available. APG live-region behaviour. Details: S2-015 |
| **Ambient muted loop** (`hero.cinematic.ambient_video`) | Loops | Yes | **Pause button** (44 × 44, "Pause background video") in the label row directly under the media at 390, never over the video. It persists for the session. Never at T3/T4, with Save-Data, or under reduced motion |

### 8.3 Flashing (SC 2.3.1): the check method (amended for DEF-S1-005-01)
- **Analytic:**
  - monotone aperture plus the sliding-window limiter, giving ≤ 2 flashes per second (§5.2–§5.3);
  - sub-threshold magnitudes for the falloff and E5 (§6.2);
  - per-field area bounds for the shadows (§6.3);
  - no saturated red.
- **Empirical** (S1-006 prototype, then QA on the build), using the non-production deterministic clock
  `__ubPerf.clock.step(ms)`:
  - One screenshot per 16.67 ms step.
  - Per pixel, linear L. Mark opposing changes ≥ 0.10 where the darker state is < 0.80.
  - A frame pair is a transition if the marked area is ≥ 25 % of a **viewport-proportional 10° field** (129.9 × 97.5 CSS
    px at 390; 341·W/1024 × 256·W/1024 in general), anywhere in the viewport. The rectangle is slid in 8 px steps.
  - Count opposing pairs in every sliding 1000 ms window.

| Pattern | Viewports | Tiers | Duration |
|---|---|---|---|
| P-burst: 10 taps/s | 390 × 844, 1440 × 900 | T1, T2, T3, T4 | 5 s |
| P-hold: held → key (repeat ignored) | same | same | 5 s |
| P-alt6: alternating Prev/Next at 6/s | same | same | 5 s |
| **P-slot (new): alternating Prev/Next at 334, 350, 367, 384 and 400 ms intervals.** The first tap is at rest, so every second tap lands in the slot, dwell or open of the previous cycle (§5.5). For each interval, also run with a +40 ms phase so taps land in the dwell | same | **T1, T2, T3** (T4 uses the swap spacing) | 10 s per interval |

- **Pass for every pattern: ≤ 2 flashes in any 1000 ms window.** The WCAG limit of 3 is reported alongside. P-slot must
  also log zero slot re-closures (an aperture decrease after `slot` start).
- **Optional:** a human runs the free Trace Center PEAT tool on a recording, labelled as such.

### 8.4 Semantics, focus and Contact (unchanged; verified)
- **The canvas:** `aria-hidden="true"`, `role="presentation"`, no `tabindex`, `pointer-events: none`.
- **Meaning is in HTML:** `<img alt>`, `<figcaption>`, rail buttons (`aria-pressed`), and one polite `role="status"`
  region that announces only the settled frame.
- **Tab order:** skip link → wordmark → **Contact (3rd stop)** → Menu → rail (3 stops, or 2 without Full frame).
  Nothing inside the stage is focusable.
- **Focus:** never trapped or moved. No `focus()`, no `inert` and no `<dialog>` on the stage. Tab, Shift+Tab and Escape
  are never intercepted.
- **Other SCs:** SC 2.5.1 / 2.5.7 (button equivalents); SC 2.5.8 (44 px); SC 2.4.11 (`scroll-padding-top: 64px`); SC
  1.4.4 / 1.4.10 (pinch zoom; reflow at 320).

---

## 9. Lifecycle: disposal, pause and context loss (AC6; unchanged except the limiter clock)

### 9.1 Disposal
- **One GPU registry:** 2 programs, 2 vertex buffers, 1 uniform buffer, 1 VAO; 0 textures and 0 render targets.
- `disposeAll()` deletes every resource, removes the canvas and drops references.
- **When it runs:** on unmount or route change (`pagehide`, `astro:before-swap`); on a downgrade to T3/T4 at rest; when
  reduced motion turns on (immediately); after a failed restore.
- Listeners and observers use one `AbortController`.
- **Verification (C-0005-3, S2-012):** after unmount, `renderer.info` reports programs, geometries and textures all 0,
  and no `WebGL2RenderingContext` is retained.

### 9.2 Pause
- **Render on demand:** 0 rAF callbacks at rest.
- **Offscreen or `document.hidden` during a transition:** jump to the end state in the same task, cancel rAF, and
  announce the settled frame.
- **The limiter's clock is not paused** (v2): it is wall-clock `performance.now()`, which only makes it stricter.
- **bfcache:** on `pagehide` with `persisted`, stop and keep resources. On `pageshow`, check `isContextLost()`.

### 9.3 Context loss
| Event | Behaviour |
|---|---|
| 1st `webglcontextlost` | `preventDefault()`, cancel rAF. The running transition continues from its current progress on the T3 DOM path, with the same rules (the aperture stays monotone). Requests use T3 until a restore |
| `webglcontextrestored` within 3 s | Rebuild (all procedural). Async shader compile. T1/T2 resumes at the next rest |
| No restore within 3 s, a rebuild throws, or a link fails | `disposeAll()` → **Tier 4 for the session** (`sessionStorage ub.motion.cap = 4`) |
| **2nd loss in the session** | Finish on T3, then **Tier 4 for the session** |
| T3 unavailable (no `Element.prototype.animate`) | Tier 4 |

---

## 10. Asset requirements (unchanged)
| Asset | Source | Notes |
|---|---|---|
| Photographs | CMS `signature.experience` fields (`fallback_media` = frame 0, `source_media` 3–12), with renditions, `crops`, `focal_point`, `lqip`, `dominant_color`, `alt_text`, `caption` | No new asset type. Never uploaded to the GPU |
| Textures | none | Grain is procedural. A 256² texture is allowed only if procedural grain costs more than 1 ms per frame at T1 (≤ 8 KB, 0.35 MB) |
| Fonts, models, HDRIs, video | none | — |
| GLSL | 2 programs × (vertex + fragment), each with T1/T2 `#define` variants | Compiled at chunk init during idle |

---

## 11. Acceptance criteria and defect map
| Item | Section(s) |
|---|---|
| AC1 Touch at 390 first; parity | §2.1–§2.3, §1.3 |
| AC2 Tier signals and runtime numbers | `tiers.md` §2–§3 |
| AC3 Numeric budgets | `budgets.md` §1–§6 |
| AC4 Motion accessibility | §8.1–§8.4, §5.2–§5.5, §6.3 |
| AC5 No scroll hijacking | §2.4 |
| AC6 Disposal, pause, context loss | §9 |
| AC7 GSAP vs WAAPI/own tween | `motion-tokens.md` §6 |
| AC8 Variants | `variants.md` |
| AC9 Creative review | pending (attempt 2) |
| DEF-S1-005-01 | §5.1, §5.3–§5.5, §6.3, §8.3 |
| DEF-S1-005-02 | §5.2; `tiers.md` §7.1; `motion-tokens.md` §3 |
| DEF-S1-005-03 | §1.2, §3.3–§3.5, §4.1, §6.4 |
| DEF-S1-005-04 | §1.2 (E1 table and method) |
| DEF-S1-005-05 | `variants.md` §2; §1.2 (b) |
| DEF-S1-005-06 | §1.1, §1.3 PC-1/PC-1b, §6.3; `tiers.md` §2.3 |
| DEF-S1-005-07 | §1.1, §1.2 E1, §3.1, §3.5 |
| DEF-S1-003-17 | §6 (re-verified, §0.1) |
| DEF-S1-003-18 | §5.4 (220 ms, ≤ 253 ms) |
| DEF-S1-003-19 (S1-005 part) | §3.4 |
| DEF-S1-002-01 / -09 (inputs) | §1.2 / §1.3 |
| Texture reading | `budgets.md` §5 |
