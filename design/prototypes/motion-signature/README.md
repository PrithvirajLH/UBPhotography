# PLACEHOLDER: Easel signature motion prototype (S1-006, motion-proto-v1)

Isolated prototype of the approved Easel signature: `design/motion/signature-spec.md`, `tiers.md`, `budgets.md` and
`motion-tokens.md` at bff462f (REV-S1-005-02, 95.3). It exercises the spec. It is not the production build. The
wordmark, copy and the seven CC0 demonstration photographs are **not** UB Photography's (G-10). Every view carries the
PLACEHOLDER banner and credit lines.

## 1. Run it (offline, no install)

Requires Node.js ≥ 20. The prototype has no package.json and no npm install. Every runtime file is local (no CDN).

```
cd design/prototypes/motion-signature
node serve.mjs            # http://127.0.0.1:4180/  (bound to 127.0.0.1; port 4180; `node serve.mjs 4190` for another port)
```

Open http://127.0.0.1:4180/ at 390 × 844 (DevTools device mode) first. A prototype panel below the hero has the tier,
reduced-motion and renderer links, a live frame-time HUD, the selected tier with its reasons, and the current URL. Rail
buttons, ← / → on the focused rail, and horizontal swipes on the stage step the prints. **Full frame** toggles the whole
3:2 frame. The footer has the **Reduce motion** switch.

### URL parameters (every state is reproducible; PD-005)

| Parameter | Values | Effect |
|---|---|---|
| `tier` | `1`–`4` | Force a tier. Without it, selection runs `selectTier` (tiers.md A1–A5, B1–B3, C1–C3, M1/M2, DK1). |
| `reduced` | `1` | Reduced motion: Tier 4. No motion module is fetched (results/tier4.json). |
| `renderer` | `three` (default) / `raw` | T1/T2 renderer: three.js 0.187.0 or raw WebGL2. The same GLSL either way. |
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

The tools need Playwright 1.66 outside the repo (nothing is added to the repo). Install it once into a scratch folder,
then point `UB_PLAYWRIGHT` at it:

```
npm i --prefix "%TEMP%\ub-playwright" playwright@1.66.0 && npx -y playwright@1.66 install chromium
set UB_PLAYWRIGHT=%TEMP%\ub-playwright         (PowerShell: $env:UB_PLAYWRIGHT="$env:TEMP\ub-playwright")
node --test tests/                    # 17 unit tests (machine, limiter, DEF-S1-005-08, selectTier, FrameWindow)
node tools/frames.mjs                 # frame times per tier (desktop emulation, CPU 4x, 390x844)
node tools/flash.mjs --workers 4      # SC 2.3.1 patterns, deterministic clock (about 15 min)
node tools/latency.mjs                # tap -> close start distribution
node tools/parity.mjs                 # P0 / P1 canvas <-> DOM parity
node tools/e1-falloff.mjs             # E1 wall profile + falloff calibration
node tools/lifecycle.mjs              # 50 mount/unmount cycles + context loss
node tools/tier4.mjs                  # rest identity, no-motion-JS at T4, WebGL disabled
node tools/bundle.mjs                 # gzip sizes (esbuild 0.25.12 via npx into the OS temp folder)
node tools/luminance.mjs              # reproduces the spec's luminance arithmetic
node tools/captures.mjs               # designer captures via the Playwright CLI (screenshots/)
```

The server must be running. The tools launch Chromium with the real GPU (`--enable-gpu --use-angle=d3d11
--ignore-gpu-blocklist`; set `UB_GPU=swiftshader` for software). The CLI captures in `tools/captures.mjs` use the brief's
command form (`npx -y playwright@1.66 screenshot --viewport-size=<w>,<h> ...`) and therefore SwiftShader.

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
| `tests/core.test.mjs` | `node --test`. 17 tests. |
| `tools/*.mjs`, `results/*` | Measurement scripts and their raw output (CSV / JSON / text logs). |
| `screenshots/` | Designer working captures (not review evidence). |

GSAP is **not used and was not tried**: motion-tokens.md §6 needs no sequencer, so there is no with-GSAP figure.

## 3. Measurements

All figures are **desktop emulation** on Windows 11, headless Chromium (Playwright 1.66.0, Chromium 160.0.8195.19),
GPU "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)". The phone profile is 390 × 844 CSS px, DPR 2.75, touch,
**CPU throttled 4x** through CDP (`Emulation.setCPUThrottlingRate`). **No physical-device measurement was made.** A
desktop GPU behind ANGLE is far faster than a phone GPU, so these numbers bound CPU/JS cost, not mobile GPU fill cost.

