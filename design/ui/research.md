# S1-002 — Visual research: photography and portfolio design

- **Task:** S1-002 · **Author:** ui-ux-designer · **Date:** 2026-12-17 · **Artifact label:** `ui-dir-v1`
- **Use:** informs the three directions in `design/ui/directions/` (D1 Salon, D2 Projection Room, D3 Almanac).
- **Rule applied throughout:** each reference gives one *principle*. No layout, artwork, copy, logo or colour scheme is
  reproduced from any of them (§4 imitation check). Magic UI and Aceternity UI were not used as sources for these
  directions. They remain pattern references only, per the agent brief.
- **Honesty note on access.** All URLs were found or confirmed on 2026-12-17. For rows marked *(summary)* I read a search
  summary of the page, not the full page. The principle taken is general enough that this does not change the design,
  but the creative reviewer should know which rows those are.

## 1. Brief restated (what the research had to answer)
1. How do photography institutions make the *photograph* the hero, rather than the interface? (PRD §4: "curated digital
   exhibition")
2. How do photographers sequence a body of work into a story on a small screen? (P5 project stories)
3. How does a contact path stay ≤ 2 taps away without covering the photographs? (UD-002 D2 Pattern A, D3 order)
4. What do Indian visitors on mid-range Android phones and bright outdoor screens need? (PRD §3, UD-001)
5. Which patterns are so common in award-site photography portfolios that using them would make UB look like a
   template? (PRD §2.3)

## 2. References and the principle taken

| # | Reference (URL) | What it is | Principle taken | Used in | Not taken |
|---|---|---|---|---|---|
| R1 | Magnum Photos, *Theory & Practice* index — https://www.magnumphotos.com/theory-and-practice/ ; Gregory Halpern on editing and sequencing — https://www.magnumphotos.com/theory-and-practice/gregory-halpern-editing-and-sequencing/ *(summary)* | Photographers' essays on editing and sequencing | A body of work reads as a **sequence**, not a pile. Pairs and triptychs make meaning between images, and a sustained series matters more than one striking frame | Story mocks in all three directions alternate single / pair / wide / plates, so the owner's order carries the narrative. This maps to `story.media` `pair`/`triptych` (S0-005 §4.3) | Magnum's site layout, typography and black/white brand |
| R2 | V&A, *Gallery Text at the V&A: A Ten Point Guide* (2013 copy hosted by Boston University) — https://www.bu.edu/haa/files/2018/12/Gallery-Text-at-the-V-and-A-Ten-Point-Guide-Aug-2013.pdf ; V&A blog "Getting it write" — https://www.vam.ac.uk/blog/museum-life/getting-it-write *(summary)* | Museum guidance for writing labels | "Visitors have come to look at objects, not to read books on the wall": keep labels short, organise the information, and engage with the object | D1 **wall labels** (number, title, category, credit) under each print. Caption limits stay short (T1 200 in the content model). Body copy sits *between* photographs, never over them | Museum label layouts; V&A typography |
| R3 | Dayanita Singh, *Museum of Chance* (2013), MoMA collection record — https://www.moma.org/collection/works/221934 *(summary)* | Photographs held in movable teak structures and re-arranged by the artist ("photo-architecture") | The **arrangement is part of the work**, and it is meant to be re-arranged. The photograph is a physical object with an edge and a border | D1's matted print as the unit of design. The editable, reorderable section model (owner curates in UB Studio) is presented as curation, not as "content blocks" | Any of the artist's images, structures or book design |
| R4 | Museo Camera Centre for the Photographic Arts, Gurugram — https://museocamera.org/ *(summary)* | India's not-for-profit museum of photography | Indian audiences already know photography as **something you visit and look at**. An exhibition metaphor is familiar, not foreign | Supports the "curated exhibition" framing in D1 and the Recommendation | Its website design and identity |
| R5 | WhatsApp Help Center, "How to use click to chat" — https://faq.whatsapp.com/5913398998672934/ *(summary)* | Official `wa.me` link format | `https://wa.me/<full international number, no +, no spaces>?text=<prefill>` opens a chat without saving a contact. The prefill can carry the page or project title | Contact sheet row 1 (WhatsApp). The prototype shows `+91 XXXXX XXXXX` as PLACEHOLDER and never dials or opens an invented number | The green WhatsApp button artwork or logo (trademark). We use a generic chat glyph plus the word "WhatsApp" (open question Q3) |
| R6 | Nielsen Norman Group, "Bottom Sheets: Definition and UX Guidelines" — https://www.nngroup.com/articles/bottom-sheet/ *(summary)* | UX research on mobile sheets | Sheets suit **short, secondary tasks**. They need a visible close control, must be dismissible with back/Escape and by tapping the scrim, and should not stack | Contact sheet: native `<dialog>`, a 44 px Close button focused first, Escape, scrim tap, no nested sheets, focus returned to the Contact button | NN/g's visual examples |
| R7 | Material Design, Bottom sheets — https://m3.material.io/components/bottom-sheets/overview (reached via https://material.io/components/sheets-bottom) *(summary)* | Platform component guidance | Modal sheets use a **scrim**. On larger screens a bottom sheet becomes a **side sheet** | The sheet becomes a 420 px right panel from 768 px, and the scrim is 55 % black | Material's rounded-corner style, elevation tokens and colour |
| R8 | W3C, Understanding SC 2.5.8 Target Size (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | WCAG 2.2 | Targets ≥ 24 × 24 CSS px (we aim for 44). Inline links in sentences are exempt | Every control is ≥ 44 × 44. The Contact button is 44 px high, sheet rows are ≥ 64 px, form fields 48 px, submit 52 px. Checked by `tools/check-layout.mjs` (0 under 24 px) | — |
| R9 | W3C, Understanding SC 1.4.3 Contrast (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; SC 1.4.11 Non-text Contrast — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | WCAG 2.2 | 4.5:1 for text, 3:1 for large text and UI boundaries. Text over photographs must meet it in the worst case | Contrast tables in each direction (§3), recomputed by `tools/contrast.mjs`. Rule: **no text is set directly on a photograph**. Where a label touches a photo, it has a solid chip or a scrim with the worst case computed | — |
| R10 | W3C, Understanding SC 2.4.11 Focus Not Obscured (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | WCAG 2.2 | A sticky header must not hide the focused element | `scroll-padding-top` 72 px (mobile) and 88 px (desktop) under the sticky header in `shared/base.css` | — |
| R11 | web.dev, "Optimize Largest Contentful Paint" — https://web.dev/articles/optimize-lcp | Google's LCP guidance | The LCP image should be discoverable in the HTML, have high fetch priority and explicit dimensions, and never wait on JS | The hero `<img>` is the first image in `<main>`, has `fetchpriority="high"`, `width`/`height`, and art-directed `<picture>` sources. No loader, ever (P1) | — |
| R12 | Matthew Butterick, *Practical Typography*, "Line length" — https://practicaltypography.com/line-length.html | Typography reference | Comfortable reading needs roughly **45–90 characters** per line | Reading measures: about 40–45 characters at 390 px (accepted as the mobile floor for 17–18 px type) and ≤ 64–66 characters on desktop (`max-width` in each stylesheet) | — |
| R13 | Awwwards, Photography category — https://www.awwwards.com/websites/photography/ *(survey, browsed for patterns only)* | Award gallery of photography sites | What to **avoid** so UB does not look like a template. Recurring patterns: full-screen intro loaders, custom cursors, horizontal scroll-jacked galleries, giant type laid over photographs, and hover-only reveals | None of the three directions uses a loader, custom cursor, scroll-jacking, hover-only content or text over photographs | Every specific site in the gallery |
| R14 | WedMeGood vendor profile (Indian wedding marketplace), example listing — https://www.wedmegood.com/profile/Stories-by-Joseph-Radhik-518970 *(summary)* | How Indian couples discover wedding photographers | In the Indian wedding market, portfolios are organised as **real-wedding stories**, prices are often "on request", and first contact is a direct chat or call | Story-first IA, no prices (UD-002 D5), and WhatsApp first in the contact order. Weddings lead the demo featured set | The studio's work, name and copy. Nothing from the listing appears in the prototypes |

### Additional inputs (internal, binding)
- S1-003 motion concept C, "The Easel" (`design/motion/concepts.md` §1.2, §4.9, §4.9a, approved at `8ed9a9e`). Its rest
  state is a **matted print**: a 12 px mat, the photo always a DOM `<img>`, a stage of 390 × min(488, 78svh − 56), and a
  header of 56 px with Contact before the stage in DOM order. All three directions keep this geometry for the home
  hero, so the motion layer can sit on any of them (see each direction's §9).
- `design/prototypes/_shared/LICENCES.md` (S1-001): 30 CC0 demo photos with draft alt texts, used verbatim.

## 3. Findings that shaped all three directions
1. **The photograph needs an edge.** Exhibitions (R2, R3, R4) present photographs as objects: a print with a border, a
   label, and air around it. Full-bleed is not the only way to be "immersive". D1 is built on the edge, D2 deliberately
   removes it (the cinema frame), and D3 bleeds off one side only (the book page).
2. **Sequence beats grid.** R1 argues for designed sequences. Each story mock is a sequence of single → text → pair →
   wide → plates, not a uniform grid. Bento grids and uniform card grids were rejected.
3. **Contact must be visible but must not sit over photographs.** Pattern A (UD-002 D2) puts one Contact button in the
   sticky header, never floating over the image (R6, R7). The sheet order is WhatsApp, Call, Form, Email (UD-002 D3),
   with WhatsApp visually primary in every direction.
4. **Bright outdoor screens favour dark-on-light text with high contrast**, and reading text works best at ≥ 17 px. All
   directions set body at 17–18 px with ratios ≥ 11.8:1 for primary text. D2 is the exception by design (a dark UI) and
   is scored down for outdoor legibility in the comparison.
5. **The budget shapes the art direction.** At ≤ 100 KB for the mobile hero and ≤ 700 KB for home (ADR-0014), a direction
   that needs several large images above the fold, video backgrounds or texture overlays fails before it is built. All
   three show **one** photograph above the fold at 390 × 844, and fonts are ≤ 72 KB.
6. **Award-site sameness (R13)** comes from interaction gimmicks more than from layout. The identity therefore has to
   come from typography, colour roles and image treatment, which work at Tier 4 with no motion at all.

## 4. Imitation check (self-declared; the creative reviewer checks independently)
- No reference site's layout was traced, measured or recreated. The three compositions come from three physical
  metaphors: a gallery wall with matted prints (D1), a screening room with contact sheets (D2), and a printed field
  almanac with numbered figures (D3).
- No copy is taken from any reference. All headlines are original working copy and labelled PLACEHOLDER.
- No logo or artwork is reproduced. The wordmarks are typographic placeholders set in OFL fonts. Icons are simple line
  drawings made for the prototype, and there is no WhatsApp logo.
- Colours were chosen from material references: a gallery wall, sindoor vermilion, a safelight, neel indigo and
  turmeric. No palette is sampled from a reference site.
