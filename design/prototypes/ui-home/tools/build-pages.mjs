// build-pages.mjs - writes the static HTML pages of the S1-008 homepage prototype (design/prototypes/ui-home).
// Node >= 20 built-ins only. The pages are plain static HTML afterwards; this script only keeps the shared shell and the
// section templates identical across the home page and the specimen pages, so every variant is rendered by one template.
//   node design/prototypes/ui-home/tools/build-pages.mjs
// Inputs: assets/renditions.csv (made by tools/resize.ps1). Content is PLACEHOLDER demo content (G-10): no real client,
// testimonial, award, phone number or email appears anywhere. Photo credits follow design/prototypes/_shared/LICENCES.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const csv = readFileSync(join(root, 'assets', 'renditions.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
const R = {}; // R[name][aspect] = [{w,h,bytes,file}], plus dominant
for (const [file, w, h, bytes, , , asp, , , dom] of csv) {
  const name = file.replace(/(-4x5|-16x9|-21x9)?-\d+\.jpg$/, '');
  R[name] ??= { dom };
  (R[name][asp] ??= []).push({ w: +w, h: +h, bytes: +bytes, file });
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const srcset = (name, asp) => R[name][asp].map((r) => `assets/img/${r.file} ${r.w}w`).join(', ');
const largest = (name, asp) => R[name][asp].at(-1);
const pick = (name, asp, w) => R[name][asp].find((r) => r.w >= w) || largest(name, asp);

// ---------- content (all PLACEHOLDER demo content) ----------
const ALT = {
  'wedding-hands-held-ceremony': "Close crop of a couple in Indian wedding clothes holding hands: the bride's hennaed hand and red-and-gold bangles over the groom's hand against his ivory sherwani; faces out of frame.",
  'event-prayer-candles': 'Rows of small lit candles in metal cups, warm flames glowing against cool blue holders.',
  'architecture-jal-mahal-jaipur': 'A sandstone palace standing in a calm lake, its arches and domes reflected in the water, with hazy hills behind.',
  'landscape-gurudongmar-lake-peaks': 'Snow-capped Himalayan peaks reflected in the still blue water of a high-altitude lake under scattered white cloud.',
  'product-spices-flatlay-dark': 'Overhead flat lay of whole spices in small heaps, a wooden tray and a folded white napkin on a near-black surface.',
  'wedding-mehndi-hands-ritual-plate': 'Overhead view of two hands covered in intricate mehndi, held over a steel plate ringed by small bowls of ritual offerings.',
  'event-lamp-flame-dark': 'A single small flame burning on top of a carved ceramic lamp against a dark teal background.',
  'event-firework-burst-night': 'A single pink-and-white firework bursting high above a dark waterfront dotted with small lights.',
  // S2-019 (v1.1, DEF-S1-008-03): distinct covers for featured stories No. 06-08 (alt text from _shared/LICENCES.md)
  'wedding-rings-succulent': 'Two wedding bands resting on a pale blue-green succulent rosette in a small white pot, on a grey stone ledge in low light.',
  'product-leather-duffel-bag': 'A brown leather duffel bag resting on the ground in a sun-dappled woodland.',
  'landscape-chandrashila-stone-hut': 'A stone hut on a rocky ridge above layered blue mountain ranges under streaks of cloud.',
};
const AUTHOR = {
  'wedding-hands-held-ceremony': 'Saad', 'event-prayer-candles': 'Igor Ovsyannykov', 'architecture-jal-mahal-jaipur': 'Bhushan Sadani',
  'landscape-gurudongmar-lake-peaks': 'Sudarshan Bhat', 'product-spices-flatlay-dark': 'Kirsty Hughes', 'wedding-mehndi-hands-ritual-plate': 'Pablo Heimplatz',
  'event-lamp-flame-dark': 'Hans Vivek', 'event-firework-burst-night': 'Adam Whitlock', 'wedding-bridal-bouquet-roses': 'Orio Nguyen',
  'event-sparkler-sparks-dark': 'Jenu Prasad', 'landscape-tea-hill-munnar': 'Bhupesh Talwar', 'architecture-brick-arcade-dehradun': 'Aman', 'product-wire-wrapped-pendant': 'Michael Kelly',
  'wedding-rings-succulent': 'Artsy Vibes', 'product-leather-duffel-bag': 'Harsh Jadav', 'landscape-chandrashila-stone-hut': 'Aditya Siva',
};
// "No." = the story (project) number; "n of m" = a frame, shown only in the Easel rail or the viewer (DEF-S1-002-02, PC-7).
// v1.1 (PD-007): the number is the project's derived, read-only `catalogue_no` (integer, first-publish order, never reused),
// displayed as "No. " + at least two digits by catNo(). The `no` string below is that display value, kept for ids and anchors.
const catNo = (n) => `No. ${String(n).padStart(2, '0')}`;
const STORIES = [
  { catalogue_no: 1, no: '01', cat: 'Weddings', title: 'Hands, henna and gold', year: 2026, img: 'wedding-hands-held-ceremony', cap: 'Bangles and henna during the ceremony.' },
  { catalogue_no: 2, no: '02', cat: 'Events and festivals', title: 'A night of small flames', year: 2026, img: 'event-prayer-candles', cap: 'Candles lit one by one through the evening.' },
  { catalogue_no: 3, no: '03', cat: 'Architecture', title: 'Stone, water, stillness', year: 2025, img: 'architecture-jal-mahal-jaipur', cap: 'A palace on still water, early light.' },
  { catalogue_no: 4, no: '04', cat: 'Landscapes and travel', title: 'Still water, high peaks', year: 2025, img: 'landscape-gurudongmar-lake-peaks', cap: 'Peaks held in a high lake.' },
  { catalogue_no: 5, no: '05', cat: 'Products and still life', title: 'Spice, wood and smoke', year: 2025, img: 'product-spices-flatlay-dark', cap: 'Whole spices on a dark table.' },
  // v1.1 (DEF-S1-008-03): featured.work on the home page shows these three, whose covers are not Easel frames (featured.work.md §1.2)
  { catalogue_no: 6, no: '06', cat: 'Weddings', title: 'Two rings, one morning', year: 2025, img: 'wedding-rings-succulent', cap: 'The rings, before the ceremony.' },
  { catalogue_no: 7, no: '07', cat: 'Products and still life', title: 'Leather, worn in', year: 2025, img: 'product-leather-duffel-bag', cap: 'A travel bag in forest light.' },
  { catalogue_no: 8, no: '08', cat: 'Landscapes and travel', title: 'A stone hut above the ranges', year: 2024, img: 'landscape-chandrashila-stone-hut', cap: 'Morning on the ridge.' },
];
const EASEL_STORIES = STORIES.slice(0, 5); // the Easel's five frames = covers of No. 01-05
const COLLECTIONS = [
  { rn: 'i', title: 'Weddings and ceremonies', n: 6, img: 'wedding-bridal-bouquet-roses' },
  { rn: 'ii', title: 'Events and festivals', n: 5, img: 'event-sparkler-sparks-dark' },
  { rn: 'iii', title: 'Landscapes and travel', n: 10, img: 'landscape-tea-hill-munnar' },
  { rn: 'iv', title: 'Architecture and interiors', n: 4, img: 'architecture-brick-arcade-dehradun' },
  { rn: 'v', title: 'Products and still life', n: 5, img: 'product-wire-wrapped-pendant' },
];
// UD-005: generic, obviously fictional placeholder testimonials. No real person or business. Tagged on every item.
const TESTIMONIALS = [
  { q: 'PLACEHOLDER — client quote to be supplied by the owner.', who: 'PLACEHOLDER — client name', ctx: 'Wedding · year to be supplied' },
  { q: 'PLACEHOLDER — a second client quote, to be supplied by the owner with the client’s permission.', who: 'PLACEHOLDER — client name', ctx: 'Event · year to be supplied' },
  { q: 'PLACEHOLDER — a longer sample, to show how two or three sentences sit on the page. The owner replaces it with a client’s own words, or the section stays hidden.', who: 'PLACEHOLDER — client name', ctx: 'Product shoot · year to be supplied' },
];
const PH = (q = 'PLACEHOLDER') => `<span class="ph">${q}</span>`;
const credit = (name) => `Photo: ${esc(AUTHOR[name])} · CC0 1.0 via Wikimedia Commons ${PH('Demo image')}`;

// ---------- icons (simple line glyphs drawn for UB; no brand artwork) ----------
const I = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5l1.3-3.6A7.9 7.9 0 1 1 8.4 19z"/><path d="M9 10.5h6M9 13.5h4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  form: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13"/><path d="M4 6.5l8 6 8-6"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h17M3.5 16h17"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>',
  frame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
};

