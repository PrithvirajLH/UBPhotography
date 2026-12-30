// check-tokens.mjs — validator for design/design-system/tokens.json (S1-007). Node >= 20, built-ins only.
//
//   node design/design-system/tools/check-tokens.mjs           check everything (exit 1 on any failure)
//   node design/design-system/tools/check-tokens.mjs --write   regenerate the generated blocks in tokens.md, then check
//   node design/design-system/tools/check-tokens.mjs --md      print the contrast table (markdown) to stdout
//
// Checks:
//  1. tokens.json parses; every {reference} resolves.
//  2. Every token path appears in tokens.md (the generated inventory block) and the generated blocks are up to date.
//  3. Motion group is verbatim: every table row of design/motion/motion-tokens.md §1-§3 at commit MOTION_COMMIT is carried by
//     tokens whose $extensions.ub.specKey / spec equal the row's first and value cells exactly; quoted rule values are
//     substrings of the cited file at MOTION_COMMIT. Baseline: 5828b4a = motion-spec-v4.1 / portfolio-motion-v3.1, S2-027 approved
//     (REV-S2-027-01; S2-026 ui-portfolio-v1.1, PD-022 / PD-023); was 1e56ddc (portfolio-motion-v3, S2-023, REV-S2-023-01) in
//     ds-v1.4 (S2-024), a6ae2b2 (motion-spec-v4, S2-018, REV-S2-018-02) in ds-v1.2-v1.3 and bff462f (motion-spec-v2) until
//     ds-v1.2 (S2-020, PD-012).
//  4. Breakpoints include 320, 360, 375, 390, 414, 768, 1024, 1440, 1920.
//  5. Fonts: <= 2 families; woff2 total <= 80,000 B; exactly one preload <= 30,000 B (ADR-0014).
//  6. Palettes <= 3; theme enums and upcast map are consistent.
//  7. Contrast (WCAG 2.2 relative luminance, alpha composited in encoded sRGB like the browser) for every text/surface pair,
//     every UI boundary and the focus ring, across 2 palettes x 3 surfaces x 2 accents + fixed component surfaces.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..', '..');
const DS = join(repo, 'design', 'design-system');
const MOTION_COMMIT = '5828b4a';
const args = new Set(process.argv.slice(2));
let failures = 0;
const fail = (m) => { failures++; console.log('FAIL ' + m); };
const ok = (m) => console.log('ok   ' + m);

// ---------- 1. parse + flatten + references
const tokens = JSON.parse(readFileSync(join(DS, 'tokens.json'), 'utf8'));
ok('tokens.json parses as JSON');
const flat = new Map(); // path -> token
const walk = (node, path) => {
  if (node && typeof node === 'object' && '$value' in node) { flat.set(path.join('.'), node); return; }
  if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && k !== 'meta') walk(v, [...path, k]);
};
walk(tokens, []);
const resolve = (v, seen = new Set()) => {
  if (typeof v !== 'string') return v;
  const m = v.match(/^\{([^}*]+)\}$/);
  if (!m) return v;
  if (seen.has(m[1])) throw new Error('reference cycle ' + m[1]);
  const tk = flat.get(m[1]);
  if (!tk) throw new Error('unresolved reference ' + v);
  return resolve(tk.$value, new Set([...seen, m[1]]));
};
let refBad = 0;
for (const [p, tk] of flat) {
  const vals = typeof tk.$value === 'string' ? [tk.$value] : [];
  for (const v of vals) if (/^\{[^}*]+\}$/.test(v)) { try { resolve(v); } catch (e) { refBad++; fail(`${p}: ${e.message}`); } }
  if (!tk.$description) fail(`${p}: missing $description`);
}
if (!refBad) ok(`${flat.size} tokens; every {reference} resolves; every token has a $description`);
const val = (p) => { const tk = flat.get(p); if (!tk) throw new Error('missing token ' + p); return resolve(tk.$value); };

