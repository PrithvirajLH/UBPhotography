// S2-005 / PD-009: stored-XSS controls (ADR-0010, ADR-0015). Content is data; nothing emits raw HTML.
// Bans set:html (Astro), dangerouslySetInnerHTML (JSX), and the DOM sinks innerHTML / outerHTML / insertAdjacentHTML /
// document.write. Rich text is rendered from the AST (src/lib/richtext), never by injecting a string.
const MSG = 'Raw HTML injection is banned (ADR-0010/0015). Render rich text from the AST via src/lib/richtext.';

const restricted = [
  { selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]', message: `dangerouslySetInnerHTML: ${MSG}` },
  {
    selector: 'JSXAttribute[name.type="JSXNamespacedName"][name.namespace.name="set"][name.name.name="html"]',
    message: `set:html: ${MSG}`,
  },
  { selector: 'JSXAttribute[name.type="JSXNamespacedName"][name.namespace.name="set"][name.name.name="text"]', message: 'set:text is unnecessary; use an expression child.' },
  { selector: 'Property[key.name="dangerouslySetInnerHTML"]', message: `dangerouslySetInnerHTML: ${MSG}` },
  { selector: 'Property[key.value="dangerouslySetInnerHTML"]', message: `dangerouslySetInnerHTML: ${MSG}` },
  { selector: 'AssignmentExpression[left.computed=true][left.property.value=/^(innerHTML|outerHTML)$/]', message: `innerHTML/outerHTML assignment: ${MSG}` },
  {
    selector: 'CallExpression[callee.object.name="Object"][callee.property.name="assign"] > ObjectExpression > Property[key.name=/^(innerHTML|outerHTML)$/]',
    message: `Object.assign innerHTML/outerHTML: ${MSG}`,
  },
  {
    selector: 'CallExpression[callee.object.name="Object"][callee.property.name="assign"] > ObjectExpression > Property[key.value=/^(innerHTML|outerHTML)$/]',
    message: `Object.assign innerHTML/outerHTML: ${MSG}`,
  },
  { selector: 'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]', message: `innerHTML/outerHTML assignment: ${MSG}` },
  { selector: 'CallExpression[callee.property.name="insertAdjacentHTML"]', message: `insertAdjacentHTML: ${MSG}` },
  { selector: 'CallExpression[callee.object.name="document"][callee.property.name=/^(write|writeln)$/]', message: `document.write: ${MSG}` },
];

export default [
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,tsx,jsx,astro}'],
    rules: { 'no-restricted-syntax': ['error', ...restricted] },
  },
];
