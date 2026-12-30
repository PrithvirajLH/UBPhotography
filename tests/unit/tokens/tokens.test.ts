import { describe, it, expect, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as build from '../../../scripts/build-tokens.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any -- the pipeline is untyped plain ESM; results are asserted structurally */
const B = build as any;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const TOKENS_JSON = join(ROOT, 'design/design-system/tokens.json');
const tree = () => JSON.parse(readFileSync(TOKENS_JSON, 'utf8'));
const sha = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');

vi.setConfig({ testTimeout: 30000 });

// An independent walk of tokens.json: the test must not share code with the generator it checks.
type Leaf = { id: string; path: string[]; type: string; value: unknown; token: any };
function leavesOf(t: any): Leaf[] {
  const out: Leaf[] = [];
  const walk = (n: any, path: string[]) => {
    if (n && typeof n === 'object' && '$value' in n) {
      out.push({ id: path.join('.'), path, type: n.$type, value: n.$value, token: n });
      return;
    }
    for (const [k, v] of Object.entries(n)) if (!k.startsWith('$') && !(path.length === 0 && k === 'meta')) walk(v, [...path, k]);
  };
  walk(t, []);
  return out;
}
const tok = (t: any, id: string) => leavesOf(t).find((l) => l.id === id)!.token;
const decl = (css: string, name: string) => {
  const m = new RegExp(`(?:^|[\\s{;])${name.replace(/[-]/g, '\\-')}:\\s*([^;]+);`).exec(css);
  return m ? m[1] : undefined;
};
const dashed = (path: string[]) => `--${path.join('.').replace(/\./g, '-')}`;

describe('tokens.css generation (S2-003 AC1, AC6)', () => {
  const t = tree();
  const gen = B.buildTokensCss(t);

  it('cites the approved token version and wraps everything in the tokens layer', () => {
    expect(t.meta.version).toBe('ds-v1.4');
    expect(gen.css).toContain('(ds-v1.4)');
    expect(gen.css).toMatch(/^\/\* GENERATED[^\n]*\n@layer tokens \{/);
  });

  it('is byte-identical on two runs, and equals the committed file', () => {
    const again = B.buildTokensCss(tree());
    expect(again.css).toBe(gen.css);
    expect(readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8')).toBe(gen.css);
    expect(/\d{4}-\d{2}-\d{2}T|[A-Z]:\\|\/Users\//.test(gen.css)).toBe(false); // no timestamp or absolute path
  });

  it('writes the same bytes from two full runs into fresh directories (CLI path)', () => {
    const outs = [0, 1].map(() => {
      const dir = mkdtempSync(join(tmpdir(), 'ub-tokens-'));
      const paths = { ...B.PATHS, fontDest: join(dir, 'fonts'), tokensCss: join(dir, 'tokens.css'), fontsCss: join(dir, 'fonts.css'), fontsJson: join(dir, 'fonts.json') };
      const r = B.run({ paths, log: () => undefined });
      expect(r.ok).toBe(true);
      return ['tokens.css', 'fonts.css', 'fonts.json'].map((f) => readFileSync(join(dir, f), 'utf8'));
    });
    expect(outs[1]).toEqual(outs[0]);
    expect(outs[0]![0]).toBe(gen.css);
  });

  it('--check passes on the committed files', () => {
    expect(B.run({ check: true, log: () => undefined }).ok).toBe(true);
  });

  it('emits every leaf of tokens.json (or lists it as JS-only), with the value tokens.json holds', () => {
    const emitted = new Set(gen.emitted.map((e: any) => e.leaf));
    const jsOnly = new Set(gen.jsOnly);
    const problems: string[] = [];
    let checked = 0;
    const need = (name: string, expected: string, id: string) => {
      checked++;
      const got = decl(gen.css, name);
      if (got !== expected) problems.push(`${id}: ${name} expected "${expected}" got "${got}"`);
    };
    const resolveRef = (v: unknown): string => {
      if (typeof v !== 'string') return String(v);
      return v.replace(/\{([^{}]+)\}/g, (_, r) => resolveRef(leavesOf(t).find((l) => l.id === r)!.value));
    };
    const all = leavesOf(t);
    for (const l of all) {
      const g = l.path[0];
      if (g === 'palette' || g === 'accent') continue; // bound to role variables, checked below
      if (g === 'motion') {
        const cv = l.token.$extensions.ub.cssVar;
        if (cv === null) {
          if (!jsOnly.has(l.id)) problems.push(`${l.id}: cssVar null but not reported JS-only`);
          continue;
        }
        if (l.type === 'cubicBezier') need(cv, `cubic-bezier(${(l.value as number[]).join(', ')})`, l.id);
        else if (l.value && typeof l.value === 'object') for (const [k, v] of Object.entries(l.value as object)) need(`${cv}-${k}`, String(v), l.id);
        else need(cv, resolveRef(l.value), l.id);
        continue;
      }
      if (l.type === 'enum' || l.type === 'map') {
        if (!jsOnly.has(l.id)) problems.push(`${l.id}: ${l.type} not reported JS-only`);
        continue;
      }
      if (l.type === 'reference') {
        if (!jsOnly.has(l.id)) problems.push(`${l.id}: reference not reported JS-only`);
        continue;
      }
      const name = dashed(l.path);
      if (l.type === 'typography') {
        const v = l.value as Record<string, unknown>;
        const sfx: Record<string, string> = { fontFamily: 'family', fontStyle: 'style', fontSize: 'size', lineHeight: 'lh', fontWeight: 'weight', letterSpacing: 'ls', textTransform: 'transform' };
        for (const [k, x] of Object.entries(v)) {
          const expected = k === 'fontFamily' ? (x === '{font.family.display}' ? 'var(--font-stack-display)' : 'var(--font-stack-text)') : resolveRef(x);
          need(`${name}-${sfx[k]}`, expected, l.id);
        }
        for (const [bp, r] of Object.entries<any>(l.token.$extensions?.ub?.responsive ?? {})) {
          for (const [k, x] of Object.entries<any>(r)) {
            const pn = `${name}-${sfx[k]}${/^\d+$/.test(bp) ? '' : `-${bp}`}`;
            checked++;
            if (/^\d+$/.test(bp)) {
              const block = new RegExp(`@media \\(min-width: ${bp}px\\) \\{\\s*:root \\{([^}]*)\\}`).exec(gen.css);
              if (!block || !new RegExp(`${pn}: ${String(x).replace(/\./g, '\\.')};`).test(block[1]!)) problems.push(`${l.id}: ${pn} missing from the ${bp}px media block`);
            } else need(pn, String(x), l.id);
          }
        }
        continue;
      }
      if (l.value && typeof l.value === 'object' && !Array.isArray(l.value)) {
        const walk = (o: any, keys: string[]) => {
          for (const [k, v] of Object.entries(o)) {
            if (v && typeof v === 'object') walk(v, [...keys, k]);
            else {
              need(`${name}-${[...keys, k].join('-')}`, resolveRef(v), `${l.id}.${[...keys, k].join('.')}`);
              if (!emitted.has(`${l.id}.${[...keys, k].join('.')}`)) problems.push(`${l.id}: leaf ${[...keys, k].join('.')} not in the emitted manifest`);
            }
          }
        };
        walk(l.value, []);
        continue;
      }
      need(name, resolveRef(l.value), l.id);
    }
    // palette.<p>.<surface>.<role> and accent.<a>.<tone>.<role>: every leaf is emitted in the matching block.
    const rolesOf = (id: string) => {
      const m = /^palette\.(.+?)\.surface\.(\w+)\.(\w+)$/.exec(id);
      return m ? { kind: 'palette', pal: m[1], surf: m[2], role: m[3] } : null;
    };
    const roleVar: Record<string, string> = { errorBorder: '--error-border', tone: '--tone', fill: '--accent-fill', fillHover: '--accent-fill-hover', fillActive: '--accent-fill-active', onFill: '--on-accent', text: '--accent-text' };
    for (const l of all.filter((x) => x.path[0] === 'palette')) {
      const r = rolesOf(l.id)!;
      const prop = r.role === 'errorBorder' ? '--error-border' : `--${r.role}`;
      const block = new RegExp(`html\\[data-palette="${r.pal!.replace('.', '\\.')}"\\] \\[data-surface="${r.surf}"\\][^{]*\\{([^}]*)\\}`).exec(gen.css);
      checked++;
      if (!block || !new RegExp(`${prop}: ${resolveRef(l.value).replace(/[()#.]/g, '\\$&')};`).test(block[1]!)) problems.push(`${l.id}: ${prop} missing from its surface block`);
    }
    for (const l of all.filter((x) => x.path[0] === 'accent')) {
      const [, acc, tone, role] = l.path as [string, string, string, string];
      const surf = tone === 'ink' ? 'ink' : 'wall';
      const block = new RegExp(`html\\[data-accent="${acc}"\\] \\[data-surface="${surf}"\\][^{]*\\{([^}]*)\\}`).exec(gen.css);
      checked++;
      if (!block || !new RegExp(`${roleVar[role]}: ${resolveRef(l.value).replace(/[()#.]/g, '\\$&')};`).test(block[1]!)) problems.push(`${l.id}: ${roleVar[role]} missing from its accent block`);
    }
    expect(problems).toEqual([]);
    expect(checked).toBeGreaterThan(400);
    expect(all.length).toBe(360);
  });

  it('JS-only tokens are exactly the motion cssVar:null tokens, the theme enums/maps and the wildcard reference', () => {
    const expected = leavesOf(t)
      .filter((l) => (l.path[0] === 'motion' && l.token.$extensions.ub.cssVar === null) || l.type === 'enum' || l.type === 'map')
      .map((l) => l.id)
      .sort();
    expect([...gen.jsOnly].sort()).toEqual(expected);
  });

  it('elevation.easel.chamfer: one custom property per leaf (17 leaves), matching tokens.json', () => {
    const ch = tok(t, 'elevation.easel.chamfer').$value;
    expect(ch).toEqual(expect.any(Object));
    expect(Array.isArray(ch)).toBe(false);
    const leaves: [string, string][] = [];
    const walk = (o: any, keys: string[]) => {
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === 'object') walk(v, [...keys, k]);
        else leaves.push([[...keys, k].join('-'), String(v)]);
      }
    };
    walk(ch, []);
    expect(leaves).toHaveLength(17); // 16 numbers (2 breakpoints x 4 edges x from/to) and the "factor" formula string
    for (const [key, value] of leaves) expect(decl(gen.css, `--elevation-easel-chamfer-${key}`)).toBe(value);
    expect(decl(gen.css, '--elevation-easel-chamfer-390-top-from')).toBe('0.05');
    expect(decl(gen.css, '--elevation-easel-chamfer-1440-right-to')).toBe('0.008');
    expect(decl(gen.css, '--elevation-easel-chamfer-factor')).toBe('0.92 + 0.08 * N.L');
    expect(gen.css).not.toMatch(/--elevation-easel-chamfer:/); // the object itself is not a single property
    expect(gen.css.match(/--elevation-easel-chamfer-/g)).toHaveLength(17);
    expect(gen.emitted.filter((e: any) => e.leaf.startsWith('elevation.easel.chamfer.')).map((e: any) => e.leaf)).toContain('elevation.easel.chamfer.390.top.from');
  });

  it('emits the palette primitives only through role variables and never leaks object placeholders', () => {
    expect(gen.css).not.toMatch(/\[object Object\]|undefined|NaN|\{[a-z]+\.[a-z.]+\}/);
    expect(gen.css).not.toContain('--palette-');
  });

  it('has mobile-first min-width media blocks only', () => {
    expect(gen.css).not.toMatch(/max-width/);
    expect([...gen.css.matchAll(/@media \(min-width: (\d+)px\)/g)].map((m) => Number(m[1]))).toEqual([768, 1024, 1440]);
  });
});

describe('tokens pipeline fails the build on bad input (S2-003 AC6)', () => {
  const mutate = (fn: (t: any) => void) => {
    const t = tree();
    fn(t);
    return () => B.buildTokensCss(t);
  };

  it('unknown $type', () => {
    expect(mutate((t) => (tok(t, 'space.4').$type = 'spacing'))).toThrow(/space\.4: unknown \$type "spacing"/);
  });
  it('missing $type', () => {
    expect(mutate((t) => delete tok(t, 'space.4').$type)).toThrow(/space\.4: missing \$type/);
  });
  it('object $value with an array leaf', () => {
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value['390'].top.from = [1, 2]))).toThrow(/elevation\.easel\.chamfer: object leaf "from" must be a string or number/);
  });
  it('object $value with a boolean or null leaf, or an empty object', () => {
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value['390'].top.to = null))).toThrow(/leaf "to"/);
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value['390'] = {}))).toThrow(/non-empty plain object/);
  });
  it('object leaf key that cannot be part of a custom property name', () => {
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value['390']['to p'] = { from: 1 }))).toThrow(/not usable in a custom property name/);
  });
  it('$value of the wrong shape for its type', () => {
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value = 'none'))).toThrow(/expects an object/);
    expect(mutate((t) => (tok(t, 'z.base').$value = 'zero'))).toThrow(/expects a number/);
    expect(mutate((t) => (tok(t, 'motion.ease.fade').$value = [0, 1]))).toThrow(/4 finite numbers/);
    expect(mutate((t) => (tok(t, 'type.display.xl').$value.mystery = '1px'))).toThrow(/unknown typography key "mystery"/);
    expect(mutate((t) => (tok(t, 'theme.surface.options').$value = 'wall'))).toThrow(/enum expects/);
  });
  it('unresolved reference, also inside an object', () => {
    expect(mutate((t) => (tok(t, 'space.4').$value = '{space.nope}'))).toThrow(/unresolved reference \{space\.nope\}/);
    expect(mutate((t) => (tok(t, 'elevation.easel.chamfer').$value['390'].top.from = '{space.nope}'))).toThrow(/unresolved reference/);
  });
  it('resolves a reference inside an object value', () => {
    const t = tree();
    tok(t, 'elevation.easel.chamfer').$value['390'].top.from = '{space.4}';
    expect(decl(B.buildTokensCss(t).css, '--elevation-easel-chamfer-390-top-from')).toBe(tok(t, 'space.4').$value);
  });
  it('unsafe value, custom property collision and an unbound palette role', () => {
    expect(mutate((t) => (tok(t, 'space.4').$value = '4px; } body { display: none'))).toThrow(/unsafe in a CSS declaration/);
    expect(mutate((t) => (t.space['5.x'] = { $type: 'dimension', $value: '1px', $description: 'x' }, (t.space['5'] = { x: { $type: 'dimension', $value: '2px', $description: 'x' } })))).toThrow(/collides|duplicate/);
    expect(mutate((t) => (t.palette.salon['surface.wall'].glow = { $type: 'color', $value: '#fff', $description: 'x' }))).toThrow(/not bound to a role variable/);
  });
  it('motion token without a cssVar declaration', () => {
    expect(mutate((t) => delete tok(t, 'motion.dur.instant').$extensions.ub.cssVar)).toThrow(/needs \$extensions\.ub\.cssVar/);
  });
  it('a typography token whose family is not a font.family reference', () => {
    expect(mutate((t) => (tok(t, 'type.body').$value.fontFamily = 'Comic Sans MS'))).toThrow(/fontFamily must reference/);
  });
});

