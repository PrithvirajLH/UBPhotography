# S1-005 — Signature specification: "The Easel" (Concept C)

- **Task:** S1-005 · **Owner:** motion-designer · **Version:** **motion-spec-v1** · **Date:** 2026-12-17 · **Status:** ready for
  creative review (gate attempt 1 of 4).
- **Builds on:** `design/motion/concepts.md` §1 and §4 at `8ed9a9e` (approved, REV-S1-003-03, 94.1), ADR-0016 (D1 "Salon" +
  Concept C), ADR-0005 (raw Three.js + GLSL lazy chunk, GSAP optional, CSS/WAAPI for UI), ADR-0014 (budgets), UD-001 (390 px
  touch on mid/low-end Android on Indian 4G is the reference), UD-004 (F4 slideshow), MOTION-STANDARDS §1–§6.
- **Companion files (one contract):**
  - `tiers.md`: tier selection, runtime rule, Tier 4.
  - `budgets.md`: numeric budgets and the settled texture-transfer reading.
  - `motion-tokens.md`: easing, durations, sequences, the GSAP decision input.
  - `variants.md`: final names of the content-model §4.2 variants.
- **Brand copy:** none is invented. All labels below are working UI labels for S1-007/S1-008 to finalise.
- **Units:** CSS px unless stated. "α" is always **compositing-space alpha**: the value the browser uses to blend the canvas
  over the gamma-encoded (sRGB) page, `out = dst × (1 − α)` for black (§6.1). Luminance L is WCAG relative luminance (linear
  light, 0–1).

---

## 0. Deltas from the approved concept (concepts.md @ 8ed9a9e)
The concept is not edited. Each delta below is a specification decision, and each has a reason.

| # | Concept v3 | This spec | Reason |
|---|---|---|---|
| Δ1 | Stage H = min(488, 78svh − 56) | H = min((W − 2m)·5/4 + 2m, 78svh − 56), so **482 px at 390 × 844** (§1.1) | It matches the approved D1 hero (stage 100–582 in D1 README §6.1). The 4:5 default frame then gets an even 12 px mat on all four sides. |
| Δ2 | "Long-edge (upper) blades" | The **upper pair is always the horizontal blades (top and bottom, h = 2u)**. The **lower pair is the vertical blades (left and right, h = 1u)** (§3.1). | On a real easel the pairs are fixed by construction. "Long edge" changed with frame orientation and contradicted the concept's §4.8a sketch. |
| Δ3 | Close to a 12 % slot; DOM swap while the slot shows the photo | Close to **fully closed** (aperture 0). The swap happens under full cover. **The slot is the first beat of the reveal** (72 ms, then a 48 ms dwell at T1/T2) and shows the *new* print (§4). | In v3 the swap happened while the slot was open, so the photo visibly popped inside it. The dwell is the DEF-S1-003-19 legibility aid. |
| Δ4 | Falloff −0.14 EV "factor 0.9075"; shadows and gradient in linear light | Every magnitude is restated as compositing-space α. **Falloff α ≤ 10/255**, which is ≤ −0.131 EV and ΔL ≤ 0.087. Gradient α ≤ 6/255; shadow α ≤ 0.24, bounded by area (§6). | **DEF-S1-003-17** |
| Δ5 | Rule 6: 120 ms completion, measured after it ends | Completion is **200 ms and starts at the tap**. The slot beat counts as covering. **Worst case from tap to blade close: 200 ms** (§5) | **DEF-S1-003-18** |
| Δ6 | Second context loss → Tier 3 | Second loss, or a failed restore → **Tier 4** for the session (§9.3) | S1-005 AC6 and MOTION §5 ("fall back to Tier 4 on failure") |
| Δ7 | Lamp gradient ±0.05 | One-sided: the lamp side is exactly the mat token, and the far side darkens by α ≤ 6/255 (ΔL ≤ 0.050) | Lightening #FBF9F4 has only 0.052 of headroom, and the DOM rest look must match exactly |
| Δ8 | `touch-action: pan-y` | `touch-action: pan-y pinch-zoom` | `pan-y` alone disables pinch zoom on the stage (low-vision users) |
| Δ9 | Swipe recognised at \|dx\| ≥ 24 | Commit at \|dx\| ≥ 32 within 500 ms (§2.2) | Fewer false positives during diagonal scrolls; still one-thumb |
| Δ10 | Controls row under the caption | **The easel rail**: the controls row sits 12 px under the stage, and the wall label follows it (§1.3) | DEF-S1-002-09: it fits at 320 × 568 and 390 × 664 svh, and the controls stay next to the print they control |
| Δ11 | T1/T2 cycle 720 ms | T1/T2 768 ms (48 ms slot dwell); T3 720 ms | DEF-S1-003-19 legibility; T3 is unchanged |
| Δ12 | Lamp and heights in abstract units | Units in px, with u = clamp(W / 97.5, 4, 8). Lamp and penumbra numbers and a **mobile legibility rule** (§3.3, §3.4) | DEF-S1-003-19 (S1-005 part) |
| Δ13 | T3 blades: full divs with translate | T3 blades are a **solid body scaled from the outer edge plus a fixed-size edge strip that translates** (§7.2) | Full-stage translated layers cost about 23 MB at DPR 2.75, which is over the T3 16 MB limit. The new structure costs about 1.5 MB |

---

## 1. Geometry and placement (390 first)

