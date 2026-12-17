// build.mjs - generates the six static prototype pages (d1|d2|d3 x home|story) from one shared shell.
// Node >= 20 built-ins only. The generated HTML is committed, so running this is optional:
//   node design/prototypes/ui-directions/tools/build.mjs
// Every word, name, number and photo it writes is PLACEHOLDER (G-10). No client, testimonial or award is invented.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const proto = join(here, '..');

/* ---------- renditions (from tools/resize.ps1) ---------- */
const R = {};
for (const line of readFileSync(join(proto, 'assets', 'renditions.csv'), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).slice(1)) {
  const [file, w, h, bytes, q, source, aspect] = line.split(',');
  const name = source.replace(/^demo-/, '').replace(/\.jpg$/, '');
  const key = name + '|' + aspect;
  (R[key] ||= []).push({ file, w: +w, h: +h, bytes: +bytes });
}
for (const k in R) R[k].sort((a, b) => a.w - b.w);

/* ---------- licensed demo photos: alt text and author from _shared/LICENCES.md §3 (CC0 1.0) ---------- */
const P = {
  'wedding-hands-held-ceremony': ['Close crop of a couple in Indian wedding clothes holding hands: the bride’s hennaed hand and red-and-gold bangles over the groom’s hand against his ivory sherwani; faces out of frame.', 'Saad', '#6b2a1f'],
  'wedding-mehndi-hands-ritual-plate': ['Overhead view of two hands covered in intricate mehndi, held over a steel plate ringed by small bowls of ritual offerings.', 'Pablo Heimplatz', '#7a5a3c'],
  'wedding-bouquet-pastel-roses': ['A bride’s hands holding a pastel bouquet of pink roses, lisianthus and greenery, her lace gown softly blurred behind; face out of frame.', 'Tamara Menzi', '#d9c9c0'],
  'wedding-bridal-bouquet-roses': ['A large round bridal bouquet of blush and white roses with small pink wax flowers, held against a white gown; face out of frame.', 'Orio Nguyen', '#e6dcd6'],
  'wedding-rings-succulent': ['Two wedding bands resting on a pale blue-green succulent rosette in a small white pot, on a grey stone ledge in low light.', 'Artsy Vibes', '#5f6a66'],
  'wedding-floral-wreath-fence': ['A wreath of leaves and small pale flowers hung on a weathered wooden fence post, with a green meadow behind.', 'Annie Spratt', '#7b8560'],
  'event-prayer-candles': ['Rows of small lit candles in metal cups, warm flames glowing against cool blue holders.', 'Igor Ovsyannykov', '#3a2a22'],
  'event-paper-lanterns-canopy': ['Looking up at clusters of round cream and green paper lanterns hanging beneath an orange canopy.', 'Alphacolor 13', '#b0612a'],
  'event-sparkler-sparks-dark': ['Close-up of a burning sparkler throwing golden sparks into darkness.', 'Jenu Prasad', '#1b130c'],
  'event-firework-burst-night': ['A single pink-and-white firework bursting high above a dark waterfront dotted with small lights.', 'Adam Whitlock', '#0d0f16'],
  'event-lamp-flame-dark': ['A single small flame burning on top of a carved ceramic lamp against a dark teal background.', 'Hans Vivek', '#123236'],
  'landscape-gurudongmar-lake-peaks': ['Snow-capped Himalayan peaks reflected in the still blue water of a high-altitude lake under scattered white cloud.', 'Sudarshan Bhat', '#5d7ea6'],
  'landscape-chandrashila-stone-hut': ['A stone hut on a rocky ridge above layered blue mountain ranges under streaks of cloud.', 'Aditya Siva', '#5f6f86'],
  'landscape-tea-hill-munnar': ['A rounded hill covered in neat rows of tea bushes, a lone tree on the crest beneath a pale blue sky.', 'Bhupesh Talwar', '#5e7a3e'],
  'landscape-manali-forested-peaks': ['Pine-forested slopes rising to snow-dusted granite peaks under a blue sky with drifting cloud.', 'Sudarshan Bhat', '#4f6a7d'],
  'landscape-clouds-over-forest-hills': ['Low white cloud rolling over densely forested green hills.', 'Sudarshan Bhat', '#6f7f6c'],
  'landscape-desert-dunes-blue-sky': ['Rippled orange sand dunes marked with faint footprints, beneath a bright blue sky with white clouds.', 'Diego Jimenez', '#c07a45'],
  'architecture-jal-mahal-jaipur': ['A sandstone palace standing in a calm lake, its arches and domes reflected in the water, with hazy hills behind.', 'Bhushan Sadani', '#9a8a70'],
  'architecture-brick-arcade-dehradun': ['A long red-brick corridor of repeating arches receding to a bright doorway, sunlight falling across the floor.', 'Aman', '#8a4a35'],
  'product-spices-flatlay-dark': ['Overhead flat lay of whole spices in small heaps, a wooden tray and a folded white napkin on a near-black surface.', 'Kirsty Hughes', '#2a2420'],
  'product-wire-wrapped-pendant': ['A polished green stone pendant wrapped in fine gold wire, glinting against a deep dark background.', 'Michael Kelly', '#141a16']
};
const alt = (n) => P[n][0];
const credit = (n) => `PLACEHOLDER photo · ${P[n][1]} · CC0`;

