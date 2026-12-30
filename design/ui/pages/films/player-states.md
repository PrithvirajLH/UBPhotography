# Film player states (S2-014, ui-portfolio-v1; §7 ui-portfolio-v1.1, S2-026)

- **Status:** draft for creative review, **v1.1 (S2-014 rework attempt 2)**. Delta from v1: §3 "Announced" column aligned with portfolio.md F2 (no live region on loading) and F4 (error text in a polite region; no announcement on ended); error focus rule stated (DEF-S2-014-02, -05); §7 viewer film item states added (DEF-S2-014-03). Motion: `design/motion/portfolio.md` §4 F1–F7 (approved, followed as written). Sections: `../../sections/film.feature.md`, `films.index.md`; viewer film item: `../project/viewer.md` §4. Builder task: S3-012.
- **Change note, v1.2 (S2-026, ui-portfolio-v1.1; REV-S2-014-02 DEF-S2-014-11, REV-S2-023-01 O-2, REV-S2-024-01 OQ-2):** only §7 changed. §7 is rewritten as the complete viewer film playing state, adding slot width and control sets, every control with size, position and name, the cue band, ended and error rows, the slideshow toggle rule, the pill fit rule, measured geometry and the CR-1 fallback. The §7 heading no longer marks the pill position as awaiting CR-1, which is resolved (OQ-2). §1–§6 (films-page player) are unchanged.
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
| **2 loading** | poster stays; pill label "Loading film", disc static | `aria-disabled="true"` (stays focusable) | stays on the pill | **nothing** (F2: no live region; the pill's new name is read on the next focus or virtual-cursor pass) |
| **3 playing** | picture replaces poster; bar and band appear | "Pause film", "Captions" (pressed?), "Mute", "Full screen", slider "Seek" | moves to **Pause** if it was on the pill (F3) | — |
| **4 paused** | last frame; bar stays | "Play film" | unchanged | — |
| **5 captions on** | cue text in the band; CC shows a 2 px `sindoor.lamp` underline | "Captions", `aria-pressed="true"` | unchanged | — |
| **5b captions off** | band empty (height kept, no shift) | `aria-pressed="false"` | — | — |
| **6 ended** | last frame stays (no auto replay, no "up next"); seek at 100 % | "Play film again" | unchanged (F4) | nothing (F4; the toggle's new name is read on the next pass) |
| **7 error** | poster returns; text below: "This film could not be played. Check your connection and try again." + line button **Try again**; transcript link stays | "Try again" | the pill is hidden in this state, so focus moves to **Try again** if it was on the pill (or had dropped to `body`); otherwise it stays where the visitor put it (F3's `moveFocusIfStill` rule; F4 "focus stays on the control used" cannot apply to a removed control) | "This film could not be played." written once into the facade's **polite** status region (present and empty from load, visually hidden; F4) |
| **8 YouTube facade** (beyond the Mux cap) | owner's poster (never a YouTube thumbnail); pill; note "Plays from YouTube (youtube-nocookie.com). Nothing loads from YouTube until you press Play." | pill described by the note | — | — |

After Play on a YouTube item the `youtube-nocookie.com` iframe replaces the poster with YouTube's own controls (our bar is not shown; captions follow YouTube's CC). Focus moves into the iframe.

## 4. Keyboard and touch
Pill and buttons are native `<button>`; Space/Enter. Seek: ←/→ 5 s, Home/End; `aria-valuetext="0:42 of 2:40"`. Tap anywhere on the poster = Play (pointer only). Tap on the playing picture toggles play/pause (pointer convenience; the Pause button remains the accessible control). Reduced motion / Tier 4: identical (no motion in any state). Drift on a parent section freezes on play (F7).

## 5. Layout stability
The bar and band add about 131 px at 390 under the picture when Play is pressed (a visitor action; not scored as CLS within 500 ms of input). If S3-012 prefers zero movement, reserve the bar height under the poster from the start (it then shows as empty mat); recorded as **OQ-5**.

## 6. Contrast (ink)
Controls and time 14.86:1 · muted time 8.00:1 · seek fill and CC indicator `sindoor.lamp` 6.23:1 (non-text ≥ 3:1) · pill label on paper `--text` 14.86:1, sindoor disc vs paper ≥ 3:1 · focus ring light on ink 14.86:1, drawn inset inside the mat so it is never clipped.

## 7. Viewer film item (`../project/viewer.md` §4; pill in the nav-row centre slot, CR-1 resolved: portfolio-motion-v3 at `1e56ddc`, v3.1 at `5828b4a`; component `viewer.md` §2 ds-v1.4)
**v1.2 (S2-026, ui-portfolio-v1.1; REV-S2-014-02 DEF-S2-014-11, REV-S2-023-01 O-2).** This section is the complete viewer film playing state: every control with its size, position and accessible name (§7.2), where the caption cues go (§7.3), the ended and error rows (§7.4, F4), the slideshow toggle while a film is open (§7.6) and the layout if CR-1 fails (§7.8). The films-page player (§1–§6) is unchanged.

**Placement rules (all sizes).** The photo area holds only the poster, then the picture (portfolio.md §2.1); nothing is drawn over either. The player controls take the pill's place **in the nav-row centre slot** (portfolio.md V7, §4 viewer note). The caption cues take the **caption text's place** in the caption block (R) below the photo area, or at the top of the caption column at ≥ 1024 landscape. Slot, controls, cue band and error text are chrome: written instantly in one frame and never faded (V7). A press on any of them during a V3 fade first `finish()`es the fade, then acts, as the portfolio.md §2.3 "Film pill press" row states for the pill (S2-027, v3.1).

### 7.1 Slot width W and the control set
W is the nav row minus Prev, Next, the 2 × 12 px row padding and the 2 × 8 px slot gaps while Prev and Next sit in the row (below 768 px wide): **W = viewport − 152** (320 → 168, 360 → 208, 375 → 223, 390 → 238, 414 → 262, 568 × 320 → 416, 667 × 375 → 515). At ≥ 768, where Prev and Next sit at the photo edges, W is the row under the photo minus 2 × 12 (844 × 390 → 820, 768 × 1024 → 744, 1440 × 900 → 1096). Nothing in the slot can reach Prev or Next.

| W | Typical viewports | Slot, left to right | Set width |
|---|---|---|---|
| **< 200** | 320–351 portrait | Pause film · Captions · Full screen | 3 × 44 + 2 × 8 = **148** |
| **200–415** | 352–567 portrait (360, 375, 390, 414) | Pause film · Captions · Mute · Full screen | 4 × 44 + 3 × 8 = **200** |
| **≥ 416** | landscape phones from 568 × 320, every viewport ≥ 768 | Pause film · elapsed · **Seek** · total · Captions · Mute · Full screen, one row, width min(W, 640), centred | 4 × 44 + 2 × 36 + 6 × 8 + Seek (≥ 120) = 296 + Seek |

- **Why a reduced set below W 416 (DEF-S2-014-11 asks for Seek, time and Mute or a justified reduced set).** Seek needs a track of at least 120 px to be usable by touch on a short film. With Pause and the two time labels, the bar needs 296 + 120 = 416 px. Portrait phones give 168–262 px. The alternatives are worse: shrinking targets below 44 px, or putting a timeline in the photo area, which portfolio.md §2.1 reserves for the poster and the picture. So below 416 the slot keeps **Pause** (SC 2.2.2), **Captions** (SC 1.2.2, user-toggleable) and **Full screen**, and **Mute** joins from W 200 (all phones from 352 px, so 360–414). **Seek, time and volume stay one tap away:** in native full screen the `<video>` shows the browser's own controls and renders the text track. Phones also have hardware volume keys, and rotating to landscape (W ≥ 416) gives the full bar. Only 320–351 px viewports lack an on-screen Mute.
- **No text track** (`text_tracks` empty, e.g. a film without speech): the Captions button and the cue band are not rendered; the < 200 set is then Pause film · Mute · Full screen, and R keeps the caption text while the film plays.

### 7.2 Controls (playing, paused, ended)
| Control | Size | Position | Accessible name and state |
|---|---|---|---|
| Group | — | the slot | `role="group"`, `aria-label="Film controls"` |
| **Pause film / Play film / Play film again** | 44 × 44 icon button (24 px glyph) | first in the slot | "Pause film" (playing), "Play film" (paused), "Play film again" (ended, replay glyph). The name changes with the glyph; no `aria-pressed` |
| Elapsed time | text, min 36 px wide, `type.fine` 14 tabular, `viewer.muted` (8.00:1) | bar only (W ≥ 416), after Pause | `aria-hidden` (the slider's value text carries the time) |
| **Seek** | native range input, 44 px tall hit area, flexible width ≥ 120 (344 at 844 × 390 and 1440 × 900); 4 px track `color.line.ink`, fill `color.sindoor.lamp` (6.23:1 on ink), 16 px knob `viewer.text` | bar only, between the time labels | "Seek", `aria-valuetext="0:12 of 0:42"`. Keys ← / → 5 s, Home / End, PageUp / PageDown 10 s (S3-012). **The viewer's ← / → step listener ignores keys whose target is the slider**, so arrows seek there and step everywhere else |
| Total time | text, min 36 px | bar only, after Seek | `aria-hidden` |
| **Captions** | 44 × 44 | slot | "Captions", `aria-pressed`; on: a 2 px `color.sindoor.lamp` underline. Only when the film has a text track |
| **Mute** | 44 × 44 | slot, W ≥ 200 | "Mute", `aria-pressed`; glyph speaker / struck speaker |
| **Full screen** | 44 × 44 | last in the slot | "Full screen": native full screen of the `<video>` (browser controls and track) |

Spacing: 8 px between adjacent targets, and at least 8 px from Prev and Next (slot rule; measured 18 px at 320, 27 px at 390). Every control is 44 px tall in the 56 px nav row, so its focus ring (5 px outside) ends 1 px inside the row (page `viewer.md` §1 nav-row rule).

### 7.3 Caption cues: the cue band (never over the picture)
- **Caption block layouts (R; below 1024, or ≥ 1024 portrait).** While the film plays, the **cue band takes the caption text's place** at the top of R. It is centred under the picture, in `type.fine` 14 / 1.45 `viewer.text` (14.86:1). The **credit row stays** under it in its 1-line collapsed form: the PLACEHOLDER tag leads and never shrinks, and only the credit text ellipsises. **More is not shown.** The caption text stays in the DOM, so `aria-describedby` still reads it.
  - **Standard cap:** the band reserves **2 lines** (40.6 px). Playing block = 10 + 40.6 + 4 + 20.3 + 10 = **84.9 px**.
  - **Compact cap (66 px):** the band is **1 line**, and a cue's line breaks are rendered as spaces. Two 42-character lines fit one line from 640 px wide. Between 568 and 639 px, a cue that still needs 2 lines takes the credit row's line for as long as it shows, so the band never clips. Playing block = 10 + 20.3 + 4 + 20.3 + 10 = **64.6 px**.
  - **R always holds the playing block.** A gallery that contains a film item measures that item's caption block as at least **85 px** (standard) or **65 px** (compact) in the page `viewer.md` §2 sizer. The R formula (min(tallest block, cap)) and the caps are unchanged, and galleries without films keep their reservation.
- **Column layout (≥ 1024 landscape, 1440 × 900).** The band takes the caption text's place at the top of the 320 px column, in `type.body`, left-aligned, with a minimum of 3 lines so the credit row never moves between cues. The full credit follows below it.
- **Captions off:** the band is empty and keeps its height (no shift). The band is `aria-hidden`: cues are a visual rendering of the audio. In native full screen the browser renders the track instead.
- **Cue content limit:** ≤ 2 lines of ≤ 42 characters (the usual WebVTT and broadcast norm). Two 42-character lines of `type.fine` fit the 288 px band at 320.
- **Measured:** 0 intersections between the cue band and the picture box or photo area at 320 × 568, 390 × 844, 844 × 390 and 1440 × 900 (§7.7).

### 7.4 States
| State | Nav-row centre slot | Photo area | Caption block (R or column) | Toolbar | Focus | Announced |
|---|---|---|---|---|---|---|
| **poster** | Play film pill (§7.5 fit) | poster, whole | caption + credit | enabled | — | slide region "Film 9 of 15: <title>" on arrival |
| **loading** (F2) | the same pill: "Loading film", `aria-disabled`, static muted disc | poster | caption + credit | slideshow toggle and Zoom `aria-disabled` (§7.6) | stays on the pill | nothing (F2) |
| **playing** (F3) | the pill is replaced in the same slot by the §7.1 set | the picture (prototype: the poster as a stand-in frame, credit tag "Stand-in frame") | cue band + credit row (§7.3) | disabled | moves to **Pause film** if it was on the pill or on `body` (F3); otherwise unchanged | nothing (the focus move reads "Pause film") |
| **paused** | first control reads "Play film" | last frame | the band keeps the current cue | disabled | unchanged | nothing |
| **captions on / off** | Captions `aria-pressed` true / false | — | cue shown / band empty, height kept | disabled | unchanged | nothing |
| **ended** (F4) | first control reads **"Play film again"** (replay glyph); Seek at 100 %, elapsed = total | **last frame stays**: no return to the poster, no "up next", no auto-advance, and the slideshow does not resume | band empty, credit row | disabled until a step away | **unchanged** (F4: stays on the control used) | **nothing** (F4: the new name is read on the next focus or virtual-cursor pass) |
| **error** (F4) | the pill or controls are removed; **"Try again"** line button (44 tall, 1.5 px `viewer.text` border, `type.ui` 16 / 600, 16 px side padding, ≈ 103 px wide), centred | **the poster returns**, whole; never any text over it | the caption text is replaced by **"This film could not be played. Check your connection and try again."** (`type.fine`, `viewer.text`; 2 lines at 320–414, 1 line in the compact cap and in the column at 1440 it wraps) + credit row | **enabled again** | moves to **Try again** if it was on a removed control (pill, film control) or on `body`; otherwise unchanged (F3's `moveFocusIfStill` rule) | **"This film could not be played."** written once into the viewer's polite status region (the slideshow status region, present and empty from open) |
| Try again pressed | the poster-state pill returns | poster | caption + credit | enabled | moves to the pill | nothing |
| **step away** (V7) | re-renders for the next item; the film pauses | next item | as usual | enabled | stays on the control used (Prev, Next or the photo region) | slide region as usual |
| resize / rotation | re-laid for the new W; the film state, pressed states and time are kept; focus stays on the same control, or moves to Pause film if that control is not in the new set | — | re-laid | unchanged | kept | nothing |

Tab order: poster → Play slideshow > Zoom > Close > More (when shown) > Prev > **Play film** > Next. Playing, W < 416 → Play slideshow (disabled, focusable) > Zoom (disabled, focusable) > Close > Prev > **Pause film > Captions > (Mute) > Full screen** > Next. Playing, W ≥ 416 → … > Close > Prev > **Pause film > Seek > Captions > Mute > Full screen** > Next. Error → … > Close > Prev > **Try again** > Next (More is not shown in the error state). This is the CR-7 order with the slot filled; it matches page `viewer.md` §4, component `viewer.md` §5 and portfolio.md V7.

### 7.5 Play film pill fit (REV-S2-023-01 O-2)
The slot pill is the `button.md` play pill in `type.ui` 16 / 600: 40 px sindoor disc, 8 px left padding, 10 px gap, 20 px right padding, 1.5 px border. In the viewer it is **44 px tall** (it was 52), so its outside ring (5 px) stays inside the 56 px nav row. **Fit rule:** the visible label is the first of these whose pill fits W:
1. "Play film 0:42" at right padding 20;
2. the same at right padding 12;
3. "Play film" (the duration is dropped from the visible text only) at 20;
4. "Play film" at 12.

The **accessible name is always "Play film 0:42"**. The visible text is its prefix, so SC 2.5.3 holds. Loading uses the same steps with "Loading film". **The pill never truncates or clips.** It keeps ≥ 12 px between the label and the border on both sides, and ≥ 8 px to Prev and Next.

| Viewport | W | Poster: visible label / pill width / label-to-border L, R / to Prev, Next | Loading: label / width / R pad / to Prev, Next |
|---|---|---|---|
| 320 × 568 | 168 | "Play film" (step 3) / 144 / 58, **20** / **20**, 20 | "Loading film" (step 2) / 165 / **12** / **9.5**, 9.5 |
| 390 × 844 | 238 | "Play film 0:42" / 180.2 / 58, 20 / 36.9, 36.9 | "Loading film" / 173 / 20 / 40.5, 40.5 |
| 844 × 390 | 820 | "Play film 0:42" / 180.2 / 58, 20 / Prev, Next at the photo edges | "Loading film" / 173 / 20 / — |
| 1440 × 900 | 1096 | "Play film 0:42" / 180.2 / 58, 20 / at the photo edges | "Loading film" / 173 / 20 / — |

The left label-to-border distance includes the disc. The disc itself sits 8 px from the border (the `button.md` anatomy, unchanged). Numbers: `design/prototypes/ui-portfolio/screenshots/s2-026-measure.json` → `pill`.

### 7.6 Slideshow toggle (and Zoom) while a film is open
**Disabled, not hidden and not left active.** From the Play film press (loading) until the visitor steps away or the film errors, the slideshow toggle reads "Play" (name "Play slideshow") with `aria-disabled="true"` and `color.disabled.text.ink`. It stays focusable, does nothing when pressed, and is described by a visually hidden note: "Unavailable while this film is open. Step to another item to use it." Zoom is disabled the same way; the enlargement for a film is Full screen.
- **Why:** a slideshow advance is a step away, and a step away pauses the film (V7). With a 5 s dwell the two cannot run together, so a live toggle would cut every film off. Hiding the toggle would move the Tab stops and the toolbar under the visitor's finger. Disabling keeps the geometry and the Tab order stable, and the note says why.
- **Consistent with S3-016:** a running slideshow is already stopped when it reaches a film ("Slideshow paused at a film", portfolio.md §3, E6). Pressing Play film while the slideshow runs stops it first, with the same status. Nothing restarts it automatically after the film ends or errors. **S3-016 input:** S3-016 integrates only through the S3-011 controller API, so S3-011 exposes the film state (for example `filmActive()` plus an `onFilmState` callback) and S3-016 sets the toggle's `aria-disabled` from it. Raised for the planner (open question).

### 7.7 Measured geometry (playing, captions on; `screenshots/s2-026-measure.json` → `film`)
| Viewport | Set | Photo area | Picture box | R / column | Cue band | Credit row | Targets (min) | Min gap | Over picture | Overflow |
|---|---|---|---|---|---|---|---|---|---|---|
| 320 × 568 | 3 | 0–320 × 56–410 | y 126.3–339.8 | R 410–512 (102) | y 420–460.6 | y 464.6–484.9 | 44 | 8 (18 to Prev/Next) | 0 | none (docW 320) |
| 390 × 844 | 4 | 0–390 × 56–686 | y 240.9–501.1 | R 686–788 (102) | y 696–736.6 | y 740.6–760.9 | 44 | 8 (27 to Prev/Next) | 0 | none |
| 844 × 390 | bar | 56–788 × 56–268 | x 262.9–581 | R 268–334 (66) | y 278–298.3 (1 line) | y 302.3–322.6 | 44 | 8 | 0 | none |
| 1440 × 900 | bar | 72–1048 × 56–844 | y 124.8–775.2 | column x 1120–1440 | y 72–155.7 | y 159.7–200.3 | 44 | 8 | 0 | none |

Captures: `design/prototypes/ui-portfolio/screenshots/s2-026-viewer-film-{poster,loading,playing,ended,error}-{320x568,390x844,844x390,1440x900}.png`. Prototype: `project.html?viewer=g-reception:8&vfilm=loading|playing|ended|error` (`&cc=1` captions on).

### 7.8 If CR-1 fails (fallback layout, PD-020; recorded, not built)
CR-1 is approved (`1e56ddc`), so this is the documented fallback only. If the portfolio.md v3 amendment were reverted to v2 (`67ddcb4`):
- **poster and loading:** the pill sits **centred on the poster** in the photo area (v2: opaque ink pill, 56 px high, natural width, the §7.5 fit rule does not apply), and the slot is empty. Tab order: … More > Play film > Prev > Next.
- **playing, paused and ended:** **identical to §7.2–§7.4.** F3 removes the pill together with the poster in one frame, and the controls then take the slot, so the playing state never depends on where the pill was.
- **error:** the poster returns with the pill hidden (F4: "error text below it, never over it"). The error text sits in R and Try again in the slot, as in §7.4.
