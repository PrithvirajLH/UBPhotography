# S1-003 — Three photography-derived motion concepts

- **Task:** S1-003 · **Owner:** motion-designer · **Version:** **S1-003-v3** · **Date:** 2026-12-12 · **Status:** ready for
  creative re-review (gate attempt 3 of 4). Recommended concept: **C, "The Easel"**; fallback A.
- **Supersedes:**
  - S1-003-v2 (a8b8660, REV-S1-003-02, 89.4, rejected);
  - S1-003-v1 (9be4d56, REV-S1-003-01, 80.0, rejected).
  - §0 lists every change. §9.2 maps every defect id, DEF-01 to DEF-16, to the section that resolves it.
- **Inputs:** MOTION-STANDARDS §1–§6; QUALITY-STANDARDS §1; PRODUCT-REQUIREMENTS §4–§5 (P1, P2); UD-001 (390 px touch on
  mid/low-end Android on Indian 4G is the reference); UD-002; ADR-0005 (raw Three.js + GLSL lazy chunk, GSAP optional, no
  Lenis, no scroll-jacking); ADR-0014 (budgets); S0-002 §1, §5–§7; S0-005 §3.1, §4.2–§4.4; R-002, R-030, R-031;
  `research.md` (refs R*, W*, E*, principles PR-1…PR-10).
- **Dependency on the UI direction (S1-002):** surfaces are named by role (`surface.ink`, `surface.paper`,
  `surface.smoke`, `text.*`), and no colour, font or spacing value is set here. The geometric constraints that the UI lane
  must respect are in §4.9a.
- **Brand copy:** none is invented. The wordmark is `PLACEHOLDER — owner to supply`; captions and alt text come from the
  CMS.
- **Out of scope:** final tokens, budgets and variant names (S1-005), prototypes (S1-006).

---

## 0. Change log

### 0.1 v2 → v3 (REV-S1-003-02)
| Defect | Sev | Change in v3 | Sections |
|---|---|---|---|
| DEF-S1-003-13 | medium | **C never draws the photograph in WebGL.** The photo is the DOM `<img>` at native density for the whole time, at rest and during transitions. The canvas is a **transparent overlay** above it that draws only the blades, the light, shadows (as darkening) and grain. There is no photo texture, no softening or sharpening snap, and no CORS dependency (Q2 now applies only to A/B). GPU memory and texture transfer recomputed: **0 bytes of 3D textures**. | §1.4, §1.6a, §1.6b, §4.4, §4.4a, §4.7, §4.10 |
| DEF-S1-003-12 | medium | **Option (a) chosen:** one Tier 1/2 moment only 3D can render, **"The lamp through the aperture"**. A single enlarger lamp lights real bevelled blade geometry at two heights. The geometry gives contact-hardening penumbrae, cross-shadows between the blade pairs, lamp-facing rim highlights, and a slot of light that narrows and widens with the aperture. Frame descriptions at 390 px and desktop, cost, and a table of what the visitor perceives at T1/T2 vs T3. Q3 (raw WebGL2, ~23 KB instead of ~177 KB) is recorded as an option for S1-006 to measure, with a stated decision trigger. It is not decided. | §4.3a, §4.7, §4.8, §4.8b, §4.10, §6.2, §8 Q3 |
| DEF-S1-003-14 | low | **Falloff quantified against SC 2.3.1:** v2's −0.6 EV counted as a flash, affecting up to 44 % of a mid-tone photo. v3 caps the falloff at **−0.14 EV**, so the largest possible change is 0.0925 of maximum luminance, under the 0.10 threshold for every pixel. It is no longer an event, and a normal transition uses one token. Added **visual acknowledgement ≤ 100 ms** and two S1-006 latency measurements. | §1.5, §1.5a, §4.4, §4.11, §8 Q7 |
| DEF-S1-003-15 | low | A: the new paper sheet lies **under** the outgoing print, so the sequence is photo → paper → photo: one opposing pair, one event. The ink tray is no longer exposed between prints. §2.11 re-rated. | §2.3, §2.5, §2.11 |
| DEF-S1-003-16 | low | Tier 4: the next image is **decoded off-screen**, then swapped in one step. `dominant_color` shows only on decode failure or after a 3 s timeout. All sketches redrawn with **0 px side baseboard** at 390 px. | §1.2, §1.3, §4.5, §4.8a, §4.9 |

Regression guard: DEF-01 to DEF-11 (verified in REV-S1-003-02) are unchanged in substance.
- **DEF-01 is strengthened:** the photo no longer passes through the canvas at all.
- **DEF-09 still holds:** the rest surround is DOM, and the canvas is hidden at rest.

### 0.2 v1 → v2 (REV-S1-003-01), retained
- DEF-01: native-density DOM rest state.
- DEF-02: luminance roles, ≤ 2 events per second, input coalescing.
- DEF-03: identity vs the inset reveal.
- DEF-04: transfer under three readings.
- DEF-05: single Tier 4 layout, in-place swaps.
- DEF-06: scoped keys.
- DEF-07: 390 px coverage constraint.
- DEF-08: press-and-hold removed.
- DEF-09: DOM rest surround; tilt removed.
- DEF-10: 20 px edge dead zone.
- DEF-11: B/FOCAL row corrected; references opened.

---

## 1. Ground rules shared by all three concepts

### 1.1 Content contract (S0-005 §4.3 `signature.experience`)
- `fallback_media` is **frame 0** at every tier: a server-rendered `<img>` with `fetchpriority="high"`, so the LCP is always
  a photograph (Q4).
- `source_media` (3–12, alt text required) follows as frames 1…n. A frame that duplicates `fallback_media` appears once.
- Only existing fields are used: renditions, `width`/`height`, `focal_point`, `crops[breakpoint]`, `dominant_color`,
  `lqip`, `alt_text`, `caption`. **No new asset type** (PR-4).

