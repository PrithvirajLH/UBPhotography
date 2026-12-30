# S1-005 / S2-018 — Motion budgets per tier (numeric)

- **Version:** **motion-spec-v4.1** · **Owner:** motion-designer · **Date:** 2026-12-30 · **v4 delta (S2-018 attempt 2):** §2 v3
  note: the raw WebGL2 prototype figure is corrected from 11.0 to the measured **11.9 KB** gzip, and the §1 triangle
  estimate from ≈ 42 to the measured 10 (DEF-S2-018-05); no budget (ceiling) changes. · **v3 deltas (S2-018):** (1) new §3.1,
  the retained decoded-image bound (prototype delta 10): **≤ 2 retained decoded images**, counted inside the ADR-0017 part A
  all-inclusive texture-memory and JS-heap rows, which do not change; (2) §3's desktop column is re-derived for the v3 stage
  (891 × 606 at 1440 × 900, signature-spec §1.1): 17.3 MB, and the 20.0 MB cap-bound figure still holds as the desktop worst
  case (1920 × 1080); (3) the raw WebGL2 path is primary (ADR-0017 amendment 1 E1) and its gate is ≤ 40 KB gzip (E2), noted
  in §2. **No number in §1 changes; nothing is loosened.** · v2 deltas: the canvas box equals the stage (no E1 margin; DEF-S1-005-07); the erf shadow profile raises the T2 ShadowLight allocation from 32 to ≤ 40 ALU (a self-set allocation with no MOTION ceiling; T1 is unchanged at ≤ 48); latency ≤ 253 ms; sliding-window limiter. All memory, JS and transfer numbers are unchanged.
- **Ceilings:** MOTION-STANDARDS §3 and ADR-0014. Nothing here raises a ceiling; every Easel allocation is at or below
  it. Loosening any number needs a user decision recorded as an ADR (QUALITY preamble).
- **Status of the numbers:**
  - **Every figure in this file is a budget or an estimate. None is a measurement.**
  - S1-006 records prototype pre-signals, labelled as desktop emulation (PD-003).
  - S2-009 is the gating build measurement (C-0005-1, C-0005-2, C-0005-4).
  - S2-012 gates frame time and disposal (C-0005-3).
- **Conventions:**
  - **JS sizes** are gzip transfer sizes.
  - **Memory:** MB = 10⁶ bytes.
  - **Drawing buffer:** RGBA8 at 8 B/px, including the compositor's copy.
  - **Decoded bitmaps:** 4 B/px.

