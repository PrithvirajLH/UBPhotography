// build-pages.mjs - writes the static HTML pages of the S2-014 portfolio prototype (design/prototypes/ui-portfolio).
// Node >= 20 built-ins only. The pages are plain static HTML afterwards; this script keeps the shell (copied from the
// approved ui-home templates at 091ed4d, unchanged in behaviour) and the nine S3 section templates identical across the
// template pages and the specimen pages, so every layout variant is rendered by one template.
//   node design/prototypes/ui-portfolio/tools/build-pages.mjs
// Inputs: assets/renditions.csv (made by tools/resize.ps1). All content is PLACEHOLDER demo content (G-10): no real client,
// testimonial, award, place, event, phone number or email appears. Photo credits follow design/prototypes/_shared/LICENCES.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const csv = readFileSync(join(root, 'assets', 'renditions.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
const R = {};
for (const [file, w, h, bytes, , , asp, , , dom] of csv) {
  const name = file.replace(/(-4x5|-2x3|-16x9|-wm|-og)?-\d+\.jpg$/, '');
  R[name] ??= { dom };
  (R[name][asp] ??= []).push({ w: +w, h: +h, bytes: +bytes, file });
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const srcset = (n, a) => R[n][a].map((r) => `assets/img/${r.file} ${r.w}w`).join(', ');
const largest = (n, a) => R[n][a].at(-1);
const pick = (n, a, w) => R[n][a].find((r) => r.w >= w) || largest(n, a);

// ---------- content (all PLACEHOLDER demo content; alt text and authors from _shared/LICENCES.md) ----------
const LIC = {
  'architecture-brick-arcade-dehradun': ['Aman', 'A long red-brick corridor of repeating arches receding to a bright doorway, sunlight falling across the floor.'],
  'architecture-jal-mahal-jaipur': ['Bhushan Sadani', 'A sandstone palace standing in a calm lake, its arches and domes reflected in the water, with hazy hills behind.'],
  'architecture-ranakpur-carved-dome': ['Amisha N', 'Looking straight up into an intricately carved white marble temple dome, its concentric rings of sculpted detail framed by an octagon of beams.'],
  'architecture-weathered-pots-window': ['Igor Ovsyannykov', 'Terracotta pots with leafy plants lined along a weathered ledge in front of an ornate white window grille set in a red wall.'],
  'event-firework-burst-night': ['Adam Whitlock', 'A single pink-and-white firework bursting high above a dark waterfront dotted with small lights.'],
  'event-lamp-flame-dark': ['Hans Vivek', 'A single small flame burning on top of a carved ceramic lamp against a dark teal background.'],
  'event-paper-lanterns-canopy': ['Alphacolor 13', 'Looking up at clusters of round cream and green paper lanterns hanging beneath an orange canopy.'],
  'event-prayer-candles': ['Igor Ovsyannykov', 'Rows of small lit candles in metal cups, warm flames glowing against cool blue holders.'],
  'event-sparkler-sparks-dark': ['Jenu Prasad', 'Close-up of a burning sparkler throwing golden sparks into darkness.'],
  'landscape-chandrashila-stone-hut': ['Aditya Siva', 'A stone hut on a rocky ridge above layered blue mountain ranges under streaks of cloud.'],
  'landscape-clouds-over-forest-hills': ['Sudarshan Bhat', 'Low white cloud rolling over densely forested green hills.'],
  'landscape-coastal-town-sepia-sky': ['Brent Olson', 'Sepia-toned view of a low town and a church spire beneath towering clouds, with a ridge of mountains behind.'],
  'landscape-desert-dunes-blue-sky': ['Diego Jimenez', 'Rippled orange sand dunes marked with faint footprints, beneath a bright blue sky with white clouds.'],
  'landscape-gurudongmar-lake-peaks': ['Sudarshan Bhat', 'Snow-capped Himalayan peaks reflected in the still blue water of a high-altitude lake under scattered white cloud.'],
  'landscape-manali-forested-peaks': ['Sudarshan Bhat', 'Pine-forested slopes rising to snow-dusted granite peaks under a blue sky with drifting cloud.'],
  'landscape-tea-hill-munnar': ['Bhupesh Talwar', 'A rounded hill covered in neat rows of tea bushes, a lone tree on the crest beneath a pale blue sky.'],
  'texture-dark-leaves': ['Pratiksha Chauhan', 'Dense dark-green leaves overlapping in low light, faint highlights on their veins.'],
  'texture-rippled-dunes-monochrome': ['milosz ebert', 'Monochrome close view of finely rippled pale sand rising to a dune crest with tufts of dry grass against a dark sky.'],
  'texture-submerged-wood': ['Zugr', 'Close-up of weathered wood beneath rippling clear water, its grain broken into streaks of light by the surface.'],
  'product-charred-tomato-skillet': ['Hans Vivek', 'A charred, blistered tomato in a dark cast-iron pan beside a slice of rustic bread, in warm low light.'],
  'product-leather-duffel-bag': ['Harsh Jadav', 'A brown leather duffel bag resting on the ground in a sun-dappled woodland.'],
  'product-skillet-flatlay-wood': ['Atharva Lele', 'Overhead view of a baked dish in a cast-iron skillet on a wooden table, flanked by a fork, a spoon and two pepper shakers.'],
  'product-spices-flatlay-dark': ['Kirsty Hughes', 'Overhead flat lay of whole spices in small heaps, a wooden tray and a folded white napkin on a near-black surface.'],
  'product-wire-wrapped-pendant': ['Michael Kelly', 'A polished green stone pendant wrapped in fine gold wire, glinting against a deep dark background.'],
  'wedding-bouquet-pastel-roses': ['Tamara Menzi', "A bride's hands holding a pastel bouquet of pink roses, lisianthus and greenery, her lace gown softly blurred behind; face out of frame."],
  'wedding-bridal-bouquet-roses': ['Orio Nguyen', 'A large round bridal bouquet of blush and white roses with small pink wax flowers, held against a white gown; face out of frame.'],
  'wedding-floral-wreath-fence': ['Annie Spratt', 'A wreath of leaves and small pale flowers hung on a weathered wooden fence post, with a green meadow behind.'],
  'wedding-hands-held-ceremony': ['Saad', "Close crop of a couple in Indian wedding clothes holding hands: the bride's hennaed hand and red-and-gold bangles over the groom's hand against his ivory sherwani; faces out of frame."],
  'wedding-mehndi-hands-ritual-plate': ['Pablo Heimplatz', 'Overhead view of two hands covered in intricate mehndi, held over a steel plate ringed by small bowls of ritual offerings.'],
  'wedding-rings-succulent': ['Artsy Vibes', 'Two wedding bands resting on a pale blue-green succulent rosette in a small white pot, on a grey stone ledge in low light.'],
};
const ALT = (n) => LIC[n][1];
const PH = (q = 'PLACEHOLDER') => `<span class="ph">${q}</span>`;
const creditTxt = (n) => `Photo: ${LIC[n][0]} · CC0 1.0 via Wikimedia Commons`;
const credit = (n) => `${esc(creditTxt(n))} ${PH('Demo image')}`;
const catNo = (n) => `No. ${String(n).padStart(2, '0')}`;
const STORIES = [
  [1, 'Weddings', 'Hands, henna and gold', 2026, 'wedding-hands-held-ceremony'],
  [2, 'Events and festivals', 'A night of small flames', 2026, 'event-prayer-candles'],
  [3, 'Architecture', 'Stone, water, stillness', 2025, 'architecture-jal-mahal-jaipur'],
  [4, 'Landscapes and travel', 'Still water, high peaks', 2025, 'landscape-gurudongmar-lake-peaks'],
  [5, 'Products and still life', 'Spice, wood and smoke', 2025, 'product-spices-flatlay-dark'],
  [6, 'Weddings', 'Two rings, one morning', 2025, 'wedding-rings-succulent'],
  [7, 'Products and still life', 'Leather, worn in', 2025, 'product-leather-duffel-bag'],
  [8, 'Landscapes and travel', 'A stone hut above the ranges', 2024, 'landscape-chandrashila-stone-hut'],
  [9, 'Architecture', 'A dome of carved light', 2024, 'architecture-ranakpur-carved-dome'],
  [10, 'Events and festivals', 'Lanterns overhead', 2024, 'event-paper-lanterns-canopy'],
  [11, 'Landscapes and travel', 'Dune, sky, footprints', 2024, 'landscape-desert-dunes-blue-sky'],
  [12, 'Products and still life', 'Still warm', 2024, 'product-charred-tomato-skillet'],
  [13, 'Landscapes and travel', 'A town under cloud', 2023, 'landscape-coastal-town-sepia-sky'],
  [14, 'Architecture', 'Pots on a red wall', 2023, 'architecture-weathered-pots-window'],
].map(([n, cat, title, year, img]) => ({ n, cat, title, year, img, slug: `story-${String(n).padStart(2, '0')}` }));
const S = (n) => STORIES[n - 1];
const COLLECTIONS = [['Weddings and ceremonies', 'weddings'], ['Events and festivals', 'events'], ['Landscapes and travel', 'landscapes'], ['Architecture and interiors', 'architecture'], ['Products and still life', 'products']];
const FILMS = [
  { id: 'f1', story: 1, title: 'Hands, henna and gold: the film', dur: '3:20', poster: 'wedding-hands-held-ceremony', provider: 'mux' },
  { id: 'f2', story: 10, title: 'Lanterns overhead', dur: '2:05', poster: 'event-paper-lanterns-canopy', provider: 'mux' },
  { id: 'f3', story: 4, title: 'Still water, high peaks', dur: '4:12', poster: 'landscape-gurudongmar-lake-peaks', provider: 'mux' },
  { id: 'f4', story: 3, title: 'Stone, water, stillness', dur: '1:48', poster: 'architecture-jal-mahal-jaipur', provider: 'youtube' },
  { id: 'f5', story: 2, title: 'A night of small flames', dur: '2:40', poster: 'event-firework-burst-night', provider: 'mux' },
  { id: 'f6', story: 8, title: 'Cloud over the forest', dur: '1:15', poster: 'landscape-clouds-over-forest-hills', provider: 'youtube' },
];
// Short captions describe the photograph only (LICENCES.md: never invented places, clients or events).
const CAP = {
  'product-spices-flatlay-dark': 'Whole spices laid out before the morning began.',
  'wedding-mehndi-hands-ritual-plate': 'Mehndi drying over the ritual plate.',
  'wedding-floral-wreath-fence': 'A wreath hung at the gate.',
  'event-paper-lanterns-canopy': 'Lanterns under the canopy, just before dusk.',
  'wedding-rings-succulent': 'The rings, set aside.',
  'wedding-bridal-bouquet-roses': 'Blush and white roses.',
  'wedding-bouquet-pastel-roses': 'The bouquet, held low.',
};
const LONGCAP = 'A long placeholder caption at the 300-character limit, written to test the viewer caption reservation: it describes the light, the hands and the small bowls around the plate, and it keeps going so that it wraps to six or seven lines at 390 px and needs the More control, which expands it in place and never covers the photograph.';

// ---------- icons (simple line glyphs drawn for UB; same set as ui-home) ----------
const I = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5l1.3-3.6A7.9 7.9 0 1 1 8.4 19z"/><path d="M9 10.5h6M9 13.5h4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  form: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13"/><path d="M4 6.5l8 6 8-6"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h17M3.5 16h17"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  zin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6M11 8v6"/></svg>',
  zout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6"/></svg>',
  cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13"/><path d="M10.5 10.2a2.3 2.3 0 1 0 0 3.6M17 10.2a2.3 2.3 0 1 0 0 3.6"/></svg>',
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
};

