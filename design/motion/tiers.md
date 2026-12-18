# S1-005 — Adaptive rendering tiers 1–4: selection, runtime rule, Tier 4

- **Version:** **motion-spec-v4** (S2-018 attempt 2) · **Owner:** motion-designer · **Date:** 2026-12-18 · **v4 (no v3 of this
  file existed; the number follows signature-spec):** (1) **Tier 4 swap rule tightened** (DEF-S2-018-03, ADR-0017 PN-2):
  `t4.swap.minSpacingMs` 250 → **334 ms**, measured between the frame timestamps that apply swaps, so **at most 3 swaps
  start in any half-open 1000 ms window** after frame quantisation (§4 rows "Cycle" and "Flash limiter", §6, §7.1 L7/L8);
  (2) **new §2.0, the tier read contract** (DA-5, as `portfolio.md` §0.2 at 67ddcb4) plus the Easel-page shell import of
  `motion-lite` with one shared `selectTier` (DEF-S2-015-09). Nothing else changed; nothing is loosened. · v2: rule "D1" renamed "DK1" (DEF-S1-005-06); limiter unit cases §7.1 (DEF-S1-005-02); §4 rows aligned with the one-lamp model (DEF-S1-005-03).
- **Binding inputs:** MOTION-STANDARDS §2 (tiers, selection, runtime, user control) and §5; ADR-0005 (`TierController`:
  pure and unit-tested, with capability signals, a rolling ~2 s frame time and hysteresis); ADR-0014; UD-001.
- **Companion:** `signature-spec.md` §7 gives the rendering per tier. `budgets.md` gives the numbers each tier must meet.

## 1. Tier definitions for this site
| Tier | Who gets it | Easel variant | Other motion variants (`variants.md`) | Motion JS |
|---|---|---|---|---|
| **1** | Capable desktop; flagship mobile by capability (§2 rule M1) or by measured upgrade (§3.4) | `easel.full`: WebGL overlay, full lamp moment, rim and grain, DPR ≤ 2 | all, at full parameters | lazy chunk (`budgets.md` §2) |
| **2** | Typical modern mobile (the UD-001 reference phone when capable) | `easel.lite`: WebGL overlay, no rim or grain, DPR ≤ 1.5 | all, at full parameters | same chunk |
| **3** | Constrained devices, slow networks, no WebGL2, software GL, measured downgrade | `easel.css`: WAAPI DOM blades | reduced parameters, no drift | ≤ 8 KB module |
| **4** | Reduced motion (OS or site switch), Save-Data, no JS, context-loss failure, failed T3 | `easel.still`: rest composition with instant swaps | none (content static and visible) | 0 KB |

Every tier keeps the same content, navigation, photo access, Contact, readability and responsive interaction
(MOTION §2 "All"). The photograph is the native-density DOM `<img>` at every tier and every moment.

## 2. Initial selection (no UA sniffing; the pure function `selectTier(signals) → {tier, reasons[]}`)

### 2.0 The tier read contract (v4; DA-5 from `portfolio.md` §0.2 at 67ddcb4, extended for DEF-S2-015-09)
Other code never re-runs selection; it reads the result from `<html>` and listens for one event. This table is the
contract, word for word as `portfolio.md` §0.2 at 67ddcb4 defines it:

| Attribute or event on `<html>` / `document` | Values | Written by | When |
|---|---|---|---|
| `data-motion` | `auto` · `reduce` | Stage A head bootstrap (§2.1), the site switch (§5), the TierController | Before first paint; on a live change |
| `data-tier` | `pending` · `4` · `3` · `2` · `1` | **Stage A** writes `4` for A1–A3 (with `data-motion="reduce"`), **`4` for A4 cap = 4 and for A5 no WAAPI** (with `data-motion="auto"`), else the A4 cap if it is 3, else `pending`. **Stage B** replaces `pending` with `3` (B1–B3, or cap 3) or `2` ("T1/T2 candidate"; on a page with no Easel, Stage C never runs, and nothing outside the Easel differs between T1 and T2). **Stage C** and the runtime rule (§3) write `1`/`2`/`3`/`4` on an Easel page, including a context-loss cap to 4 | As stated; never removed |
| `ub:tier` (`CustomEvent` on `document`, `detail: {tier, reasons}`) | — | Whoever writes `data-tier` | After every write |

