# signature.experience (the Easel) — layouts and states

Spec version: ui-home-v1 (S1-008). The geometry authority is `design/motion/signature-spec.md`, which was approved in
S1-007 at bff462f. This file places the Easel on the page and does not change its motion. Specimens:
`s-signature.html` and `index.html` (the home default). Live motion for Tiers 1–3 is the S1-006 prototype
(`design/prototypes/motion-signature/`), which this prototype links to and does not copy.

## 1. Fields (content model §4.3)
`source_media` (3–12 published images; demo uses 5), `fallback_media` (the rest still; defaults to source_media[0]),
`title` (T1 60), `caption` (T1 200), `link` (optional target and label), `concept` (closed: `easel`).
In the demo, the five frames are the cover photographs of stories No.01 to No.05 (DEF-S1-002-02). The wall label names the story of the current frame, and the rail shows "n of 5".

## 2. Layouts × breakpoints

Stage formula (signature-spec §1.1): `H = min((W − 2m)·5/4 + 2m, 78svh − header − banner)`, and the photo window `pw = min(W − 2m, (H − 2m)·ar)`, where `ar` = 4:5 below 1024 and 3:2 at ≥ 1024 (whole frame, art-directed `<picture>`).

| Width | stage-full W | stage-inset W | Mat m | Measured (stage-full) |
|---|---|---|---|---|
| 320 (×568) | 320 | 280 (= PC-5 rail minimum) | 12 | stage 320×336, photo 250×312, rail y 455–499 |
| 390 (×844) | 390 | 350 | 12 | stage y 107–589 (390×482), photo 366×458, rail y 601–645, label from 645 |
| 600–767 | viewport − 80 | (viewport − 80)·6/8 | 12 | |
| 768 | 688 | 516 | 16 | |
| 1024 | min(1200, 1024 − 96) = 928 | 8/12 of track, ≤ 800 | 18 | |
| 1440 (×900) | 1200 | 800 | 18 | stage 1200×596 at x 120, photo 840×560 |
| 1920 | 1200, centred | 800 | 18 | |

- **stage-full** (default) is the home composition. Below 600 the stage is edge to edge. Its side mats meet the viewport edge, and its lower edge and E1 shadow are visible against the wall. The top edge carries the E3 hairline under the header (DEF-S1-002-01; see §4).
- **stage-inset** is a quieter variant for inner pages or for a second Easel. It is centred on the wall with the same mat. At 320 its width is exactly the 280 px the rail needs (PC-5). **Open question for motion-designer:** confirm that stage-inset may use W = viewport − 2m below 600. signature-spec §1.1 names only the full stage.
- **Rail** (PC-1..PC-9). The Full frame button is 104×44 and shows words only; the glyph is dropped so the words fit at 16 px. Prev and Next are 44×44, the counter is at least 64 wide, and the gaps are 8. Prev/Next and the counter are right-aligned, and Full frame is left-aligned. At ≥ 600 the rail aligns to the stage edges. DOM order follows PC-6: figure → stage → rail group → figcaption. Placement at 390×844 (DEF-S1-002-09): the photo (the LCP element), the Contact button and the rail are all above the fold, with the wall label starting at y 645.
- **Wall label.** At ≥ 1024 it takes 4/12 of the stage width under the left edge, and the title block (`sig-text`) sits at columns 5–12 below it.
- **Title block.** The `title` is the page H1 when the section is first on the page ("Photographs that keep the feeling of the day."), followed by the caption at `type.body.l` and the link as a line button.
- **Themes.** Wall (default), smoke and ink. The stage paper (`component.mat.bg`) is constant on every theme. Ink uses `elevation.print.ink`.

## 3. Motion and tiers
Motion uses `signature.stage` only, per the motion spec. Tiers 1–3: see signature-spec §2–§3 and the S1-006 prototype.
**Tier 4 and reduced motion (drawn here)** use the rest composition shown in every capture. Prev, Next and swipe swap the photo instantly, but only after the next rendition has decoded, and swaps are at least 250 ms apart. The counter and the pressed state update immediately. A polite live region announces "Print n of 5: alt text". There is no slideshow and no autoplay. Captures: `screenshots/ui-home-reduce-390x844-chromium.png`, `ui-home-easel-frame3-390-chromium.png`, `ui-home-easel-fullframe-390-chromium.png`.
Without JavaScript the rail is hidden and an "All 5 prints" disclosure lists the stories. The first frame still renders.
The chamfer lines are omitted at rest, because the motion spec publishes no static value for them. That is a recorded limitation, and motion-designer is asked to confirm it.

## 4. Edges at rest (DEF-S1-002-01)
E1 `elevation.easel.e1` (static, below), E3 `elevation.easel.e3` (top hairline), E4 top and left strips of 16 px inside the photo window, E4c corner strips (mat × 6) and E5 on the paper. At ≥ 1024 E1 uses `elevation.easel.e1.lgReference`. The hero layouts use `elevation.print.hero` and `elevation.print.hero.lg`. At 390 the visible mat edge is the 12 px paper band, together with the E1 shadow line under the stage (`ui-home-390x844-firstview-chromium.png`).

## 5. Images
- LCP rendition: `wedding-hands-held-ceremony` at 4:5, 828 w. The AVIF target is ≤ 100 KB. The prototype's JPEG stand-in is 96,228 B.
- The image is preloaded with `imagesrcset` and `fetchpriority="high"`, only below 1024 (`media`).
- `sizes` is `calc(100vw - 24px)` below 1024 and `min(1164px, 100vw − 132px)` at ≥ 1024. The 3:2 originals are 640/828/1280.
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
