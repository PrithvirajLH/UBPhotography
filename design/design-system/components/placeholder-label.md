# PLACEHOLDER label

- **ds-v1** · Used wherever content is not yet a real, owner-supplied fact. That covers brand facts B1–B25, contact values, demo photographs and films, placeholder testimonials (UD-005), unapproved legal text (UD-002 D8) and demo projects.
- **Requirements:** G-10 (no placeholder presented as a real fact; every placeholder visibly labelled) and R-037. Content-model `Provenance.is_placeholder` (§2.9) and the `PLACEHOLDER — owner to supply` convention (§3.11) drive it.
- **The word "PLACEHOLDER" is always visible text.** It is never an icon alone, never colour alone, never hover-only, and never `aria-hidden`.

## 1. Anatomy (390)
```
 ┌─────────────┐
 │ PLACEHOLDER │   inline tag: type.tag (Sans 700 12, +0.1em caps), 1 px border currentColor,
 └─────────────┘   padding 2px 6px, radius 0, line-height 1, vertical-align 0.1em; 4 px gap from the text it qualifies
```
- **Colour:** `--placeholder`, which is `color.placeholder.light` `#A3241A` on light surfaces and paper (6.43–7.07:1), and `color.placeholder.ink` `#FFB4A8` on ink and in the viewer (10.11:1).
- **It does not follow the accent choice.** With `accent: neel`, placeholders stay sindoor and never look like links.
- **The boxed shape distinguishes it from links**, which are underlined, and from buttons, which are filled or 1.5 px boxed and 44+ px tall.

## 2. Variants
### 2.1 Demo banner (site-wide; demo and staging builds only)
- **Look:** a full-width strip above the header, `component.banner.bg` (ink) with `component.banner.text`, in `type.banner` (Sans 600 13 / 1.35). The text is "**PLACEHOLDER** · Demo site · brand facts and demo photographs are not UB Photography's", with the first word in 700 +0.08em.
- **Height:** 2 lines at 390 and 3 at 320. It sits in normal flow, not sticky.
- **Production never depends on it** (signature-spec PC-1b). Removing it changes no other geometry except the stage height formula's `banner` term.

### 2.2 Inline tag
- **Look:** the boxed tag after the qualified text, for example "Photography and films · city, India `PLACEHOLDER`".
- **Text:** the tag text may be extended with a short qualifier: "PLACEHOLDER", "PLACEHOLDER copy", "PLACEHOLDER project", "PLACEHOLDER selection". The qualifier is fixed UI copy (≤ 24 characters).

### 2.3 Media credit tag (demo images and films)
- **Look:** in the wall label credit line, "`PLACEHOLDER` Demo image · <attribution> · <licence_name>". The licence name links to `licence_url` when it exists (content-model §2.9).
- **Viewer and gallery tiles:** the same credit appears in the viewer caption. Tiles do not carry tags over the photograph. Instead, the gallery heading carries "`PLACEHOLDER` Demo images" once, and each image's viewer caption repeats it.

### 2.4 Contact detail (non-dialable)
- **Look:** "+91 XXXXX XXXXX `PLACEHOLDER`" or "owner email `PLACEHOLDER`". It is plain text, never a `tel:` or `mailto:` link (content-model §3.11).
- **Activation:** the containing row explains itself in the polite note (`contact-sheet.md` §3).

### 2.5 Document state ("Draft — pending owner review")
- **Look:** for `legal.document` with `review_state = draft_for_owner_review` (UD-002 D8), a block label above the heading: the tag "PLACEHOLDER" plus the text "Draft — pending owner review. Not legal advice." in `type.fine`, `--muted`, with a 2 px left rule in `--placeholder`.
- **Footer links** to these pages carry a small "draft" tag (2.2).

### 2.6 Placeholder testimonial
See `testimonial-card.md` §3: a tag above the quote, "PLACEHOLDER — sample quote, not a real client".

## 3. States
| State | Look |
|---|---|
| default | as above |
| hover | n/a: the tag is not interactive (no pointer change). In a hovered link or row, the tag follows the row's text colour rules (white on the primary row: `#FFFFFF` on accent, 7.43:1) |
| focus-visible | n/a on the tag itself. The containing link or row shows the ring |
| active | n/a |
| disabled | n/a. A placeholder never disables its row (it explains instead) |
| loading | n/a: the tag is static server-rendered text |

## 4. Layout
- **390:** the tag never wraps internally (`white-space: nowrap`). It may wrap to the next line as a whole, and it stays with its qualified text via a no-break space before it.
- **320:** the longest qualifier ("PLACEHOLDER selection", about 150 px) fits.
- **768 / 1024+:** unchanged.

## 5. Keyboard and touch
Not focusable or tappable on its own. It is read as part of the containing element.

## 6. ARIA
- The text is real text and is read as "Placeholder". No `aria-hidden`.
- Where a tag qualifies an image (alt text is owner content), the figure's `<figcaption>` contains the tag, so screen-reader users hear it with the caption.
- The demo banner is a `<p>` before the header. It is **not** `role="alert"`, so it is not announced repeatedly.

## 7. Content limits
| Content | Limit |
|---|---|
| Fixed tag text | "PLACEHOLDER" plus an optional qualifier ≤ 24 characters (design-owned copy) |
| Licence attribution | T1 200 (§2.9) |
| Licence name | T1 120 |
| Banner text | ≤ 110 characters |

## 8. Motion and Tier 4
None.

## 9. Tokens used
`type.tag`, `type.banner`, `type.fine`, `color.placeholder.light`, `color.placeholder.ink`, `--placeholder`, `component.banner.*`, `border.hairline`, `radius.none`.
