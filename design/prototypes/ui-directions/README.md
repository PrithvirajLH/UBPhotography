# UI direction prototypes (S1-002): D1 Salon · D2 Projection Room · D3 Almanac

> **PLACEHOLDER.** These prototypes are for design review. The wordmark, words, numbers and contact details are
> placeholders. The photographs are CC0 demonstration images (S1-001), credited on every page; they are **not** UB
> Photography's or any client's work. Nothing is sent anywhere, and no phone number, WhatsApp chat or email opens.

Spec and recommendation: `design/ui/directions/README.md` (D1 recommended). Research: `design/ui/research.md`.

## 1. Run (Node only: no package.json, no npm install)
From the repository root:
```
node design/prototypes/ui-directions/serve.mjs
```
Then open:
- Overview with the three homes side by side at 390 × 844: http://127.0.0.1:4173/
- D1: http://127.0.0.1:4173/d1/home.html · http://127.0.0.1:4173/d1/story.html
- D2: http://127.0.0.1:4173/d2/home.html · http://127.0.0.1:4173/d2/story.html
- D3: http://127.0.0.1:4173/d3/home.html · http://127.0.0.1:4173/d3/story.html

`serve.mjs` uses only `node:http`, `node:fs`, `node:path` and `node:url`, binds to **127.0.0.1**, serves only this folder,
and takes an optional port (`node serve.mjs 5000`). Node ≥ 20. The pages use a classic `defer` script (no ES modules, no
fetch), so they also open directly from disk (`file://…/d1/home.html`). The server is the recommended route because the
Playwright commands below use it.

### Review hooks (URL query; the Playwright CLI cannot click)
| Query | Effect |
|---|---|
| `?sheet=open` | opens the Contact sheet (WhatsApp, Call, Send an inquiry, Email) |
| `?menu=open` | opens the mobile menu |
| `?form=error` · `?form=loading` · `?form=success` | shows that inquiry-form state |
| `?reduced=1` | forces reduced motion (Tier 4 behaviour; the only animation is the sheet entrance) |
| `?eager=1` | capture mode only: loads every image eagerly and decodes it synchronously, so full-page captures show every photo (production pages keep `loading="lazy"` and `decoding="async"`) |

## 2. Screenshot command (no project install; browsers from S0-008)
```
npx -y playwright@1.66 screenshot -b chromium --wait-for-timeout=1200 --viewport-size="390,844" http://127.0.0.1:4173/d1/home.html d1-home-390-chromium.png
```
Add `--full-page`, `?eager=1` and `--wait-for-timeout=3500` for whole-page captures. File names follow `<prototype>-<w>-<browser>.png`.
The wait lets large images finish their async decode (1200 ms for one viewport, 3500 ms for a full page); without it a capture can show the image's dominant
colour (the designed loading state) instead of the photo.

## 3. Folder
| Path | What |
|---|---|
| `index.html` | overview page (three homes in 390 × 844 frames, links to states) |
| `d1/`, `d2/`, `d3/` | `home.html`, `story.html` (generated) and `style.css` (hand-written, mobile-first) |
| `shared/base.css` | structural shell shared by all three: header, Contact sheet, menu, form, focus, skip link, PLACEHOLDER banner |
| `shared/proto.js` | dialogs, placeholder-channel notes, form validation states, review hooks (2.8 KB gzip, no dependencies) |
| `assets/img/` | 121 resized JPEG working copies (see §4) and `assets/renditions.csv` |
| `assets/fonts/` | 9 woff2 files and their OFL licence texts (see §6) |
| `tools/build.mjs` | generates the six HTML pages from one shell (`node tools/build.mjs`; Node built-ins only) |
| `tools/resize.ps1` | makes the image working copies with Windows' built-in GDI+ (`powershell -ExecutionPolicy Bypass -File tools/resize.ps1`) |
| `tools/contrast.mjs` | recomputes every contrast pair (`node tools/contrast.mjs --md`) |
| `tools/check-layout.mjs` | designer self-check: overflow, first-viewport photo and Contact, text sizes, targets, bytes at 9 widths (§7) |
| `screenshots/` | designer working captures (not review evidence; the creative reviewer captures its own into `evidence/screenshots/S1-002/`) |

## 4. Images: provenance and budgets
- **Source:** the read-only originals in `design/prototypes/_shared/assets/demo-*.jpg` (3629–3840 px). Licence: CC0 1.0,
  one row per file in `design/prototypes/_shared/LICENCES.md` §3, where source URL, author and draft alt text are
  recorded. Rows are referenced here, not duplicated (LICENCES §4 rule 2). 21 of the 30 photos are used.
- **Working copies:** `tools/resize.ps1` crops around a recorded focal point (orig, 4:5, 16:9, 21:9) and resizes to 320,
  480, 640, 828, 1280 and 1920 w. Each file is saved at the highest JPEG quality (80 down to 40) that fits the ADR-0014
  budget for its width. `assets/renditions.csv` lists every file with bytes, quality, crop and focal point. The 3840 px
  originals are never loaded by a page.
- **JPEG is a stand-in for AVIF/WebP (ADR-0008).** The LCP heroes are within the AVIF budget even as JPEG:
  D1 96,228 B, D2 96,185 B, D3 93,537 B (≤ 100 KB at 828 w). Desktop heroes are D2 186,572 B and D3 188,255 B at 1920 w,
  and D1 165,218 B at 1280 w (≤ 200 KB). A few high-texture thumbnails exceed the 40 KB thumbnail rung as JPEG
  (`event-paper-lanterns-canopy-640.jpg` 51.7 KB, `architecture-brick-arcade-dehradun-640.jpg` 44.1 KB). These are the
  S1-001 `budget-test`-type textures, and production AVIF must be re-measured (directions README Q6).
  `wedding-hands-held-ceremony-16x9-1920.jpg` (212 KB) exists but no page uses it.
