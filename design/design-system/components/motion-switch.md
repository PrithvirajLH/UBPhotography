# Reduce-motion switch

- **ds-v1** · Placement: the menu dialog (< 1024) and the footer of every page (all widths). This satisfies `design/motion/tiers.md` §5: a visible switch reachable in ≤ 2 taps. Behaviour comes from that section; this spec defines the look.

## 1. Anatomy (390)
```
Reduce motion                          [■■◯]   row ≥ 44 high; label type.ui (Sans 600 16)
Turns off moving effects on this site.          hint type.fine (ink.muted)
```
- **Track:** 44 × 24, square corners (`radius.none`), 1.5 px border in `--line` (≥ 3:1 on every surface).
- **Thumb:** a 16 × 16 square inset 4 px. Off: thumb at the left, track `--bg`. On: thumb at the right, track `--accent-fill`, thumb white.
- **State word:** "On" or "Off", visible text after the track (`type.fine`). **The state is never shown by colour or position alone.**
- **Hit area:** the whole row (label and track), ≥ 44 px tall.

## 2. Variants
| Variant | Where | Change |
|---|---|---|
| menu | menu dialog, last item | paper surface |
| footer | footer, after the legal links | follows the footer surface (wall) |
| OS-forced | `prefers-reduced-motion: reduce` is set | The switch shows **On**, and the hint reads "Your device is set to reduce motion." Toggling it off removes the site key, but the OS setting still wins (tiers.md §5), and the hint says so |

## 3. States
| State | Look |
|---|---|
| default (off) | track `--bg` with a `--line` border, thumb `--text`, word "Off" |
| default (on) | track `--accent-fill`, thumb `color.white`, word "On" |
| hover (pointer) | track border thickens to 2 px |
| focus-visible | ring around the track and label row |
| active | thumb `--muted` (80 ms) |
| disabled | n/a: always available |
| loading | n/a: the change applies immediately (`data-motion="reduce"`, Tier 4 at once) |

## 4. Keyboard
- A native `<button role="switch" aria-checked="false|true">`. Space and Enter toggle it.
- Focus stays on the switch after toggling.

## 5. Touch
Tap anywhere on the row to toggle.

## 6. ARIA
- **Name:** "Reduce motion" (the visible label, via `aria-labelledby`).
- `aria-describedby` points to the hint.
- The state is announced by the switch role ("on" / "off"), so there is no extra live region.

## 7. Content limits
Fixed UI copy (label 13 characters, hint ≤ 60). Not CMS-editable.

## 8. Motion and Tier 4
- **The thumb moves instantly.** There is no transition, so the switch itself never animates.
- Turning it on finishes any running animation (`finish()`) and moves the site to Tier 4 (tiers.md §3.5).

## 9. Tokens used
`type.ui`, `type.fine`, `--line`, `--bg`, `--text`, `--muted`, `--accent-fill`, `color.white`, `border.control`, `radius.none`, `size.target.min`, focus ring.
