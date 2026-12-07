/* DuitKu Struk — pindai foto struk lalu isi formulir transaksi otomatis (nominal, nama, kategori, dompet, tanggal, memo).
   OCR berjalan di peramban dengan Tesseract.js (dimuat sekali dari CDN saat dibutuhkan; perlu internet pada pemakaian pertama).
   Foto tidak dikirim ke server DuitKu. Hasil selalu perlu diperiksa pengguna sebelum disimpan. */
(function () {
  'use strict';
  var TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  var MONTHS = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, agustus: 8, aug: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, oct: 10, nov: 11, november: 11, des: 12, desember: 12, dec: 12 };
  var BRANDS = [
    ['indomaret', 'Indomaret', 'Belanja'], ['alfamart', 'Alfamart', 'Belanja'], ['alfamidi', 'Alfamidi', 'Belanja'], ['super indo', 'Super Indo', 'Belanja'], ['superindo', 'Super Indo', 'Belanja'],
    ['hypermart', 'Hypermart', 'Belanja'], ['transmart', 'Transmart', 'Belanja'], ['carrefour', 'Carrefour', 'Belanja'], ['lotte mart', 'Lotte Mart', 'Belanja'], ['giant', 'Giant', 'Belanja'], ['tokopedia', 'Tokopedia', 'Belanja'], ['shopee', 'Shopee', 'Belanja'], ['lazada', 'Lazada', 'Belanja'],
    ['starbucks', 'Starbucks', 'Makanan'], ['kfc', 'KFC', 'Makanan'], ['mcdonald', "McDonald's", 'Makanan'], ['pizza hut', 'Pizza Hut', 'Makanan'], ['burger king', 'Burger King', 'Makanan'], ['janji jiwa', 'Janji Jiwa', 'Makanan'], ['kopi kenangan', 'Kopi Kenangan', 'Makanan'], ['chatime', 'Chatime', 'Makanan'], ['solaria', 'Solaria', 'Makanan'], ['hokben', 'HokBen', 'Makanan'], ['richeese', 'Richeese Factory', 'Makanan'],
    ['pertamina', 'Pertamina', 'Transportasi'], ['shell', 'Shell', 'Transportasi'], ['spbu', 'SPBU', 'Transportasi'], ['gojek', 'Gojek', 'Transportasi'], ['grab', 'Grab', 'Transportasi'], ['maxim', 'Maxim', 'Transportasi'], ['kai ', 'KAI', 'Transportasi'],
    ['kimia farma', 'Kimia Farma', 'Kesehatan'], ['k24', 'Apotek K24', 'Kesehatan'], ['century', 'Century', 'Kesehatan'], ['guardian', 'Guardian', 'Kebutuhan pribadi'], ['watsons', 'Watsons', 'Kebutuhan pribadi'],
    ['gramedia', 'Gramedia', 'Pendidikan'], ['uniqlo', 'Uniqlo', 'Pakaian'], ['h&m', 'H&M', 'Pakaian'], ['xxi', 'Cinema XXI', 'Hiburan'], ['cgv', 'CGV', 'Hiburan'], ['netflix', 'Netflix', 'Hiburan'], ['spotify', 'Spotify', 'Hiburan'],
    ['pln', 'PLN', 'Tagihan'], ['pdam', 'PDAM', 'Tagihan'], ['bpjs', 'BPJS', 'Tagihan'], ['indihome', 'IndiHome', 'Internet'], ['telkomsel', 'Telkomsel', 'Internet'], ['smartfren', 'Smartfren', 'Internet']
  ];
  var KW = {
    'Makanan': /resto|restoran|cafe|kafe|coffee|kopi|warung|bakso|mie |mi ayam|nasi|ayam|geprek|pizza|burger|bakery|roti|food|dine.?in|take.?away|es teh|minum|sate|soto|seafood|donat|boba|teh /g,
    'Transportasi': /bensin|pertalite|pertamax|solar|bbm|parkir|tol |e-?toll|kereta|krl|busway|tiket bus|ojek|taksi|taxi|pesawat|liter/g,
    'Kesehatan': /apotek|farmasi|klinik|rumah sakit|dokter|obat|vitamin|resep|laborat/g,
    'Pendidikan': /buku|alat tulis|spp|kursus|les |sekolah|kampus|fotokopi|foto copy|print/g,
    'Tagihan': /listrik|token|pdam|asuransi|cicilan|tagihan|pajak|iuran|abonemen/g,
    'Internet': /wifi|paket data|kuota|pulsa|internet/g,
    'Hiburan': /bioskop|cinema|tiket konser|karaoke|wahana|game|langganan/g,
    'Kebugaran': /gym|fitness|futsal|badminton|renang|yoga|olahraga/g,
    'Pakaian': /baju|kaos|celana|sepatu|jaket|fashion|distro|kemeja|rok /g,
    'Peliharaan': /pet ?shop|pasir kucing|whiskas|royal canin|makanan kucing|dokter hewan/g,
    'Tempat tinggal': /sewa|kontrak|kos |apartemen|perabot|furnitur|furniture|ipl /g,
    'Kebutuhan pribadi': /sabun|shampo|shampoo|skincare|sunscreen|salon|barber|cukur|pasta gigi|deodoran/g,
    'Belanja': /minimarket|supermarket|swalayan|toko|mart|belanja/g
  };
  var PRIORITY = ['Makanan', 'Transportasi', 'Kesehatan', 'Tagihan', 'Internet', 'Pendidikan', 'Hiburan', 'Kebugaran', 'Pakaian', 'Peliharaan', 'Tempat tinggal', 'Kebutuhan pribadi', 'Belanja'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toNum(s) {
    s = String(s).replace(/rp\.?|idr|\s/gi, '');
    if (!/\d/.test(s)) return 0;
    var m;
    if ((m = s.match(/^(\d{1,3}(?:[.,]\d{3})+)(?:[.,]\d{1,2})?$/))) return parseInt(m[1].replace(/[.,]/g, ''), 10);
    if ((m = s.match(/^(\d+)(?:[.,]\d{1,2})?$/))) return parseInt(m[1], 10);
    return 0;
  }
  var AMT = /(?:rp\.?\s*)?\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|(?:rp\.?\s*)\d+|\b\d{4,9}\b/gi;
  function amountsIn(line) {
    var out = [], m; AMT.lastIndex = 0;
    while ((m = AMT.exec(line))) { var v = toNum(m[0]); if (v >= 500 && v <= 999999999) out.push(v); }
    return out;
  }
  function titleCase(s) { return s.toLowerCase().replace(/(^|[\s\-'\/])([a-zà-ÿ])/g, function (_, a, b) { return a + b.toUpperCase(); }); }


  /* jam transaksi: pilih yang paling meyakinkan (satu baris dengan tanggal, berakhiran WIB/WITA/WIT, ada detik, didahului "jam/waktu").
     Jam di status bar HP pada tangkapan layar (baris pendek di bagian atas, mis. "21:04") diabaikan. */
  function pickTime(lines) {
    var best = null, DATE_RX = /\b\d{1,2}[-\/. ](?:\d{1,2}|[a-z]{3,9})[-\/. ,]+\d{2,4}\b|\b\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}\b/i;
    lines.forEach(function (ln, li) {
      var re = /(?:^|[^\d])([01]?\d|2[0-3])([:.])([0-5]\d)(?:[:.]([0-5]\d))?(?!\d)/g, m;
      while ((m = re.exec(ln))) {
        var hasSec = m[4] !== undefined, sep = m[2], sc = 0;
        var before = ln.slice(0, m.index + m[0].indexOf(m[1])), after = ln.slice(m.index + m[0].length);
        var rest = ln.replace(m[0], ' ').replace(/[^a-z0-9]/gi, '');
        if (/^\s*(wib|wita|wit)\b/i.test(after) || /\b(wib|wita|wit)\b/i.test(after)) sc += 6;
        if (DATE_RX.test(before) || DATE_RX.test(ln)) sc += 5;
        if (hasSec) sc += 2;
        if (/(jam|pukul|waktu|time|tanggal|date)\W{0,6}$/i.test(before)) sc += 3;
        if (sep === ':') sc += 1; else if (!(sc >= 5)) sc -= 4; /* "08.30" tanpa konteks bisa saja harga */
        if (rest.length <= 3 && li < 3) sc -= 12; /* jam status bar: baris hampir kosong di paling atas */
        else if (rest.length <= 3) sc -= 2;
        if (/[,.]\d{3}\b/.test(before + after) && !DATE_RX.test(ln)) sc -= 3;
        if (!best || sc > best.sc) best = { sc: sc, h: +m[1], mi: m[3] };
      }
    });
    return best && best.sc > 0 ? pad(best.h) + ':' + best.mi : '';
  }
  function parse(text, ctx) {
    ctx = ctx || {};
    var today = ctx.today || new Date();
    var raw = String(text || '').replace(/\r/g, '');
    var lines = raw.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var low = raw.toLowerCase();
    var res = { total: 0, date: '', time: '', merchant: '', cat: '', pay: '', items: [] };

    /* total */
    var rules = [
      [/grand\s*total|total\s*bayar|total\s*pembayaran|total\s*tagihan|total\s*belanja|total\s*harga|amount\s*due|jumlah\s*bayar|total\s*akhir/i, 5],
      [/\btotal\b/i, 4], [/\bjumlah\b|\btagihan\b/i, 3]
    ];
    var skip = /sub\s*-?total|total\s*(item|qty|barang|diskon|hemat|ppn|pajak)|kembali|kembalian|change|tunai|cash|dibayar|bayar\s*:|diskon|potongan/i;
    var best = 0, bestScore = 0;
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      for (var r = 0; r < rules.length; r++) {
        if (rules[r][0].test(L) && !(rules[r][1] < 5 && skip.test(L)) && !/sub\s*-?total/i.test(L)) {
          var a = amountsIn(L); if (!a.length && lines[i + 1]) a = amountsIn(lines[i + 1]);
          if (a.length) { var v = a[a.length - 1]; if (rules[r][1] > bestScore || (rules[r][1] === bestScore && v > best)) { bestScore = rules[r][1]; best = v; } }
          break;
        }
      }
    }
    if (!best) {
      var pool = [];
      lines.forEach(function (L) { if (!/tunai|cash|kembali|change|dibayar|bayar|npwp|telp|tel\b|no\.|nomor|ref|trx|id\b/i.test(L)) amountsIn(L).forEach(function (v) { pool.push(v); }); });
      if (!pool.length) lines.forEach(function (L) { amountsIn(L).forEach(function (v) { pool.push(v); }); });
      if (pool.length) best = Math.max.apply(null, pool);
    }
    res.total = best;

    /* tanggal & jam */
    var m, y, mo, d;
    function okDate(yy, mm, dd) {
      if (yy < 100) yy += 2000;
      if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
      var dt = new Date(yy, mm - 1, dd);
      if (dt.getMonth() !== mm - 1) return false;
      if (dt - today > 864e5 * 2 || today - dt > 864e5 * 366 * 10) return false;
      res.date = yy + '-' + pad(mm) + '-' + pad(dd); return true;
    }
    if ((m = low.match(/\b(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})\b/))) okDate(+m[1], +m[2], +m[3]);
    if (!res.date) {
      var re = /\b(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})\b/g;
      while ((m = re.exec(low))) { if (okDate(+m[3], +m[2], +m[1])) break; }
    }
    if (!res.date && (m = low.match(/\b(\d{1,2})\s*(jan(?:uari)?|feb(?:ruari)?|mar(?:et)?|apr(?:il)?|mei|may|jun(?:i)?|jul(?:i)?|agu(?:stus)?|agt|aug|sep(?:t(?:ember)?)?|okt(?:ober)?|oct|nov(?:ember)?|des(?:ember)?|dec)[a-z]*\.?,?\s*(\d{2,4})\b/))) okDate(+m[3], MONTHS[m[2]] || MONTHS[m[2].slice(0, 3)] || 0, +m[1]);
    res.time = pickTime(lines);

    /* merchant */
    for (var b = 0; b < BRANDS.length; b++) { if (low.indexOf(BRANDS[b][0]) > -1) { res.merchant = BRANDS[b][1]; res.brandCat = BRANDS[b][2]; break; } }
    if (!res.merchant) {
      var bad = /struk|invoice|nota|receipt|faktur|jl\.|jalan|jln|telp|tel\.|hp\b|npwp|kasir|cashier|no\.|nomor|www\.|http|tanggal|date|terima kasih|selamat datang|welcome|^\W+$/i;
      for (var k = 0; k < Math.min(8, lines.length); k++) {
        var s = lines[k].replace(/[^\p{L}\p{N}\s&'.\-]/gu, ' ').replace(/\s+/g, ' ').trim();
        if (s.length >= 3 && /\p{L}{3}/u.test(s) && !bad.test(s) && !/^\d/.test(s) && amountsIn(s).length === 0) { res.merchant = titleCase(s).slice(0, 40); break; }
      }
    }

    /* kategori */
    var scores = {}, bestC = '', bestN = 0;
    PRIORITY.forEach(function (c) { var mm = low.match(KW[c]); scores[c] = mm ? mm.length : 0; });
    if (res.brandCat) scores[res.brandCat] = (scores[res.brandCat] || 0) + 3;
    PRIORITY.forEach(function (c) { if (scores[c] > bestN) { bestN = scores[c]; bestC = c; } });
    res.cat = bestC || 'Lainnya';
    res.catIn = /gaji|salary|payroll/.test(low) ? 'Gaji' : /bonus/.test(low) ? 'Bonus' : /dividen/.test(low) ? 'Dividen' : /penjualan|invoice|faktur/.test(low) ? 'Hasil penjualan' : 'Lainnya';

    /* metode bayar */
    if (/(dibayar|bayar|pembayaran|payment|metode)[^\n]{0,24}(tunai|cash)|\b(tunai|cash)\b[^\n]{0,20}(kembali|change)|\bcash\b|bayar\s*di\s*tempat|\bcod\b/.test(low) && !/qris|e-?wallet|gopay|go-pay|ovo\b|shopeepay|linkaja|debit|kredit/.test(low)) res.pay = 'cash';
    else if (/qris|gopay|go-pay|\bovo\b|(?<!transfer |sumber |jumlah |kirim )\bdana\b(?!\s+(?:telah|sudah|akan|segera|masuk|keluar|berhasil|diterima))|shopee\s?pay|link\s?aja|e-?wallet/.test(low)) res.pay = 'ewallet';
    else if (/debit|kredit|credit|visa|master ?card|\bbca\b|\bbri\b|mandiri|\bbni\b|cimb|kartu|\bedc\b/.test(low)) res.pay = 'bank';
    else if (/tunai/.test(low)) res.pay = 'cash';

    /* butir belanja */
    lines.forEach(function (L) {
      if (res.items.length >= 4) return;
      if (/total|jumlah|tunai|cash|kembali|ppn|pajak|diskon|bayar|debit|kredit|qris|kasir|tanggal|npwp|telp|jalan|jl\./i.test(L)) return;
      var mm = L.match(/^(?:\d+\s*[xX]?\s*)?([A-Za-z][A-Za-z0-9 .'&\-\/]{2,28}?)\s+(?:\d+\s*[xX@]\s*)?(?:rp\.?\s*)?\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?$/i);
      if (mm) { var nmI = mm[1].replace(/\s+\d+\s*[xX@].*$/, '').replace(/\s+\d{1,2}$/, '').trim(); if (nmI.length > 2) res.items.push(titleCase(nmI)); }
    });
    classify(res, low, ctx, lines);
    return res;
  }


  /* ---------- penyedia: bank & e-wallet (nama sama persis dengan pilihan di menu Dompet) ---------- */
  var PROV = [
    ['E-wallet', 'GoPay', /go-?pay/], ['E-wallet', 'OVO', /\bovo\b/], ['E-wallet', 'DANA', /(?<!sumber |pengembalian |dari |bantuan )\bdana\b(?! masuk| keluar| tersedia| darurat| bantuan| pensiun)/],
    ['E-wallet', 'ShopeePay', /shopee\s?pay/], ['E-wallet', 'LinkAja', /link\s?aja/], ['E-wallet', 'i.saku', /i\.?saku/], ['E-wallet', 'Sakuku', /sakuku/], ['E-wallet', 'AstraPay', /astra\s?pay/], ['E-wallet', 'DOKU', /\bdoku\b/], ['E-wallet', 'PayPal', /paypal/],
    ['Rekening bank', 'BRI (Bank Rakyat Indonesia)', /\bbri\b|bank rakyat|brimo|brilink/], ['Rekening bank', 'BNI (Bank Negara Indonesia)', /\bbni\b|bank negara/],
    ['Rekening bank', 'BTN (Bank Tabungan Negara)', /\bbtn\b|bank tabungan negara/], ['Rekening bank', 'Mandiri', /mandiri|\blivin\b/], ['Rekening bank', 'BSI (Bank Syariah Indonesia)', /\bbsi\b|bank syariah indonesia/],
    ['Rekening bank', 'BCA (Bank Central Asia)', /\bbca\b|bank central asia|m-?bca/], ['Rekening bank', 'CIMB Niaga', /cimb|octo mobile/], ['Rekening bank', 'Danamon', /danamon/], ['Rekening bank', 'Permata Bank', /permata/],
    ['Rekening bank', 'Maybank Indonesia', /maybank/], ['Rekening bank', 'OCBC Indonesia', /ocbc/], ['Rekening bank', 'Panin Bank', /\bpanin\b/], ['Rekening bank', 'Bank Mega', /bank mega/], ['Rekening bank', 'Bank Muamalat', /muamalat/],
    ['Rekening bank', 'Bank Jateng', /jateng|bpd jateng/], ['Rekening bank', 'Bank DKI', /bank dki|jakone/], ['Rekening bank', 'Bank Jatim', /jatim/], ['Rekening bank', 'BJB (Bank Jabar Banten)', /\bbjb\b|bank bjb/], ['Rekening bank', 'Bank Sumut', /bank sumut|sumut/], ['Rekening bank', 'Bank Nagari', /nagari/], ['Rekening bank', 'Bank Jago', /\bjago\b/], ['Rekening bank', 'SeaBank', /sea\s?bank/], ['Rekening bank', 'blu by BCA Digital', /\bblu\b/], ['Rekening bank', 'Allo Bank', /allo\s?bank/], ['Rekening bank', 'Neo Commerce (BNC)', /neo commerce|\bbnc\b/], ['Rekening bank', 'Jenius (BTPN)', /jenius|btpn/]
  ];
  /* "dana" juga kata biasa (Transfer Dana, dana telah masuk, sumber dana). Anggap sebagai e-wallet DANA hanya bila ada tanda yang jelas. */
  var DANA_STRONG = /dana\.id|dana indonesia|dana id\b|saldo dana|aplikasi dana|top\s?up dana|isi saldo dana|dana\s*(?:wallet|pay)|\b(?:ke|via|pakai|pakai|dengan|melalui|menggunakan)\s+dana\b(?!\s+(?:telah|sudah|akan|segera|masuk|keluar|anda|kamu))|kirim\s+uang[^\n]{0,10}dana|\bdana\s*[\-:·]?\s*(?:0?8|62)\d{6,}/;
  function detectProviders(low) {
    var out = [];
    PROV.forEach(function (p) {
      var m = p[2].exec(low); if (m) out.push({ type: p[0], name: p[1], idx: m.index });
    });
    var hasBank = out.some(function (x) { return x.type === 'Rekening bank'; });
    if (hasBank || /transfer dana|dana telah|dana (?:sudah|akan|segera|berhasil|diterima)|jumlah dana|nominal dana/.test(low)) {
      out = out.filter(function (x) { return x.name !== 'DANA' || DANA_STRONG.test(low); });
    }
    out.sort(function (a, b) { return a.idx - b.idx; });
    /* satu kata bisa memicu dua bank (mis. "bank mandiri syariah"); buang yang berimpit */
    return out.filter(function (x, i) { return !i || x.idx - out[i - 1].idx > 3; });
  }
  function roleOf(low, p) {
    var w = low.slice(Math.max(0, p.idx - 48), p.idx);
    if (/(tujuan|penerima|kepada|beneficiary|menuju|top\s?up|isi saldo|\bke\b|\bto\b)[^\n]{0,40}$/.test(w)) return 'dst';
    if (/(sumber|dari|pengirim|asal|\bfrom\b|dengan|via|dibayar|menggunakan)[^\n]{0,40}$/.test(w)) return 'src';
    return '';
  }
  function shortName(n) { return String(n || '').replace(/\s*\(.*$/, ''); }
  var DOCKW = /struk|nota\b|invoice|faktur|receipt|bukti|transaksi|transfer|saldo|total|subtotal|ppn|kasir|qty|tunai|debit|qris|referensi|no\.?\s*ref|berhasil|rekening|setor|top\s?up|isi saldo|pembayaran|bayar|jumlah|tagihan|mutasi|\bidr\b|\brp\b/g;
  var RX_IN = /isi\s*saldo|top[\s-]?up|setor(?:an)?\s*tunai|setoran|dana\s*masuk|transfer\s*masuk|saldo\s*masuk|uang\s*masuk|penerimaan|diterima\s*(?:dari|dana|uang)|received|cash\s?in|slip\s*gaji|\bgaji\b|payroll|salary|mutasi\s*kredit|refund|pengembalian\s*dana|cashback|bunga\s*tabungan/g;
  var RX_XF = /bukti\s*transfer|transfer\s*berhasil|transfer\s*sukses|transaksi\s*berhasil|tf\s*ke|transfer\s*ke|kirim\s*uang|antar\s*bank|bi-?fast|sesama\s*bank|ke\s*rekening|rekening\s*tujuan|bank\s*tujuan|e-?receipt/g;
  var RX_OUT = /kasir|\bqty\b|ppn|sub\s*-?total|total\s*belanja|struk|\bnota\b|invoice|dine\s?in|take\s?away|terima\s*kasih|merchant|pembelian|pesanan|\border\b|harga|diskon|kembali|pembayaran\s*(?:berhasil)?\s*(?:ke|di)|tagihan/g;
  function cnt(rx, s) { var m = s.match(rx); return m ? m.length : 0; }

  /* nama pengirim/penerima pada bukti transfer, dibandingkan dengan nama pengguna */
  function toks(s) { return String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (x) { return x.length > 2; }); }
  function blockAfter(lines, rx) {
    for (var i = 0; i < (lines || []).length; i++) {
      var l = lines[i].trim(), m = rx.exec(l);
      if (m) { var rest = l.slice(m[0].length).replace(/^[\s:]+/, ''); var out = rest ? [rest] : []; for (var j = i + 1; j < Math.min(lines.length, i + 3) && out.length < 2; j++) { var n = (lines[j] || '').trim(); if (!n || /\d{5,}|^\*|\*{3}/.test(n) || /^(ke|dari|catatan|no\.?|waktu|jenis|total|jadwal|berita|keterangan)\b/i.test(n)) break; out.push(n); } return out.join(' ').replace(/^.*?\s-\s/, function (m0) { return m0; }); }
    }
    return '';
  }
  function sameName(block, me) {
    var a = toks(block), b = toks(me); if (!a.length || !b.length) return false;
    var hit = b.filter(function (t) { return a.indexOf(t) > -1; }).length; return hit >= Math.min(2, b.length);
  }
  function properName(s) { return String(s || '').replace(/^.*\s-\s/, '').toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }).trim(); }

  /* klasifikasi dokumen: struk belanja (keluar), slip isi saldo/setoran/gaji (masuk), bukti transfer antar dompet (transfer); atau bukan struk sama sekali */
  function classify(res, low, ctx, lines) {
    var provs = detectProviders(low), wl = (ctx && ctx.wallets) || [];
    var inS = cnt(RX_IN, low), xfS = cnt(RX_XF, low), outS = cnt(RX_OUT, low) + (res.brandCat ? 3 : 0) + (res.items.length >= 2 ? 2 : 0);
    var sc = 0, kw = cnt(DOCKW, low);
    if (res.total) sc += 2; if (res.date) sc += 1; if (res.time) sc += .5; sc += Math.min(3, kw); if (provs.length) sc += 1; if (res.brandCat) sc += 1;
    res.docScore = sc; res.provs = provs;
    res.valid = !!res.total && sc >= 3.5;
    res.kind = 'out'; res.src = null; res.dst = null; res.why = '';
    provs.forEach(function (p) { p.role = roleOf(low, p); });
    var dst = provs.filter(function (p) { return p.role === 'dst'; })[0], src = provs.filter(function (p) { return p.role === 'src'; })[0];
    function has(p) { return !!(p && wl.some(function (w) { var d = detectProviders(String(w.name || '').toLowerCase())[0]; return w.active !== false && d && d.name === p.name; })); }
    var topup = /isi\s*saldo|top[\s-]?up/.test(low);
    if (xfS > 0 && provs.length) {
      if (!dst) dst = provs.length > 1 ? provs[provs.length - 1] : provs[0];
      if (!src && provs.length > 1) src = provs.filter(function (p) { return p !== dst; })[0];
      res.dst = dst; res.src = src || null;
      var fromB = blockAfter(lines, /^(dari|pengirim|sumber(?:\s*dana)?|from)\b:?/i), toB = blockAfter(lines, /^(ke|kepada|penerima|tujuan|to|beneficiary)\b:?/i), me = ctx && ctx.userName;
      var toMe = sameName(toB, me), fromMe = sameName(fromB, me);
      res.fromName = properName(fromB); res.toName = properName(toB);
      if (toMe && !fromMe) { res.kind = 'in'; res.why = 'Transfer masuk' + (res.fromName ? ' dari ' + res.fromName : ''); }
      else if (fromMe && !toMe) { res.kind = 'out'; res.why = 'Transfer ke ' + (res.toName || 'pihak lain'); }
      else if (src && dst && has(src) && has(dst) && src.name !== dst.name) { res.kind = 'tf'; res.why = 'Bukti transfer antar dompetmu'; }
      else if (topup || dst.type === 'E-wallet' || has(dst)) { res.kind = 'in'; res.weak = !(topup); res.why = topup || dst.type === 'E-wallet' ? 'Isi saldo e-wallet' : /setor/.test(low) ? 'Setoran tunai' : 'Transfer masuk ke rekening'; }
      else { res.kind = 'out'; res.why = 'Transfer ke pihak lain'; res.weak = true; }
    } else if (inS > 0 && inS * 2 >= outS) {
      res.kind = 'in'; res.dst = dst || provs[0] || null; res.why = /gaji|payroll|salary/.test(low) ? 'Slip gaji' : /setor/.test(low) ? 'Setoran tunai' : topup ? 'Isi saldo' : 'Dana masuk';
    } else {
      res.kind = 'out'; res.src = src || provs[0] || null; res.why = 'Struk pembelian';
    }
    /* nama & kategori pemasukan */
    var sn = shortName((res.dst || {}).name);
    res.nameIn = res.fromName && res.kind === 'in' && xfS ? 'Transfer dari ' + res.fromName : /gaji|payroll|salary/.test(low) ? 'Gaji' : /setor/.test(low) ? 'Setor tunai' + (sn ? ' ' + sn : '') : topup ? 'Isi saldo' + (sn ? ' ' + sn : '') : /refund|pengembalian/.test(low) ? 'Pengembalian dana' : 'Transfer masuk' + (sn ? ' ke ' + sn : '');
    if (res.kind === 'tf') res.nameTf = 'Transfer ' + shortName(res.src.name) + ' ke ' + shortName(res.dst.name);
    return res;
  }

  /* dompet pengguna yang cocok dengan penyedia hasil baca */
  function findWallet(wallets, p) {
    if (!p) return null;
    return (wallets || []).filter(function (w) { if (w.active === false) return false; var d = detectProviders(String(w.name || '').toLowerCase())[0]; return d && d.name === p.name; })[0] || null;
  }
  var TYPE_RX = { 'Rekening bank': /bank|rekening/i, 'E-wallet': /e-?wallet|dompet digital/i, 'Uang tunai': /tunai|cash/i };
  function byType(wallets, type) {
    var rx = TYPE_RX[type]; if (!rx) return null;
    var act = (wallets || []).filter(function (w) { return w.active !== false; });
    return act.filter(function (w) { return w.type === type; })[0] || act.filter(function (w) { return rx.test((w.type || '') + ' ' + (w.name || '')); })[0] || null;
  }
  /* aturan: bank → dompet Rekening bank, e-wallet → dompet E-wallet, tunai / tanpa keterangan bayar (pengeluaran) → Uang tunai */
  function pickWallet(res, wallets) {
    var p = res.kind === 'in' ? res.dst : res.src, w;
    if (p) { w = findWallet(wallets, p) || byType(wallets, p.type); return w ? w.id : ''; }
    var t = res.pay === 'ewallet' ? 'E-wallet' : res.pay === 'bank' ? 'Rekening bank' : res.pay === 'cash' ? 'Uang tunai' : (res.kind === 'out' ? 'Uang tunai' : '');
    w = t ? byType(wallets, t) : null; return w ? w.id : '';
  }

  function load(src) {
    return new Promise(function (ok, no) {
      if (window.Tesseract) return ok(window.Tesseract);
      var s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous';
      s.onload = function () { window.Tesseract ? ok(window.Tesseract) : no(new Error('Tesseract tidak tersedia')); };
      s.onerror = function () { no(new Error('Tidak dapat memuat pemindai (periksa koneksi internet).')); };
      document.head.appendChild(s);
    });
  }

  /* ketajaman foto: rata-rata varians Laplacian pada 25% petak paling tajam (struk umumnya banyak area putih) */
  function sharpness(im) {
    var k = Math.min(1, 640 / Math.max(im.width, im.height)), w = Math.max(32, Math.round(im.width * k)), h = Math.max(32, Math.round(im.height * k));
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), i, j;
    for (i = 0; i < w * h; i++) g[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
    var T = 8, tw = Math.floor(w / T), th = Math.floor(h / T), vs = [];
    for (var ty = 0; ty < T; ty++) for (var tx = 0; tx < T; tx++) {
      var s = 0, s2 = 0, n = 0;
      for (j = ty * th + 1; j < (ty + 1) * th - 1; j++) for (i = tx * tw + 1; i < (tx + 1) * tw - 1; i++) {
        var p = j * w + i, l = 4 * g[p] - g[p - 1] - g[p + 1] - g[p - w] - g[p + w]; s += l; s2 += l * l; n++;
      }
      vs.push(s2 / n - (s / n) * (s / n));
    }
    vs.sort(function (a, b) { return b - a; });
    var top = vs.slice(0, Math.max(1, Math.round(vs.length / 4))), sum = 0; top.forEach(function (v) { sum += v; });
    return sum / top.length;
  }

  function prep(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var blur = 1e9; try { blur = sharpness(im); } catch (e) {}
        var k = Math.min(2.2, 1800 / Math.max(im.width, im.height)); if (im.width * k < 900) k = Math.min(3, 900 / im.width);
        var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.35) brightness(1.05)'; x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok({ cv: c, blur: blur });
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('Gambar tidak dapat dibaca.')); };
      im.src = u;
    });
  }
  var BLUR_BAD = 150, BLUR_LOW = 350;   /* ambang varians (dikalibrasi dengan foto struk uji) */

  function flash(el) { if (!el) return; var t = el.closest('label') || el.closest('.fl') || el; t.classList.remove('rc-fill'); void t.offsetWidth; t.classList.add('rc-fill'); setTimeout(function () { t.classList.remove('rc-fill'); }, 1600); }
  function setVal(f, name, v) {
    var el = f.elements[name]; if (!el || v === '' || v == null) return false;
    if (el.tagName === 'SELECT' && ![].some.call(el.options, function (o) { return o.value === String(v); })) return false;
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); flash(el); return true;
  }

  var KIND_L = { out: 'Pengeluaran', 'in': 'Pemasukan', tf: 'Transfer' };
  function apply(f, res) {
    var got = [], type = f.dataset.type || 'out', moved = false;
    if (res.weak && (type === 'in' || type === 'out')) { res.kind = type; res.why = res.why + ' (jenis tab dipertahankan)'; }
    if (res.kind !== type && typeof txSwitch === 'function' && txSwitch(res.kind)) { moved = true; type = res.kind; }
    if (res.total && setVal(f, 'amount', res.total.toLocaleString('id-ID'))) got.push('nominal');
    var nm = type === 'in' ? res.nameIn : type === 'tf' ? res.nameTf : res.merchant;
    if (nm && setVal(f, 'name', nm)) got.push('nama');
    if (res.date && setVal(f, 'date', res.date)) got.push('tanggal');
    if (res.time) { var p = res.time.split(':'); setVal(f, 'hh', p[0]); setVal(f, 'mm', p[1]); }
    if (type !== 'tf' && setVal(f, 'cat', type === 'in' ? res.catIn : res.cat)) got.push('kategori');
    var miss = [];
    if (type === 'tf') {
      var a = findWallet(D.wallets, res.src), b = findWallet(D.wallets, res.dst);
      var a2 = findWallet(D.wallets, res.src) || byType(D.wallets, (res.src || {}).type), b2 = findWallet(D.wallets, res.dst) || byType(D.wallets, (res.dst || {}).type);
      if (a2 && setVal(f, 'wallet', a2.id)) { got.push('dompet asal'); if (window.DKSvc) DKSvc.set(f, 'wallet', res.src.name); }
      if (b2 && setVal(f, 'to', b2.id)) { got.push('dompet tujuan'); if (window.DKSvc) DKSvc.set(f, 'to', res.dst.name); }
    } else {
      var pv = type === 'in' ? res.dst : res.src, w = pickWallet(res, D.wallets);
      if (w && setVal(f, 'wallet', w)) { got.push('dompet'); if (pv && window.DKSvc) { DKSvc.sync(f); if (DKSvc.needs(wal(w)) && DKSvc.set(f, 'wallet', pv.name)) got.push('layanan'); } }
      if (pv && !w) miss.push(pv);
    }
    var memo = type === 'in' ? res.why + (res.dst ? ' · ' + shortName(res.dst.name) : '') : type === 'tf' ? res.why : 'Struk' + (res.merchant ? ' ' + res.merchant : '') + (res.items.length ? ': ' + res.items.join(', ') : '');
    if (setVal(f, 'memo', memo.slice(0, 120))) got.push('memo');
    return { got: got, moved: moved, type: type, miss: miss };
  }

  function note(box, kind, title, text, act) {
    var n = box.querySelector('.rc-note');
    if (!n) { n = document.createElement('div'); n.className = 'rc-note'; n.setAttribute('role', 'status'); box.appendChild(n); }
    n.hidden = false; n.className = 'rc-note ' + kind;
    n.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(text) + '</span>' + (act ? '<button type="button">' + esc(act.label) + '</button>' : '');
    if (act) n.querySelector('button').onclick = act.fn;
    n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
  }
  function mkWallet(f, p, role) {
    var w = { id: uid(), name: p.name, type: p.type, currency: P.currency, initial: 0, color: SW[p.type === 'E-wallet' ? 2 : 1], active: true };
    D.wallets = D.wallets.concat([w]); save('wallets');
    ['wallet', 'to'].forEach(function (n) { var s = f.elements[n]; if (s && s.tagName === 'SELECT') { var cur = s.value; s.innerHTML = txWo(cur); } });
    setVal(f, role, w.id); toast('Dompet ' + shortName(p.name) + ' dibuat');
  }

  function attach() {
    var f = document.getElementById('mf'); if (!f || f.dataset.rc || f.dataset.t) return;
    var tabs = f.querySelector('.tabs'); if (!tabs) return; f.dataset.rc = '1';
    var box = document.createElement('div'); box.className = 'rc-box';
    box.innerHTML = '<button type="button" class="rc-scan"><span class="rc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 9.5h8M8 12.5h8M8 15.5h5"/></svg></span><span class="rc-tx"><b>Unggah atau pindai struk</b><small>Struk belanja, slip isi saldo, atau bukti transfer: jenis, bank/e-wallet, dan isi form terisi otomatis</small></span></button><div class="rc-prog" hidden><i></i></div><input type="file" accept="image/*" hidden>';
    tabs.after(box);
    var btn = box.querySelector('.rc-scan'), inp = box.querySelector('input'), bar = box.querySelector('.rc-prog'), fill = bar.firstChild, lab = box.querySelector('.rc-tx small'), orig = lab.textContent, busy = false;
    btn.onclick = function () { if (!busy) inp.click(); };
    function done() { busy = false; btn.classList.remove('busy'); lab.textContent = orig; setTimeout(function () { bar.hidden = true; fill.style.width = '0'; }, 500); }
    function ocr(cv, blur, force) {
      lab.textContent = 'Memuat pemindai…'; fill.style.width = '14%';
      return load(TESS).then(function (T) {
        return T.recognize(cv, 'ind+eng', { logger: function (m) { if (m && m.status === 'recognizing text') { fill.style.width = (20 + Math.round(m.progress * 75)) + '%'; lab.textContent = 'Membaca… ' + Math.round(m.progress * 100) + '%'; } } });
      }).then(function (r) {
        var ff = document.getElementById('mf') || f, res = parse(r.data.text, { today: new Date(), wallets: D.wallets, userName: (typeof P !== 'undefined' && P && P.name) || '' }), conf = r.data.confidence;
        fill.style.width = '100%';
        if (!res.valid) {
          if (res.docScore < 2.5) note(box, 'bad', 'Ini sepertinya bukan struk atau slip', 'Tidak ditemukan nominal, tanggal, atau kata kunci transaksi. Unggah foto struk belanja, slip isi saldo, atau bukti transfer.');
          else note(box, 'bad', 'Struk belum terbaca jelas', 'Nominal total tidak ditemukan. Foto ulang dengan cahaya cukup, posisi tegak lurus, dan seluruh struk terlihat.');
          return;
        }
        var a = apply(ff, res), msg = [];
        if (a.moved) msg.push('Terdeteksi ' + res.why.toLowerCase() + ', jadi dipindahkan dari tab sebelumnya ke ' + KIND_L[a.type] + '.');
        else msg.push(res.why + ' · ' + KIND_L[a.type] + '.');
        var low = blur < BLUR_LOW || (conf && conf < 55);
        if (low) msg.push('Foto agak buram, periksa lagi angka dan nama sebelum menyimpan.');
        else msg.push('Periksa lagi sebelum menyimpan.');
        var m0 = a.miss[0];
        note(box, low ? 'bad' : 'ok', (a.type === 'in' ? 'Slip' : a.type === 'tf' ? 'Bukti' : 'Struk') + ' terbaca' + (res.total ? ': ' + fmt(res.total, P.currency) : ''), msg.join(' '),
          m0 ? { label: 'Buat dompet ' + shortName(m0.name), fn: function () { mkWallet(ff, m0, a.type === 'in' ? 'wallet' : 'wallet'); note(box, 'ok', 'Dompet ' + shortName(m0.name) + ' dibuat', 'Sudah dipilih pada formulir.'); } } : null);
        if (a.moved) toast('Dipindahkan ke ' + KIND_L[a.type]);
      });
    }
    inp.onchange = function () {
      var file = inp.files && inp.files[0]; inp.value = ''; if (!file) return;
      var n0 = box.querySelector('.rc-note'); if (n0) n0.hidden = true;
      if (!/^image\//.test(file.type)) return note(box, 'bad', 'File bukan gambar', 'Pilih foto struk berformat JPG, PNG, atau HEIC.');
      busy = true; btn.classList.add('busy'); bar.hidden = false; fill.style.width = '6%'; lab.textContent = 'Menyiapkan gambar…';
      try { if (typeof readImg === 'function') readImg(file); } catch (e) {}
      prep(file).then(function (pr) {
        if (pr.blur < BLUR_BAD) {
          note(box, 'bad', 'Foto terlalu buram', 'Teks tidak dapat dibaca. Ambil ulang dengan kamera fokus, cahaya cukup, dan jangan bergerak.', { label: 'Tetap coba baca', fn: function () { if (busy) return; busy = true; btn.classList.add('busy'); bar.hidden = false; n0 = null; ocr(pr.cv, pr.blur, true).catch(fail).then(done); } });
          return;
        }
        return ocr(pr.cv, pr.blur, false);
      }).catch(fail).then(done);
      function fail(e) { note(box, 'bad', 'Struk tidak dapat dipindai', e && e.message ? e.message : 'Coba lagi.'); }
    };
  }

  try {
    var _tx = txModal;
    txModal = function () { var r = _tx.apply(this, arguments); try { attach(); } catch (e) { console.error(e); } return r; };
  } catch (e) {}
  window.DKReceipt = { parse: parse, pickWallet: pickWallet, sharpness: sharpness, detectProviders: detectProviders, thresholds: { bad: BLUR_BAD, low: BLUR_LOW } };
})();
