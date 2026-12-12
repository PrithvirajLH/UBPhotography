# S1-003 — Three photography-derived motion concepts

- **Task:** S1-003 · **Owner:** motion-designer · **Version:** **S1-003-v1** · **Date:** 2026-12-12 · **Status:** ready for
  creative review (recommended concept: **C, "The Easel"**)
- **Inputs:** MOTION-STANDARDS §1–§6; QUALITY-STANDARDS §1; PRODUCT-REQUIREMENTS §4–§5 (P1, P2); UD-001 (390 px touch on
  mid/low-end Android on Indian 4G is the reference); UD-002 (Pattern A Contact button, no prices); ADR-0005 (raw Three.js
  + GLSL lazy chunk, GSAP optional behind an adapter, no Lenis, no scroll-jacking); ADR-0014 (budgets); S0-002 §1, §5–§7;
  S0-005 §3.1 and §4.2–§4.4 (`signature.experience`, motion variants); R-002, R-030, R-031; `research.md` (refs R*, W*, E*,
  principles PR-1…PR-10).
- **Dependency on the UI direction (S1-002, running in parallel):** every surface in these concepts is named by role
  (`surface.ink`, `surface.paper`, `surface.smoke`, `text.*`, `accent.*`). The concepts set no colour, font or spacing
  values. They work with any of the three provisional surfaces, so they stay compatible with whichever direction S1-004
  selects. Typography of captions and labels is owned by ui-ux-designer.
- **Brand copy:** none is invented. Every label shown in the sketches is a working UI label; the wordmark is
  `PLACEHOLDER — owner to supply`; captions and alt text come from the CMS (`media_asset.caption`, `alt_text`).
- **Out of scope here:** final tokens, budgets and variant names (S1-005), prototypes (S1-006).

---

## 1. Ground rules shared by all three concepts

### 1.1 Content contract (from S0-005 §4.3 `signature.experience`)
- `fallback_media` (one image, lcpCandidate) is **frame 0** at every tier. It is server-rendered as a real `<img>` with
  `fetchpriority="high"`, so the LCP is always a photograph and never depends on JS or WebGL.
- `source_media` (3–12 images, alt text required) follows as frames 1…n. If `fallback_media` is also in `source_media`, it
  appears once, as frame 0.
- Per frame the concepts use only existing fields: renditions (AVIF/WebP ladder 320…1920), `width`/`height`,
  `focal_point`, `crops[breakpoint]`, `dominant_color`, `lqip`, `alt_text`, `caption`. **No new asset type** (no depth maps,
  no masks, no video), per PR-4.

### 1.2 Stage placement at 390 × 844 (mobile first)
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│  header 56 px, fixed, never covered by the stage
├─────────────────────────────────────┤
│                                     │
│          STAGE FRAME                │  390 × min(488, 78svh − 56) px; 4:5 by default
│     (photograph, canvas in flow)    │
│                                     │
├─────────────────────────────────────┤
│ caption (CMS) · 2 lines max         │
│ [‹ Prev]     3 / 7     [Next ›] [*] │  44 px targets; [*] = concept-specific control
└─────────────────────────────────────┘
```
- The stage is a normal block in the page flow. The canvas is a child of the stage (`position: absolute` inside it), so
  **native scroll moves it**. No fixed full-screen canvas, no scroll listener that moves anything, no smooth-scroll
  library, no snap (PR-5, MOTION §1.3).
- The stage never covers the header or the Contact button. It never captures vertical gestures:
  `touch-action: pan-y` on the stage, so vertical swipes always scroll the page natively. A horizontal swipe is recognised
  only when |dx| ≥ 24 px **and** |dx| ≥ 1.5·|dy|.
- DOM order is header (skip link, wordmark, Contact, menu) → stage → rest of page. The Contact button is reached by
  keyboard **before** the stage and never passes through it (R-030 trigger).

### 1.3 Progressive layers (the Tier 4 markup is the base, PR-10)
1. **Base HTML (Tier 4, 0 KB motion JS):** a `<section>` holding a list of `<figure>`s (`<picture>`, `<img alt>`,
   `<figcaption>`). Frame 0 is eager; the rest use `loading="lazy"`. The list is a native horizontally scrollable row
   (`overflow-x: auto`, no snap) with anchor links `#frame-n` for Prev/Next. It works with JS disabled.
2. **Tier 3 (CSS/2D, ≤ 30 KB):** a small module turns the row into a single stage with Prev/Next buttons and applies the
   concept's 2D version (transform and opacity only, WAAPI).
3. **Tier 1/2 (lazy WebGL chunk):** imported only after FCP + idle, only when the tier is 1/2 and the stage is within
   one viewport height (IntersectionObserver, `rootMargin: 100% 0px`). The canvas draws frame 0 at identical pixels and
   fades in over 150 ms; at pixel parity the swap is invisible. Until then, the Tier 3/4 layer is fully usable. **There is
   no loader at any point.**
- The canvas is `aria-hidden="true"`. The accessible content (images with alt, captions, controls) stays in HTML at every
  tier, and the current `<img>` stays in the DOM under the canvas (MOTION §5, R-030).

### 1.4 Runtime rules (apply to A, B and C)
- **Render on demand (PR-8):** frames are drawn only while a transition or gesture is active. At rest, 0 frames per
  second. The loop also stops when the stage is fully offscreen (IntersectionObserver) or `document.hidden`.
- **Interruptible (PR-7):** each transition is one progress value 0→1 with one owner per uniform. A new input either
  retargets the running motion or completes it in ≤ 120 ms, then starts the next. No two timelines ever own the same
  property.
- **Context loss:** on `webglcontextlost`, call `preventDefault`, stop the loop, hide the canvas and show the current
  frame's `<img>` (already underneath). On `webglcontextrestored`, rebuild from the registry. After a second loss in the
  session, or a failed restore, stay at Tier 4 for the session.
- **Disposal:** one GPU registry (ADR-0005). Unmount or route change disposes all textures, geometries, materials and
  programs. Textures outside the window {previous, current, next} are disposed as the visitor moves.
- **Texture decode:** `createImageBitmap` from the same rendition URL the `<img>` uses, so frame 0 comes from the HTTP
  cache (see open question Q2 on CORS). The long edge is capped per tier (§1.6).
