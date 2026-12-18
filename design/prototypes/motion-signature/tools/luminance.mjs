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

/* ---------------- motion-spec-v3 additions (S2-018) ---------------- */
import { stageGeometry, photoWindow, lampOf, heights, edgeShadow, restLook } from '../js/core.js';
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0').toUpperCase()).join('');
console.log('\nE-table (REV-S1-007-01): black composited in ENCODED sRGB, out = dst x (1 - alpha), contrast by WCAG against the mat #FBF9F4');
for (const [name, a] of [['E3 hairline alpha 0.10', 0.10], ['E2 contact line alpha 0.14', 0.14]]) {
  const overWall = dark(wall, a), overMat = dark(mat, a);
  console.log(`${name}: over the wall #F2EEE6 -> ${hex(overWall)}, ${ratio(L(overWall), L(mat)).toFixed(3)}:1 against the mat (spec figure)` +
    ` | over the mat itself -> ${hex(overMat)}, ${ratio(L(overMat), L(mat)).toFixed(3)}:1 | linear-light compositing would give ${ratio(L(mat), L(wall) * (1 - a) + 0).toFixed(3)} vs mat`);
}
console.log('  v2 figures: E3 1.34 (matches alpha 0.09 over the wall: ' + ratio(L(dark(wall, 0.09)), L(mat)).toFixed(3) + '), E2 1.46 (does not reproduce)');

console.log('\nDelta 2: overlap of the top and left blade shadows, aS = 1 - (1 - a0 occT)(1 - a0 occL), a0 = 0.20');
const aMax = 1 - 0.8 * 0.8; console.log(`  maximum (both occ -> 1): ${aMax.toFixed(4)}; worst linear factor at V = 1: ${f(aMax).toFixed(4)}, dL ${(1 - f(aMax)).toFixed(3)} (v2 formula max 0.20: dL ${(1 - f(0.2)).toFixed(3)})`);
for (const [vw, vh] of [[390, 844], [1440, 900]]) {
  const g = stageGeometry(vw, vh), Lp = lampOf(g), h = heights(g), win = photoWindow(g, vw < 1024 ? 0.8 : 1.5);
  // the overlap corner is bounded by the band extents o + 2.5 sigma at mid-travel (edge at the centre-line), the largest o
  const topMid = edgeShadow(g.H / 2 - Lp.y, h.u, Lp), leftMid = edgeShadow(g.W / 2 - Lp.x, h.l, Lp);
  const ex = (s) => s.o + 2.5 * s.sigma;
  const fw = 341 * vw / 1024, fh = 256 * vw / 1024, field = fw * fh;
  const corner = ex(topMid) * ex(leftMid);
  // area where the overlap raises alpha above a0 by more than 0.01 (where it differs from either single shadow)
  let over = 0; for (let y = 0; y < 40; y += 0.05) for (let x = 0; x < 40; x += 0.05) { const aT = 0.2 * Phi((topMid.o - y) / topMid.sigma), aL = 0.2 * Phi((leftMid.o - x) / leftMid.sigma); if (1 - (1 - aT) * (1 - aL) - Math.max(aT, aL) > 0.01) over += 0.0025; }
  console.log(`  ${vw}x${vh}: band extents at mid-travel top ${ex(topMid).toFixed(1)} px x left ${ex(leftMid).toFixed(1)} px -> corner <= ${corner.toFixed(0)} px2;` +
    ` area where the overlap adds > 0.01 alpha: ${over.toFixed(0)} px2; 10-degree field ${fw.toFixed(1)} x ${fh.toFixed(1)} = ${field.toFixed(0)} px2, 25 % = ${(field / 4).toFixed(0)};` +
    ` corner = ${(100 * corner / field).toFixed(2)} % of a field; field-mean dL if the whole corner went from 0 to 0.36 on white: ${(corner * (1 - f(aMax)) / field).toFixed(4)} (< 0.10)`);
}

console.log('\nStatic rest values published in spec v3 (E1 desktop, E4c, chamfer lines as black alpha = 1 - factor)');
for (const [vw, vh, banner, aspect] of [[390, 844, 0, 0.8], [1440, 900, 0, 1280 / 853]]) {
  const g = stageGeometry(vw, vh, { banner }), win = photoWindow(g, aspect), r = restLook(g, win);
  const a = (fs) => fs.map((x) => (1 - x).toFixed(4)).join(' -> ');
  console.log(`  ${vw}x${vh}: stage ${g.W} x ${g.H}, u ${g.u.toFixed(2)}, photo ${win.w} x ${win.h} at (${win.L}, ${win.T}); E1 o_x ${r.e1.x.o.toFixed(2)} o_y ${r.e1.y.o.toFixed(2)} sigma ${r.e1.y.sigma.toFixed(2)};` +
    ` E4 top o ${r.top.o.toFixed(2)} s ${r.top.sigma.toFixed(2)}, left o ${r.left.o.toFixed(2)} s ${r.left.sigma.toFixed(2)}; E4c o ${r.cross.o.toFixed(2)} s ${r.cross.sigma.toFixed(2)} (strip ${Math.ceil(r.cross.o + 2.5 * r.cross.sigma + 0.5)} px);` +
    ` chamfer alpha T ${a(r.chamfer.T)}, L ${a(r.chamfer.L)}, B ${a(r.chamfer.B)}, R ${a(r.chamfer.R)}`);
}
