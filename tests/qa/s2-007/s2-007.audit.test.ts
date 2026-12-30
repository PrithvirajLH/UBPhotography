// QA brand-fact audit: dump every distinct string in the seed documents and flag the ones that could read as a real fact.
// Writes JSON to the path in QA_AUDIT_OUT (default: stdout lines prefixed QA_AUDIT).
import { it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { seedDocuments } from '../../../src/content';
import { loadStaticContent } from '../../../src/lib/data/static';

const strings = new Map<string, Set<string>>();
const walk = (v: unknown, path: string): void => {
  if (typeof v === 'string') {
    if (!strings.has(v)) strings.set(v, new Set());
    strings.get(v)!.add(path.replace(/\[\d+\]/g, '[]').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>'));
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
};

const SKIP_KEYS = /\.(id|type|version|layout|motion|theme|slug|kind|ref|target|key|mediaId|status|seed_key|chapter_id|anchor|channel_order|channels|source|mode|order|cta\.action|action|concept|heading_level|caption_display|review_state|palette|accent|grain|position|published_at|ratio|t)(\.|$|\[)/;

it('audit', () => {
  walk(seedDocuments, 'seed');
  const hits: { text: string; where: string[]; flags: string[] }[] = [];
  for (const [text, where] of strings) {
    const w = [...where];
    if (w.every((p) => SKIP_KEYS.test(p))) continue;
    const flags: string[] = [];
    if (/\d/.test(text)) flags.push('digit');
    if (/@|https?:\/\//.test(text)) flags.push('email-or-url');
    if (/\+\d/.test(text)) flags.push('phone-like');
    if (/[A-Z][a-z]+ [A-Z][a-z]+/.test(text)) flags.push('capitalised-name-like');
    if (/\b(award|winning|years|since|clients?|booked|trusted|best|leading|premium|professional|studio|team|we |our |us\b|reply|respond|within|hours?|usually|always|every)\b/i.test(text)) flags.push('claim-word');
    if (/\b(weddings?|events?|celebrations?|products?|places|spaces|portraits?|films?|commissions?)\b/i.test(text)) flags.push('service-or-genre-word');
    if (/\b(morning|afternoon|evening|night|day)\b/i.test(text)) flags.push('time-word');
    if (flags.length) hits.push({ text, where: w.slice(0, 3), flags });
  }
  const snaps = loadStaticContent().snapshots;
  const mediaText = [...new Set(snaps.flatMap((s) => Object.values(s.media).map((m) => `${(m as { id: string }).id} | alt: ${(m as { alt_text: string }).alt_text} | credit: ${(m as { credit?: string }).credit ?? ''}`)))];
  const out = { distinct_strings: strings.size, flagged: hits.length, hits, mediaText: [...new Set(Object.values(Object.fromEntries(snaps.flatMap((s) => Object.entries(s.media).map(([id, m]) => [id, `alt: ${(m as { alt_text: string }).alt_text} | credit: ${(m as { credit?: string }).credit ?? ''}`])))))], mediaTextCount: mediaText.length };
  if (process.env['QA_AUDIT_OUT']) writeFileSync(process.env['QA_AUDIT_OUT'], JSON.stringify(out, null, 2));
  console.log('QA_AUDIT', out.distinct_strings, out.flagged);
  expect(out.distinct_strings).toBeGreaterThan(0);
});
