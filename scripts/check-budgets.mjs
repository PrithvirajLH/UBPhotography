// S2-002 build-failing performance budget checker (ADR-0014, ADR-0017 parts A-D, Amendment 1 E2, ADR-0018).
//
// Reads ONLY the production build output: .cloudflare/output/v1/workers/default/assets/ (ADR-0018, PD-013).
// Never reads dist/, never talks to a server, refuses dev-server input. Exit codes:
//   0 pass | 1 budget violation | 2 environment/usage error (missing output, 0 routes, dev input, unknown option).
// All sizes are gzip bytes for JS/CSS/HTML and on-disk (already encoded) bytes for fonts and images.
// 1 KB = 1000 bytes (the stricter reading; ADR-0017 uses MB = 10^6, so KB = 10^3).
import { existsSync, readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve, dirname, join, posix, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const OUTPUT_SUBPATH = '.cloudflare/output/v1/workers/default/assets';
export const KB = 1000;

// Budget table. `source` is printed in the report so every number is traceable.
export const BUDGETS = {
  jsGzip: { limit: 60 * KB, source: 'ADR-0014: initial-route JS <= 60 KB gzip (first-party + declared third-party)' },
  motionInitialGzip: { limit: 1.8 * KB, source: 'ADR-0017 part C / motion budgets.md: initial-route motion code <= 1.8 KB (inside the 60 KB)' },
  cssGzip: { limit: 30 * KB, source: 'ADR-0014: initial-route CSS <= 30 KB gzip' },
  htmlGzip: { limit: 40 * KB, source: 'ADR-0014: HTML document <= 40 KB gzip' },
  fontsBytes: { limit: 80 * KB, source: 'ADR-0014: web fonts <= 80 KB woff2 total on the initial route' },
  fontPreloadBytes: { limit: 30 * KB, source: 'ADR-0014: 1 font preload <= 30 KB' },
  fontPreloadCount: { limit: 1, source: 'ADR-0014: 1 font preload' },
  fontFamilies: { limit: 2, source: 'ADR-0014: <= 2 font families' },
  lcpImageBytes: { limit: 100 * KB, source: 'ADR-0014: LCP hero image mobile <= 100 KB (fetchpriority=high image, 828 w rendition)' },
  homeWeight: { limit: 700 * KB, source: 'ADR-0014: home page weight at load (mobile) <= 700 KB' },
  pageWeight: { limit: 900 * KB, source: 'ADR-0014: other public templates <= 900 KB' },
  motionChunkT12: { limit: 40 * KB, source: 'ADR-0017 Amendment 1 E2: raw WebGL2 Tier 1/2 chunk <= 40 KB gzip (lazy chunk, checked when present)' },
};

// Third-party scripts must be declared with a size, or the check fails (ADR-0014: 0 KB third-party before interaction
// except the analytics beacon). The Cloudflare Web Analytics beacon size is UNVERIFIED in ADR-0014, so it is not
// pre-declared here: a page that loads it fails until its measured size is declared (see declareThirdParty option).
export const THIRD_PARTY_DECLARED = [];

const MOTION_NAME = /(^|[/_.-])(motion|tier)([/_.-]|$)/i; // script src, or inline <script data-motion>/id containing motion|tier
const THREE_NAME = /(^|[/_.-])three([/_.-]|\.|$)/i;
const THREE_CONTENT = /__THREE__|THREE\.REVISION/;
const MOTION_CHUNK_NAME = /(^|[/_.-])(motion-chunk|easel|webgl)([/_.-]|\.|$)/i;

const gz = (buf) => gzipSync(buf, { level: 9 }).length;
const fmt = (n) => `${(n / KB).toFixed(2)} KB`;

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function routeOf(assetsDir, file) {
  const rel = relative(assetsDir, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel.replace(/\.html$/, '');
}

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    if (m[1] === tag.slice(1).split(/\s/)[0]) continue;
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return out;
}

// HTML attribute values are entity-encoded: decode common named entities and all numeric ones in a single pass
// (single pass so "&amp;quot;" correctly becomes "&quot;", not a quote).
const NAMED_ENTITIES = { quot: '"', apos: "'", amp: '&', lt: '<', gt: '>' };
export function decodeEntities(v) {
  return v.replace(/&(?:#(\d+)|#[xX]([0-9a-fA-F]+)|([a-zA-Z]+));/g, (all, dec, hex, name) => {
    if (name) return Object.hasOwn(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : all;
    const cp = dec !== undefined ? Number(dec) : parseInt(hex, 16);
    return cp > 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff) ? String.fromCodePoint(cp) : all;
  });
}

// Resolve a reference found in HTML or JS to a file path inside the assets dir, or null for an external/unresolvable URL.
function resolveRef(assetsDir, fromUrlPath, ref) {
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean || /^(data:|blob:|mailto:|tel:)/.test(clean)) return { skip: true };
  if (/^(https?:)?\/\//.test(clean)) return { external: ref };
  const urlPath = clean.startsWith('/') ? posix.normalize(clean) : posix.normalize(posix.join(posix.dirname(fromUrlPath), clean));
  const file = join(assetsDir, ...urlPath.split('/').filter(Boolean));
  return { file, urlPath };
}

const IMPORT_RE = /(?:^|[^.\w$])(?:import|export)\s*(?:[^;"'()=]{0,400}?\s*from\s*)?["']([^"']+)["']/g;
const DYNAMIC_RE = /import\(\s*["']([^"']+)["']\s*\)/g;

function followJs(assetsDir, entryRef, entryFrom, state) {
  // state: { seen:Map(file->info), lazy:Set, missing:[], external:[] }
  const queue = [{ ref: entryRef, from: entryFrom, via: 'html' }];
  while (queue.length) {
    const { ref, from, via } = queue.shift();
    const r = resolveRef(assetsDir, from, ref);
    if (r.skip) continue;
    if (r.external) {
      state.external.push({ url: r.external, via });
      continue;
    }
    if (state.seen.has(r.file)) continue;
    if (!existsSync(r.file)) {
      state.missing.push(r.urlPath);
      continue;
    }
    const buf = readFileSync(r.file);
    const text = buf.toString('latin1');
    state.seen.set(r.file, { urlPath: r.urlPath, gzip: gz(buf), raw: buf.length, via, text });
    for (const m of text.matchAll(IMPORT_RE)) queue.push({ ref: m[1], from: r.urlPath, via: 'import' });
    for (const m of text.matchAll(DYNAMIC_RE)) {
      const d = resolveRef(assetsDir, r.urlPath, m[1]);
      if (d.urlPath) state.lazy.add(d.urlPath);
    }
  }
}

function pickCandidate(srcset, targetW = 828) {
  const cands = srcset
    .split(',')
    .map((s) => s.trim().split(/\s+/))
    .filter((c) => c[0])
    .map(([url, d]) => ({ url, w: d && d.endsWith('w') ? parseInt(d, 10) : d && d.endsWith('x') ? parseFloat(d) * 414 : 0 }));
  if (!cands.length) return null;
  const withW = cands.filter((c) => c.w > 0).sort((a, b) => a.w - b.w);
  if (!withW.length) return cands[0].url;
  return (withW.find((c) => c.w >= targetW) ?? withW[withW.length - 1]).url;
}

export function analyseRoute(assetsDir, htmlFile, options = {}) {
  const route = routeOf(assetsDir, htmlFile);
  const htmlUrl = '/' + relative(assetsDir, htmlFile).split(sep).join('/');
  const htmlBuf = readFileSync(htmlFile);
  const html = htmlBuf.toString('utf8');
  const declared = options.thirdParty ?? THIRD_PARTY_DECLARED;
  const problems = [];
  const notes = { excluded: [], devMarkers: [] };

  if (/\/@vite\/client|\/@id\/|astro-dev-toolbar|\/@fs\//.test(html)) notes.devMarkers.push(route);

  const js = { seen: new Map(), lazy: new Set(), missing: [], external: [] };
  const jsItems = []; // {name, gzip, kind}
  const cssFiles = new Map();
  const fontFiles = new Map(); // file -> {url, bytes, preload}
  const imageFiles = new Map(); // file -> {url, bytes, lcp}
  const thirdParty = [];
  const fontPreloads = [];
  const families = new Set();
  const lazyImages = [];

  // Strip comments, then split into tags
  const body = html.replace(/<!--[\s\S]*?-->/g, '');

  // scripts (external + inline)
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  for (const m of body.matchAll(scriptRe)) {
    const a = attrs('<script ' + m[1]);
    const type = (a.type ?? '').toLowerCase();
    if (type && !/^(module|text\/javascript|application\/javascript)$/.test(type)) {
      notes.excluded.push({ name: `inline <script type="${type}">`, why: 'non-executable data block' });
      continue;
    }
    if (a.src) {
      const before = js.external.length;
      followJs(assetsDir, a.src, htmlUrl, js);
      if (js.external.length > before) continue;
    } else if (m[2].trim()) {
      const buf = Buffer.from(m[2], 'utf8');
      const name = a['data-motion'] !== undefined || MOTION_NAME.test(a.id ?? '') ? `inline:${a.id ?? 'motion'}` : `inline:${a.id ?? 'script'}`;
      jsItems.push({
        name,
        gzip: gz(buf),
        kind: 'inline',
        motion: a['data-motion'] !== undefined || MOTION_NAME.test(a.id ?? ''),
        three: THREE_CONTENT.test(m[2]),
      });
      for (const im of m[2].matchAll(IMPORT_RE)) followJs(assetsDir, im[1], htmlUrl, js);
    }
  }

  // link tags
  for (const m of body.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const rel = (a.rel ?? '').toLowerCase().split(/\s+/);
    if (!a.href) continue;
    if (rel.includes('modulepreload')) followJs(assetsDir, a.href, htmlUrl, js);
    else if (rel.includes('stylesheet')) {
      const r = resolveRef(assetsDir, htmlUrl, a.href);
      if (r.external) {
        notes.excluded.push({ name: r.external, why: 'external stylesheet, size unknown' });
        problems.push(`undeclared external stylesheet ${r.external}`);
      }
      else if (r.file) cssFiles.set(r.file, r.urlPath);
    } else if (rel.includes('preload')) {
      const r = resolveRef(assetsDir, htmlUrl, a.href);
      if (!r.file) continue;
      if (a.as === 'font') {
        fontFiles.set(r.file, { url: r.urlPath, preload: true });
        fontPreloads.push(r.urlPath);
      } else if (a.as === 'image') {
        const pick = a.imagesrcset ? resolveRef(assetsDir, htmlUrl, pickCandidate(a.imagesrcset) ?? a.href) : r;
        imageFiles.set(pick.file, { url: pick.urlPath, lcp: a.fetchpriority === 'high' });
      } else if (a.as === 'script') followJs(assetsDir, a.href, htmlUrl, js);
      else if (a.as === 'style') cssFiles.set(r.file, r.urlPath);
    }
  }

  // <style> blocks count as CSS (inline) in the CSS total
  const inlineCss = [];
  for (const m of body.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) inlineCss.push(m[1]);

  // images present at load: <img> not lazy, plus <picture><source>
  for (const m of body.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>|<img\b[^>]*>/gi)) {
    const chunk = m[0];
    const img = chunk.match(/<img\b[^>]*>/i);
    if (!img) continue;
    const a = attrs(img[0]);
    if ((a.loading ?? '').toLowerCase() === 'lazy') {
      lazyImages.push(a.src ?? '(srcset)');
      continue;
    }
    let ref = null;
    const src = chunk.match(/<source\b[^>]*>/i);
    if (src) ref = pickCandidate(attrs(src[0]).srcset ?? '');
    ref = ref ?? (a.srcset ? pickCandidate(a.srcset) : null) ?? a.src;
    if (!ref) continue;
    const r = resolveRef(assetsDir, htmlUrl, ref);
    if (r.skip) continue;
    if (r.external) {
      notes.excluded.push({ name: r.external, why: 'external image, size unknown' });
      problems.push(`external image before interaction ${r.external} (size unknown)`);
      continue;
    }
    imageFiles.set(r.file, { url: r.urlPath, lcp: (a.fetchpriority ?? '').toLowerCase() === 'high' || imageFiles.get(r.file)?.lcp });
  }

  // follow CSS: @font-face
  const cssItems = [];
  const cssTexts = [...inlineCss];
  const cssSources = inlineCss.map((t) => ({ text: t, from: htmlUrl, label: 'inline <style>' }));
  for (const [file, url] of cssFiles) {
    if (!existsSync(file)) {
      problems.push(`missing stylesheet ${url}`);
      continue;
    }
    const buf = readFileSync(file);
    cssItems.push({ name: url, gzip: gz(buf) });
    cssTexts.push(buf.toString('utf8'));
    cssSources.push({ text: buf.toString('utf8'), from: url, label: url });
  }
  // DEF-S2-025-02: @import url(x.css) / @import "x.css" is a stylesheet, not an image. Follow it (cycle-guarded by
  // file), count its gzip bytes as CSS, and scan its url() images and @font-face. External imports fail closed.
  const importRe = /@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']+))\s*\)|"([^"]*)"|'([^']*)')[^;{}]*;?/gi;
  const importedSeen = new Set(cssFiles.keys());
  for (let i = 0; i < cssSources.length; i++) {
    const src = cssSources[i];
    for (const im of src.text.matchAll(importRe)) {
      const ref = (im[1] ?? im[2] ?? im[3] ?? im[4] ?? im[5] ?? '').trim();
      const r = resolveRef(assetsDir, src.from, ref);
      if (r.skip) continue;
      if (r.external) {
        notes.excluded.push({ name: r.external, why: `external CSS @import in ${src.label}, size unknown` });
        problems.push(`external CSS @import before interaction ${r.external} in ${src.label} (size unknown)`);
        continue;
      }
      if (importedSeen.has(r.file)) continue;
      importedSeen.add(r.file);
      if (!existsSync(r.file)) {
        problems.push(`missing stylesheet ${r.urlPath} (@import in ${src.label})`);
        continue;
      }
      const buf = readFileSync(r.file);
      cssItems.push({ name: r.urlPath, gzip: gz(buf) });
      cssTexts.push(buf.toString('utf8'));
      cssSources.push({ text: buf.toString('utf8'), from: r.urlPath, label: r.urlPath });
    }
  }
  // DEF-S2-002-01: images referenced only through CSS url() (built stylesheets, <style> blocks, inline style="")
  // are fetched with the page, so they count toward the image total and page weight. url() inside @font-face is a
  // font (handled below). data: URIs are skipped (already inside the CSS/HTML bytes). Never silently 0.
  const cssUrlImages = (text, from, label) => {
    const stripped = text.replace(/@font-face\s*{[^}]*}/gi, '').replace(importRe, '');
    for (const u of stripped.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']+))\s*\)/gi)) {
      const ref = (u[1] ?? u[2] ?? u[3] ?? '').trim();
      if (!ref || ref.startsWith('#')) continue;
      const r = resolveRef(assetsDir, from, ref);
      if (r.skip) continue;
      if (r.external) {
        notes.excluded.push({ name: r.external, why: `external CSS url() image in ${label}, size unknown` });
        problems.push(`external CSS url() image before interaction ${r.external} in ${label} (size unknown)`);
        continue;
      }
      if (/\.(woff2?|ttf|otf|eot)$/i.test(r.urlPath)) continue;
      const prev = imageFiles.get(r.file);
      imageFiles.set(r.file, { url: r.urlPath, lcp: prev?.lcp, via: prev?.via ?? `css url() in ${label}` });
    }
  };
  for (const c of cssSources) cssUrlImages(c.text, c.from, c.label);
  for (const m of body.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) cssUrlImages(decodeEntities(m[1] ?? m[2] ?? ''), htmlUrl, 'inline style attribute');
  for (const t of inlineCss) cssItems.push({ name: 'inline:<style>', gzip: gz(Buffer.from(t)) });
  for (const css of cssTexts) {
    for (const ff of css.matchAll(/@font-face\s*{([^}]*)}/gi)) {
      const fam = ff[1].match(/font-family\s*:\s*([^;]+)/i);
      if (fam) families.add(fam[1].trim().replace(/^["']|["']$/g, '').toLowerCase());
      for (const u of ff[1].matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) {
        const r = resolveRef(assetsDir, htmlUrl, u[1]);
        if (r.file && !fontFiles.has(r.file)) fontFiles.set(r.file, { url: r.urlPath, preload: false });
      }
    }
  }

  // sizes
  const fontItems = [];
  for (const [file, info] of fontFiles) {
    if (!existsSync(file)) {
      problems.push(`missing font ${info.url}`);
      continue;
    }
    fontItems.push({ name: info.url, bytes: statSync(file).size, preload: info.preload });
  }
  const imageItems = [];
  for (const [file, info] of imageFiles) {
    if (!existsSync(file)) {
      problems.push(`missing image ${info.url}`);
      continue;
    }
    imageItems.push({ name: info.url, bytes: statSync(file).size, lcp: Boolean(info.lcp), via: info.via ?? 'img/picture/preload' });
  }

  // JS accounting
  for (const [, info] of js.seen) {
    jsItems.push({
      name: info.urlPath,
      gzip: info.gzip,
      kind: info.via,
      motion: MOTION_NAME.test(info.urlPath),
      three: THREE_NAME.test(info.urlPath) || THREE_CONTENT.test(info.text),
      motionChunk: MOTION_CHUNK_NAME.test(info.urlPath),
    });
  }
  for (const miss of js.missing) problems.push(`missing script ${miss} referenced by the initial graph`);
  for (const ext of js.external) {
    const hit = declared.find((d) => ext.url.includes(d.match));
    if (!hit) problems.push(`undeclared third-party script ${ext.url} (declare its gzip size in THIRD_PARTY_DECLARED; ADR-0014 allows only the analytics beacon)`);
    else thirdParty.push({ name: hit.name ?? ext.url, url: ext.url, gzip: hit.gzipBytes });
  }

  const sum = (xs, k) => xs.reduce((s, x) => s + x[k], 0);
  const firstPartyJs = sum(jsItems, 'gzip');
  const thirdPartyJs = sum(thirdParty, 'gzip');
  const totals = {
    js: firstPartyJs + thirdPartyJs,
    jsFirstParty: firstPartyJs,
    jsThirdParty: thirdPartyJs,
    motionInitial: jsItems.filter((j) => j.motion).reduce((s, j) => s + j.gzip, 0),
    css: sum(cssItems, 'gzip'),
    html: gz(htmlBuf),
    fonts: sum(fontItems, 'bytes'),
    images: sum(imageItems, 'bytes'),
  };
  totals.weight = totals.js + totals.css + totals.html + totals.fonts + totals.images;

  const threeHits = jsItems.filter((j) => j.three).map((j) => j.name);
  const lazyList = [...js.lazy].sort();
  for (const l of lazyList) notes.excluded.push({ name: l, why: 'lazy dynamic import(), not in the initial graph' });
  for (const l of lazyImages) notes.excluded.push({ name: l, why: 'loading="lazy" image, not before interaction' });
  for (const x of lazyList) if (THREE_NAME.test(x)) notes.excluded.push({ name: x, why: 'three-named chunk reached only lazily (allowed)' });

  return {
    route,
    file: htmlUrl,
    totals,
    jsItems,
    cssItems,
    fontItems,
    imageItems,
    thirdParty,
    fontPreloads,
    fontFamilies: [...families].sort(),
    threeHits,
    lazy: lazyList,
    notes,
    problems,
  };
}

export function evaluateRoute(r) {
  const B = BUDGETS;
  const fails = [...r.problems];
  const t = r.totals;
  const over = (label, v, b) => {
    if (v > b.limit) fails.push(`${label} ${fmt(v)} > ${fmt(b.limit)} [${b.source}]`);
  };
  over('initial JS (gzip, incl. declared third-party)', t.js, B.jsGzip);
  over('initial-route motion code (gzip)', t.motionInitial, B.motionInitialGzip);
  over('CSS (gzip)', t.css, B.cssGzip);
  over('HTML (gzip)', t.html, B.htmlGzip);
  over('fonts (woff2 bytes)', t.fonts, B.fontsBytes);
  if (r.fontPreloads.length > B.fontPreloadCount.limit) fails.push(`${r.fontPreloads.length} font preloads > ${B.fontPreloadCount.limit} [${B.fontPreloadCount.source}]`);
  for (const f of r.fontItems.filter((f) => f.preload)) over(`font preload ${f.name}`, f.bytes, B.fontPreloadBytes);
  if (r.fontFamilies.length > B.fontFamilies.limit) fails.push(`${r.fontFamilies.length} font families (${r.fontFamilies.join(', ')}) > ${B.fontFamilies.limit} [${B.fontFamilies.source}]`);
  for (const i of r.imageItems.filter((i) => i.lcp)) over(`LCP image ${i.name}`, i.bytes, B.lcpImageBytes);
  over('page weight at load', t.weight, r.route === '/' ? B.homeWeight : B.pageWeight);
  for (const j of r.jsItems.filter((j) => j.motionChunk)) {
    fails.push(`motion chunk ${j.name} is in the initial graph (must load lazily after load + idle; ADR-0017 part A)`);
  }
  if (r.threeHits.length) fails.push(`three.js module in the initial graph: ${r.threeHits.join(', ')} (C-0005-4)`);
  if (r.notes.devMarkers.length) fails.push(`dev-server markers in prerendered HTML (${r.route}); budgets run on production build output only`);
  return fails;
}

export function checkBudgets({ root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), log = (l) => console.log(l), thirdParty, exclude = [], reportPath } = {}) {
  const assetsDir = resolve(root, OUTPUT_SUBPATH);
  if (!existsSync(assetsDir) || !statSync(assetsDir).isDirectory()) {
    log(`ERROR build output directory not found: ${OUTPUT_SUBPATH}`);
    log('Run `npm run build` first. This check never falls back to dist/ and never reads a dev server (ADR-0018, C-0013-3).');
    return { ok: false, code: 2, routes: [], failures: ['build output directory missing'] };
  }
  const all = walk(assetsDir);
  if (all.length === 0) {
    log(`ERROR build output directory is empty: ${OUTPUT_SUBPATH}`);
    return { ok: false, code: 2, routes: [], failures: ['build output directory has 0 files'] };
  }
  const exclusions = [];
  const htmlFiles = all.filter((f) => f.endsWith('.html')).filter((f) => {
    const route = routeOf(assetsDir, f);
    if (exclude.includes(route)) {
      exclusions.push({ name: route, why: 'excluded by --exclude' });
      return false;
    }
    return true;
  });
  if (htmlFiles.length === 0) {
    log(`ERROR 0 prerendered HTML routes found in ${OUTPUT_SUBPATH} (${all.length} files); refusing a vacuous pass.`);
    return { ok: false, code: 2, routes: [], failures: ['0 routes'] };
  }

  const routes = htmlFiles.sort().map((f) => analyseRoute(assetsDir, f, { thirdParty }));
  let failed = 0;
  log(`Performance budgets (ADR-0014 / ADR-0017) on ${OUTPUT_SUBPATH}`);
  log(`Routes: ${routes.length} | 1 KB = 1000 bytes | JS/CSS/HTML gzip, fonts/images encoded bytes`);
  log('');
  log('route'.padEnd(28) + 'JS'.padStart(11) + 'CSS'.padStart(11) + 'HTML'.padStart(11) + 'Fonts'.padStart(11) + 'Images'.padStart(11) + 'Weight'.padStart(11) + '  status');
  for (const r of routes) {
    r.failures = evaluateRoute(r);
    const t = r.totals;
    if (r.failures.length) failed++;
    log(r.route.padEnd(28) + [t.js, t.css, t.html, t.fonts, t.images, t.weight].map((n) => fmt(n).padStart(11)).join('') + '  ' + (r.failures.length ? 'FAIL' : 'ok'));
  }
  log('');
  for (const r of routes) {
    log(`-- ${r.route} (${r.file})`);
    for (const j of r.jsItems) log(`   js    ${j.name.padEnd(48)} ${fmt(j.gzip)}${j.motion ? '  [motion]' : ''}${j.three ? '  [three]' : ''}`);
    for (const j of r.thirdParty) log(`   js3p  ${j.url.padEnd(48)} ${fmt(j.gzip)} (declared)`);
    for (const j of r.cssItems) log(`   css   ${j.name.padEnd(48)} ${fmt(j.gzip)}`);
    for (const j of r.fontItems) log(`   font  ${j.name.padEnd(48)} ${fmt(j.bytes)}${j.preload ? '  [preload]' : ''}`);
    for (const j of r.imageItems) log(`   image ${j.name.padEnd(48)} ${fmt(j.bytes)}${j.lcp ? '  [lcp]' : ''}${/^css/.test(j.via) ? `  [counted: ${j.via}]` : ''}`);
    log(`   html  ${r.file.padEnd(48)} ${fmt(r.totals.html)}`);
    log(`   motion code in initial graph: ${fmt(r.totals.motionInitial)} (limit ${fmt(BUDGETS.motionInitialGzip.limit)})`);
    for (const x of r.notes.excluded) log(`   excluded: ${x.name} - ${x.why}`);
    for (const f of r.failures) log(`   FAIL: ${f}`);
  }
  for (const x of exclusions) log(`excluded route: ${x.name} - ${x.why}`);
  log('');
  log('Budget table (source per row):');
  for (const [k, v] of Object.entries(BUDGETS)) log(`  ${k.padEnd(24)} ${(/Count|Families/.test(k) ? String(v.limit) : fmt(v.limit)).padStart(10)}  ${v.source}`);
  log('');
  // Lazy motion chunk gate (Amendment 1 E2): any built chunk named motion-chunk|easel|webgl must be <= 40 KB gzip, wherever it is loaded.
  const globalFailures = [];
  const motionChunks = all.filter((f) => f.endsWith('.js') && MOTION_CHUNK_NAME.test('/' + relative(assetsDir, f).split(sep).join('/')));
  for (const f of motionChunks) {
    const size = gz(readFileSync(f));
    const name = '/' + relative(assetsDir, f).split(sep).join('/');
    log(`motion chunk ${name}: ${fmt(size)} (limit ${fmt(BUDGETS.motionChunkT12.limit)})`);
    if (size > BUDGETS.motionChunkT12.limit) globalFailures.push(`motion chunk ${name} ${fmt(size)} > ${fmt(BUDGETS.motionChunkT12.limit)} [${BUDGETS.motionChunkT12.source}]`);
  }
  if (!motionChunks.length) log('motion chunk: none built yet (no .js named motion-chunk|easel|webgl); gate applies once S2-009 lands');
  for (const g of globalFailures) log(`FAIL: ${g}`);
  const ok = failed === 0 && globalFailures.length === 0;
  log(ok ? `PASS: ${routes.length} route(s) within budget` : `FAIL: ${failed} of ${routes.length} route(s) over budget`);

  const report = { generated: new Date().toISOString(), outputDir: OUTPUT_SUBPATH, ok, budgets: BUDGETS, exclusions, routes: routes.map(({ route, file, totals, fontItems, fontFamilies, fontPreloads, imageItems, jsItems, cssItems, thirdParty: tp, lazy, failures }) => ({ route, file, totals, fontItems, fontFamilies, fontPreloads, imageItems, jsItems: jsItems.map(({ name, gzip, kind, motion, three }) => ({ name, gzip, kind, motion, three })), cssItems, thirdParty: tp, lazy, failures })) };
  const rp = reportPath ?? resolve(root, '.cloudflare/budgets-report.json');
  try {
    mkdirSync(dirname(rp), { recursive: true });
    writeFileSync(rp, JSON.stringify(report, null, 2));
  } catch (e) {
    log(`WARN could not write report ${rp}: ${e.message}`);
  }
  return { ok, code: ok ? 0 : 1, routes, failures: [...routes.flatMap((r) => r.failures), ...globalFailures], report, reportPath: rp };
}

function main(argv) {
  const opts = { exclude: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (/^https?:/i.test(a) || a === '--url') {
      console.error('ERROR refusing to run against a server URL; budgets read production build output only (C-0013-3).');
      return 2;
    }
    if (a === '--root') opts.root = resolve(argv[++i]);
    else if (a === '--exclude') opts.exclude.push(argv[++i]);
    else if (a === '--report') opts.reportPath = resolve(argv[++i]);
    else {
      console.error(`ERROR unknown option ${a}`);
      return 2;
    }
  }
  const env = process.env;
  if (env.NODE_ENV === 'development' || env.ASTRO_DEV || env.npm_lifecycle_event === 'dev') {
    console.error('ERROR dev environment detected (NODE_ENV=development / dev script); budgets run on production build output only.');
    return 2;
  }
  return checkBudgets(opts).code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(main(process.argv.slice(2)));
