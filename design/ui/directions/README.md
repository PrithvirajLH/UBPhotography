# S1-002 — Three visual directions and the recommendation

- **Task:** S1-002 · **Author:** ui-ux-designer · **Date:** 2026-12-17 · **Artifact label:** `ui-dir-v1`
- **Directions:** [D1 Salon](D1/README.md) · [D2 Projection Room](D2/README.md) · [D3 Almanac](D3/README.md)
- **Research:** [`../research.md`](../research.md) (14 cited references, principle taken from each, imitation check)
- **Prototypes:** `design/prototypes/ui-directions/` (run instructions in its README; Node only, no install)
- **Status:** ready for independent creative review. Self-checks below are not approval.
- **Placeholders:** every brand fact (wordmark, name styling, copy, phone, WhatsApp, email, city, services, counts, years)
  is PLACEHOLDER. Every photo is a CC0 demo image (S1-001), credited on the image and not UB Photography's work. No
  client, testimonial, award or publication appears anywhere.

## 1. What every direction shares (the fixed shell, from binding decisions)
| Decision | How the prototypes implement it |
|---|---|
| UD-001 mobile first | Each direction was designed at 390 × 844 first; the desktop layout is a media-query enhancement of the same HTML |
| UD-002 D2 Pattern A | One **Contact** button in the 56 px sticky header, visible on every page at every width. It opens a modal sheet (bottom sheet < 768 px, right panel ≥ 768 px). Without JS it links to `#contact` |
| UD-002 D3 order | Sheet and contact section list **WhatsApp → Call → Send an inquiry (form) → Email**, with WhatsApp visually primary. Every channel is ≤ 2 taps from any page (tap 1: Contact; tap 2: channel) |
| UD-002 D5/D6/D9 | No prices; city/region only (PLACEHOLDER); testimonials section absent until the owner supplies real, permissioned quotes |
| P1 photography first | One real (CC0 demo) photograph fills the first viewport at 390 × 844 in all three. No loader |
| ADR-0014 budgets | ≤ 2 font families and ≤ 80 KB woff2 in all three (measured); mobile LCP image ≤ 100 KB; home ≤ 700 KB at load (measured even at DPR 2.75 with JPEG stand-ins) |
| S1-003 Concept C | The home hero keeps the Easel geometry (56 px header; stage 390 wide; photo as DOM `<img>`). D1 is native to it; D2/D3 adapt it (§3) |
| Section registry (S0-005 §4.3) | Each mock section maps to a registry type and layout variant (each direction's §6) |

## 2. How the three differ (AC: typography pairing, colour system and grid differ)
| | **D1 Salon** | **D2 Projection Room** | **D3 Almanac** |
|---|---|---|---|
| Metaphor | Gallery wall, matted prints, wall labels, rooms | Screening room, contact sheet, reels | Field almanac, numbered figures, index |
| Type pairing | Instrument Serif (display) + Instrument Sans (text) | Barlow Condensed 600 caps (display) + Barlow (text) | Schibsted Grotesk 700 (display/UI) + Source Serif 4 (text) |
| Contrast of pairing | High-contrast serif headline over neutral grotesk | Condensed sans over sans, one superfamily, cinematic caps | Heavy grotesk headline over serif reading text (inverse of D1) |
| Fonts (measured woff2) | 71.5 KiB, 3 files | 65.0 KiB, 3 files | 63.8 KiB, 3 files |
| Colour system | Light: warm wall `#F2EEE6`, ink, **sindoor vermilion** `#A3241A` for action | Dark: projection black `#0E0E0D`, screen white, **safelight amber** `#F2A63A` | Mid: cotton paper `#EDE8DD`, **neel indigo** `#1F2846`, **turmeric** `#E8A923` on indigo |
| Contrast pairs / failures | 22 / 0 | 18 / 0 | 21 / 0 |
| Grid at 390 | 4 columns, 20 px margins; prints inside the margins with a 12 px mat | Full-bleed photos; 2-column contact sheet with 2 px gutters; text at 16 px margins | 6 columns, 16 px margins, 8 px gutters; images bleed off one edge |
| Grid at 1440 | 12 columns, alternating prints on one hang line | 4-column contact sheet, full-bleed hero, 7/5 text | 12 columns with a left index rail |
| Image treatment | Matted print + soft shadow; label below | Full-bleed, no edge; edge-print caption | One-sided bleed; "Fig. n" serif caption |
| Wordmark (placeholder) | `UB │ PHOTOGRAPHY` serif monogram + spaced caps | Boxed `UB` + `PHOTOGRAPHY` condensed | `ub.` + italic serif `photography` |
| Photo visible, first viewport 390 × 844 (home / story) | 458 / 458 px | 488 / 488 px | 468 / 461 px |
| Home weight at load, 390 DPR 2.75 (JPEG stand-ins) | 577 KB | 549 KB | 636 KB |

## 3. Comparison (designer's assessment, 5 = best; the creative reviewer scores independently)
| Criterion | D1 | D2 | D3 | Notes |
|---|---|---|---|---|
| Photograph is the hero (PRD §4, P1) | 5 | 5 | 4 | D2's full-bleed frames are the largest; D1's mat frames and protects; D3's story starts with the title |
| Originality versus common portfolio idioms (R13) | 4 | 2 | 5 | Dark full-bleed is the commonest portfolio idiom. D3 is the most unusual; D1's wall labels and rooms are distinctive and calm |
| Fit with the approved Easel motion concept | **5** | 2 | 3 | D1's matted print *is* the Easel rest state; D2 loses the paper mat; D3's one-sided bleed fights the centred stage |
| Indian mobile context: bright outdoor screens, mid-range LCD | 5 | 2 | 4 | Dark-on-light with ≥ 11.8:1 text wins outdoors; D2 is glare-prone |
| Breadth across categories (weddings, events, landscapes, products, architecture) | 5 | 3 | 4 | D2 favours night/event work; D3 favours travel; the neutral wall suits all |
| Conversion clarity (Contact salience, WhatsApp primacy) | 5 | 5 | 4 | Vermilion and amber are the only saturated UI colours in D1/D2; D3's indigo Contact is strong but less singular |
| Films presence | 4 | 5 | 4 | D2's film treatment is the best |
| Reading comfort (stories, about) | 4 | 3 | 5 | D3's serif reading text |
| Budget headroom | 5 | 4 | 4 | D2 needs the widest images; D3's story is the heaviest page |
| Owner-run robustness (empty captions, unknown photo mix) | 5 | 4 | 3 | The almanac voice depends on captions and figure references the owner may not write |
| **Total (of 50)** | **47** | **35** | **40** | |

## 4. Recommendation: **D1 "Salon"**, with two borrowings
**Recommend D1 as the base direction for S1-004 (ADR-0016) and S1-007 tokens**, because:
1. **It is the same idea as the approved motion.** The Easel turns every photograph into a matted print resting in an
   easel. D1 makes the matted print the unit of the whole site, so the signature moment and the rest of the page speak
   one language at every tier, Tier 4 included. Neither D2 nor D3 achieves that without compromise (D2 §9, D3 §9).
2. **Mobile and India first (UD-001, PRD §3).** Dark-on-warm-light text at 14.86:1 is the most legible option on
   mid-range LCD phones in bright daylight. A single vermilion action colour (sindoor, culturally resonant without
   cliché) makes Contact the only saturated control on screen, and the warm neutral wall flatters weddings, festivals,
   landscapes, products and architecture alike.
3. **Distinctive without gimmicks.** Rooms, wall labels and a hang line give a recognisable identity that works with no
   motion at all, avoiding the dark full-bleed sameness of award-site portfolios (research R13).
4. **Owner-run and budget-safe.** It still looks finished with short or missing captions (the label is number + category
   + credit), it has the most budget headroom (577 KB home at DPR 2.75 with JPEG), and the shell is identical across
   directions, so nothing is lost.

**Borrow from D2:** the dark **`surface.ink` theme** (projection black, safelight-style accent mapped to D1 tokens) as a
closed theme option for `films.index`, `film.feature` and the contact band. Films then get D2's cinematic weight inside
D1. Theme options are provisional in S0-005 §4.2 (`surface.ink · surface.paper · surface.smoke`); S1-007 finalises names.

**Borrow from D3:** the **numbered index row** as the `list` layout of `work.index` / `featured.work` (number | title |
category · year | thumbnail), which suits agencies scanning depth on a phone. Use D1's typefaces, not Schibsted.

**What would change the recommendation:** if the owner states that films and night events are the core of the business,
D2's base becomes stronger. If the owner's work is mostly travel and editorial commissions, D3's. The orchestrator may
show the owner all three before S1-004 (S1-plan §5, optional input).

## 5. States covered in the prototypes
| State | Where | How to see it |
|---|---|---|
| Loading | Every image sits on its dominant colour until decoded; submit shows "Sending…" with `aria-busy` | Throttle the network, or `?form=loading` |
| Empty | Testimonials, portrait and client names are absent by design until supplied. Placeholder channels explain themselves in a live region instead of opening invented numbers | Tap WhatsApp / Call / Email in the sheet |
| Error | Inline field errors, error summary with links, `aria-invalid` | Submit the empty form, or `?form=error` |
| Success | Focused success panel (role status), "this prototype sends nothing" | Submit a valid form, or `?form=success` |
| Dialog open | Contact sheet; mobile menu | `?sheet=open`, `?menu=open` |
| Reduced motion / Tier 4 | All directions are complete with no motion; the sheet animation is removed | OS setting, or `?reduced=1` |

## 6. Self-check map (S0 retrospective P-02). Re-verified independently; not approval
| # | Acceptance criterion (tasks.json S1-002) | Status | Evidence |
|---|---|---|---|
| 1 | Three directions differ in at least typography pairing, colour system and grid; each designed at 390 before 1440 (UD-001) | met | §2 table; each `Dn/README.md` §2–§4 and §6 (390) before §7 (1440); stylesheets are mobile-first with `min-width` queries only (`design/prototypes/ui-directions/dn/style.css`) |
| 2 | Each 390 homepage shows a real licensed demo photograph and the always-visible Contact button above the fold at 390 × 844; sheet order WhatsApp, Call, Form, Email | met | Each `Dn/README.md` §6.1; screenshots `design/prototypes/ui-directions/screenshots/dn-home-390-chromium.png` and `dn-home-sheet-390-chromium.png`; order in `tools/build.mjs` `channels()`; measured by `tools/check-layout.mjs` (contact=true, hero=true at 320–414 in 3 engines) |
| 3 | Text/background pairs with computed ratios (≥ 4.5 body, ≥ 3 large/UI); body ≥ 16 px at 390 | met | Each `Dn/README.md` §3 (22 / 18 / 21 pairs, 0 failures), recomputed by `node design/prototypes/ui-directions/tools/contrast.mjs`; body measured 17 px (D1/D2) and ≥ 17 px (D3) by `check-layout.mjs` |
| 4 | Fonts named with licence and URL; woff2 estimate against ≤ 2 families / ≤ 80 KB | met | Each `Dn/README.md` §2: OFL 1.1, Google Fonts and GitHub URLs, measured bytes 73,252 / 66,512 / 65,328; OFL texts in `design/prototypes/ui-directions/assets/fonts/` |
| 5 | Every reference cited with URL and principle; nothing reproduced | met (self-declared) | `../research.md` §2 (R1–R14) and §4 imitation check; the creative reviewer checks independently |
| 6 | Placeholder brand facts and demo images labelled PLACEHOLDER; no invented clients, testimonials or awards | met | Banner on every page; per-image "PLACEHOLDER photo · author · CC0"; `ph` tags on every brand fact; footer credit; no testimonials/awards sections |
| 7 | Screenshots at 320, 390 and 1440 for each direction (Playwright) | met | `design/prototypes/ui-directions/screenshots/` (list in the prototype README §5) |
| 8 | Creative review of the recommended direction APPROVED ≥ 90 | not_met | Pending creative-reviewer |
| 9 | Review screenshots captured by creative-reviewer into `evidence/screenshots/S1-002/` | not_met | The reviewer's step; designer captures stay in the prototype folder and are not review evidence |

## 7. Open questions
1. **Q1 (owner, optional before S1-004):** does the owner prefer one of the three? Which share of the work is weddings,
   events/films, travel, or commercial? That mix is the main thing that could change §4.
2. **Q2 (orchestrator / S1-007):** confirm theme option names. Proposal: `surface.paper` (D1 wall), `surface.ink` (the D2
   borrowing), and `surface.smoke` (a mid-grey for product/architecture stories), to be specified in S1-007.
3. **Q3 (owner / legal, later):** may the official WhatsApp glyph be used on the WhatsApp row? The prototypes use a
   generic chat icon plus the word "WhatsApp" to avoid trademark use without guidance.
4. **Q4 (motion-designer, S1-005):** the D1 mat is 12 / 16 / 18 px at 390 / 768 / 1440. Please confirm it sits inside the
   Easel token range (8–16 at mobile, concepts §4.9a) and say what the desktop value should be.
5. **Q5 (planner, later):** Devanagari readiness. None of the chosen Latin faces include Devanagari, so a Hindi release
   needs an OFL companion font loaded only on Hindi routes. Record this against PRD §8.
6. **Q6 (S1-007):** the prototype renditions are JPEG stand-ins made with Windows GDI+. Production AVIF/WebP (ADR-0008)
   should be verified against the same budgets in S2.
