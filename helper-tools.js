/* DuitKu v14 — lima alat bantu baru di halaman Alat Bantu:
   1) Uang Harian Aman, 2) Dana Darurat, 3) Simulator Cicilan, 4) Simulator Menabung, 5) Tunda Beli (daftar keinginan dengan masa tunggu).
   Semua dihitung di perangkat dari data transaksi/dompetmu; daftar Tunda Beli tersinkron lewat kunci data wish. */
(function () {
  'use strict';
  if (typeof R === 'undefined' || !R.tools) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var E = function (x) { return esc(String(x == null ? '' : x)); };
  var SV = function (p, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    safe: '<path d="M12 3 5 6v5.5c0 4.200 2.900 7.300 7 9 4.100-1.700 7-4.800 7-9V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>',
    emerg: '<path d="M12 3c3 3.200 6 5.500 6 9.500A6 6 0 0 1 6 12.500C6 8.500 9 6.200 12 3z"/><path d="M12 10v5M9.500 12.500h5"/>',
    loan: '<rect x="3.500" y="6" width="17" height="12" rx="2.500"/><path d="M3.500 10h17M7 14.500h3"/>',
    grow: '<path d="M4 18 9.500 12.500l3.500 3.500L20 8.500"/><path d="M15 8.500h5V13.500"/>',
    wish: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.500M9 3h6"/>',
    trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>'
  };
  var C = function () { return P.currency; };
  var money = function (n) { return fmt(Math.round(n), C()); };
  var DAY = 864e5;
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function total() { try { return (totBal()[C()]) || 0; } catch (e) { return 0; } }
  function avgMonthlyOut(months) {
    var from = new Date(); from.setMonth(from.getMonth() - months); var f = ymd(from), s = 0;
    D.tx.forEach(function (t) { if (t.type === 'out' && t.date >= f) s += +t.amount || 0; });
    return s / months;
  }
  function pct(x) { return parseFloat(String(x).replace(',', '.')) || 0; }
  function modal(title, body) { openModal(title, '<div class="sp-wrap">' + body + '</div>', null); var f = $('#mf'); if (typeof decorateCalc === 'function') { try { decorateCalc(); } catch (e) {} } return f; }
  function live(f, fn) { f.addEventListener('input', fn); f.addEventListener('change', fn); fn(); }
  function stat(label, val, cls) { return '<div class="st-row' + (cls ? ' ' + cls : '') + '"><span>' + E(label) + '</span><b>' + E(val) + '</b></div>'; }
  var hint = function (t) { return '<p class="st-hint">' + E(t) + '</p>'; };

  /* ---------- 1. uang harian aman ---------- */
  function safeModal() {
    var now = new Date(), end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    var f = modal('Uang harian aman',
      '<label>Saldo yang bisa dipakai<input class="amt" name="bal" inputmode="numeric" value="' + Math.max(0, Math.round(total())).toLocaleString('id-ID') + '"></label>' +
      '<label>Sampai tanggal (gajian atau akhir bulan)<input type="date" name="until" value="' + ymd(end) + '" min="' + ymd(now) + '"></label>' +
      '<label>Sisihkan dulu (tabungan, tagihan)<input class="amt" name="res" inputmode="numeric" placeholder="0"></label>' +
      '<div class="st-box" id="sf-out" aria-live="polite"></div>');
    live(f, function () {
      var bal = num(f.elements.bal.value), res = num(f.elements.res.value), u = f.elements.until.value, days = 1;
      if (u) { var p = u.split('-').map(Number); days = Math.max(1, Math.round((new Date(p[0], p[1] - 1, p[2]) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY) + 1); }
      var free = Math.max(0, bal - res), per = free / days, avg = avgMonthlyOut(2) / 30, ratio = avg ? per / avg : 0;
      var st = !avg ? ['ok', 'Belum ada pembanding'] : ratio >= 1.1 ? ['ok', 'Aman'] : ratio >= .8 ? ['mid', 'Pas-pasan'] : ['bad', 'Ketat'];
      $('#sf-out').innerHTML = '<div class="st-big"><small>Batas belanja per hari</small><b>' + E(money(per)) + '</b></div>' +
        stat('Sisa hari', days + ' hari') + stat('Dana bebas', money(free)) + stat('Rata-rata pengeluaranmu / hari', avg ? money(avg) : 'belum ada data') +
        '<div class="st-pill ' + st[0] + '">' + st[1] + '</div>' + hint(avg ? (ratio >= 1 ? 'Batas hariannya di atas kebiasaanmu. Tetap hemat, sisanya bisa ditabung.' : 'Batas hariannya di bawah kebiasaanmu belakangan ini. Kurangi jajan atau tunda pembelian besar.') : 'Catat beberapa transaksi agar ada pembanding.');
    });
  }

  /* ---------- 2. dana darurat ---------- */
  function emergModal() {
    var avg = avgMonthlyOut(3);
    var f = modal('Dana darurat',
      '<label>Pengeluaran bulanan<input class="amt" name="mo" inputmode="numeric" value="' + Math.round(avg).toLocaleString('id-ID') + '"></label><small class="st-note">Terisi dari rata-rata 3 bulan terakhir. Boleh diubah.</small>' +
      '<div class="seg" role="group" aria-label="Target"><label><input type="radio" name="x" value="3"><span>3 bulan</span></label><label><input type="radio" name="x" value="6" checked><span>6 bulan</span></label><label><input type="radio" name="x" value="12"><span>12 bulan</span></label></div>' +
      '<label>Dana darurat yang sudah ada<input class="amt" name="have" inputmode="numeric" value="' + Math.max(0, Math.round(total())).toLocaleString('id-ID') + '"></label>' +
      '<label>Ingin tercapai dalam (bulan)<input name="when" inputmode="numeric" value="12"></label>' +
      '<div class="st-box" id="em-out" aria-live="polite"></div>');
    live(f, function () {
      var mo = num(f.elements.mo.value), x = +(f.querySelector('[name=x]:checked') || {}).value || 6, have = num(f.elements.have.value), when = Math.max(1, parseInt(f.elements.when.value, 10) || 1);
      var goal = mo * x, gap = Math.max(0, goal - have), p = goal ? Math.min(100, have / goal * 100) : 0;
      $('#em-out').innerHTML = '<div class="st-big"><small>Target dana darurat</small><b>' + E(money(goal)) + '</b></div>' +
        '<div class="st-bar" role="progressbar" aria-valuenow="' + Math.round(p) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p.toFixed(1) + '%"></i></div>' +
        stat('Terkumpul', money(have) + ' (' + Math.round(p) + '%)') + stat('Kekurangan', money(gap)) + stat('Perlu disisihkan / bulan', gap ? money(Math.ceil(gap / when / 1000) * 1000) : 'Sudah tercapai') +
        stat('Bertahan tanpa penghasilan', mo ? (have / mo).toFixed(1).replace('.', ',') + ' bulan' : '-') +
        hint('Panduan umum: 3 bulan untuk lajang berpenghasilan tetap, 6 bulan untuk berkeluarga, 12 bulan untuk penghasilan tidak tetap.');
    });
  }

  /* bunga efektif tahunan dari cicilan tetap (bisection) */
  function apr(pv, m, n) { var lo = 0, hi = 1, i; for (var k = 0; k < 60; k++) { i = (lo + hi) / 2; var pm = i ? pv * i / (1 - Math.pow(1 + i, -n)) : pv / n; if (pm > m) hi = i; else lo = i; } return i * 1200; }
  /* ---------- 3. simulator cicilan ---------- */
  function loanModal() {
    var f = modal('Simulator cicilan',
      '<label>Harga / pokok pinjaman<input class="amt" name="pv" inputmode="numeric" placeholder="0"></label>' +
      '<div class="sp-two"><label>Uang muka (%)<input name="dp" inputmode="decimal" value="0"></label><label>Bunga (% per tahun)<input name="rate" inputmode="decimal" value="12"></label></div>' +
      '<div class="sp-two"><label>Tenor (bulan)<input name="n" inputmode="numeric" value="12"></label><label>Jenis bunga<select name="kind"><option value="flat">Flat</option><option value="eff">Efektif (anuitas)</option></select></label></div>' +
      '<div class="st-box" id="ln-out" aria-live="polite"></div>');
    live(f, function () {
      var price = num(f.elements.pv.value), dp = Math.min(90, pct(f.elements.dp.value)), r = pct(f.elements.rate.value) / 100, n = Math.max(1, Math.min(600, parseInt(f.elements.n.value, 10) || 1));
      var pv = price * (1 - dp / 100), m, tot;
      if (f.elements.kind.value === 'flat') { tot = pv + pv * r * n / 12; m = tot / n; }
      else { var i = r / 12; m = i ? pv * i / (1 - Math.pow(1 + i, -n)) : pv / n; tot = m * n; }
      var intr = Math.max(0, tot - pv), dpv = price - pv;
      $('#ln-out').innerHTML = '<div class="st-big"><small>Cicilan per bulan</small><b>' + E(money(m)) + '</b></div>' +
        stat('Pokok pinjaman', money(pv)) + (dpv ? stat('Uang muka', money(dpv)) : '') + stat('Total bunga', money(intr), intr ? 'warn' : '') + stat('Total yang dibayar', money(tot + dpv)) +
        stat('Bunga efektif sebenarnya', pv && n && intr ? apr(pv, m, n).toFixed(1).replace('.', ',') + '% per tahun' : '-') +
        hint('Bunga flat terlihat kecil tetapi dihitung dari pokok awal terus-menerus, sehingga total biayanya lebih besar daripada bunga efektif dengan angka yang sama.');
    });
  }

  /* ---------- 4. simulator menabung ---------- */
  function growModal() {
    var f = modal('Simulator menabung',
      '<label>Target dana<input class="amt" name="goal" inputmode="numeric" placeholder="0"></label>' +
      '<div class="sp-two"><label>Jangka waktu (bulan)<input name="n" inputmode="numeric" value="24"></label><label>Imbal hasil (% per tahun)<input name="r" inputmode="decimal" value="4"></label></div>' +
      '<label>Sudah terkumpul<input class="amt" name="have" inputmode="numeric" placeholder="0"></label>' +
      '<div class="st-box" id="gr-out" aria-live="polite"></div>');
    live(f, function () {
      var goal = num(f.elements.goal.value), n = Math.max(1, Math.min(600, parseInt(f.elements.n.value, 10) || 1)), i = pct(f.elements.r.value) / 1200, have = num(f.elements.have.value);
      var fvHave = have * Math.pow(1 + i, n), need = Math.max(0, goal - fvHave), a = i ? (Math.pow(1 + i, n) - 1) / i : n, pm = need / a;
      var plain = Math.max(0, goal - have) / n, put = pm * n + have, gain = goal - put;
      $('#gr-out').innerHTML = '<div class="st-big"><small>Setor per bulan</small><b>' + E(money(Math.ceil(pm / 100) * 100)) + '</b></div>' +
        stat('Tanpa imbal hasil', money(Math.ceil(plain / 100) * 100) + ' / bulan') + stat('Total setoranmu', money(put)) + stat('Perkiraan keuntungan', money(Math.max(0, gain)), gain > 0 ? 'good' : '') +
        stat('Selesai pada', (function () { var d = new Date(); d.setMonth(d.getMonth() + n); return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }); })()) +
        hint('Hasil adalah perkiraan dengan bunga majemuk bulanan dan setoran di akhir bulan. Imbal hasil nyata dapat berbeda, dan investasi bisa rugi.');
    });
  }

  /* ---------- 5. tunda beli ---------- */
  var WAITS = [[1, '1 hari'], [3, '3 hari'], [7, '1 minggu'], [30, '1 bulan']];
  function wishModal() {
    var f = modal('Tunda beli',
      '<label>Barang yang diinginkan<input name="name" maxlength="50" placeholder="mis. Sepatu lari baru"></label>' +
      '<label>Perkiraan harga<input class="amt" name="price" inputmode="numeric" placeholder="0"></label>' +
      '<div class="fl">Tunggu dulu selama<div class="seg" role="group">' + WAITS.map(function (w, i) { return '<label><input type="radio" name="w" value="' + w[0] + '"' + (w[0] === 3 ? ' checked' : '') + '><span>' + w[1] + '</span></label>'; }).join('') + '</div></div>' +
      hint('Setelah masa tunggu selesai, kamu ditanya lagi: masih mau beli? Banyak keinginan hilang sendiri dan uangnya tetap aman.') +
      '<div class="sp-act"><button type="button" class="btn ghost" data-x="cancel">Batal</button><button type="button" class="btn" data-x="add">Tunda</button></div>');
    f.addEventListener('click', function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'cancel') return closeModal();
      var name = f.elements.name.value.trim(), price = num(f.elements.price.value), w = +(f.querySelector('[name=w]:checked') || {}).value || 3;
      if (!name) return toast('Isi nama barang.', 'err'); if (!price) return toast('Isi perkiraan harga.', 'err');
      D.wish = (D.wish || []).concat([{ id: uid(), name: name, price: price, start: Date.now(), days: w, state: 'wait' }]); save('wish'); closeModal(); toast('Ditunda ' + (WAITS.filter(function (x) { return x[0] === w; })[0] || [0, w + ' hari'])[1] + '. Kami ingatkan lagi.'); render();
    });
  }
  function wishCard(x) {
    var left = x.start + x.days * DAY - Date.now(), ready = left <= 0, p = Math.min(100, (Date.now() - x.start) / (x.days * DAY) * 100);
    var lt = left > DAY ? Math.ceil(left / DAY) + ' hari lagi' : left > 36e5 ? Math.ceil(left / 36e5) + ' jam lagi' : 'sebentar lagi';
    return '<div class="wh-row' + (ready ? ' ready' : '') + '"><div class="wh-t"><b>' + E(x.name) + '</b><small>' + E(money(x.price)) + ' · ' + (ready ? 'Masa tunggu selesai' : E(lt)) + '</small></div>' +
      (ready ? '<div class="wh-b"><button type="button" class="btn ghost sm" data-wish="skip" data-id="' + x.id + '">Tidak jadi</button><button type="button" class="btn sm" data-wish="buy" data-id="' + x.id + '">Masih mau</button></div>'
        : '<button type="button" class="wh-x" data-wish="skip" data-id="' + x.id + '" aria-label="Batalkan keinginan">' + SV(ICO.trash, 17) + '</button><div class="st-bar slim"><i style="width:' + p.toFixed(1) + '%"></i></div>') + '</div>';
  }
  function wishSection() {
    var w = D.wish || [], act = w.filter(function (x) { return x.state === 'wait'; }), sk = w.filter(function (x) { return x.state === 'skip'; }), saved = sk.reduce(function (s, x) { return s + x.price; }, 0);
    return '<div class="card"><div class="row sp"><h2>Tunda beli</h2><button type="button" class="btn sm" data-tool="wish">+ Tunda</button></div>' +
      (act.length ? '<div class="wh-list">' + act.map(wishCard).join('') + '</div>' : '<p class="tl-empty">Lagi tergoda beli sesuatu? Tunda dulu beberapa hari. Kalau masih mau, baru dibeli.</p>') +
      (sk.length ? '<div class="wh-sum"><span>Uang yang berhasil kamu tahan</span><b>' + E(money(saved)) + '</b><small>dari ' + sk.length + ' keinginan yang tidak jadi dibeli</small></div>' : '') + '</div>';
  }

  /* ---------- halaman & aksi ---------- */
  var tile = function (k, t, s) { return '<button type="button" class="tl-tile" data-tool="' + k + '"><span class="tl-ic ' + k + '">' + SV(ICO[k], 24) + '</span><b>' + t + '</b><small>' + s + '</small></button>'; };
  var _t = R.tools;
  R.tools = function () {
    var h = _t(), i = h.indexOf('<div class="card">');
    var grid = '<div class="tl-grid">' + tile('safe', 'Uang harian aman', 'Batas belanja per hari') + tile('emerg', 'Dana darurat', 'Target & kekurangan') + tile('loan', 'Simulator cicilan', 'Flat vs efektif') + tile('grow', 'Simulator menabung', 'Setor per bulan') + tile('wish', 'Tunda beli', 'Masa tunggu') + '</div>';
    return i < 0 ? h + grid + wishSection() : h.slice(0, i) + grid + wishSection() + h.slice(i);
  };
  var OPEN = { safe: safeModal, emerg: emergModal, loan: loanModal, grow: growModal, wish: wishModal };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tool]'); if (t && OPEN[t.dataset.tool]) { OPEN[t.dataset.tool](); return; }
    var w = e.target.closest && e.target.closest('[data-wish]'); if (!w) return;
    var x = (D.wish || []).filter(function (y) { return y.id === w.dataset.id; })[0]; if (!x) return;
    if (w.dataset.wish === 'skip') {
      var ready = x.start + x.days * DAY <= Date.now();
      if (!ready && !confirm('Batalkan keinginan ini?')) return;
      x.state = 'skip'; save('wish'); render(); toast(ready ? 'Hebat! ' + money(x.price) + ' tetap aman.' : 'Keinginan dibatalkan.');
    } else { x.state = 'bought'; save('wish'); render(); setTimeout(function () { txModal(null, 'out'); setTimeout(function () { var f = $('#mf'); if (!f) return; f.elements.amount.value = x.price.toLocaleString('id-ID'); f.elements.name.value = x.name; f.elements.amount.dispatchEvent(new Event('input', { bubbles: true })); }, 150); }, 120); }
  });
  /* ingatkan saat membuka aplikasi bila ada yang masa tunggunya selesai */
  setTimeout(function () { try { var n = (D.wish || []).filter(function (x) { return x.state === 'wait' && x.start + x.days * DAY <= Date.now(); }).length; if (n) toast(n + ' keinginan sudah melewati masa tunggu. Cek Alat Bantu.'); } catch (e) {} }, 2500);
  window.DKTools2 = { avgMonthlyOut: avgMonthlyOut };
})();