### 1.1 Stage formula
| Symbol | Rule | 390 × 844 | 375 × 667 | 320 × 568 | 390 × 664 svh¹ |
|---|---|---|---|---|---|
| W (stage width) | viewport width below 600 px (0 px side baseboard) | 390 | 375 | 320 | 390 |
| m (mat) | 12 below 768 · 16 from 768 to 1023 · 18 from 1024 | 12 | 12 | 12 | 12 |
| H (stage height) | min((W − 2m)·5/4 + 2m, 78svh − 56), rounded | **482** | 463 | 387 | 461 |
| Photo window max | (W − 2m) × (H − 2m) | 366 × 458 | 351 × 439 | 296 × 363 | 366 × 437 |
| 4:5 frame | fits the window | **366 × 458** | 351 × 439 | 290 × 363 | 350 × 437 |

¹ The iPhone Safari small viewport with both toolbars shown is an **estimate**, not a measurement; S1-006 records the real value.

- **Header:** 56 px, fixed, with Contact (D1). The stage starts at y = 56 and never covers the header.
- The stage height is the same for every frame of a stage (CLS 0). The photo window changes size only under full cover.
- **Desktop (≥ 1024):**
  - `stage-full` is at most 1200 px wide, with m = 18. The DOM baseboard around the easel shows, and the canvas extends
    24 px beyond the stage so it can draw the easel's cast shadow.
  - Placement on the page belongs to the UI lane (D1 §7).

### 1.2 Rest-state edges the Easel allows (input to DEF-S1-002-01; S1-007 tokens them)
At 390 the stage spans the viewport, so the mat only meets the wall along its **top and bottom edges**. Its left and right
edges are the screen edges. The lamp is above and to the upper left (§3.3), so any rest shadow must fall **down and to the
right**, never up or to the left.

| Edge treatment | Allowed range (α in compositing space, ink `#1D1B17`) | Recommended | Result against D1 tokens (computed) |
|---|---|---|---|
| **E1 Easel cast shadow below the stage** (onto the wall) | y-offset 2–6 · blur 10–16 · spread −4 to −8 (hidden at the sides) · peak α 0.16–0.28 · extends ≤ 10 px below the stage | `0 4px 12px -6px` α 0.22 | Darkest wall pixel L 0.526, so 1.73:1 against the mat |
| **E2 Contact line on the bottom edge** | 1 px, α 0.10–0.18 | α 0.14 | 1.46:1 against the mat (mat against wall alone: 1.10:1) |
| **E3 Frame-edge hairline on the top edge** | 1 px, α 0.10–0.14 (or `rule` `#D6CFC0`) | α 0.10 | 1.34:1 against the mat (`rule`: 1.47:1 against the mat) |
| **E4 Blade edge shadow on the photo** (inner edges; DEF-09 rest look) | top 3–5 px · left 2–3 px · bottom 1–2 px · right 0–1 px; peak α 0.10–0.20 | top 4 px α 0.18 · left 2 px α 0.16 · bottom 2 px α 0.10 · right 1 px α 0.08 | Area ≤ 3.5 % of the stage (§6.3) |
| **E5 Lamp gradient on blade tops** (the visible mat) | Darkening only, from the lamp side (top-left) to the far side (bottom-right), α 0 to ≤ 6/255 | 6/255 | ΔL ≤ 0.050 on `#FBF9F4` |

Constraints the UI lane must keep:
- (a) The mat is **one flat colour plus E5 only**: no texture, noise or grain at rest. The canvas has to match it within ΔE00 ≤ 1.
- (b) E1–E5 are **identical at every tier**, Tier 4 included. The rest state *is* the Tier 4 still.
- (c) If S1-007 changes the mat or wall colour, recompute E5's α cap so that ΔL ≤ 0.05, using the formula in §6.1.
- (d) On desktop the easel sits on the baseboard. E1 then appears on all sides with the same lamp direction (offset 6–10,
  blur 24–32, peak α ≤ 0.28), and E2/E3 become a four-side hairline.

