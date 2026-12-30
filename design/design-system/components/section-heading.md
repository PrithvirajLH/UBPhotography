# Section heading (room number and title)

- **ds-v1.1** (delta: the intro is `type.body` only, not "fine 16"; chapter scroll-margin 126 / 142; DEF-S1-007-01, -03) · Used by most sections that have a `heading` field (featured.work, collections.strip, work.index, films.index, gallery.grid, services.list, testimonials, recognition.list, contact.cta, and others). It is D1's "Room I · On the wall" device.
- **ds-v1.4 change (S2-024; REV-S2-014-01 §6 CR-2):** chapter variant row only. The chapter H2 takes `scroll-margin-top: 54px` (`layout.chapterBar.height`), which the browser adds to the root `scroll-padding-top` 72 / 88, so the heading lands at **126 / 142** (`layout.scrollPadding.chapters.*`, values unchanged). ds-v1.1–v1.3 put 126 / 142 on the heading itself, which lands it at 198 / 230. Agrees with `tokens.md` §5.2 and `chapter-bar.md` §4.

## 1. Anatomy (390)
```
ROOM II                         ← room label: type.label (Sans 600 14, +0.16em caps), --accent-text
Collections                     ← H2: type.display.l (Serif 38/1.05), --text
Five rooms of work, chosen …    ← intro (optional): type.body (Sans 17/1.55), --muted. Never type.fine (14): intros are reading text
```
- **Padding:** 64 px top (`layout.section.gap.base`), 20 px bottom, 20 px sides (`layout.margin.base`).
- **The room label is optional.** The renderer numbers rooms in page order (I, II, III …) for sections that opt in, so the label is derived and never typed by the owner. A page that hides a section renumbers the rest.

## 2. Variants
| Variant | Use | Change |
|---|---|---|
| **room** | home and work pages | room label + H2 + optional intro |
| **plain** | story pages, about, services | H2 (+ intro), no room label |
| **chapter** | the first section of a ceremony chapter (UD-004 F1) | H2 is the chapter label in `type.display.m`, with an `id="chapter-<anchor>"` target, `tabindex="-1"` and **`scroll-margin-top: 54px`** (`layout.chapterBar.height`; ds-v1.4, CR-2), added by the browser to the root `scroll-padding-top` 72 / 88 so a chip jump lands it at **126 / 142** (`layout.scrollPadding.chapters.*`; `chapter-bar.md` §4, `tokens.md` §5.2) |
| **on ink** | `surface.ink` | room label `--accent-text` (`#EE7A66`, 6.23:1); H2 `--text` (14.86:1); intro `--muted` (8.00:1) |
| **desktop (≥ 1024)** | all | 3 / 9 split: room label in cols 1–3, bottom-aligned with the H2 in cols 4–12. H2 56 px; top padding 96 |

## 3. States
Not interactive. The H2 is never a link: section CTAs are separate links. So:
- **default:** as drawn.
- **hover:** n/a.
- **focus-visible:** only chapter headings receive programmatic focus (after a chip jump). They show the ring, since focus is moved there on purpose.
- **active:** n/a.
- **disabled:** n/a.
- **loading:** n/a (server-rendered).

## 4. Layout
- **390:** stacked. The H2 wraps with `text-wrap: balance`.
- **320:** H2 38 px; an 80-character heading wraps to about 4 lines, which is acceptable.
- **768:** H2 46.
- **1024+:** the split described above.

## 5. Keyboard, touch, ARIA
- **Keyboard and touch:** not interactive.
- **ARIA:**
  - The H2 is a real `<h2>` (`text.block` allows `heading_level` 2 or 3 and maps to `<h3>`).
  - The room label is a `<p>` before the heading, not part of the heading's name, so the heading list stays clean. Screen readers read it in sequence.
  - The section uses `<section aria-labelledby="<h2 id>">`.

## 6. Content limits
| Field | Limit |
|---|---|
| `heading` | T1 80 for most types; T1 120 for `text.block` and `legal.document`; T1 60 for `project.credits` and `social.links` |
| `intro` | T2 300/4 (`featured.work`, `inquiry.form`, `contact.channels`) or T2 400/6 (`work.index`, `films.index`) |
| Room label | derived; ≤ 10 characters ("ROOM XVIII") |

## 7. Motion and Tier 4
Follows the section's motion variant (`reveal.fade` and so on). The heading adds none of its own.

## 8. Tokens used
`type.label`, `type.display.l`, `type.display.m`, `type.body`, `--accent-text`, `--text`, `--muted`, `layout.section.gap.*`, `layout.margin.*`, `layout.scrollPadding.chapters.*`.