// ---------- image helpers ----------
const img4x5 = (name, sizes, { eager = false, priority = false, alt = ALT[name] ?? '', cls = '' } = {}) => {
  const L = largest(name, '4x5');
  return `<img class="${cls}" style="--wait:${R[name].dom}" src="assets/img/${pick(name, '4x5', 480).file}" srcset="${srcset(name, '4x5')}" sizes="${sizes}" width="${L.w}" height="${L.h}" alt="${esc(alt)}"${priority ? ' fetchpriority="high"' : ''}${eager ? '' : ' loading="lazy"'} decoding="async">`;
};
// art-directed picture: 4:5 below 1024, whole frame (3:2) from 1024
// S2-020 (DEF-S2-018-04): the Easel stage-full `sizes` equals the photo-window width per breakpoint (signature.experience.md §5,
// signature-spec v4 §1.1 at a6ae2b2). vh, not svh: on phones vh is the large viewport, so the hint can only overestimate.
const EASEL_SIZES_SM = '(min-width: 768px) min(100vw - 112px, 62.4vh - 70.4px), (min-width: 600px) min(100vw - 104px, 62.4vh - 64px), min(100vw - 24px, 62.4vh - 64px)';
const EASEL_SIZES_LG = 'min(117vh - 198px, 100vw - 132px, 1164px)';
const picArt = (name, sizesSmall, sizesLg, opts = {}) => {
  const O = largest(name, 'orig');
  return `<picture><source media="(min-width: 1024px)" srcset="${srcset(name, 'orig')}" sizes="${sizesLg}" width="${O.w}" height="${O.h}">${img4x5(name, sizesSmall, opts)}</picture>`;
};

