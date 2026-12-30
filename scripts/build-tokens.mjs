// S2-003 design-token pipeline. No dependency; Node built-ins only.
//
//   node scripts/build-tokens.mjs            writes src/styles/tokens.css, src/styles/fonts.css, src/styles/fonts.json
//                                            and copies the vendored woff2 files and OFL texts into public/fonts/
//   node scripts/build-tokens.mjs --check    writes nothing; exits 1 if a generated file is stale
//
// Source of truth: design/design-system/tokens.json (ds-v1.4, tokens.md §1). Output is deterministic: no
// timestamp, no absolute path, a fixed key order, so two runs are byte-identical.
//
// Naming (tokens.md §1): `--<path with dots as hyphens>`, e.g. `--color-ink-muted`, `--space-4`.
//   - typography tokens expand to `-family`, `-size`, `-lh`, `-weight`, `-ls` (+ responsive min-width overrides);
//   - motion tokens use `$extensions.ub.cssVar` (null means JS-only and is not emitted);
//   - an object `$value` (elevation.easel.chamfer) becomes one property per leaf, `--<path>-<key>-<subkey>`;
//   - palette.* and accent.* are bound to the role variables (`--bg`, `--accent-fill` ...) per surface, as §1 says.
// Every token must be handled by a registered `$type` handler. An unknown `$type`, an unexpected shape, an unresolved
// reference or a name collision throws, so the build fails instead of silently dropping a token.
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const PATHS = {
  tokens: join(ROOT, 'design/design-system/tokens.json'),
  fontSource: join(ROOT, 'design/prototypes/ui-directions/assets/fonts'),
  fontDest: join(ROOT, 'public/fonts'),
  tokensCss: join(ROOT, 'src/styles/tokens.css'),
  fontsCss: join(ROOT, 'src/styles/fonts.css'),
  fontsJson: join(ROOT, 'src/styles/fonts.json'),
};

// ---------------------------------------------------------------------------------------------------------------
// Token walk and reference resolution
// ---------------------------------------------------------------------------------------------------------------
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fail = (path, msg) => {
  throw new Error(`tokens: ${Array.isArray(path) ? path.join('.') : path}: ${msg}`);
};

/** Flatten tokens.json to a Map<'a.b.c', token>. Keys that contain dots are single names (tokens.md §1). */
export function flatten(tree) {
  const flat = new Map();
  const walk = (node, path) => {
    if (isObj(node) && '$value' in node) {
      const id = path.join('.');
      if (flat.has(id)) fail(id, 'duplicate token path (a key containing a dot collides with a nested group)');
      flat.set(id, { id, path, token: node });
      return;
    }
    if (!isObj(node)) fail(path, 'expected a token ($value) or a group (object)');
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      if (path.length === 0 && k === 'meta') continue;
      walk(v, [...path, k]);
    }
  };
  walk(tree, []);
  return flat;
}

const REF = /\{([^{}]+)\}/g;
function makeResolver(flat) {
  const resolveString = (id, s, depth) => {
    if (depth > 8) fail(id, 'reference chain too deep (cycle?)');
    return s.replace(REF, (_, ref) => {
      if (ref.includes('*')) fail(id, `wildcard reference {${ref}} cannot be emitted`);
      const target = flat.get(ref);
      if (!target) fail(id, `unresolved reference {${ref}}`);
      const v = target.token.$value;
      if (typeof v !== 'string' && typeof v !== 'number') fail(id, `reference {${ref}} points at a non-scalar token`);
      return typeof v === 'string' ? resolveString(ref, v, depth + 1) : String(v);
    });
  };
  return (id, v) => (typeof v === 'string' ? resolveString(id, v, 0) : v);
}

const UNSAFE = /[;{}\n\r]|\/\*|\*\//;
const scalar = (id, v, what = 'value') => {
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) fail(id, `${what} is not finite`);
    return String(v);
  }
  if (typeof v !== 'string' || v.trim() === '') fail(id, `${what} must be a non-empty string or a number`);
  if (UNSAFE.test(v)) fail(id, `${what} contains a character that is unsafe in a CSS declaration`);
  return v;
};