### 1.2 Stage placement at 390 × 844 (mobile first)
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│  header 56 px, fixed, never covered by the stage
├─────────────────────────────────────┤
│┌───────────────────────────────────┐│  easel spans the viewport: 0 px side baseboard (§4.9a)
││ ┌───────────────────────────────┐ ││  mat 12 px per side
││ │                               │ ││
││ │ photo window ≤ 366 × (H − 24) │ ││  DOM <img>, native density, always
││ │                               │ ││
││ └───────────────────────────────┘ ││
│└───────────────────────────────────┘│  stage 390 × H, H = min(488, 78svh − 56)
│ caption (CMS) · 2 lines max         │
│ [‹ Prev]     3 / 7     [Next ›] [*] │  stage controls group; 44 px targets
└─────────────────────────────────────┘
```
- The stage is a normal block in flow. The canvas is a child of the stage, so **native scroll moves it**. No fixed
  full-screen canvas, no scroll listener that moves anything, no smooth-scroll library, no snap (PR-5, MOTION §1.3).
- The stage never covers the header or the Contact button, and its height is fixed for all frames (CLS 0).
- **Touch:** `touch-action: pan-y`. A horizontal swipe is recognised only if it starts more than 20 px from either
  viewport edge, |dx| ≥ 24 px, and |dx| ≥ 1.5·|dy|. There is no long-press behaviour, so the OS long-press is untouched.
- DOM order: header (skip link, wordmark, Contact, menu) → stage → stage controls → rest of page. Contact is reached
  before the stage and never through it (R-030).

### 1.3 Layers and the rest-state rule (PR-1, PR-10)
**One server-rendered DOM composition is the base and the rest state at every tier.** It is the Tier 4 composition
(§4.9 for C): a stage `<section>` with a single `<figure>` (`<picture>` with AVIF/WebP `srcset` and `sizes` matching the
photo window, `<img alt>`, `<figcaption>`), the concept's surround (for C: mat and four blade elements with a static edge
shadow and a static lamp gradient), and the stage controls group. Frame 0 is eager; nothing else is fetched up front.
- **No JS:** frame 0 only. Below the controls, a closed native `<details>` ("All n prints", working label) lists frames
  1…n as matted prints with `loading="lazy"`. It expands in place, with no page jump and no history entry.
- **Tier 4 with JS:** a ≤ 1 KB gzip shell controller (0 KB motion JS) hides the `<details>` and renders Prev/Next (and
  C's Full frame).
  - The counter "n / m" and the pressed state update at once (≤ 100 ms).
  - The next image is **decoded off-screen**: a detached `Image` with the same `srcset`/`sizes`, then `decode()`. Then
    `srcset`, `sizes`, `alt` and caption are swapped **in one step**, with no transition (DEF-16).
  - `dominant_color` shows only if decoding fails or takes more than 3 s; the photo replaces it when ready.
  - No URL hash, no `pushState`, no scroll. Focus stays on the pressed button.
  - A polite live region announces the settled frame: "Frame 3 of 7: <alt>".
  - The §1.5 budget applies through coalescing.
- **Tier 3 (CSS/2D, ≤ 30 KB motion JS):** the same DOM, animated with WAAPI on `transform`/`opacity` only.
- **Tier 1/2 (lazy WebGL chunk):** imported after `load` + idle, only when the tier is 1/2 and the stage is within one
  viewport height. Its role per concept is set in §1.4. **There is never a loader.**
- The canvas is always `aria-hidden="true"`. All accessible content is HTML at every tier.

### 1.4 Runtime rules
- **Rendering mode per concept (DEF-01, DEF-13):**
  - **C, overlay mode (recommended):**
    - The photograph is **always** the DOM `<img>` at native density, at rest and during transitions. WebGL never
      samples, uploads or draws it.
    - The canvas is a transparent overlay (`alpha: true`, `premultipliedAlpha: true`, no depth or stencil buffer, no
      MSAA; edges anti-aliased in the shader). It sits above the `<img>` and the DOM mat, and draws only the blades,
      light, shadow and grain. On the photo and mat it can only **darken**, as black with alpha; it never lightens or
      recolours the photo.
    - At rest the canvas is `visibility: hidden` and the DOM blades show.
    - At transition start, the canvas draws blades at the DOM blade positions (±0.5 CSS px), becomes visible, and the DOM
      blades are hidden in the same rAF.
    - At transition end, the canvas blades converge to the DOM rest look (geometry ±0.5 CSS px, ΔE00 ≤ 1) over the last
      120 ms. Then the DOM blades show and the canvas is hidden in the same rAF.
    - The photo is never touched by the handoff, so its sharpness never changes.
  - **A and B, photo-in-canvas mode (not recommended):**
    - Their effects are per-pixel functions of the photo (tone order; double image), so the canvas must draw the photo.
    - To avoid the DEF-13 snap, the canvas renders **the print region at native device density** from the
      native-density rendition (no texture cap below the DOM rendition). The cost is in §2.10/§3.10.
    - This needs a CORS-clean `<img>` (Q2).
- **Render on demand (PR-8):** frames are drawn only during a transition. At rest, 0 fps. The loop is paused offscreen and
  on `document.hidden`.
- **Interruptible (PR-7):** one progress value per transition, one owner per property. Input handling follows §1.5a.
- **Keyboard scope (SC 2.1.4):**
  - ←/→ (and F in C) are handled only by a `keydown` listener on the labelled stage controls group (`role="group"`).
  - Events with Ctrl, Alt, Meta or Shift, or with `repeat === true`, are ignored.
  - There is no document-level handler.
- **Context loss:** on `webglcontextlost`, call `preventDefault` and stop, and the running transition finishes on the
  Tier 3 DOM path. On `webglcontextrestored`, rebuild. After a second loss or a failed restore, stay at Tier 3 for the
  session; if Tier 3 also fails, fall to Tier 4.
- **Disposal:** one GPU registry (ADR-0005); unmount or route change disposes everything. For C there are no image
  textures to manage.
- **Runtime tier changes:** a 2 s rolling frame time sampled only while drawing; downgrades apply at the next rest.
  Thresholds are finalised in S1-005.
- **Reduced motion:** `prefers-reduced-motion: reduce` (CSS and JS, live `change`) or the visible "Reduce motion" control
  → Tier 4.
- **No autoplay:** nothing advances by itself. The only unrequested motion is an optional ≤ 1.2 s entry reveal for a
  below-the-fold stage, once, never for frame 0 at the top (SC 2.2.2).

### 1.5 Flash rule (SC 2.3.1, R-030)
- **Definitions (research E11):** a flash is a pair of opposing relative-luminance changes of ≥ 0.10 (10 % of maximum)
  where the darker state is < 0.80. The area condition is 25 % of a 10° field (≈ 341 × 256 px at 1024 × 768). A 390 px
  stage (390 × 488 ≈ 58 % of a 390 × 844 viewport) always exceeds the area condition, so every concept must comply **by
  frequency**.
- **Luminance event:** a transition step that changes luminance by ≥ 0.10 over ≥ 25 % of the stage. The events per
  concept, counted conservatively (counted even when the actual photo would differ by less), are:

  | Concept | What counts as one event | Not an event (sub-threshold by construction) |
  |---|---|---|
  | **C** | One blade cycle (cover + uncover) | The falloff (§4.4), blade shadows on the photo, the blade-top lamp gradient |
  | **A** | One development cycle (photo → paper → photo, §2.5) | — |
  | **B** | One cross-fade | — |

  - **Falloff:** capped at −0.14 EV, a factor of 0.9075. The largest change for any pixel is 0.0925·L ≤ 0.0925 < 0.10,
    so it can never be half of a flash, at any area (DEF-14). For the record, v2's −0.6 EV (factor 0.66) changed a
    mid-tone photo by up to 0.34 over as much as 44 % of the photo window, so it did count.
  - **Blade shadows on the photo:** penumbra strips ≤ 6 px wide along ≤ 4 edges, ≤ 4 × 6 × 458 ≈ 11,000 CSS px², which
    is ≈ 6.6 % of the photo window and below the area condition.
  - **Blade-top lamp gradient:** ±0.05 of the mat luminance, below the 0.10 threshold.
- **Budget: at most 2 luminance events in any rolling 1000 ms** (SC 2.3.1 allows 3). It is enforced by a token bucket in
  the shared runtime at Tiers 1–3, and by coalescing in the Tier 4 controller.
- No transition alternates light and dark more than once. No saturated-red full-field change.

### 1.5a Input coalescing and latency (all concepts)
1. `keydown` with `repeat === true` is ignored. Every input is a "go to frame k" request.
2. **Acknowledgement within 100 ms (DEF-14):** on every accepted input, the counter "n / m" shows the new target and the
   pressed control shows its active state in the next frame, even when the visual transition must wait.
3. The **target is always the latest request**. Skipped frames are not shown, fetched or announced.
4. A request during **covering** (C: blades closing or closed; A: outgoing print fading to paper; B: first half of the
   cross-fade) retargets it. No new event.
5. **Hold-closed (C):** while requests keep arriving < 333 ms apart, the blades stay closed, then open once on the latest
   frame 333 ms after the last request.
6. A request during **revealing** completes the reveal in ≤ 120 ms if a token is free, then starts the next transition.
   Otherwise it is queued; only the latest is kept, and it starts when a token frees.
7. **Worst-case wait for visible motion (C):** a C cycle is one event. A cycle shortened by rule 6 lasts ≥ 360 ms
   (240 ms close + 120 ms completion), so two cycles can start within 360 ms. A third request in the same second waits
   ≤ 1000 − 720 = 280 ms (estimate; S1-006 measures it, Q7). A single deliberate second tap never waits, because it uses
   the second token.

### 1.6 Budget accounting model and assumptions
- **JS (gzip).**
  - Tier 1/2 chunk = renderer runtime + shared runtime + concept scene/GLSL (+ GSAP if used).
  - **three.js subset** (ADR-0005 default): planning value **160 KB**, range 140–175 KB, unmeasured.
  - **Raw WebGL2 alternative** (Q3, not adopted): about **6 KB** for a minimal program/buffer/instancing/matrix layer
    (estimate).
  - **Shared runtime** (TierController, GPU registry, context loss, gestures/keys, handoff, token bucket, coalescing):
    5 KB.
  - **Own tween helper:** 1 KB. **GSAP core:** 27.4 KB, optional.
  - **Limits:** ≤ 250 KB gzip, with a planning ceiling of 212 KB (15 % margin, C-0005-1). The Tier 4 controller (≤ 1 KB)
    is in the 60 KB initial-route budget (Q5).
- **Native-density DOM renditions at 390 px** (photo window 366 CSS px): DPR 1.5 → 640 w (≤ 40 KB); DPR 2 → 828 w
  (≤ 100 KB); DPR 2.6–3 → 1080 w (≤ 180 KB). Desktop → 1920 w (≤ 400 KB). These are ADR-0014 **image** budgets and are
  spent identically at every tier, including Tier 4.

#### 1.6a GPU memory
**C (overlay mode):** no image textures. Memory is the drawing buffer (RGBA8, no depth or stencil; ≈ 8 B/px including the
compositor's copy), plus blade geometry (< 10 KB) and an optional 256² grain texture (0.35 MB if not procedural).

| Tier (reference) | Canvas size (device px) | Drawing buffer | Textures | **Total** | Limit |
|---|---|---|---|---|---|
| T1 desktop (stage ≤ 1200 CSS px, DPR ≤ 2, buffer ≤ 2.5 Mpx) | ≤ 2.5 Mpx | 20.0 MB | 0 (0.35 MB optional grain) | **≤ 20.4 MB** | 128 MB |
| T1 mobile (390 × 488 CSS, DPR ≤ 2) | 780 × 976 | 6.1 MB | 0 (0.35) | **≤ 6.5 MB** | 128 MB |
| T2 mobile (DPR ≤ 1.5) | 585 × 732 | 3.4 MB | 0 | **3.4 MB** | 64 MB |
| T3 (DOM) | — | — | decoded DOM bitmaps: current + next 1080 × 1620 × 4 | **14.0 MB** | 16 MB |

The canvas DPR cap does not soften the photo, because the photo is not in the canvas. Blade edges are drawn at a capped
density only while moving, and the DOM blades carry the rest state.

**A and B (photo-in-canvas at native density in the print region):** texture = the native rendition, uncapped (1080 ×
1620, mips: 9.3 MB; 3 resident = 28.0 MB). Buffer at native DPR 2.75 for the stage = 1072 × 1342 ≈ 1.44 Mpx × 8 B =
11.5 MB. **Total ≈ 39.5 MB on mobile at T1 and T2** (≤ 128 / ≤ 64 ✓; 2× texture overhead 67.5 MB, which exceeds T2 at
the extreme).
- **Desktop T1 at native density:** 1920 × 2880 with mips is 29.5 MB × 3 = 88.5 MB, plus 20 MB of buffer, ≈ 108.5 MB
  (≤ 128 ✓; it fails with 2× overhead).
- This is another reason A/B are not recommended.

#### 1.6b Texture transfer under the three readings (Q1)
- **Reading E (eager):** what the motion layer fetches without navigation.
- **Reading X (canvas-exclusive):** what is fetched only for 3D.
- **Reading S (whole session):** every frame a visitor could view, frames 1–11.

| Tier | Limit | **C** under E / X / S | A, B under E / X / S (v2 table) |
|---|---|---|---|
| T1 desktop | 800 KB | **0 / 0 / 0 ✓** | ≤ 400 ✓ / 0 ✓ / 4,400 ✗ |
| T1 mobile | 800 KB | **0 / 0 / 0 ✓** | ≤ 180 ✓ / 0 ✓ / 1,980 ✗ |
| T2 mobile | 300 KB | **0 / 0 / 0 ✓** | ≤ 180 ✓ / 0 ✓ / 1,980 ✗ |
| T3 mobile | 100 KB | **0 / 0 / 0 ✓** (DOM images only) | ≤ 100 ✓ / 0 ✓ / 1,980 ✗ |

- **C fetches no 3D textures under any reading.** Its only image bytes are the DOM renditions every tier shows, and those
  are governed by the ADR-0014 image budgets (full-view ≤ 180 KB mobile / ≤ 400 KB desktop per frame).
- **DOM prefetch (all tiers except T4):** frame n+1 via `<link rel="preload" imagesrcset imagesizes>`. It is issued only
  after `load` + idle and only while the stage is visible, so it never counts toward the 700 KB home weight at load. For
  T3 it is issued only when the rendition is ≤ 100 KB (DPR ≤ 2).
- Q1 (which reading ADR-0017 binds) is still a planner decision for ADR-0017, because it governs A/B and future 3D
  features. **It no longer constrains the recommended concept.**

---

## 2. Concept A — "Developing Tray" (fallback)

### 2.1 Phenomenon
**Latent image and print development** (R1–R3): the most-exposed areas (the print's shadows) gain density first, highlights
last, and the stop bath fixes the result.

### 2.2 Narrative
Each photograph the visitor asks for is printed for them. It arrives as a blank sheet in the page's paper tone and develops,
shadows first, into the exact photograph.

### 2.3 Signature interaction
Swipe, Next, or → within the stage controls. **The fresh paper sheet is placed under the outgoing print before it
moves.** The outgoing print fades (and slides 24 px) to reveal the sheet, never the ink tray, and the sheet develops
(DEF-15). Coalesced per §1.5a.

### 2.4 Reveal
Tone-ordered shader: `k = smoothstep(0.6·L, 0.6·L + 0.4, p)`; output = `mix(paperTone, photo, k)`. Rendered in
photo-in-canvas mode at native density (§1.4), so the handback is pixel-identical. Frame 0 never develops.

### 2.5 390 px storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 at rest. Swipe; the canvas takes over at native density (no change visible). |
| 0–280 | The paper sheet sits under frame 2; frame 2 fades out (and slides 24 px). The visible change is photo → paper (first half of the one event). |
| 280–1380 | Development, paper → frame 3 (second half): shadows at ~330 ms, mid-tones at ~700 ms, highlights settle at 1380 ms. |
| 1380 | Handback to the DOM; caption in; loop stops. |

### 2.6–2.9 Desktop, scene, tiers, Tier 4 still
- **Desktop:** wider tray margins; T1 agitation front (≤ 0.08).
- **Scene:** sheet quad + outgoing quad.
- **Tiers:**
  - T1: full develop;
  - T2: develop without agitation;
  - T3: DOM `<img>` opacity over the paper sheet (600 ms);
  - T4: instant swap with off-screen decode (§1.3).
- **Tier 4 still:** the photograph as a print with an even paper border on `surface.ink` and a static soft shadow; the
  caption is a print label.

### 2.10 Cost estimate
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| JS gzip three.js / raw WebGL2 (Q3) | 173 / ~19 KB | same chunk | 4 KB | 250 (212) / 30 | ✓ |
| Draw calls | 2 | 2 | 0 | 100 / 50 / 15 | ✓ |
| GPU memory (native-density print, §1.6a) | ≈ 39.5 MB | ≈ 39.5 MB | 14.0 MB | 128 / 64 / 16 | ✓ (T2 at the edge with 2× overhead) |
| Fill at native DPR 2.75 | 1.44 Mpx, 2 fetches + ~25 ALU per pixel | 1.44 Mpx, ~8 ALU | — | — | Tier 2 frame-time risk (R-002) |
| Texture transfer | §1.6b (A/B column) | | | | ✓ E/X, ✗ S |

### 2.11 Accessibility (re-rated, DEF-15)
| Risk | Rating | Mitigation |
|---|---|---|
| Flashing | Low | photo → paper → photo is one opposing pair = 1 event; no ink-tray dip; ≤ 2 per second (§1.5). |
| Vestibular | Low | 24 px slide + opacity. |
| Focus | Low | Scoped keys; focus never moves; live region. |
| Viewing obstruction | Medium | 1.1 s per requested frame; any input completes it. |
- **Reduced motion:** Tier 4. **Parity:** swipe ↔ Prev/Next ↔ ←/→.

### 2.12 Risks
Slower browsing; tone order is subtle on low-contrast images; native-density fill on Tier 2 devices (R-002); needs CORS
(Q2).

---

## 3. Concept B — "Coincidence" (not recommended)

### 3.1–3.5 Summary
- **Phenomenon:** the coincidence rangefinder (R4, R5).
- **Narrative:** "look where I looked".
- **Interaction:**
  - A patch (30 % × 22 %, centred on `focal_point`) shows a 45 % ghost copy offset ≤ 12 px (390) / 20 px (desktop).
  - Drag to align; or tap the patch, the "Focus" button or Enter; or wait 400 ms for auto-focus (600 ms).
  - The patch fades at coincidence.
  - Frame change: 200 ms cross-fade = 1 event.
- **Rendering:** photo-in-canvas mode at native density (§1.4).

| t (ms) | 390 px |
|---|---|
| 0–200 | Cross-fade; patch in |
| 200–600 | Drag window |
| 600–1200 | Auto-focus |
| 1200–1500 | Patch out; handback |

### 3.6–3.9 Desktop, scene, tiers, Tier 4 still
- **Desktop:** T1 scroll-observed focus, read-only and off on touch.
- **Tiers:**
  - T1: ghost + glow + 6 % outside dim;
  - T2: ghost;
  - T3: DOM patch box with a second `<img>`;
  - T4: clean photo with bright-line corner marks in the mat.

### 3.10 Cost estimate
JS 174 KB (three.js) / ~20 KB (raw WebGL2); T3 5 KB; 3 draw calls; GPU ≈ 39.5 MB (§1.6a); transfer per the A/B column of
§1.6b.

### 3.11 Accessibility
| Risk | Rating |
|---|---|
| Visual discomfort (double image at the point of regard) | Medium-high |
| Obstruction (patch on the subject) | High |
| Flashing | Low |
| Focus | Low-medium |

The "Focus" button is the SC 2.5.7 alternative to dragging. Reduced motion → Tier 4.

### 3.12 Risks
The double image can read as a defective photograph. It is the **closest to prior art**: FOCAL has drag-to-turn and
tap-to-focus on phones (§7).

---

## 4. Concept C — "The Easel" (recommended)

### 4.1 Phenomenon
**Projection printing with an enlarger and a masking easel** (with R9's principle that the light source defines the
space). The lamp projects through the lens onto paper held by an easel. **Four movable blades** set the borders, which is
the framing and crop, and the paper under them stays white as the border.
- **Two levels:** on a real easel the two blade pairs sit at slightly different heights, so the upper pair overlaps the
  lower at the corners.
- **Area light:** the lamp is an area source above the lens. Blade edges therefore cast soft shadows whose penumbra
  widens with height above the paper (contact hardening), and edges facing the lamp catch light.

### 4.2 Narrative
"Every frame is a decision." The visitor watches the two acts that make a print: **the blades set the photographer's
framing**, and **the lamp's light passes through the aperture they leave**. The white border becomes the exhibition mat,
so each print arrives already hung (PR-6, R10, R12).

### 4.3 Signature interaction
1. **Next print:**
   - Swipe, Prev/Next, or ←/→ within the stage controls.
   - The blades close to a narrow centred aperture, the DOM print changes under cover, and the blades open to its framing.
   - Coalesced per §1.5a; one luminance event per cycle.
2. **Full frame:**
   - A button with `aria-pressed`, also F within the stage controls.
   - It runs one blade cycle: close, re-lay the DOM print at its whole-frame scale under cover, open to the full aspect,
     with mat above and below. The print is never visibly zoomed.
   - Hidden if the owner set no mobile crop (the default is then full frame).
   - No press-and-hold.
3. **No pointer-follow effect** at any tier.

### 4.3a The Tier 1/2 3D moment: "The lamp through the aperture" (DEF-12, option a)
**What only 3D can render here.** The blades are real geometry: thin bevelled boxes at two heights (the upper pair
2.0 units above the paper, the lower pair 1.0) under one area lamp placed above and slightly left of the easel centre. As
the blades move, the light they make **changes continuously and consistently with their geometry**:
- **(i) Contact-hardening penumbrae.** Each blade's shadow on the paper and on the photo is sharp where the blade is low
  and soft where it is high: penumbra width = lamp radius × height ÷ lamp distance. The upper pair throws about 6 px soft
  edges and the lower pair about 3 px (at 390 px, Tier 1).
- **(ii) Cross-shadows.** The upper pair casts shadows onto the tops of the lower pair where they overlap at the corners.
  This occlusion only exists because the blades have depth.
- **(iii) Lamp-facing rim light.** The bevels facing the lamp (left and top) carry a thin highlight; the far bevels stay
  dark. The highlight slides along each bevel as the blade travels, because the angle to the lamp changes.
- **(iv) The slot of light.** At the closed moment the remaining aperture is a narrow slot. Its four edges have four
  *different* softnesses (two heights, different lamp distances), and the shadow offset points away from the lamp. As the
  blades open, the slot widens into the frame and the light visibly comes from one place.

All four are **lighting on the blades and darkening around the photograph**. The photograph itself (DOM, native density)
is never lit, tinted or sampled.

**Why the DOM cannot render it:**
- CSS `box-shadow` has one fixed blur per element. It cannot vary penumbra along an edge or with height, cannot cast one
  element's shadow onto another element's top with the right overlap shape, and cannot move a specular highlight along a
  bevel as a function of geometry.
- Faking (i)–(iv) in DOM would need many layered gradients per blade, updated every frame: layout-free, but heavier than
  2 draw calls and still not consistent.

**Why it serves the photograph:** it is the R9 principle made visible: the light that will make the print comes through
the aperture the photographer set. It happens only around the image and only while the visitor moves to the next print.

**Frame descriptions, 390 px, Tier 1 (Tier 2: same geometry, DPR 1.5, no rim specular, no grain):**
| t (ms) | What the visitor sees |
|---|---|
| 0 | Rest state: DOM print, DOM blades with a static edge shadow. Swipe. The canvas takes over the blades invisibly (§1.4); the photo is untouched. |
| 0–240 | The long-edge (upper) blades slide in first, the short-edge (lower) pair 40 ms later. Their shadows sweep ahead of them across the photograph as soft darkened bands: wide and soft from the upper pair, tighter from the lower. Rim highlights glint along the top and left bevels. |
| ~200 | The corners close: the upper blades pass over the lower ones and a cross-shadow forms on the lower blades' tops. |
| 240 | **The slot:** a 12 %-wide aperture of photograph between four edges of differing softness, all shadows offset down-right, away from the lamp. The blade tops carry the lamp's gentle gradient (±0.05). Under cover, the DOM print is swapped. |
| 240–720 | The blades open to frame 3's crop. The slot widens; the penumbrae travel with the edges; a falloff of ≤ −0.14 EV, centred under the lamp, fades to 0. |
| 600–720 | Rim specular and the dynamic penumbra converge to the DOM's static shadow and gradient. |
| 720 | The DOM blades show, the canvas hides, and the loop stops. |

**Desktop (Tier 1):** the stage is larger, so the slot moment reads as an object on the baseboard. The baseboard around the
easel (DOM) receives the easel's soft shadow, drawn by the canvas as darkening during the transition and then a static DOM
shadow at rest. The lamp position is the same, so the lighting is consistent across breakpoints. There is no camera
movement.

### 4.4 How photographs are revealed (overlay mode)
- **Close (240 ms, `ease.blade` in):** pairs staggered 40 ms, aperture ≤ 12 % of the stage width.
- **Under cover:** the DOM `srcset`/`sizes`/`alt`/caption are replaced and `img.decode()` is awaited; the next frame was
  prefetched after `load` + idle (§1.6b). If the decode is pending, the blades hold closed for up to 800 ms, then open onto
  the `lqip`, and the photo appears (150 ms opacity) when decoded, which only happens on slow networks.
- **Falloff (420 ms):** ≤ −0.14 EV at the corners, centred under the lamp, to 0. It is below the flash threshold (§1.5)
  and is drawn as black-alpha darkening over the DOM photo, so it never lightens.
- **Open (480 ms, `ease.blade` out, no overshoot)** to the owner crop or full frame.
- **Handback:** the canvas blades converge to the DOM rest look; the DOM blades show; the canvas hides. **The photo never
  changed layers, so its sharpness never changes.**

### 4.4a Rest state at 390 px, Tier 2
On a 390 × 844 Tier 2 phone at DPR 2.75, with a 4:5 frame at rest:
- the canvas is hidden and the loop stopped, holding about 3.4 MB of drawing buffer and **no textures**;
- the photo is the DOM `<img>` with the 1080 w AVIF that `srcset` picked for `sizes="366px"`: 366 × 458 CSS px =
  1007 × 1260 device px, downsampled from 1080 × 1350;
- the mat (12 px, `surface.paper`) and the four DOM blades sit at the crop with a static edge shadow and lamp gradient.

During a transition the photo stays this same DOM element. Only the blades and their shadows move above it.

### 4.5 390 px touch storyboard (overlay mode, Tier 1/2)
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 (portrait) at rest. Swipe from mid-stage. The canvas takes over the blades; the photo stays DOM. |
| 0–240 | Pairs close (staggered 40 ms) with travelling penumbrae and rim light (§4.3a). *(event 1 of the bucket)* |
| 240 | Slot of light; DOM print swapped to frame 3 under cover (already decoded). |
| 240–720 | Blades open to the frame 3 crop; slot widens; falloff (≤ −0.14 EV) to 0; not an event. |
| 720 | Handback; caption fades in (150 ms); loop stops. |
| (rapid) | Five taps in 800 ms: the counter jumps to the 5th target at once; the blades close once, stay closed while taps arrive < 333 ms apart, and open once. One event. |
```
 t=0 (frame 2, DOM)     t=240 (slot)          t=720 (frame 3)         Full frame (one cycle)