// ---------- shell ----------
const NAV = [['Work', 'index.html#work'], ['Films', 'index.html#films'], ['Services', 'index.html#services'], ['About', 'index.html#about']];
const wordmark = (tag = false) => `<span class="wm-ub">UB</span><span class="wm-rule" aria-hidden="true"></span><span class="wm-sub">Photography</span>${tag ? `<span class="ph wm-tag">Placeholder</span>` : ''}`;
const contactAttrs = 'href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false"';
const channelRows = (primaryOnly = false, set = ['whatsapp', 'call', 'inquiry', 'email']) => {
  const rows = {
    whatsapp: `<li><a class="channel is-primary" href="#contact" data-ph-channel="WhatsApp"><span class="cico">${I.chat}</span><span><span class="cname">WhatsApp</span><span class="cdet">Usually the quickest reply · +91 XXXXX XXXXX ${PH()}</span></span>${I.chev}</a></li>`,
    call: `<li><a class="channel" href="#contact" data-ph-channel="Call"><span class="cico">${I.phone}</span><span><span class="cname">Call</span><span class="cdet">+91 XXXXX XXXXX · call hours ${PH()}</span></span>${I.chev}</a></li>`,
    inquiry: `<li><a class="channel" href="inquiry-form.html#inquiry" data-inquiry><span class="cico">${I.form}</span><span><span class="cname">Send an inquiry</span><span class="cdet">A short form, about a minute</span></span>${I.chev}</a></li>`,
    email: `<li><a class="channel" href="#contact" data-ph-channel="Email"><span class="cico">${I.mail}</span><span><span class="cname">Email</span><span class="cdet">owner email address ${PH()}</span></span>${I.chev}</a></li>`,
  };
  return `<ul class="channels" role="list">${(primaryOnly ? set.slice(0, 1) : set).map((k) => rows[k]).join('')}</ul>`;
};
const motionSwitch = (id) => `<button class="mswitch" type="button" role="switch" aria-checked="false" data-motion-switch aria-describedby="${id}-hint"><span class="lbl">Reduce motion</span><span class="track" aria-hidden="true"><span class="thumbk"></span></span><span class="state" aria-hidden="true">Off</span></button><p class="mswitch-hint" id="${id}-hint">Turns off moving effects on this site.</p>`;

const head = (title, { preloadLcp = '' } = {}) => `<!doctype html>
<html lang="en-IN" class="no-js" data-motion="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)} · PLACEHOLDER · UB Photography (S1-008 prototype)</title>
<script>/* Stage A bootstrap stand-in (tiers.md §2.1): JS flag and reduced-motion before first paint */
(function(d){var h=d.documentElement,q=location.search;h.className='js';
try{if(q.indexOf('motion=reduce')>-1||localStorage.getItem('ub.motion')==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches)h.setAttribute('data-motion','reduce')}catch(e){}})(document);</script>
<link rel="preload" href="assets/fonts/instrument-serif-400.woff2" as="font" type="font/woff2" crossorigin>
${preloadLcp}<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/site.css">
<style>.no-js .rail,.js .allprints{display:none}</style>
</head>`;

// v1.1 (DEF-S1-008-05): the skip link follows the demo banner in the DOM (still the first Tab stop), so when focused it
// shows below the banner, over the wall header, where its ink ring is visible (a11y-map §1).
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
      <a class="wordmark" href="index.html" aria-label="UB Photography (placeholder wordmark), home">${wordmark(false)}</a>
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

const dialogs = () => `<dialog class="sheet" id="contact-sheet" aria-labelledby="sheet-title" data-surface="paper">
  <div class="grab" aria-hidden="true"></div>
  <div class="sheet-head"><h2 id="sheet-title">Start a conversation</h2><button class="btn-icon" type="button" data-close><span class="vh">Close</span>${I.close}</button></div>
  ${channelRows()}
  <p class="note" role="status" aria-live="polite" data-note></p>
  <p class="foot">Serving city and region ${PH()} · typical reply time ${PH()}</p>
</dialog>
<dialog class="menu" id="site-menu" aria-label="Menu" data-surface="paper">
  <div class="menu-head"><span class="wordmark" aria-hidden="true">${wordmark(false)}</span><button class="btn-icon" type="button" data-close><span class="vh">Close menu</span>${I.close}</button></div>
  <nav aria-label="Menu"><ul role="list">${[...NAV, ['Contact', '#contact']].map(([l, h]) => `<li><a href="${h}" data-close-nav${l === 'Contact' ? ' data-open-sheet' : ''}>${l}</a></li>`).join('')}</ul></nav>
  <p class="menu-chan"><a class="btn-line" href="#contact" data-ph-channel="WhatsApp">WhatsApp</a><a class="btn-line" href="#contact" data-ph-channel="Call">Call</a><a class="btn-line" href="#contact" data-ph-channel="Email">Email</a></p>
  <p class="note" role="status" aria-live="polite" data-note></p>
  <p class="menu-social">Instagram · YouTube ${PH('Placeholder handles')}</p>
  ${motionSwitch('mms')}
</dialog>`;

const page = (file, title, mainHtml, { current = '', preloadLcp = '', bodyClass = '' } = {}) => {
  const html = `${head(title, { preloadLcp })}
<body class="${bodyClass}">
${header(current)}
<main id="main" tabindex="-1">
${mainHtml}
</main>
${footer()}
${dialogs()}
<script src="js/site.js" defer></script>
</body>
</html>
`;
  writeFileSync(join(root, file), html);
  return file;
};
const specTag = (t) => `<p class="spec-tag" aria-hidden="true"><b>SPECIMEN</b> · ${t} · prototype label, not part of the design</p>`;

