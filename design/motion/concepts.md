# S1-003 — Three photography-derived motion concepts

- **Task:** S1-003 · **Owner:** motion-designer · **Version:** **S1-003-v2** · **Date:** 2026-12-12 · **Status:** ready for
  creative re-review (recommended concept: **C, "The Easel"**; fallback A)
- **Supersedes:** S1-003-v1 (commit 9be4d56), rejected in REV-S1-003-01 (80.0). §0 lists every change. §9 maps every
  defect id to the section that resolves it.
- **Inputs:** MOTION-STANDARDS §1–§6; QUALITY-STANDARDS §1; PRODUCT-REQUIREMENTS §4–§5 (P1, P2); UD-001 (390 px touch on
  mid/low-end Android on Indian 4G is the reference); UD-002 (Pattern A Contact button, no prices); ADR-0005 (raw Three.js
  + GLSL lazy chunk, GSAP optional behind an adapter, no Lenis, no scroll-jacking); ADR-0014 (budgets); S0-002 §1, §5–§7;
  S0-005 §3.1 and §4.2–§4.4 (`signature.experience`, motion variants); R-002, R-030, R-031; `research.md` (refs R*, W*, E*,
  principles PR-1…PR-10).
- **Dependency on the UI direction (S1-002, running in parallel):** every surface is named by role (`surface.ink`,
  `surface.paper`, `surface.smoke`, `text.*`), and no colour, font or spacing value is set here. The concepts work with any
  provisional surface. The **geometric constraints** that the UI lane must respect (mat inset, photo coverage at 390 px) are
  stated as constraints in §4.9a.
- **Brand copy:** none is invented. The labels are working UI labels; the wordmark is `PLACEHOLDER — owner to supply`;
  captions and alt text come from the CMS (`media_asset.caption`, `alt_text`).
- **Out of scope:** final tokens, budgets and variant names (S1-005), prototypes (S1-006).

---

## 0. Changes from v1 (REV-S1-003-01)

| Defect | Sev | Change in v2 | Sections |
|---|---|---|---|
| DEF-S1-003-01 | high | **The rest state is the DOM at native density.** At rest the visible photo is always the server-rendered `<img>` chosen by `srcset` at the device's real DPR, and the canvas is hidden. The canvas exists on screen only during a transition, then hands back. Textures are decoded from that same `<img>`, so no second download. Added a 390 px Tier 2 rest-state description. Memory and transfer recomputed. | §1.3, §1.4, §1.6, §4.4, §4.4a, §4.8, §6.2 |
| DEF-S1-003-02 | high | Specified blade and baseboard luminance roles. Every blade cycle now counts as a luminance event. Added a shared **luminance-event budget of ≤ 2 per rolling second** (SC 2.3.1 allows 3) and an **input-coalescing** rule: ignore key repeat; retarget while the blades are closed; hold them closed while inputs keep arriving < 333 ms apart; queue only the latest input. Re-rated flashing in §4.11. | §1.5, §1.5a, §4.3, §4.11 |
| DEF-S1-003-03 | medium | Added the `clip-path: inset()` reveal family to §7, and specified the identity features that survive at every tier, with a 390 px Tier 2/3 sketch. Tier 3 blades are opaque translated bodies, not a clip. | §4.8a, §7, research W11–W13 |
| DEF-S1-003-04 | medium | Texture-transfer table under three readings for every tier, with a mitigation per tier. Flagged as a **blocking planner decision for S1-005/ADR-0017**; not decided here. | §1.6b, §8 Q1 |
| DEF-S1-003-05 | medium | One Tier 4 composition at 390 px: a single matted print. Without JS: a native `<details>` "All n prints" list. With JS: in-place Prev/Next with no hash, no history entry and no page scroll. The horizontal anchor row is removed. | §1.3, §4.9 |
| DEF-S1-003-06 | medium | ←/→ and F are active only while focus is in the stage controls group. Events with modifiers or `repeat` are ignored. | §1.4, §4.6, §4.11 |
| DEF-S1-003-07 | medium | Mat inset, photo sizes and minimum coverage at 390 px, stated as a UI-lane constraint. | §1.2, §4.9a |
| DEF-S1-003-08 | low | **Press-and-hold removed.** Full frame is a button (and F within the stage controls). | §4.3 |
| DEF-S1-003-09 | low | The rest surround is DOM at every tier. Tier 1 extras exist only during transitions and converge to the DOM rest values within a stated tolerance before handing back. The desktop pointer tilt is **removed**: it needed the canvas at rest. | §1.4, §4.7, §4.8 |
| DEF-S1-003-10 | low | Swipes starting within 20 px of either viewport edge are ignored. | §1.2 |
| DEF-S1-003-11 | low | Corrected the B row in §7 (FOCAL also has tap-to-focus on phones). Opened every reference S1-005 is expected to cite (research §6). | §7, research |

Also changed: Full frame is now a blade cycle (close, re-lay the print under cover, open), because showing the whole frame
needs the photo re-scaled, and a visible zoom would be vestibular motion. Shared runtime JS rises from 4 to 5 KB (handoff
and coalescing).

---

## 1. Ground rules shared by all three concepts

### 1.1 Content contract (from S0-005 §4.3 `signature.experience`)
- `fallback_media` (one image, lcpCandidate) is **frame 0** at every tier. It is server-rendered as a real `<img>` with
  `fetchpriority="high"`, so the LCP is always a photograph and never depends on JS or WebGL (Q4).
- `source_media` (3–12 images, alt text required) follows as frames 1…n. If `fallback_media` is also in `source_media`, it
  appears once, as frame 0.
- Per frame the concepts use only existing fields: renditions (AVIF/WebP ladder 320…1920), `width`/`height`,
  `focal_point`, `crops[breakpoint]`, `dominant_color`, `lqip`, `alt_text`, `caption`. **No new asset type** (PR-4).

