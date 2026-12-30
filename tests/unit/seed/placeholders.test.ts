import { describe, expect, it } from 'vitest';
import { BRAND_FACTS, PLACEHOLDER_TEXT, seedDocuments } from '../../../src/content';
import { PLACEHOLDER_EMAIL, PLACEHOLDER_PHONE, PLACEHOLDER_WHATSAPP, type BrandFact } from '../../../src/content/brand-facts';
import { brandFactViolations, loadStaticContent } from '../../../src/lib/data/static';
import { edit, pageOf, sectionOf, contentOf } from './support';

describe('placeholder guard: brand facts B1..B26 (RN-04 -> R-037)', () => {
  it('lists B1..B26, each the literal `PLACEHOLDER — owner to supply` with is_placeholder=true', () => {
    expect(PLACEHOLDER_TEXT).toBe('PLACEHOLDER — owner to supply');
    expect(BRAND_FACTS.map((f) => f.id)).toEqual(Array.from({ length: 26 }, (_, i) => `B${i + 1}`));
    for (const f of BRAND_FACTS) {
      expect(f.value, f.id).toBe(PLACEHOLDER_TEXT);
      expect(f.is_placeholder, f.id).toBe(true);
      expect(f.approval_ref, f.id).toBeUndefined();
    }
  });

  it('the real seed passes the guard', () => {
    expect(brandFactViolations(seedDocuments)).toEqual([]);
    expect(() => loadStaticContent()).not.toThrow();
  });

  it('every bound text brand-fact field is the literal placeholder', () => {
    const site = seedDocuments.site.doc as Record<string, unknown>;
    for (const key of ['region_served', 'call_hours', 'response_time_note', 'whatsapp_prefill_template', 'copyright_holder']) {
      expect(site[key], key).toBe(PLACEHOLDER_TEXT);
    }
  });

  it('placeholder phone, WhatsApp and email are non-dialable and labelled (RN-04)', () => {
    const site = seedDocuments.site.doc as Record<string, unknown>;
    expect(site['whatsapp']).toBe(PLACEHOLDER_WHATSAPP);
    expect(site['phone']).toBe(PLACEHOLDER_PHONE);
    expect(site['email']).toBe(PLACEHOLDER_EMAIL);
    // No Indian national number starts with 0 (mobile 6-9, landline 1-8 after the area code); `.invalid` is reserved (RFC 2606).
    for (const phone of [PLACEHOLDER_WHATSAPP, PLACEHOLDER_PHONE]) expect(phone).toMatch(/^\+910\d{9}$/);
    expect(PLACEHOLDER_EMAIL).toMatch(/@example\.invalid$/);
    // Labelled: the site settings are marked placeholder, so the renderer shows the PLACEHOLDER label and never builds tel:/wa.me/mailto:.
    expect((site['provenance'] as { is_placeholder: boolean }).is_placeholder).toBe(true);
  });

  it('seeds no logo, social links, portrait, awards, testimonials, prices, client names, dates or addresses', () => {
    const site = seedDocuments.site.doc as Record<string, unknown>;
    expect(site['logo']).toBeUndefined();
    expect(site['social_links']).toEqual([]);
    expect(site['organization']).toBeUndefined();
    for (const p of seedDocuments.projects) {
      const doc = p.doc as Record<string, unknown>;
      expect(doc['client_label']).toBeUndefined();
      expect(doc['date']).toBeUndefined();
      expect(doc['location_label']).toBeUndefined();
    }
    expect(JSON.stringify(seedDocuments)).not.toMatch(/₹|\bINR\b|\bRs\.? ?\d/);
  });

  it('every document, media asset and category is labelled placeholder/demo content (G-10)', () => {
    expect(loadStaticContent().placeholders.length).toBeGreaterThanOrEqual(seedDocuments.media.length);
    for (const m of seedDocuments.media) expect(m.provenance.is_placeholder).toBe(true);
  });
});

