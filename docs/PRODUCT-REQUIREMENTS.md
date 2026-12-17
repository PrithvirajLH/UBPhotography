# UB Photography — Product Requirements

Status: baseline v1 (bootstrap). Owner of refinements: product-planner (proposes) → orchestrator (applies).

## 1. Product
A cinematic, mobile-first portfolio website for **UB Photography** (professional photography and cinematography,
Indian clients, multiple photography categories) plus **UB Studio**, a custom admin portal that lets the owner manage
the entire site without code.

## 2. Business objectives (in priority order)
1. Generate qualified client inquiries (form, WhatsApp, phone, email).
2. Showcase professional photography and films with the quality they deserve.
3. Establish a distinctive personal brand that does not look like a template.
4. Convert visitors into potential customers through clear journeys from work → trust → contact.
5. Enable complete website management without coding (see `ADMIN-REQUIREMENTS.md`).

## 3. Audience
- Prospective clients in India searching on mobile (mid-range Android dominant, iPhone significant), often on variable
  mobile networks. WhatsApp is the expected first contact channel.
- Secondary: agencies, brands and collaborators on desktop reviewing portfolios.
- The owner/editor using UB Studio on desktop and occasionally mobile.

## 4. Creative direction
Artistic storytelling; award-calibre experience; original experimental 3D motion derived from photography; cinematic
presentation; premium editorial typography; immersive but intuitive; mobile-first; desktop-enhanced. References
(Three.js, React Three Fiber, GSAP, GLSL, Magic UI, Aceternity UI, Awwwards winners) inspire — they are never copied.
The public site should feel like a **curated digital photography exhibition**.

## 5. Public website capabilities
The planner and designers decide the final information architecture. Expected capabilities:

| # | Capability | Notes |
|---|---|---|
| P1 | Cinematic homepage | Photography visible immediately; no blocking loader |
| P2 | Signature immersive 3D experience | Original, photography-derived, 4 motion tiers |
| P3 | Featured photography | Curated by the owner in UB Studio |
| P4 | Photography collections | By category (categories editable, not hard-coded) |
| P5 | Individual project stories | Narrative layout of mixed media with captions |
| P6 | Mixed photo + video galleries | Accessible viewer, swipe on touch, keyboard on desktop |
| P7 | Cinematography and films | Lazy-loaded video, poster frames, no autoplay audio |
| P8 | About the photographer | Owner-supplied facts only |
| P9 | Photography services | Owner-supplied; prices optional, INR if shown |
| P10 | Contact and booking | Inquiry form + WhatsApp + phone + email, reachable in ≤ 2 taps on mobile |
| P11 | Client inquiry form | Validated, spam-protected, rate-limited, stored and notified |
| P12 | WhatsApp / telephone / email contact | `wa.me` deep link, `tel:` with +91 format, `mailto:` |
| P13 | Social media integration | Links (and optional lightweight embeds only if performant) |
| P14 | SEO | Metadata, sitemap, robots, canonical URLs, structured data (Organization/LocalBusiness, CreativeWork, VideoObject) |
| P15 | Social sharing metadata | Open Graph and Twitter cards per page/project |
| P16 | Accessible navigation | Keyboard, screen reader, visible focus, skip link |
| P17 | Responsive image viewing | srcset, AVIF/WebP, focal points, zoom where useful |
| P18 | Fast mobile loading | See `QUALITY-STANDARDS.md` performance targets |
| P19 | Legal pages | Privacy policy (inquiry data), image copyright notice — owner to confirm text |
| P20 | Ceremony chapters | Wedding stories can be grouped into owner-named chapters (e.g. Haldi, Sangeet, Pheras) with a sticky chapter jump bar on mobile (UD-004) |
| P21 | Viewer slideshow | Optional user-started, pausable slideshow in the photo viewer; never autoplays; respects reduced motion (UD-004) |
| P22 | Optional watermark | Owner-controlled light watermark on public image renditions, off by default; originals stay clean (UD-004) |

## 6. Content rules
- Use **properly licensed demonstration assets** (record source URL and licence per asset) until the owner supplies work.
- Clearly label placeholder content in the UI and in the CMS (`PLACEHOLDER`).
- Never fabricate client names, testimonials, contact details, awards, publications or achievements.
- Brand facts (name spelling, logo, bio, services, pricing, phone, WhatsApp number, email, social handles, city/region)
  are **owner-supplied**. Until supplied they are placeholders and tracked as `user` approval tasks.

## 7. Infrastructure constraints
- Prefer free tiers whose terms permit commercial use. Record terms and limits in an ADR with source and date.
- No purchases, paid plans, domain registration or external account creation without explicit user authorisation.
- No deployment without explicit user authorisation.

## 8. Non-goals (initial release)
E-commerce/print sales, client proofing galleries, multi-language content (design should not preclude adding Hindi or
regional languages later), multi-tenant admin.

Possible later phase (recorded in UD-004, not scheduled): a private client-delivery portal (invite-only galleries,
favourites, downloads, face/selfie search; face search needs explicit DPDP Act 2023 consent and a paid service).

## 9. Success measures
- Inquiry conversion: inquiry actions (form submit, WhatsApp tap, call tap, email tap) are measurable via a privacy-
  respecting analytics option chosen in an ADR.
- Quality gates in `QUALITY-STANDARDS.md` met for every released page.
- Owner can complete every task in `ADMIN-REQUIREMENTS.md` §Acceptance without developer help.
