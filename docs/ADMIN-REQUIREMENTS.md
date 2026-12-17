# UB Studio — Admin Portal Requirements

UB Studio is a secure, practical content-management product. Usability beats flourish. All capabilities below are
required for release unless the user explicitly defers one (recorded as an ADR).

## 1. Media management
- Upload photos and videos; bulk upload; per-file and overall progress; resumable or retry-able uploads.
- File validation: MIME sniffing + extension allowlist, size and dimension limits, reject executable/SVG-with-script content.
- Search and filter (type, category, tag, date, usage, orientation); categories and tags.
- Image and video previews; thumbnail/poster management.
- Captions and **alt text** (alt text required before an image can be published in a public section).
- Focal point and crop configuration per breakpoint/aspect ratio, previewed live.
- Media replacement (keeps references); manual ordering.
- Archival and deletion safeguards: soft delete/archive, confirmation, block hard delete while in use.
- Usage tracking: where each asset is used (pages, sections, projects).

## 2. Project management
- Create/edit projects and collections; reorder projects; reorder media within projects (drag and keyboard).
- Featured projects; project cover media; publish/unpublish; project metadata (title, slug, category, date, location,
  credits, description, SEO fields).
- Edit, rename and order ceremony chapters on a project and assign story sections to them (UD-004).

## 3. Dynamic page builder
- Add, remove, reorder (drag and drop **and** accessible move-up/move-down buttons), hide/show sections.
- Edit section text; change section media; choose supported layout variants, approved motion variants, and supported
  colour/visual settings — all from a closed registry (no arbitrary HTML/CSS/JS).
- Preview before publishing (draft preview route protected by auth/token).
- Save drafts; publish; unpublish; version history; restore a previous published version.

## 4. Site management
Navigation; branding (logo, wordmark text, favicon); contact information (phone, WhatsApp, email, address/region);
social links; SEO metadata defaults; homepage, about and services content; inquiries inbox (status: new, contacted,
booked, archived; notes; export); global theme settings within approved tokens; watermark on/off for public images, with an estimate of the image-transformation
quota it uses (UD-004).

## 5. Security
- Protected admin routes; secure authentication (provider decided by ADR; MFA option preferred).
- Server-side permission checks on every action; database row-level policies as defence in depth.
- Authorised media management only (signed upload URLs scoped to the session/role).
- Safe input validation (Zod on server); rich text sanitised to an allowlist.
- Draft and unpublished content never publicly accessible or cacheable.
- Audit trail for publish, restore and delete actions.

## 6. Section registry (build early — Sprint 2)
Each section type is defined once and used by both the public renderer and the CMS:
```
SectionDefinition {
  type: string                      // e.g. "hero.cinematic", "gallery.story", "contact.cta"
  version: number
  schema: Zod schema                // content fields, media references, limits
  layoutVariants: enum[]            // closed set
  motionVariants: enum[]            // subset of approved motion tokens/tiers
  themeOptions: enum[]              // approved token-based colour/visual options
  defaults: object
  editor: field UI hints            // labels, help text, ordering
}
Page { id, slug, status: draft|published, sections: SectionInstance[], seo, versions[] }
SectionInstance { id, type, version, hidden, layout, motion, theme, content }
```
Public pages in early sprints render from static data files that validate against the same schemas, so introducing the
CMS (Sprints 5–7) swaps the data source, not the page architecture.

## 7. Acceptance (owner task list)
The owner, without developer help, can: upload 50 photos in one batch with progress; set alt text and focal point;
create a project with cover and ordered media; feature it on the homepage; add, reorder (keyboard only), hide and edit
sections on the homepage; preview; publish; restore yesterday's version; update WhatsApp number and SEO title; read
and update an inquiry's status. QA verifies each as an end-to-end test.