/** Emit one property per leaf of an object value; nested objects extend the name. Arrays are a shape error. */
function objectLeaves(id, resolve, obj, name, keys, out) {
  if (!isObj(obj) || Object.keys(obj).length === 0) fail(id, 'object value must be a non-empty plain object');
  for (const [k, v] of Object.entries(obj)) {
    if (!/^[A-Za-z0-9_-]+$/.test(k)) fail(id, `object key "${k}" is not usable in a custom property name`);
    const path = [...keys, k];
    if (isObj(v)) objectLeaves(id, resolve, v, name, path, out);
    else if (typeof v === 'string' || typeof v === 'number') out.push({ leaf: `${id}.${path.join('.')}`, name: `${name}-${path.join('-')}`, value: scalar(id, resolve(id, v), `leaf "${k}"`) });
    else fail(id, `object leaf "${k}" must be a string or number (got ${Array.isArray(v) ? 'array' : typeof v})`);
  }
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const cssName = (path) => `--${path.join('.').replace(/\./g, '-')}`;

// ---------------------------------------------------------------------------------------------------------------
// $type registry. Each handler returns { props: [{name,value}], media: {bp: [{name,value}]} } or { jsOnly: true }.
// ---------------------------------------------------------------------------------------------------------------
const TYPO_KEYS = { fontFamily: 'family', fontStyle: 'style', textTransform: 'transform', fontSize: 'size', lineHeight: 'lh', fontWeight: 'weight', letterSpacing: 'ls' };
const TYPO_RESPONSIVE_NUMERIC = /^\d+$/;
const TYPO_RESPONSIVE_NAMED = new Set(['below360', 'wrapped']); // emitted as extra properties, not media queries
const FONT_STACK_VAR = { 'font.family.display': 'var(--font-stack-display)', 'font.family.text': 'var(--font-stack-text)' };

const simple = (shape) => (ctx) => {
  const { id, token, resolve, name } = ctx;
  const v = resolve(id, token.$value);
  if (shape === 'string' && typeof v !== 'string') fail(id, `$type ${token.$type} expects a string, got ${typeof v}`);
  if (shape === 'number' && typeof v !== 'number') fail(id, `$type ${token.$type} expects a number, got ${typeof v}`);
  return { props: [{ name, value: scalar(id, v), leaf: id }] };
};
const jsOnlyEnum = (ctx) => {
  const v = ctx.token.$value;
  if (!Array.isArray(v) || v.length === 0 || !v.every((x) => typeof x === 'string')) fail(ctx.id, 'enum expects a non-empty array of strings');
  return { jsOnly: true };
};
const jsOnlyMap = (ctx) => {
  const v = ctx.token.$value;
  if (!isObj(v) || !Object.values(v).every((x) => typeof x === 'string')) fail(ctx.id, 'map expects an object of strings');
  return { jsOnly: true };
};
const objectLike = (allowed) => (ctx) => {
  const { id, token, resolve, name } = ctx;
  const v = token.$value;
  if (!isObj(v)) fail(id, `$type ${token.$type} expects an object`);
  if (allowed) for (const k of Object.keys(v)) if (!allowed.includes(k)) fail(id, `unknown key "${k}" for $type ${token.$type}`);
  const leaves = [];
  objectLeaves(id, resolve, v, name, [], leaves);
  return { props: leaves };
};

const HANDLERS = {
  color: simple(),
  string: simple('string'),
  number: simple('number'),
  dimension: simple('string'),
  shadow: simple('string'),
  enum: jsOnlyEnum,
  map: jsOnlyMap,
  reference: (ctx) => (typeof ctx.token.$value === 'string' ? { jsOnly: true } : fail(ctx.id, 'reference expects a string')),
  // `elevation.easel.chamfer` (ds-v1.3): nested object, one property per leaf (S2-003 AC6).
  object: objectLike(null),
  // Motion types: a token is emitted only when `$extensions.ub.cssVar` names it.
  cubicBezier: (ctx) => {
    const v = ctx.token.$value;
    if (!Array.isArray(v) || v.length !== 4 || !v.every((n) => typeof n === 'number' && Number.isFinite(n))) fail(ctx.id, 'cubicBezier expects 4 finite numbers');
    return { props: [{ name: ctx.name, value: `cubic-bezier(${v.join(', ')})`, leaf: ctx.id }] };
  },
  duration: simple('string'),
  durationByTier: objectLike(null),
  durationInOut: objectLike(['in', 'out']),
  typography: (ctx) => {
    const { id, token, resolve, name } = ctx;
    const v = token.$value;
    if (!isObj(v)) fail(id, 'typography expects an object');
    for (const k of Object.keys(v)) if (!(k in TYPO_KEYS)) fail(id, `unknown typography key "${k}"`);
    for (const req of ['fontFamily', 'fontSize', 'lineHeight', 'fontWeight']) if (!(req in v)) fail(id, `typography is missing "${req}"`);
    const props = [];
    for (const [k, suffix] of Object.entries(TYPO_KEYS)) {
      if (!(k in v)) continue;
      let value = resolve(id, v[k]);
      // The family keeps tokens.json's stack, with the metric-matched fallback face inserted (tokens.md §4.1, Q3).
      if (k === 'fontFamily') {
        const ref = /^\{(.+)\}$/.exec(String(v[k]));
        if (!ref || !(ref[1] in FONT_STACK_VAR)) fail(id, 'fontFamily must reference font.family.display or font.family.text');
        value = FONT_STACK_VAR[ref[1]];
      }
      props.push({ name: `${name}-${suffix}`, value: scalar(id, value, k), leaf: `${id}.${k}` });
    }
    const media = {};
    const resp = token.$extensions?.ub?.responsive;
    if (resp !== undefined && !isObj(resp)) fail(id, '$extensions.ub.responsive must be an object');
    for (const [key, r] of Object.entries(resp ?? {})) {
      if (!isObj(r)) fail(id, `responsive "${key}" must be an object`);
      const numeric = TYPO_RESPONSIVE_NUMERIC.test(key);
      if (!numeric && !TYPO_RESPONSIVE_NAMED.has(key)) fail(id, `unknown responsive key "${key}" (expected a min-width number, below360 or wrapped)`);
      for (const [k, x] of Object.entries(r)) {
        if (!['fontSize', 'lineHeight', 'letterSpacing'].includes(k)) fail(id, `responsive "${key}" has unsupported key "${k}"`);
        const entry = { name: `${name}-${TYPO_KEYS[k]}${numeric ? '' : `-${key}`}`, value: scalar(id, x, `responsive ${key}.${k}`), leaf: `${id}.responsive.${key}.${k}` };
        if (numeric) (media[key] ??= []).push(entry);
        else props.push(entry);
      }
    }
    return { props, media };
  },
};

/** Types whose emission is controlled by `$extensions.ub.cssVar` (motion group). */
const MOTION_TYPES = new Set(['cubicBezier', 'duration', 'durationByTier', 'durationInOut', 'dimension', 'string', 'number', 'object', 'reference', 'enum']);
export const HANDLED_TYPES = Object.keys(HANDLERS);

// ---------------------------------------------------------------------------------------------------------------
// Theme binding: palette.<p>.<surface>.<role> and accent.<a>.<tone>.<role> -> role variables (tokens.md §1, §3)
// ---------------------------------------------------------------------------------------------------------------
const PALETTE_ROLES = ['bg', 'text', 'muted', 'rule', 'line', 'focus', 'error', 'errorBorder', 'placeholder', 'tone'];
const ACCENT_ROLES = { fill: '--accent-fill', fillHover: '--accent-fill-hover', fillActive: '--accent-fill-active', onFill: '--on-accent', text: '--accent-text' };
const ACCENT_SURFACES = { light: ['wall', 'smoke'], ink: ['ink'] };

function themeBlocks(flat, resolve) {
  const blocks = [];
  const leaves = [];
  const optionList = (id) => {
    const t = flat.get(id);
    if (!t) fail(id, 'missing theme option list');
    return t.token.$value;
  };
  const surfaces = optionList('theme.surface.options').map((s) => s.replace(/^surface\./, ''));
  const palettes = optionList('theme.palette.options');
  const accents = optionList('theme.accent.options');
  const [defPalette, defAccent] = [palettes[0], accents[0]];
  const attr = (name, v) => `[data-${name}="${v}"]`;

  for (const pal of palettes) {
    for (const surf of surfaces) {
      const decls = [];
      for (const role of PALETTE_ROLES) {
        const id = `palette.${pal}.surface.${surf}.${role}`;
        const t = flat.get(id);
        if (!t) fail(id, 'palette role missing');
        const value = scalar(id, resolve(id, t.token.$value));
        decls.push(`${role === 'tone' ? '--tone' : `--${kebab(role)}`}: ${value};`);
        leaves.push({ leaf: id, name: role === 'tone' ? '--tone' : `--${kebab(role)}` });
      }
      const palSel = [`html${attr('palette', pal)}`, ...(pal === defPalette ? [':root:not([data-palette])'] : [])];
      const sels = palSel.flatMap((p) => [`${p} ${attr('surface', surf)}`, ...(surf === surfaces[0] ? [`${p}:not([data-surface])`] : [])]);
      blocks.push({ selector: sels.join(',\n'), decls, surf, pal });
    }
  }
  for (const acc of accents) {
    for (const [tone, targets] of Object.entries(ACCENT_SURFACES)) {
      const decls = [];
      for (const [role, prop] of Object.entries(ACCENT_ROLES)) {
        const id = `accent.${acc}.${tone}.${role}`;
        const t = flat.get(id);
        if (!t) fail(id, 'accent role missing');
        decls.push(`${prop}: ${scalar(id, resolve(id, t.token.$value))};`);
        leaves.push({ leaf: id, name: prop });
      }
      const accSel = [`html${attr('accent', acc)}`, ...(acc === defAccent ? [':root:not([data-accent])'] : [])];
      const sels = accSel.flatMap((a) => targets.flatMap((s) => [`${a} ${attr('surface', s)}`, ...(s === surfaces[0] ? [`${a}:not([data-surface])`] : [])]));
      blocks.push({ selector: sels.join(',\n'), decls, accent: acc, tone });
    }
  }
  // Every palette/accent leaf in tokens.json must be one the binding knows; a new role fails the build.
  const known = new Set(leaves.map((l) => l.leaf));
  for (const [id] of flat) {
    if ((id.startsWith('palette.') || id.startsWith('accent.')) && !known.has(id)) fail(id, 'palette/accent token is not bound to a role variable (unknown palette, surface, tone or role)');
  }
  return { blocks, leaves };
}

// ---------------------------------------------------------------------------------------------------------------
// tokens.css
// ---------------------------------------------------------------------------------------------------------------
export function buildTokensCss(tree) {
  const flat = flatten(tree);
  if (typeof tree.meta?.version !== 'string') fail('meta.version', 'missing');
  const resolve = makeResolver(flat);
  const rootProps = [];
  const media = {};
  const emitted = []; // { leaf, name } for every property, used by the tests
  const jsOnly = [];
  const names = new Map();
  const claim = (name, leaf) => {
    if (names.has(name)) fail(leaf, `custom property ${name} collides with ${names.get(name)}`);
    names.set(name, leaf);
  };

  const THEME_GROUPS = new Set(['palette', 'accent']);
  for (const { id, path, token } of flat.values()) {
    const group = path[0];
    if (THEME_GROUPS.has(group)) continue; // bound below
    if (typeof token.$type !== 'string') fail(id, 'missing $type');
    const handler = HANDLERS[token.$type];
    if (!handler) fail(id, `unknown $type "${token.$type}" (registered: ${HANDLED_TYPES.join(', ')})`);
    let name = cssName(path);
    if (group === 'motion') {
      if (!MOTION_TYPES.has(token.$type)) fail(id, `$type "${token.$type}" is not valid in the motion group`);
      const ub = token.$extensions?.ub;
      if (!ub || !('cssVar' in ub)) fail(id, 'motion token needs $extensions.ub.cssVar (a name or null)');
      if (ub.cssVar === null) {
        handler({ id, token, resolve, name: '--unused' }); // still validates the shape
        jsOnly.push(id);
        continue;
      }
      if (typeof ub.cssVar !== 'string' || !/^--[A-Za-z0-9-]+$/.test(ub.cssVar)) fail(id, 'cssVar must be null or a custom property name');
      name = ub.cssVar;
    }
    const r = handler({ id, token, resolve, name });
    if (r.jsOnly) {
      jsOnly.push(id);
      continue;
    }
    for (const p of r.props) {
      claim(p.name, p.leaf);
      rootProps.push(p);
      emitted.push({ leaf: p.leaf, name: p.name });
    }
    for (const [bp, list] of Object.entries(r.media ?? {})) {
      for (const p of list) {
        claim(`${p.name}@${bp}`, p.leaf);
        (media[bp] ??= []).push(p);
        emitted.push({ leaf: p.leaf, name: p.name, minWidth: Number(bp) });
      }
    }
  }
  // Derived stacks (tokens.md §4.1): the family stack with the metric-matched fallback face after the primary face.
  const stackFor = (id, fallback) => {
    const v = flat.get(id)?.token.$value;
    if (typeof v !== 'string') fail(id, 'font family stack missing');
    const comma = v.indexOf(',');
    if (comma < 0) fail(id, 'font family stack needs a fallback list');
    return `${v.slice(0, comma)}, "${fallback}",${v.slice(comma + 1)}`;
  };
  const derived = [
    { name: '--font-stack-display', value: stackFor('font.family.display', FALLBACK_FACES.display.family), leaf: 'derived:font.family.display' },
    { name: '--font-stack-text', value: stackFor('font.family.text', FALLBACK_FACES.text.family), leaf: 'derived:font.family.text' },
  ];
  for (const d of derived) {
    claim(d.name, d.leaf);
    rootProps.push(d);
  }

  const theme = themeBlocks(flat, resolve);
  for (const l of theme.leaves) emitted.push({ leaf: l.leaf, name: l.name, themed: true });

  const bpKeys = Object.keys(media).sort((a, b) => Number(a) - Number(b));
  const indent = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');
  const lines = [];
  lines.push(`/* GENERATED by scripts/build-tokens.mjs from design/design-system/tokens.json (${tree.meta.version}). Do not edit by hand. */`);
  lines.push('@layer tokens {');
  lines.push('  :root {');
  for (const p of rootProps) lines.push(`    ${p.name}: ${p.value};`);
  lines.push('  }');
  for (const bp of bpKeys) {
    lines.push(`  @media (min-width: ${bp}px) {`, '    :root {');
    for (const p of media[bp]) lines.push(`      ${p.name}: ${p.value};`);
    lines.push('    }', '  }');
  }
  for (const b of theme.blocks) lines.push(indent(`${b.selector} {\n${b.decls.map((d) => `  ${d}`).join('\n')}\n}`, 2));
  lines.push('}', '');
  return { css: lines.join('\n'), emitted, jsOnly, version: tree.meta.version, flat };
}

// ---------------------------------------------------------------------------------------------------------------
// Fonts: woff2 table reader, metric overrides, @font-face
// ---------------------------------------------------------------------------------------------------------------
// tokens.md §4.2 item 1: the Google Fonts "latin" range. Not in tokens.json, so it is stated once here.
export const UNICODE_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

// Fallback metrics from @capsizecss/metrics 3.7.0 (MIT; https://github.com/seek-oss/capsize), read 2026-12-30.
// They are constants, not a dependency: the fallbacks are system fonts, whose files cannot be read at build time.
// xWidthAvg is Capsize's latin average advance width; ours is computed below with the same idea (see avgWidth).
export const FALLBACK_FACES = {
  display: { family: 'Instrument Serif Fallback', local: ['Georgia'], metrics: { unitsPerEm: 2048, ascent: 1878, descent: -449, lineGap: 0, xWidthAvg: 913 } },
  text: { family: 'Instrument Sans Fallback', local: ['Arial', 'Helvetica Neue', 'Helvetica'], metrics: { unitsPerEm: 2048, ascent: 1854, descent: -434, lineGap: 67, xWidthAvg: 913 } },
};

// English letter frequencies (a-z) plus the space, used to weight advance widths. Approximate by design; the same
// weights are applied to every font we measure, so size-adjust is a ratio of like with like for our own fonts.
const LETTER_WEIGHT = {
  a: 8.17, b: 1.49, c: 2.78, d: 4.25, e: 12.7, f: 2.23, g: 2.02, h: 6.09, i: 6.97, j: 0.15, k: 0.77, l: 4.03, m: 2.41,
  n: 6.75, o: 7.51, p: 1.93, q: 0.1, r: 5.99, s: 6.33, t: 9.06, u: 2.76, v: 0.98, w: 2.36, x: 0.15, y: 1.97, z: 0.07, ' ': 18,
};

const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

/** Read the tables of a WOFF2 file (https://www.w3.org/TR/WOFF2/). Only untransformed tables are usable. */
export function readWoff2Tables(buf) {
  if (buf.length < 48 || buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a WOFF2 file');
  const count = buf.readUInt16BE(12);
  const compressed = buf.readUInt32BE(20);
  let o = 48;
  const base128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) {
      const b = buf[o++];
      v = v * 128 + (b & 127);
      if (!(b & 128)) return v;
    }
    throw new Error('bad UIntBase128');
  };
  const dir = [];
  for (let i = 0; i < count; i++) {
    const flags = buf[o++];
    const idx = flags & 63;
    const version = flags >> 6;
    let tag;
    if (idx === 63) {
      tag = buf.toString('latin1', o, o + 4);
      o += 4;
    } else tag = KNOWN_TAGS[idx];
    const orig = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    dir.push({ tag, transformed, length: transformed ? base128() : orig });
  }
  const data = brotliDecompressSync(buf.subarray(o, o + compressed));
  const tables = {};
  let p = 0;
  for (const t of dir) {
    tables[t.tag] = { transformed: t.transformed, data: data.subarray(p, p + t.length) };
    p += t.length;
  }
  return tables;
}