### 1.3 The easel rail: control placement (DEF-S1-002-09)
```
┌──────────────── 390 ────────────────┐ y
│ PLACEHOLDER wordmark   [Contact] [≡]│ 0–56    header (fixed). Contact is the 3rd Tab stop
├─────────────────────────────────────┤
│┌───────────────────────────────────┐│ 56      stage 390 × 482: mat 12, photo 366 × 458 (DOM <img>)
││ ┌───────────────────────────────┐ ││         blades = the visible mat; E3 hairline on top
││ │            photo              │ ││
││ └───────────────────────────────┘ ││
│└───────────────────────────────────┘│ 538     E1 + E2 below the stage (≤ 10 px)
│ [Full frame]          [‹]  3 of 7 [›]│ 550–594 easel rail: 44 px targets, Next under the right thumb
│ No. 02 · Weddings                   │ 604–    wall label (figcaption): story No. + CMS caption + credit
│ CMS caption, up to 4 lines …        │
└─────────────────────────────────────┘ 844
```
| Constraint | Value |
|---|---|
| PC-1 | At **390 × 844**, the whole photo window, Contact and the whole rail are in the first viewport (rail bottom 594 ≤ 844). Also met at 390 × 664 svh (rail 529–573), 375 × 667 (rail 531–575) and 320 × 568 (rail 455–499) |
| PC-2 | Rail top = stage bottom + 12 px. That gap holds E1 and E2 and keeps the rail perceptually attached to the stage |
| PC-3 | The rail is in normal flow. It is never fixed or sticky, never overlaps the stage (photo, mat, blades or shadows above E1's 10 px) and never sits on the photo |
| PC-4 | Arrangement: `[Full frame]` at the left margin (20 px). The cluster `[‹ Prev] n of m [Next ›]` is flush right, so Next sits under the right thumb. All targets are ≥ 44 × 44 with ≥ 8 px gaps. Prev and Next may be icon-only with the accessible names "Previous print" and "Next print". The counter is text, ≥ 64 px wide, and is not a live region (§8.4) |
| PC-5 | Width check at 320: 104 (Full frame) + ≥ 8 + 44 + 8 + 64 + 8 + 44 = 280 = 320 − 2 × 20 ✓ |
| PC-6 | DOM order: `<figure>` → [stage] → [rail `role="group"`, labelled "Print controls"] → `<figcaption>` (the last child of the figure). Reading order = visual order |
| PC-7 | The wall label keeps D1's form (DEF-S1-002-02: "No." = story; "n of m" = frame, in the rail only) |
| PC-8 | With 1 frame, or with `stage-inset` and 1 frame, the rail is not rendered. Without JS, the rail is replaced by the native `<details>` "All n prints" (concepts §1.3) |
| PC-9 | Full frame is hidden when the frame has no owner crop (it is already full frame) |

---

## 2. Inputs (touch first, then keyboard, then desktop pointer)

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
  - drag-to-scrub of the blades (each partial scrub would be a luminance change);
  - long-press;
  - wheel or trackpad horizontal gestures (no wheel listener);
  - gyroscope. Gyroscope was rejected in research §5; no opt-in is offered.
- **A tap on the photo** never starts a blade cycle. Whether it follows the section `link` is a UI-lane decision.

### 2.2 Swipe recogniser
- **Setup:** pointer events on the stage element, with `touch-action: pan-y pinch-zoom`. Vertical pan and pinch zoom stay
  native.
- **Start:** only a primary pointer of type `touch` or `pen` that starts more than 20 px from both viewport edges, so OS back
  gestures win.
- **Commit:** when |dx| ≥ 32, |dx| ≥ 1.5·|dy| and less than 500 ms have passed since `pointerdown`. One commit per pointer
  sequence. Left means Next, right means Prev.
- **Abort:**
  - `pointercancel` (the browser took the gesture for scrolling);
  - a second pointer (pinch);
  - |dy| > 24 before the commit.
- **No preventDefault** on any touch or pointer event, and **no listener** on `touchmove` or `wheel`. Listeners are
  `passive: true`.

### 2.3 Keyboard scope (SC 2.1.1, 2.1.4)
- A single `keydown` listener on the rail group. It handles only ←, → and F (plain keys).
- Ignored: events with Ctrl, Alt, Meta or Shift, and events with `repeat === true`.
- `preventDefault` is called only for those three keys. Tab, Shift+Tab, Escape and all other keys pass through untouched.
- There is no document-level handler. F is a single-character shortcut, active only while the rail has focus, which is
  the SC 2.1.4 exception.
- Screen readers in browse mode may consume F and the arrows. The buttons remain the full path.

### 2.4 Scroll is observed, never controlled (MOTION §1.3, AC5)
| Observer | Purpose | Mechanism |
|---|---|---|
| Stage proximity | Lazy-load the T1/2 chunk when the stage is within 1 viewport | `IntersectionObserver` with `rootMargin: 100% 0px` |
| Stage visibility | Pause the loop, and complete transitions, when offscreen | `IntersectionObserver` with threshold 0 |
| `drift.depth` (other sections) | Scroll-linked transform | CSS `animation-timeline: view()` only (`variants.md`) |

- The Easel has **no scroll listener** and **no smooth-scroll library**, and never calls `scrollTo`, `scrollIntoView` or
  `focus()` with scrolling. It applies no scroll snap and no `overscroll-behavior` to the page.
- The canvas is inside the in-flow stage, so native scroll moves it.

---

## 3. Scene (Tier 1/2, drawn only during transitions)

### 3.1 Scene graph
```
<canvas aria-hidden="true" role="presentation">  (no tabindex attribute; CSS pointer-events:none)
  context: WebGL2, alpha:true, premultipliedAlpha:true, depth:false, stencil:false, antialias:false,
           preserveDrawingBuffer:false, powerPreference:"default", failIfMajorPerformanceCaveat:true
  drawingBufferColorSpace: "srgb"
  size: stage (+24 px each side on desktop for E1); DPR and pixel caps per tiers.md §4
Scene
├─ Camera: orthographic, top-down, 1 unit = 1 CSS px of the stage; static (no camera path, no movement)
├─ ShadowLight   full-canvas quad (2 tris). Outputs premultiplied black α (§6):
│                analytic area-lamp penumbrae of the 4 blades on the paper/photo plane, the falloff,
│                E1 on desktop (identical to the DOM rest shadow), dithered and capped.                 draw 1
└─ Blades ×4     one instanced mesh: bevelled thin box seen from above = top quad + 4 chamfer quads
                 (≈ 10 tris per blade, ≈ 40 total). Per instance: rect (inner edge, extent), height h,
                 pair id. Opaque: top = mat colour + E5 gradient + cross-shadow from the upper pair;
                 chamfers = lamp-facing N·L shading; rim specular (T1); grain (T1).                     draw 2
Uniforms: uBlade[4] (x0,y0,x1,y1,h), uLamp (x,y,z,R), uFalloffA (≤ 10/255 × ramp), uShadowA (≤ 0.24),
          uGradA (≤ 6/255), uRim (T1, → 0 in convergence), uGrain (T1, → 0 in convergence), uMat (sRGB), uDitherSeed
```
- There are no textures (grain is procedural), no shadow maps, no post-processing and no render targets.
- **Draw order:** ShadowLight, then Blades (blades composite over their own shadow).
- **Raw WebGL2 equivalent (concepts Q3, open):**
  - 2 programs, 1 static vertex buffer for the quad, 1 instanced buffer of 4 × 5 floats, 1 uniform block.
  - The spec is renderer-neutral; S1-006 measures both builds and ADR-0017 decides.

### 3.2 Blade layout
| Blade | Pair | Height h | Moves on | Rest inner edge | Closed inner edge |
|---|---|---|---|---|---|
| Top | upper | 2u | y | top of the photo window | stage centre-line y + overlap 2 px |
| Bottom | upper | 2u | y | bottom of the photo window | centre-line y − overlap 2 px |
| Left | lower | 1u | x | left of the photo window | centre-line x + 2 px |
| Right | lower | 1u | x | right of the photo window | centre-line x − 2 px |

Each blade's outer extent reaches the stage edge, plus the overlap. The upper pair is drawn above the lower pair, so the
top and bottom blades occlude the left and right blades at the corners and cast the cross-shadow onto them.

### 3.3 Lamp and penumbra (u = clamp(W / 97.5, 4, 8) px; 4 px at 390, 8 px at ≥ 780)
- **Lamp:** a disc at x = 0.42 W, y = 0.40 H (above-left of the stage centre), height z_L = 160u, radius R_L = 160u.
- **Penumbra width** of an edge at height h: w = R_L·h / (z_L − h).
  - Upper pair: w ≈ 2.03u, which is **8.1 px at 390** and 16.2 px on desktop.
  - Lower pair: w ≈ 1.01u, which is **4.0 px at 390**.
- **Geometric edge offset**, away from the lamp: (edge − lamp_xy)·h / (z_L − h). It is at most 2 px at 390, and shadows
  point away from the lamp.
- **Cross-shadow** on the lower blade tops: computed with the relative height h_rel = 1u, so w ≈ 4 px at 390.
- **Shadow profile:** occlusion uses a smoothstep across [−w/2, +w/2] around each offset edge. Multiple blades combine as
  `1 − Π(1 − occ_i)`.

### 3.4 Mobile legibility rule (DEF-S1-003-19, S1-005 part; S1-006 proves it with captures)
At 390 px, Tier 2, every transition must show all four of these:
- (i) upper-pair penumbra ≥ 8 px and lower-pair penumbra ≤ 4 px, a ratio of ≥ 2 : 1;
- (ii) shadow peak α at the umbra side 0.20–0.24;
- (iii) cross-shadow α on the lower blade tops 0.12–0.16;
- (iv) the slot held for 48 ms (3 frames at 60 Hz), with four visibly different edge softnesses.

If S1-006's side-by-side 390 captures of T2 and T3 (at about 120, 240+72 and 480 ms) are judged indistinguishable, mobile
Tier 2 routes to the Tier 3 path. That is the planner's recorded decision (REV-S1-003-03). The spec allows it without a
new version: `tiers.md` §2 rule M2.

### 3.5 Shader descriptions
**ShadowLight (fragment, per pixel p on the paper plane):**
1. `occ = 1 − Π_i (1 − occlusion_i(p))` for the four blades, excluding each blade's own footprint (the blade top is
   opaque above it).
