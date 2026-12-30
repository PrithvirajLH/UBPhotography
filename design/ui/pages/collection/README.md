# Collection page — composition and budget (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review. Prototype `design/prototypes/ui-portfolio/collection.html` ("Landscapes", PLACEHOLDER). Sections: `../../sections/collection.projects.md`, `gallery.grid.md` (masonry), the approved `hero.cinematic` and `contact.cta`.

## 1. Composition (390 first; content model §4.4 collection seed)
| # | Section | Layout | Theme | Notes |
|---|---|---|---|---|
| 1 | `hero.cinematic` | framed | wall | cover print + wall label; **H1 = collection title** |
| 2 | `text.block` | narrow | wall | collection intro about the landscape work (PLACEHOLDER; v1 wrongly reused wedding story text, DEF-S2-014-09) |
| 3 | `collection.projects` (pinned) | grid | wall | "Stories in this collection" + "4 stories" (`show_count`); at ≥ 1024 the four cards hang 2 × 2 (collection.projects.md §2) |
| 4 | `gallery.grid` | masonry | wall | "Selected photographs": 7 photographs, opens the viewer |
| 5 | `contact.cta` | banner | ink | "Planning a journey like this?" |

## 2. First viewport at 390 × 844
Header · hero print (photo 366 × 458) = **LCP** (`landscape-tea-hill-munnar-4x5`, 828 w at DPR 2.75, 102,559 B stand-in, over the 100 KB rung budget by 2.5 %; production AVIF is well under) · wall label · H1.

## 3. Weight at load (measured 390 × 844)
| DPR | Total | Images (count) | Image bytes |
|---|---|---|---|
| 1 | 286,259 B | 5 | 72,244 |
| 2.75 | **690,678 B** (≤ 921,600) | 5 | 476,663 |

C-0007-4: 5 images at load; per full scroll 1 hero + 4 covers + 7 gallery tiles.

## 4. Contact ≤ 2 taps
Header Contact → sheet → 4 channels (measured), plus the banner.

## 5. States and accessibility
Empty collection: collection.projects.md §4. Masonry tiles keep their attribute ratio (CLS 0). Focus order: skip → wordmark → Contact → Menu → cards → gallery tiles → banner. One H1.
