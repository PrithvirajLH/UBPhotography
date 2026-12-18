# PLACEHOLDER: Easel signature motion prototype (S2-018, motion-proto-v2)

Isolated prototype of the Easel signature: `design/motion/signature-spec.md` and `budgets.md` at **motion-spec-v3**
(S2-018, uncommitted at hand-off), with `tiers.md` and `motion-tokens.md` as approved at bff462f (REV-S1-005-02, 95.3).
v1 (S1-006, da1e8eb) was approved at 90.6 in REV-S1-006-01 with defects DEF-S1-006-01..07; **v2 fixes them** (§5 lists
every change against v1). It exercises the spec. It is not the production build. The
wordmark, copy and the seven CC0 demonstration photographs are **not** UB Photography's (G-10). Every view carries the
PLACEHOLDER banner and credit lines.

## 1. Run it (offline, no install)

Requires Node.js ≥ 20. The prototype has no package.json and no npm install. Every runtime file is local (no CDN).

```
cd design/prototypes/motion-signature
node serve.mjs            # http://127.0.0.1:4180/  (bound to 127.0.0.1; default port 4180)
node serve.mjs 4181       # another port. The v2 measurements ran on 4181 because 4180 was already in use on this machine.
```

Open http://127.0.0.1:4180/ (or :4181) at 390 × 844 (DevTools device mode) first. A prototype panel below the hero has the tier,
reduced-motion and renderer links, a live frame-time HUD, the selected tier with its reasons, and the current URL. Rail
buttons, ← / → on the focused rail, and horizontal swipes on the stage step the prints. **v2: the rail stops at its ends**
(Prev is aria-disabled on print 1, Next on print 7; both stay focusable and do nothing; spec PC-10). **Full frame** toggles the whole
3:2 frame. The footer has the **Reduce motion** switch.

### URL parameters (every state is reproducible; PD-005)

| Parameter | Values | Effect |
|---|---|---|
| `tier` | `1`–`4` | Force a tier. Without it, selection runs `selectTier` (tiers.md A1–A5, B1–B3, C1–C3, M1/M2, DK1). |
| `reduced` | `1` | Reduced motion: Tier 4. No motion module is fetched (results/tier4.json). |
| `renderer` | `raw` (default in v2) / `three` | T1/T2 renderer: raw WebGL2 (the primary path, ADR-0017 amendment 1 E) or three.js 0.187.0 (the E4 alternate). The same GLSL either way. |
| `layout` | `inset` | v2: below 600 px, the **stage-inset** variant (stage = viewport − 2 × 20, spec §1.1). Default `full` (full-bleed, PC-5). |
| `wrap` | `1` | v2, **TEST-ONLY**: rail wraps 7 → 1 and 1 → 7. Used only by flash, frames and latency so long tap bursts keep producing cycles. Never a visitor path. |
| `full` | `1` | Start on the whole 3:2 frame. |
| `frame` | `0`–`6` | Start on that print. |
| `clock` | `manual` | Deterministic clock (`__ubPerf.clock.step/stepTo/runTo`). Non-production test hook. |
| `freeze` | ms, e.g. `120` | With `clock=manual`: one Next request, then stop at that time and set `html[data-frozen]`. Used for captures. |
| `calib` | `1` | Calibration print (white / grey 119 / black patches) as frame 1 (`frame=1`). |
| `trace` | `1` | Per-frame machine trace in `__ubPerf.perf.trace`. |
| `adapt` / `resetcap` | `1` | Enable the measured-FPS runtime rule / clear the session tier cap. |

Examples: `/?tier=2` · `/?tier=3` · `/?tier=4` · `/?reduced=1` · `/?tier=1&renderer=raw` ·
`/?tier=2&clock=manual&freeze=240` · `/?tier=2&calib=1&frame=1`.

### Measurement tools (optional; not needed to view)

The tools need Playwright **1.66.0** (pinned) outside the repo (nothing is added to the repo). Point `UB_PLAYWRIGHT` at a
folder whose `node_modules` holds `playwright@1.66.0` (for example the npx cache that `npx -y playwright@1.66.0 --version`
creates), and `UB_BASE` at the server if it is not on 4180. Browsers already installed for 1.66.0 are reused; the v2 runs
installed nothing.