// ---------- sections ----------
// signature.experience (Easel rest = Tier 4 still); layouts stage-full | stage-inset
const EASEL_FRAMES = EASEL_STORIES.map((s) => ({ ...s }));
const easelLabel = (s) => `<span class="no-row"><span class="no">${catNo(s.catalogue_no)}</span> · ${esc(s.cat)}</span><span class="title t-m">${esc(s.title)}</span><span class="cap">${esc(s.cap)} ${PH("Placeholder caption")}</span><span class="credit">${credit(s.img)}</span><a class="link-view" href="#story-${s.no}">View the story ${I.arrow}</a>`;
const signature = ({ layout = 'stage-full', theme = 'wall', id = 'sig', h = 'h1', frame = 0 } = {}) => {
  const f = EASEL_FRAMES[frame];
  const data = EASEL_FRAMES.map((s) => ({ no: s.no, img: s.img, dom: R[s.img].dom, alt: ALT[s.img], m: srcset(s.img, '4x5'), o: srcset(s.img, 'orig'), label: easelLabel(s) }));
  const isH1 = h === 'h1';
  return `<section class="sig${layout === 'stage-inset' ? ' sig--inset' : ''}" data-surface="${theme}" aria-labelledby="${id}-h" data-easel data-start="${frame}">
  <figure class="easel-fig">
    <div class="stage" data-stage>
      <div class="photo-win">${picArt(f.img, layout === 'stage-inset' ? 'calc(100vw - 64px)' : EASEL_SIZES_SM, layout === 'stage-inset' ? '(min-width: 1440px) 1164px, calc(100vw - 132px)' : EASEL_SIZES_LG, { eager: true, priority: isH1, cls: 'easel-img' })}<span class="e4c e4c--l" aria-hidden="true"></span><span class="e4c e4c--r" aria-hidden="true"></span></div>
    </div>
    <div class="rail" role="group" aria-label="Print controls" data-rail>
      <button class="btn-line btn-ff" type="button" aria-pressed="false" data-ff>${I.frame}<span>Full frame</span></button>
      <button class="btn-icon" type="button" data-prev aria-disabled="true"><span class="vh">Previous print</span>${I.prev}</button>
      <span class="counter"><span data-n>${frame + 1}</span> of ${EASEL_FRAMES.length}</span>
      <button class="btn-icon" type="button" data-next><span class="vh">Next print</span>${I.next}</button>
    </div>
    <figcaption class="wall-label" data-label>${easelLabel(f)}</figcaption>
  </figure>
  <p class="vh" aria-live="polite" data-easel-live></p>
  <details class="allprints wall-label"><summary>All ${EASEL_FRAMES.length} prints</summary><ul role="list">${EASEL_FRAMES.map((s) => `<li>${catNo(s.catalogue_no)} · ${esc(s.title)}</li>`).join('')}</ul></details>
  <script type="application/json" data-frames>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <div class="sig-text">
    <${h} id="${id}-h" class="t-xl">Photographs that keep the feeling of the day.</${h}>
    <p class="lede t-body-l">Weddings, celebrations, places and objects, hung like an exhibition. ${PH('Placeholder copy')}</p>
    <p class="cta-row"><a class="btn-line" href="#work">See the work</a></p>
  </div>
</section>`;
};

// hero.cinematic; layouts framed | split | full-bleed
const hero = ({ layout = 'framed', theme = 'wall', id = 'hero', h = 'h1', priority = false } = {}) => {
  const s = STORIES[0];
  const lgSizes = layout === 'split' ? '(min-width: 1440px) 760px, 54vw' : layout === 'full-bleed' ? '100vw' : '(min-width: 1440px) 1100px, 80vw';
  let pic;
  if (layout === 'full-bleed') {
    const O = largest(s.img, '21x9');
    pic = `<picture><source media="(min-width: 1024px)" srcset="${srcset(s.img, '21x9')}" sizes="100vw" width="${O.w}" height="${O.h}">${img4x5(s.img, 'calc(100vw - 24px)', { eager: true, priority })}</picture>`;
  } else pic = picArt(s.img, 'calc(100vw - 24px)', lgSizes, { eager: true, priority });
  const label = `<figcaption class="wall-label"><span class="no-row"><span class="no">${catNo(s.catalogue_no)}</span> · ${esc(s.cat)} · ${esc(s.title)}</span><span class="credit">${credit(s.img)}</span></figcaption>`;
  const text = `<div class="hero-text">
      <p class="kicker t-label">Photography and films · city, India ${PH()}</p>
      <${h} id="${id}-h" class="t-xl">Photographs that keep the feeling of the day.</${h}>
      <p class="t-body-l measure">Weddings, celebrations, places and objects, hung like an exhibition. ${PH('Placeholder copy')}</p>
      <p class="cta-row"><a class="btn-line" href="#work">See the work</a><a class="btn-text" ${contactAttrs}>Plan a shoot</a></p>
    </div>`;
  const print = `<figure class="hero-print"><div class="mat" style="${layout === 'full-bleed' ? '' : ''}">${pic}</div>${label}</figure>`;
  return `<section class="hero hero--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">${layout === 'split' ? `<div class="hero-inner">${print}${text}</div>` : `${print}${text}`}</section>`;
};

const secHead = (room, hId, title, intro = '', hTag = 'h2') => `<header class="sec-head">${room ? `<p class="room t-label">${room}</p>` : ''}<${hTag} id="${hId}" class="t-l">${title}</${hTag}>${intro ? `<p class="intro">${intro}</p>` : ''}</header>`;

// featured.work; layouts stacked | mosaic | carousel
// v1.1: the link's accessible name is exactly "No. nn, <title>": aria-label built from the same two fields that print the
// visible number and H3 (aria-labelledby would join them with a space and no pause). The meta line is the description.
// The credit is a sibling after the link, so it is never part of the link (featured.work.md §6).
const card = (s, { sizes = '(min-width: 1024px) 40vw, (min-width: 768px) 45vw, calc(100vw - 64px)', tid } = {}) => `<a class="card" href="#story-${s.no}" aria-label="${esc(`${catNo(s.catalogue_no)}, ${s.title}`)}" aria-describedby="${tid}-m">
      <div class="mat ratio-45-wrap">${img4x5(s.img, sizes, { alt: '', cls: 'ratio-45' })}</div>
      <div class="wall-label"><span class="no-row"><span class="no">${catNo(s.catalogue_no)}</span> · ${esc(s.cat)}</span><h3 class="t-m" id="${tid}">${esc(s.title)}</h3><span class="meta" id="${tid}-m">${esc(s.cat)} · ${s.year} ${PH('Placeholder project')}</span><span class="link-view">View the story ${I.arrow}</span></div>
    </a>
    <p class="credit card-credit">${credit(s.img)}</p>`;