### 1.2 Stage placement at 390 × 844 (mobile first)
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│  header 56 px, fixed, never covered by the stage
├─────────────────────────────────────┤
│░┌─────────────────────────────────┐░│  stage: 390 × H, H = min(488, 78svh − 56) px (4:5 at 390 × 844)
│░│  photo window ≤ 366 × (H − 24)  │░│  mat inset 12 px per side (constraint §4.9a)
│░│  (DOM <img> at rest; canvas      │░│
│░│   only during transitions)       │░│
│░└─────────────────────────────────┘░│
├─────────────────────────────────────┤
│ caption (CMS) · 2 lines max         │
│ [‹ Prev]     3 / 7     [Next ›] [*] │  stage controls group; 44 px targets; [*] = concept control
└─────────────────────────────────────┘
```
- The stage is a normal block in the page flow. The canvas is a child of the stage (`position: absolute` inside it), so
  **native scroll moves it**. No fixed full-screen canvas, no scroll listener that moves anything, no smooth-scroll
  library, no snap (PR-5, MOTION §1.3).
- The stage never covers the header or the Contact button, and it has a fixed height for all frames (no layout shift,
  CLS 0).
- **Touch:** `touch-action: pan-y` on the stage, so vertical swipes always scroll the page natively. A horizontal swipe is
  recognised only when it **starts more than 20 px from either viewport edge** (the OS back/forward gesture zone,
  DEF-10), |dx| ≥ 24 px, and |dx| ≥ 1.5·|dy|. The image has no long-press behaviour of its own, so the OS long-press
  (save image, context menu) is left untouched.
- DOM order is header (skip link, wordmark, Contact, menu) → stage → stage controls → rest of page. The Contact button is
  reached by keyboard **before** the stage and never passes through it (R-030 trigger).

### 1.3 Layers and the rest-state rule (PR-1, PR-10; DEF-01, DEF-05)
**One DOM composition is the base and the rest state at every tier.** It is the Tier 4 composition (§4.9 for C), rendered
by the server:
- a stage `<section>` with a single `<figure>`: `<picture>` with AVIF/WebP `srcset` and `sizes` matching the photo window,
  an `<img alt>`, and a `<figcaption>`;
- the concept's surround (for C: baseboard, mat, four blade elements with a static edge shadow);
- the stage controls group.

Frame 0 is eager; nothing else is fetched up front.
- **No JS:** the stage shows frame 0 only. Below the controls a native `<details>` (closed by default, summary
  "All n prints", working label) lists frames 1…n as matted prints with `loading="lazy"`. Opening it expands in place: no
  page jump, no history entry. The Prev/Next and Full-frame buttons are not rendered without JS. Every photograph and
  caption is still reachable.
- **Tier 4 with JS:** a stage controller of ≤ 1 KB gzip, part of the shell and not motion JS, so 0 KB motion JS. It hides
  the `<details>` list, renders Prev/Next (and C's Full frame), and swaps the frame **in place**:
  - `srcset`, `sizes`, `alt` and caption are replaced; the stage background shows `dominant_color` until the new image has
    decoded; then it appears with no transition.
  - No URL hash, no `pushState`, no history entry. Focus stays on the pressed button, the page does not scroll, and the
    stage height is fixed.
  - A polite live region announces the settled frame: "Frame 3 of 7: <alt>".
- **Tier 3 (CSS/2D, ≤ 30 KB motion JS):** the same DOM, animated with WAAPI on `transform` and `opacity` only.
- **Tier 1/2 (lazy WebGL chunk):** imported only after FCP + idle, only when the tier is 1/2 and the stage is within one
  viewport height (IntersectionObserver, `rootMargin: 100% 0px`). **The canvas is hidden at rest.** It appears only for
  the duration of a transition and hands back to the DOM at the end (§1.4). Until the chunk has loaded, the Tier 3/4
  behaviour is fully usable. **There is no loader at any point.**
- The canvas is always `aria-hidden="true"`. The accessible content (images with alt, captions, controls) is HTML at every
  tier.

### 1.4 Runtime rules (apply to A, B and C)
- **Rest-state handoff (DEF-01).** At rest, what the visitor sees is the DOM `<img>` at **native device density**, the
  rendition `srcset` picks for the real DPR. On a 390 px phone that is 640 w at DPR 1.5, 828 w at DPR 2, and 1080 w at
  DPR 2.6–3. The canvas is `visibility: hidden` and its render loop is stopped.
  - **Into the canvas:** on an input, the canvas draws its first frame matching the DOM rest state (same crop rectangle and
    surround positions within ±0.5 CSS px), becomes visible in the same rAF, and the motion begins on that frame. Any
    resolution difference (canvas DPR is capped at 2 / 1.5) exists only while the photo is moving or being covered.
  - **Out of the canvas:** during the transition the DOM is updated underneath. The new `srcset` is set and `img.decode()`
    is awaited before the reveal starts (§4.4). At the end of the transition the canvas draws the final state at the DOM
    rest values, then is hidden in the next rAF. The handoff tolerance is ±0.5 CSS px for geometry and ΔE00 ≤ 1 for
    surround colours. Tier 1-only detail (grain, bevel highlight, dynamic penumbra) is faded to the DOM rest values over
    the last 120 ms of each transition (DEF-09).
  - **Texture source:** `createImageBitmap(img)` from the decoded DOM image, resized to the tier's long-edge cap (§1.6).
    The canvas therefore never downloads anything of its own. This requires the `<img>` to be CORS-clean (Q2).
- **Render on demand (PR-8):** frames are drawn only during a transition. At rest, 0 frames per second. The loop also
  stops when the stage is offscreen or `document.hidden`.
- **Interruptible (PR-7):** one progress value per transition, one owner per uniform or property. Input handling follows
  §1.5a.
- **Keyboard scope (DEF-06, SC 2.1.4):**
  - ←/→ (and F in C) are handled by a `keydown` listener on the **stage controls group** (`role="group"`, labelled), so they
    act only while focus is inside that group. No document-level key handler exists.
  - Events with `ctrlKey`, `altKey`, `metaKey` or `shiftKey`, and events with `repeat === true`, are ignored. A held arrow
    key moves one frame.
  - Buttons keep native Enter/Space activation.
- **Context loss:** on `webglcontextlost`, call `preventDefault` and stop. If a transition was running, it completes on the
  Tier 3 DOM path, because the DOM is always the truth. On `webglcontextrestored`, rebuild from the registry. After a
  second loss, or a failed restore, the stage stays at Tier 3 for the session; on a failure at Tier 3 it falls to Tier 4.
- **Disposal:** one GPU registry (ADR-0005). Unmount or route change disposes all textures, geometries, materials and
  programs. Textures outside the window {previous, current, next} are disposed as the visitor moves.
- **Colour fidelity:** sRGB textures, sRGB output, no tone mapping, so the canvas's last frame matches the DOM it hands
  back to.
- **Runtime tier changes:** a 2 s rolling frame time is sampled only while frames are being drawn. A downgrade applies at
  the next rest state, never mid-transition. Thresholds are final in S1-005.
- **Reduced motion:** `prefers-reduced-motion: reduce` (CSS and JS, live `change` listener) or the visible site
  "Reduce motion" control → Tier 4. Frame changes are instant (§1.3).
- **No autoplay:** no concept advances by itself. The only motion not directly requested is one optional ≤ 1.2 s entry
  reveal when a stage **below the fold** first becomes ≥ 50 % visible (never for frame 0 at the top, the LCP). That is
  well under SC 2.2.2's 5 s.

### 1.5 Flash rule (SC 2.3.1, R-030; DEF-02)
Definitions (research E11): a flash is a pair of opposing relative-luminance changes of ≥ 10 % of maximum luminance where
the darker state is < 0.80. The area condition is 25 % of a 10° field (≈ 341 × 256 px at 1024 × 768). **A 390 px stage
(390 × 488 ≈ 58 % of a 390 × 844 viewport) always exceeds the area condition, so every concept must comply by frequency.**
- **Luminance event:** any transition step that changes luminance by ≥ 10 % over ≥ 25 % of the stage. For C, each blade
  cycle (cover, then uncover) counts as **1 event**, and an exposure ramp counts as **1 more event**. For A, a
  development counts as 1. For B, a cross-fade between two photos counts as 1. These are conservative: an event is counted
  even when the actual photos would differ by less.
- **Budget: at most 2 luminance events in any rolling 1000 ms** (SC 2.3.1 allows 3; 2 leaves a margin). It is enforced by
  a token bucket in the shared runtime, at Tiers 1–3. Tier 4 has no animation, but a fast series of in-place swaps can
  still change luminance, so the Tier 4 controller applies the same budget by coalescing (§1.5a).
- When no token is available, the transition does not start. The input is coalesced (§1.5a).
- No transition alternates light and dark more than once. No saturated-red full-field change at any tier.

### 1.5a Input coalescing (all concepts; DEF-02)
1. `keydown` with `repeat === true` is ignored. Taps, swipes and key presses are all just "go to frame k" requests.
2. The **target is always the latest request**. Skipped frames are not shown, not fetched and not announced; the counter
   "n / m" updates immediately.
3. A request that arrives while a transition is **covering** (C: blades closing or closed; A: outgoing print leaving; B:
   cross-fade first half) only retargets it. No new event, no extra cycle.
4. **Hold-closed (C):** while requests keep arriving < 333 ms apart, the blades stay closed. They open once, on the latest
   frame, 333 ms after the last request (and only after that frame's `decode()` resolves, §4.4).
5. A request that arrives while a transition is **revealing** (C: blades opening; A: developing; B: focusing) completes the
   reveal in ≤ 120 ms if a token is free, then starts the next transition. If no token is free, it is queued; only the
   latest queued request is kept and it starts when a token frees (≤ 1000 ms).
6. A held key or a burst of 20 taps therefore produces at most 2 luminance events per second and one final settled frame.

### 1.6 Budget accounting model and assumptions (used by every cost table)
- **JS (gzip), Tier 1/2 chunk = three.js subset + shared runtime + concept scene/GLSL (+ GSAP core if used).**
  - three.js subset (WebGLRenderer, Scene, Camera, Mesh, Plane/BoxGeometry, ShaderMaterial, Texture): **planning value
    160 KB**, plausible range 140–175 KB, unmeasured. The 185.7 KB whole-entry figure is the upper bound. S1-006
    pre-signals it; S2-009 gates it (PD-003).
  - Shared runtime (TierController, GPU registry, context loss, gesture/keyboard input, rest handoff, luminance token
    bucket and coalescing): **5 KB** (v1: 4 KB).
  - Own tween helper: **1 KB**. **GSAP core:** 27.4 KB, optional (ADR-0005, C-0005-2). Both variants are shown.
  - Limit: **≤ 250 KB gzip**, with a planning ceiling of **≤ 212 KB** for the 15 % margin (C-0005-1).
  - Tier 4 stage controller: ≤ 1 KB gzip, counted in the 60 KB initial-route budget (Q5), not in motion JS.
- **Rendition at rest (native density, 390 px, photo window 366 CSS px wide):** DPR 1.5 → 640 w (≤ 40 KB); DPR 2 → 828 w
  (≤ 100 KB); DPR 2.6–3 → 1080 w (≤ 180 KB, the ADR-0014 mobile full-view budget). Desktop T1 → 1920 w (≤ 400 KB).
  Worst-case mobile = **1080 w, ≤ 180 KB**.

#### 1.6a GPU memory
Assumptions: RGBA8 with mip chain = w·h·4·4/3; worst case a 2:3 portrait. The texture is decoded from the DOM image and
resized to a long-edge cap: **T1 1600 px, T2 1280 px**. The cap only affects the canvas, which is on screen only during
motion; the rest state is native (DEF-01). Window = 3 resident textures. Drawing buffer ≈ 8 B/px, with no stencil per E1.
T3 holds decoded DOM bitmaps (no mips) for the current and next frame only; the previous frame's `src` is released after
its transition.

| Tier (reference) | Texture (2:3 worst case) | Per texture | Resident | Drawing buffer | **Total** | With E2 2× texture overhead | Limit |
|---|---|---|---|---|---|---|---|
| T1 desktop (stage ≤ 1200 CSS px, DPR ≤ 2, buffer ≤ 2.5 Mpx) | 1920 w → 1067 × 1600 | 9.1 MB | 3 → 27.3 MB | 20.0 MB | **47.3 MB** | 74.6 MB | 128 MB |
| T1 mobile (390 px, DPR ≤ 2) | 1080 w → 1067 × 1600 | 9.1 MB | 3 → 27.3 MB | 6.1 MB (780 × 976) | **33.4 MB** | 60.7 MB | 128 MB |
| T2 mobile (390 px, DPR ≤ 1.5) | 1080 w → 853 × 1280 | 5.8 MB | 3 → 17.5 MB | 3.4 MB (585 × 732) | **20.9 MB** | 38.3 MB | 64 MB |
| T3 mobile (DOM, no WebGL) | 1080 w decoded, 1080 × 1620 | 7.0 MB | 2 → 14.0 MB | — | **14.0 MB** | — | 16 MB |

(v1's T1-desktop 2× case of 129 MB is gone, because the cap could drop to 1600 px once the canvas stopped being the rest
state.)

#### 1.6b Texture transfer under three readings (DEF-04)
**This is a blocking planner decision for S1-005/ADR-0017.** The spec below works under readings E and X. It cannot meet
reading S without either cutting owner content or giving up native-density rest (DEF-01). This document does not choose.
- **Reading E (eager):** bytes the motion layer fetches without the visitor navigating, i.e. stage start plus a
  prefetch of the next frame. Frame 0 is the LCP image and is already loaded.
- **Reading X (canvas-exclusive):** bytes fetched *only* for the 3D layer. Under v2 this is **0 KB at every tier**, because
  the canvas decodes the DOM images the page shows anyway, and those images fall under the ADR-0014 image budgets
  (full-view ≤ 180 KB mobile, ≤ 400 KB desktop).
- **Reading S (whole session):** all frames a visitor could view, frames 1–11 of a 12-frame signature, at native density.

Prefetch rule (readings E and S): prefetch frame n+1 (`<link rel="preload" imagesrcset imagesizes>`) only if its expected
rendition fits the tier's eager budget. T3 on DPR > 2 therefore does not prefetch, and T4 never prefetches.

| Tier | Limit | E: eager | X: canvas-only | S: 12-frame session (worst DPR) | S at DPR ≤ 2 | Max frames after frame 0 under S (worst DPR) | Mitigation if S is bound |
|---|---|---|---|---|---|---|---|
| T1 desktop | 800 KB | ≤ 400 KB ✓ | 0 ✓ | 11 × 400 = 4,400 KB ✗ | — | 2 | Cap at 3 frames, or 1440 w signature renditions (not in the ADR-0008 ladder) |
| T1 mobile | 800 KB | ≤ 180 KB ✓ | 0 ✓ | 11 × 180 = 1,980 KB ✗ | 11 × 100 = 1,100 ✗ | 4 | Cap at 5 frames, or force 828 w (softer at DPR 3, reopening DEF-01) |
| T2 mobile | 300 KB | ≤ 180 KB ✓ | 0 ✓ | 1,980 KB ✗ | 1,100 ✗ (DPR 1.5: 440 ✗) | 1 | Cap at 2 frames, or 640 w (softer, reopens DEF-01) |
| T3 mobile | 100 KB | ≤ 100 KB ✓ (prefetch only at DPR ≤ 2) | 0 ✓ | 1,980 KB ✗ | 1,100 ✗ | 0 | Show only frame 0, which loses owner content (violates S0-005's 3–12 frames) |
| T4 | — | 0 ✓ | 0 ✓ | as a gallery | — | — | — |

The same figures apply to any photo gallery on the site. That is why readings E or X look like the intent of ADR-0014's
"3D textures" row, but the binding belongs to the planner (Q1).

None of the three concepts adds a texture of its own; all extra surfaces are procedural. The tables apply to A, B and C
alike, and each concept's cost table lists only its deltas.

---

## 2. Concept A — "Developing Tray"

### 2.1 Phenomenon
**Latent image and print development** (R1–R3). An exposed print holds an invisible latent image. In the developer the
most-exposed areas (the print's shadows) gain density first, mid-tones follow, highlights stay paper-white longest, and
the stop bath fixes the result.

### 2.2 Narrative
The stage is a darkroom tray on the `surface.ink` ground. Every photograph the visitor asks for is "printed for them": it
arrives as a blank sheet in the page's paper tone and develops, **shadows first**, into the exact photograph. Then it stops
and the DOM print takes over. The frames are one darkroom session, and the visitor sets its pace.

### 2.3 Signature interaction
**Pull the next print.** A horizontal swipe (or Next, or → within the stage controls) slides the current print 24 px out of
the tray with a fade, and a fresh sheet develops in its place. Requests are coalesced per §1.5a.

### 2.4 How photographs are revealed
- Tone-ordered shader (PR-3): for each pixel with final luminance L, `k = smoothstep(onset(L), onset(L) + 0.4, p)` with
  `onset(L) = 0.6·L`; output = `mix(paperTone, photo, k)`. At p = 1 the canvas equals the texture, and it hands back to
  the native-density DOM `<img>` (§1.4).
- Frame 0 never develops. A develop on entry happens only for a below-the-fold stage, once.

### 2.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 at rest (DOM). The visitor swipes left; the canvas takes over at parity. |
| 0–280 | Frame 2 moves 24 px left and fades out. A sheet in `surface.paper` tone fades in (frame 3 aspect). |
| 280–1380 | Development p 0→1 (1100 ms, ease-out): shadows around 330 ms, mid-tones around 700 ms, highlights settle at 1380 ms. |
| 1380 | Stop. Handoff to the DOM `<img>` (native density). Caption fades in (150 ms). Loop stops. |
```
  t=300 ms              t=700 ms              t=1380 ms
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   (paper)   │  →   │ ▓▓▓  ▒▒     │  →   │ ▓▓▓▒▒▒░░  · │
│      ▓      │      │ ▓▓▓▓▒▒▒  ░  │      │ ▓▓▓▓▒▒▒░░ · │
└─────────────┘      └─────────────┘      └─────────────┘
 shadows begin        mid-tones            final; DOM takes over
