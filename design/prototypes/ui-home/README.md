# ui-home — S1-008 homepage and global shell prototype (ui-home-v1, ds-v1.1)

This is a static, self-contained HTML/CSS/JS prototype of the UB Photography home page and shell in the D1 Salon direction, built mobile first. It is a **design prototype, not production code**. Every brand fact is a visibly tagged PLACEHOLDER (G-10).

## Run
```
node design/prototypes/ui-home/serve.mjs          # http://127.0.0.1:4175/  (Node >= 20 built-ins only; bound to 127.0.0.1)
```
No package.json and no npm install are needed. The pages also open from `file://`, but use the server for correct `srcset` and font behaviour.

| Page | What it shows |
|---|---|
| http://127.0.0.1:4175/index.html | Home, Easel first (default composition) |
| http://127.0.0.1:4175/home-zero-testimonials.html | Home with zero testimonials (the section is not rendered) |
| http://127.0.0.1:4175/home-hero-first.html | Home with `hero.cinematic framed` first |
| http://127.0.0.1:4175/s-hero.html … s-signature, s-featured, s-collections, s-teaser, s-contact-cta, s-testimonials | Every layout variant of the 7 section types |
| http://127.0.0.1:4175/chapter-bar.html | ds-v1.1 chapter chip bar specimen (DEF-S1-007-01) |
| http://127.0.0.1:4175/inquiry-form.html | Inquiry form fragment with the dd/mm/yyyy date field (DEF-S1-002-08); try `?demo=errors` and `?demo=date` |

Query aids (prototype only, not part of the design):
- `?sheet=open`, `?menu=open`: open the contact sheet or the menu
- `?motion=reduce`: force reduced motion
- `?frame=3`, `?fullframe=1`: set the Easel frame or turn on full frame
- `?focusmap=1`: numbered Tab stops
- `?landmarks=1`: landmark boxes
- `?audit=1`: overflow badge
- `?eager=1`: load every image (used for full-page captures)

**Live Easel motion (Tiers 1–3):** the S1-006 prototype at `design/prototypes/motion-signature/` (its own server on port 4180). This prototype only draws the Easel's rest state, which is also the Tier 4 still, and does not copy or edit S1-006 files.

## Files
| Path | Role |
|---|---|
| `index.html`, `home-*.html`, `s-*.html`, `chapter-bar.html`, `inquiry-form.html` | Generated static pages (do not edit by hand) |
| `css/tokens.css` | Generated from `design/design-system/tokens.json` by `tools/build-tokens-css.mjs` |
| `css/site.css` | Prototype stylesheet: mobile base, then 600 / 768 / 1024 / 1440 enhancements |
| `js/site.js` | Dialogs, Easel Tier 4 swaps, carousels, motion switch, form validation, capture aids |
| `assets/img/` + `assets/renditions.csv` | Resized demo renditions (no originals shipped), made by `tools/resize.ps1` (Windows GDI+) |
| `assets/fonts/` | Instrument Serif 400 / italic and Instrument Sans variable (woff2), with OFL licence texts |
| `tools/build-pages.mjs` | Regenerates every page from shared shell and section templates: `node design/prototypes/ui-home/tools/build-pages.mjs` |
| `tools/measure.mjs` | Designer measurements (overflow, first viewport, type, targets, weight, LCP, sheet/menu keyboard). Output: `screenshots/measure.json` |
| `tools/capture.mjs`, `tools/find-overflow.mjs` | Working captures (`screenshots/`) and an overflow finder |
| `serve.mjs` | Static server on port 4175 |

The tools use Playwright 1.66 from the npx cache (`npx -y playwright@1.66 --version` fetches it), or `PW_MODULE=<path to playwright package>`. Nothing is installed into the project.

Single captures can use the brief's command, for example:
`npx -y playwright@1.66 screenshot --viewport-size="390,844" http://127.0.0.1:4175/index.html ui-home-390-chromium.png`