┌──────────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│┌────────────┐│      │▒▒▒▒▒▒▒▒▒▒▒▒▒▒│      │┌────────────┐│      │              │
││            ││      │▒▒▒▒▒╭──╮▒▒▒▒▒│      ││  ▒▒▓▓      ││      │┌────────────┐│
││   ▓▓▓      ││  →   │▒▒▒▒▒│░░│▒▒▒▒▒│  →   ││ ▒▓▓▓▓▒     ││  ⇄   ││ ▒▒▓▓▓▓▒░░  ││
││   ▓▓▓      ││      │▒▒▒▒▒╰──╯▒▒▒▒▒│      ││  ▓▓▓▒      ││      │└────────────┘│
│└────────────┘│      │▒▒▒▒▒▒▒▒▒▒▒▒▒▒│      │└────────────┘│      │              │
└──────────────┘      └──────────────┘      └──────────────┘      └──────────────┘
 mat 12 px; easel       blades (mat tone),    DOM rest, owner crop    3:2 whole, 366 × 244
 spans the viewport     four edge softnesses
[‹ Prev]   2 / 7   [Next ›] [Full frame]
```

### 4.6 Desktop enhancement
- The stage widens (`stage-full`). The DOM baseboard around the easel shows; the caption, "n / m" and controls sit on it
  like a print label.
- Landscape frames default to full frame.
- Keys: ←/→/F only within the stage controls, with no modifiers and no repeat.
- The §4.3a lamp moment plays at a larger scale. There is no pointer effect.

### 4.7 Scene graph (Tier 1/2 overlay, during transitions only)
```
Canvas: alpha, premultiplied, no depth/stencil, no MSAA, DPR ≤ 2 (T1) / ≤ 1.5 (T2)
Scene
├─ OrthographicCamera, or a near-orthographic perspective (fov 18°) looking straight down; static
├─ ShadowLight  full-stage quad: black-alpha darkening = analytic penumbrae of the 4 blades (contact-hardening),
│               the easel's shadow on the baseboard (desktop), falloff ≤ −0.14 EV                      1 draw
└─ Blades ×4    InstancedMesh, bevelled thin box, upper/lower pair heights 2.0/1.0, mat-tone top with a
                lamp gradient ±0.05, rim specular on lamp-facing bevels (T1), cross-shadow
                from the upper pair (analytic)                                                       1 draw (4 if not instanced)
