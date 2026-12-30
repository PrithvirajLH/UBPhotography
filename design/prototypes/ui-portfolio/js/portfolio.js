/* UB Photography - S2-014 portfolio prototype behaviour (design prototype, not production code).
   Chapter bar (chapter-bar.md; portfolio.md §5 C1-C5), Show more work, film facade states (portfolio.md §4 F1-F7),
   gallery viewer with swipe, keys, zoom, caption reservation (DA-6) and the slideshow (viewer.md; portfolio.md §2-§3).
   Motion values are the published tokens: viewer.open 240 ms, viewer.slide 200 ms, slideshow.interval 5000 ms,
   flash window 2 per 1000 ms, gesture edge 20 / commit 32 / ratio 1.5 / time 500 ms. Prototype query aids are marked. */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, q = new URLSearchParams(location.search);
  // portfolio.md §0.2 mode(): read when a transition starts, never cached
  function mode() {
    if (!html.hasAttribute('data-motion') || html.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches || html.getAttribute('data-tier') === '4' || !('animate' in Element.prototype)) return 'still';
    var t = html.getAttribute('data-tier');
    return t === '3' ? 't3' : t === 'pending' ? 'pending' : 'full';
  }
  // Stage B hook stand-in on pages without an Easel (portfolio.md §0.2): after load + idle, write a tier
  addEventListener('load', function () {
    if (html.getAttribute('data-motion') === 'auto' && html.getAttribute('data-tier') === 'pending') {
      (window.requestIdleCallback || setTimeout)(function () { html.setAttribute('data-tier', '2'); doc.dispatchEvent(new CustomEvent('ub:tier', { detail: { tier: 2, reasons: ['prototype'] } })); }, { timeout: 3000 });
    }
  });

  /* ---------- chips: 2-line wrap at 14 px when a label reaches the 240 px max width (chapter-bar.md §1) ---------- */
  doc.querySelectorAll('.chips a').forEach(function (a) { if (a.scrollWidth > 239 || a.offsetWidth >= 239) a.classList.add('is-wrapped'); });

  /* ---------- chapter bar C1-C5 ---------- */
  var bar = doc.querySelector('[data-chapter-bar]');
  if (bar) {
    var scroller = bar.querySelector('.chips');
    var chips = [].slice.call(bar.querySelectorAll('a'));
    var heads = chips.map(function (c) { return doc.getElementById(c.getAttribute('href').slice(1)); });
    var endS = doc.querySelector('[data-story-end]');
    var suppress = false, pointerOnBar = false, current = -1, io = null, endVisible = false;
    var line = function () { return innerWidth >= 1024 ? 142 : 126; };
    function setActive(i) {
      if (i === current) return; current = i;
      chips.forEach(function (c, k) { if (k === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
      if (i < 0 || pointerOnBar || bar.contains(doc.activeElement)) return;              // C3 suspension
      var c = chips[i], sw = scroller.scrollWidth - scroller.clientWidth; if (sw <= 0) return;
      var left = Math.max(0, Math.min(sw, c.offsetLeft + c.offsetWidth / 2 - scroller.clientWidth / 2));
      scroller.scrollTo({ left: left, behavior: mode() === 'still' ? 'auto' : 'smooth' }); // never scrollIntoView (page must not move)
    }
    function compute() {
      if (suppress) return;
      var y = line(), act = -1;
      heads.forEach(function (h, k) { if (h && h.getBoundingClientRect().top <= y + 1) act = k; });
      if (endVisible && heads[heads.length - 1] && heads[heads.length - 1].getBoundingClientRect().top < innerHeight) act = heads.length - 1;
      setActive(act);
    }
    function build() {
      if (io) io.disconnect();
      var y = line();
      // band from the top of the viewport to the activation line: any heading entering or leaving it reports, so a jump (fling, End key) is not missed
      io = new IntersectionObserver(compute, { rootMargin: '0px 0px -' + Math.max(0, innerHeight - y - 1) + 'px 0px' });
      heads.forEach(function (h) { if (h) io.observe(h); });
    }
    if ('IntersectionObserver' in window) {
      build(); addEventListener('resize', build);
      if (endS) new IntersectionObserver(function (es) { endVisible = es[0].isIntersecting; if (endVisible && suppress && heads.length) { suppress = false; } compute(); }).observe(endS);
      addEventListener('scroll', function () { if (!suppress) return; var h = heads[current]; if (h && Math.abs(h.getBoundingClientRect().top - line()) < 2) { suppress = false; compute(); } }, { passive: true });
      if ('onscrollend' in window) addEventListener('scrollend', function () { suppress = false; compute(); });   // one-shot backstop, not a per-frame listener
      ['pointerdown', 'wheel', 'touchstart'].forEach(function (t) { addEventListener(t, function (e) { if (suppress && !bar.contains(e.target)) { suppress = false; compute(); } }, { passive: true }); });
    }
    bar.addEventListener('pointerdown', function () { pointerOnBar = true; });
    addEventListener('pointerup', function () { pointerOnBar = false; });
    bar.addEventListener('click', function (e) {                                       // C1 chip jump
      var a = e.target.closest('a'); if (!a) return;
      var h = doc.getElementById(a.getAttribute('href').slice(1)); if (!h) return;
      e.preventDefault();
      history.pushState(null, '', a.getAttribute('href'));
      var i = chips.indexOf(a); current = -2; setActive(i); suppress = true;
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: 'start', behavior: mode() === 'still' ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Show more work (project-card.md §3 load more) ---------- */
  doc.querySelectorAll('[data-loadmore]').forEach(function (sec) {
    var btn = sec.querySelector('[data-lm-btn]'); if (!btn) return;
    btn.addEventListener('click', function () {
      var more = [].slice.call(sec.querySelectorAll('[data-lm-more][hidden]'));
      btn.textContent = 'Loading…'; btn.setAttribute('aria-busy', 'true');
      setTimeout(function () {
        more.forEach(function (li) { li.hidden = false; });
        var total = sec.querySelectorAll('[data-lm-list] > li').length;
        sec.querySelector('[data-lm-count]').textContent = 'Showing all ' + total + ' stories';
        btn.remove();
        var first = more[0] && more[0].querySelector('a'); if (first) first.focus();          // focus moves to the first new card
      }, 400);
    });
  });

  /* ---------- film facade (F1-F7) ---------- */
  function setFilm(f, st) { f.setAttribute('data-state', st); }
  doc.querySelectorAll('[data-film]').forEach(function (f) {
    var pill = f.querySelector('[data-film-play]'), label = f.querySelector('[data-pill-label]'), orig = label.textContent;
    var status = f.querySelector('[data-film-status]');
    var st = f.getAttribute('data-state');
    if (/loading/.test(st)) { label.textContent = 'Loading film'; pill.setAttribute('aria-disabled', 'true'); }
    if (/error/.test(st)) status.textContent = '';
    // F4 error: the poster stays, the error text shows below it; the polite status region (present from load, empty) gets
    // the short message; the pill is hidden in this state, so focus moves to "Try again" if it was on the pill (or was
    // dropped to body), never otherwise (same moveFocusIfStill rule as F3). DEF-S2-014-02 / -05.
    function fail() {
      var hadFocus = doc.activeElement === pill || doc.activeElement === doc.body || !doc.activeElement;
      setFilm(f, 'error'); pill.removeAttribute('aria-disabled'); label.textContent = orig;
      status.textContent = 'This film could not be played.';
      if (hadFocus) f.querySelector('[data-film-retry]').focus();
    }
    function start() {
      if (pill.getAttribute('aria-disabled') === 'true') return;
      label.textContent = 'Loading film'; pill.setAttribute('aria-disabled', 'true'); setFilm(f, 'loading');   // F2: text swap, static disc
      setTimeout(function () {
        if (q.get('filmfail') === '1') { fail(); return; }   // prototype aid: the error path (F4)
        var hadFocus = doc.activeElement === pill || doc.activeElement === doc.body || !doc.activeElement;
        setFilm(f, 'playing');                                                                            // F3: instant swap, no poster fade
        if (hadFocus) f.querySelector('[data-fb-play]').focus();
      }, 1200);
    }
    pill.addEventListener('click', start);
    // pointer convenience: a tap on the poster does what the pill does (the pill stays the one keyboard / screen-reader control)
    f.querySelector('.film-frame').addEventListener('click', function () { if (/poster/.test(f.getAttribute('data-state'))) start(); });
    var retry = f.querySelector('[data-film-retry]'); if (retry) retry.addEventListener('click', function () { setFilm(f, 'poster'); status.textContent = ''; pill.removeAttribute('aria-disabled'); label.textContent = orig; pill.focus(); });
    var pp = f.querySelector('[data-fb-play]');
    pp.addEventListener('click', function () {
      var s = f.getAttribute('data-state'), cc = /cc/.test(s) ? ' cc' : '';
      if (/playing/.test(s)) { setFilm(f, 'paused' + cc); pp.setAttribute('aria-label', 'Play film'); }
      else { setFilm(f, 'playing' + cc); pp.setAttribute('aria-label', 'Pause film'); }
    });
    if (/ended/.test(st)) { f.querySelector('.fb-fill').style.width = '100%'; f.querySelector('.fb-knob').style.left = '100%'; var sk = f.querySelector('.fb-seek'); sk.setAttribute('aria-valuenow', '100'); sk.setAttribute('aria-valuetext', sk.getAttribute('aria-valuetext').replace(/^\S+ of (\S+)/, '$1 of $1')); f.querySelector('[data-fb-t]').textContent = f.querySelector('.fb-total').textContent.replace(' / ', ''); }
    if (/paused|ended/.test(st)) pp.setAttribute('aria-label', /ended/.test(st) ? 'Play film again' : 'Play film');
    var ccb = f.querySelector('[data-fb-cc]');
    if (/cc/.test(st)) ccb.setAttribute('aria-pressed', 'true');
    ccb.addEventListener('click', function () {
      var on = ccb.getAttribute('aria-pressed') !== 'true'; ccb.setAttribute('aria-pressed', String(on));
      var s = f.getAttribute('data-state').replace(/\s*cc/, ''); setFilm(f, s + (on ? ' cc' : ''));
    });
    var vol = f.querySelector('[data-fb-vol]');
    vol.addEventListener('click', function () { var on = vol.getAttribute('aria-pressed') !== 'true'; vol.setAttribute('aria-pressed', String(on)); });
  });

  /* ---------- gallery viewer ---------- */
  var V = doc.querySelector('[data-viewer]');
  if (V) (function () {
    var photo = V.querySelector('[data-vphoto]'), capText = V.querySelector('[data-vcaptext]'), creditEl = V.querySelector('[data-vcredit]');
    var moreBtn = V.querySelector('[data-vmore]'), mid = V.querySelector('[data-vmid]'), sizer = V.querySelector('[data-vsizer]');
    var nEl = V.querySelector('[data-vn]'), tEl = V.querySelector('[data-vt]');
    var playBtn = V.querySelector('[data-vplay]'), playWord = V.querySelector('[data-vplay-word]');
    var zoomBtn = V.querySelector('[data-vzoom]'), closeBtn = V.querySelector('[data-vclose]');
    var prevBtn = V.querySelector('[data-vprev]'), nextBtn = V.querySelector('[data-vnext]');
    var slideLive = V.querySelector('[data-vslide]'), statusLive = V.querySelector('[data-vstatus]');
    var items = [], idx = 0, origin = null, playing = false, timer = null, zoom = 1, panX = 0, panY = 0, running = null, completions = [], pendingReq = null;
    var isFilm = function (i) { return items[i] && items[i].kind === 'film'; };
    var CAP_STD = 102, CAP_COMPACT = 66;                                  // DA-6: 4 lines at 14 / 1.45 + padding; compact below 400 px tall
    var esc = function (s) { var d = doc.createElement('div'); d.textContent = s; return d.innerHTML; };
    var creditHtml = function (it) { return '<span class="v-ct">' + esc(it.credit) + '</span> <span class="ph">Demo image</span>'; };
    function sideCaption() { return innerWidth >= 1024 && innerWidth > innerHeight; }
    function reserve() {                                                   // measured once per open and on resize, never on a step
      if (sideCaption()) { V.style.removeProperty('--cap-r'); return; }
      sizer.style.width = V.clientWidth + 'px';
      var tallest = 0;
      items.forEach(function (it) {
        sizer.innerHTML = '<p>' + esc(it.caption || '') + '</p><p style="margin-top:4px">' + creditHtml(it) + '</p>';
        tallest = Math.max(tallest, sizer.offsetHeight);
      });
      var cap = innerHeight < 400 ? CAP_COMPACT : CAP_STD;
      // a film item's caption block is measured as at least its playing block (player-states.md §7, S2-026): cue band + credit
      // row = 10 + 2 x 20.3 + 4 + 20.3 + 10 = 84.9 -> 85 standard; compact 10 + 20.3 + 4 + 20.3 + 10 = 64.6 -> 65
      if (items.some(function (it) { return it.kind === 'film'; })) tallest = Math.max(tallest, cap === CAP_STD ? 85 : 65);
      V.dataset.capR = Math.ceil(Math.min(tallest, cap)); V.style.setProperty('--cap-r', V.dataset.capR + 'px');
      V.dataset.capCap = cap; V.dataset.capTallest = Math.ceil(tallest); V.classList.toggle('is-compact', cap === CAP_COMPACT);
    }
    function measureItem(it) { sizer.innerHTML = '<p>' + esc(it.caption || '') + '</p><p style="margin-top:4px">' + creditHtml(it) + '</p>'; return sizer.offsetHeight; }
    function slideFor(i, err) {
      var it = items[i], s = doc.createElement('div'); s.className = 'v-slide';
      if (err) { s.innerHTML = '<p class="v-err">This photograph could not be loaded.<br>' + esc(it.alt) + '</p>'; return s; }
      var im = new Image(); im.alt = it.alt; im.width = it.w; im.height = it.h; im.style.setProperty('--wait', it.dom);
      im.sizes = sideCaption() ? 'calc(100vw - 464px)' : '100vw'; im.srcset = it.srcset; im.src = it.src; im.decoding = 'async';
      s.appendChild(im); return s;
    }
    function writeChrome(i) {
      var it = items[i];
      nEl.textContent = i + 1; tEl.textContent = items.length;
      capText.textContent = it.caption || ''; creditEl.innerHTML = creditHtml(it);
      V.classList.remove('is-more'); if (V.dataset.capR && !sideCaption()) V.style.setProperty('--cap-r', V.dataset.capR + 'px'); moreBtn.setAttribute('aria-expanded', 'false'); moreBtn.textContent = 'More';
      var cap = parseFloat(V.dataset.capCap || CAP_STD);
      var over = !sideCaption() && measureItem(it) > cap + 1;
      V.classList.toggle('is-collapsed', over); moreBtn.hidden = !over;
      prevBtn.setAttribute('aria-disabled', String(i === 0)); nextBtn.setAttribute('aria-disabled', String(i === items.length - 1));
      clearTimeout(filmTimer); filmState = ''; V.classList.remove('film-loading', 'film-playing', 'film-error'); filmLock(false);
      cuesEl.textContent = ''; ferrEl.textContent = '';
      mid.innerHTML = isFilm(i) ? '<button class="play-pill" type="button" data-vfilm aria-label="Play film ' + esc(it.dur) + '"><span class="pi"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></span><span class="pl">Play film<span class="dur"> ' + esc(it.dur) + '</span></span></button>' : '';
      if (isFilm(i)) fitPill(mid.querySelector('[data-vfilm]'));
    }
    // Slot width W (page viewer.md §4, player-states.md §7): the nav row minus Prev, Next, 2 x 12 padding and 2 x 8 gaps while
    // Prev / Next sit in the row (< 768); the row minus 2 x 12 at >= 768, where they sit at the photo edges.
    function slotW() { return innerWidth >= 768 ? V.clientWidth - 24 : V.querySelector('.v-nav').clientWidth - 24 - 112 - 16; }
    // Pill fit (O-2): the first of these that fits W: full label at right padding 20, at 12, then "Play film" at 20, at 12.
    function fitPill(b) {
      var W = slotW(), steps = [[], ['is-tight'], ['is-short'], ['is-short', 'is-tight']];
      for (var k = 0; k < steps.length; k++) { b.classList.remove('is-tight', 'is-short'); steps[k].forEach(function (c) { b.classList.add(c); }); if (b.offsetWidth <= W) return; }
    }
    // Slideshow toggle and Zoom while a film is active (loading, playing, paused, ended): aria-disabled, still focusable,
    // described by a visually hidden note; re-enabled on a step away or on error (player-states.md §7).
    function filmLock(on) {
      [playBtn, zoomBtn].forEach(function (b) { if (on) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-describedby', 'v-film-note'); } else { b.removeAttribute('aria-disabled'); b.removeAttribute('aria-describedby'); } });
    }
    function announce(i) { var it = items[i]; var t = (isFilm(i) ? 'Film ' : 'Photograph ') + (i + 1) + ' of ' + items.length + ': ' + (isFilm(i) ? it.title : it.alt); slideLive.textContent = ''; slideLive.appendChild(doc.createTextNode(t)); }
    function setZoom(z) {
      zoom = z; panX = panY = 0; V.classList.toggle('is-zoomed', z > 1); zoomBtn.setAttribute('aria-label', z > 1 ? 'Zoom out' : 'Zoom in');
      var im = photo.querySelector('.v-slide:last-child img'); if (im) im.style.transform = z > 1 ? 'scale(' + z + ')' : '';
    }
    function applyPan() { var im = photo.querySelector('.v-slide:last-child img'); if (im) im.style.transform = 'translate(' + panX + 'px,' + panY + 'px) scale(' + zoom + ')'; }
    function now() { return performance.now(); }
    function vlWait() { var t = now(); completions = completions.filter(function (c) { return t - c < 1000; }); return completions.length >= 2 ? 1000 - (t - completions[0]) : 0; }
    function show(i, source) {                                              // V3/V4 change; VL limiter; latest request wins
      if (i < 0 || i >= items.length) return;
      if (running) { running.finish(); }
      if (zoom > 1) setZoom(1);
      idx = i; writeChrome(i);
      if (!(source === 'slideshow')) {}
      announce(i);                                                          // logical position announced at once (portfolio.md §0.4)
      var w = vlWait(); clearTimeout(pendingReq);
      var go = function () {
        var err = q.get('err') === '1' && i === 5;
        var inc = slideFor(i, err), old = [].slice.call(photo.children);
        photo.appendChild(inc);
        var m = mode();
        if (m === 'still' || !old.length) { old.forEach(function (o) { o.remove(); }); completions.push(now()); return; }
        running = inc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(0.25, 0.10, 0.25, 1.00)' });
        running.onfinish = function () { old.forEach(function (o) { o.remove(); }); completions.push(now()); running = null; };
      };
      if (w > 0) pendingReq = setTimeout(go, w); else go();
    }
    function status(t) { statusLive.textContent = t; }
    function stopShow(msg) { if (!playing) return; playing = false; clearTimeout(timer); V.classList.remove('is-playing'); playWord.textContent = 'Play'; slideLive.setAttribute('aria-live', 'polite'); if (msg) status(msg); }
    function dwell() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!playing) return;
        if (idx >= items.length - 1) { stopShow('Slideshow ended'); return; }
        show(idx + 1, 'slideshow');
        var settle = mode() === 'still' ? 0 : 200;
        setTimeout(function () {
          if (!playing) return;
          if (isFilm(idx)) { stopShow('Slideshow paused at a film'); announce(idx); return; }
          if (idx >= items.length - 1) { stopShow('Slideshow ended'); return; }
          dwell();
        }, settle);
      }, 5000);
    }
    function play() {
      playing = true; V.classList.add('is-playing'); playWord.textContent = 'Pause'; slideLive.setAttribute('aria-live', 'off'); status('Slideshow playing');
      if (idx >= items.length - 1) { show(0, 'slideshow'); setTimeout(dwell, mode() === 'still' ? 0 : 200); } else dwell();
    }
    function manual(i) {                                                    // E4: a manual step stops the slideshow
      if (i < 0 || i >= items.length) return;
      if (playing) { clearTimeout(timer); status('Slideshow paused'); playing = false; V.classList.remove('is-playing'); playWord.textContent = 'Play'; slideLive.setAttribute('aria-live', 'polite'); }
      show(i, 'user');
    }
    function open(gid, i, from) {
      var data = doc.querySelector('[data-gallery-items="' + gid + '"]'); if (!data) return;
      items = JSON.parse(data.textContent); origin = from || null;
      var list = doc.querySelector('[data-gallery="' + gid + '"]');
      V.setAttribute('aria-label', 'Photo viewer, ' + (list ? list.getAttribute('data-gallery-title') : 'photographs'));
      V.classList.toggle('is-single', items.length === 1);
      photo.innerHTML = ''; completions = [];
      V.showModal(); closeBtn.focus();                                       // on open, focus goes to Close; nothing plays
      reserve();
      idx = i; writeChrome(i); announce(i);
      var err = q.get('err') === '1' && i === 5; photo.appendChild(slideFor(i, err));
      if (mode() !== 'still') V.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'cubic-bezier(0.25, 0.10, 0.25, 1.00)' });
    }
    function close() { stopShow(); setZoom(1); V.close(); if (origin && doc.contains(origin)) origin.focus(); }
    doc.addEventListener('click', function (e) {
      var t = e.target.closest('[data-vopen]'); if (!t) return;
      open(t.getAttribute('data-vopen'), +t.getAttribute('data-index'), t);
    });
    closeBtn.addEventListener('click', close);
    V.addEventListener('cancel', function (e) { e.preventDefault(); close(); });   // Escape closes and stops
    V.addEventListener('close', function () { stopShow(); });
    prevBtn.addEventListener('click', function () { if (prevBtn.getAttribute('aria-disabled') !== 'true') manual(idx - 1); });
    nextBtn.addEventListener('click', function () { if (nextBtn.getAttribute('aria-disabled') !== 'true') manual(idx + 1); });
    playBtn.addEventListener('click', function () { if (playBtn.getAttribute('aria-disabled') === 'true') return; if (playing) { stopShow('Slideshow paused'); if (running) running.finish(); } else play(); });
    zoomBtn.addEventListener('click', function () { if (zoomBtn.getAttribute('aria-disabled') === 'true') return; if (playing) stopShow('Slideshow paused'); setZoom(zoom > 1 ? 1 : 2); });
    moreBtn.addEventListener('click', function () {
      var on = !V.classList.contains('is-more');
      V.style.setProperty('--cap-r', (on ? Math.ceil(measureItem(items[idx])) : +V.dataset.capR) + 'px');
      V.classList.toggle('is-more', on); moreBtn.setAttribute('aria-expanded', String(on)); moreBtn.textContent = on ? 'Less' : 'More';
    });
    // Viewer film item (page viewer.md §4; player-states.md §7; portfolio.md F1-F4 and V7 at 5828b4a). CR-1 is approved
    // (portfolio-motion-v3 at 1e56ddc; component viewer.md §2 ds-v1.4), so the pill sits in the nav-row centre slot, never on
    // the poster. Press: F2 loading (label "Loading film", aria-disabled, static disc, no live region). F3, in one frame: the
    // pill is replaced IN THE SAME SLOT by the film controls (set chosen by the slot width W: < 200 Pause, Captions, Full
    // screen; 200-415 adds Mute; >= 416 the full bar with time and Seek), the cue band takes the caption text's place in R
    // (never over the picture), and focus moves to Pause only if it was still on the pill (or on body). Ended and error follow
    // F4. The slideshow toggle and Zoom are aria-disabled from the press until a step away or an error. No licensed demo video
    // exists: the poster stays as the labelled stand-in frame (credit tag "Stand-in frame"). A step away re-renders the slot (V7).
    var VI = {
      pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
      play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
      again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
      cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13"/><path d="M10.5 10.2a2.3 2.3 0 1 0 0 3.6M17 10.2a2.3 2.3 0 1 0 0 3.6"/></svg>',
      vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
      muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
      full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'
    };
    var filmTimer = 0, filmState = '', fPaused = false, fCC = false, fMute = false, fAt = 12, DUR = 42;
    var cuesEl = V.querySelector('[data-vcues]'), ferrEl = V.querySelector('[data-vferr]');
    var CUE = '<span class="ph">Placeholder cue</span> [soft shehnai] The lamps are lit one by one along the courtyard.';
    var mmss = function (t) { return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    function controlsHtml() {
      var W = slotW();
      var pp = '<button class="btn-icon" type="button" data-vf-pp aria-label="Pause film">' + VI.pause + '</button>';
      var cc = '<button class="btn-icon" type="button" data-vf-cc aria-pressed="false" aria-label="Captions">' + VI.cc + '</button>';
      var mu = '<button class="btn-icon" type="button" data-vf-mute aria-pressed="false" aria-label="Mute">' + VI.vol + '</button>';
      var fs = '<button class="btn-icon" type="button" data-vf-fs aria-label="Full screen">' + VI.full + '</button>';
      if (W >= 416) return '<div class="v-fctl is-bar" role="group" aria-label="Film controls" data-set="bar">' + pp +
        '<span class="v-t" data-vf-t0 aria-hidden="true"></span><input class="v-seek" type="range" data-vf-seek aria-label="Seek" min="0" max="' + DUR + '" step="1"><span class="v-t" aria-hidden="true">' + mmss(DUR) + '</span>' +
        cc + mu + fs + '</div>';
      return '<div class="v-fctl" role="group" aria-label="Film controls" data-set="' + (W >= 200 ? '4' : '3') + '">' + pp + cc + (W >= 200 ? mu : '') + fs + '</div>';
    }
    function update() {                                                     // writes state into the existing controls (focus is kept)
      var pp = mid.querySelector('[data-vf-pp]'); if (!pp) return;
      var ended = filmState === 'ended';
      pp.setAttribute('aria-label', ended ? 'Play film again' : fPaused ? 'Play film' : 'Pause film');
      pp.innerHTML = ended ? VI.again : fPaused ? VI.play : VI.pause;
      var cc = mid.querySelector('[data-vf-cc]'); if (cc) cc.setAttribute('aria-pressed', String(fCC));
      var mu = mid.querySelector('[data-vf-mute]'); if (mu) { mu.setAttribute('aria-pressed', String(fMute)); mu.innerHTML = fMute ? VI.muted : VI.vol; }
      var sk = mid.querySelector('[data-vf-seek]'), at = ended ? DUR : fAt;
      if (sk) { sk.value = at; sk.setAttribute('aria-valuetext', mmss(at) + ' of ' + mmss(DUR)); sk.style.setProperty('--p', (100 * at / DUR) + '%'); mid.querySelector('[data-vf-t0]').textContent = mmss(at); }
      cuesEl.innerHTML = fCC && !ended ? CUE : '';                          // captions off or ended: band empty, height kept
    }
    function filmTo(st, keep) {
      var a = doc.activeElement, key = null;
      if (a && mid.contains(a)) ['data-vfilm', 'data-vf-pp', 'data-vf-cc', 'data-vf-mute', 'data-vf-fs', 'data-vf-seek', 'data-vf-retry'].forEach(function (k) { if (a.hasAttribute(k)) key = k; });
      var onBody = !a || a === doc.body;
      var rebuild = keep || st === 'error' || filmState === 'loading' || filmState === 'error' || !mid.querySelector('.v-fctl');
      filmState = st; V.classList.remove('film-loading');
      V.classList.toggle('film-playing', st === 'playing' || st === 'ended');
      V.classList.toggle('film-error', st === 'error');
      var ph = creditEl.querySelector('.ph');
      if (st === 'error') {                                                  // F4: the poster stays, the text and Try again below it
        mid.innerHTML = '<button class="v-retry" type="button" data-vf-retry>Try again</button>';
        cuesEl.textContent = ''; ferrEl.textContent = 'This film could not be played. Check your connection and try again.';
        filmLock(false); if (ph) ph.textContent = 'Demo image';
        if (!keep) status('This film could not be played.');
        if (key || onBody) mid.querySelector('[data-vf-retry]').focus();      // the control with focus was removed: move to Try again
        return;
      }
      if (rebuild) mid.innerHTML = controlsHtml();
      filmLock(true); if (ph) ph.textContent = 'Stand-in frame'; ferrEl.textContent = '';
      update();
      if (keep && key) { var same = mid.querySelector('[' + key + ']') || mid.querySelector('[data-vf-pp]'); same.focus(); }
      else if (!keep && st === 'playing' && (key === 'data-vfilm' || onBody)) mid.querySelector('[data-vf-pp]').focus();   // F3
    }
    function vFilmStart(btn) {
      if (btn.getAttribute('aria-disabled') === 'true') return;
      if (playing) stopShow('Slideshow paused at a film');
      var pl = btn.querySelector('.pl'); pl.textContent = 'Loading film'; btn.setAttribute('aria-label', 'Loading film'); btn.setAttribute('aria-disabled', 'true');
      V.classList.add('film-loading'); filmState = 'loading'; filmLock(true); fitPill(btn);
      fPaused = false; fCC = false; fMute = false; fAt = 12;
      var at = idx; clearTimeout(filmTimer);
      filmTimer = setTimeout(function () { if (V.open && idx === at) { if (q.get('vfilm') === 'error') filmTo('error'); else filmTo('playing'); } }, 1200);
    }
    mid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vfilm]'); if (b) { vFilmStart(b); return; }
      if (e.target.closest('[data-vf-pp]')) { if (filmState === 'ended') { filmState = 'playing'; fPaused = false; fAt = 0; } else fPaused = !fPaused; update(); return; }
      if (e.target.closest('[data-vf-cc]')) { fCC = !fCC; update(); return; }
      if (e.target.closest('[data-vf-mute]')) { fMute = !fMute; update(); return; }
      if (e.target.closest('[data-vf-retry]')) { writeChrome(idx); var p = mid.querySelector('[data-vfilm]'); if (p) p.focus(); }
    });
    mid.addEventListener('input', function (e) { if (e.target.matches('[data-vf-seek]')) { fAt = +e.target.value; if (filmState === 'ended') filmState = 'playing'; update(); } });
    V.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      if (e.target.closest && e.target.closest('.v-seek')) return;          // the Seek slider owns its arrow keys (player-states.md §7)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (zoom > 1) { panX += e.key === 'ArrowLeft' ? 40 : -40; applyPan(); return; }
        manual(idx + (e.key === 'ArrowLeft' ? -1 : 1));
      } else if (zoom > 1 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); panY += e.key === 'ArrowUp' ? 40 : -40; applyPan(); }
    });
    // swipe (gesture tokens) and pan when zoomed
    var sx = 0, sy = 0, st = 0, track = false, lastX = 0, lastY = 0;
    photo.addEventListener('pointerdown', function (e) {
      var r = photo.getBoundingClientRect(); sx = lastX = e.clientX; sy = lastY = e.clientY; st = now();
      track = zoom > 1 || (e.clientX - r.left > 20 && r.right - e.clientX > 20);
      if (zoom > 1) photo.setPointerCapture(e.pointerId);
    });
    photo.addEventListener('pointermove', function (e) { if (!track || zoom === 1) return; panX += e.clientX - lastX; panY += e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; applyPan(); });
    photo.addEventListener('pointerup', function (e) {
      if (!track || zoom > 1) { track = false; return; } track = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) >= 32 && Math.abs(dx) >= 1.5 * Math.abs(dy) && now() - st <= 500) manual(idx + (dx < 0 ? 1 : -1));
    });
    addEventListener('resize', function () { if (V.open) { var fs0 = filmState; reserve(); writeChrome(idx); if (fs0 && fs0 !== 'loading') filmTo(fs0, true); } });   // a resize or rotation re-lays the slot and keeps the film state
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && playing) stopShow('Slideshow paused'); });
    // prototype query aids: ?viewer=<gallery>:<index>&play=1|ended=1|zoom=1|more=1|err=1; film item :8 &vfilm=loading|playing|ended|error
    // (&cc=1 captions on); &focus=play|next
    var vq = q.get('viewer');
    if (vq) addEventListener('load', function () {
      var p = vq.split(':'), tile = doc.querySelector('[data-vopen="' + p[0] + '"][data-index="' + p[1] + '"]') || doc.querySelector('[data-vopen="' + p[0] + '"]');
      open(p[0], +(p[1] || 0), tile);
      if (q.get('play') === '1') play();
      if (q.get('ended') === '1') { playing = true; stopShow('Slideshow ended'); }
      if (q.get('zoom') === '1') setZoom(2);
      if (q.get('more') === '1' && !moreBtn.hidden) moreBtn.click();
      if (q.get('focus') === 'play') playBtn.focus();
      var vf = q.get('vfilm'), fb = mid.querySelector('[data-vfilm]');
      if (vf && fb) { fb.focus(); vFilmStart(fb); clearTimeout(filmTimer); if (vf !== 'loading') { filmTo('playing'); if (q.get('cc') === '1') mid.querySelector('[data-vf-cc]').click(); if (vf === 'ended' || vf === 'error') filmTo(vf); } }
      if (q.get('focus') === 'next') nextBtn.focus();
    });
  })();
})();
