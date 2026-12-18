# Seed media budget validation (S2-006)

Source: the CC0 `budget-test` photos in `design/prototypes/_shared/` (licence log `LICENCES.md`, all rows CC0 1.0, PLACEHOLDER demo assets).
All numbers below are reproduced by `node src/lib/media/measure.mjs --sweep` (P-14); the same measurement runs in
`tests/unit/media/budget.test.ts`.

## Method

- Encoder: sharp 0.35.6 (build time only, ADR-0002 Amendment 1), `.rotate()` then `.resize({ width })`, AVIF `quality 60`, `effort 4`.
  Effort 9 was tried on the heaviest photo and did not reduce size (102.4 KB vs 101.1 KiB), so effort 4 is used.
- Chosen quality AVIF 60 (WebP 72, OG JPEG 80). The creative bar for photo quality is not numerically defined in the specs;
  60 is the quality used for every photo and is not tuned per photo.
- Unit: 1 KB = 1000 bytes (the stricter reading). KiB = bytes / 1024 is shown for reference. Budgets: hero 828 w AVIF <= 100 KB,
  thumbnail 640 w AVIF <= 40 KB, full view 1080 w AVIF <= 180 KB (C-0008-5 / C-0014-4; ADR-0014 hero row).
- No budget was relaxed by the builder.

## Measurements (all 5 `budget-test` photos, AVIF q60)

"max q within budget" is the highest AVIF quality (step 1, searched downward from 60) that meets that budget for that photo and role.

| photo | role | bytes | KB | KiB | limit KB | verdict | max q within budget |
|---|---|---|---|---|---|---|---|
| demo-architecture-ranakpur-carved-dome.jpg | hero 828 w AVIF | 103489 | 103.5 | 101.1 | 100 | EXCEEDS | 59 |
| demo-architecture-ranakpur-carved-dome.jpg | thumbnail 640 w AVIF | 62637 | 62.6 | 61.2 | 40 | EXCEEDS | 49 |
| demo-architecture-ranakpur-carved-dome.jpg | full view 1080 w AVIF | 164902 | 164.9 | 161.0 | 180 | PASS | 60 |
| demo-architecture-weathered-pots-window.jpg | hero 828 w AVIF | 61352 | 61.4 | 59.9 | 100 | PASS | 60 |
| demo-architecture-weathered-pots-window.jpg | thumbnail 640 w AVIF | 40871 | 40.9 | 39.9 | 40 | EXCEEDS | 59 |
| demo-architecture-weathered-pots-window.jpg | full view 1080 w AVIF | 94385 | 94.4 | 92.2 | 180 | PASS | 60 |
| demo-texture-dark-leaves.jpg | hero 828 w AVIF | 29851 | 29.9 | 29.2 | 100 | PASS | 60 |
| demo-texture-dark-leaves.jpg | thumbnail 640 w AVIF | 20020 | 20.0 | 19.6 | 40 | PASS | 60 |
| demo-texture-dark-leaves.jpg | full view 1080 w AVIF | 44010 | 44.0 | 43.0 | 180 | PASS | 60 |
| demo-texture-rippled-dunes-monochrome.jpg | hero 828 w AVIF | 15879 | 15.9 | 15.5 | 100 | PASS | 60 |
| demo-texture-rippled-dunes-monochrome.jpg | thumbnail 640 w AVIF | 10415 | 10.4 | 10.2 | 40 | PASS | 60 |
| demo-texture-rippled-dunes-monochrome.jpg | full view 1080 w AVIF | 26047 | 26.0 | 25.4 | 180 | PASS | 60 |
| demo-texture-submerged-wood.jpg | hero 828 w AVIF | 37759 | 37.8 | 36.9 | 100 | PASS | 60 |
| demo-texture-submerged-wood.jpg | thumbnail 640 w AVIF | 25381 | 25.4 | 24.8 | 40 | PASS | 60 |
| demo-texture-submerged-wood.jpg | full view 1080 w AVIF | 54063 | 54.1 | 52.8 | 180 | PASS | 60 |

Hero 828 w AVIF, per photo (bytes): dome 103,489 (EXCEEDS), pots 61,352, dark leaves 29,851, dunes 15,879, submerged wood 37,759.

## Result and decision OD-001 (planning/DECISIONS.md)

