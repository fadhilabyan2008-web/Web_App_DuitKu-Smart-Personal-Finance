/* DuitKu pro.js — bilah navigasi/toolbar dengan judul yang mengecil, indikator tab & sidebar berpegas,
   transisi halaman, hitung-naik angka saldo. Murni tambahan: bila gagal, aplikasi tetap berfungsi. */
(function () {
  'use strict';
  var main = document.getElementById('main'), bnav = document.getElementById('bnav'), side = document.getElementById('side');
  if (!main) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TABS = { dash: 0, tx: 1, wal: 2, stat: 3 };
  var NOADD = { set: 1, tools: 1, game: 1, wrap: 1, rep: 1, stat: 1, intel: 1 };
  var SHORT = { 'Kalender Keuangan': 'Kalender', 'DuitKu Intelligence': 'Intelligence', 'Utang-Piutang': 'Utang', 'DuitKu Wrapped': 'Wrapped', 'Mini Games': 'Games', 'Alat Bantu': 'Alat' };
  function desktop() { return window.innerWidth > 800; }

  /* ---------- 1. bar navigasi (HP) / toolbar (desktop) ---------- */
  var TITLES = { dash: 'Beranda' };
  function titleText() { var h = main.querySelector('.hd h1'); var k = main.getAttribute('data-page-key'); return h ? h.textContent.trim() : (TITLES[k] || ''); }
  var PLUS = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  function hdAdd() { return main.querySelector(':scope > .hd > .btn[data-act^="add"], :scope > .hd > button.btn[data-act^="add"]'); }
  function decorateNav() {
    var back = main.querySelector(':scope > .ap-back');
    if (back && !back.querySelector('.ap-nav-t')) { var t = document.createElement('span'); t.className = 'ap-nav-t'; t.textContent = titleText(); back.appendChild(t); }
    var key = main.getAttribute('data-page-key'), tb = main.querySelector(':scope > .pr-toolbar');
    if (key !== lastTbKey) { if (lastTbKey) lastSc = false; lastTbKey = key; }
    if (desktop() && key) {
      if (!tb) {
        tb = document.createElement('div'); tb.className = 'pr-toolbar no-tr';
        tb.innerHTML = '<span class="pr-tb-t"></span><button type="button" class="pr-tb-add"></button>';
        tb.querySelector('button').addEventListener('click', function () { var src = tb._src && document.body.contains(tb._src) ? tb._src : hdAdd(); if (src) src.click(); else { var f = document.getElementById('fab'); if (f) f.click(); } });
        if (lastSc && lastTbKey === key) tb.classList.add('scrolled');
        main.insertBefore(tb, main.firstChild);
      }
      var tt = titleText(); if (tb.querySelector('.pr-tb-t').textContent !== tt) tb.querySelector('.pr-tb-t').textContent = tt;
      var ab = tb.querySelector('.pr-tb-add'), src = hdAdd(), lbl, show = true;
      if (src) { lbl = src.textContent.replace(/^\s*\+\s*/, '').trim(); tb._src = src; }
      else if (key === 'dash') { lbl = 'Catat transaksi'; tb._src = null; }
      else show = false;
      if (show) { var html = PLUS + lbl + (key === 'dash' ? ' <kbd>N</kbd>' : ''); if (ab.getAttribute('data-k') !== html) { ab.innerHTML = html; ab.setAttribute('data-k', html); ab.setAttribute('aria-label', lbl); } }
      var disp = show ? '' : 'none'; if (ab.style.display !== disp) ab.style.display = disp;
      if (tb.classList.contains('has-add') !== show) tb.classList.toggle('has-add', show);
      if (tb.classList.contains('no-tr')) { var tb0 = tb; requestAnimationFrame(function () { requestAnimationFrame(function () { tb0.classList.remove('no-tr'); }); }); }
    } else if (tb) tb.remove();
    updateScrolled();
  }
  var lastSc = false, scT = 0, lastTbKey = '';
  function updateScrolled() {
    var h = main.querySelector('.hd h1');
    var back = main.querySelector(':scope > .ap-back'), tb = main.querySelector(':scope > .pr-toolbar');
    if (back) { var navB = back.getBoundingClientRect().bottom; var sc1 = h ? h.getBoundingClientRect().bottom < navB + 6 : main.scrollTop > 60; if (back.classList.contains('scrolled') !== sc1) back.classList.toggle('scrolled', sc1); }
    if (tb) {
      var tbB = tb.getBoundingClientRect().bottom, sc2 = h ? h.getBoundingClientRect().bottom < tbB + 4 : main.scrollTop > 60, cur = tb.classList.contains('scrolled');
      if (sc2 && !cur) { tb.classList.add('scrolled'); lastSc = true; }
      else if (!sc2 && cur) {
        /* saat halaman dirender ulang scrollTop sempat 0: tunda pelepasan agar tidak berkedip */
        clearTimeout(scT); scT = setTimeout(function () {
          var t2 = main.querySelector(':scope > .pr-toolbar'); if (!t2) return;
          var h2 = main.querySelector('.hd h1'), b2 = t2.getBoundingClientRect().bottom, w2 = h2 ? h2.getBoundingClientRect().bottom < b2 + 4 : main.scrollTop > 60;
          if (!w2 && t2.classList.contains('scrolled')) { t2.classList.remove('scrolled'); lastSc = false; }
        }, 220);
      } else if (!sc2) lastSc = false;
    }
  }
  main.addEventListener('scroll', function () { requestAnimationFrame(updateScrolled); }, { passive: true });

  /* ---------- 2. transisi halaman ---------- */
  var lastKey = main.getAttribute('data-page-key'), goingBack = false, pendingCount = false;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.ap-back')) goingBack = true; }, true);
  addEventListener('popstate', function () { goingBack = true; });
  function transition() {
    var key = main.getAttribute('data-page-key');
    if (key === lastKey) return;
    var from = lastKey; lastKey = key; pendingCount = true;
    if (RM || !main.animate) { goingBack = false; return; }
    var tabs = (from in TABS) && (key in TABS), dx = 0, dy = 0;
    if (desktop()) dy = 12; else { dx = tabs ? 0 : (goingBack ? -22 : 22); dy = tabs ? 8 : 0; }
    main.animate([{ opacity: 0, transform: 'translate3d(' + dx + 'px,' + dy + 'px,0)' }, { opacity: 1, transform: 'none' }], { duration: desktop() ? 520 : (tabs ? 320 : 460), easing: 'cubic-bezier(.32,.72,0,1)' });
    goingBack = false;
  }

  /* ---------- 3. hitung-naik angka (saldo, ringkasan) ---------- */
  function countUp(el) {
    if (RM || !el || el.dataset.cu) return;
    var txt = el.textContent, m = txt.match(/^(\D*?)(-?)([\d.,]+)(\D*)$/); if (!m) return;
    var digits = m[3].replace(/\./g, '').replace(/,/g, '.'), to = parseFloat(digits); if (!isFinite(to) || to === 0) return;
    var dec = (m[3].indexOf(',') >= 0 && m[3].split(',')[1]) ? m[3].split(',')[1].length : 0, dur = 900, t0 = performance.now();
    el.dataset.cu = '1';
    function fmt(v) { var s = v.toFixed(dec), p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return p.join(','); }
    (function tick(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = m[1] + m[2] + fmt(to * e) + m[4]; if (k < 1) requestAnimationFrame(tick); else el.textContent = txt; })(t0);
  }
  function runCounts() {
    return; // animasi angka ditangani script.js (menghormati pengaturan "Animasi angka")
    var key = main.getAttribute('data-page-key'), sel = { dash: '.balance-value, .grid3 .card b, .grid3 .card .big', wal: '.wallet-total-value, .wallet-summary b, .wallet-summary .big', stat: '.metric-cards .card b, .metric-cards .card .big' }[key];
    if (!sel) { pendingCount = false; return; }
    var els = main.querySelectorAll(sel); if (!els.length) return;
    pendingCount = false; els.forEach(countUp);
  }

  /* ---------- 4. indikator tab HP (berpegas) + label singkat ---------- */
  var ind = null, lastX = null;
  function shortLabels() {
    if (!bnav) return;
    bnav.querySelectorAll('button span').forEach(function (s) { var t = s.textContent.trim(); if (SHORT[t]) { s.parentNode.setAttribute('title', t); s.textContent = SHORT[t]; } });
  }
  function placeIndicator() {
    if (!bnav) return; shortLabels();
    var on = bnav.querySelector('button.on'); if (!on) { if (ind && ind.parentNode) ind.style.opacity = '0'; return; }
    if (!ind) { ind = document.createElement('i'); ind.className = 'pr-ind'; }
    if (ind.parentNode !== bnav) { bnav.insertBefore(ind, bnav.firstChild); if (lastX != null) { ind.style.transform = 'translateX(' + lastX + 'px)'; void ind.offsetWidth; } }
    var x = on.offsetLeft, w = on.offsetWidth;
    ind.style.opacity = '1'; ind.style.width = w + 'px'; ind.style.transform = 'translateX(' + x + 'px)'; lastX = x;
  }

  /* ---------- 5. penanda pilihan sidebar (meluncur) ---------- */
  var sind = null, lastY = null;
  function placeSideInd() {
    if (!side || !desktop()) return;
    var nav = side.querySelector('.nav'); if (!nav) return;
    var on = nav.querySelector('button.on'); if (!on) { if (sind) sind.style.opacity = '0'; if(nav.classList.contains('has-ind'))nav.classList.remove('has-ind'); return; }
    if (!sind) { sind = document.createElement('i'); sind.className = 'pr-sind'; }
    if (sind.parentNode !== nav) { nav.insertBefore(sind, nav.firstChild); if (lastY != null) { sind.style.transform = 'translateY(' + lastY + 'px)'; void sind.offsetWidth; } }
    var y = on.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop;
    sind.style.opacity = '1'; sind.style.height = on.offsetHeight + 'px'; sind.style.transform = 'translateY(' + y + 'px)'; lastY = y; if(!nav.classList.contains('has-ind'))nav.classList.add('has-ind');
  }

  function sync() { try { transition(); decorateNav(); placeIndicator(); placeSideInd(); runCounts(); } catch (e) {} }
  try { new MutationObserver(sync).observe(main, { childList: true, attributes: true, attributeFilter: ['data-page-key'] }); } catch (e) {}
  if (bnav) try { new MutationObserver(placeIndicator).observe(bnav, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  if (side) try { new MutationObserver(placeSideInd).observe(side, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  addEventListener('resize', function () { placeIndicator(); placeSideInd(); decorateNav(); });
  sync(); setTimeout(sync, 400); setTimeout(sync, 1200);

  /* toggle yang merender ulang halaman: pulihkan keadaan lama lalu animasikan ke keadaan baru */
  var tg = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#main .tgl-btn'); if (!b) { return; }
    var all = Array.prototype.slice.call(document.querySelectorAll('#main .tgl')); 
    tg = { idx: all.indexOf(b), prev: b.getAttribute('aria-checked'), t: Date.now() };
  }, true);
  function replayToggle() {
    if (!tg || Date.now() - tg.t > 800) { tg = null; return; }
    var all = document.querySelectorAll('#main .tgl'), nb = all[tg.idx], t = tg; tg = null;
    if (!nb || nb.getAttribute('aria-checked') === t.prev) return;
    var fin = nb.getAttribute('aria-checked'); nb.setAttribute('aria-checked', t.prev); void nb.offsetWidth;
    requestAnimationFrame(function () { requestAnimationFrame(function () { nb.setAttribute('aria-checked', fin); }); });
  }
  new MutationObserver(function(){ replayToggle(); }).observe(document.getElementById('main'), { childList: true });
})();
/* v28: baris persetujuan ketentuan bisa diketuk penuh */
document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('.terms-confirm-row'); if (r && !e.target.closest('#termsConfirmSwitch')) { var sw = r.querySelector('#termsConfirmSwitch'); if (sw) sw.click(); } });
/* v28: angka besar selalu muat di kotaknya + chip Tanya DuitKu bisa digeser dengan tombol */
(function () {
  var SEL = '.imetrics b, .imetrics .v, .ic-b .kpi b, .ic-b .imetric b, #main .ic-li b';
  function fit(el) {
    el.style.removeProperty('font-size');
    var fs = parseFloat(getComputedStyle(el).fontSize) || 16, g = 0;
    while (el.scrollWidth > el.clientWidth - 4 && fs > 9 && g++ < 40) { fs -= .5; el.style.setProperty('font-size', fs + 'px', 'important'); }
  }
  function arrows() {
    var s = document.getElementById('icSugs'); if (!s || s.parentNode.querySelector('.ic-arr')) return;
    var mk = function (dir) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ic-arr ' + (dir < 0 ? 'l' : 'r'); b.setAttribute('aria-label', dir < 0 ? 'Geser ke kiri' : 'Geser ke kanan');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
      b.addEventListener('click', function () { s.scrollBy({ left: dir * 150, behavior: 'smooth' }); });
      return b;
    };
    var w = document.createElement('div'); w.className = 'ic-sugs-w'; s.parentNode.insertBefore(w, s); w.appendChild(s); w.appendChild(mk(-1)); w.appendChild(mk(1));
    var upd = function () { w.classList.toggle('at-l', s.scrollLeft < 4); w.classList.toggle('at-r', s.scrollLeft + s.clientWidth >= s.scrollWidth - 4); };
    s.addEventListener('scroll', upd, { passive: true }); setTimeout(upd, 60); addEventListener('resize', upd);
  }
  var t = 0;
  function cpos() { var c = document.getElementById('copyright'), m = document.getElementById('main'); if (!c || !m) return; var r = m.getBoundingClientRect(); if (r.width > 0) { c.style.setProperty('--cp-l', Math.round(r.left) + 'px'); c.style.setProperty('--cp-w', Math.round(r.width) + 'px'); } }
  function run() { t = 0; arrows(); cpos(); if (window.DKFit) window.DKFit(); }
  var mo = new MutationObserver(function () { if (!t) t = requestAnimationFrame(run); });
  function boot() { var m = document.getElementById('main') || document.body; mo.observe(m, { childList: true, subtree: true }); run(); addEventListener('resize', function () { requestAnimationFrame(run); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* v37 — penanda isian yang belum diisi (di bawah kotak yang bersangkutan) */
(function () {
  function clear(box) { box.querySelectorAll('.fe-msg').forEach(function (x) { x.remove(); }); box.querySelectorAll('.fe-bad').forEach(function (x) { x.classList.remove('fe-bad'); x.removeAttribute('aria-invalid'); }); }
  function mark(el, msg) {
    if (!el) return;
    var host = el.closest('label') || el; var box = document;
    clear(box);
    host.classList.add('fe-bad'); el.setAttribute('aria-invalid', 'true');
    var m = document.createElement('small'); m.className = 'fe-msg'; m.setAttribute('role', 'alert'); m.textContent = msg;
    if (host.tagName === 'LABEL') host.appendChild(m); else host.insertAdjacentElement('afterend', m);
    var off = function () { clear(box); el.removeEventListener('input', off); el.removeEventListener('change', off); };
    el.addEventListener('input', off); el.addEventListener('change', off);
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (el.focus && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) el.focus({ preventScroll: true }); } catch (e) {}
    host.classList.remove('fe-shake'); void host.offsetWidth; host.classList.add('fe-shake');
  }
  window.DKfe = mark;
  var KEYS = [['nama transaksi', 'name'], ['nama target', 'name'], ['nama pihak', 'party'], ['nominal', 'amount'], ['tanggal mulai', 'start'], ['tanggal', 'date'], ['dompet tujuan', 'to'], ['dompet', 'wallet'], ['kategori', 'cat'], ['nama', 'name']];
  function map(msg) {
    var m = msg.toLowerCase(), f = document.querySelector('#mf'); if (!f) return null;
    for (var i = 0; i < KEYS.length; i++) if (m.indexOf(KEYS[i][0]) > -1 && f.elements[KEYS[i][1]]) return f.elements[KEYS[i][1]];
    return null;
  }
  function watch() {
    var e = document.getElementById('merr'); if (!e || e.__fe) return; e.__fe = 1;
    new MutationObserver(function () {
      var t = e.textContent.trim(); if (!t) return;
      var el = map(t); if (el && !/saldo|dibatalkan|tidak mendukung|belum didukung/i.test(t)) { mark(el, t); e.textContent = ''; }
    }).observe(e, { childList: true, characterData: true, subtree: true });
  }
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true }); watch();
})();

/* v37 — posisi gulir menu samping tidak boleh berubah sendiri; hanya berubah kalau pengguna yang menggulir */
(function () {
  var side = null, last = 0, lastUser = 0, guard = false;
  function nav() { return side && (side.querySelector('.nav') || side); }
  function bind() {
    var s = document.getElementById('side'); if (!s || s === side) return; side = s;
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (ev) { s.addEventListener(ev, function () { lastUser = Date.now(); }, { passive: true, capture: true }); });
    s.addEventListener('scroll', function (e) { if (guard) return; var n = nav(); if (n && (e.target === n || e.target === s)) last = n.scrollTop; }, { passive: true, capture: true });
    new MutationObserver(function () { restore(); }).observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-current'] });
  }
  function restore() {
    var n = nav(); if (!n || Date.now() - lastUser < 350 && false) return;
    if (Math.abs(n.scrollTop - last) > 2 && last > 0) { guard = true; n.scrollTop = last; requestAnimationFrame(function () { n.scrollTop = last; guard = false; }); }
  }
  var t = setInterval(bind, 400); bind();
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#side')) { var n = nav(); if (n) last = n.scrollTop; [60, 200, 500].forEach(function (d) { setTimeout(restore, d); }); } }, true);
})();