const featured = ({ layout = 'stacked', theme = 'wall', id = 'work', room = 'Room I', items = [5, 6, 7] } = {}) => {
  const list = items.map((i) => STORIES[i]);
  const head = secHead(room, `${id}-h`, 'On the wall', `Selected stories, chosen by the owner in UB Studio. ${PH('Placeholder selection')}`);
  if (layout === 'carousel') {
    return `<section id="${id}" class="featured" data-surface="${theme}" aria-labelledby="${id}-h">${head}
  <div class="carousel" aria-roledescription="carousel" aria-labelledby="${id}-h" data-carousel>
    <ul class="scroller" role="list" data-scroller>${list.map((s, k) => `<li class="card-item">${card(s, { sizes: '(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 85vw', tid: `${id}-t${k}` })}</li>`).join('')}</ul>
    <div class="car-ctrl"><button class="btn-icon" type="button" data-cprev aria-disabled="true"><span class="vh">Previous project</span>${I.prev}</button><span class="counter"><span data-cn>1</span> of ${list.length}</span><button class="btn-icon" type="button" data-cnext><span class="vh">Next project</span>${I.next}</button></div>
  </div>
</section>`;
  }
  return `<section id="${id}" class="featured" data-surface="${theme}" aria-labelledby="${id}-h">${head}
  <ol class="cards cards--${layout}" role="list">${list.map((s, k) => `<li class="card-item">${card(s, { sizes: layout === 'mosaic' && k === 0 ? '(min-width: 1024px) 55vw, (min-width: 768px) 90vw, calc(100vw - 64px)' : undefined, tid: `${id}-t${k}` })}</li>`).join('')}</ol>
  <p class="more-row"><a class="btn-line" href="#work-index">See all work</a></p>
</section>`;
};

// collections.strip; layouts strip | grid
const collections = ({ layout = 'strip', theme = 'smoke', id = 'collections', room = 'Room II' } = {}) => {
  const head = secHead(room, `${id}-h`, 'Collections');
  if (layout === 'grid') {
    return `<section id="${id}" class="collections" data-surface="${theme}" aria-labelledby="${id}-h">${head}
  <ul class="col-grid" role="list">${COLLECTIONS.map((c) => `<li><a href="#collection-${c.rn}"><span class="mat" style="display:block">${img4x5(c.img, '(min-width: 1024px) 28vw, (min-width: 768px) 30vw, 45vw', { alt: '', cls: 'ratio-45' })}</span><span class="rn" aria-hidden="true">${c.rn}</span><span class="ct">${c.title}</span><span class="cc">${c.n} stories ${PH()}</span></a></li>`).join('')}</ul>
  <div style="height:var(--layout-section-gap-base)"></div>
</section>`;
  }
  return `<section id="${id}" class="collections" data-surface="${theme}" aria-labelledby="${id}-h">${head}
  <ul class="room-list" role="list">${COLLECTIONS.map((c) => `<li><a href="#collection-${c.rn}"><span class="rn" aria-hidden="true">${c.rn}</span><span class="rt">${c.title}<small>${c.n} stories ${PH()}</small></span><span class="thumb">${img4x5(c.img, '(min-width: 1024px) 220px, 64px', { alt: '' })}</span></a></li>`).join('')}</ul>
  <div style="height:var(--layout-section-gap-base)"></div>
</section>`;
};

// teaser.link; layouts media-left | media-right | text-only (PD-008). A stored legacy 'overlay' is upcast on read to media-left.
// v1.1 (DEF-S1-008-01): DOM order is .t-head (room + H2) -> .print -> .t-body; CSS grid keeps the print first on phones.
const TEASERS = {
  films: { room: 'Room III', h: 'Films', body: 'Short films from weddings and celebrations, with the sound off until you choose. The full films live on the Films page.', cta: 'Watch the films', href: '#films', img: 'event-firework-burst-night', film: true },
  services: { room: 'Room IV', h: 'Commissions', body: 'Weddings and ceremonies, events and celebrations, places, spaces and products. Scope and inclusions are written by the owner.', cta: 'See the services', href: '#services', img: 'wedding-mehndi-hands-ritual-plate' },
  about: { room: 'Room V', h: 'The photographer', body: 'A short introduction in the owner’s own words: who they are, how they work and where they travel. No portrait, client names or awards appear until the owner supplies them.', cta: 'Read more', href: '#about', img: 'event-lamp-flame-dark', aboutNote: true },
};
const teaser = ({ which = 'services', layout = 'media-left', theme = 'wall', id } = {}) => {
  const t = TEASERS[which]; id ??= which;
  const render = layout === 'overlay' ? 'media-left' : layout; // upcaster overlay -> media-left (PD-008)
  let media = '';
  if (render !== 'text-only') {
    if (t.film) {
      const L = largest(t.img, '16x9');
      media = `<figure class="print"><div class="mat poster"><img class="ratio-169" style="--wait:${R[t.img].dom}" src="assets/img/${pick(t.img, '16x9', 640).file}" srcset="${srcset(t.img, '16x9')}" sizes="(min-width: 1024px) 46vw, (min-width: 768px) 45vw, calc(100vw - 64px)" width="${L.w}" height="${L.h}" alt="${esc(ALT[t.img])}" loading="lazy" decoding="async"></div><figcaption class="wall-label"><a class="play-pill" href="${t.href}"><span class="pi">${I.play}</span><span>Play film <span style="font-weight:400">3:20</span> ${PH("Demo")}</span></a><span class="no-row"><span class="no">Film 01</span> · Celebration film</span><span class="credit">${credit(t.img)} (poster only)</span></figcaption></figure>`;
    } else {
      media = `<figure class="print"><div class="mat">${img4x5(t.img, '(min-width: 1024px) 46vw, (min-width: 768px) 45vw, calc(100vw - 64px)', { cls: 'ratio-45' })}</div><figcaption class="wall-label">${t.aboutNote ? `<span>Demo image in place of the owner’s portrait ${PH('Portrait to be supplied')}</span>` : ''}<span class="credit">${credit(t.img)}</span></figcaption></figure>`;
    }
  }
  return `<section id="${id}" class="teaser teaser--${render}" data-surface="${theme}" aria-labelledby="${id}-h"${layout === 'overlay' ? ' data-stored-layout="overlay"' : ''}>
  <div class="t-wrap">
    <div class="t-head"><p class="room t-label">${t.room}</p><h2 id="${id}-h" class="t-l">${t.h}</h2></div>${media}
    <div class="t-body"><p>${t.body} ${PH('Placeholder copy')}</p><a class="link-view" href="${t.href}">${t.cta} ${I.arrow}</a></div>
  </div>
</section>`;
};

