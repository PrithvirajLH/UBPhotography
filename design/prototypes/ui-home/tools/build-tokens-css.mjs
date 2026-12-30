// build-tokens-css.mjs - generates css/tokens.css for the S1-008 homepage prototype from the design-system source of truth.
// Node >= 20 built-ins only. Reads design/design-system/tokens.json (the version is written into the header) and writes ../css/tokens.css.
// Naming follows tokens.md §1: --<group>-<path with dots as hyphens>; typography becomes -size/-lh/-weight/-ls/-family,
// and responsive values ($extensions.ub.responsive) become min-width media queries (390 base, mobile first).
// Surface roles follow tokens.md §1: [data-surface] sets --bg, --text, --muted ... from palette.<p>.<surface> and
// accent.<a>.<tone>; html[data-palette] / html[data-accent] choose the palette and accent (defaults salon / sindoor).
//   node design/prototypes/ui-home/tools/build-tokens-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', '..', 'design-system', 'tokens.json');
const out = join(here, '..', 'css', 'tokens.css');
const t = JSON.parse(readFileSync(src, 'utf8'));

const flat = new Map();
const walk = (n, p) => {
  if (n && typeof n === 'object' && '$value' in n) { flat.set(p.join('.'), n); return; }
  if (n && typeof n === 'object') for (const [k, v] of Object.entries(n)) if (!k.startsWith('$') && k !== 'meta') walk(v, [...p, k]);
};
walk(t, []);
const res = (v) => {
  if (typeof v !== 'string') return v;
  const m = v.match(/^\{([^}*]+)\}$/);
  return m ? res(flat.get(m[1]).$value) : v;
};
const name = (p) => '--' + p.replace(/\./g, '-');
const root = [];
const media = { 768: [], 1024: [], 1440: [] };

for (const [p, tk] of flat) {
  const top = p.split('.')[0];
  if (['palette', 'accent', 'theme', 'breakpoint'].includes(top)) continue;
  if (top === 'motion') {
    const cv = tk.$extensions?.ub?.cssVar; const v = res(tk.$value);
    if (!cv) continue;
    if (Array.isArray(v) && v.length === 4) root.push(`${cv}: cubic-bezier(${v.join(', ')});`);
    else if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) if (typeof x === 'string' || typeof x === 'number') root.push(`${cv}-${k}: ${x};`); }
    else root.push(`${cv}: ${v};`);
    continue;
  }
  if (top === 'font' && !p.startsWith('font.family')) continue;
  if (tk.$type === 'typography') {
    const v = tk.$value; const n = name(p);
    root.push(`${n}-family: ${res(v.fontFamily)};`, `${n}-size: ${v.fontSize};`, `${n}-lh: ${v.lineHeight};`, `${n}-weight: ${v.fontWeight};`);
    if (v.letterSpacing) root.push(`${n}-ls: ${v.letterSpacing};`);
    for (const [bp, r] of Object.entries(tk.$extensions?.ub?.responsive || {})) {
      if (!media[bp]) continue;
      if (r.fontSize) media[bp].push(`${n}-size: ${r.fontSize};`);
      if (r.lineHeight) media[bp].push(`${n}-lh: ${r.lineHeight};`);
    }
    continue;
  }
  const v = res(tk.$value);
  if (typeof v === 'string' || typeof v === 'number') root.push(`${name(p)}: ${v};`);
  /* ui-home v1.3 (S2-022): object values (ds-v1.3 elevation.easel.chamfer) become one property per leaf,
     --<path>-<key>-<subkey>, e.g. --elevation-easel-chamfer-390-top-from */
  else if (v && typeof v === 'object' && !Array.isArray(v)) {
    const leaf = (o, pre) => { for (const [k, x] of Object.entries(o)) { if (x && typeof x === 'object' && !Array.isArray(x)) leaf(x, `${pre}-${k}`); else if (typeof x === 'string' || typeof x === 'number') root.push(`${pre}-${k}: ${x};`); } };
    leaf(v, name(p));
  }
}

// surface roles
const roles = ['bg', 'text', 'muted', 'rule', 'line', 'focus', 'error', 'errorBorder', 'placeholder'];
const surf = [];
const palettes = Object.keys(t.palette); const accents = Object.keys(t.accent);
for (const pal of palettes) for (const s of ['surface.wall', 'surface.smoke', 'surface.ink']) {
  const P = `palette.${pal}.${s}`; const tone = res(flat.get(`${P}.tone`).$value);
  const sel = pal === 'salon' ? `:root:not([data-palette]) [data-surface="${s.split('.')[1]}"], html[data-palette="${pal}"] [data-surface="${s.split('.')[1]}"]` : `html[data-palette="${pal}"] [data-surface="${s.split('.')[1]}"]`;
  surf.push(`${sel} {\n  ${roles.map((r) => `--${r.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}: ${res(flat.get(`${P}.${r}`).$value)};`).join('\n  ')}\n  --tone: ${tone};\n}`);
}
for (const ac of accents) for (const tone of ['light', 'ink']) {
  const A = `accent.${ac}.${tone}`; const s = tone === 'ink' ? '[data-surface="ink"]' : '[data-surface="wall"], [data-surface="smoke"], [data-surface="paper"]';
  const pre = ac === 'sindoor' ? [':root:not([data-accent])', `html[data-accent="${ac}"]`] : [`html[data-accent="${ac}"]`];
  const sel = pre.flatMap((x) => s.split(', ').map((y) => `${x} ${y}`)).join(', ');
  surf.push(`${sel} {\n  --accent-fill: ${res(flat.get(`${A}.fill`).$value)};\n  --accent-fill-hover: ${res(flat.get(`${A}.fillHover`).$value)};\n  --accent-fill-active: ${res(flat.get(`${A}.fillActive`).$value)};\n  --on-accent: ${res(flat.get(`${A}.onFill`).$value)};\n  --accent-text: ${res(flat.get(`${A}.text`).$value)};\n}`);
}
// paper (sheet, menu) is a fixed component surface with light roles
surf.push(`[data-surface="paper"] {\n  --bg: ${res(flat.get('component.sheet.bg').$value)};\n  --text: ${res(flat.get('color.ink').$value)};\n  --muted: ${res(flat.get('color.ink.muted').$value)};\n  --rule: ${res(flat.get('color.rule').$value)};\n  --line: ${res(flat.get('color.line.strong').$value)};\n  --focus: ${res(flat.get('color.ink').$value)};\n  --error: ${res(flat.get('color.error.light').$value)};\n  --error-border: ${res(flat.get('color.error.light').$value)};\n  --placeholder: ${res(flat.get('color.placeholder.light').$value)};\n  --tone: light;\n}`);

const css = `/* GENERATED by tools/build-tokens-css.mjs from design/design-system/tokens.json (${t.meta.version}). Do not edit by hand. */
:root {
  ${root.join('\n  ')}
}
${Object.entries(media).map(([bp, l]) => `@media (min-width: ${bp}px) {\n  :root {\n    ${l.join('\n    ')}\n  }\n}`).join('\n')}
${surf.join('\n')}
`;
writeFileSync(out, css);
console.log(`wrote ${out}: ${root.length} root properties, ${Object.values(media).flat().length} responsive, ${surf.length} surface/accent blocks (${t.meta.version})`);