describe('fonts (S2-003 AC3, AC5)', () => {
  const SRC = join(ROOT, 'design/prototypes/ui-directions/assets/fonts');
  const DEST = join(ROOT, 'public/fonts');
  const files = ['instrument-serif-400.woff2', 'instrument-serif-400-italic.woff2', 'instrument-sans-var.woff2'];
  const css = readFileSync(join(ROOT, 'src/styles/fonts.css'), 'utf8');
  const manifest = JSON.parse(readFileSync(join(ROOT, 'src/styles/fonts.json'), 'utf8'));

  it('public/fonts holds byte-identical copies of the vendored woff2 files, each family with its OFL text', () => {
    for (const f of [...files, 'OFL-instrumentserif.txt', 'OFL-instrumentsans.txt']) {
      expect(existsSync(join(DEST, f))).toBe(true);
      expect(sha(join(DEST, f))).toBe(sha(join(SRC, f)));
    }
    expect(readFileSync(join(DEST, 'OFL-instrumentserif.txt'), 'utf8')).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/);
    expect(readFileSync(join(DEST, 'OFL-instrumentsans.txt'), 'utf8')).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/);
    expect(readdirSync(DEST).filter((f) => f.endsWith('.woff2')).sort()).toEqual([...files].sort());
  });

  it('records sha-256 and bytes in fonts.json that match the files and tokens.md section 4.1', () => {
    const sizes: Record<string, number> = { 'instrument-serif-400.woff2': 21032, 'instrument-serif-400-italic.woff2': 22128, 'instrument-sans-var.woff2': 30092 };
    for (const f of manifest.files) {
      const name = f.file.replace('/fonts/', '');
      expect(f.sha256).toBe(sha(join(DEST, name)));
      expect(f.bytes).toBe(sizes[name]);
    }
  });

  it('font budget: woff2 total <= 80,000 B and exactly one preload <= 30,000 B', () => {
    const total = files.reduce((s, f) => s + readFileSync(join(DEST, f)).length, 0);
    expect(total).toBe(73252);
    expect(total).toBeLessThanOrEqual(80_000);
    expect(manifest.totalBytes).toBe(total);
    expect(manifest.preload).toEqual(['/fonts/instrument-serif-400.woff2']);
    expect(readFileSync(join(DEST, 'instrument-serif-400.woff2')).length).toBeLessThanOrEqual(30_000);
  });

  it('@font-face: font-display swap, the tokens.md section 4.2 unicode-range, local fallback faces with metric overrides', () => {
    const faces = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1] ?? '');
    expect(faces).toHaveLength(5);
    const real = faces.filter((f) => f.includes('woff2'));
    expect(real).toHaveLength(3);
    for (const f of real) {
      expect(f).toContain('font-display: swap;');
      expect(f).toContain(`unicode-range: ${B.UNICODE_RANGE};`);
    }
    expect(B.UNICODE_RANGE).toBe('U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD');
    expect(real.some((f) => f.includes('font-weight: 400 700;'))).toBe(true); // the variable face, read from its fvar axis
    const fallbacks = faces.filter((f) => f.includes('local('));
    expect(fallbacks).toHaveLength(2);
    for (const f of fallbacks) {
      expect(f).toMatch(/size-adjust: \d+(\.\d+)?%;/);
      expect(f).toMatch(/ascent-override: \d+(\.\d+)?%;/);
      expect(f).toMatch(/descent-override: \d+(\.\d+)?%;/);
    }
  });

  it('fallback overrides are reproducible from the font files with the documented formula', () => {
    const serif = B.readFontMetrics(readFileSync(join(DEST, 'instrument-serif-400.woff2')));
    expect(serif.unitsPerEm).toBe(1000);
    const o = B.fallbackOverrides(serif, B.FALLBACK_FACES.display.metrics);
    const adjust = serif.xWidthAvg / serif.unitsPerEm / (B.FALLBACK_FACES.display.metrics.xWidthAvg / B.FALLBACK_FACES.display.metrics.unitsPerEm);
    expect(o['size-adjust']).toBe(`${Number((adjust * 100).toFixed(3))}%`);
    expect(Number.parseFloat(o['ascent-override'])).toBeCloseTo((serif.ascent / (serif.unitsPerEm * adjust)) * 100, 2);
    expect(Number.parseFloat(o['descent-override'])).toBeCloseTo((Math.abs(serif.descent) / (serif.unitsPerEm * adjust)) * 100, 2);
    expect(css).toContain(`size-adjust: ${o['size-adjust']};`);
    expect(css).toContain(`ascent-override: ${o['ascent-override']};`);
    expect(css).toContain(`descent-override: ${o['descent-override']};`);
    const sans = B.readFontMetrics(readFileSync(join(DEST, 'instrument-sans-var.woff2')));
    expect(sans.axes.find((a: any) => a.tag === 'wght')).toMatchObject({ min: 400, max: 700 });
    expect(css).toContain(`size-adjust: ${B.fallbackOverrides(sans, B.FALLBACK_FACES.text.metrics)['size-adjust']};`);
  });

  it('the family stacks put the fallback face right after the primary face and keep the token stack otherwise', () => {
    const t = tree();
    const gen = B.buildTokensCss(t);
    for (const [fam, stack, fb] of [
      ['display', '--font-stack-display', 'Instrument Serif Fallback'],
      ['text', '--font-stack-text', 'Instrument Sans Fallback'],
    ] as const) {
      const original = tok(t, `font.family.${fam}`).$value as string;
      const value = decl(gen.css, stack)!;
      expect(value.replace(` "${fb}",`, '')).toBe(original);
      expect(value).toContain(`"${fb}"`);
      expect(decl(gen.css, `--font-family-${fam}`)).toBe(original); // the token itself stays verbatim
    }
  });

  it('refuses to build when the files do not match the font budget tokens', () => {
    const t = tree();
    tok(t, 'font.budget.totalBytes').$value = 70000;
    expect(() => B.buildFonts(t, (n: string) => readFileSync(join(DEST, n)))).toThrow(/files total 73252 B/);
    const big = tree();
    expect(() => B.buildFonts(big, (n: string) => (n === 'instrument-sans-var.woff2' ? Buffer.concat([readFileSync(join(DEST, n)), Buffer.alloc(10_000)]) : readFileSync(join(DEST, n))))).toThrow();
  });

  const runBudgets = async (stripLocalFaces: boolean) => {
    const budgets = (await import('../../../scripts/check-budgets.mjs')) as any;
    const root = mkdtempSync(join(tmpdir(), 'ub-tokens-budget-'));
    const assets = join(root, budgets.OUTPUT_SUBPATH);
    mkdirSync(join(assets, 'fonts'), { recursive: true });
    mkdirSync(join(assets, '_astro'), { recursive: true });
    cpSync(DEST, join(assets, 'fonts'), { recursive: true });
    const read = (f: string) => readFileSync(join(ROOT, 'src/styles', f), 'utf8');
    let fonts = read('fonts.css');
    // The two local() fallback faces carry no file. check-budgets (S2-002) still counts their family names.
    if (stripLocalFaces) fonts = fonts.replace(/@font-face \{[^}]*local\([^}]*\}\n?/g, '');
    const global = [fonts, read('tokens.css'), ...['reset', 'base', 'layout', 'components', 'motion', 'utilities'].map((l) => read(`layers/${l}.css`))].join('\n');
    writeFileSync(join(assets, '_astro/global.css'), global);
    writeFileSync(join(assets, 'index.html'), '<!doctype html><html><head><meta charset="utf-8"><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/instrument-serif-400.woff2"><link rel="stylesheet" href="/_astro/global.css"></head><body><h1>x</h1></body></html>');
    const lines: string[] = [];
    const result = budgets.checkBudgets({ root, log: (l: string) => lines.push(l) });
    return { result, out: lines.join('\n') };
  };

  it('budget script totals: fonts 73,252 B, one 21,032 B preload, CSS well under 30 KB gzip, PASS', async () => {
    const { result, out } = await runBudgets(true);
    expect(out).not.toMatch(/FAIL/);
    expect(result.code).toBe(0);
    const r = result.routes[0];
    expect(r.totals.fonts).toBe(73252);
    expect(r.fontItems.map((f: any) => [f.name, f.bytes]).sort()).toEqual([
      ['/fonts/instrument-sans-var.woff2', 30092],
      ['/fonts/instrument-serif-400-italic.woff2', 22128],
      ['/fonts/instrument-serif-400.woff2', 21032],
    ]);
    expect(r.fontItems.filter((f: any) => f.preload).map((f: any) => f.bytes)).toEqual([21032]);
    expect(r.totals.css).toBeLessThan(30 * 1000);
    expect(out).toContain('PASS');
  });

  it('with the two local() fallback faces included, only the family-count line can fail (S2-002 follow-up, see handoff)', async () => {
    const { result } = await runBudgets(false);
    const r = result.routes[0];
    expect(r.totals.fonts).toBe(73252);
    if (result.code !== 0) expect(r.failures).toEqual([expect.stringMatching(/^4 font families/)]);
  });
});