```
npm i --prefix "%TEMP%\ub-playwright" playwright@1.66.0      (only if no 1.66.0 copy exists yet)
set UB_PLAYWRIGHT=%TEMP%\ub-playwright         (PowerShell: $env:UB_PLAYWRIGHT="$env:TEMP\ub-playwright")
set UB_BASE=http://127.0.0.1:4181/            (PowerShell: $env:UB_BASE="http://127.0.0.1:4181/"; omit for 4180)
node --test tests/                    # 22 unit tests (machine, limiter, DEF-S1-005-08, selectTier, FrameWindow, v3 geometry/chamfer/overlap)
node tools/frames.mjs                 # frame times per tier (desktop emulation, CPU 4x, 390x844)
node tools/flash.mjs --workers 4      # SC 2.3.1 patterns, deterministic clock, spec §8.3 binding reading (about 17 min)
node tools/latency.mjs                # tap -> close start distribution
node tools/parity.mjs                 # P0 / P1 canvas <-> DOM parity (both renderers; --renderer raw|three; --diag; --extra1920)
node tools/e1-falloff.mjs             # E1 wall profile + falloff calibration
node tools/lifecycle.mjs              # 50 mount/unmount cycles + context loss + retained decoded images
node tools/tier4.mjs --reps 5         # rest identity with a T4-vs-T4 control, no-motion-JS at T4, WebGL disabled
node tools/tier4-photo-probe.mjs 12   # v2: repeated photo-interior captures, for the rest-identity outlier (§3.8)
node tools/geometry.mjs               # v2: stage geometry at 12 viewport/layout combinations + rail ends
node tools/bundle.mjs                 # gzip sizes (esbuild 0.25.12 via npx into the OS temp folder)
node tools/luminance.mjs              # reproduces the spec's luminance arithmetic (v3 section: E2/E3, overlap)
node tools/captures.mjs               # designer captures via the pinned Playwright CLI (screenshots/)
node tools/zoom.mjs                   # v2: 2x corner zooms and closed-stage gain-x24 captures at 1440 (screenshots/)
```

The server must be running. The tools launch Chromium with the real GPU (`--enable-gpu --use-angle=d3d11
--ignore-gpu-blocklist`; set `UB_GPU=swiftshader` for software). The CLI captures in `tools/captures.mjs` use the brief's
command form, pinned (`npx -y playwright@1.66.0 screenshot --viewport-size=<w>,<h> ...`; v1 used the unpinned `@1.66`,
DEF-S1-006-06) and therefore SwiftShader.

## 2. What is built (files)

| File | Role |
|---|---|
| `index.html`, `css/easel.css` | The D1 page: header (Contact is the 3rd Tab stop), matted print on the wall, rail, wall label, panel, footer. The rest composition is pure DOM/CSS at every tier (E1 easel shadow, E3 hairline, E4 strips, E4c cross-strips, E5 lamp gradient, chamfers). |
| `js/core.js` | Pure, unit-tested runtime: geometry (§1.1), lamp/penumbra (§1.2), E1 7-stop profile, `EaselMachine` (close/hold/slot/dwell/open, retarget, burst hold, completion, flash limiter, Tier 4 spacing), `selectTier`, `FrameWindow`. |
| `js/shell.js` | Controller for every tier: selection, decode, swaps, inputs, handoff/handback in one rAF, pause rules, context loss, `__ubPerf` test hooks. T4 loads only this file and core.js. |
| `js/t3.js` | Tier 3: WAAPI DOM blades sampled from the machine forecast (8 ms keyframes); retarget = commitStyles + cancel + rebuild. |
| `js/glsl.js`, `js/t12-common.js` | Shared GLSL (ShadowLight quad + 4 instanced blades, E5, chamfer, T1 rim/grain under `EASEL_FULL`) and buffer caps (T1 DPR 2.0 / 2.5 Mpx, T2 1.5 / 1.2 Mpx). |
| `js/t12-three.js`, `js/t12-raw.js` | The two T1/T2 renderers (2 programs, 2 draw calls, 10 triangles, 0 textures), each with dispose, context-loss and restore handling. |
| `vendor/three-0.187.0/` | three.js 0.187.0, MIT (`LICENSE`). Source: https://registry.npmjs.org/three/-/three-0.187.0.tgz (tarball sha256 ff540832ded0cfe919764d24a3d88f3e2a05f23303f876423e4f893841e90728). `build/three.module.js` + `three.core.js` re-bundled and minified with esbuild 0.25.12 into one file, code unchanged; file sha256 78a1637b2293866a22cfe7453e4480ddc485f455e437b4a2efc16c76fc19c5cd, 749,165 B. |
| `serve.mjs` | Dependency-free static server (node:http, 127.0.0.1, no-store). |
| `tests/core.test.mjs` | `node --test`. 22 tests (v2 adds geometry, inset, chamfer weight, overlap, retained bound). |
| `tools/*.mjs`, `results/*` | Measurement scripts and their raw output (CSV / JSON / text logs). |
| `screenshots/` | Designer working captures (not review evidence). |

