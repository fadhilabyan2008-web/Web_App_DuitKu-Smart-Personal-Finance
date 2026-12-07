/* DuitKu motion.js — dimuat defer, setelah Lenis dan Motion (CDN, versi dikunci).
   1) kunci arah kiri-ke-kanan (Arab tidak membalik tata letak)
   2) Lenis: smooth scroll halus ala macOS (nonaktif bila "kurangi gerakan")
   3) Motion: kartu masuk dengan pegas saat pindah halaman, tekan & hover berpegas
   Bila library gagal dimuat (offline), semua bagian 2–3 dilewati dan animasi CSS lama tetap jalan. */
(function () {
  'use strict';
  var root = document.documentElement;
  var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- 1. Kunci arah kiri-ke-kanan ---------- */
  function lockLtr() {
    try {
      if (root.getAttribute('dir') !== 'ltr') root.setAttribute('dir', 'ltr');
      if (root.classList.contains('translated-rtl')) root.classList.remove('translated-rtl');
      var b = document.body;
      if (b && b.hasAttribute('dir') && b.getAttribute('dir') !== 'ltr') b.setAttribute('dir', 'ltr');
    } catch (e) {}
  }
  lockLtr();
  try {
    new MutationObserver(lockLtr).observe(root, { attributes: true, attributeFilter: ['dir', 'class'] });
    if (document.body) new MutationObserver(lockLtr).observe(document.body, { attributes: true, attributeFilter: ['dir'] });
  } catch (e) {}

  /* ---------- 2. Lenis ---------- */
  var lenis = null;
  function initLenis() {
    if (lenis || !window.Lenis || RM.matches) return;
    try {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        wheelMultiplier: 0.9,
        syncTouch: false            /* sentuhan tetap memakai momentum asli iOS/Android */
      });
      root.classList.add('dk-lenis');
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    } catch (e) { lenis = null; }
  }
  /* area yang bisa digulir sendiri (modal, chat, daftar) ditandai agar tidak ikut digulir Lenis;
     dan saat halaman dikunci (modal terbuka, overflow hidden) Lenis dihentikan */
  document.addEventListener('wheel', function (e) {
    if (!lenis) return;
    try {
      var locked = getComputedStyle(document.body).overflow === 'hidden' || getComputedStyle(root).overflow === 'hidden';
      if (locked) { lenis.stop(); return; }
      lenis.start();
      var n = e.target;
      while (n && n !== document.body && n !== root) {
        if (n.nodeType === 1) {
          var oy = getComputedStyle(n).overflowY;
          if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) { n.setAttribute('data-lenis-prevent', ''); return; }
        }
        n = n.parentNode;
      }
    } catch (err) {}
  }, { capture: true, passive: true });

  /* ---------- 3. Motion ---------- */
  var M = window.Motion, animate = M && M.animate;
  if (!animate || RM.matches) { initLenis(); return; }
  root.classList.add('dk-motion');
  initLenis();

  function spring(from, to, opts, onUpdate, onDone) {
    try {
      return animate(from, to, {
        type: 'spring', stiffness: opts.k || 420, damping: opts.d || 32, mass: opts.m || 1, delay: opts.delay || 0,
        onUpdate: onUpdate, onComplete: onDone
      });
    } catch (e) { if (onDone) onDone(); return null; }
  }

  /* 3a. Kartu masuk dengan pegas — hanya saat pindah halaman (judul halaman berubah), bukan di tiap render ulang */
  var main = document.getElementById('main'), lastKey = null;
  function pageKey() {
    var h = main && main.querySelector('h1, h2');
    return h ? h.textContent.trim() : '';
  }
  function enter() {
    if (!main) return;
    var key = pageKey(), changed = lastKey !== null && key !== lastKey;
    lastKey = key;
    var cards = main.querySelectorAll('.card');
    var vh = window.innerHeight || 800, shown = 0;
    cards.forEach(function (el) {
      el.classList.add('dk-spring');              /* matikan animasi CSS lama pada kartu ini */
      if (!changed || shown >= 14) return;
      var r = el.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      var i = shown++;
      el.style.opacity = '0';
      el.style.translate = '0 18px';
      var clear = function () { el.style.opacity = ''; el.style.translate = ''; };
      var guard = setTimeout(clear, 1600);
      spring(0, 1, { k: 360, d: 30, delay: i * 0.045 }, function (p) {
        el.style.opacity = String(Math.min(1, Math.max(0, p)));
        el.style.translate = '0 ' + (18 * (1 - p)).toFixed(2) + 'px';
      }, function () { clearTimeout(guard); clear(); });
    });
  }
  if (main) {
    try { new MutationObserver(enter).observe(main, { childList: true }); } catch (e) {}
    enter();
  }

  /* 3b. Tekan & hover berpegas lewat variabel --dk-s (properti `scale`, tidak mengganggu `transform` yang sudah ada) */
  var PRESS = 'button, .btn, [role="button"], .tile';
  var HOVER = 'button:not(#bnav button), .btn, [role="button"], .tile';
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function setScale(el, to, k, d) {
    if (el.__dkAnim && el.__dkAnim.stop) el.__dkAnim.stop();
    var from = el.__dkS == null ? 1 : el.__dkS;
    el.classList.add('dk-pressing');
    el.__dkAnim = spring(from, to, { k: k, d: d }, function (v) {
      el.__dkS = v; el.style.setProperty('--dk-s', v.toFixed(4));
    }, function () {
      if (Math.abs(to - 1) < 0.001) { el.classList.remove('dk-pressing'); el.style.removeProperty('--dk-s'); el.__dkS = null; }
    });
  }
  function target(e, sel) { return e.target && e.target.closest ? e.target.closest(sel) : null; }
  var hovered = null, pressed = null;
  document.addEventListener('pointerdown', function (e) {
    var el = target(e, PRESS); if (!el || el.disabled) return;
    pressed = el; setScale(el, 0.965, 700, 38);
  }, true);
  function release() {
    var el = pressed; pressed = null; if (!el) return;
    setScale(el, fine && el === hovered ? 1.015 : 1, 420, 18);
  }
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
  if (fine) {
    document.addEventListener('pointerover', function (e) {
      var el = target(e, HOVER); if (!el || el === hovered || el.disabled) return;
      hovered = el; setScale(el, 1.015, 360, 26);
    }, true);
    document.addEventListener('pointerout', function (e) {
      var el = target(e, HOVER); if (!el || el !== hovered) return;
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      hovered = null; setScale(el, 1, 360, 26);
    }, true);
  }
})();