- **Readers** derive their motion mode when a transition starts, never cached at load: `still` if `data-motion` is absent
  (no JS), `data-motion="reduce"`, `prefers-reduced-motion: reduce`, `data-tier="4"` or no `Element.prototype.animate`;
  `t3` for `data-tier="3"`; `pending` for `"pending"`; `full` for `"2"`/`"1"` (`portfolio.md` §0.2 `mode()`).
- **Where Stage B runs.**
  - **Pages without an Easel** (Work, collection, Films, most project stories): the page's deferred module carries a
    **Stage B hook of ≤ 0.1 KB gzip**: when `data-motion="auto"` and `data-tier="pending"`, `load` →
    `requestIdleCallback(…, {timeout: 3000})` → `import()` the lazy **`motion-lite`** module (≤ 0.8 KB gzip planning
    figure). It evaluates B1–B3 with `selectTier`, writes `data-tier` (`3` or `2`) and dispatches `ub:tier`. The hook
    counts in the initial route; `motion-lite` does not. Under `reduce` or `data-tier="4"` the hook does nothing and
    `motion-lite` is never fetched.
  - **Pages with an Easel (v4, DEF-S2-015-09):** the Easel's shell controller (≤ 1 KB gzip, S2-009) hosts Stage B. It
    imports **the same `motion-lite` module**, at the same moment and under the same conditions as the hook, so there is
    **one shared `selectTier`** (Stage B and the A4 cap in `motion-lite`; Stage C's C1–C3 / M1 / M2 / DK1 rules live in the
    same pure function and are evaluated with the probe results inside the lazy T1/T2 chunk, which imports it from
    `motion-lite`). The shell adds only the `import()` call and the `ub:tier` listener; `motion-lite` is lazy and
    outside both budgets.
  - **Budgets (ADR-0017 part C, unchanged):** Stage A bootstrap ≤ 0.8 KB gzip (including its `data-tier` writes) + shell
    controller ≤ 1 KB gzip = **1.8 KB** total; the ≤ 0.1 KB hook exists only on pages without an Easel, which have no shell
    controller. Stage A's A1–A5 must run inline before first paint, so they are the one place the rules are written twice;
    S2-009 adds a unit test that the inline Stage A and `selectTier` agree on every A1–A5 case of §7.

### 2.1 Stage A: inline head bootstrap (≤ 0.8 KB gzip, synchronous, before first paint; in the 60 KB initial-route budget)
Rules are evaluated in order, and the first match wins:

| # | Signal | API | Result |
|---|---|---|---|
| A1 | OS reduced motion | `matchMedia('(prefers-reduced-motion: reduce)').matches` | **T4**; `data-motion="reduce"` |
| A2 | Site switch | `localStorage['ub.motion'] === 'reduce'` (wrapped in try/catch) | **T4**; `data-motion="reduce"` |
| A3 | Save-Data | `navigator.connection?.saveData === true`, or `matchMedia('(prefers-reduced-data: reduce)').matches` where supported | **T4**; `data-motion="reduce"` |
| A4 | Session cap | `sessionStorage['ub.motion.cap']` ∈ {1,2,3,4} | upper bound for every later rule |
| A5 | No WAAPI | `!('animate' in Element.prototype)` | **T4** |
| — | otherwise | — | `data-motion="auto"`, provisional **T4 behaviour** until Stage B (the shell controller already gives instant swaps) |

- No JS means T4 by construction: the server HTML is the rest composition.
- **Why Save-Data maps to T4, not T3:** the visitor asked for fewer bytes, and T4 fetches no motion code at all.