GSAP is **not used and was not tried**: motion-tokens.md §6 needs no sequencer, so there is no with-GSAP figure.

## 3. Measurements

All figures are **desktop emulation** on Windows 11, headless Chromium (Playwright 1.66.0, Chromium 160.0.8195.19),
GPU "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)". The phone profile is 390 × 844 CSS px, DPR 2.75, touch,
**CPU throttled 4x** through CDP (`Emulation.setCPUThrottlingRate`). **No physical-device measurement was made.** A
desktop GPU behind ANGLE is far faster than a phone GPU, so these numbers bound CPU/JS cost, not mobile GPU fill cost.

### 3.1 Frame time per tier (AC3) — results/frames-summary.json, frames-*.csv, frames-run.txt

| Run (desktop emulation; v2 re-run) | Frames | Median ms | p95 ms | > 33.4 ms | JS per frame p95 | Tap handler p95 / max |
|---|---|---|---|---|---|---|
| T1 raw, 4x CPU, 390x844 | 1,255 | 16.70 | 16.80 | 0.0 % | 0.80 ms | 1.85 / 3.60 ms |
| T1 three, 4x CPU, 390x844 | 1,262 | 16.70 | 16.80 | 0.0 % | 1.10 ms | 1.75 / 4.20 ms |
| **T2 raw, 4x CPU, 390x844** | 1,262 | **16.70** | **16.70** | 0.1 % | 1.39 ms | 2.82 / 9.70 ms |
| **T2 three, 4x CPU, 390x844** | 1,260 | **16.70** | **16.71** | 0.0 % | 1.20 ms | 2.20 / 4.20 ms |
| T3 (WAAPI), 4x CPU, 390x844 | 1,197 | 16.70 | 16.80 | 0.2 % | 0.90 ms | 2.05 / 14.70 ms |
| T4, 4x CPU, 390x844 | 0 (no animation frames by design) | — | — | — | — | 3.80 / 8.60 ms |
| T2 raw, **6x** CPU (diagnostic) | 1,265 | 16.70 | 16.80 | 0.0 % | 1.30 ms | 2.76 / 16.40 ms |
| T2 three, **6x** CPU (diagnostic) | 1,265 | 16.70 | 16.70 | 0.1 % | 2.20 ms | 2.96 / 6.10 ms |
| T1 raw, 1x CPU, 1440x900 @2 | 1,253 | 16.70 | 16.70 | 0.0 % | 0.30 ms | 0.46 / 0.80 ms |
| T1 three, 1x CPU, 1440x900 @2 | 1,248 | 16.70 | 16.70 | 0.0 % | 0.30 ms | 0.66 / 2.10 ms |

**v1 → v2 regression, reported:** tap-handler maxima rose from ≤ 3.7 ms to up to 14.7 ms (T3) and 16.4 ms (T2 raw, 6x
diagnostic). The likely cause (not isolated): v2 no longer decodes all seven prints at boot, so a tap can create the
target's detached `Image` and start its decode inside the handler (`request` → `ensureDecoded`, shell.js; the bounded
retained set of §3.14). It is inside the budgets (motion long tasks ≤ 50 ms target, 0 > 200 ms; acknowledgement ≤ 100 ms)
and frame times are unchanged, but S2-009 should start the decode outside the input handler (microtask or next frame).

**Tier 2 sustains 60 FPS (≥ 50 required) in desktop emulation, so no shortfall defect is raised.** Every tier spends
about 20–21 s drawing per run (≥ 20 s, AC3). Limitation: an RTX 3060 behind ANGLE does not model a phone GPU's fill rate.
The T2 buffer (585 × 723 @1.5) and the 2-draw-call scene must be re-measured on a physical mid-range Android (S2-009 /
QA). The T4 run's long wall time (86 s for about 27 s of script) is timer scheduling under CDP throttling while the page
is idle.

Method: a warm-up tap, then 20 taps at 1/s and 50 taps at 10/s, then 1.5 s. Every rAF interval while a transition is
drawing is recorded, excluding the first 2 frames of each transition (spec §10). The headless compositor runs at 60 Hz,
so 16.7 ms is the vsync floor. "CPU" is the JS time inside the frame callback.

### 3.2 Latency, tap to blade close (spec §5.4 bound 253 ms) — results/latency-summary.json, latency.csv

40 s of seeded random taps per tier (gaps 120–1020 ms, random direction), CPU 4x, 390 × 844, real clock. Latency =
first rAF at or after the close start, minus the tap time. Taps served by a running close (retargets) or dropped because
the target was already shown are excluded and counted.