function cmapLookup(cmap) {
  const n = cmap.readUInt16BE(2);
  let best = null;
  for (let i = 0; i < n; i++) {
    const plat = cmap.readUInt16BE(4 + i * 8);
    const enc = cmap.readUInt16BE(6 + i * 8);
    const off = cmap.readUInt32BE(8 + i * 8);
    const fmt = cmap.readUInt16BE(off);
    if ((plat === 3 && (enc === 10 || enc === 1)) || plat === 0) {
      if (fmt === 12 || (fmt === 4 && !best)) best = { off, fmt };
    }
  }
  if (!best) throw new Error('no usable cmap subtable');
  const { off, fmt } = best;
  return (cp) => {
    if (fmt === 12) {
      const groups = cmap.readUInt32BE(off + 12);
      for (let g = 0; g < groups; g++) {
        const s = cmap.readUInt32BE(off + 16 + g * 12);
        const e = cmap.readUInt32BE(off + 20 + g * 12);
        if (cp >= s && cp <= e) return cmap.readUInt32BE(off + 24 + g * 12) + (cp - s);
      }
      return 0;
    }
    const segX2 = cmap.readUInt16BE(off + 6);
    const seg = segX2 / 2;
    const endO = off + 14;
    const startO = endO + segX2 + 2;
    const deltaO = startO + segX2;
    const rangeO = deltaO + segX2;
    for (let s = 0; s < seg; s++) {
      if (cp > cmap.readUInt16BE(endO + s * 2)) continue;
      if (cp < cmap.readUInt16BE(startO + s * 2)) return 0;
      const delta = cmap.readInt16BE(deltaO + s * 2);
      const ro = cmap.readUInt16BE(rangeO + s * 2);
      if (ro === 0) return (cp + delta) & 0xffff;
      const gi = cmap.readUInt16BE(rangeO + s * 2 + ro + (cp - cmap.readUInt16BE(startO + s * 2)) * 2);
      return gi === 0 ? 0 : (gi + delta) & 0xffff;
    }
    return 0;
  };
}