Uniforms: uBlade[4] (offset, height), uLamp (position, radius), uFalloff (≤ 0.14 EV), uRim (T1), uGrain (T1, → 0 at rest)
```
There are no photo textures, no shadow maps and no post-processing. The photo and mat underneath are DOM.

### 4.8 Tiers
| Tier | Transition rendering | Canvas DPR | Variant | Photo | Rest state | Downgrade (provisional) |
|---|---|---|---|---|---|---|
| 1 | Lamp moment complete: two-level bevelled blades, contact-hardening penumbrae, cross-shadows, rim specular, grain, falloff | ≤ 2 (≤ 2.5 Mpx) | `easel.full` | DOM, native | DOM | > 16.7 ms rolling while drawing → T2 at next rest |
| 2 | Lamp moment without rim specular and grain: geometry, two heights, contact-hardening penumbrae, cross-shadows, falloff | ≤ 1.5 | `easel.lite` | DOM, native | DOM | > 20 ms (FPS < 50) → T3 at next rest |
| 3 | DOM blades by `transform: translate` (WAAPI), staggered pairs; static box-shadow per blade; static lamp gradient; falloff layer opacity (≤ −0.14 EV) | — | WAAPI | DOM, native | DOM | long task > 200 ms → T4 |
| 4 | none: instant swap after off-screen decode (§1.3) | — | — | DOM, native | DOM | — |

### 4.8a Identity at every tier vs a `clip-path: inset()` reveal (DEF-03, retained)
| Identity feature | T1 | T2 | T3 | T4 | Inset reveal (W11–W13) |
|---|---|---|---|---|---|
| Opaque blade bodies (mat tone) that occlude, with an edge shadow | ✓ 3D, lit | ✓ 3D | ✓ divs | ✓ static | none |
| Close then open over the outgoing print | ✓ | ✓ | ✓ | — | one act |
| Pairs staggered 40 ms, each on its own axis | ✓ | ✓ | ✓ | — | symmetric |
| Ends on the owner crop; aspect varies per frame | ✓ | ✓ | ✓ | ✓ | `inset(0)` |
| Full frame moves the blades outward | ✓ | ✓ | ✓ | ✓ instant | n/a |
| Paper mat remains | ✓ | ✓ | ✓ | ✓ | none |
| Light from one lamp (penumbrae, cross-shadow, slot) | ✓ | ✓ | static approximation | static | none |
| Triggered by visitor request | ✓ | ✓ | ✓ | ✓ | viewport entry |

390 px Tier 2/3 mid-close frame (t = 120 ms), easel spanning the viewport:
```
┌──────────────── 390 ────────────────┐
│┌───────────────────────────────────┐│  mat edge; no side baseboard (§4.9a)
││▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒││  upper (long-edge) blade body
││▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒││
││░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░││  its shadow band (T2: wide, soft; T3: fixed)
││▒▒▒▒▒▒▏ ▓▓▒▒░░   ▓▓▓▒       ▕▒▒▒▒▒▒││  lower blades lag 40 ms; photo (DOM) only in the window
││▒▒▒▒▒▒▏  ▓▓▓▒▒░  ▓▓▓▓▒      ▕▒▒▒▒▒▒││
││▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒││  bottom (upper-pair) blade body
│└───────────────────────────────────┘│
│ caption                       2 / 7 │
│ [‹ Prev]          [Next ›] [Full]   │
└─────────────────────────────────────┘
```

### 4.8b What the visitor perceives: Tier 1/2 vs Tier 3 (DEF-12)
| Moment | Tier 1 (WebGL) | Tier 2 (WebGL) | Tier 3 (DOM) |
|---|---|---|---|
| Photo at rest and in motion | native-density DOM | same | same |
| Blade bodies | bevelled solids at two heights; upper overlaps lower | same, no specular | flat divs, z-order only |
| Shadows | contact-hardening: ~6 px upper, ~3 px lower, varying along each edge; cross-shadow on the lower blades | same | one fixed blur per blade, the same on all |
| Light | one lamp: rim highlights slide along the lamp-facing bevels; blade-top gradient follows the lamp | lamp gradient, no rim | static gradient |
| The slot (closed) | four edges with four different softnesses, offset away from the lamp | same | four identical hard-ish edges |
| Falloff | centred under the lamp, ≤ −0.14 EV | same | centred radial gradient, opacity |
| Grain | on the blade tops while moving | — | — |
| Duration of the difference | 720 ms per print change | same | — |
| At rest | identical DOM | identical | identical |

Plain reading of the table: Tiers 1/2 give the transition **physical light**: one consistent lamp, two heights, shadows
that behave like shadows. Tier 3 gives the same choreography as a well-made but flat diagram of it. The difference is
visible on every print change, and it is never on the photograph itself.

### 4.9 Tier 4 art-directed still (the single Tier 4 layout)
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│
│┌───────────────────────────────────┐│  easel spans the viewport; mat 12 px
││ ┌───────────────────────────────┐ ││
││ │                               │ ││  photo, native density, owner crop or full frame
││ │   photo 366 × 458 (4:5)       │ ││
││ │                               │ ││
││ └───────────────────────────────┘ ││  static blade edge shadow + lamp gradient
│└───────────────────────────────────┘│
│  CMS caption                  1 / 7 │  print label
│  [‹ Prev]       [Next ›]   [Full]   │  with JS: off-screen decode, then one-step swap
│  ▸ All 7 prints                     │  without JS only: native <details>
└─────────────────────────────────────┘
```
A print resting in an easel: a matted photograph with a precise border, one soft shadow, one consistent lamp gradient on
the blades, and a typographic label. It is the composition every tier comes to rest on.

