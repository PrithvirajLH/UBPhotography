# Films page — composition and budget (S2-014, ui-portfolio-v1)

- **Status:** draft for creative review. Prototype `design/prototypes/ui-portfolio/films.html`. States: [player-states.md](player-states.md). Section: `../../sections/films.index.md` (feature-first, ink).
- Placeholder: films, titles, durations and credits are demo PLACEHOLDER content; no demo video is licensed (posters are CC0 demo photographs).

## 1. Composition (390 first)
| # | Section | Layout | Theme | Content |
|---|---|---|---|---|
| 1 | `films.index` (pinned) | feature-first | ink | **H1 "Films"** + intro; feature = "A night of small flames" (Mux facade, plays in place); then 5 film cards linking to their stories (2 are YouTube items beyond the Mux cap, labelled "· YouTube") |
| 2 | `contact.cta` (approved home type) | banner | wall | "Want a film of your day?" + Contact |

No `hero.cinematic`: the films themselves are the first image. The page is ink, so the posters read as a screening room, distinct from the wall pages.

## 2. First viewport at 390 × 844
Header (Contact 117 × 44) · H1 · intro · feature poster print (photo 366 × 206) = **LCP** (`wedding-hands-held-ceremony-16x9`, 828 w at DPR 2.75, 90,710 B stand-in; 640 w at DPR 1) · Play pill below at about y 560 · wall label. At ≥ 1024 the pill moves to the top of the wall-label column beside the poster (1440 × 900: y ≈ 525–580, first viewport; DEF-S2-014-08).

## 3. Weight at load (measured 390 × 844, cold, uncompressed text, JPEG stand-ins)
| DPR | Total | Images (count) | Image bytes |
|---|---|---|---|
| 1 | 401,573 B | 6 | 195,017 |
| 2.75 | **608,735 B** (≤ 921,600) | 6 | 402,179 |

Posters declare `sizes="(min-width:1024px) …, (min-width:768px) …, 300px"`; before this density cap the page loaded the 1280 w posters at DPR 2.75 and measured 988,414 B (over). CSS 87,248 · JS 45,190 · fonts 51,124 (2 files) · HTML 22,994. Player script loads only on Play (Mux player or the YouTube iframe, both after the tap; not counted at load). C-0007-4: 6 images at load, 6 posters per full scroll.

## 4. Contact ≤ 2 taps
Header Contact (tap 1) → sheet → WhatsApp / Call / Send an inquiry / Email (tap 2); the banner CTA at the end is a second route. Film cards lead to stories, which carry the inline contact CTA.

## 5. Accessibility
Focus order: skip → wordmark → Contact → Menu → feature Play pill → feature links → film cards → contact banner. One H1. Posters inside card links have `alt=""` (the link name carries the film title and duration); the feature poster has alt "Poster for the film …". Targets ≥ 44 (measured). Reduced motion: reveals visible from first paint; the facade has no motion in any tier.