### 2.2 Stage B: after `load` + idle (`requestIdleCallback`, timeout 3000 ms)
| # | Signal | API | Result |
|---|---|---|---|
| B1 | Slow network | `navigator.connection?.effectiveType` ∈ {`slow-2g`, `2g`, `3g`} | **T3** (do not download the T1/2 chunk) |
| B2 | Low memory | `navigator.deviceMemory` present and **< 4** | **T3** |
| B3 | Few cores | `navigator.hardwareConcurrency` present and **< 4** | **T3** |
| — | otherwise | — | import the T3 module (≤ 8 KB) now; T1/2 candidate → Stage C when the stage is within 1 viewport |

Missing signals (Safari and Firefox have no `deviceMemory`; some browsers have no `connection`) are **neutral**: they
neither demote nor promote.

### 2.3 Stage C: WebGL2 probe (inside the lazy chunk, on the real stage canvas, so there is no throwaway context)
| # | Signal | API | Result |
|---|---|---|---|
| C1 | No WebGL2, or a major performance caveat | `canvas.getContext('webgl2', {failIfMajorPerformanceCaveat: true, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false})` returns null | **T3** |
| C2 | Software renderer | `WEBGL_debug_renderer_info` (where exposed) matches /SwiftShader\|llvmpipe\|Software\|Basic Render/i | **T3** (renderer string, not UA) |
| C3 | Small limits | `MAX_TEXTURE_SIZE` < 2048, or `MAX_RENDERBUFFER_SIZE` < 2048 | **T3** |
| C4 | Viewport class | mobile = `min(innerWidth, innerHeight) < 600`, or `matchMedia('(pointer: coarse)')` | M1 / DK1 below |
| **M1** | Mobile → T1? | `deviceMemory ≥ 8` **and** `hardwareConcurrency ≥ 8` **and** `MAX_TEXTURE_SIZE ≥ 8192` | **T1**; otherwise **T2** |
| **M2** | Mobile T2 legibility route | planner flag `mobileT2Route = 't3'` (set only if S1-006 finds T2 and T3 indistinguishable, DEF-S1-003-19) | mobile T2 → **T3** |
| **DK1** | Desktop → T1? | (`deviceMemory` ?? 8) ≥ 4 **and** (`hardwareConcurrency` ?? 8) ≥ 4 **and** `MAX_TEXTURE_SIZE ≥ 4096` | **T1**; otherwise **T2** |

- **Final tier** = min(rule result, session cap).
- The chosen tier and its `reasons[]` go to `__ubPerf.tier` (non-production) so QA can assert why a tier was chosen.
- **QA override:** in non-production builds only, `?motion=1|2|3|4` forces a tier. Production users have the site switch
  (§5).
- **A request before Stage C finishes** is served by the tier that is active at that moment (T4, then T3). Nothing waits
  and there is no loader. Upgrades apply only at rest.

### 2.4 Shader warm-up
- Programs compile during Stage C idle time. `KHR_parallel_shader_compile` is polled when present.
- If the first request arrives before the link completes, **that** cycle runs on the T3 path and T1/2 takes over from the
  next rest.

## 3. Runtime rule (measured; in `TierController.observe(frameSample)`)

### 3.1 Sampling
- **Source:** `requestAnimationFrame` timestamps. The sample is Δt between consecutive callbacks, **only while a
  transition is drawing**. At rest there are no samples, because there are no frames.
- **Excluded:**
  - the first 2 frames of each transition (warm-up and layer promotion);
  - any Δt > 250 ms (tab switch, offscreen; that transition already ends instantly under §9.2 of the spec);
  - frames while `document.hidden`.
- **Extra signals:**
  - CPU work per frame (`performance.now()` around the update and draw call);
  - GPU time per frame from `EXT_disjoint_timer_query_webgl2` (where available, which is uncommon on mobile);
  - `PerformanceObserver('longtask')` entries that overlap a transition.
- **Rolling window:** the samples from the **last 2000 ms of drawing time**. At 768 ms per cycle that is about 3 cycles. A
  decision needs **≥ 90 samples** (about 1.5 s at 60 Hz).
- **Display rate:** on 90/120 Hz panels the budget per tier is unchanged in milliseconds. Faster panels simply provide
  more samples.