// ---------- colour maths
const parseColor = (s) => {
  s = s.trim();
  if (s.startsWith('#')) { const n = parseInt(s.slice(1), 16); return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 }; }
  const m = s.match(/rgba?\(([^)]+)\)/); if (!m) throw new Error('bad colour ' + s);
  const [r, g, b, a = '1'] = m[1].split(',').map((x) => x.trim());
  return { r: +r, g: +g, b: +b, a: +a };
};
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();
const C = (p) => parseColor(val(p));

// ---------- 7. contrast pairs
const NEED = { text: 4.5, large: 3, ui: 3, focus: 3, decorative: 0 };
const rows = []; // {group, use, fg, bg, kind}
const add = (group, use, fg, bg, kind) => {
  const bgc = typeof bg === 'string' ? C(bg) : bg; const fgc0 = typeof fg === 'string' ? C(fg) : fg;
  const fgc = fgc0.a < 1 ? over(fgc0, bgc) : fgc0;
  rows.push({ group, use, fg: hex(fgc), bg: hex(bgc), r: ratio(fgc, bgc), kind, fgName: typeof fg === 'string' ? fg : 'composite', bgName: typeof bg === 'string' ? bg : 'composite' });
};
const palettes = Object.keys(tokens.palette);
const accents = Object.keys(tokens.accent);
for (const pal of palettes) {
  for (const surf of ['surface.wall', 'surface.smoke', 'surface.ink']) {
    const P = `palette.${pal}.${surf}`; const g = `${pal} / ${surf}`;
    const tone = val(`${P}.tone`);
    add(g, 'Body and heading text', `${P}.text`, `${P}.bg`, 'text');
    add(g, 'Secondary text (labels, meta, credits, hints)', `${P}.muted`, `${P}.bg`, 'text');
    add(g, 'Error text', `${P}.error`, `${P}.bg`, 'text');
    add(g, 'PLACEHOLDER label text and its 1 px border', `${P}.placeholder`, `${P}.bg`, 'text');
    add(g, 'Focus ring (3 px, on a 2 px surface-colour offset gap)', `${P}.focus`, `${P}.bg`, 'focus');
    add(g, 'UI boundary (input border, line-button border, channel-row border)', `${P}.line`, `${P}.bg`, 'ui');
    add(g, 'Error border', `${P}.errorBorder`, `${P}.bg`, 'ui');
    add(g, 'Input field (white fill) boundary vs surface: carried by the input border', 'component.input.border', `${P}.bg`, 'ui');
    add(g, 'Line-button text on hover tint (pointer only)', `${P}.text`, over(C(tone === 'ink' ? 'color.hover.tint.ink' : 'color.hover.tint'), C(`${P}.bg`)), 'text');
    add(g, 'Decorative hairline (never a control boundary)', `${P}.rule`, `${P}.bg`, 'decorative');
    add(g, 'Paper mat vs surface (graphic; the print edge is carried by E1/print.rest)', 'color.paper', `${P}.bg`, 'decorative');
    for (const ac of accents) {
      const A = `accent.${ac}.${tone}`;
      add(g, `[${ac}] Accent text (links, room numbers, "No.", active chip)`, `${A}.text`, `${P}.bg`, 'text');
      add(g, `[${ac}] Active chip underline (2 px) / accent rule vs surface`, `${A}.text`, `${P}.bg`, 'ui');
      add(g, `[${ac}] Button label on fill`, `${A}.onFill`, `${A}.fill`, 'text');
      add(g, `[${ac}] Button label on fill, hover`, `${A}.onFill`, `${A}.fillHover`, 'text');
      add(g, `[${ac}] Button label on fill, active`, `${A}.onFill`, `${A}.fillActive`, 'text');
      add(g, `[${ac}] Fill boundary vs surface (button, primary channel row)`, `${A}.fill`, `${P}.bg`, 'ui');
      add(g, `[${ac}] Fill boundary vs surface, hover`, `${A}.fillHover`, `${P}.bg`, 'ui');
      add(g, `[${ac}] Fill boundary vs surface, active`, `${A}.fillActive`, `${P}.bg`, 'ui');
    }
    if (tone === 'ink') add(g, 'Disabled control text on disabled fill (exempt; kept >= 4.5)', 'color.disabled.text.ink', 'color.disabled.fill.ink', 'text');
    else add(g, 'Disabled control text on disabled fill (exempt; kept >= 4.5)', 'color.disabled.text', 'color.disabled.fill', 'text');
    // grain subtle worst case: darkest (black) noise pixel on light surfaces, lightest (white) on ink
    const ga = val('theme.grain.subtle.alpha');
    const grained = over({ ...(tone === 'ink' ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 }), a: ga }, C(`${P}.bg`));
    add(g, `grain subtle worst pixel: secondary text`, `${P}.muted`, grained, 'text');
    add(g, `grain subtle worst pixel: focus ring`, `${P}.focus`, grained, 'focus');
    for (const ac of accents) add(g, `grain subtle worst pixel: [${ac}] accent text`, `accent.${ac}.${tone}.text`, grained, 'text');
  }
}
// fixed component surfaces (palette-independent)
let g = 'Contact sheet and menu (paper)';
add(g, 'Sheet title (display serif) and menu links', 'color.ink', 'component.sheet.bg', 'text');
add(g, 'Secondary text (channel detail, notes, region)', 'color.ink.muted', 'component.sheet.bg', 'text');
add(g, 'Channel name on wall-tone row', 'color.ink', 'component.sheet.row', 'text');
add(g, 'Channel detail on wall-tone row', 'color.ink.muted', 'component.sheet.row', 'text');
add(g, 'Focus ring vs paper', 'color.ink', 'component.sheet.bg', 'focus');
add(g, 'Focus ring vs wall-tone row (ring drawn inside the sheet gutter)', 'color.ink', 'component.sheet.row', 'focus');
add(g, 'PLACEHOLDER label on paper', 'color.placeholder.light', 'component.sheet.bg', 'text');
add(g, 'PLACEHOLDER label on wall-tone row', 'color.placeholder.light', 'component.sheet.row', 'text');
add(g, 'Channel row vs sheet (row identified by its text; decorative)', 'component.sheet.row', 'component.sheet.bg', 'decorative');
add(g, 'Menu hairline (decorative)', 'color.rule', 'component.menu.bg', 'decorative');
for (const ac of accents) {
  add(g, `[${ac}] Primary channel (WhatsApp) row vs paper`, `accent.${ac}.light.fill`, 'component.sheet.bg', 'ui');
  add(g, `[${ac}] Primary channel name and detail on fill`, `accent.${ac}.light.onFill`, `accent.${ac}.light.fill`, 'text');
  add(g, `[${ac}] Accent text on paper`, `accent.${ac}.light.text`, 'component.sheet.bg', 'text');
}
g = 'Viewer (ink)';
add(g, 'Caption text', 'component.viewer.text', 'component.viewer.bg', 'text');
add(g, 'Counter and credit', 'component.viewer.muted', 'component.viewer.bg', 'text');
add(g, 'Control icons and Play/Pause label', 'component.viewer.text', 'component.viewer.bg', 'ui');
add(g, 'Focus ring', 'color.night.text', 'component.viewer.bg', 'focus');
add(g, 'PLACEHOLDER label', 'color.placeholder.ink', 'component.viewer.bg', 'text');
g = 'Inputs (all surfaces)';
add(g, 'Input text on white', 'component.input.text', 'component.input.bg', 'text');
add(g, 'Hint/placeholder-free empty field: label sits outside; input border vs white', 'component.input.border', 'component.input.bg', 'ui');
add(g, 'Error border vs white fill (light surfaces)', 'color.error.light', 'component.input.bg', 'ui');
add(g, 'Focus ring (ink) vs white fill', 'color.ink', 'component.input.bg', 'focus');
add(g, 'Checkbox tick (ink) on white', 'color.ink', 'component.input.bg', 'ui');
add(g, 'Input fill (white) vs surface.ink: the field boundary on the night band', 'component.input.bg', 'color.ink', 'ui');
add(g, 'Focus ring (light) vs surface.ink around a field', 'color.night.text', 'color.ink', 'focus');
add(g, 'Error border vs white fill on surface.ink (supplementary: the error is carried by "!" + text, and the field edge stays 17.19:1)', 'color.error.ink.border', 'component.input.bg', 'decorative');
g = 'Shell';
add(g, 'Skip link text', 'component.skip.text', 'component.skip.bg', 'text');
add(g, 'Skip link focus ring (ink) on wall', 'color.ink', 'color.wall', 'focus');
add(g, 'Demo PLACEHOLDER banner text', 'component.banner.text', 'component.banner.bg', 'text');
add(g, 'Film Play pill label (paper) on ink pill', 'color.paper', 'color.ink', 'text');
add(g, 'Film Play pill (ink) vs poster: pill is opaque; boundary vs wall-side mat', 'color.ink', 'color.paper', 'ui');
g = 'Channel-row icon boxes (ds-v1.1, DEF-S1-007-03)';
add(g, 'Icon glyph (ink) in its paper box, sheet and light bands', 'color.ink', 'component.row.iconBg', 'ui');
add(g, 'Icon glyph (night text) in its raised-ink box, contact band on ink', 'color.night.text', 'component.row.iconBg.ink', 'ui');
add(g, 'Raised-ink icon box vs surface.ink (decorative; the row text identifies the channel)', 'component.row.iconBg.ink', 'color.ink', 'decorative');
for (const ac of accents) add(g, `[${ac}] Icon glyph (white) in the primary-row box (white 16 % over the light fill)`, 'color.white', over(parseColor(val('component.row.iconBg.primary')), C(`accent.${ac}.light.fill`)), 'ui');
g = 'Matted print edges (graphic, from signature-spec §1.2; not SC 1.4.11 components)';
const E1a = val('motion.easel.alpha.shadow');
add(g, 'Mat vs wall, no shadow (DEF-S1-002-01 baseline)', 'color.paper', 'color.wall', 'decorative');
add(g, 'Mat vs E1 band on wall (d 0-2 px, alpha 0.20)', 'color.paper', over({ r: 0, g: 0, b: 0, a: E1a }, C('color.wall')), 'decorative');
add(g, 'Mat vs E1 band on smoke', 'color.paper', over({ r: 0, g: 0, b: 0, a: E1a }, C('color.smoke')), 'decorative');
add(g, 'Mat vs E1 band on stone wall', 'color.paper', over({ r: 0, g: 0, b: 0, a: E1a }, C('color.stone.wall')), 'decorative');
add(g, 'Mat vs E3 / print hairline (alpha 0.10, drawn 1 px outside the lamp-side edge over the wall)', 'color.paper', over({ r: 0, g: 0, b: 0, a: 0.1 }, C('color.wall')), 'decorative');
add(g, 'Mat vs print hairline over smoke', 'color.paper', over({ r: 0, g: 0, b: 0, a: 0.1 }, C('color.smoke')), 'decorative');
add(g, 'Mat vs surface.ink', 'color.paper', 'color.ink', 'decorative');