2. `aS = uShadowA × occ`. `uShadowA` is 0.24 at T1/T2 and converges to the E4 rest values in the final 120 ms.
3. `aF = uFalloffA × smoothstep(0.35, 1.0, |p − lamp_xy| / d_max)`, darkest at the corner farthest from the lamp (bottom
   right).
4. Desktop: `aE = E1(p)`, the exact rest shadow, unchanged through the transition.
5. `a = 1 − (1 − aS)(1 − aF)(1 − aE)`.
6. Dither: interleaved-gradient noise of ±0.5/255. The **cap is applied after dither** in the falloff-only region:
   wherever `occ = 0` and `aE = 0`, `a = min(a, 10/255)`.
7. Output `vec4(0, 0, 0, a)`, premultiplied.
- **Cost:** about 40 ALU at T1 and 32 at T2. 0 texture fetches. Four unrolled blade iterations; no data-dependent loops.

**Blades (fragment):**
- **Top face:**
  - Start from `uMat`, the sRGB mat token, unchanged.
  - Apply the E5 gradient **in encoded space**: `rgb × (1 − uGradA × g(x, y))`, where g is linear in [0, 1] from the lamp
    corner to the far corner, exactly as the CSS gradient does. This makes the rest look match the DOM bit-for-bit up to
    dither.
  - Then apply the cross-shadow `× (1 − 0.14 × occ_cross)`.
- **Chamfers (45°, width 1.5 px at 390):**
  - Lambert term `0.92 + 0.08 × N·L`, applied as encoded-space darkening, so the far chamfers end up darker than the mat.
  - T1 only: rim specular, Blinn–Phong with exponent 32. Additive, but the output is clamped to ≤ `#FFFFFF`, so ΔL ≤ 0.052
    against the mat.
  - Rim area: ≤ 1.5 px × the edge length.
- **Grain (T1):** hash noise of ±1.5 % of the encoded value on the top faces only. `uGrain` → 0 over the convergence.
- **Output:** α = 1, opaque.
- **Cost:** about 30 ALU at T1 and 18 at T2.
- **Precision:** `highp` for positions, `mediump` for colour.

**Colour pipeline:**
- Lighting terms are computed as factors and applied in encoded space. There is no linear-light framebuffer and no
  `outputColorSpace` conversion of the mat value. The canvas therefore emits the token's sRGB bytes, which is what makes
  ΔE00 ≤ 1 at handback achievable.
- In three.js: `ColorManagement.enabled = false`, a `RawShaderMaterial`, and `renderer.outputColorSpace` left irrelevant
  because the shader writes final bytes.

---

## 4. Timeline (one cycle; tokens in `motion-tokens.md` §3)