function set(n, aspect = 'orig') {
  const r = R[n + '|' + aspect];
  if (!r) throw new Error('no rendition ' + n + ' ' + aspect);
  return r;
}
// thumb: true caps the srcset at 640 w (ADR-0014 gallery/grid thumbnail rung) so dense screens do not pull hero-sized files into small tiles
function img(n, { aspect = 'orig', sizes = '100vw', eager = false, cls = '', altText, thumb = false, maxW = Infinity } = {}) {
  const r = set(n, aspect).filter((x) => x.w <= (thumb ? 640 : maxW));
  const def = r.find((x) => x.w >= 640) || r[r.length - 1];
  return `<img class="ph-img ${cls}" style="--img-wait:${P[n][2]}" src="../assets/img/${def.file}" srcset="${r.map((x) => `../assets/img/${x.file} ${x.w}w`).join(', ')}" sizes="${sizes}" width="${def.w}" height="${def.h}" alt="${(altText ?? alt(n)).replace(/"/g, '&quot;')}"${eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}>`;
}
// art-directed hero: portrait crop on mobile, wide crop from 1024 px (the LCP element; ADR-0014)
function hero(n, { mAspect = '4x5', dAspect = 'orig', sizesM, sizesD, cls = '' }) {
  const d = set(n, dAspect);
  const dd = d[d.length - 1];
  return `<picture><source media="(min-width: 1024px)" srcset="${d.map((x) => `../assets/img/${x.file} ${x.w}w`).join(', ')}" sizes="${sizesD}" width="${dd.w}" height="${dd.h}">${img(n, { aspect: mAspect, sizes: sizesM, eager: true, cls })}</picture>`;
}

/* ---------- icons (generic line icons drawn for this prototype; no third-party logos) ---------- */
const I = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5l1.3-3.6A7.9 7.9 0 1 1 8.4 19z"/><path d="M9 10.5h6M9 13.5h4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  form: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13"/><path d="M4 6.5l8 6 8-6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h17M3.5 16h17"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>',
  arrow: '<svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>'
};

/* ---------- per-direction constants ---------- */
const DIR = {
  d1: { name: 'D1 · Salon', font: 'instrument-serif-400.woff2', wordmark: '<span class="wm-ub">UB</span><span class="wm-rule" aria-hidden="true"></span><span class="wm-sub">Photography</span>', contact: 'Contact' },
  d2: { name: 'D2 · Projection Room', font: 'barlow-condensed-600.woff2', wordmark: '<span class="wm-ub">UB</span><span class="wm-sub">Photography</span>', contact: 'Contact' },
  d3: { name: 'D3 · Almanac', font: 'schibsted-grotesk-700.woff2', wordmark: '<span class="wm-ub">ub<span class="wm-dot">.</span></span><span class="wm-sub">photography</span>', contact: 'Contact' }
};

/* ---------- shared shell partials ---------- */
const banner = (d) => `<p class="ph-banner"><b>PLACEHOLDER</b> ${DIR[d].name} prototype \u00b7 brand facts and CC0 demo photos are not UB Photography\u2019s</p>`;

const navLinks = [['Work', 'home.html#work'], ['Films', 'home.html#films'], ['Services', 'home.html#services'], ['About', 'home.html#about']];

const header = (d) => `<a class="skip" href="#main">Skip to content</a>
${banner(d)}
<header class="site-header">
  <a class="wordmark" href="home.html" aria-label="UB Photography (placeholder wordmark), home">${DIR[d].wordmark}</a>
  <nav class="primary" aria-label="Primary">${navLinks.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <a class="btn-contact" href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">${I.chat}<span>${DIR[d].contact}</span></a>
  <button class="btn-menu" type="button" data-open-menu aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false"><span class="vh">Menu</span>${I.menu}</button>
</header>`;

function channels(ctx) {
  // UD-002 D3 order: WhatsApp, Call, Form, Email. The form row never navigates away when the form is on the page.
  return `<ul class="channels" role="list">
  <li><a class="channel primary" href="#contact" data-placeholder-channel="whatsapp"><span class="ico">${I.chat}</span><span><strong>WhatsApp</strong><small>Usually the quickest reply · +91 XXXXX XXXXX <span class="ph">placeholder</span></small></span>${I.arrow}</a></li>
  <li><a class="channel" href="#contact" data-placeholder-channel="call"><span class="ico">${I.phone}</span><span><strong>Call</strong><small>+91 XXXXX XXXXX · hours <span class="ph">placeholder</span></small></span>${I.arrow}</a></li>
  <li><a class="channel" href="#inquiry"${ctx === 'sheet' ? ' data-goto-form' : ' data-goto-form'}><span class="ico">${I.form}</span><span><strong>Send an inquiry</strong><small>A short form, about a minute</small></span>${I.arrow}</a></li>
  <li><a class="channel" href="#contact" data-placeholder-channel="email"><span class="ico">${I.mail}</span><span><strong>Email</strong><small>owner email address <span class="ph">placeholder</span></small></span>${I.arrow}</a></li>
</ul>`;
}

const sheet = () => `<dialog class="sheet" id="contact-sheet" aria-labelledby="sheet-h">
  <div class="grab" aria-hidden="true"></div>
  <div class="sheet-head"><h2 id="sheet-h">Start a conversation</h2><button class="btn-close" type="button" data-close data-autofocus><span class="vh">Close</span>${I.close}</button></div>
  ${channels('sheet')}
  <p class="note" data-note role="status" aria-live="polite"></p>
  <p class="fine">Serving <span class="ph">placeholder</span> city and region. Typical reply time <span class="ph">placeholder</span>.</p>
</dialog>`;

const menu = (d) => `<dialog class="menu" id="site-menu" aria-label="Menu">
  <div class="menu-head"><span class="wordmark" aria-hidden="true">${DIR[d].wordmark}</span><button class="btn-close" type="button" data-close data-autofocus><span class="vh">Close menu</span>${I.close}</button></div>
  <nav aria-label="Menu"><ul>${navLinks.map(([t, h]) => `<li><a href="${h}" data-close>${t}</a></li>`).join('')}<li><a href="#contact" data-close>Contact</a></li></ul></nav>
  <ul class="menu-channels" role="list"><li><a href="#contact" data-placeholder-channel="whatsapp">WhatsApp</a></li><li><a href="#contact" data-placeholder-channel="call">Call</a></li><li><a href="#contact" data-placeholder-channel="email">Email</a></li></ul>
  <p class="note" data-note role="status" aria-live="polite"></p>
  <p class="menu-social">Instagram · YouTube <span class="ph">placeholder handles</span></p>
</dialog>`;