/** Metrics needed for the fallback overrides, read from the font file itself. */
export function readFontMetrics(buf) {
  const t = readWoff2Tables(buf);
  for (const tag of ['head', 'hhea', 'hmtx', 'cmap']) {
    if (!t[tag]) throw new Error(`font has no ${tag} table`);
    if (t[tag].transformed) throw new Error(`font ${tag} table is transformed; cannot read metrics`);
  }
  const unitsPerEm = t.head.data.readUInt16BE(18);
  const hhea = t.hhea.data;
  const ascent = hhea.readInt16BE(4);
  const descent = hhea.readInt16BE(6);
  const lineGap = hhea.readInt16BE(8);
  const numH = hhea.readUInt16BE(34);
  const advance = (gid) => t.hmtx.data.readUInt16BE(Math.min(gid, numH - 1) * 4);
  const lookup = cmapLookup(t.cmap.data);
  let sum = 0;
  let wsum = 0;
  for (const [ch, w] of Object.entries(LETTER_WEIGHT)) {
    const gid = lookup(ch.codePointAt(0));
    if (!gid) throw new Error(`font has no glyph for "${ch}"`);
    sum += advance(gid) * w;
    wsum += w;
  }
  const axes = [];
  if (t.fvar) {
    const f = t.fvar.data;
    const axesOffset = f.readUInt16BE(4);
    const n = f.readUInt16BE(8);
    const size = f.readUInt16BE(10);
    for (let i = 0; i < n; i++) {
      const a = axesOffset + i * size;
      axes.push({ tag: f.toString('latin1', a, a + 4), min: f.readInt32BE(a + 4) / 65536, def: f.readInt32BE(a + 8) / 65536, max: f.readInt32BE(a + 12) / 65536 });
    }
  }
  return { unitsPerEm, ascent, descent, lineGap, xWidthAvg: sum / wsum, axes };
}

