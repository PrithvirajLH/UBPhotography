// tools/make-calib.mjs - writes assets/img/calibration.png: the falloff calibration print (spec 6.4.1).
// 828 x 1035 (4:5), a 3 x 3 grid of white (255), mid-grey (119, L 0.184) and black (0) patches arranged so the bottom-right
// cell (the falloff maximum, farthest from the lamp) is white, with grey and black in the neighbouring cells. Generated, no licence needed.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodePNG, ROOT } from './lib.mjs';
const W = 828, H = 1035, V = { w: 255, g: 119, k: 0 };
const grid = [['w', 'g', 'k'], ['k', 'w', 'g'], ['g', 'k', 'w']];
const px = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = V[grid[Math.min(2, Math.floor(y / (H / 3)))][Math.min(2, Math.floor(x / (W / 3)))]]; px.set([v, v, v], (y * W + x) * 3); }
const out = join(ROOT, 'assets', 'img', 'calibration.png');
writeFileSync(out, encodePNG(W, H, px)); console.log('wrote', out);