| Tier / renderer (v2, run 2) | Measured taps | Retargets / dropped | Tap → close start: median / p95 / max | Tap → first drawn frame: median / p95 / max | > 253 ms |
|---|---|---|---|---|---|
| T1 raw | 48 | 18 / 2 | 39.3 / 220.0 / 220.0 ms | 48.1 / 233.1 / 237.1 ms | 0 |
| T2 raw | 47 | 18 / 2 | 38.5 / 220.0 / 220.0 ms | 47.7 / 233.2 / 233.6 ms | 0 |
| T2 three | 46 | 18 / 2 | 44.2 / 220.0 / 220.0 ms | 49.6 / 231.7 / 233.4 ms | 0 |
| T3 | 45 | 18 / 2 | 0.0 / 220.0 / 220.0 ms | 16.5 / 233.3 / 234.1 ms | 0 |

**Tap → close start is ≤ 220 ms in every sample of both runs (bound 253 ms).** Honest record of run 1 (kept as
`screenshots/latency-run1.csv` and `latency-run1-log.txt`): the same figures except **one T2 three.js sample whose first
drawn frame came at 332.3 ms** (close start at 220 ms, then a 112 ms gap before the first frame; a "complete" request).
Run 2 did not reproduce it (max 237.1 ms). One stalled frame on the alternate renderer in one of about 370 measured taps;
the raw path never showed it. It is listed as an open question for S2-009/S2-012 rather than explained away. The 220 ms
ceiling is the completion of a running reveal (spec §5.4), and the analytic bound is unit-tested.

### 3.3 Flashing (SC 2.3.1; spec §8.3 v3 binding reading) — results/flash-summary.csv, flash-log.txt

**84 / 84 runs pass** (v2 re-run, raw renderer, `?wrap=1` test flag so every tap can cycle): **method A ≤ 2** flashes in
every 1000 ms window, **literal ≤ 3**, **method C ≤ 2**, and **zero aperture decreases** after the slot opens. The runs
cover 390 × 844 and 1440 × 900 (v3 stage); T1–T4; P-burst, P-hold, P-alt6; and P-slot at 334/350/367/384/400 ms with +0 /
+40 ms phase (T1–T3). Deterministic clock, one capture per 16.67 ms step (CDP capture at 0.5 CSS px/px at 390 and 0.25 at
1440). The sliding 10° field (341·W/1024 × 256·W/1024) moves in 8 CSS px steps. Wall time 1,038 s with 4 workers.

| Method (spec §8.3 v3) | Worst per 1000 ms, 390 | Worst, 1440 | Status |
|---|---|---|---|
| **A, binding** (per field position; increase and decrease masks separately ≥ 25 %; same-sign runs collapsed; ≤ 1 transition per position per frame pair; flash = 2 opposing transitions over time) | **2** (T1–T4) | **2** (T1–T4) | pass (≤ 2) |
| A literal (concurrent opposite changes in one field counted as a pair) | 2 (T1–T3), **3** (T4 P-burst) | 2 (T1–T3), **3** (T4) | reported; ≤ 3 (build defect only if > 3) |
| **C, field-mean** (hysteresis 0.10, darker < 0.80) | **2** | **2** | reported; pass |
| B, cumulative per pixel (non-normative upper bound) | 3 (T1/T2 P-slot) | 2 | not a criterion (counts a moving shadow band as area; spec §6.3) |

Model counters in every run: cycle starts ≤ 2 per window, model transitions ≤ 4, Tier 4 swaps ≤ 4 per window, ≥ 250 ms
apart. The literal 3 at Tier 4 is the instant swap: one frame pair brightens part of a field and darkens another part,
which part G counts as one transition.

### 3.4 Parity P0 / P1 (spec §6.4.2; criterion and mask unchanged in v3) — results/parity.csv

v2 re-run, all 12 cases (6 per renderer). Mask = the spec mask: a 1 CSS px band on each blade edge and on the stage
perimeter. Caps unchanged (T1 2.0 DPR / 2.5 Mpx, T2 1.5 / 1.2 Mpx). 1440 cases at the v3 stage (846 × 576 on screen with the
30 px demo banner; T1 buffer 1692 × 1152 = 1.95 Mpx, under the cap).

