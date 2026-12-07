/* DuitKu v13 — lima fitur tambahan:
   1) Pencarian cepat (Ctrl/Cmd+K), 2) Kalkulator di kolom nominal, 3) Transaksi favorit,
   4) Bagi tagihan (patungan), 5) Tantangan hemat.  Semua berjalan di perangkat dan ikut tersinkron lewat kunci data favs & chall. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var E = function (x) { return esc(String(x == null ? '' : x)); };
  var SV = function (p, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16.2 16.2 20 20"/>',
    calc: '<rect x="4.5" y="3" width="15" height="18" rx="3"/><path d="M8 7.5h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    split: '<path d="M4 6h16M4 12h10M4 18h6"/><circle cx="18" cy="16.5" r="3"/><path d="M18 13.5v-1"/>',
    star: '<path d="M12 3.4l2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.6 6.9 19.4l1-5.8L3.7 9.5l5.8-.8z"/>',
    flame: '<path d="M12 3c.5 3-1.5 4.5-3 6.5S7 13.5 8 16a4.5 4.5 0 0 0 8.5-1.5c0-2-1-3.2-2-4.5-.5 1-1.2 1.5-2 1.5 1-2 .8-5.500-.5-8.500z"/>',
    tools: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17l3 3 5.300-5.300a4 4 0 0 0 5.200-5.200l-2.500 2.500-2.500-.5-.5-2.500z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>'
  };
  try { IC.tools = ICO.tools; } catch (e) {}

  /* ---------- utilitas ---------- */
  function setVal(f, name, v) {
    var el = f && f.elements[name]; if (!el || v === '' || v == null) return;
    if (el.tagName === 'SELECT' && ![].some.call(el.options, function (o) { return o.value === String(v); })) return;
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    var t = el.closest('label') || el; t.classList.remove('rc-fill'); void t.offsetWidth; t.classList.add('rc-fill'); setTimeout(function () { t.classList.remove('rc-fill'); }, 1600);
  }
  function fillTx(o) {
    var f = $('#mf'); if (!f) return;
    if (o.amount) setVal(f, 'amount', Number(o.amount).toLocaleString('id-ID'));
    setVal(f, 'name', o.name); setVal(f, 'cat', o.cat); setVal(f, 'wallet', o.wallet); setVal(f, 'memo', o.memo);
  }
  function openTx(type, o) { setTimeout(function () { txModal(null, type); setTimeout(function () { fillTx(o || {}); }, 120); }, 280); }
  function dayList(start, n) { var a = [], p = start.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]); for (var i = 0; i < n; i++) { var x = new Date(d); x.setDate(d.getDate() + i); a.push(x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate())); } return a; }

  /* ---------- 1. pencarian cepat ---------- */
  var qs = null, qsIdx = 0, qsItems = [];
  function actions() {
    var a = [];
    PAGES.forEach(function (p) { a.push({ g: 'Halaman', t: navLabel(p[0]), s: '', ic: 'search', run: function () { go(p[0]); } }); });
    a.push({ g: 'Aksi', t: 'Tambah pengeluaran', s: 'Catat belanja', ic: 'plus', run: function () { openTx('out'); } });
    a.push({ g: 'Aksi', t: 'Tambah pemasukan', s: 'Catat uang masuk', ic: 'plus', run: function () { openTx('in'); } });
    a.push({ g: 'Aksi', t: 'Bagi tagihan', s: 'Hitung patungan', ic: 'split', run: function () { setTimeout(splitModal, 260); } });
    a.push({ g: 'Aksi', t: 'Kalkulator', s: 'Hitung cepat', ic: 'calc', run: function () { setTimeout(function () { openCalc(null); }, 200); } });
    a.push({ g: 'Aksi', t: 'Mulai tantangan hemat', s: 'Bangun kebiasaan baik', ic: 'flame', run: function () { setTimeout(challModal, 260); } });
    a.push({ g: 'Aksi', t: 'Ekspor backup JSON', s: 'Simpan cadangan data', ic: 'plus', run: function () { exportJson(); } });
    return a;
  }
  function qsRun(q) {
    q = q.trim().toLowerCase(); var res = [];
    actions().forEach(function (a) { if (!q || (a.t + ' ' + a.s).toLowerCase().indexOf(q) > -1) res.push(a); });
    if (q) {
      var n = Number(q.replace(/\D/g, ''));
      D.tx.slice().sort(function (a, b) { return (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')); }).filter(function (t) {
        return (t.name + ' ' + (t.memo || '') + ' ' + (t.cat || '')).toLowerCase().indexOf(q) > -1 || (n > 99 && t.amount === n);
      }).slice(0, 8).forEach(function (t) {
        res.push({ g: 'Transaksi', t: t.name || t.cat || (t.type === 'tf' ? 'Transfer' : 'Transaksi'), s: t.date + ' · ' + (t.cat || (t.type === 'tf' ? 'Transfer' : '')), amt: (t.type === 'in' ? '+' : t.type === 'out' ? '−' : '') + fmt(t.amount, (wal(t.wallet) || {}).currency || P.currency), kind: t.type, ic: 'search', run: function () { setTimeout(function () { txModal(t); }, 260); } });
      });
    }
    return res.slice(0, 40);
  }
  function qsDraw() {
    var box = $('#qs-list'); if (!box) return;
    var q = $('#qs-in').value; qsItems = qsRun(q); if (qsIdx >= qsItems.length) qsIdx = 0;
    if (!qsItems.length) { box.innerHTML = '<div class="qs-empty">Tidak ada hasil untuk “' + E(q) + '”.</div>'; return; }
    var last = '', h = '';
    qsItems.forEach(function (a, i) {
      if (a.g !== last) { h += '<div class="qs-g">' + E(a.g) + '</div>'; last = a.g; }
      h += '<button type="button" class="qs-r' + (i === qsIdx ? ' on' : '') + '" data-i="' + i + '"><span class="qs-i">' + SV(ICO[a.ic] || ICO.search, 18) + '</span><span class="qs-t"><b>' + E(a.t) + '</b>' + (a.s ? '<small>' + E(a.s) + '</small>' : '') + '</span>' + (a.amt ? '<em class="' + (a.kind || '') + '">' + E(a.amt) + '</em>' : '') + '</button>';
    });
    box.innerHTML = h; var on = $('.qs-r.on', box); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  function qsClose() { if (!qs) return; var o = qs; qs = null; o.classList.add('out'); setTimeout(function () { o.remove(); }, 200); }
  function qsOpen() {
    if (qs || !$('#app') || $('#app').hidden || $('#lock')) return;
    try { if (!$('#modal').hidden) closeModal(); } catch (e) {}
    qs = document.createElement('div'); qs.id = 'qs';
    qs.innerHTML = '<div class="qs-card" role="dialog" aria-modal="true" aria-label="Pencarian cepat"><div class="qs-bar"><span class="qs-mag">' + SV(ICO.search, 18) + '</span><input id="qs-in" type="search" placeholder="Cari halaman, aksi, atau transaksi" autocomplete="off" spellcheck="false"><button type="button" class="qs-x" aria-label="Tutup">Batal</button></div><div id="qs-list" class="qs-list"></div></div>';
    document.body.appendChild(qs); qsIdx = 0; qsDraw();
    qs.addEventListener('pointerdown', function (e) { if (e.target === qs) qsClose(); });
    $('.qs-x', qs).onclick = qsClose;
    var inp = $('#qs-in'); inp.focus(); inp.addEventListener('input', function () { qsIdx = 0; qsDraw(); });
    $('#qs-list').addEventListener('click', function (e) { var b = e.target.closest('.qs-r'); if (b) pick(+b.dataset.i); });
  }
  function pick(i) { var a = qsItems[i]; if (!a) return; qsClose(); setTimeout(a.run, 60); }
  document.addEventListener('keydown', function (e) {
    var inField = e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.id !== 'qs-in';
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); qs ? qsClose() : qsOpen(); return; }
    if (!qs && e.key === '/' && !inField && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target && e.target.isContentEditable)) { e.preventDefault(); qsOpen(); return; }
    if (!qs) return;
    if (e.key === 'Escape') { e.preventDefault(); qsClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); qsIdx = Math.min(qsItems.length - 1, qsIdx + 1); qsDraw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); qsIdx = Math.max(0, qsIdx - 1); qsDraw(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(qsIdx); }
  }, true);

  /* ---------- 2. kalkulator ---------- */
  function evalExpr(src) {
    var s = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, ''), i = 0;
    if (!/^[0-9+\-*/().%]*$/.test(s) || !s) return NaN;
    function peek() { return s[i]; }
    function num() { var st = i; while (i < s.length && /[0-9.]/.test(s[i])) i++; if (st === i) throw 0; var v = parseFloat(s.slice(st, i)); if (isNaN(v)) throw 0; while (s[i] === '%') { v /= 100; i++; } return v; }
    function fac() { if (peek() === '-') { i++; return -fac(); } if (peek() === '+') { i++; return fac(); } if (peek() === '(') { i++; var v = expr(); if (peek() !== ')') throw 0; i++; while (s[i] === '%') { v /= 100; i++; } return v; } return num(); }
    function term() { var v = fac(); while (peek() === '*' || peek() === '/') { var o = s[i++], r = fac(); v = o === '*' ? v * r : v / r; } return v; }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = s[i++], r = term(); v = o === '+' ? v + r : v - r; } return v; }
    try { var out = expr(); if (i !== s.length || !isFinite(out)) return NaN; return out; } catch (e) { return NaN; }
  }
  var calcEl = null, calcTarget = null, calcExpr = '';
  function calcDraw() {
    if (!calcEl) return; var r = evalExpr(calcExpr);
    $('.cl-ex', calcEl).textContent = calcExpr || '0';
    var res = $('.cl-rs', calcEl), ok = !isNaN(r);
    res.textContent = ok && /[+\-×÷%]/.test(calcExpr.replace(/^-/, '')) ? '= ' + (Math.round(r * 100) / 100).toLocaleString('id-ID') : ' ';
    var use = $('.cl-use', calcEl); use.disabled = !(ok && Math.round(r) > 0); use.textContent = calcTarget ? 'Pakai ' + (ok && r > 0 ? Math.round(r).toLocaleString('id-ID') : '') : 'Tutup';
    if (!calcTarget) use.disabled = false;
  }
  function calcKey(k) {
    if (k === 'AC') calcExpr = ''; else if (k === '⌫') calcExpr = calcExpr.slice(0, -1);
    else if (k === '=') { var r = evalExpr(calcExpr); if (!isNaN(r)) calcExpr = String(Math.round(r * 100) / 100).replace('.', ','); }
    else {
      var op = /[+\-×÷]/.test(k); if (op && /[+\-×÷]$/.test(calcExpr)) calcExpr = calcExpr.slice(0, -1);
      if (op && !calcExpr && k !== '−') return; calcExpr += k;
    }
    calcDraw();
  }
  function calcClose() { if (!calcEl) return; var o = calcEl; calcEl = null; o.classList.add('out'); setTimeout(function () { o.remove(); }, 220); document.removeEventListener('keydown', calcKbd, true); }
  function calcKbd(e) {
    if (!calcEl) return; var k = e.key, m = { '*': '×', '/': '÷', '-': '−', 'x': '×', 'X': '×' };
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); calcClose(); }
    else if (k === 'Enter') { e.preventDefault(); e.stopPropagation(); if (/[+\-×÷%()]/.test(calcExpr.replace(/^-/, ''))) calcKey('='); else $('.cl-use', calcEl).click(); }
    else if (k === 'Backspace') { e.preventDefault(); calcKey('⌫'); }
    else if (/^[0-9.,+%()]$/.test(k) || m[k]) { e.preventDefault(); e.stopPropagation(); calcKey(m[k] || (k === ',' ? '.' : k)); }
  }
  function openCalc(target) {
    if (calcEl) calcClose();
    calcTarget = target; calcExpr = target && num(target.value) ? String(num(target.value)) : '';
    calcEl = document.createElement('div'); calcEl.id = 'calc';
    var keys = ['AC', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '%', '⌫'];
    calcEl.innerHTML = '<div class="cl-card" role="dialog" aria-modal="true" aria-label="Kalkulator"><div class="cl-top"><b>Kalkulator</b><button type="button" class="cl-x" aria-label="Tutup">✕</button></div><div class="cl-disp"><div class="cl-ex">0</div><div class="cl-rs"> </div></div><div class="cl-pad">' +
      keys.map(function (k) { return '<button type="button" class="cl-k' + (/[÷×−+]/.test(k) ? ' op' : k === 'AC' || k === '⌫' ? ' fn' : '') + '" data-k="' + k + '">' + k + '</button>'; }).join('') +
      '</div><div class="cl-act"><button type="button" class="cl-eq" data-k="=">=</button><button type="button" class="cl-use">Pakai</button></div></div>';
    document.body.appendChild(calcEl);
    calcEl.addEventListener('pointerdown', function (e) { if (e.target === calcEl) calcClose(); });
    $('.cl-x', calcEl).onclick = calcClose;
    calcEl.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) calcKey(b.dataset.k); });
    $('.cl-use', calcEl).onclick = function () {
      if (!calcTarget) return calcClose();
      var r = evalExpr(calcExpr); if (isNaN(r) || Math.round(r) <= 0) return;
      calcTarget.value = Math.round(r).toLocaleString('id-ID'); calcTarget.dispatchEvent(new Event('input', { bubbles: true })); calcTarget.dispatchEvent(new Event('change', { bubbles: true }));
      var l = calcTarget.closest('label'); if (l) { l.classList.add('rc-fill'); setTimeout(function () { l.classList.remove('rc-fill'); }, 1600); } calcClose();
    };
    document.addEventListener('keydown', calcKbd, true); calcDraw();
  }
  function decorateCalc() {
    $$('#modal .money-input').forEach(function (w) {
      if (w.querySelector('.calc-btn')) return; var inp = w.querySelector('input.amt'); if (!inp) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'calc-btn'; b.setAttribute('aria-label', 'Buka kalkulator'); b.innerHTML = SV(ICO.calc, 18);
      b.onclick = function () { openCalc(inp); }; w.appendChild(b);
    });
  }

  /* ---------- 3. favorit ---------- */
  function favRow(f, type) {
    var row = f.querySelector('.fav-row'); if (!row) { row = document.createElement('div'); row.className = 'fav-row'; var anchor = f.querySelector('.rc-box') || f.querySelector('.tabs'); anchor.after(row); }
    var list = (D.favs || []).filter(function (x) { return x.type !== 'tf'; });
    row.innerHTML = list.map(function (x) { return '<button type="button" class="fav" data-t="' + x.type + '" data-id="' + x.id + '">' + SV(ICO.star, 14) + '<span>' + E(x.name) + '</span><small>' + E(fmt(x.amount, P.currency)) + '</small></button>'; }).join('');
    row.hidden = !list.length;
  }
  function favKey(type, name) { return type + '|' + String(name || '').trim().toLowerCase(); }
  function favFrom(f) {
    var type = f.dataset.type || 'out', amount = num(f.elements.amount.value), name = (f.elements.name.value || '').trim();
    if (type === 'tf' || !amount || !name) return null;
    return { id: uid(), type: type, name: name, amount: amount, cat: f.elements.cat ? f.elements.cat.value : '', wallet: f.elements.wallet.value, memo: (f.elements.memo.value || '').trim() };
  }
  function starState(f, on) { var b = f.querySelector('.fav-star'); if (!b) return; f.dataset.favOn = on ? '1' : '0'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', !!on); b.title = on ? 'Favorit: akan disimpan' : 'Tandai sebagai favorit'; }
  function attachFav() {
    var f = $('#mf'); if (!f || f.dataset.fav || !f.querySelector('.tabs')) return; f.dataset.fav = '1';
    favRow(f);
    var nl = f.elements.name && f.elements.name.closest('label');
    if (nl) {
      nl.classList.add('has-star');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fav-star'; b.setAttribute('aria-label', 'Tandai sebagai favorit'); b.innerHTML = SV(ICO.star, 20); nl.appendChild(b);
      var existed = (D.favs || []).some(function (x) { return favKey(x.type, x.name) === favKey(f.dataset.type || 'out', f.elements.name.value); });
      starState(f, existed && !!f.elements.name.value);
    }
    f.addEventListener('click', function (e) {
      var fb = e.target.closest('.fav'); if (fb) { var x = D.favs.filter(function (y) { return y.id === fb.dataset.id; })[0]; if (x) { fillTx(x); starState(f, true); } return; }
      var st = e.target.closest('.fav-star'); if (st) { var on = f.dataset.favOn !== '1'; starState(f, on); st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
    });
  }
  /* favorit disimpan/dihapus ketika transaksi berhasil disimpan */
  try {
    var _st = saveTx;
    saveTx = function (f) {
      var on = f && f.dataset && f.dataset.favOn, o = null, k = null;
      try { if (on === '1') o = favFrom(f); if (on) k = favKey(f.dataset.type || 'out', f.elements.name.value); } catch (e) {}
      var r = _st.apply(this, arguments);
      try {
        if (r === true && k) {
          D.favs = (D.favs || []).filter(function (x) { return favKey(x.type, x.name) !== k; });
          if (o) { D.favs.unshift(o); D.favs = D.favs.slice(0, 12); }
          save('favs');
        }
      } catch (e) { console.error(e); }
      return r;
    };
  } catch (e) {}
  try { var _tx = txModal; txModal = function () { var r = _tx.apply(this, arguments); try { attachFav(); decorateCalc(); } catch (e) { console.error(e); } return r; }; } catch (e) {}

  /* ---------- 4. bagi tagihan ---------- */
  function splitModal() {
    openModal('Bagi tagihan',
      '<div class="sp-wrap"><label>Total tagihan<input class="amt" name="total" inputmode="numeric" placeholder="0"></label>' +
      '<div class="sp-n"><span>Jumlah orang</span><div class="sp-step"><button type="button" data-d="-1" aria-label="Kurangi">−</button><input name="n" inputmode="numeric" value="2" aria-label="Jumlah orang"><button type="button" data-d="1" aria-label="Tambah">+</button></div></div>' +
      '<div class="sp-two"><label>Pajak (%)<input name="tax" inputmode="decimal" value="10"></label><label>Service (%)<input name="svc" inputmode="decimal" value="0"></label></div>' +
      '<label>Tip (opsional)<input class="amt" name="tip" inputmode="numeric" placeholder="0"></label>' +
      '<label class="sp-rd"><input type="checkbox" name="rd" checked><span>Bulatkan ke atas Rp100 per orang</span></label>' +
      '<div class="sp-res" aria-live="polite"><small>Setiap orang membayar</small><b id="sp-per">Rp0</b><div id="sp-rows"></div></div>' +
      '<div class="sp-act"><button type="button" class="btn ghost" id="sp-copy">Salin ringkasan</button><button type="button" class="btn" id="sp-rec">Catat bagianku</button></div></div>', null);
    var f = $('#mf'); decorateCalc();
    var calcR = function () {
      var total = num(f.elements.total.value), n = Math.max(1, Math.min(99, parseInt(f.elements.n.value, 10) || 1)), tax = parseFloat(String(f.elements.tax.value).replace(',', '.')) || 0, svc = parseFloat(String(f.elements.svc.value).replace(',', '.')) || 0, tip = num(f.elements.tip.value);
      var ts = Math.round(total * svc / 100), tt = Math.round((total + ts) * tax / 100), grand = total + ts + tt + tip, per = grand / n; if (f.elements.rd.checked) per = Math.ceil(per / 100) * 100; else per = Math.ceil(per);
      var out = { total: total, n: n, ts: ts, tt: tt, tip: tip, grand: grand, per: per, over: per * n - grand };
      $('#sp-per').textContent = fmt(per, P.currency);
      $('#sp-rows').innerHTML = [['Tagihan', total], ['Service ' + svc + '%', ts], ['Pajak ' + tax + '%', tt], ['Tip', tip], ['Total', grand]].filter(function (r) { return r[1] || r[0] === 'Total'; }).map(function (r) { return '<div><span>' + E(r[0]) + '</span><span>' + E(fmt(r[1], P.currency)) + '</span></div>'; }).join('');
      return out;
    };
    f.addEventListener('input', calcR); f.addEventListener('change', calcR);
    f.addEventListener('click', function (e) {
      var d = e.target.closest('[data-d]'); if (d) { f.elements.n.value = Math.max(1, Math.min(99, (parseInt(f.elements.n.value, 10) || 1) + (+d.dataset.d))); calcR(); return; }
      if (e.target.closest('#sp-copy')) {
        var r = calcR(); if (!r.total) return toast('Isi total tagihan dulu.', 'err');
        var t = 'Patungan ' + r.n + ' orang\nTagihan ' + fmt(r.total, P.currency) + (r.ts ? '\nService ' + fmt(r.ts, P.currency) : '') + (r.tt ? '\nPajak ' + fmt(r.tt, P.currency) : '') + (r.tip ? '\nTip ' + fmt(r.tip, P.currency) : '') + '\nTotal ' + fmt(r.grand, P.currency) + '\nPer orang ' + fmt(r.per, P.currency) + '\n— dihitung dengan DuitKu';
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Ringkasan disalin.'); }, function () { toast('Tidak bisa menyalin otomatis.', 'err'); });
      }
      if (e.target.closest('#sp-rec')) {
        var r2 = calcR(); if (!r2.total) return toast('Isi total tagihan dulu.', 'err');
        closeModal(); openTx('out', { amount: r2.per, name: 'Patungan', cat: 'Makanan', memo: ('Bagi tagihan ' + r2.n + ' orang, total ' + fmt(r2.grand, P.currency)).slice(0, 120) });
      }
    });
    calcR();
  }

  /* ---------- 5. tantangan hemat ---------- */
  var KIND = { nospend: 'Tanpa jajan', limit: 'Batas harian', log: 'Rajin mencatat' };
  function evalChall(c) {
    var days = dayList(c.start, c.days), t0 = today(), st = [], streak = 0, ok = 0, fail = 0;
    days.forEach(function (d) {
      var ex = D.tx.filter(function (t) { return t.date === d && t.type === 'out'; }), any = D.tx.some(function (t) { return t.date === d; }), s;
      if (d > t0) s = 'future';
      else {
        var pass = c.kind === 'nospend' ? !ex.some(function (t) { return t.cat === c.cat; }) : c.kind === 'limit' ? ex.reduce(function (a, t) { return a + t.amount; }, 0) <= c.limit : any;
        s = pass ? 'ok' : (d === t0 && c.kind === 'log' ? 'now' : 'fail');
        if (d === t0 && pass && c.kind !== 'log') s = 'now-ok';
      }
      st.push(s); if (s === 'ok' || s === 'now-ok') ok++; if (s === 'fail') fail++;
    });
    for (var i = st.length - 1; i >= 0; i--) { if (st[i] === 'future') continue; if (st[i] === 'ok' || st[i] === 'now-ok') streak++; else if (st[i] === 'now') continue; else break; }
    var done = days[days.length - 1] < t0, idx = Math.min(days.length, Math.max(0, days.indexOf(t0) + 1 || (t0 < c.start ? 0 : days.length)));
    return { days: days, st: st, ok: ok, fail: fail, streak: streak, done: done, idx: idx };
  }
  function challCard(c) {
    var r = evalChall(c), sub = c.kind === 'nospend' ? 'Tanpa pengeluaran ' + c.cat : c.kind === 'limit' ? 'Pengeluaran maks. ' + fmt(c.limit, P.currency) + ' per hari' : 'Catat transaksi setiap hari';
    var dots = r.st.map(function (s, i) { return '<i class="ch-d ' + s + '" title="Hari ' + (i + 1) + '"></i>'; }).join('');
    var status = r.done ? (r.fail === 0 ? 'Selesai — sempurna!' : 'Selesai — ' + r.ok + ' dari ' + c.days + ' hari berhasil') : 'Hari ke-' + r.idx + ' dari ' + c.days;
    return '<div class="ch-card' + (r.done ? ' done' : '') + '"><div class="ch-h"><span class="ch-ic">' + SV(ICO.flame, 20) + '</span><div><b>' + E(c.name || KIND[c.kind]) + '</b><small>' + E(sub) + '</small></div><button type="button" class="ch-del" data-delch="' + c.id + '" aria-label="Hapus tantangan">' + SV(ICO.trash, 17) + '</button></div><div class="ch-dots">' + dots + '</div><div class="ch-f"><span>' + E(status) + '</span><b>' + (r.streak ? '🔥 ' + r.streak + ' hari beruntun' : 'Mulai hari ini') + '</b></div></div>';
  }
  function challModal() {
    openModal('Tantangan baru',
      '<label>Jenis tantangan<select name="kind"><option value="nospend">Tanpa jajan (hindari satu kategori)</option><option value="limit">Batas pengeluaran harian</option><option value="log">Rajin mencatat setiap hari</option></select></label>' +
      '<label data-for="nospend">Kategori yang dihindari<select name="cat">' + CO.map(function (c) { return '<option>' + E(c) + '</option>'; }).join('') + '</select></label>' +
      '<label data-for="limit" hidden>Batas harian<input class="amt" name="limit" inputmode="numeric" placeholder="0"></label>' +
      '<label>Durasi<select name="days"><option value="7">7 hari</option><option value="14">14 hari</option><option value="30">30 hari</option></select></label>',
      function (f) {
        var k = f.elements.kind.value, lim = num(f.elements.limit.value);
        if (k === 'limit' && !lim) return 'Isi batas pengeluaran harian.';
        D.chall = (D.chall || []).concat([{ id: uid(), kind: k, name: KIND[k] + (k === 'nospend' ? ' ' + f.elements.cat.value : ''), cat: f.elements.cat.value, limit: lim, days: +f.elements.days.value, start: today() }]);
        if (!save('chall')) return 'Gagal menyimpan.'; return true;
      }, 'Mulai');
    var f = $('#mf'), sync = function () { var k = f.elements.kind.value; $$('[data-for]', f).forEach(function (l) { l.hidden = l.dataset.for !== k; }); };
    f.elements.kind.addEventListener('change', sync); sync(); decorateCalc();
  }

  /* ---------- halaman Alat Bantu ---------- */
  var tile = function (k, ic, t, s) { return '<button type="button" class="tl-tile" data-tool="' + k + '"><span class="tl-ic ' + k + '">' + SV(ICO[ic], 24) + '</span><b>' + t + '</b><small>' + s + '</small></button>'; };
  R.tools = function () {
    var favs = (D.favs || []).map(function (x) { return '<div class="tl-row"><span class="tl-ri">' + SV(ICO.star, 17) + '</span><div><b>' + E(x.name) + '</b><small>' + (x.type === 'in' ? 'Pemasukan' : 'Pengeluaran') + ' · ' + E(x.cat || '') + '</small></div><em>' + E(fmt(x.amount, P.currency)) + '</em><button type="button" data-delfav="' + x.id + '" aria-label="Hapus favorit">' + SV(ICO.trash, 17) + '</button></div>'; }).join('');
    var ch = (D.chall || []).map(challCard).join('');
    return '<header class="hd"><h1>Alat Bantu</h1></header>' +
      '<div class="tl-grid">' + tile('search', 'search', 'Pencarian cepat', 'Ctrl/⌘ + K') + tile('calc', 'calc', 'Kalkulator', 'Hitung cepat') + tile('split', 'split', 'Bagi tagihan', 'Patungan adil') + '</div>' +
      '<div class="card"><div class="row sp"><h2>Tantangan hemat</h2><button type="button" class="btn sm" data-tool="chall">+ Tantangan</button></div>' + (ch || '<p class="tl-empty">Pilih satu tantangan untuk membangun kebiasaan baik: tanpa jajan, batas harian, atau rajin mencatat. Kemajuan dihitung otomatis dari transaksimu.</p>') + '</div>' +
      '<div class="card"><h2>Transaksi favorit</h2>' + (favs ? '<div class="tl-list">' + favs + '</div>' : '<p class="tl-empty">Belum ada favorit. Saat menambah transaksi, ketuk “Simpan sebagai favorit” agar lain kali cukup satu ketukan.</p>') + '</div>';
  };
  try { PAGES.splice(PAGES.length - 1, 0, ['tools', 'Alat Bantu']); NAV_GROUPS[2].push('tools'); } catch (e) { console.error(e); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tool]'); if (t) { var k = t.dataset.tool; if (k === 'search') qsOpen(); else if (k === 'calc') openCalc(null); else if (k === 'split') splitModal(); else if (k === 'chall') challModal(); return; }
    var df = e.target.closest && e.target.closest('[data-delfav]'); if (df) { D.favs = D.favs.filter(function (x) { return x.id !== df.dataset.delfav; }); save('favs'); render(); return; }
    var dc = e.target.closest && e.target.closest('[data-delch]'); if (dc && confirm('Hapus tantangan ini?')) { D.chall = D.chall.filter(function (x) { return x.id !== dc.dataset.delch; }); save('chall'); render(); }
    var sb = e.target.closest && e.target.closest('.qs-btn'); if (sb) qsOpen();
  });

  /* tombol cari di menu samping & lembar Menu */
  var _render = render;
  render = function () {
    var out = _render.apply(this, arguments);
    try {
      var side = $('#side'); if (side && !$('.qs-btn', side)) { var nav = $('.nav', side), b = document.createElement('button'); b.type = 'button'; b.className = 'qs-btn'; b.innerHTML = SV(ICO.search, 16) + '<span>Cari</span><kbd>⌘K</kbd>'; if (nav) nav.before(b); }
      document.querySelectorAll('#side .nav [data-go]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-go') === page); });
    } catch (e) {}
    return out;
  };
  var modal = $('#modal');
  if (modal) new MutationObserver(function () {
    var ms = $('.msheet', modal); if (ms && !$('.qs-btn', ms)) { var b = document.createElement('button'); b.type = 'button'; b.className = 'qs-btn'; b.innerHTML = SV(ICO.search, 17) + '<span>Cari halaman, aksi, transaksi</span>'; b.onclick = function () { closeModal(); setTimeout(qsOpen, 280); }; ms.prepend(b); }
    decorateCalc();
  }).observe(modal, { childList: true });
  window.DKTools = { evalExpr: evalExpr, evalChall: evalChall };
})();
