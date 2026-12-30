# signature.experience (the Easel) — layouts and states

Spec version: **ui-home-v1.3** (S2-022, ds-v1.3; was ui-home-v1.2, S2-020, approved at 09668b2, REV-S2-020-01; ui-home-v1, S1-008, approved at 3a2b7a7 and unchanged in v1.1). The
geometry authority is `design/motion/signature-spec.md`, **motion-spec-v4, approved at `a6ae2b2` (REV-S2-018-02, 94.1)**
(v1 cited motion-spec-v2 at bff462f). This file places the Easel on the page and does not change its motion. Specimens:
`s-signature.html` and `index.html` (the home default). Live motion for Tiers 1–3 is the S1-006 prototype
(`design/prototypes/motion-signature/`), which this prototype links to and does not copy.

**v1.2 change note (S2-020; PD-014, PD-016; source REV-S2-018-01 DEF-S2-018-04, carried by REV-S2-018-02):**
1. §2: the ≥ 1024 rows adopt signature-spec v4 §1.1 (H first, then W from H; even 18 px mat; 24 px gap under the header).
   At 1440 × 900 the stage is **891 × 606** with an **855 × 570** photo window, not 1200 × 596 / 840 × 560.
2. §5: `sizes` equals the photo-window width at every breakpoint (**855px at 1440 × 900**), replacing
   `min(1164px, 100vw − 132px)` at ≥ 1024 and `calc(100vw − 24px)` at 600–1023.
3. §3 and §4: E4c is always paired with the top blade's chamfer line, using the static chamfer values that spec v4
   publishes in §1.2 (v1 omitted the chamfer lines and kept E4c, which v4 forbids: "omit both or neither").
4. §3: the motion list is the `variants.md` §3 row verbatim (`signature.stage`, `none`), and the Tier 4 swap spacing
   is v4's **334 ms** between swap-applying frames (DEF-S2-018-03, ADR-0017 PN-2; token `motion.t4.swap.minSpacingMs`,
   republished in ds-v1.2). v1 said 250 ms.
5. §2: the stage-inset open question is closed (spec v3/v4 §1.1 defines W = viewport − 2 × 20 below 600).

Nothing else changed: the 320–1023 geometry, the rail, the wall label content, the states and the accessibility rules.

**v1.3 change note (S2-022; REV-S2-020-01 DEF-S2-020-05 and observation O-2; PD-018):**
1. §4: the interim note is withdrawn. ds-v1.3 republishes the signature-spec v4 §1.2 static values as tokens (`elevation.easel.e1.lgReference` = the 1440 E1, `elevation.easel.e4c` with the 12 × 5 / 18 × 8 px strips, `elevation.easel.chamfer` with the 390 and 1440 line values), so this file no longer stands in for stale tokens; the §4 table now cites the tokens.
2. §2 title block: records the H1 and wall-label title line counts and the wall label's position against the fold at 1024 × 768 and 1440 × 900 (O-2), and states that the layout is intended (no layout change).
3. Prototype only (no spec change): the E4c strip at 390 is 5 px (was 6), the chamfer lines read the token, and the Tier 4 swap uses the token and the frame rule (DEF-S2-020-07).

## 1. Fields (content model §4.3)
`source_media` (3–12 published images; demo uses 5), `fallback_media` (the rest still; defaults to source_media[0]),
`title` (T1 60), `caption` (T1 200), `link` (optional target and label), `concept` (closed: `easel`).
In the demo, the five frames are the cover photographs of stories No.01 to No.05 (DEF-S1-002-02). The wall label names the story of the current frame, and the rail shows "n of 5".

## 2. Layouts × breakpoints

