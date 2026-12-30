/* site.js - S1-008 prototype behaviour. Plain script (no modules), so the pages also open from file://.
   Implements: contact sheet and menu (native <dialog>, focus in, Escape, focus return), placeholder channel notes,
   the Reduce motion switch, the Easel rest composition with Tier 4 instant swaps (signature-spec §1.3, §2; tiers.md §6),
   manual carousels (no autoplay), and prototype-only capture aids (?sheet=open, ?menu=open, ?focus=<selector>,
   ?focusmap=1, ?landmarks=1, ?audit=1, ?frame=<n>, ?fullframe=1, ?motion=reduce). */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, q = new URLSearchParams(location.search);
  var reduced = function () { return html.getAttribute('data-motion') === 'reduce'; };
  /* capture aid: ?eager=1 loads every image so full-page captures show photographs, not the dominant-colour loading state */
  if (q.get('eager') === '1') doc.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });

  /* demo banner height feeds the Easel H formula (signature-spec §1.1, PC-1b normative case (a)) */
  var banner = doc.querySelector('[data-banner]');
  var setBanner = function () { html.style.setProperty('--banner-h', (banner ? banner.offsetHeight : 0) + 'px'); };
  setBanner(); addEventListener('resize', setBanner);

  /* ---------- notes for placeholder channels (G-10: never a fake tel:/wa.me/mailto:) ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ph-channel]');
    if (!a) return;
    e.preventDefault();
    var scope = a.closest('dialog, section, footer') || doc;
    var note = scope.querySelector('[data-note]');
    if (note) {
      note.textContent = '';
      setTimeout(function () { note.textContent = a.getAttribute('data-ph-channel') + ': this contact detail has not been supplied yet (PLACEHOLDER). Please use the inquiry form.'; }, 30);
    }
  });

  /* ---------- dialogs ---------- */
  var opener = null;
  function openDialog(d, from) {
    if (!d || d.open) return;
    opener = from || doc.activeElement;
    d.showModal();
    if (from && from.hasAttribute('aria-expanded')) from.setAttribute('aria-expanded', 'true');
    var close = d.querySelector('[data-close]');
    if (close) close.focus();
    if (d.classList.contains('sheet')) requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('is-in'); }); });
  }
  function closeDialog(d, then) {
    if (!d || !d.open) return;
    var finish = function () {
      d.close();
      doc.querySelectorAll('[aria-controls="' + d.id + '"][aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      if (then) then(); else if (opener && opener.focus) opener.focus();
    };
    if (d.classList.contains('sheet') && d.classList.contains('is-in') && !reduced() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.classList.remove('is-in');
      setTimeout(finish, innerWidth >= 768 ? 150 : 200);
    } else { d.classList.remove('is-in'); finish(); }
  }
  doc.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('cancel', function (e) { e.preventDefault(); closeDialog(d); });              /* Escape */
    d.addEventListener('click', function (e) {
      if (e.target === d) { closeDialog(d); return; }                                                /* scrim tap */
      if (e.target.closest('[data-close]')) closeDialog(d);
    });
  });
  var sheet = doc.getElementById('contact-sheet'), menu = doc.getElementById('site-menu');
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-sheet]');
    if (t) {
      e.preventDefault();
      if (menu && menu.open) { var m = doc.querySelector('[data-open-menu]'); closeDialog(menu, function () { openDialog(sheet, m); }); return; }
      openDialog(sheet, t); return;
    }
    var mb = e.target.closest('[data-open-menu]');
    if (mb) { openDialog(menu, mb); return; }
    var nav = e.target.closest('[data-close-nav]');
    if (nav && menu && menu.open && !nav.hasAttribute('data-open-sheet')) {
      e.preventDefault();
      var href = nav.getAttribute('href');
      closeDialog(menu, function () { location.href = href; var id = href.split('#')[1]; var h = id && doc.querySelector('#' + id + ' h2, #' + id); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } });
    }
    var inq = e.target.closest('[data-inquiry]');
    if (inq && sheet && sheet.open) { e.preventDefault(); var to = inq.getAttribute('href'); closeDialog(sheet, function () { location.href = to; }); }
  });

  /* ---------- Reduce motion switch (tiers.md §5; components/motion-switch.md) ---------- */
  function syncSwitches() {
    var on = reduced();
    doc.querySelectorAll('[data-motion-switch]').forEach(function (s) {
      s.setAttribute('aria-checked', on ? 'true' : 'false');
      s.querySelector('.state').textContent = on ? 'On' : 'Off';
    });
  }
  doc.addEventListener('click', function (e) {
    var s = e.target.closest('[data-motion-switch]');
    if (!s) return;
    var on = !reduced();
    try { on ? localStorage.setItem('ub.motion', 'reduce') : localStorage.removeItem('ub.motion'); } catch (x) {}
    html.setAttribute('data-motion', on || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'auto');
    syncSwitches();
  });
  syncSwitches();

  /* ---------- the Easel: rest composition with Tier 4 instant swaps ---------- */
  /* ui-home v1.3 (S2-022, REV-S2-020-01 DEF-S2-020-07): the swap spacing is read from the token motion.t4.swap.minSpacingMs
     (tokens.css --motion-t4-swap-minSpacingMs, 334ms in ds-v1.2+) and applied as signature-spec v4 §5.2's frame rule: a swap is
     applied only inside an animation frame whose timestamp is >= the spacing after the frame that applied the previous swap.
     If the token is missing the spacing falls back to a full flash window (1000 ms), which can only be safer. */
  var SWAP_MS = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--motion-t4-swap-minSpacingMs')) || 1000;
  doc.querySelectorAll('[data-easel]').forEach(function (sec) {
    var frames = JSON.parse(sec.querySelector('[data-frames]').textContent);
    var stage = sec.querySelector('[data-stage]'), rail = sec.querySelector('[data-rail]');
    var img = stage.querySelector('img'), source = stage.querySelector('source');
    var prev = rail.querySelector('[data-prev]'), next = rail.querySelector('[data-next]'), ff = rail.querySelector('[data-ff]');
    var nEl = rail.querySelector('[data-n]'), label = sec.querySelector('[data-label]'), live = sec.querySelector('[data-easel-live]');
    var cur = Math.min(Math.max(parseInt(sec.getAttribute('data-start') || '0', 10) || 0, 0), frames.length - 1), full = false, lastSwapFrame = -Infinity, pending = 0, token = 0;   /* v1.1 (DEF-S1-008-04): a specimen drawn at frame n starts its counter at n */
    function apply(i, fullOn, announce) {
      var f = frames[i];
      if (source) source.srcset = f.o;
      img.srcset = fullOn ? f.o : f.m;
      img.sizes = fullOn ? 'calc(100vw - 24px)' : img.sizes;
      img.alt = f.alt; img.style.setProperty('--wait', f.dom);
      stage.style.setProperty('--ar-m', fullOn ? '1.5' : '.8');
      label.innerHTML = f.label;
      if (announce) { live.textContent = ''; setTimeout(function () { live.textContent = 'Print ' + (i + 1) + ' of ' + frames.length + ': ' + f.alt; }, 30); }
    }
    function ui() {
      nEl.textContent = cur + 1;                                   /* counter and pressed state update at once (<= 100 ms) */
      prev.setAttribute('aria-disabled', cur === 0 ? 'true' : 'false');
      next.setAttribute('aria-disabled', cur === frames.length - 1 ? 'true' : 'false');
      ff.setAttribute('aria-pressed', full ? 'true' : 'false');
    }
    function request(i, fullOn) {
      if (i < 0 || i >= frames.length) return;                     /* ends: aria-disabled, no wrap, no cycle */
      cur = i; full = fullOn; ui();
      var my = ++token, f = frames[i];
      var probe = new Image(); probe.sizes = img.sizes; probe.srcset = fullOn || innerWidth >= 1024 ? f.o : f.m;   /* off-screen decode */
      var go = function () {
        if (my !== token) return;                                  /* latest request wins */
        cancelAnimationFrame(pending);
        var tick = function (ts) {                                 /* ts = this frame's timestamp */
          if (my !== token) return;
          if (ts - lastSwapFrame < SWAP_MS) { pending = requestAnimationFrame(tick); return; }   /* deferred; the latest request wins */
          lastSwapFrame = ts; apply(i, fullOn, true);
        };
        pending = requestAnimationFrame(tick);
      };
      (probe.decode ? probe.decode() : Promise.resolve()).then(go, go);
    }
    prev.addEventListener('click', function () { if (prev.getAttribute('aria-disabled') !== 'true') request(cur - 1, false); });
    next.addEventListener('click', function () { if (next.getAttribute('aria-disabled') !== 'true') request(cur + 1, false); });
    ff.addEventListener('click', function () { request(cur, !full); });
    rail.addEventListener('keydown', function (e) {                /* rail-scoped keys only (signature-spec §2.3) */
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); request(cur - 1, false); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); request(cur + 1, false); }
      else if (e.key === 'f' || e.key === 'F') { if (!ff.hidden && getComputedStyle(ff).display !== 'none') { e.preventDefault(); request(cur, !full); } }
    });
    /* swipe recogniser (signature-spec §2.2): passive, no preventDefault */
    var sx = 0, sy = 0, st = 0, track = false;
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.pointerType === 'mouse' || e.clientX < 20 || e.clientX > innerWidth - 20) { track = false; return; }
      track = true; sx = e.clientX; sy = e.clientY; st = performance.now();
    }, { passive: true });
    stage.addEventListener('pointermove', function (e) {
      if (!track) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dy) > 24) { track = false; return; }
      if (Math.abs(dx) >= 32 && Math.abs(dx) >= 1.5 * Math.abs(dy) && performance.now() - st < 500) { track = false; request(cur + (dx < 0 ? 1 : -1), false); }
    }, { passive: true });
    stage.addEventListener('pointercancel', function () { track = false; }, { passive: true });
    var fq = parseInt(q.get('frame') || '0', 10);
    if (fq > 0 && fq <= frames.length) { cur = fq - 1; apply(cur, false, false); }
    if (q.get('fullframe') === '1') { full = true; apply(cur, true, false); }
    ui();
  });

  /* ---------- manual carousels: Prev/Next scroll one card, focus stays; no autoplay ---------- */
  doc.querySelectorAll('[data-carousel]').forEach(function (c) {
    var sc = c.querySelector('[data-scroller]'), items = sc.children, p = c.querySelector('[data-cprev]'), n = c.querySelector('[data-cnext]'), out = c.querySelector('[data-cn]');
    function idx() { var x = sc.scrollLeft, best = 0, d = 1e9; for (var i = 0; i < items.length; i++) { var dd = Math.abs(items[i].offsetLeft - sc.offsetLeft - x - parseFloat(getComputedStyle(sc).paddingLeft) + parseFloat(getComputedStyle(sc).paddingLeft)); if (dd < d) { d = dd; best = i; } } return best; }
    function upd() {
      var i = Math.round(sc.scrollLeft / Math.max(1, (items[1] ? items[1].offsetLeft - items[0].offsetLeft : sc.clientWidth)));
      var max = sc.scrollWidth - sc.clientWidth - 2;
      out.textContent = Math.min(items.length, i + 1);
      p.setAttribute('aria-disabled', sc.scrollLeft <= 2 ? 'true' : 'false');
      n.setAttribute('aria-disabled', sc.scrollLeft >= max ? 'true' : 'false');
    }
    function step(dir) { var w = items[1] ? items[1].offsetLeft - items[0].offsetLeft : sc.clientWidth; sc.scrollBy({ left: dir * w, behavior: reduced() ? 'auto' : 'smooth' }); }
    p.addEventListener('click', function () { if (p.getAttribute('aria-disabled') !== 'true') step(-1); });
    n.addEventListener('click', function () { if (n.getAttribute('aria-disabled') !== 'true') step(1); });
    var t; sc.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(upd, 60); }, { passive: true });
    upd(); void idx;
  });

  /* ---------- inquiry form fragment: dd/mm/yyyy text date (components/form-field.md §5; DEF-S1-002-08) ---------- */
  var form = doc.getElementById('inquiry-form');
  if (form) {
    var parseDate = function (raw) {
      var s = raw.trim(); if (!s) return { empty: true };
      var m = s.match(/^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{2,4})$/) || s.match(/^(\d{2})(\d{2})(\d{4})$/);
      if (!m) return { error: 'Enter the date as day / month / year, for example 25/03/2027.' };
      if (m[3].length !== 4) return { error: 'Enter the year with 4 digits, for example 2027.' };
      var d = +m[1], mo = +m[2], y = +m[3], dt = new Date(y, mo - 1, d);
      var text = (d < 10 ? '0' : '') + d + '/' + (mo < 10 ? '0' : '') + mo + '/' + y;
      if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return { error: 'Enter a real date. ' + text + ' does not exist.' };
      var today = new Date(); today.setHours(0, 0, 0, 0);
      if (dt < today) return { error: 'This date has passed. Enter a future date or leave the field empty.' };
      var lim = new Date(today); lim.setFullYear(lim.getFullYear() + 5);
      if (dt > lim) return { error: 'Enter a date within the next 5 years.' };
      return { text: text, iso: y + '-' + (mo < 10 ? '0' : '') + mo + '-' + (d < 10 ? '0' : '') + d };
    };
    var setErr = function (id, msg) {
      var input = doc.getElementById(id), err = doc.getElementById(id + '-err');
      if (!err) return;
      if (msg) { err.textContent = msg; err.hidden = false; if (input && input.type !== 'checkbox') input.setAttribute('aria-invalid', 'true'); }
      else { err.hidden = true; err.textContent = ''; if (input) input.removeAttribute('aria-invalid'); }
    };
    var date = doc.getElementById('f-date');
    date.addEventListener('blur', function () {                    /* normalise on blur; live re-check only once in error */
      var r = parseDate(date.value);
      if (r.text) { date.value = r.text; doc.getElementById('f-date-iso').value = r.iso; }
      if (date.getAttribute('aria-invalid') === 'true') setErr('f-date', r.error || '');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = [];
      var v = function (id) { return doc.getElementById(id).value.trim(); };
      var check = function (id, msg) { setErr(id, msg); if (msg) errs.push([id, msg]); };
      check('f-name', v('f-name') ? '' : 'Enter your name.');
      var hasPhone = !!v('f-phone'), hasEmail = !!v('f-email');
      check('f-phone', hasPhone || hasEmail ? '' : 'Enter a phone number or an email address, so we can reply.');
      check('f-email', hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('f-email')) ? 'Enter an email address like name@example.com.' : '');
      var r = parseDate(date.value); if (r.text) date.value = r.text;
      check('f-date', r.error || '');
      check('f-msg', v('f-msg') ? '' : 'Tell us a little about what you are planning.');
      var c = doc.getElementById('f-consent'); setErr('f-consent', c.checked ? '' : 'Tick the box to agree, so we can reply to you.'); if (!c.checked) errs.push(['f-consent', 'Tick the box to agree, so we can reply to you.']);
      var sum = doc.getElementById('err-summary');
      if (errs.length) {
        sum.innerHTML = '<h2>There is a problem</h2><ul>' + errs.map(function (x) { return '<li><a href="#' + x[0] + '">' + x[1] + '</a></li>'; }).join('') + '</ul>';
        sum.hidden = false; sum.focus();
      } else {
        sum.hidden = true; form.hidden = true;
        var ok = doc.getElementById('form-success'); ok.hidden = false; ok.focus();
      }
    });
    doc.getElementById('err-summary').addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; e.preventDefault();
      var t = doc.getElementById(a.getAttribute('href').slice(1)); if (t) t.focus();
    });
    if (q.get('demo') === 'errors') onReadyEarly(function () { doc.getElementById('f-date').value = '31/02/2027'; form.requestSubmit(); });
    if (q.get('demo') === 'date') onReadyEarly(function () { date.value = '5-3-2027'; date.focus(); date.blur(); });
  }
  function onReadyEarly(fn) { if (doc.readyState !== 'loading') setTimeout(fn, 0); else doc.addEventListener('DOMContentLoaded', fn); }

  /* ---------- prototype capture aids (not part of the design) ---------- */
  function onReady(fn) { if (doc.readyState === 'complete') fn(); else addEventListener('load', fn); }
  if (q.get('sheet') === 'open') onReady(function () { openDialog(sheet, doc.querySelector('.btn-contact')); });
  if (q.get('menu') === 'open') onReady(function () { openDialog(menu, doc.querySelector('[data-open-menu]')); });
  if (q.get('focus')) onReady(function () { var el = doc.querySelector(q.get('focus')); if (el) { el.focus({ preventScroll: q.get('noscroll') === '1' }); } });
  if (q.get('audit') === '1') onReady(function () {
    var b = doc.createElement('p'), sw = doc.documentElement.scrollWidth, vw = doc.documentElement.clientWidth;
    b.className = 'audit-badge' + (sw > vw ? ' bad' : '');
    b.textContent = 'viewport ' + vw + ' · scrollWidth ' + sw + (sw > vw ? ' · OVERFLOW' : ' · no horizontal scroll');
    doc.body.appendChild(b);
  });
  if (q.get('focusmap') === '1') onReady(function () {
    var sel = 'a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
    var n = 0;
    doc.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('dialog') || el.closest('[hidden]')) return;
      var r = el.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') { if (!el.classList.contains('skip')) return; }
      n++;
      var b = doc.createElement('span'); b.className = 'fo-badge'; b.textContent = n;
      b.style.left = (r.left + scrollX - 4) + 'px'; b.style.top = (el.classList.contains('skip') ? (banner ? banner.offsetHeight : 0) + 4 : r.top + scrollY - 6) + 'px';
      doc.body.appendChild(b);
    });
  });
  if (q.get('landmarks') === '1') onReady(function () {
    [['header.site-header', 'banner (header)'], ['nav.nav-main', 'navigation "Main"'], ['main', 'main'], ['footer.site-footer', 'contentinfo (footer)'], ['nav.foot-nav', 'navigation "Footer"']].forEach(function (p) {
      var el = doc.querySelector(p[0]); if (!el) return; var r = el.getBoundingClientRect(); if (!r.width) return;
      var b = doc.createElement('div'); b.className = 'lm-box';
      b.style.cssText = 'left:' + (r.left + scrollX + 2) + 'px;top:' + (r.top + scrollY + 2) + 'px;width:' + (r.width - 4) + 'px;height:' + (r.height - 4) + 'px';
      b.innerHTML = '<span>' + p[1] + '</span>'; doc.body.appendChild(b);
    });
    doc.querySelectorAll('main section[aria-labelledby]').forEach(function (s) {
      var r = s.getBoundingClientRect(), h = doc.getElementById(s.getAttribute('aria-labelledby'));
      var b = doc.createElement('div'); b.className = 'lm-box'; b.style.borderColor = '#6b3fa0';
      b.style.cssText += ';left:' + (r.left + scrollX + 8) + 'px;top:' + (r.top + scrollY + 8) + 'px;width:' + (r.width - 16) + 'px;height:' + (r.height - 16) + 'px;border-color:#6b3fa0';
      b.innerHTML = '<span style="background:#6b3fa0">region "' + (h ? h.textContent.slice(0, 40) : '') + '"</span>'; doc.body.appendChild(b);
    });
  });
})();
