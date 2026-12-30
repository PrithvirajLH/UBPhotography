// PD-009 fragment owned by S2-003: executable "no hard-coded visual values outside tokens" check (C-0004-1, ADR-0004).
// No dependency: a small CSS scanner behind an ESLint processor (for *.css) and a rule (for <style> in *.astro).
//
// A hard-coded value is a colour (hex, rgb()/hsl()/... or a named colour), a non-zero length (px, rem, em, vw ...),
// a non-zero duration (ms, s) or a cubic-bezier() written in a declaration. Use a custom property from
// src/styles/tokens.css instead (`var(--space-4)`, `var(--motion-dur-view)`, `var(--bg)`). Zero, percentages, unitless
// numbers and the full-viewport sentinels (100vh, 100dvh, 100vw ...) are allowed. @media preludes may use px, and each
// width must be a breakpoint.* token value (or that value minus/plus 0.02, the max-width convention), because
// custom properties cannot be used inside a media query.
//
// The generated files (src/styles/tokens.css, src/styles/fonts.css) are the only place values may be written.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Pixel widths of every breakpoint.* token, read from the approved tokens.json. */
export function loadBreakpoints(file = resolve(HERE, '../../design/design-system/tokens.json')) {
  const tree = JSON.parse(readFileSync(file, 'utf8'));
  const out = new Set();
  for (const [k, t] of Object.entries(tree.breakpoint ?? {})) {
    if (k.startsWith('$')) continue;
    const m = /^(\d+(?:\.\d+)?)px$/.exec(String(t.$value));
    if (m) out.add(Number(m[1]));
  }
  return out;
}

const NAMED_COLOURS = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
);
const COLOUR_PROPERTY =
  /^(--[\w-]+|color|background|background-color|background-image|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline|outline-color|fill|stroke|box-shadow|text-shadow|text-decoration|text-decoration-color|caret-color|accent-color|column-rule|column-rule-color|scrollbar-color|text-emphasis|text-emphasis-color|filter|-webkit-text-fill-color|-webkit-tap-highlight-color)$/;

const LEN_UNITS =
  'px|rem|em|ex|ch|cap|ic|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax|cm|mm|q|in|pt|pc';
const NUM = String.raw`(?:\d+\.?\d*|\.\d+)`;
const LENGTH = new RegExp(String.raw`(?<![\w.#-])([+-]?${NUM})(${LEN_UNITS})(?![\w-])`, 'gi');
const DURATION = new RegExp(String.raw`(?<![\w.#-])(${NUM})(ms|s)(?![\w-])`, 'gi');
const HEX = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const COLOUR_FN = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|device-cmyk)\(/gi;
const EASING_FN = /(?<![\w-])cubic-bezier\(/gi;
const VIEWPORT_FULL = /^(?:svh|lvh|dvh|vh|svw|lvw|dvw|vw|svi|lvi|dvi|vi|svb|lvb|dvb|vb)$/i;

/** Replace comments, string contents and url(...) contents with spaces, keeping every offset and newline. */
function mask(text) {
  const out = text.split('');
  const blank = (a, b) => {
    for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' ';
  };
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end < 0 ? text.length : end + 2;
      blank(i, stop);
      i = stop;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < text.length && text[j] !== c && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
      blank(i + 1, Math.min(j, text.length));
      i = j + 1;
    } else if ((c === 'u' || c === 'U') && /^url\(/i.test(text.slice(i, i + 4)) && !/^url\(\s*["']/i.test(text.slice(i, i + 12))) {
      const end = text.indexOf(')', i);
      const stop = end < 0 ? text.length : end;
      blank(i + 4, stop);
      i = stop + 1;
    } else i++;
  }
  return out.join('');
}

/**
 * Scan CSS text and return violations: { rule, message, line, column } (1-based line, 1-based column).
 * `baseLine`/`baseColumn` offset the positions when the CSS is embedded (an Astro <style> block).
 */
export function scanCss(text, { breakpoints = loadBreakpoints(), baseLine = 1, baseColumn = 1 } = {}) {
  const masked = mask(text);
  const violations = [];
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
  const pos = (index) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= index) lo = mid;
      else hi = mid - 1;
    }
    const col = index - lineStarts[lo] + 1;
    return { line: baseLine + lo, column: lo === 0 ? baseColumn + col - 1 : col };
  };
  const report = (index, rule, message) => violations.push({ rule, message, ...pos(index) });

  const checkValue = (prop, value, valueStart) => {
    const v = value.replace(/--[\w-]+/g, (m) => ' '.repeat(m.length)).replace(/!important/gi, (m) => ' '.repeat(m.length));
    for (const m of v.matchAll(HEX)) report(valueStart + m.index, 'hardcoded-colour', `Hard-coded colour "${m[0]}" in "${prop}". Use a colour role or token custom property (var(--bg), var(--text), var(--color-...)).`);
    for (const m of v.matchAll(COLOUR_FN)) report(valueStart + m.index, 'hardcoded-colour', `Colour function "${m[0]}...)" in "${prop}". Use a colour role or token custom property.`);
    if (COLOUR_PROPERTY.test(prop)) {
      for (const m of v.matchAll(/[A-Za-z][A-Za-z-]*/g)) {
        if (NAMED_COLOURS.has(m[0].toLowerCase())) report(valueStart + m.index, 'hardcoded-colour', `Named colour "${m[0]}" in "${prop}". Use a colour role or token custom property.`);
      }
    }
    for (const m of v.matchAll(LENGTH)) {
      const n = Number(m[1]);
      if (n === 0) continue;
      if (n === 100 && VIEWPORT_FULL.test(m[2])) continue;
      report(valueStart + m.index, 'hardcoded-length', `Hard-coded length "${m[0]}" in "${prop}". Use a space, size, layout, border or radius token (var(--space-4)).`);
    }
    for (const m of v.matchAll(DURATION)) {
      if (Number(m[1]) === 0) continue;
      report(valueStart + m.index, 'hardcoded-duration', `Hard-coded duration "${m[0]}" in "${prop}". Use a motion duration token (var(--motion-dur-view)).`);
    }
    for (const m of v.matchAll(EASING_FN)) report(valueStart + m.index, 'hardcoded-easing', `Hard-coded easing curve in "${prop}". Use a motion ease token (var(--motion-ease-fade)).`);
  };

  const checkMediaPrelude = (prelude, start) => {
    for (const m of prelude.matchAll(new RegExp(String.raw`(?<![\w.#-])(${NUM})(px|em|rem)(?![\w-])`, 'gi'))) {
      const n = Number(m[1]);
      const unit = m[2].toLowerCase();
      const ok = unit === 'px' && [...breakpoints].some((b) => Math.abs(n - b) < 1e-9 || Math.abs(n - (b - 0.02)) < 1e-9 || Math.abs(n - (b + 0.02)) < 1e-9);
      if (n === 0 && unit === 'px') continue;
      if (!ok) report(start + m.index, 'media-breakpoint', `Media query width "${m[0]}" is not a breakpoint.* token value (${[...breakpoints].join(', ')} px, or that value -/+ 0.02).`);
    }
  };

  const stack = [];
  let s = 0;
  const inFontFace = () => stack.some((x) => x === '@font-face' || x === '@property');
  const handleDecl = (a, b) => {
    const raw = masked.slice(a, b);
    if (!raw.trim() || raw.trim().startsWith('@') || inFontFace()) return;
    const colon = raw.indexOf(':');
    if (colon < 0) return;
    const prop = raw.slice(0, colon).trim().toLowerCase();
    if (!/^(--)?[\w-]+$/.test(prop)) return; // not a declaration (e.g. a selector fragment)
    checkValue(prop, raw.slice(colon + 1), a + colon + 1);
  };
  for (let i = 0; i < masked.length; i++) {
    const c = masked[i];
    if (c === '{') {
      const prelude = masked.slice(s, i);
      const at = /^\s*(@[\w-]+)/.exec(prelude);
      if (at && at[1].toLowerCase() === '@media') checkMediaPrelude(prelude, s);
      stack.push(at ? at[1].toLowerCase() : 'rule');
      s = i + 1;
    } else if (c === ';') {
      handleDecl(s, i);
      s = i + 1;
    } else if (c === '}') {
      handleDecl(s, i);
      stack.pop();
      s = i + 1;
    }
  }
  return violations;
}

