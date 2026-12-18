# Film player states (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review. Motion: `design/motion/portfolio.md` §4 F1–F7 (approved, followed as written). Sections: `../../sections/film.feature.md`, `films.index.md`; viewer film item: `../project/viewer.md` §4. Builder task: S3-012.
- **Prototype:** `design/prototypes/ui-portfolio/film-states.html` shows all eight states side by side (390 first); the live facade is on `films.html` and `project.html` (Baraat). `?filmfail=1` makes Play fail. No licensed demo video exists: "playing" shows the poster as a labelled stand-in frame.

## 1. Rules
- **No autoplay, with or without sound,** anywhere (P22). Nothing loads from Mux or YouTube before the visitor presses Play.
- **The poster may be the LCP** (films page: the feature poster, eager, `fetchpriority="high"`). It is a normal `<img>` with `width`/`height`.
- **No text, icon or scrim on the poster or the picture.** The Play pill and every player control sit **below** the picture inside the mat (D1; the approved home teaser precedent).
- Instant swaps (F1–F6): no poster fade, no spinner animation at Tier 4.

## 2. Anatomy when playing (390, inside the 12 px mat, ink)
```
picture 326 × 183 (16:9)                       the <video> / iframe replaces the poster in the same box
seek row 44 tall                               slider "Seek", 4 px track, 16 px knob, --accent on ink (sindoor.lamp 6.23:1)
button row 48 tall: [Pause] 0:42 / 2:40 … [CC] [Mute] [Full screen]     44 × 44 each; total time hidden < 360 px
caption band, 2 lines reserved (aria-hidden)   cues in type.fine 14/1.45 night.text; empty when captions are off
```
Captions show in the band below the picture (never burned over the image); in native full screen the browser renders the track.

## 3. States
| State | What is shown | Control names | Focus | Announced |
|---|---|---|---|---|
| **1 poster (facade)** | poster print; pill "( ● Play film 2:40 )" below | pill: "Play film 2:40" | — | — |
| **2 loading** | poster stays; pill label "Loading film", disc static | `aria-disabled="true"` (stays focusable) | stays on the pill | "Loading film" (polite) |
| **3 playing** | picture replaces poster; bar and band appear | "Pause film", "Captions" (pressed?), "Mute", "Full screen", slider "Seek" | moves to **Pause** if it was on the pill (F3) | — |
| **4 paused** | last frame; bar stays | "Play film" | unchanged | — |
| **5 captions on** | cue text in the band; CC shows a 2 px `sindoor.lamp` underline | "Captions", `aria-pressed="true"` | unchanged | — |
| **5b captions off** | band empty (height kept, no shift) | `aria-pressed="false"` | — | — |
| **6 ended** | last frame stays (no auto replay, no "up next"); seek at 100 % | "Play film again" | unchanged | "Film ended" |
| **7 error** | poster returns; text below: "This film could not be played. Check your connection and try again." + line button **Try again**; transcript link stays | "Try again" | moves to Try again | the error text (assertive once) |
| **8 YouTube facade** (beyond the Mux cap) | owner's poster (never a YouTube thumbnail); pill; note "Plays from YouTube (youtube-nocookie.com). Nothing loads from YouTube until you press Play." | pill described by the note | — | — |

After Play on a YouTube item the `youtube-nocookie.com` iframe replaces the poster with YouTube's own controls (our bar is not shown; captions follow YouTube's CC). Focus moves into the iframe.

## 4. Keyboard and touch
Pill and buttons are native `<button>`; Space/Enter. Seek: ←/→ 5 s, Home/End; `aria-valuetext="0:42 of 2:40"`. Tap anywhere on the poster = Play (pointer only). Tap on the playing picture toggles play/pause (pointer convenience; the Pause button remains the accessible control). Reduced motion / Tier 4: identical (no motion in any state). Drift on a parent section freezes on play (F7).

## 5. Layout stability
The bar and band add about 131 px at 390 under the picture when Play is pressed (a visitor action; not scored as CLS within 500 ms of input). If S3-012 prefers zero movement, reserve the bar height under the poster from the start (it then shows as empty mat); recorded as **OQ-5**.

## 6. Contrast (ink)
Controls and time 14.86:1 · muted time 8.00:1 · seek fill and CC indicator `sindoor.lamp` 6.23:1 (non-text ≥ 3:1) · pill label on paper `--text` 14.86:1, sindoor disc vs paper ≥ 3:1 · focus ring light on ink 14.86:1, drawn inset inside the mat so it is never clipped.
