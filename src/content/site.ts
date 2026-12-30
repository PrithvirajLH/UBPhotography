/**
 * Site settings (content model 3.11). "UB Photography" is the project name given in docs/PRODUCT-REQUIREMENTS.md; it is NOT
 * brand fact B1 (the exact styling of the name), which stays a placeholder. Contact values are non-dialable placeholders
 * (RN-04); every other brand fact is the literal `PLACEHOLDER — owner to supply`.
 */
import type { z } from 'zod';
import type { SeedEntry, SiteSettings } from '../lib/data/types';
import { PLACEHOLDER_EMAIL, PLACEHOLDER_PHONE, PLACEHOLDER_WHATSAPP } from './brand-facts';
import { PLACEHOLDER_TEXT, pageRef } from './helpers';

const nav = (label: string, page: 'work' | 'films' | 'about' | 'services' | 'contact') => ({ label, target: pageRef(page).ref });

export const seedSite: SeedEntry<z.input<typeof SiteSettings>> = {
  status: 'published',
  published_at: '2026-12-30T00:00:00.000Z',
  doc: {
    business_name: 'UB Photography',
    wordmark_text: 'UB Photography',
    whatsapp: PLACEHOLDER_WHATSAPP,
    phone: PLACEHOLDER_PHONE,
    email: PLACEHOLDER_EMAIL,
    call_hours: PLACEHOLDER_TEXT,
    region_served: PLACEHOLDER_TEXT,
    response_time_note: PLACEHOLDER_TEXT,
    channel_order: ['whatsapp', 'call', 'inquiry', 'email'],
    whatsapp_prefill_template: PLACEHOLDER_TEXT,
    social_links: [],
    primary_nav: [nav('Work', 'work'), nav('Films', 'films'), nav('About', 'about'), nav('Services', 'services'), nav('Contact', 'contact')],
    footer_nav: [],
    show_social_in_menu: true,
    title_template: '%s · UB Photography',
    theme: { palette: 'salon', accent: 'sindoor', grain: 'off', signature_experience_enabled: true },
    copyright_holder: PLACEHOLDER_TEXT,
    watermark: { enabled: false, position: 'bottom-right' },
    provenance: { is_placeholder: true },
  },
};