Stage formula (signature-spec v4 §1.1 at `a6ae2b2`; production `banner` = 0, demo builds subtract the PLACEHOLDER banner):
- **Below 1024 (unchanged):** `H = min((W − 2m)·5/4 + 2m, 78svh − header − banner)`, photo window `pw = min(W − 2m, (H − 2m)·4/5)`.
- **From 1024 (v1.2, v4 rows): H first, then W from H.** `H₀ = round(78svh − 72 − banner − 24)`; `ph = H₀ − 2m`;
  `pw = round(ph·3/2)`; `W = pw + 2m`; `H = ph + 2m`. If `W > track = min(1200, viewport − 2 × 48)`, then `W = track`,
  `pw = W − 2m`, `ph = round(pw·2/3)`. The 3:2 whole frame therefore has **an even 18 px mat on all four sides**, and the
  stage sits **24 px under the header** (`gap`). It is **centred in the track**. A frame that is not 3:2 keeps the fixed
  stage and gets wider top and bottom mats; the stage never resizes between frames (CLS 0).

| Viewport | stage-full W × H | Photo window | stage-inset W | Mat m | Gap | Measured, ui-home v1.2 (production = banner removed in the capture; demo = with the 33.5 px banner) |
|---|---|---|---|---|---|---|
| 320 × 568 | 320 × 387 | 290 × 363 (4:5) | 280 (= PC-5 rail minimum) | 12 | 0 | production 320 × 387, photo 290 × 363; demo 320 × 336, photo 250 × 312, rail y 455–499 |
| 390 × 844 | 390 × 482 | 366 × 458 (4:5) | 350 | 12 | 0 | demo: stage y 107–589 (390 × 482), photo 366 × 458, rail y 601–645, label from 645 |
| 600–767 | viewport − 80 | min(W − 24, (H − 24)·4/5) | (viewport − 80)·6/8 | 12 | 0 | |
| 768 × 1024 | 688 × 743 | 569 × 711 (4:5) | 516 | 16 | 0 | demo 688 × 709, photo 541 × 677 |
| **1024 × 768** | **737 × 503** | **701 × 467** (3:2) | 8/12 of track, ≤ 800 (unchanged) | 18 | 24 | production 736.5 × 503, photo 700.5 × 467 |
| 1280 × 800 | 774 × 528 | 738 × 492 | ≤ 800 | 18 | 24 | production 774 × 528, photo 738 × 492 |
| **1440 × 900** | **891 × 606**, x 274.5 (centred) | **855 × 570** | 800 | 18 | 24 | **production 891 × 606 at x 274.5, y 96 (header 72 + gap 24), photo 855 × 570**; demo 840 × 572, photo 804 × 536 |
| 1920 × 1080 | 1101 × 746, centred | 1065 × 710 | 800 | 18 | 24 | production 1101.6 × 746.4, photo 1065.6 × 710.4 |

The ≥ 1024 rows depend on the viewport **height** (78svh); the width cap (track) binds only on short-and-wide windows. At
1440 the 891 px stage is within 3 px of 8 of the 12 D1 columns (888 px), so the wall label and title block below it keep
the S1-008 order. Measurements: `design/prototypes/ui-home/screenshots/measure.json` → `s2020.easel`.

