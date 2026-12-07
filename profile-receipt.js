/* DuitKu v15 — penampil foto struk, halaman Profil (nama, jenis kelamin, usia, pekerjaan, agama), dan alat bantu ke-9: Diskon & Harga satuan. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var E = function (x) { return esc(String(x == null ? '' : x)); };
  var SV = function (p, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };

  /* ---------- penampil foto ---------- */
  var vw = null;
  function closeViewer() { if (!vw) return; var o = vw; vw = null; o.classList.add('out'); setTimeout(function () { o.remove(); }, 220); document.removeEventListener('keydown', vKey, true); }
  function vKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeViewer(); } }
  function openViewer(src) {
    if (vw) closeViewer();
    vw = document.createElement('div'); vw.id = 'imgv'; vw.setAttribute('role', 'dialog'); vw.setAttribute('aria-modal', 'true'); vw.setAttribute('aria-label', 'Foto struk');
    vw.innerHTML = '<button type="button" class="iv-x" aria-label="Tutup foto">' + SV('<path d="M6 6l12 12M18 6 6 18"/>', 20) + '</button><div class="iv-stage"><img alt="Foto struk" draggable="false"></div><div class="iv-hint">Ketuk foto untuk memperbesar</div>';
    $('img', vw).src = src; document.body.appendChild(vw);
    var img = $('img', vw), zoom = 1, ox = 0, oy = 0, drag = null, moved = false;
    function paint() { img.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + zoom + ')'; vw.classList.toggle('zoomed', zoom > 1); }
    $('.iv-x', vw).onclick = closeViewer;
    vw.addEventListener('click', function (e) { if (e.target === vw || e.target.classList.contains('iv-stage')) closeViewer(); });
    img.addEventListener('pointerdown', function (e) { drag = { x: e.clientX - ox, y: e.clientY - oy, sx: e.clientX, sy: e.clientY }; moved = false; img.setPointerCapture(e.pointerId); });
    img.addEventListener('pointermove', function (e) { if (!drag) return; if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) moved = true; if (zoom > 1) { ox = e.clientX - drag.x; oy = e.clientY - drag.y; paint(); } });
    img.addEventListener('pointerup', function () { if (!moved) { zoom = zoom > 1 ? 1 : 2.4; if (zoom === 1) { ox = 0; oy = 0; } paint(); } drag = null; });
    vw.addEventListener('wheel', function (e) { e.preventDefault(); zoom = Math.max(1, Math.min(5, zoom * (e.deltaY < 0 ? 1.15 : .87))); if (zoom === 1) { ox = 0; oy = 0; } paint(); }, { passive: false });
    document.addEventListener('keydown', vKey, true);
  }
  document.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('img.ip'); if (!im || im.closest('#imgv')) return;
    e.preventDefault(); e.stopPropagation(); openViewer(im.currentSrc || im.src);
  }, true);

  /* ---------- halaman Profil ---------- */
  var GEN = { male: 'Laki-laki', female: 'Perempuan' };
  function relLabel(k) { try { var r = RELIGIONS.filter(function (x) { return x[0] === k; })[0]; return r ? r[1] : k; } catch (e) { return k; } }
  function profileView() {
    var av = P.avatar && String(P.avatar).indexOf('data:image/') === 0 ? '<img src="' + E(P.avatar) + '" alt="">' : (typeof avIc === 'function' ? avIc(P.avatar || 'user') : '');
    var rows = [['Nama', P.name], ['Jenis kelamin', GEN[P.gender] || '-'], ['Usia', P.age ? P.age + ' tahun' : '-'], ['Pekerjaan', P.job || '-'], ['Agama', P.religion && P.religion !== 'secret' ? relLabel(P.religion) : 'Tidak ingin menyebutkan'], ['Mata uang', P.currency || '-']];
    openModal('Profil', '<div class="pf-head"><span class="pf-av">' + av + '</span><b>' + E(P.name) + '</b><small>' + E(P.job || '') + '</small></div>' +
      '<div class="pf-list">' + rows.map(function (r) { return '<div><span>' + E(r[0]) + '</span><b>' + E(r[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="mb"><button type="button" class="btn ghost" data-act="closemodal">Tutup</button><button type="button" class="btn" id="pf-edit">Edit profil</button></div>', null);
    var b = $('#pf-edit'); if (b) b.onclick = function () { closeModal(); setTimeout(profileModal, 280); };
    var c = $('#modal [data-act=closemodal]'); if (c) c.onclick = closeModal;
  }
  window.DKProfileView = profileView;
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest || !t.closest('#modal .more-me, #side .me, [data-profile], .mobile-me')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var m = $('#modal'); if (m && !m.hidden && m.querySelector('.msheet')) { closeModal(); setTimeout(profileView, 280); } else profileView();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target; if (!t.matches || !t.matches('.mobile-me[role=button]')) return;
    e.preventDefault(); profileView();
  });

  /* ---------- alat bantu ke-9: Diskon & harga satuan ---------- */
  var money = function (n) { return fmt(Math.round(n), P.currency); };
  var pct = function (x) { return parseFloat(String(x).replace(',', '.')) || 0; };
  function dealModal() {
    var unit = '<select name="%u"><option value="g">gram</option><option value="kg">kg</option><option value="ml">ml</option><option value="l">liter</option><option value="pcs">pcs</option></select>';
    openModal('Diskon & harga satuan',
      '<div class="sp-wrap"><div class="seg" role="tablist"><label><input type="radio" name="mode" value="disc" checked><span>Hitung diskon</span></label><label><input type="radio" name="mode" value="cmp"><span>Bandingkan harga</span></label></div>' +
      '<div id="dl-a">' +
      '<label>Harga awal<input class="amt" name="price" inputmode="numeric" placeholder="0"></label>' +
      '<div class="sp-two"><label>Diskon (%)<input name="d1" inputmode="decimal" placeholder="0"></label><label>Diskon ke-2 (%)<input name="d2" inputmode="decimal" placeholder="0"></label></div>' +
      '<label>Potongan voucher<input class="amt" name="cut" inputmode="numeric" placeholder="0"></label>' +
      '<label class="sp-rd"><input type="checkbox" name="ppn"><span>Tambah PPN 11%</span></label></div>' +
      '<div id="dl-b" hidden>' +
      '<div class="dl-prod"><b>Produk A</b><div class="sp-two"><label>Harga<input class="amt" name="pa" inputmode="numeric" placeholder="0"></label><label>Isi<input name="qa" inputmode="decimal" placeholder="0"></label></div><label>Satuan' + unit.replace('%u', 'ua') + '</label></div>' +
      '<div class="dl-prod"><b>Produk B</b><div class="sp-two"><label>Harga<input class="amt" name="pb" inputmode="numeric" placeholder="0"></label><label>Isi<input name="qb" inputmode="decimal" placeholder="0"></label></div><label>Satuan' + unit.replace('%u', 'ub') + '</label></div></div>' +
      '<div class="st-box" id="dl-out" aria-live="polite"></div></div>', null);
    var f = $('#mf'); if (typeof decorateCalc === 'function') try { decorateCalc(); } catch (e) {}
    var base = function (q, u) { return u === 'kg' || u === 'l' ? q * 1000 : q; };
    var row = function (l, v, c) { return '<div class="st-row' + (c ? ' ' + c : '') + '"><span>' + E(l) + '</span><b>' + E(v) + '</b></div>'; };
    function run() {
      var mode = f.querySelector('[name=mode]:checked').value; $('#dl-a').hidden = mode !== 'disc'; $('#dl-b').hidden = mode !== 'cmp';
      var out = $('#dl-out');
      if (mode === 'disc') {
        var p = num(f.elements.price.value), d1 = Math.min(100, pct(f.elements.d1.value)), d2 = Math.min(100, pct(f.elements.d2.value)), cut = num(f.elements.cut.value);
        var a1 = p * (1 - d1 / 100), a2 = a1 * (1 - d2 / 100), a3 = Math.max(0, a2 - cut), fin = f.elements.ppn.checked ? a3 * 1.11 : a3, save = p - a3;
        out.innerHTML = '<div class="st-big"><small>Harga akhir</small><b>' + E(money(fin)) + '</b></div>' + row('Harga awal', money(p)) + row('Hemat', money(save) + (p ? ' (' + (save / p * 100).toFixed(1).replace('.', ',') + '%)' : ''), save > 0 ? 'good' : '') + (f.elements.ppn.checked ? row('PPN 11%', money(fin - a3)) : '') +
          '<p class="st-hint">Diskon bertingkat dihitung berurutan, bukan dijumlahkan: 20% lalu 10% setara 28%, bukan 30%.</p>';
      } else {
        var pa = num(f.elements.pa.value), pb = num(f.elements.pb.value), qa = base(pct(f.elements.qa.value), f.elements.ua.value), qb = base(pct(f.elements.qb.value), f.elements.ub.value);
        var gu = function (u) { return u === 'g' || u === 'kg' ? ['100 g', 100] : u === 'ml' || u === 'l' ? ['100 ml', 100] : ['1 pcs', 1]; };
        var ga = gu(f.elements.ua.value), gb = gu(f.elements.ub.value), same = ga[0] === gb[0];
        if (!pa || !pb || !qa || !qb) { out.innerHTML = '<p class="st-hint">Isi harga dan jumlah isi kedua produk.</p>'; return; }
        if (!same) { out.innerHTML = '<p class="st-hint err">Satuan berbeda (berat/volume/pcs). Samakan jenis satuannya.</p>'; return; }
        var ua = pa / qa * ga[1], ub = pb / qb * gb[1], win = ua === ub ? '' : ua < ub ? 'A' : 'B', diff = Math.abs(ua - ub) / Math.max(ua, ub) * 100;
        out.innerHTML = '<div class="st-big"><small>Lebih hemat</small><b>' + (win ? 'Produk ' + win : 'Sama saja') + '</b></div>' + row('Produk A per ' + ga[0], money(ua), win === 'A' ? 'good' : '') + row('Produk B per ' + gb[0], money(ub), win === 'B' ? 'good' : '') + (win ? row('Selisih', diff.toFixed(1).replace('.', ',') + '% lebih murah') : '') +
          '<p class="st-hint">Yang dibandingkan adalah harga per satuan, bukan harga di label. Kemasan besar tidak selalu lebih murah.</p>';
      }
    }
    f.addEventListener('input', run); f.addEventListener('change', run); run();
  }
  var tile9 = '<button type="button" class="tl-tile" data-tool="deal"><span class="tl-ic deal"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.500V5a1 1 0 0 1 1-1h7.500L20 11.500 12.500 19z"/><circle cx="8.500" cy="8.500" r="1.200"/><path d="m12 9-4 4"/></svg></span><b>Diskon &amp; harga satuan</b><small>Mana yang lebih hemat</small></button>';
  if (typeof R !== 'undefined' && R.tools) {
    var _t = R.tools;
    R.tools = function () {
      var h = _t().replace('</div><div class="tl-grid">', ''), i = h.indexOf('</div><div class="card">');
      return i < 0 ? h : h.slice(0, i) + tile9 + h.slice(i);
    };
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-tool="deal"]'); if (t) dealModal(); });
})();