function contactSection(d, { kicker, heading, body }) {
  return `<section id="contact" class="contact on-dark" aria-labelledby="contact-h">
  <div class="contact-inner">
    <div class="contact-intro">
      <p class="kicker">${kicker}</p>
      <h2 id="contact-h">${heading}</h2>
      <p class="contact-body">${body}</p>
      ${channels('section')}
      <p class="note" data-note role="status" aria-live="polite"></p>
    </div>
    <div id="inquiry" class="inquiry" tabindex="-1">
      <h3 class="inquiry-h">Send an inquiry</h3>
      <div id="form-summary" class="summary" tabindex="-1" hidden></div>
      <form id="inquiry-form" class="form" novalidate>
        <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" aria-describedby="f-name-err"><p id="f-name-err" class="err" hidden></p></div>
        <div class="field"><label for="f-reach">Phone or email</label><p id="f-reach-hint" class="hint">An Indian mobile (+91) or an email address, so we can reply</p><input id="f-reach" name="reach" inputmode="email" autocomplete="tel" aria-describedby="f-reach-hint f-reach-err"><p id="f-reach-err" class="err" hidden></p></div>
        <div class="field"><label for="f-date">Date, if you know it <span class="opt">(optional)</span></label><input id="f-date" name="date" type="date"></div>
        <div class="field"><label for="f-msg">What are you planning?</label><textarea id="f-msg" name="message" aria-describedby="f-msg-err"></textarea><p id="f-msg-err" class="err" hidden></p></div>
        <p class="fine">We use these details only to reply to you. Privacy notice: <span class="ph">placeholder draft, owner to review</span>.</p>
        <button class="btn-submit" type="submit">Send inquiry</button>
      </form>
      <div id="form-success" class="success" tabindex="-1" role="status" hidden><p><strong>Thank you. Your inquiry is ready to send.</strong></p><p>PLACEHOLDER success message, written by the owner. This prototype sends nothing.</p></div>
    </div>
  </div>
</section>`;
}

const footer = (d) => `<footer class="site-footer">
  <div class="footer-inner">
    <a class="wordmark" href="home.html" aria-label="UB Photography (placeholder wordmark), home">${DIR[d].wordmark}</a>
    <nav aria-label="Footer"><ul role="list">${navLinks.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="#contact">Contact</a></li><li><a href="#top">Privacy <span class="ph">draft</span></a></li><li><a href="#top">Image copyright <span class="ph">draft</span></a></li></ul></nav>
    <p class="footer-facts">+91 XXXXX XXXXX · WhatsApp · owner email · city, region <span class="ph">all placeholder</span></p>
    <p class="footer-credit">Demo photographs: CC0 1.0, via Wikimedia Commons (originally Unsplash). Photographers credited on each image. They are not UB Photography’s work. © UB Photography <span class="ph">placeholder</span></p>
  </div>
</footer>`;

function page(d, kind, title, body) {
  return `<!doctype html>
<html lang="en-IN" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${title} · PLACEHOLDER · UB Photography direction ${d.toUpperCase()}</title>
<link rel="preload" href="../assets/fonts/${DIR[d].font}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="style.css">
</head>
<body class="${d} page-${kind}">
${header(d)}
${body}
${footer(d)}
${sheet()}
${menu(d)}
<script src="../shared/proto.js" defer></script>
</body>
</html>
`;
}

/* =====================================================================================
   D1 SALON: an exhibition wall. Matted prints, museum wall labels, Roman room numbers.
   ===================================================================================== */