```

### 2.6 Desktop enhancement
Wider tray margins. Tier 1 adds an uneven development front (amplitude ≤ 0.08 in `onset`) suggesting agitation. There is
no pointer-follow effect.

### 2.7 Scene and shader outline
Orthographic camera; tray quad; outgoing and incoming print quads (2 textures during transitions). Only T1 adds a wet-edge
band (16 px, ≤ 2 px refraction) on the outgoing print.

### 2.8 Tiers
| Tier | Rendering | DPR (canvas, transitions only) | Shader | Downgrade (provisional) |
|---|---|---|---|---|
| 1 | Tone-ordered develop + agitation + wet edge | ≤ 2 | `develop.full` | > 16.7 ms rolling → T2 at next rest |
| 2 | Tone-ordered develop | ≤ 1.5 | `develop.lite` | > 20 ms → T3 |
| 3 | DOM: incoming `<img>` opacity 0→1 over the paper sheet (600 ms); outgoing translate 24 px + fade | — | WAAPI | long task > 200 ms → T4 |
| 4 | Static still (§2.9); instant swaps per §1.3 | — | none | — |

### 2.9 Tier 4 art-directed still
The photograph as a print with an even paper border (UI token, inside the §4.9a inset constraint) on the `surface.ink`
tray ground, with a static soft shadow. The CMS caption sits beneath it as a print label with "n / m". Layout per §1.3.

### 2.10 Cost estimate (assumptions §1.6; deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween | 160 + 5 + 7 + 1 = **173 KB** | same chunk | **4 KB** | 250 (212) / 30 | ✓ |
| Chunk JS gzip, with GSAP | 160 + 5 + 7 + 27.4 = **199.4 KB** | same | — | 250 (212) | ✓ |
| Draw calls (transition; 0 frames at rest) | 3 | 2 | 0 | 100 / 50 / 15 | ✓ |
| Texture memory / transfer | §1.6a / §1.6b | §1.6a / §1.6b | §1.6a / §1.6b | | ✓ under E and X |
| Build effort | ~4 builder-days | | | | |

### 2.11 Accessibility
| Risk | Rating | Mitigation |
|---|---|---|
| Vestibular | Low | Only a 24 px slide plus opacity. |
| Flashing | Low (after §1.5) | Each development is 1 luminance event; ≤ 2 per second, coalesced per §1.5a. |
| Focus | Low | Canvas `aria-hidden`; scoped keys (§1.4); focus never moves; live region. |
| Viewing obstruction | Medium | The photo is incomplete for 1.1 s per requested frame. Any input completes it. Frame 0 never develops. |
- **Reduced motion:** Tier 4. **Parity:** swipe ↔ Prev/Next ↔ ←/→ (scoped). No drag required.

### 2.12 Risks
Slower browsing than a plain gallery. Tone order is subtle on low-contrast images. Close to the generic reveal family (W8)
if the tone order is not legible.

---

## 3. Concept B — "Coincidence"

### 3.1 Phenomenon
**The coincidence rangefinder** (R4, R5). A semi-silvered mirror overlays a second view of the scene in a central patch,
and focus is found when the two images **coincide**.

### 3.2 Narrative
The visitor focuses each photograph where the photographer's attention was (`focal_point`). When the ghost aligns, the patch
dissolves and the photograph is whole: "look where I looked".

### 3.3 Signature interaction
On a new frame, a patch (30 % × 22 % of the stage, centred on `focal_point`, clamped inside the frame) shows the photo plus a
45 %-weight copy offset horizontally by up to 12 px (390) or 20 px (desktop). Dragging horizontally turns the "focus
ring". Tapping the patch, the "Focus" button, or waiting 400 ms auto-focuses (600 ms). At coincidence the patch fades
out, and the canvas hands back to the DOM (§1.4).

### 3.4 How photographs are revealed
Frame change: 200 ms opacity cross-fade (1 luminance event, §1.5), then the patch appears unfocused and focus is found.
Outside the patch the photograph is never altered. On desktop Tier 1 only, the offset may follow the stage's position in
the viewport, read-only (W4). This is off on touch.

### 3.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0–200 | Cross-fade to frame 4; patch outline in, ghost offset 12 px. |
| 200–600 | Waiting; a drag moves the ghost (1:0.25 ratio, with friction). |
| 600–1200 | Auto-focus 12 → 0 px. |
| 1200–1500 | Patch fades out, caption in; DOM handoff. Loop stops. |

### 3.6–3.8 Desktop, scene, tiers
Desktop: scroll-observed focus (T1). Scene: one photo quad (2 fetches inside the patch), one outline quad, and a second
photo quad during the cross-fade.

| Tier | Rendering |
|---|---|
| 1 | Ghost, glow, 6 % outside dim while unfocused (0 at lock), desktop scroll observation |
| 2 | Ghost only |
| 3 | DOM patch box with a second `<img>` copy at 45 %, `translateX` |
| 4 | Clean photograph |

Downgrade thresholds are as in A.

### 3.9 Tier 4 art-directed still
A clean photograph with **bright-line corner marks in the mat**, outside the image, like a viewfinder's frame lines. The
caption is aligned to the left frame line. Layout per §1.3.

### 3.10 Cost estimate (deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween / GSAP | 160 + 5 + 8 + 1 = **174 KB** / **200.4 KB** | same chunk | **5 KB** | 250 (212) / 30 | ✓ |
| Draw calls (transition) | 3 | 3 | 0 | 100 / 50 / 15 | ✓ |
| Texture memory / transfer | §1.6a / §1.6b | | | | ✓ under E and X |
| Build effort | ~6 builder-days | | | | |

### 3.11 Accessibility
| Risk | Rating | Mitigation |
|---|---|---|
| Vestibular / visual discomfort | **Medium-high**: a double image where the visitor looks | Offset ≤ 12 px, ghost ≤ 45 %, auto-focus ≤ 1.2 s, no scroll-linked change on touch. |
| Flashing | Low | Cross-fades only; §1.5 and §1.5a. |
| Focus (keyboard) | Low-medium | "Focus" button (the SC 2.5.7 alternative to dragging); scoped keys. |
| Viewing obstruction | **High**: the patch sits on the subject until focused | Auto-focus; conflicts with PR-2 by design. |
- **Reduced motion:** Tier 4. **Parity:** drag ↔ Focus button / tap ↔ Enter; swipe ↔ Prev/Next ↔ ←/→.

### 3.12 Risks
The double image can read as a defective photograph, and the patch obstructs the subject. It is the **closest to prior
art**: FOCAL has drag-to-turn and also tap-to-focus on phones (§7).

---

## 4. Concept C — "The Easel" (recommended)

### 4.1 Phenomenon
**Projection printing with an enlarger and a masking easel** (with R9's principle that the light source defines the
space). The enlarger lamp projects the negative onto paper held flat by an easel. The easel's **four movable blades** set
the print's borders, which is the framing and crop. The paper under the blades stays white and becomes the border. Light
falls off toward the corners (cos⁴ law), and the blades' raised edges cast soft shadows because the lamp is not a point
source.

### 4.2 Narrative
"Every frame is a decision." The stage is the easel on the enlarger baseboard. For each photograph the visitor watches the
two acts that make a print: the **blades set the photographer's framing**, and **light exposes the print**. The white
border the blades leave is the exhibition mat, so each print arrives already hung. The 3–12 frames are the owner's
selection, printed one at a time in the owner's order (PR-6, R10, R12).

### 4.3 Signature interaction
1. **Next print.** Swipe, Prev/Next, or ←/→ within the stage controls. The blades close to a narrow centred aperture, the
   print changes under cover, light exposes the new one, and the blades open to its framing. Coalesced per §1.5a.
2. **Full frame.** On a phone, a landscape frame in the 4:5 stage is shown at the owner's mobile crop (`crops.mobile`, if
   set) or whole.
   - The **"Full frame"** toggle (a button with `aria-pressed`, also F within the stage controls) runs one blade cycle:
     close, re-lay the print at its whole-frame scale under cover, open to the full aspect with mat above and below. No
     exposure ramp. Toggling back is the same cycle to the owner's crop.
   - The print is never zoomed visibly; any scale change happens under closed blades.
   - If the owner set no mobile crop, the default is full frame and the toggle is hidden.
   - **Press-and-hold is not used** (DEF-08), so the OS long-press keeps working.
3. **No pointer-follow effect at any tier.** The v1 desktop tilt was removed (DEF-09): it needed the canvas at rest.

### 4.4 How photographs are revealed
- **Close (240 ms, `ease.blade` in):** each blade moves along its own axis to an aperture ≤ 12 % of the stage width. The
  long-edge pair leads the short-edge pair by 40 ms, as the two blade pairs of a real easel are moved separately. This
  timing is part of the identity (§4.8a).
- **Under cover:** the canvas swaps the texture. Underneath, the DOM's `srcset`/`sizes`/`alt`/caption are updated, the
  DOM blades are set to the new crop, and `img.decode()` is awaited. If the decode has not resolved, the blades **stay
  closed** (the aperture shows `dominant_color`) for up to 800 ms. After that they open onto the `lqip` and the photo
  appears with a 150 ms opacity fade when decoded, a case limited to slow networks.
- **Exposure (420 ms, `ease.exposure`, only if a luminance token is free, §1.5):** a lens-falloff vignette, −0.6 EV at the
  corners and 0 at the centre, shrinks to exactly 0. There is no full-field brightness ramp.
- **Open (480 ms, `ease.blade` out, no overshoot):** the blades open to the frame's crop rectangle (owner crop or full
  frame).
- **Handback:** the canvas's last frame equals the DOM rest state (§1.4 tolerance); the canvas is hidden; the DOM shows the
  native-density photo.

### 4.4a Rest state at 390 px, Tier 2 (DEF-01)
On a 390 × 844 Tier 2 phone at DPR 2.75, with a 4:5 frame at rest:
- **The canvas is `visibility: hidden` and no WebGL pixel is on screen.** The render loop is stopped; the GPU keeps the
  three window textures (§1.6a).
- **The photo** is the DOM `<img>` showing the 1080 w AVIF that `srcset` picked for `sizes="366px"` at DPR 2.75. It is
  366 × 458 CSS px, i.e. 1007 × 1260 device px, from a 1080 × 1350 source, so it is downsampled and never upscaled. It is
  identical to what a plain HTML page would show.
- **The surround** is DOM:
  - baseboard: the page surface, visible only above and below the easel on 390 px;
  - mat: `surface.paper`, 12 px inset;
  - four blade elements at the crop, in the mat tone with a static edge shadow ≤ 6 px.
- **The caption and controls** are HTML.

The same is true at Tier 1, where only the transition canvas DPR differs (≤ 2), and at Tier 3, which has no canvas.

### 4.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 (portrait) at rest (DOM). The visitor swipes left from mid-stage (more than 20 px from the edge). The canvas appears at parity. |
| 0–240 | Long-edge blades close first, short-edge blades 40 ms later. Frame 2 is covered; the stage reads as a blank sheet of paper with a 12 % slot. *(luminance event 1)* |
| 240 | Texture swap; DOM updated underneath; `decode()` already resolved (frame 3 was prefetched). |
| 240–660 | Exposure falloff −0.6 EV → 0. *(event 2; skipped if no token)* |
| 240–720 | Blades open to frame 3's mobile crop. |
| 720 | Handback to the DOM (native 1080 w). Caption fades in (150 ms). Loop stops. |
| (rapid) | Five taps on Next in 800 ms: the blades close once, stay closed while taps arrive < 333 ms apart, and open once on the 5th target, 333 ms after the last tap. That is 1 cycle and no ramp (no token free), so ≤ 2 events in any second. |
```
 t=0 (frame 2)          t=240 (closed)        t=720 (frame 3, crop)    Full frame (one blade cycle)