const pct = (x) => `${(Math.round(x * 100000) / 1000).toFixed(3).replace(/\.?0+$/, '')}%`;

/**
 * Fallback overrides, computed the way Capsize and fontaine do:
 *   size-adjust      = (font avg width / font upm) / (fallback avg width / fallback upm)
 *   ascent-override  = font ascent  / (font upm * size-adjust)
 *   descent-override = |font descent| / (font upm * size-adjust)
 *   line-gap-override (only when the font's lineGap is not 0) = lineGap / (font upm * size-adjust)
 */
export function fallbackOverrides(font, fb) {
  const adjust = font.xWidthAvg / font.unitsPerEm / (fb.xWidthAvg / fb.unitsPerEm);
  const out = {
    'size-adjust': pct(adjust),
    'ascent-override': pct(font.ascent / (font.unitsPerEm * adjust)),
    'descent-override': pct(Math.abs(font.descent) / (font.unitsPerEm * adjust)),
  };
  if (font.lineGap !== 0) out['line-gap-override'] = pct(font.lineGap / (font.unitsPerEm * adjust));
  return out;
}

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const FONT_FILES = [
  // [token for the file name, family token, style, preload]
  { file: 'font.file.serif400', family: 'font.family.display', style: 'normal', role: 'display', preload: true },
  { file: 'font.file.serif400italic', family: 'font.family.display', style: 'italic', role: 'display', preload: false },
  { file: 'font.file.sans', family: 'font.family.text', style: 'normal', role: 'text', preload: false },
];

