/* S1-002 direction prototypes: shared behaviour (classic script, no modules, no dependencies, works from file://).
   - Contact sheet (UD-002 D2 Pattern A): native <dialog>, channel order WhatsApp, Call, Form, Email (D3).
   - Mobile menu: native <dialog>.
   - Inquiry form: client-side validation states (error, loading, success). Nothing is sent anywhere.
   - Review hooks by URL query (Playwright CLI cannot click): ?sheet=open  ?menu=open  ?form=error|loading|success  ?reduced=1  ?eager=1
   Without JavaScript every Contact button is a plain link to #contact, where all four channels are listed. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var root = document.documentElement;
  root.classList.add('js');
  if (q.get('reduced') === '1') root.classList.add('reduced');
  // capture hook: full-page screenshots load every lazy image (production keeps loading="lazy")
  if (q.get('eager') === '1') document.addEventListener('DOMContentLoaded', function () { $all('img').forEach(function (i) { i.loading = 'eager'; i.decoding = 'sync'; }); });

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- dialogs (sheet + menu) ---------- */
  var lastOpener = null;
  function openDialog(dlg, opener) {
    if (!dlg || dlg.open) return;
    lastOpener = opener || document.activeElement;
    $all('dialog[open]').forEach(function (d) { d.close(); });
    dlg.showModal();
    $all('[aria-controls="' + dlg.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var first = dlg.querySelector('[data-autofocus]') || dlg.querySelector('a,button');
    if (first) first.focus();
  }
  $all('dialog').forEach(function (dlg) {
    dlg.addEventListener('close', function () {
      $all('[aria-controls="' + dlg.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      var note = dlg.querySelector('[data-note]'); if (note) note.textContent = '';
      if (lastOpener && document.contains(lastOpener)) lastOpener.focus();
    });
    // tap on the scrim (outside the panel) closes
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  });
  $all('[data-open-sheet]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openDialog($('#contact-sheet'), b); });
  });
  $all('[data-open-menu]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openDialog($('#site-menu'), b); });
  });
  $all('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { var d = b.closest('dialog'); if (d) d.close(); });
  });

  /* ---------- placeholder channels: explain instead of dialling an invented number ---------- */
  var prodLinks = {
    whatsapp: 'https://wa.me/91XXXXXXXXXX?text=<owner template + page title>',
    call: 'tel:+91XXXXXXXXXX',
    email: 'mailto:<owner email>'
  };
  $all('[data-placeholder-channel]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var kind = a.getAttribute('data-placeholder-channel');
      var scope = a.closest('dialog') || a.closest('section') || document;
      var note = scope.querySelector('[data-note]') || $('#global-note');
      if (note) note.textContent = 'PLACEHOLDER: the owner has not supplied this ' + kind +
        ' detail yet, so nothing opens. In production this link is ' + prodLinks[kind] + '.';
    });
  });

  /* "Send an inquiry" inside a dialog: close it, move to the form, focus the first field */
  $all('[data-goto-form]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var d = a.closest('dialog');
      lastOpener = null;
      if (d) d.close();
      var form = $('#inquiry');
      if (form) {
        form.scrollIntoView({ block: 'start', behavior: root.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        var f = form.querySelector('input,textarea'); if (f) f.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- film poster: tap-to-play facade, 0 video bytes before interaction (ADR-0014) ---------- */
  $all('[data-film]').forEach(function (b) {
    b.addEventListener('click', function () {
      var note = b.parentNode.querySelector('[data-note]');
      if (note) note.textContent = 'PLACEHOLDER: no film has been supplied. In production the player loads only after this tap, with sound off until the visitor turns it on.';
    });
  });

  /* ---------- inquiry form states ---------- */
  var form = $('#inquiry-form');
  function setErr(input, msg) {
    var id = input.id + '-err';
    var el = document.getElementById(id);
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      el.textContent = msg; el.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      el.textContent = ''; el.hidden = true;
    }
  }
  function validate() {
    var errors = [];
    var name = form.elements['name'];
    var reach = form.elements['reach'];
    var msg = form.elements['message'];
    var v = reach.value.replace(/[\s()-]/g, '');
    var phone = /^(\+?91)?[6-9]\d{9}$/.test(v);
    var email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reach.value.trim());
    setErr(name, name.value.trim() ? '' : 'Enter your name.');
    if (!name.value.trim()) errors.push([name, 'Enter your name.']);
    var rm = !reach.value.trim() ? 'Enter a phone number or an email address.' :
      (!phone && !email ? 'Use a 10-digit Indian mobile number (for example +91 98XXX XXXXX) or an email address.' : '');
    setErr(reach, rm); if (rm) errors.push([reach, rm]);
    var mm = msg.value.trim().length < 10 ? 'Tell us a little about the shoot (at least 10 characters).' : '';
    setErr(msg, mm); if (mm) errors.push([msg, mm]);
    return errors;
  }
  function showSummary(errors) {
    var s = $('#form-summary');
    s.innerHTML = '';
    if (!errors.length) { s.hidden = true; return; }
    var h = document.createElement('p');
    h.textContent = errors.length === 1 ? 'There is 1 problem with the form:' : 'There are ' + errors.length + ' problems with the form:';
    var ul = document.createElement('ul');
    errors.forEach(function (er) {
      var li = document.createElement('li'); var a = document.createElement('a');
      a.href = '#' + er[0].id; a.textContent = er[1];
      a.addEventListener('click', function (ev) { ev.preventDefault(); er[0].focus(); });
      li.appendChild(a); ul.appendChild(li);
    });
    s.appendChild(h); s.appendChild(ul); s.hidden = false; s.focus();
  }
  function success() {
    form.hidden = true;
    var ok = $('#form-success'); ok.hidden = false; ok.focus();
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errors = validate();
      showSummary(errors);
      if (errors.length) return;
      var btn = form.querySelector('[type=submit]');
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      btn.dataset.label = btn.textContent; btn.textContent = 'Sending…';
      setTimeout(success, 700);
    });
    if (q.get('form') === 'error') { validate(); showSummary(validate()); }
    if (q.get('form') === 'success') success();
    if (q.get('form') === 'loading') {
      var b = form.querySelector('[type=submit]'); b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = 'Sending…';
    }
  }

  if (q.get('sheet') === 'open') openDialog($('#contact-sheet'), $('[data-open-sheet]'));
  if (q.get('menu') === 'open') openDialog($('#site-menu'), $('[data-open-menu]'));
  if (q.get('form')) { var f = $('#inquiry'); if (f) f.scrollIntoView(); }
})();