const d1Home = page('d1', 'home', 'Home', `<main id="main">
<section class="hero" aria-labelledby="h1">
  <figure class="print print--hero">
    <div class="mat">${hero('wedding-hands-held-ceremony', { mAspect: '4x5', dAspect: 'orig', sizesM: 'calc(100vw - 24px)', sizesD: '(min-width: 1024px) 54vw, 100vw' })}</div>
    <figcaption class="label"><span class="no">No. 01</span><span class="cat">Weddings</span><span class="credit">${credit('wedding-hands-held-ceremony')}</span></figcaption>
  </figure>
  <div class="hero-text">
    <p class="kicker">Photography and films · city, India <span class="ph">placeholder</span></p>
    <h1 id="h1">Photographs that keep the feeling of the day.</h1>
    <p class="lede">Weddings, celebrations, places and objects, hung like an exhibition. <span class="ph">placeholder copy</span></p>
    <p class="cta-row"><a class="btn-line" href="#work">See the work</a><a class="btn-text" href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Plan a shoot</a></p>
  </div>
</section>

<section id="work" class="wall" aria-labelledby="work-h">
  <header class="sec-head"><p class="room">Room I</p><h2 id="work-h">On the wall</h2><p class="sec-intro">Selected stories, chosen by the owner in UB Studio. <span class="ph">placeholder selection</span></p></header>
  <ol class="prints" role="list">
    <li><a class="print-link" href="story.html"><figure class="print"><div class="mat">${img('wedding-mehndi-hands-ritual-plate', { aspect: '4x5', sizes: '(min-width: 1024px) 40vw, calc(100vw - 64px)' })}</div></figure>
      <div class="label"><span class="no">No. 02</span><h3>Hands, henna and gold</h3><p class="meta">Weddings · 2026 · <span class="ph">placeholder project</span></p><span class="view">View the story ${I.arrow}</span><span class="credit">${credit('wedding-mehndi-hands-ritual-plate')}</span></div></a></li>
    <li><a class="print-link" href="story.html"><figure class="print"><div class="mat">${img('event-prayer-candles', { aspect: '4x5', sizes: '(min-width: 1024px) 40vw, calc(100vw - 64px)' })}</div></figure>
      <div class="label"><span class="no">No. 03</span><h3>A night of small flames</h3><p class="meta">Events and festivals · 2026 · <span class="ph">placeholder project</span></p><span class="view">View the story ${I.arrow}</span><span class="credit">${credit('event-prayer-candles')}</span></div></a></li>
    <li><a class="print-link" href="story.html"><figure class="print"><div class="mat">${img('architecture-jal-mahal-jaipur', { aspect: '4x5', sizes: '(min-width: 1024px) 40vw, calc(100vw - 64px)' })}</div></figure>
      <div class="label"><span class="no">No. 04</span><h3>Stone, water, stillness</h3><p class="meta">Architecture · 2025 · <span class="ph">placeholder project</span></p><span class="view">View the story ${I.arrow}</span><span class="credit">${credit('architecture-jal-mahal-jaipur')}</span></div></a></li>
  </ol>
</section>

<section class="rooms" aria-labelledby="rooms-h">
  <header class="sec-head"><p class="room">Room II</p><h2 id="rooms-h">Collections</h2></header>
  <ul class="room-list" role="list">
    ${[['Weddings and ceremonies', 'wedding-bridal-bouquet-roses', 6], ['Events and festivals', 'event-paper-lanterns-canopy', 5], ['Landscapes and travel', 'landscape-tea-hill-munnar', 10], ['Architecture and interiors', 'architecture-brick-arcade-dehradun', 4], ['Products and still life', 'product-spices-flatlay-dark', 5]].map(([t, n, c], i) => `<li><a href="story.html"><span class="rn">${['i', 'ii', 'iii', 'iv', 'v'][i]}</span><span class="rt">${t}<small>${c} stories · <span class="ph">placeholder</span></small></span>${img(n, { aspect: '4x5', sizes: '(min-width: 1024px) 200px, 64px', altText: '', thumb: true })}</a></li>`).join('\n    ')}
  </ul>
</section>

<section id="films" class="film" aria-labelledby="films-h">
  <header class="sec-head"><p class="room">Room III</p><h2 id="films-h">Films</h2></header>
  <figure class="print print--film">
    <div class="mat poster">${img('event-firework-burst-night', { sizes: '(min-width: 1024px) 60vw, calc(100vw - 64px)' })}
      <button class="play" type="button" data-film><span class="play-ico">${I.play}</span><span>Play film <span class="dur">3:20</span></span></button></div>
    <figcaption class="label"><span class="no">Film 01</span><span class="cat">Celebration film · sound off until you choose <span class="ph">placeholder film</span></span><span class="credit">${credit('event-firework-burst-night')} (poster only)</span></figcaption>
    <p class="note" data-note role="status" aria-live="polite"></p>
  </figure>
</section>

<section id="services" class="text-pair" aria-labelledby="services-h">
  <header class="sec-head"><p class="room">Room IV</p><h2 id="services-h">Commissions</h2></header>
  <ul class="service-list" role="list">
    <li><h3>Weddings and ceremonies</h3><p>Full-day coverage and a film. Scope and inclusions written by the owner. <span class="ph">placeholder</span></p><a href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Ask about this</a></li>
    <li><h3>Events and celebrations</h3><p>Festivals, family occasions and brand events. <span class="ph">placeholder</span></p><a href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Ask about this</a></li>
    <li><h3>Places, spaces and products</h3><p>Architecture, interiors and still life for print and web. <span class="ph">placeholder</span></p><a href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Ask about this</a></li>
  </ul>
</section>

<section id="about" class="about" aria-labelledby="about-h">
  <header class="sec-head"><p class="room">Room V</p><h2 id="about-h">The photographer</h2></header>
  <p class="about-body">A short introduction in the owner’s own words: who they are, how they work and where they travel. No portrait, client names or awards appear until the owner supplies them. <span class="ph">placeholder bio</span></p>
  <a class="btn-line" href="#about">Read more</a>
</section>

${contactSection('d1', { kicker: 'Visitors’ desk', heading: 'Tell us about your day.', body: 'WhatsApp is usually quickest. Every channel reaches the photographer directly. <span class="ph">placeholder copy</span>' })}
</main>`);

