// tools/captures.mjs - designer working captures with the Playwright CLI (the S0-008 / PD-005 command form), pinned:
//   npx -y playwright@1.66.0 screenshot --viewport-size="<w>,<h>" --wait-for-selector=<sel> <url> <file>
// DEF-S1-006-06: the version is pinned to 1.66.0. `playwright@1.66` now resolves to 1.66.1, whose Chromium build (1260) is
// not installed here; 1.66.0 uses the installed build 1259.
// Files: screenshots/motion-signature-<state>-<w>-chromium.png. Not review evidence (creative-reviewer captures its own).
// The CLI's headless Chromium renders WebGL with SwiftShader (software); the pixels come from the same programs.
// Zoomed corner and closed-stage captures need the library (clip + device scale): tools/zoom.mjs.
import { join } from 'node:path';
import { ROOT, BASE, npx } from './lib.mjs';

export const PLAYWRIGHT_CLI = 'playwright@1.66.0';
const shots = [];
for (const w of [390, 1440]) for (const t of [1, 2, 3, 4]) shots.push([`t${t}-rest`, w, `tier=${t}&clock=manual`, 'html[data-ready]']);
shots.push(['reduced-rest', 390, 'reduced=1&clock=manual', 'html[data-ready]']);
for (const t of [1, 2, 3]) for (const f of [120, 240, 360, 480]) shots.push([`t${t}-f${f}`, 390, `tier=${t}&clock=manual&freeze=${f}`, 'html[data-frozen]']);
for (const t of [1, 2, 3]) for (const f of [260, 360]) shots.push([`t${t}-f${f}`, 1440, `tier=${t}&clock=manual&freeze=${f}`, 'html[data-frozen]']);
// v2: stage-inset below 600 (spec 1.1 v3), at 320 x 568 and 390 x 844; the full stage at 320 for comparison
for (const w of [320, 390]) shots.push([`t4-inset`, w, `tier=4&clock=manual&layout=inset`, 'html[data-ready]']);
shots.push(['t4-rest', 320, 'tier=4&clock=manual', 'html[data-ready]']);
// v2: rail ends (frame 7: Next aria-disabled)
shots.push(['t4-last-print', 390, 'tier=4&clock=manual&frame=7', 'html[data-ready]']);
const only = process.argv[2];
for (const [state, w, q, sel] of shots) {
  if (only && !state.includes(only)) continue;
  const h = w === 1440 ? 900 : w === 320 ? 568 : 844; const file = join(ROOT, 'screenshots', `motion-signature-${state}-${w}-chromium.png`);
  const args = ['-y', PLAYWRIGHT_CLI, 'screenshot', `--viewport-size=${w},${h}`, `--wait-for-selector=${sel}`, `${BASE}?${q}`, file];
  await npx(args);
}
