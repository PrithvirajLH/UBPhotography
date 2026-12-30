# Accessibility map — skip link, landmarks, focus order, reduced motion and Tier 4 (S1-008, ui-home-v1.1)

Spec version: **ui-home-v1.1** (S2-019; ui-home-v1 approved at 3a2b7a7). v1.1 deltas: skip-link placement with the demo banner (§1, DEF-S1-008-05); teaser DOM order and the heading list (§2, DEF-S1-008-01); featured card link names (§3). Focus order and tap counts are unchanged (§3).

**S2-022 change note (ui-home v1.3; REV-S2-020-01 DEF-S2-020-01; OD-004):** the Tier 4 row of the reduced-motion table states the v4 swap rule (334 ms between swap-applying frames). It said "≥ 250 ms apart" (the withdrawn v2 value). Nothing else in this file changed.

## 1. Skip link
`<a class="skip" href="#main">Skip to content</a>` is the **first Tab stop** on every page. It is visually hidden until focused, then shown as a 44 px tall button in `component.skip.bg` and `component.skip.text` (`type.ui` 16/1.25, 12 × 16 padding), with the standard focus ring (`components/skip-link.md`). Activating it moves focus to `main` (`tabindex="-1"`).

**Placement with the demo banner (v1.1, DEF-S1-008-05).** In v1 the focused link sat at `top: 8px`, on the ink demo banner, so its ink ring (3 px, 2 px offset) had no contrast against the banner and was invisible. v1.1:
- **DOM:** the demo banner `p` comes first, then the skip link, then the header. The banner is not focusable, so the skip link is still the first Tab stop, and screen readers still read the G-10 disclosure first. Without a banner (production), the skip link is the first element in `body`.
- **Position:** `.skip:focus { top: auto; margin-top: 6px }`. With `top: auto` an absolutely positioned box takes its static position, which is directly under the banner whatever the banner's height (it wraps to 2 lines at 390 and is 1 line at 1440), or the top of the page when there is no banner. The 44 px link plus its 5 px ring (2 offset + 3 ring) needs 54 px; the header is 56 (72 at ≥ 1024), so the whole ring lies on the wall header.
- **Contrast (SC 1.4.11, 2.4.7):** the ring is ink `#1D1B17` on the wall header `#F2EEE6` and on the wall-coloured offset gap: **14.86:1** on both sides (≥ 3:1). The label stays wall on ink, 14.86:1.
- **Measured** (`tools/structure.mjs` → `tab.skip@390` / `skip@1440`): 390: banner y 0–51.1, link box 8, 57, 146 × 44, ring y 52.1–106.1, header y 51.1–107.1 (`ringOnBanner: false`, `ringInsideHeader: true`). 1440: banner y 0–33.5, link 8, 40, 146 × 44, ring y 34.5–88.5, header y 33.5–105.5. v1 for comparison: link 8, 8, 153 × 50, ring y 3–63.3, on the banner.
- The link covers the wordmark while focused, as in v1; it disappears on blur.
- **Component note:** `components/skip-link.md` (ds-v1, not in this task's paths) still says "top-left, 8 px from the edges". The v1.1 placement is a shell-level rule recorded here and in `shell/README.md` §1; the component spec should be aligned in the next ds patch (open question).
Capture: `screenshots/v11-skip-focus-390.png`, `v11-skip-focus-1440.png` (working, git-ignored).

## 2. Landmark map (home)
Overlay capture: `screenshots/ui-home-landmarks-390-chromium.png`. In the prototype the overlay is drawn with `?landmarks=1`.

| Landmark | Element | Accessible name | Contents |
|---|---|---|---|
| banner | `header.site-header` | — | wordmark (link "UB Photography (placeholder wordmark), home"), Contact, Menu; nav at ≥ 1024 |
| navigation | `nav.nav-main` (≥ 1024 only; `display:none` below) | "Main" | Work, Films, Services, About |
| main | `main#main` | — | sections in order (below) |
| region | `section.sig` | the H1 "Photographs that keep the feeling of the day." | Easel figure, rail group "Print controls", wall label, title block |
| region | `#work` | "On the wall" (H2) | 3 cards (H3 each; link names "No. 06, Two rings, one morning" etc., credit outside each link) + See all work |
| region | `#collections` | "Collections" (H2) | room list |
| region | `#films`, `#services`, `#about` | "Films", "Commissions", "The photographer" | teasers; DOM order room label + H2 → print (wall label, credit, Play pill) → body + link (v1.1) |
| region | `#visitors` (absent at zero) | "From the visitors' book" | placeholder items |
| region | `#contact` | "Tell us about your day." | channel rows |
| contentinfo | `footer.site-footer` | — | footer nav "Footer", contact line, Reduce motion switch, credits |
| navigation | `nav.foot-nav` | "Footer" | |
| dialog (modal) | `dialog#contact-sheet` | "Start a conversation" | channel rows |
| dialog (modal) | `dialog#site-menu` | "Menu" | nav "Menu", quick channels, switch |

Heading outline: H1 (Easel title) → H2 per section → H3 per featured card. No levels are skipped.

**DOM heading list, home (v1.1, captured by `tools/structure.mjs` → `headings["index.html"]`):**
1. H1 Photographs that keep the feeling of the day.
2. H2 On the wall
3. H3 Two rings, one morning
4. H3 Leather, worn in
5. H3 A stone hut above the ranges
6. H2 Collections
7. H2 Films
8. H2 Commissions
9. H2 The photographer
10. H2 From the visitors' book
11. H2 Tell us about your day.

**What each teaser's content falls under** (`filing["index.html"]`): the firework poster, "Play film 3:20" and "Watch the films" → H2 Films; the mehndi print and "See the services" → H2 Commissions; the lamp print and "Read more" → H2 The photographer. In v1 the films poster and Play link fell under H2 Collections, the mehndi print under Films, and the lamp print under Commissions (DEF-S1-008-01).
The demo banner is a `p` outside the landmarks. It is read first, by design (a G-10 disclosure).

## 3. Focus order (390, home)
Diagram: `screenshots/ui-home-focusmap-390-chromium.png` numbers every Tab stop on the full page (the overlay is drawn with `?focusmap=1`). The 1440 first viewport is `ui-home-focusmap-1440-chromium.png`.
The measured order of the first 9 stops (`measure.json` → `sheet.tabOrderFromTop`) is: 1 Skip to content · 2 wordmark · 3 Contact · 4 Menu · 5 Full frame · 6 Previous print · 7 Next print · 8 View the story · 9 See the work.
After that come: the featured cards (3) · See all work · 5 collection rows · Play film · Watch the films · See the services · Read more · 4 contact rows · footer links · footer Contact · Privacy · Image copyright · Reduce motion.
At ≥ 1024 the nav links Work, Films, Services and About come between the wordmark and Contact, and there is no Menu stop.
The **focus order** equals the visual order at every breakpoint. Grid placement at ≥ 1024 (stacked cards alternate sides) moves the print but not the link, because each card is a single link.
- **v1.1 teasers:** the room label and H2 now come before the print in the DOM, while the print still shows first on phones. Neither is focusable, so the Tab sequence is unchanged: in each room the Play pill (in the print) precedes the CTA link, in the DOM and on screen.
- **v1.1 featured cards:** each card is still one Tab stop; its name is now "No. 06, Two rings, one morning" (catalogue label + title, featured.work.md §6). The credit is outside the link and is not a stop.
- **Re-check (v1 at 3a2b7a7 vs v1.1, `tools/structure.mjs` → `tab`):** 35 stops at 390 and 38 at 1440 in both. The only differences are the three card names (new demo stories and the new name rule) and the footer links' text content ("Privacy" and "Draft" are now separate flex items; their accessible names are unchanged, see measure.json → `v11.footerNames`).

## 4. Focus visibility
- The ring is defined in `components/focus-ring.md` (ds-v1.1). It is 3 px on a 2 px surface-colour offset gap, in the `--focus` role: ink #1D1B17 on wall, smoke and paper (14.86:1), wall #F2EEE6 on ink (14.86:1).
- The ring is never clipped:
  - the Easel rail sits 12 px below the stage;
  - carousel scrollers have 8 px block padding;
  - the chapter bar is 54 px with 5 px block padding (DEF-S1-007-01).
- Captures:
  - Contact: `ui-home-contact-focus-390-chromium.png`
  - rail Next: `ui-home-rail-next-focus-390-chromium.png`
  - chapter chip: `ui-home-chipbar-focus-390-chromium.png` (the complete ring on "Mehendi" in a 54 px bar)

## 5. Reduced motion and Tier 4 (drawn)
| Trigger | What changes | Capture |
|---|---|---|
| OS `prefers-reduced-motion: reduce`, the footer/menu **Reduce motion** switch (stored as `ub.motion=reduce`), or `?motion=reduce` | `html[data-motion="reduce"]`. The sheet and menu open instantly. Carousels jump instead of smooth-scrolling. The Easel is in Tier 4 (below). Sections stay at rest (no reveals). | `ui-home-reduce-390x844-chromium.png` |
| Tier 4 (no WebGL, Save-Data, low memory, or reduced motion; tiers.md §6) | The Easel rest composition. Prev, Next and swipe swap instantly after decode, at least 334 ms between swap-applying frames (`motion.t4.swap.minSpacingMs`, signature-spec v4 at a6ae2b2), so at most 3 swaps start in any 1000 ms window; earlier requests are deferred and the latest request wins. No slideshow or autoplay. A polite live region announces each print. | `ui-home-easel-frame3-390-chromium.png`, `ui-home-easel-fullframe-390-chromium.png` |
| No JavaScript | The rail is hidden and the "All 5 prints" disclosure is shown. The Contact link goes to `#contact` (the band). | — |

The reduced-motion composition is pixel-identical to the motion-allowed rest state. Nothing is hidden or offset waiting for an animation, so content never depends on motion.

## 6. Targets and text
- At 390 there are no targets under 24×24 on index, the testimonials specimen, the contact specimen or the form (`measure.json` → `targets.*.under24 = []`).
- Every primary control (buttons, rows, cards, room links, wordmark) is ≥ 44 on its smaller side (`primaryMinSide: 44`).
- Reading text (paragraphs and captions) is ≥ 17 px (`type.body`), and the minimum reading paragraph measured is 17 px.
- 14 px (`type.fine` / `type.label`) is used only for credits, meta lines, labels and hints, as tokens.md defines. 12–13 px is used only for PLACEHOLDER tags and the demo banner.