### 3.2 Downgrade thresholds (one step at a time, applied at the next **rest**, never mid-transition)
| From → to | Condition on a full window (≥ 90 samples) | Immediate trigger (no window needed) |
|---|---|---|
| T1 → T2 | mean Δt **> 18.0 ms** (< 55.6 FPS), **or** ≥ 10 % of samples > 33.4 ms | 1 long task > 200 ms overlapping a transition |
| T2 → T3 | mean Δt **> 20.0 ms** (< 50 FPS, the MOTION §3 T2 floor), **or** ≥ 10 % of samples > 33.4 ms | 1 long task > 200 ms overlapping a transition |
| T3 → T4 | mean rAF Δt during WAAPI transitions **> 22.0 ms** (the T3 budget of 20 ms + 10 %), **or** ≥ 15 % of samples > 50 ms | 1 long task > 200 ms overlapping a transition, or 2 > 100 ms within 10 s |

- **Why 18.0 and not 16.7 ms for T1:** rAF Δt on a 60 Hz panel is vsync-quantised, so a perfect run averages exactly
  16.7 ms. "Exceeds budget" is therefore made operational as more than about 8 % dropped frames, which is a mean of 18.0.
- **T2's 20.0 ms** is the MOTION floor itself, with no margin added.
- **T3 is measured on the main thread:** WAAPI runs on the compositor, so main-thread rAF cadence and long tasks are its
  proxy. This is stated as a proxy, not as a compositor measurement.
- **After a downgrade:** the window is cleared, there is a 5 s cooldown during which nothing is evaluated, and the
  session cap is set: `sessionStorage['ub.motion.cap'] = newTier`.
- **Mechanics at rest:** the DOM is authoritative at rest, so a tier switch is invisible.
  - Downgrade to T3: `disposeAll()`.
  - Downgrade to T2: recompile the T2 programs in idle time. Until they are ready, cycles use T3.

### 3.3 Hysteresis
- The thresholds have a dead band: T1 downgrades at a mean > 18.0 ms, while an upgrade to T1 needs a *predicted* T1 cost
  ≤ 12.2 ms (§3.4). That is a 5.8 ms band.
- **One-way lock:** after any downgrade in a session, no upgrade is allowed in that session (the session cap).
- **Limits per session:** at most **1 upgrade** and **3 tier changes**. After 3 changes the tier is frozen for the session.

### 3.4 Upgrade (cautious; only T2 → T1)
All of these must hold:
1. The initial tier was T2 by capability (rule M1 or DK1). The device was not downgraded into T2.
2. `EXT_disjoint_timer_query_webgl2` is available. **Without GPU timing there is no upgrade**, because vsync-locked rAF
   Δt cannot show headroom.
3. On **3 consecutive full windows** at T2:
   - mean Δt ≤ 17.0 ms;
   - 0 samples > 33.4 ms;
   - GPU time p90 ≤ 4.0 ms;
   - CPU work p90 ≤ 3.0 ms.
4. Predicted T1 cost = 2.3 × GPU p90 + CPU p90 ≤ **12.2 ms** (≤ 73 % of 16.7 ms). The factor 2.3 = (2.0 / 1.5)² DPR
   pixels × about 1.3 for the rim and grain ALU.

The upgrade applies at the next rest, and the session counts it.

### 3.5 Other runtime transitions
| Trigger | Effect |
|---|---|
| `prefers-reduced-motion` changes to reduce, or the site switch is turned on | **T4 immediately**: the running transition `finish()`es to its end state in the same frame, then `disposeAll()` |
| It changes back to no-preference, or the switch is turned off | Re-run §2 at the next idle (the cap still applies) |
| `connection` `change` sets `saveData` to true | T4 at the next rest |
| Context loss | `signature-spec.md` §9.3: 1st loss → T3 path until a restore; a 2nd loss or a failed restore → **T4 cap** |
| Stage offscreen or `document.hidden` | Not a tier change. The transition completes instantly and the loop stops |