## 1. Summary table (binding for the Easel and the motion layer)
| Budget | MOTION §3 / ADR-0014 ceiling (T1 / T2 / T3 / T4) | **Easel allocation T1** | **T2** | **T3** | **T4** |
|---|---|---|---|---|---|
| Frame time (presented, rAF Δt while drawing) | ≤ 16.7 / ≤ 16.7 (≥ 50 FPS floor) / ≤ 20 ms / — | mean ≤ 16.7 ms; downgrade at > 18.0 (`tiers.md` §3.2) | mean ≤ 16.7 target, ≤ 20.0 hard | mean ≤ 20 ms (main-thread proxy) | no animation |
| CPU work per transition frame (update + draw submit) | — | ≤ 2 ms (unthrottled), ≤ 6 ms at 4× CPU | same | ≤ 1 ms (WAAPI setup only at phase changes) | ≤ 50 ms per swap task |
| GPU time per frame (where timer queries exist) | — | ≤ 8 ms (390, DPR 2) | ≤ 4 ms (DPR 1.5) | — | — |
| Draw calls per frame | ≤ 100 / ≤ 50 / ≤ 15 / — | **2** (≤ 3 with contingency) | **2** (≤ 3) | 0 WebGL | 0 |
| Triangles | — | 10 (≤ 200; v4: was "≈ 42" before the chamfer moved into the fragment shader, signature-spec §3.1) | 10 (≤ 200) | — | — |
| Shader fragment cost | — | ShadowLight ≤ 48 ALU (estimate 42), blades ≤ 32 ALU (estimate 30), **0 texture fetches**, ≤ 2.0 fragments/px overdraw | ≤ 40 / ≤ 20 ALU (v1: 32; erf edges, v2), 0 fetches, ≤ 2.0 overdraw | — | — |
| Post-processing passes / render targets | — | 0 / 0 | 0 / 0 | — | — |
| **Texture memory** (strict: GPU and decoded image memory caused by the motion layer, §3) | ≤ 128 / ≤ 64 / ≤ 16 MB / — | mobile ≤ 6.4 MB; desktop ≤ 20.4 MB | ≤ 3.4 MB (mobile); ≤ 9.6 MB (desktop) | ≤ 1.8 MB of layers (≤ 8.8 MB with the prefetched bitmap) | 0 |
| Same, all-inclusive (plus current and next decoded DOM photos) | ≤ 128 / ≤ 64 / ≤ 16 MB | mobile 20.4; desktop 64.6 MB | 17.4 MB | **15.8 MB** (DPR 3, 2:3 worst case) | — |
| **Max texture size** | 4096 / 2048 / 1024 / — | 4096 (0 textures used; ≤ 256² grain only if adopted) | 2048 (0 used) | 1024 (0 used) | — |
| Canvas DPR / pixel cap | DPR ≤ 2 / ~1.5 / — | ≤ 2.0 / ≤ 2.5 Mpx | ≤ 1.5 / ≤ 1.2 Mpx | — | — |
| **Motion JS** (gzip, lazy) | ≤ 250 KB, **target ≤ 212** (C-0005-1) / same chunk / ≤ 30 KB / **0 KB** | planning **183 KB** (three.js path), top of range 198; raw WebGL2 path ~29 KB | same chunk | **≤ 8 KB** (planning 6) | **0 KB** |
| Initial-route JS added by motion (in the 60 KB budget) | 60 KB total (ADR-0014) | bootstrap ≤ 0.8 KB + T4 shell controller ≤ 1 KB = **≤ 1.8 KB**, the same at every tier | | | |
| **Texture transfer** (strict reading, §5) | **≤ 800 / ≤ 300 / ≤ 100 KB** / — | **0 KB textures**; speculative cap 800 KB | 0 KB; cap 300 KB | 0 KB; cap 100 KB | 0 (no prefetch) |
| Long tasks caused by motion | R-002 trigger: > 200 ms | each init task ≤ 50 ms at 4× CPU (target); **0 tasks > 200 ms** (hard) | same | same | same |
| JS heap held by motion | — | ≤ 5 MB | ≤ 5 MB | ≤ 1 MB | ≤ 0.2 MB |
| Input → acknowledgement | — | ≤ 100 ms (next frame) | same | same | same |
| Input → blade close start | Q7 ≤ 300 ms | bound **≤ 253 ms** (220 ms + 2 frames; spec §5.4) | same | same | ≤ 250 ms + decode |
| Luminance events (flashes) | SC 2.3.1: ≤ 3 per s | **≤ 2 per sliding 1000 ms window** (monotone aperture + ≤ 2 cycle starts in (t − 1000, t]; spec §5.2–§5.3) | same | same | ≤ 3 swaps in any half-open 1000 ms window (spec §5.2; `t4.swap.minSpacingMs`) |
| Frames at rest | — | **0** | 0 | 0 | 0 |
| Bytes before `load` | ADR-0014 home ≤ 700 KB | 0 motion bytes (chunk after `load` + idle) | 0 | 0 | 0 |

