# Watermark master (PLACEHOLDER — owner to supply)

- **ds-v1.4 (S2-024; REV-S2-014-01 §6 CR-6):** the design system owns the watermark master from this version. The
  files were copied **byte for byte** from the S2-014 prototype (`design/prototypes/ui-portfolio/assets/watermark/`,
  committed in `4625b7b`, approved with ui-portfolio-v1.1 at `ee1437d`). That copy stays as a prototype copy and must
  stay byte-identical to this one (SHA-256 below). The geometry and opacity rules live in
  `design/ui/pages/project/watermark.md` §1–§2; the pipeline contract is content model §13.2.

## Provenance and status
| | |
|---|---|
| **Status** | **PLACEHOLDER — owner to supply.** This is not a logo and not a brand fact. It is a typographic stand-in ("UB / PHOTOGRAPHY") drawn by the ui-ux-designer for S2-014 so the pipeline, the geometry and legibility can be designed and tested. When the owner supplies a logo, only these two files change; the geometry in `watermark.md` §1 stays. |
| **Author** | ui-ux-designer (S2-014, UD-004 F5). Original drawing; no third-party artwork. |
| **Fonts** | Instrument Serif 400 and Instrument Sans (variable), SIL Open Font License 1.1, the site's own families (ADR-0014). Licence texts: `design/prototypes/ui-portfolio/assets/fonts/OFL-instrumentserif.txt`, `OFL-instrumentsans.txt`. |
| **Colours** | Paper fill `#FBF9F4` (`color.paper`) with an ink outline `#1D1B17` (`color.ink`), drawn under the fill. Opacity is **not** baked in: the pipeline composites at 0.55. |

## Files
| File | What | SHA-256 |
|---|---|---|
| `ub-mark-placeholder.svg` | Vector source, viewBox 282 × 158. Its `@font-face` URLs (`../fonts/…`) resolve inside the ui-portfolio prototype, where the raster was rendered; opened from here it falls back to the named system families, so **the raster below is the master**, not a re-render of this SVG. | `9b24062b896563ed3e80316328891fdd4780b419d58dd74c38096792409746e1` |
| `ub-mark-placeholder-1600.png` | **The raster the pipeline composites**: 1600 × 897, transparent, rendered from the SVG with Chromium (`design/prototypes/ui-portfolio/tools/render-mark.mjs`). Scaled **down** per rendition with a high-quality filter, never up. | `ee2a3205f6f6d64ca1857340d4ddc4412b06a2f60a4fbaa748dfff354d5a7664` |

The ui-portfolio copies hash to the same values (checked 2026-12-30 with `sha256sum`). This is a design source, not a
shipped asset: the S3 media pipeline task (S3-017) copies the raster into its own build input.