- Thumbnail contexts cap `srcset` at 640 w, so dense screens never pull hero-sized files into small tiles.

## 5. Working screenshots (`screenshots/`, Chromium unless named)
For each of `d1`, `d2`, `d3` × `home`, `story`:
- first viewport: `<d>-<page>-320-chromium.png` (320 × 640), `<d>-<page>-390-chromium.png` (390 × 844), `<d>-<page>-1440-chromium.png` (1440 × 900)
- full page: `<d>-<page>-full-320-chromium.png`, `<d>-<page>-full-390-chromium.png`, `<d>-<page>-full-1440-chromium.png`
For each direction's home: `<d>-home-sheet-390-chromium.png`, `<d>-home-sheet-1440-chromium.png`,
`<d>-home-menu-390-chromium.png`, `<d>-home-form-error-390-chromium.png`, `<d>-home-form-success-390-chromium.png`,
`<d>-home-390-webkit.png`, `<d>-home-390-firefox.png`. Plus `index-1440-chromium.png`.
Total 58 files (about 47 MB of PNG; full-page 1440 captures are 2.4–4.9 MB each). Self-check logs: `screenshots/selfcheck-<browser>.txt`.

## 6. Fonts (self-hosted woff2, latin subset as served by Google Fonts on 2026-12-17)
No third-party JavaScript library is vendored. Fonts are the only third-party files.

| File | Family / weight | Bytes | Version (Google Fonts API) | Downloaded from | Licence |
|---|---|---|---|---|---|
| `instrument-serif-400.woff2` | Instrument Serif 400 | 21,032 | v5 | https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjg.woff2 | OFL 1.1 (`OFL-instrumentserif.txt`) |
| `instrument-serif-400-italic.woff2` | Instrument Serif 400 italic | 22,128 | v5 | https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7M.woff2 | OFL 1.1 |
| `instrument-sans-var.woff2` | Instrument Sans, variable wght | 30,092 | v4 | https://fonts.gstatic.com/s/instrumentsans/v4/pxiTypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr0SZe1Q.woff2 | OFL 1.1 (`OFL-instrumentsans.txt`) |
| `barlow-condensed-600.woff2` | Barlow Condensed 600 | 22,308 | v13 | https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuQ.woff2 | OFL 1.1 (`OFL-barlowcondensed.txt`) |
| `barlow-400.woff2` | Barlow 400 | 22,196 | v13 | https://fonts.gstatic.com/s/barlow/v13/7cHpv4kjgoGqM7E_DMs5.woff2 | OFL 1.1 (`OFL-barlow.txt`) |
| `barlow-500.woff2` | Barlow 500 | 22,008 | v13 | https://fonts.gstatic.com/s/barlow/v13/7cHqv4kjgoGqM7E3_-gs51os.woff2 | OFL 1.1 |
| `schibsted-grotesk-700.woff2` | Schibsted Grotesk 700 | 25,148 | v7 | https://fonts.gstatic.com/s/schibstedgrotesk/v7/JqzK5SSPQuCQF3t8uOwiUL-taUTtarVKQ9vZ6pJJWlMNxcYwSMhv.woff2 | OFL 1.1 (`OFL-schibstedgrotesk.txt`) |
| `source-serif-4-400.woff2` | Source Serif 4 400 | 20,088 | v15 | https://fonts.gstatic.com/s/sourceserif4/v15/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjihdqnhtdDg.woff2 | OFL 1.1 (`OFL-sourceserif4.txt`) |
| `source-serif-4-400-italic.woff2` | Source Serif 4 400 italic | 20,092 | v15 | https://fonts.gstatic.com/s/sourceserif4/v15/vEF02_tTDB4M7-auWDN0ahZJW1ge6NmXpVAHV83Bfb_US2D2QYxoUKIkn98pRl9tDMQC.woff2 | OFL 1.1 |
Per-direction totals: D1 73,252 B · D2 66,512 B · D3 65,328 B (each ≤ 80 KB, 2 families). The OFL permits embedding and
redistribution with the licence. The licence texts come from the projects' repositories (URLs inside each `OFL-*.txt`)
or from google/fonts.

## 7. Designer self-check results (`tools/check-layout.mjs`; not QA or review evidence)
The script is run with the Playwright 1.66 library that `npx -y playwright@1.66` already cached (no install):
```
node design/prototypes/ui-directions/tools/check-layout.mjs "%LOCALAPPDATA%/npm-cache/_npx/<hash>/node_modules/playwright" http://127.0.0.1:4173 chromium
```
It covers 6 pages × 9 widths (320, 360, 375, 390, 414, 768, 1024, 1440, 1920) plus 390 × 844 at DPR 2.75. Results on
2026-12-17, in Chromium, Firefox and WebKit: **0 combinations with horizontal overflow, a hidden Contact button, a missing
first-viewport photo, body text < 16 px, or a target < 24 px.** Body text measured 17 px; secondary text ≥ 14 px.
Transfer with no scroll (Chromium, includes lazy images inside the browser's load-ahead distance):

| Page | 390 DPR 1 | 390 DPR 2.75 | Budget (ADR-0014) |
|---|---|---|---|
| D1 home / story | 350 KB / 271 KB | 577 KB / 598 KB | home ≤ 700, other ≤ 900 |
| D2 home / story | 259 KB / 327 KB | 549 KB / 684 KB | same |
| D3 home / story | 354 KB / 422 KB | 636 KB / 818 KB | same |
These are localhost lab numbers with JPEG stand-ins, labelled as emulation. They are not device or field data.