## 2. Motion JS breakdown (gzip; estimates until S1-006/S2-009 measure)
| Part | three.js path (ADR-0005 default) | raw WebGL2 path (Q3, open) | Notes |
|---|---|---|---|
| Renderer layer | three.js subset 160 (range 140–175) | ~6 (programs, buffers, instancing, uniforms) | concepts §1.6 |
| Shared runtime (TierController, GPU registry, context loss, observers, AbortController, Hermite tween, sliding-window flash limiter, coalescer) | 5 | 5 | |
| Easel scene and GLSL (2 programs × 2 variants) | 11 | 11 | |
| Own tween helper | 1 | 1 | Replaces GSAP (`motion-tokens.md` §6) |
| GSAP core | **0 (not included)** | 0 | C-0005-2: no sequence requires it |
| **Chunk subtotal** | **177** (top of range 192) | **~23** | |
| T3 module (also loaded at T1/2; used for context loss and slow shader compile) | 6 | 6 | Loaded before the chunk |
| **Total motion JS at T1/T2** | **183** (range 163–198) **≤ 212 target ✓, ≤ 250 ✓** | **~29 ✓** | |
| Total at T3 | 6 (≤ 8 allocation, ≤ 30 ceiling ✓) | 6 | |
| Total at T4 | **0** | 0 | |