export function buildFonts(tree, readFont) {
  const flat = flatten(tree);
  const val = (id) => {
    const t = flat.get(id);
    if (!t) fail(id, 'missing token');
    return t.token.$value;
  };
  const display = val('font.display');
  if (display !== 'swap') fail('font.display', `expected "swap" (ADR-0014), got "${display}"`);
  const family = (id) => {
    const first = /^\s*"([^"]+)"/.exec(val(id));
    if (!first) fail(id, 'first family must be a quoted name');
    return first[1];
  };
  const files = [];
  const faces = [];
  const fallbacks = new Map();
  for (const f of FONT_FILES) {
    const name = val(f.file);
    const buf = readFont(name);
    const metrics = readFontMetrics(buf);
    const fam = family(f.family);
    const variable = metrics.axes.find((a) => a.tag === 'wght');
    let weight;
    if (variable) {
      const used = [val('font.weight.regular'), val('font.weight.semibold'), val('font.weight.bold')];
      if (variable.min > Math.min(...used) || variable.max < Math.max(...used)) fail(f.file, `wght axis ${variable.min}-${variable.max} does not cover the weights in use`);
      weight = `${variable.min} ${variable.max}`;
    } else weight = String(val('font.weight.regular'));
    files.push({ name, bytes: buf.length, sha256: sha256(buf), preload: f.preload, family: fam, style: f.style, weight });
    faces.push(
      [
        '@font-face {',
        `  font-family: "${fam}";`,
        `  font-style: ${f.style};`,
        `  font-weight: ${weight};`,
        `  font-display: ${display};`,
        `  src: url("/fonts/${name}") format("woff2");`,
        `  unicode-range: ${UNICODE_RANGE};`,
        '}',
      ].join('\n'),
    );
    if (f.style === 'normal') fallbacks.set(f.role, { metrics, fam });
  }
  for (const role of ['display', 'text']) {
    const fb = FALLBACK_FACES[role];
    const font = fallbacks.get(role);
    const o = fallbackOverrides(font.metrics, fb.metrics);
    faces.push(
      [
        '@font-face {',
        `  font-family: "${fb.family}";`,
        `  src: ${fb.local.map((n) => `local("${n}")`).join(', ')};`,
        ...Object.entries(o).map(([k, v]) => `  ${k}: ${v};`),
        '}',
      ].join('\n'),
    );
    fb.overrides = o;
  }
  const total = files.reduce((s, f) => s + f.bytes, 0);
  const preload = files.filter((f) => f.preload);
  if (total !== val('font.budget.totalBytes')) fail('font.budget.totalBytes', `tokens.json says ${val('font.budget.totalBytes')} B, files total ${total} B`);
  if (preload.length !== 1 || preload[0].bytes !== val('font.budget.preloadBytes')) fail('font.budget.preloadBytes', 'preload file size does not match the token');
  if (total > 80_000) fail('font.budget.totalBytes', `fonts total ${total} B > 80,000 B (ADR-0014)`);
  if (preload[0].bytes > 30_000) fail('font.budget.preloadBytes', `preload ${preload[0].bytes} B > 30,000 B (ADR-0014)`);
  const css = `/* GENERATED by scripts/build-tokens.mjs from design/design-system/tokens.json (${tree.meta.version}) and public/fonts/*.woff2. Do not edit by hand.\n   Fallback overrides: size-adjust = (font avg width / upm) / (fallback avg width / upm); ascent and descent overrides = metric / (upm * size-adjust). */\n${faces.join('\n')}\n`;
  const manifest = {
    tokenVersion: tree.meta.version,
    totalBytes: total,
    preload: preload.map((f) => `/fonts/${f.name}`),
    files: files.map((f) => ({ file: `/fonts/${f.name}`, bytes: f.bytes, sha256: f.sha256, preload: f.preload })),
    fallbacks: Object.fromEntries(['display', 'text'].map((r) => [FALLBACK_FACES[r].family, FALLBACK_FACES[r].overrides])),
  };
  return { css, manifest, files };
}

