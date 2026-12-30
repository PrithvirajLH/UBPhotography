# S2-015 — Portfolio motion specification (S3): reveals, viewer, slideshow, film facade, chapter jumps

- **Version:** **portfolio-motion-v3.1** · **Owner:** motion-designer · **Date:** 2026-12-30 · **Task:** S2-027 (attempt 1;
  v3 was S2-023, v1–v2 were S2-015)
- **v3.1 changes (S2-027; text only, no motion value, token or count changed):** the change table is **§17**. Fixes for
  REV-S2-023-01 (v3 approved 94.1 at `1e56ddc`): DEF-S2-023-01, the OQ-6 residual stated in both scroll directions (§5 C2
  Backstop and Why) and an upward-jump test case (§11 item 16); DEF-S2-023-02, a Film pill press row in the §2.3 matrix.
- **v3 changes (S2-023; position and text only, no motion value changed):** the change table is **§16**. (1) **CR-1 /
  DEF-S2-014-06** (REV-S2-014-01 §5, §6): in the viewer, the film Play pill moves from the poster centre to the
  **nav-row centre slot** between Prev and Next (§0.3, §2.1, V7, §4 viewer note, §11 item 15). F1–F6 timings, easings,
  states, focus moves and announcements are unchanged; Tab order follows CR-7. **Fallback:** if this amendment is not
  approved (4-attempt cap, PD-020), the v2 position stands: the viewer pill stays centred on the poster, exactly as at
  `67ddcb4`. (2) **OQ-6** (REV-S2-014-01 §6): **adopted.** The C2 band runs from the viewport top to the activation line,
  with a one-shot `scrollend` backstop; the rule is unchanged (§5 C2, §11 item 16). Page-wall film pills (`film.feature`,
  `story.media`) are not touched. Approved base: v2 at `67ddcb4` (REV-S2-015-02), unchanged at `a6ae2b2`.
- **v2 changes:** the rework for REV-S2-015-01 (REJECTED 89.4 at `e208943`; 4 medium and 3 low defects, no critical or
  high). The defect-to-section table is in **§15**. In short: E4 position announcement (DEF-01); conditional deferred
  focus and a declared AC3 exception (DEF-02); the tier DOM contract and the Stage B host on non-Easel pages (DEF-03); both
  ADR-0017 part A memory readings, with a proposal for the planner (DEF-04); normative VL pseudo-code (DEF-05); a fixed
  caption reservation (DEF-06); the ≥ 1024 R1 argument and the F6 assumption label (DEF-07). The reviewer's rulings on
  Q3 and DA-1 to DA-4 are written into the text (§2.5, §2.6, §12.2). **No token, variant or timing value changed from v1.**
- **Written against:** `motion-tokens.md`, `variants.md`, `tiers.md` (motion-spec-v2, approved at `bff462f`, REV-S1-005-02);
  `budgets.md` and `signature-spec.md` **v3 at `0c3584f`** (under review in S2-018; **cited, never edited** here); ds-v1.1
  component specs `viewer.md`, `chapter-bar.md`, `gallery-tile.md`, `matted-print.md`, `button.md`, `project-card.md`;
  published tokens `design/design-system/tokens.md` §13 "motion"; ADR-0009, ADR-0014, ADR-0016, **ADR-0017** (parts A, B,
  F) and **Amendment 1 part G**; UD-004 (F1, F4); content model §4.3 and §13; PRODUCT-REQUIREMENTS P5–P7, P17, P20, P21.
  All read 2026-12-18 at `0d62910`.
- **Who builds from this:** S3-010 (section renderers and reveals), S3-011 (viewer), S3-012 (films), S3-015 (chapter bar),
  S3-016 (slideshow). Every behaviour is given at **390 × 844 first**, then the changes at ≥ 768 and ≥ 1024.
- **Engine:** CSS transitions, CSS scroll-driven animation and WAAPI only. **0 KB library JS.** No GSAP, no WebGL on any
  S3 surface (the optional `signature.experience` on a project page follows `signature-spec.md` and is not re-specified).
- **No new motion variant and no new motion token is introduced.** §12 lists the registry check and the doc-alignment
  requests this spec raises.

## How to read a transition card
Every transition has an ID (R = reveal, V = viewer, S = slideshow, F = film, C = chapter bar, M = microinteraction,
N = route) and a card with the same rows:

| Row | Meaning |
|---|---|
| Trigger | The exact event that starts it |
| Token / variant | Only names from `tokens.md` §13 "motion" / `variants.md` |
| Duration, easing | Values taken from those tokens |
| Properties | What animates. Compositor-only (`opacity`, `transform`/`translate`) unless stated |
| 390 | Behaviour at 390 × 844 (designed first) |
| ≥ 768 / ≥ 1024 | Only the differences |
| Interruption | What happens if anything arrives mid-flight |
| Reduced motion / T4 | The equivalent (opacity-only or none, R-030) |
| Focus, announcement | When focus moves and when live regions are written, in ms from the trigger |
| Flash | The statement under the ADR-0017 Amendment 1 part G reading (§0.5) |
| Budget | JS, frames, memory, transfer impact (§10 has the totals) |

---

## 0. Ground rules for every S3 transition

### 0.1 The token set (complete; nothing else is used)
| Token (published name) | Value | Used by |
|---|---|---|
| `motion.ease.fade` | `cubic-bezier(0.25, 0.10, 0.25, 1.00)` | V1, V3, V4, R2, R3 (T3), N1 |
| `motion.ease.rise` | `cubic-bezier(0.20, 0.70, 0.20, 1.00)` | R1 (T1/T2) |
| `motion.ease.exposure` | `cubic-bezier(0.12, 0.60, 0.24, 1.00)` | R3 (T1/T2) |
| `motion.ease.linear` | `linear` | R4 |
| `motion.dur.ack` | 0 ms (next frame) | counters, `aria-current`, toggle names, chip underline |
| `motion.dur.instant` | 80 ms | M1 press tone |
| `motion.dur.quick.caption` | 150 ms | V4 LQIP → photo sharpen (its stated use: "LQIP → photo fade") |
| `motion.dur.view` | 200 ms | N1 route cross-fade |
| `motion.viewer.slide` | 200 ms | V3, V4, S2 |
| `motion.viewer.open` | 240 ms | V1 |
| `motion.dur.reveal` | 360 ms | R1, R2, R3 label |
| `motion.dur.reveal.exposure` | 600 ms | R3 photo (T1/T2) |
| `motion.variant.revealStagger.step` / `.rise` | 60 ms (T1/T2), 40 ms (T3) / 12 px | R1 |
| `motion.stagger.reveal.max` | 6 (4 at T3, `variants.md` §2) | R1 |
| `motion.variant.revealExposure.labelDelay` | 120 ms | R3 |
| `motion.variant.driftDepth.range` | 8 px below 1024, 16 px from 1024 | R4 |
| `motion.trigger.reveal.threshold` / `.rootMargin` | 0.2 / `0px 0px -8% 0px` | R1–R3 |
| `motion.slideshow.interval` | **5 s** (this spec confirms it; §3.1) | S1 |
| `motion.flash.window.maxStarts` / `.ms` | 2 / 1000 ms | the viewer limiter VL (§0.5) |
| `motion.gesture.edge` / `.commit` / `.ratio` / `.time` / `.abort.dy` | 20 px / 32 px / 1.5 / 500 ms / 24 px | V6 swipe |

Non-motion values this spec reads (UI tokens, never redefined here): `layout.scrollPadding.chapters.base` (126) / `.lg`
(142), `layout.header.height.*`, `layout.chapterBar.height`, `component.viewer.bg` (ink). Behaviour constants that are
not durations (for example "latest request wins") are rules, not tokens.

### 0.2 The tier DOM contract, and the motion mode read from it (v2, DEF-S2-015-03)
`tiers.md` defines how tiers are selected but not how other code reads the result; `data-tier` was used in v1 without a
definition. This spec therefore defines the **read contract** below. It is raised as **DA-5** against `tiers.md` (owner:
motion-designer, next tiers version); `tiers.md` is not edited here.

| Attribute or event on `<html>` / `document` | Values | Written by | When |
|---|---|---|---|
| `data-motion` | `auto` · `reduce` | Stage A head bootstrap (`tiers.md` §2.1), the site switch (§5), the TierController | Before first paint; on a live change |
| `data-tier` | `pending` · `4` · `3` · `2` · `1` | **Stage A** writes `4` for A1–A3 (with `data-motion="reduce"`), **`4` for A4 cap = 4 and for A5 no WAAPI** (with `data-motion="auto"`), else the A4 cap if it is 3, else `pending`. **Stage B** replaces `pending` with `3` (B1–B3, or cap 3) or `2` ("T1/T2 candidate"; on a page with no Easel, Stage C never runs, and nothing in this file differs between T1 and T2). **Stage C** and the runtime rule (`tiers.md` §3) write `1`/`2`/`3`/`4` on an Easel page, including a context-loss cap to 4 | As stated; never removed |
| `ub:tier` (`CustomEvent` on `document`, `detail: {tier, reasons}`) | — | Whoever writes `data-tier` | After every write |

```
mode() = 'still'   if html[data-motion] is absent                   // no JS ran: T4 by construction
                   or html[data-motion="reduce"]                     // OS reduce, site switch, Save-Data (A1–A3)
                   or matchMedia('(prefers-reduced-motion: reduce)').matches
                   or html[data-tier="4"]                            // A4 cap 4, A5 no WAAPI, runtime cap 4, context-loss cap
                   or !('animate' in Element.prototype)              // belt and braces for A5
       = 't3'      if html[data-tier="3"]
       = 'pending' if html[data-tier="pending"]                      // before Stage B
       = 'full'    if html[data-tier="2" | "1"]
```
- `mode()` is read **when a transition starts** (the viewer guard: when the viewer opens, §2.6), never cached at page load,
  so a live OS change or the site switch takes effect on the next transition, and §8.2 handles a change mid-flight.
- **Viewer, slideshow, film facade, chapter bar:** `still` → instant; `pending`, `t3` and `full` → the animated
  behaviour (cheap compositor fades or native scrolling), subject to the §2.6 guard, which treats `pending` like T3
  (16 MB ceiling, as accepted in REV-S2-015-01). They never wait for Stage B.
- **Reveals:** arm only when `mode()` is `t3` or `full` (after Stage B, §1.1).
- Under `still`, every transition in this file is an instant cut or does not exist, and **no WAAPI call is ever made**
  (so a browser without `Element.prototype.animate` never throws).

**Where Stage B runs on S3 pages (DEF-03).**
- **Pages with an Easel** (`signature.experience` on a project page): Stage B is hosted by the Easel's shell controller as
  `tiers.md` specifies. The S3 code only reads `data-tier` and listens for `ub:tier`.
- **Pages without an Easel** (Work, collection, Films, most project stories): there is no shell controller. The page's
  deferred module script carries a **Stage B hook of ≤ 0.1 KB gzip**: when `data-motion="auto"` and `data-tier="pending"`,
  `load` → `requestIdleCallback(…, {timeout: 3000})` → `import()` the lazy **`motion-lite`** module. That module (≤ 0.8 KB
  gzip planning figure) evaluates B1–B3 with the same pure `selectTier` rules (`tiers.md` §2.2), writes `data-tier` (`3` or
  `2`), dispatches `ub:tier`, and then runs the reveal controller (§1.1). The hook counts in the initial route
  (§10.1); `motion-lite` does not.
- Under `data-motion="reduce"` or `data-tier="4"`, the hook does nothing and `motion-lite` is never fetched.

### 0.3 "Never animate over the photograph being viewed": the operational definition
A photograph (or film poster or playing film) is **being viewed** from the frame it is fully displayed until the visitor
asks for something else (a step, Close, a scroll that moves it, a link). While it is being viewed:
1. **No element is ever painted above its box.** Viewer controls, captions, counters and announcements live in the ink
   chrome above and below the photo area (`viewer.md` §1). The film Play pill is the one approved overlay and only sits
   on a poster that is *not yet playing* (`tokens.md` §2 rule; F1–F3). **In the viewer (v3, CR-1) it is not an overlay
   at all:** it sits in the nav-row centre slot below the photo area (§2.1, V7), so nothing is painted over the poster
   being viewed. The overlay case remains only for page-wall posters (`film.feature`, `story.media`).
2. **No timed animation is applied to it.** Its `opacity` and `transform` do not change on any clock. The only changes
   are (a) **direct manipulation** that follows the visitor's fingers or keys 1:1 (pinch, pan, zoom button, V5), with
   no easing, fling or bounce, and (b) a change the visitor asked for (V3/V4, S2), which replaces it.
3. **During a change, nothing is drawn over the incoming photograph except its own fade-in**, and the outgoing photograph
   is only ever *under* the incoming layer (V3). There is no scrim, no wipe, no shared-element flight of a thumbnail
   (`motion-tokens.md` §7: no FLIP over the photo), and no blur or `filter`.
4. **Entry reveals (R1–R3) end before the photograph can be studied:** ≤ 600 ms per element from its own start, and
   they never run on a photograph that was already on screen (§1.1 rule A3).

### 0.4 Focus and announcement timing (applies to every card)
- **Focus moves in the same task as the trigger** (the `click`/`keydown`/`pointerup` handler), before any animation
  starts. No focus move ever waits for an animation, a `transitionend`, a `finish` promise, a decode or a `scrollend`.
  Bound: **focus placement ≤ 100 ms after the trigger**, and in practice 0 ms plus the handler's own run time.
- **Live regions are written in the same task as the logical state change**, which is when the request is *accepted*,
  not when the pixels finish. The pixels may still be fading, waiting for decode, or waiting for the flash limiter;
  the counter, `aria-current`, toggle names and the "n of m" region already say where the visitor is.
  - This is how this spec reads `motion-tokens.md` §7 "Live-region announcements: settled states only" for the viewer:
    the **logical position** is the settled state; a request superseded before it is accepted is never announced. The
    reading is raised as a clarification for the next tokens version (§12, DA-2); it lowers nothing.
  - Bound: **announcement text written ≤ 100 ms after the trigger.**
- **Focus is never placed on an invisible element for longer than the transition that reveals it,** and a focus or
  pointer event inside a not-yet-revealed element finishes its reveal at once (§1.4).
- **Deferred focus moves are conditional (v2, DEF-02).** A focus move that runs *after* the trigger's task, which happens
  in only three cases (a VL-deferred viewer open, X1; the film first frame, F3; the YouTube iframe load, F6), runs only if
  `document.activeElement` is still the triggering control, or is `document.body`/`null` (the trigger was removed from the
  DOM). Otherwise focus is left where the visitor put it:
  ```
  function moveFocusIfStill(trigger, target) {
    const a = document.activeElement;
    if (a === trigger || a === document.body || a === null) target.focus({ preventScroll: true });
  }
  ```
  For X1, if the condition fails when the open becomes allowed, the pending open is **dropped** (the visitor has moved on)
  and the pending state below is cleared.