**v3 note (ADR-0017 amendment 1 E1/E2):** the raw WebGL2 path is the production path, gated at **≤ 40 KB gzip** for the
built Tier 1/2 chunk (prototype motion-proto-v2/v3: **11.9 KB** = t3 1.57 + t12-raw 4.70 + core 5.65, results/bundle.json,
README §3.9; v4 corrects the v3 text's 11.0, which was the motion-proto-v1 figure, DEF-S2-018-05). The three.js column applies only under the E4 fallback, with the
212 KB gate.

**Re-open trigger (ADR-0005, PD-003):** if S2-009 measures more than 212 KB, the builder and motion-designer reduce scope
in this order: (1) drop three.js for the raw path (subject to ADR-0017); (2) drop the rim and grain code from the chunk.
The budget is never raised.

## 3. Memory derivation (the strict reading counts every byte the motion layer causes)
| Item | T1 mobile (390 × 482, DPR 2) | T1 desktop (v3 worst case: stage 1101 × 746 at 1920 × 1080; the canvas box equals the stage) | T2 mobile (DPR 1.5) | T3 (DPR 2.75 / 3) |
|---|---|---|---|---|
| Drawing buffer | 780 × 964 = 0.75 Mpx → **6.0 MB** | 1101 × 746 CSS at DPR 2 = 3.29 Mpx, over the cap, so scaled to 2.5 Mpx → **20.0 MB**. At 1440 × 900 (891 × 606) it is 1782 × 1212 = 2.16 Mpx, under the cap, → 17.3 MB, and T1 renders 1:1 on a DPR 2 screen. (v2 derived this from a 1200 × 800 stage that the v2 formula never produced.) | 585 × 723 = 0.42 Mpx → **3.4 MB** | — |
| Geometry, uniforms, programs | < 0.05 MB | < 0.05 MB | < 0.05 MB | — |
| Textures | 0 (0.35 MB only if a 256² grain is adopted) | 0 (0.35) | 0 | 0 |
| T3 compositor layers (bodies, edge strips, falloff; layout area × DPR² × 4 B; tile rounding excluded) | — | — | — | 50,112 CSS px² → **1.5 / 1.8 MB** |
| **Motion-caused subtotal** | **≤ 6.4 MB** | **≤ 20.4 MB** | **3.4 MB** | **≤ 1.8 MB** |
| Prefetched next bitmap (motion-caused, because T4 does not prefetch) | 7.0 MB (2:3, 1080 w) | 22.1 MB (2:3, 1920 w) | 7.0 MB | 7.0 MB |
| Current photo bitmap (present at T4 too) | 7.0 MB | 22.1 MB | 7.0 MB | 7.0 MB |
| **All-inclusive** | **20.4 MB ≤ 128 ✓** | **64.6 MB ≤ 128 ✓** | **17.4 MB ≤ 64 ✓** | **15.5 / 15.8 MB ≤ 16 ✓** |

### 3.1 Retained decoded images (v3; prototype delta 10)
**Why images are retained at all.** A swap must never paint a blank or half-decoded frame. The prototype found that a
decoded `Image` object that nothing references can lose its decoded bitmap before the swap that needs it: a Tier 4 swap
back to a previously shown print painted one blank frame. The controller therefore keeps a reference to each decoded
`Image` until it is shown or replaced.

**Bound (binding for S2-009 / S2-012):** at most **2** decoded images are retained by the motion layer at any time, at every
tier: the **shown** print and **one** other, which is either the n + 1 prefetch in the direction of travel or the pending
target of a request. Least recently used first out; the shown print and a pending target are never evicted. A target that
was evicted is decoded again behind the closed blades (signature-spec §4.3) or, at Tier 4, before its instant swap. Tier 4
never prefetches, so it retains the shown print and at most a pending target. `tools/lifecycle.mjs` reports the retained
count after a real-clock navigation run (README §3.7). (The prototype's deterministic test clock, `?clock=manual`, decodes
every frame up front so that timed captures never wait on real decoding; that test hook is not a visitor path and is
excluded from the bound.)

| Estimate (4 B/px decoded; MB = 10⁶ B) | 390 × 844, DPR 2.75 | 1440 × 900, DPR 2 |
|---|---|---|
| Rendition the browser picks for the photo window | 366 CSS px → 1,007 device px → **1080 w** | 855 CSS px → 1,710 device px → **1920 w** |
| One decoded image, the default frame | 4:5, 1080 × 1350 → **5.8 MB** | 3:2, 1920 × 1280 → **9.8 MB** |
| One decoded image, the §3 worst case | 2:3, 1080 × 1620 → **7.0 MB** | 2:3, 1920 × 2880 → **22.1 MB** |
| **2 retained, default frames** | **11.7 MB** | **19.7 MB** |
| **2 retained, worst case** | **14.0 MB** | **44.2 MB** |
| JS heap held for them (2 `HTMLImageElement` wrappers and a 2-entry map) | < 4 KB | < 4 KB |

**Fit against ADR-0017 part A (no row changes):**
- **Texture memory, all-inclusive** = motion-caused subtotal + "current and next decoded photo". The 2 retained images
  *are* those two bitmaps (the shown print is the current photo; the prefetch or pending target is the next), so the
  rows already contain them: T1 mobile 6.4 + 7.0 + 7.0 = **20.4 MB**; T1 desktop 20.4 + 22.1 + 22.1 = **64.6 MB**; T2
  3.4 + 7.0 + 7.0 = **17.4 MB**; T3 1.8 + 7.0 + 7.0 = **15.8 MB**, all equal to the bound rows and under the 128 / 64 / 16 MB
  ceilings. A third retained image would add 7.0 MB on mobile (T3 22.8 MB > 16 MB ceiling), which is why the bound is 2.
- **JS heap held by motion:** < 4 KB of wrappers against T1/T2 ≤ 5 MB, T3 ≤ 1 MB, T4 ≤ 0.2 MB. Decoded pixels live in the
  browser's image memory, not in the JS heap, and are counted in the texture rows above.
- **Tier 4:** no motion texture row applies ("—"). The shown print is the page's own photo, and a pending target is a
  photo the visitor asked for; both are present at Tier 4 without any motion. The ≤ 4 KB of wrappers fit the 0.2 MB heap row.

- **Driver overhead:** with 2× overhead on the drawing buffer, T1 desktop is 84.6 MB and T2 is 20.8 MB, both still under
  their ceilings.
- **T3 margin rule:** T3's all-inclusive margin is thin (0.2 MB). If S1-006 measures T3 layers above 1.8 MB (for example
  because of tile rounding), **T3 stops pre-decoding frame n + 1**. It then decodes on request behind the closed blades
  (hold ≤ 800 ms, spec §4.3), and the total becomes 7.0 MB + layers.