// ---------------------------------------------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------------------------------------------
/** The vendored woff2 files and the OFL texts for the two families in use (tokens.md §4.1). */
const OFL_FILES = ['OFL-instrumentserif.txt', 'OFL-instrumentsans.txt'];

export function run({ check = false, log = (l) => console.log(l), paths = PATHS } = {}) {
  const tree = JSON.parse(readFileSync(paths.tokens, 'utf8'));
  const flat = flatten(tree);
  const fontNames = FONT_FILES.map((f) => flat.get(f.file)?.token.$value);
  if (fontNames.some((n) => typeof n !== 'string')) fail('font.file.*', 'font file names missing');
  const stale = [];
  const copy = [...fontNames, ...OFL_FILES];
  if (!check) mkdirSync(paths.fontDest, { recursive: true });
  for (const name of copy) {
    const from = join(paths.fontSource, name);
    const to = join(paths.fontDest, name);
    if (!existsSync(from)) fail(name, `vendored file missing at ${from}`);
    const same = existsSync(to) && sha256(readFileSync(from)) === sha256(readFileSync(to));
    if (!same) {
      if (check) stale.push(`public/fonts/${name}`);
      else {
        copyFileSync(from, to);
        log(`COPIED public/fonts/${name}`);
      }
    }
  }
  const tokens = buildTokensCss(tree);
  const fonts = buildFonts(tree, (name) => readFileSync(join(check && stale.length ? paths.fontSource : paths.fontDest, name)));
  const outputs = [
    [paths.tokensCss, tokens.css],
    [paths.fontsCss, fonts.css],
    [paths.fontsJson, `${JSON.stringify(fonts.manifest, null, 2)}\n`],
  ];
  for (const [file, content] of outputs) {
    const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (current === content) continue;
    if (check) stale.push(file.replace(`${ROOT}\\`, '').replace(`${ROOT}/`, ''));
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
  }
  if (check) {
    if (stale.length) {
      log(`STALE ${stale.join(', ')} (run: npm run tokens)`);
      return { ok: false, stale };
    }
    log('tokens: generated files are up to date');
    return { ok: true, stale };
  }
  log(`tokens ${tokens.version}: ${tokens.emitted.length} properties (${tokens.jsOnly.length} JS-only tokens skipped), fonts ${fonts.manifest.totalBytes} B, preload ${fonts.manifest.preload.join(',')}`);
  return { ok: true, stale };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const result = run({ check: process.argv.includes('--check') });
    process.exit(result.ok ? 0 : 1);
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
