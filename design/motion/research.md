# S1-003 — Motion research

- **Task:** S1-003 · **Owner:** motion-designer · **Version:** S1-003-v1 · **Date:** 2026-12-12 (all URLs accessed this date)
- **Use:** inspiration and constraint-finding only. Nothing here is copied. Each reference names the principle taken
  **and** what is deliberately not taken. The imitation check for each concept is in `concepts.md` §7.
- **How each reference was checked (honesty column "Read"):**
  - `opened` means the page was fetched and read during this task.
  - `search` means it was confirmed through search-result summaries only, and the page itself was not opened. Any claim
    from a `search` row is limited to what those summaries state.
  - `canonical` means a standard specification or documentation URL that was cited from known structure and not re-opened
    in this task. These rows are for the builder and QA to read; no concept depends on an unverified detail in them.

---

## 1. Photographic phenomena (the source material for every concept)

| # | Reference | URL | Read | Fact used (as stated by the source) | Principle taken |
|---|---|---|---|---|---|
| R1 | Latent image | https://en.wikipedia.org/wiki/Latent_image | search | Exposure leaves an invisible image; the developer reduces only the silver halide crystals that carry latent-image centres | **Concept A:** the image is already "there" before it is visible. Development makes it visible; it does not create it. Motion reveals and never invents. |
| R2 | CUNY *Photography: What, How, Why*, ch. 16 "Print processing" | https://pressbooks.cuny.edu/photographywhathowwhy/chapter/printing-the-negative-2/ | search | Print processing sequence: developer → stop → fix. Longer development gives a darker image, and the stop bath halts development | **Concept A:** development has a **defined end state (stop bath)**. Every motion ends in the exact final photograph and then stops, with no idle loop. |
| R3 | Zone System | https://en.wikipedia.org/wiki/Zone_System | search | 11 tonal zones from 0 (black) to X (white), one stop apart, with V as middle grey | **Concepts A and C:** tone is ordered, so a reveal can be **ordered by tone** (shadows first), not by a random noise mask. |
| R4 | B&H Explora, "A Primer on Rangefinder Cameras" | https://www.bhphotovideo.com/explora/photography/buying-guide/primer-rangefinder-cameras | search | In a coincidence rangefinder, turning the focus ring moves a secondary image, and focus is reached when the two images line up in the central patch | **Concept B:** focus as **alignment** of two images in a small patch, not as blur. |
| R5 | Optical / coincidence rangefinder | https://en.wikipedia.org/wiki/Optical_rangefinder | search | Two windows, a beam-splitter (semi-silvered mirror), triangulation, one eyepiece | **Concept B:** the secondary image is a **second view of the same scene**, so the effect needs no extra asset (the same texture, offset). |
| R6 | Cambridge in Colour, "Depth of field" | https://www.cambridgeincolour.com/tutorials/depth-of-field.htm | search (URL confirmed via a linking page) | Circle of confusion, focal length and aperture control depth of field | **Rejected direction (§4):** blur-based DoF over a finished photograph reads as "low quality" on a portfolio. The principle kept is that **sharpness is the photographer's decision**, so the site never blurs a photograph at rest. |
| R7 | Anti-halation backing | https://en.wikipedia.org/wiki/Anti-halation_backing | search | Strong light passing through the base scatters back into the red-sensitive layer, giving a red-orange halo at highlight edges | **Rejected as an effect (§4):** halation would alter the photograph's pixels. Kept as a **colour note** only: any warm light in the scene (e.g. the enlarger lamp, Concept C) sits around the photograph, never on it. |
| R8 | CineD, "Chasing the glow: understanding halation" | https://www.cined.com/chasing-the-glow-understanding-halation-and-why-filmmakers-keep-coming-back-to-it/ | search | Halation is an edge effect, unlike bloom; strong halation obscures detail | Same as R7: an effect that obscures detail is not allowed on the subject photograph. |
| R9 | Hyperallergic, "Hiroshi Sugimoto's Otherworldly Photographs of Movie Theaters" | https://hyperallergic.com/323313/hiroshi-sugimotos-otherworldly-photographs-of-movie-theaters/ | search | *Theaters*: the shutter stays open for a whole film, the screen becomes a white rectangle, and the room is lit only by the projection | **Principle:** time compressed into one frame; the **light source defines the space**. Concept C lights its scene only by the "projection" of the photograph and a lamp falloff. The white-screen image itself is not reproduced, and long accumulation is rejected (§4). |
| R10 | Magnum Photos, "Magnum Contact Sheets" (theme page) | https://www.magnumphotos.com/theme/magnum-contact-sheets/ | search | Contact sheets are direct prints of negative sequences that let a viewer retrace the photographer's movement through time and space | **Principle:** **selection is authorship.** Concept C shows the photographer's framing decision as the event. Not taken: no contact-sheet grid, no grease-pencil or chinagraph marks, no sprocket graphics. |
| R11 | Eye Magazine, review of *Magnum Contact Sheets* | https://eyemagazine.com/review/article/one-image-many-photos | search | Photographers' marks on contact sheets (e.g. a ringed frame) show each photographer's hand | Same as R10: the editing decision is the story. The visual language of marks is **not** used, because it is strongly associated with that archive. |
| R12 | MoMA, Dayanita Singh, *Museum of Chance* | https://www.moma.org/collection/works/221934 | search | Teak "photo-architecture" structures in which photographs are arranged and re-arranged; display, archive and storage in one object | **Principle (Indian photographic practice):** the exhibition is a **physical object that holds and sequences prints**. Concept C's easel is a working object that holds one print at a time, in an owner-set sequence. Not taken: no teak structures, folding screens or her sequencing. |
| R13 | Smithsonian, "Why this photographer created a portable, pocket-sized museum" | https://www.smithsonianmag.com/smart-news/why-photographer-created-portable-pocket-sized-museum-180968778/ | search | Singh's museums made portable and pocket-sized | **Principle:** an exhibition can live in the hand, which is the 390 px phone. Supports mobile-first framing; nothing visual is taken. |