describe('placeholder guard fixtures: a real-looking value without approval fails', () => {
  it.each([
    ['region_served', 'Mumbai, Maharashtra'],
    ['call_hours', '10am to 6pm'],
    ['response_time_note', 'We reply within an hour'],
    ['whatsapp_prefill_template', 'Hi, I would like to book'],
    ['copyright_holder', 'Example Studios Pvt Ltd'],
  ])('site.%s holding a real value fails the guard', (key, value) => {
    const docs = edit((d) => (d.site.doc[key] = value));
    expect(brandFactViolations(docs).join('\n')).toMatch(/without an owner approval reference/);
  });

  it('a dialable phone number or a real email fails the guard', () => {
    expect(brandFactViolations(edit((d) => (d.site.doc['whatsapp'] = '+919876543210'))).join()).toMatch(/B11/);
    expect(brandFactViolations(edit((d) => (d.site.doc['phone'] = '+912212345678'))).join()).toMatch(/B12/);
    expect(brandFactViolations(edit((d) => (d.site.doc['email'] = 'hello@realstudio.in'))).join()).toMatch(/B13/);
  });

  it('a photographer name or bio fails the guard', () => {
    const docs = edit((d) => {
      const profile = sectionOf(pageOf(d, 'about').sections, 'about.profile');
      contentOf(profile)['name'] = 'A. Photographer';
    });
    expect(brandFactViolations(docs).join()).toMatch(/B3/);
    const bio = edit((d) => {
      const profile = sectionOf(pageOf(d, 'about').sections, 'about.profile');
      contentOf(profile)['bio'] = [{ t: 'p', c: [{ t: 'text', v: 'Award-winning photographer' }] }];
    });
    expect(brandFactViolations(bio).join()).toMatch(/B4/);
  });

  it('an invented testimonial, award, social link, client, price or logo fails the guard', () => {
    const testimonial = edit((d) => {
      contentOf(sectionOf(pageOf(d, 'home').sections, 'testimonials'))['items'] = [{ quote: 'Great' }];
    });
    expect(brandFactViolations(testimonial).join()).toMatch(/B20/);
    const award = edit((d) => {
      contentOf(sectionOf(pageOf(d, 'about').sections, 'recognition.list'))['items'] = [{ title: 'Award' }];
    });
    expect(brandFactViolations(award).join()).toMatch(/B21/);
    expect(brandFactViolations(edit((d) => (d.site.doc['social_links'] = [{ platform: 'instagram' }]))).join()).toMatch(/B16/);
    expect(brandFactViolations(edit((d) => (d.projects[0]!.doc['client_label'] = 'A client'))).join()).toMatch(/B19/);
    expect(brandFactViolations(edit((d) => (d.site.doc['logo'] = { mediaId: 'x' }))).join()).toMatch(/B2/);
    const price = edit((d) => {
      contentOf(sectionOf(pageOf(d, 'services').sections, 'services.list'))['heading'] = 'From ₹25,000';
    });
    expect(brandFactViolations(price).join()).toMatch(/B10/);
  });

  it('demo content that loses its placeholder label fails the guard', () => {
    expect(brandFactViolations(edit((d) => ((d.projects[0]!.doc['provenance'] as { is_placeholder: boolean }).is_placeholder = false))).join()).toMatch(/B18/);
    expect(brandFactViolations(edit((d) => ((d.categories[0]!['provenance'] as { is_placeholder: boolean }).is_placeholder = false))).join()).toMatch(/B8/);
    expect(brandFactViolations(edit((d) => ((d.pages[0]!.doc['provenance'] as { is_placeholder: boolean }).is_placeholder = false))).join()).toMatch(/not labelled is_placeholder/);
  });

  it('an approved brand fact needs an approval reference and the field must then match it', () => {
    const bare: BrandFact[] = BRAND_FACTS.map((f) => (f.id === 'B6' ? { ...f, is_placeholder: false, value: 'Mumbai' } : f));
    expect(brandFactViolations(seedDocuments, bare).join()).toMatch(/B6: a non-placeholder value needs an owner approval reference/);

    const approved: BrandFact[] = BRAND_FACTS.map((f) => (f.id === 'B6' ? { ...f, is_placeholder: false, value: 'Mumbai', approval_ref: 'UD-006' } : f));
    // Approved, but the seed field still says PLACEHOLDER: mismatch is reported (the seed must be updated with the approval).
    expect(brandFactViolations(seedDocuments, approved).join()).toMatch(/B6 site.region_served/);
    const docs = edit((d) => (d.site.doc['region_served'] = 'Mumbai'));
    expect(brandFactViolations(docs, approved).filter((v) => v.startsWith('B6 '))).toEqual([]);
  });

  it('a placeholder fact whose value is not the literal fails', () => {
    const bad: BrandFact[] = BRAND_FACTS.map((f) => (f.id === 'B1' ? { ...f, value: 'UB PHOTOGRAPHY' } : f));
    expect(brandFactViolations(seedDocuments, bad).join()).toMatch(/B1: is_placeholder is true but the value is not the literal placeholder/);
  });

  it('a missing brand fact entry fails', () => {
    expect(brandFactViolations(seedDocuments, BRAND_FACTS.filter((f) => f.id !== 'B26')).join()).toMatch(/B26: brand fact is not listed/);
  });
});