## 4. Per-tier rendering parameters
| Parameter | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Canvas DPR cap | min(devicePixelRatio, **2.0**) | min(devicePixelRatio, **1.5**) | no canvas | no canvas |
| Canvas pixel cap (the DPR is scaled down to fit) | **2.5 Mpx** | **1.2 Mpx** | — | — |
| Max drawing-buffer side | 4096 | 2048 | — | — |
| Max texture size (motion textures) | 4096 (0 used; ≤ 256² grain if adopted) | 2048 (0 used) | 1024 (0 used) | — |
| Shader variant | `EASEL_FULL` (penumbrae, cross-shadow, falloff, rim, grain, dither) | `EASEL_LITE` (no rim, no grain) | CSS | — |
| Post-processing passes | 0 | 0 | 0 | 0 |
| Slot dwell | 48 ms | 48 ms | 0 | — |
| Falloff | α ≤ 10/255 analytic | same | radial gradient element α ≤ 10/255 | none |
| Shadows | one-lamp Gaussian edges (contact-hardening), E4c cross-shadows | same | static rest profile on the translating edge strips | static rest profile (E4, E4c) |
| Closed hold (swap under full cover) | 40 ms | 40 ms | 40 ms | — |
| Cycle | 768 ms | 768 ms | 720 ms | instant swap; swaps ≥ 334 ms apart (frame timestamps; v4) |
| Flash limiter | sliding window: ≤ 2 cycle starts in (t − 1000, t] | same | same | **v4 (PN-2):** a swap is applied only in a frame whose timestamp is ≥ `t4.swap.minSpacingMs` = 334 ms after the frame that applied the previous swap, so **≤ 3 swaps start in any half-open 1000 ms window** (60 Hz quantises the spacing to 350 ms); earlier requests are deferred, latest wins (signature-spec §5.2) |
| `reveal.*` / `entrance.hang` | full | full | reduced (`variants.md`) | none |
| `drift.depth` | ✓ (CSS view timeline) | ✓ | — | — |

## 5. User control ("Reduce motion" switch; MOTION §2)
- It is a visible switch (`role="switch"`, `aria-checked`), labelled "Reduce motion". It sits in the **menu dialog** and
  in the **footer** of every page, so it is reachable in ≤ 2 taps. Placement and styling belong to S1-007/S1-008.
- **On:** `localStorage['ub.motion'] = 'reduce'`, `data-motion="reduce"` and T4 at once (§3.5).
- **Off:** the key is removed and §2 re-runs. If the OS setting is reduce, the OS still wins.
- The stage rail holds no motion switch. Nothing in the stage runs for more than 5 s (spec §8.2), and the rail's width is
  reserved for its controls at 320 px.

## 6. Tier 4: the art-directed still (reviewed like any other design)
Tier 4 **is** the rest composition that every tier comes back to. It is not a reduced version.
- **Composition (390 × 844):**
  - the D1 header with Contact;
  - the stage 390 × 482: a 12 px paper mat formed by the four blade tops, carrying the one-lamp E5 gradient;
  - the one-lamp E4 blade-edge shadows on the photo (a soft top edge, σ 2.15, about 7 px; a crisp left edge, σ 1.07, about 3 px; none at the bottom or right, which cast away from the photo) and the E4c corner cross-shadows;
  - the E1 easel shadow below the stage (1.75:1 against the mat at the edge) and the E3 hairline above (E2 optional, recommended off);
  - the photo at native density;
  - the rail 12 px below the stage;
  - the museum wall label.
- On desktop the easel rests on the baseboard. E1 falls on its bottom and right edges, from the same lamp.
- **Behaviour:**
  - Prev, Next and Full frame swap in one step after off-screen decode.
  - The counter and pressed state update in ≤ 100 ms.
  - **Swaps follow the v4 rule (§4 "Flash limiter"): ≥ 334 ms apart in frame time, so ≤ 3 in any half-open 1000 ms
    window.** A request inside that spacing is deferred, and the latest request wins (superseded targets are never shown).
    An isolated request (no swap in the previous 334 ms) is applied on the next frame after decode (≤ 250 ms + decode,
    signature-spec §5.3).
  - `dominant_color` appears only on a decode failure or a 3 s timeout.
  - A polite announcement reports the settled frame. Focus stays on the button.
