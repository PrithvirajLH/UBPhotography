# Quality Standards

These thresholds are binding. No agent may lower them. Changing them requires an explicit user decision recorded as an
ADR in `planning/DECISIONS.md`.

## 1. Creative quality rubric (creative-reviewer)

| Key | Category | Max |
|---|---|---|
| `original_art_direction` | Original art direction | 20 |
| `photographic_storytelling` | Photographic storytelling | 20 |
| `mobile_ux` | Mobile user experience | 20 |
| `motion_craftsmanship` | Motion craftsmanship | 15 |
| `accessibility` | Accessibility | 10 |
| `client_conversion` | Client conversion | 10 |
| `admin_usability` | Admin usability | 5 |
| | **Total** | **100** |

- **Approval threshold:** normalised score ≥ **90**.
- **Normalisation:** only applicable categories are scored; normalised = Σ awarded ÷ Σ max(applicable) × 100, one
  decimal. Example: a public page with no admin surface scores 6 categories out of 95.
  Typical applicability:
  | Artifact | Applicable categories |
  |---|---|
  | Visual direction / design system | art direction, storytelling, mobile UX, accessibility, conversion |
  | Motion prototype | art direction, storytelling, mobile UX, motion, accessibility |
  | Public page implementation | all except admin usability |
  | Admin screen | mobile UX, accessibility, admin usability (+ motion if any) |
- **Blocking rule:** any unresolved critical or high defect blocks approval regardless of score.
- Approval applies only to the reviewed `artifact_version`. Any change → re-review.
- Automated test success is never a substitute for creative review.

## 2. Defect severity

| Severity | Definition | Effect |
|---|---|---|
| critical | Breaks core access (photos, navigation, contact, content, auth), security or privacy exposure, data loss, fabricated brand facts, imitation of a reference | Blocks task, sprint and release |
| high | Major UX/visual/accessibility/performance failure on a required viewport or browser; spec deviation without approval | Blocks task, sprint and release |
| medium | Noticeable defect with workaround | Must be scheduled; does not block |
| low | Polish | Backlog |

Critical/high defects can only be closed as `verified` (re-tested/re-reviewed) or `closed`; never `wont_fix`.

## 3. Performance (QA, lab unless stated)
| Metric | Target | Type |
|---|---|---|
| Lighthouse Performance (mobile) | ≥ 90 | Lab |
| Lighthouse Accessibility | ≥ 95 | Lab |
| LCP | ≤ 2.5 s | Lab now; field when available |
| CLS | ≤ 0.1 | Lab now; field when available |
| INP | ≤ 200 ms | **Field only** (CrUX / RUM). Lab uses TBT as a proxy and must not be reported as INP |
| Frame rate | 60 FPS target on capable devices; Tier downgrade sustains ≥ 50 FPS | Measured, method stated |
| JS (initial route, gzip) | Budget set in Sprint 0 ADR; 3D chunk never in the initial critical path | Lab |

Lab and field results are always reported separately. Field data is never claimed when unavailable.

## 4. Accessibility
- Target **WCAG 2.2 AA**. Automated axe-core with zero serious/critical violations, plus manual keyboard and screen
  reader spot checks (state which screen reader, or "not performed").
- Visible focus, logical focus order, skip link, landmarks, alt text for all meaningful images (editable in CMS),
  captions/transcripts for films where speech exists, no information by colour alone, target size ≥ 24 CSS px (aim 44).
- `prefers-reduced-motion` honoured everywhere.

## 5. Responsive and browser coverage
Viewports: 320, 360, 375, 390, 414, 768, 1024, 1440, 1920 px — no horizontal scroll, no clipped content, readable type.
Browsers: Chromium, Firefox, WebKit (Playwright). Emulation is labelled as emulation. Physical Android/iOS results are
only recorded when a human performed them and supplied evidence.

## 6. Security
Server-side authorization for every admin action; database row-level policies; validated uploads; rate-limited public
endpoints; no secrets in Git; drafts never publicly accessible; no arbitrary HTML/JS in CMS content; secure headers.

## 7. Engineering
Strict TypeScript where practical; lint clean; unit and integration tests for logic; independent e2e tests by QA; no
skipped/weakened tests to pass; each sprint yields a runnable increment.
