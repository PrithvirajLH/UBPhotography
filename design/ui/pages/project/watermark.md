# Watermark — specification (UD-004 F5, S2-014, ui-portfolio-v1)

- **Status:** draft for creative review. Pipeline contract: content model §13.2 (rendition profiles `wm-responsive-<w>`, `wm-og`; setting `watermark{enabled, position}`). Builder task: the media pipeline task that implements §13.2 (S3).
- **Prototype:** `design/prototypes/ui-portfolio/wm-1080.html`, `wm-1920.html`, `wm-og.html`, `wm-master.html`. Captures `ui-portfolio-wm-{1080,1920,og,master}.png` (working, git-ignored).
- **Placeholder:** the mark is a **typographic placeholder** ("UB / PHOTOGRAPHY" in Instrument Serif and Sans), not a logo. When the owner supplies a logo the geometry below stays and only the master raster changes.

## 1. Geometry (per rendition, computed from the rendition width W)
| Property | Value | At 1080 w | At 1440 w | At 1920 w | OG 1200 × 630 |
|---|---|---|---|---|---|
| Mark width | **14 % of W** (height follows the master ratio 1.784 : 1) | 151 × 85 px | 202 × 113 | 269 × 151 | **168** × 94 (14 % of 1200) |
| Margin from the two nearest edges | **3 % of W** (both axes use W, so the inset is equal) | 32 px | 43 | 58 | **36** |
| Opacity | **0.55** (mark drawn at 100 %, composited at 55 %) | | | | |
| Position | **bottom-right** (default) · **bottom-left** (setting `watermark.position`) | | | | |
| Minimum | never below 120 px wide; on a portrait rendition the mark still uses 14 % of W | | | | |

- **Two-tone mark.** Letters in paper (#F3EEE5) with a thin ink (#1B1A17) outline (`paint-order: stroke`, outline 1.6 % of the mark height) and a hairline between "UB" and "PHOTOGRAPHY". On light photographs the ink outline carries it; on dark photographs the paper fill does; on busy photographs both do. No box, no shadow, no scrim.
- **Placement is on the whole frame**, never on a crop: renditions are encoded from the whole frame and the mark is composited there. Templates that show a 4:5 or 16:9 crop of a ≥ 1080 w rendition (object-fit) may crop the mark on screen; the file itself always carries it. This is accepted: the mark protects files that leave the site.
- **Owner choice of corner.** Bottom-right suits most frames (subjects tend to sit on the thirds, and the caption order reads left to right). The owner picks bottom-left per site in Settings when their framing habitually puts detail bottom-right. Per-image position is out of scope in v1 (OQ-8).

## 2. Which renditions carry it (watermark enabled)
| Rendition | Watermarked |
|---|---|
| 320, 640, 828 w (thumbnails, phone prints) | no |
| LQIP, dominant colour | no |
| **1080, 1440, 1920 w** (`wm-responsive-<w>`; viewer and desktop prints) | **yes** |
| **OG 1200 × 630** (`wm-og`; social previews) | **yes** |
| originals (private R2 bucket) | no (never served) |

So a phone visitor on the page sees clean 828 w prints (the density cap in `story.media.md` §6), and the viewer at 1080+ and every shared preview carry the mark.

## 3. Mock-ups (3 photographs × 1080 and 1920, plus OG)
Photographs: **light** `landscape-desert-dunes-blue-sky` (sky and sand), **dark** `event-lamp-flame-dark` (lamp on black), **busy** `architecture-ranakpur-carved-dome` (carved stone, high detail). Each at 1080 w and 1920 w with the mark bottom-right, plus each in bottom-left (v1.1, DEF-S2-014-10: `wm-1080.html` and `wm-1920.html` now show all six figures, 3 photographs × 2 corners; v1 showed only the dark photograph bottom-left).
- Light: the ink outline reads on bright sand; the mark sits on sand, clear of the dune ridge.
- Dark: the paper fill reads on black; bottom-right sits in empty dark; bottom-left sits near, not on, the lamp (an example of when the owner should keep bottom-right).
- Busy: both tones together keep the letters separate from the carving at 55 %; the mark does not cover the dome's centre.
- OG: the mark at 168 px with a 36 px margin on a 1200 × 630 crop.
Designer's visual check only; legibility at 55 % on the three test frames is for the creative reviewer to judge (AC9).

## 4. Master asset
**`design/design-system/assets/watermark/`** (ds-v1.4, S2-024, CR-6): `ub-mark-placeholder.svg` (vector source) and `ub-mark-placeholder-1600.png` (1600 × 897, transparent, the raster the pipeline composites), with the provenance note `README.md` there (**PLACEHOLDER — owner to supply**; SHA-256 listed). Content model §13.2 says the mark is a developer-committed raster; the design system owns it. `design/prototypes/ui-portfolio/assets/watermark/` keeps a byte-identical prototype copy for the wm pages. The pipeline scales the 1600 px master down per rendition with a high-quality filter (never up).

## 5. Accessibility
The mark is part of the image pixels; it never replaces or alters `alt_text`, and it is not announced. It never overlaps captions (captions are outside the image, D1).
