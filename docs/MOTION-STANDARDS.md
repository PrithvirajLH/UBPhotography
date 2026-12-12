# Motion Standards

Motion serves photographs and films. If an effect competes with an image, the image wins.

## 1. Principles
1. Mobile first; desktop enhances.
2. Original and photography-derived (light, exposure, lens, film, depth, framing) — no generic decorative 3D.
3. Native scrolling and touch gestures are sacred: **no scroll hijacking**, no scroll-jacked snapping that fights the user.
4. Content first: no unnecessary loading screens; photographs and contact paths are usable before 3D finishes loading.
5. Every animation is interruptible, cancellable and conflict-free.
6. Every desktop interaction has touch and keyboard equivalents.
7. Usability over spectacle, always.

## 2. Adaptive motion tiers
| Tier | Target | Rendering | Must preserve |
|---|---|---|---|
| 1 | Capable desktop and flagship mobile | Full signature scene, full shaders, DPR ≤ 2 | All |
| 2 | Typical modern mobile | Reduced texture resolution, DPR cap ~1.5, simplified shaders, fewer passes | All |
| 3 | Resource-constrained devices | Lightweight CSS/2D or minimal WebGL, no post-processing | All |
| 4 | `prefers-reduced-motion`, no WebGL, context loss, Save-Data | Static, art-directed composition; opacity/cross-fades only (or none) | All |

"All" = visual quality, navigation, photography access, contact functionality, readability, responsive interaction.
The Tier 4 experience must be visually exceptional in its own right and is reviewed like any other design.

### Tier selection
- Initial tier from capability signals (WebGL2 availability, `deviceMemory`/`hardwareConcurrency` where present,
  reduced-motion, Save-Data, viewport) — never from user-agent sniffing alone.
- Runtime adjustment from **measured** frame time (e.g. rolling average over ~2 s): downgrade when sustained frame
  time exceeds budget; upgrade cautiously only after sustained headroom; never oscillate (hysteresis).
- Users can opt into reduced motion via a visible control in addition to the OS setting.

## 3. Budgets (initial; refined by ADR in Sprint 1)
| Budget | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| Frame time | ≤ 16.7 ms | ≤ 16.7 ms (≥ 50 FPS floor) | ≤ 20 ms |
| Draw calls | ≤ 100 | ≤ 50 | ≤ 15 |
| Texture memory | ≤ 128 MB | ≤ 64 MB | ≤ 16 MB |
| Max texture size | 4096 | 2048 | 1024 |
| Motion JS (gzip, lazy) | ≤ 250 KB | same chunk, fewer features | ≤ 30 KB |

## 4. Motion tokens
Defined by motion-designer, published in `design/design-system/tokens.json` by ui-ux-designer:
- Easing: named curves (e.g. `ease.exposure`, `ease.shutter`, `ease.drift`) as cubic-béziers / GSAP eases.
- Durations: `instant` ≤ 100 ms, `quick` 150–250 ms, `standard` 300–500 ms, `cinematic` 600–1200 ms (only for
  non-blocking transitions).
- Stagger, sequencing and choreography rules; interruption behaviour per token.
- Triggers: viewport entry (IntersectionObserver), user input, route change. No time-based autoplay that blocks content.

## 5. Engineering rules
- Lazy-load the 3D/motion chunk after first contentful paint; never block LCP on WebGL.
- One owner per animated property; kill/revert GSAP timelines on unmount and on route change.
- Dispose geometries, materials, textures and render targets; pause the render loop when offscreen or
  `document.hidden`; use `frameloop="demand"` where appropriate in R3F.
- Handle `webglcontextlost` (prevent default, pause) and `webglcontextrestored` (rebuild); fall back to Tier 4 on failure.
- No layout-thrashing animations; animate transform/opacity; avoid animating layout properties.
- Respect `prefers-reduced-motion` at both CSS and JS levels.

## 6. Review checklist (motion)
Original? Serves the photograph? Smooth at the target tier on mid-range mobile? Interruptible? Touch/keyboard parity?
Tier 4 excellent? Budgets met with measurements? Disposal and context-loss handled?