┌──────────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│ ┌──────────┐ │      │▒▒▒▒▒▒▒▒▒▒▒▒▒▒│      │ ┌──────────┐ │      │              │
│ │          │ │      │▒▒▒▒▒┌──┐▒▒▒▒▒│      │ │  ▒▒▓▓    │ │      │┌────────────┐│
│ │   ▓▓▓    │ │  →   │▒▒▒▒▒│░░│▒▒▒▒▒│  →   │ │ ▒▓▓▓▓▒   │ │  ⇄   ││ ▒▒▓▓▓▓▒░░  ││
│ │   ▓▓▓    │ │      │▒▒▒▒▒└──┘▒▒▒▒▒│      │ │  ▓▓▓▒    │ │      │└────────────┘│
│ └──────────┘ │      │▒▒▒▒▒▒▒▒▒▒▒▒▒▒│      │ └──────────┘ │      │              │
└──────────────┘      └──────────────┘      └──────────────┘      └──────────────┘
 DOM rest               blades (mat tone)     DOM rest, owner crop    3:2 whole, 366 × 244
[‹ Prev]   2 / 7   [Next ›] [Full frame]
```

### 4.6 Desktop enhancement
The stage widens (`stage-full`). More baseboard is visible around the easel, and the caption, "n / m" and controls sit on
the baseboard like a print label. Landscape frames default to full frame. Keyboard: ←/→ and F only within the stage
controls group, with no modifiers and no repeat (§1.4). Tier 1 transitions add bevelled blade edges, dynamic penumbra and
paper grain on the baseboard (§4.8). There is no pointer effect.

### 4.7 Scene graph (Tier 1, during transitions only)
```
Scene
├─ PerspectiveCamera (fov 18°, straight down; near-orthographic so the print is not distorted)
├─ Baseboard   plane, page-surface tone, procedural grain (amplitude → 0 in the last 120 ms)       1 draw
├─ EaselPlate  thin box in the mat tone                                                            1 draw
├─ Print       plane, photo texture (sRGB, unlit), uFalloff, analytic blade shadow                1 draw
└─ Blades ×4   InstancedMesh, bevelled thin box, mat-tone top, per-instance axis offset           1 draw (4 if not instanced)
Uniforms: uCrop, uAperture, uFalloff(EV), uPenumbra (→ DOM shadow width at rest), uGrain (→ 0 at rest)
```
Blade shadows are analytic: distance to each blade edge over a penumbra width. There are no shadow maps and no
post-processing.

### 4.8 Tiers
| Tier | Transition rendering | Canvas DPR | Textures (canvas, §1.6a) | Variant | Rest state | Downgrade (provisional) |
|---|---|---|---|---|---|---|
| 1 | Bevelled blades, dynamic penumbra, falloff, grain; all converge to DOM values in the last 120 ms | ≤ 2 (buffer ≤ 2.5 Mpx) | long edge ≤ 1600 | `easel.full` | DOM, native density | > 16.7 ms rolling while drawing → T2 at next rest |
| 2 | Flat blades with fixed edge shadow (= DOM), falloff, no grain | ≤ 1.5 | ≤ 1280 | `easel.lite` | DOM, native density | > 20 ms (FPS < 50) → T3 at next rest |
| 3 | DOM blades moved by `transform: translate` (WAAPI); static box-shadow edge; falloff as a radial-gradient layer whose opacity animates 1→0; the print is re-laid under closed blades | — | DOM bitmaps (2) | WAAPI transform/opacity | DOM | long task > 200 ms → T4 |
| 4 | none (instant in-place swaps, §1.3) | — | DOM | none | DOM | — |

### 4.8a Identity that survives at every tier, and how it differs from an inset reveal (DEF-03)
| Identity feature | T1 | T2 | T3 | T4 | A `clip-path: inset()` reveal (W11–W13) |
|---|---|---|---|---|---|
| Visible **opaque blade bodies** in the mat tone, which occlude rather than clip, with an edge shadow on the paper | ✓ bevel + dynamic penumbra | ✓ fixed edge shadow | ✓ divs with static box-shadow | ✓ static, at rest | no bodies; the image edge simply moves |
| **Close then open** over the outgoing print (a two-act cycle) | ✓ | ✓ | ✓ | — (instant) | one act: hidden → shown |
| **Staggered pairs:** long-edge blades lead short-edge blades by 40 ms, each on its own axis | ✓ | ✓ | ✓ | — | symmetric inset, single easing |
| **Ends on the owner's crop**, different per frame (aspect changes between frames) | ✓ | ✓ | ✓ | ✓ | ends at `inset(0)`, the full element |
| **Full frame** moves the blades *outward* beyond the crop | ✓ | ✓ | ✓ | ✓ instant | n/a |
| **Paper mat** remains as the hang | ✓ | ✓ | ✓ | ✓ | none |
| **Exposure falloff** (light, not mask) | ✓ | ✓ | ✓ (gradient opacity) | — | none |
| **Trigger** | visitor request | visitor request | visitor request | visitor request | viewport entry, scroll |
| Paper grain, bevel | ✓ (transitions only) | — | — | — | — |

390 px Tier 2/3 frame at t = 120 ms (mid-close), showing what keeps it recognisably an easel:
```
┌──────────────── 390 ────────────────┐
│░┌─────────────────────────────────┐░│  ░ baseboard (page surface)
│░│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│░│  ▒ top blade body, mat tone, edge shadow below it ▁
│░│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│░│
│░│▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁│░│
│░│▒▒▒▒▒▒▏ ▓▓▒▒░░   ▓▓▓▒      ▕▒▒▒▒▒▒│░│  side blades lag 40 ms: still wider than the top/bottom gap
│░│▒▒▒▒▒▒▏  ▓▓▓▒▒░  ▓▓▓▓▒     ▕▒▒▒▒▒▒│░│  photo visible only through the closing window; it never moves
│░│▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔│░│
│░│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│░│  bottom blade body
│░└─────────────────────────────────┘░│  mat edge (12 px inset)
│ caption                       2 / 7 │
│ [‹ Prev]          [Next ›] [Full]   │
└─────────────────────────────────────┘
```

### 4.9 Tier 4 art-directed still (the single Tier 4 composition, DEF-05)
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│
│░┌─────────────────────────────────┐░│  easel: mat 12 px per side (constraint §4.9a)
│░│ ┌─────────────────────────────┐ │░│
│░│ │                             │ │░│  frame photograph, native density, owner crop
│░│ │  photo 366 × 458 (4:5)      │ │░│  or full frame
│░│ │                             │ │░│
│░│ └─────────────────────────────┘ │░│  static blade edge shadow on the mat
│░└─────────────────────────────────┘░│
│  CMS caption                  1 / 7 │  print label
│  [‹ Prev]       [Next ›]   [Full]   │  with JS: in-place swap; no hash, no history, no scroll
│  ▸ All 7 prints                     │  without JS only: native <details>, expands in place
└─────────────────────────────────────┘
```
The still is a print resting in an easel: a gallery-grade, matted photograph with a precise border, a single soft shadow
and a typographic label. It is the same composition Tiers 1–3 come to rest on, so it is the end frame of the signature,
not a degraded state.