At the global AVIF q60, three photo/role pairs exceed a budget (see the table above; `budget.test.ts` pins this list exactly):

| photo | role | measured | limit | quality that would pass |
|---|---|---|---|---|
| ranakpur dome | hero 828 w | 103,489 B | 100 KB | q59 |
| ranakpur dome | thumbnail 640 w | 62,637 B | 40 KB | q49 (below the q58 floor) |
| weathered pots | thumbnail 640 w | 40,871 B | 40 KB | q59 |

OD-001 applied: no budget is relaxed.
- The dome is not shipped. It stays in the measured set as a documented heavy-photo sample, pinned as exceeding at q60.
- Rippled dunes (monochrome, 3:2 landscape, 828 w hero is 15,879 B) replaces it as the lighter hero photo. It is the strongest cinematic landscape of the two lighter candidates (dark leaves is the other).
- Per-image AVIF quality overrides are allowed only down to **q58** and only where a budget needs them (`QUALITY_FLOOR`, enforced by `avifQualityFor`).

### Quality overrides (complete list, pinned in tests/unit/media/budget.test.ts)

| seed | AVIF width | quality | reason |
|---|---|---|---|
| seed-weathered-pots | 640 w | 59 | 40,871 B at q60 exceeds 40 KB; 38,961 B at q59 |

Everything else uses q60.

### Shipped seed table (from seed-manifest.json; every rendition within budget, no exceptions)

| seed | 640 w AVIF (<= 40,000) | 828 w AVIF hero (<= 100,000) | 1080 w AVIF (<= 180,000) |
|---|---|---|---|
| seed-rippled-dunes | 10,415 | 15,879 | 26,047 |
| seed-weathered-pots | 38,961 (q59) | 61,352 | 94,385 |
| seed-submerged-wood | 25,381 | 37,759 | 54,063 |

## 1080 w full view

All five are <= 180 KB at q60 (largest: dome, 164,902 B).

## Shipped seed set

3 photos (rippled dunes, weathered pots, submerged wood; the dome is not shipped), each as AVIF + WebP at 320/640/828/1080/1440/1920 plus a 1200x630 OG JPEG: 39 files, 2,720,935 bytes (2.59 MiB) in `public/media-seed/`. Manifest: `src/lib/media/seed-manifest.json` (width, height, dominant colour, inline placeholder <= 300 bytes, focal point, draft alt text, quality overrides, provenance with `is_placeholder: true` and the licence row from `LICENCES.md`).

| seed id | source file | licence row | author |
|---|---|---|---|
| seed-rippled-dunes | demo-texture-rippled-dunes-monochrome.jpg | CC0 1.0 Universal (Public Domain Dedication) | milosz ebert (via Unsplash, uploaded to Wikimedia Commons) |
| seed-weathered-pots | demo-architecture-weathered-pots-window.jpg | CC0 1.0 Universal (Public Domain Dedication) | Igor Ovsyannykov (via Unsplash, uploaded to Wikimedia Commons) |
| seed-submerged-wood | demo-texture-submerged-wood.jpg | CC0 1.0 Universal (Public Domain Dedication) | Zugr (via Unsplash, uploaded to Wikimedia Commons) |

## Mobile hero reading

At 390 CSS px and DPR 2 a full-bleed hero needs 780 px, so the browser picks the 828 w candidate (design/ui/sections/hero.cinematic.md).
Shipped hero bytes at 828 w AVIF: dunes 15,879, pots 61,352, wood 37,759 (all <= 100,000); see the shipped table above.

## sharp stays out of the build

`src/lib/media/scan-build-output.mjs` scans `.cloudflare/output/v1/` (client assets and Worker bundle: 44 files at time of writing,
41 under `workers/default/assets/`) for `sharp`, `@img/sharp-*` and `libvips` (file names, text and binary contents). It throws on a
missing directory or 0 files. Run `REQUIRE_BUILD_OUTPUT=1 npm test` after `npm run build` to make the real-build check mandatory.

## Reproduce

```
node src/lib/media/measure.mjs --sweep      # table above
npm run media:seed                          # regenerates public/media-seed and the manifest (skips if unchanged)
npm run build && REQUIRE_BUILD_OUTPUT=1 npm test
```
