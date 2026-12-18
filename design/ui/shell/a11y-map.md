# Accessibility map — skip link, landmarks, focus order, reduced motion and Tier 4 (S1-008, ui-home-v1)

## 1. Skip link
`<a class="skip" href="#main">Skip to content</a>` is the first element in `body` and the first Tab stop. It is visually hidden until focused, then shown at the top left as a 44 px tall button in `component.skip.bg` and `component.skip.text`, with the standard focus ring (`components/skip-link.md`). Activating it moves focus to `main` (`tabindex="-1"`).
Capture: `screenshots/ui-home-skiplink-focus-390-chromium.png`.

## 2. Landmark map (home)
Overlay capture: `screenshots/ui-home-landmarks-390-chromium.png`. In the prototype the overlay is drawn with `?landmarks=1`.

| Landmark | Element | Accessible name | Contents |
|---|---|---|---|
| banner | `header.site-header` | — | wordmark (link "UB Photography (placeholder wordmark), home"), Contact, Menu; nav at ≥ 1024 |
| navigation | `nav.nav-main` (≥ 1024 only; `display:none` below) | "Main" | Work, Films, Services, About |
| main | `main#main` | — | sections in order (below) |
| region | `section.sig` | the H1 "Photographs that keep the feeling of the day." | Easel figure, rail group "Print controls", wall label, title block |
| region | `#work` | "On the wall" (H2) | 3 cards (H3 each) + See all work |
| region | `#collections` | "Collections" (H2) | room list |
| region | `#films`, `#services`, `#about` | "Films", "Commissions", "The photographer" | teasers |
| region | `#visitors` (absent at zero) | "From the visitors' book" | placeholder items |
| region | `#contact` | "Tell us about your day." | channel rows |
| contentinfo | `footer.site-footer` | — | footer nav "Footer", contact line, Reduce motion switch, credits |
| navigation | `nav.foot-nav` | "Footer" | |
| dialog (modal) | `dialog#contact-sheet` | "Start a conversation" | channel rows |
| dialog (modal) | `dialog#site-menu` | "Menu" | nav "Menu", quick channels, switch |

Heading outline: H1 (Easel title) → H2 per section → H3 per featured card. No levels are skipped.
The demo banner is a `p` outside the landmarks. It is read first, by design (a G-10 disclosure).

## 3. Focus order (390, home)
Diagram: `screenshots/ui-home-focusmap-390-chromium.png` numbers every Tab stop on the full page (the overlay is drawn with `?focusmap=1`). The 1440 first viewport is `ui-home-focusmap-1440-chromium.png`.
The measured order of the first 9 stops (`measure.json` → `sheet.tabOrderFromTop`) is: 1 Skip to content · 2 wordmark · 3 Contact · 4 Menu · 5 Full frame · 6 Previous print · 7 Next print · 8 View the story · 9 See the work.
After that come: the featured cards (3) · See all work · 5 collection rows · Play film · Watch the films · See the services · Read more · 4 contact rows · footer links · footer Contact · Privacy · Image copyright · Reduce motion.
At ≥ 1024 the nav links Work, Films, Services and About come between the wordmark and Contact, and there is no Menu stop.
The DOM order equals the visual order at every breakpoint. Grid placement at ≥ 1024 (stacked cards alternate sides) moves the print but not the link, because each card is a single link.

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
| Tier 4 (no WebGL, Save-Data, low memory, or reduced motion; tiers.md §6) | The Easel rest composition. Prev, Next and swipe swap instantly after decode, ≥ 250 ms apart. No slideshow or autoplay. A polite live region announces each print. | `ui-home-easel-frame3-390-chromium.png`, `ui-home-easel-fullframe-390-chromium.png` |
| No JavaScript | The rail is hidden and the "All 5 prints" disclosure is shown. The Contact link goes to `#contact` (the band). | — |

The reduced-motion composition is pixel-identical to the motion-allowed rest state. Nothing is hidden or offset waiting for an animation, so content never depends on motion.

## 6. Targets and text
- At 390 there are no targets under 24×24 on index, the testimonials specimen, the contact specimen or the form (`measure.json` → `targets.*.under24 = []`).
- Every primary control (buttons, rows, cards, room links, wordmark) is ≥ 44 on its smaller side (`primaryMinSide: 44`).
- Reading text (paragraphs and captions) is ≥ 17 px (`type.body`), and the minimum reading paragraph measured is 17 px.
- 14 px (`type.fine` / `type.label`) is used only for credits, meta lines, labels and hints, as tokens.md defines. 12–13 px is used only for PLACEHOLDER tags and the demo banner.
