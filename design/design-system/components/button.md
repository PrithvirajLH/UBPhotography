# Button

- **ds-v1** · Used by: header (Contact; see `header.md`), hero CTAs, teaser and service CTAs, form submit, film Play, viewer and rail controls (which use the icon variant).
- **Rule:** a button performs an action (opens the sheet, submits, plays). Navigation is a link (`link.md`). A CTA whose `action` is `link` renders as a link styled like a button. Any other `action` (`whatsapp`, `call`, `email`, `inquiry`) is a contact action resolved from site settings (content-model §2.14, DR-8).

## 1. Anatomy (390)
```
┌──────────────────────────────┐
│ [icon 20]  Label             │  48 px high (52 for submit, 44 for header Contact)
└──────────────────────────────┘  padding 0 20px · gap 8px · radius 0
```
- **Label:** `type.ui` (Sans 600, 16 px). Sentence case, never all caps, one line.
- **Icon (optional):** leading inline SVG at `size.icon.s` (20), `aria-hidden="true"`.
- The box has no shadow and no radius. Width hugs the content, with a minimum of 48 px.

## 2. Variants
| Variant | Look | Use | Tokens |
|---|---|---|---|
| **primary** | Solid accent fill, white label | One per view: Contact, "Plan a shoot", submit, primary channel | `--accent-fill`, `--on-accent` (`accent.<a>.<tone>.fill`, `.onFill`) |
| **line** | 1.5 px border in `--text` (light) or `--line`/`--text` (ink); transparent fill | Secondary: "See the work", "Read more about the photographer" | `border.control`, `--text` |
| **text** | Accent-coloured label, underline offset 5 px, no box; still 48 px tall | Tertiary: "Ask about this", "View the story" | `--accent-text` |
| **icon** | 44 × 44 (56 × 56 in the viewer) square with an SVG and a hidden name | Menu, Close, Prev/Next, Full frame (with text), Play/Pause | `--text` or `component.viewer.text` |
| **play pill** | Ink pill (`radius.pill`), 56 high, 40 px accent disc with a play glyph, label "Play film 3:20" | Film poster facade only (approved D1 pattern) | `color.ink`, `color.paper`, `--accent-fill` |
- **On `surface.ink`:** primary uses `accent.<a>.ink.fill` (`#C93A2B`, 3.38:1 against ink, label 5.09:1). Line uses a `--text` border (14.86:1). Text buttons use `--accent-text` (`#EE7A66`, 6.23:1).

## 3. States
| State | primary | line | text | icon |
|---|---|---|---|---|
| default | `--accent-fill` / `--on-accent` | border and label `--text` | label `--accent-text`, underline 1 px | glyph `--text` |
| hover (pointer only) | `--accent-fill-hover` | fill `color.hover.tint` (`.ink` on ink) | underline 2 px | fill `color.hover.tint` |
| focus-visible | ring per `focus-ring.md` (outside, on the surface-colour gap) | same | same | same |
| active | `--accent-fill-active`, within 80 ms (`motion["dur.instant"]`) | tint doubled (alpha 0.12) | label `--text` | tint doubled |
| disabled | `color.disabled.fill` / `color.disabled.text`, `disabled` attribute, `cursor: not-allowed` | border `color.disabled.text` | label `color.disabled.text`, no underline | glyph `color.disabled.text` |
| loading | label becomes the progress text ("Sending…"), `aria-busy="true"`, the button keeps its width (min-width set on first busy), clicks ignored. **No spinner** | same | same | same, with the hidden name updated |
- **Toggle buttons** (Full frame, Play/Pause): see `easel-rail.md` and `viewer.md`. Full frame uses `aria-pressed`. Play/Pause changes its name instead (APG carousel pattern).

## 4. Layout
- **390:**
  - Buttons sit in a `cta-row` with gaps of 8 px vertical and 20 px horizontal, wrapping.
  - A primary button and a text button may share a row.
  - Full-width buttons are used only for the submit and the primary channel row.
- **320:** labels never truncate. The row wraps instead, and the longest planned label ("Read more about the photographer", 32 characters) fits in 280 px.
- **768 / 1024+:** no size change. Desktop never shrinks targets.

## 5. Keyboard
- Native `<button type="button">` (or `type="submit"`).
- Enter and Space activate. Focus stays on the button after an in-place action (Play → Pause), and moves when the action opens a dialog (dialog rules).

## 6. Touch
- The whole box is the target (≥ 44 × 44), and activation happens on release (native `click`).
- There is no long-press menu and no double-tap action.

## 7. ARIA
- Visible label = accessible name.
- Icon buttons get a `.vh` name ("Menu", "Close", "Next print").
- A button that opens a dialog gets `aria-haspopup="dialog"`, `aria-controls` and `aria-expanded` (kept in sync).
- Loading sets `aria-busy="true"`, and the status text is announced by the owning form's live region, not by the button.

## 8. Content limits
- `CTA.label` T1 40 and `submit_label` T1 30 (content model §2.14, §4.3 #19); `cta_label` T1 40 (#14).
- At 390 a 40-character label wraps to 2 lines inside the button (`line-height` 1.25, height grows from 48). It never truncates.

## 9. Motion and Tier 4
- Only the 80 ms background tone change. Under reduced motion or Tier 4 the change is instant.

## 10. Tokens used
`type.ui`, `size.button.height`, `size.submit.height`, `size.button.height.header`, `size.icon.s`, `border.control`, `radius.none`, `radius.pill`, `accent.*.(light|ink).*`, `color.hover.tint(.ink)`, `color.disabled.*`, `motion["dur.instant"]`, `focus-ring`.