describe('cascade layers, reduced motion and Save-Data (S2-003 AC4)', () => {
  const read = (f: string) => readFileSync(join(ROOT, 'src/styles', f), 'utf8');
  it('declares the seven layers in order and imports every layer file', () => {
    const g = read('global.css');
    expect(g).toContain('@layer reset, tokens, base, layout, components, motion, utilities;');
    for (const f of ['fonts.css', 'tokens.css', 'layers/reset.css', 'layers/base.css', 'layers/layout.css', 'layers/components.css', 'layers/motion.css', 'layers/utilities.css']) expect(g).toContain(`@import './${f}';`);
    for (const l of ['reset', 'base', 'layout', 'components', 'motion', 'utilities']) expect(read(`layers/${l}.css`)).toMatch(new RegExp(`@layer ${l} \\{`));
  });
  it('the motion layer zeroes animation and transition under reduced motion, reduced data and data-motion=reduce', () => {
    const m = read('layers/motion.css');
    expect(m).toContain('@media (prefers-reduced-motion: reduce)');
    expect(m).toContain('@media (prefers-reduced-data: reduce)');
    expect(m).toContain("html[data-motion='reduce']");
    expect(m).toContain("html:not([data-motion='auto'])");
    expect(m.match(/transition-duration: 0s !important;/g)!.length).toBeGreaterThanOrEqual(3);
    expect(m.match(/animation-duration: 0s !important;/g)!.length).toBeGreaterThanOrEqual(3);
  });
  it('base layer applies the focus ring tokens globally on :focus-visible', () => {
    expect(read('layers/base.css')).toMatch(/:focus-visible \{\s*outline: var\(--border-focus-width\) solid var\(--focus\);\s*outline-offset: var\(--border-focus-offset\);/);
  });
  it('the whole stylesheet is mobile first (no max-width queries)', () => {
    for (const f of ['reset', 'base', 'layout', 'components', 'motion', 'utilities']) expect(read(`layers/${f}.css`)).not.toMatch(/@media[^{]*max-width/);
  });
});