// testimonials; layouts single | stack | carousel. count 0 = not rendered at all (UD-005 zero state).
const tmItem = (t, k) => `<figure class="tm"><p class="ph ph--block">PLACEHOLDER · not a real client</p><blockquote><p>“${esc(t.q)}”</p></blockquote><figcaption><span class="who">${esc(t.who)}</span><span class="ctx">${esc(t.ctx)}</span></figcaption></figure>`;
const testimonials = ({ layout = 'stack', theme = 'smoke', id = 'visitors', room = 'Room VI', count = 3 } = {}) => {
  if (!count) return ''; // zero state: no heading, no box, no gap
  const items = TESTIMONIALS.slice(0, count);
  const eff = count === 1 ? 'single' : layout;
  const head = secHead(room, `${id}-h`, 'From the visitors’ book', `Words from clients appear here only with their permission. ${PH('Sample quotes')}`);
  let body;
  if (eff === 'single') body = `<div class="tm-single">${tmItem(items[0], 0)}</div>`;
  else if (eff === 'stack') body = `<ul class="tm-list" role="list">${items.map((t, k) => `<li>${tmItem(t, k)}</li>`).join('')}</ul>`;
  else body = `<div class="carousel tm-car" aria-roledescription="carousel" aria-labelledby="${id}-h" data-carousel><ul class="scroller" role="list" data-scroller>${items.map((t, k) => `<li role="group" aria-roledescription="slide" aria-label="${k + 1} of ${items.length}">${tmItem(t, k)}</li>`).join('')}</ul><div class="car-ctrl"><button class="btn-icon" type="button" data-cprev aria-disabled="true"><span class="vh">Previous quote</span>${I.prev}</button><span class="counter"><span data-cn>1</span> of ${items.length}</span><button class="btn-icon" type="button" data-cnext><span class="vh">Next quote</span>${I.next}</button></div></div>`;
  return `<section id="${id}" class="testimonials" data-surface="${theme}" aria-labelledby="${id}-h">${head}${body}<div style="height:var(--layout-section-gap-base)"></div></section>`;
};

// contact.cta; layouts panel | banner | inline
const contactCta = ({ layout = 'panel', theme = 'ink', id = 'contact' } = {}) => {
  if (layout === 'banner') {
    return `<section id="${id}" class="cta-band cta-band--banner" data-surface="${theme}" aria-labelledby="${id}-h"><div class="banner-row"><div><p class="kicker t-label">Visitors’ desk</p><h2 id="${id}-h" class="t-l">Planning something like this?</h2></div><div>${channelRows(true)}<a class="link-view" ${contactAttrs}>More ways to reach us ${I.arrow}</a><p class="note" role="status" aria-live="polite" data-note></p></div></div></section>`;
  }
  return `<section id="${id}" class="cta-band cta-band--${layout}" data-surface="${theme}" aria-labelledby="${id}-h">
  <div class="cta-inner">
    <div><p class="kicker t-label">Visitors’ desk</p><h2 id="${id}-h" class="t-l">Tell us about your day.</h2><p class="body">WhatsApp is usually quickest. Every channel reaches the photographer directly. ${PH('Placeholder copy')}</p></div>
    <div>${channelRows()}<p class="note" role="status" aria-live="polite" data-note></p></div>
  </div>
</section>`;
};

// ---------- pages ----------
const lcpPreload = (name, sizes = 'calc(100vw - 24px)') => `<link rel="preload" as="image" href="assets/img/${pick(name, '4x5', 828).file}" imagesrcset="${srcset(name, '4x5')}" imagesizes="${sizes}" media="(max-width: 1023.98px)" fetchpriority="high">\n`;
const homeMain = ({ tcount = 3 } = {}) => [
  signature({}),
  featured({}),
  collections({}),
  teaser({ which: 'films', layout: 'media-left', theme: 'ink' }),
  teaser({ which: 'services', layout: 'media-right', theme: 'wall' }),
  teaser({ which: 'about', layout: 'media-left', theme: 'wall' }),
  testimonials({ count: tcount }),
  contactCta({}),
].join('\n');
const pages = [];
pages.push(page('index.html', 'Home', homeMain(), { preloadLcp: lcpPreload('wedding-hands-held-ceremony', EASEL_SIZES_SM) }));
pages.push(page('home-zero-testimonials.html', 'Home with zero testimonials', homeMain({ tcount: 0 }), { preloadLcp: lcpPreload('wedding-hands-held-ceremony', EASEL_SIZES_SM) }));
pages.push(page('home-hero-first.html', 'Home, hero.cinematic first', [hero({ priority: true }), featured({}), collections({}), teaser({ which: 'films', theme: 'ink' }), teaser({ which: 'services', layout: 'media-right' }), teaser({ which: 'about' }), testimonials({}), contactCta({})].join('\n'), { preloadLcp: lcpPreload('wedding-hands-held-ceremony') }));

