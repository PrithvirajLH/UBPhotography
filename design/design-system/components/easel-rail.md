# Easel stage control rail

- **ds-v1** · `signature.experience` only. The behaviour is owned by `design/motion/signature-spec.md` §1.3 (PC-1..PC-9) and §2 at `bff462f`; this spec defines the component look and markup and must not contradict them. S1-008 places it (DEF-S1-002-09).
- **ds-v1.3 change note (S2-022; REV-S2-020-01 DEF-S2-020-01, medium):** §9 states the Tier 4 swap rule of signature-spec v4 §5.2 / motion-tokens v4 §3 at `a6ae2b2` (REV-S2-018-02, ADR-0017 PN-2): **at least 334 ms between swap-applying frames** (`motion.t4.swap.minSpacingMs`), so at most 3 swaps start in any half-open 1000 ms window. ds-v1 to ds-v1.2 said "spaced ≥ 250 ms" (the v2 value, withdrawn). Nothing else in this component changed.

## 1. Anatomy (390 × 844)
```
y 56 ┌──────── stage 390 × 482 (mat 12, photo 366 × 458) ────────┐
     │                                                            │  E3 hairline on top; E1 below (gone by 8 px)
538  └────────────────────────────────────────────────────────────┘
550  [ ▢ Full frame ]                         [ ‹ ]  3 of 7  [ › ]   rail: 44 high, margin 0 20, 12 px under the stage (PC-2)
594
604  NO. 02 · WEDDINGS                                               wall label (figcaption, last child, PC-6)
     Caption …
```
| Part | Spec |
|---|---|
| **Full frame** | Line button, **104 × 44** (`size.rail.fullFrame.width`): a 20 px "frame corners" glyph and the label "Full frame" (`type.ui`). A toggle with `aria-pressed`. At the left margin (20) |
| **Prev** | Icon button 44 × 44, a "‹" chevron SVG, hidden name "Previous print" |
| **Counter** | Text "3 of 7", `type.ui` (Sans 600 16), centred, **min width 64** (`size.rail.counter.minWidth`), tabular numerals. **Not a live region** (PC-4) |
| **Next** | Icon button 44 × 44, "›", hidden name "Next print". **Flush right, under the right thumb** |
| Gaps | 8 px between all controls (PC-4). The cluster is Prev · counter · Next, flush right |
| Live region (separate, visually hidden) | `<p class="vh" aria-live="polite">` announces "Print 4 of 7: <alt>" **at handback only** (signature-spec §4.1, 768 ms) |
- **PC-5 at 320:** 104 + 8 + 44 + 8 + 64 + 8 + 44 = **280 = 320 − 2 × 20** ✓.

## 2. Variants
| Variant | When | Change |
|---|---|---|
| **full** | ≥ 2 frames, the current frame has an owner crop | as drawn |
| **no Full frame** | the current frame has no owner crop (PC-9) | Full frame is **hidden**, not disabled, and its 104 px slot collapses. The cluster stays flush right |
| **single frame** | 1 frame (PC-8) | **No rail.** The wall label moves up 12 px under the stage |
| **no-JS** | JS unavailable | No rail buttons. A native `<details>` "All 7 prints" lists the frames as matted thumbnails with labels (PC-8) |
| **≥ 768** | W = viewport − 80 | Rail aligned to the stage edges (40 margin); same controls |
| **≥ 1024** | W = min(1200, track) | Rail under the stage, aligned to its edges; same sizes. Desktop adds no controls (signature-spec §2.1 lists no hover or wheel features) |
| **on ink** | `surface.ink` theme | glyphs and text `--text`; line-button border `--text` |