### 3.1 Frame time per tier (AC3) — results/frames-summary.json, frames-*.csv, frames-run.txt

| Run (desktop emulation) | Frames | Median ms | p95 ms | > 33.4 ms | JS per frame p95 | Tap handler p95 / max |
|---|---|---|---|---|---|---|
| T1 three, 4x CPU, 390x844 | 1,259 | 16.70 | 16.80 | 0.0 % | 1.00 ms | 1.00 / 1.50 ms |
| T1 raw, 4x CPU, 390x844 | 1,266 | 16.70 | 16.70 | 0.0 % | 1.00 ms | 0.95 / 2.20 ms |
| **T2 three, 4x CPU, 390x844** | 1,260 | **16.70** | **16.70** | 0.0 % | 1.00 ms | 1.16 / 1.60 ms |
| **T2 raw, 4x CPU, 390x844** | 1,258 | **16.70** | **16.70** | 0.1 % | 0.72 ms | 1.00 / 1.70 ms |
| T3 (WAAPI), 4x CPU, 390x844 | 1,202 | 16.70 | 16.70 | 0.0 % | 0.80 ms | 1.06 / 1.40 ms |
| T4, 4x CPU, 390x844 | 0 (no animation frames by design) | — | — | — | — | 1.97 / 3.70 ms |
| T2 three, **6x** CPU (diagnostic) | 1,260 | 16.70 | 16.70 | 0.0 % | 1.60 ms | 1.45 / 2.20 ms |
| T2 raw, **6x** CPU (diagnostic) | 1,267 | 16.70 | 16.70 | 0.0 % | 1.30 ms | 1.40 / 1.70 ms |
| T1 three, 1x CPU, 1440x900 @2 | 1,246 | 16.70 | 16.70 | 0.0 % | 0.40 ms | 0.50 / 0.90 ms |
| T1 raw, 1x CPU, 1440x900 @2 | 1,249 | 16.70 | 16.80 | 0.0 % | 0.30 ms | 0.46 / 0.80 ms |

**Tier 2 sustains 60 FPS (≥ 50 required) in desktop emulation, so no shortfall defect is raised.** Every tier spends
about 20–21 s drawing per run (≥ 20 s, AC3). Limitation: an RTX 3060 behind ANGLE does not model a phone GPU's fill rate.
The T2 buffer (585 × 723 @1.5) and the 2-draw-call scene must be re-measured on a physical mid-range Android (S2-009 /
QA). The T4 run's long wall time (92 s for about 27 s of script) is timer scheduling under CDP throttling while the page
is idle. The tap handlers stay ≤ 3.7 ms.

Method: a warm-up tap, then 20 taps at 1/s and 50 taps at 10/s, then 1.5 s. Every rAF interval while a transition is
drawing is recorded, excluding the first 2 frames of each transition (spec §10). The headless compositor runs at 60 Hz,
so 16.7 ms is the vsync floor. "CPU" is the JS time inside the frame callback.

### 3.2 Latency, tap to blade close (spec §5.4 bound 253 ms) — results/latency-summary.json, latency.csv

40 s of seeded random taps per tier (gaps 120–1020 ms, random direction), CPU 4x, 390 × 844, real clock. Latency =
first rAF at or after the close start, minus the tap time. Taps served by a running close (retargets) or dropped because
the target was already shown are excluded and counted.

| Tier / renderer | Measured taps | Retargets / dropped | Tap → close start: median / p95 / max | Tap → first drawn frame: median / p95 / max | > 253 ms |
|---|---|---|---|---|---|
| T1 three | 46 | 19 / 2 | 36.4 / 220.0 / 220.0 ms | 48.4 / 232.8 / 233.1 ms | 0 |
| T2 three | 44 | 19 / 2 | 39.6 / 220.0 / 220.0 ms | 48.9 / 233.3 / 234.2 ms | 0 |
| T2 raw | 47 | 18 / 2 | 46.3 / 220.0 / 220.0 ms | 52.9 / 233.8 / 235.1 ms | 0 |
| T3 | 45 | 16 / 2 | 0.0 / 220.0 / 220.0 ms | 16.8 / 232.5 / 233.7 ms | 0 |

**Worst case 235.1 ms ≤ 253 ms.** The 220 ms ceiling is the completion of a running reveal (spec §5.4), and the
analytic bound is unit-tested.

### 3.3 Flashing (SC 2.3.1; spec §8.3) — results/flash-summary.csv, flash-log.txt

