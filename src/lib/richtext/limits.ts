/**
 * Rich-text AST limits (C-A-0010-3). These are the hard ceilings the schema enforces; a field may be stricter (via
 * `maxChars`/`maxBlocks`) but never looser. Tests parse a document exactly at each limit (accepted) and one over (rejected).
 *
 * - maxBlocks:        top-level blocks (p, h, ul, ol, quote)
 * - maxNodes:         every node counted: blocks, list items' inline nodes, links, ilinks, br, text nodes
 * - maxDepth:         node nesting. block = 1, inline inside a block or list item = 2, text inside link/ilink = 3.
 *                     The grammar itself cannot nest deeper (link.c holds text nodes only); the limit is also enforced as a
 *                     pre-parse guard on raw input so that hostile deep JSON is refused before any recursion.
 * - maxChars:         total code points across all text nodes
 * - maxTextNodeChars: code points in one text node
 * - maxInline/maxListItems/maxLinkChildren: array caps carried over from content model 6.2 / S2-004 types.
 * - maxHrefChars:     link href length (URL allowlist)
 */
export const RICH_TEXT_LIMITS = {
  maxBlocks: 100,
  maxNodes: 500,
  maxDepth: 3,
  maxChars: 20_000,
  maxTextNodeChars: 2_000,
  maxInline: 100,
  maxListItems: 50,
  maxLinkChildren: 20,
  maxHrefChars: 2_048,
} as const;

export type RichTextLimits = typeof RICH_TEXT_LIMITS;