### 4.9a Photo coverage constraint at 390 px (DEF-07, for the UI lane)
The stage is 390 × H, with H = min(488, 78svh − 56); H = 488 at 390 × 844.
- **Mat inset:** 12 px per side (UI token, allowed range 8–16 px).
- **Baseboard:** 0 px at the sides below 600 px viewport width, so the easel spans the viewport.
- **Photo window:** at most 366 × 464 CSS px.

| Frame (default state) | Photo size (CSS px) | Share of stage area | Photo width / viewport |
|---|---|---|---|
| 4:5 portrait, or a landscape frame at a 4:5 owner crop | 366 × 458 | 88 % | 94 % |
| 2:3 portrait | 309 × 464 | 75 % | 79 % |
| 1:1 | 366 × 366 | 70 % | 94 % |
| 3:2 landscape, full frame | 366 × 244 | 47 % | 94 % (maximum possible) |
| 16:9 landscape, full frame | 366 × 206 | 40 % | 94 % |

**Constraints:**
- Any frame with a mobile crop, or a portrait or square frame, covers **≥ 70 % of the stage area**.
- Every full-frame landscape uses **≥ 94 % of the viewport width**. Its height is fixed by its aspect, so it cannot be
  larger at 390 px.
- Mat plus baseboard ≤ 16 px per side at 390 px.

