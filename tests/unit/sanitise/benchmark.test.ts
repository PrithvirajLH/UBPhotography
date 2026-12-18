import { describe, expect, it } from 'vitest';
import { RICH_TEXT_LIMITS as L, RichText, measureRichText, parseRichText } from '../../../src/lib/richtext';

// C-A-0010-3: LOCAL benchmark of parsing a limit-sized document (node count AND chars at their ceilings).
// This is local-machine output only; the deployed re-measure belongs to S3-005. Set BENCH=1 to print results.
function limitDoc() {
  // 100 blocks x (p + text + text + link + link-text = 5 nodes) = 500 nodes; 200 chars per block = 20,000 chars.
  return Array.from({ length: L.maxBlocks }, (_, i) => ({
    t: 'p',
    c: [
      { t: 'text', v: 'a'.repeat(100) },
      { t: 'text', v: 'b'.repeat(50), marks: ['b'] },
      { t: 'link', href: `https://example.com/${i}`, c: [{ t: 'text', v: 'c'.repeat(50) }] },
    ],
  }));
}

describe('limit-sized document parse time (local benchmark)', () => {
  it('parses a document at the node/char ceilings quickly', () => {
    const doc = limitDoc();
    const m = measureRichText(doc as never);
    expect(m.chars).toBe(L.maxChars);
    expect(m.nodes).toBe(L.maxNodes);
    parseRichText(doc); // warm-up
    const runs = 50;
    const times: number[] = [];
    for (let i = 0; i < runs; i += 1) {
      const t0 = performance.now();
      const r = parseRichText(doc);
      times.push(performance.now() - t0);
      expect(r.ok).toBe(true);
    }
    times.sort((a, b) => a - b);
    const median = times[Math.floor(runs / 2)]!;
    const p95 = times[Math.floor(runs * 0.95)]!;
    if (process.env.BENCH) {
      console.log(`LOCAL BENCH (not deployed): nodes=${m.nodes} chars=${m.chars} runs=${runs} median=${median.toFixed(3)}ms p95=${p95.toFixed(3)}ms max=${times[runs - 1]!.toFixed(3)}ms node=${process.version}`);
    }
    expect(RichText.safeParse(doc).success).toBe(true);
    expect(median).toBeLessThan(250); // generous sanity bound, not a performance claim
  });
});