/* v37b — ikon usia & pekerjaan yang lebih detail (mengikuti usia dan pekerjaan yang dipilih) */
(function () {
  if (typeof IL === 'undefined') return;
  var F = ' fill="currentColor" fill-opacity=".16"';
  var P = function (h) { return '<circle cx="12" cy="7.6" r="3.1"' + F + '/>' + h; };
  Object.assign(IL, {
    'age-teen': P('<path d="M5.5 21v-2.4a6.5 6.5 0 0 1 13 0V21"' + F + '/><path d="M8.6 6.4c.5-2.9 6.3-2.9 6.8 0M7 6.9h10.4"/><path d="M9.5 14.2 12 16l2.5-1.8"/>'),
    'age-adult': P('<path d="M5 21v-2.4a7 7 0 0 1 14 0V21"' + F + '/><path d="M12 13.4l-1.5 1.8 1.5 4.6 1.5-4.6z" fill="currentColor" fill-opacity=".4"/><path d="M9.8 12.4 12 14l2.2-1.6"/>'),
    'age-old': '<circle cx="10.6" cy="7.4" r="3.1"' + F + '/><path d="M3.8 21v-2.4a6.8 6.8 0 0 1 13.6 0V21"' + F + '/><path d="M8.2 5.4c.8-1.4 3.8-1.4 4.8-.2"/><path d="M20 21v-8.6a1.8 1.8 0 0 0-3.6 0"/>',
    'age-elder': '<circle cx="10.6" cy="7.4" r="3.1"' + F + '/><path d="M3.8 21v-2.4a6.8 6.8 0 0 1 13.6 0V21"' + F + '/><circle cx="9.3" cy="7.6" r="1.05"/><circle cx="12" cy="7.6" r="1.05"/><path d="M10.35 7.6h.6M7.9 7.2 7.3 6.6M7.6 4.6c1-1.3 4.2-1.5 5.4-.2"/><path d="M20 21v-8.6a1.8 1.8 0 0 0-3.6 0"/>',
    cap: '<path d="M2.5 9.3 12 4.5l9.5 4.8L12 14.1z"' + F + '/><path d="M6.2 11.6v4.2c0 1.4 2.6 2.8 5.8 2.8s5.8-1.4 5.8-2.8v-4.2"/><path d="M21.5 9.3v5.2"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.6"' + F + '/><path d="M8.6 7.5V6a2 2 0 0 1 2-2h2.8a2 2 0 0 1 2 2v1.5M3 12.8h18"/><rect x="10.6" y="11.6" width="2.8" height="2.6" rx=".8" fill="currentColor" stroke="none"/>',
    shield: '<path d="M12 2.8 19.5 5.6v6c0 4.4-3 7.7-7.5 9.2-4.5-1.5-7.5-4.8-7.5-9.2v-6z"' + F + '/><path d="m12 8 1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>',
    building: '<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V21"' + F + '/><path d="M15 9.5h3.5A1.5 1.5 0 0 1 20 11v10M3 21h18"/><path d="M8.5 7h3M8.5 10.5h3M8.5 14h3M17.4 13.5h.01M17.4 17h.01"/>',
    trendup: '<path d="M3 3.5V20.5h18"/><path d="M6.5 15.2 10.4 11l3 2.8L20 7.2"/><path d="M15.2 7h4.8v4.8"/><rect x="6" y="16.6" width="2.4" height="3" rx=".6"' + F + '/><rect x="11" y="15" width="2.4" height="4.6" rx=".6"' + F + '/><rect x="16" y="13.2" width="2.4" height="6.4" rx=".6"' + F + '/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="2"' + F + '/><path d="M2.8 19h18.4l-1.7-4H4.5z"/><path d="M10.5 17h3"/>',
    home: '<path d="M3 11.2 12 3.5l9 7.7"/><path d="M5.2 9.6V20a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1V9.6"' + F + '/><path d="M12 17.6s-3.2-1.8-3.2-3.9a1.8 1.8 0 0 1 3.2-1.1 1.8 1.8 0 0 1 3.2 1.1c0 2.1-3.2 3.9-3.2 3.9z"/>',
    heart: '<path d="M6 11V8.6A3.6 3.6 0 0 1 9.6 5h4.8A3.6 3.6 0 0 1 18 8.6V11"/><path d="M4.6 12.2a2 2 0 0 1 2 2v1.6h10.8v-1.6a2 2 0 1 1 3.6 1.2V19H3v-3.6a2 2 0 0 1 1.6-3.2z"' + F + '/><path d="M6 19v2M18 19v2"/>',
    coffee: '<path d="M4.5 9.5h11v5.2a4.3 4.3 0 0 1-4.3 4.3h-2.4a4.3 4.3 0 0 1-4.3-4.3z"' + F + '/><path d="M15.5 10.8h1.4a2.4 2.4 0 0 1 0 4.8h-1.4M7.5 3.5v2.2M10 3.5v2.2M12.5 3.5v2.2M3 21.5h14"/>',
    'job-other': '<circle cx="12" cy="12" r="9"' + F + '/><path d="m15.4 8.6-1.8 5-5 1.8 1.8-5z"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/>'
  });
})();
if (typeof IL !== 'undefined') IL.unlock = '<rect x="4.5" y="11" width="15" height="10" rx="3" fill="currentColor" fill-opacity=".16"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/><circle cx="12" cy="16" r="1.3" fill="currentColor" stroke="none"/>';