## Image formats and budget
Production serves AVIF (with WebP/JPEG fallbacks) from the S2 pipeline. This prototype serves **JPEG files at the same widths as a conservative stand-in**: JPEG is heavier than AVIF at equal quality, so the measured weights are upper bounds. LCP: `wedding-hands-held-ceremony-4x5-828.jpg`, 96,228 B (target AVIF ≤ 100 KB). See `design/ui/pages/home/README.md` §5 for the measured page weight.

## Image licences and credits
Every photograph is CC0 1.0 Universal (public domain dedication), from Wikimedia Commons and originally published on Unsplash. The full records (source URLs, licence text, release notes, alt text) are in `design/prototypes/_shared/LICENCES.md`. All images are used as **PLACEHOLDER demo imagery only**, never as UB Photography's or a client's work. Identifiable people do not appear (hands only, faces out of frame).

| Rendition prefix | Photographer | Commons file page | Unsplash original |
|---|---|---|---|
| wedding-hands-held-ceremony | Saad | https://commons.wikimedia.org/wiki/File:Groom_takes_bride%27s_hand_in_India_(Unsplash).jpg | https://unsplash.com/photos/EeN8KSwYMjw |
| event-prayer-candles | Igor Ovsyannykov | https://commons.wikimedia.org/wiki/File:Burning_Prayer_Candles_(Unsplash).jpg | https://unsplash.com/photos/SmnfIVyT-UE |
| architecture-jal-mahal-jaipur | Bhushan Sadani | https://commons.wikimedia.org/wiki/File:Jaipur,_India_(Unsplash).jpg | https://unsplash.com/photos/sHlYyhfD5Hc |
| landscape-gurudongmar-lake-peaks | Sudarshan Bhat | https://commons.wikimedia.org/wiki/File:Gurudongmar_Lake,_India_(Unsplash).jpg | https://unsplash.com/photos/avFAINgEOQ0 |
| product-spices-flatlay-dark | Kirsty Hughes | https://commons.wikimedia.org/wiki/File:Fragrant_Spices_(Unsplash).jpg | https://unsplash.com/photos/PRm0l_NcpFs |
| wedding-mehndi-hands-ritual-plate | Pablo Heimplatz | https://commons.wikimedia.org/wiki/File:Groom_hands_in_India_(Unsplash).jpg | https://unsplash.com/photos/3lW7xgA6gp4 |
| event-lamp-flame-dark | Hans Vivek | https://commons.wikimedia.org/wiki/File:Inner_Flame_(Unsplash).jpg | https://unsplash.com/photos/UiMkBvDQSAA |
| event-firework-burst-night | Adam Whitlock | https://commons.wikimedia.org/wiki/File:Fireworks_over_water_(Unsplash).jpg | https://unsplash.com/photos/4D19wPnXD2w |
| wedding-bridal-bouquet-roses | Orio Nguyen | https://commons.wikimedia.org/wiki/File:Flowers_2_(Unsplash).jpg | https://unsplash.com/photos/pTrHHGrxeOE |
| event-sparkler-sparks-dark | Jenu Prasad | https://commons.wikimedia.org/wiki/File:Detail_of_burning_sparkler.jpg | https://unsplash.com/photos/WMVUz2xVkyg |
| landscape-tea-hill-munnar | Bhupesh Talwar | https://commons.wikimedia.org/wiki/File:Munnar,_India_(Unsplash).jpg | https://unsplash.com/photos/-lk96OJC_qc |
| architecture-brick-arcade-dehradun | Aman | https://commons.wikimedia.org/wiki/File:Forest_Research_Institute,_Dehradun,_India_(272763).jpg | https://unsplash.com/photos/tbqRvplP_20 |
| product-wire-wrapped-pendant | Michael Kelly | https://commons.wikimedia.org/wiki/File:Twisted_wire_jewelry_(Unsplash).jpg | https://unsplash.com/photos/51j9zGKT074 |

Licence: https://creativecommons.org/publicdomain/zero/1.0/legalcode.en. CC0 does not clear trademark, publicity or property rights (CC0 §4).

## Font licences
Instrument Serif and Instrument Sans are licensed under the SIL Open Font License 1.1. The texts are in `assets/fonts/OFL-instrumentserif.txt` and `assets/fonts/OFL-instrumentsans.txt`. The fonts were copied from `design/prototypes/ui-directions/` (read only).
