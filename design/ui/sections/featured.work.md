# featured.work — layouts and states

Spec version: **ui-home-v1.2** (S2-020, ds-v1.2; was ui-home-v1.1, S2-019, approved at 091ed4d, REV-S2-019-01). Specimen: `s-featured.html`. On the home page it is Room I, stacked, on the wall.
**v1.2 change note (S2-020; PD-012, PD-014; source REV-S2-019-01 DEF-S2-019-02):** the §3 motion list is copied verbatim from `design/motion/variants.md` §3. v1.1 listed a "rise" reveal that does not exist in the registry, and `reveal.fade`, which is not allowed for this type. Nothing else changed.
v1.1 deltas: the catalogue number field is `catalogue_no` (§1.1, PD-007); the de-duplication rule against the Easel and its Studio hint (§1.2, DEF-S1-008-03); the credit moves outside the card link (§6, REV-S1-008-01 designer decision 4). Layouts, sizes and themes are unchanged.

## 1. Fields (content model §4.3)
`heading` (T1 80, default "On the wall"), `intro` (T2 300/4), `project_ids` (1–12, order set by the owner), `cta`
(optional link to Work, "See all work"). Each card renders the project's `cover`, `catalogue_no` ("No.", §1.1), `category`, `title` and `year`, plus the credit taken from the cover's media item.

**DEF-S1-002-02.** The card shows its own story's cover, and "No. 06" is that story's catalogue number.

### 1.1 Catalogue number `catalogue_no` (v1.1, PD-007)
| | |
|---|---|
| Field | `project.catalogue_no`: a positive integer on the project document. It replaces the v1 spec name `number`. |
| Source | **Derived and read-only.** Assigned once, in the transaction of the project's first publish, as the high-water mark + 1. Never edited by the owner, kept on republish, unpublish, rollback and restore, and never freed by deletion (PD-007). The seed assigns 1, 2, 3 … in seed first-publish order. |
| Display format | `"No. "` + the number padded to **at least two digits**: 1 → "No. 01", 9 → "No. 09", 12 → "No. 12", 123 → "No. 123" (never truncated). One space after the full stop; in markup the space is a normal space, and the label never breaks between "No." and the digits (`white-space: nowrap` on `.no`). |
| Where shown | Card wall label (`.no-row`: "No. 06 · Weddings"), the Easel wall label, the hero wall label, and the card link's accessible name (§6). |
| Draft or never published | A project without `catalogue_no` cannot appear in this section (only published projects render). Studio previews of an unpublished project show "No. —" with the hint "The number is given when the story is first published." |
| Studio | Shown read-only in the project editor's side panel ("Catalogue No. 06 · given at first publish"); not a form field, so it is absent from the owner-editable schema. |

### 1.2 No photograph twice on one page (v1.1, DEF-S1-008-03)
**Rule:** on a page that also has a `signature.experience` (the Easel), `featured.work` skips every project whose `cover` media item is one of that Easel's `source_media`. The comparison is by media item id, so a different crop of the same photograph also counts as the same photograph. The skip happens at render time; the stored `project_ids` list keeps its order and is not edited.
- The remaining projects keep the owner's order and the layout re-flows exactly as in the "Partial" state (§5).
- If every chosen project is skipped, the section resolves to empty and is **not rendered** (§5), with the Studio banner below.
- The rule also applies to `hero.cinematic` (its `media`) on the same page. It does not apply across pages.
- **Studio hint** (S2-008 / S4 page builder), shown under the project picker, per skipped project, in `type.fine` with the info glyph:
  > "<Project title> is not shown here because its cover is already a print on the Easel above. Pick another story, or change its cover."

  When all are skipped, the section's preview banner reads: "This section is hidden: every story you picked is already on the Easel. Pick other stories."
- **Demo content (prototype):** the Easel shows the covers of stories No. 01–05; Room I shows **No. 06–08**, with three photographs that appear nowhere else on the page (`tools/structure.mjs` → `images`: 0 repeats on `index.html`, `home-zero-testimonials.html` and `home-hero-first.html`).