### 4.1 390 storyboard, Tier 1/2 (overlay mode; the photo is the DOM `<img>` throughout)
| t (ms) | Phase | What the visitor sees |
|---|---|---|
| 0 | `request` | Tap Next. **In the same frame:** the counter shows "4 of 7" and Next shows its pressed state (≤ 100 ms ack). The canvas draws the blades at the DOM rest positions (±0.5 px), becomes visible, and the DOM blades hide in the same rAF. The caption fades out over 150 ms (`dur.quick.caption`). |
| 0–200 | close, upper pair | Top and bottom blades travel to the centre-line (`ease.blade.close`). Their soft 8 px penumbrae sweep ahead of them across the photo. |
| 40–240 | close, lower pair | Left and right blades follow 40 ms behind, with tighter 4 px penumbrae. Around 160 ms the corners overlap and a cross-shadow forms on the lower blade tops. |
| 240 | closed | Full cover. The DOM `srcset`, `sizes`, `alt` and photo-window size switch to frame 4 (decoded beforehand, §4.3). Falloff α starts at 10/255. |
| 240–312 | slot (reveal beat 1) | The lower pair parts to a slot 12 % of W wide (47 px) and the upper pair to 40 % of the photo height. The **new** print shows through the slot. Four edges of four softnesses; offsets point away from the lamp. |
| 312–360 | slot dwell | Held for 48 ms (T1/T2 only). |
| 360–768 | open (reveal beat 2) | The lower pair opens to frame 4's crop width (360–728), the upper pair to its crop height (400–768), with `ease.blade.open` and no overshoot. Falloff ramps to 0 by 660 (`ease.exposure`, 420 ms). |
| 648–768 | convergence | Rim and grain go to 0. The penumbrae converge to the E4 rest shadows. The geometry reaches the DOM rest within ±0.5 px. |
| 768 | handback | DOM blades show and the canvas hides in the same rAF. The loop stops (0 fps). The caption fades in (150 ms). The live region announces "Print 4 of 7: <alt>". |

### 4.2 Tier 3 (WAAPI)
Same choreography, with no dwell: closed at 240, slot 240–312, open 312–720. The rest of the T3 rendering is in §7.2.

### 4.3 Decode and network rules
- **Prefetch:** frame n + 1 in the current direction of travel, preloaded after `load` + idle and only while the stage is
  visible, within the speculative-byte cap (`budgets.md` §5).
- **Decode before the swap:** a detached `Image` with the same `srcset`/`sizes`, then `decode()`. The swap happens at
  `closed` only once the decode has resolved.
- **Slow decode:** if the decode is still pending at `closed`, the blades **hold fully closed** for up to 800 ms
  (`easel.hold.decode`). Then they open onto the `lqip` (the photo window shows the blurred LQIP as a background), and the
  photo fades in (150 ms opacity) once decoded.
- **Decode failure:** the frame shows `dominant_color` and the alt text is still announced. The counter stays correct.

### 4.4 Full frame
- One cycle with the same timings. At `closed`, the photo window switches between the owner crop and the whole frame (the
  DOM `<img>` changes `object-fit`/size under cover). The blades open to the new rectangle.
- The print is never visibly scaled.
- `aria-pressed` toggles at the request (ack). The setting persists while the visitor moves between frames on this stage.

---

## 5. Input coalescing, flash budget and latency (DEF-S1-003-18)

### 5.1 Phases for coalescing
| Phase | Includes | A new request… |
|---|---|---|
| **Covering** | close, closed, decode hold, burst hold, slot, slot dwell | **retargets**: the latest target wins, and the slot (≤ 4.8 % of the photo area visible) re-closes in 72 ms if the target changed during the slot. No new token is used. |
| **Revealing** | open (beat 2), convergence | starts **completion at once**: the remaining open is re-timed to min(remaining, **200 ms**) with a velocity-matched cubic Hermite, so the blades visibly accelerate in the next frame. The next close starts at **max(completion end, token-free time)**. |
| **Rest** | — | starts a close in the next frame (a token is always free at rest, §5.3). |

Other rules:
- **Burst hold** (rule 5, retained): while requests arrive less than 333 ms apart, the blades stay fully closed. They open
  once, on the latest target, 333 ms after the last request.
- **Ignored:** `keydown` with `repeat === true`.
- **Skipped frames** are not fetched, decoded or announced.

### 5.2 Flash budget
- At most **2 cycles started in any rolling 1000 ms** (a token bucket with capacity 2 and 1000 ms per token). One cycle is
  one luminance event (cover plus uncover), so there are ≤ 2 flashes per second against the SC 2.3.1 limit of 3.
- The same budget at Tier 4: one-step swaps at least **250 ms apart**. That is ≤ 4 swaps per second, and each swap is one
  change, so there are ≤ 2 opposing pairs per second.

### 5.3 Worst-case latency, measured from the tap
Definitions:
- c = the earliest time after a close starts at which a request no longer retargets: close 240 + slot 72 = **312 ms** (T3;
  360 at T1/T2 with the dwell).
- r = completion = **200 ms**.
- For cycles n−2, n−1 and n, with s = close start and T = tap time, the bucket allows cycle n at s_{n−2} + 1000.

Derivation:
- A request only waits on a token if it arrives in the reveal of cycle n−1, so T_n ≥ s_{n−1} + c.
- Cycle n−1 itself started from a reveal of cycle n−2, so s_{n−1} ≥ s_{n−2} + c + r.
  - If the remaining reveal was shorter than r, then s_{n−1} ≥ s_{n−2} + c + 408, which is larger.
