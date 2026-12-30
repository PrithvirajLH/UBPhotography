# Home section types: layout registry (S1-008, ui-home-v1.1)

Status: **ui-home-v1.1** (S2-019 attempt 1), draft for creative re-review. ui-home-v1 was approved at 3a2b7a7 (REV-S1-008-01, 92.5). Design system: ds-v1.1 (`design/design-system/tokens.json`, unchanged by v1.1).

v1.1 deltas in this folder: `teaser.link` DOM order (teaser.link.md §2.1, DEF-S1-008-01); `teaser.link` layout enum without `overlay` (PD-008, §3 below); `featured.work` `catalogue_no` (PD-007), the no-repeat rule against the Easel (DEF-S1-008-03) and the credit outside the card link (featured.work.md §1.1, §1.2, §6). The prototype change table is in `design/prototypes/ui-home/README.md`.
Direction: D1 Salon (UD-003), default palette `salon`, accent `sindoor`. The palette options salon.stone and neel are not used.

This folder specifies the seven home section types, covering every layout variant at every breakpoint. The S2 registry
task (S2-009) turns it into the schema. Field names and limits come from `planning/sprints/S0-content-model.md` §4.2–4.4. Where this folder recommends a change to that model, the change is marked **Recommendation** and is not applied here.

| Section type | Layouts (default first) | Spec | Specimen page |
|---|---|---|---|
| `hero.cinematic` | framed, split, full-bleed | [hero.cinematic.md](hero.cinematic.md) | `s-hero.html`, `home-hero-first.html` |
| `signature.experience` | stage-full, stage-inset | [signature.experience.md](signature.experience.md) | `s-signature.html`, `index.html` |
| `featured.work` | stacked, mosaic, carousel | [featured.work.md](featured.work.md) | `s-featured.html` |
| `collections.strip` | strip, grid | [collections.strip.md](collections.strip.md) | `s-collections.html` |
| `teaser.link` | media-left, media-right, text-only (`overlay` removed, upcast to media-left; PD-008) | [teaser.link.md](teaser.link.md) | `s-teaser.html` |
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
- **No text on photographs** (D1). Headings, captions, credits and controls sit on the wall or the mat, never over pixels of a photograph. That rule is why `teaser.link` has no `overlay` layout and `caption_display` has no `overlay` value (§3, PD-008) and why the film Play pill sits under the poster, not on it.
- **Wall label.** Every print has a wall label (`components/matted-print.md`) below it, or beside it at ≥ 1024 where the layout says so. The label holds the story number and category ("No. 02 · Events and festivals"; the number is the project's derived, read-only `catalogue_no`, shown as "No. " + at least two digits, PD-007, featured.work.md §1.1), the title, an optional caption and the credit. "No." always means a story (project). A frame inside a story is only ever "n of m" (in the Easel rail and the viewer). This is DEF-S1-002-02.
- **Section motion.** Every section accepts `motion` from the closed set in `design/motion/variants.md`: `none` plus the variants listed per type. Each variant has a Tier 4 equivalent, which is the rest state with nothing hidden. The prototype renders every section at `none`, so captures never hide content. The S1-006 prototype shows live motion.
- **Images.** Renditions come from the S2 image pipeline in AVIF, with WebP and JPEG fallbacks, at widths 320/480/640/828/1280/1920 (ADR-0014). The prototype serves JPEG files of the same widths as a conservative stand-in, because JPEG is heavier than AVIF at equal quality. While a photo loads, its box shows the photo's dominant colour (`--wait`). The box has fixed `width`/`height` attributes, so CLS = 0.
- **States.** Every section defines loading, empty and error behaviour. "Empty" never draws an empty box: a section whose required content resolves to nothing is **not rendered** (no heading, no gap). The owner sees why in the UB Studio preview banner ("This section is hidden: no published projects"). The Studio side is S2-008.
- **Placeholders (G-10).** Every invented fact carries a visible `PLACEHOLDER` tag (type.tag, `--placeholder` role). No client names, testimonials, awards, phone numbers or email addresses are invented.

## 3. Overlay values and Q7: **resolved by PD-008** (v1.1)

Q7 is closed. PD-008 (planning/DECISIONS.md, accepted) adopted the S1-008 recommendation: both `overlay` values are **removed** from the S2 enums, each with an upcaster applied on read, and `hero.cinematic` `full-bleed` is **kept**.

| Stored value | Upcast on read to | Why | Decision (PD-008) |
|---|---|---|---|
| `teaser.link.layout = overlay` | `media-left` | Text over a photograph breaks D1's rule and fails contrast on bright Indian outdoor screens | Removed; enum is `media-left` · `media-right` · `text-only`; upcaster `overlay → media-left` |
| `caption_display = overlay` (media items) | `below` | Same rule | Removed; enum is `below` · `none`; upcaster `overlay → below` |
| `hero.cinematic.layout = full-bleed` | — (not upcast) | Viewport-wide matted print at ≥ 768, identical to framed below 768: a real composition, not text on a photo | **Kept** |

Studio never offers a removed value. In the prototype, `s-teaser.html` keeps one specimen of a stored legacy `overlay` value, rendered as its upcast result (media-left); the markup carries `data-stored-layout="overlay"` so a reviewer can check it. tokens.md §17 Q7 records the same resolution. The S2 registry task (S2-009) implements the enums and upcasters.

## 4. Content limits honoured by the layouts

The layouts are drawn at the content model's maximum lengths. A T1 60-character title wraps to at most 3 lines at 320. A T2 300/4 body is at most 4 paragraphs. None of these is truncated with an ellipsis: titles wrap, and the layouts grow taller. Two bounded exceptions to "wrap and grow" (v1.2, S2-014 rework; REV-S2-020-01 ruling 4, PD-018):
1. **Chapter chips** (S3-015) are bounded by `size.chip.maxWidth` (240 px): a long label wraps to two lines inside the 44 px chip and is **never truncated** (`chapter-bar.md` §1; the 40-character label limit always fits two lines). The full label is also the chapter heading.
2. **Collapsed viewer caption** (S3-011): when a caption plus credit is taller than the viewer's caption reservation (102 px, or 66 px below 400 px tall), the caption is clamped with an ellipsis to 2 lines (1 line in the compact cap) and the credit row to 1 line, with a 64 × 44 **More** button; the PLACEHOLDER tag is never truncated, and the full text stays in the DOM for screen readers (`components/viewer.md` §4.1, `../pages/project/viewer.md` §2). This is the only ellipsis on public pages.

## 5. S3 portfolio section types (S2-014, ui-portfolio-v1; additive rows)

Draft for creative review (S2-014 attempt 1). Specimen pages live in `design/prototypes/ui-portfolio/`. Motion lists are copied verbatim from `design/motion/variants.md` §3; theme lists from content model §14.5. Page compositions: `design/ui/pages/{work,collection,project,films}/`.

| Section type | Layouts (default first) | Motion (variants.md §3) | Theme (default first) | Spec | Specimen page |
|---|---|---|---|---|---|
| `work.index` | grid, list | `none`, `reveal.stagger` | wall, smoke, ink | [work.index.md](work.index.md) | `s-work-index.html`, `work.html`, `work-list.html`, `work-empty.html` |
| `collection.projects` | grid, list, mosaic | `none`, `reveal.stagger` | wall, smoke, ink | [collection.projects.md](collection.projects.md) | `s-collection-projects.html`, `collection.html` |
| `films.index` | feature-first, grid, list | `none`, `reveal.stagger` | ink, smoke | [films.index.md](films.index.md) | `s-films-index.html`, `films.html` |
| `text.block` | standard, narrow, two-column | `none`, `reveal.fade` | wall, smoke, ink | [text.block.md](text.block.md) | `s-text-block.html` |
| `story.media` | inset, full-bleed, offset-left, offset-right, pair, triptych | `none`, `reveal.exposure`, `drift.depth` | wall, smoke, ink | [story.media.md](story.media.md) | `s-story-media.html` |
| `gallery.grid` (+ viewer) | uniform, masonry, filmstrip, editorial | `none`, `reveal.stagger` | wall, smoke, ink | [gallery.grid.md](gallery.grid.md), viewer: `../pages/project/viewer.md` | `s-gallery-grid.html`, `project.html?viewer=…` |
| `film.feature` | inset, full-bleed | `none`, `reveal.fade` | ink, smoke | [film.feature.md](film.feature.md), states: `../pages/films/player-states.md` | `s-film-feature.html`, `film-states.html` |
| `project.credits` | list, columns | `none`, `reveal.fade` | wall, smoke, ink | [project.credits.md](project.credits.md) | `s-project-credits.html` |
| `project.next` | banner, card | `none`, `reveal.exposure` | wall, smoke, ink | [project.next.md](project.next.md) | `s-project-next.html` |

Notes for these rows: the §2 shared rules apply unchanged (no text on photographs, wall labels, closed motion sets, states, placeholders). Chapterable types (content model §13.1): `text.block`, `story.media`, `gallery.grid`, `film.feature`; their chapter-start treatment is in `text.block.md` §2.1. Truncation rules: §4 (chips wrap, never truncate; the collapsed viewer caption is the one ellipsis).