### 4.9a Photo coverage constraint at 390 px (for the UI lane)
The stage is 390 × H (H = 488 at 390 × 844). The mat is 12 px per side (token range 8–16). The baseboard is 0 px at the
sides below 600 px. The photo window is at most 366 × 464.

| Frame (default state) | Photo (CSS px) | Share of stage area | Width / viewport |
|---|---|---|---|
| 4:5, or a landscape frame at a 4:5 owner crop | 366 × 458 | 88 % | 94 % |
| 2:3 portrait | 309 × 464 | 75 % | 79 % |
| 1:1 | 366 × 366 | 70 % | 94 % |
| 3:2 full frame | 366 × 244 | 47 % | 94 % (maximum) |
| 16:9 full frame | 366 × 206 | 40 % | 94 % |

**Constraints:**
- Any cropped, portrait or square frame covers ≥ 70 % of the stage area.
- Every full-frame landscape uses ≥ 94 % of the viewport width.
- Mat plus baseboard ≤ 16 px per side at 390 px.

Follow-ups:
- **UI lane / planner:** a server-chosen `stage-inset` aspect when most frames are landscape and uncropped.
- **S4 admin:** prompt the owner to set a mobile crop for landscape frames.

### 4.10 Cost estimate (overlay mode)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, three.js (ADR-0005) + own tween | 160 + 5 + 11 + 1 = **177 KB** (top of range 192) | same chunk | **6 KB** | 250 (212) / 30 | ✓ |
| Chunk JS gzip, three.js + GSAP | 203.4 KB (top of range 218.4: over 212) | same | — | 250 (212) | ✓ at planning value; **no GSAP** |
| Chunk JS gzip, raw WebGL2 option (Q3) | 6 + 5 + 11 + 1 = **~23 KB** | same | 6 KB | 250 / 30 | ✓ (option, unmeasured) |
| Draw calls (transition; 0 frames at rest) | **2** instanced (5 not) | 2 | 0 | 100 / 50 / 15 | ✓ |
| Triangles | ≈ 100 (4 bevelled blades + 1 quad) | ≈ 100 | — | — | ✓ |
| GPU memory | ≤ 20.4 MB desktop / ≤ 6.5 MB mobile | 3.4 MB | 14.0 MB | 128 / 64 / 16 | ✓ |
| 3D texture transfer (E / X / S) | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 800 / 300 / 100 | ✓ under all readings |
| Fragment cost (estimate) | ShadowLight: 4 analytic penumbrae + falloff ≈ 40 ALU, 0 fetches; blades: ≈ 20 ALU | ≈ 25 ALU, 0 fetches | — | — | — |
| Compositing | one transparent canvas layer over the stage, only during transitions | same | — | — | — |
| Build effort | ~5 builder-days | | | | |