**X1: the one declared exception to the 100 ms focus bound (AC3), for flash safety.** The viewer limiter (§0.5) can defer
a viewer **open** when two viewer events have already completed in the previous 1000 ms. That happens only when the
visitor opens, then closes or steps, then re-opens within one second. In that case focus placement waits until
`nextAllowed(t, S)`, which is **< 1000 ms** after the trigger (bounded by S[n−2] + 1000 − t). This is a deliberate trade:
opening at once would allow a fourth luminance transition per field in that second (literal count 4, a defect under
ADR-0017 Amendment 1 part G rule 6). REV-S2-015-01 accepted the deferral itself, provided it is declared. While the open is
pending:
- the tile keeps its **pressed state** (the `gallery-tile.md` active outline in `--accent-text`) through `data-pending`;
- the gallery list `<ul>` has **`aria-busy="true"`**;
- focus stays on the tile, and a second activation of the same tile does nothing more;
- Escape, a click elsewhere, or focus leaving the tile cancels the pending open and clears both states.
When the open runs, `data-pending` and `aria-busy` are removed in the same task as `showModal()`. The test hook is §11
item 9. No other transition in this file defers focus beyond 100 ms after its trigger. F3 and F6 move focus at a
media event (the first frame, the iframe load) because the control the visitor pressed is removed at that moment; they
are conditional moves, not delays of a placement the visitor is waiting for, since focus stays on the pressed control
until then.

### 0.5 Flash safety: the reading used, and the viewer limiter (VL)
**Reading.** ADR-0017 Amendment 1 part G (`signature-spec.md` §8.3, method A): count per 10° field position
(341·W/1024 × 256·W/1024; 129.9 × 97.5 CSS px at 390), increases and decreases as separate masks each ≥ 25 % of the field,
one transition per field position per frame pair, a flash = two opposing transitions over time. **Pass: method A ≤ 2 in
any 1000 ms window**; the literal count (concurrent opposite changes counted as a pair) and method C are reported, and
**literal > 3 is a defect**. Analysis is made at a static scroll position: content moved by the visitor's own scrolling
is the content itself, not a luminance change created by motion.

**Per-pixel monotonicity (design rule for every S3 fade).** Each fade in this file interpolates every pixel once, from
its old value to its new value, with no dip through another colour. So one fade is **at most one transition per field
position** (part G rule 2 covers fields that brighten in one part and darken in another).

**The viewer limiter VL** (normative for S3-011 and S3-016; it is the `tiers.md` §7.1 `allowStart(t, S)` /
`nextAllowed(t, S)` pair, reused unchanged, fed with **completion** timestamps):
- **Viewer events:** V1 open, V3/V4 change (each step, including the LQIP sharpen), S2 slideshow change, and V2 close.
- **What is recorded:** one list S per viewer instance, `performance.now()` (wall clock, never paused), holding each
  event's **completion time**: the frame its fade finishes (naturally or by `finish()`), or the frame of an instant cut or
  close. Viewer fades never overlap: a new event first `finish()`es a running fade, which records that fade's completion
  at that moment.
- **Limited events** (V1, V3, V4, S2) may start at t only if `allowStart(t, S)`: fewer than `flash.window.maxStarts` =
  **2** completions lie in **(t − 1000, t]** (`flash.window.ms`). Otherwise they wait until `nextAllowed(t, S)` =
  max(t, S[n−2] + 1000).