const specPage = (file, title, intro, blocks) => page(file, title, `<header class="sec-head"><p class="room t-label">Section specimens</p><h1 class="t-l" id="spec-h">${title}</h1><p class="intro">${intro}</p></header>\n${blocks.map(([t, html]) => specTag(t) + '\n' + html).join('\n')}`);
pages.push(specPage('s-hero.html', 'hero.cinematic: every layout', 'Layouts framed (default), split and full-bleed, plus the smoke and ink themes. Spec: design/ui/sections/hero.cinematic.md.', [
  ['hero.cinematic · layout framed · theme surface.wall (default)', hero({ layout: 'framed', id: 'h1x', h: 'h2' })],
  ['hero.cinematic · layout split · theme surface.wall', hero({ layout: 'split', id: 'h2x', h: 'h2' })],
  ['hero.cinematic · layout full-bleed · theme surface.wall', hero({ layout: 'full-bleed', id: 'h3x', h: 'h2' })],
  ['hero.cinematic · layout framed · theme surface.ink', hero({ layout: 'framed', theme: 'ink', id: 'h4x', h: 'h2' })],
]));
pages.push(specPage('s-signature.html', 'signature.experience: every layout', 'The Easel rest composition, which is the Tier 4 still: stage-full (default) and stage-inset, on wall, smoke and ink. Live motion: the S1-006 prototype (README). Spec: design/ui/sections/signature.experience.md.', [
  ['signature.experience · layout stage-full · theme surface.wall (default) · Tier 4 still = rest state', signature({ id: 'g1', h: 'h2' })],
  ['signature.experience · layout stage-inset · theme surface.smoke', signature({ layout: 'stage-inset', theme: 'smoke', id: 'g2', h: 'h2', frame: 1 })],
  ['signature.experience · layout stage-full · theme surface.ink', signature({ theme: 'ink', id: 'g3', h: 'h2', frame: 2 })],
]));
pages.push(specPage('s-featured.html', 'featured.work: every layout', 'Layouts stacked (default), mosaic and carousel (manual, no autoplay). Spec: design/ui/sections/featured.work.md.', [
  ['featured.work · layout stacked · theme surface.wall (default)', featured({ id: 'f1' })],
  ['featured.work · layout mosaic · theme surface.smoke', featured({ layout: 'mosaic', theme: 'smoke', id: 'f2', items: [0, 1, 2] })],
  ['featured.work · layout carousel · theme surface.wall · manual only, no autoplay', featured({ layout: 'carousel', id: 'f3', items: [0, 1, 2, 3, 4] })],
]));
pages.push(specPage('s-collections.html', 'collections.strip: every layout', 'Layouts strip (default; the room list) and grid. Spec: design/ui/sections/collections.strip.md.', [
  ['collections.strip · layout strip · theme surface.smoke', collections({ id: 'c1' })],
  ['collections.strip · layout grid · theme surface.wall', collections({ layout: 'grid', theme: 'wall', id: 'c2' })],
  ['collections.strip · layout strip · theme surface.ink', collections({ theme: 'ink', id: 'c3' })],
]));
pages.push(specPage('s-teaser.html', 'teaser.link: every layout', 'Layouts media-left (default), media-right and text-only (PD-008), plus one stored legacy overlay value shown as its upcast result, media-left. In every layout the room label and H2 come first in the DOM; the print still leads visually on phones (v1.1, DEF-S1-008-01). Spec: design/ui/sections/teaser.link.md.', [
  ['teaser.link · layout media-left · theme surface.wall (default)', teaser({ which: 'services', id: 't1' })],
  ['teaser.link · layout media-right · theme surface.smoke', teaser({ which: 'about', layout: 'media-right', theme: 'smoke', id: 't2' })],
  ['teaser.link · stored legacy layout overlay → upcast to media-left on read (PD-008) · theme surface.ink', teaser({ which: 'films', layout: 'overlay', theme: 'ink', id: 't3' })],
  ['teaser.link · layout text-only · theme surface.wall', teaser({ which: 'about', layout: 'text-only', id: 't4' })],
]));
pages.push(specPage('s-contact-cta.html', 'contact.cta: every layout', 'Layouts panel (default), banner and inline, on ink (default), wall and smoke. Spec: design/ui/sections/contact.cta.md.', [
  ['contact.cta · layout panel · theme surface.ink (default)', contactCta({ id: 'k1' })],
  ['contact.cta · layout banner · theme surface.ink', contactCta({ layout: 'banner', id: 'k2' })],
  ['contact.cta · layout inline · theme surface.wall', contactCta({ layout: 'inline', theme: 'wall', id: 'k3' })],
  ['contact.cta · layout panel · theme surface.smoke', contactCta({ theme: 'smoke', id: 'k4' })],
]));
pages.push(specPage('s-testimonials.html', 'testimonials: every layout (placeholder items, UD-005)', 'Layouts single, stack (default) and carousel (manual, no autoplay). Every item is a visibly tagged PLACEHOLDER; real items appear only with permission_confirmed = true. With zero items the section is not rendered (see home-zero-testimonials.html). Spec: design/ui/sections/testimonials.md.', [
  ['testimonials · layout single · theme surface.wall · 1 placeholder item', testimonials({ layout: 'single', theme: 'wall', id: 'v1', count: 1 })],
  ['testimonials · layout stack · theme surface.smoke (home default) · 3 placeholder items', testimonials({ layout: 'stack', id: 'v2' })],
  ['testimonials · layout carousel · theme surface.wall · 3 placeholder items · manual, no autoplay', testimonials({ layout: 'carousel', theme: 'wall', id: 'v3' })],
  ['testimonials · layout stack · theme surface.ink · 3 placeholder items', testimonials({ layout: 'stack', theme: 'ink', id: 'v4' })],
]));
// ds-v1.1 specimen: the chapter chip bar (DEF-S1-007-01). Chapter labels are owner-written; these are PLACEHOLDER examples.
const CH = ['Haldi', 'Mehendi', 'Sangeet', 'Baraat', 'Pheras', 'Reception'];
pages.push(page('chapter-bar.html', 'Chapter chip bar specimen (ds-v1.1)', `<header class="sec-head"><p class="room t-label">ds-v1.1 specimen · DEF-S1-007-01</p><h1 class="t-l" id="spec-h">Chapter chip bar</h1><p class="intro">The bar is 54 px: 5 px block padding, 44 px chips, 5 px. Chips are 8 px apart, so a focused chip shows its whole ring and never touches its neighbour. Chapter labels are written by the owner ${PH('Placeholder labels')}. Spec: design/design-system/components/chapter-bar.md (S3-015 builds it).</p></header>
<nav class="chapter-bar" aria-label="Chapters" data-surface="wall"><ul class="chips" role="list">${CH.map((c, i) => `<li><a id="chip-${i + 1}" href="#chapter-${c.toLowerCase()}"${i === 0 ? ' aria-current="true"' : ''}>${c}</a></li>`).join('')}</ul></nav>
${CH.map((c) => `<section class="chapter" data-surface="wall" aria-labelledby="chapter-${c.toLowerCase()}"><h2 class="t-m" id="chapter-${c.toLowerCase()}" tabindex="-1">${c}</h2><p class="muted">Chapter content (story.media, gallery.grid …) ${PH('Placeholder')}</p></section>`).join('\n')}`));