### 4.11 Accessibility
| Risk | Rating | Analysis and mitigation |
|---|---|---|
| Flashing | **Low** | **Luminance roles:** the blade tops are the mat tone (`surface.paper`, lamp gradient ±0.05); the baseboard is the page surface; shadows only darken. **Events:** one per blade cycle; the falloff (≤ 0.0925 change), shadows on the photo (≈ 6.6 % area) and the blade-top gradient are below the thresholds (§1.5). **Budget:** ≤ 2 per rolling second (SC 2.3.1 allows 3); coalescing (§1.5a); key repeat ignored; no red; no alternation within a cycle. |
| Vestibular | Low | Single-axis opaque blade translations (≤ half the stage width, 240–480 ms); no zoom, camera move, tilt or parallax; the lighting changes are on the blades only. |
| Focus / keyboard | Low | Canvas `aria-hidden`; Prev, Next, Full frame (`aria-pressed`) in DOM order; keys only within the stage controls, no modifiers, no repeat (SC 2.1.4); focus never moves; the live region announces only the settled frame; Contact precedes the stage. |
| Input latency | Low | Acknowledgement ≤ 100 ms (counter and pressed state); the visual wait is ≤ 280 ms only for a third request within a second (§1.5a rule 7); measured in S1-006 (Q7). |
| Viewing obstruction | Low | The photo is covered only during a visitor-triggered close; it is never redrawn, tinted or resampled, and at rest nothing overlays it. |
| Gesture conflicts | Low | 20 px edge dead zone; `pan-y`; no press-and-hold. |
- **Reduced motion:** Tier 4, with instant one-step swaps after off-screen decode.
- **Parity:** swipe ↔ Prev/Next ↔ ←/→ (scoped); Full frame button ↔ F (scoped).