## 2. Photography-led and award-level web work

| # | Reference | URL | Read | What it does | Principle taken | Deliberately not taken |
|---|---|---|---|---|---|---|
| W1 | Awwwards, "Félix Péault • Photographer" (Honorable Mention, 2026-01-19) | https://www.awwwards.com/sites/felix-peault-photographer | opened | Series galleries, zoom-to-fill image views, a sliding info panel; tags list Svelte/Anime.js and **no WebGL** | An award-level photographer site can be **restrained**: the photographs carry it, and motion is in panels and transitions. This argues for render-on-demand scenes that are still at rest. | Its panel/zoom layout and infinite series list |
| W2 | Contra, "FOCAL — a lens launch site you can focus yourself" | https://contra.com/p/M2gcQmEL-focal-a-lens-launch-site-you-can-focus-yourself | search | Product site where the visitor drags to turn a lens, scrolls to zoom and points to focus | Hands-on optics are engaging when the **gesture maps to a real control**. | It is the nearest prior art for Concept B (see concepts §7). Its lens-turning UI, scroll-to-zoom and focus-by-pointer are not used. |
| W3 | Framer Marketplace, "Rack Focus Scroll" | https://www.framer.com/marketplace/components/rack-focus-scroll/ | search | Scroll moves focus between photos like a rack focus | **Negative reference:** scroll-linked blur is now a template pattern, so it cannot be our signature. | Scroll-driven blur of any kind |
| W4 | Codrops, "Inside HAOQI.DESIGN: Letting DOM and WebGL share a retro-futurist stage" (2026-08-15) | https://tympanus.net/codrops/2026/08/15/inside-haoqi-design-letting-dom-and-webgl-share-a-retro-futurist-stage/ | search | DOM and WebGL share one scroll source; a one-frame lag was fixed by putting scroll reading and rendering in one frame loop | When a canvas must track DOM, **read layout and render in the same rAF**. Our answer is stronger: the canvas lives **inside** the stage element in normal flow, so native scroll moves it with no sync code at all. | Its retro-futurist art direction and full-page shared stage |
| W5 | Codrops, "On-Scroll Revealing WebGL Images" (2024-02-07) | https://tympanus.net/codrops/2024/02/07/on-scroll-revealing-webgl-image-explorations/ | search | R3F image reveals driven by one `uProgress` uniform; a fixed full-screen canvas drifts from native scroll, so it uses **Lenis** to sync | **Kept:** one progress uniform per transition, with the shader doing the work, keeps JS small. **Counter-principle:** a fixed full-screen canvas forces smooth-scroll libraries, which ADR-0005 forbids. So canvases are per-stage, in flow. | Lenis, noise/grid reveals, full-screen fixed canvas |
| W6 | Codrops, "Building a Scroll-Revealed WebGL Gallery with GSAP, Three.js, Astro and Barba.js" (2026-02-02) | https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/ | opened | Planes sized to each `<img>` rect; ScrollSmoother becomes the scroll source ("we can't rely on the browser's native scroll"); DPR capped at 2; dispose geometries/materials/textures on page change | **Kept:** DPR cap, disposal on route change, and planes sized from the DOM rect (stage-sized here). **Counter-principle:** replacing native scroll is exactly what MOTION §1.3 forbids. Same stack (Astro + Three), opposite scrolling decision. | ScrollSmoother, Barba, ScrollTrigger-driven reveals |
| W7 | Codrops, "WebGL Shader Techniques for Dynamic Image Transitions" (2025-01-22) | https://tympanus.net/codrops/2025/01/22/webgl-shader-techniques-for-dynamic-image-transitions/ | search | SDF circles, noise patterns, smooth merging for image-to-image transitions | Transitions belong **between** images, not on a settled image. | SDF/noise transition looks: they are generic and not photographic |
| W8 | Codrops, "How to Code a Shader Based Reveal Effect with React Three Fiber & GLSL" (2024-12-02) | https://tympanus.net/codrops/2024/12/02/how-to-code-a-shader-based-reveal-effect-with-react-three-fiber-glsl/ | search | Perlin noise mixed with a radial gradient to reveal an image | **Negative reference:** noise-dissolve reveals are the web's default "WebGL reveal". Concept A must be **tone-ordered** (R3) so that it is not this. | Noise or radial masks |
| W9 | glfx.js documentation | https://evanw.github.io/glfx.js/docs | search | Notes that real bokeh is polygonal because of aperture blades | Optical truth is in the details. If any lens effect is ever used, it follows the real optics. Supports the rejection of generic blur (§4). | The library itself (not a dependency) |
| W10 | Codrops, "Shader Lab" (basement.studio) | https://tympanus.net/codrops/discover/shader-lab/ | search | Layered effect editor (grain, halftone, bloom, animated masks) | **Negative reference:** stacking film-look effects on a photo is a commodity. Our concepts change the space around the photograph, not the photograph. | Effect stacks over images |