- **Why completions and not starts:** recording the later of the two moments can only make the window stricter (a
  tightening of the token's "starts" wording, raised as DA-4). It is needed because a 200 or 240 ms fade that started just
  before a window can still cross the luminance threshold inside it; with start times, a window could hold four
  transitions.
- **Close (V2) is never delayed** (Escape must always work at once) but it is recorded, so it counts against the next open.
- **Latest request wins** while waiting. Only the newest target is rendered; superseded targets are dropped silently (their
  counter and region text were already replaced, §0.4).
- **Applies at every tier, including T4.** At T4 the changes are instant cuts, and the same window applies (it is stricter
  than the Easel's 250 ms T4 spacing; see §13 Q4 for why).
- **Bound (derivation).** Take any window W = (t − 1000, t] and the latest limited event L that starts inside W at s_L.
  Every other event whose transition can fall in W completed after t − 1000 ≥ s_L − 1000, so `allowStart` at s_L admits
  **at most one** such event before L. After L, a second limited event is refused until two completions (L's and any
  close) have left the window, so at most **one close** follows L inside W. If no limited event starts inside W, W holds
  at most the completion of one fade begun before W plus the one close that can follow it. Every viewer event is one
  transition per field position (per-pixel monotone), so **W holds ≤ 3 transitions per field position**: **method A ≤ 1
  flash** (≤ 2 even if every sliding pair is counted) and **literal ≤ 3**. QA confirms with the §9.2 patterns.
- **Normative order: finish, record, then check (v2, DEF-05).** The bound above holds **only** with this order. Checking
  before finishing the running fade lets a fourth transition into a window: open at 0, step at 10, step at 20, Close at 230
  gives literal 4. S3-011 implements VL as follows (`allowStart` / `nextAllowed` are `tiers.md` §7.1, unchanged):
  ```
  const S = [];                 // completion timestamps (performance.now()), this viewer instance only
  let running = null;           // { anim: Animation, end: number }  (at most one viewer fade at a time)
  let pending = null;           // latest deferred limited request
  let timer = 0;

  function completeRunning(now) {                       // 1. FINISH and 2. RECORD
    if (!running) return;
    const at = Math.min(now, running.end);              // a fade that already ended naturally records its own end
    running.anim.finish();
    S.push(at);
    running = null;
  }
  function onFadeEnded(r) { if (running === r) { S.push(r.end); running = null; } }   // natural end (finished promise)

  function requestLimited(req) {                        // V1 open, V3/V4 step (incl. the sharpen), S2 slideshow change
    const t = performance.now();
    completeRunning(t);                                 // always before the check
    if (allowStart(t, S)) { clearTimeout(timer); pending = null; start(req, t); }   // 3. CHECK
    else { pending = req; clearTimeout(timer);          // latest request wins
           timer = setTimeout(() => { const p = pending; pending = null; if (p) requestLimited(p); },
                              nextAllowed(t, S) - t); }
  }
  function start(req, t) {                              // instant cut: S.push(t) at once; fade: track it
    if (req.instant) { apply(req); S.push(t); return; }
    const anim = fade(req);                             // WAAPI, opacity only, viewer.open or viewer.slide or dur.quick.caption
    const r = running = { anim, end: t + anim.effect.getTiming().duration };
    anim.finished.then(() => onFadeEnded(r), () => {});
  }
  function close() {                                    // never deferred
    const t = performance.now();
    completeRunning(t); clearTimeout(timer); pending = null;
    dialog.close(); S.push(t);
  }
  ```
  **Unit cases (S3-011, fake clock; extend `tiers.md` §7.1 L1–L7):**

  | Case | Inputs (ms) | Expected |
  |---|---|---|
  | **V-L1** | Steps at 0, 10, 20 (each a 200 ms fade; the viewer already open and idle, S empty) | Step 0 starts. Step 10 finishes it → S = [10], allowed, starts. Step 20 finishes it → S = [10, 20], **denied; deferred to 1010** (`nextAllowed` = S[0] + 1000). At 1010: allowed, starts |
  | V-L2 | Open at 0 (240 ms fade), step at 10, step at 20, Close at 230 | Open finished at 10 (S = [10]); step 10 starts and is finished at 20 (S = [10, 20]); step 20 deferred to 1010; Close at 230 drops it (S = [10, 20, 230]). **Transitions: 3** (open, step, close) |
  | V-L3 | Same as V-L2 but implemented check-then-finish (negative test) | Step 20 is allowed (S = [10] at check) → 4 transitions; the test asserts the production code never does this |
  | V-L4 | Open at 0 runs to its natural end; step at 500; step at 900 | S = [240] at 500 → allowed; step 500 ends naturally at 700 → S = [240, 700]; step 900 denied → deferred to 1240 |
  | V-L5 | Close at 100 after an open at 0; re-open at 300 | S = [100 (open finished), 100 (close)] → re-open deferred to 1100 (X1; tile pressed, list `aria-busy`) |
- **Cost to the visitor.** At normal browsing rates (≤ 1 step every 500 ms) nothing ever waits. Flicking faster, the
  counter and "n of m" keep up at once (§0.4) and the photograph follows at ≤ 2 changes per second. Re-opening the viewer
  within a second of opening and closing it waits < 1000 ms (§2, V1).

### 0.6 Interruption primitives (WAAPI and CSS)
| Primitive | Meaning | Used by |
|---|---|---|
| `finish()` | Jump to the end state in the same frame | every viewer fade on interrupt; reduced-motion change mid-flight |
| `commitStyles()` + `cancel()` | Freeze the current value as a static style and stop | R4 drift freeze when a film plays (F7) |
| class add with `data-reveal-instant` | Set a reveal's end state with transitions suppressed for that frame | §1.4 finalisation |
| `scrollIntoView` / `scrollTo` re-issue | A new native scroll replaces the running one | C1, C3 |
| none needed | The browser skips a running view transition on a new navigation | N1 |
No animation in this file is ever *reversed*, and none ever restarts from 0 on the same element.

### 0.7 Property ownership on S3 surfaces (extends `motion-tokens.md` §4 rule 1)
| Element / property | Sole owner | Notes |
|---|---|---|
| Reveal target `opacity`, `transform` (cards, tiles, section, print image, wall label) | Reveal controller (CSS transitions by class) | One variant per section, so drift never shares an element |
| Print wrapper `translate` | `drift.depth` CSS view timeline | Handover to a static value by the film controller (F7) |
| Viewer `<dialog>` `opacity` | Viewer controller (V1) | |
| Viewer incoming slide layer `opacity` | Viewer controller (V3, V4) | The slideshow never animates; it calls the S3-011 controller API |
| Viewer photo `transform` (zoom, pan) | Zoom handler, direct manipulation only (V5) | Never a timed animation |
| Film poster facade presence | Film controller (F3, F6) | |
| Chip `aria-current` and underline | Chip-bar script (C2) | Instant |
| Chip scroller `scrollLeft` | Chip-bar script (C3) | Suspended while the visitor interacts with the bar |
| Document scroll | The visitor and the browser | The chip bar issues one native `scrollIntoView` per activation (C1); nothing else scrolls the page |
| Button and pill `background-color` | CSS transition (M1) | The only non-compositor property, approved in `motion-tokens.md` §7, on controls only, never on photos |

---

## 1. Section reveals on S3 pages (390 first)

### 1.1 Arming (when hidden initial states may exist)
| Rule | Specification |
|---|---|
| A1 Lazy controller | The reveal controller (IntersectionObserver class toggles, ≤ 0.6 KB gzip planning figure) is **not** on the initial route. On a page **without an Easel** it is part of the lazy `motion-lite` module that the ≤ 0.1 KB Stage B hook imports after `load` + idle (timeout 3000 ms), after `motion-lite` has written `data-tier` (§0.2). On a page **with an Easel** it is imported from the shell controller's Stage B callback. Never fetched when `data-motion="reduce"` or `data-tier="4"`; it arms only when `mode()` is `t3` or `full` |
| A2 Gate | Hidden initial states are declared only under `html[data-reveal="armed"]` **and** `html[data-motion="auto"]` **and** `@media (prefers-reduced-motion: no-preference)`. Until the controller arms, every section is simply visible. This is stricter than `variants.md` §2 (which gates on `data-motion` only) and needs no change there |
| A3 Arming step (one frame) | In one rAF: read `getBoundingClientRect()` of every reveal target; every target with `top < innerHeight` (in **or above** the viewport, including after a `#chapter-…` load scroll or a restored scroll position) gets its end-state class with `data-reveal-instant`; then set `data-reveal="armed"`; then observe only the remaining targets (threshold 0.2, rootMargin `0px 0px -8% 0px`, once, unobserve on fire) |
| A4 No CLS | `opacity` and `transform` do not affect layout; arming never changes a box. CLS contribution 0 |
| A5 T3 parameters | If `data-tier="3"` at arming, the controller sets `data-reveal-tier="3"`, and the CSS uses the T3 rows of `variants.md` §2. A later `ub:tier` to `3` switches pending targets to T3 parameters; a `ub:tier` to `4` finalises all pending targets and disconnects (as §8.2) |
| A6 Missing IO | No `IntersectionObserver`: the controller does not arm (variant behaves as `none`) |

### 1.2 Which elements each S3 section reveals (registry: `variants.md` §3 / ADR-0017 part F)
| Section type | Allowed | Reveal target at 390 | ≥ 768 / ≥ 1024 difference |
|---|---|---|---|
| `work.index` (grid, list) | `none`, `reveal.stagger` | Each project card (`project-card.md`); list rows | More cards per IO batch; the cap still applies |
| `collection.projects` (grid, list, mosaic) | `none`, `reveal.stagger` | Each card | Mosaic: the large first card is item 0 |
| `films.index` (grid, list, feature-first) | `none`, `reveal.stagger` | Each film card; feature-first: the feature card is item 0 | same |
| `gallery.grid` (uniform, masonry, filmstrip, editorial) | `none`, `reveal.stagger` | Each tile `<li>` including the "+n" tile; the heading and hint are **not** animated | 4 / 7 / 6 columns per row; masonry 3–4 columns (§1.4 order) |
| `text.block` | `none`, `reveal.fade` | The section's content wrapper | same |
| `film.feature` | `none`, `reveal.fade` | The section's content wrapper (poster print, Play pill, title, synopsis) | same |
| `project.credits` | `none`, `reveal.fade` | The section's content wrapper | same |
| `story.media` (all 6 layouts) | `none`, `reveal.exposure`, `drift.depth` | Exposure: every `<picture>` in the section together, then the wall label. Drift: every print wrapper | Drift range 16 px from 1024 |
| `project.next` (banner, card) | `none`, `reveal.exposure` | The cover photo, then its label | same |
| Reused on the Work page: `featured.work`, `collections.strip` | per the registry (`featured.work`: `none`, `reveal.stagger`, `reveal.exposure`; `collections.strip`: `none`, `reveal.stagger`) | per their specs | **§12 CL-1:** their section specs list other names; the registry wins |
| Chapter headings (UD-004 F1) | — | **Never animated.** The heading is a focus target (C1) and must be visible the moment focus lands | — |

### 1.3 Reveal cards

**R1 `reveal.stagger`** (cards and gallery tiles)
| Row | Specification |
|---|---|
| Trigger | Target crosses the IO threshold (§1.1); items entering in the same IO callback form one sequence, ordered by DOM order |
| Token / variant | `reveal.stagger`; `dur.reveal`; `variant.revealStagger.step`, `.rise`; `stagger.reveal.max` |
| Duration, easing | T1/T2: each item 360 ms, `ease.rise`, delay = min(i, 5) × 60 ms. T3: opacity only, 360 ms, `ease.fade`, delay = min(i, 3) × 40 ms. Longest sequence: 300 + 360 = **660 ms** (T3: 120 + 360 = 480 ms) |
| Properties | `opacity` 0 → 1; `transform: translateY(12px)` → `none` (T1/T2 only). On the `<li>`, never on the `<img>` inside |
| 390 | Uniform 3-column grid: a row of 3 tiles (111 × 139) usually enters per batch, so a typical sequence is 3 items, 480 ms. Cards (350 wide) enter one per batch |
| ≥ 768 / ≥ 1024 | Rows of 4 / 7 tiles: items 6+ in a batch join slot 5 (T3: items 4+ join slot 3) |
| Interruption | Runs to the end once started; never reverses; leaving the viewport keeps the end state (`motion-tokens.md` §4) |
| Reduced motion / T4 | Not armed: all items visible from first paint |
| Focus, announcement | Tiles and cards are focusable while revealing; `focusin` or `pointerdown` on any item of a running or pending sequence finalises that whole sequence (§1.4 F1). No announcements |
| Flash | **Width-independent argument (v2, DEF-07):** (1) each item changes each pixel once, one way, never back, so in one sequence every pixel of a field belongs to the increase set or the decrease set or neither, never both over time; (2) the largest start offset in a sequence is 5 × 60 = 300 ms at T1/T2 (3 × 40 = 120 ms at T3), less than the 360 ms duration, so **every pair of fades in one sequence overlaps in time** and each sign's activity in a field is one contiguous interval; (3) items past the cap share the last slot's start. So, per field position and sequence, the increase mask forms **one run** and the decrease mask **one run** (part G rule 1 collapses same-sign runs), whatever the number of tiles in the field: **method A ≤ 1** nominally, **≤ 2** if each run splits once because the marked area dips below 25 % mid-run; literal ≤ 3 (one concurrent pair plus ≤ 2 over-time transitions). This covers 390 (field 129.9 × 97.5, ≤ 4 tiles) and ≥ 1024 (at 1440 the field is 479.5 × 360 and can hold up to about 12 tiles of a 7-column grid, about 180 × 225 each, across 2–3 rows entering in one batch after a fast scroll). Sequences only start on viewport entry, so at a static scroll position at most one batch is running. **QA pattern P-grid gates at both 390 and 1440** (§9.2) |
| Budget | 0 JS per item (CSS); ≤ 6 promoted layers for ≤ 660 ms (tile 111 × 139 at DPR 2.75: 0.47 MB each, ≤ 2.8 MB); 0 frames at rest |

**R2 `reveal.fade`** (`text.block`, `film.feature`, `project.credits`)
| Row | Specification |
|---|---|
| Trigger | Section wrapper crosses the IO threshold |
| Token / variant | `reveal.fade`; `dur.reveal`; `ease.fade` |
| Duration, easing | 360 ms, `ease.fade`, no translate, all tiers T1–T3 |
| Properties | `opacity` 0 → 1 on the content wrapper |
| 390 | One wrapper per section. In `film.feature` the Play pill fades with its poster (it is part of the print); see focus rule |
| ≥ 768 / ≥ 1024 | Same |
| Interruption | Runs to the end; never reverses |
| Reduced motion / T4 | Visible from first paint |
| Focus, announcement | `focusin`/`pointerdown` inside finalises (§1.4 F1), so the Play pill is never operated while translucent for longer than one frame |
| Flash | One monotone transition per field position, once per page view: method A 0, literal ≤ 1 |
| Budget | 0 JS (CSS); one layer of the section box for 360 ms (a 390 × 600 wrapper at DPR 2.75: 7.1 MB, ≤ 16 MB ✓) |

**R3 `reveal.exposure`** (`story.media`, `project.next`)
| Row | Specification |
|---|---|
| Trigger | The section's first print crosses the IO threshold |
| Token / variant | `reveal.exposure`; `dur.reveal.exposure`, `ease.exposure`, `variant.revealExposure.labelDelay`, `dur.reveal` |
| Duration, easing | T1/T2: every `<picture>` of the section 0 → 1 over 600 ms (`ease.exposure`) **together** (pair and triptych expose as one print set, no stagger); the wall label 0 → 1 over 360 ms starting 120 ms later (ends at 480 ms). T3: pictures 360 ms `ease.fade`, label with them, no delay |
| Properties | `opacity` on `<picture>` (the image box inside the mat) and on the wall label. **The mat, its elevation and E1 never animate** (`matted-print.md` §9) |
| 390 | Inset 350-wide print: paper mat present from the start, photo builds on it. Film poster items: the target is the poster box **including the Play pill** (the pill is drawn on the print, so it builds with it; the pill's own opacity is never animated separately) |
| ≥ 768 / ≥ 1024 | Offset layouts: the label beside the print follows the same 120 ms delay |
| Interruption | Runs to the end; never reverses |
| Reduced motion / T4 | Print, poster, pill and label visible from first paint |
| Focus, announcement | `focusin`/`pointerdown` inside finalises (§1.4 F1). No announcements |
| Flash | Each picture changes from paper (`#FBF9F4`, L ≈ 0.95) to the photo, once, monotone; label text is below the 25 % field area. Method A 0, literal ≤ 1 per field position |
| Budget | 0 JS (CSS); layers = picture boxes for 600 ms (350 × 438 at DPR 2.75: 4.6 MB; triptych 3 × 109 × 136: 1.3 MB) |

**R4 `drift.depth`** (`story.media` only; T1/T2)
| Row | Specification |
|---|---|
| Trigger | Native scroll position, observed by `animation-timeline: view()` on each print wrapper. No JS scroll listener |
| Token / variant | `drift.depth`; `variant.driftDepth.range`; `ease.linear` |
| Duration, easing | Scroll-linked progress across the wrapper's view range, `linear` |
| Properties | `translate` of the **whole print wrapper** (mat + photo), +8 px → −8 px at 390. Never the `<img>` inside the mat, so nothing is cropped |
| 390 | All print wrappers in a pair/triptych drift with the same parameters (they move as one set) |
| ≥ 768 / ≥ 1024 | ±16 px from 1024 |
| Interruption | Follows scroll by definition; stops with scroll. **Freeze rule F7:** when a film in that print starts playing, its drift is frozen in place |
| Reduced motion / T4 | Static. T3: static (`variants.md` §2). Unsupported `animation-timeline`: static |
| Focus, announcement | None |
| Flash | Moves with the visitor's own scroll; a 16 px shift is content motion, not a luminance event |
| Budget | 0 JS; one layer per print while in view (350 × 462 at DPR 2.75: 4.9 MB); runs on the compositor |

### 1.4 Reveal edge cases (normative)
| ID | Case | Rule |
|---|---|---|
| F1 | Keyboard or touch reaches an unrevealed or revealing item | `focusin` or `pointerdown` on (or inside) a reveal target finalises its whole sequence with `data-reveal-instant` in the same task. Focus is never on a hidden element |
| F2 | Chapter jump (C1) or any in-page anchor activation | Before the scroll starts, every unrevealed target whose top is above the destination heading's bottom + one viewport height is finalised instantly. The visitor lands on finished content, and nothing fades while it flies past |
| F3 | Page loaded with `#chapter-…` or restored scroll (bfcache, reload) | Covered by A3: anything in or above the viewport at arming is final. bfcache restores the DOM with classes intact; nothing re-runs |
| F4 | `gallery.grid` **filmstrip** (horizontal inner scroll) | The observed target is the strip, not each tile. On entry, the tiles intersecting the strip's clip box form the sequence; every other tile is finalised in the same frame, so horizontal scrolling never shows a fade |
| F5 | **Masonry** (CSS columns) | DOM order inside one IO callback already reads left to right across a band, because a callback only contains items entering at the same scroll moment. No reordering |
| F6 | "Load more" (`work.index`), "Show more photographs" (project gallery pagination at 60), category filter | Appended or filtered-in items render in their end state (no reveal). The visitor asked for them and focus moves to the first new item (UI rule). No FLIP or layout animation on filter |
| F7 | Layout changes after arming (fonts, images, orientation) | IO handles them. A target that was in view when it changed is already final |
| F8 | Reduced motion turns on after arming | All pending targets finalised in the same frame; the controller disconnects (§8.2) |

---

## 2. Viewer: open, close, change, zoom, swipe (390 first)

### 2.1 Layer structure the motion needs (S3-011)
```
<dialog class="viewer">                   ink, full viewport; opened with showModal(); ::backdrop transparent
  toolbar 0–56                            counter · Play/Pause · Zoom · Close        (chrome, never over the photo)
  <div class="photo-area">                flexible box; overflow: hidden (static clip, never animated)
    <div class="slide is-current">        position: absolute; inset: 0; background: component.viewer.bg (opaque ink)
      <img> (object-fit: contain)  — or LQIP <img>, plate, film poster (no pill on it; v3), error text
    </div>
    <div class="slide is-incoming">       added only during a change; same box; OPAQUE ink background
  </div>
  caption · nav row 56                    (chrome)
    Prev · centre slot · Next             centre slot: film Play pill on film items, else empty (v3, CR-1)
</dialog>
```
- **Viewer film Play pill position (v3, CR-1 / DEF-S2-014-06; position only).** On a film item the Play film pill sits
  in the **nav-row centre slot**, never on the poster. Nothing is painted over the poster being viewed (§0.3 rule 1); the
  photo area holds only the poster, then the playing film. In DOM and Tab order the slot lies between Prev and Next, so
  the dialog's Tab order is **Play slideshow > Zoom > Close > More (when shown) > Prev > film pill > Next** (CR-7; while
  the film plays, the S3-012 player controls take the pill's place in the same slot). The pill keeps a ≥ 44 px target
  and ≥ 8 px clear of Prev and Next (`tokens.md` §6); the slot's width is the row minus Prev, Next and those gaps. Pixel
  geometry is the UI owner's (page `viewer.md` §1, §3, §4; `player-states.md` §7); the placement per size is:

  | Viewport | Nav row (y) | Where the slot is | Prev / Next |
  |---|---|---|---|
  | 320 × 568 | 512–568 | between Prev and Next, centred; the pill fits with 8 px each side at its widest ("Loading film") | in the row, 56 × 56 at the edges |
  | 390 × 844 | 788–844 (+ safe-area inset) | between Prev and Next, centred in the thumb zone | in the row, 56 × 56 at the edges |
  | 844 × 390 | 334–390, under the 66 px caption block | centred in the row under the photo | at the photo edges, vertically centred (≥ 768 rule); the slot keeps the row |
  | 1440 × 900 | 844–900, under the photo column (caption column to the right) | centred under the photo | at the photo edges, vertically centred; the slot keeps the row |

  Source of the y values: the S2-014 rework prototype (`design/prototypes/ui-portfolio/screenshots/viewer-film.json` for
  320, 390 and 1440; the `compactMore` caption box for 844 × 390), read 2026-12-30 from the working copy, not reviewed
  yet. The film item at 844 × 390 is not captured; S2-024 / S3-011 confirm it. These are layout facts, not motion values.
- **Fallback (REV-S2-014-01 §6, PD-020).** If this v3 amendment is not approved, the viewer pill stays **centred on the
  poster** as in v2 (`67ddcb4`), with F1–F6 exactly as written. What reverts: this bullet and the slot line of the
  diagram above, V7's first two bullets and the slot clause of its third, §0.3's viewer sentence, the §4 "v3" viewer note
  and §11 item 15. OQ-6 (§5 C2) is independent of CR-1 and stands or falls on its own review.
- **Why the incoming slide has an opaque ink background:** the composite is α·incoming + (1 − α)·outgoing at every pixel,
  including letterbox areas where the two photographs have different aspect ratios. Every pixel therefore moves once,
  monotonically, from its old to its new value. A symmetric cross-fade (both layers fading) would dip toward ink in the
  middle and could create two opposing transitions per change; it is **not** allowed.
- **Fixed caption reservation (v2, DEF-06; adopted as the reviewer recommended).** The photo area keeps **one height for
  the whole viewer instance**, so it never changes size between items and no photograph is cropped or rescaled by a
  change:
  - At open, the caption block's height is reserved as the **tallest caption of this gallery's items** (all captions are
    in the viewer data; measured once in an off-screen sizing element at the caption's width), capped at the `viewer.md`
    §4 limits: up to about 7 lines (~140 px) normally, and the 2-line + "More" collapsed height when the viewport is
    < 400 px tall.
  - Shorter captions sit at the top of the reserved block; the rest is ink.
  - The reservation is recomputed only on resize or orientation change (the same moments as the §2.6 guard), never on a
    step.
  - Expanding "More" is a visitor action: it changes the layout instantly at rest, never during a change (a step first
    collapses it back).
  - This changes UI layout, so it is raised as **DA-6** against `viewer.md` §4 (ui-ux-designer, coordinated with S2-014);
    §13 Q2 becomes a coordination item rather than an open choice.
- **Interim bound if S2-014 does not adopt the reservation.** The outgoing slide's pixel box is frozen at the start of a
  change (`top/left/width/height` written once; a layout capture, not an animation), the new caption is applied, and the
  static `overflow: hidden` clips the frozen photo where the caption grew. The clipped band (at most the caption-height
  difference, ≤ ~110 px × the photo width at 390) changes once, instantly, from photo to caption chrome, and the incoming
  layer does not cover it. So for every pixel in the band the cut **replaces** that pixel's fade: it is still **one
  transition per field position per change**, and the VL bound of §0.5 is unchanged. The defect left is aesthetic (a hard
  edge for 200 ms), which is why the reservation is the design.

### 2.2 Viewer cards

**V1 Open** (from a gallery tile, "+n" tile or video tile)
| Row | Specification |
|---|---|
| Trigger | `click` on a tile `<button>` (pointer, touch or Enter/Space) |
| Token | `viewer.open` 240 ms; `ease.fade` |
| Duration, easing | 240 ms, `ease.fade`. Layer opacity at 50 ms = 0.31, at 100 ms = **0.71**, at 240 ms = 1 |
| Properties | `opacity` 0 → 1 on the `<dialog>` element. Nothing translates or scales; **the thumbnail does not fly** |
| 390 | In one task: `showModal()` (`autofocus` on Close), write the counter and slide region, start the WAAPI fade (VL records its completion at 240 ms, or at `finish()`). If the target photo is decoded (the tile's 640 w is not used; the 1080 w is pre-warmed from `pointerdown`), it is inside the fading layer. If not, the slide shows the LQIP (T1–T3) or `dominant_color` plate (T4), and V4's sharpen follows after the open fade ends |
| ≥ 768 / ≥ 1024 | Same. Photo box larger (1920 w rendition); caption column at ≥ 1024 landscape |
| Interruption | Close during the open fade: `finish()` the fade, then V2 in the same task. A step during the open fade: `finish()` the open fade first (the two fades never overlap), then V3. A second tile activation is impossible (background inert) |
| Reduced motion / T4 | Instant: `showModal()` with no fade |
| Focus, announcement | Focus on Close at **0 ms** (same task as `showModal()`). Slide region "Photograph n of m: <alt>" written in the same task (polite; the dialog's own name is announced first by screen readers). Status region untouched. **Nothing plays** |
| VL | Limited event. Deferred only if two viewer events completed in the previous 1000 ms (an open and a close, or an open and a step, inside one second). Then **X1 applies** (§0.4, the declared AC3 exception): the tile holds its pressed state (`data-pending`), the gallery list has `aria-busy="true"`, and the open runs at `nextAllowed` (< 1000 ms) **only if focus is still on the tile** (`moveFocusIfStill`); otherwise it is dropped. At any slower rate the 0 ms focus rule holds |
| Flash | One monotone transition (page → ink + photo) per field position. Counted in VL, so open/close toggling yields ≤ 3 transitions per window (§0.5): method A ≤ 1, literal ≤ 3 |
| Budget | WAAPI fade ≈ 0.1 KB inside the lazy viewer chunk. One full-viewport layer for 240 ms: 390 × 844 at DPR 2.75 = **9.96 MB** (DPR 3: 11.85 MB), 1440 × 900 at DPR 2 = 20.7 MB, 1920 × 1080 at DPR 2 = 33.2 MB; checked against the tier ceiling by the guard in §2.6 (reading per §2.5). Released at `finish` |

**V2 Close**
| Row | Specification |
|---|---|
| Trigger | Close button, Escape (also stops the slideshow, S3) |
| Token | none: **instant at every tier** |
| Properties | None animated. `dialog.close()` |
| 390 | In one task: `finish()` any running fade, drop any VL-pending target, `dialog.close()`, focus the originating tile (S3-011 rule, even if the visitor stepped to another item), record the close in VL |
| ≥ 768 / ≥ 1024 | Same |
| Interruption | Always wins over everything; never deferred |
| Reduced motion / T4 | Identical (instant) |
| Focus, announcement | Focus on the originating tile at **0 ms**; the page has not scrolled beneath the modal, so the tile is in view; if a resize moved it, the native focus scroll is instant (no CSS smooth scrolling exists on the site, §5) |
| Why no fade-out | Returning focus at once requires the modal to be gone; a fade-out of a top-layer `<dialog>` after `close()` needs `transition-behavior: allow-discrete` on `overlay`, which Gecko lacks, so behaviour would differ by engine. Exiting like stepping back from a print, at once, is also the calmer choice. An exit fade would need a new token (§12, not requested) |
| Flash | One transition (ink → page). Recorded in VL |
| Budget | 0 |

**V3 Change, warm path** (target decoded; manual Prev/Next, arrow key, swipe; or slideshow advance S2)
| Row | Specification |
|---|---|
| Trigger | Prev/Next `click`, ← / → (dialog-scoped, plain keys, `repeat` ignored), committed swipe (V6), or `controller.next()` from the slideshow |
| Token | `viewer.slide` 200 ms; `ease.fade`; VL (`flash.window.*`) |
| Duration, easing | 200 ms, `ease.fade`. Incoming opacity at 100 ms = **0.80** |
| Properties | `opacity` 0 → 1 on the **incoming slide only** (opaque ink + photo). The outgoing slide is not animated; it is removed in the frame the fade finishes |
| 390 | Request accepted (same task): counter "n of m" (`dur.ack`), slide region text, Prev/Next `aria-disabled` at the ends (no wrap-around). If VL allows: apply the caption inside the fixed reservation (§2.1; the photo area does not change size), attach the incoming slide, start the fade (VL records its completion). If VL defers: nothing on screen moves until `nextAllowed`; the counter already shows the target; latest request wins |
| ≥ 768 / ≥ 1024 | Same; Prev/Next sit at the photo's vertical centre outside the image box |
| Interruption | A new step while fading: `finish()` the running fade (incoming becomes current), then a new V3 for the new target, subject to VL. Close: V2. Zoom during a fade: `finish()` first. Orientation change, `visibilitychange` (hidden) or a reduced-motion change: `finish()` |
| Reduced motion / T4 | **Instant cut** at the same moment the fade would start: the incoming slide is attached at opacity 1 and the outgoing removed in the same frame. No pan, no zoom, no cross-fade. VL still applies |
| Focus, announcement | Focus stays on the control the visitor used (Prev, Next or the photo region for arrows/swipe); it never moves on a change. Slide region written ≤ 100 ms after the trigger (same task), even when the pixels are deferred by VL. While the slideshow plays, that region is `aria-live="off"` (S) |
| Flash | One monotone transition per field position per change (§2.1). With VL: **method A ≤ 1, literal ≤ 3** per 1000 ms (§0.5) |
| Budget | ≈ 0.4 KB (fade, freeze, VL call) in the viewer chunk. Transient layer = photo area: 390 × ~690 at DPR 2.75 = **8.1 MB** for 200 ms (the 4:5 photo box itself 5.8 MB). Decoded images held by the viewer: ≤ 2 (the shown photo and one other: the n ± 1 prefetch in the direction of travel or the pending target), mirroring `budgets.md` §3.1; the outgoing bitmap is released when the fade ends |

**V4 Change, cold path** (target not decoded yet)
| Row | Specification |
|---|---|
| Trigger | As V3, when `img.decode()` for the target has not resolved |
| Token | Step 1: `viewer.slide` 200 ms. Step 2: `dur.quick.caption` 150 ms ("LQIP → photo fade"). `ease.fade` both; VL |
| Properties | Step 1: incoming slide = ink + **LQIP** of the target (≤ 300-byte data URI, `object-fit: contain`, no blur filter), `opacity` 0 → 1. Step 2 (when decoded): a second incoming slide = ink + photo, `opacity` 0 → 1 over the LQIP slide |
| 390 | The counter and region update at once; the LQIP arrives in ≤ 200 ms, so the visitor always sees that the step happened. **No spinner.** Decode failure: step 2 shows "This photograph could not be loaded." with the alt text on ink (`viewer.md` error state), using the same 150 ms fade |
| ≥ 768 / ≥ 1024 | Same (1920 w decodes take longer; the rule is unchanged) |
| Interruption | A new step before step 2: step 2 is dropped for the abandoned target (its decode may finish in the background but is never shown); `finish()` step 1 if running; new request per V3/V4 |
| Reduced motion / T4 | Step 1 is an instant cut to the target's **`dominant_color` plate** (`viewer.md` loading state), step 2 an instant cut to the photo |
| Focus, announcement | As V3 (announced at acceptance, not at step 2) |
| Flash | **Each step is a limited VL event.** The LQIP → photo step is close to luminance-neutral per field (the LQIP is the photo's low-pass), but it is counted anyway, so the VL bound of §0.5 holds without an exception |
| Budget | As V3; LQIP bitmap is negligible (≤ 32 × 40 px) |

**V5 Zoom and pan** (no timed animation, ever)
| Row | Specification |
|---|---|
| Trigger | Zoom button, pinch, one-finger drag or arrow keys when zoomed; double-tap only if S3-011 builds it (`viewer.md` §6 says it is not required) |
| Token | none |
| Properties | `transform: translate() scale()` on the current photo, written per input event (pointer events coalesced to one write per frame) |
| 390 | Zoom button: **instant** 1× ↔ 2× about the photo centre. Pinch: scale follows the fingers 1:1, hard-clamped to 1–3× (no rubber-band). Drag: 1:1, clamped to the image edges, **no fling momentum**. Arrow keys: instant pan step (step size is the UI spec's, S2-014) |
| Interruption | Starting zoom `finish()`es a running slide fade and **pauses the slideshow** (S). Prev/Next while zoomed reset zoom instantly on the outgoing photo's replacement (the outgoing keeps its transform while it sits under the incoming layer) |
| Reduced motion / T4 | Identical (it is direct manipulation, not motion) |
| Focus, announcement | Zoom button name toggles "Zoom in" / "Zoom out" at `dur.ack`; focus stays on it |
| Flash | Visitor-driven geometry, no luminance event created by motion |
| Budget | ≈ 0.2 KB (S3-011 owns the handler); one photo layer while zoomed (5.8 MB at 390) |

**V6 Swipe** (commit-based; the photo does not follow the finger)
| Row | Specification |
|---|---|
| Trigger | Horizontal swipe on the photo area with the Easel thresholds: start > `gesture.edge` 20 px from both viewport edges; commit at \|dx\| ≥ `gesture.commit` 32 px with \|dx\| ≥ `gesture.ratio` 1.5 × \|dy\| within `gesture.time` 500 ms; abort if \|dy\| > `gesture.abort.dy` 24 px first |
| Properties | **None before the commit.** On commit: a V3/V4 change. Not when zoomed (a drag pans) |
| Why no drag-follow | Moving the photograph with the finger would apply a transform to the photograph being viewed and then animate it back or away. The commit model matches the Easel (`signature-spec.md` §2.2) and keeps one interaction language site-wide |
| Reduced motion / T4 | Identical gesture; the change is an instant cut |
| Focus, announcement | As V3 |
| Budget | ≈ 0.3 KB recogniser, shared with the Easel's logic where both are on a page |

**V7 Film item inside the viewer**
- The slide shows the poster, whole, like a photograph; the Play film pill sits in the **nav-row centre slot** below the
  photo area, not on the poster (v3, CR-1; geometry and fallback in §2.1). Arriving at it uses V3/V4 like a photo.
- **The slot is chrome, like the caption (v3, position consequence; no new value or token):** its content is written
  **instantly** in the frame the incoming slide is attached (the moment V3/V4 apply the caption), and cleared the same
  way on a step to a non-film item. The pill never fades with the slide and never moves; while VL defers a change, the
  slot keeps the current item's content, as the caption does. A pill press while the incoming poster is still fading
  `finish()`es that fade first (as Zoom does, §2.3), then F1/F2 run unchanged. The pill's area is far below 25 % of a
  field, so this adds no flash event (§9.1 row "C1–C3, M1–M7").
- Play film follows F1–F5 inside the photo area, with the pill and, while playing, the player controls in the nav-row
  slot (F3 removes the poster facade and the slot pill in the same one frame; focus moves to Pause per F3). Stepping
  away from a playing film: `video.pause()` in the request task, then V3 (the paused frame is the outgoing slide).
- Reaching a film during a slideshow pauses the slideshow at settle (S, event E6).

### 2.3 Viewer interruption matrix (rows: running state; columns: incoming event)
| Running → / event ↓ | Idle | Open fade (V1) | Change fade (V3/V4) | VL wait (pending target) | Zoomed |
|---|---|---|---|---|---|
| **Step (user)** | V3/V4 | `finish()` V1, then V3/V4 | `finish()`, then new change (VL) | replace pending target | reset zoom via the change |
| **Slideshow tick** | V3 | cannot occur (Play needs a press after open) | cannot occur (≥ 5 s apart) | cannot occur | cannot occur (zoom paused it) |
| **Close / Escape** | V2 | `finish()`, V2 | `finish()`, V2 | drop pending, V2 | V2 |
| **Zoom start** | V5 | `finish()` V1, V5 | `finish()`, V5 | pending target still applies when allowed, at zoom 1× | — |
| **Film pill press** (v3.1; the slot pill is chrome, written instantly and never faded, V7) | F1/F2 (§4) | `finish()` V1, then F1/F2 | `finish()`, then F1/F2 (V7) | acts on the shown item: the slot still holds the current item's pill (V7); the pending target still applies when allowed (as for Zoom start), as a step away from a playing film (V7: `video.pause()`, then V3) | as Idle: F1/F2; the pill is outside the photo area (§2.1), so the zoom state is untouched; whether a film poster can be zoomed is S3-011's |
| **Tab hidden** | — | `finish()` | `finish()` | keep pending (wall clock continues) | — |
| **Reduced motion → on** | — | `finish()` | `finish()` | pending target applies as an instant cut when allowed | — |
| **Resize / orientation** | layout only | `finish()` | `finish()` | — | clamp pan |

### 2.4 Desktop and the layer-memory guard (≥ 768 / ≥ 1024)
- Motion is identical on desktop; only boxes are larger. Keyboard is primary there: ← / → step, Escape closes.
### 2.5 Texture memory: the two ADR-0017 part A readings (v2, DEF-S2-015-04)
ADR-0017 part A has two texture-memory rows: **motion-caused** (strict) and **all-inclusive** (motion-caused + the current
and next decoded photo). For the Easel, `budgets.md` §3 / §3.1 checks both. The viewer needs one of them to be the guard's
reading. Both are shown here with numbers (decoded 4 B/px, MB = 10⁶ B; estimates, not measurements):

| Case | Transient layer (motion-caused) | Decoded photos held by the viewer (current + next, ≤ 2) | **Reading M:** layer only | **Reading I:** all-inclusive | T3 16 / T2 64 / T1 128 MB under M | under I |
|---|---|---|---|---|---|---|
| V1 open, 390 × 844, DPR 2.75, 4:5 photos | 9.96 | 2 × 5.8 = 11.7 | **9.96** | **21.7** | ✓ / ✓ / ✓ | ✗ T3 / ✓ / ✓ |
| V1 open, 390 × 844, DPR 3, 2:3 worst case | 11.85 | 2 × 7.0 = 14.0 | **11.85** | **25.9** | ✓ / ✓ / ✓ | ✗ T3 / ✓ / ✓ |
| V3 change, 390, photo area ~390 × 690, DPR 2.75 / DPR 3 | 8.1 / 9.7 | 11.7 / 14.0 | 8.1 / 9.7 | 19.8 / 23.7 | ✓ / ✓ / ✓ | ✗ T3 / ✓ / ✓ |
| V1 open, 1440 × 900, DPR 2, 3:2 / 2:3 | 20.7 | 19.7 / 44.2 | 20.7 | 40.4 / 64.9 | ✗ T3 / ✓ / ✓ | ✗ T3 / ✓ or ✗ T2 (2:3) / ✓ |
| V1 open, 1920 × 1080, DPR 2, 3:2 / 2:3 | 33.2 | 19.7 / 44.2 | 33.2 | 52.9 / 77.4 | ✗ T3 / ✓ / ✓ | ✗ T3 / ✓ or ✗ T2 (2:3) / ✓ |

**What each reading would do.** Under **M**, every 390 phone fades at T3, and only T3 (or not-yet-classified) desktops
open and step instantly. Under **I**, **every T3 phone** gets instant viewer transitions, and T2 desktops showing 2:3
photographs do too.

**Proposal: reading M (motion-caused only) for the viewer**, for these reasons:
1. ADR-0017 part B and `budgets.md` §3 count a byte as motion-caused only if the motion layer causes it. The Easel's
   "next decoded photo" was counted because the Easel prefetches it and Tier 4 does not (`budgets.md` §3, "motion-caused,
   because T4 does not prefetch").
2. The viewer's decoded photos are **content present at Tier 4 too**: the shown photograph, and the n ± 1 prefetch that
   S3-011 performs at every tier ("next image preloaded only after the current one renders"). Turning the motion off
   removes none of those bytes. They are governed by ADR-0014's image rows and the ≤ 2 retained bound (§2.2 V3).
3. The only memory the fade itself causes is the transient compositor layer, for ≤ 240 ms.
4. Reading I would remove the designed T1–T3 viewer behaviour from every constrained phone for bytes that would be
   resident anyway, so it would not protect the budget.

**Status: proposal only. It needs a dated planner note on ADR-0017 part A (PN-1) before S3-011 starts.** This spec does
not decide it. If the planner records reading **I** instead, the guard below switches formula and nothing else changes.

### 2.6 Layer-memory guard (ruling on Q3: ON; evaluated once per viewer instance)
Per REV-S2-015-01's ruling, the guard applies the existing MOTION §3 / ADR-0014 ceiling; exempting viewer fades would be a
loosening that needs a user decision. An instant open is the designed Tier 4 equivalent, not a degradation.
```
ceiling(tier) = { '1': 128e6, '2': 64e6, '3': 16e6, 'pending': 16e6 }[html.dataset.tier]     // bytes; 'still' never reaches here
layer(box)    = box.cssWidth * box.cssHeight * devicePixelRatio ** 2 * 4
estimate      = reading === 'M'                                  // PN-1 decides; proposal M
              ? max(layer(viewport), layer(photoArea))
              : max(layer(viewport), layer(photoArea)) + decodedBytes(current) + decodedBytes(next)  // reading I
animateThisInstance = estimate <= ceiling(tier)
```
- **When it is evaluated:** once when the viewer opens (before V1, so V1 is covered), and again only on `resize` or
  `orientationchange` (debounced to one evaluation per change, together with the §2.1 caption reservation). It is never
  re-evaluated per step, so the cadence never changes in the middle of browsing.
- **Result:** if false, V1, V3, V4 and S2 run their T4 instant cuts for this viewer instance (VL still applies). A
  `ub:tier` change to `4`, or reduced motion turning on, switches to instant at once through `mode()` (§8.2). Other tier
  changes apply at the next open.
- **Effect under reading M:** 390 phones (≤ 11.9 MB) always fade, including at T3 and before Stage B. A T3 or
  not-yet-classified desktop at 1440 × 900 DPR 2 (20.7 MB) runs the whole instance with instant cuts. T1/T2 desktops fade.
- **S3-011 measures** the real layer memory at 390 × 844 DPR 2.75 and 1440 × 900 DPR 2 (layer count and size from
  Chromium's layers tooling or `chrome://tracing` cc layers, labelled desktop emulation), and reports it against this
  estimate.

---

## 3. Viewer slideshow (UD-004 F4, P21)

### 3.1 Interval
- **`motion.slideshow.interval` = 5000 ms**, fixed in code, not owner-editable (UD-004 planner default; content model §13).
  It is inside the 4–8 s range, and it confirms the published token value, so **no token changes**.
- **What the 5 s measures:** the **dwell of the fully shown photograph**, from the frame its change settles (fade
  `finish`, or the instant cut) to the start of the next change. Start-to-start cadence is therefore 5200 ms at T1–T3 and
  5000 ms at T4, plus any decode wait. Every photograph gets the same 5 s of study at full opacity.
- **Why 5 s and not longer:** long enough to read a photograph and a short caption on a phone, short enough that a
  60-photo story stays watchable (~5 minutes). The visitor can pause at any time, and every manual step stops the show.
  A caption-length-dependent dwell was considered and rejected: it would make the rhythm unpredictable for a 2.2.2 control.

### 3.2 States and events (S3-016 implements; uses only the S3-011 controller API)
| State | Toggle (name / visible word) | Slide region `aria-live` | Timer |
|---|---|---|---|
| **stopped** (initial, after Pause, after a manual step, after end) | "Play slideshow" / Play ▶ | `polite` | none |
| **playing / dwelling** | "Pause slideshow" / Pause ❚❚ | `off` | 5000 ms dwell running |
| **playing / waiting for decode** | "Pause slideshow" / Pause ❚❚ | `off` | dwell done, waiting for n + 1 to decode; nothing moves, no spinner |

| # | Event | Transition and effect (all in the event's own task unless stated) | Status region (polite) |
|---|---|---|---|
| E1 | **Play pressed** (stopped, not at last item) | Set slide region `off`, toggle → Pause (`dur.ack`), start the 5000 ms dwell **from the press** (the current photo is shown first for a full interval) | "Slideshow playing" |
| E1b | **Play pressed at the last item** (`viewer.md` §3) | As E1, plus an immediate change to photograph 1 (V3/V4, limited by VL); the dwell starts when that change settles | "Slideshow playing" |
| E2 | Dwell ends | If n + 1 is decoded: `controller.next()` → **S2**. Else enter waiting; advance the moment it decodes. Decode error: advance anyway to the error item (it shows the alt text) | — |
| E3 | **Pause pressed** | Cancel the timer; `finish()` a running S2 fade (the visitor sees the incoming photo at rest at once); toggle → Play; slide region → `polite` (its text is already current; it is not re-written, so it is not re-announced) | "Slideshow paused" |
| E4 | **Manual step** (Prev/Next, arrow, swipe) while playing | **All in the step's own task, in this order (v2, DEF-01):** (1) cancel the timer; (2) write the status "Slideshow paused"; (3) toggle → Play; (4) set the slide region to `aria-live="polite"`; (5) **write the manual target's position into the slide region by replacing its text node** ("Photograph n of m: <alt>"), so it is announced even if the controller had already written the same text while the region was `off`; (6) the viewer runs the manual change (V3/V4, VL; it `finish()`es any running S2 fade first). The interval is not restarted (`viewer.md` §5; `motion-tokens.md` §4). Steps (1)–(5) happen **before** the controller writes the region, when the S3-011 controller offers the pre-change hook in §3.3 (preferred); with only the post-change fallback, they run inside the synchronous `onChange` callback, still in the same task | "Slideshow paused" (step 2, before the position text) |
| E5 | Zoom starts, or `visibilitychange` → hidden | Stop as E3. It **stays paused** when the tab returns; the visitor presses Play to resume | "Slideshow paused" |
| E6 | The change lands on a **film item** | When the change settles: stop as E3, then rewrite the slide region text (text node replaced) with "Film n of m: <title>" so the stop position is announced; the film is never autoplayed | "Slideshow paused at a film" (written first) |
| E7 | The change lands on the **last item** | When the change settles: stop; region → `polite` | "Slideshow ended" |
| E8 | Escape / Close | V2; timer cancelled; no announcement (the dialog is gone; focus returns to the tile) | — |
| E9 | Reduced motion turns on while playing | It keeps playing (it is visitor-started content, with a visible Pause); from the next change, slides cut instantly. A running fade is `finish()`ed | — |

### 3.3 What the slideshow needs from the S3-011 controller (v2; folded into Q1)
`gallery-viewer.ts` must not be edited by S3-016, so these are requirements on the S3-011 controller API (S3-011 AC lists
open, close, goTo, next, prev, current, total, onChange, onClose):

| Need | Preferred API (to add to S3-011) | Fallback with the current members | Why |
|---|---|---|---|
| Know that a change is manual **before** the region is written (E4) | `onBeforeChange(detail: { from, to, source: 'user' \| 'slideshow' })`, called synchronously in the request task before the counter and region are written; `next()` / `goTo()` accept `{ source: 'slideshow' }` | `onChange(detail)` must be called **synchronously** in the acceptance task. The slideshow records the index it expects before it calls `controller.next()`; any other `onChange` is manual. E4 then sets the region to polite and **replaces the text node** in that same callback | v1 switched the region to polite without rewriting it, so the manual position was never announced (DEF-01) |
| Know that n + 1 is decoded (E2) | `whenReady(index): Promise<void>` that resolves when the rendition the viewer will show is decoded (or rejects on error) | None reliable: S3-016 would have to duplicate rendition selection | S3-016 AC "advance waits for decode" |

Either way, the observable result is fixed and tested (§11 item 10): after a manual step while playing, the slide region
is `polite` and its text node was replaced after the `aria-live` change, in the same task as the step.

### 3.4 S2 Slideshow slide change (card)
| Row | Specification |
|---|---|
| Trigger | E2 (dwell end + decoded) or E1b |
| Token | `viewer.slide` 200 ms, `ease.fade`; `slideshow.interval` 5000 ms; VL |
| Properties | Identical to V3: `opacity` 0 → 1 on the incoming slide only. **No pan, no zoom, no Ken Burns, no progress bar** (`signature-spec.md` §8.2: no animated progress bar) |
| 390 timeline (T1–T3) | t = 0 Play pressed → status "Slideshow playing" written at 0 ms; 5000 dwell → t = 5000 change starts (counter at `dur.ack`, region text written but `off`) → 5200 settled → 10 200 next change … last item settles → "Slideshow ended" at that frame |
| ≥ 768 / ≥ 1024 | Same |
| Interruption | E3/E4/E5/E8/E9 above; a running fade is always `finish()`ed, never reversed |
| Reduced motion / T4 | **Instant cut, no pan, zoom or cross-fade**; dwell 5000 ms; still starts only on Play |
| Focus, announcement | Focus never moves (it stays on Pause, or wherever the visitor left it). Status announcements ≤ 100 ms after Play/Pause/step (same task). Per-slide announcements are off while playing (APG carousel), restored to polite on stop |
| Flash | One monotone transition per ≥ 5000 ms: method A 0, literal ≤ 1 per window |
| Budget | Slideshow code ≤ 3 KB gzip total in the lazy viewer chunk (S3-016 AC), of which motion logic ≈ 0.3 KB; it reuses V3's fade, so no extra layer. Prefetch of n + 1 only after n renders (S3-016 AC); the photo it fetches is then shown, so it is viewed content, not speculative motion transfer (ADR-0017 B) |

---

## 4. Film facade → player (P7, ADR-0009; `film.feature`, `story.media` film items, gallery video items)

General rules: the poster is a normal `<img>` (it may be the LCP); the `<video>` gets its source only on tap; **no
autoplay with sound, ever**; the film's own picture is owner content, not motion, and is outside the flash analysis
(owner responsibility, QUALITY §4). Motion here is limited to the facade swap, which is instant.

| ID | Moment | Trigger | Token | Properties / behaviour at 390 | Reduced motion / T4 | Focus, announcement | Flash | Budget |
|---|---|---|---|---|---|---|---|---|
| **F1** | Pill press | `pointerdown` / Enter / Space on the Play pill | `dur.instant` 80 ms | Pill background tone change only (`button.md` active). No scale, no ripple | Instant tone | Focus stays on the pill | Area far below 25 % of a field | CSS |
| **F2** | Loading | `click` on the pill | `dur.ack` | Source attached; pill label → "Loading film" (text swap, next frame), `aria-disabled="true"`; the disc glyph is **static** (no spinner, no rotation). The poster stays fully visible and untouched | Identical | Focus stays on the pill (still in the DOM); its new name is read on the next focus/virtual-cursor pass; no live region (avoids chatter) | None | ≈ 0.1 KB |
| **F3** | Poster → first frame | The first video frame is presentable: `requestVideoFrameCallback` first callback where supported, else `playing` | **none: instant** | In one frame: remove the poster facade and pill, reveal the `<video>` (already under the poster, `visibility` toggled), show our player controls (S3-012 chrome). **No poster fade**: a fade would sit over the first frames of the film (§0.3) | Identical | **Same task, conditional (v2, DEF-02):** read `document.activeElement` **before** removing the pill; if it is the pill or `body`/`null`, move focus to the player's Pause control after the swap (its name "Pause film" is announced by the focus move). If the visitor has moved focus elsewhere while the film loaded, focus is left there | One transition at most (poster ≠ frame), one per visitor tap | ≈ 0.2 KB in `film-player.ts` |
| **F4** | Pause, resume, ended, error | Player controls; `ended`; `error` | none | Instant state changes. `ended`: the last frame stays (no return-to-poster fade). Error: the poster stays with the S3-012 error text below it, never over it | Identical | Focus stays on the control used; error text in a polite region (S3-012) | None | 0 |
| **F5** | Captions on/off; controls visibility | Captions toggle; any input | none | Cue display is native. **Our controls never auto-hide on a timer and never fade**; if S2-014 places any control over the picture, it is shown or hidden instantly on input only. Native fullscreen UI is browser-owned and not specified | Identical | Toggle `aria-pressed` at `dur.ack` | None | 0 |
| **F6** | YouTube facade (beyond the Mux cap) | `click` on the pill over the YouTube thumbnail | **none: instant** | Insert the `youtube-nocookie.com` iframe **under** the thumbnail; on the iframe `load` event, remove the thumbnail and pill in one frame. No third-party request before the tap. **Assumption A-F6 (unverified; S3-012 QA verifies):** the embedded player's first painted state shows the same video thumbnail, so the swap is near luminance-neutral. S3-012 QA captures the swap frame by frame at 390 and 1440 and reports method A and the literal count. If the assumption fails, the result is still ≤ 2 transitions per tap (thumbnail → player chrome → video), which is within the bound for a single visitor action | Identical | **Same frame as the swap, conditional (v2, DEF-02):** if `document.activeElement` was the pill (or `body`/`null`), `iframe.focus()` so keyboard control passes to the player; otherwise focus stays where the visitor put it. Until the swap, focus stays on the pill | ≤ 1 transition per tap (≤ 2 if A-F6 fails) | ≈ 0.1 KB |
| **F7** | Interplay with reveals and drift | F2 starts | `commitStyles()` + `cancel()` | A pending R2/R3 reveal on that section is finalised; if the print has `drift.depth`, its scroll-driven animation is frozen at its current offset (no snap to 0) for the rest of the page view, so the playing film never moves against its label | n/a (no drift at T4) | — | None | ≈ 0.1 KB |

- **Desktop (≥ 1024):** identical; hover adds the pill's hover tint only (`button.md`), never a change on the poster.
- **Viewer film item:** F1–F6 inside the viewer photo area; stepping away pauses the video (V7). **v3 (CR-1), position
  only:** in the viewer, "the pill" in F1–F6 is the pill in the nav-row centre slot (§2.1), and in F3 / F6 "remove the
  poster facade (or thumbnail) and pill" removes the facade from the photo area and the pill from the slot in the same
  one frame; "the pill over the YouTube thumbnail" (F6) reads "the slot pill" there. Every F1–F6 timing, easing, state,
  focus move and announcement is unchanged. The table above still describes page-wall posters as written.

---

## 5. Ceremony chapter bar (UD-004 F1, P20)

Site-wide rule this relies on: **no CSS `scroll-behavior: smooth` anywhere** on the site, so `behavior: 'auto'` always
means an instant jump, and native fragment links without JS are instant (JS off = Tier 4 by construction).

**C1 Chip jump**
| Row | Specification |
|---|---|
| Trigger | `click` on a chip `<a href="#chapter-<anchor>">` (tap, or Enter on the focused chip) |
| Token | none (native scrolling, `motion-tokens.md` §7 row "Chapter chip jump") |
| Behaviour, in one task | 1) `preventDefault()`; 2) finalise reveals per §1.4 F2; 3) `history.pushState(null, '', '#chapter-<anchor>')` (a Back entry, like the no-JS link); 4) mark that chip active (C2) and start suppression (C4); 5) `heading.focus({ preventScroll: true })`; 6) `heading.scrollIntoView({ block: 'start', behavior })` with `behavior = mode() === 'still' ? 'auto' : 'smooth'`. The heading's `scroll-margin-top` (126 / 142) puts it below the header and bar (WCAG 2.4.11) |
| 390 | Header 56 + bar 54 + 16: the heading lands at y = 126. Native smooth-scroll duration and curve are the browser's, scaled to distance |
| ≥ 1024 | Bar at y 72–126, heading lands at y = 142 |
| Interruption | Any visitor scroll input (touch, wheel, keys, scrollbar) cancels a native smooth scroll: native behaviour, never fought. A second chip mid-scroll re-runs C1; the new `scrollIntoView` replaces the old one. Back/Forward: the browser restores the position instantly (no animation added on `popstate`) |
| Reduced motion / T4 | **Instant jump** (`behavior: 'auto'`); the same focus move. `mode()` is read at click time, so a live OS change applies to the next jump; a change to reduce during a smooth jump re-issues the same `scrollIntoView` with `'auto'` (lands at once) |
| Focus, announcement | Focus on the chapter heading at **0 ms** (before the scroll); the focus move announces it (no live region, `chapter-bar.md` §7). During a smooth scroll the focused heading is briefly off-screen; it is unobscured when the scroll ends |
| Flash | Native scrolling of content by the visitor's request; no motion-created luminance event |
| Budget | Part of the chip-bar script (≤ 2 KB gzip, initial route, S3-015 AC); motion logic ≈ 0.15 KB |

**C2 Active-chip update**
| Row | Specification |
|---|---|
| Trigger | **v3 (OQ-6, adopted): an activation band from the viewport top to the activation line.** IntersectionObserver on the ≤ 12 chapter headings with root = viewport; the **activation line** is at y = `layout.scrollPadding.chapters.base` (126) below 1024 and `.lg` (142) from 1024; `rootMargin: 0px 0px -(innerHeight − y − 1)px 0px`, so the band is the strip from the viewport top to the line (the bottom inset is v2's; only the top inset changes, from −y to 0). Rebuilt on resize and at the 1024 breakpoint. Plus the end sentinel (Rule, end case). In the callback, read the ≤ 12 heading rects (reads only) |
| Backstop (v3, OQ-6) | **One-shot `scrollend` recompute:** one passive `scrollend` listener on `window`, registered only where `'onscrollend' in window`. Each `scrollend` (one event when a scroll settles, never per frame) reads the ≤ 12 heading rects once and applies the Rule. It shares one handler with C4 (c): if suppression is active it ends it, then C2 is computed **once**. **No per-frame scroll listener:** no `scroll` handler and no rAF loop. Where `scrollend` is missing (older WebKit; caniuse lists Safari support from 26.2), the band and the end sentinel still cover the End key, chip jumps and ordinary scrolling, but **not** the one-frame jumps of either direction listed under Why (Residual, both directions; v3.1). Where `scrollend` exists, the recompute runs after every settled scroll whatever its direction, so it corrects the downward and the upward case alike (Home, PageUp, an upward fling or drag included) |
| Why (v3; v3.1 both directions) | v2's band was 1 px tall at the line. A heading that crossed the line between two rendered frames (a fling, PageDown / End / Home, a scrollbar drag) never intersected it, so no callback fired and the chip stayed stale. With the band, a heading moving up past the line **enters** the band, and one moving down past it **leaves** the band, so a callback fires whenever the heading is inside the band on one side of the frame. **Residual, both directions (v3.1, DEF-S2-023-01):** a heading that crosses the **whole** band within one frame (a travel of more than y plus its own height between two frames) never touches it, so it alone fires no callback. (a) **Downward scroll:** the heading goes from below the line to fully above the viewport top (End, PageDown, a downward fling, a scrollbar drag). (b) **Upward scroll:** the heading goes from fully above the viewport top to below the line (Home, PageUp, an upward fling, a scrollbar drag). A callback still fires in that frame if another observed target changes state (a heading that was inside the band leaves it, or the end sentinel enters or leaves the viewport), and every callback reads all heading rects and applies the Rule. Otherwise the **`scrollend` backstop** applies the Rule when the scroll settles, in both directions; it is the rule that activates the correct chip after an upward one-frame jump. Example: mid-chapter 5 (its heading above the viewport top), Home: no heading enters or leaves the band, so there is no IO callback; `scrollend` then applies the Rule, and no chip is current (none above the first chapter), or chapter 1's chip if its heading top is ≤ the line at the page top. **Home is therefore not fixed by the band:** it is fixed by `scrollend` where supported, and the band fixes it only when the active chapter's heading starts inside the band. The End key is covered without `scrollend` by the end sentinel (Rule, end case). Without `scrollend` (Safari before 26.2), the residual in either direction is a stale underline and a stale `aria-current` on the last active chip until the next band or sentinel callback (after Home, until chapter 1's heading reaches the line on the visitor's next downward scroll); if the visitor does not scroll, it stays. That is visual and state only: focus, scroll position and content are unaffected. Closing it without `scrollend` would need a new listener, which this text-only patch does not add (§17, open question) |
| Rule | Active chapter = the chapter of the **last heading whose top ≤ the line**; none above the first chapter. End case: when the story body's end sentinel is in the viewport and the last chapter's heading is visible (it can never reach the line on a short final chapter), the last chapter is active. **Unchanged in v3** |
| Token | `dur.ack`: `aria-current="true"` and the 2 px underline move **instantly**. No sliding indicator (that would be a new animation; not requested) |
| Reduced motion / T4 | Identical (instant). JS off: no active chip (`chapter-bar.md` no-JS variant) |
| Focus, announcement | No focus change, no live region |
| Flash | Underline area is far below 25 % of a field |
| Budget | In the chip-bar script; ≤ 12 rect reads per IO callback and per `scrollend` (< 0.1 ms each; v3 adds one listener and no per-frame work) |

**C3 Active chip scrolled into view inside the bar (never the page)**
| Row | Specification |
|---|---|
| Trigger | The active chip changes (C2) and it is not fully inside the scroller's padding box |
| Rule | `scroller.scrollTo({ left, behavior })` on the inner `<ul>` only, with left = chip centre − scroller width / 2, clamped to [0, scrollWidth − clientWidth], so both neighbours peek (the overflow cue). **Never `scrollIntoView`** (it would scroll ancestors, including the page) and never `focus()` |
| Behaviour | `behavior = mode() === 'still' ? 'auto' : 'smooth'` |
| Suspension | No auto-scroll while (a) the visitor has an active pointer on the bar, or (b) focus is inside the bar (the focused chip must stay visible, SC 2.4.11; native focus scrolling handles it). It resumes on the next C2 change after both end |
| 390 | The typical case: 6 chapters, chips 70–240 px wide, the bar scrolls |
| ≥ 1024 | Usually the **fits** variant: chips never overflow, so C3 never runs |
| Interruption | A newer C3 replaces a running smooth bar scroll; the visitor's own swipe on the bar cancels it (native) |
| Proof the page does not move | `scrollTo` on an element with `overflow-x: auto` changes only that element's `scrollLeft`; QA asserts `window.scrollY` unchanged across a C3 (S3-015 AC) |
| Budget | ≈ 0.1 KB |

**C4 Suppression during a jump** (prevents the underline and the bar from flickering through every chapter the smooth
scroll passes): after C1 marks its chip, C2 results are ignored until the first of (a) the target heading crosses the
activation line, (b) visitor input (`pointerdown`, `wheel`, `keydown` other than the activating Enter, `touchstart`),
(c) `scrollend` where supported (a one-shot completion event, not a per-frame scroll listener), (d) the end sentinel
enters the viewport. Then C2 is recomputed once. No time-out constant is needed. (v3: with the OQ-6 band, (a) is a band
callback in which the target heading's rect top ≤ the line, whichever direction it came from; (c) is the same
`scrollend` handler as the C2 backstop, so a settle recomputes once.)

**C5 Load with `#chapter-…`:** the browser's native fragment scroll is instant; no smooth scroll is ever started on load.
Reveals in or above the viewport are final (§1.1 A3); C2 computes the active chip on its first IO callback; focus is not
moved by script (the browser's fragment rules apply).

---

## 6. Route transitions on S3 pages

**N1** (reference; approved in `motion-tokens.md` §5/§7 and built in the S2 shell): cross-document
`@view-transition { navigation: auto; }` inside `@media (prefers-reduced-motion: no-preference)`, root cross-fade
`dur.view` 200 ms `ease.fade`, header persistent (`view-transition-name: header`, not animated); skipped under
`data-motion="reduce"` (site switch) via the `pageswap`/`pagereveal` events; the browser skips it on a new navigation.
- Applies to Work → collection → project → next project, and to Films. **No shared-element morph** of a card cover into
  the project hero: it would fly a photograph and needs a new variant (not requested, §12).
- Flash: one monotone transition per navigation. Budget: 0 KB (CSS).

## 7. Microinteractions on S3 components
| ID | Element | T1–T3 | T4 / reduced motion |
|---|---|---|---|
| M1 | Buttons, Play pill, viewer controls, "Load more", "Show more photographs" | Background tone 80 ms (`dur.instant`); no scale or bounce | Instant |
| M2 | Gallery tile hover / active outline (`gallery-tile.md`) | **Instant** (outline is paint; it is never transitioned) | Instant |
| M3 | Project card hover (underline weight, title underline) | Instant | Instant |
| M4 | Chip pressed / hover colour | Instant (within one frame, inside the 80 ms bound) | Instant |
| M5 | Play/Pause toggle glyph and word | Swap at `dur.ack`; no morph between ▶ and ❚❚ | Same |
| M6 | Prev/Next `aria-disabled` at the ends | Instant | Same |
| M7 | Focus ring | Never animated | Never animated |

---

## 8. Reduced motion and Tier 4

### 8.1 Equivalence matrix (R-030: every transition has an opacity-only or "none" equivalent)
| ID | T1/T2 | T3 | T4 / reduced motion |
|---|---|---|---|
| R1 `reveal.stagger` | opacity + 12 px rise, 60 ms step, ≤ 6 | opacity only, 40 ms step, ≤ 4 | **none** (visible from first paint) |
| R2 `reveal.fade` | opacity 360 ms | same | **none** |
| R3 `reveal.exposure` | photo 600 ms, label +120 ms | photo + label 360 ms | **none** |
| R4 `drift.depth` | ±8 / ±16 px scroll-linked | none | **none** |
| V1 open | opacity 240 ms | same | **none** (instant) |
| V2 close | instant | instant | instant |
| V3 / S2 change | opacity 200 ms (incoming only) | same | **instant cut** |
| V4 cold change | LQIP 200 ms + sharpen 150 ms | same | **instant cuts** via `dominant_color` plate |
| V5 zoom / V6 swipe | direct manipulation | same | same (not motion) |
| F1–F7 film | instant swaps; 80 ms press tone | same | instant |
| C1 chip jump | native smooth scroll | native smooth scroll | **instant jump** |
| C2 / C3 chips | instant / smooth bar scroll | same | instant / instant |
| N1 route | 200 ms root cross-fade | same | **none** |
| M1 press | 80 ms tone | same | instant |

### 8.2 A live change to reduce mid-flight (OS setting, site switch, Save-Data)
In the same frame: `finish()` every running viewer fade; finalise every pending reveal and disconnect the reveal
controller; re-issue a running chip jump with `behavior: 'auto'`; a playing slideshow keeps playing with instant cuts
(E9). Nothing reverses; no content is hidden at any point.

### 8.3 Tier 4 is designed, not degraded
The portfolio Tier 4 is the D1 exhibition at rest: every print hung, every label printed, every tile visible from first
paint, a viewer that opens like a light switched on in a dark room and cuts between photographs with the same calm,
chapters that jump at once to a heading that is ready. Because no reveal exists at T4, the page's T4 and T1 rest states
are **pixel-identical** (QA can diff them per section at 390 and 1440).

---

## 9. Flash safety

### 9.1 Per-transition statements (ADR-0017 Amendment 1 part G)
| ID | Transitions per field position | Method A bound (≤ 2 required) | Literal (≤ 3 required) | Mechanism |
|---|---|---|---|---|
| R1 | One increase run + one decrease run per field per sequence (≤ 2 runs per sign if the marked area dips below 25 % mid-run), at any width | ≤ 1 nominal, ≤ 2 worst case | ≤ 3 (analytic) | Monotone one-way fades; every pair of fades in a sequence overlaps in time (max offset 300 ms < 360 ms); §1.3 R1 |
| R2, R3 | 1, once | 0 | ≤ 1 | Monotone, never reversed |
| R4 | 0 (content moved by the visitor's scroll) | 0 | 0 | — |
| V1 + V2 + V3 + V4 | ≤ 3 per 1000 ms with VL | ≤ 1 (≤ 2 counting every sliding pair) | ≤ 3 | Per-pixel monotone incoming layer (§2.1) + VL (§0.5) at every tier |
| S2 | 1 per ≥ 5000 ms | 0 | ≤ 1 | Interval |
| F3, F6 | ≤ 1 per visitor tap (F6: ≤ 2 if assumption A-F6 fails) | 0 (≤ 1 if A-F6 fails) | ≤ 1 (≤ 2) | Instant swap, user-initiated; A-F6 verified by S3-012 QA |
| C1–C3, M1–M7 | 0 (native scroll; areas < 25 % of a field) | 0 | 0 | — |
| N1 | 1 per navigation | 0 | ≤ 1 | Monotone root cross-fade |

### 9.2 QA patterns for S3-011 / S3-016 / S3-010 (method A, literal and method C reported for each; 390 × 844 and 1440 × 900; T1, T3, T4)
| Pattern | What | Pass |
|---|---|---|
| **P-flick** | Viewer: → at 6/s for 5 s, alternating a near-black and a near-white photograph (`?wrap=1`-style test gallery so every press can change) | method A ≤ 2, literal ≤ 3; the VL log shows ≤ 3 viewer events whose [start, completion] intersects any (t − 1000, t] |
| **P-alt** | ← / → alternating at 334, 400 and 500 ms intervals | same |
| **P-toggle** | Enter on a tile / Escape, alternating at 4/s for 5 s | same; opens deferred by VL are logged with their delay |
| **P-cold** | P-flick under Slow 4G with an empty cache (LQIP + sharpen path) | same; zero blank frames (no frame shows the ink plate without LQIP at T1–T3) |
| **P-show** | Slideshow over 20 items | ≤ 1 transition per 5 s; dwell between settle and next start = 5000 ± 1 frame (fake clock) |
| **P-grid** | A 24-tile `gallery.grid` on `surface.ink` with alternating darkest/brightest tiles, **at 390 × 844 (3 columns) and at 1440 × 900 (7 columns)**: (a) scroll one row and stop; (b) a fast scroll that brings 3 rows into view in one IO callback, then stop; T1 and T3 | method A ≤ 2, literal ≤ 3 at both widths |
| **P-yt** (S3-012) | YouTube facade swap captured frame by frame at 390 and 1440 (assumption A-F6) | report method A and literal; ≤ 2 transitions per tap |

---

## 10. Budget impact (all figures are planning estimates, not measurements; S3 builds measure)

### 10.1 JS (gzip)
| Code | Where it ships | Motion part | Feature total (owner of the budget) |
|---|---|---|---|
| Stage B hook (pages without an Easel only; §0.2) | The page's deferred module, **initial route** | ≤ 0.1 KB | counted in the 60 KB |
| `motion-lite`: B1–B3 tier write, `ub:tier`, reveal controller (arming, IO, finalise, T3 switch) | **Lazy**, imported by the Stage B hook (on Easel pages, by the shell's Stage B); never when `data-motion="reduce"` or `data-tier="4"` | ≤ 0.8 KB (reveal part ≤ 0.6) | — |
| Viewer fades, VL (`allowStart` reused from `tiers.md` §7.1; §0.5 pseudo-code), guard (§2.6), caption-reservation measure, X1 pending state | Lazy viewer chunk (S3-011) | ≤ 0.9 KB | S3-011's lazy chunk (outside the 60 KB) |
| Slideshow | Lazy viewer chunk | ≈ 0.3 KB | ≤ 3 KB (S3-016 AC) |
| Film facade swap, F7 freeze | `film-player.ts` (on tap) | ≈ 0.3 KB | S3-012 |
| Chip jump, C2–C4 | Chip-bar script, **initial route** | ≈ 0.35 KB | ≤ 2 KB (S3-015 AC), counted in the 60 KB |
| CSS for R1–R4, N1, M1 | Route CSS | ≈ 0.5 KB | inside 30 KB CSS |
| **Initial-route JS added by motion on S3 routes** | Page without an Easel: head bootstrap ≤ 0.8 KB + Stage B hook ≤ 0.1 KB = **≤ 0.9 KB**. Page with an Easel: bootstrap 0.8 + Easel shell 1.0 (which hosts Stage B) + 0 new = **≤ 1.8 KB** | ≤ 0.1 KB new | ADR-0017 part C ≤ 1.8 KB ✓ on both kinds of page (the reveal controller and the tier logic are lazy precisely for this) |
| Library JS | — | **0 KB** | ✓ (task performance line) |

### 10.2 Frames, CPU, long tasks
- Every animation in this file runs on the compositor (`opacity`, `transform`, `translate`, scroll-driven `translate`).
  **0 rAF loops**, **0 frames at rest**, no JS per frame. Main-thread work per transition start ≤ 1 ms (WAAPI set-up,
  class toggles), target ≤ 3 ms at 4× CPU. Motion code creates **0 long tasks > 50 ms** (target) and **0 > 200 ms** (hard,
  ADR-0017 part A).
- Frame-time budget: the MOTION §3 rows apply (T1/T2 ≤ 16.7 ms, T3 ≤ 20 ms); with compositor-only work the expected
  main-thread contribution is ~0. Not measured here.

### 10.3 Memory (estimates; decoded 4 B/px; MB = 10⁶ B)
| Transient layer | 390 × 844, DPR 2.75 | 1440 × 900, DPR 2 | Duration | T1 128 / T2 64 / T3 16 MB |
|---|---|---|---|---|
| V1 open (viewport) | 9.96 MB (DPR 3: 11.85) | 20.7 MB | 240 ms | ✓ / ✓ / ✓ at 390; desktop T3 → guard (§2.6) |
| V3/V4/S2 change (photo area ~390 × 690) | 8.1 MB | ~1000 × 720 → 11.5 MB | 200 (+150) ms | ✓ / ✓ / ✓ (desktop at DPR 2: ✓ under 16) |
| R1 ≤ 6 tiles | ≤ 2.8 MB | ≤ 6 × (200 × 250) → 4.8 MB | ≤ 660 ms | ✓ |
| R3 inset print picture | 4.6 MB | ~8 MB | 600 ms | ✓ |
| R4 drift (per print in view) | 4.9 MB | ~9 MB | while in view | T1/T2 only ✓ |
- **Readings:** this table is reading M (motion-caused transient layers). Reading I, which adds the current and next
  decoded photos, is tabulated in §2.5 (21.7–25.9 MB for V1 at 390 at T3). Which one binds the viewer is PN-1 (planner).
- **Fades never overlap inside the viewer** (V1 is `finish()`ed before a change), so the viewer's motion peak is one
  layer, not two. Viewer decoded images: ≤ 2 retained (shown + one), 11.7 MB at 390 (4:5) / 14.0 MB worst (2:3); they are
  content present at T4 too (S3-011, ADR-0014), reported alongside, not counted as motion-caused.
- With the optional Easel on a project page: Easel drawing buffer (T1 mobile 6.0 MB, `budgets.md` §3) + V1 10 MB = 16 MB
  ≤ 128 ✓; T2 3.4 + 10 ≤ 64 ✓; T3 Easel layers exist only during an Easel transition, which cannot run while the modal
  viewer is open (inert background), so the T3 peak stays one viewer layer ≤ 11.85 MB ✓.

### 10.4 Transfer
- Motion fetches **0 bytes** of textures or images on S3 surfaces (ADR-0017 part B strict reading: 0 KB). The viewer's
  n ± 1 prefetch and the slideshow's n + 1 fetch are content behaviour at every tier (S3-011/S3-016 ACs), governed by
  ADR-0014's image rows. Films: 0 video bytes before a tap (F2; C-0009-4).

---

## 11. Test hooks for builders (what QA will assert)
1. `getAnimations()` on the dialog and slides: only `opacity` keyframes; durations 240 / 200 / 150 ms; easing string
   equals the `ease.fade` token; none under `prefers-reduced-motion: reduce` (Playwright `reducedMotion: 'reduce'`).
2. Focus: `document.activeElement` is Close in the same task as the tile click (assert immediately after `click()` with
   a fake clock frozen); the tile after Escape; the chapter heading after a chip click, before any timer advance.
3. Region text: slide region text equals "Photograph n of m: <alt>" ≤ 100 ms after the step (fake clock), including
   while VL defers the pixels; `aria-live` is `off` while playing, `polite` after E3–E7.
4. VL: a step log (`__ubPerf.viewer.vl`, non-production) with timestamps; the L1–L7 cases of `tiers.md` §7.1 run against
   the reused `allowStart`.
5. Slideshow fake-clock cases: nothing changes for 15 s after open (S3-016); dwell = 5000 ms after settle; Pause stops
   within the same task; a manual step stops it and does not restart the interval.
6. Chip bar: `window.scrollY` unchanged by C3; smooth versus instant by computed `behavior` under both media settings;
   no `scroll` event listener registered by motion code (listener audit). v3: the audit also expects **exactly one**
   passive `scrollend` listener where `'onscrollend' in window` (the C2 backstop, shared with C4), and none elsewhere.
7. Reveals: no element in or above the viewport at arming ever has `opacity < 1`; no hidden state exists before
   `data-reveal="armed"`; finalisation on `focusin`.
8. Film: no `transition` or animation on the poster. Focus lands on the player Pause control in the F3 frame **when it
   was on the pill**; if the visitor moved focus elsewhere during loading (test: Tab away before the first frame), focus
   is left there. The same pair of cases applies to F6 (`iframe.focus()` only from the pill).
9. **X1, the declared AC3 exception (DEF-02):** open, Escape, re-open within 1000 ms (fake clock). Assert:
   - at the re-open trigger: the tile has `data-pending` and its pressed outline, the gallery `<ul>` has
     `aria-busy="true"`, the dialog is not open, and focus is on the tile;
   - at `nextAllowed`: the dialog opens with focus on Close, both states are cleared in the same task, and the delay is
     < 1000 ms;
   - variant: Tab away during the wait, and the open is dropped and both states clear.
10. **E4 announcement (DEF-01):** while playing, press → (and, separately, swipe). Assert in the same task:
    - the status text is "Slideshow paused";
    - the slide region has `aria-live="polite"`;
    - a MutationObserver on the slide region records the replacement of its text node (`childList`) **after** the
      `aria-live` attribute mutation, with the manual target's text.

    Run it with both controller variants of §3.3 (pre-change hook; synchronous `onChange` fallback). For E6, make the same
    assertion with "Film n of m: <title>".
11. **VL order (DEF-05):** unit cases V-L1 to V-L5 (§0.5) run on the production limiter. They include V-L1's third
    request deferred to exactly 1010 ms, and the negative case V-L3 (check-then-finish must not be the implementation).
12. **Tier contract (DEF-03):** `data-tier` values and `ub:tier` dispatch follow the §0.2 table. With
    `Element.prototype.animate` deleted (A5), and separately with `sessionStorage['ub.motion.cap'] = '4'` (A4), `mode()`
    is `'still'`, no WAAPI call is made, and the viewer cuts instantly. On a page without an Easel, `motion-lite` is
    fetched once after `load` + idle, and never under reduce.
13. **Guard cadence (§2.6):** the guard runs once at open and once per `resize` / `orientationchange`, never per step
    (spy count). A 1440 × 900 DPR 2 viewport with `data-tier="3"` runs the whole instance with instant cuts.
14. **Caption reservation (§2.1):** stepping through items with 1-line and 7-line captions leaves the photo area's
    `getBoundingClientRect()` unchanged (± 0 px) at 390 and 1440.
15. **Viewer film pill position (v3, CR-1):** on a film item at 320 × 568, 390 × 844, 844 × 390 and 1440 × 900:
    - the pill's box lies inside the nav row and does **not** intersect the photo area's box (0 px² overlap); no element
      other than the poster / video has a box intersecting the photo area while the film item is shown;
    - the pill is ≥ 44 px tall and its horizontal gap to Prev and to Next is ≥ 8 px wherever they share the row;
    - Tab from Close runs More (when shown) > Prev > film pill > Next, and Shift+Tab reverses it (CR-7);
    - stepping onto the film item writes the slot in the frame the incoming slide is attached, with no animation on the
      pill (`getAnimations()` on the pill is empty during the V3 fade); a pill press during the fade `finish()`es it;
    - F2/F3/F6 cases of item 8 pass unchanged with the pill in the slot (focus to Pause from the pill; left elsewhere
      if moved).
16. **C2 band and backstop (v3, OQ-6)** at 390 × 844 and 1440 × 900, on a story with ≥ 6 chapters:
    - **End key:** from chapter 1, press End; after the scroll settles, the last chapter's chip has
      `aria-current="true"` (end case), with and without `scrollend` support (simulate its absence by deleting
      `window.onscrollend` before the chip script loads);
    - **Fling:** one programmatic instant scroll (`scrollTo({top, behavior: 'instant'})`) that moves a heading from below
      the line to fully above the viewport top in one frame (the old miss case), and at 390 a touch fling (CDP synthesized
      scroll gesture); after `scrollend` the active chip equals the Rule computed from the heading rects;
    - **Band alone:** an instant scroll that carries a heading from below the line to inside the band (between the
      viewport top and the line) updates the chip on the IO callback, with `scrollend` disabled;
    - **Upward jump (v3.1, DEF-S2-023-01), at 390 × 844 and at 1440 × 900, each with and without `scrollend` support**
      (absence simulated as above). Fixture: chapter 1's heading top is below the line at `scrollY` 0. Start mid-chapter 5:
      chapter 5's chip is current, its heading is fully above the viewport top and the end sentinel is out of view.
      (i) **Instant scroll:** one `scrollTo({top: 0, behavior: 'instant'})`, which carries chapter 5's heading from above
      the viewport top to below the line in one frame. With `scrollend`: after it fires, **no chip** has `aria-current`
      and no underline shows (Rule: none above the first chapter). Without `scrollend`: chapter 5's chip still has
      `aria-current="true"` after the settle (the declared residual, asserted so that any change is visible), and focus
      and `scrollY` are not moved by chip code; then an instant scroll that carries chapter 1's heading from below the
      line into the band makes **chapter 1's** chip current on the IO callback. (ii) **Home key** from the same start:
      with `scrollend`, after it fires, **no chip** is current; without `scrollend`, the result is recorded, not gated
      (whether a browser's key scroll crosses the band in one frame is browser-dependent; (i) is the gated one-frame case);
    - the listener audit of item 6 holds (no `scroll` listener, no rAF loop).

---

## 12. Registry check, change requests and cross-lane findings

### 12.1 Registry change requests: **none**
Every section motion used here is in the ADR-0017 part F lists (`variants.md` §3). Every duration and easing is a
published token (§0.1). Ideas considered and **not used** (each would need a registry or token change request first; none
is requested now): a card-cover → hero shared-element morph; a sliding chip underline; drag-follow swipe; a viewer exit
fade; a Ken Burns slideshow; a poster → film cross-fade.

### 12.2 Doc-alignment requests and the reviewer's rulings (REV-S2-015-01)
None of these files is edited by this task. Each row is the resulting edit for its owner.

| ID | Ruling | File (owner) | Resulting edit requested |
|---|---|---|---|
| DA-1 | **`viewer.md` wins** | `signature-spec.md` §8.2 slideshow row (motion-designer; under review at `0c3584f`) | Replace "44 × 44 … in the viewer's bottom bar" with "96 × 44, first in the viewer's top toolbar (`viewer.md` §1)", in the S2-018 correction cycle or in v4. This spec already follows `viewer.md` |
| DA-2 | **`portfolio.md` §0.4 wins** | `motion-tokens.md` §7 row "Live-region announcements" (motion-designer, next tokens version) | Add: "For the viewer, the settled state is the accepted logical position; it is announced ≤ 100 ms after the request even if the pixels are deferred (fade, decode or VL). Intermediate pixels are never announced (S2-015 §0.4)." Depends on DEF-01, fixed in §3.2 E4 / §3.3 |
| DA-3 | **`motion-tokens.md` wins (150 ms)** | `viewer.md` §3 "loading" row (ui-ux-designer, next ds delta) | Replace "then the 200 ms cross-fade" with "a 200 ms step to the LQIP (`viewer.slide`), then a 150 ms sharpen to the photo (`dur.quick.caption`) when decoded; instant cuts via `dominant_color` at T4" |
| DA-4 | **`portfolio.md` wins** | `motion-tokens.md` §7 "Viewer slide" row ("programmatic changes only") and the §3 `flash.window.*` description; `viewer.md` §9 "Programmatic slide changes" | Replace "programmatic changes only" / "Programmatic slide changes" with "every rendered viewer change (manual and slideshow) plus the viewer open, with close recorded, at every tier (S2-015 §0.5)". Add to the `flash.window.*` description: "For the viewer, entries are completion times (stricter than starts for fades)". Values unchanged |
| DA-5 | (new, DEF-03) | `tiers.md` §2 (motion-designer, next tiers version) | Add the §0.2 read contract: `data-tier` ∈ {`pending`, `4`, `3`, `2`, `1`} with its writers, the `ub:tier` event, Stage A writing `4` for A4 cap 4 and for A5, and the Stage B host on pages without an Easel (the ≤ 0.1 KB hook + lazy `motion-lite`) |
| DA-6 | (new, DEF-06; the reviewer's recommendation) | `viewer.md` §4 Layout (ui-ux-designer, coordinated with S2-014) | Add the fixed caption reservation of §2.1: the photo area keeps one height per viewer instance (the tallest caption of the gallery, capped at ~7 lines, or the 2-line + "More" height below 400 px viewport height), recomputed only on resize or orientation change |
| PN-1 | (new, DEF-04; **planner decision, needed before S3-011**) | `planning/DECISIONS.md` ADR-0017 part A (product-planner) | A dated note choosing the texture-memory reading for viewer transitions. **Proposal: reading M** (motion-caused transient layer only; decoded photos are content present at T4, governed by ADR-0014 and the ≤ 2 retained bound). Alternative: reading I (all-inclusive), which makes every T3 phone viewer instant (§2.5). The §2.6 guard formula follows whichever is recorded |

### 12.3 Cross-lane finding (for the orchestrator; affects S3 because these sections appear on Work and project pages)
| ID | File | Finding |
|---|---|---|
| **CL-1** (confirmed and widened in REV-S2-015-01) | `design/ui/sections/collections.strip.md` §3, `featured.work.md` §3 and **`teaser.link.md`** (S2-019 lane, ui-home-v1.1) | They list motion `none`, `reveal.fade` (collections.strip); `none`, **`reveal.rise`**, `reveal.fade` (featured.work); and also `reveal.rise` (teaser.link). The ADR-0017 part F / `variants.md` §3 lists are `collections.strip`: `none`, `reveal.stagger`; `featured.work`: `none`, `reveal.stagger`, `reveal.exposure`; `teaser.link`: `none`, `reveal.fade`, `reveal.exposure`. `reveal.rise` does not exist, and an unknown value fails the closed enum. This spec follows the registry. The fix is a wording change for the S2-019 owner, not a registry change |
| CL-2 | `chapter-bar.md` ds-v1.1 (bar 54 px) vs S2-014 / S3-015 AC "height ≤ 48 px at 390" | Not a motion issue; noted because C2's activation line reads `layout.scrollPadding.chapters.*`, so motion follows whichever value is resolved |

### 12.4 v3 follow-through for other owners (none of these files is edited by S2-023)
| ID | File (owner, task) | Resulting edit requested |
|---|---|---|
| DA-7 (CR-1) | `design/design-system/components/viewer.md` §2 film item and §5 Tab row (ui-ux-designer, **S2-024**, PD-019 / PD-020) | Replace "centred on the **poster**" and the scope note with "in the nav-row centre slot between Prev and Next, never on the poster (`portfolio.md` v3 §2.1, V7)"; Tab row as CR-7 |
| DA-8 (CR-1) | page `design/ui/pages/project/viewer.md` §1 / §4 / §8 "pending CR-1; fallback poster centre" marker (S2-014 while open, then S2-024) | Remove the marker once this v3 is approved; keep the fallback sentence until then |
| DA-9 | `design/design-system/tools/check-tokens.mjs` `MOTION_COMMIT` and the maxStarts `$description` (S2-024) | Move the baseline to S2-023's approved artifact_version; republish the motion-tokens v4.1 maxStarts description verbatim (value stays 2) |

---

## 13. Open questions
| # | For | Question | Default if unanswered |
|---|---|---|---|
| Q1 | planner / S3-011 (**v2: now includes DEF-01**) | Add to the S3-011 controller AC: (a) `onBeforeChange({from, to, source: 'user' \| 'slideshow'})`, called synchronously before the counter and region are written, with `next()`/`goTo()` accepting `{source}`, **or at minimum** a guarantee that `onChange` fires synchronously in the acceptance task; and (b) `whenReady(index): Promise<void>` for decode readiness (§3.3) | (a) Without the hook, S3-016 uses the synchronous-`onChange` fallback (§3.2 E4), which still meets §11 item 10 if `onChange` is synchronous. (b) Without it, S3-016 cannot meet "waits for decode" without duplicating rendition selection |
| Q2 | ui-ux-designer (S2-014) | **No longer an open choice:** the fixed caption reservation is adopted (§2.1, DA-6). What remains is coordinating the layout wording and the "More" behaviour | Until DA-6 lands, the §2.1 interim bound applies (one transition per field per change; an aesthetic edge only) |
| Q3 | — | **Resolved by REV-S2-015-01:** the guard stays ON, evaluated once per viewer instance at open and again only on resize or orientation change; 16 MB before Stage B; S3-011 measures layer memory (§2.6) | — |
| Q4 | orchestrator → S2-018 review | Observation, not a finding on this task: the Easel's Tier 4 rule (swaps ≥ 250 ms apart, `signature-spec.md` §5.2) allows 4 swaps per 1000 ms; part G rule 2 names a T4 swap as a concurrent opposite change, which the **literal** count scores as a pair, so P-burst at T4 could reach literal 4 (> 3). The reviewer found it plausible and routed it to REV-S2-018. This spec avoids the case in the viewer by using the 2-per-window limiter at T4 too | **Resolved (historical note, v3):** signature-spec v4 at `a6ae2b2` (DEF-S2-018-03, REV-S2-018-02) spaces T4 swaps by `t4.swap.minSpacingMs`, so ≤ 3 swaps start per window |
| Q5 | S3-011 builder | First open on a cold cache: the 0 ms focus rule assumes the lazy viewer chunk is loaded. Prefetch it when the first `gallery.grid` comes within one viewport, or on `pointerdown` intent at the latest; otherwise first-open focus waits on the network under Slow 4G | Prefetch on proximity (all tiers; the viewer is content access) |
| Q6 | product-planner | PN-1 (§12.2): record the texture-memory reading for viewer transitions before S3-011 | Proposal M is used in this spec; flagged, not decided |

---

## 14. Traceability: S2-015 acceptance criteria → sections
| # | Acceptance criterion (planning/tasks.json, S2-015) | Where | Status |
|---|---|---|---|
| 1 | Uses only ADR-0017 motion variants and tokens; any new variant raised as a registry change, not used silently | §0.1 (complete token list, unchanged in v2), §1.2 (registry lists), §12.1 (none requested; rejected ideas listed), CL-1 | met |
| 2 | Every transition is interruptible and has a reduced-motion equivalent (opacity or none) (R-030) | Interruption and RM rows of every card (§1.3, §2.2, §3.4, §4, §5); §0.6; §2.3 matrix; §8.1 matrix; §8.2; §0.2 maps T4 and no-WAAPI to `still` | met |
| 3 | Viewer transitions never animate over the photograph being viewed and never delay focus placement by > 100 ms | Photo rule: §0.3; §2.1 (opaque incoming layer; fixed caption reservation, so no crop); V5 (no timed animation); V6 (no drag-follow). Focus: §0.4 (same-task placement; conditional deferred moves); V1, V2, F3, F6; §11 items 2, 8, 9 | **met with one declared flash-safety exception (X1, §0.4):** a viewer re-opened within 1000 ms of two completed viewer events places focus at `nextAllowed` (< 1000 ms), with the tile pressed and the list `aria-busy`. REV-S2-015-01 accepted the deferral on condition that it is declared; the exception stands for the reviewer to confirm |
| 4 | Mobile 390 px behaviour specified before desktop | "390" row precedes "≥ 768 / ≥ 1024" in every card; §1.2, §2.4–§2.6, §5 C1–C3 | met |
| 5 | Creative review APPROVED ≥ 90 (G-09) | — | not_met (pending re-review of v2) |
| 6 | F1: smooth scrolling only without prefers-reduced-motion, instant with it; active chip scrolled into view inside the bar without moving the page | §5 C1 (behaviour by `mode()` at click time; no CSS smooth scrolling), C2, C3 (`scrollTo` on the scroller only, never `scrollIntoView`; `scrollY` assertion), C4, C5; §8.1 | met |
| 7 | F4: interval specified (default 5 s, within 4–8 s); slide change uses only ADR-0017 tokens; RM = instant cut, no pan/zoom/crossfade; no transition delays focus or the position announcement > 100 ms; (brief:) a manual step stops the slideshow | §3.1 (5000 ms dwell); §3.4 S2 (`viewer.slide`, `ease.fade`, VL only); §3.2 E1–E9 (E4: the manual step stops the show **and its position is announced**, v2); §3.3 controller needs; RM rows of S2/V3; §0.4; §11 items 3, 5 and 10 | met (the E4 announcement needs at minimum a synchronous `onChange`, Q1) |

---

## 15. v2 change table (REV-S2-015-01 defects → sections)
| Defect | Sev | What changed in v2 | Sections |
|---|---|---|---|
| **DEF-S2-015-01** E4 lost the manual-step announcement | medium | E4 now runs, in the step's task: status "Slideshow paused" → region `polite` → **text node replaced** with the target position → manual change. E6 also re-announces the film position. The controller needs (a pre-change hook with `source`, or a synchronous `onChange`; `whenReady`) are folded into Q1. New test hook | §3.2 E4, E6; §3.3; §13 Q1; §11 item 10; §14 row 7 |
| **DEF-S2-015-02** unconditional deferred focus; undeclared AC3 exception | medium | `moveFocusIfStill` rule for every deferred focus move (X1, F3, F6). X1 declared as the single flash-safety exception to AC3, with the pressed state (`data-pending`), `aria-busy` on the gallery list, and the open dropped if focus leaves. §14 no longer claims AC3 is plainly met. New test hooks | §0.4 (X1); §2.2 V1 VL row; §4 F3, F6; §11 items 8, 9; §14 row 3 |
| **DEF-S2-015-03** undefined `data-tier`; T4 without reduce mapped to `full`; no Stage B host | medium | Tier DOM read contract (`data-tier` values and writers, `ub:tier` event). `mode()` maps `data-tier="4"` (A4 cap 4, A5 no WAAPI, runtime or context-loss cap) and a missing `Element.prototype.animate` to `still`, so no WAAPI call is ever made there; adds `pending` for before Stage B. Stage B host on pages without an Easel: a ≤ 0.1 KB hook imports the lazy `motion-lite` (B1–B3 + reveal controller). Raised as DA-5 against `tiers.md` (not edited) | §0.2; §1.1 A1, A5; §10.1; §12.2 DA-5; §11 item 12 |
| **DEF-S2-015-04** T3 memory readings not reconciled | medium | Both ADR-0017 part A readings tabulated with numbers (M: 8.1–11.85 MB at 390; I: 19.8–25.9 MB at 390; plus desktop rows). **Proposal M**, flagged as PN-1: it needs a dated planner note before S3-011. The guard formula has both branches and follows PN-1 | §2.5; §2.6; §10.3; §12.2 PN-1; §13 Q6 |
| DEF-S2-015-05 VL ordering not normative | low | Normative finish → record → check pseudo-code; unit cases V-L1 to V-L5, including steps at 0/10/20 ms with the third deferred to **1010 ms**, and the negative check-then-finish case | §0.5; §11 item 11 |
| DEF-S2-015-06 caption-height crop | low | **Fixed caption reservation adopted** (photo area constant per viewer instance; DA-6 to `viewer.md` §4 with S2-014), plus an analytic interim bound (the crop replaces that band's fade, so it is still one transition per field per change) | §2.1; §2.2 V3; §12.2 DA-6; §13 Q2; §11 item 14 |
| DEF-S2-015-07 R1 at ≥ 1024; F6 unlabelled assumption | low | Width-independent R1 argument (one-way pixels; every pair of fades in a sequence overlaps, since the max offset of 300 ms is under the 360 ms duration; one run per sign): method A ≤ 1 nominal, ≤ 2 worst case, at 390 and at 1440 (field 479.5 × 360, up to ~12 tiles). P-grid gates at both widths. F6 labelled **assumption A-F6**, with a P-yt QA pattern for S3-012 | §1.3 R1; §9.1; §9.2 P-grid, P-yt; §4 F6 |
| Rulings | — | Q3: guard ON, evaluated once per instance plus on resize or orientation, 16 MB before Stage B, S3-011 measures. DA-1: `viewer.md` wins; DA-2: portfolio §0.4 wins; DA-3: 150 ms wins; DA-4: portfolio wins; each with its resulting edit request | §2.6; §12.2; §13 Q3 |
| CL-1 widened | — | `teaser.link.md` added to the cross-lane finding | §12.3 |

## 16. v3 change table (S2-023; REV-S2-014-01 CR-1 / DEF-S2-014-06, CR-7, OQ-6; position and text only)
Base: portfolio-motion-v2, approved at `67ddcb4` (REV-S2-015-02) and unchanged at `a6ae2b2`. **No duration, easing,
distance, token name, token value, flash limit or budget figure changed.** Every new figure below is either a layout
position read from the UI owner's prototype or a reference to an existing value.

| Item | Decision | What changed in v3 | Sections | Kind |
|---|---|---|---|---|
| **CR-1 / DEF-S2-014-06** (REV-S2-014-01 §5, §6), motion part | adopted (accepted on merit by the reviewer) | The viewer film Play pill moves from the poster centre to the **nav-row centre slot** between Prev and Next at 320, 390, 844 × 390 and 1440; nothing is painted over the poster being viewed. The slot is chrome: written instantly with the caption when the incoming slide is attached, never faded; a press during a fade `finish()`es it (as Zoom does). F1–F6 rows are verbatim; a §4 note maps "the pill" to the slot pill in the viewer | §0.3 rule 1; §2.1 diagram, position bullet and table; V7; §4 viewer note; §11 item 15; §12.4 DA-7, DA-8 | position only |
| **CR-1 fallback** (REV-S2-014-01 §6, PD-020) | stated | If v3 is not approved, the pill stays centred on the poster as at `67ddcb4`; the reverting lines are listed | §2.1 fallback bullet; header | text only |
| **CR-7** (REV-S2-014-01 §6) | applied | Tab order Play slideshow > Zoom > Close > More (when shown) > Prev > film pill > Next | §2.1; §11 item 15 | text only |
| **OQ-6** (REV-S2-014-01 §6, amendment candidate) | **adopted** | C2 band from the viewport top to the activation line (top inset −y → 0; bottom inset as v2), one-shot `scrollend` backstop shared with C4 (c), Rule unchanged, no per-frame scroll listener. **Reason:** v2's 1 px band misses a heading that crosses the line between two frames (fling, End / PageDown, scrollbar drag), leaving a stale `aria-current`. The band turns every up or down crossing of the line into an IO callback; `scrollend` covers the one remaining case (a heading carried from below the line to above the viewport top in one frame). Cost: one passive listener and ≤ 12 rect reads per settle, no per-frame work and no new token. The reviewer had already judged it sound | §5 C2 (Trigger, Backstop, Why, Rule, Budget), C4 note; §11 items 6, 16 | text only (trigger mechanism; no value) |
| Q4 (historical) | annotated | Marked resolved by signature-spec v4 (`a6ae2b2`) | §13 Q4 | text only |
| Doc follow-through | listed | DA-7 (component viewer.md §2, S2-024), DA-8 (page viewer.md marker), DA-9 (check-tokens baseline, maxStarts republish) | §12.4 | text only |

## 17. v3.1 change table (S2-027; REV-S2-023-01 DEF-S2-023-01, DEF-S2-023-02; text only)
Base: portfolio-motion-v3, approved at `1e56ddc` (REV-S2-023-01, 94.1). **No duration, easing, distance, token name,
token value, count, flash limit or budget figure changed.** Every value in the new text already exists in the sections
cited. §16 is kept as the v3 record; where its OQ-6 row says `scrollend` covers "the one remaining case", read it with
the both-directions residual in §5 C2.

| Item | Decision | What changed in v3.1 | Sections | Kind |
|---|---|---|---|---|
| **DEF-S2-023-01** (medium; REV-S2-023-01 §5) | fixed | The OQ-6 residual is stated in both directions: a heading crossing the whole band in one frame, downward (End, PageDown, fling, drag) or upward (Home, PageUp, upward fling, drag). Home is removed from "fixed by the band" and qualified: fixed by the existing `scrollend` backstop where supported, by the band only when the active heading starts inside it; without `scrollend` it is a declared stale-chip residual until the next band or sentinel callback. §11 item 16 gains an upward instant-scroll case and a Home case at 390 × 844 and 1440 × 900, each with and without `scrollend`, with the expected chip stated. **Open question (S3-015 / reviewer):** an optional `keydown` Home / PageUp recompute (no per-frame work) would close the no-`scrollend` keyboard case; it is a new listener, so it is not added here and would need its own review | §5 C2 Backstop, Why; §11 item 16 | text only |
| **DEF-S2-023-02** (low; REV-S2-023-01 §5, ruling on question 2) | fixed | A **Film pill press** row in the §2.3 matrix: Idle F1/F2; V1 `finish()` then F1/F2; V3/V4 `finish()` then F1/F2; VL wait acts on the shown item (the slot keeps it, V7) and the pending target still applies when allowed, as for Zoom start; Zoomed as Idle. The pill is chrome: instant write, never faded (V7, §2.1). No new duration, easing or token | §2.3 | text only |
| DEF-S2-023-03 (low) | fixed in `signature-spec.md` and `budgets.md` (their own change notes) | nothing in this file | — | — |
| Version | bumped | portfolio-motion-v3 → **v3.1**; header Task line and a v3.1 summary bullet | header | text only |
