# S1-005 — Final motion variant names and parameters (RN-07 binding)

- **Version:** motion-spec-v2 · **Owner:** motion-designer · **Date:** 2026-12-18 · v2: shared rules scoped and shadow naming split (DEF-S1-005-05); the mapping is unchanged.
- **Source:** `planning/sprints/S0-content-model.md` §4.2 (provisional motion variants) and §4.3 (allowed variants per
  section type).
- **Binding:** RN-07 says the names bind in one S2 task after S1 approval, and an upcaster maps provisional names to final
  ones. Theme names (`surface.*`, palette, accent, grain) are **not** in scope here; S1-007 binds them.
- **Token references:** `motion-tokens.md`. Tier rules: `tiers.md`.

## 1. Mapping (provisional → final)
| # | Provisional (§4.2) | **Final name** | Change | Upcaster |
|---|---|---|---|---|
| 1 | `none` | **`none`** | kept | identity |
| 2 | `reveal.fade` | **`reveal.fade`** | kept | identity |
| 3 | `reveal.exposure` | **`reveal.exposure`** | kept; parameters defined | identity |
| 4 | `reveal.stagger` | **`reveal.stagger`** | kept | identity |
| 5 | `drift.depth` | **`drift.depth`** | kept; mechanism fixed to CSS view timelines | identity |
| 6 | `transition.shutter` | **`entrance.hang`** | **renamed** | `transition.shutter` → `entrance.hang` |
| 7 | `signature.stage` | **`signature.stage`** | kept (concept-neutral); the concept is chosen by the `concept` field | identity |
| — | `concept` enum placeholder `concept.s1` (§4.3 row 2) | **`easel`** (`tray` reserved for fallback A, disabled) | final value | `concept.s1` → `easel` |

- **Why rename row 6:**
  - "Shutter" suggests an iris or shutter reveal, and research §5 rejected the shutter iris.
  - The variant is the hero's one-shot entrance, and in D1's language a print is *hung*. The new name says what the visitor
    sees and avoids a misleading owner-facing label.
- **Why `signature.stage` is kept:** if the ADR-0016 fallback (A) were ever activated, only `concept` would change. No
  registry churn.
- **Registry impact for S2:**
  - In §4.3 row 1 (`hero.cinematic`), the motion list becomes `none`, `entrance.hang`, `reveal.exposure`, `drift.depth`.
  - The upcaster runs on read, as in the §4.1 contract.
  - No other row changes. Every list still contains `none`, so G-04 holds.

## 2. Parameters per variant and per tier
Shared rules (v2: scoped per DEF-S1-005-05):
- **For `reveal.fade`, `reveal.exposure`, `reveal.stagger` and `drift.depth` only:**
  - They are never applied to elements in the initial viewport at load. Those render in their final state, so the LCP
    and first-viewport text are never hidden or delayed.
  - The trigger is `IntersectionObserver`, threshold 0.2, `rootMargin: 0px 0px -8% 0px`, once (`drift.depth` uses its
    CSS view timeline instead). If IO is unsupported, the variant behaves as `none`.
- **`entrance.hang` is the one declared first-paint exception.** It runs on the `hero.cinematic` section at first
  paint, never animates the photo (the LCP), and finishes in ≤ 600 ms (§2.1).
- **`signature.stage`** follows `signature-spec.md`. It is driven by requests, not by viewport entry.
- **For every variant:**
  - Hidden initial states exist only under `html[data-motion="auto"]` with `prefers-reduced-motion: no-preference`.
    Without JS, with reduced motion or at Tier 4, the content is simply visible.
  - Transform and opacity only. No filters on photographs.
- **Shadow naming:**
  - The hero print's shadow is **`elev.print.hero`** (a `hero.cinematic` token, owned by S1-007), and `entrance.hang` may
    fade it.
  - The Easel's **E1** (`signature.experience` only) is a different element and is **never animated** at any tier
    (`signature-spec.md` §1.2 (b)).

