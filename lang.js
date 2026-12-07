/* DuitKu i18n — menerjemahkan SELURUH antarmuka (menu, judul, isi halaman, form, placeholder, pesan) saat bahasa bukan Indonesia.
   Cara kerja: kamus kalimat utuh + pola (Menu: …, Kembali ke …, Masukkan …) + angka dinormalkan, lalu diterapkan ke DOM dan dipantau
   dengan MutationObserver. Bahasa selain Inggris memakai Inggris untuk isi halaman (menu & judul tetap bahasa pilihan) sampai kamusnya tersedia.
   Nama, catatan, dan data yang kamu ketik sendiri tidak diubah kecuali sama persis dengan kata antarmuka. */
(function () {
  'use strict';
  var DICT = window.DKI18N_EN || {}, NORM = {}, NUM = /\d[\d.,:/]*/g;
  function nums(s) { return s.match(NUM) || []; }
  function norm(s) { return s.replace(NUM, '\u0001'); }
  Object.keys(DICT).forEach(function (k) {
    var kn = nums(k); if (!kn.length) return;
    var v = DICT[k], used = {}, tpl = v.replace(NUM, function (m) { for (var i = 0; i < kn.length; i++) if (!used[i] && kn[i] === m) { used[i] = 1; return '\u0002' + i + '\u0003'; } return m; });
    NORM[norm(k)] = tpl;
  });
  var DAYS = { Senin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Kamis: 'Thursday', Jumat: 'Friday', Sabtu: 'Saturday', Minggu: 'Sunday' };
  var MON = { Januari: 'January', Februari: 'February', Maret: 'March', April: 'April', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', September: 'September', Oktober: 'October', November: 'November', Desember: 'December', Agu: 'Aug', Okt: 'Oct', Des: 'Dec', Mei2: 'May' };
  var low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
  var PAT = [
    [/^(\+?)([\d.,]+)( rb| jt| M)?\/dtk$/, function (m) { var u = m[3] ? { ' rb': 'K', ' jt': 'M', ' M': 'B' }[m[3]] : ''; return m[1] + m[2].replace(',', '.') + u + '/sec'; }],
    [/^(Klaim|Hadiah) (\d+)$/, function (m) { return (m[1] === 'Klaim' ? 'Claim ' : 'Reward ') + m[2]; }],
    [/^Capai (\S+) koin per detik$/, function (m) { return 'Reach ' + m[1] + ' coins per second'; }],
    [/^(\S+) \/ (\S+) koin per detik$/, function (m) { return m[1].replace(',', '.') + ' / ' + m[2] + ' coins per second'; }],
    [/^Upgrade bangunan (\d+) kali$/, function (m) { return 'Upgrade buildings ' + m[1] + ' times'; }],
    [/^Bangun (\d+) (.+)$/, function (m) { var t = tr(m[2]); var pl = t; if (+m[1] > 1 && t !== m[2]) pl = /[^aeiou]y$/i.test(t) ? t.slice(0, -1) + 'ies' : t + 's'; return 'Build ' + m[1] + ' ' + pl; }],
    [/^(\d+) mnt$/, function (m) { return m[1] + ' min'; }],
    [/^(\d+) koin$/, function (m) { return m[1] + (m[1] === '1' ? ' coin' : ' coins'); }],
    [/^Bangun (Hotel|Minimarket)$/, function (m) { return 'Build ' + m[1]; }],
    [/^Bangun bangunan$/, function () { return 'Build a building'; }],
    [/^Bangun ([^\d].+)$/, function (m) { var t = tr(m[1]); return t === m[1] ? null : 'Build ' + t; }],
    [/^Kumpulkan koin (\d+) kali$/, function (m) { return 'Collect coins ' + m[1] + ' times'; }],
    [/^Hasilkan (.+) koin$/, function (m) { return 'Earn ' + m[1].replace(',', '.').replace(' rb', 'K').replace(' jt', 'M') + ' coins'; }],
    [/^Miliki (\d+) bangunan$/, function (m) { return 'Own ' + m[1] + ' buildings'; }],
    [/^Capai level kota (\d+)$/, function (m) { return 'Reach city level ' + m[1]; }],
    [/^Gunakan Promo ×2$/, function () { return 'Use Promo ×2'; }],
    [/^Ketuk (\d+) balon bonus$/, function (m) { return 'Tap ' + m[1] + ' bonus balloons'; }],
    [/^Menuju (.+)$/, function (m) { return 'Getting ready for ' + tr(m[1]); }],
    [/^Tingkat tabungan (\S+)$/, function (m) { return 'Savings rate ' + m[1]; }],
    [/^(naik|turun) (.+) dari bulan lalu$/, function (m) { return (m[1] === 'naik' ? 'up ' : 'down ') + m[2] + ' from last month'; }],
    [/^(\d+)% (lebih tinggi|lebih rendah) dari bulan lalu$/, function (m) { return m[1] + '% ' + (m[2] === 'lebih tinggi' ? 'higher' : 'lower') + ' than last month'; }],
    [/^terbesar: (.+)$/, function (m) { return 'top: ' + tr(m[1]); }],
    [/^Terpakai (.+) dari (.+)$/, function (m) { return 'Used ' + m[1] + ' of ' + m[2]; }],
    [/^sisa (.+)$/, function (m) { return 'left ' + m[1]; }],
    [/^lebih (Rp.+)$/, function (m) { return 'over ' + m[1]; }],
    [/^Pemasukan (Rp.+)$/, function (m) { return 'Income ' + m[1]; }],
    [/^pengeluaran (Rp.+)$/, function (m) { return 'expenses ' + m[1]; }],
    [/^Terbuka (.+?), pukul 00\.00–23\.59 waktu perangkatmu(\. Hanya pada hari itu saja yang bisa dibuka, jadi buka DuitKu di hari tersebut)?\.( Sisa)?\s*$/, function (m) { return 'Opens ' + tr(m[1]) + ', 00:00–23:59 your device time' + (m[2] ? '. It can only be opened on that day, so open DuitKu then' : '') + '.' + (m[3] ? ' Remaining' : ''); }],
    [/^(.+?),? (\d+) tahun · (.+)$/, function (m) { return m[1] + ', ' + m[2] + ' years old · ' + tr(m[3]); }],
    [/^Halo, ([^!]+)! (.+)$/, function (m) { var t = tr(m[2]); return t === m[2] ? null : 'Hello, ' + m[1] + '! ' + t; }],
    [/^(.+) & (.+)$/, function (m) { var a = tr(m[1]), b = tr(m[2]); return (a === m[1] && b === m[2]) ? null : a + ' & ' + b; }],
    [/^Tahun Baru (.+)$/, function (m) { return 'New Year ' + tr(m[1]); }],
    [/^← (.+)$/, function (m) { return '← ' + tr(m[1]); }],
    [/^Menu: (.+)$/, function (m) { return 'Menu: ' + tr(m[1]); }],
    [/^Kembali ke (.+)$/, function (m) { return 'Back to ' + tr(m[1]); }],
    [/^Buka (.+)$/, function (m) { return 'Open ' + tr(m[1]); }],
    [/^Masukkan (.+)$/, function (m) { return 'Enter ' + low(tr(m[1])); }],
    [/^Warna (#[0-9a-fA-F]{3,8})$/, function (m) { return 'Color ' + m[1]; }],
    [/^[Mm]is\. (.+)$/, function (m) { return 'e.g. ' + m[1]; }],
    [/^Tambah (.+)$/, function (m) { return 'Add ' + low(tr(m[1])); }],
    [/^\+ (.+)$/, function (m) { var t = tr(m[1]); return t === m[1] ? null : '+ ' + t; }],
    [/^Tenggat (.+)$/, function (m) { return 'Due ' + m[1]; }],
    [/^Edit (.+)$/, function (m) { return 'Edit ' + low(tr(m[1])); }],
    [/^Hapus (.+)$/, function (m) { return 'Delete ' + low(tr(m[1])); }],
    [/^Simpan (.+)$/, function (m) { return 'Save ' + low(tr(m[1])); }],
    [/^Pilih (.+)$/, function (m) { return 'Choose ' + low(tr(m[1])); }],
    [/^Lihat (.+)$/, function (m) { return 'View ' + low(tr(m[1])); }],
    [/^Halo, (.+)$/, function (m) { return "Hello, " + m[1]; }],
    [/^(\d+) hari lagi$/, function (m) { return m[1] + ' days left'; }],
    [/^(\d+) jam lagi$/, function (m) { return m[1] + ' hours left'; }],
    [/^(\d+) tahun$/, function (m) { return m[1] + ' years old'; }],
    [/^(\d+) bulan$/, function (m) { return m[1] + ' months'; }],
    [/^(\d+) hari$/, function (m) { return m[1] + ' days'; }],
    [/^(\d+) transaksi$/, function (m) { return m[1] + ' transactions'; }],
    [/^(\d+) dompet$/, function (m) { return m[1] + ' wallets'; }],
    [/^Sisa (Rp[\d.,]+)$/, function (m) { return m[1] + ' left'; }],
    [/^Batas (Rp[\d.,]+)$/, function (m) { return 'Limit ' + m[1]; }],
    [/^Butuh dompet dengan mata uang (.+)$/, function (m) { return 'You need a wallet in ' + m[1]; }],
    [/^Dipindahkan ke (.+)$/, function (m) { return 'Moved to ' + tr(m[1]); }],
    [/^Dompet (.+) dibuat$/, function (m) { return 'Wallet ' + m[1] + ' created'; }],
    [/^Mata uang diperbarui ke (.+)$/, function (m) { return 'Currency updated to ' + m[1]; }],
    [/^Terima kasih sudah memberi nilai (.+)$/, function (m) { return 'Thank you for rating ' + m[1]; }],
    [/^Ditunda (.+)\. Kami ingatkan lagi\.$/, function (m) { return 'Delayed for ' + m[1] + '. We\'ll remind you.'; }],
    [/^(\d+) keinginan sudah melewati masa tunggu\. Cek Alat Bantu\.$/, function (m) { return m[1] + ' wishes have passed the waiting period. Check Tools.'; }],
    [/^Hebat! (.+) tetap aman\.$/, function (m) { return 'Great! ' + m[1] + ' stays safe.'; }],
    [/^“(.+)” disimpan ke Favorit\.$/, function (m) { return '“' + m[1] + '” saved to Favorites.'; }],
    [/^Target "(.+)" (.+)$/, function (m) { return 'Goal "' + m[1] + '" ' + m[2]; }],
    [/^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu), (\d{1,2}) (\p{L}+) (\d{4})$/u, function (m) { return DAYS[m[1]] + ', ' + (MON[m[3]] || m[3]) + ' ' + m[2] + ', ' + m[4]; }],
    [/^(\d{1,2}) (Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember) (\d{4})$/, function (m) { return MON[m[2]] + ' ' + m[1] + ', ' + m[3]; }],
    [/^(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember) (\d{4})$/, function (m) { return MON[m[1]] + ' ' + m[2]; }],
    [/^(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)(?= )(.*)$/, function (m) { return (MON[m[2]] || m[2]) + ' ' + m[1] + m[3]; }]
  ];
  /* terjemahan kata-per-kata (cadangan) untuk teks dinamis yang tidak ada di kamus; hanya dipakai bila mayoritas kata dikenal */
  var GL = window.DKI18N_GLOSS || null;
  function gloss(c) {
    return null; if (!GL || c.length < 12) return null;
    var words = c.match(/\p{L}[\p{L}'-]*/gu); if (!words || words.length < 3) return null;
    var hit = 0, alpha = 0;
    words.forEach(function (w) { if (w.length > 2) { alpha++; if (GL[w.toLowerCase()]) hit++; } });
    if (!alpha || hit / alpha < 0.9 || hit < 2) return null;
    return c.replace(/\p{L}[\p{L}'-]*/gu, function (w) { var t = GL[w.toLowerCase()]; if (!t) return w; return w.charAt(0) === w.charAt(0).toUpperCase() && w.charAt(0) !== w.charAt(0).toLowerCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t; });
  }
  var CACHE = {};
  function tr(s) {
    if (!s) return s;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), lead = m[1], core = m[2], trail = m[3];
    if (!core) return s;
    var out = translateCore(core);
    return out === core ? s : lead + out + trail;
  }
  function translateCore(c) {
    if (Object.prototype.hasOwnProperty.call(CACHE, c)) return CACHE[c];
    var r = c;
    if (Object.prototype.hasOwnProperty.call(DICT, c)) r = DICT[c];
    else {
      var ns = nums(c), n = NORM[norm(c)];
      if (n && ns.length) r = n.replace(/\u0002(\d+)\u0003/g, function (x, i) { return ns[+i] != null ? ns[+i] : ''; });
      else {
        var done = false;
        for (var i = 0; i < PAT.length && !done; i++) { var mm = c.match(PAT[i][0]); if (mm) { var o = PAT[i][1](mm); if (o) { r = o; done = true; } } }
        if (!done && c.indexOf(' · ') > 0) { var parts = c.split(' · '), tp = parts.map(translateCore); if (tp.join('|') !== parts.join('|')) { r = tp.join(' · '); done = true; } }
        if (!done && GL) { var g = gloss(c); if (g) { r = g; done = true; } }
        if (!done && c.indexOf(' — ') > 0) { var p2 = c.split(' — '), t2 = p2.map(translateCore); if (t2.join('|') !== p2.join('|')) r = t2.join(' — '); }
      }
    }
    if (Object.keys(CACHE).length < 6000) CACHE[c] = r;
    return r;
  }

  var ORIG = new WeakMap(), AORIG = new WeakMap(), ATTRS = ['placeholder', 'title', 'aria-label', 'alt'], busy = false, on = false;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|CODE|PRE)$/;
  function langOn() { try { return typeof curLang === 'function' && curLang() !== 'id'; } catch (e) { return false; } }
  function doNode(n) {
    var p = n.parentElement; if (!p || SKIP.test(p.tagName) || p.closest('[data-i18n-skip]')) return;
    var cur = n.nodeValue, rec = ORIG.get(n);
    if (rec && rec.t === cur) return;                  /* sudah terjemahan kita */
    var t = tr(cur); if (t !== cur) { ORIG.set(n, { o: cur, t: t }); n.nodeValue = t; } else if (rec) ORIG.delete(n);
  }
  function doEl(e) {
    if (e.closest && e.closest('[data-i18n-skip]')) return;
    ATTRS.forEach(function (a) {
      if (!e.hasAttribute || !e.hasAttribute(a)) return;
      var cur = e.getAttribute(a), key = AORIG.get(e) || {}, rec = key[a];
      if (rec && rec.t === cur) return;
      var t = tr(cur); if (t !== cur) { key[a] = { o: cur, t: t }; AORIG.set(e, key); e.setAttribute(a, t); }
    });
  }
  function scan(root) {
    if (busy) return; busy = true;
    try {
      root = root || document.body; if (!root) return;
      if (root.nodeType === 3) { doNode(root); return; }
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) doNode(n);
      if (root.nodeType === 1) { doEl(root); root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(doEl); }
    } finally { busy = false; }
  }
  function restore() {
    busy = true;
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var r = ORIG.get(n); if (r && r.t === n.nodeValue) n.nodeValue = r.o; ORIG.delete(n); }
      document.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function (e) { var k = AORIG.get(e); if (!k) return; Object.keys(k).forEach(function (a) { if (e.getAttribute(a) === k[a].t) e.setAttribute(a, k[a].o); }); AORIG.delete(e); });
    } finally { busy = false; }
  }
  var q = new Set(), raf = 0;
  function flush() { raf = 0; if (!langOn()) { if (on) { on = false; restore(); document.documentElement.lang = 'id'; } q.clear(); return; } on = true; var items = Array.from(q); q.clear(); items.forEach(function (x) { if (x.isConnected !== false) scan(x); }); }
  function queue(x) { q.add(x); if (!raf) raf = requestAnimationFrame(flush); }
  function start() {
    if (!document.body) return;
    new MutationObserver(function (ms) {
      if (busy) return;
      if (!langOn() && !on) return;
      ms.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { queue(n.nodeType === 1 || n.nodeType === 3 ? n : null); });
        else if (m.type === 'characterData') queue(m.target);
        else if (m.type === 'attributes') queue(m.target);
      });
      q.delete(null);
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    flush2();
  }
  function flush2() { queue(document.body); }
  /* pantau pergantian bahasa (select #langSelect + data pengaturan) */
  var lastLang = null;
  setInterval(function () { var l = null; try { l = curLang(); } catch (e) {} if (l !== lastLang) { lastLang = l; if (l !== null) { if (l === 'id') { if (on) { on = false; restore(); document.documentElement.lang = 'id'; } } else { document.documentElement.lang = l === 'en' ? 'en' : l; queue(document.body); } } } }, 300);
  /* dialog bawaan browser */
  ['alert', 'confirm', 'prompt'].forEach(function (k) { var o = window[k]; if (typeof o !== 'function') return; window[k] = function (m) { var a = [].slice.call(arguments); if (langOn() && typeof m === 'string') a[0] = tr(m); return o.apply(window, a); }; });
  window.DKI18N = { t: function (s) { return langOn() ? tr(s) : s; }, tr: tr, rescan: function () { queue(document.body); }, size: Object.keys(DICT).length };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
