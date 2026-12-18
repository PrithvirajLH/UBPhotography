/**
 * Strict rich-text AST (ADR-0010 as amended; content model 6.2; C-A-0010-1/3).
 *
 * Nodes: p, h (level 2 or 3), ul, ol, quote, link, ilink, br, text. Marks: b, i. Every object is strict, so any extra
 * property, unknown node type or unknown mark is rejected. `link.href` goes through the URL allowlist; `ilink` carries an
 * InternalRef (entity id or page kind), never a path. Aligned with the AST in `src/lib/content/types.ts` (same shapes);
 * this module adds node-count / depth / total-character limits, which that module's `richText()` does not enforce.
 */
import { z } from 'zod';
import { InternalRef } from '../content/types';
import { canonicaliseUrl, validateUrl } from '../security/sanitise/url';
import { codePointLength, normaliseT1 } from '../security/sanitise/text';
import { RICH_TEXT_LIMITS } from './limits';

const L = RICH_TEXT_LIMITS;

export const textNode = z.strictObject({
  t: z.literal('text'),
  v: z
    .string()
    .check(z.overwrite(normaliseT1))
    .refine((s) => codePointLength(s) <= L.maxTextNodeChars, { message: `Must be at most ${L.maxTextNodeChars} characters` }),
  marks: z.array(z.enum(['b', 'i'])).max(2).optional(),
});

export const richHref = z
  .string()
  .check(z.overwrite(canonicaliseUrl))
  .refine((s) => validateUrl(s).ok, { message: 'Link scheme or host is not on the allowlist' });

const inline = z.discriminatedUnion('t', [
  textNode,
  z.strictObject({ t: z.literal('link'), href: richHref, c: z.array(textNode).max(L.maxLinkChildren) }),
  z.strictObject({ t: z.literal('ilink'), ref: InternalRef, c: z.array(textNode).max(L.maxLinkChildren) }),
  z.strictObject({ t: z.literal('br') }),
]);

const inlines = z.array(inline).max(L.maxInline);
const items = z.array(inlines).max(L.maxListItems);

export const block = z.discriminatedUnion('t', [
  z.strictObject({ t: z.literal('p'), c: inlines }),
  z.strictObject({ t: z.literal('h'), level: z.literal([2, 3]), c: inlines }),
  z.strictObject({ t: z.literal('ul'), items }),
  z.strictObject({ t: z.literal('ol'), items }),
  z.strictObject({ t: z.literal('quote'), c: inlines }),
]);

export type RichInline = z.infer<typeof inline>;
export type RichBlock = z.infer<typeof block>;
export type RichTextDoc = RichBlock[];
export type RichTextText = z.infer<typeof textNode>;

export interface RichTextMeasure {
  blocks: number;
  nodes: number;
  depth: number;
  chars: number;
}

/** Measure a (schema-valid) document: block count, total node count, node nesting depth, total code points. */
export function measureRichText(doc: readonly RichBlock[]): RichTextMeasure {
  let nodes = 0;
  let depth = 0;
  let chars = 0;
  const inlineNodes = (list: readonly RichInline[], d: number): void => {
    for (const n of list) {
      nodes += 1;
      depth = Math.max(depth, d);
      if (n.t === 'text') chars += codePointLength(n.v);
      else if (n.t === 'link' || n.t === 'ilink') {
        for (const c of n.c) {
          nodes += 1;
          depth = Math.max(depth, d + 1);
          chars += codePointLength(c.v);
        }
      }
    }
  };
  for (const b of doc) {
    nodes += 1;
    depth = Math.max(depth, 1);
    if (b.t === 'ul' || b.t === 'ol') for (const it of b.items) inlineNodes(it, 2);
    else inlineNodes(b.c, 2);
  }
  return { blocks: doc.length, nodes, depth, chars };
}

export type LimitViolation = 'blocks' | 'nodes' | 'depth' | 'chars';

/**
 * Pre-parse guard on RAW (untrusted, unvalidated) input. Iterative, so hostile deep JSON cannot blow the stack. It bounds
 * node nesting depth, visited node count and structural size before Zod recurses. Returns the first violation or null.
 */
export function guardRawRichText(raw: unknown, limits: { maxBlocks: number; maxNodes: number; maxDepth: number } = L): LimitViolation | null {
  if (!Array.isArray(raw)) return null; // Zod reports the shape error
  if (raw.length > limits.maxBlocks) return 'blocks';
  let nodes = 0;
  const stack: Array<{ v: unknown; d: number }> = raw.map((v) => ({ v, d: 1 }));
  while (stack.length > 0) {
    const { v, d } = stack.pop()!;
    if (Array.isArray(v)) {
      // A list item is an array of inline nodes: same depth as the list's children.
      for (const x of v) stack.push({ v: x, d });
      continue;
    }
    if (v === null || typeof v !== 'object') continue;
    nodes += 1;
    if (nodes > limits.maxNodes) return 'nodes';
    if (d > limits.maxDepth) return 'depth';
    const o = v as Record<string, unknown>;
    if (Array.isArray(o.c)) for (const x of o.c) stack.push({ v: x, d: d + 1 });
    if (Array.isArray(o.items)) for (const it of o.items) stack.push({ v: it, d: d + 1 });
  }
  return null;
}

export interface RichTextFieldLimits {
  maxBlocks?: number;
  maxNodes?: number;
  maxChars?: number;
}

/** The rich-text document schema. Field limits may only tighten the global ceilings in `RICH_TEXT_LIMITS`. */
export function strictRichText(field: RichTextFieldLimits = {}) {
  const maxBlocks = Math.min(field.maxBlocks ?? L.maxBlocks, L.maxBlocks);
  const maxNodes = Math.min(field.maxNodes ?? L.maxNodes, L.maxNodes);
  const maxChars = Math.min(field.maxChars ?? L.maxChars, L.maxChars);
  return z
    .array(block)
    .max(maxBlocks)
    .superRefine((doc, ctx) => {
      const m = measureRichText(doc);
      if (m.nodes > maxNodes) ctx.addIssue({ code: 'custom', message: `Rich text must have at most ${maxNodes} nodes` });
      if (m.depth > L.maxDepth) ctx.addIssue({ code: 'custom', message: `Rich text nesting must be at most ${L.maxDepth}` });
      if (m.chars > maxChars) ctx.addIssue({ code: 'custom', message: `Rich text must be at most ${maxChars} characters` });
    });
}

export const RichText = strictRichText();

export type ParseResult = { ok: true; doc: RichTextDoc } | { ok: false; reason: LimitViolation | 'schema'; issues: string[] };

/** Guard raw input, then parse with the strict schema. The normal entry point for untrusted rich text. */
export function parseRichText(raw: unknown, field: RichTextFieldLimits = {}): ParseResult {
  const limits = { ...L, maxBlocks: Math.min(field.maxBlocks ?? L.maxBlocks, L.maxBlocks), maxNodes: Math.min(field.maxNodes ?? L.maxNodes, L.maxNodes) };
  const violation = guardRawRichText(raw, limits);
  if (violation) return { ok: false, reason: violation, issues: [`limit exceeded: ${violation}`] };
  const r = strictRichText(field).safeParse(raw);
  if (r.success) return { ok: true, doc: r.data };
  return { ok: false, reason: 'schema', issues: r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
}