- **Colour fidelity:** photo textures are sRGB, output sRGB, no tone mapping, so the settled frame matches the `<img>`.
- **Tier changes at runtime:** a 2 s rolling frame time is sampled **only while frames are being drawn**, because a still
  scene has no frame time. A downgrade is applied at the next rest state, never mid-transition. Details in §2.8/§3.8/§4.8;
  thresholds are final in S1-005.
- **Reduced motion:** `prefers-reduced-motion: reduce` (CSS and JS, live `change` listener) or the visible site
  "Reduce motion" control → Tier 4. Under Tier 4 every frame change is instant (0 ms, or a ≤ 150 ms opacity cross-fade if
  S1-005 keeps one; no transform, no luminance ramp).
- **No autoplay:** no concept advances frames by itself. The only motion that is not directly triggered by the visitor is
  one optional ≤ 1.2 s entry reveal when the stage first becomes ≥ 50 % visible **below the fold** (never for frame 0 at
  the top, which is already the LCP). That is well under SC 2.2.2's 5 s.

### 1.5 Flash rule (SC 2.3.1, R-030)
Any transition that changes luminance over more than 25 % of the stage counts as one luminance excursion.
- At most **3 excursions per second**: if a new transition starts < 333 ms after the previous one started, the luminance
  ramp is skipped. The frame swaps under cover (C) or with a 150 ms opacity cross-fade (A, B).
- No transition alternates light/dark more than once. No red-saturated full-field change. No strobing at any tier.

### 1.6 Budget accounting model and assumptions (used by every cost table)
- **JS (gzip), Tier 1/2 chunk = three.js subset + shared runtime + concept scene/GLSL (+ GSAP core if used).**
  - three.js subset (WebGLRenderer, Scene, Camera, Mesh, PlaneGeometry/BoxGeometry, ShaderMaterial, Texture): **planning
    value 160 KB**, plausible range 140–175 KB. This is unmeasured. The 185.7 KB whole-entry figure (S0 stack assessment)
    is the upper bound, and WebGLRenderer pulls in most of the core (ShaderLib chunks cannot be tree-shaken). S1-006
    pre-signals it; S2-009 gates it (PD-003).
  - Shared runtime (TierController, GPU registry, context loss, gesture and keyboard input, bitmap loader, perf hook
    excluded from production): **4 KB**.
  - Own tween helper (rAF + easing): **1 KB**. **GSAP core:** 27.4 KB (bundlephobia, S0 stack assessment), optional per
    ADR-0005 and C-0005-2. Every table shows both variants.
  - Limit: **≤ 250 KB gzip**; planning ceiling with the 15 % margin **≤ 212 KB** (C-0005-1).
- **Texture transfer (ADR-0014: T1 ≤ 800 KB, T2 ≤ 300 KB, T3 ≤ 100 KB).** Counted as **bytes the motion layer fetches
  without the visitor asking**: stage start plus idle prefetch of the next frame only. Frame 0 reuses the LCP image from
  cache (0 KB extra; see Q2). Further frames are fetched only when the visitor navigates, one ahead. They are listed per
  frame and as a 12-frame worst case so the reviewer can apply the stricter reading (Q1). Rendition sizes come from the
  ADR-0014 budgets: 640 w ≤ 40 KB, 828 w ≤ 100 KB, 1920 w ≤ 400 KB (desktop full-view).
- **GPU texture memory (MOTION §3: T1 ≤ 128 MB, T2 ≤ 64 MB, T3 ≤ 16 MB).** RGBA8 with a mip chain: bytes = w·h·4·4/3.
  Worst case is a 2:3 portrait. Resident window = 3 textures (previous, current, next). Plus the drawing buffer at
  ≈ 8 B/px (colour + depth/stencil). Long-edge caps: **T1 2048 px** (≤ 4096 allowed), **T2 1280 px** (≤ 2048), **T3**
  (DOM bitmaps, no mips) as delivered. E2 warns that `texImage2D` may cost up to 2×; the margins below absorb that.

| Tier (reference) | Rendition | Per texture (2:3) | 3 resident | Drawing buffer | **Total** | Limit |
|---|---|---|---|---|---|---|
| T1 desktop (stage ≤ 1200 CSS px, DPR ≤ 2, buffer capped 2.5 Mpx) | 1920 w decoded to 1365 × 2048 | 14.9 MB | 44.7 MB | 20.0 MB | **64.7 MB** (≤ 129 MB if 2×) | 128 MB |
| T1 mobile (390 CSS px, DPR 2) | 828 w (828 × 1242) | 5.5 MB | 16.4 MB | 6.1 MB | **22.5 MB** | 128 MB |
| T2 mobile (390 CSS px, DPR ≤ 1.5) | frame 0 828 w; others 640 w (640 × 960, 3.3 MB) | 5.5 / 3.3 MB | 12.0 MB | 3.4 MB | **15.4 MB** (≤ 31 MB if 2×) | 64 MB |
| T3 mobile (DOM, no WebGL) | 828 w + 2 × 640 w decoded bitmaps, no mips | 4.1 / 2.5 MB | 9.0 MB | — | **9.0 MB** | 16 MB |

The 2× worst case for T1 desktop (129 MB) is the one figure at the limit. If S1-006 measures more than 1.3× overhead,
S1-005 lowers the T1 desktop long-edge cap to 1600 px (9.1 MB per texture, 47 MB total). That is a planned fallback, not a
budget change.

| Texture transfer (no visitor navigation) | Frame 0 | Prefetch | **Eager total** | Limit | Per further frame (visitor-driven) | 12-frame session worst case |
|---|---|---|---|---|---|---|
| T1 desktop | 0 KB (LCP 1920 w reused) | next, 1920 w ≤ 400 KB | **≤ 400 KB** | 800 KB | ≤ 400 KB | 11 × 400 = 4.4 MB |
| T1 mobile | 0 KB (LCP 828 w reused) | next, 828 w ≤ 100 KB | **≤ 100 KB** | 800 KB | ≤ 100 KB | 1.1 MB |
| T2 mobile | 0 KB | next, 640 w ≤ 40 KB | **≤ 40 KB** | 300 KB | ≤ 40 KB | 440 KB |
| T3 mobile | 0 KB | next, 640 w ≤ 40 KB (`<img>` preload) | **≤ 40 KB** | 100 KB | ≤ 40 KB | 440 KB |
| T4 | 0 KB | none (native lazy `<img>`) | **0 KB** | — | as the gallery | as the gallery |