| Final variant | Meaning | Tier 1–2 parameters | Tier 3 parameters | **Tier 4 / reduced motion equivalent** |
|---|---|---|---|---|
| `none` | Static | — | — | Static (identical) |
| `reveal.fade` | The section fades in on entry | opacity 0 → 1, `dur.reveal` 360 ms, `ease.fade`, no translate | same (CSS, 0 KB) | **Visible from first paint**, no animation |
| `reveal.exposure` | The print "exposes" onto its mat: the paper (mat) is shown at once, and the photo builds on it | Mat and label visible; `<img>` opacity 0 → 1, `dur.reveal.exposure` 600 ms, `ease.exposure`; the wall label follows 120 ms later with opacity 360 ms | Photo opacity 0 → 1, 360 ms, `ease.fade` (plain fade), no delay | **Print and label visible from first paint** |
| `reveal.stagger` | Grid items enter in sequence | Each item: opacity 0 → 1 plus translateY 12 px → 0, 360 ms, `ease.rise`; stagger 60 ms in DOM order; at most 6 staggered (later items join the 6th); items entering in the same IO batch form one sequence | Opacity only, 360 ms, stagger 40 ms, at most 4 staggered | **All items visible from first paint** |
| `drift.depth` | The whole matted print drifts slightly against its label as the visitor scrolls (never moves the page) | `animation-timeline: view()`, `translate` from +8 px to −8 px at 390 (+16 to −16 at ≥ 1024) across the element's view range, `ease.linear`. Applied to the print wrapper (mat plus photo), never to the image inside the mat, so nothing is cropped. Only under `@supports (animation-timeline: view())`; otherwise static. **No JS scroll listener** | **none** (static) | **Static** |
| `entrance.hang` (was `transition.shutter`) | Hero entrance: the print has just been hung | The photo is visible and static from first paint (it is the LCP, never animated). The hero print shadow `elev.print.hero` (not the Easel E1) fades 0 → 1 over 480 ms (`ease.exposure`). The wall label, H1 and CTAs go from opacity 0 and translateY 8 px to their rest, 360 ms each (`ease.rise`), staggered 80 ms, at most 3. Total ≤ 600 ms. Pure CSS `@keyframes`, so it runs before JS | Label, H1 and CTAs: opacity only, 240 ms, no stagger; shadow present from the start | **Everything at rest from first paint**, shadow included |
| `signature.stage` + `concept: easel` | The Easel signature (`signature.experience` only) | T1 `easel.full` / T2 `easel.lite` (`signature-spec.md` §3–§7) | `easel.css` (WAAPI, ≤ 8 KB) | **`easel.still`**: the rest composition with instant one-step swaps after off-screen decode (`tiers.md` §6) |

### 2.1 Mobile-text check for `entrance.hang`
Text that starts at opacity 0 must reach full opacity within 600 ms, so the "content first" rule (MOTION §1.4) holds. The
H1 is never the LCP element, because the hero photo is larger and painted first. If the text ever were the LCP candidate,
its first paint would be delayed by at most the 80 ms stagger offset. S2 QA checks LCP with and without the variant.

## 3. Which variants each section type may offer (§4.3, after the rename)
| Section type | Allowed motion variants (final) |
|---|---|
| `hero.cinematic` | `none`, `entrance.hang`, `reveal.exposure`, `drift.depth` |
| `signature.experience` | `signature.stage`, `none` |
| `featured.work` | `none`, `reveal.stagger`, `reveal.exposure` |
| `collections.strip`, `work.index`, `collection.projects`, `films.index`, `gallery.grid`, `services.list`, `recognition.list` | `none`, `reveal.stagger` |
| `text.block`, `film.feature`, `project.credits`, `contact.cta`, `testimonials`, `notfound.recovery` | `none`, `reveal.fade` |
| `story.media` | `none`, `reveal.exposure`, `drift.depth` |
| `project.next` | `none`, `reveal.exposure` |
| `teaser.link`, `about.profile` | `none`, `reveal.fade`, `reveal.exposure` |
| `contact.channels`, `inquiry.form`, `social.links`, `legal.document` | `none` |

- These lists are unchanged from §4.3 apart from the rename. Every list contains `none`, and every variant has a Tier 4
  equivalent (§2), so G-04 holds by construction.
- **`signature.stage` with `none`:** this renders the Tier 4 composition at every tier (the still, with instant swaps). It
  is an owner choice, not a degraded state.
- **Chapterable sections (UD-004 F1, rows 8–11):** chapters do not change motion. The chip-bar jump is native scrolling
  (`motion-tokens.md` §7).

## 4. Upcaster test cases (S2)
1. A section with `motion: 'transition.shutter'` reads as `entrance.hang`.
2. `signature.experience` with `concept: 'concept.s1'` reads as `easel`.
3. Every other §4.2 value reads unchanged.
4. An unknown value fails validation (closed enum). It is not silently mapped.
5. Round trip: an upcast document saves with the final names only.