| Case | P0 p99 / max (spec ≤ 1 / ≤ 2) | P1 p99 / max | Edge shift, CSS px (≤ 0.5) | Result, raw | Result, three |
|---|---|---|---|---|---|
| 390 4:5 T1 | 0.50 / 1.10 (three 0.91) | 0.50 / 1.31 (three 1.11) | 0 | PASS | PASS |
| 390 whole 3:2 T1 | 0.53 / 1.27 | 0.53 / 1.27 | ≤ 0.15 | PASS | PASS |
| 1440 whole T1 | 0.50 / 0.99 (three 0.91) | 0.50 / 1.31 | 0 | PASS | PASS |
| 390 4:5 T2 | 0.50 / 1.28 | 0.50 / 1.28 | 0 | PASS | PASS |
| 390 whole 3:2 T2 | 0.53 / 1.27 | 0.53 / 1.27 | ≤ 0.25 | PASS | PASS |
| 1440 whole T2 | 0.50 / 1.03 | 0.50 / 1.28 | ≤ 0.10 | PASS | PASS |

v1 → v2: the max went from 1.91–3.39 to **0.91–1.31**. The S1-006 residuals were one device row at the 1.5 px chamfer's
inner boundary (fixed by the 1 px chamfer ramp, spec §3.5) and single dark photo pixels in the top-left shadow overlap,
where two layered DOM strips rounded each channel twice (fixed by the single `.e4` element with both masks). The 1440 T1
edge shift of 0.55 px is gone because the v3 stage is smaller than the cap. The criterion, the mask and the caps did not
change (spec §0.0 row 7). `--diag` prints the worst pixels for any case.

**Beyond the AC (diagnostic, `node tools/parity.mjs --extra1920`, results/parity-1920.csv):** at 1920 × 1080 @2 the stage
is 1056 × 716 on screen (3.0 Mpx at DPR 2), so the T1 cap binds and the buffer is resampled. T2 passes; **T1 fails on edge
shift only: P0 bottom edge 0.55 px** (ΔE00 p99 0.41, max 1.24, both within limits). This is the v1 1440 cause moved to
1920. It is reported as an open question, not hidden; the AC cases are 390 and 1440.

### 3.5 E1 wall profile (spec §6.4.3) — results/e1-falloff.json (v2 re-run, unchanged)

Sampled α below the stage at d = 0.5 / 2 / 4 / 6 CSS px gives **0.200 / 0.198 / 0.137–0.138 / 0.018–0.019** against
the spec table 0.200 / 0.198 / 0.139 / 0.017. That is a worst difference of 0.002 (tolerance ±0.02), at DPR 4 and 2.75 and
at T4 and T2. **Pass.**

### 3.6 Falloff calibration (spec §6.4.1) — results/e1-falloff.json (v2 re-run: white 0.9144 at T2, 0.9141 at T1)

At the falloff peak, on the calibration print near the stage's bottom-right: white L_after / L_before = **0.914**
(T2, T1, three and raw; spec ≥ 0.9075, expected 0.913), with ΔL 0.086. Grey 119 gives ΔL 0.010 and black 0. **Pass.**
results/luminance.txt reproduces every arithmetic figure in spec §6.2 / §6.3.

### 3.7 Disposal and context loss (AC5) — results/lifecycle.json

- **50 mount/unmount cycles**, three and raw, T1 and T2: after every dispose, programs / geometries / textures (three:
  `renderer.info`; raw: the GPU registry, including buffers and VAOs) are **0**. Mounted counts are constant: 2 programs,
  2 geometries (raw: 3 buffers, 2 VAOs), 0 textures. After `gc()`, 0 / 100 WeakRefs to canvases and contexts remain
  alive. JS heap delta 0 KB. No "Too many active WebGL contexts" warning.
- **Context loss**, three and raw:
  - A loss mid-transition continues the same transition on the T3 DOM path.
  - `restoreContext` rebuilds, and the canvas resumes at the next transition.
  - A second loss mid-transition finishes on T3, then drops to Tier 4 with session cap 4.
  - A loss without restore goes to Tier 4 after 3 s with no canvas left. **Pass.**
- **Retained decoded images (v2, budgets.md §3.1):** the retained count after each of 11 samples (load, Next × 4, Prev × 3,
  Full frame, Next × 2; real clock): T1 raw `1 2 2 2 2 2 2 2 2 2 2`, T2 raw the same, T3 the same, T4
  `0 1 2 2 2 2 2 2 2 2 2`. **Max 2 at every tier. Pass.** (Demo renditions here are ≤ 1,280 px wide, so the decoded total
  is 1.34 MB; budgets.md §3.1 gives the production estimate.)

### 3.8 Tier 4 and routing (AC2) — results/tier4.json, tier4-photo-probe.json

- `?tier=4` and `?reduced=1` fetch **only shell.js + core.js**. No t3, t12, glsl or three module is requested.
- With WebGL disabled (`--disable-3d-apis`): `?tier=4` renders the full composition; the automatic route selects T3
  (rule C1); a forced `?tier=2` falls back to T3 with no orphan canvas; no page errors; navigation works.