### 4.12 Risks
- **Cost/benefit of three.js for a two-draw-call overlay** (Q3): 177 KB on Indian 4G for a 720 ms lighting moment is
  defensible only because it is lazy, idle-loaded and never on the critical path. A ~23 KB raw WebGL2 build would make the
  case clear-cut. S1-006 measures both; any change to ADR-0005 is a planner decision.
- **Transparent-canvas compositing** on low-end Android GPUs: one stage-sized layer, during transitions only. S1-006
  measures it.
- **The lamp moment must be legible in 720 ms.** S1-006 tunes the heights, lamp radius and stagger, and the reviewer
  judges it on the prototype.
- **Mat contrast** under a paper-dominant UI direction: re-check in S1-005. **Crop data quality:** the default is full
  frame.

---

## 5. Rejected sketches
`research.md` §5: depth-map parallax, DoF/rack-focus blur, shutter iris, long-exposure accumulation, film-look stack,
gyroscope tilt.

## 6. Comparison and recommendation

### 6.1 Matrix (5 = best)
| Criterion | A | B | C |
|---|---|---|---|
| Serves the photograph | 3 | 2 | **5**: never redrawn; native DOM throughout |
| Original and photographic | 4 | 3 | **5** |
| Storytelling | 4 | 4 | **5** |
| 390 px touch usability | 4 | 2 | **5** |
| Accessibility (higher = safer) | 4 | 2 | **5** |
| Tier 3/4 quality | 4 | 3 | **5** |
| Cost / Tier 2 frame-time risk | 3 (native-density fill) | 3 | **5** (2 draw calls, 0 textures) |
| Owner-run fit | 4 | 4 | **5** |
| **Total / 40** | 30 | 23 | **40** |

v3 lowers A and B's cost scores because native-density rendering is now required (§1.4). C's cost score rises because it
now has no textures and 2 draw calls.

### 6.2 Recommendation: Concept C, "The Easel"
1. **The photograph is the native-density DOM image at every moment**, at rest and in motion. WebGL never touches it
   (DEF-01, DEF-13).
2. **Its 3D has a job only 3D can do:** one lamp lighting real blade geometry at two heights, giving travelling
   contact-hardening shadows, cross-shadows, rim light and the slot of light. That is the R9 idea that the light making
   the print defines the space, shown around the photograph (DEF-12, PRD P2).
3. **Its story is authorship:** framing and exposing, with the border as the hang.
4. **It is mobile first:** Full frame, bounded coverage, swipe and tap with button twins, and acknowledgement within
   100 ms.
5. **It has the lowest accessibility risk:** one event per cycle, ≤ 2 per second, sub-threshold falloff, no zoom or blur.
6. **It has the lowest cost:** 2 draw calls, 0 textures, ≤ 6.5 MB GPU on mobile, 0 frames at rest. Its texture transfer
   passes under every reading of Q1.
- **GSAP:** not needed.
- **Renderer:** ADR-0005's three.js (177 KB) fits. The raw WebGL2 option (~23 KB) is for S1-006 to measure (Q3).
- **Fallback:** A.

## 7. Imitation check
Method as in v2: each concept against every `research.md` reference, plus targeted prior-art searches (2026-12-12) for
enlarger/easel web interactions, rangefinder patches, darkroom-development effects and `clip-path: inset()` reveals.
Nothing found is not proof of absence.

| Concept | Nearest known work | Shared | Differs | Verdict |
|---|---|---|---|---|
| A | W8, W5, W7 reveals | Shader progress reveal | Ordered by luminance (development); visitor-triggered; no smooth scroll | Original if the tone order stays legible |
| B | **W2 FOCAL** (drag to turn, point to focus, **tap-to-focus on phones** with a tap-to-focus viewfinder; reviewer-opened); W3 | Focusing as the interaction, **including tap-to-focus** | Double-image coincidence rather than blur or lens turning | Overlaps prior art in its inputs; not recommended |
| C | **W11–W13 inset reveals** | A rectangular area becomes visible | §4.8a: occluding lit bodies, close-then-open, staggered pairs, ends on the owner crop, Full frame outward, mat, lamp light; visitor-triggered; Tier 3 not clip | Original |
| C | W10 blade shapes; brush-reveal masks | Masks | Rigid, axis-bound, data-driven, lit geometry | Original |
| C | R10/R11, R12 | Selection as authorship; exhibition object | No grid, marks, sprockets or structures | Principle only |
| C | R9 Sugimoto | Light defines the space | No screen, theatre or long exposure | Principle only |
| All | W5/W6 | Planes aligned to DOM, disposal | They take over native scroll; ours keep it | Counter-reference |