**84 / 84 runs pass ≤ 2 flashes in every 1000 ms window, with zero aperture decreases after the slot opens.** The runs
cover 390 × 844 and 1440 × 900; T1–T4; P-burst, P-hold, P-alt6; and P-slot at 334/350/367/384/400 ms with +0 / +40 ms
phase (T1–T3). Each run uses the deterministic clock with one capture per 16.67 ms step (CDP capture at 0.5 CSS px/px at
390 and 0.25 at 1440). The sliding 10° field (341·W/1024 × 256·W/1024) moves in 8 CSS px steps.

| Method | Worst flashes / 1000 ms | Status |
|---|---|---|
| **A, frame-pair (spec §8.3 text)**: increase and decrease masks separately, ≥ 25 % of a field, events per field position, same-sign runs collapsed, concurrent opposite changes in one field = one transition | **2** | binding reading; pass |
| A literal (concurrent opposite changes in one field counted as a pair) | 3 (Tier 4 P-burst only; T1–T3 ≤ 2) | WCAG limit 3 met; see open question Q-F1 |
| **C, field-mean** (mean linear L of each field position, hysteresis 0.10, darker < 0.80) | **2** | corroborating; pass |
| B, cumulative per pixel, no concurrency | 3 (390 T1/T2 P-slot) | non-normative upper bound: counts a narrow shadow band sweeping through a field as area (spec §6.3 rules moving bands, 13.7 % of a field, not a flash) |

Model counters, logged from the machine in every run: cycle starts ≤ 2 per window, model transitions ≤ 4, and Tier 4
swaps ≤ 4 per window, ≥ 250 ms apart.

Tool history (honest record): v0 used one net sign per frame for the whole viewport, and v1 paired increases and decreases
in different regions. Both invented pairs (3–4 "flashes"). The per-position reading above is the faithful one.

### 3.4 Parity P0 / P1 (spec §6.4.2) — results/parity.csv

| Case (T1/T2, three = raw) | ΔE00 p99 (spec ≤ 1) | ΔE00 max (spec ≤ 2), edge mask | max, edge + chamfer mask | Edge shift, CSS px (spec ≤ 0.5) |
|---|---|---|---|---|
| 390 4:5 T2 | 0.50 | **1.91** | 1.39 | ≤ 0.05 |
| 390 4:5 T1 | 0.50 | 2.75 | 1.39 | ≤ 0.05 |
| 390 whole 3:2 T2 | 0.53 | 3.18 | 1.80 | ≤ 0.25 |
| 390 whole 3:2 T1 | 0.53 | 2.75 | 2.19 | ≤ 0.15 |
| 1440 whole T2 | 0.53 | 2.96 | 2.20 | ≤ 0.35 |
| 1440 whole T1 | 0.53 | 3.39 | 1.80 | **0.55** (P0 bottom edge) |

- p99 passes everywhere.
- The max passes only at 390 4:5 T2. The residual pixels sit on the 1.5 px chamfer's inner boundary, which the canvas
  (shader at buffer resolution) and the DOM (device-pixel rasteriser) place on different device rows. That is where the
  `+chamfer` mask brings the max to 1.0–2.2.
- The 1440 T1 edge at 0.55 px comes from the 2.5 Mpx cap: 1200 × 600 @2 = 2.88 Mpx, so the buffer runs at about DPR 1.86
  and is upscaled onto the device grid.
- The stage perimeter is masked as the blades' outer edge. At 390 × 2.75 the stage is 1072.5 device px wide, and the
  half-covered last column differs. See proposed DEF items in the handoff.

### 3.5 E1 wall profile (spec §6.4.3) — results/e1-falloff.json

Sampled α below the stage at d = 0.5 / 2 / 4 / 6 CSS px gives **0.200 / 0.198 / 0.137–0.138 / 0.018–0.019** against
the spec table 0.200 / 0.198 / 0.139 / 0.017. That is a worst difference of 0.002 (tolerance ±0.02), at DPR 4 and 2.75 and
at T4 and T2. **Pass.**

### 3.6 Falloff calibration (spec §6.4.1) — results/e1-falloff.json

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

### 3.8 Tier 4 and routing (AC2) — results/tier4.json

- `?tier=4` and `?reduced=1` fetch **only shell.js + core.js**. No t3, t12, glsl or three module is requested.
- With WebGL disabled (`--disable-3d-apis`): `?tier=4` renders the full composition; the automatic route selects T3
  (rule C1); a forced `?tier=2` falls back to T3 with no orphan canvas; no page errors; navigation works.