None of the three concepts adds a texture of its own; all extra surfaces are procedural. The table therefore applies to A,
B and C alike, and each concept's cost table lists only its deltas.

---

## 2. Concept A — "Developing Tray"

### 2.1 Phenomenon
**Latent image and print development** (R1–R3). An exposed print holds an invisible latent image. In the developer the
most-exposed areas (the print's shadows) gain density first, mid-tones follow, highlights stay paper-white longest, and
the stop bath fixes the result.

### 2.2 Narrative
The stage is a darkroom tray on the `surface.ink` ground. Every photograph the visitor asks for is "printed for them": it
arrives as a blank sheet in the page's paper tone and develops, **shadows first**, into the exact photograph. Then it stops.
The sequence of frames is one darkroom session, and the visitor sets its pace.

### 2.3 Signature interaction
**Pull the next print.** A horizontal swipe on the print (or Next) slides the current print 24 px out of the tray with a
fade, and a fresh sheet develops in its place. A swipe mid-development completes the current print in 120 ms (stop bath)
before the next sheet arrives.

### 2.4 How photographs are revealed
- Tone-ordered shader (PR-3): for each pixel with final luminance L (0 black … 1 white),
  `k = smoothstep(onset(L), onset(L) + 0.4, p)` with `onset(L) = 0.6·L`; output = `mix(paperTone, photo, k)`.
  At p = 0 the sheet is uniform paper; at p = 1 every k = 1 and the output equals the photo exactly (PR-1).
- Frame 0 never develops: it is already the LCP photograph. A develop on entry happens only if the stage is placed below
  the fold, once, the first time it is ≥ 50 % visible.

### 2.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 settled. The visitor swipes left (dx ≥ 24 px, horizontal). |
| 0–280 | Frame 2 moves 24 px left and fades to 0 (`ease.shutter`-like, quick). The tray ground shows through. |
| 120–280 | A sheet in `surface.paper` tone fades in at the print's position (frame 3 aspect, letterboxed in 4:5). |
| 280–1380 | Development p 0→1 (1100 ms, cinematic, ease-out): deepest shadows appear around 330 ms, mid-tones around 700 ms, highlights settle at 1380 ms. |
| 1380 | Stop: exact photo. Caption cross-fades in (150 ms). Loop stops. |
```
  t=300 ms              t=700 ms              t=1380 ms
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│             │      │ ▓▓     ░░   │      │ ▓▓▒▒  ░░    │
│   (paper)   │  →   │ ▓▓▓  ▒▒     │  →   │ ▓▓▓▒▒▒░░  · │
│      ▓      │      │ ▓▓▓▓▒▒▒  ░  │      │ ▓▓▓▓▒▒▒░░ · │
└─────────────┘      └─────────────┘      └─────────────┘
 shadows begin        mid-tones            final photo, still
```

### 2.6 Desktop enhancement
Wider tray margins become visible around the print, and keyboard ←/→ plus Prev/Next work. The Tier 1 shader adds a slight
uneven development front (low-frequency procedural variation of `onset`, amplitude ≤ 0.08) that suggests tray agitation.
There is no pointer-follow effect.

### 2.7 Scene and shader outline
Orthographic camera; tray ground quad; outgoing-print quad; incoming-print quad (2 textures during transitions, 1 at rest).
Uniforms: `uProgress`, `uPaper` (token colour), `uSlide`. Only T1 adds a wet-edge band (16 px) on the outgoing print with
≤ 2 px refraction, a transition-only detail.

### 2.8 Tiers
| Tier | Rendering | DPR | Textures | Shader variant | Downgrade rule (provisional) |
|---|---|---|---|---|---|
| 1 | Full: tone-ordered develop + agitation front + wet-edge slide | ≤ 2 | 828 w mobile / 1920 w desktop, long edge ≤ 2048 | `develop.full` | rolling 2 s > 16.7 ms during a transition → T2 at next rest |
| 2 | Tone-ordered develop, no agitation, no wet edge | ≤ 1.5 | 640 w, ≤ 1280 | `develop.lite` | rolling 2 s > 20 ms (FPS < 50) → T3 |
| 3 | DOM: incoming `<img>` opacity 0→1 over the `surface.paper` sheet (mathematically the same lerp as p, minus tone order; perceptually shadows still emerge first because they differ most from paper), 600 ms; outgoing translate 24 px + fade | — | 640 w `<img>` | WAAPI opacity/transform | a long task > 200 ms from motion → T4 |
| 4 | Static still (§2.9); frame changes instant | — | `<img>` | none | — |

### 2.9 Tier 4 art-directed still
The fallback photograph sits as a print with an even paper border (border width from UI tokens) on the `surface.ink`
ground, slightly inset from the stage edges like a print resting in a tray. The caption is set beneath it as a print label
(CMS caption, then "n / m"). There is no shadow animation, only a static soft shadow under the print. It is a quiet
darkroom-print composition, and frame changes are instant.

### 2.10 Cost estimate (assumptions §1.6; deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween | 160 + 4 + 7 + 1 = **172 KB** | same chunk | **3 KB** | 250 (212 margin) / T3 30 | ✓ |
| Chunk JS gzip, with GSAP | 160 + 4 + 7 + 27.4 = **198.4 KB** | same | — | 250 (212) | ✓ |
| Draw calls (transition / rest) | 3 / 0 frames drawn | 2 / 0 | 0 (DOM) | 100 / 50 / 15 | ✓ |
| Triangles | 6 | 6 | — | — | ✓ |
| Texture memory | §1.6 (22.5 MB mobile, 64.7 MB desktop) | 15.4 MB | 9.0 MB | 128 / 64 / 16 MB | ✓ |
| Texture transfer (eager) | ≤ 100 KB mobile / ≤ 400 KB desktop | ≤ 40 KB | ≤ 40 KB | 800 / 300 / 100 KB | ✓ |
| Fragment cost (estimate) | 2 fetches + ~25 ALU in transition | 2 fetches + ~8 ALU | — | — | — |
| Build effort (estimate) | ~4 builder-days | | | | |

### 2.11 Accessibility
| Risk | Rating | Mitigation |
|---|---|---|
| Vestibular | Low | Only a 24 px slide plus opacity; no camera move, zoom or parallax. |
| Flashing | **Medium**: paper → dark is a large luminance excursion over about 60 % of the 390 px viewport | §1.5 rate limit (≤ 3/s, otherwise a 150 ms cross-fade). Development itself is a single slow ramp (1.1 s), never an alternation. |
| Focus | Low | Canvas `aria-hidden`; Prev/Next are buttons in DOM order after the stage; ←/→ work while focus is in the stage controls; focus never moves on frame change; a polite live region announces "Frame 3 of 7: <alt>". |
| Viewing obstruction | **Medium**: the photo is incomplete for 1.1 s each time | Development only follows an explicit request. Frame 0 never develops. Any input completes it instantly. |
- **Reduced motion:** Tier 4, frame changes instant, no development.
- **Keyboard/touch parity:** swipe ↔ Prev/Next buttons ↔ ←/→ keys. No drag is required (SC 2.5.1, 2.5.7).

### 2.12 Risks
The develop-on-request delay makes browsing slower than a plain gallery, and repeat visitors may find it tiresome after
the third print. Tone order is subtle on low-contrast images. Risk of looking like a generic "image reveal" if the tone
order is not visible (W8).

---

## 3. Concept B — "Coincidence"

### 3.1 Phenomenon
**The coincidence rangefinder** (R4, R5). A semi-silvered mirror overlays a second view of the scene in a bright central
patch. Turning the focus ring slides that second image, and focus is found when the two images **coincide**.

### 3.2 Narrative
The visitor focuses each photograph the way it was focused when it was made. A small patch sits on the photograph's
`focal_point`, where the photographer's attention was. When the ghost image aligns, the patch dissolves, the caption
appears, and the photograph is whole. The story is about attention: "look where I looked".

### 3.3 Signature interaction
**Focus by alignment.** On a new frame, a patch (30 % of stage width × 22 % of height, centred on `focal_point` and
clamped inside the frame) shows the photograph plus a 45 %-weight copy of itself offset horizontally by up to 12 px (390)
or 20 px (desktop). Dragging horizontally on the print turns the "focus ring". Release within 3 px of zero → coincidence
lock (120 ms settle). Tapping the patch, or simply waiting 400 ms without dragging, auto-focuses (600 ms). After lock the
patch outline fades out (300 ms), and the photograph is untouched (PR-1).

### 3.4 How photographs are revealed
Frame change: the outgoing photo cross-fades to the incoming one (200 ms opacity), the patch appears unfocused, and focus
is found by drag, tap or auto-focus. **Outside the patch the photograph is never altered** (no blur). On desktop Tier 1
only, the patch offset may follow the stage's position in the viewport, read in the same rAF without moving anything
(W4), so the photograph "comes into focus" as it centres. This scroll-linked mode is **off on touch** to avoid visual
change during touch scrolling.

### 3.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 3 settled. The visitor taps Next. |
| 0–200 | Cross-fade to frame 4. The patch outline fades in at frame 4's focal point; ghost offset 12 px. |
| 200–600 | Waiting. If the visitor drags, the ghost follows the finger (1:0.25 ratio, with friction). |
| 600–1200 | No drag: auto-focus. The offset eases 12 → 0 px (`ease.focus`). |
| 1200–1500 | Coincidence: the outline fades out, the caption fades in. Loop stops. |
```
 unfocused (offset 12 px)        coincidence
┌──────────────────────┐      ┌──────────────────────┐
│        ┌──────┐      │      │                      │
│        │ ◖◖ ◗◗│      │  →   │          ◗           │
│        └──────┘      │      │                      │
└──────────────────────┘      └──────────────────────┘
 patch on focal point           patch gone, photo whole
```

### 3.6 Desktop enhancement
Scroll-observed focus (T1 only, see §3.4). Keyboard: ←/→ change frame; with focus on the "Focus" button, Enter
auto-focuses. Pointer drag works as on touch. There is no hover effect.

### 3.7 Scene and shader outline
Orthographic camera; one photo quad whose shader handles the patch (two fetches inside the patch, one outside); one
patch-outline quad; a second photo quad during the cross-fade. T1 adds a soft inner glow on the patch edge and dims the
area outside the patch by 6 % while unfocused, returning to exactly 0 % at lock.

### 3.8 Tiers
| Tier | Rendering | DPR | Textures | Shader variant | Downgrade rule (provisional) |
|---|---|---|---|---|---|
| 1 | Patch with ghost, glow, outside dim; scroll-observed focus on desktop only | ≤ 2 | as §1.6 | `coincide.full` | > 16.7 ms rolling → T2 |
| 2 | Patch with ghost; no glow, no dim, no scroll observation | ≤ 1.5 | 640 w | `coincide.lite` | > 20 ms → T3 |
| 3 | DOM: patch = `overflow: hidden` box holding a second copy of the image at 45 % opacity, `translateX` animated (WAAPI) | — | same `<img>` twice (one decode) | WAAPI | long task > 200 ms → T4 |
| 4 | Static still (§3.9) | — | `<img>` | none | — |

### 3.9 Tier 4 art-directed still
A clean photograph framed by **bright-line corner marks in the margin** around it, like a viewfinder's frame lines, placed
outside the image and never on it. The caption is set below, aligned to the left frame line. There is no patch and no
ghost. The composition reads as "framed in the finder".

### 3.10 Cost estimate (deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween | 160 + 4 + 8 + 1 = **173 KB** | same chunk | **4 KB** | 250 (212) / 30 | ✓ |
| Chunk JS gzip, with GSAP | 160 + 4 + 8 + 27.4 = **199.4 KB** | same | — | 250 (212) | ✓ |
| Draw calls (transition / rest) | 3 / 0 frames | 3 / 0 | 0 | 100 / 50 / 15 | ✓ |
| Triangles | 6 | 6 | — | — | ✓ |
| Texture memory / transfer | §1.6 (no extra textures) | §1.6 | §1.6 | §1.6 | ✓ |
| Fragment cost | 2 fetches in patch (≈ 7 % of pixels), 1 elsewhere, ~10 ALU | same, ~5 ALU | — | — | — |
| Build effort | ~6 builder-days (gesture tuning, focal clamp, scroll observation) | | | | |

### 3.11 Accessibility
| Risk | Rating | Mitigation |
|---|---|---|
| Vestibular / visual discomfort | **Medium-high**: a double image provokes diplopia-like discomfort for some people, right where they look | Offset ≤ 12 px, ghost ≤ 45 %, auto-focus within 1.2 s, no scroll-linked change on touch. |
| Flashing | Low | No luminance excursion (cross-fade between photos only; §1.5 applies anyway). |
| Focus (keyboard) | Low-medium | A "Focus" button (also the single-tap alternative to dragging, SC 2.5.7); canvas `aria-hidden`; live region as in A. |
| Viewing obstruction | **High**: the patch sits on the focal point, the exact spot the visitor looks at, until focused | Auto-focus; tap to focus; Tier 4 has no patch. This conflicts with PR-2 by design. |
- **Reduced motion:** Tier 4, no patch.
- **Keyboard/touch parity:** drag ↔ "Focus" button / tap ↔ Enter; swipe ↔ Prev/Next ↔ ←/→.

### 3.12 Risks
A double image on a portfolio can read as a **defective or blurred photograph** (perceived quality is the brand's core
asset). The patch obstructs the subject. Drag discoverability on mobile is poor. The concept is closest to existing work
(W2 FOCAL: drag-to-focus a lens; W3 rack-focus components). It is the most complex gesture of the three.

---

## 4. Concept C — "The Easel" (recommended)

### 4.1 Phenomenon
**Projection printing with an enlarger and a masking easel** (with R9's principle that the light source defines the space).
The enlarger lamp projects the negative through the lens onto paper held flat by an easel. The easel's **four movable
blades** set the print's borders, which is the final framing and crop. The paper under the blades stays white and becomes
the print's border. Light falls off toward the corners (cos⁴ law) until the lens is stopped down, and the blades' raised
edges cast soft shadows because the lamp is not a point source.

### 4.2 Narrative
"Every frame is a decision." The stage is the easel on the enlarger baseboard. For each photograph the visitor watches the
two acts that make a print: the **blades set the photographer's framing**, and **light exposes the print**. The white
border the blades leave becomes the exhibition mat, so each print arrives already hung. The 3–12 frames are the owner's
selection, printed one at a time and in the owner's order: a curated exhibition made in front of the visitor (PR-6, R10,
R12).

### 4.3 Signature interaction
1. **Next print.** Swipe, Prev/Next or ←/→. The blades close in to a narrow centred aperture, the print changes under
   cover, light exposes the new one, and the blades open to its framing.
2. **Full frame.** On a phone, a landscape photograph in a 4:5 stage can be shown either at the owner's mobile crop
   (`crops.mobile`, if set) or whole. The **"Full frame"** toggle (a button with `aria-pressed`) moves the blades outward
   to the photograph's true aspect, with mat above and below. Toggling back returns them to the owner's crop.
   Press-and-hold on the print is a touch shortcut for the same thing (blades open while held). The button is the
   primary control, so no hold is required (SC 2.5.1). If the owner set no mobile crop, the default is full frame and the
   toggle is hidden.
   - This is a real mobile benefit as well as a signature: visitors on 390 px see the photographer's framing and can see
     the whole frame on request, and nothing is cropped away silently.
3. **Desktop only (Tier 1, pointer):** the view tilts ≤ 1.5° toward the pointer, so the blades' thickness and shadow shift
   slightly. The photograph plane never moves relative to the viewer by more than the tilt implies, and the tilt stops
   when the pointer is idle for 1 s. It is off on touch, off at Tier 2 and below, and off under reduced motion.

### 4.4 How photographs are revealed
- Under closed blades (aperture ≤ 12 % of stage width) the old texture is replaced by the new one, so no image is ever
  seen morphing into another (PR-2).
- **Exposure:** the print's brightness ramps from the baseboard tone to full (420 ms, `ease.exposure`), and a lens-falloff
  vignette (corner −0.6 EV at start) shrinks to exactly 0 at rest.
- **Framing:** the blades open from the aperture to the crop rectangle (480 ms, `ease.blade`). Each blade moves only along
  its own axis, as real easel blades do.
- **At rest:** the photograph inside the blades is the exact rendition (PR-1). The only scene elements left are the static
  blade shadows on the paper border (outside the image) and the baseboard.

### 4.5 390 px touch storyboard
| t (ms) | Frame |
|---|---|
| 0 | Frame 2 (portrait) settled in a 4:5 stage with a narrow paper border. The visitor swipes left. |
| 0–240 | The four blades close toward the centre, each along its own axis (`ease.blade`, in). Frame 2 is progressively covered. |
| 240 | Aperture ≤ 12 % wide. The texture swaps to frame 3 (landscape, owner mobile crop set). |
| 240–660 | Exposure: brightness rises from the baseboard tone; the corner falloff shrinks to 0. |
| 240–720 | Blades open to frame 3's mobile crop (`ease.blade`, out, slight deceleration and no overshoot). |
| 720 | Rest: exact photograph, static blade shadows on the border, caption fades in (150 ms). Loop stops. |
| (later) | The visitor taps **Full frame**. Over 360 ms the top and bottom blades move outward and the side blades widen to the 3:2 frame (letterboxed, mat above and below). No exposure ramp, because the light is already on. |
```
 t=0 (frame 2)          t=240 (closed)        t=720 (frame 3, crop)    Full frame toggled
┌──────────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│ ┌──────────┐ │      │██████████████│      │ ┌──────────┐ │      │              │
│ │          │ │      │█████┌──┐█████│      │ │  ▒▒▓▓    │ │      │┌────────────┐│
│ │   ▓▓▓    │ │  →   │█████│░░│█████│  →   │ │ ▒▓▓▓▓▒   │ │  ⇄   ││ ▒▒▓▓▓▓▒░░  ││
│ │   ▓▓▓    │ │      │█████└──┘█████│      │ │  ▓▓▓▒    │ │      │└────────────┘│
│ └──────────┘ │      │██████████████│      │ └──────────┘ │      │              │
└──────────────┘      └──────────────┘      └──────────────┘      └──────────────┘
 blades at border      blades closed;        blades open to the     blades widen to the
                       print swapped         owner's mobile crop    whole 3:2 frame
[‹ Prev]   2 / 7   [Next ›] [Full frame]
```

### 4.6 Desktop enhancement
The stage widens (`stage-full`, up to the UI grid's maximum). More baseboard is visible around the easel, and the
caption, "n / m" and controls sit on the baseboard like a print label. Landscape frames default to full frame (the stage
is landscape). Keyboard: ←/→ change frame, F or the button toggles Full frame. The pointer tilt (§4.3.3) applies at Tier 1
only.

### 4.7 Scene graph (Tier 1)
```
Scene
├─ PerspectiveCamera (fov 18°, looking straight down; long-lens, near-orthographic so the print is not distorted)
├─ Baseboard   plane, procedural paper grain (surface token colour), lamp falloff term         1 draw
├─ EaselPlate  thin box (slightly raised), receives blade shadows                               1 draw
├─ Print       plane, photo texture (sRGB, unlit), uExposure, uFalloff, analytic blade-shadow   1 draw
└─ Blades ×4   InstancedMesh of a bevelled thin box, per-instance offset along its axis         1 draw (4 if not instanced)
Uniforms: uCrop(rect), uAperture(0..1), uExposure(0..1), uFalloff(EV), uTilt(vec2), uLamp(pos, radius)
```
Blade shadows are **analytic**: the distance from each fragment to each blade edge, divided by a penumbra width derived
from blade height and lamp radius. There are no shadow maps and no post-processing.

### 4.8 Tiers
| Tier | Rendering | DPR | Textures | Shader variant | Downgrade rule (provisional) |
|---|---|---|---|---|---|
| 1 | Full scene: bevelled blades, analytic soft shadows, lamp falloff, paper grain, pointer tilt (desktop) | ≤ 2 (buffer ≤ 2.5 Mpx) | §1.6 | `easel.full` | rolling 2 s > 16.7 ms while drawing → T2 at next rest |
| 2 | Flat blades (no bevel), shadows as a fixed-width soft edge, falloff kept, no grain, no tilt | ≤ 1.5 | 640 w, ≤ 1280 | `easel.lite` | > 20 ms (FPS < 50) → T3 at next rest |
| 3 | DOM: four blade `<div>`s on `surface.paper`, moved by `transform: translate` (WAAPI), each with a static box-shadow; exposure = `<img>` opacity over the baseboard tone; Full frame via the same blades | — | `<img>` 640 w | WAAPI transform/opacity only | long task > 200 ms → T4 |
| 4 | Art-directed still (§4.9); frame and Full-frame changes are instant | — | `<img>` | none | — |

### 4.9 Tier 4 art-directed still
```
┌──────────────── 390 ────────────────┐
│ PLACEHOLDER wordmark   [Contact] [≡]│
│ ░░░░░░░░░░░░░ baseboard (surface) ░░│
│ ░┌─────────────────────────────────┐│  the easel: paper border is the mat,
│ ░│ ┌─────────────────────────────┐ ││  even on all sides (border = UI token)
│ ░│ │                             │ ││
│ ░│ │   fallback_media photograph │ ││  exact pixels, owner crop or full frame
│ ░│ │                             │ ││
│ ░│ └─────────────────────────────┘ ││  static soft blade shadow on the border
│ ░└─────────────────────────────────┘│
│  CMS caption                    1/7 │  set like a print label
│  [‹ Prev]          [Next ›] [Full]  │  anchor links; [Full] needs < 1 KB shell JS,
└─────────────────────────────────────┘  absent without JS (then full frame is shown)
```
The still is a print resting in an easel: a gallery-grade, matted photograph with a precise border, a single soft shadow
and a typographic label. It is complete in itself, the same composition Tiers 1–3 arrive at, minus the movement. It is
not a degraded state but the end frame of the signature.

### 4.10 Cost estimate (deltas only)
| Item | T1 | T2 | T3 | Limit | OK |
|---|---|---|---|---|---|
| Chunk JS gzip, own tween | 160 + 4 + 10 + 1 = **175 KB** (top of three.js range: 190 KB) | same chunk | **5 KB** | 250 (212 margin) / 30 | ✓ |
| Chunk JS gzip, with GSAP | 160 + 4 + 10 + 27.4 = **201.4 KB** (top of range: 216.4 KB, over the 212 margin) | same | — | 250 (212) | ✓ at planning value; **recommend no GSAP** |
| Draw calls (transition / rest) | 4 instanced (7 not instanced) / 0 frames | 4 / 0 | 0 | 100 / 50 / 15 | ✓ |
| Triangles | ≈ 110 (4 bevelled blades × 24 + 3 planes + plate 12) | ≈ 60 | — | — | ✓ |
| Texture memory | §1.6 + 0 (procedural grain; an optional 256² grain texture would add 0.35 MB) | §1.6 | §1.6 | 128 / 64 / 16 MB | ✓ |
| Texture transfer (eager) | ≤ 100 KB mobile / ≤ 400 KB desktop | ≤ 40 KB | ≤ 40 KB | 800 / 300 / 100 KB | ✓ |
| Fragment cost | print: 1 fetch + ~15 ALU (4 edge distances); baseboard ~10 ALU grain | print 1 fetch + ~6 ALU | — | — | — |
| Build effort | ~5 builder-days (crop maths from `crops`/`focal_point` is shared with the `<Picture>` component) | | | | |

### 4.11 Accessibility
| Risk | Rating | Mitigation |
|---|---|---|
| Vestibular | **Low**: opaque blades translate along one axis each, at most half the stage width, in 240–480 ms; no camera travel, zoom or parallax on touch; desktop tilt ≤ 1.5° (T1 only, stops when the pointer is idle) | Tilt off on touch, at T2–T4 and under reduced motion. |
| Flashing | **Low-medium**: the exposure ramp is a luminance change, but at most 1 per transition and it starts under closed blades (≤ 12 % of the stage lit) | §1.5 rate limit: within 333 ms of the previous transition, no ramp (the print appears at full exposure as the blades open). |
| Focus | Low | Canvas `aria-hidden`; buttons in DOM order (Prev, Next, Full frame with `aria-pressed`); focus never moves on frame change; live region "Frame 3 of 7: <alt>"; "Full frame" is announced by its pressed state. The Contact button precedes the stage. |
| Viewing obstruction | **Low** | The photograph is covered only during the 240 ms close, which the visitor triggers. At rest nothing overlays the image. |
- **Reduced motion:** Tier 4. Frame changes and Full frame are instant.
- **Keyboard/touch parity:** swipe ↔ Prev/Next ↔ ←/→; press-and-hold ↔ Full frame button ↔ F; desktop pointer tilt is
  decorative and has no function, so it needs no equivalent.

### 4.12 Risks
- **Less immediate "wow" than a shader effect.** Mitigated by craft: physically motivated penumbra width and lamp falloff,
  bevelled blade edges, and paper-grain baseboard, plus the UI lane's typography. The creative reviewer should judge this
  directly.
- **Crop data quality.** If the owner sets no `crops.mobile`, the default is full frame (safe). A poor owner crop shows the
  owner's choice faithfully, which is an admin-UX concern (crop preview, S4).
- **Mat colour vs UI direction.** The paper border uses `surface.paper` on an `ink` or `smoke` baseboard. If S1-004 picks a
  paper-dominant direction, the baseboard and mat contrast must be re-checked in S1-005.
- **Blade timing feel** needs prototype tuning (S1-006); the values here are provisional.

---

## 5. Rejected sketches considered in this task
See `research.md` §5: depth-map parallax, DoF/rack-focus blur, shutter iris, long-exposure accumulation, film-look effect
stack, gyroscope tilt. None of them is carried forward.

## 6. Comparison and recommendation

### 6.1 Matrix (5 = best; judged against the S1-003 ACs, MOTION §6, UD-001)
| Criterion | A Developing Tray | B Coincidence | C The Easel |
|---|---|---|---|
| Serves the photograph (PR-1, PR-2) | 3: 1.1 s incomplete per frame | 2: patch on the subject | **5**: covered only during a 240 ms visitor-triggered close; untouched at rest |
| Original and photographic | 4: tone-ordered development is distinctive, but sits near the generic "image reveal" family (W8) | 3: closest prior art (W2, W3) | **5**: no prior art found for easel-blade framing as an interaction (§7) |
| Storytelling (exhibition, authorship) | 4: the darkroom session | 4: attention | **5**: framing as decision, the mat as exhibition |
| 390 px touch usability | 4 | 2: drag discoverability, small patch | **5**: Full frame solves a real mobile problem (landscape in portrait) |
| Accessibility risk (lower is better → higher score) | 3: flash exposure | 2: diplopia, obstruction | **5**: low on all three axes |
| Tier 3/4 quality | 4 | 3 | **5**: Tiers 3/4 are the same composition in DOM |
| Cost and Tier 2 frame-time risk (R-002) | **5** | 4 | 4: more draw calls, still tiny |
| Owner-run fit (uses existing CMS data) | 4 | 4: needs good focal points | **5**: uses `crops` and `focal_point` meaningfully |
| **Total / 40** | 31 | 24 | **39** |

### 6.2 Recommendation: Concept C, "The Easel"
1. **It is the only concept in which the photograph is never altered or overlaid while being viewed.** Movement happens in
   the blades, the light and the paper around the image, and the settled frame is pixel-exact. This is the brand's
   strongest promise on a photography site.
2. **Its story is authorship.** The two visible acts are framing and exposing, which are the photographer's decisions, and
   the border they leave turns every frame into a hung print. That is what "a curated digital photography exhibition"
   (PRODUCT §4) means in motion.
3. **It is mobile first by substance, not just by layout.** The Full frame control fixes a real 390 px problem (landscape
   work in a portrait viewport) using the owner's own crop data, and the gestures are swipe and tap with button twins.
4. **Its accessibility risk is the lowest**: single-axis opaque translations, no blur, no double image, at most one
   rate-limited luminance ramp per transition, and Tier 4 identical in composition.
5. **It fits the budgets with room**: about 175 KB gzip without GSAP (37 KB under the 212 KB margin line at the planning
   value), ≤ 7 draw calls, ≤ 22.5 MB GPU on the mobile reference, and 0 frames at rest.
6. **It gives the site a motion vocabulary** S1-005 can extend: `reveal.exposure` (light ramp over the mat),
   blade-framed `transition.shutter`-class entrances, and the print border as a gallery-wide motif. Final names and values
   come in S1-005 and ADR-0017; the S0-005 §4.2 enum names are not changed here.
- **GSAP:** not needed. The concept uses a few one-axis tweens and one exposure ramp, which the 1 KB own tween covers
  (C-0005-2). Dropping GSAP also removes the ADR-0005 licence-termination exposure from the signature.
- **What would change the recommendation:** if the creative reviewer judges C's first impression too quiet even with the
  Tier 1 craft, the fallback is **A**, which has the lowest cost and a strong, distinctive tone order. A's tone-ordered
  development could also serve later as a section-level `reveal.exposure` variant (an S1-005 decision, not part of this
  recommendation).

## 7. Imitation check
Method: every reference in `research.md` was compared with each concept. Three targeted prior-art searches were also run
(2026-12-12): web interactions using a darkroom enlarger, easel or masking blades; rangefinder focus-patch interactions;
and darkroom-development WebGL effects. Nearest-match findings are listed below. A search that finds nothing is not proof
of absence (`research.md` §6).

| Concept | Nearest known work | What is shared | What differs (why it is not a reproduction) | Verdict |
|---|---|---|---|---|
| A | W8 Codrops R3F reveal; W5 on-scroll WebGL reveals; W7 transitions | A shader-driven progress reveal of an image | The reveal is ordered by the photo's own luminance (development), not by noise, radial or grid masks. It is triggered by the visitor, not by scroll, with no smooth-scroll and no full-screen canvas. No search found a darkroom-development web effect. | Original. Keep tone order visible so it does not collapse into W8. |
| A | R1/R2 darkroom practice | The physical phenomenon | It is a phenomenon, not a work. | n/a |
| B | **W2 FOCAL** (drag to turn a lens, point to focus); **W3** rack-focus components | Focusing as an interaction | B uses double-image coincidence in a patch, not lens turning or blur. No product, no zoom, no scroll-to-zoom. The shared idea of "the visitor focuses" is still close. | Original in mechanism but **closest to prior art**. A reason it is not recommended. |
| C | Search results: Shader Lab blade shapes (W10), cursor-brush reveal masks (Framer "Fluid Reveal", basement.studio) | Masks that reveal an image | C's masks are opaque rigid blades moving along their own axes to a crop defined by owner data, with physical shadows and lamp falloff. They are not brush or noise masks, and the interaction is framing plus a full-frame toggle. No search found an enlarger/easel interaction. | Original. |
| C | R10/R11 Magnum contact sheets; R12 Dayanita Singh | "Selection is authorship"; the exhibition as an object | No contact-sheet grid, marks or sprockets; no teak structures or sequencing borrowed. Only the principle is used. | Principle only. |
| C | R9 Sugimoto *Theaters* | Light from a projection defines the space | No white screen, no theatre, no long exposure. | Principle only. |
| All | W5/W6 (Codrops scroll galleries) | Three.js planes aligned to DOM, disposal | They take over native scroll (Lenis, ScrollSmoother). All three concepts keep native scroll and place the canvas in flow. | Counter-reference. |

## 8. Open questions (for the orchestrator, S1-005 and the reviewer)
- **Q1, texture transfer accounting.** This document counts the ADR-0014 texture budget as bytes fetched **without visitor
  navigation** (stage start plus a one-frame prefetch), with each further frame fetched on request like a gallery image.
  Under a stricter "whole session" reading, a 12-frame signature exceeds T2 (440 KB > 300 KB) for every concept. S1-005 /
  ADR-0017 should bind the reading, or cap `source_media` at 8 frames for Tier 2 (7 × 40 = 280 KB). This is a planner
  decision, so the content-model limit is not changed here.
- **Q2, LCP reuse needs CORS parity.** Frame 0's texture is free only if the LCP `<img>` is requested in the same CORS mode
  as the WebGL fetch (renditions on R2 are cross-origin until a custom domain exists, UD-002 I5). Otherwise frame 0 costs
  one extra fetch (≤ 100 KB mobile, still within every eager budget). The builder should confirm in S2.
- **Q3, raw WebGL2 instead of three.js.** All three concepts are a handful of quads and boxes. A raw WebGL2 build would
  likely be ~15–25 KB gzip instead of ~175 KB (estimate, unmeasured). ADR-0005 selects three.js, so this is raised for
  S1-005/S1-006 to measure, not adopted.
- **Q4, `fallback_media` vs frame 0.** This document treats `fallback_media` as frame 0 at every tier, so the LCP photo
  and the first signature frame are the same image. The planner should confirm this reading of S0-005 §4.3.
- **Q5, the Full frame control needs < 1 KB of shell JS at Tier 4.** Without JS the stage shows full frame. This counts
  against the 60 KB initial-route budget; the UI lane should confirm.
- **Q6, motion-token names.** `ease.exposure`, `ease.blade`, `ease.focus` and the durations here are provisional and are
  finalised in `design/motion/motion-tokens.md` (S1-005).

## 9. Acceptance-criteria map (self-check, S1-plan §4, P-02)
| AC (tasks.json S1-003) | Where it is satisfied |
|---|---|
| ≥ 3 concepts, each derived from a named photographic phenomenon; no generic decorative 3D | §2.1 latent image/development; §3.1 coincidence rangefinder; §4.1 projection printing with a masking easel. No spheres, particles or blobs anywhere; rejected list in `research.md` §5 |
| 390 px touch behaviour before desktop, and the Tier 4 still | A §2.5 then §2.6, still §2.9; B §3.5 then §3.6, still §3.9; C §4.5 then §4.6, still §4.9; shared stage §1.2 |
| Estimated Tier 1/2 JS gzip, draw calls and texture memory vs MOTION §3 and ADR-0014 | Assumptions §1.6 (shared memory and transfer tables); A §2.10, B §3.10, C §4.10 |
| No scroll hijacking, scroll-jacked snapping or blocking loader | §1.2 (in-flow canvas, `pan-y`, no snap), §1.3 (no loader; base HTML usable first), §3.4 (B's scroll observation reads only, desktop only); `research.md` PR-5 |
| Accessibility risks (vestibular, flashing, focus) with mitigations | §1.5 flash rule; A §2.11, B §3.11, C §4.11 |
| Every reference cited with URL; imitation check | `research.md` §1–§3 (URL and read status on every row); §7 here |
| Creative review of the recommended concept ≥ 90 | Pending: creative-reviewer, on S1-003-v1 (§6.2 recommends C) |
| Accessibility field: reduced-motion, flashing, keyboard/touch parity per concept | §1.4; A §2.11, B §3.11, C §4.11 (each lists reduced motion, flashing and parity) |
| Performance field: numeric cost per tier | §1.6, §2.10, §3.10, §4.10 |

**Budget check (planning values; limits from MOTION §3 / ADR-0014).** These are estimates, not measurements.
| Concept | T1/2 JS (no GSAP / GSAP) ≤ 250 (212) | T3 JS ≤ 30 | Draw calls T1 ≤ 100 / T2 ≤ 50 | GPU mem T1 ≤ 128 / T2 ≤ 64 / T3 ≤ 16 MB | Tex transfer eager T1 ≤ 800 / T2 ≤ 300 / T3 ≤ 100 KB |
|---|---|---|---|---|---|
| A | 172 / 198.4 ✓ | 3 ✓ | 3 / 2 ✓ | 64.7 (desktop) / 15.4 / 9.0 ✓ | 400 / 40 / 40 ✓ |
| B | 173 / 199.4 ✓ | 4 ✓ | 3 / 3 ✓ | 64.7 / 15.4 / 9.0 ✓ | 400 / 40 / 40 ✓ |
| C | 175 / 201.4 ✓ (top of three.js range: 190 / 216.4, the GSAP variant then exceeds the 212 margin, hence no GSAP) | 5 ✓ | 4 (7) / 4 ✓ | 64.7 (65.1 with optional grain texture) / 15.4 / 9.0 ✓ | 400 / 40 / 40 ✓ |