- **Rest identity, v2 method (DEF-S1-006-05).** 5 independent repetitions per viewport. Each repetition loads a fresh T4
  reference and compares a **second T4 load (the control)**, T1, T2 and T3 against it (stage + rail + label). Differences
  are split into inside and outside the photo. A diff map is written to `screenshots/tier4-diff-<vp>-T4vsT<t>-rep<n>.png`
  whenever more than 0.5 % of pixels differ. The capture now waits for the photo's `decode()` and two frames.

| 390 × 844 @2.75 (5 reps) | runs with any diff | max px outside the photo (max channel diff) | max channel diff in the photo | runs > 0.5 % |
|---|---|---|---|---|
| T4 vs T4 (control) | 3 | 3 (53) | 1 | 0 |
| T4 vs T1 | 4 | 601 (53) | **30** | **1** |
| T4 vs T2 | 2 | 2 (53) | 1 | 0 |
| T4 vs T3 | 2 | 3 (53) | 1 | 0 |

At 1440 × 900: control 0 diffs in 5 runs; T1 1 run with 1-level differences; T2 and T3 0. **Attribution, from the control:**
- The 1–3 px with a 53-level difference outside the photo occur **in the T4-vs-T4 control as often as against the canvas
  tiers**. They are 2 device pixels at (345.1, 509.1) CSS, the anti-aliased tip of the Next chevron glyph: text-raster
  noise in headless Chromium, not the motion layer.
- The 1-level differences across about 4,000 photo pixels also occur in the control: JPEG/raster rounding noise.
- **The whole-photo outlier is Tier-1-only and intermittent.** One T1 run (rep 4) differed in 722,889 photo pixels (39 % of
  the clip, max 30 levels) with only 601 px outside the photo, all ≤ 4 levels. Diff map:
  `screenshots/tier4-diff-390-T4vsT1-rep4.png` (a textured pattern that follows the photo's detail, i.e. a different
  resampling filter for the same image, not a shift or a different frame). `tools/tier4-photo-probe.mjs` (photo interior
  only, 20 px inset) saw it in **1 of 12** T1 loads in one run and **0 of 12** in a second run, and **never in 24 T4
  control loads, 24 T2 loads or 24 T3 loads**. So the v1 explanation ("a canvas sibling changes the raster path") is
  narrowed: it is the T1 page (the full-variant canvas), occasionally. The blades, mats and shadows are identical. The
  production build must re-check this at S2-012 on a real device (open question in the hand-off). v1's "about 1 run in
  5" figure covered T1–T3 together without a control; v2 corrects it.

### 3.9 Bundle (AC4, "prototype measurement") — results/bundle.json

gzip -9, KB = 1024 B. esbuild 0.25.12, `--bundle --splitting --minify`, tree-shaken (v2 re-run):

| Chunk | gzip KB | Budget |
|---|---|---|
| **T1/T2 raw WebGL2 path (primary)**: t3 1.57 + t12-raw 4.70 + core 5.65 | **11.9** | ≤ 40 (ADR-0017 amendment 1 E2) |
| T1/T2 three.js path (E4 alternate): t3 1.57 + t12-three incl. tree-shaken three 150.49 + core 5.65 | 157.7 | ≤ 212 (E4) |
| T3: t3 1.57 + core 5.65 | **7.2** | ≤ 8 |
| T4 shell as prototyped (shell.js + core.js entry chunk) | 8.3 | production ≤ 1 KB controller; **not representative**: it carries the panel, HUD, `__ubPerf` and the machine |
| three 0.187.0 full module (reference) | 186.9 | — |

As served, unbundled: shell + core 21.3; t3 2.7; t12 raw 6.6; t12 three with the whole vendored three.js 193.1.
v1 → v2: t3 +0.35 KB (the dither strip generator), core +0.24 KB (desktop geometry, chamfer weight), t12-raw +0.32 KB
(chamfer ramp, dither). T3 keeps 0.8 KB of headroom under 8 KB. Both renderers still render identically (§3.4).

### 3.10 DEF-S1-003-19: Tier 2 vs Tier 3 legibility at 390

Captures: `screenshots/motion-signature-t2-f{120,240,360,480}-390-chromium.png` and the matching `t3-` files (`t1-` for
reference).

- At 120 ms, T2 shows a soft cast shadow under the upper blades' edge and along the lower blades; T3 shows a flat edge
  with only a hairline.