const failsC = rows.filter((r) => r.r + 1e-9 < NEED[r.kind]);
const contrastMd = () => {
  const out = [];
  out.push(`Generated by \`node design/design-system/tools/check-tokens.mjs --write\` from tokens.json (WCAG 2.2 relative luminance; alpha composited in encoded sRGB). **${rows.length} pairs, ${failsC.length} failures.** "text" needs 4.5:1 (all text is treated as small text, so large display text is checked at the stricter 4.5:1), "ui" and "focus" need 3:1, "decorative" has no requirement and is listed for completeness.`);
  let cur = '';
  for (const r of rows) {
    if (r.group !== cur) { cur = r.group; out.push('', `#### ${cur}`, '', '| Use | Foreground | Background | Ratio | Needs | Result |', '|---|---|---|---|---|---|'); }
    const need = NEED[r.kind];
    const res = r.kind === 'decorative' ? 'listed (decorative)' : r.r + 1e-9 >= need ? 'pass' : '**FAIL**';
    out.push(`| ${r.use} | \`${r.fg}\` ${r.fgName === 'composite' ? '' : '(' + r.fgName + ')'} | \`${r.bg}\` ${r.bgName === 'composite' ? '(composite)' : '(' + r.bgName + ')'} | ${r.r.toFixed(2)}:1 | ${need ? need + ':1 (' + r.kind + ')' : '—'} | ${res} |`);
  }
  return out.join('\n');
};

