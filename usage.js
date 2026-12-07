/* DuitKu Usage — statistik pemakaian menu yang ANONIM dan OPSIONAL.
   Default MATI. Aktif hanya bila pengguna menyalakan "Bantu kembangkan DuitKu" di Pengaturan dan masuk dengan akun.
   Yang dikirim hanya hitungan harian per menu (contoh: Beranda 12×, Anggaran 3×) ke dokumen "duitku_usage/{tanggal}".
   TIDAK dikirim: uid, email, isi transaksi, saldo, atau data keuangan apa pun. Dokumen tidak memuat identitas. */
(function () {
  'use strict';
  if (typeof fbDb === 'undefined' || !fbDb) return;
  var OK = { dash: 1, tx: 1, cal: 1, wal: 1, stat: 1, intel: 1, bud: 1, goal: 1, debt: 1, rec: 1, rep: 1, wrap: 1, game: 1, set: 1 };
  var pend = {}, last = null, busy = false;
  function on() { try { return typeof D !== 'undefined' && D.settings && D.settings.usageStats === true && typeof CU !== 'undefined' && !!CU; } catch (e) { return false; } }
  function bump(k, n) { pend[k] = (pend[k] || 0) + (n || 1); }
  function tick() {
    if (!on()) { last = null; return; }
    var p; try { p = page; } catch (e) { return; }
    if (!OK[p] || p === last) return;
    last = p; bump(p);
    try { if (!sessionStorage.getItem('dk_use_s')) { sessionStorage.setItem('dk_use_s', '1'); bump('sessions'); } } catch (e) {}
  }
  function flush() {
    if (busy || !on()) return; var ks = Object.keys(pend); if (!ks.length) return;
    var snap = {}, data = {}; ks.forEach(function (k) { snap[k] = pend[k]; data[k] = firebase.firestore.FieldValue.increment(pend[k]); });
    busy = true;
    fbDb.collection('duitku_usage').doc(new Date().toISOString().slice(0, 10)).set(data, { merge: true }).then(function () { Object.keys(snap).forEach(function (k) { pend[k] -= snap[k]; if (pend[k] <= 0) delete pend[k]; }); busy = false; }, function () { busy = false; });
  }
  setInterval(tick, 1200);
  setInterval(flush, 120000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
})();