- So the token wait is s_{n−2} + 1000 − T_n ≤ 1000 − 2c − r = 1000 − 624 − 200 = **176 ms** (T3). At T1/T2 it is 80 ms.
- Wait from tap to close start = max(r, token wait) = **max(200, 176) = 200 ms** at every tier.
- With ≤ 2 frames of quantisation (33 ms) and input dispatch, the bound is **≤ 233 ms**, under the Q7 target of ≤ 300 ms.
- **The reviewer's example under the new rules (T3):**
  1. Cycle 1 closes from 0. Covering lasts 0–312 and the reveal 312–720.
  2. A tap at 240 now falls inside covering and retargets cycle 1, so it creates no cycle.
  3. The earliest tap that creates cycle 2 is at 312. Completion runs 312–512, and cycle 2 closes from 512 on token 2.
     Cycle 2 covers 512–824.
  4. A tap at about 602 therefore **retargets cycle 2 with 0 wait**.
  5. The worst tap is at 824, the first instant of cycle 2's reveal. Its completion runs 824–1024 and token 1 frees at
     1000, so the close starts at 1024: **200 ms after the tap**.
  - At T1/T2 (c = 360) the same sequence gives cycle 2 at 560, a worst tap at 920 and a close at 1120: again 200 ms.
  - In v3 the same example gave about 400 ms.
  - S1-006 measures the real distribution.
- **At rest a token is always free:** s_{n−1} − s_{n−2} ≥ c + r = 512 and T ≥ s_{n−1} + 720, so s_{n−2} + 1000 − T < 0.
- **Acknowledgement** (counter and pressed state) happens in the input handler, so it is visible in the next frame
  (≤ 100 ms) in every case. Tier 4 adds ≤ 250 ms (the swap interval) plus decode time, which depends on the network and is
  reported separately.

Measurements S1-006 must take (desktop emulation, labelled): input → acknowledgement, and input → blade close start, under
(a) a held arrow key, (b) 10 taps/s for 5 s, (c) alternating Prev/Next at 6/s. Targets: ≤ 100 ms and ≤ 300 ms, with the
bound above (≤ 233 ms) as the expectation.

---

## 6. Light, shadow and the flash proof in compositing space (DEF-S1-003-17)

### 6.1 Model
- The canvas is premultiplied and its shadow pixels are black, so the page compositor produces `out = dst × (1 − α)` on
  **gamma-encoded** sRGB values (or on Display-P3 values, which use the same transfer function). Linear luminance therefore
  changes by `f(V) = lin(V(1 − α)) / lin(V)`.
- Darkening is largest at V = 1, where f = lin(1 − α), the sRGB EOTF applied to 1 − α. If a browser blended in linear light
  instead, the factor would be exactly 1 − α, which is milder. **The encoded case is the worst case, and the bound covers
  both.**
- To choose a cap α_max on a surface of colour C so that ΔL ≤ d: solve L(C) − L(C × (1 − α)) = d.

### 6.2 Figures (computed with the WCAG/sRGB formulas; script method in `budgets.md` §7)
| Effect | Where | α (compositing) | Worst-case linear factor | Max ΔL (any V) | Flash role |
|---|---|---|---|---|---|
| **Falloff** | Photo and mat, corners | **≤ 10/255 = 0.0392** (8-bit cap, after dither) | 0.913 = **−0.131 EV** | **0.087** | Below 0.10 everywhere, so never half of a flash |
| v3 figure, for the record | — | 0.0925 | 0.802 (−0.32 EV, −19.8 %) | 0.198 | Would have counted (DEF-17) |
| Exact −0.14 EV, for reference | — | 0.0418 (10.66/255) | 0.9075 | 0.0925 | — |
| **Lamp gradient E5** | Blade tops (`#FBF9F4`) | ≤ 6/255 = 0.0235 | — | **0.050** on the mat | Static at rest. In motion it shifts by sub-pixel amounts |
| **Rim specular** (T1) | Chamfers (opaque) | n/a (colour ≤ `#FFFFFF`) | — | 0.052 against the mat | Area ≤ 1.5 px strips |
| **Blade shadows on the photo** | Penumbra bands | ≤ 0.24 | 0.53 at V = 1 | 0.46 | **Bounded by area, not by magnitude** (§6.3) |
| **Cross-shadow** | Lower blade tops | 0.12–0.16 | — | ≤ 0.31 on the mat | Corner squares ≤ 2 × (8 × 12) px. Inside the blade cycle's own event |
| **E1/E2/E3/E4** | Rest edges | per §1.2 | — | — | **Static.** Identical at rest, in motion and at T4, so they are not changes |

### 6.3 Area proof for the shadows (390 × 844, stage 390 × 482 = 187,980 px²)
- Shadow bands on the photo at any instant: top and bottom ≤ 10 px × 366, left and right ≤ 6 px × 458, which totals
  12,816 px² = **6.8 % of the stage**. At rest (E4) the total is 6,592 px² = **3.5 %**.
- The SC 2.3.1 area condition is 25 % of a 10° field, and the stage alone is about 58 % of the viewport, so these bands
  are far below it.
- A band also moves with the blade that covers or uncovers the same pixels, so its change is part of that cycle's single
  event, not an extra one.