## 4. Frame-time method and reference profiles
- **Lab method (S1-006 pre-signal, S2-012 gate):**
  - Chromium via Playwright, viewport 390 × 844 at DPR 2.75, CPU throttled 4× (the ADR-0014 reference) and 6× (a harsher
    diagnostic, labelled as such).
  - 20 Easel cycles at 1 request per second, plus the 10 taps/s burst.
  - `__ubPerf` collects rAF Δt, CPU work, long tasks and `renderer.info`.
  - Report mean, p90, p99 and the share > 33.4 ms, per tier.
  - Desktop runs at 1440 × 900, DPR 2.
- **Labels:** every number is labelled "desktop emulation" with the GPU named. GPU throttling cannot be emulated, so
  mobile GPU cost is **not** claimed from emulation.
- **Physical device:** only from S2-016 (owner device) or a human-supplied result (QUALITY §5).

## 5. Texture transfer: the reading is settled (concepts Q1 / former DEF-S1-003-04)
**The binding reading for the motion layer is the strict one.**

> **"3D textures (transfer)"** = the cumulative encoded bytes, over the whole page session, of
> - (a) every resource the motion layer fetches or decodes in order to upload it to the GPU or to draw it with WebGL
>   (textures, image data, LUTs, grain, models), **plus**
> - (b) every speculative byte the motion layer fetches on the visitor's behalf that the visitor has **not** viewed
>   (prefetched renditions not yet shown).
>
> Excluded: DOM photo renditions that the visitor requests and views. ADR-0014's image rows govern those (full view
> ≤ 180 KB mobile, ≤ 400 KB desktop), and they are fetched identically at Tier 4.

- **Why the strict reading:**
  - It is the only reading that bounds what motion costs a visitor's data plan on Indian 4G (UD-001).
  - It cannot be gamed by moving texture bytes into speculative DOM fetches.
  - It holds for future 3D features.
- **It supersedes the three partial readings E, X and S** in concepts §1.6b:
  - (a) covers X;
  - (b) is the session-cumulative form of E, limited to bytes not viewed;
  - S's viewed frames are excluded because they are not motion costs: T4 fetches them too.
- **Easel under this reading:**
  - (a) = **0 KB** at every tier: no textures, and the photo is never in WebGL.
  - (b) is **enforced at runtime**:
    - A prefetch counts against the cap **when it is issued**, at its `transferSize` (same-origin `/media/` proxy,
      ADR-0007). If the size is unknown, it counts at the rendition's ADR-0014 maximum (180 KB mobile / 400 KB desktop /
      100 KB T3).
    - The prefetch is credited back when its frame is displayed.
    - Only one prefetch is outstanding at a time, in the direction of travel.
    - A prefetch is **not issued** if it would push the uncredited total over the tier limit: **T1 800 KB, T2 300 KB,
      T3 100 KB**. T3 also prefetches only renditions ≤ 100 KB (≤ 828 w). T4 never prefetches.
    - Normal browsing (each prefetched frame then viewed) keeps the total at ≤ 1 rendition, so the cap only bites on
      repeated direction changes. After that, frames load on request behind the closed blades (spec §4.3).
- **Consequence for other concepts:** under this reading, A/B-style photo-in-canvas concepts would count each frame they
  upload as (a), so 1,980 KB on mobile fails. That is why the reading is recorded here.
- **Planner action:** ADR-0017 (S1-009) should adopt this reading for every future motion feature. Until then, it binds
  the Easel through this spec.