- **No JS:** frame 0, plus a native `<details>` "All n prints" with lazy matted prints (concepts §1.3).
- **Other sections:** every motion variant renders its final state, with content visible from first paint
  (`variants.md`). UI micro-transitions are opacity ≤ 150 ms or none.
- **Quality bar:** the S1-006 prototype shows T4 at 390 and 1440 next to the T1 rest frame. They must be
  pixel-identical at rest (the same DOM), which proves Tier 4 is the designed state.

## 7. Unit-test cases for `TierController` (S2; listed so the builder does not guess)
1. Reduced motion → 4, whatever the other signals.
2. Save-Data → 4.
3. The site switch → 4.
4. No WAAPI → 4.
5. `deviceMemory = 2` → 3.
6. `hardwareConcurrency = 2` → 3.
7. `effectiveType = '3g'` → 3.
8. No WebGL2 → 3.
9. SwiftShader → 3.
10. Mobile with 8 GB / 8 cores / MTS 16384 → 1. Mobile with 4 GB → 2. Desktop with no `deviceMemory` and MTS 16384 → 1.
11. A session cap of 2 caps a would-be T1 at 2.
12. A window of 90 samples with mean 18.5 at T1 → T2 at the next rest. With 89 samples → no change.
13. T2 with mean 20.1 → T3. T2 with mean 19.9 and 5 % > 33.4 ms → no change.
14. After a downgrade, the upgrade conditions are met → no upgrade (lock).
15. T2 meets §3.4 with timer queries → T1 once. A second qualifying run → no further change.
16. A long task of 250 ms during a transition at T1 → T2 at the next rest.
17. Context lost twice → cap 4.
18. A reduced-motion change mid-transition → finish, then 4.
19. Easel phase rule (DEF-S1-005-01): a request during the slot, dwell or open never decreases the aperture. The next
    cycle starts at max(completion end, limiter-allowed time).

### 7.1 Flash limiter unit cases (DEF-S1-005-02; normative definition in `signature-spec.md` §5.2)
The limiter is `allowStart(t, S)`, where S is the list of cycle-start timestamps (`performance.now()`, never paused).
It returns `true` if and only if |{s ∈ S : t − 1000 < s ≤ t}| < 2. The function `nextAllowed(t, S)` returns
max(t, S[n−2] + 1000).

| Case | Start history S (ms) | Query | Expected (sliding window) | A refill bucket (cap 2, 1 per 1000 ms) would give | Purpose |
|---|---|---|---|---|---|
| L1 | [] | t = 0, then t = 1 | allow, allow; then t = 2 → deny until 1000 | same | capacity 2 |
| L2 | [0, 512] | t = 1024 | allow | allow (1.024 tokens) | agreement case |
| **L3** | [0, 512, 1024] | t = 1336 | **nextAllowed = 1512** (wait 176) | **2000** (wait 664) | **distinguishes the two models**; the bucket would break the §5.4 latency bound |
| L4 | [0, 500] | t = 999.9 / t = 1000.0 | deny / allow | — | half-open window boundary |
| L5 | [0, 100] | t = 5000, 5001, 5002 | allow, allow, deny until 6000 | same | recovery after idle (control) |
| L6 | [0, 600] | t = 1200, while the document is hidden during 700–1100 | allow at 1200 (wall clock) | — | the clock is never paused |
| L7 (T4, v4) | last swap applied in the frame at 0 | frame t = 333.9 / 334.0 | deny / allow | — | swap spacing (334 ms) |
| **L8 (T4, v4)** | requests at 0, 250, 500, 750 (the old rule's 4-per-window case), frames every 16.667 ms | applied swap frames | **0, 350, 700, 1050**: the 4th is deferred out of [0, 1000); ≤ 3 swaps in every half-open 1000 ms window at 30/60/90/120/144 Hz for request intervals 16.7–350 ms | — | DEF-S2-018-03 (literal count ≤ 3) |