- **stage-full** (default) is the home composition. Below 600 the stage is edge to edge. Its side mats meet the viewport edge, and its lower edge and E1 shadow are visible against the wall. The top edge carries the E3 hairline under the header (DEF-S1-002-01; see §4).
- **stage-inset** is a quieter variant for inner pages or for a second Easel. It is centred on the wall with the same mat. At 320 its width is exactly the 280 px the rail needs (PC-5). **Closed (v1.2):** signature-spec v3/v4 §1.1 defines stage-inset as W = viewport − 2 × 20 below 600 (the page margin, so the rail spans the stage), with the same H rule; from 600 the inset width is this file's.
- **Rail** (PC-1..PC-9). The Full frame button is 104×44 and shows words only; the glyph is dropped so the words fit at 16 px. Prev and Next are 44×44, the counter is at least 64 wide, and the gaps are 8. Prev/Next and the counter are right-aligned, and Full frame is left-aligned. At ≥ 600 the rail aligns to the stage edges. DOM order follows PC-6: figure → stage → rail group → figcaption. Placement at 390×844 (DEF-S1-002-09): the photo (the LCP element), the Contact button and the rail are all above the fold, with the wall label starting at y 645.
- **Wall label.** At ≥ 1024 it takes 4/12 of the stage width under the stage's left edge (297 px at 1440 × 900), and the title block (`sig-text`) spans the **stage width** (v1.2: it was the 1200 px track) with its content at columns 5–12 of that width, so the label, the rail and the title all align to the v4 stage edges.
- **Title block.** The `title` is the page H1 when the section is first on the page ("Photographs that keep the feeling of the day."), followed by the caption at `type.body.l` and the link as a line button.
- **Line counts and the fold at ≥ 1024 (v1.3 record, REV-S2-020-01 O-2).** Measured in the ui-home v1.3 working copy (Chromium, `tools/s2-022-measure.mjs` → `screenshots/s2-022-after.json` `o2`; production = banner removed; captures `screenshots/s2-022-o2-firstview-{1024x768,1440x900}-{production,demo}-chromium.png`):

  | Viewport (production) | Stage | H1 (`type.display`, cols 5–12 of the stage) | Wall-label title (`t-m`, 4/12 of the stage) | Wall label top vs the fold |
  |---|---|---|---|---|
  | **1024 × 768** | 737 × 503 at y 96 | **3 lines** (70.56 px leading), top y 974.9: **207 px below the fold** | **2 lines** ("Hands, henna and gold"), y 688.6–772.6 | label top y 655, **113 px above the fold**: number row and title line 1 visible, the last 4.6 px of title line 2 cross the fold; caption, credit and link below |
  | **1440 × 900** | 891 × 606 at y 96 | **3 lines** (82.32 px leading), top y 1050: **150 px below the fold** | **2 lines**, y 791.6–875.6 | label top y 758, **142 px above the fold**: number row and both title lines visible; caption, credit and link below |

  Demo builds (33.5 px banner) shift every value by about +0.5 px at these sizes (the stage shrinks instead). In v1.1 both blocks were measured against the 1200 px track, so both set in fewer lines; v1.2 aligned them to the v4 stage and they rewrapped (REV-S2-020-01 O-2: this rewrap was not listed in the v1.2 change table and is recorded here).
