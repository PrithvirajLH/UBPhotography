// QA S2-003: compare the generated src/styles/tokens.css with the approved prototype css/tokens.css (ui-home, ds-v1.4).
// Usage: node compare-proto.mjs <protoTokens.css> <newTokens.css>
import fs from 'node:fs';
const [pa, na] = process.argv.slice(2);
const parseRoot = (css) => {
  const m = new Map();
  const first = /:root\s*\{([^}]*)\}/.exec(css)[1];
  for (const d of first.split(';')) { const i = d.indexOf(':'); if (i > 0) m.set(d.slice(0, i).trim(), d.slice(i + 1).trim()); }
  return m;
};
const parseMedia = (css) => {
  const out = new Map();
  for (const m of css.matchAll(/@media \(min-width: (\d+)px\)\s*\{\s*:root\s*\{([^}]*)\}/g)) {
    const mm = out.get(m[1]) ?? new Map();
    for (const d of m[2].split(';')) { const i = d.indexOf(':'); if (i > 0) mm.set(d.slice(0, i).trim(), d.slice(i + 1).trim()); }
    out.set(m[1], mm);
  }
  return out;
};
const P = fs.readFileSync(pa, 'utf8'), N = fs.readFileSync(na, 'utf8');
const pr = parseRoot(P), nr = parseRoot(N);
let same = 0; const diff = [], missing = [];
for (const [k, v] of pr) { if (!nr.has(k)) missing.push(k); else if (nr.get(k) !== v) diff.push([k, v, nr.get(k)]); else same++; }
const extra = [...nr.keys()].filter((k) => !pr.has(k));
console.log(`root: proto ${pr.size}, new ${nr.size}, identical ${same}, value-differs ${diff.length}, missing-in-new ${missing.length}, extra-in-new ${extra.length}`);
for (const [k, a, b] of diff) console.log(`  DIFF ${k}\n    proto: ${a}\n    new  : ${b}`);
for (const k of missing) console.log(`  MISSING ${k}`);
const pm = parseMedia(P), nm = parseMedia(N);
for (const [bp, m] of pm) for (const [k, v] of m) { const x = nm.get(bp)?.get(k); if (x !== v) console.log(`  MEDIA ${bp} ${k}: proto ${v} new ${x}`); }
console.log('extra-in-new groups:', [...new Set(extra.map((k) => k.split('-').slice(0, 3).join('-')))].join(' '));
console.log('extra sample:', extra.slice(0, 400).join(' '));
// surface blocks: compare declarations per (selector-leaf) loosely, by palette/surface values
const blocks = (css) => [...css.matchAll(/(^|\n)\s*((?:html|:root|\[)[^{}]*)\{([^{}]*)\}/g)].filter((m) => /data-surface|data-accent|data-palette/.test(m[2])).map((m) => ({ sel: m[2].replace(/\s+/g, ' ').trim(), decl: m[3].split(';').map((s) => s.trim()).filter(Boolean).sort().join(';') }));
const pb = blocks(P), nb = blocks(N);
console.log(`surface/accent blocks: proto ${pb.length}, new ${nb.length}`);
const nDecls = new Set(nb.map((b) => b.decl));
for (const b of pb) if (!nDecls.has(b.decl)) console.log('  PROTO BLOCK DECLS NOT IN NEW:', b.sel.slice(0, 120));
