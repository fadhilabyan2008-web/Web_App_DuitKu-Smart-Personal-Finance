/* DuitKu Announce — pesan dari pengembang: (1) Pengumuman (koleksi "duitku_announce"), tampil sekali sebagai
   jendela pemberitahuan; (2) Balasan admin untuk masukan milik pengguna sendiri (koleksi "duitku_feedback").
   Keduanya juga tersimpan di Pengaturan → "Dari pengembang". Hanya membaca; tidak mengirim data apa pun.
   Berjalan bila Firebase aktif. Pengumuman dapat dibaca tanpa login; balasan memerlukan login. */
(function () {
  'use strict';
  if (typeof fbDb === 'undefined' || !fbDb) return;
  var SEEN = 'dk_ann_seen', REPS = 'dk_rep_seen', RD = 'dk_inbox_read', NF = 'dk_inbox_notif', st = { ann: [], rep: [], t: 0, loading: false };
  var $ = function (s) { return document.querySelector(s); };
  var E = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function tms(v) { return v && v.toMillis ? v.toMillis() : (v ? Date.parse(v) || 0 : 0); }
  function fd(t) { return t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
  var uid = function () { try { return typeof CU !== 'undefined' && CU ? CU.uid : null; } catch (e) { return null; } };
  var TYPE = { info: 'Info', baru: 'Fitur baru', penting: 'Penting' };

  function fetchAll(force) {
    if (st.loading && st.p) return st.p.then(function () { return false; });
    if (!force && Date.now() - st.t < 5 * 60e3) return Promise.resolve(false);
    st.loading = true; st.t = Date.now(); var u = uid(), now = Date.now();
    var pa = fbDb.collection('duitku_announce').where('active', '==', true).get().then(function (s) {
      return s.docs.map(function (d) { var x = d.data(); return { id: d.id, title: x.title || '', body: x.body || '', type: TYPE[x.type] ? x.type : 'info', t: tms(x.at), exp: tms(x.expires) }; }).filter(function (a) { return a.title && (!a.exp || a.exp > now); }).sort(function (a, b) { return b.t - a.t; });
    }).catch(function () { return null; });
    var pr = u ? fbDb.collection('duitku_feedback').where('uid', '==', u).get().then(function (s) {
      return s.docs.map(function (d) { var x = d.data(); return { id: d.id, reply: x.reply || '', t: tms(x.repliedAt), mine: x.text || (x.survey ? 'Kuesioner pengalamanmu' : '') }; }).filter(function (r) { return r.reply; }).sort(function (a, b) { return b.t - a.t; });
    }).catch(function () { return null; }) : Promise.resolve([]);
    st.p = Promise.all([pa, pr]).then(function (r) { st.loading = false; if (r[0]) { st.ann = r[0]; st.ok = true; } if (r[1]) st.rep = r[1]; return true; });
    return st.p;
  }
  function vis(e) { return !!e && !e.hidden && e.offsetParent !== null || (!!e && getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none'); }
  function busy() { var app = $('#app'); return vis($('#lock')) || vis($('#onb')) || vis($('#termsGate')) || vis($('#authBoot')) || (app && app.hidden) || ($('#modal') && !$('#modal').hidden); }
  /* ---------- Kotak surat ---------- */
  var MAIL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 8 8 5.500L20 8"/></svg>';
  function items() {
    var l = [];
    st.ann.forEach(function (a) { l.push({ id: 'a:' + a.id, kind: 'ann', t: a.t, title: a.title, body: a.body, type: a.type }); });
    st.rep.forEach(function (r) { l.push({ id: 'r:' + r.id + ':' + r.t, kind: 'rep', t: r.t, title: 'Balasan untuk masukanmu', body: r.reply, mine: r.mine }); });
    return l.sort(function (a, b) { return b.t - a.t; });
  }
  function migrate() { if (!st.ok) return; /* pesan yang sudah pernah dilihat sebelum fitur ini dianggap terbaca */
    if (ls(RD, null) !== null && ls(NF, null) !== null) return;
    var seen = ls(SEEN, []), last = ls(REPS, 0), ids = [];
    items().forEach(function (x) { if (x.kind === 'ann' ? seen.indexOf(x.id.slice(2)) >= 0 : x.t <= last) ids.push(x.id); });
    if (ls(RD, null) === null) lsSet(RD, ids); if (ls(NF, null) === null) lsSet(NF, ids);
  }
  function unreadList() { var rd = ls(RD, []); return items().filter(function (x) { return rd.indexOf(x.id) < 0; }); }
  function badge() {
    var n = unreadList().length;
    document.querySelectorAll('.dk-mail').forEach(function (b) {
      var bd = b.querySelector('.dk-mail-n'); if (bd) { bd.textContent = n > 9 ? '9+' : String(n); bd.hidden = !n; }
      b.classList.toggle('has', n > 0); b.setAttribute('aria-label', n ? 'Kotak surat, ' + n + ' pesan baru' : 'Kotak surat');
    });
  }
  function ensureBtns() {
    var mb = $('.mobile-brand'); if (mb && !mb.querySelector('.dk-mail')) mb.insertAdjacentHTML('beforeend', '<button type="button" class="dk-mail" data-dkmail="1" title="Kotak surat">' + MAIL + '<b class="dk-mail-n" hidden></b></button>');
    var me = $('#side .me'); if (me && !$('#side .dk-mail')) me.insertAdjacentHTML('beforebegin', '<button type="button" class="dk-mail side" data-dkmail="1" title="Kotak surat">' + MAIL + '<span>Kotak surat</span><b class="dk-mail-n" hidden></b></button>');
    badge();
  }
  var CHK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  function isRead(id) { return ls(RD, []).indexOf(id) >= 0; }
  function itemHtml(x) {
    var fresh = !isRead(x.id), meta = x.kind === 'rep' ? 'Balasan pengembang' : (TYPE[x.type] || 'Pengumuman');
    return '<article class="mi' + (fresh ? ' new' : '') + (x.type === 'penting' ? ' imp' : '') + '"><div class="mi-h"><span class="mi-k ' + x.kind + '">' + E(meta) + '</span>' + (fresh ? '<span class="mi-new">Baru</span>' : '') + '<small>' + E(fd(x.t)) + '</small></div><b>' + E(x.title) + '</b>' +
      (x.kind === 'rep' && x.mine ? '<em>“' + E(x.mine.slice(0, 110)) + (x.mine.length > 110 ? '…' : '') + '”</em>' : '') + '<p>' + E(x.body).replace(/\n/g, '<br>') + '</p>' +
      '<div class="mi-f">' + (fresh ? '<button type="button" class="mi-btn" data-mread="' + E(x.id) + '">' + CHK + ' Tandai dibaca</button>' : '<span class="mi-done">' + CHK + ' Sudah dibaca</span>') + '</div></article>';
  }
  function mailboxHtml() {
    var l = items(), n = unreadList().length;
    if (!l.length) return '<div class="mailbox"><div class="mi-empty"><span>' + MAIL + '</span><b>Belum ada pesan</b><p class="muted sm">Pengumuman dan balasan dari pengembang akan muncul di sini.' + (uid() ? '' : ' Masuk dengan akun untuk menerima balasan atas masukanmu.') + '</p></div></div>';
    return '<div class="mailbox"><div class="mi-bar"><span>' + (n ? '<b>' + n + '</b> belum dibaca' : 'Semua sudah dibaca') + '</span><button type="button" class="mi-btn all" data-mreadall="1"' + (n ? '' : ' disabled') + '>' + CHK + ' Tandai semua dibaca</button></div>' + l.map(itemHtml).join('') + '</div>';
  }
  function repaint() { var box = $('.mailbox'); if (box) { var sc = box.scrollTop; box.outerHTML = mailboxHtml(); var b2 = $('.mailbox'); if (b2) b2.scrollTop = sc; } badge(); }
  function markRead(ids) { var rd = ls(RD, []); ids.forEach(function (id) { if (rd.indexOf(id) < 0) rd.push(id); }); lsSet(RD, rd.slice(-200)); repaint(); }
  function openInbox() {
    if (typeof openModal !== 'function') return;
    openModal('Kotak surat', mailboxHtml());
    fetchAll(true).then(function () { repaint(); });
  }
  function banner(title, text) {
    var old = $('.dk-notif'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'dk-notif'; d.setAttribute('role', 'status');
    d.innerHTML = '<span class="dn-i">' + MAIL + '</span><div><b>' + E(title) + '</b><small>' + E(text) + '</small></div><button type="button" class="dn-b">Buka</button><button type="button" class="dn-x" aria-label="Tutup">✕</button>';
    document.body.appendChild(d);
    var kill = function () { d.classList.remove('in'); setTimeout(function () { d.remove(); }, 300); };
    d.querySelector('.dn-b').onclick = function () { kill(); openInbox(); };
    d.querySelector('.dn-x').onclick = kill;
    requestAnimationFrame(function () { d.classList.add('in'); }); setTimeout(kill, 9000);
  }
  function notify(tries) {
    if (typeof openModal !== 'function') return;
    migrate(); ensureBtns(); badge();
    if (busy()) { if ((tries || 0) < 12) setTimeout(function () { notify((tries || 0) + 1); }, 8000); return; }
    var nf = ls(NF, []), fresh = items().filter(function (x) { return nf.indexOf(x.id) < 0; });
    if (!fresh.length) return;
    fresh.forEach(function (x) { nf.push(x.id); }); lsSet(NF, nf.slice(-200));
    var imp = fresh.filter(function (x) { return x.type === 'penting'; })[0];
    if (imp) {
      var rd = ls(RD, []); rd.push(imp.id); lsSet(RD, rd.slice(-200)); badge();
      openModal('Penting: ' + imp.title, '<p class="muted sm" style="margin:0 0 6px">' + E(TYPE[imp.type]) + ' · ' + E(fd(imp.t)) + '</p><p style="line-height:1.55;margin:0 0 14px">' + E(imp.body).replace(/\n/g, '<br>') + '</p><div class="mb"><button type="button" class="btn" data-act="close">Mengerti</button></div>');
      return;
    }
    var an = fresh.filter(function (x) { return x.kind === 'ann'; }), rp = fresh.filter(function (x) { return x.kind === 'rep'; });
    if (an.length && rp.length) banner('Anda menerima ' + fresh.length + ' pesan dari pengembang', 'Ada pengumuman dan balasan untuk masukanmu.');
    else if (rp.length) banner('Anda menerima pesan dari pengembang', 'Pengembang membalas masukanmu. Ketuk untuk membaca.');
    else banner('Anda menerima pesan', an.length > 1 ? an.length + ' pengumuman baru dari pengembang.' : an[0].title);
  }
  function inbox() {
    var h = '<h3 style="margin:14px 0 6px">Dari pengembang</h3>';
    var items = [];
    st.rep.slice(0, 5).forEach(function (r) { items.push('<div class="di-item rep"><small>Balasan untuk masukanmu · ' + E(fd(r.t)) + '</small>' + (r.mine ? '<em>“' + E(r.mine.slice(0, 90)) + (r.mine.length > 90 ? '…' : '') + '”</em>' : '') + '<p>' + E(r.reply).replace(/\n/g, '<br>') + '</p></div>'); });
    st.ann.slice(0, 5).forEach(function (a) { items.push('<div class="di-item"><small>' + E(TYPE[a.type]) + ' · ' + E(fd(a.t)) + '</small><b>' + E(a.title) + '</b><p>' + E(a.body).replace(/\n/g, '<br>') + '</p></div>'); });
    return '<div class="dev-inbox">' + h + (items.length ? items.join('') : '<p class="muted sm" style="margin:0">Belum ada pesan dari pengembang.' + (uid() ? '' : ' Masuk dengan akun untuk melihat balasan atas masukanmu.') + '</p>') + '</div>';
  }
  var tmr = 0;
  function paint() {
    var c = $('.feedback-card'); if (!c) return;
    var old = c.querySelector('.dev-inbox'); if (old) old.remove();
    c.insertAdjacentHTML('beforeend', inbox());
  }
  function onDom() {
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      ensureBtns();
      var c = $('.feedback-card'); if (!c || c.querySelector('.dev-inbox')) return;
      paint(); fetchAll(false).then(function (ok) { if (ok) { paint(); var last = ls(REPS, 0); if (st.rep.length) lsSet(REPS, Math.max(last, st.rep[0].t)); } });
    }, 250);
  }
  new MutationObserver(onDom).observe(document.body, { childList: true, subtree: true });
  function start(force) { fetchAll(force).then(function () { notify(0); }); }
  setTimeout(function () { ensureBtns(); start(false); }, 3500);
  if (typeof fbAuth !== 'undefined' && fbAuth) fbAuth.onAuthStateChanged(function () { st.t = 0; setTimeout(function () { start(true); }, 2500); });
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-mread],[data-mreadall]'); if (t) { e.preventDefault(); if (t.hasAttribute('data-mreadall')) markRead(unreadList().map(function (x) { return x.id; })); else markRead([t.getAttribute('data-mread')]); return; } var b = e.target.closest && e.target.closest('[data-dkmail]'); if (b) { e.preventDefault(); openInbox(); } });
  window.DKInbox = { open: openInbox, unread: function () { migrate(); return unreadList().length; } };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(false); });
})();