// inquiry.form fragment for DEF-S1-002-08 (the Contact page itself is designed in S2-014). Field copy: components/form-field.md §2.
pages.push(page('inquiry-form.html', 'Inquiry form fragment (date field, DEF-S1-002-08)', `<section id="inquiry" class="inquiry" data-surface="wall" aria-labelledby="inq-h" tabindex="-1">
  <header class="sec-head"><p class="room t-label">Fragment · DEF-S1-002-08</p><h1 class="t-l" id="inq-h">Send an inquiry</h1><p class="intro">Tell us a little about your plans. Every field except your name, a way to reach you and the message is optional. ${PH('Placeholder intro')}</p></header>
  <div class="form-wrap">
  <div class="err-summary" id="err-summary" tabindex="-1" role="alert" hidden></div>
  <form id="inquiry-form" novalidate>
    <div class="field"><label for="f-name">Your name</label><p class="err" id="f-name-err" hidden></p><input id="f-name" name="name" autocomplete="name" maxlength="100" aria-required="true" aria-describedby="f-name-err"></div>
    <div class="field"><label for="f-phone">Phone</label><p class="hint" id="f-phone-hint">Indian mobile, 10 digits. Add the country code if you are outside India.</p><p class="err" id="f-phone-err" hidden></p><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" aria-describedby="f-phone-hint f-phone-err"></div>
    <label class="check"><input type="checkbox" name="phone_is_whatsapp"><span>Contact me on WhatsApp at this number</span></label>
    <div class="field"><label for="f-email">Email</label><p class="err" id="f-email-err" hidden></p><input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" aria-describedby="f-email-err"></div>
    <div class="field"><label for="f-service">What is it for? <span class="opt">(optional)</span></label><select id="f-service" name="service"><option value="">Choose one</option><option>Weddings and ceremonies</option><option>Events and celebrations</option><option>Places, spaces and products</option><option>Something else</option></select></div>
    <div class="field"><label for="f-date">Event date <span class="opt">(optional)</span></label><p class="hint" id="f-date-hint">Day / month / year, for example 25/03/2027</p><p class="err" id="f-date-err" hidden></p><input id="f-date" name="event_date" type="text" inputmode="numeric" autocomplete="off" maxlength="10" aria-describedby="f-date-hint f-date-err"><input type="hidden" name="event_date_iso" id="f-date-iso"></div>
    <div class="field"><label for="f-city">City <span class="opt">(optional)</span></label><input id="f-city" name="city" autocomplete="address-level2" maxlength="80"></div>
    <div class="field"><label for="f-msg">Message</label><p class="hint" id="f-msg-hint">Tell us about the day, the place and what you would like.</p><p class="err" id="f-msg-err" hidden></p><textarea id="f-msg" name="message" maxlength="2000" aria-required="true" aria-describedby="f-msg-hint f-msg-err"></textarea></div>
    <label class="check"><input type="checkbox" name="consent" id="f-consent" aria-required="true"><span>I agree that the business ${PH()} may use these details to reply to me. <a href="#main">Read the privacy notice</a> ${PH('Draft')}</span></label>
    <p class="err" id="f-consent-err" hidden></p>
    <p class="demo-note">${PH()} The form is not connected yet; this prototype sends nothing. In the demo build the button below is replaced by: “The form is not connected yet. Please use WhatsApp or call.”</p>
    <button class="btn-primary btn-submit" type="submit">Send inquiry</button>
  </form>
  <div class="success" id="form-success" tabindex="-1" role="status" hidden><h2 class="t-m">Thank you</h2><p>PLACEHOLDER success message, written by the owner. This prototype sends nothing.</p></div>
  </div>
</section>`));
console.log('wrote', pages.join(', '));