## 2. Layouts × breakpoints
| Layout | 320 / 390 | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|
| **stacked** (default) | One card per row. Mat at full content width (390: 350 wide, 4:5); label below. | Two columns of cards (mat 4:5, label below) | The "hang line": the print takes 5/12, alternating left and right; the label sits beside it at the bottom, in the opposite columns | Same, in the 1344 container |
| **mosaic** | Same as stacked | First card full width, then 2 columns | First card 7/12 (tall), the next two stacked in 5/12 | Same |
| **carousel** | Horizontal scroller, cards 85vw, scroll-snap, Prev/Next + "n of m" below. Manual only, no autoplay. | Cards 45vw | Cards ≈ 30vw; 3 visible plus a peek | Same |

Cards with 1 project: the stacked and mosaic layouts render the single card at the stacked size. A carousel with 1 project renders as stacked, with no controls.
The "See all work" link sits after the cards as a line button.
"+n" (more projects) appears only on overflow, when the section holds more projects than the layout shows (12 max). This is DEF-S1-002-04.

## 3. Themes, motion
- **Themes:** wall (default), smoke, ink.
- **Motion (v1.2, DEF-S2-019-02):** `none`, `reveal.stagger`, `reveal.exposure`. Copied verbatim from `design/motion/variants.md` §3, row `featured.work` (l.73, unchanged since `bff462f`; ADR-0017 part F; also identical at the S2-018 approved `a6ae2b2`). The registry binds this list from variants.md §3, never from this file (PD-014). The home composition uses `none` (prototype). Tier 4 and reduced motion show the rest state.
- **Carousel scroll:** smooth scroll only when motion is allowed; otherwise it jumps.

## 4. Images
- Covers use the 4:5 crop at 320/480/828. Each thumb is ≤ 40 KB at 640 (ADR-0014).
- `sizes`: `calc(100vw - 64px)` below 768, 45vw at md, 40vw at lg. At DPR 1 and 390 the browser picks 480 w (28–29 KB each in the JPEG stand-in).
- All covers are lazy and never preloaded.

## 5. States
| State | Behaviour |
|---|---|
| Loading | Mats are drawn with the dominant colour. |
| Empty (no published projects among `project_ids`) | The section is not rendered. |
| Partial (some unpublished) | Only the published projects render, and the layout re-flows. |
| Error | Per card: the dominant-colour box with text intact. |

## 6. Accessibility
- **Card link (v1.1, SC 2.4.4):** the print and the label block are one link. Its accessible name is **exactly the story label and the title**, for example "No. 06, Two rings, one morning". It is set as `aria-label="<catalogue label>, <title>"`, rendered from the same two fields that print the visible "No. 06" and the H3, so it cannot drift from them (`aria-labelledby` was rejected: it joins the parts with a space, giving "No. 06 Two rings, one morning" with no pause, and a visually hidden comma is read as "No. 06 , …" in Chromium and, being absolutely positioned, widened the page inside the carousel scroller). Both visible strings are substrings of the name, so speech input ("click No. 06", "click Two rings") works (SC 2.5.3). The category, year and "View the story" cue are inside the link but are not part of the name; the meta line (category · year) is the link's description (`aria-describedby`).
- **Credit outside the link (v1.1):** the credit ("Photo: … · CC0 1.0 via Wikimedia Commons") is a sibling `p.credit` after the link, inside the same list item. It stays visible below the print at every width: below 1024 it follows the label block; at ≥ 1024 in the stacked layout it sits in the print's own columns directly under the mat (cols 2–7, or 7–12 for even cards), via the list item's 12-column grid and a `subgrid` link. It is never read as part of the link and is not focusable.
- **Markup:** `<li class="card-item"><a class="card" href="…" aria-label="No. 06, Two rings, one morning" aria-describedby="f-t0-m"><div class="mat"><img alt=""></div><div class="wall-label"><span class="no-row"><span class="no">No. 06</span> · Weddings</span><h3 id="f-t0">…</h3><span class="meta" id="f-t0-m">…</span><span class="link-view">View the story</span></div></a><p class="credit">Photo: …</p></li>`. The cover's `alt` stays empty inside the link, because the title names the destination (the photograph is described on the story page).
- Carousel: `aria-roledescription="carousel"`; Prev and Next are buttons that are `aria-disabled` at the ends. The scroller can be scrolled by keyboard and by swipe. Focus stays on the button.
- Targets: whole card ≥ 44; Prev/Next 44×44.