## 3. States
| State | Full frame | Prev / Next | Counter |
|---|---|---|---|
| default | line button; `aria-pressed="false"` | ink glyph | text |
| **pressed / on** | `aria-pressed="true"`: fill `--text`, label and glyph `--bg` (inverted). The label stays "Full frame"; the pressed state is shown by the fill **and** `aria-pressed`, never by colour alone. It applies next frame (`motion["dur.ack"]`) | — | — |
| hover (pointer) | `color.hover.tint` | tint | — |
| focus-visible | ring | ring | — |
| active | tint 0.12 within 80 ms | tint 0.12, and the counter updates **in the same frame** (`dur.ack`) | updates next frame |
| disabled | n/a (hidden instead, PC-9) | **At the ends** (Prev on frame 1, Next on frame m): `aria-disabled="true"`, still focusable, glyph `color.disabled.text`. Activating does nothing (no cycle, no flash). The rail does not wrap around, which keeps focus stable and "n of m" honest | — |
| loading | n/a: requests acknowledge immediately; a pending decode is absorbed by the closed hold (≤ 800 ms, then LQIP), with no UI change (signature-spec §4.3) | same | — |

## 4. Layout
| Width | Rail position (signature-spec PC-1) |
|---|---|
| **390 × 844** | **550–594**: the whole photo, Contact and the rail are in the first viewport |
| 390 × 664 svh | 530–574 |
| 375 × 667 | 531–575 |
| 320 × 568 | 455–499 (69 px spare) |
| 320 × 568 with the 3-line demo banner (PC-1b) | 455–499 (stage shrinks, normative) |
- **The rail is in normal flow**, never fixed or sticky, never over the stage or the canvas (PC-3).

## 5. Keyboard (signature-spec §2.3)
- **Tab order:** Full frame → Prev → Next.
- **While focus is in the rail group:** ← = Prev, → = Next, F = Full frame. Plain keys only: Ctrl, Alt, Meta and Shift are ignored, as are repeats. `preventDefault` applies only to those three keys.
- **Tab, Shift+Tab and Escape always pass through.** There is no document-level handler.
- After a request, focus stays on the pressed control.

## 6. Touch (signature-spec §2.2)
- Tap Prev, Next or Full frame (each 44 × 44, 8 px apart). **Next is under the right thumb.**
- **Swipe on the stage:** a primary touch or pen pointer starting > 20 px from the viewport edges; commit at |dx| ≥ 32 px with |dx| ≥ 1.5 |dy| within 500 ms. Left = Next, right = Prev.
- **Abort:** `pointercancel`, a second pointer, or |dy| > 24 before the commit.
- The stage has `touch-action: pan-y pinch-zoom`. Listeners are passive, with no `preventDefault`.
- **The swipe is never the only way:** the buttons do everything.

## 7. ARIA
- `<div role="group" aria-label="Print controls">` between the stage and the `<figcaption>` (PC-6).
- Buttons are native `<button type="button">`. Full frame has `aria-pressed`.
- The counter is plain text (`aria-hidden="false"`), not live.
- The separate live region announces settled prints only. The canvas has `aria-hidden="true"` and `role="presentation"`.

## 8. Content limits
- The counter uses the frame count from `source_media` (3–12 frames, content-model §4.3 #2), so the "12 of 12" maximum fits in 64 px.
- Button labels are fixed UI copy.
- The announcement uses `alt_text` (T1 250).

## 9. Motion and Tier 4
- The rail itself never animates. The Easel cycle runs around the photo per the signature spec, with the flash limiter and so on.
- **At Tier 4:** instant swaps after off-screen decode, with **at least 334 ms between swap-applying frames** (`motion.t4.swap.minSpacingMs`, signature-spec v4 at a6ae2b2): a swap is applied only in a frame whose timestamp is ≥ 334 ms after the frame that applied the previous swap, so ≤ 3 swaps start in any half-open 1000 ms window (60 Hz quantises it to 350 ms). Earlier requests are deferred and the latest wins; a superseded print is never shown (signature-spec v4 §5.2, tiers.md §4). The rail behaves identically: the counter and pressed state still update at once (`dur.ack`).

## 10. Tokens used
`size.rail.*`, `size.target.min`, `space.2`, `space.3`, `type.ui`, `--text`, `--bg`, `color.hover.tint`, `color.disabled.text`, `border.control`, `elevation.easel.*`, `motion["dur.ack"]`, `motion["dur.instant"]`, `motion["gesture.*"]`, `motion["t4.swap.minSpacingMs"]`, focus ring.
