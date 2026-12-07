/* DuitKu v12 — penyempurnaan antarmuka ala iOS/macOS:
   1) layar masuk/profil dipaskan ke tinggi layar (tanpa gulir), 2) klik logo -> Tentang DuitKu, klik profil -> Profil,
   3) tombol Kembali di semua halaman selain Beranda, 4) lembar (sheet) menempel di bawah dan bisa ditutup dengan menarik garis. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- 1. paskan layar awal ke layar ---------- */
  function fitOnb() {
    var o = $('#onb'); if (!o || o.hidden) return; [].forEach.call(o.querySelectorAll('.onb-card'),function(c){c.style.zoom='';}); return;
    var cards = [].slice.call(o.querySelectorAll('.onb-card'));
    cards.forEach(function (c) { c.style.zoom = ''; });
    var card = cards.filter(function (c) { return !c.hidden && c.offsetParent !== null; })[0]; if (!card) return;
    for (var n = 0; n < 3 && o.scrollHeight > o.clientHeight + 1; n++) {
      var z = Math.max(.5, (parseFloat(card.style.zoom) || 1) * (o.clientHeight / o.scrollHeight) * .985);
      card.style.zoom = z;
    }
  }
  var fitQ = 0;
  function qFit() { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fitOnb); }
  var onb = $('#onb');
  if (onb) {
    new MutationObserver(qFit).observe(onb, { attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true, characterData: true });
    addEventListener('resize', qFit); addEventListener('orientationchange', qFit);
    onb.addEventListener('input', qFit, true); onb.addEventListener('change', qFit, true);
    qFit();
  }

  /* ---------- 2. klik logo / profil ---------- */
  function toCard(title) {
    var run = function () {
      var m = $('#main'); if (!m) return;
      var h = [].slice.call(m.querySelectorAll('.card > h2')).filter(function (x) { var t = x.textContent.trim(); return t === title || (window.DKI18N && t === DKI18N.t(title)); })[0];
      if (!h) return; var c = h.parentElement;
      c.style.scrollMarginTop = '14px'; c.scrollIntoView({ behavior: 'smooth', block: 'start' });
      c.classList.remove('ap-spot'); void c.offsetWidth; c.classList.add('ap-spot'); setTimeout(function () { c.classList.remove('ap-spot'); }, 1900);
    };
    if (page !== 'set') { go('set'); setTimeout(run, 420); } else run();
  }
  function closeSheet() { try { if (!$('#modal').hidden) closeModal(); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var app = $('#app'); if (!app || app.hidden) return;
    if (t.closest('#modal .more-me, #side .me, [data-profile]')) { e.preventDefault(); closeSheet(); setTimeout(function () { toCard('Profil'); }, $('#modal') && !$('#modal').hidden ? 260 : 0); return; }
    if (t.closest('#side .brand-lockup, #main > .mobile-brand')) { e.preventDefault(); toCard('Tentang DuitKu'); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('[data-tap]')) { e.preventDefault(); e.target.click(); }
  });
  function mark(sel, label) { [].forEach.call(document.querySelectorAll(sel), function (el) { if (el.dataset.tap) return; el.dataset.tap = '1'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', label); }); }

  /* ---------- 3. tombol Kembali ---------- */
  var stack = [], _go = go, _render = render;
  go = function (p) { if (p !== page) { stack.push(page); if (stack.length > 40) stack.shift(); } return _go.apply(this, arguments); };
  function addBack() {
    var m = $('#main'); if (!m) return;
    [].forEach.call(m.querySelectorAll(':scope > .ap-back'), function (x) { x.remove(); });
    mark('#side .brand-lockup', 'Buka Tentang DuitKu'); mark('#main > .mobile-brand', 'Buka Tentang DuitKu'); mark('#side .me', 'Buka profil');
    if (page === 'dash') return;
    while (stack.length && stack[stack.length - 1] === page) stack.pop();
    var prev = stack[stack.length - 1] || 'dash', lab = 'Beranda';
    try { lab = navLabel(prev); } catch (e) {}
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ap-back'; b.setAttribute('aria-label', 'Kembali ke ' + lab);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5 7.5 12l7 7"/></svg><span>' + lab.replace(/</g, '&lt;') + '</span>';
    b.onclick = function () { var p = stack.pop() || 'dash'; if (p === page) p = 'dash'; _go(p); };
    var mb = m.querySelector(':scope > .mobile-brand'); if (mb) mb.after(b); else m.insertAdjacentHTML('afterbegin', ''), m.insertBefore(b, m.firstChild);
  }
  render = function () { var out = _render.apply(this, arguments); try { addBack(); } catch (e) { console.error(e); } return out; };

  /* ---------- 4. sheet: garis tarik + menempel bawah ---------- */
  var modal = $('#modal');
  if (modal) {
    new MutationObserver(function () {
      var sh = $('.sheet', modal); if (!sh) return;
      if (!sh.querySelector(':scope > .sgrab')) { var g = document.createElement('div'); g.className = 'sgrab'; g.setAttribute('aria-hidden', 'true'); sh.insertBefore(g, sh.firstChild); }
      var mr = sh.querySelector('.more-me'); if (mr && !mr.dataset.tap) { mr.dataset.tap = '1'; mr.setAttribute('role', 'button'); mr.tabIndex = 0; mr.setAttribute('aria-label', 'Buka profil'); }
    }).observe(modal, { childList: true });
    var d = null, mobile = function () { return matchMedia('(max-width:800px)').matches; };
    modal.addEventListener('pointerdown', function (e) {
      if (!mobile() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var g = e.target.closest && e.target.closest('.sgrab, .mh'); if (!g || e.target.closest('button')) return;
      var sh = $('.sheet', modal); if (!sh) return;
      d = { y: e.clientY, ly: e.clientY, lt: e.timeStamp, v: 0, dy: 0, sh: sh, h: sh.offsetHeight, g: g, id: e.pointerId };
      try { g.setPointerCapture(e.pointerId); } catch (x) {}
      sh.style.transition = 'none'; sh.style.animation = 'none';
    });
    modal.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dy = e.clientY - d.y; if (dy < 0) dy *= .22;
      var dt = e.timeStamp - d.lt; if (dt > 0) d.v = (e.clientY - d.ly) / dt; d.ly = e.clientY; d.lt = e.timeStamp; d.dy = dy;
      d.sh.style.transform = 'translateY(' + dy + 'px)';
      modal.style.setProperty('--sheet-dim', String(Math.max(.25, 1 - Math.max(0, dy) / (d.h * 1.2))));
    });
    function end(e) {
      if (!d || (e && e.pointerId !== d.id)) return;
      var s = d; d = null; try { s.g.releasePointerCapture(s.id); } catch (x) {}
      var close = s.dy > Math.min(130, s.h * .3) || (s.v > .55 && s.dy > 28);
      if (close) {
        s.sh.style.transition = 'transform .26s cubic-bezier(.4,0,.9,.6)'; s.sh.style.transform = 'translateY(' + (s.h + 40) + 'px)'; modal.classList.add('dragout');
        setTimeout(function () { try { closeModal(); } catch (x) {} var n = 0, w = setInterval(function () { if (modal.hidden || ++n > 25) { clearInterval(w); modal.classList.remove('dragout'); modal.style.removeProperty('--sheet-dim'); } }, 40); }, 250);
      } else {
        s.sh.style.transition = 'transform .38s cubic-bezier(.2,1.25,.35,1)'; s.sh.style.transform = 'translateY(0)'; modal.style.removeProperty('--sheet-dim');
        setTimeout(function () { s.sh.style.transition = ''; s.sh.style.transform = ''; s.sh.style.animation = ''; }, 400);
      }
    }
    modal.addEventListener('pointerup', end); modal.addEventListener('pointercancel', end);
  }
})();
