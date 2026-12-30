# S1-005 / S2-018 — Signature specification: "The Easel" (Concept C)

- **Task:** S2-018 (spec revision; created under S1-005) · **Owner:** motion-designer · **Version:** **motion-spec-v4.1** (v4.1 = S2-023, change note at the end) ·
  **Date:** 2026-12-30 · **Status:** v4 approved (REV-S2-018-02, 94.1, at `a6ae2b2`); v4.1 approved (REV-S2-023-01, 94.1, at
  `1e56ddc`); this status line corrected by S2-027 (change note at the end). Prototype: `design/prototypes/motion-signature/` at motion-proto-v3.
- **Supersedes:** motion-spec-v3 (`0c3584f`, REV-S2-018-01, REJECTED 91.8 on high DEF-S2-018-03), which revised v2
  (`bff462f`, REV-S1-005-02, 95.3, approved). **§0.0 is the v3 → v4 change table**; §0.0a is the v2 → v3 table (still
  applies). No acceptance criterion and no budget number is loosened. §0.1 and §0.2 are kept for history.
- **Renderer:** raw WebGL2 is the primary Tier 1/2 path (ADR-0017 amendment 1 part E). "three.js" below names the
  fallback of part E4 only; the GLSL is the same on both.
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

### 0.0 v3 → v4 (S2-018 attempt 2: REV-S2-018-01, ADR-0017 PN-2, PD-016)
Same columns as §0.0a. "Looser?" says whether any rule became looser. None did.

| # | Resolves | Kind | v3 (0c3584f) | v4 | Sections / files | Looser? |
|---|---|---|---|---|---|---|
| 1 | **DEF-S2-018-03** (high) | criterion (**tightening**, ADR-0017 PN-2 on part A) and **token** | T4: swaps ≥ 250 ms apart (`t4.swap.minSpacingMs` 250), claimed "≤ 2 opposing pairs"; up to 4 swaps per window → literal 4 | **One rule everywhere:** a T4 swap is applied only in a frame whose timestamp is ≥ **334 ms** after the frame that applied the previous swap → **≤ 3 swaps start in any half-open 1000 ms window** after frame quantisation (60 Hz: 350 ms). Earlier requests deferred, latest wins. **Token changed for S2-020 to republish: `t4.swap.minSpacingMs` 250 → 334** (tokens.json `motion.flash.t4SwapMinSpacingMs`). No other token value changed | §5.2, §5.4, §7.3; tiers.md §4 "Cycle", "Flash limiter", §6, §7.1 L7 + new L8; motion-tokens.md §3, §8; core.js `TOK.t4Spacing`, `t4Allowed` (L8 simulation in tests/core.test.mjs); shell.js T4 path | **No (tighter)** |
| 2 | DEF-S2-018-03 | latency text | "Tier 4: ≤ 250 ms plus decode" | Unchanged for an **isolated** request (PN-2). New text for a request inside the 334 ms spacing: deferred to the first allowed frame (≤ 334 ms + 1 frame after the previous swap), latest wins; acknowledgement still ≤ 100 ms | §5.4; tiers.md §6 | No (the isolated bound is unchanged; deferral is the consequence of row 1, stated and measured) |
| 3 | DEF-S2-018-03 | criterion (**tightening**) | §8.3 pass: method A ≤ 2 binding; literal and C "reported" (literal > 3 a build defect) | Pass for every pattern: **A ≤ 2, literal ≤ 3 and C ≤ 2**, plus ≤ 3 T4 swaps per window; patterns add **P-alt250/P-alt267 from each of the 7 starting prints** at every tier | §8.3 | **No (tighter)** |
| 4 | DEF-S2-018-03 | tool (prototype) | `flash.mjs` `perPos()` did not recount when an event turned mixed (literal 3 reported where 4) | Counter extracted to `tools/flashcount.mjs`, recounted on every change; unit cases: 4 swaps at 0/250/500/750 → literal 4 (fixed) vs 3 (v1 counter) | README §3.3, tests/flashcount.test.mjs | No |
| 5 | DEF-S2-018-05 | number (stale) | E4c area "2 × 12 × 4 px" / "2 × 48 px²" | **2 × 12 × 5 px = 2 × 60 px² at 390** (0.95 % of a field), 2 × 18 × 8 px at 1440; conclusion (not a transition) unchanged | §1.2, §6.2, §6.3 | No |
| 6 | DEF-S2-018-05 / Δ3 | text, number | §3.1: chamfers as 4 quads per blade, "≈ 10 tris per blade, ≈ 40 total" | **10 triangles in total** (2 ShadowLight + 8 blade quads); the chamfer band is computed in the fragment shader (prototype delta 3, accepted). budgets.md §1 "Triangles" estimate ≈ 42 → 10; its ceiling ≤ 200 is unchanged | §3.1; budgets.md §1 | No |
| 7 | DEF-S2-018-05 / Δ4 | text | §7.2 silent on layering and T3 cross-shadows | T3 blades are a separate layer over the unchanged rest DOM; E5 along the body length; no E4c in motion at T3 (delta 4, accepted for the flat tier) | §7.2 | No |
| 8 | Δ5 (ruling Q5) | text (implementation constant) | not stated | `swapPaintMs` = 17: reveal start ≥ swap + 17 ms; not a token; no timing change when the swap is on time | §4.3 | No |
| 9 | DEF-S2-018-05 | number (stale) | budgets §2 note "11.0 KB" | **11.9 KB** (measured motion-proto-v2/v3) | budgets.md §2 | No |
| 10 | DEF-S2-018-06 | text (case and method added; **not a gate condition**) | §6.4 cases: 390 and 1440 | Adds the **1920 × 1080 @2 T1** case, the device-pixel-aligned buffer-scale method (k = DPR·n/(n+1), edge snap), cap **2.5 Mpx unchanged**; prototype 0.55 px reported as a known residual; the ≤ 0.5 px pass is verified on the built scene in S2-012 | §6.4 | No (criterion, mask and cap unchanged) |
| 11 | DA-1 (PD-016) | text | §8.2: Play/Pause 44 × 44 in the viewer's bottom bar | **96 × 44, first in the viewer's top toolbar (viewer.md §1)** | §8.2 | No (larger target) |
| 12 | DA-2 (PD-016) | text | motion-tokens §7 "Live-region announcements: settled states only" | Adds: for the viewer, the settled state is the **accepted logical position**, announced ≤ 100 ms after the request even if pixels are deferred; intermediate pixels never announced | motion-tokens.md §7 | No |
| 13 | DA-4 (PD-016) | text | "programmatic changes only" (§7 Viewer slide, §3 `flash.window.*`) | "every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier"; viewer entries are completion times | motion-tokens.md §3, §7 | No (covers more events; completion times are stricter) |
| 14 | DA-5 + DEF-S2-015-09 (PD-016) | text (contract) | tiers.md had no read contract | **§2.0 tier read contract** as portfolio.md §0.2 at 67ddcb4 (`data-tier` ∈ {pending, 4, 3, 2, 1}, writers, `ub:tier`, Stage A writes 4 for A4 cap 4 and A5, Stage B host ≤ 0.1 KB hook + lazy motion-lite), plus: on Easel pages the shell imports the same motion-lite, **one shared selectTier**, inside the 0.8 KB + 1 KB = 1.8 KB budgets (ADR-0017 part C, unchanged) | tiers.md §2.0 | No |
| 15 | banner (DEF-S2-018-05) | prototype text | "(S1-006)" | "(S2-018)" (same length, so the banner height and the measured geometry are unchanged) | index.html | No |

