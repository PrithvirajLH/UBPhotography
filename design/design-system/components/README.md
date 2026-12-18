# Component specifications (ds-v1.1)

- **Task:** S1-007 (ds-v1, approved at `030c7ff`) · **Patch:** S1-008 · **Label:** `ds-v1.1` · Tokens: `../tokens.json` (documented in `../tokens.md`; the change log is `../tokens.md` §18).
- **ds-v1.1 changed specs:** `chapter-bar.md`, `focus-ring.md` (DEF-S1-007-01); `matted-print.md` (DEF-S1-007-02); `section-heading.md`, `form-field.md`, `viewer.md`, `cta-band.md`, `contact-sheet.md` (DEF-S1-007-03); `header.md` (desktop nav gap 8, same spacing rule). Each changed spec states its delta in its first line. Every other spec is unchanged from ds-v1.
- **Order of design:** each spec is written for **390 px first**, then checked at 320–414, then enhanced for 768 and 1024 and up (UD-001). Desktop adds space and alternation; it never adds content or a feature that mobile lacks.
- **Scope:** public-site components (S1-007 scope plus the brief's list). Page layouts are S1-008's, and admin components are S4-013's.
- **Placeholders:** every brand fact (name, wordmark, phone, WhatsApp, email, region, hours, testimonials, credits) is a PLACEHOLDER rendered with `placeholder-label.md`. These specs define slots and limits. They never supply real values.

## 1. Index
| Component | File | Main sections / surfaces | Carried defect |
|---|---|---|---|
| Buttons (primary, line, text, icon, Play pill) | `button.md` | everywhere | — |
| Links (inline, standalone "view", nav, footer) | `link.md` | everywhere | — |
| Focus ring | `focus-ring.md` | everywhere | — |
| Skip link | `skip-link.md` | shell | — |
| Header with Contact button and Menu button | `header.md` | shell | — |
| Contact sheet (WhatsApp, Call, Form, Email; UD-002) | `contact-sheet.md` | shell | **DEF-S1-002-03, -07** |
| Menu dialog | `menu-dialog.md` | shell | — |
| Reduce-motion switch | `motion-switch.md` | menu, footer | — |
| Footer | `footer.md` | shell | — |
| PLACEHOLDER label | `placeholder-label.md` | everywhere (G-10, R-037) | — |
| Section heading (room number + title) | `section-heading.md` | most sections | — |
| Matted print, picture/figure and wall label | `matted-print.md` | hero.cinematic, signature.experience (rest), featured.work, story.media, project.next, film.feature poster | **DEF-S1-002-01** (values) |
| Easel stage control rail (PC-1..PC-9) | `easel-rail.md` | signature.experience | DEF-S1-002-09 (placed by S1-008) |
| Project card (print and index-row variants) | `project-card.md` | featured.work, work.index, collection.projects | — |
| Gallery tile | `gallery-tile.md` | gallery.grid | DEF-S1-002-04 |
| Ceremony chapter chip bar (UD-004 F1) | `chapter-bar.md` | project stories | — |
| Viewer controls and slideshow Play/Pause (UD-004 F4) | `viewer.md` | gallery.grid viewer | — |
| Testimonial card (with PLACEHOLDER and empty states, UD-005) | `testimonial-card.md` | testimonials | — |
| Inquiry form fields and states (date dd/mm/yyyy) | `form-field.md` | inquiry.form | DEF-S1-002-08 (rendered by S1-008) |
| CTA band ("Visitors' desk") | `cta-band.md` | contact.cta, contact.channels | — |

## 2. Shared conventions (every spec follows them)
### 2.1 The six interaction states
| State | Trigger | Shared rule |
|---|---|---|
| **default** | rest | Tokens of the current surface (`--bg`, `--text`, `--accent-*`) |
| **hover** | `@media (hover: hover)` pointer over | Tone change only (`color.*.hover` or `color.hover.tint`). **Never the only way to reveal anything**, and never a lift, scale or shadow change |
| **focus-visible** | keyboard focus | `focus-ring.md`: 3 px ring, 2 px offset, `--focus`. Never animated. It is the same ring for every component, so a keyboard user learns one cue |
| **active** | pointer down, or Enter/Space held | Tone change to `*.active` within `motion["dur.instant"]` 80 ms. No scale or bounce (motion-tokens §7) |
| **disabled** | not currently available | `color.disabled.*`, with the `disabled` attribute on buttons and `aria-disabled="true"` on links. Text stays ≥ 4.5:1. **Avoided wherever possible:** the form submit is never disabled for validation, and errors are explained instead |
| **loading** | waiting on network or decode | Shown with **words and `aria-busy`, never a spinner** (no motion outside the spec). The layout reserves space (no CLS), and images show their `dominant_color` |
Where a state cannot occur for a component (a wordmark cannot be "loading"), the spec says **n/a** with the reason.

### 2.2 Touch and pointer
- **Targets are ≥ 44 × 44 CSS px with ≥ 8 px between neighbours** (`size.target.min`).
- **Nothing depends on hover, long-press, double-tap or multi-finger gestures.** Every swipe has a button alternative.
- Pinch zoom is never disabled (`touch-action` always keeps `pinch-zoom`).
- Tap feedback is the `active` tone; `-webkit-tap-highlight-color: transparent` is used only because the active tone replaces it.

### 2.3 Keyboard
- **Natural DOM order** is the focus order, with no positive `tabindex`.
- Native elements are used: `<a>`, `<button>`, `<dialog>`, `<input>`, `<details>`.
- Roving keys (arrows) exist only where a spec says so: the Easel rail and the viewer.
- Escape closes the top dialog. Focus always returns to the element that opened it.

### 2.4 Screen readers
- **Landmarks:** `header` (banner), `nav` with distinct labels ("Main", "Menu", "Footer", "Chapters"), `main`, `footer` (contentinfo).
- Visible text is the accessible name wherever possible. Icon-only controls carry a visually hidden name (`.vh`).
- Live regions are polite and announce **settled states only**.
- Decorative SVG gets `aria-hidden="true"`. Thumbnails inside a named link get `alt=""` so names are not doubled.

### 2.5 Surfaces
- A component reads the role variables of the section it sits in (`data-surface="wall|smoke|ink"`, `../tokens.md` §1). Each spec lists any surface it does not support.
- Fixed-surface components (header, sheet, menu, viewer, inputs) say so.

### 2.6 Motion and tiers
- Components use **only** the approved motion: `../tokens.md` §11 and `design/motion/motion-tokens.md` §7 at `bff462f`.
- Under `prefers-reduced-motion: reduce`, the Reduce-motion switch or Tier 4, every component is complete and static.
- No content is hidden before JavaScript runs.

### 2.7 Content limits
Limits quote `planning/sprints/S0-content-model.md` (§2, §3, §4.3, §6.4, §13). Text is never truncated with an ellipsis where the limit already bounds it. A spec that clamps text says so and keeps the full text available.