const d1Story = page('d1', 'story', 'Hands, henna and gold', `<main id="main">
<article class="story" aria-labelledby="h1">
  <figure class="print print--hero">
    <div class="mat">${hero('wedding-hands-held-ceremony', { mAspect: '4x5', dAspect: 'orig', sizesM: 'calc(100vw - 24px)', sizesD: '(min-width: 1024px) 54vw, 100vw' })}</div>
    <figcaption class="label"><span class="no">No. 02 · 1 of 7</span><span class="credit">${credit('wedding-hands-held-ceremony')}</span></figcaption>
  </figure>
  <header class="story-head">
    <p class="kicker"><a href="home.html#work">Weddings</a> · <span class="ph">placeholder project</span></p>
    <h1 id="h1">Hands, henna and gold</h1>
    <dl class="facts"><div><dt>Category</dt><dd>Weddings and ceremonies</dd></div><div><dt>Place</dt><dd>City, region <span class="ph">placeholder</span></dd></div><div><dt>Year</dt><dd>2026 <span class="ph">placeholder</span></dd></div></dl>
  </header>
  <div class="story-text"><p class="lede">A project story opens with a short paragraph from the owner: what the day was, what mattered to the people in it, and what the photographs try to hold. <span class="ph">placeholder text</span></p></div>

  <figure class="print print--inset"><div class="mat">${img('wedding-mehndi-hands-ritual-plate', { aspect: '4x5', sizes: '(min-width: 1024px) 44vw, calc(100vw - 64px)' })}</div>
    <figcaption class="label"><span class="no">2 of 7</span><span class="cat">Caption written by the owner in UB Studio. <span class="ph">placeholder</span></span><span class="credit">${credit('wedding-mehndi-hands-ritual-plate')}</span></figcaption></figure>

  <div class="story-text"><p>Body copy runs at 17 px on a measure of about 40–45 characters on a 390 px phone and at most 64 on a desktop. Each paragraph sits between photographs, the way a wall text sits between frames. <span class="ph">placeholder text</span></p></div>

  <div class="pair">
    <figure class="print"><div class="mat">${img('wedding-bouquet-pastel-roses', { aspect: '4x5', sizes: '(min-width: 1024px) 28vw, calc(50vw - 30px)' })}</div><figcaption class="label"><span class="no">3 of 7</span><span class="credit">${credit('wedding-bouquet-pastel-roses')}</span></figcaption></figure>
    <figure class="print"><div class="mat">${img('wedding-bridal-bouquet-roses', { aspect: '4x5', sizes: '(min-width: 1024px) 28vw, calc(50vw - 30px)' })}</div><figcaption class="label"><span class="no">4 of 7</span><span class="credit">${credit('wedding-bridal-bouquet-roses')}</span></figcaption></figure>
  </div>

  <figure class="print print--wide"><div class="mat">${img('wedding-floral-wreath-fence', { sizes: '(min-width: 1024px) 70vw, calc(100vw - 24px)' })}</div>
    <figcaption class="label"><span class="no">5 of 7</span><span class="cat">A landscape frame keeps its whole width on a phone; it is never cropped to fill. <span class="ph">placeholder</span></span><span class="credit">${credit('wedding-floral-wreath-fence')}</span></figcaption></figure>

  <section class="plates" aria-labelledby="plates-h">
    <h2 id="plates-h">All seven photographs</h2>
    <ul role="list">
      ${['wedding-hands-held-ceremony', 'wedding-mehndi-hands-ritual-plate', 'wedding-bouquet-pastel-roses', 'wedding-bridal-bouquet-roses', 'wedding-floral-wreath-fence', 'wedding-rings-succulent'].map((n, i) => `<li><button type="button" class="plate" aria-label="Open photograph ${i + 1} of 7 in the viewer">${img(n, { aspect: R[n + '|4x5'] ? '4x5' : 'orig', sizes: '(min-width: 1024px) 180px, calc(33vw - 20px)', altText: '', thumb: true })}</button></li>`).join('\n      ')}
      <li><button type="button" class="plate plate--more" aria-label="Open photograph 7 of 7 in the viewer"><span>+1</span></button></li>
    </ul>
    <p class="fine">Viewer (swipe, arrow keys, Escape) is specified in S1-007; buttons here are visual only.</p>
  </section>

  <section class="credits" aria-labelledby="credits-h">
    <h2 id="credits-h">Credits</h2>
    <dl><div><dt>Photography and film</dt><dd>UB Photography <span class="ph">placeholder</span></dd></div><div><dt>Client</dt><dd>Shown only with the client’s permission <span class="ph">placeholder</span></dd></div></dl>
  </section>
</article>

${contactSection('d1', { kicker: 'Visitors’ desk', heading: 'Planning something like this?', body: 'Share your date and city. WhatsApp is usually quickest. <span class="ph">placeholder copy</span>' })}

<nav class="next" aria-label="Next project"><a href="story.html"><span class="no">Next · No. 03</span><span class="next-t">A night of small flames</span>${img('event-prayer-candles', { aspect: '4x5', sizes: '(min-width: 1024px) 240px, 96px', altText: '', thumb: true })}</a></nav>
</main>`);

/* =====================================================================================
   D2 PROJECTION ROOM: a dark screening room. Full-bleed frames, contact-sheet grid,
   edge-print numbering, safelight amber for every action.
   ===================================================================================== */
