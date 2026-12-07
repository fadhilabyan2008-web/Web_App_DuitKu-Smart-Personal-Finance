/* DuitKu Presence — mencatat akun yang masuk ke koleksi Firestore "duitku_users/{uid}" supaya admin
   (aplikasi terpisah adminduitku) dapat melihat siapa saja yang memakai DuitKu, serta menjalankan
   perintah admin: LOGOUT PAKSA (field forceLogoutAt) dan BLOKIR (field blocked).
   Yang dicatat HANYA data akun: uid, email, nama akun, penyedia login (Google/email), waktu daftar,
   login terakhir, jumlah login, terakhir aktif, bahasa, dan jenis perangkat. Data keuangan TIDAK dikirim.
   Hanya berjalan bila Firebase aktif dan pengguna masuk dengan akun. Tanpa pustaka tambahan. */
(function () {
  'use strict';
  if (typeof fbAuth === 'undefined' || !fbAuth || typeof fbDb === 'undefined' || !fbDb) return;
  var COL = 'duitku_users', PING = 5 * 60 * 1000, timer = 0, cur = null, unsub = null;
  function dev() {
    var u = navigator.userAgent || '';
    var os = /Android/.test(u) ? 'Android' : /iPhone|iPad|iPod/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac OS X|Macintosh/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : 'Lainnya';
    var br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : '';
    return os + (br ? ' · ' + br : '') + (/Mobi|Android|iPhone/.test(u) ? ' (ponsel)' : ' (komputer)');
  }
  function provider(u) { var p = (u.providerData || []).map(function (x) { return x.providerId; }); return p.indexOf('google.com') >= 0 ? 'Google' : 'Email'; }
  function now() { return new Date().toISOString(); }
  function say(m) { try { if (typeof toast === 'function') toast(m, 'err'); } catch (e) {} }
  function tms(v) { return v && v.toMillis ? v.toMillis() : (typeof v === 'number' ? v : (v ? Date.parse(v) || 0 : 0)); }
  /* perintah dari admin: dibaca dari dokumen akun sendiri */
  function watch(u, ref) {
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    var since = Date.parse(u.metadata && u.metadata.lastSignInTime) || 0;
    unsub = ref.onSnapshot(function (s) {
      if (!s.exists || !fbAuth.currentUser || fbAuth.currentUser.uid !== u.uid) return;
      var d = s.data() || {};
      if (d.blocked === true) { say('Akunmu dinonaktifkan oleh admin. Hubungi pengembang bila ini keliru.'); fbAuth.signOut(); return; }
      var f = tms(d.forceLogoutAt);
      if (f && f > since) { say('Kamu dikeluarkan oleh admin. Silakan masuk kembali.'); fbAuth.signOut(); }
    }, function () {});
  }
  function start(u) {
    var ref = fbDb.collection(COL).doc(u.uid), first = !sessionStorage.getItem('dk_presence_' + u.uid);
    var base = { uid: u.uid, email: u.email || '', name: u.displayName || '', provider: provider(u), lang: navigator.language || '', device: dev(), lastSeen: now() };
    if (first) {
      try { sessionStorage.setItem('dk_presence_' + u.uid, '1'); } catch (e) {}
      ref.get().then(function (s) {
        var d = Object.assign({}, base, { lastLogin: now(), logins: firebase.firestore.FieldValue.increment(1) });
        if (!s.exists) d.createdAt = (u.metadata && u.metadata.creationTime && new Date(u.metadata.creationTime).toISOString()) || now();
        return ref.set(d, { merge: true });
      }).catch(function () {});
    }
    watch(u, ref);
    clearInterval(timer);
    timer = setInterval(function () { if (!document.hidden) ref.update({ lastSeen: now() }).catch(function () {}); }, PING);
  }
  fbAuth.onAuthStateChanged(function (u) {
    cur = u; clearInterval(timer);
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    if (u) start(u);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && cur) fbDb.collection(COL).doc(cur.uid).update({ lastSeen: now() }).catch(function () {}); });
})();