Two follow-ups:
- **UI lane / planner (S1-007/S1-008):** consider a server-chosen `stage-inset` aspect (1:1 or 4:3, fixed per section, so
  no layout shift) when most frames are landscape and uncropped.
- **S4 admin:** prompt the owner to set a mobile crop for landscape signature frames.

### 4.10 Cost estimate (deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween | 160 + 5 + 10 + 1 = **176 KB** (top of three.js range: 191 KB) | same chunk | **6 KB** | 250 (212) / 30 | ✓ |
| Chunk JS gzip, with GSAP | **202.4 KB** (top of range: 217.4 KB, over the 212 margin) | same | — | 250 (212) | ✓ at planning value; **recommend no GSAP** |
| Draw calls (transition; 0 frames at rest) | 4 instanced (7 not) | 4 | 0 | 100 / 50 / 15 | ✓ |
| Triangles | ≈ 110 | ≈ 60 | — | — | ✓ |
| Texture memory | 47.3 MB desktop / 33.4 MB mobile (§1.6a) | 20.9 MB | 14.0 MB | 128 / 64 / 16 MB | ✓ |
| Texture transfer | §1.6b: E ≤ 180 KB mobile / ≤ 400 KB desktop; X 0 | E ≤ 180; X 0 | E ≤ 100; X 0 | 800 / 300 / 100 KB | ✓ under E and X; ✗ under S (Q1) |
| Build effort | ~5 builder-days (crop maths shared with `<Picture>`, handoff, coalescing) | | | | |

