/**
 * Brand facts B1 to B26 (planning/sprints/S0-ia-and-journeys.md section 8) as the seed knows them.
 *
 * Every fact is the literal `PLACEHOLDER — owner to supply` with `is_placeholder = true` until the owner supplies it and an
 * approval reference is recorded (S4-001, UD-002 D7). The placeholder guard (`src/lib/data/static/placeholders.ts`) checks the
 * fields each fact is bound to in the seed documents against this list, so a real-looking value cannot slip in unapproved.
 * Nothing here is invented: no number, address, price, client, award or testimonial exists.
 */
import { PLACEHOLDER_TEXT } from './helpers';

export interface BrandFact {
  readonly id: `B${number}`;
  readonly label: string;
  /** The literal placeholder, or the owner-approved value once `approval_ref` is set. */
  readonly value: string;
  readonly is_placeholder: boolean;
  /** Owner approval reference (a decision id such as `UD-006`). Required when `is_placeholder` is false. */
  readonly approval_ref?: string;
}

const placeholder = (n: number, label: string): BrandFact => ({ id: `B${n}`, label, value: PLACEHOLDER_TEXT, is_placeholder: true });

export const BRAND_FACTS: readonly BrandFact[] = [
  placeholder(1, 'Exact business name styling'),
  placeholder(2, 'Logo, wordmark files and favicon'),
  placeholder(3, 'Photographer name(s) and credit style'),
  placeholder(4, 'Photographer bio and story'),
  placeholder(5, 'Photographer portrait'),
  placeholder(6, 'City or region based in, regions served'),
  placeholder(7, 'Whether to show a street address'),
  placeholder(8, 'Photography categories (collection names)'),
  placeholder(9, 'Services list and descriptions'),
  placeholder(10, 'Whether prices are shown, and the amounts'),
  placeholder(11, 'WhatsApp number'),
  placeholder(12, 'Phone number and call hours'),
  placeholder(13, 'Email address for inquiries'),
  placeholder(14, 'Inquiry notification recipient'),
  placeholder(15, 'Expected response time statement'),
  placeholder(16, 'Social media profiles'),
  placeholder(17, 'Default WhatsApp prefilled message'),
  placeholder(18, 'Portfolio photographs and films with consent'),
  placeholder(19, 'Project credits and metadata'),
  placeholder(20, 'Testimonials'),
  placeholder(21, 'Awards, publications and press'),
  placeholder(22, 'Legal entity or copyright holder'),
  placeholder(23, 'Privacy policy text and retention period'),
  placeholder(24, 'Image copyright and usage notice'),
  placeholder(25, 'Languages the owner works in'),
  placeholder(26, 'Domain name'),
];

/**
 * RN-04 / R-037: placeholder contact values are syntactically valid E.164 / email (so the registry accepts them) yet cannot
 * reach anyone. India has no national number starting with 0, and `.invalid` is reserved by RFC 2606. Renderers must show
 * them as labelled text and never build `tel:`, `wa.me` or `mailto:` links from a placeholder site (G-10).
 */
export const PLACEHOLDER_WHATSAPP = '+910000000001';
export const PLACEHOLDER_PHONE = '+910000000002';
export const PLACEHOLDER_EMAIL = 'placeholder@example.invalid';
