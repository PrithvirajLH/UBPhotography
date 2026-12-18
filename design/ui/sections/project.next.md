# project.next — layouts and states

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Specimen: `design/prototypes/ui-portfolio/s-project-next.html`. Project docs only (max 1). Component: `components/project-card.md` (next variant).

## 1. Fields (content model §4.3 #13)
`mode` (`auto` · `manual`), `project_id` (manual). **auto** = the next published project in Work order (`position`), wrapping to the first after the last; a project never links to itself. The card always shows the target's own cover and "No." (DEF-S1-002-02).

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **banner** (default) | one block link: matted thumb 96 × 120 (`size.thumb.next`, 6 px mat) left, text right: "NEXT · No. 02 · Events and festivals" (`type.label`), title (`type.display.m`), year, "View the next story →"; ≥ 96 tall | same | thumb 160 wide (mat 8) | 12-col: thumb cols 4–5, text cols 6–10, title 40 px | as 1024 |
| **card** | the print card (project-card.md print variant) with "NEXT ·" before the number | card 350 wide | card 60 % width, centred | 40 % width, centred | as 1024 |

The credit of the cover sits after the link (outside it), `type.fine`.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink`. The prototype story uses smoke so the end of the story reads as a separate room after the ink contact band.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.exposure`** (the cover, then its label).

## 4. States
| State | Behaviour |
|---|---|
| default | as §2 |
| manual target unpublished | falls back to auto (Studio warns) |
| only one published project | not rendered |
| hover / focus / active | project-card.md §3; banner: the whole row is one target, ring around it |

## 5. Keyboard, touch, ARIA
One block link. Name "Next story, No. 02, A night of small flames" (`aria-label` from the same fields as the visible text), description = the meta line. A visually hidden H2 "Next story" labels the section.

## 6. Content limits
Target title T1 100 (wraps up to 4 lines beside the 96 px thumb at 320; the row grows).

## 7. Tokens
`size.thumb.next`, `image.mat.pair`, `elevation.print.rest`, `type.label|display.m|fine`, `space.10|11`, `--accent-text`, focus ring.
