# teaser.link — layouts and states

Spec version: ui-home-v1 (S1-008). Specimen: `s-teaser.html`. The home page uses three teasers:

| Room | Teaser | Theme | Layout | Image |
|---|---|---|---|---|
| III | Films | ink | media-left | Firework poster (16:9) with the Play pill under it |
| IV | Commissions (services) | wall | media-right | Mehndi print |
| V | The photographer (about) | wall | media-left | Lamp-flame print, labelled "Demo image in place of the owner's portrait" (PLACEHOLDER) |

Each of these teasers carries a print, so the services and about rooms are not text-only runs (DEF-S1-002-05). The two extra prints are lazy and outside the load budget (see `design/ui/pages/home/README.md` §5).

## 1. Fields (content model §4.3)
| Field | Limit | Notes |
|---|---|---|
| `heading` | T1 80 | H2 |
| `body` | T2 300/4 | |
| `media` | optional image, or a film poster when the target is a film | |
| `target` | internal page/project/film or external URL | |
| `cta_label` | T1 40 | Default "Read more" |
| `layout` | closed set | See §2 |

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **media-left** (default) | Print first (mat full content width, 4:5 or 16:9 for film), wall label, then room · heading · body · link | 8-col grid: print 4 cols, text 4 cols | 12-col: print cols 1–6, text 8–12, bottom-aligned | In the container |
| **media-right** | Same order as media-left (print first) on phones, so the image always leads | Mirrored | Mirrored | Mirrored |
| **overlay** | **Rendered as media-left** (DEF-S1-007-02, sections/README.md §3) | Same | Same | Same |
| **text-only** | Room · heading · body · link, measure ≤ 60ch | Text at cols 3–8 | Text at cols 4–10 | Same |

- **Film teaser:** the poster is a matted 16:9 print. The Play pill ("Play film 3:20", `radius.pill`, the approved D1 pattern) sits below the print, in the wall label, never over the photograph. The pill links to the Films page. No video loads on the home page.
- **About teaser:** no portrait, client names or awards appear until the owner supplies them. The prototype's demo image is visibly labelled as a stand-in.

## 3. Themes, motion
- **Themes:** wall, smoke, ink.
- **Motion:** `none`, `reveal.rise` and `reveal.fade`. Tier 4 shows the rest state.

## 4. Images
- 4:5 at 320/480/828. Film posters are 16:9 at 640/828/1280.
- `sizes` is `calc(100vw - 64px)` below 768, 45vw at md, and 46vw at lg. All lazy.

## 5. States
| State | Behaviour |
|---|---|
| Media missing | Renders as text-only, with no empty frame. |
| Target unpublished | The teaser is hidden, and Studio warns the owner. |
| Loading / error | Dominant-colour box. |

## 6. Accessibility
- The link text is the CTA label ("See the services"), followed by an arrow glyph that is `aria-hidden`. Labels are unique on the page.
- The Play pill is a link whose name is "Play film 3:20 Demo". It is 56 tall.
- The poster's alt text describes the frame.