## 8. Open questions
- **Q1 (planner, ADR-0017):** which reading of the ADR-0014 "3D textures (transfer)" row binds. **C passes under all three
  readings (0 KB).** The decision still governs A/B and future 3D features, so ADR-0017 should record it. It no longer
  blocks the recommended concept.
- **Q2 (A/B only):** a CORS-clean `<img>` for photo textures. **Not needed for C**, whose canvas never reads image pixels.
- **Q3 (S1-006 measures; planner decides):** raw WebGL2 (~23 KB) vs ADR-0005's three.js (~177 KB) for C's two-draw-call
  overlay. Proposed trigger, for the planner to accept or change:
  - if S1-006 shows the raw build reaches the same frame time and visual result at < 25 % of the three.js chunk size, the
    planner considers an ADR-0005 amendment in S1-009;
  - otherwise three.js stays.
  - Not decided here.
- **Q4:** `fallback_media` is frame 0. Planner to confirm.
- **Q5:** the Tier 4 controller (≤ 1 KB) counts in the 60 KB initial-route budget. UI lane and planner to confirm.
- **Q6:** provisional values (`ease.blade`, durations, 40 ms stagger, 333 ms hold, 2/s budget, −0.14 EV, blade heights 2.0/1.0,
  lamp radius) are finalised in `design/motion/motion-tokens.md` (S1-005).
- **Q7 (S1-006 measurement, DEF-14):** under burst input (held key, 10 taps/s, alternating Prev/Next), measure input →
  visual acknowledgement (target ≤ 100 ms) and input → blade motion (target ≤ 300 ms), in desktop emulation.

## 9. Acceptance criteria and defect map (self-check, P-02)

### 9.1 Acceptance criteria (tasks.json S1-003)
| AC | Where |
|---|---|
| ≥ 3 concepts from named photographic phenomena; no decorative 3D | §2.1, §3.1, §4.1; research §5 |
| 390 px touch first, then desktop; Tier 4 still | A §2.5, §2.6–2.9; B §3.1–3.9; C §4.3a, §4.5 → §4.6, §4.9 (with §4.4a, §4.9a); §1.2, §1.3 |
| T1/2 JS, draw calls, texture memory vs MOTION §3 / ADR-0014 | §1.6, §1.6a, §1.6b; §2.10, §3.10, §4.10 |
| No scroll hijack, snapping or blocking loader | §1.2, §1.3; research PR-5 |
| Accessibility risks (vestibular, flashing, focus) with mitigations | §1.4, §1.5, §1.5a; §2.11, §3.11, §4.11 |
| References with URLs; imitation check | research §1–§3; §7 |
| Recommended concept ≥ 90 | Pending re-review of S1-003-v3 |
| Reduced motion, flashing, parity per concept | §1.3, §1.4, §1.5; §2.11, §3.11, §4.11 |
| Numeric cost per tier | §1.6–§1.6b, §2.10, §3.10, §4.10 |

### 9.2 Defect → resolving section
| Defect | Sev | Review | Status in v3 | Sections |
|---|---|---|---|---|
| DEF-S1-003-01 | high | 01 | Verified in 02; strengthened (photo never in the canvas for C) | §1.3, §1.4, §1.6a, §4.4, §4.4a, §6.2 pt 1 |
| DEF-S1-003-02 | high | 01 | Verified in 02; falloff removed from the event count with proof | §1.5, §1.5a, §4.3, §4.5, §4.11 |
| DEF-S1-003-03 | medium | 01 | Verified; retained | §4.8a, §7 |
| DEF-S1-003-04 | medium | 01 | Verified; C is now 0 KB under all readings | §1.6b, §8 Q1 |
| DEF-S1-003-05 | medium | 01 | Verified; retained (plus off-screen decode, DEF-16) | §1.3, §4.9 |
| DEF-S1-003-06 | medium | 01 | Verified; retained | §1.4, §4.6, §4.11 |
| DEF-S1-003-07 | medium | 01 | Verified; retained | §1.2, §4.9a |
| DEF-S1-003-08 | low | 01 | Verified; retained | §4.3 |
| DEF-S1-003-09 | low | 01 | Verified; retained (DOM rest blades; canvas hidden at rest) | §1.4, §4.4, §4.8 |
| DEF-S1-003-10 | low | 01 | Verified; retained | §1.2 |
| DEF-S1-003-11 | low | 01 | Verified; retained | §7, §3.12; research W2, §6 |
| **DEF-S1-003-12** | medium | 02 | **Resolved, option (a):** "The lamp through the aperture", with frame descriptions at 390 px and desktop, cost, a T1/T2 vs T3 perception table, and the Q3 raw-WebGL2 option recorded with a trigger, not decided | **§4.3a**, §4.7, §4.8, **§4.8b**, §4.10, §4.12, §6.2 pt 2, §8 Q3 |
| **DEF-S1-003-13** | medium | 02 | **Resolved:** overlay mode; photo always DOM; 0 textures; memory and transfer recomputed; Q2 removed for C | **§1.4**, **§1.6a**, §1.6b, **§4.4**, §4.4a, **§4.7**, **§4.10** |
| **DEF-S1-003-14** | low | 02 | **Resolved:** falloff capped at −0.14 EV (max change 0.0925 < 0.10, no longer an event); ack ≤ 100 ms; worst wait ≤ 280 ms; S1-006 latency measurement | **§1.5**, **§1.5a** rules 2 and 7, §4.4, §4.11, §8 Q7 |
| **DEF-S1-003-15** | low | 02 | **Resolved:** paper sheet under the outgoing print; photo → paper → photo = one event; re-rated | **§2.3**, **§2.5**, **§2.11** |
| **DEF-S1-003-16** | low | 02 | **Resolved:** Tier 4 off-screen decode and one-step swap; `dominant_color` only on failure or a 3 s timeout; sketches show 0 px side baseboard | **§1.3**, §1.2, §4.5, §4.8a, **§4.9** sketches |

### 9.3 Budget check (estimates, not measurements)
| Concept | T1/2 JS three.js, no GSAP / GSAP / raw WebGL2 (≤ 250; 212) | T3 JS ≤ 30 | Draw calls T1 / T2 | GPU T1 desktop / T1 mobile / T2 / T3 (≤ 128 / 128 / 64 / 16 MB) | 3D texture transfer E / X / S |
|---|---|---|---|---|---|
| A | 173 / 199.4 / ~19 ✓ | 4 ✓ | 2 / 2 ✓ | ≈ 108.5 (native 1920 w: 3 × 29.5 + 20) / 39.5 / 39.5 / 14.0 ✓ (2× overhead fails T1 desktop and T2) | ✓ / ✓ / ✗ |
| B | 174 / 200.4 / ~20 ✓ | 5 ✓ | 3 / 3 ✓ | same as A | ✓ / ✓ / ✗ |
| **C** | **177 / 203.4 / ~23 ✓** (top of range 192 / 218.4: the GSAP variant is over 212, hence no GSAP) | **6 ✓** | **2 (5) / 2 ✓** | **20.4 / 6.5 / 3.4 / 14.0 ✓** | **0 / 0 / 0 ✓** |