// ---------- inventory block
const short = (v) => { const s = typeof v === 'string' ? v : JSON.stringify(v); return s.length > 90 ? s.slice(0, 87) + '…' : s; };
const esc = (s) => String(s).replace(/\|/g, '\\|');
const inventoryMd = () => {
  const out = [`Generated from tokens.json (${flat.size} tokens). Every token path is listed with its type, value and purpose. Long values are truncated here; tokens.json is authoritative.`];
  let grp = '';
  for (const [p, tk] of flat) {
    const top = p.split('.')[0];
    if (top !== grp) { grp = top; out.push('', `#### ${grp}`, '', '| Token | Type | Value | Purpose |', '|---|---|---|---|'); }
    out.push(`| \`${esc(p)}\` | ${tk.$type} | \`${esc(short(tk.$value))}\` | ${esc(tk.$description)} |`);
  }
  return out.join('\n');
};

// ---------- 2. tokens.md blocks
const mdPath = join(DS, 'tokens.md');
let md = readFileSync(mdPath, 'utf8');
const block = (name, body) => `<!-- BEGIN:${name} -->\n${body}\n<!-- END:${name} -->`;
const setBlock = (src, name, body) => src.replace(new RegExp(`<!-- BEGIN:${name} -->[\\s\\S]*?<!-- END:${name} -->`), block(name, body));
const blocks = { inventory: inventoryMd(), contrast: contrastMd() };
if (args.has('--write')) { for (const [n, b] of Object.entries(blocks)) md = setBlock(md, n, b); writeFileSync(mdPath, md); ok('tokens.md generated blocks rewritten'); }
for (const [n, b] of Object.entries(blocks)) {
  if (!md.includes(`<!-- BEGIN:${n} -->`)) fail(`tokens.md has no ${n} block`);
  else if (!md.includes(block(n, b))) fail(`tokens.md ${n} block is stale (run with --write)`);
  else ok(`tokens.md ${n} block is up to date`);
}
const undocumented = [...flat.keys()].filter((p) => !md.includes('`' + p + '`'));
undocumented.length ? fail(`${undocumented.length} tokens not documented in tokens.md: ${undocumented.slice(0, 5).join(', ')}`) : ok(`all ${flat.size} token paths documented in tokens.md`);