- At 240 ms (closed), the T2 seam carries a visible shadow line; the T3 seam is faint.
- At 480 ms, the T3 aperture is larger because T3 has no 48 ms dwell (spec), and its edges carry no shadow.
- The tiers are **distinguishable**: T2 reads as physical blades with depth, T3 as flat panels.
- The designer's view is that the M2 route (`mobileT2Route = 't3'`) is **not** indicated. creative-reviewer decides.

### 3.11 DEF-S1-005-08: completion overshoot

- Fix in `core.js`: the completion's Hermite start slope is clamped to [0, 3] (Fritsch–Carlson), now written as the
  normative rule in spec §5.1 (v3).
- Tests in `tests/core.test.mjs` (22/22 pass, results/unit-tests.txt): the uncapped curve reproduces the defect (1.537 px
  overshoot); the capped curve shows no overshoot or reversal for a tap at the start of the open, at T1–T3; a 1 ms tap
  grid over the whole reveal shows no decrease. All 84 v2 flash runs log 0 aperture decreases.

### 3.12 Stage geometry (v2, DEF-S1-006-01, stage-inset) — results/geometry.json

`tools/geometry.mjs` measures 12 viewport/layout combinations at T4 and T2 (24 rows, **all pass**): mats, header-to-stage
gap, the formula's value, horizontal overflow, and rail-content alignment. The prototype carries a 30–66 px PLACEHOLDER
banner, which the formula subtracts; the production value (no banner) is printed alongside.

| Viewport | Stage on screen (with banner) | Production (no banner) | Mats T/B/L/R | Gap under header |
|---|---|---|---|---|
| 1440 × 900 | 846 × 576 | **891 × 606** | 18/18/18/18 | 24 |
| 1920 × 1080 | 1056 × 716 | 1101 × 746 | 18 even | 24 |
| 1280 × 800 | 729 × 498 | 774 × 528 | 18 even | 24 |
| 1024 × 768 | 692 × 473 | 737 × 503 | 18 even | 24 |
| 390 × 844, full | 390 × 482 | 390 × 482 | 12 (photo 4:5) | 0 (full-bleed) |
| 390 × 844, `layout=inset` | 350 × 432 | — | 12 | 0; rail content aligned to the 20 px margin |
| 360, inset / 320, inset | 320 × 377 / 280 × 321 | — | 12 | rail content aligned |

v1 at 1440 drew a 1200 × 600 stage with 18 px top/bottom and 96 px side mats, and the stage touched the header. Captures:
`screenshots/motion-signature-t{1..4}-rest-1440-chromium.png`, `motion-signature-t4-inset-{320,390}-chromium.png`.

### 3.13 Rail ends (v2, DEF-S1-006-03) — results/geometry.json → railEnds

T2, T4 and T3, default URL: at load Prev is `aria-disabled="true"` and still tabbable (tabIndex 0). Prev by click, Enter,
Space and ← gives 0 cycles, "1 of 7", focus stays on Prev. 6 × → reaches "7 of 7" with Next aria-disabled; further Next
presses do nothing. **Pass.** With `?wrap=1` (test-only) the rail wraps. The disabled glyph colour is `#57514A`
(easel-rail.md); the button border is unchanged.

### 3.14 Retained decoded images (v2, prototype delta 10; budgets.md §3.1) — results/lifecycle.json → retained

The controller keeps at most **2** decoded images (the shown print plus one prefetch or pending target), LRU, never
evicting the shown print, the latest request or a pending target. `lifecycle.mjs` samples `__ubPerf.info().retained`
after each step of a real-clock run (Next × 4, Prev × 3, Full frame, Next × 2) at T1, T2, T3 and T4; results in §3.7.
The `?clock=manual` test hook decodes all seven frames up front so timed captures never wait on decoding; that hook is
excluded from the bound.

### 3.15 Banding (v2, DEF-S1-006-07) and E4c (REV-S1-008-01)

- Closed-stage captures at 1440 (`freeze=260`): `screenshots/motion-signature-closed-t{1,2,3}-1440-chromium.png` and the
  contrast-stretched `-gain24.png` versions (× 24 around the mat value). T1/T2 show no bands (static ±0.5/255 shader
  dither). T3 shows 1 px dither columns at × 24 (invisible at × 1) and the 1.5-level step where the top and bottom bodies
  meet, which is v1 behaviour of the 1-D gradient approximation (open question).
- 2 × corner zooms at 1440: `screenshots/motion-signature-zoom2x-topleft-t{1,2,4}-1440-chromium.png` (and `topright`).
  The E4c stub sits under the top blade's chamfer line and ends at the stage edge.

## 4. Assets and licences

