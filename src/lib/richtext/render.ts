/**
 * Rich-text renderer (build/server side, no client JS). Produces a plain render tree (no raw HTML anywhere) and a string
 * serialiser that escapes every text and attribute value. Astro components should walk the tree; nothing here needs
 * `set:html`, and the lint rule bans it.
 *
 * ilink backstop (C-A-0010-4): an `ilink` whose target is not in the supplied live set renders as a non-link <span> with
 * the text and no href. The AST never stores a path; the path comes from `resolve()` at render time, and is re-checked.
 */
import type { InternalRef } from '../content/types';
import { EXTERNAL_REL, escapeHtml, validateUrl } from '../security/sanitise';
import type { RichBlock, RichInline, RichTextText } from './schema';

export interface LiveSet {
  /** Ids of published, live projects and collections. */
  projects: ReadonlySet<string>;
  collections: ReadonlySet<string>;
  /** Page kinds that exist and are live; when omitted every page kind is treated as live. */
  pages?: ReadonlySet<string>;
}

export interface RenderContext {
  live: LiveSet;
  /** Maps a live InternalRef to a site-relative path (e.g. `/work/foo`). The renderer rejects anything not `/x`-shaped. */
  resolve: (ref: InternalRef) => string | null | undefined;
}

export type RenderNode =
  | { type: 'text'; value: string }
  | { type: 'element'; tag: string; attrs?: Record<string, string>; children: RenderNode[] };

const el = (tag: string, children: RenderNode[], attrs?: Record<string, string>): RenderNode => ({ type: 'element', tag, children, ...(attrs ? { attrs } : {}) });

function textToNode(n: RichTextText): RenderNode {
  let node: RenderNode = { type: 'text', value: n.v };
  const marks = new Set(n.marks ?? []);
  if (marks.has('i')) node = el('em', [node]);
  if (marks.has('b')) node = el('strong', [node]);
  return node;
}

function isLive(ref: InternalRef, live: LiveSet): boolean {
  switch (ref.kind) {
    case 'project':
      return live.projects.has(ref.id);
    case 'collection':
      return live.collections.has(ref.id);
    case 'page':
    case 'anchor':
      return live.pages ? live.pages.has(ref.page) : true;
  }
}

/** A path is emitted only when it is a single-slash site-relative path made of safe characters. */
function safePath(p: unknown): p is string {
  return typeof p === 'string' && /^\/(?!\/)[A-Za-z0-9\-._~/#]*$/.test(p);
}

function inlineToNode(n: RichInline, ctx: RenderContext): RenderNode {
  switch (n.t) {
    case 'text':
      return textToNode(n);
    case 'br':
      return el('br', []);
    case 'link': {
      const v = validateUrl(n.href);
      const kids = n.c.map(textToNode);
      if (!v.ok) return el('span', kids);
      return el('a', kids, v.kind === 'https' || v.kind === 'wa.me' ? { href: v.href, rel: EXTERNAL_REL } : { href: v.href });
    }
    case 'ilink': {
      const kids = n.c.map(textToNode);
      if (!isLive(n.ref, ctx.live)) return el('span', kids);
      const path = ctx.resolve(n.ref);
      if (!safePath(path)) return el('span', kids);
      return el('a', kids, { href: path });
    }
  }
}

function blockToNode(b: RichBlock, ctx: RenderContext): RenderNode {
  const inl = (list: readonly RichInline[]) => list.map((n) => inlineToNode(n, ctx));
  switch (b.t) {
    case 'p':
      return el('p', inl(b.c));
    case 'h':
      return el(b.level === 2 ? 'h2' : 'h3', inl(b.c));
    case 'quote':
      return el('blockquote', inl(b.c));
    case 'ul':
    case 'ol':
      return el(b.t, b.items.map((it) => el('li', inl(it))));
  }
}

export function renderRichTextTree(doc: readonly RichBlock[], ctx: RenderContext): RenderNode[] {
  return doc.map((b) => blockToNode(b, ctx));
}

export function renderNodesToHtml(nodes: readonly RenderNode[]): string {
  return nodes
    .map((n) => {
      if (n.type === 'text') return escapeHtml(n.value);
      const attrs = Object.entries(n.attrs ?? {})
        .map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
        .join('');
      const inner = renderNodesToHtml(n.children);
      return n.tag === 'br' ? '<br>' : `<${n.tag}${attrs}>${inner}</${n.tag}>`;
    })
    .join('');
}

/** Validated document in, escaped HTML string out. Intended for tests, RSS/plain-text fallbacks and server emails. */
export function renderRichTextToHtml(doc: readonly RichBlock[], ctx: RenderContext): string {
  return renderNodesToHtml(renderRichTextTree(doc, ctx));
}
