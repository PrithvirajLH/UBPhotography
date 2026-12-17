// contrast.mjs - recomputes every text/background and UI pair used by the three directions (WCAG 2.2 relative luminance).
// Node built-ins only.  Run:  node design/prototypes/ui-directions/tools/contrast.mjs [--md]
// Thresholds: body/small text >= 4.5:1 (SC 1.4.3); large text (>= 24 px, or >= 18.66 px bold) and UI/focus >= 3:1 (SC 1.4.3, 1.4.11, 2.4.13 guidance).
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const L = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
export const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// [use, foreground, background, kind] ; kind: body | small | large | ui
export const pairs = {
  D1: [
    ['Body text on wall', '#1D1B17', '#F2EEE6', 'body'],
    ['Body text on mat paper', '#1D1B17', '#FBF9F4', 'body'],
    ['Secondary text (labels, meta, credit) on wall', '#57514A', '#F2EEE6', 'small'],
    ['Secondary text on mat paper (sheet)', '#57514A', '#FBF9F4', 'small'],
    ['Contact button label on vermilion', '#FFFFFF', '#A3241A', 'body'],
    ['Vermilion link text / room numbers on wall', '#A3241A', '#F2EEE6', 'small'],
    ['Contact band: text on night', '#F2EEE6', '#1D1B17', 'body'],
    ['Contact band: secondary text on night', '#B8B0A2', '#1D1B17', 'small'],
    ['Input text on input (white)', '#1D1B17', '#FFFFFF', 'body'],
    ['Input border vs input fill', '#6E6656', '#FFFFFF', 'ui'],
    ['Input fill vs night band (field boundary)', '#FFFFFF', '#1D1B17', 'ui'],
    ['Error text on night band', '#FFB4A8', '#1D1B17', 'small'],
    ['Error border vs night band', '#FF8F7E', '#1D1B17', 'ui'],
    ['Focus ring (ink) vs wall', '#1D1B17', '#F2EEE6', 'ui'],
    ['Focus ring (ink) around vermilion button: ring sits on the 2 px wall-tone offset gap, so ring vs wall applies', '#1D1B17', '#F2EEE6', 'ui'],
    ['Focus ring on night (paper) vs night', '#F2EEE6', '#1D1B17', 'ui'],
    ['PLACEHOLDER banner text', '#F2EEE6', '#1D1B17', 'small'],
    ['Play button label (paper) on ink disc', '#FBF9F4', '#1D1B17', 'body'],
    ['Sheet channel text on wall-tone row', '#1D1B17', '#F2EEE6', 'body'],
    ['Primary channel (WhatsApp) text on vermilion', '#FFFFFF', '#A3241A', 'body'],
    ['PLACEHOLDER tag (vermilion) on wall', '#A3241A', '#F2EEE6', 'small'],
    ['PLACEHOLDER tag on night band', '#FFB4A8', '#1D1B17', 'small']
  ],
  D2: [
    ['Body text on screen black', '#EDE9E0', '#0E0E0D', 'body'],
    ['Secondary text (edge print, meta, credit) on black', '#A8A296', '#0E0E0D', 'small'],
    ['Body text on surface', '#EDE9E0', '#1A1917', 'body'],
    ['Secondary text on surface (sheet rows)', '#A8A296', '#1A1917', 'small'],
    ['Amber button label', '#121110', '#F2A63A', 'body'],
    ['Amber text (frame numbers, links) on black', '#F2A63A', '#0E0E0D', 'small'],
    ['Amber text on surface', '#F2A63A', '#1A1917', 'small'],
    ['Amber button vs black (component boundary)', '#F2A63A', '#0E0E0D', 'ui'],
    ['Input text on input', '#EDE9E0', '#24231F', 'body'],
    ['Input border vs page', '#8A857A', '#0E0E0D', 'ui'],
    ['Input border vs input fill', '#8A857A', '#24231F', 'ui'],
    ['Error text on black', '#FF9A85', '#0E0E0D', 'small'],
    ['Focus ring (white) vs black', '#FFFFFF', '#0E0E0D', 'ui'],
    ['Focus ring (white) around amber button: ring sits on the 2 px black offset gap', '#FFFFFF', '#0E0E0D', 'ui'],
    ['PLACEHOLDER banner text', '#EDE9E0', '#2A2925', 'small'],
    ['Ghost button border vs black', '#EDE9E0', '#0E0E0D', 'ui'],
    ['Frame-number chip on thumbnails (solid chip, never on the photo)', '#EDE9E0', '#0E0E0D', 'small'],
    ['Next-reel title (40 px) over photo: worst case = white pixel x 0.55 opacity under a 60 % black scrim = #383838', '#FFFFFF', '#383838', 'large']
  ],
  D3: [
    ['Body text (indigo) on cotton paper', '#1F2846', '#EDE8DD', 'body'],
    ['Body text on light paper (sheet)', '#1F2846', '#F7F4EE', 'body'],
    ['Secondary text (meta, captions, credit) on paper', '#4A5170', '#EDE8DD', 'small'],
    ['Contact button label (paper) on indigo', '#F7F4EE', '#1F2846', 'body'],
    ['Text on indigo band', '#EDE8DD', '#1F2846', 'body'],
    ['Secondary text on indigo band', '#B3B7CB', '#1F2846', 'small'],
    ['Turmeric accent text on indigo', '#E8A923', '#1F2846', 'small'],
    ['Indigo label on turmeric (primary channel, play)', '#1F2846', '#E8A923', 'body'],
    ['Turmeric fill vs indigo band (component)', '#E8A923', '#1F2846', 'ui'],
    ['Indigo button vs paper (component)', '#1F2846', '#EDE8DD', 'ui'],
    ['Input text on input', '#1F2846', '#FFFFFF', 'body'],
    ['Input border vs input', '#5A6080', '#FFFFFF', 'ui'],
    ['Input fill vs indigo band', '#FFFFFF', '#1F2846', 'ui'],
    ['Error text on indigo band', '#FFB3A6', '#1F2846', 'small'],
    ['Error border vs indigo band', '#FF8D7A', '#1F2846', 'ui'],
    ['Focus ring (indigo) vs paper', '#1F2846', '#EDE8DD', 'ui'],
    ['Focus ring on indigo (turmeric) vs indigo', '#E8A923', '#1F2846', 'ui'],
    ['PLACEHOLDER banner text', '#EDE8DD', '#1F2846', 'small'],
    ['Index numbers (turmeric-dark) on paper', '#8A5A00', '#EDE8DD', 'small'],
    ['Primary channel in sheet: muted text on indigo', '#B3B7CB', '#1F2846', 'small'],
    ['Turmeric PLACEHOLDER tag on indigo', '#E8A923', '#1F2846', 'small']
  ]
};
const need = { body: 4.5, small: 4.5, large: 3, ui: 3, 'ui-adjacent': 3 };
const md = process.argv.includes('--md');
let fails = 0;
for (const [d, list] of Object.entries(pairs)) {
  if (md) console.log(`\n### ${d}\n\n| Use | Foreground | Background | Ratio | Needs | Result |\n|---|---|---|---|---|---|`);
  else console.log('\n' + d);
  for (const [use, fg, bg, kind] of list) {
    const r = ratio(fg, bg); const ok = r >= need[kind]; if (!ok) fails++;
    if (md) console.log(`| ${use} | \`${fg}\` | \`${bg}\` | ${r.toFixed(2)}:1 | ${need[kind]}:1 (${kind}) | ${ok ? 'pass' : '**FAIL**'} |`);
    else console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2).padStart(6)}  ${kind.padEnd(11)} ${fg} on ${bg}  ${use}`);
  }
}
console.log(md ? `\nFailures: ${fails}` : `\nfailures: ${fails}`);
process.exitCode = fails ? 1 : 0;
