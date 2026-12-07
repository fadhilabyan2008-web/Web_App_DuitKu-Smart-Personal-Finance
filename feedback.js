/* DuitKu Feedback — nilai, saran kritik, dan kuesioner dikirim ke pengembang.
   Jalur 1: Firestore (koleksi "duitku_feedback") bila Firebase aktif dan pengguna masuk.
   Pengguna hanya melihat notifikasi terima kasih; pengembang membacanya di Halaman Admin. Tanpa akun/online, masukan tetap tersimpan di perangkat. */
(function () {
  'use strict';
  if (typeof A === 'undefined' || !A.sendFeedback || !A.sendSurvey) return;
  function dev(o) { return Object.assign({ app: 'DuitKu', at: new Date().toISOString(), rating: (D.settings && D.settings.rating) || null, ua: navigator.userAgent, lang: navigator.language, name: P && P.name || '' }, o); }
  function toCloud(doc) {
    try { if (typeof CLOUD !== 'undefined' && CLOUD && fbDb && CU) { doc.uid = CU.uid; doc.email = CU.email || ''; doc.status = 'baru'; return fbDb.collection('duitku_feedback').add(doc).then(function () { return 'ok'; }, function () { return 'fail'; }); } } catch (e) {}
    return Promise.resolve('skip');
  }
  /* Masukan dikirim otomatis ke admin (Firestore). Pengguna cukup melihat notifikasi terima kasih. */
  function deliver(doc) {
    var wait = new Promise(function (r) { setTimeout(function () { r('wait'); }, 3500); });
    Promise.race([toCloud(Object.assign({}, doc)), wait]).then(function (r) {
      if (r === 'ok') toast('Terima kasih! Masukanmu sudah terkirim ke pengembang.');
      else if (r === 'wait') toast('Terima kasih! Masukanmu akan terkirim saat koneksi kembali.');
      else if (r === 'fail') toast('Terima kasih! Masukanmu tersimpan di perangkat, tetapi belum bisa dikirim. Coba lagi nanti.');
      else toast('Terima kasih! Masukanmu tersimpan di perangkat. Masuk dengan akun agar bisa dikirim ke pengembang.');
    });
  }
  var sf = A.sendFeedback, ss = A.sendSurvey;
  A.sendFeedback = function () {
    var el = document.getElementById('appFeedback'), v = el && el.value.trim(), n = ((D.settings.feedbacks || []).length);
    var r = sf.apply(this, arguments);
    if (v && (D.settings.feedbacks || []).length > n) deliver(dev({ kind: 'saran', text: v }));
    return r;
  };
  A.sendSurvey = function () {
    var root = document.getElementById('appSurvey'), n = ((D.settings.surveys || []).length);
    var r = ss.apply(this, arguments);
    var list = D.settings.surveys || [];
    if (list.length > n) deliver(dev({ kind: 'kuesioner', survey: list[list.length - 1] }));
    return r;
  };
})();
