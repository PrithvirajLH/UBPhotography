# project.credits — layouts and states

Spec version: **ui-portfolio-v1** (S2-014, attempt 1), draft for creative review. Specimen: `design/prototypes/ui-portfolio/s-project-credits.html`. Project docs only (max 1). Anchor `#credits` (target of "Film credits" in film.feature).

## 1. Fields (content model §4.3 #12)
`heading` (T1 60, default "Credits"). Renders the project's `credits` (≤ 30 `{role T1 60, name T1 100}`), then `date` (honouring precision: "2026", "February 2026", "14 February 2026"), `location_label`, and `client_label` **only when `client_permission_confirmed = true`** (PR-07; never invented).

## 2. Layouts (390 designed first)
| Layout | 320 | 390 (origin) | 768 | 1024 | 1440 / 1920 |
|---|---|---|---|---|---|
| **list** (default) | `<dl>` rows: role (`type.label`, `--muted`) in a 2/5 column, name (`type.body`) in 3/5, hairline between rows, ≥ 44 tall | same | same, ≤ 64ch | heading cols 1–3, list cols 4–9 | as 1024 |
| **columns** | 2 columns of stacked pairs (role above name) | 2 columns, gap 20 | 3 columns | heading cols 1–3, list cols 4–12 in 3 columns | as 1024 |

## 3. Themes and motion
- Theme: `surface.wall` (default), `surface.smoke`, `surface.ink`.
- Motion (verbatim, `variants.md` §3): **`none`, `reveal.fade`**.

## 4. States
| State | Behaviour |
|---|---|
| default | as §2 |
| no credits, but a date or location | renders only those rows |
| nothing to show | not rendered |
| client without permission | the row is omitted (Studio shows why) |
| placeholder | every value carries a PLACEHOLDER tag until the owner supplies it |

## 5. Keyboard, touch, ARIA
`<section aria-labelledby>` → H2. `<dl>` with `<div>` row wrappers (valid HTML). No focus stops (names are text; links to people are out of scope in v1).

## 6. Content limits
≤ 30 credits; role T1 60, name T1 100 (wraps in its column; never truncated).

## 7. Tokens
`type.display.m`, `type.label`, `type.body`, `--rule`, `--muted`, `layout.measure.text`, `layout.gutter.*`.