export const RULE_PREFIX = 'ub-tokens';
const messageOf = (v) => ({ ruleId: `${RULE_PREFIX}/${v.rule}`, severity: 2, message: v.message, line: v.line, column: v.column });

const pending = new Map();
const plugin = {
  meta: { name: 'ub-tokens', version: '1.0.0' },
  processors: {
    // *.css is not JavaScript, so ESLint gets an empty virtual module and the violations are added after linting.
    css: {
      meta: { name: 'ub-tokens/css', version: '1.0.0' },
      supportsAutofix: false,
      preprocess(text, filename) {
        pending.set(filename, scanCss(text).map(messageOf));
        return [{ text: '', filename: 'style.js' }];
      },
      postprocess(messages, filename) {
        const mine = pending.get(filename) ?? [];
        pending.delete(filename);
        return [...messages.flat(), ...mine];
      },
    },
  },
  rules: {
    // *.astro: checks the text of every <style> element.
    'no-hardcoded-values': {
      meta: { type: 'problem', schema: [], messages: { v: '{{ message }}' }, docs: { description: 'Disallow hard-coded colours, lengths and durations in <style> blocks' } },
      create(context) {
        return {
          JSXElement(node) {
            const name = node.openingElement?.name;
            if (name?.type !== 'JSXIdentifier' || name.name !== 'style') return;
            for (const child of node.children ?? []) {
              if ((child.type !== 'AstroRawText' && child.type !== 'JSXText') || !child.loc) continue;
              const raw = child.value ?? '';
              for (const v of scanCss(raw, { baseLine: child.loc.start.line, baseColumn: child.loc.start.column + 1 })) {
                context.report({ loc: { line: v.line, column: v.column - 1 }, messageId: 'v', data: { message: `${v.message} [${v.rule}]` } });
              }
            }
          },
        };
      },
    },
  },
};
export { plugin };

// TEMPORARY exemption (S2-003): the S2-001 scaffold layout holds a skip-link style block with literal colours and
// lengths. S2-003 does not own src/layouts/. S2-010 replaces that layout and MUST delete this entry; the unit test
// pins the list so it cannot grow unnoticed.
export const SCAFFOLD_EXEMPT = ['src/layouts/Base.astro'];

export default [
  {
    files: ['src/**/*.css'],
    ignores: ['src/styles/tokens.css', 'src/styles/fonts.css'],
    plugins: { 'ub-tokens': plugin },
    processor: 'ub-tokens/css',
  },
  {
    files: ['src/**/*.astro'],
    ignores: SCAFFOLD_EXEMPT,
    plugins: { 'ub-tokens': plugin },
    rules: { 'ub-tokens/no-hardcoded-values': 'error' },
  },
];
