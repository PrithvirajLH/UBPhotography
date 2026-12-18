# Home section types: layout registry (S1-008, ui-home-v1)

Status: draft for creative review (S1-008 attempt 1). Design system: ds-v1.1 (`design/design-system/tokens.json`).
Direction: D1 Salon (UD-003), default palette `salon`, accent `sindoor`. The palette options salon.stone and neel are not used.

This folder specifies the seven home section types, covering every layout variant at every breakpoint. The S2 registry
task (S2-009) turns it into the schema. Field names and limits come from `planning/sprints/S0-content-model.md` §4.2–4.4. Where this folder recommends a change to that model, the change is marked **Recommendation** and is not applied here.

| Section type | Layouts (default first) | Spec | Specimen page |
|---|---|---|---|
| `hero.cinematic` | framed, split, full-bleed | [hero.cinematic.md](hero.cinematic.md) | `s-hero.html`, `home-hero-first.html` |
| `signature.experience` | stage-full, stage-inset | [signature.experience.md](signature.experience.md) | `s-signature.html`, `index.html` |
| `featured.work` | stacked, mosaic, carousel | [featured.work.md](featured.work.md) | `s-featured.html` |
| `collections.strip` | strip, grid | [collections.strip.md](collections.strip.md) | `s-collections.html` |
| `teaser.link` | media-left, media-right, overlay (renders media-left), text-only | [teaser.link.md](teaser.link.md) | `s-teaser.html` |
| `contact.cta` | panel, banner, inline | [contact.cta.md](contact.cta.md) | `s-contact-cta.html` |
| `testimonials` | stack, single, carousel | [testimonials.md](testimonials.md) | `s-testimonials.html`, `home-zero-testimonials.html` |

Specimen pages live in `design/prototypes/ui-home/`. Each block on a specimen page carries a visible "SPECIMEN" tag that names the type, layout and theme. Those tags are prototype labels only and are not part of the design.

## 1. Breakpoints and shared geometry

| Name | Range | Margin `m` | Mat | Grid | Header |
|---|---|---|---|---|---|
| base | 320–599 | 20 (`layout.margin.base`) | 12 (`image.mat.base`) | 4 col, gutter 16 | 56, wordmark + Contact + Menu |
| sm | 600–767 | 20 | 12 | 4 col | 56; the Easel stage becomes viewport − 80 |
| md | 768–1023 | 32 (`layout.margin.md`) | 16 | 8 col, gutter 24 | 56 |
| lg | 1024–1439 | 48 (`layout.margin.lg`) | 18 | 12 col, gutter 32; container 1344 | 72, inline nav |
| xl | ≥ 1440 | 48; track capped at `layout.container.max` | 18 | 12 col | 72 |

The specs list widths 320, 390, 768, 1024, 1440 and 1920. The values 360, 375 and 414 follow the base rules, and so do the overflow captures at all nine widths (`screenshots/ui-home-<w>-audit-chromium.png`, measured in `screenshots/measure.json`, 0 overflows across 12 pages × 9 widths).

## 2. Rules shared by every section type

- **Themes.** Every section accepts `theme` ∈ {`surface.wall`, `surface.smoke`, `surface.ink`}, rendered through `[data-surface]` roles (tokens.md §2). On the home page, two adjacent sections never share smoke or ink. Wall may repeat, separated by `layout.sectionGap`.
- **No text on photographs** (D1). Headings, captions, credits and controls sit on the wall or the mat, never over pixels of a photograph. That rule is why `teaser.link overlay` renders as `media-left` (§3) and why the film Play pill sits under the poster, not on it.
- **Wall label.** Every print has a wall label (`components/matted-print.md`) below it, or beside it at ≥ 1024 where the layout says so. The label holds the story number and category ("No. 02 · Events and festivals"), the title, an optional caption and the credit. "No." always means a story (project). A frame inside a story is only ever "n of m" (in the Easel rail and the viewer). This is DEF-S1-002-02.
- **Section motion.** Every section accepts `motion` from the closed set in `design/motion/variants.md`: `none` plus the variants listed per type. Each variant has a Tier 4 equivalent, which is the rest state with nothing hidden. The prototype renders every section at `none`, so captures never hide content. The S1-006 prototype shows live motion.
- **Images.** Renditions come from the S2 image pipeline in AVIF, with WebP and JPEG fallbacks, at widths 320/480/640/828/1280/1920 (ADR-0014). The prototype serves JPEG files of the same widths as a conservative stand-in, because JPEG is heavier than AVIF at equal quality. While a photo loads, its box shows the photo's dominant colour (`--wait`). The box has fixed `width`/`height` attributes, so CLS = 0.
- **States.** Every section defines loading, empty and error behaviour. "Empty" never draws an empty box: a section whose required content resolves to nothing is **not rendered** (no heading, no gap). The owner sees why in the UB Studio preview banner ("This section is hidden: no published projects"). The Studio side is S2-008.
- **Placeholders (G-10).** Every invented fact carries a visible `PLACEHOLDER` tag (type.tag, `--placeholder` role). No client names, testimonials, awards, phone numbers or email addresses are invented.

## 3. Overlay rendering rules (DEF-S1-007-02) and Q7

| Stored value | D1 renders as | Why | Recommendation for S2 |
|---|---|---|---|
| `teaser.link.layout = overlay` | `media-left` | Text over a photograph breaks D1's rule and fails contrast on bright Indian outdoor screens | Remove from the enum; upcaster `overlay → media-left` |
| `caption_display = overlay` (media items) | `below` | Same rule | Remove; upcaster `overlay → below` |
| `hero.cinematic.layout = full-bleed` | Viewport-wide matted print at ≥ 768, identical to framed below 768 | It is a real composition, not text on a photo | **Keep** |

In the prototype, `s-teaser.html` shows a stored `overlay` rendering as media-left. The markup carries `data-stored-layout="overlay"` so a reviewer can check it.
Q7 is recorded in tokens.md §17. The S2 registry task decides whether to adopt these recommendations.

## 4. Content limits honoured by the layouts

The layouts are drawn at the content model's maximum lengths. A T1 60-character title wraps to at most 3 lines at 320. A T2 300/4 body is at most 4 paragraphs. None of these is truncated with an ellipsis: titles wrap, and the layouts grow taller. The exceptions are the chapter chips (S3-015), which truncate at `size.chip.maxWidth` and show the full label in the chapter heading.