- **This is intended (designer's decision, no layout change).** (1) The first view at ≥ 1024 is the photograph, the rail and the start of the wall label, the same "print first, label under it, words after" order as at 390 (label from y 645, H1 below the fold there too); the photograph is the hook and the H1 is its words. (2) The 4/12 label measure (297 px at 1440) is the museum-label width that D1 uses for every print; widening it to keep the title on one line would make the label wider than its print's mat rhythm and break the alignment to the v4 stage edges that v1.2 introduced. (3) A 3-line H1 at 590–600 px is a deliberate display measure (about 15 characters per line); restoring the 1200 px track width would detach the title from the stage that v1.2 aligned it to. (4) The 4.6 px of title line 2 crossing the fold at 1024 × 768 is not a clipping defect in a scrolling page, and any 768 px tall window shows it after the first scroll step; shortening the stage to pull it up would cost photo area that v4's 78svh rule sets. If the owner wants the title above the fold at 1024 × 768, the lever is the label title's type step (`t-m` → `t-s`), which would be a new design decision for re-review.
- **Themes.** Wall (default), smoke and ink. The stage paper (`component.mat.bg`) is constant on every theme. Ink uses `elevation.print.ink`.

## 3. Motion and tiers
**Motion variants (v1.2):** `signature.stage`, `none`. Copied verbatim from `design/motion/variants.md` §3, row
`signature.experience` (l.72, unchanged since `bff462f`; identical at `a6ae2b2`). `none` renders the Tier 4 composition at
every tier (an owner choice, not a degraded state). The home composition uses `signature.stage`. Tiers 1–3: see
signature-spec v4 §2–§5 and the motion prototype (`design/prototypes/motion-signature/`, motion-proto-v3).
**Tier 4 and reduced motion (drawn here)** use the rest composition shown in every capture. Prev, Next and swipe swap the photo instantly, but only after the next rendition has decoded, and **a swap is applied only in a frame at least 334 ms after the frame that applied the previous swap** (`motion.t4.swap.minSpacingMs`, v4; so at most 3 swaps start in any half-open 1000 ms window). Earlier requests are deferred and the latest wins; a superseded print is never shown (signature-spec v4 §5.2, tiers.md §4). The counter and the pressed state update immediately (acknowledgement ≤ 100 ms). A polite live region announces "Print n of 5: alt text" for the **displayed** print at the swap (REV-S2-018-02 ruling Q2). There is no slideshow and no autoplay. Captures: `screenshots/ui-home-reduce-390x844-chromium.png`, `ui-home-easel-frame3-390-chromium.png`, `ui-home-easel-fullframe-390-chromium.png`.
Without JavaScript the rail is hidden and an "All 5 prints" disclosure lists the stories. The first frame still renders.
**E4c and the chamfer lines (v1.2, DEF-S2-018-04).** E4c is drawn **only together with the top blade's chamfer line over the same span** (signature-spec v4 §1.2: "omit both or neither"), at rest on every tier, Tier 4 included. v1 omitted the chamfer lines and kept E4c; that combination is withdrawn. The static values are in §4.

## 4. Edges at rest (DEF-S1-002-01)
E1 `elevation.easel.e1` (static, below), E3 `elevation.easel.e3` (top hairline), E4 top and left strips of 16 px inside the photo window, E4c corner strips, the chamfer lines and E5 on the paper. The hero layouts use `elevation.print.hero` and `elevation.print.hero.lg`. At 390 the visible mat edge is the 12 px paper band, together with the E1 shadow line under the stage (`ui-home-390x844-firstview-chromium.png`).

**Values (signature-spec v4 §1.2 at `a6ae2b2`, published as ds-v1.3 tokens: `elevation.easel.e1`, `.e1.lgReference`, `.e4c`, `.chamfer`). Every value is computed by the shared rest function in the build; these are the published static values. v1.3: the tokens are the source; this table quotes them and no longer overrides them (the v1.2 interim note, which made this table the reference while §8.2 of tokens.md was stale, is withdrawn):**

| Edge | 390 (4:5, W 390, u 4) | 1440 × 900 (3:2, W 891, H 606, u 8) | Rule |
|---|---|---|---|
| **E1** | `3.7px 4.6px 2.1px 0 rgba(0,0,0,.20)` (= `elevation.easel.e1`) | **`8.41px 5.72px 4.28px 0 rgba(0,0,0,.20)`** | o = 1.5 × edge / 159 (lamp at −0.5 W, −0.5 H; z_L 160u; h_e 1u), blur 0.535u. **= `elevation.easel.e1.lgReference`** (ds-v1.3; it described W 1200 × H 800 until ds-v1.2). The build still computes E1 per geometry with this formula; the token is the 1440 checkpoint |
| **E4c** | o 1.59, σ 1.07, α₀ 0.20; strip **12 × 5 px** (= `elevation.easel.e4c`) | o 2.02, σ 2.14, α₀ 0.20; strip **18 × 8 px** (= `elevation.easel.e4c` `$extensions.ub.lg`) | Strip height ⌈o + 2.5σ + 0.5⌉, width = the side mat, on the left and right blade tops at the two top corners. **Always paired with the top chamfer line** |
| **Chamfer, top** (runs the full stage width, across the E4c corners; `elevation.easel.chamfer`) | α 0.050 → 0.056 (left → right) | α 0.041 → 0.051 | Black α = 1 − (0.92 + 0.08·N·L), linear along the line. Weight 1 for the first 1.0 px from the blade's inner edge, linear to 0 at 2.0 px (mean width 1.5 px) |
| Chamfer, left (top → bottom) | 0.046 → 0.055 | 0.047 → 0.052 | same |
| Chamfer, bottom (left → right) | 0.002 → 0.012 | 0.004 → 0.020 | same |
| Chamfer, right (top → bottom) | 0.003 → 0.019 | 0.001 → 0.008 | same |

- Other geometries use the shared rest function (signature-spec §3.5), never a fixed copy of these numbers.
- **Prototype (ui-home v1.2; v1.3 reads the values from `--elevation-easel-chamfer-*` and draws the 390 E4c strip at 5 px):** `css/site.css` draws the four chamfer lines on `.stage::before` (top, bottom) and `::after` (left, right) with the 390 values below 1024 and the 1440 values from 1024, the 1440 E4c profile from 1024, and E1 from the formula above. The 1 px ramp is drawn as a 1 px line at α plus a 1 px line at α/2. Captures: `screenshots/s2-020-easel-1440x900-production-chromium.png`, `-demo-`, `s2-020-easel-zoom2x-topleft-1440-production-chromium.png`, `-topright-`, `s2-020-easel-zoom3x-topleft-390-chromium.png`. At 390 the only pixel change from v1.1 is the chamfer lines (max channel delta 14 inside the stage box, first view otherwise identical).

## 5. Images
- LCP rendition: `wedding-hands-held-ceremony` at 4:5, 828 w. The AVIF target is ≤ 100 KB. The prototype's JPEG stand-in is 96,228 B.
- The image is preloaded with `imagesrcset` and `fetchpriority="high"`, only below 1024 (`media`).
- **`sizes` equals the photo-window width (v1.2, DEF-S2-018-04).** Per breakpoint, from the §2 formulas (production, banner 0):

  | Breakpoint | Photo-window width | `sizes` entry |
  |---|---|---|
  | < 600 (stage-full) | min(W − 24, (78vh − 56 − 24)·4/5) | `min(100vw - 24px, 62.4vh - 64px)` (366px at 390 × 844; 290px at 320 × 568) |
  | 600–767 | min(vw − 80 − 24, (78vh − 80)·4/5) | `(min-width: 600px) min(100vw - 104px, 62.4vh - 64px)` |
  | 768–1023 | min(vw − 80 − 32, (78vh − 56 − 32)·4/5) | `(min-width: 768px) min(100vw - 112px, 62.4vh - 70.4px)` (569px at 768 × 1024) |
  | ≥ 1024 (the `<source>` for the 3:2 originals) | min((78vh − 72 − 24 − 36)·3/2, min(1200, vw − 96) − 36) | **`min(117vh - 198px, 100vw - 132px, 1164px)`**: **855px at 1440 × 900**, 701px at 1024 × 768, 738px at 1280 × 800, 1065px at 1920 × 1080 |

  - `vh`, not `svh`, in `sizes`: on phones `vh` is the large viewport, so the hint can only overestimate, never pick a
    rendition that is too small. On desktop the two are equal. Demo builds that subtract the banner get a slightly
    larger hint than the rendered photo, which is harmless.
  - The `<link rel="preload">` (below 1024) carries the same `imagesizes` string as the `<img>`, so the preload is reused.
  - stage-inset keeps `calc(100vw - 64px)` below 1024 and its v1 desktop hint (unchanged).
  - Verified in the prototype: at 1024 × 768, DPR 1 the browser picks the 828 w original (an invalid or 100vw hint would pick 1280 w); at 1440 × 900 it picks 1280 w for 855 CSS px.
- The 3:2 originals are 640/828/1280.
- Frames 2–5 are not requested until the visitor asks for them, which keeps the page within its budget.

## 6. States
| State | Behaviour |
|---|---|
| Loading | Stage paper and edges are drawn at once. The photo window shows the frame's dominant colour (`--wait`), then the photo. The rail is live at once; the counter is correct. |
| Empty (< 3 published source_media) | The section renders as `hero.cinematic framed` using `fallback_media`, with the same title, caption and link. If there is no image at all, it is not rendered (S2 renderer rule). |
| Error (a frame fails to decode) | The swap is skipped and the current frame stays. The live region says "This print could not load", and the counter returns to the current frame. |
| Success | The rest composition. |

## 7. Accessibility
- The figure has a figcaption (the wall label). Alt text comes from the media item.
- The rail is `role="group"` with the name "Print controls". At the ends, Prev and Next are `aria-disabled` and stay focusable. Full frame uses `aria-pressed`.
- The keys ←, → and F are scoped to the rail. There are no global key handlers.
- Tab order: skip link → wordmark → Contact → Menu → Full frame → Previous → Next → View the story → See the work (measured, `measure.json` → `sheet.tabOrderFromTop`).
- The swipe recogniser is passive, ignores 20 px edge gutters, and leaves vertical scroll and pinch untouched (`touch-action: pan-y pinch-zoom`).