### 4.11 Accessibility (re-rated, DEF-02)
| Risk | Rating | Analysis and mitigation |
|---|---|---|
| Flashing | **Low** | **Luminance roles:** blade tops and the easel plate are the mat tone (`surface.paper`); the baseboard is the page surface; the edge shadow is ≤ 12 % darker than the mat over ≤ 6 px. **Magnitude:** a cycle changes about 88 % of the stage from the photo to paper and back. Against a dark photo (mean relative luminance well under 0.8) that is a general flash by definition (E11), and the stage is far above the area threshold, so C complies **by frequency**. Each cycle is 1 event and the falloff ramp 1 more. The token bucket caps all of them at **≤ 2 per rolling second** (SC 2.3.1 allows 3). Coalescing (§1.5a) means held keys (`repeat` ignored) and tap bursts produce one held-closed cycle. No saturated red. No alternation within a cycle. |
| Vestibular | Low | Opaque blades translate along one axis each, at most half the stage width, in 240–480 ms. No zoom (Full frame re-lays the print under cover), no camera move, no tilt, no parallax. |
| Focus / keyboard | Low | Canvas `aria-hidden`; controls in DOM order (Prev, Next, Full frame with `aria-pressed`). ←/→/F only within the stage controls group, no modifiers, no repeat (SC 2.1.4). Focus never moves on a frame change; the live region announces only the settled frame. The Contact button precedes the stage. |
| Viewing obstruction | Low | The photo is covered only during a visitor-triggered close. At rest nothing overlays it, and it is the native-density DOM image. |
| Gesture conflicts | Low | Edge dead zone of 20 px; `pan-y`; no press-and-hold; OS long-press untouched. |
- **Reduced motion:** Tier 4, with instant in-place swaps (§1.3).
- **Keyboard/touch parity:** swipe ↔ Prev/Next ↔ ←/→ (scoped); Full frame button ↔ F (scoped). No gesture-only action.

### 4.12 Risks
- **Less immediate "wow" than a shader effect.** Mitigated by craft during transitions (penumbra, falloff, bevel, grain),
  the staggered blade timing, and the UI lane's typography. The reviewer should judge this directly.
- **Rich Tier 1 detail is seen only in motion.** This is the accepted cost of a native-density rest state.
- **Crop data quality:** the default without a crop is full frame, which is safe.
- **Mat contrast vs a paper-dominant UI direction:** re-check in S1-005.
- **Blade timing feel** needs prototype tuning (S1-006).
- **The handoff tolerance** (±0.5 px, ΔE00 ≤ 1) must be measured in S1-006 at DPR 1.5, 2 and 3 (emulation).

---

## 5. Rejected sketches considered in this task
See `research.md` §5: depth-map parallax, DoF/rack-focus blur, shutter iris, long-exposure accumulation, film-look effect
stack, gyroscope tilt.

## 6. Comparison and recommendation

### 6.1 Matrix (5 = best)
| Criterion | A Developing Tray | B Coincidence | C The Easel |
|---|---|---|---|
| Serves the photograph (PR-1, PR-2) | 3: 1.1 s incomplete per frame | 2: patch on the subject | **5**: covered only during a visitor-triggered close; native-density DOM at rest |
| Original and photographic | 4: near the reveal family (W8) | 3: closest prior art (W2, W3) | **5**: no easel-blade interaction found; distinct from the inset reveal (§4.8a) |
| Storytelling | 4 | 4 | **5** |
| 390 px touch usability | 4 | 2 | **5**: Full frame; coverage bounded (§4.9a) |
| Accessibility risk (higher = safer) | 4 (after §1.5) | 2 | **5** |
| Tier 3/4 quality | 4 | 3 | **5** |
| Cost and Tier 2 frame-time risk (R-002) | **5** | 4 | 4 |
| Owner-run fit | 4 | 4 | **5** |
| **Total / 40** | 32 | 24 | **39** |

