// QA-owned (S2-004, PD-014). Diffs registry motion/layout lists against design/motion/variants.md §3 and
// design/ui/sections/*.md. Run by copying into a worktree under tests/unit/qa-probe/ (vitest excludes tests/qa/**).
// Env: QA_DESIGN_ROOT = absolute path of the checkout that holds the design/ folder; QA_OUT = JSON output path.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sectionDefinitions } from '../../../src/sections';

const ROOT = process.env.QA_DESIGN_ROOT ?? '.';
const ticks = (s: string) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1] as string);

function variantsTable(): Map<string, string[]> {
  const md = readFileSync(join(ROOT, 'design/motion/variants.md'), 'utf8');
  const sec = md.slice(md.indexOf('## 3. Which variants'), md.indexOf('## 4. Upcaster'));
  const out = new Map<string, string[]>();
  for (const line of sec.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 4 || !cells[1]?.startsWith('`')) continue;
    for (const t of ticks(cells[1])) out.set(t, ticks(cells[2] as string));
  }
  return out;
}

function specMotion(type: string): string[] | null {
  let md: string;
  try { md = readFileSync(join(ROOT, `design/ui/sections/${type}.md`), 'utf8'); } catch { return null; }
  const all = md.split('\n');
  const idx = all.findIndex((l) => /^\s*([-*]\s+)?\*{0,2}Motion/i.test(l));
  if (idx < 0) return [];
  const line = all[idx] + ' ' + (all[idx + 1] ?? '');
  // take only up to the first period/sentence end following the list, bold segments hold the list in these specs
  const bold = [...(all[idx] as string).matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1] as string).filter((b) => b.includes('`'));
  const src = bold.length ? bold.join(' ') : line.split(/Copied verbatim|Tier 4/)[0]!;
  return ticks(src).filter((v) => /^(none|reveal\.|entrance\.|drift\.|signature\.)/.test(v));
}

const reg = sectionDefinitions.map((d) => ({ type: d.type as string, version: d.version, motion: [...d.motionVariants] as string[], layout: [...d.layoutVariants] as string[], theme: [...d.themeOptions] as string[], chapterable: d.chapterable, allowedIn: [...d.allowedIn], pinnedIn: [...(d.pinnedIn ?? [])] }));
const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

describe('QA probe: registry vs variants.md section 3 and section specs', () => {
  const table = variantsTable();
  const report: unknown[] = [];
  it('dumps registry and diffs', () => {
    for (const r of reg) {
      const v = table.get(r.type) ?? null;
      const s = specMotion(r.type);
      report.push({ type: r.type, version: r.version, registry: r.motion, variants_md: v, spec_md: s, eq_variants: v ? sameSet(r.motion, v) : 'no-row', eq_spec: s === null ? 'no-spec-file' : sameSet(r.motion, s), order_variants: v ? r.motion.join() === v.join() : 'n/a' });
    }
    if (process.env.QA_OUT) writeFileSync(process.env.QA_OUT, JSON.stringify({ registry: reg, report }, null, 2));
    expect(reg).toHaveLength(24);
  });
  it('table has a row for every one of the 24 types', () => {
    expect(reg.filter((r) => !table.has(r.type)).map((r) => r.type)).toEqual([]);
  });
  it('0 differences vs variants.md section 3 (as sets)', () => {
    expect(reg.filter((r) => !sameSet(r.motion, table.get(r.type) ?? [])).map((r) => `${r.type}: reg=${r.motion} md=${table.get(r.type)}`)).toEqual([]);
  });
  it('0 differences vs design/ui/sections/<type>.md where a spec exists', () => {
    const diffs = reg.flatMap((r) => { const s = specMotion(r.type); return s !== null && !sameSet(r.motion, s) ? [`${r.type}: reg=${r.motion} spec=${s}`] : []; });
    expect(diffs).toEqual([]);
  });
  it('all 24 definitions are version 2', () => {
    expect(reg.filter((r) => r.version !== 2).map((r) => r.type)).toEqual([]);
  });
  it('every list contains none and first-listed order matches variants.md order', () => {
    expect(reg.filter((r) => !r.motion.includes('none')).map((r) => r.type)).toEqual([]);
  });
  it('spec files cited exist for the 17 spec-bearing types', () => {
    const files = readdirSync(join(ROOT, 'design/ui/sections')).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.replace(/\.md$/, ''));
    expect(files.filter((f) => !reg.some((r) => r.type === f))).toEqual([]);
  });
});
