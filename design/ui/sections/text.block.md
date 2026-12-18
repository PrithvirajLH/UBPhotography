# text.block — layouts and states

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Specimen: `design/prototypes/ui-portfolio/s-text-block.html`. Chapterable in project docs (content model §13.1).

## 1. Fields (content model §4.3 #8)
`heading` (T1 120, optional), `heading_level` (2 · 3), `body` (T3 rich text ≤ 20 blocks, 4,000 chars; **P**). Rich text renders the §6.2 AST allowlist only (paragraphs, emphasis, links, lists, quotes); no HTML.

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **standard** (default) | one column inside 20 px margins | one column, ≤ 64ch, `type.body` 17 / 1.55 | cols 2–7 of 8 | text column cols 4–9 of 12 (the story column; the chip bar aligns to it) | as 1024, body 18 px |
| **narrow** | as standard | ≤ 34em | cols 3–6 of 8 | cols 5–8 | as 1024 |
| **two-column** | as standard (one column) | one column | one column (cols 2–7) | heading cols 1–3, body cols 4–12 set in 2 CSS columns (gutter 24, paragraphs never split) | as 1024 |

- The heading is `type.display.m` (H2) or `type.display.s` (H3). Section top padding 48 (`space.9`).
- Links in body: underlined, `--accent-text` (`link.md`).

### 2.1 Chapter start (project stories)
When a `text.block` is the first visible section of a chapter, the chapter heading comes first: "Chapter 5 of 6" (`type.label`, `--accent-text`, +0.16em) and the chapter **H2** with the owner's label (`type.display.m`, `id="chapter-<anchor>"`, `tabindex="-1"`). The section's own heading then renders as **H3**. The chapter heading is never animated (`portfolio.md` §1.2). See `pages/project/README.md` §3.

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink`.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.fade`** (the content wrapper; Tier 4 visible from first paint).

## 4. States
| State | Behaviour |
|---|---|
| default | as §2 |
| no heading | body only; spacing unchanged |
| empty body | cannot publish (body is P); a hidden section renders nothing |
| very long (4,000 chars) | grows; no "read more" truncation |

## 5. Keyboard, touch, ARIA
`<section aria-labelledby>` pointing to its heading (or the chapter heading). Links are the only focus stops. Reading order = visual order.

## 6. Tokens
`type.body`, `type.display.m|s`, `type.label`, `layout.measure.text`, `layout.gutter.*`, `space.9`, `--text`, `--accent-text`.