| Asset | Source | Licence |
|---|---|---|
| 7 photographs as resized working copies (`assets/img/*-{4x5-480,4x5-828,828,1280}.jpg`), made by `design/prototypes/ui-directions/tools/resize.ps1` from the S1-001 originals; none is the 3840 px original | S1-001 set, `design/prototypes/_shared/LICENCES.md`: Saad; Pablo Heimplatz; Igor Ovsyannykov; Bhushan Sadani; Aditya Siva; Hans Vivek; Bhupesh Talwar (via Unsplash, Wikimedia Commons) | CC0 1.0. PLACEHOLDER demo use only. Credit shown on every print. |
| `assets/img/calibration.png` | generated by `tools/make-calib.mjs` | ours |
| Instrument Serif 400, Instrument Sans (variable) woff2 | copied from `design/prototypes/ui-directions/assets/fonts` | SIL OFL 1.1 (`assets/fonts/OFL-*.txt`) |
| three.js 0.187.0 | npm registry tarball (see §2) | MIT (`vendor/three-0.187.0/LICENSE`) |

## 5. v1 → v2 changes, and the status of the v1 proposed spec deltas

**v1 deltas (S1-006 hand-off), status at motion-spec-v3:**

| # | v1 delta | Status |
|---|---|---|
| 1 | Completion Hermite m0 clamped to [0, 3] | **Adopted**: spec §5.1 (v3 row 1) |
| 2 | aS = 1 − Π(1 − α₀·occᵢ) | **Adopted**: spec §3.3, §3.5, §6.2, §6.3 (v3 row 6) |
| 3 | Chamfer in the fragment shader (10 triangles, not about 42) | Still proposed; not part of S2-018. No visual difference (parity passes). For creative-reviewer to rule on |
| 4 | T3 body gradient along the blade length; T3 a separate layer; no T3 cross-shadows in motion | Still proposed, as in v1. v2 adds the T3 dither (spec §7.2) |
| 5 | swapPaintMs = 17 | Still proposed; timings unchanged |
| 6 | Rail wraps 7 → 1 | **Reversed**: the rail stops at its ends (spec PC-10); `?wrap=1` is test-only |
| 7 | Plain uniforms, no uniform block | **Adopted**: spec §3.1 (v3 row 14) |
| 8 | Desktop stage ≈ 600 high at 1440 × 900 | **Superseded**: v3 desktop rows, 891 × 606 with an even 18 px mat (spec §1.1, v3 row 2) |
| 9 | §8.3 per-position reading | **Adopted** as the binding reading (ADR-0017 amendment 1 part G; spec §8.3; v3 row 10) |
| 10 | Retained decoded `Image` objects | **Adopted and bounded**: ≤ 2 (budgets.md §3.1; v3 row 13) |

**Prototype changes v1 (da1e8eb) → v2:**

| Area | Change | Files |
|---|---|---|
| Geometry (DEF-S1-006-01) | v3 desktop formula (W from H, even 18 px mat, 24 px gap under the header); `?layout=inset` below 600 | core.js, shell.js, easel.css |
| Parity (DEF-S1-006-02) | 1 px chamfer ramp in the shader and the DOM (2 px masked chamfer boxes); E4 at rest is one masked element; trailing transparent gradient stops | glsl.js, t12-*.js, t3.js, easel.css, index.html, core.js |
| Rail ends (DEF-S1-006-03) | aria-disabled ends, focusable, no-op; `?wrap=1` test-only | shell.js, easel.css |
| Flash method (DEF-S1-006-04) | tool header and pass rule state part G; runs use `?wrap=1` | tools/flash.mjs |
| Rest identity (DEF-S1-006-05) | 5 reps with a T4-vs-T4 control, in/out-of-photo split, diff maps, decode guard; photo probe tool | tools/tier4.mjs, tools/tier4-photo-probe.mjs |
| CLI pin (DEF-S1-006-06) | `playwright@1.66.0` | tools/captures.mjs, README |
| Banding (DEF-S1-006-07) | static ±0.5/255 shader dither; error-diffused T3 body strips | glsl.js, t3.js, easel.css |
| E4c (REV-S1-008-01) | strip height ⌈o + 2.5σ + 0.5⌉; paired with the chamfer line | core.js, easel.css |
| Retained images (delta 10) | bounded LRU of 2, n + 1 prefetch in the direction of travel, none at T4 | shell.js, core.js |
| Renderer | raw WebGL2 is now the default (`?renderer=three` for the alternate), per ADR-0017 amendment 1 E | shell.js |
| Tools | new geometry.mjs, zoom.mjs, tier4-photo-probe.mjs; parity `--diag`, `--renderer`, `--extra1920`; lifecycle retained check; latency/frames use `?wrap=1` | tools/ |