## 3. Engineering and accessibility constraints

| # | Reference | URL | Read | Constraint applied in the concepts |
|---|---|---|---|---|
| E1 | MDN, "WebGL best practices" | https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices | search | No portable VRAM query, so track our own texture memory (`concepts.md` §1.6 formula); `webglcontextlost` can come from GPU memory pressure; GPU-compressed formats save VRAM (an S1-005 option, not assumed) |
| E2 | `webgl-memory` (greggman) | https://github.com/greggman/webgl-memory | search | `texImage2D` may need about 2× the memory of `texStorage2D`; S1-006 measures with it. The estimates in `concepts.md` use the single-allocation figure, and the margin to the tier caps covers 2× |
| E3 | three.js manual, "How to dispose of objects" | https://threejs.org/docs/#manual/en/introduction/How-to-dispose-of-objects | canonical | One GPU-resource registry disposes everything on unmount (ADR-0005, C-0005-3) |
| E4 | MDN, `WEBGL_lose_context` | https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context | canonical | Forced context-loss test in S1-006/S2-012 |
| E5 | MDN, Intersection Observer API | https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API | canonical | Stage visibility gates loading and rendering, and observes without moving the page |
| E6 | MDN, Page Visibility API | https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API | canonical | Pause on `document.hidden` |
| E7 | MDN, `Navigator.deviceMemory` / `NetworkInformation.saveData` | https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory , https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData | canonical | Capability signals (Chromium only, absent on iOS), so the tier never depends on them alone |
| E8 | web.dev, "prefers-reduced-motion: Sometimes less movement is more" | https://web.dev/articles/prefers-reduced-motion | search | Honour reduced motion in CSS **and** JS (`matchMedia('(prefers-reduced-motion: reduce)')` plus a `change` listener), so switching the setting mid-session drops to Tier 4 live |
| E9 | W3C, Understanding SC 2.3.3 Animation from Interactions | https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions | search | Interaction-triggered non-essential motion must be disableable (site toggle + OS setting → Tier 4) |
| E10 | W3C, Understanding SC 2.2.2 Pause, Stop, Hide | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide | search | No concept autoplays a sequence. Each motion is a one-shot under 1.2 s, triggered by the user or by first entry |
| E11 | W3C, Understanding SC 2.3.1 Three Flashes or Below Threshold | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | canonical | The luminance-transition rate limit (`concepts.md` §1.5): never more than 3 full luminance excursions per second |
| E12 | W3C, Understanding SC 2.5.1 Pointer Gestures and SC 2.5.7 Dragging Movements | https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html , https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | canonical | Every swipe or drag has a single-tap button alternative (both AA in WCAG 2.2) |