- Rest identity, T4 against T1/T2/T3 at rest (stage + rail + label):
  - 0 differing pixels at 1440, and at 390 except 2 px on the Next button.
  - On about 1 run in 5, a canvas tier differs across the photo interior (up to 8,155 px; max 1 level at 1440, 53 at
    390 fine detail). This is consistent with Chromium resampling the photo through a different raster path when a canvas
    sibling exists. It is not layout or content.

### 3.9 Bundle (AC4, "prototype measurement") — results/bundle.json

gzip -9, KB = 1024 B. esbuild 0.25.12, `--bundle --splitting --minify`, tree-shaken:

| Chunk | gzip KB | Budget (budgets.md §1) |
|---|---|---|
| T1/T2 three.js path: t3 1.22 + t12-three incl. tree-shaken three 150.15 + core 5.41 | **156.8** | ≤ 250, target ≤ 212 (planning 183) |
| T1/T2 raw WebGL2 path: t3 1.22 + t12-raw 4.38 + core 5.41 | **11.0** | planning ~29 |
| T3: t3 1.22 + core 5.41 | **6.6** | ≤ 8 |
| T4 shell as prototyped (shell.js + core.js entry chunk) | 7.8 | production ≤ 1 KB controller; **not representative**: it carries the panel, HUD, `__ubPerf` and the machine |
| three 0.187.0 full module (reference) | 186.9 | — |

As served, unbundled: shell + core 19.0; t3 2.0; t12 raw 6.3; t12 three with the whole vendored three.js 192.7.

**ADR-0017 (Q3) input:** both paths render identically (parity rows are the same for three and raw) at the same frame cost.
Raw WebGL2 saves about 146 KB gzip.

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

- Fix applied in `core.js`: the completion's Hermite start slope m0 is clamped to [0, 3] (Fritsch–Carlson
  monotonicity), so the re-timed open can neither overshoot nor reverse.
- Tests in `tests/core.test.mjs`:
  - The uncapped curve reproduces the defect (1.537 px overshoot).
  - The capped curve shows no overshoot or reversal for a tap at the start of the open, at T1–T3.
  - A 1 ms tap grid over the whole reveal shows no decrease.
- The flash runs confirm zero aperture decreases.

## 4. Assets and licences

| Asset | Source | Licence |
|---|---|---|
| 7 photographs as resized working copies (`assets/img/*-{4x5-480,4x5-828,828,1280}.jpg`), made by `design/prototypes/ui-directions/tools/resize.ps1` from the S1-001 originals; none is the 3840 px original | S1-001 set, `design/prototypes/_shared/LICENCES.md`: Saad; Pablo Heimplatz; Igor Ovsyannykov; Bhushan Sadani; Aditya Siva; Hans Vivek; Bhupesh Talwar (via Unsplash, Wikimedia Commons) | CC0 1.0. PLACEHOLDER demo use only. Credit shown on every print. |
| `assets/img/calibration.png` | generated by `tools/make-calib.mjs` | ours |
| Instrument Serif 400, Instrument Sans (variable) woff2 | copied from `design/prototypes/ui-directions/assets/fonts` | SIL OFL 1.1 (`assets/fonts/OFL-*.txt`) |
| three.js 0.187.0 | npm registry tarball (see §2) | MIT (`vendor/three-0.187.0/LICENSE`) |

## 5. Implementation choices that differ from the spec text (proposed spec deltas; spec files not edited)

1. DEF-S1-005-08: the completion Hermite m0 is clamped to [0, 3].
2. Shadow combination: aS = 1 − Π(1 − α₀·occᵢ), which equals the CSS layering, instead of α₀·(1 − Π(1 − occᵢ)) (the spec
   claims "same as CSS", but the formula differs where shadows overlap).
3. Chamfer in the fragment shader: 10 triangles in total instead of about 42.
4. The T3 body gradient runs along the blade's length. T3 is a separate layer from the rest DOM. T3 has no
   cross-shadows in motion.
5. swapPaintMs = 17 (revealStart = max(closeEnd + 40, holdUntil, swapAt + 17)).
6. Rail navigation wraps around (7 → 1).
7. Plain uniforms, not a uniform block (WebGL2 UBO not needed for 2 programs).
8. Desktop stage height is about 600 at 1440 × 900 by the spec's formula. The spec text says 800.
9. The §8.3 frame-pair method needs the per-position, same-sign-run reading written down (§3.3 above).
10. The visible `<img>` uses `decoding="sync"` at swap, and decoded `Image` objects are retained. Without this, a Tier 4
    swap back to a previously shown print painted one blank frame: an unreferenced decoded bitmap had been evicted.