// ---------- image helpers ----------
const imgTag = (n, asp, sizes, { eager = false, priority = false, alt = ALT(n), cls = '', minW = 480 } = {}) => {
  const L = largest(n, asp);
  return `<img class="${cls}" style="--wait:${R[n].dom}" src="assets/img/${pick(n, asp, minW).file}" srcset="${srcset(n, asp)}" sizes="${sizes}" width="${L.w}" height="${L.h}" alt="${esc(alt)}"${priority ? ' fetchpriority="high"' : ''}${eager ? '' : ' loading="lazy"'} decoding="async">`;
};
const picArt = (n, sizesSmall, sizesLg, opts = {}) => {
  const O = largest(n, 'orig');
  return `<picture><source media="(min-width: 1024px)" srcset="${srcset(n, 'orig')}" sizes="${sizesLg}" width="${O.w}" height="${O.h}">${imgTag(n, '4x5', sizesSmall, opts)}</picture>`;
};

// ---------- shell (ui-home templates, unchanged in behaviour; links retargeted to this prototype) ----------
const NAV = [['Work', 'work.html'], ['Films', 'films.html'], ['Services', 'index.html#out-of-scope'], ['About', 'index.html#out-of-scope']];
const wordmark = () => `<span class="wm-ub">UB</span><span class="wm-rule" aria-hidden="true"></span><span class="wm-sub">Photography</span>`;
const contactAttrs = 'href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false"';
const channelRows = (primaryOnly = false, set = ['whatsapp', 'call', 'inquiry', 'email']) => {
  const rows = {
    whatsapp: `<li><a class="channel is-primary" href="#contact" data-ph-channel="WhatsApp"><span class="cico">${I.chat}</span><span><span class="cname">WhatsApp</span><span class="cdet">Usually the quickest reply · +91 XXXXX XXXXX ${PH()}</span></span>${I.chev}</a></li>`,
    call: `<li><a class="channel" href="#contact" data-ph-channel="Call"><span class="cico">${I.phone}</span><span><span class="cname">Call</span><span class="cdet">+91 XXXXX XXXXX · call hours ${PH()}</span></span>${I.chev}</a></li>`,
    inquiry: `<li><a class="channel" href="#contact" data-ph-channel="Inquiry form"><span class="cico">${I.form}</span><span><span class="cname">Send an inquiry</span><span class="cdet">A short form, about a minute</span></span>${I.chev}</a></li>`,
    email: `<li><a class="channel" href="#contact" data-ph-channel="Email"><span class="cico">${I.mail}</span><span><span class="cname">Email</span><span class="cdet">owner email address ${PH()}</span></span>${I.chev}</a></li>`,
  };
  return `<ul class="channels" role="list">${(primaryOnly ? set.slice(0, 1) : set).map((k) => rows[k]).join('')}</ul>`;
};
const motionSwitch = (id) => `<button class="mswitch" type="button" role="switch" aria-checked="false" data-motion-switch aria-describedby="${id}-hint"><span class="lbl">Reduce motion</span><span class="track" aria-hidden="true"><span class="thumbk"></span></span><span class="state" aria-hidden="true">Off</span></button><p class="mswitch-hint" id="${id}-hint">Turns off moving effects on this site.</p>`;
const head = (title, { preload = '' } = {}) => `<!doctype html>
<html lang="en-IN" class="no-js" data-motion="auto" data-tier="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)} · PLACEHOLDER · UB Photography (S2-014 prototype)</title>
<script>/* Stage A bootstrap stand-in (tiers.md §2.1; portfolio.md §0.2 read contract): JS flag, reduced motion, tier before first paint */
(function(d){var h=d.documentElement,q=location.search;h.className='js';
try{if(q.indexOf('motion=reduce')>-1||localStorage.getItem('ub.motion')==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches){h.setAttribute('data-motion','reduce');h.setAttribute('data-tier','4')}}catch(e){}})(document);</script>
<link rel="preload" href="assets/fonts/instrument-serif-400.woff2" as="font" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/shell.css">
<link rel="stylesheet" href="css/portfolio.css">
</head>`;
const header = (current = '') => `<p class="demo-banner" data-banner><b>PLACEHOLDER</b> · Demo site · brand facts and demo photographs are not UB Photography’s</p>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-surface="wall">
  <a class="wordmark" href="index.html" aria-label="UB Photography (placeholder wordmark), home">${wordmark()}</a>
  <nav class="nav-main" aria-label="Main">${NAV.map(([l, h]) => `<a href="${h}"${current === l ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
  <a class="btn-primary btn-contact" ${contactAttrs}>${I.chat}<span>Contact</span></a>
  <button class="btn-icon btn-menu" type="button" data-open-menu aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false"><span class="vh">Menu</span>${I.menu}</button>
</header>`;
const footer = () => `<footer class="site-footer" data-surface="wall">
  <div class="foot-inner">
    <div>
      <a class="wordmark" href="index.html" aria-label="UB Photography (placeholder wordmark), home">${wordmark()}</a>
      <p class="foot-fine">Typographic wordmark ${PH()} until the owner supplies a logo. Photography and films · serving city and region ${PH()}</p>
    </div>
    <nav class="foot-nav" aria-label="Footer"><ul role="list">${[...NAV, ['Contact', '#contact']].map(([l, h]) => `<li><a href="${h}"${l === 'Contact' ? ' data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false"' : ''}>${l}</a></li>`).join('')}<li><a href="#main"><span class="fl">Privacy</span><span class="ph">Draft</span></a></li><li><a href="#main"><span class="fl">Image copyright</span><span class="ph">Draft</span></a></li></ul></nav>
    <div>
      <p class="foot-contact"><span>WhatsApp, Call and Email: +91 XXXXX XXXXX · owner email ${PH()}</span></p>
      <p class="foot-fine">Instagram · YouTube ${PH('Placeholder handles')}</p>
      <div class="foot-group">${motionSwitch('fms')}</div>
    </div>
    <div class="foot-wide">
      <p class="foot-fine">Demo photographs: CC0 1.0 via Wikimedia Commons (originally Unsplash); photographers are credited on each image. They are not UB Photography’s work ${PH()}.</p>
      <p class="foot-fine">© 2026 copyright holder ${PH()}</p>
    </div>
  </div>
</footer>`;
const dialogs = ({ viewer = false } = {}) => `<dialog class="sheet" id="contact-sheet" aria-labelledby="sheet-title" data-surface="paper">
  <div class="grab" aria-hidden="true"></div>
  <div class="sheet-head"><h2 id="sheet-title">Start a conversation</h2><button class="btn-icon" type="button" data-close><span class="vh">Close</span>${I.close}</button></div>
  ${channelRows()}
  <p class="note" role="status" aria-live="polite" data-note></p>
  <p class="foot">Serving city and region ${PH()} · typical reply time ${PH()}</p>
</dialog>
<dialog class="menu" id="site-menu" aria-label="Menu" data-surface="paper">
  <div class="menu-head"><span class="wordmark" aria-hidden="true">${wordmark()}</span><button class="btn-icon" type="button" data-close><span class="vh">Close menu</span>${I.close}</button></div>
  <nav aria-label="Menu"><ul role="list">${[...NAV, ['Contact', '#contact']].map(([l, h]) => `<li><a href="${h}" data-close-nav${l === 'Contact' ? ' data-open-sheet' : ''}>${l}</a></li>`).join('')}</ul></nav>
  <p class="menu-chan"><a class="btn-line" href="#contact" data-ph-channel="WhatsApp">WhatsApp</a><a class="btn-line" href="#contact" data-ph-channel="Call">Call</a><a class="btn-line" href="#contact" data-ph-channel="Email">Email</a></p>
  <p class="note" role="status" aria-live="polite" data-note></p>
  <p class="menu-social">Instagram · YouTube ${PH('Placeholder handles')}</p>
  ${motionSwitch('mms')}
</dialog>${viewer ? viewerDialog() : ''}`;

// ---------- the gallery viewer (design/ui/pages/project/viewer.md; components/viewer.md ds-v1.1 + DA-6) ----------
const viewerDialog = () => `
<dialog class="viewer" id="viewer" aria-label="Photo viewer" data-surface="ink" data-viewer>
  <div class="v-top">
    <p class="v-count" aria-hidden="true"><span data-vn>1</span> of <span data-vt>1</span></p>
    <button class="v-play" type="button" data-vplay><span class="g g-play">${I.play}</span><span class="g g-pause">${I.pause}</span><span class="w" data-vplay-word>Play</span><span class="vh"> slideshow</span></button>
    <button class="btn-icon v-zoom" type="button" data-vzoom aria-label="Zoom in"><span class="g g-zin">${I.zin}</span><span class="g g-zout">${I.zout}</span></button>
    <button class="btn-icon v-close" type="button" data-vclose aria-label="Close viewer" autofocus>${I.close}</button>
  </div>
  <div class="v-photo" data-vphoto aria-describedby="v-cap-text"></div>
  <div class="v-cap" data-vcap><div class="v-cap-in"><p class="v-cap-text" id="v-cap-text" data-vcaptext></p><p class="v-cues" aria-hidden="true" data-vcues></p><p class="v-ferr" data-vferr></p><p class="v-credit" data-vcredit></p></div><button class="v-more" type="button" data-vmore aria-expanded="false" aria-controls="v-cap-text" hidden>More</button></div>
  <div class="v-nav">
    <button class="btn-icon v-prev" type="button" data-vprev aria-label="Previous photograph">${I.prev}</button>
    <div class="v-mid" data-vmid></div>
    <button class="btn-icon v-next" type="button" data-vnext aria-label="Next photograph">${I.next}</button>
  </div>
  <p class="vh" aria-live="polite" data-vslide></p>
  <p class="vh" aria-live="polite" data-vstatus></p>
  <p class="vh" id="v-film-note">Unavailable while this film is open. Step to another item to use it.</p>
  <div class="v-sizer" aria-hidden="true" data-vsizer></div>
</dialog>`;

const page = (file, title, mainHtml, { current = '', preload = '', viewer = false, bodyClass = '' } = {}) => {
  writeFileSync(join(root, file), `${head(title, { preload })}
<body class="${bodyClass}">
${header(current)}
<main id="main" tabindex="-1">
${mainHtml}
</main>
${footer()}
${dialogs({ viewer })}
<script src="js/shell.js" defer></script>
<script src="js/portfolio.js" defer></script>
</body>
</html>
`);
  return file;
};
const specTag = (t) => `<p class="spec-tag" aria-hidden="true"><b>SPECIMEN</b> · ${t} · prototype label, not part of the design</p>`;
const secHead = ({ room = '', id, title, intro = '', tag = 'h2', extra = '' }) => `<header class="sec-head">${room ? `<p class="room t-label">${room}</p>` : ''}<${tag} id="${id}" class="${tag === 'h1' ? 't-xl' : 't-l'}">${title}</${tag}>${intro ? `<p class="intro">${intro}</p>` : ''}${extra}</header>`;

// ---------- project card (components/project-card.md) ----------
const card = (s, { tid, sizes = '(min-width: 1024px) 28vw, (min-width: 768px) 45vw, (min-width: 768px) calc(100vw - 64px), 300px', next = false, eager = false } = {}) => `<a class="card" href="project.html" aria-label="${esc(`${next ? 'Next story, ' : ''}${catNo(s.n)}, ${s.title}`)}" aria-describedby="${tid}-m">
      <div class="mat ratio-45-wrap">${imgTag(s.img, '4x5', sizes, { alt: '', cls: 'ratio-45', eager })}</div>
      <div class="wall-label"><span class="no-row">${next ? '<span class="nx">Next</span> · ' : ''}<span class="no">${catNo(s.n)}</span> · ${esc(s.cat)}</span><h3 class="t-m" id="${tid}">${esc(s.title)}</h3><span class="meta" id="${tid}-m">${esc(s.cat)} · ${s.year} · location ${PH('Placeholder project')}</span><span class="link-view">View the story ${I.arrow}</span></div>
    </a>
    <p class="credit card-credit">${credit(s.img)}</p>`;
const row = (s, k, tid) => `<a class="wi-row" href="project.html" aria-label="${esc(`${catNo(s.n)}, ${s.title}`)}" aria-describedby="${tid}-m">
      <span class="wi-pos" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span>
      <span class="wi-txt"><span class="wi-title t-s">${esc(s.title)}</span><span class="wi-meta" id="${tid}-m"><span class="no">${catNo(s.n)}</span> · ${esc(s.cat)} · ${s.year} ${PH()}</span></span>
      <span class="wi-thumb">${imgTag(s.img, '4x5', '(min-width: 768px) 80px, 64px', { alt: '', minW: 320 })}</span>
    </a>`;

// ---------- 1. work.index (grid | list) ----------
const filterRow = (current = 'all') => `<nav class="filter-row" aria-label="Browse by collection"><ul class="chips" role="list"><li><a href="work.html"${current === 'all' ? ' aria-current="page"' : ''}>All work</a></li>${COLLECTIONS.map(([t, slug]) => `<li><a href="collection.html#${slug}"${current === slug ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>`;
const workIndex = ({ layout = 'grid', theme = 'wall', id = 'wi', tag = 'h2', filter = true, items = STORIES, pageSize = 12, empty = false } = {}) => {
  const headHtml = secHead({ room: tag === 'h1' ? '' : 'All work', id: `${id}-h`, title: 'Work', tag, intro: `Every story, newest hung first. ${PH('Placeholder intro')}` });
  if (empty) return `<section id="${id}" class="work-index" data-surface="${theme}" aria-labelledby="${id}-h">${headHtml}
  <div class="wi-empty"><p class="t-body-l">New work is being hung. Meanwhile, start a conversation.</p><p><a class="btn-line" ${contactAttrs}>Contact</a></p></div></section>`;
  const shown = items.slice(0, pageSize), rest = items.slice(pageSize);
  const li = (s, k) => layout === 'list' ? `<li>${row(s, k, `${id}-r${k}`)}</li>` : `<li class="card-item">${card(s, { tid: `${id}-t${k}`, eager: k === 0 && tag === 'h1' })}</li>`;
  return `<section id="${id}" class="work-index wi--${layout}" data-surface="${theme}" aria-labelledby="${id}-h" data-loadmore>${headHtml}
  ${filter ? filterRow() : ''}
  <ol class="${layout === 'list' ? 'wi-list' : 'cards cards--grid'}" role="list" data-lm-list>${shown.map(li).join('')}${rest.map((s, k) => li(s, k + pageSize).replace(/^<li/, '<li hidden data-lm-more')).join('')}</ol>
  ${rest.length ? `<div class="lm-row"><p class="lm-count" data-lm-count aria-live="polite">Showing ${shown.length} of ${items.length} stories</p><button class="btn-line" type="button" data-lm-btn>Show more work</button></div>` : `<p class="lm-count lm-count--end">All ${items.length} stories are shown.</p>`}
</section>`;
};

// ---------- 2. collection.projects (grid | list | mosaic) ----------
const collectionProjects = ({ layout = 'grid', theme = 'wall', id = 'cp', items = [S(4), S(8), S(11), S(13)], showCount = true, title = 'Stories in this collection' } = {}) => {
  const headHtml = secHead({ room: 'Room I', id: `${id}-h`, title, extra: showCount ? `<p class="count t-label" >${items.length} stories ${PH()}</p>` : '' });
  const li = (s, k) => layout === 'list' ? `<li>${row(s, k, `${id}-r${k}`)}</li>` : `<li class="card-item">${card(s, { tid: `${id}-t${k}`, sizes: layout === 'mosaic' && k === 0 ? '(min-width: 1024px) 55vw, (min-width: 768px) 90vw, (min-width: 768px) calc(100vw - 64px), 300px' : undefined })}</li>`;
  return `<section id="${id}" class="collection-projects cp--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">${headHtml}
  <ol class="${layout === 'list' ? 'wi-list' : `cards cards--${layout === 'mosaic' ? 'mosaic' : 'grid'}`}" role="list">${items.map(li).join('')}</ol>
  <div class="sec-end"></div>
</section>`;
};

// ---------- film facade (shared by film.feature, films.index feature-first, story film items) ----------
const filmFacade = (f, { id, state = 'poster', sizes = '(min-width: 1440px) 1100px, (min-width: 1024px) 80vw, (min-width: 768px) calc(100vw - 64px), 300px', eager = false, priority = false, wide = false } = {}) => {
  const P = largest(f.poster, '16x9');
  const yt = f.provider === 'youtube';
  return `<div class="film${wide ? ' film--wide' : ''}" data-film data-state="${state}" data-provider="${f.provider}" id="${id}">
    <div class="film-mat">
      <div class="film-frame">
        <img class="film-poster" style="--wait:${R[f.poster].dom}" src="assets/img/${pick(f.poster, '16x9', 828).file}" srcset="${srcset(f.poster, '16x9')}" sizes="${sizes}" width="${P.w}" height="${P.h}" alt="Poster for the film ${esc(f.title)}: ${esc(ALT(f.poster))}"${priority ? ' fetchpriority="high"' : ''}${eager ? '' : ' loading="lazy"'} decoding="async">
      </div>
      <div class="film-bar" data-filmbar>
        <div class="fb-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="21" aria-valuetext="0:42 of ${f.dur}"><span class="fb-track" aria-hidden="true"><span class="fb-fill"></span><span class="fb-knob"></span></span></div>
        <button class="btn-icon fb-play" type="button" data-fb-play aria-label="Pause film"><span class="g g-pause">${I.pause}</span><span class="g g-play">${I.play}</span></button>
        <p class="fb-time" aria-hidden="true"><span data-fb-t>0:42</span><span class="fb-total"> / ${f.dur}</span></p>
        <span class="fb-gap"></span>
        <button class="btn-icon fb-cc" type="button" data-fb-cc aria-pressed="false" aria-label="Captions">${I.cc}</button>
        <button class="btn-icon fb-vol" type="button" data-fb-vol aria-pressed="false" aria-label="Mute">${I.vol}</button>
        <button class="btn-icon fb-full" type="button" aria-label="Full screen">${I.full}</button>
      </div>
      <p class="film-cues" aria-hidden="true" data-fb-cues><span class="cue-off">Captions are off</span><span class="cue-on">[Placeholder caption cue: no demo video or caption track is licensed]</span></p>
    </div>
    <div class="film-under">
      <button class="play-pill film-pill" type="button" data-film-play aria-describedby="${id}-yt"><span class="pi">${I.play}</span><span class="pl" data-pill-label>Play film ${f.dur}</span></button>
      <p class="film-status vh" role="status" data-film-status></p>
      ${yt ? `<p class="film-yt t-fine" id="${id}-yt">Plays from YouTube (youtube-nocookie.com). Nothing loads from YouTube until you press Play.</p>` : `<span hidden id="${id}-yt"></span>`}
      <p class="film-err t-fine" data-film-err>This film could not be played. Check your connection and try again. <button class="btn-text" type="button" data-film-retry>Try again</button></p>
    </div>
  </div>`;
};

// ---------- 3. films.index (grid | list | feature-first); themes ink, smoke ----------
const filmCard = (f, k, id, { eager = false } = {}) => {
  const s = S(f.story); const P = largest(f.poster, '16x9');
  return `<li><a class="film-card" href="project.html#film" aria-label="${esc(`${f.title}, film, ${f.dur}`)}" aria-describedby="${id}-m${k}">
    <span class="mat"><img style="--wait:${R[f.poster].dom}" src="assets/img/${pick(f.poster, '16x9', 640).file}" srcset="${srcset(f.poster, '16x9')}" sizes="(min-width: 1024px) 28vw, (min-width: 768px) 45vw, (min-width: 768px) calc(100vw - 64px), 300px" width="${P.w}" height="${P.h}" alt=""${eager ? '' : ' loading="lazy"'} decoding="async"></span>
    <span class="wall-label"><span class="no-row">Film · ${f.dur}${f.provider === 'youtube' ? ' · YouTube' : ''}</span><span class="t-m fc-title">${esc(f.title)}</span><span class="meta" id="${id}-m${k}">From story <span class="no">${catNo(s.n)}</span> · ${esc(s.cat)} · ${s.year} ${PH()}</span><span class="link-view">Watch in the story ${I.arrow}</span></span>
  </a><p class="credit card-credit">Poster: ${credit(f.poster)}</p></li>`;
};
const filmRow = (f, k, id) => {
  const s = S(f.story);
  return `<li><a class="wi-row fi-row" href="project.html#film" aria-label="${esc(`${f.title}, film, ${f.dur}`)}" aria-describedby="${id}-m${k}">
    <span class="wi-pos" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span>
    <span class="wi-txt"><span class="wi-title t-s">${esc(f.title)}</span><span class="wi-meta" id="${id}-m${k}">Film · ${f.dur} · from <span class="no">${catNo(s.n)}</span> ${PH()}</span></span>
    <span class="wi-thumb fi-thumb">${imgTag(f.poster, '16x9', '(min-width: 768px) 128px, 96px', { alt: '', minW: 640 })}</span>
  </a></li>`;
};
const filmsIndex = ({ layout = 'feature-first', theme = 'ink', id = 'fi', tag = 'h2', items = FILMS, eagerFirst = false } = {}) => {
  const headHtml = secHead({ room: tag === 'h1' ? '' : 'Room III', id: `${id}-h`, title: 'Films', tag, intro: `Short films from the stories. Nothing plays until you press Play. ${PH('Placeholder intro')}` });
  if (layout === 'feature-first') {
    const [f0, ...rest] = items; const s = S(f0.story);
    return `<section id="${id}" class="films-index fi--feature" data-surface="${theme}" aria-labelledby="${id}-h">${headHtml}
  <article class="fi-feature" aria-labelledby="${id}-ft">
    ${filmFacade(f0, { id: `${id}-film0`, eager: eagerFirst, priority: eagerFirst, wide: true })}
    <div class="fi-feature-label wall-label"><span class="no-row">Film · ${f0.dur} · from story <span class="no">${catNo(s.n)}</span></span><h3 class="t-m" id="${id}-ft">${esc(f0.title)}</h3><p class="cap">A short film about the hands, the henna and the gold. ${PH('Placeholder synopsis')}</p><p class="credit">Poster: ${credit(f0.poster)}</p><a class="link-view" href="project.html">Read the story ${I.arrow}</a></div>
  </article>
  <ul class="fi-grid" role="list">${rest.map((f, k) => filmCard(f, k, id)).join('')}</ul>
  <div class="sec-end"></div>
</section>`;
  }
  return `<section id="${id}" class="films-index fi--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">${headHtml}
  <ul class="${layout === 'list' ? 'wi-list' : 'fi-grid'}" role="list">${items.map((f, k) => layout === 'list' ? filmRow(f, k, id) : filmCard(f, k, id, { eager: eagerFirst && k === 0 })).join('')}</ul>
  <div class="sec-end"></div>
</section>`;
};

// ---------- chapter heading (section-heading.md chapter variant; chapter-bar.md §7) ----------
const chapterHead = (ch, k, total) => `<header class="chapter-head"><p class="ch-count t-label">Chapter ${k + 1} of ${total}</p><h2 class="t-m ch-title" id="chapter-${ch.anchor}" tabindex="-1">${esc(ch.label)}</h2></header>`;

// ---------- 4. text.block (narrow | standard | two-column) ----------
const TEXT = [
  `The morning began quietly, with spices laid out and the family arriving in twos and threes. ${PH('Placeholder story text')}`,
  'This paragraph stands in for the owner’s own words about the day: what mattered, who was there and how the light changed. It is written at reading size, 17 px at 390, and never set over a photograph.',
  'A third paragraph shows the measure: lines stay under 64 characters, so long passages remain comfortable on a phone held in one hand.',
];
const textBlock = ({ layout = 'standard', theme = 'wall', id = 'tb', heading = 'About this story', level = 2, paras = 2, chapter = null, text = null } = {}) => {
  const hTag = chapter ? 'h3' : `h${level}`;
  return `<section id="${id}" class="text-block tb--${layout}" data-surface="${theme}" aria-labelledby="${chapter ? `chapter-${chapter.ch.anchor}` : `${id}-h`}"${chapter ? ' data-chapter-start' : ''}>
  ${chapter ? chapterHead(chapter.ch, chapter.k, chapter.total) : ''}
  <div class="tb-in">${heading ? `<${hTag} id="${id}-h" class="${hTag === 'h2' ? 't-m' : 't-s'} tb-h">${esc(heading)}</${hTag}>` : ''}<div class="tb-body">${(text || TEXT).slice(0, paras).map((p) => `<p>${p}</p>`).join('')}</div></div>
</section>`;
};

// ---------- 5. story.media (full-bleed | inset | offset-left | offset-right | pair | triptych) ----------
const storyMedia = ({ layout = 'inset', theme = 'wall', id = 'sm', items = ['product-spices-flatlay-dark'], captions = 'below', chapter = null, eager = false, portrait = false } = {}) => {
  const n = items.length;
  const pos = n === 2 ? ['Left', 'Right'] : n === 3 ? ['First', 'Second', 'Third'] : [''];
  let prints;
  if (layout === 'full-bleed') {
    // Whole frame (orig ladder, or the 2x3 portrait stand-in). Layout width is set by CSS (--ar + height cap; --ar sits on the
    // figure so the wall label can take the narrowed print's width at >= 1024, story.media.md §2.1, DEF-S2-014-12); sizes only
    // chooses the file: >= 768 the real rendered width (track, container, or height cap x ratio); < 768 a 300px density
    // cap so a DPR 2.75 phone takes the 828 w rung (story.media.md §6). DEF-S2-014-01.
    const asp = portrait ? '2x3' : 'orig';
    const O = largest(items[0], asp);
    const ar = (O.w / O.h).toFixed(4);
    const sizes = `(min-width: 1024px) min(1308px, calc(100vw - 132px), calc((100vh - 200px) * ${ar})), (min-width: 768px) min(calc(100vw - 32px), calc((100vh - 200px) * ${ar})), 300px`;
    prints = `<div class="mat sm-wide"><img style="--wait:${R[items[0]].dom}" src="assets/img/${pick(items[0], asp, 828).file}" srcset="${srcset(items[0], asp)}" sizes="${sizes}" width="${O.w}" height="${O.h}" alt="${esc(ALT(items[0]))}${portrait ? ' (portrait crop, layout test)' : ''}"${eager ? '' : ' loading="lazy"'} decoding="async"></div>`;
  } else {
    const sz = n === 1 ? '(min-width: 1024px) 42vw, (min-width: 768px) 75vw, (min-width: 768px) calc(100vw - 64px), 300px' : n === 2 ? '(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 45vw' : '(min-width: 1024px) 24vw, (min-width: 768px) 30vw, 45vw';
    prints = items.map((it, k) => `<div class="mat sm-p sm-p${k + 1}">${imgTag(it, '4x5', n === 3 && k === 0 ? '(min-width: 1024px) 24vw, (min-width: 768px) 30vw, (min-width: 768px) calc(100vw - 64px), 300px' : sz, { cls: 'ratio-45', eager })}</div>`).join('');
  }
  const label = captions === 'none' ? '' : `<figcaption class="wall-label sm-label">${items.map((it, k) => `<span class="cap">${pos[k] ? `<span class="pos">${pos[k]}:</span> ` : ''}${esc(CAP[it] || 'A demonstration photograph.')} ${PH('Placeholder caption')}</span>`).join('')}<span class="credit">${items.map((it) => credit(it)).join('<br>')}</span></figcaption>`;
  return `<section id="${id}" class="story-media sm--${layout} sm-n${n}" data-surface="${theme}"${chapter ? ` aria-labelledby="chapter-${chapter.ch.anchor}" data-chapter-start` : ` aria-label="Photographs"`}>
  ${chapter ? chapterHead(chapter.ch, chapter.k, chapter.total) : ''}
  <figure class="sm-fig"${layout === 'full-bleed' ? ` style="--ar:${largest(items[0], portrait ? '2x3' : 'orig').w} / ${largest(items[0], portrait ? '2x3' : 'orig').h}"` : ''}><div class="sm-prints">${prints}</div>${label}</figure>
</section>`;
};

// ---------- 6. gallery.grid (masonry | uniform | filmstrip | editorial) + viewer data ----------
const galleryItem = (it) => {
  if (typeof it === 'object' && it.video) {
    const O = largest(it.poster, 'orig');
    return { kind: 'film', poster: it.poster, title: it.title, dur: it.dur, alt: `Poster for the film ${it.title}: ${ALT(it.poster)}`, caption: it.caption || '', credit: `Poster: ${creditTxt(it.poster)}`, dom: R[it.poster].dom, src: `assets/img/${pick(it.poster, 'orig', 828).file}`, srcset: srcset(it.poster, 'orig'), w: O.w, h: O.h };
  }
  const n = typeof it === 'object' ? it.img : it; const O = largest(n, 'orig');
  return { kind: 'photo', name: n, alt: ALT(n), caption: (typeof it === 'object' && it.caption) || CAP[n] || '', credit: creditTxt(n), dom: R[n].dom, src: `assets/img/${pick(n, 'orig', 828).file}`, srcset: srcset(n, 'orig'), w: O.w, h: O.h };
};
const galleryGrid = ({ layout = 'uniform', theme = 'wall', id = 'gg', heading = 'All photographs', items, chapter = null, viewer = true, cap } = {}) => {
  const data = items.map(galleryItem);
  const total = data.length;
  const capN = cap ?? (layout === 'uniform' ? 12 : Infinity);
  const over = layout === 'uniform' && total > capN;
  const tiles = data.map((d, k) => {
    const hiddenTile = over && k >= capN; const plus = over && k === capN - 1;
    const asp = layout === 'masonry' || (layout === 'editorial' && k % 3 === 0) ? 'orig' : '4x5';
    const thumbName = d.kind === 'film' ? d.poster : d.name;
    const sizes = layout === 'filmstrip' ? '(min-width: 1024px) 220px, (min-width: 768px) 180px, 140px' : layout === 'masonry' ? '(min-width: 1024px) 24vw, (min-width: 768px) 31vw, 47vw' : layout === 'editorial' ? (k % 3 === 0 ? '(min-width: 1024px) 60vw, (min-width: 768px) calc(100vw - 40px), 300px' : '(min-width: 1024px) 30vw, 45vw') : '(min-width: 1024px) 14vw, (min-width: 768px) 22vw, 31vw';
    const name = d.kind === 'film' ? `Play film ${k + 1} of ${total} in the viewer: ${d.title}, ${d.dur}` : `Open photograph ${k + 1} of ${total} in the viewer: ${d.alt}`;
    const im = imgTag(thumbName, asp, sizes, { alt: viewer ? '' : d.alt, minW: 320 });
    const filmStrip = d.kind === 'film' ? `<span class="gt-film" aria-hidden="true">Film · ${d.dur}</span>` : '';
    if (hiddenTile) return '';
    if (plus) return `<li class="gt-li"><button class="gt gt-plus" type="button" data-vopen="${id}" data-index="${k}" aria-label="Show ${total - capN + 1} more photographs in the viewer"><span class="plus t-m">+${total - capN + 1}</span></button></li>`;
    if (!viewer) return `<li class="gt-li"><figure class="gt gt-fig">${im}<figcaption class="t-fine">${esc(d.caption)}</figcaption></figure></li>`;
    return `<li class="gt-li${asp === 'orig' ? ' gt-whole' : ''}"><button class="gt${d.kind === 'film' ? ' gt-video' : ''}" type="button" data-vopen="${id}" data-index="${k}" aria-label="${esc(name)}">${im}${filmStrip}</button></li>`;
  }).join('');
  const headId = chapter ? `chapter-${chapter.ch.anchor}` : `${id}-h`;
  return `<section id="${id}" class="gallery gg--${layout}" data-surface="${theme}" aria-labelledby="${headId}"${chapter ? ' data-chapter-start' : ''}>
  ${chapter ? chapterHead(chapter.ch, chapter.k, chapter.total) : ''}
  <header class="gg-head">${heading ? `<${chapter ? 'h3' : 'h2'} class="${chapter ? 't-s' : 't-m'}" id="${id}-h">${esc(heading)}</${chapter ? 'h3' : 'h2'}>` : ''}<p class="gg-meta t-fine">${total} ${total === 1 ? 'item' : 'items'}${data.some((d) => d.kind === 'film') ? ', including a film' : ''} ${PH('Demo images')}</p></header>
  <ul class="gg-list" role="list" data-gallery="${id}" data-gallery-title="${esc(heading || 'Photographs')}">${tiles}</ul>
  ${viewer ? '<p class="gg-hint t-fine" aria-hidden="true">Tap a photograph to view it full screen.</p>' : ''}
  ${viewer ? `<script type="application/json" data-gallery-items="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}
</section>`;
};

// ---------- 7. film.feature (full-bleed | inset); themes ink, smoke ----------
const filmFeature = ({ layout = 'inset', theme = 'ink', id = 'film', f = FILMS[4], state = 'poster', chapter = null, synopsis = true } = {}) => `<section id="${id}" class="film-feature ff--${layout}" data-surface="${theme}" aria-labelledby="${chapter ? `chapter-${chapter.ch.anchor}` : `${id}-h`}"${chapter ? ' data-chapter-start' : ''}>
  ${chapter ? chapterHead(chapter.ch, chapter.k, chapter.total) : ''}
  <div class="ff-in">
    <div class="ff-media">${filmFacade(f, { id: `${id}-player`, state, wide: layout === 'full-bleed', sizes: layout === 'full-bleed' ? '(min-width: 1440px) 1344px, (min-width: 768px) calc(100vw - 24px), 300px' : undefined })}</div>
    <div class="ff-text wall-label"><span class="no-row">Film · ${f.dur}${f.provider === 'youtube' ? ' · YouTube' : ''}</span><${chapter ? 'h3' : 'h2'} class="t-m" id="${id}-h">${esc(f.title)}</${chapter ? 'h3' : 'h2'}>${synopsis ? `<p class="cap">A short film from the story: the light, the people arriving and the evening closing in. ${PH('Placeholder synopsis')}</p>` : ''}<p class="credit">Poster: ${credit(f.poster)} · Film: no demo video is licensed ${PH()}</p><p class="ff-links"><a class="link-view" href="#credits">Film credits ${I.arrow}</a><a class="link-view" href="#transcript-${id}" data-transcript>Transcript ${I.arrow}</a></p></div>
  </div>
</section>`;

// ---------- 8. project.credits (list | columns) ----------
const CREDITS = [['Photography', 'owner name'], ['Film', 'owner name'], ['Second camera', 'name to be supplied'], ['Edit and grade', 'name to be supplied'], ['Date', 'February 2026'], ['Location', 'city, India']];
const projectCredits = ({ layout = 'list', theme = 'wall', id = 'credits', client = false } = {}) => `<section id="${id}" class="credits cr--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">
  <div class="cr-in"><h2 class="t-m" id="${id}-h">Credits</h2>
  <dl class="cr-list">${[...CREDITS, ...(client ? [['Client', 'shown only with permission']] : [])].map(([r, n]) => `<div class="cr-row"><dt class="t-label">${r}</dt><dd>${esc(n)} ${PH()}</dd></div>`).join('')}</dl></div>
</section>`;

// ---------- 9. project.next (banner | card) ----------
const projectNext = ({ layout = 'banner', theme = 'smoke', id = 'next', s = S(2) } = {}) => {
  if (layout === 'card') return `<section id="${id}" class="next nx--card" data-surface="${theme}" aria-labelledby="${id}-h"><h2 class="vh" id="${id}-h">Next story</h2><div class="nx-card-in">${card(s, { tid: `${id}-t`, next: true, sizes: '(min-width: 1024px) 40vw, (min-width: 768px) 60vw, (min-width: 768px) calc(100vw - 64px), 300px' })}</div><div class="sec-end"></div></section>`;
  return `<section id="${id}" class="next nx--banner" data-surface="${theme}" aria-labelledby="${id}-h">
  <h2 class="vh" id="${id}-h">Next story</h2>
  <a class="nx-link" href="project.html" aria-label="${esc(`Next story, ${catNo(s.n)}, ${s.title}`)}" aria-describedby="${id}-m">
    <span class="mat nx-print">${imgTag(s.img, '4x5', '(min-width: 1024px) 240px, (min-width: 768px) 160px, 96px', { alt: '', cls: 'ratio-45', minW: 320 })}</span>
    <span class="nx-txt"><span class="no-row t-label"><span class="nx">Next</span> · <span class="no">${catNo(s.n)}</span> · ${esc(s.cat)}</span><span class="t-m nx-title">${esc(s.title)}</span><span class="meta" id="${id}-m">${s.year} ${PH('Placeholder project')}</span><span class="link-view">View the next story ${I.arrow}</span></span>
  </a>
  <p class="credit nx-credit">${credit(s.img)}</p>
</section>`;
};

// ---------- reused approved home types (rendered, specs not edited): hero.cinematic framed, contact.cta ----------
const storyHero = ({ s = S(1), id = 'hero', kicker, sub, priority = true, h = 'h1', title } = {}) => `<section class="hero hero--framed story-hero" data-surface="wall" aria-labelledby="${id}-h">
  <figure class="hero-print"><div class="mat">${picArt(s.img, '(min-width: 768px) calc(100vw - 24px), 300px', '(min-width: 1440px) 1100px, 80vw', { eager: true, priority })}</div>
  <figcaption class="wall-label"><span class="no-row"><span class="no">${catNo(s.n)}</span> · ${esc(s.cat)}</span><span class="credit">${credit(s.img)}</span></figcaption></figure>
  <div class="hero-text"><p class="kicker t-label">${kicker ?? `${esc(s.cat)} · ${s.year} · location ${PH()}`}</p><${h} id="${id}-h" class="t-xl">${esc(title ?? s.title)}</${h}><p class="t-body-l measure">${sub ?? `A wedding told in six chapters, from the first spices to the last bouquet. ${PH('Placeholder subhead')}`}</p></div>
</section>`;
const contactCta = ({ layout = 'inline', theme = 'ink', id = 'contact', heading = 'Planning something like this?' } = {}) => {
  if (layout === 'banner') return `<section id="${id}" class="cta-band cta-band--banner" data-surface="${theme}" aria-labelledby="${id}-h"><div class="banner-row"><div><p class="kicker t-label">Visitors’ desk</p><h2 id="${id}-h" class="t-l">${heading}</h2></div><div>${channelRows(true)}<a class="link-view" ${contactAttrs}>More ways to reach us ${I.arrow}</a><p class="note" role="status" aria-live="polite" data-note></p></div></div></section>`;
  return `<section id="${id}" class="cta-band cta-band--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">
  <div class="cta-inner">
    <div><p class="kicker t-label">Visitors’ desk</p><h2 id="${id}-h" class="t-l">${heading}</h2><p class="body">WhatsApp is usually quickest. Every channel reaches the photographer directly. ${PH('Placeholder copy')}</p></div>
    <div>${channelRows()}<p class="note" role="status" aria-live="polite" data-note></p></div>
  </div>
</section>`;
};

// ---------- chapter bar (components/chapter-bar.md ds-v1.1) ----------
const slug = (l) => l.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const chapterBar = (chs) => `<nav class="chapter-bar" aria-label="Chapters" data-surface="wall" data-chapter-bar><ul class="chips" role="list">${chs.map((c, i) => `<li><a id="chip-${i + 1}" href="#chapter-${c.anchor}">${esc(c.label)}</a></li>`).join('')}</ul></nav>`;
const mkChapters = (labels) => labels.map((label) => ({ label, anchor: slug(label) }));

// ---------- pages ----------
const lcpPreload = (n) => `<link rel="preload" as="image" href="assets/img/${pick(n, '4x5', 828).file}" imagesrcset="${srcset(n, '4x5')}" imagesizes="300px" media="(max-width: 1023.98px)" fetchpriority="high">\n`;
const pages = [];

// Project story (No. 01): six ceremony chapters; every photograph appears once on the page (30 distinct).
const CH6 = mkChapters(['Haldi', 'Mehendi', 'Sangeet', 'Baraat', 'Pheras', 'Reception']);
const RECEPTION = ['architecture-jal-mahal-jaipur', 'architecture-ranakpur-carved-dome', 'architecture-weathered-pots-window', 'architecture-brick-arcade-dehradun', 'landscape-tea-hill-munnar', 'landscape-clouds-over-forest-hills', 'landscape-gurudongmar-lake-peaks', { img: 'landscape-manali-forested-peaks', caption: LONGCAP }, { video: true, poster: 'texture-rippled-dunes-monochrome', title: 'The evening, in motion', dur: '0:42', caption: 'A short clip from the evening. Never plays on its own.' }, 'landscape-chandrashila-stone-hut', 'landscape-desert-dunes-blue-sky', 'landscape-coastal-town-sepia-sky', 'product-leather-duffel-bag', 'product-skillet-flatlay-wood', 'product-charred-tomato-skillet'];
const FILMSTRIP = ['event-sparkler-sparks-dark', 'event-lamp-flame-dark', 'texture-dark-leaves', 'product-wire-wrapped-pendant', 'texture-submerged-wood'];
const projectMain = (chs, { variant = 'six' } = {}) => {
  const ch = (k) => ({ ch: chs[k], k, total: chs.length });
  const intro = textBlock({ id: 'intro', heading: 'About this story', paras: 2 });
  if (variant === 'six') return [
    storyHero(),
    '<div class="story-body">',
    chapterBar(chs),
    intro,
    storyMedia({ id: 's-haldi', layout: 'inset', items: ['product-spices-flatlay-dark'], chapter: ch(0) }),
    textBlock({ id: 't-haldi', layout: 'narrow', heading: '', paras: 1 }),
    storyMedia({ id: 's-mehendi', layout: 'pair', items: ['wedding-mehndi-hands-ritual-plate', 'wedding-floral-wreath-fence'], chapter: ch(1) }),
    storyMedia({ id: 's-sangeet', layout: 'full-bleed', items: ['event-paper-lanterns-canopy'], chapter: ch(2) }),
    galleryGrid({ id: 'g-sangeet', layout: 'filmstrip', heading: 'The evening', items: FILMSTRIP }),
    filmFeature({ id: 'film', layout: 'inset', f: FILMS[4], chapter: ch(3), theme: 'ink' }),
    storyMedia({ id: 's-pheras', layout: 'triptych', items: ['wedding-rings-succulent', 'wedding-bridal-bouquet-roses', 'wedding-bouquet-pastel-roses'], chapter: ch(4) }),
    textBlock({ id: 't-pheras', layout: 'standard', heading: 'The vows', level: 3, paras: 2 }),
    galleryGrid({ id: 'g-reception', layout: 'uniform', heading: 'All photographs from the evening', items: RECEPTION, chapter: ch(5) }),
    '<div data-story-end></div></div>',
    projectCredits({}),
    contactCta({ layout: 'inline', theme: 'ink', id: 'contact', heading: 'Planning a wedding like this?' }),
    projectNext({ layout: 'banner' }),
  ].join('\n');
  // stress variants: 2 chapters, or 12 chapters with 40-character labels
  return [storyHero(), '<div class="story-body">', chapterBar(chs), intro, ...chs.map((c, k) => k % 2 === 0
    ? storyMedia({ id: `s${k}`, layout: 'inset', items: [['product-spices-flatlay-dark', 'wedding-mehndi-hands-ritual-plate', 'event-lamp-flame-dark', 'wedding-rings-succulent', 'architecture-jal-mahal-jaipur', 'landscape-tea-hill-munnar'][(k / 2) % 6]], chapter: ch(k) })
    : textBlock({ id: `t${k}`, heading: '', paras: 2, chapter: ch(k) })), '<div data-story-end></div></div>', projectCredits({ layout: 'columns' }), contactCta({ layout: 'inline', id: 'contact' }), projectNext({ layout: 'card' })].join('\n');
};
pages.push(page('project.html', 'Project story No. 01 (six chapters)', projectMain(CH6), { current: 'Work', preload: lcpPreload('wedding-hands-held-ceremony'), viewer: true }));
pages.push(page('project-2ch.html', 'Project story, 2 chapters', projectMain(mkChapters(['Ceremony', 'Reception']), { variant: 'stress' }), { current: 'Work', preload: lcpPreload('wedding-hands-held-ceremony') }));
const L40 = ['Haldi at the family home, early morning', 'Mehendi in the courtyard under the neem', 'Sangeet night: songs from both families', 'Baraat through the old lane to the venue', 'Pheras around the fire, late in the eve', 'Vidaai at dawn, with the whole household', 'Reception on the terrace above the lake', 'Portraits of the couple in the garden', 'Details: jewellery, fabric and flowers', 'Family groups and the long dinner table', 'The dancing, from first song to the last', 'Morning after: breakfast and goodbyes'];
pages.push(page('project-12ch.html', 'Project story, 12 chapters × 40-character labels', projectMain(mkChapters(L40.map((l) => (l + ' '.repeat(40)).slice(0, 40).trimEnd())), { variant: 'stress' }), { current: 'Work', preload: lcpPreload('wedding-hands-held-ceremony') }));

// Work index
pages.push(page('work.html', 'Work', [workIndex({ id: 'wi', tag: 'h1', layout: 'grid' }), contactCta({ layout: 'banner', id: 'contact' })].join('\n'), { current: 'Work', preload: lcpPreload(S(1).img) }));
pages.push(page('work-list.html', 'Work (list layout)', [workIndex({ id: 'wi', tag: 'h1', layout: 'list' }), contactCta({ layout: 'banner', id: 'contact' })].join('\n'), { current: 'Work' }));
pages.push(page('work-empty.html', 'Work (empty state)', [workIndex({ id: 'wi', tag: 'h1', empty: true }), contactCta({ layout: 'banner', id: 'contact' })].join('\n'), { current: 'Work' }));

// Collection (Landscapes and travel)
const LAND = ['landscape-manali-forested-peaks', 'landscape-clouds-over-forest-hills', 'landscape-gurudongmar-lake-peaks', 'landscape-chandrashila-stone-hut', 'landscape-coastal-town-sepia-sky', 'landscape-desert-dunes-blue-sky', 'texture-rippled-dunes-monochrome'];
pages.push(page('collection.html', 'Collection: Landscapes and travel', [
  storyHero({ s: { ...S(4), img: 'landscape-tea-hill-munnar', cat: 'Collection' }, title: 'Landscapes and travel', kicker: `Collection iii · 4 stories ${PH()}`, sub: `Hills, high water and open sky. ${PH('Placeholder intro')}` }).replace(/<span class="no">No\. 04<\/span> · Collection/, '<span class="no">iii</span> · Collection'),
  textBlock({ id: 'c-intro', layout: 'narrow', heading: '', paras: 1, text: [`This paragraph stands in for the owner’s introduction to the landscape work: the places, the seasons and the patience the pictures took. ${PH('Placeholder collection intro')}`] }),
  collectionProjects({ layout: 'grid' }),
  galleryGrid({ id: 'g-land', layout: 'masonry', heading: 'Selected photographs', items: LAND }),
  contactCta({ layout: 'banner', id: 'contact', heading: 'Planning a journey like this?' }),
].join('\n'), { current: 'Work', preload: lcpPreload('landscape-tea-hill-munnar'), viewer: true }));

// Films
pages.push(page('films.html', 'Films', [filmsIndex({ id: 'fi', tag: 'h1', layout: 'feature-first', eagerFirst: true }), contactCta({ layout: 'banner', theme: 'wall', id: 'contact' })].join('\n'), { current: 'Films', preload: `<link rel="preload" as="image" href="assets/img/${pick(FILMS[0].poster, '16x9', 828).file}" imagesrcset="${srcset(FILMS[0].poster, '16x9')}" imagesizes="300px" media="(max-width: 1023.98px)" fetchpriority="high">\n` }));
pages.push(page('film-states.html', 'Film player states', `<header class="sec-head"><p class="room t-label">State specimens · film.feature / facade</p><h1 class="t-xl" id="spec-h">Film player states</h1><p class="intro">Each block is one state of the same facade, drawn statically so every state can be reviewed. No demo video is licensed, so the playing frame is the poster ${PH()}. Spec: design/ui/pages/films/player-states.md.</p></header>
${[['poster (default; may be the LCP)', 'poster', FILMS[4]], ['loading (after the tap; static disc, no spinner)', 'loading', FILMS[4]], ['playing, captions off', 'playing', FILMS[4]], ['playing, captions on', 'playing cc', FILMS[4]], ['paused', 'paused', FILMS[4]], ['ended (last frame stays)', 'ended', FILMS[4]], ['error (poster stays; text below, never over)', 'error', FILMS[4]], ['YouTube facade (beyond the Mux cap of 10)', 'poster', FILMS[3]]].map(([t, st, f], k) => specTag(`film.feature · inset · ink · state: ${t}`) + '\n' + filmFeature({ id: `fs${k}`, f, state: st, synopsis: false })).join('\n')}`));

// Watermark mock-ups (UD-004 F5): renditions at 1080 and 1920 w, 3 photos, plus the OG crop
const WM = [['landscape-desert-dunes-blue-sky', 'light (bright sky and sand)'], ['event-lamp-flame-dark', 'dark (near-black teal)'], ['architecture-ranakpur-carved-dome', 'busy (carved marble detail)']];
for (const w of [1080, 1920]) {
  writeFileSync(join(root, `wm-${w}.html`), `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Watermark mock-up at ${w} w · PLACEHOLDER (S2-014)</title><link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/watermark.css"></head><body class="wm-page">
<p class="wm-note"><b>PLACEHOLDER</b> · Watermark mock-up, ${w} w renditions · mark: typographic placeholder (owner logo to be supplied) · demo photographs CC0 1.0 via Wikimedia Commons · spec: design/ui/pages/project/watermark.md</p>
${WM.flatMap(([n, kind]) => [[n, kind, 'br'], [n, kind, 'bl']]).map(([n, kind, pos], k) => { const r = R[n].wm.find((x) => x.w === w); return `<figure class="wm-fig"><div class="wm-r wm-${pos}" style="width:${r.w}px;height:${r.h}px;--rw:${r.w}"><img src="assets/img/${r.file}" width="${r.w}" height="${r.h}" alt="${esc(ALT(n))}"><img class="wm-mark" src="assets/watermark/ub-mark-placeholder-1600.png" alt=""></div><figcaption>${w} × ${r.h} · ${kind} · position ${pos === 'br' ? 'bottom-right (default)' : 'bottom-left'} · mark ${Math.round(r.w * 0.14)} px wide (14 %), margin ${Math.round(r.w * 0.03)} px (3 %), opacity 0.55 · ${esc(creditTxt(n))}</figcaption></figure>`; }).join('\n')}
</body></html>`);
}
writeFileSync(join(root, 'wm-og.html'), `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Watermark on the OG crop · PLACEHOLDER (S2-014)</title><link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/watermark.css"></head><body class="wm-page">
<p class="wm-note"><b>PLACEHOLDER</b> · OG rendition 1200 × 630 (wm-og) · mark 168 px (14 %), margin 36 px (3 %), opacity 0.55 · right column: the same files at a typical WhatsApp link-preview width (300 px)</p>
${WM.map(([n, kind]) => { const r = R[n].og[0]; return `<figure class="wm-fig wm-og-row"><div class="wm-r wm-br" style="width:1200px;height:630px;--rw:1200"><img src="assets/img/${r.file}" width="1200" height="630" alt="${esc(ALT(n))}"><img class="wm-mark" src="assets/watermark/ub-mark-placeholder-1600.png" alt=""></div><div class="wm-r wm-br wm-small" style="width:300px;height:158px;--rw:300"><img src="assets/img/${r.file}" width="300" height="158" alt=""><img class="wm-mark" src="assets/watermark/ub-mark-placeholder-1600.png" alt=""></div><figcaption>OG 1200 × 630 · ${kind} · ${esc(creditTxt(n))}</figcaption></figure>`; }).join('\n')}
</body></html>`);
writeFileSync(join(root, 'wm-master.html'), `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:"Instrument Serif";src:url(assets/fonts/instrument-serif-400.woff2) format("woff2")}@font-face{font-family:"Instrument Sans";src:url(assets/fonts/instrument-sans-var.woff2) format("woff2");font-weight:400 700}html,body{margin:0;background:transparent}svg{display:block;width:1600px;height:897px}</style></head><body>${readFileSync(join(root, 'assets', 'watermark', 'ub-mark-placeholder.svg'), 'utf8').replace(/<style>[\s\S]*?<\/style>/, '<style>.t{fill:#FBF9F4;stroke:#1D1B17;stroke-linejoin:round;paint-order:stroke fill}</style>')}<p style="position:absolute;left:-9999px;font-family:Instrument Serif">UB</p><p style="position:absolute;left:-9999px;font-family:Instrument Sans;font-weight:650">PHOTOGRAPHY</p></body></html>`);

// ---------- specimen pages: every layout variant of the nine section types ----------
const specPage = (file, title, intro, blocks, opts = {}) => pages.push(page(file, title, `<header class="sec-head"><p class="room t-label">Section specimens</p><h1 class="t-xl" id="spec-h">${title}</h1><p class="intro">${intro}</p></header>\n${blocks.map(([t, html]) => specTag(t) + '\n' + html).join('\n')}`, opts));
specPage('s-work-index.html', 'work.index: grid, list, states', 'Layouts grid (default) and list; the collection link row (show_category_filter), the Show more work control and the empty state. Spec: design/ui/sections/work.index.md.', [
  ['work.index · grid · wall · page_size 4 of 14 (Show more work)', workIndex({ id: 'w1', pageSize: 4 })],
  ['work.index · list · smoke · page_size 12 of 14', workIndex({ id: 'w2', layout: 'list', theme: 'smoke' })],
  ['work.index · grid · ink · filter off · 3 items (all shown)', workIndex({ id: 'w3', theme: 'ink', filter: false, items: STORIES.slice(0, 3) })],
  ['work.index · empty (0 published projects)', workIndex({ id: 'w4', empty: true })],
]);
specPage('s-collection-projects.html', 'collection.projects: grid, list, mosaic', 'Layouts grid (default), list and mosaic, with show_count. Spec: design/ui/sections/collection.projects.md.', [
  ['collection.projects · grid · wall · show_count', collectionProjects({ id: 'c1' })],
  ['collection.projects · list · smoke', collectionProjects({ id: 'c2', layout: 'list', theme: 'smoke' })],
  ['collection.projects · mosaic · wall · 3 items', collectionProjects({ id: 'c3', layout: 'mosaic', items: [S(4), S(8), S(11)] })],
  ['collection.projects · grid · ink · 1 item, show_count off', collectionProjects({ id: 'c4', theme: 'ink', items: [S(13)], showCount: false })],
]);
specPage('s-films-index.html', 'films.index: feature-first, grid, list', 'Layouts feature-first (Films default), grid and list; themes ink (default) and smoke. Spec: design/ui/sections/films.index.md.', [
  ['films.index · feature-first · ink', filmsIndex({ id: 'fa' })],
  ['films.index · grid · smoke', filmsIndex({ id: 'fb', layout: 'grid', theme: 'smoke' })],
  ['films.index · list · ink', filmsIndex({ id: 'fc', layout: 'list' })],
]);
specPage('s-text-block.html', 'text.block: narrow, standard, two-column', 'Layouts narrow, standard (default) and two-column; heading levels 2 and 3; the chapter-start variant. Spec: design/ui/sections/text.block.md.', [
  ['text.block · standard · wall · h2', textBlock({ id: 'x1', paras: 3 })],
  ['text.block · narrow · smoke · h3', textBlock({ id: 'x2', layout: 'narrow', theme: 'smoke', level: 3, heading: 'A smaller heading', paras: 2 })],
  ['text.block · two-column · wall · h2 (two columns from 1024)', textBlock({ id: 'x3', layout: 'two-column', heading: 'Two columns at desktop', paras: 3 })],
  ['text.block · standard · ink · chapter start (chapter heading + h3)', textBlock({ id: 'x4', theme: 'ink', heading: 'The vows', chapter: { ch: { label: 'Pheras', anchor: 'spec-pheras' }, k: 4, total: 6 } })],
]);
specPage('s-story-media.html', 'story.media: six layouts', 'Layouts full-bleed, inset (default), offset-left, offset-right, pair and triptych; caption_display below and none. Spec: design/ui/sections/story.media.md.', [
  ['story.media · full-bleed · wall · 1 landscape item (whole frame)', storyMedia({ id: 'm1', layout: 'full-bleed', items: ['architecture-jal-mahal-jaipur'] })],
  ['story.media · full-bleed · wall · 1 portrait item (whole frame; PLACEHOLDER 2:3 crop of a CC0 demo image, the demo set has no portrait originals)', storyMedia({ id: 'm1p', layout: 'full-bleed', items: ['event-lamp-flame-dark'], portrait: true })],
  ['story.media · inset · wall', storyMedia({ id: 'm2', layout: 'inset', items: ['wedding-rings-succulent'] })],
  ['story.media · offset-left · smoke', storyMedia({ id: 'm3', layout: 'offset-left', theme: 'smoke', items: ['event-lamp-flame-dark'] })],
  ['story.media · offset-right · wall', storyMedia({ id: 'm4', layout: 'offset-right', items: ['product-leather-duffel-bag'] })],
  ['story.media · pair · ink', storyMedia({ id: 'm5', layout: 'pair', theme: 'ink', items: ['wedding-mehndi-hands-ritual-plate', 'wedding-floral-wreath-fence'] })],
  ['story.media · triptych · wall (1 + 2 below 768)', storyMedia({ id: 'm6', layout: 'triptych', items: ['wedding-rings-succulent', 'wedding-bridal-bouquet-roses', 'wedding-bouquet-pastel-roses'] })],
  ['story.media · inset · wall · caption_display none', storyMedia({ id: 'm7', layout: 'inset', items: ['product-spices-flatlay-dark'], captions: 'none' })],
]);
specPage('s-gallery-grid.html', 'gallery.grid: four layouts and the viewer', 'Layouts uniform (default, with the +n overflow tile), masonry, filmstrip and editorial; viewer on and off. Every tile opens the viewer. Spec: design/ui/sections/gallery.grid.md and design/ui/pages/project/viewer.md.', [
  ['gallery.grid · uniform · wall · 15 items (+4 overflow at 390)', galleryGrid({ id: 'q1', items: RECEPTION })],
  ['gallery.grid · masonry · smoke · 7 items', galleryGrid({ id: 'q2', layout: 'masonry', theme: 'smoke', heading: 'Selected photographs', items: LAND })],
  ['gallery.grid · filmstrip · ink · 5 items', galleryGrid({ id: 'q3', layout: 'filmstrip', theme: 'ink', heading: 'The evening', items: FILMSTRIP })],
  ['gallery.grid · editorial · wall · 6 items', galleryGrid({ id: 'q4', layout: 'editorial', heading: 'An editorial sequence', items: ['architecture-jal-mahal-jaipur', 'wedding-rings-succulent', 'product-leather-duffel-bag', 'landscape-gurudongmar-lake-peaks', 'event-lamp-flame-dark', 'product-spices-flatlay-dark'] })],
  ['gallery.grid · uniform · wall · viewer off (captions below tiles) · 3 items', galleryGrid({ id: 'q5', viewer: false, heading: 'Without the viewer', items: ['wedding-rings-succulent', 'wedding-bridal-bouquet-roses', 'wedding-bouquet-pastel-roses'] })],
], { viewer: true });
specPage('s-film-feature.html', 'film.feature: inset and full-bleed', 'Layouts inset (default) and full-bleed; themes ink (default) and smoke; Mux and YouTube providers. Spec: design/ui/sections/film.feature.md; states: film-states.html.', [
  ['film.feature · inset · ink · Mux', filmFeature({ id: 'p1' })],
  ['film.feature · full-bleed · ink · Mux', filmFeature({ id: 'p2', layout: 'full-bleed', f: FILMS[0] })],
  ['film.feature · inset · smoke · YouTube facade', filmFeature({ id: 'p3', theme: 'smoke', f: FILMS[3] })],
]);
specPage('s-project-credits.html', 'project.credits: list and columns', 'Layouts list (default) and columns. client_label renders only with permission. Spec: design/ui/sections/project.credits.md.', [
  ['project.credits · list · wall', projectCredits({ id: 'k1' })],
  ['project.credits · columns · smoke · with client (permission confirmed)', projectCredits({ id: 'k2', layout: 'columns', theme: 'smoke', client: true })],
  ['project.credits · list · ink', projectCredits({ id: 'k3', theme: 'ink' })],
]);
specPage('s-project-next.html', 'project.next: banner and card', 'Layouts banner (default) and card; mode auto shows the next story in Work order. Spec: design/ui/sections/project.next.md.', [
  ['project.next · banner · smoke', projectNext({ id: 'n1' })],
  ['project.next · banner · ink', projectNext({ id: 'n2', theme: 'ink', s: S(3) })],
  ['project.next · card · wall', projectNext({ id: 'n3', layout: 'card', theme: 'wall', s: S(4) })],
]);

// hub
writeFileSync(join(root, 'index.html'), `${head('Portfolio prototype hub')}
<body>
${header('')}
<main id="main" tabindex="-1">
<header class="sec-head"><p class="room t-label">S2-014 · ui-portfolio-v1</p><h1 class="t-xl" id="hub-h">Portfolio prototype</h1><p class="intro">D1 Salon designs for the S3 portfolio, built 390 px first. Every brand fact is a PLACEHOLDER; photographs are CC0 demo images. Specs live in design/ui/pages/ and design/ui/sections/.</p></header>
<section class="hub" aria-labelledby="hub-t" data-surface="wall"><h2 class="t-m" id="hub-t">Templates</h2><ul role="list" class="hub-list">
<li><a href="work.html">Work index (grid, H1)</a> · <a href="work-list.html">list</a> · <a href="work-empty.html">empty</a></li>
<li><a href="collection.html">Collection: Landscapes and travel</a></li>
<li><a href="project.html">Project story No. 01, six chapters, viewer, film</a> · <a href="project-2ch.html">2 chapters</a> · <a href="project-12ch.html">12 chapters × 40 characters</a></li>
<li><a href="films.html">Films (feature-first)</a> · <a href="film-states.html">film player states</a></li>
<li>Viewer states: <a href="project.html?viewer=g-reception:2">open</a> · <a href="project.html?viewer=g-reception:2&amp;play=1">playing</a> · <a href="project.html?viewer=g-reception:14&amp;ended=1">ended</a> · <a href="project.html?viewer=g-reception:7">long caption (More)</a> · <a href="project.html?viewer=g-reception:7&amp;more=1">expanded</a> · <a href="project.html?viewer=g-reception:8">film item</a> · <a href="project.html?viewer=g-reception:3&amp;zoom=1">zoomed</a> · <a href="project.html?viewer=g-reception:5&amp;err=1">error</a> · <a href="project.html?viewer=g-reception:0">first item</a></li>
<li>Watermark: <a href="wm-1080.html">1080 w</a> · <a href="wm-1920.html">1920 w</a> · <a href="wm-og.html">OG crop</a></li>
</ul>
<h2 class="t-m" id="out-of-scope">Section specimens</h2><ul role="list" class="hub-list">
${['work-index', 'collection-projects', 'films-index', 'text-block', 'story-media', 'gallery-grid', 'film-feature', 'project-credits', 'project-next'].map((s) => `<li><a href="s-${s}.html">${s.replace('-', '.')}</a></li>`).join('')}
</ul><p class="t-fine muted">Services and About are not part of S2-014; their nav links point here. Query aids: ?motion=reduce, ?eager=1, ?audit=1, ?focusmap=1.</p></section>
</main>
${footer()}
${dialogs()}
<script src="js/shell.js" defer></script>
<script src="js/portfolio.js" defer></script>
</body>
</html>
`);
console.log('wrote', pages.length + 1, 'pages + 4 watermark pages');