(A's accessibility rose from 3 to 4 because the shared §1.5 budget now covers it.)

### 6.2 Recommendation: Concept C, "The Easel"
1. **The photograph at rest is the native-density DOM image, the same pixels a plain page would show.** Motion exists only
   while the visitor asks for the next print, in the blades, the light and the paper around it (DEF-01).
2. **Its story is authorship:** framing and exposing are the photographer's decisions, and the border becomes the hang.
3. **It is mobile first by substance:** Full frame solves landscape-in-portrait, photo coverage is bounded (§4.9a), and
   gestures are swipe and tap with button twins.
4. **It has the lowest accessibility risk:** single-axis opaque translations, no zoom, no blur, no double image, and at
   most 2 luminance events per second by construction (§1.5).
5. **It fits the budgets with room:** about 176 KB gzip without GSAP, ≤ 7 draw calls, ≤ 33.4 MB GPU on mobile, and 0 frames
   at rest. Texture transfer passes under readings E and X; reading S is a planner decision (Q1).
6. **It gives S1-005 a motion vocabulary:** `reveal.exposure` (falloff over the mat), blade-framed entrances, and the print
   border as a gallery-wide motif. The S0-005 §4.2 enum names are unchanged.
- **GSAP:** not needed (C-0005-2).
- **Fallback:** A, if the reviewer judges C too quiet.

## 7. Imitation check
Method: each concept was compared with every reference in `research.md`, plus targeted prior-art searches (2026-12-12):
darkroom enlarger/easel/masking-blade web interactions; rangefinder focus-patch interactions; darkroom-development WebGL
effects; and (v2) `clip-path: inset()` image reveals. A search that finds nothing is not proof of absence.

| Concept | Nearest known work | What is shared | What differs | Verdict |
|---|---|---|---|---|
| A | W8 Codrops R3F reveal; W5; W7 | A shader progress reveal | Ordered by the photo's own luminance, not noise/radial/grid; triggered by the visitor, not scroll; no smooth-scroll, no full-screen canvas. No darkroom-development web effect found. | Original; tone order must stay legible |
| B | **W2 FOCAL**: drag to turn a lens, point to focus, **and tap-to-focus on phones with a tap-to-focus viewfinder** (reviewer-opened); **W3** rack-focus | Focusing as the interaction, **including tap-to-focus**, which B's "tap the patch to focus" reproduces in function | B's mechanism is double-image coincidence in a patch, not lens turning or blur; no product or zoom. But both the drag-to-focus and the tap-to-focus inputs exist in FOCAL. | **Overlaps prior art in its inputs**; original only in its rendering. A main reason B is not recommended. |
| C | **W11–W13 `clip-path: inset()` reveals** (Shadeed `inset(50%)`→`inset(0)` on scroll; Kowalski `inset(0 0 100% 0)`→`inset(0)` on entry; Framer ClipPathReveal component) | A rectangular region of the image becomes visible | See §4.8a. C has visible opaque bodies that occlude, a close-then-open cycle over the outgoing print, staggered pairs on separate axes, an end state at the owner's crop (not `inset(0)`), Full frame moving the blades outward, a persistent mat and exposure falloff, and it is triggered by visitor request rather than viewport entry. Tier 3 does not use clip. | Original. The identity is held at every tier by §4.8a. |
| C | Shader Lab blade shapes (W10); cursor-brush reveal masks | Masks revealing an image | C's blades are rigid, opaque, axis-bound and data-driven, not brush or noise. No enlarger/easel interaction found. | Original |
| C | R10/R11 Magnum contact sheets; R12 Singh | "Selection is authorship"; the exhibition as an object | No contact-sheet grid, marks, sprockets or teak structures. | Principle only |
| C | R9 Sugimoto *Theaters* | Light defines the space | No white screen, theatre or long exposure. | Principle only |
| All | W5/W6 Codrops scroll galleries | Planes aligned to DOM, disposal | They take over native scroll; all three concepts keep it. | Counter-reference |

## 8. Open questions
- **Q1, BLOCKING planner decision for S1-005/ADR-0017 (DEF-04): which reading of ADR-0014's "3D textures (transfer)" row
  binds?**
  - Under reading E (eager) and reading X (canvas-exclusive), all concepts pass at every tier (§1.6b).
  - Under reading S (whole session), **every tier fails** for a 12-frame signature. The only fixes are per-tier frame caps
    (T1 desktop 3, T1 mobile 5, T2 2, T3 1, which breaks S0-005's 3–12 frames at T2/T3) or lower-resolution signature
    renditions (which reopens DEF-01).
  - This document does not decide. S1-005 must not finalise budgets until the planner records the reading.
- **Q2, CORS-clean `<img>`.** `createImageBitmap(img)` and texture upload need the DOM image to be same-origin, or
  `crossorigin="anonymous"` with CORS headers on R2. R2 is cross-origin until a custom domain exists (UD-002 I5). If it is
  not CORS-clean, the canvas would need its own fetch, which puts reading X back above 0. The builder should confirm in S2.
- **Q3, raw WebGL2 instead of three.js** (~15–25 KB, unmeasured). This is for S1-006 to measure; ADR-0005 stands.
- **Q4, `fallback_media` is frame 0.** Planner to confirm this reading of S0-005 §4.3.
- **Q5, the Tier 4 stage controller (≤ 1 KB gzip) counts in the 60 KB initial-route budget.** UI lane and planner to
  confirm.
- **Q6, token names and values** (`ease.blade`, `ease.exposure`, durations, the 40 ms pair stagger, the 333 ms hold, the
  2/s budget) are provisional until `design/motion/motion-tokens.md` (S1-005).

## 9. Acceptance-criteria and defect map (self-check, S1-plan §4, P-02)

### 9.1 Acceptance criteria (tasks.json S1-003)
| AC | Where it is satisfied |
|---|---|
| ≥ 3 concepts from named photographic phenomena; no generic decorative 3D | §2.1, §3.1, §4.1; `research.md` §5 |
| 390 px touch behaviour first, then desktop; Tier 4 still | A §2.5→§2.6, §2.9; B §3.5→§3.6, §3.9; C §4.5→§4.6, §4.9 (with §4.4a, §4.9a); shared §1.2, §1.3 |
| Tier 1/2 JS gzip, draw calls and texture memory vs MOTION §3 and ADR-0014 | §1.6, §1.6a, §1.6b; §2.10, §3.10, §4.10 |
| No scroll hijacking, scroll-jacked snapping or blocking loader | §1.2, §1.3, §3.4; `research.md` PR-5 |
| Accessibility risks (vestibular, flashing, focus) with mitigations | §1.4, §1.5, §1.5a; §2.11, §3.11, §4.11 |
| References with URLs; imitation check | `research.md` §1–§3 (read status per row; v2 opened rows); §7 |
| Recommended concept creative review ≥ 90 | Pending: re-review on S1-003-v2 |
| Accessibility field: reduced motion, flashing, keyboard/touch parity per concept | §1.3, §1.4, §1.5; §2.11, §3.11, §4.11 |
| Performance field: numeric cost per tier | §1.6–§1.6b, §2.10, §3.10, §4.10 |

### 9.2 Defect → resolving section (REV-S1-003-01)
| Defect | Sev | Status in v2 | Resolving sections |
|---|---|---|---|
| DEF-S1-003-01 | high | Resolved: the rest state is the DOM `<img>` at native density at every tier; canvas only during transitions | §1.3, §1.4 (rest-state handoff), §1.6 (native renditions), §1.6a (memory recomputed), §4.4, **§4.4a (390 px Tier 2 rest state)**, §4.8, §6.2 pt 1; research PR-1 |
| DEF-S1-003-02 | high | Resolved: luminance roles; blade cycles counted; ≤ 2 events per second; coalescing (repeat ignored, retarget, hold-closed, latest-only queue) | §1.5, §1.5a, §4.3, §4.4, §4.5 (rapid row), **§4.11 (re-rated)** |
| DEF-S1-003-03 | medium | Resolved | **§4.8a** (identity table and 390 px Tier 2/3 sketch), §4.8 (Tier 3 not clip), §7 C/inset row; research W11–W13 |
| DEF-S1-003-04 | medium | Resolved as specified: full table under three readings with mitigations; **flagged as a blocking planner decision**, not decided | **§1.6b**, §8 Q1 |
| DEF-S1-003-05 | medium | Resolved: one Tier 4 composition; no-JS `<details>`; JS in-place swap with no hash, history or scroll | **§1.3**, §4.9 |
| DEF-S1-003-06 | medium | Resolved | **§1.4 (keyboard scope)**, §4.6, §4.11; research E13 |
| DEF-S1-003-07 | medium | Resolved: inset, sizes and coverage constraint recorded for the UI lane | §1.2, **§4.9a** |
| DEF-S1-003-08 | low | Resolved: press-and-hold dropped | §4.3 item 2, §1.2, §4.11 |
| DEF-S1-003-09 | low | Resolved: DOM rest surround at all tiers; Tier 1 extras converge within ±0.5 px / ΔE00 ≤ 1 before handback; tilt removed | §1.4, §4.3 item 3, §4.7, §4.8 |
| DEF-S1-003-10 | low | Resolved: 20 px edge dead zone | §1.2 |
| DEF-S1-003-11 | low | Resolved: B row corrected; S1-005-relevant references opened | §7 B row, §3.12; `research.md` W2, §6 |

### 9.3 Budget check (planning values; estimates, not measurements)
| Concept | T1/2 JS no GSAP / GSAP (≤ 250; 212 margin) | T3 JS ≤ 30 | Draw calls T1 ≤ 100 / T2 ≤ 50 | GPU mem T1 desktop / T1 mobile / T2 / T3 (≤ 128 / 128 / 64 / 16 MB) | Texture transfer (§1.6b) |
|---|---|---|---|---|---|
| A | 173 / 199.4 ✓ | 4 ✓ | 3 / 2 ✓ | 47.3 / 33.4 / 20.9 / 14.0 ✓ | ✓ under E and X; ✗ under S (Q1, blocking) |
| B | 174 / 200.4 ✓ | 5 ✓ | 3 / 3 ✓ | 47.3 / 33.4 / 20.9 / 14.0 ✓ | same |
| C | 176 / 202.4 ✓ (top of range 191 / 217.4: GSAP variant over 212, hence no GSAP) | 6 ✓ | 4 (7) / 4 ✓ | 47.3 / 33.4 / 20.9 / 14.0 ✓ | same |