## 6. Planner check: every number against MOTION §3 / ADR-0014
| Budget | Ceiling | Easel worst case | ≤ ceiling |
|---|---|---|---|
| T1 frame time | 16.7 ms | target 16.7; downgrade if > 18.0 sustained (§3.2 rationale: vsync quantisation) | ✓ (the sustained mean never stays > 18.0 at T1) |
| T2 frame time | ≥ 50 FPS (≤ 20 ms) | downgrade at > 20.0 | ✓ |
| T3 frame time | ≤ 20 ms | downgrade at > 22.0 sustained, as a main-thread proxy | ✓ (the proxy carries a 10 % tolerance, stated) |
| Draw calls T1 / T2 / T3 | 100 / 50 / 15 | 2–3 / 2–3 / 0 | ✓ |
| Texture memory T1 / T2 / T3 | 128 / 64 / 16 MB | 64.6 / 17.4 / 15.8 (all-inclusive) | ✓ |
| Max texture size T1 / T2 / T3 | 4096 / 2048 / 1024 | buffer sides ≤ 4096 / ≤ 2048; textures 0 (≤ 256) | ✓ |
| Motion JS T1/2 | 250 (target 212) | 198 (top of range, three.js path) | ✓ |
| Motion JS T3 | 30 | 8 | ✓ |
| Motion JS T4 | 0 | 0 | ✓ |
| Texture transfer T1 / T2 / T3 | 800 / 300 / 100 KB | 0 textures; speculative bytes capped at exactly these values at runtime | ✓ |
| Initial-route JS | 60 KB total | motion adds ≤ 1.8 KB (Q5: planner and UI confirm it is counted there) | ✓ |
| Home weight at load | 700 KB | +0 KB (lazy after `load`) | ✓ |

**Note on the T1 and T3 thresholds.** The *budgets* are 16.7 and 20 ms. The *downgrade triggers* sit at 18.0 and 22.0
ms. Those are measurement tolerances, not budgets: a vsync-locked 60 Hz run averages exactly 16.7 ms, and T3 is observed
through a main-thread proxy. S2-012's pass criterion is the budget (mean ≤ 16.7 ms with ≤ 5 % of frames > 16.7 ms at T1;
mean ≤ 20 ms at T2 and T3), not the trigger.

## 7. Reproducing the luminance figures (DEF-S1-003-17)
`signature-spec.md` §6.2 was computed with these formulas:
- `lin(v) = v ≤ 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055)^2.4`
- `L = 0.2126 R + 0.7152 G + 0.0722 B` in linear light
- black-alpha darkening `v' = v(1 − α)` in encoded space
- worst case at V = 1

Examples:
- α = 10/255 → lin(0.9608) = 0.913 (−0.131 EV), ΔL 0.087.
- α = 0.0925 → 0.802.
- ΔL ≤ 0.05 on `#FBF9F4` (L = 0.948) → α ≤ 0.0236 (6/255).
- Contrasts against the mat use `(L1 + 0.05) / (L2 + 0.05)`. Wall `#F2EEE6` gives L 0.857, and mat against wall is
  1.10:1.

S1-006 should commit a small script with the prototype that reproduces these numbers.

## v4.1 change note (S2-023, 2026-12-30; OD-006, REV-S2-022-01 O-5, OD-004; text only)
- **What:** line 45, the Tier 4 cell of the §1 "Luminance events (flashes)" row, read "≤ 4 swaps/s (≤ 2 pairs)", a v3
  leftover. It now reads "≤ 3 swaps in any half-open 1000 ms window", matching signature-spec v4 §5.2 as approved
  (REV-S2-018-02, DEF-S2-018-03).
- **Invariance:** no budget value or ceiling changed; the Tier 4 rule was already ≤ 3 in v4 §5.2 and `motion-tokens.md`
  §3. The note is appended here so every line number stays as at `a6ae2b2`. This file is now **motion-spec-v4.1**.

## v4.1 date correction (S2-027, 2026-12-30; REV-S2-023-01 DEF-S2-023-03; text only)
- **What:** the header date read 2026-12-18 next to the v4.1 version label. It now reads 2026-12-30, the v4.1 change
  date (the date of the v4.1 change note above).
- **Invariance:** no budget value, ceiling or rule changed; the version label stays **motion-spec-v4.1**; every other
  line is as at `1e56ddc`, at the same line numbers.