**Unchanged in v4:** every other token value; the T1–T3 limiter (2 starts per (t − 1000, t]); the parity criterion, mask
and caps; budgets §1; the geometry of §1.1; §8.3 part G reading itself.

### 0.0a v2 → v3 (S2-018: REV-S1-006-01, REV-S1-005-02, REV-S1-007-01, REV-S1-008-01, ADR-0017 amendment 1)
"Kind" says what the reviewer must check: **criterion** (a pass/fail rule), **formula**, **mask**, **number**, **visual**
(what renders), **text** (wording only, nothing renders differently). The last column says whether any rule became
looser. None did.

| # | Resolves | Kind | v2 (bff462f) | v3 | Sections | Looser? |
|---|---|---|---|---|---|---|
| 1 | **DEF-S1-005-08** | formula (constraint added) | Completion: "re-timed … with a velocity-matched cubic Hermite"; the start slope was unbounded, so a fast edge overshot rest by up to 1.537 px and reversed | Normalised start slope **m = clamp(D·v₀/Δ, 0, 3)**, which is m₀ = min(D·v₀, 3(1 − p₀)) in progress units; Fritsch–Carlson makes the curve monotone, so the completion never overshoots or reverses | §5.1 | No (tighter: adds a monotonicity guarantee) |
| 2 | **DEF-S1-006-01** | formula, number, visual | ≥ 1024: W = min(1200, track), H = min(4:5 formula, 78svh − header − banner). Text said "W = 1200, H = 800". Measured at 1440 × 900: 1200 × 600, 846 × 564 photo, 18 px mats top/bottom vs 177 px at the sides, stage flush under the header | ≥ 1024: **H first, W from H** for the 3:2 desktop frame: H₀ = round(78svh − header − banner − 24), ph = H₀ − 2m, pw = round(1.5·ph), **W = pw + 2m, H = ph + 2m**, capped by the track min(1200, viewport − 96). **Even 18 px mat on all four sides; 24 px gap under the header.** 1440 × 900: **891 × 606**, photo 855 × 570 (prototype with its 30 px demo banner: 846 × 576, photo 810 × 540, measured). The "1200 × 800" text is replaced by the real values | §1.1, §1.2 (desktop E1), §6.4 | No (both new rules are added constraints) |
| 3 | REV-S1-008-01 / PC-5 | formula, number | Only the full stage was defined below 600 (W = viewport) | **stage-inset below 600: W = viewport − 2 × 20** (the page margin, not the mat): 280 at 320, 320 at 360, 350 at 390; H by the same rule. stage-full is unchanged | §1.1 | No (new variant) |
| 4 | **DEF-S1-006-02** | visual (chamfer profile) | Chamfer: a hard 1.5 px band, `0.92 + 0.08·N·L` | The chamfer's inner boundary is a **1 px linear ramp**: weight 1 for d ≤ 1.0 px from the blade's inner edge, falling linearly to 0 at d = 2.0 px (mean width still 1.5 px). Same weight in the shader and in the DOM (2 px box with a mask). This removes the 1-device-row disagreement that failed ΔE00 max | §3.5, §7.2 | No |
| 5 | **DEF-S1-006-02** | visual (DOM structure, same function) | E4 at rest = two layered strips (top 16 px, left 10 px) | E4 at rest = **one element over the photo window** with both profiles as masks combined by `mask-composite: add` (= source-over = item 6's formula). The photo is composited once, as under the canvas. Each 7-stop profile ends with a transparent stop at o + 2.5σ + 0.5 px | §3.5 | No |
| 6 | Prototype delta 2 | formula, number | §3.3 / §3.5: aS = α₀·(1 − Π(1 − occᵢ)) (max 0.20), described as "the same product CSS produces", which it is not | **aS = 1 − Π(1 − α₀·occᵢ)**, which is what CSS layering and the prototype produce. Maximum **0.36** where the top and left shadows overlap, confined to the photo-window corner: ≤ 11.5 × 5.1 px at 390 (inside a **12 × 12 CSS px** square), ≤ 18.4 × 11.0 px at 1440. Area and luminance proof added | §3.3, §3.5, §6.2, §6.3 | No (the flash criteria are unchanged and still met; the proof is restated) |
| 7 | **DEF-S1-006-02** | criterion and mask: **unchanged** | P0/P1: ΔE00 p99 ≤ 1, max ≤ 2 over stage pixels outside a 1 px band on each blade edge; edge geometry ±0.5 CSS px; T1 cap ≤ 2.0 DPR / 2.5 Mpx | **Identical.** Stated explicitly so the reviewer can see nothing moved. The 1440 cases now run at the new geometry (891 × 606 is 2.16 Mpx at DPR 2, inside the 2.5 Mpx cap, so T1 renders 1:1 there) | §6.4 | No |
| 8 | **DEF-S1-006-07** | visual | E5: `uMat·(1 − uGradA·g)`, quantised to 8 bits (1-level bands about 400 px apart at desktop width) | Shader: a static ±0.5/255 dither on blade tops before quantisation (T1 and T2). T3: the body gradients are 1-D error-diffused strips at device resolution. DOM rest mats are unchanged (thin bands, no visible stepping) | §3.5, §7.2 | No |
| 9 | REV-S1-008-01 (E4c) | visual, text | E4c corner strips 12 × 6 px; chamfer lines had no published static value, so S1-008 omitted them and the stubs read as an 18 px overhang of the top shadow | **E4c is always drawn together with the top blade's chamfer line over the same span** (the line runs the full stage width). Static chamfer values are published (§1.2). A layout that omits the chamfer lines must omit E4c too. The strip height follows the profile (⌈o + 2.5σ + 0.5⌉: 5 px at 390, 8 px at 1440) | §1.2, §3.5 | No |
| 10 | **DEF-S1-006-04** | criterion (clarified, standard unchanged) | §8.3: "Count opposing pairs in every sliding 1000 ms window" (under-specified: the literal reading gives 3 for Tier 4 P-burst) | §8.3 states the binding reading of ADR-0017 amendment 1 part G (per field position; at most one transition per position per frame pair; a flash is two opposing transitions over time). **≤ 2 flashes per 1000 ms is unchanged.** The literal and method C counts are reported alongside; literal > 3 is a defect | §8.3 | No (the ≤ 2 standard binds unchanged; the literal count is still capped at the WCAG 3) |
| 11 | **DEF-S1-006-03** | criterion (conformance) | §1.3 silent on the ends; the prototype wrapped 7 → 1 | **PC-10:** the rail never wraps. At print 1 Prev, and at print m Next, are `aria-disabled="true"`, stay focusable and do nothing (easel-rail.md at 3a2b7a7). Wrap-around exists only behind the test-only URL flag `?wrap=1` of the prototype tools | §1.3, §2.1 | No |
| 12 | REV-S1-007-01 | text (figures) | E3 1.34:1; E2 1.46:1 at α 0.14 | **E3 1.38:1** against the mat; **E2 1.51:1** at α 0.14. Method stated: black composited in **encoded sRGB** over the wall `#F2EEE6`, contrast against the mat `#FBF9F4` | §1.2 | No (no value changes; the figures were understatements) |
| 13 | Prototype delta 10 | number (new, bounded) | — | Retained decoded images: **≤ 2** (the shown print plus one prefetched or pending target), inside the ADR-0017 part A all-inclusive texture and JS-heap rows | `budgets.md` §3.1 | No (new tighter bound) |
| 14 | ADR-0017 am. 1 | text | three.js named as the default renderer | Raw WebGL2 named as the primary path; three.js only under part E4 | header, §3.1 | No |

**Unchanged in v3 (re-checked):** every timing and token (`motion-tokens.md`), the limiter and latency derivation (§5.2–§5.5),
the lamp and penumbra formulas (§3.3), the 390 geometry and rail placement (§1.1 stage-full, §1.3), E1 at 390, the falloff
and E5 caps (§6.2), every `budgets.md` §1 budget (only the triangle estimate is corrected, v4 row 6), tiers.md.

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

### 1.1 Stage formula (v3: desktop rows and stage-inset; DEF-S1-006-01, PC-5)
| Symbol | Rule |
|---|---|
| m (mat) | 12 below 768 · 16 from 768 to 1023 · 18 from 1024 |
| header | 56 below 1024 · 72 from 1024 (D1 §7) |
| gap | 0 below 1024 (the stage sits under the header with the E3 hairline) · **24 from 1024**: between the header's bottom edge and the stage |
| `banner` | 0 in production. Demo builds subtract the PLACEHOLDER banner (§1.3 PC-1b) |
| **Below 1024 (stage-full, unchanged from v2)** | W = the viewport below 600 (0 px side baseboard), viewport − 2 × 40 from 600 to 1023. **H = min((W − 2m)·5/4 + 2m, 78svh − header − banner)**, rounded |
| **Below 600, stage-inset (new)** | **W = viewport − 2 × 20.** The 20 is the page margin of PC-4/PC-5 (not the mat), so the rail's content spans exactly the stage. Same H rule, same 12 px mat. From 600 the inset width is the UI lane's (`signature.experience.md` §2) with the same H rule |
| **From 1024 (new: H first, then W from H)** | H₀ = round(78svh − header − banner − gap); **ph = H₀ − 2m; pw = round(ph·3/2); W = pw + 2m; H = ph + 2m.** If W > track = min(1200, viewport − 2 × 48), then W = track, pw = W − 2m, ph = round(pw·2/3), H = ph + 2m. The 3:2 whole frame (the desktop default) therefore has **an even mat on all four sides**. The stage is centred in the track; the UI lane may align it to the track's left edge (D1 §7 split) without changing W or H |
| u | clamp(W / 97.5, 4, 8) px |

**Worked values (production: banner 0; "measured" = the prototype at motion-proto-v2, `results/geometry.json`, which carries
its demo banner):**

| Viewport | Layout | W × H | Photo window (frame) | Mats T / R / B / L | Gap | Measured in the prototype |
|---|---|---|---|---|---|---|
| **390 × 844** | full | 390 × **482** | **366 × 458** (4:5) | 12 / 12 / 12 / 12 | 0 | 390 × 482 (48 px banner is within the H cap) |
| 375 × 667 | full | 375 × 463 | 351 × 439 (4:5) | 12 | 0 | 375 × 398 (banner 66 subtracted) |
| 320 × 568 | full | 320 × 387 | 290 × 363 (4:5) | 12 / 15 / 12 / 15 | 0 | 320 × 321 (banner 66) |
| 390 × 664 svh¹ | full | 390 × **462** | 350 × 438 (4:5) | 12 / 20 / 12 / 20 | 0 | — |
| 768 × 1024 | full | 688 × 743 | 569 × 711 (4:5) | 16 / 59.5 / 16 / 59.5 | 0 | 688 × 713 (banner 30) |
| **320 × 568** | **inset** | **280** × 344 | 256 × 320 (4:5) | 12 | 0 | **280** × 321 (banner 66), stage x 20–300, rail content 20–300 |
| **360 × 640** | **inset** | **320** × 394 | 296 × 370 (4:5) | 12 | 0 | 320 × 377 (banner 66) |
| **390 × 844** | **inset** | **350** × 432 | 326 × 408 (4:5) | 12 | 0 | **350 × 432**, stage x 20–370 |
| 1024 × 768 | full | 737 × 503 | 701 × 467 (3:2) | 18 | 24 | 692 × 473, mats 18 / 18 / 18 / 18, gap 24 |
| 1280 × 800 | full | 774 × 528 | 738 × 492 (3:2) | 18 | 24 | 729 × 498, mats 18, gap 24 |
| **1440 × 900** | full | **891 × 606** | **855 × 570** (3:2) | **18 / 18 / 18 / 18** | **24** | **846 × 576, photo 810 × 540, mats 18 / 18 / 18 / 18, gap 24** (banner 30) |
| 1920 × 1080 | full | 1101 × 746 | 1065 × 710 (3:2) | 18 | 24 | 1056 × 716, mats 18, gap 24 |

¹ The iPhone Safari small viewport with both toolbars is an **estimate**; S2-016 records the real value on a device.

- **Coordination with the S1-008 home (3a2b7a7).** Its 1440 hero is a 1200 × 596 stage with an 840 × 560 photo (side
  mats 180). v3 keeps the print at almost the same size (855 × 570, +1.8 %), the same 18 px mat and the same 72 px header,
  and lets the stage hug the print instead of the track. At 1440 the v3 stage (891) is within 3 px of 8 of the 12 D1
  columns (8 × 90 + 7 × 24 = 888 on the 1344 track), so the D1 §7 split (print left, text right) or the S1-008 order (wall
  label and title below) both still fit. The UI lane updates its ≥ 1024 rows and the desktop `sizes` attribute
  (`min(1164px, 100vw − 132px)` becomes the photo-window width, 855px at 1440) in its next patch; this spec does not edit
  design/ui.
- A frame whose aspect is not 3:2 (for example 1280 × 815 at 1440) keeps the fixed stage and gets a wider top and bottom
  mat. The stage never resizes between frames.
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
  - Contrast is computed after compositing black at α **in encoded sRGB** (`out = dst × (1 − α)` on the 8-bit values,
    §6.1), with the WCAG formula. Linear-light compositing would give lower figures (E3 1.21:1, E2 1.27:1), so encoded is the stated
    method and the figures below are reproduced by `tools/luminance.mjs` (`results/luminance.txt`).

| Edge | Definition (one lamp; values at 390, 4:5) | Element and tiers | Result |
|---|---|---|---|
| **E1 Easel cast shadow** (wall, below the stage) | Easel base height h_e = 1u. o_y = 4.55, o_x = 3.68 (off-screen at 390), σ = 1.07 (CSS blur 2.14), α₀ = 0.20. CSS: `box-shadow: 3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` on `.easel` | DOM only, **static at every tier**, **never drawn by the canvas**, never animated | See the E1 table below: **1.75:1 against the mat** over the first 2 px |
| **E2 Contact line** (bottom edge) | Optional, 1 px, α 0.10–0.18. **Recommended: off**, because E1 now carries the bottom edge | DOM | **1.51:1 at α 0.14** against the mat: black α 0.14 composited in encoded sRGB over the wall `#F2EEE6` gives `#D0CDC6` (v3; v2 said 1.46, which does not reproduce; REV-S1-007-01) |
| **E3 Frame-edge hairline** (top edge) | 1 px, α 0.10–0.14 (or `rule` `#D6CFC0`). Recommended α 0.10. The top edge is lamp-side, so it carries no shadow | DOM | **1.38:1 against the mat** at α 0.10: black α 0.10 composited in encoded sRGB over the wall `#F2EEE6` gives `#DAD6CF` (1.376:1; v3; v2's 1.34 is α ≈ 0.09; REV-S1-007-01). `rule`: 1.47:1. Where a layout draws the hairline inside the stage over the mat, the same α gives `#E2E0DC`, 1.25:1 |
| **E4 Blade-edge shadows on the photo** (analytic) | **top:** o 3.20, σ 2.15, α at the edge 0.186, extent 7.4 px · **left:** o 1.30, σ 1.07, α at the edge 0.178, extent 3.4 px · **bottom, right:** 0 (cast away from the photo, under the blade) | DOM at rest: one element over the photo window with the two profiles as masks (v3, §3.5); the canvas in motion | Area 2.3 % of the stage (§6.3). Where top and left overlap: aS = 1 − (1 − α_T)(1 − α_L), 0.331 at the rest corner pixel, ≤ 0.36 in motion (§6.2) |
| **E4c Cross-shadows** (lower blade tops at the two top corners) | Top blade onto the left and right blades: o 1.59, σ 1.07, α₀ 0.20 (390); o 2.02, σ 2.14 (1440). Strip height ⌈o + 2.5σ + 0.5⌉ = 5 px at 390, 8 px at 1440 (v2: a fixed 6). **v3 (REV-S1-008-01): always paired with the top blade's chamfer line over the same span** (row "Chamfer lines" below); omit both or neither | DOM corner strips at rest; the canvas in motion | 2 × 12 × 5 px at 390 (v4: was "× 4", DEF-S2-018-05); 2 × 18 × 8 px at 1440 |
| **Chamfer lines** (v3: static values published) | The blades' inner bevels, `0.92 + 0.08·N·L` as a black α = 1 − factor, linear along each line (left → right, top → bottom). Mean width 1.5 px: weight 1 for the first 1.0 px from the inner edge, linear to 0 at 2.0 px (§3.5). **390:** top 0.050 → 0.056, left 0.046 → 0.055, bottom 0.002 → 0.012, right 0.003 → 0.019. **1440:** top 0.041 → 0.051, left 0.047 → 0.052, bottom 0.004 → 0.020, right 0.001 → 0.008. Other geometries: computed by the shared rest function (§3.5) | DOM at rest (every tier, Tier 4 included); the canvas in motion | The top line runs the full stage width, across the E4c corners |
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
- **Desktop (v3; 1440 × 900: W = 891, H = 606, u = 8):** E1 shows on the bottom and right edges, with **o_y = 5.72,
  o_x = 8.41 and σ = 2.14** (CSS `box-shadow: 8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)`). v2's "W = 1200, H = 800" text gave
  7.5 / 11.3 for a geometry that never rendered. In general, o = (edge − lamp_xy)·h_e/(z_L − h_e); the controller computes
  it per geometry (§3.5).
- **E4c and the chamfer lines (v3, REV-S1-008-01).** At ≥ 1024 the E4c stub spans the whole 18 px side mat under the top
  blade. Without the top chamfer line above it, nothing shows the step between the top blade and the side blade, and the
  stub reads as the top shadow running 18 px past the photo. With the line, the corner reads as what it is: a raised top
  blade casting onto a lower side blade, and the stub ends at the stage edge where the side blade ends. So E4c is
  published only together with the chamfer lines (static values in the table). Designer captures:
  `screenshots/motion-signature-zoom2x-topleft-t{1,2,4}-1440-chromium.png`.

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
| **PC-10 (v3, DEF-S1-006-03)** | **The rail never wraps.** On print 1, Prev is `aria-disabled="true"`; on print m, Next is. Both stay focusable (no `disabled` attribute, tabindex unchanged), keep their accessible names, and activating them by tap, click, Enter, Space, ← / → or a swipe does nothing: no cycle, no flash, no counter change, focus stays put (easel-rail.md §3 at 3a2b7a7). The disabled state follows the acknowledged target, so it always agrees with "n of m". Prototype only: the URL flag `?wrap=1` turns wrap-around on for the measurement tools (flash, frames, latency), so long tap bursts keep producing cycles; it is never a visitor path, and production has no wrap without an ADR and an easel-rail re-review. Verified by `tools/geometry.mjs` (`results/geometry.json` → `railEnds`) |

---

## 2. Inputs (touch first, then keyboard, then desktop pointer). Unchanged from v1; verified.

### 2.1 Parity table
| Intent | 390 touch (primary) | Keyboard | Desktop pointer |
|---|---|---|---|
| Next print | Tap **Next**; or swipe left on the stage (§2.2) | Tab to the rail → Enter/Space on Next; or → while focus is in the rail | Click Next |
| Previous print | Tap **Prev**; or swipe right | Enter/Space on Prev; or ← in the rail | Click Prev |
| At an end (v3, PC-10) | Prev on print 1 / Next on print m does nothing (aria-disabled, focusable) | same | same |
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
└─ Blades ×4     one instanced unit quad (2 tris per blade, 8 total). Per instance: rect, height h, pair id.
                 The fragment shader draws the bevelled box seen from above: top = mat + E5 + cross-shadow (E4c in
                 motion); the 45° chamfer band (§3.5, with its 1 px ramp) = N·L; rim (T1); grain (T1). Opaque.  draw 2
Total: 2 draw calls, 10 triangles (2 + 8), 0 textures.
Uniforms: uBlade[4] (x0,y0,x1,y1,h), uLamp (x,y,z,R), uShadowA (= 0.20), uFalloffA (≤ 10/255 × ramp),
          uGradA (≤ 6/255), uRim (0..1 ramp, T1), uGrain (0..1 ramp, T1), uMat (sRGB bytes), uDitherSeed
```
- No textures, shadow maps, post-processing or render targets.
- **Chamfer in the fragment shader (v4; prototype delta 3, accepted in REV-S2-018-01 ruling Q5).** v1–v3 described the
  chamfers as 4 extra quads per blade (≈ 42 triangles in total). The approved prototype computes the chamfer band per
  fragment from the distance to the blade's inner edge, on one quad per blade: **10 triangles in total**. The look is the
  same (parity passes with the unchanged mask, §6.4), with fewer vertices and no geometry seams. The DOM rest look is
  unchanged (§3.5).
- **Draw order:** ShadowLight, then Blades.
- **Raw WebGL2 (the primary path, ADR-0017 amendment 1 part E):** 2 programs, 1 quad buffer, 1 unit-quad buffer, 1 instance
  buffer of 4 × 6 floats, 2 VAOs, plain uniforms (no uniform block is needed for 2 programs; prototype delta 7). The scene
  graph above describes the same two draws; three.js applies only under part E4.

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
- **Combination (v3, prototype delta 2):** **aS = 1 − Π(1 − α₀·occ_i)**: each blade's shadow is a black layer of α₀·occ_i, and
  layers combine by source-over. This is the product CSS produces when shadow layers composite, and what the shader and the
  DOM rest look both compute. (v2 wrote α₀·(1 − Π(1 − occ_i)), which caps the overlap at α₀ and is not what CSS does.) Where
  the top and left shadows overlap at the photo-window corner, aS reaches **0.36** when both are fully on (mid-travel); at
  rest the corner pixel is 0.331. Area and luminance: §6.2, §6.3.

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
2. `aS = 1 − Π(1 − uShadowA·occ_i)` (v3; max 0.36 where the top and left shadows overlap, §6.2).
3. `aF = uFalloffA × smoothstep(0.35, 1.0, (|p − lamp_xy| − d_min)/(d_max − d_min))`, darkest at the bottom-right
   corner, the one farthest from the lamp.
4. `a = 1 − (1 − aS)(1 − aF)`.
5. Dither ±0.5/255 (per frame). **Cap after dither** where `aS = 0`: `a ≤ 10/255`.
6. Output `vec4(0, 0, 0, a)`.
- **Cost:** about 42 ALU at T1 and 38 at T2 (4 erf + falloff + dither). 0 fetches.

**Blades (fragment):**
- **Top faces:** `uMat` bytes × (1 − uGradA·g), where g is linear from the top-left corner to the bottom-right (E5,
  encoded space as in CSS). Then × (1 − uShadowA·occ_cross) (E4c).
- **Chamfers (45°, mean width 1.5 px):** `0.92 + 0.08·N·L`, applied as encoded darkening with a **weight w(d)** (v3,
  DEF-S1-006-02): `w = clamp(1.5 + 0.5 − d, 0, 1)`, where d is the distance from the blade's inner edge in CSS px, so w = 1
  for d ≤ 1.0 and falls linearly to 0 at d = 2.0 (`uChamferRamp` = 1). Colour = top × mix(1, 0.92 + 0.08·N·L, w). Far-side
  chamfers (the top and left blades) are slightly darker; lamp-facing chamfers (bottom and right) almost match the mat.
  *Why the ramp:* a hard 1.5 px band lands on different device rows in the canvas (sampled at its buffer DPR, then
  resampled to the device grid) and in the DOM (device-pixel raster). That one row was the whole ΔE00-max failure in
  S1-006 (2.75–3.39). A 1 px linear ramp is reproduced by bilinear resampling almost exactly, and physically it is the
  rounded arris between the bevel and the top face.
- **T1 only:** rim (Blinn–Phong exponent 32) × `uRim` × w, output ≤ `#FFFFFF`; grain ±1.5 % × `uGrain` × (1 − w) on the top faces.
- **Dither (v3, DEF-S1-006-07):** a static ±0.5/255 offset per device pixel (a hash of `gl_FragCoord`, no seed, so it does
  not shimmer) is added to every blade pixel before 8-bit output, at T1 and T2. The E5 gradient spans about 6 levels
  across the stage; without dither it shows 1-level bands (about 400 px apart at desktop width).
- **Cost:** about 30 ALU at T1 and 18 at T2.

**The DOM rest look is the same function at the rest geometry:**
| Rest element (DOM, all tiers) | Content |
|---|---|
| `.easel` | E1 `box-shadow` (σ = blur/2) |
| Blade bodies ×4 | `uMat` + E5 `linear-gradient` (the same g, the same α ≤ 6/255). Not dithered: at rest the mats are 12–18 px bands, where 1-level steps are not visible |
| **E4 (v3): one element over the photo window** | Black, with two masks: the top profile 0.20·Φ((3.20 − d)/2.15) (vertical, from the top edge) and the left profile 0.20·Φ((1.30 − d)/1.07) (horizontal, from the left edge), combined by `mask-composite: add` (source-over, so the corner is 1 − (1 − α_T)(1 − α_L), §3.3). Each profile is the 7-stop gradient plus a transparent stop at the last stop + 0.5 px, so the mask is 0 beyond o + 2.5σ + 0.5. The photo is composited once, as under the canvas. (v2's two layered strips rounded each channel twice in the corner and could leave a device-row seam where boxes met at fractional positions.) |
| Bottom and right blade edges | chamfer line only (α ≤ 0.02) |
| Corner strips on the left and right blade tops (side-mat width × ⌈o + 2.5σ + 0.5⌉, under the top blade's edge) | 0.20·Φ((1.59 − d)/1.07) at 390 (E4c). Always with the top chamfer line over the same span |
| Chamfer lines (v3: 2 px boxes) | the same `0.92 + 0.08·N·L` values as a black α along the line, with a mask equal to w(d): 1 for the first 1 px from the inner edge, linear to 0 at 2 px |

Rest values for other frame aspects and breakpoints come from the same formulas. The controller computes them in JS
(≤ 0.3 KB, shared by the T4 shell, T3 and T1/2) and writes them as CSS custom properties on the stage. No breakpoint
table can drift from the shader.

**Colour pipeline:** lighting factors apply in encoded space. The canvas emits the token's sRGB bytes (raw WebGL2:
`drawingBufferColorSpace = "srgb"` and no conversion in the shader; three.js under E4: `ColorManagement.enabled = false`,
`RawShaderMaterial`). This is what makes ΔE00 ≤ 1 at handback achievable.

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
- **Implementation constant (v4; prototype delta 5, accepted in REV-S2-018-01 ruling Q5): `swapPaintMs` = 17.** The reveal
  may start only at max(close end + `easel.hold.closed` 40, the burst/decode hold end, swap time + 17 ms), so at least one
  frame paints the new image under full cover even when the swap happens late in the hold. It is not a token: it changes
  no timing when the swap happens on time (240 + 17 < 280), and the builder keeps it as a named constant beside the machine.
- **Prefetch:** n + 1 in the direction of travel, after `load` + idle, while the stage is visible, within the speculative
  cap (`budgets.md` §5).
- **Decode before the swap:** a detached `Image` with the same `srcset`/`sizes`, then `decode()`. The swap happens at
  `closed` once the decode has resolved. The decoded `Image` stays referenced until it is shown or replaced, and at most
  **2** are retained (the shown print plus one prefetch or pending target; v3, `budgets.md` §3.1).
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

### 5.1 Phases (v2: the aperture is monotone within a cycle; v3: the completion curve is monotone too)
| Phase | Includes | Aperture | A new request… |
|---|---|---|---|
| **Covering** | close (0–240), closed hold (40 ms), decode hold (≤ 800 ms), burst hold | closing or 0 | **retargets**: the latest target wins, with no limiter use and no luminance change. Nothing is uncovered, so nothing can alternate |
| **Revealing** | slot, slot dwell, open, convergence | **only grows** | starts **completion at once**: the current print's remaining open is re-timed to min(remaining, **220 ms**) with a velocity-matched cubic Hermite, so the blades visibly speed up in the next frame. The next cycle's close starts at **max(completion end, limiter-allowed time)**. **The slot never re-closes.** |
| **Rest** | — | full | starts a close in the next frame (the limiter always allows it at rest, §5.3) |

- **Completion curve (v3, normative; DEF-S1-005-08).** At a revealing request at time r, each edge k with position x(r),
  velocity v₀ (px/ms) and rest position x_rest is re-timed over D = min(its remaining open time, 220 ms):
  - x(t) = x(r) + Δ·h(u), with Δ = x_rest − x(r) and u = (t − r)/D;
  - h(u) = m·(u³ − 2u² + u) + (3u² − 2u³), a cubic Hermite from (0, 0) with slope m to (1, 1) with slope 0;
  - **m = clamp(D·v₀/Δ, 0, 3)** (m = 0 if Δ = 0). In progress units, with p₀ the edge's current progress along its open and
    v₀ in progress per ms, this is **m₀ = min(D·v₀, 3(1 − p₀))**: the start slope matches the edge's velocity unless that
    would overshoot, and the normalised clamp is [0, 3].
  - By Fritsch–Carlson, h is monotone on [0, 1] if and only if 0 ≤ m ≤ 3, so **the completion never overshoots rest and
    never reverses**: the aperture only grows. Without the clamp, a tap at the start of the open (velocity matched to
    `ease.blade.open`'s 5.25 start slope) overshoots by **1.537 px** and comes back, which is an aperture decrease.
  - Verified in the prototype: `tests/core.test.mjs` reproduces the uncapped 1.537 px overshoot, shows no overshoot or
    reversal with the clamp at T1–T3, and a 1 ms tap grid over the whole reveal shows no decrease. Every flash run logs
    aperture decreases after the slot opens: 0 (README §3.3).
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

- **Tier 4 (v4, tightened; DEF-S2-018-03, ADR-0017 PN-2):** a swap is applied only inside a frame callback whose
  timestamp t satisfies **t ≥ t_last + `t4.swap.minSpacingMs` = 334 ms**, where t_last is the timestamp of the frame that
  applied the previous swap. Because 3 × 334 = 1002 > 1000, **at most 3 swaps start in any half-open 1000 ms window
  [t, t + 1000) after frame quantisation**, at any refresh rate (at 60 Hz the spacing quantises to 21 frames = 350 ms; at
  120 Hz to 341.7 ms). A request that arrives inside the spacing is **deferred** to the first allowed frame; while it
  waits, newer requests replace it (**latest wins**), and a superseded target is never shown. The acknowledgement
  (counter, Full frame pressed state, rail ends) is not deferred (§5.4).
  - *Why (v3 was wrong):* v3 allowed swaps ≥ 250 ms apart and claimed "≤ 2 opposing pairs". Under part G rule 2 a swap
    that brightens part of a field and darkens another part is one transition for method A but a **pair for the literal
    count**, so swaps at 0 / 250 / 500 / 750 gave **literal 4** (above §8.3 rule 6's ≤ 3). The prototype's flash tool
    hid it (a recount bug, fixed in motion-proto-v3). With ≤ 3 swaps per window the literal count is ≤ 3 and method A
    ≤ 2 (measured: A 1, literal 3 under 250/267 ms alternation; README §3.3).
- **Unit cases:** L1–L8 in `tiers.md` §7.1 (L7 the 334 ms boundary; L8 the 0/250/500/750 request case → swaps at 0, 350,
  700, 1050). L3 distinguishes the two models: with starts at 0, 512 and 1024 and a request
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
- **Tier 4 (v4):** an **isolated** request (no swap applied in the previous 334 ms) is swapped on the next frame after its
  decode: **≤ 250 ms plus decode time** (decode is network-bound and reported separately; the v3 target is unchanged, as
  ADR-0017 PN-2 states). A request inside the 334 ms spacing is **deferred** (§5.2): it is swapped at the first allowed
  frame, at most 334 ms + 1 frame after the previous swap, unless a newer request supersedes it. Its acknowledgement is
  still immediate (≤ 100 ms). Measured (desktop emulation): ack ≤ 16.4 ms in every scenario; isolated swap ≤ 32.6 ms
  including decode; deferred swaps ≤ 299 ms after their request; latest wins in every burst (README §3.16).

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
| **Shadow overlap (v3, delta 2)** | Photo, the photo-window (or slot) corner where the top and left shadows overlap | **aS = 1 − (1 − α_T)(1 − α_L) ≤ 1 − 0.8² = 0.36** (rest corner pixel 0.331) | 0.367 | **0.633** | **Area-bounded:** ≤ 11.5 × 5.1 px at 390 (inside a 12 × 12 CSS px square), ≤ 18.4 × 11.0 px at 1440 (§6.3) |
| **Cross-shadow E4c** | Lower blade tops, top corners | **α₀ 0.20** (v1: 0.14) | — | 0.375 on the mat | Area-bounded: 2 × 12 × 5 px at 390 (v4: was × 4), 2 × 18 × 8 px at 1440 |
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
| Cross-shadow corners | ≤ 2 × 60 px² at 390 (12 × 5; v4: was 2 × 48) = 0.95 % of the field; ≤ 2 × 144 px² at 1440 = 0.17 % | no | — |
| **Shadow overlap corner (v3, delta 2)** where aS rises from ≤ 0.20 to ≤ 0.36 | ≤ 11.5 × 5.1 = **59 px²** (bands at mid-travel, the largest o); the overlap adds more than 0.01 α over only 40 px². That is **0.47 % of the field, 1.9 % of the 25 % area condition** | no | Not a transition at any frequency. It also lies inside the moving-band area above, so the union is unchanged (13.7 %). Field-mean view (method C): even if the whole corner went from 0 to 0.36 on white in one frame, the field mean changes by 59 × 0.633 / 12,663 = **0.003**, under the 0.10 magnitude threshold |
| Falloff | any area | — | Magnitude ≤ 0.087 < 0.10, so never a transition |
| Tier 4 swap | whole stage | yes | Counted: ≤ 3 swaps per window (§5.2) |

- **Event threshold used throughout (§8.3):** a transition needs a relative-luminance change ≥ 0.10 with the darker state
  < 0.80 over ≥ 25 % of a 10° field. The overlap corner exceeds the magnitude but not the area, by a factor of 53 at 390
  (3,166 / 59). **At 1440** (field 479.5 × 360 = 172,631 px², 25 % = 43,158) the corner is ≤ 18.4 × 11.0 = 202 px² (0.12 %
  of the field; field-mean change 0.0007). `results/luminance.txt` reproduces these figures (`tools/luminance.mjs`).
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
   - **v3: the criterion and the mask are unchanged** (p99 ≤ 1, max ≤ 2, outside a 1 CSS px band on each blade edge and
     on the stage perimeter, which is the blades' outer edge; edge geometry ±0.5 CSS px; T1 cap 2.0 DPR / 2.5 Mpx and T2
     1.5 / 1.2 Mpx unchanged). The 1440 cases use the v3 geometry. motion-proto-v2 meets it in all six cases on both
     renderers (README §3.4, `results/parity.csv`). An "edge + chamfer" mask column is still printed for comparison
     with S1-006 only; it is not the criterion.
   - **1920 × 1080 @2, T1: recorded case (v4, DEF-S2-018-06; not a condition of the S2-018 gate).** At 1920 × 1080 the
     production stage is 1101 × 746 CSS px, 3.29 Mpx at DPR 2, so the **2.5 Mpx T1 cap binds (unchanged)** and the buffer
     runs at DPR √(2.5 / 3.29) × 2 ≈ 1.74, then is resampled onto the device grid. Same P0/P1 criterion and mask.
     - **Method (binding for the build): device-pixel-aligned buffer scale.** When the cap binds, choose the buffer scale
       k = buffer px per CSS px so that the stage's device-pixel box maps onto whole buffer pixels at the blade edges:
       k = DPR · n/(n + 1) with the largest integer n for which (stage_w·k)·(stage_h·k) ≤ 2.5 Mpx (at 1920, DPR 2: n = 7 gives
       k = 1.75 and 1927 × 1306 = 2.52 Mpx, over the cap; n = 6 gives k ≈ 1.714 and 1887 × 1279 = 2.41 Mpx, used). In the
       shader, snap each blade's inner edge to the buffer-pixel boundary nearest its device position, so the canvas edge
       lands within half a buffer pixel (0.5/k ≈ 0.29 CSS px) of the DOM edge. Alternative with the same effect: draw the handoff
       frames (P0 and P1) at the DOM's device DPR in a one-frame scissor of the four edge bands. The cap is never raised.
     - **Prototype result (known residual, motion-proto-v3, `results/parity-1920.csv`):** T2 passes; T1 meets ΔE00 (p99
       0.41, max 1.24) but its P0 bottom edge shifts **0.55 CSS px** (> 0.5) because the prototype uses a plain fractional
       scale. **The ≤ 0.5 CSS px pass at 1920 is verified on the built scene in S2-012** (PD-016).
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
- **Edge strips:** 16 px, carrying the static rest profile (§3.5). They translate to follow the inner edge. Chamfer lines are
  the 2 px masked boxes of §3.5 (v3).
- **E5 on the bodies (v3, DEF-S1-006-07):** each body carries its E5 run (g 0.125 → 0.625 for top and left, 0.375 → 0.875 for
  bottom and right, × 6/255) as a 1-D strip of black α error-diffused to whole 1/255 steps at device resolution (a
  1-pixel-wide image repeated across the body, `image-rendering: pixelated`). A body is scaled only across its strip, where
  the strip is constant, so the dither survives the animation. Generated once per layout (≤ 1 ms; no WebGL).
- **Layering and cross-shadows (v4; prototype delta 4, accepted for the flat tier in REV-S2-018-01 ruling Q5).** The T3
  blades are **a separate layer above the rest DOM** (the rest composition stays in place underneath and is never
  animated); the layer is shown for the transition and removed at rest. The E5 gradient runs **along each body's
  length** (above), so scaling across the body never distorts it. **T3 draws no E4c cross-shadows in motion**: the
  corners show the chamfer lines only while the blades move; the rest DOM's E4c (under the opaque T3 blades) is seen again
  when the layer is removed at rest.
  This is what makes T3 read as flat panels (README §3.10) and keeps the module ≤ 8 KB.
- **Timing:** pairs staggered 40 ms. Closed hold, slot and open as in §4.2.
- **Falloff:** a 32 × 40 px radial-gradient element (α ≤ 10/255) scaled to the stage. Opacity 1 → 0 over 420 ms.
- **Layers:** `will-change: transform` only during transitions. ≤ 1.6 MB of layers at DPR 2.75 (`budgets.md` §3).
- **Interruption:**
  - Retarget during covering: `commitStyles()`, `cancel()`, then a new animation from the current transform.
  - Revealing requests: completion via `animation.updatePlaybackRate()`, chosen so the remainder ends within 220 ms.
  - Never reversed. A velocity discontinuity is accepted at T3.

### 7.3 Tier 4 (`easel.still`)
- The rest composition (§1.2, §1.3) with instant one-step swaps after off-screen decode, under the v4 swap rule (§5.2:
  ≥ 334 ms apart in frame time, ≤ 3 per half-open 1000 ms window, latest wins).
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
| **Viewer slideshow (P21 / F4)** | Until stopped or the last item | Visitor-started, then advances by itself (5 s default, 4–8 s) | **Play/Pause toggle, 96 × 44, first in the viewer's top toolbar (`viewer.md` §1)** (text and icon, "Pause slideshow" / "Play slideshow"), never over the photo, first in the toolbar's Tab order (v4, DA-1; v3 said 44 × 44 in the bottom bar). A manual Prev/Next or swipe stops it. Escape closes and stops. `document.hidden` pauses. No animated progress bar. Under reduced motion: instant swaps, and Play stays available. APG live-region behaviour. Details: S2-015 |
| **Ambient muted loop** (`hero.cinematic.ambient_video`) | Loops | Yes | **Pause button** (44 × 44, "Pause background video") in the label row directly under the media at 390, never over the video. It persists for the session. Never at T3/T4, with Save-Data, or under reduced motion |

### 8.3 Flashing (SC 2.3.1): the check method (amended for DEF-S1-005-01; v3: binding counting reading, DEF-S1-006-04)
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
  - Count flashes in every sliding 1000 ms window by the binding reading below.

**Binding counting reading (v3; ADR-0017 amendment 1 part G, as ruled by creative-reviewer in REV-S1-006-01).** QA (S2-012,
S2-017) and the prototype tools count this way ("method A"):
1. Count **per 10° field position** (the sliding 341·W/1024 × 256·W/1024 field above). Luminance **increases and decreases
   are evaluated as separate masks**, each needing ≥ 25 % of the field; a run of same-sign transitions at one position
   on consecutive frame pairs (one sweep crossing the threshold) collapses to one transition.
2. One frame pair contributes **at most one transition per field position**. Concurrent opposite changes inside one field
   in one frame pair (for example a Tier 4 swap that brightens part of a field and darkens another part) are one
   transition, not a flash by themselves.
3. A **flash is two opposing transitions over time** at the same field position (WCAG 2.2: "a pair of opposing changes in
   relative luminance").
4. **The standard is not lowered: ≤ 2 flashes in any 1000 ms window** (ADR-0017 part A luminance row), inside SC 2.3.1's 3.
5. The **literal count** (concurrent opposite changes in one field counted as a pair) and the **method C field-mean count**
   (mean linear L per field position, hysteresis 0.10, darker < 0.80) are **reported alongside every result**.
6. In the build, **method A > 2 or literal > 3 is a defect** (severity per QUALITY §2; literal > 3 fails SC 2.3.1 outright).

| Pattern | Viewports | Tiers | Duration |
|---|---|---|---|
| P-burst: 10 taps/s | 390 × 844, 1440 × 900 | T1, T2, T3, T4 | 5 s |
| P-hold: held → key (repeat ignored) | same | same | 5 s |
| P-alt6: alternating Prev/Next at 6/s | same | same | 5 s |
| **P-slot (new): alternating Prev/Next at 334, 350, 367, 384 and 400 ms intervals.** The first tap is at rest, so every second tap lands in the slot, dwell or open of the previous cycle (§5.5). For each interval, also run with a +40 ms phase so taps land in the dwell | same | **T1, T2, T3** (T4 uses the swap spacing) | 10 s per interval |
| **P-alt250 / P-alt267 (v4, DEF-S2-018-03):** alternating Prev/Next every 250 ms and every 267 ms, from **each of the 7 starting prints** | same | T1, T2, T3, T4 | 3 s each |

- **Pass for every pattern: method A ≤ 2 flashes in any 1000 ms window, literal ≤ 3 and method C ≤ 2** (v4: all three
  are pass conditions in the prototype tool and in S2-012/S2-017 QA; the literal and C counts are still reported for
  every run), plus **≤ 3 Tier 4 swaps in any 1000 ms window** (§5.2). The WCAG limit of 3 is reported alongside. P-slot must also log zero
  slot re-closures (an aperture decrease after `slot` start).
- **Rail ends (v3):** the patterns tap Next or Prev many times; because the rail stops at its ends (PC-10), the prototype
  tools run them with the test-only `?wrap=1` flag, so every tap can start or retarget a cycle (the stricter case).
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
- **Verification (C-0005-3 as restated by ADR-0017 amendment 1 E3, S2-012):** after unmount, the GPU registry reports
  programs, shaders, buffers, vertex arrays, textures, framebuffers and renderbuffers all 0 (three.js under E4:
  `renderer.info`), and no canvas or `WebGL2RenderingContext` stays reachable (WeakRef check).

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
| AC9 Creative review | v2 approved (REV-S1-005-02, 95.3); v3 pending (S2-018) |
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
| **v3: DEF-S1-005-08** | §5.1 (completion curve) |
| **v3: DEF-S1-006-01** | §1.1 (desktop rows), §1.2 (desktop E1) |
| **v3: DEF-S1-006-02** | §3.5 (chamfer ramp, single-element E4), §6.4 (criterion and mask unchanged) |
| **v3: DEF-S1-006-03** | §1.3 PC-10, §2.1 |
| **v3: DEF-S1-006-04** | §8.3 (binding reading) |
| **v3: DEF-S1-006-07** | §3.5 (shader dither), §7.2 (T3 strips) |
| **v3: prototype delta 2** | §3.3, §3.5, §6.2, §6.3 |
| **v3: prototype delta 10** | `budgets.md` §3.1 |
| **v3: REV-S1-007-01 E-table** | §1.2 (E2, E3) |
| **v3: REV-S1-008-01 E4c, stage inset** | §1.2 (E4c + chamfer lines), §1.1 (stage-inset) |
| **v4: DEF-S2-018-03** | §5.2, §5.4, §7.3, §8.3; tiers.md §4, §6, §7.1 L7/L8; motion-tokens.md §3 |
| **v4: DEF-S2-018-05** | §1.2, §6.2, §6.3 (E4c 5 px); §3.1 (10 triangles, Δ3); §7.2 (Δ4); §4.3 (Δ5); budgets.md §2 (11.9 KB) |
| **v4: DEF-S2-018-06** | §6.4 (1920 case and method) |
| **v4: DA-1** | §8.2 |
| **v4: DA-2, DA-4** | motion-tokens.md §7, §3 |
| **v4: DA-5 + DEF-S2-015-09** | tiers.md §2.0 |

## v4.1 change note (S2-023, 2026-12-30; REV-S2-022-01 O-5, OD-004; text only)
- **What:** line 633, the "Tier 4 swap" row of the §6.3 area-proof table, read "Counted: ≤ 4 swaps per window", a v3
  leftover. It now reads "Counted: ≤ 3 swaps per window (§5.2)", matching §5.2 as approved in v4 (REV-S2-018-02).
- **Invariance:** no value, rule, token or criterion changed; every other line is v4 at `a6ae2b2`, at the same line
  numbers (this note is appended at the end for that reason). This file is now **motion-spec-v4.1**.

## v4.1 header correction (S2-027, 2026-12-30; REV-S2-023-01 DEF-S2-023-03; text only)
- **What:** header lines 4–5 still gave the 2026-12-18 date and the S2-018 attempt-2 pre-review status
  next to the v4.1 version label. They now give the v4.1 date and the approval status (v4: REV-S2-018-02 at
  `a6ae2b2`; v4.1: REV-S2-023-01 at `1e56ddc`) and keep the prototype reference.
- **Invariance:** no value, rule, token, budget or criterion changed; the version label stays **motion-spec-v4.1** and
  every other line is as at `1e56ddc`, at the same line numbers (two header lines were rewritten in place and this note
  is appended).