/* v42 — kolom PIN hanya menerima angka */
document.addEventListener('keydown', function (e) { var t = e.target; if (t && t.matches && t.matches('input[name^="pin"],input.lk-in') && e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault(); }, true);
document.addEventListener('input', function (e) { var t = e.target; if (t && t.matches && t.matches('input[name^="pin"]') && /\D/.test(t.value)) t.value = t.value.replace(/\D/g, ''); }, true);

/* v45 — tarik ke bawah untuk menyegarkan (HP/tablet): hanya saat halaman sudah di paling atas */
(function () {
  'use strict';
  if (!matchMedia('(pointer: coarse)').matches) return;
  var ind = null, y0 = 0, dy = 0, on = false, busy = false, LIM = 84;
  function mk() {
    if (ind) return ind;
    ind = document.createElement('div'); ind.id = 'ptr'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>';
    document.body.appendChild(ind); return ind;
  }
  function blocked(t) {
    if (document.getElementById('lock') || document.querySelector('#onb:not([hidden])') || document.querySelector('.dk-welcome')) return true;
    var m = document.getElementById('modal'); if (m && m.children.length && getComputedStyle(m).display !== 'none') return true;
    if (document.querySelector('.ty, .cc, .gm-play')) return true;
    return !!(t.closest && t.closest('.nav, .ic-scroll, .ic-sugs, canvas, input, textarea, select, [data-noptr], #bnav'));
  }
  function top() { var m = document.getElementById('main'); return (m ? m.scrollTop : 0) <= 0 && (window.scrollY || 0) <= 0; }
  document.addEventListener('touchstart', function (e) {
    if (busy || e.touches.length !== 1 || blocked(e.target) || !top()) { on = false; return; }
    y0 = e.touches[0].clientY; dy = 0; on = true;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!on || busy) return;
    dy = e.touches[0].clientY - y0;
    if (dy < 6 || !top()) { if (ind) ind.style.opacity = 0; return; }
    var i = mk(), p = Math.min(1, dy / LIM), off = Math.min(dy * 0.55, 70);
    i.style.opacity = String(Math.min(1, p * 1.2)); i.style.transform = 'translate(-50%, ' + off + 'px) rotate(' + (p * 270) + 'deg) scale(' + (0.6 + p * 0.4) + ')';
    i.classList.toggle('ready', p >= 1);
  }, { passive: true });
  function end() {
    if (!on) return; on = false;
    if (ind && dy >= LIM && !busy) {
      busy = true; ind.classList.add('spin'); ind.style.opacity = 1; ind.style.transform = 'translate(-50%, 54px)';
      try { navigator.vibrate && navigator.vibrate(10); } catch (_) {}
      setTimeout(function () { location.reload(); }, 420);
    } else if (ind) { ind.style.opacity = 0; ind.style.transform = 'translate(-50%, 0) scale(.6)'; }
  }
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', end, { passive: true });
})();