### 6.4 S1-006 verification (required)
- Render a calibration print with white (V = 1), mid-grey and black patches under the falloff at its peak.
- Read the composited pixels from a Playwright screenshot (that is the compositor's output) and convert them to linear L.
- **Pass:** L_after / L_before ≥ 0.9075 on the white patch (expected 0.913) and ΔL ≤ 0.10 on every patch.
- Also sample E4/E1 against the DOM rest in the same capture, to check the ΔE00 ≤ 1 handback.

---

## 7. Rendering per tier (summary; full rules in `tiers.md`)

### 7.1 Tier 1 / Tier 2 (lazy WebGL chunk; variants `easel.full` / `easel.lite`)
| | T1 `easel.full` | T2 `easel.lite` |
|---|---|---|
| Geometry, two heights, penumbrae, cross-shadow, slot, dwell, falloff | ✓ | ✓ |
| Rim specular, grain | ✓ | — |
| Canvas DPR / pixel cap | ≤ 2.0 / ≤ 2.5 Mpx | ≤ 1.5 / ≤ 1.2 Mpx |
| Cycle | 768 ms | 768 ms |

### 7.2 Tier 3 (`easel.css`, WAAPI, ≤ 8 KB)
- **Each blade is two DOM layers:**
  - A **body**: solid mat colour plus the E5 gradient along the blade's length, so the gradient is invariant under the
    blade's own scale axis. It is sized to the rest mat band and animated with `transform: scaleY()` (top and bottom) or
    `scaleX()` (left and right), from its outer edge. A solid colour scales without artefacts.
  - An **edge strip**: 16 px, carrying the static E4 shadow and a 1 px chamfer line. It translates to follow the inner edge.
- **Stagger:** pairs staggered 40 ms. Slot and open timings are as in §4.2, with no dwell.
- **Falloff:** a 32 × 40 px element with a radial gradient up to α 10/255, scaled to cover the stage. Its opacity ramps
  from 1 to 0 over 420 ms.
- **Layers:** `will-change: transform` is added at close start and removed at rest, so there are no permanent layers.
- **Memory:** ≤ 1.6 MB of layers at DPR 2.75 (`budgets.md` §3).
- **Interruption:**
  - Retarget: `commitStyles()`, then `cancel()`, then a new animation from the current transform.
  - A velocity discontinuity is accepted at T3 (at most one per interruption), because compositor-thread WAAPI is more
    robust to main-thread jank on low-end devices than an rAF tween.

### 7.3 Tier 4 (`easel.still`)
- The rest composition (§1.2, §1.3) with instant one-step swaps after off-screen decode, ≥ 250 ms apart.
- 0 KB of motion JS. The ≤ 1 KB shell controller (concepts §1.3) is counted in the initial-route budget.

---

## 8. Motion accessibility contract (AC4; R-030; WCAG 2.2 SC 2.2.2, 2.3.1, 2.4.3)

### 8.1 Reduced motion → Tier 4 at both levels
- **CSS:**
  - Every motion rule sits inside `@media (prefers-reduced-motion: no-preference)` **and** under
    `html:not([data-motion="reduce"])`.
  - The inline head bootstrap sets `data-motion="reduce"` before first paint from the OS setting, the stored user switch
    or Save-Data.
  - Under reduce: no transforms animate, the Easel swaps instantly, entry reveals are disabled (content visible), and UI
    micro-transitions become opacity ≤ 150 ms or none.
- **JS:**
  - `TierController` reads `matchMedia('(prefers-reduced-motion: reduce)')` and listens for `change`, and reads the user
    switch.
  - Under reduce the motion chunk and the T3 module are **never imported**.
  - On a live change to reduce: any running transition `finish()`es to its end state in the same frame, the DOM rest is
    restored, the canvas is disposed at once, and the tier becomes 4.

### 8.2 Long-running motion register (SC 2.2.2: anything that starts automatically and runs more than 5 s)
| Motion | Longest continuous run | Auto-start? | Pause/stop control in the 390 layout |
|---|---|---|---|
| Easel cycle | 768 ms; decode hold ≤ 800 + 150 ms; burst hold = the visitor's own input + 333 ms | No (each run is requested) | Not required |
| Entry reveals (`reveal.*`, `entrance.hang`) | ≤ 1.2 s, once | On viewport entry | Not required (< 5 s) |
| `drift.depth` | Moves only while the visitor scrolls | No | Not required |
| Grain | Only inside a transition | No | — |
| **Viewer slideshow (P21 / F4)** | Until stopped or the last item | Started by the visitor, then advances by itself (5 s default, 4–8 s) | **Play/Pause toggle** (44 × 44, text and icon, "Pause slideshow" / "Play slideshow") in the viewer's bottom bar at 390, in the right-thumb zone, never over the photo. It is the first control in the bar's Tab order. Any manual Prev/Next or swipe **stops** the slideshow. Escape closes the viewer and stops it. `document.hidden` pauses it. No animated progress bar. Under reduced motion the slides swap instantly (no cross-fade) and Play stays available. Live region per APG (announcements off while rotating). Details belong to S2-015. |
| **Ambient muted loop** (`hero.cinematic.ambient_video`, T2 mobile / T1 desktop only, ADR-0014) | Loops | Yes | **Pause button** (44 × 44, "Pause background video") in the label row directly under the media at 390, never over the video. It persists for the session. The loop never plays at T3/T4, with Save-Data, or under reduced motion. |

### 8.3 Flashing (SC 2.3.1): the check method
- **Analytic:**
  - The event model (§5.2) caps flashes at ≤ 2 per second.
  - The sub-threshold proof covers the falloff and gradient (§6.2) and the area proof covers the shadows (§6.3).
  - No saturated red appears: the blades are mat-toned and the shadows are neutral black.
- **Empirical (S1-006 prototype, then QA on the build):**
  - The runtime exposes a non-production deterministic clock (`__ubPerf.clock.step(ms)`). Under burst input (10 taps/s
    for 5 s, a held key, alternating Prev/Next) at 390 × 844 and 1440 × 900, for each of T1, T2 and T3, capture one
    screenshot per 16.67 ms step.
  - Convert each frame to linear L per pixel, and mark pixels with opposing changes of ≥ 0.10 where the darker state is
    < 0.80.
  - A frame pair counts as a transition if the marked area is ≥ 25 % of a 10° field (341 × 256 px scaled to the CSS
    viewport). Count flashes in every sliding 1000 ms window.
  - **Pass: ≤ 2 in any window.** The WCAG limit of 3 is reported alongside.
- **Optional cross-check:** a human may run the free Trace Center PEAT tool on a screen recording and label it as such.

### 8.4 Semantics, focus and Contact
- **The canvas is decorative:** `aria-hidden="true"`, `role="presentation"`, no `tabindex`, `pointer-events: none`.
- All meaning is in HTML:
  - the `<img alt>`;
  - the `<figcaption>`;
  - rail buttons with names and `aria-pressed`;
  - a single polite `role="status"` region outside the stage that announces only the **settled** frame ("Print 4 of 7:
    <alt>"). The visible counter is not live, so nothing is announced twice.
- **Contact without the scene:** the Tab order is skip link → wordmark → **Contact (3rd stop)** → Menu → stage rail. The
  stage adds exactly **3 Tab stops** (Full frame, Prev, Next), or 2 when Full frame is hidden. Nothing inside the stage
  surface is focusable.
- **Focus is never trapped or moved:**
  - The Easel never calls `focus()`, and focus stays on the pressed button through the cycle.
  - At Tier 4 the swapped `<img>` is not focusable.
  - Tab, Shift+Tab and Escape are never intercepted (§2.3). No `inert` and no `<dialog>` are used by the stage.
- **Other SCs:**
  - SC 2.5.1 / 2.5.7: the swipe has single-pointer button equivalents.
  - SC 2.5.8: the targets are 44 px.
  - SC 2.4.11: the 56 px fixed header is cleared by `scroll-padding-top: 64px`.
  - SC 1.4.4 / 1.4.10: pinch zoom is preserved (Δ8), and the stage reflows at 320.

---

## 9. Lifecycle: disposal, pause and context loss (AC6)

### 9.1 Disposal
- **One GPU registry** (ADR-0005). It holds 2 programs, 2 vertex buffers, 1 uniform buffer and 1 VAO. There are 0 textures
  and 0 render targets.
- `registry.disposeAll()` deletes every resource. The canvas element is removed and references are dropped. The context is
  **not** force-lost, because the browser reclaims it when the canvas is collected.
- **When `disposeAll()` runs:**
  - on unmount and route change (`pagehide`, and `astro:before-swap` if view transitions are adopted);
  - on a downgrade to T3 or T4, at the next rest;
  - when reduced motion turns on (immediately);
  - after a failed restore.
- Event listeners and observers (IO, `matchMedia`, `visibilitychange`, pointer, key) are registered through one
  `AbortController` and removed by a single `abort()`.
- **Verification (C-0005-3, S2-012):** after unmount, `__ubPerf.renderer.info` reports programs 0, geometries 0 and
  textures 0. A heap snapshot holds no `WebGL2RenderingContext`.

### 9.2 Pause
- **Render on demand:** frames are produced only between `request` and `handback`. At rest there are 0 rAF callbacks
  from motion code.
- **Offscreen** (stage IO not intersecting) or **`document.hidden`** during a transition:
  - jump to the end state in the same task (DOM rest, the new frame shown, canvas hidden);
  - cancel the rAF;
  - pause the token bucket clock;
  - announce the settled frame.
- **bfcache:** on `pagehide` with `persisted`, stop and keep the resources. On `pageshow` with `persisted`, check
  `gl.isContextLost()`; if it is lost, follow §9.3.

### 9.3 Context loss
| Event | Behaviour |
|---|---|
| 1st `webglcontextlost` | `event.preventDefault()` (this allows restore). Cancel rAF. Any running transition continues **from its current progress on the T3 DOM path** (DOM blades take over the same geometry in the same frame). Requests use T3 until a restore. |
| `webglcontextrestored` within 3 s | Rebuild the registry (all procedural; no assets to refetch). The shader compile is async (`KHR_parallel_shader_compile` when present). The tier returns to T1/T2 **at the next rest**. |
| No restore within 3 s, a rebuild throws, or a link fails | `disposeAll()` → **Tier 4 for the session** (`sessionStorage ub.motion.cap = 4`) |
| **2nd loss in the session** | Finish on the T3 path, then **Tier 4 for the session** (the same cap) |
| T3 itself unavailable (no `Element.prototype.animate`) | Tier 4 |

None of this blocks the photograph, the controls or Contact, because they are DOM at every moment.

---

## 10. Asset requirements
| Asset | Source | Notes |
|---|---|---|
| Photographs | Existing CMS `signature.experience` fields (`fallback_media` = frame 0, `source_media` 3–12), with renditions, `crops`, `focal_point`, `lqip`, `dominant_color`, `alt_text`, `caption` | No new asset type. Photos are never uploaded to the GPU |
| Textures | none | Grain is procedural. A 256² grain texture is allowed only if S1-006 shows procedural grain costs more than 1 ms per frame at T1; it would cost ≤ 8 KB transfer and 0.35 MB GPU (`budgets.md`) |
| Fonts, models, HDRIs, video | none | — |
| GLSL | 2 programs × (vertex + fragment), each with T1/T2 `#define` variants | Compiled at chunk init during idle |

---

## 11. Acceptance criteria map (S1-005)
| AC | Section(s) |
|---|---|
| 1 Touch at 390 first; parity | §2.1–§2.3, §1.3 |
| 2 Tier signals and runtime numbers | `tiers.md` §2–§3 |
| 3 Numeric budgets | `budgets.md` §1–§6 |
| 4 Motion accessibility | §8.1–§8.4 (and §5.2) |
| 5 No scroll hijacking | §2.4 |
| 6 Disposal, pause, context loss | §9 |
| 7 GSAP vs WAAPI/own tween per sequence | `motion-tokens.md` §6 |
| 8 Variants mapping | `variants.md` |
| 9 Creative review | pending |
| DEF-S1-003-17 | §6 (and Δ4, Δ7) |
| DEF-S1-003-18 | §5 (and Δ5) |
| Texture reading (Q1 / DEF-04) | `budgets.md` §5 |
| DEF-S1-002-01 (input) | §1.2 |
| DEF-S1-002-09 (input) | §1.3 |
| DEF-S1-003-19 (S1-005 part) | §3.4 |
