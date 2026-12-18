// tools/luminance.mjs - reproduces the luminance and contrast figures of signature-spec 1.2 / 6.2 and budgets.md 7
// with the stated formulas (sRGB lin, WCAG L, black-alpha darkening in encoded space, worst case at V = 1).
import { erf } from '../js/core.js';
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const L = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const dark = (c, a) => c.map((v) => v * (1 - a));
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const mat = [251, 249, 244], wall = [242, 238, 230];
const rows = [];
const f = (a) => lin(1 - a); // worst case V = 1
rows.push(['falloff 10/255: linear factor (expect 0.913)', f(10 / 255).toFixed(4), `EV ${Math.log2(f(10 / 255)).toFixed(3)} (expect -0.131)`, `dL ${(1 - f(10 / 255)).toFixed(3)} (expect 0.087)`]);
rows.push(['v3 figure alpha 0.0925 (expect 0.802)', f(0.0925).toFixed(4)]);
rows.push(['E5 6/255 on mat: dL (expect <= 0.050)', (L(mat) - L(dark(mat, 6 / 255))).toFixed(4)]);
rows.push(['shadow alpha 0.20: worst factor (expect 0.604)', f(0.20).toFixed(4), `dL ${(1 - f(0.2)).toFixed(3)} (expect 0.396)`]);
rows.push(['cross-shadow 0.20 on mat: dL (expect 0.375)', (L(mat) - L(dark(mat, 0.20))).toFixed(4)]);
rows.push(['mat vs wall (expect 1.10:1)', ratio(L(mat), L(wall)).toFixed(3), `L(wall) ${L(wall).toFixed(3)} (expect 0.857)`]);
const o = 4.551, s = 1.071; // E1 at 390 (runtime values)
const e1 = [0.5, 1, 2, 3, 4, 5, 6, 8].map((d) => { const a = 0.2 * Phi((o - d) / s); const w2 = L(dark(wall, a)); return [d, a.toFixed(3), ratio(L(mat), w2).toFixed(2), ratio(L(wall), w2).toFixed(2)]; });
console.log(rows.map((r) => r.join(' | ')).join('\n'));
console.log('\nE1 profile (d px | alpha | vs mat | vs bare wall); spec 1.2: 1.75 1.75 1.75 1.69 1.51 1.28 1.14 1.10');
console.log(e1.map((r) => r.join(' | ')).join('\n'));
const field = (341 * 390 / 1024) * (256 * 390 / 1024);
console.log(`\nfield at 390: ${(341 * 390 / 1024).toFixed(1)} x ${(256 * 390 / 1024).toFixed(1)} = ${field.toFixed(0)} px2, 25% = ${(field / 4).toFixed(0)} (expect 12,663 / 3,166)`);
console.log(`slot 47 x 97.5 in one field = ${(100 * 47 * 97.5 / field).toFixed(1)} % (expect 36.2 %); moving bands ${(100 * (129.9 * 10.3 + 4.6 * 87.2) / field).toFixed(1)} % (expect 13.7 %)`);
