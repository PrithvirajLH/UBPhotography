// tools/captures.mjs - designer working captures with the Playwright CLI (the S0-008 / PD-005 command form):
//   npx -y playwright@1.66 screenshot --viewport-size="<w>,<h>" --wait-for-selector=<sel> <url> <file>
// Files: screenshots/motion-signature-<state>-<w>-chromium.png. Not review evidence (creative-reviewer captures its own).
// Note: the CLI's headless Chromium renders WebGL with SwiftShader (software); the pixels are the same programs.
import { join } from 'node:path';
import { ROOT, BASE, npx } from './lib.mjs';

const shots = [];
for (const w of [390, 1440]) for (const t of [1, 2, 3, 4]) shots.push([`t${t}-rest`, w, `tier=${t}&clock=manual`, 'html[data-ready]']);
shots.push(['reduced-rest', 390, 'reduced=1&clock=manual', 'html[data-ready]']);
for (const t of [1, 2, 3]) for (const f of [120, 240, 360, 480]) shots.push([`t${t}-f${f}`, 390, `tier=${t}&clock=manual&freeze=${f}`, 'html[data-frozen]']);
for (const t of [1, 3]) shots.push([`t${t}-f360`, 1440, `tier=${t}&clock=manual&freeze=360`, 'html[data-frozen]']);
const only = process.argv[2];
for (const [state, w, q, sel] of shots) {
  if (only && !state.includes(only)) continue;
  const h = w === 390 ? 844 : 900; const file = join(ROOT, 'screenshots', `motion-signature-${state}-${w}-chromium.png`);
  const args = ['-y', 'playwright@1.66', 'screenshot', `--viewport-size=${w},${h}`, `--wait-for-selector=${sel}`, `${BASE}?${q}`, file];
  await npx(args);
}