## 4. Synthesis: principles the concepts must follow

| Id | Principle | Source refs |
|---|---|---|
| PR-1 | **The photograph at rest is untouched.** Once a frame settles, its pixels equal the source rendition (no grain, blur, tint, halation or overlay), and the render loop stops. | R2, R6–R8, W1, W10 |
| PR-2 | **Motion happens around or between photographs**, never on top of the one being looked at. Transitions run while the image is arriving or covered. | W7, W8 |
| PR-3 | **Reveals are ordered by photographic logic** (tone order, light, framing), never by decorative noise. | R1, R3, W8 |
| PR-4 | **No extra assets.** Each effect is computed from data the content model already has: renditions, `focal_point`, `crops`, `dominant_color`, `alt`, `caption`. No depth maps (ADR-0008 does not produce them). | R5, S0-005 §3.1 |
| PR-5 | **The canvas lives in flow, inside the stage**, so native scroll moves it. No fixed full-screen canvas, no smooth-scroll library, no scroll sync code. | W4, W5, W6, ADR-0005 |
| PR-6 | **The editing decision is the story.** Selection and framing are the photographer's authorship. | R10–R12 |
| PR-7 | **Defined end state.** Every motion has a stop-bath moment and can be completed instantly when interrupted. | R2, MOTION §1.5 |
| PR-8 | **Render on demand.** Zero frames at rest saves battery and heat, which matters on the R-002 reference device. | E1, E6, W1 |
| PR-9 | **Gesture equals real control, with a button twin.** Any gesture maps to a real photographic control and has a tap/keyboard equivalent. | W2, E12 |
| PR-10 | **The static version is the base layer.** The Tier 4 markup is the HTML everyone gets first; Tiers 3→1 enhance it. | MOTION §2, ADR-0005, S0-002 §6 |

## 5. Rejected directions found during research (recorded so they are not re-proposed)

| Direction | Phenomenon | Why rejected |
|---|---|---|
| Depth-map parallax ("2.5D photo") | Depth / parallax | Needs a depth map per photo. ADR-0008 has none, and ML depth at ingest is not planned. High vestibular risk, and a commodity look. |
| Depth-of-field / rack-focus blur on scroll | Aperture / DoF | Blurs the work (PR-1), is a template pattern (W3), and reads as low quality on a portfolio. |
| Shutter-iris transition | Leaf shutter / aperture blades | The web's most common "photography" cliché. The dark-to-light cycle risks flashing on rapid use, and it covers the image fully. |
| Long-exposure accumulation | Long exposure (R9) | It must animate over the photo for seconds (PR-1, PR-2), and averaging the frames destroys them. The principle "the light source defines the space" moves into Concept C. |
| Film-look effect stack (grain, halation, light leaks) | Film stock | Alters the photograph's pixels (PR-1). It is a commodity (W10), and light leaks are flashing-adjacent. |
| Gyroscope tilt | Camera movement | iOS needs a permission prompt, it carries vestibular risk, and it is not reachable by keyboard. Allowed only as an opt-in extra in a later spec; none of the three concepts depends on it. |

## 6. Gaps and limits of this research

- No physical device was used, and no reference was performance-tested. The concepts' numbers are estimates (`concepts.md`
  §1.6).
- Rows marked `search` rely on search-result summaries. Before S1-005 cites one of them as a technical source, the page
  should be opened.
- The imitation check (`concepts.md` §7) covers these references plus three targeted searches for prior art ("darkroom
  enlarger easel" web interactions; "rangefinder focus patch" web interactions; "darkroom developing" WebGL effects, all
  run 2026-12-12). A search that finds nothing is not proof that nothing exists, so the reviewer should apply their own
  knowledge as well.
