# Inquiry form fields and states

- **ds-v1.1** (delta, DEF-S1-007-03: the error message uses the new `type.error` token, Sans 600 16 / 1.35, instead of an untokenised 600 15; the anatomy label reads "Your name", as in §2) · Renders `inquiry.form` (Contact page, pinned; content-model §4.3 #19) and its fields, which map to the private `inquiry` entity (§3.10). **Field labels, hints and errors are fixed UI copy owned by design** (§4.3 #19), and they are given here.
- **Specifies the date field for DEF-S1-002-08:** dd/mm/yyyy for en-IN without depending on the native date picker. S1-008 renders it.
- **Themes:** `surface.wall` (default) or `surface.ink`. Inputs are always `component.input.*` (white fill, ink text).

## 1. Field anatomy (390)
```
Your name                               label: type.ui (Sans 600 16), --text; "(optional)" in type.fine --muted
Shown on our reply.                     hint (optional): type.fine 14, --muted
! Enter your name.                      error (only when invalid): "!" + text, type.error (Sans 600 16/1.35), --error
┌──────────────────────────────────┐    input: 48 high, padding 12 14, type.input 17, white, 1.5 px --line border
│                                  │    (2 px --error-border when invalid), radius 0, full width (350 at 390)
└──────────────────────────────────┘
```
- **Order inside a field:** label → hint → error → control. The error sits above the control, so it is visible with the on-screen keyboard open and read before the control.
- **Gap between fields:** 20 (`space.5`). Label to control: 6.
- **No placeholder text inside inputs.** Hints are always visible text.

## 2. Fields (order, type and limits)
| # | Field (label) | Control | Autocomplete / inputmode | Required | Limit (content model) | Hint |
|---|---|---|---|---|---|---|
| 1 | **Your name** | `input type="text"` | `name` | yes | T1 100 | — |
| 2 | **Phone** | `input type="tel"` | `tel` / `tel` | one of phone or email | stored as E.164; normalised server-side with default region IN | "Indian mobile, 10 digits. Add the country code if you are outside India." |
| 2a | **Contact me on WhatsApp at this number** | checkbox, 24 × 24 box in a 44 px row | — | no (unchecked by default) | `phone_is_whatsapp` boolean | — |
| 3 | **Email** | `input type="email"` | `email` / `email` | one of phone or email | ≤ 254 | — |
| 4 | **What is it for?** (optional) | native `<select>` of live `services.list` item names plus "Something else" | — | no | `service_key` Slug; the label is copied server-side | — |
| 5 | **Event date** (optional; shown if `show_event_date`) | `input type="text"` (§5) | `off` / `numeric` | no | `DateOnly` | "Day / month / year, for example 25/03/2027" |
| 6 | **City** (optional; shown if `show_city`) | `input type="text"` | `address-level2` | no | T1 80 | — |
| 7 | **Message** | `textarea`, min 120 high, `resize: vertical` | — | yes | T2 **2000** characters / 40 lines | "Tell us about the day, the place and what you would like." |
| 8 | **I agree that `<business_name>` may use these details to reply to me.** + "Read the privacy notice" link | checkbox | — | **yes** (literal true) | `consent_privacy`; `privacy_version_id` recorded server-side | — |
| 9 | Anti-spam check | Cloudflare Turnstile, managed mode, loaded on the **first focus inside the form** (ADR-0014: no third-party JS before interaction) | — | yes (server) | — | If a visible challenge appears, it sits in a reserved 65 px box above the submit |
| 10 | **Send inquiry** | submit, primary, **full width below 768**, 52 high | — | — | `submit_label` T1 30 | — |
- **Message counter:** "1,812 of 2,000 characters" appears under the textarea from 1,800 characters (`type.fine`, `--muted`). It is polite and announced only when the visitor pauses (debounced 1 s).

## 2a. Variants
| Variant | Source | Change |
|---|---|---|
| **single-column** (default) | `layout: single-column` | every width, as in §6 |
| **two-column** | `layout: two-column` | **≥ 1024 only**; below 1024 it renders single-column (§4.3 #19) |
| **on wall / on ink** | `theme: surface.wall` / `surface.ink` | labels, hints and errors take the surface roles; inputs stay white |
| **optional fields** | `show_event_date`, `show_city` | fields 5 and 6 are omitted when false (no empty gaps) |
| **service list empty** | no live `services.list` items | field 4 is omitted |

## 3. Field states
| State | Look | Tokens |
|---|---|---|
| default | white fill, 1.5 px `--line` border (5.68:1 vs white; 4.91:1 vs wall; on ink the white field edge is 17.19:1) | `component.input.*`, `--line` |
| hover (pointer) | border `--text` | — |
| focus-visible (and focus) | focus ring outside the border (ink on light, `#F2EEE6` on ink); border unchanged | focus ring |
| active (typing) | same as focus; the caret is `--text` | — |
| disabled | not used for inquiry fields. If ever needed: `color.disabled.fill`, `color.disabled.text`, `disabled` attribute | `color.disabled.*` |
| loading (form submitting) | fields become `readonly` (not disabled, so the values stay readable and focusable); the form has `aria-busy="true"` | — |
| **invalid** | 2 px border `--error-border`, "!" + message above the control in `--error` (`#8F1A12` on light 7.81:1; `#FFB4A8` on ink 10.11:1), `aria-invalid="true"` | `color.error.*` |
| valid | no green tick and no colour change (no success decoration per field) | — |
| checkbox | 24 × 24 square box, 1.5 px `--line` border, white fill; checked shows an ink tick (17.19:1). Label to the right; **the whole 44 px row is the target** (`<label>` wraps both) | — |
| select | like an input, with a 20 px chevron at the right in `--text`; native picker | — |

## 4. Form-level states
| State | Trigger | Render | Focus |
|---|---|---|---|
| **idle** | load | fields + submit | — |
| **submitting (loading)** | valid submit | Submit label "Sending…", `aria-busy="true"`, clicks ignored, width kept. Fields readonly. **No spinner** | stays on submit |
| **error summary** | client or server validation fails | A box above the fields: 2 px `--error-border`, padding 12 14, heading "There is a problem" (Sans 700 17), and a list of links, one per error, to each field ("Enter your name"). Field-level errors are shown too | **moves to the summary** (`tabindex="-1"`). Each link moves focus to its field |
| **send failed (network / 5xx)** | fetch fails | Summary-style box: "Your message was not sent. Nothing you typed has been lost. Try again, or reach us on WhatsApp or by phone." plus the WhatsApp and Call channel links (or placeholders) | moves to the box |
| **rate limited (429)** | server | "Too many attempts from this connection. Please wait a minute and try again, or use WhatsApp." | moves to the box |
| **success** | 2xx | The form is replaced by a success panel: 2 px `currentColor` border, padding 16, heading "Thank you" and the `success_message` (T2 300/4, owner copy, P) | **moves to the panel** (`role="status"`, `tabindex="-1"`) |
| **no-JS** | — | A native POST to the same endpoint. Server-side validation re-renders the page with the same summary and field errors, and success renders the success panel | — |
| **demo / static seed** | S2–S4 static builds before the endpoint exists | The submit is replaced by a note: "PLACEHOLDER: the form is not connected yet. Please use WhatsApp or call." (`placeholder-label.md`) | — |

## 5. Date field, dd/mm/yyyy (DEF-S1-002-08)
- **Why not `<input type="date">`:** the native picker shows the engine's or OS locale format, so an en-US engine displays mm/dd/yyyy whatever `lang="en-IN"` says (REV-S1-002-01, DEF-08). Indian visitors expect dd/mm/yyyy.
- **Control:** `<input type="text" inputmode="numeric" autocomplete="off" maxlength="10" aria-describedby="date-hint date-error">`. The label is "Event date (optional)" and the hint "Day / month / year, for example 25/03/2027". The example has a day above 12, so the format cannot be misread.
- **Accepted input:** `d/m/yyyy`, `dd/mm/yyyy`, with `-`, `.` or a space as separator, or 8 digits `ddmmyyyy`. On blur the value is normalised to `dd/mm/yyyy` with leading zeros.
- **No auto-inserted slashes while typing,** which would fight backspace and screen readers.
- **Validation (on submit; then live on blur for fields already in error):**

  | Problem | Error message |
  |---|---|
  | Not parseable | "Enter the date as day / month / year, for example 25/03/2027." |
  | Two-digit year | "Enter the year with 4 digits, for example 2027." |
  | Impossible date | "Enter a real date. 31/02/2027 does not exist." (echoes the visitor's input) |
  | In the past | "This date has passed. Enter a future date or leave the field empty." |
  | More than 5 years ahead | "Enter a date within the next 5 years." |
- **Submission:** the server receives the text and parses it with the same rules, so it works without JS, and stores ISO `YYYY-MM-DD` (`DateOnly`). With JS, a hidden `event_date_iso` carries the normalised value.
- **Display back** (inbox, S4) uses dd/mm/yyyy.
- **QA note for S1-008 / S3:** tests run under en-IN and en-US engine locales, and the field must show and accept dd/mm/yyyy in both.

## 6. Layout
- **390 (designed first):** single column, full-width controls (350). Submit full width, 52 high. Message 120 high and growing.
- **320:** controls are 280 wide. The longest hint wraps to 3 lines.
- **768:** max width 560, so single-column line lengths stay comfortable. Submit hugs its content (min 200).
- **≥ 1024, `two-column` layout:** name | phone, email | city, service | date. Message, consent, Turnstile and submit span both columns.
- **In the contact band** (D1 §7, ≥ 1024) the form sits in cols 7–12.

## 7. Keyboard
- Natural order as in the table in §2. Tab moves through fields; the checkbox toggles with Space; the select is native.
- **Enter in a single-line field submits** (native). Enter in the textarea adds a newline.
- Error summary links move focus to the field and scroll it below the sticky header (`scroll-padding-top`).

## 8. Touch
- Controls are 48 high, the checkbox rows 44, and the submit 52.
- `inputmode` brings up the right keyboard (numeric for the date, tel for the phone, email).
- Input text is ≥ 16 px (17), so iOS does not zoom on focus.

## 9. ARIA
- Every control has a `<label for>`. Hints and errors are tied with `aria-describedby` (hint id, then error id).
- `aria-invalid="true"` on invalid fields. `aria-required="true"` on required fields, and the label carries the visible "(optional)" on optional ones; required fields carry no asterisk.
- The error summary uses `role="alert"`, and only on submit.
- The success panel uses `role="status"`.
- The Turnstile region has `aria-label="Anti-spam check"`.

## 10. Content limits
- **Visitor input:** name T1 100, city T1 80, message T2 2000 / 40, email ≤ 254, phone E.164.
- **Owner (CMS):** `heading` T1 80, `intro` T2 300/4, `success_message` T2 300/4 (P), `submit_label` T1 30.
- **All labels, hints and errors** are design copy (above). The business name in the consent label comes from `site_settings.business_name` (PLACEHOLDER until supplied).

## 11. Motion and Tier 4
None. Errors and success move focus; nothing animates (motion-tokens §7).

## 12. Tokens used
`component.input.*`, `type.ui`, `type.input`, `type.fine`, `type.error` (ds-v1.1), `--line`, `--text`, `--muted`, `--error`, `--error-border`, `color.error.*`, `color.disabled.*`, `size.input.height`, `size.textarea.minHeight`, `size.submit.height`, `border.control`, `border.error`, `space.5`, `accent.*` (submit), focus ring.
