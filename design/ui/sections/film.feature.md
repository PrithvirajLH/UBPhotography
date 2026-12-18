# film.feature — layouts and states

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Specimen: `design/prototypes/ui-portfolio/s-film-feature.html`; every player state: `film-states.html` and **`design/ui/pages/films/player-states.md`**. Chapterable in project docs. Motion: `design/motion/portfolio.md` §4 (F1–F7).

## 1. Fields (content model §4.3 #11)
`video` (MediaRef, role `film`; **P**), `title` (T1 100; **P**), `synopsis` (T2 400/6), `credits_ref` (`project` · `none`). From the media item: `poster` (image, may be the LCP), `duration_s`, `provider` (`mux` · `youtube`), `text_tracks`, `transcript`, `has_speech`.

## 2. Anatomy (390, inset, ink)
```
┌ mat 12 (paper) ─────────────────────┐   poster print 16:9: photo 326 × 183, <img> with width/height
│  poster                              │   no text, icon or scrim on the poster (D1)
└──────────────────────────────────────┘
( ● Play film 2:40 )                       Play pill below the print: 56 tall, radius.pill, sindoor disc, <button>
Plays from YouTube (youtube-nocookie…)     only for provider youtube (privacy note, type.fine)
FILM · 2:40                                wall label: type.label
A night of small flames                    title: type.display.m (H2; H3 under a chapter heading)
A short film from the story…               synopsis: type.body
Poster: Photo … · CC0 … PLACEHOLDER        credit: type.fine --muted
Film credits →   Transcript →              links (44 tall): to #credits (credits_ref = project) and to the transcript
```
- **Tap-to-play facade.** The pill is the control (keyboard and screen readers). A tap on the poster does the same for pointer users; the poster itself is not focusable, so there is one control in the accessibility tree.
- **The Play pill sits below the poster, never on it.** This follows the approved home pattern (`teaser.link.md` §4, REV-S1-008-01) and D1's no-text-on-photographs rule. `matted-print.md` ds-v1.2 (poster row) already states this. Only the viewer film item (`viewer.md` §2) keeps the pill on the poster; see **CR-1** in `pages/project/viewer.md` §8.

## 3. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **inset** (default) | print 280 wide (photo 256 × 144) | print 350, photo 326 × 183 | print 75 % of the track, centred; label under it, same width | print cols 2–8 (mat 18), label cols 9–12 bottom-aligned | as 1024 |
| **full-bleed** | mat spans the viewport, photo 296 × 166 | photo 366 × 206 | viewport wide | container wide (1344), label cols 4–9 under it | as 1024 |

Player chrome (when playing) sits **under** the picture inside the mat: a 44 px seek row and a 48 px button row, then a reserved 2-line caption band (player-states.md §2). Total added height at 390: 44 + 46 + 41 = about 131 px, reserved only after Play (the facade-to-player swap changes the section height once, on a visitor action, never during scrolling; S3-012 may reserve it from the start if CLS on tap is counted, see player-states.md §5).

## 4. Themes and motion
- Theme: `surface.ink` (default), `surface.smoke`.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.fade`** (the content wrapper). The facade swap and player states are instant (portfolio.md F1–F6; no poster fade).

## 5. States
Summary (full table with names, focus and announcements: player-states.md §3): **poster** → **loading** (pill reads "Loading film", `aria-disabled`, static disc) → **playing** (chrome under the picture; focus to Pause if it was on the pill) ⇄ **paused** → **ended** (last frame stays; "Play film again"); **captions on/off** (`aria-pressed`); **error** (poster stays, text and "Try again" below); **YouTube facade** (no third-party request before the tap). **No autoplay, with or without sound.**

## 6. Keyboard, touch, ARIA
Pill `<button>` "Play film 2:40" (`aria-describedby` → the YouTube note when present). Player controls: native buttons, 44 × 44: "Pause film" / "Play film", "Captions" (`aria-pressed`), "Mute" (`aria-pressed`), "Full screen"; seek is a slider ("Seek", `aria-valuetext="0:42 of 2:40"`, ←/→ 5 s, 44 px tall row). Tab order: seek → play/pause → captions → mute → full screen.

## 7. Content limits
title T1 100 (wraps); synopsis T2 400/6; duration from `duration_s` (m:ss); captions ≤ 4 tracks.

## 8. Tokens
`image.aspect.film`, `image.mat.*`, `elevation.print.rest`, `radius.pill`, `color.sindoor`, `color.ink`, `color.night.text|muted`, `color.line.ink`, `color.sindoor.lamp` (captions-on indicator, 6.23:1 on ink), `type.label|display.m|body|fine`, `size.target.min`, focus ring (light on ink).