// ---------- 3. motion verbatim
const gitShow = (file) => { try { return execFileSync('git', ['-C', repo, 'show', `${MOTION_COMMIT}:${file}`], { encoding: 'utf8' }); } catch { return null; } };
const mtMd = gitShow('design/motion/motion-tokens.md');
if (!mtMd) fail(`cannot read design/motion/motion-tokens.md at ${MOTION_COMMIT} (git required)`);
else {
  let sec = ''; const specRows = [];
  for (const l of mtMd.split(/\r?\n/)) {
    const h = l.match(/^## (\d)\./); if (h) sec = h[1];
    if (!['1', '2', '3'].includes(sec) || !/^\|/.test(l) || /^\|[-| ]+\|$/.test(l)) continue;
    const cells = l.split('|').slice(1, -1).map((s) => s.trim()); if (cells[0] === 'Token') continue;
    specRows.push({ sec, key: cells[0], cell: cells[1] });
  }
  const motion = tokens.motion; let bad = 0;
  for (const r of specRows) {
    const carriers = Object.entries(motion).filter(([, tk]) => tk.$extensions?.ub?.specKey === r.key);
    if (!carriers.length) { bad++; fail(`motion row ${r.key} (§${r.sec}) has no token`); continue; }
    for (const [n, tk] of carriers) if (tk.$extensions.ub.spec !== r.cell) { bad++; fail(`motion ${n}: spec "${tk.$extensions.ub.spec}" != "${r.cell}"`); }
  }
  for (const [n, tk] of Object.entries(motion)) {
    const ub = tk.$extensions?.ub || {};
    if (ub.specKey && !specRows.some((r) => r.key === ub.specKey)) { bad++; fail(`motion ${n}: specKey not in source`); }
    if (ub.quote) { const src = gitShow(ub.sourceFile); if (!src || !src.includes(ub.quote)) { bad++; fail(`motion ${n}: quote not found in ${ub.sourceFile}@${MOTION_COMMIT}`); } }
    if (!ub.specKey && !ub.quote) { bad++; fail(`motion ${n}: no source`); }
  }
  let same = true; try { execFileSync('git', ['-C', repo, 'diff', '--quiet', MOTION_COMMIT, '--', 'design/motion/'], { stdio: 'ignore' }); } catch { same = false; }
  if (!bad) ok(`motion: ${specRows.length} table rows of motion-tokens.md@${MOTION_COMMIT} carried verbatim by ${Object.values(motion).filter((t) => t.$extensions?.ub?.specKey).length} tokens; ${Object.values(motion).filter((t) => t.$extensions?.ub?.quote).length} rule values quoted from the ${MOTION_COMMIT} files`);
  same ? ok(`design/motion/ working copy equals ${MOTION_COMMIT}`) : fail(`design/motion/ differs from ${MOTION_COMMIT}`);
}

// ---------- 4. breakpoints
const bps = Object.keys(tokens.breakpoint).map((k) => parseInt(val(`breakpoint.${k}`), 10));
const need = [320, 360, 375, 390, 414, 768, 1024, 1440, 1920];
const missing = need.filter((b) => !bps.includes(b));
missing.length ? fail('breakpoints missing ' + missing) : ok('breakpoints cover ' + need.join(', '));

// ---------- 5. fonts
const fams = Object.keys(tokens.font).filter((k) => k.startsWith('family.'));
const files = Object.keys(tokens.font).filter((k) => k.startsWith('file.')).map((k) => tokens.font[k].$extensions.ub);
const total = files.reduce((s, f) => s + f.bytes, 0); const pre = files.filter((f) => f.preload);
fams.length <= 2 ? ok(`font families: ${fams.length} (<= 2)`) : fail('more than 2 font families');
total <= 80000 && total === val('font.budget.totalBytes') ? ok(`woff2 total ${total} B (${(total / 1024).toFixed(1)} KiB) <= 80,000 B`) : fail(`woff2 total ${total}`);
pre.length === 1 && pre[0].bytes <= 30000 && pre[0].bytes === val('font.budget.preloadBytes') ? ok(`one preload, ${pre[0].bytes} B <= 30,000 B`) : fail('preload rule');

// ---------- 6. theme
const palOpts = val('theme.palette.options'); const accOpts = val('theme.accent.options'); const surfOpts = val('theme.surface.options');
palOpts.length <= 3 && palOpts.every((p) => tokens.palette[p]) && palettes.length === palOpts.length ? ok(`palettes ${palOpts.join(', ')} (<= 3) defined`) : fail('palette enum mismatch');
accOpts.every((a) => tokens.accent[a]) ? ok(`accents ${accOpts.join(', ')} defined`) : fail('accent enum mismatch');
const up = val('theme.surface.upcast');
Object.values(up).every((v) => surfOpts.includes(v)) && ['surface.ink', 'surface.paper', 'surface.smoke'].every((k) => k in up) ? ok('surface upcast covers every provisional value and targets final values') : fail('surface upcast map');
palettes.every((p) => surfOpts.every((s) => tokens.palette[p][s])) ? ok('every palette defines every final surface') : fail('palette surfaces incomplete');

// ---------- contrast result
failsC.length ? failsC.forEach((r) => fail(`contrast ${r.group}: ${r.use} ${r.fg} on ${r.bg} = ${r.r.toFixed(2)} < ${NEED[r.kind]}`)) : ok(`contrast: ${rows.length} pairs, ${rows.filter((r) => r.kind !== 'decorative').length} with a requirement, 0 failures`);
if (args.has('--md')) console.log('\n' + contrastMd());
console.log(failures ? `\n${failures} failure(s)` : '\nall checks passed');
process.exitCode = failures ? 1 : 0;