const edge = (a, b) => `<p class="edge" aria-hidden="true"><span>${a}</span><span>${b}</span></p>`;
const d2Home = page('d2', 'home', 'Home', `<main id="main">
<section class="hero" aria-labelledby="h1">
  <figure class="frame frame--hero">${hero('event-prayer-candles', { mAspect: '4x5', dAspect: '16x9', sizesM: '100vw', sizesD: '100vw' })}
    <figcaption class="edge-cap"><span class="fr">FR 01</span><span>Events and festivals</span><span class="credit">${credit('event-prayer-candles')}</span></figcaption></figure>
  <div class="hero-text">
    <p class="kicker">Photography + cinematography · city, India <span class="ph">placeholder</span></p>
    <h1 id="h1">Every frame,<br>a feeling.</h1>
    <p class="lede">Weddings, celebrations and journeys, photographed and filmed for the big screen and the phone in your hand. <span class="ph">placeholder copy</span></p>
    <p class="cta-row"><a class="btn-amber" href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Plan a shoot</a><a class="btn-ghost" href="#films">Watch films</a></p>
  </div>
</section>

<section id="work" class="sheet-grid" aria-labelledby="work-h">
  <header class="sec-head"><h2 id="work-h"><span class="reel">Reel 01</span>Selected work</h2><p class="sec-intro">Curated by the owner. <span class="ph">placeholder selection</span></p></header>
  <ul class="frames" role="list">
    ${[['wedding-hands-held-ceremony', 'Hands, henna and gold', 'Weddings', '4x5'], ['event-sparkler-sparks-dark', 'A night of small flames', 'Events', '4x5'], ['landscape-chandrashila-stone-hut', 'Above the cloud line', 'Travel', '4x5'], ['product-wire-wrapped-pendant', 'Gold wire, green stone', 'Products', '4x5'], ['architecture-brick-arcade-dehradun', 'Arches in afternoon light', 'Architecture', '4x5']].map(([n, t, c, a], i) => `<li class="${i === 0 ? 'wide' : ''}"><a href="story.html"><figure class="frame">${img(n, { aspect: i === 0 ? 'orig' : a, sizes: i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw', thumb: i !== 0 })}<figcaption><span class="fr">FR 0${i + 2}</span><span class="t">${t}</span><span class="c">${c} <span class="ph">placeholder</span></span></figcaption></figure></a></li>`).join('\n    ')}
    <li class="more"><a href="home.html#work"><span>All work</span><small>5 collections · 30 stories <span class="ph">placeholder</span></small>${I.arrow}</a></li>
  </ul>
</section>

<section id="films" class="films" aria-labelledby="films-h">
  <header class="sec-head"><h2 id="films-h"><span class="reel">Reel 02</span>Films</h2></header>
  <figure class="film-feature">
    <div class="poster">${img('event-firework-burst-night', { sizes: '100vw' })}<button class="play" type="button" data-film><span class="play-ico">${I.play}</span><span class="vh">Play film: </span></button></div>
    <figcaption><span class="fr">FILM 01 · 3:20</span><span class="t">Celebration film</span><span class="c">Tap to play · sound stays off until you turn it on · <span class="ph">placeholder film</span></span><span class="credit">${credit('event-firework-burst-night')} (poster)</span></figcaption>
    <p class="note" data-note role="status" aria-live="polite"></p>
  </figure>
</section>

<section class="collections" aria-labelledby="col-h">
  <header class="sec-head"><h2 id="col-h"><span class="reel">Index</span>Collections</h2></header>
  <ul class="col-list" role="list">
    ${[['Weddings and ceremonies', 6], ['Events and festivals', 5], ['Landscapes and travel', 10], ['Architecture and interiors', 4], ['Products and still life', 5]].map(([t, c], i) => `<li><a href="story.html"><span class="fr">0${i + 1}</span><span class="t">${t}</span><span class="c">${c}</span>${I.arrow}</a></li>`).join('\n    ')}
  </ul>
  <p class="fine">Categories and counts are owner-edited in UB Studio. <span class="ph">placeholder</span></p>
</section>

<section id="services" class="services" aria-labelledby="services-h">
  <header class="sec-head"><h2 id="services-h"><span class="reel">Bookings</span>Services</h2></header>
  <ul class="svc" role="list">
    <li><h3>Weddings</h3><p>Photography and a wedding film, planned with you. <span class="ph">placeholder</span></p></li>
    <li><h3>Events</h3><p>Festivals, family occasions, launches. <span class="ph">placeholder</span></p></li>
    <li><h3>Commercial</h3><p>Products, spaces and brand films. <span class="ph">placeholder</span></p></li>
  </ul>
</section>

<section id="about" class="about" aria-labelledby="about-h">
  <h2 id="about-h"><span class="reel">Director’s note</span>About</h2>
  <p>The owner introduces themselves here in their own words. No portrait, client list or awards appear until the owner supplies real ones. <span class="ph">placeholder bio</span></p>
</section>

${contactSection('d2', { kicker: 'Bookings open', heading: 'Let’s make your film.', body: 'WhatsApp is usually quickest; every channel reaches the photographer. <span class="ph">placeholder copy</span>' })}
</main>`);

const d2Story = page('d2', 'story', 'A night of small flames', `<main id="main">
<article class="story" aria-labelledby="h1">
  <figure class="frame frame--hero">${hero('event-prayer-candles', { mAspect: '4x5', dAspect: '16x9', sizesM: '100vw', sizesD: '100vw' })}
    <figcaption class="edge-cap"><span class="fr">FR 01 / 08</span><span class="credit">${credit('event-prayer-candles')}</span></figcaption></figure>
  <header class="story-head">
    <p class="kicker"><a href="home.html#work">Events and festivals</a> · <span class="ph">placeholder project</span></p>
    <h1 id="h1">A night of small flames</h1>
    <dl class="facts"><div><dt>Frames</dt><dd>08</dd></div><div><dt>Place</dt><dd>City <span class="ph">placeholder</span></dd></div><div><dt>Year</dt><dd>2026 <span class="ph">placeholder</span></dd></div></dl>
  </header>
  <div class="story-text"><p class="lede">The owner opens the story with a few lines about the evening, the people and the light. <span class="ph">placeholder text</span></p></div>

  <figure class="frame scene">${img('event-paper-lanterns-canopy', { aspect: '4x5', sizes: '(min-width: 1024px) 50vw, 100vw' })}<figcaption><span class="fr">Scene 02</span><span class="c">Caption from UB Studio. <span class="ph">placeholder</span></span><span class="credit">${credit('event-paper-lanterns-canopy')}</span></figcaption></figure>
  <div class="story-text"><p>Text sits in a narrow column on the dark screen, 17 px on a 38–42 character measure, so it reads like a title card between scenes. <span class="ph">placeholder text</span></p></div>
  <div class="strip">
    <figure class="frame">${img('event-sparkler-sparks-dark', { aspect: '4x5', sizes: '(min-width: 1024px) 33vw, 50vw' })}<figcaption><span class="fr">Scene 03</span><span class="credit">${credit('event-sparkler-sparks-dark')}</span></figcaption></figure>
    <figure class="frame">${img('event-lamp-flame-dark', { aspect: '4x5', sizes: '(min-width: 1024px) 33vw, 50vw' })}<figcaption><span class="fr">Scene 04</span><span class="credit">${credit('event-lamp-flame-dark')}</span></figcaption></figure>
  </div>
  <figure class="frame scene scene--wide">${img('event-firework-burst-night', { sizes: '100vw' })}<figcaption><span class="fr">Scene 05</span><span class="c">Landscape frames run full-bleed at their own shape. <span class="ph">placeholder</span></span><span class="credit">${credit('event-firework-burst-night')}</span></figcaption></figure>

  <section class="contact-strip" aria-labelledby="cs-h">
    <h2 id="cs-h">All 8 frames</h2>
    <ul role="list">${['event-prayer-candles', 'event-paper-lanterns-canopy', 'event-sparkler-sparks-dark', 'event-lamp-flame-dark', 'event-firework-burst-night', 'wedding-rings-succulent', 'product-spices-flatlay-dark', 'product-wire-wrapped-pendant'].map((n, i) => `<li><button type="button" aria-label="Open frame ${i + 1} of 8 in the viewer">${img(n, { aspect: '4x5', sizes: '(min-width: 1024px) 160px, 25vw', altText: '', thumb: true })}<span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></button></li>`).join('')}</ul>
    <p class="fine">Viewer behaviour (swipe, arrow keys, Escape) is specified in S1-007; frames here are visual only.</p>
  </section>

  <section class="end-credits" aria-labelledby="credits-h">
    <h2 id="credits-h">Credits</h2>
    <dl><div><dt>Photography</dt><dd>UB Photography <span class="ph">placeholder</span></dd></div><div><dt>Film</dt><dd>UB Photography <span class="ph">placeholder</span></dd></div><div><dt>Client</dt><dd>Named only with permission <span class="ph">placeholder</span></dd></div></dl>
  </section>
</article>

${contactSection('d2', { kicker: 'Bookings open', heading: 'Planning a night like this?', body: 'Share the date and city; WhatsApp is usually quickest. <span class="ph">placeholder copy</span>' })}

<nav class="next" aria-label="Next project"><a href="story.html">${img('landscape-chandrashila-stone-hut', { sizes: '100vw', altText: '' })}<span class="next-l"><span class="fr">Next reel</span><span class="t">Above the cloud line</span></span></a></nav>
</main>`);

/* =====================================================================================
   D3 ALMANAC: an indigo field almanac. Asymmetric 6/12-column grid, numbered index,
   figure references, serif reading text, turmeric for action.
   ===================================================================================== */
const d3Home = page('d3', 'home', 'Home', `<main id="main">
<section class="hero" aria-labelledby="h1">
  <p class="fig-no" aria-hidden="true">Fig. 01</p>
  <figure class="bleed-r">${hero('landscape-gurudongmar-lake-peaks', { mAspect: '4x5', dAspect: '21x9', sizesM: 'calc(100vw - 16px)', sizesD: '(min-width: 1024px) 66vw, 100vw' })}
    <figcaption><span class="cat">Landscapes and travel</span><span class="credit">${credit('landscape-gurudongmar-lake-peaks')}</span></figcaption></figure>
  <div class="hero-text">
    <h1 id="h1">Light, land and the people in it.</h1>
    <p class="lede">Photography and films of weddings, celebrations, journeys and things made by hand, from city, India. <span class="ph">placeholder copy</span></p>
    <p class="cta-row"><a class="btn-ink" href="#work">Browse the index</a><a class="btn-u" href="#contact" data-open-sheet aria-haspopup="dialog" aria-controls="contact-sheet" aria-expanded="false">Ask about a date</a></p>
  </div>
</section>

<section id="work" class="index" aria-labelledby="work-h">
  <header class="sec-head"><p class="sec-no">01</p><h2 id="work-h">Index of work</h2></header>
  <ol class="idx" role="list">
    ${[['wedding-mehndi-hands-ritual-plate', 'Hands, henna and gold', 'Weddings', '2026'], ['event-sparkler-sparks-dark', 'A night of small flames', 'Events', '2026'], ['landscape-chandrashila-stone-hut', 'Above the cloud line', 'Travel', '2025'], ['product-spices-flatlay-dark', 'Spice, studied', 'Products', '2025'], ['architecture-jal-mahal-jaipur', 'Stone, water, stillness', 'Architecture', '2025']].map(([n, t, c, y], i) => `<li class="${i === 0 ? 'lead' : ''}"><a href="story.html">${i === 0 ? `<figure>${img(n, { sizes: '(min-width: 1024px) 50vw, calc(100vw - 32px)', maxW: 828 })}<figcaption class="credit">${credit(n)}</figcaption></figure>` : img(n, { aspect: '4x5', sizes: '(min-width: 1024px) 120px, 96px', altText: '', thumb: true })}<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${t}</span><span class="m">${c} · ${y} <span class="ph">placeholder</span></span></a></li>`).join('\n    ')}
  </ol>
</section>

<section class="collections" aria-labelledby="col-h">
  <header class="sec-head"><p class="sec-no">02</p><h2 id="col-h">Collections</h2></header>
  <ul class="col-grid" role="list">
    ${[['Weddings', 'wedding-bridal-bouquet-roses', 6], ['Events', 'event-paper-lanterns-canopy', 5], ['Travel', 'landscape-tea-hill-munnar', 10], ['Architecture', 'architecture-brick-arcade-dehradun', 4], ['Products', 'product-wire-wrapped-pendant', 5]].map(([t, n, c], i) => `<li class="c${i}"><a href="story.html">${img(n, { aspect: '4x5', sizes: '(min-width: 1024px) 20vw, 45vw', altText: '', thumb: true })}<span class="t">${t}</span><span class="m">${c} stories <span class="ph">placeholder</span></span></a></li>`).join('\n    ')}
  </ul>
</section>

<section id="films" class="films on-dark" aria-labelledby="films-h">
  <header class="sec-head"><p class="sec-no">03</p><h2 id="films-h">Films</h2></header>
  <figure class="film">
    <div class="poster">${img('landscape-clouds-over-forest-hills', { sizes: '(min-width: 1024px) 60vw, 100vw' })}<button class="play" type="button" data-film><span class="play-ico">${I.play}</span><span>Play <span class="vh">film</span></span></button></div>
    <figcaption><span class="t">A journey film, 4 minutes</span><span class="m">Tap to play; sound stays off until you choose. <span class="ph">placeholder film</span></span><span class="credit">${credit('landscape-clouds-over-forest-hills')} (poster)</span></figcaption>
    <p class="note" data-note role="status" aria-live="polite"></p>
  </figure>
</section>

<section id="services" class="services" aria-labelledby="services-h">
  <header class="sec-head"><p class="sec-no">04</p><h2 id="services-h">Services</h2></header>
  <ol class="svc" role="list">
    <li><span class="n">4.1</span><h3>Weddings and ceremonies</h3><p>Photographs and a film of the whole celebration. <span class="ph">placeholder</span></p></li>
    <li><span class="n">4.2</span><h3>Events and festivals</h3><p>Family occasions, festivals, launches. <span class="ph">placeholder</span></p></li>
    <li><span class="n">4.3</span><h3>Travel, spaces and products</h3><p>Commissions for print, web and social. <span class="ph">placeholder</span></p></li>
  </ol>
</section>

<section id="about" class="about" aria-labelledby="about-h">
  <header class="sec-head"><p class="sec-no">05</p><h2 id="about-h">About</h2></header>
  <p>The owner writes this note: who they are, how they like to work and where they travel. Nothing here is invented. <span class="ph">placeholder bio</span></p>
</section>

${contactSection('d3', { kicker: '06 · Contact', heading: 'Tell us the date, the city and the feeling.', body: 'WhatsApp is usually quickest. Every channel reaches the photographer. <span class="ph">placeholder copy</span>' })}
</main>`);

const d3Story = page('d3', 'story', 'Above the cloud line', `<main id="main">
<article class="story" aria-labelledby="h1">
  <header class="story-head">
    <p class="kicker"><a href="home.html#work">Landscapes and travel</a> · <span class="ph">placeholder project</span></p>
    <h1 id="h1">Above the cloud line</h1>
    <dl class="facts"><div><dt>Figures</dt><dd>6</dd></div><div><dt>Region</dt><dd>Region <span class="ph">placeholder</span></dd></div><div><dt>Year</dt><dd>2025 <span class="ph">placeholder</span></dd></div></dl>
  </header>
  <figure class="bleed-r">${hero('landscape-gurudongmar-lake-peaks', { mAspect: '4x5', dAspect: '21x9', sizesM: 'calc(100vw - 16px)', sizesD: '(min-width: 1024px) 66vw, 100vw' })}
    <figcaption><span class="fig">Fig. 1</span><span class="credit">${credit('landscape-gurudongmar-lake-peaks')}</span></figcaption></figure>
  <div class="story-text"><p class="lede">An opening paragraph in the owner’s words sets the scene: where the journey went, and why <a href="#fig2">(fig. 2)</a> matters. <span class="ph">placeholder text</span></p></div>
  <figure id="fig2" class="bleed-l">${img('landscape-chandrashila-stone-hut', { aspect: '4x5', sizes: '(min-width: 1024px) 50vw, calc(100vw - 48px)' })}<figcaption><span class="fig">Fig. 2</span><span class="c">Owner caption. <span class="ph">placeholder</span></span><span class="credit">${credit('landscape-chandrashila-stone-hut')}</span></figcaption></figure>
  <div class="story-text"><p>Reading text is a serif at 18 px with a 1.6 line height, set across the 6-column grid at about 40 characters a line on a phone and at most 66 on a desktop. Figure numbers tie the words to the photographs. <span class="ph">placeholder text</span></p></div>
  <figure class="full">${img('landscape-manali-forested-peaks', { sizes: '100vw' })}<figcaption><span class="fig">Fig. 3</span><span class="c">A full-width landscape at its own shape. <span class="ph">placeholder</span></span><span class="credit">${credit('landscape-manali-forested-peaks')}</span></figcaption></figure>
  <div class="duo">
    <figure>${img('landscape-tea-hill-munnar', { aspect: '4x5', sizes: '(min-width: 1024px) 30vw, calc(58vw - 16px)' })}<figcaption><span class="fig">Fig. 4</span><span class="credit">${credit('landscape-tea-hill-munnar')}</span></figcaption></figure>
    <figure>${img('landscape-desert-dunes-blue-sky', { aspect: '4x5', sizes: '(min-width: 1024px) 20vw, calc(42vw - 16px)' })}<figcaption><span class="fig">Fig. 5</span><span class="credit">${credit('landscape-desert-dunes-blue-sky')}</span></figcaption></figure>
  </div>
  <section class="plates" aria-labelledby="plates-h">
    <h2 id="plates-h">Plates</h2>
    <ol role="list">${['landscape-gurudongmar-lake-peaks', 'landscape-chandrashila-stone-hut', 'landscape-manali-forested-peaks', 'landscape-tea-hill-munnar', 'landscape-desert-dunes-blue-sky', 'landscape-clouds-over-forest-hills'].map((n, i) => `<li><button type="button" aria-label="Open figure ${i + 1} of 6 in the viewer">${img(n, { sizes: '(min-width: 1024px) 200px, calc(50vw - 20px)', altText: '', thumb: true })}<span aria-hidden="true">Fig. ${i + 1}</span></button></li>`).join('')}</ol>
    <p class="fine">Viewer behaviour is specified in S1-007; plates here are visual only.</p>
  </section>
  <section class="credits" aria-labelledby="credits-h">
    <h2 id="credits-h">Credits</h2>
    <dl><div><dt>Photography</dt><dd>UB Photography <span class="ph">placeholder</span></dd></div><div><dt>Client</dt><dd>Named only with permission <span class="ph">placeholder</span></dd></div></dl>
  </section>
</article>

${contactSection('d3', { kicker: 'Contact', heading: 'Want a journey like this photographed?', body: 'Send the dates and places. WhatsApp is usually quickest. <span class="ph">placeholder copy</span>' })}

<nav class="next" aria-label="Next project"><a href="story.html"><span class="n">Next · 02</span><span class="t">A night of small flames</span>${img('event-sparkler-sparks-dark', { aspect: '4x5', sizes: '(min-width: 1024px) 200px, 96px', altText: '', thumb: true })}</a></nav>
</main>`);

const out = { 'd1/home.html': d1Home, 'd1/story.html': d1Story, 'd2/home.html': d2Home, 'd2/story.html': d2Story, 'd3/home.html': d3Home, 'd3/story.html': d3Story };
for (const [f, html] of Object.entries(out)) { writeFileSync(join(proto, f), html); console.log('wrote', f, html.length, 'bytes'); }
