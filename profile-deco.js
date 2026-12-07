/* DuitKu v17 — nama profil multi-baris, keyboard vs sheet, hiasan hari besar di Profil,
   favorit untuk transaksi yang sudah ada, dan animasi Tanya DuitKu. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var calm = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function $1(s, r) { return (r || doc).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- 1. nama lengkap: satu baris tepat di tengah; dua baris bila panjang ---------- */
  function nameFit() {
    var t = $1('#of textarea[name=name]'); if (!t) return;
    var fld = t.closest('.fld'); if (!fld) return;
    var one = t.value.length ? (function () {
      var cs = getComputedStyle(t), c = doc.createElement('canvas').getContext('2d');
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var avail = t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return c.measureText(t.value).width <= avail;
    })() : true;
    fld.classList.toggle('dk-multi', !one);
    if (!one) { t.style.setProperty('--th', 'auto'); t.style.setProperty('--th', t.scrollHeight + 'px'); } else t.style.removeProperty('--th');
  }
  doc.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('#of textarea[name=name]')) { nameFit(); } });
  window.addEventListener('resize', nameFit);
  new MutationObserver(function () { nameFit(); }).observe(doc.body, { childList: true, subtree: false });
  setTimeout(nameFit, 400); setTimeout(nameFit, 1500);

  /* ---------- 2. keyboard layar: sheet & kunci PIN naik di atas keyboard ---------- */
  var vv = window.visualViewport;
  function kb() {
    var h = vv ? vv.height : innerHeight, off = vv ? vv.offsetTop : 0, k = Math.max(0, Math.round(innerHeight - h - off));
    if (k < 80) k = 0;
    root.style.setProperty('--kb', k + 'px');
    root.style.setProperty('--vvh', Math.round(h) + 'px');
    doc.body.classList.toggle('dk-kb', k > 0);
    if (k > 0) { var a = doc.activeElement; if (a && a.closest && a.closest('#modal, #lock')) setTimeout(function () { try { a.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); } catch (e) {} }, 60); }
  }
  if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); }
  window.addEventListener('resize', kb);
  doc.addEventListener('focusin', function (e) {
    var t = e.target; if (!t.matches || !t.matches('input,select,textarea')) return;
    if (!t.closest('#modal, #lock')) return;
    [120, 320, 600].forEach(function (d) { setTimeout(function () { if (doc.activeElement === t) { kb(); try { t.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (er) {} } }, d); });
  });
  kb();

  /* ---------- 3. Profil: hiasan SVG hari besar ---------- */
  var PAL = {
    natal: ['#7f1d1d', '#166534'], tahunbaru: ['#1e1b4b', '#b45309'], ramadan: ['#064e3b', '#92400e'], fitri: ['#065f46', '#b45309'], adha: ['#14532d', '#78350f'],
    hijriah: ['#0f3d3a', '#a16207'], islam: ['#0f3d3a', '#a16207'], imlek: ['#991b1b', '#b45309'], konghucu: ['#9f1239', '#854d0e'], paskah: ['#5b21b6', '#be185d'], kristen: ['#3730a3', '#0e7490'],
    nyepi: ['#1e293b', '#a16207'], hindu: ['#9a3412', '#a16207'], diwali: ['#7c2d12', '#a21caf'], waisak: ['#92400e', '#0e7490'], buddha: ['#a16207', '#0f766e'],
    merdeka: ['#b91c1c', '#7f1d1d'], nasional: ['#be123c', '#1d4ed8'], buruh: ['#b91c1c', '#1e3a8a'], valentine: ['#9d174d', '#be123c'], ibu: ['#9d174d', '#c2410c'], malam: ['#0f172a', '#4338ca']
  };
  var GROUP = { natal: 'natal', tahunbaru: 'fw', ramadan: 'islam', fitri: 'islam', adha: 'islam', hijriah: 'islam', islam: 'islam', imlek: 'lantern', konghucu: 'lantern', paskah: 'paskah', kristen: 'paskah',
    nyepi: 'diya', hindu: 'diya', diwali: 'diya', waisak: 'lotus', buddha: 'lotus', merdeka: 'flag', nasional: 'flag', buruh: 'flag', valentine: 'heart', ibu: 'heart', malam: 'night' };
  var REL_GRP = { islam: 'Islam', katolik: 'Katolik', kristen: 'Kristen', protestan: 'Kristen', hindu: 'Hindu', buddha: 'Buddha', konghucu: 'Konghucu' };

  /* Adegan SVG (viewBox 360x148). Aturan: elemen beranimasi TIDAK boleh punya atribut transform sendiri
     (animasi CSS menimpa atribut itu), jadi posisi dipasang di <g> luar dan animasi di <g> dalam. */
  var UID = 'hd';
  function G(x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + '">' + inner + '</g>'; }
  function A(cls, d, inner, dur) { return '<g class="' + cls + '" style="animation-delay:' + (d || 0) + 's' + (dur ? ';animation-duration:' + dur + 's' : '') + '">' + inner + '</g>'; }
  var SPK = 'M0-7C.8-2 2-.8 7 0 2 .8.8 2 0 7-.8 2-2 .8-7 0-2-.8-.8-2 0-7z';
  function star(x, y, s, d, c) { return G(x, y, s, A('tw', d, '<path d="' + SPK + '" fill="' + (c || '#fff3c4') + '"/>')); }
  function stars(n, seed, c) {
    var o = '';
    for (var i = 0; i < n; i++) {
      var x = (i * 67 + seed * 31) % 340 + 10, y = (i * 41 + seed * 17) % 92 + 8;
      if (x < 165 && y < 58) continue;                    /* jangan menimpa keterangan di kiri atas */
      o += star(x, y, .5 + (i % 3) * .28, (i % 6) * .45, c);
    }
    return o;
  }
  function glow(x, y, r, c, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity="' + (o || .2) + '"/>'; }
  function lantern(x, y, len, c, d, s) {
    return G(x, y, s || 1, A('sw', d, '<path d="M0 0V' + len + '" stroke="#fcd34d" stroke-width="1.2"/>' +
      G(0, len, 1, '<rect x="-5" y="0" width="10" height="3.4" rx="1.2" fill="#f59e0b"/><ellipse cx="0" cy="15" rx="11" ry="12.5" fill="' + c + '"/>' +
        '<ellipse cx="0" cy="15" rx="11" ry="12.5" fill="url(#' + UID + 'lg)"/>' +
        '<path d="M0 2.6v25M-5.6 4c-3.6 7-3.6 15 0 22M5.6 4c3.6 7 3.6 15 0 22" stroke="rgba(255,236,170,.6)" fill="none" stroke-width="1"/>' +
        '<rect x="-5" y="27" width="10" height="3.2" rx="1.2" fill="#f59e0b"/><path d="M-2.6 30v8M0 30v10M2.6 30v8" stroke="#fbbf24" stroke-width="1.3" stroke-linecap="round"/>')));
  }
  function heart(s) { return '<path d="M0 9S-13 1-13-7a7 7 0 0 1 13-2 7 7 0 0 1 13 2C13 1 0 9 0 9z" transform="scale(' + (s || 1) + ')"/>'; }
  var DEFS = '<defs><radialGradient id="' + UID + 'lg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="' + UID + 'fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>';

  var SCENES = {
    natal: function () {
      var tree = function (x, s, d) {
        return G(x, 138, s, '<path d="M0-74l17 25h-10l19 26h-13l20 26h-66l20-26h-13l19-26h-10z" fill="#15803d"/><path d="M0-74l17 25h-10l19 26h-13l20 26h-12L0-74z" fill="#166534" opacity=".55"/><rect x="-4.5" y="2" width="9" height="12" fill="#7c2d12"/>' +
          A('tw', d, '<circle cx="-7" cy="-30" r="3" fill="#fde047"/>') + A('tw', d + .5, '<circle cx="8" cy="-14" r="3" fill="#f87171"/>') + A('tw', d + 1, '<circle cx="-12" cy="-1" r="3" fill="#60a5fa"/>') + A('pulse', d, '<path d="' + SPK + '" transform="translate(0 -78) scale(1.5)" fill="#fde047"/>'));
      };
      var snow = ''; for (var i = 0; i < 18; i++) snow += '<circle class="fa" style="animation-delay:' + (-i * .42) + 's;animation-duration:' + (5 + i % 4) + 's" cx="' + (i * 20 + 6) + '" cy="-4" r="' + (1.3 + i % 3 * .6) + '" fill="#fff"/>';
      var bulbs = '', cs = ['#fde047', '#f87171', '#60a5fa', '#4ade80']; for (var b = 0; b < 12; b++) { var bx = 14 + b * 30, by = 8 + Math.sin(b / 11 * Math.PI) * 14; bulbs += A('tw', (b % 4) * .4, '<circle cx="' + bx + '" cy="' + (by + 4) + '" r="3" fill="' + cs[b % 4] + '"/>'); }
      var gift = function (x, c1, c2, s) { return G(x, 140, s, '<rect x="-12" y="-18" width="24" height="18" rx="2" fill="' + c1 + '"/><rect x="-2.5" y="-18" width="5" height="18" fill="' + c2 + '"/><rect x="-12" y="-11" width="24" height="4" fill="' + c2 + '"/><path d="M0-18c-8-8-12 0-5 0M0-18c8-8 12 0 5 0" stroke="' + c2 + '" stroke-width="2.4" fill="none"/>'); };
      return DEFS + '<path d="M-4 9Q180 34 364 9" stroke="#fde68a" stroke-width="1.2" fill="none" opacity=".8"/>' + bulbs + stars(5, 2, '#fff') + tree(40, .8, 0) + tree(82, .55, .4) + tree(300, .95, .8) + tree(338, .62, .2) +
        '<path d="M0 134q60-9 120 0t120 0 120 0V148H0z" fill="#f8fafc"/><path d="M0 142q90-8 180 0t180 0V148H0z" fill="#e2e8f0"/>' + gift(262, '#ef4444', '#fde047', .9) + gift(236, '#3b82f6', '#fff', .7) + snow;
    },
    fw: function () {
      var cs = ['#fde047', '#f472b6', '#60a5fa', '#34d399', '#fb923c'];
      var burst = function (x, y, r, k, d) { var o = ''; for (var a = 0; a < 14; a++) { var ang = a * 360 / 14 * Math.PI / 180, c = cs[(a + k) % 5]; o += '<line x1="' + (Math.cos(ang) * r * .35).toFixed(1) + '" y1="' + (Math.sin(ang) * r * .35).toFixed(1) + '" x2="' + (Math.cos(ang) * r).toFixed(1) + '" y2="' + (Math.sin(ang) * r).toFixed(1) + '" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="' + (Math.cos(ang) * r * 1.12).toFixed(1) + '" cy="' + (Math.sin(ang) * r * 1.12).toFixed(1) + '" r="1.6" fill="' + c + '"/>'; } return G(x, y, 1, A('pulse', d, o + '<circle r="3" fill="#fff"/>', 2.6)); };
      var city = '', hs = [34, 52, 28, 64, 40, 22, 56, 36, 48, 26, 60, 32]; for (var i = 0; i < 12; i++) { var h = hs[i], x = i * 30.5 - 2; city += '<rect x="' + x + '" y="' + (148 - h) + '" width="26" height="' + h + '" fill="#0b1026" opacity=".82"/>'; for (var w = 0; w < 3; w++) city += A('tw', (i + w) * .37, '<rect x="' + (x + 4 + w * 7) + '" y="' + (148 - h + 6 + (i * w) % 3 * 9) + '" width="3.4" height="4.4" fill="#fde68a"/>'); }
      return DEFS + stars(10, 1, '#fff') + burst(232, 40, 24, 0, 0) + burst(318, 66, 20, 2, 1) + burst(120, 30, 18, 3, .6) + burst(60, 74, 15, 1, 1.5) + city;
    },
    islam: function () {
      var dome = function (x, s) { return G(x, 148, s, '<path d="M-26 0V-24h52V0z" fill="#052e26"/><path d="M-22-24a22 22 0 0 1 44 0z" fill="#052e26"/><path d="M0-52v-9" stroke="#052e26" stroke-width="2.4"/><path d="M0-61a3.2 3.2 0 1 0 2 5.4 2.6 2.6 0 1 1-2-5.4z" fill="#fde68a"/><rect x="-26" y="-6" width="52" height="3" fill="#064e3b"/>' + A('tw', 0, '<rect x="-3" y="-17" width="6" height="9" rx="3" fill="#fde68a"/>')); };
      var minaret = function (x, s) { return G(x, 148, s, '<rect x="-5" y="-62" width="10" height="62" fill="#052e26"/><path d="M-7-62h14l-7-12z" fill="#052e26"/><rect x="-8" y="-46" width="16" height="3.4" fill="#064e3b"/><circle cx="0" cy="-76" r="2" fill="#fde68a"/>'); };
      var lant = function (x, y, c, d) { return G(x, y, 1, A('sw', d, '<path d="M0 0V14" stroke="#fcd34d" stroke-width="1.2"/><path d="M-6 20a6 6 0 0 1 12 0v8a6 6 0 0 1-12 0z" fill="' + c + '"/><path d="M-6 24h12M0 14v20" stroke="rgba(255,236,170,.6)" fill="none" stroke-width=".9"/><rect x="-4" y="13" width="8" height="3" rx="1" fill="#f59e0b"/><circle cx="0" cy="24" r="12" fill="#fde047" opacity=".18"/>')); };
      return DEFS + stars(14, 3, '#fff3c4') + A('fl', 0, glow(296, 46, 44, '#fde68a', .13) + '<path d="M300 14a32 32 0 1 0 22 54 26 26 0 1 1-22-54z" fill="#fde68a"/><path d="M300 14a32 32 0 1 0 22 54 26 26 0 1 1-22-54z" fill="#fff" opacity=".22" transform="translate(-2 -2)"/>') +
        star(334, 30, 1.2, .2, '#fff') + lant(196, 0, '#f59e0b', 0) + lant(236, 0, '#ef4444', .8) + lant(160, 0, '#22c55e', 1.5) +
        '<path d="M0 148V122q22-18 44 0V108q10-14 20 0v14q20-12 40 0v26z" fill="#052e26" opacity=".85"/>' + dome(292, .95) + minaret(246, .85) + minaret(338, .85) + '<rect y="140" width="360" height="8" fill="#03221c"/>';
    },
    lantern: function () {
      var cs = ['#dc2626', '#ef4444', '#b91c1c'], l = ''; [[175, 8, 16], [215, 0, 30], [255, 4, 14], [295, 0, 26], [335, 6, 12]].forEach(function (p, i) { l += lantern(p[0], p[1], p[2], cs[i % 3], i * .45, .9); });
      var cloud = function (x, y, s) { return G(x, y, s, '<path d="M-30 0a10 10 0 0 1 12-9 13 13 0 0 1 24-3 11 11 0 0 1 14 8 8 8 0 0 1 4 4z" fill="none" stroke="#fde68a" stroke-width="1.6" opacity=".4"/>'); };
      var coin = function (x, d) { return G(x, 124, 1, A('rise', d, '<circle r="7" fill="#fbbf24"/><circle r="5" fill="none" stroke="#b45309" stroke-width=".8"/><rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="none" stroke="#b45309" stroke-width="1"/>')); };
      var blossom = function (x, y, s) { var o = ''; for (var a = 0; a < 5; a++) o += '<ellipse cx="0" cy="-5" rx="3.4" ry="5" fill="#fbcfe8" transform="rotate(' + a * 72 + ')"/>'; return G(x, y, s, o + '<circle r="2.2" fill="#fde047"/>'); };
      return DEFS + cloud(40, 100, 1.1) + cloud(120, 122, .9) + cloud(330, 112, 1) + '<path d="M0 90q50-12 90 8t60 0" stroke="#7c2d12" stroke-width="3" fill="none" opacity=".7"/>' + blossom(30, 88, 1.1) + blossom(62, 96, .9) + blossom(100, 92, 1.2) + blossom(132, 98, .8) + stars(6, 6, '#fde68a') +
        '<path d="M-5 6H365" stroke="#fbbf24" stroke-width="1.4" opacity=".7"/>' + l + coin(30, 0) + coin(95, 1) + coin(250, .5) + coin(325, 1.4);
    },
    paskah: function () {
      var egg = function (x, y, c1, c2, d) { return G(x, y, 1, A('fl', d, '<path d="M0-18c8 0 13 13 13 22a13 13 0 0 1-26 0c0-9 5-22 13-22z" fill="' + c1 + '"/><path d="M-12 2q6-5 12 0t12 0" stroke="' + c2 + '" stroke-width="2.6" fill="none"/><circle cx="-4" cy="-6" r="1.8" fill="' + c2 + '"/><circle cx="5" cy="-9" r="1.8" fill="' + c2 + '"/>')); };
      var tulip = function (x, c) { return G(x, 144, 1, '<path d="M0 0V-18" stroke="#166534" stroke-width="2"/><path d="M-5-18c0-8 3-10 5-12 2 2 5 4 5 12z" fill="' + c + '"/>'); };
      var rays = ''; for (var a = 0; a < 12; a++) rays += '<path d="M0 0L-5-70h10z" fill="#fff" opacity=".14" transform="rotate(' + a * 30 + ')"/>';
      return DEFS + G(300, 62, 1, A('spin', 0, rays, 50)) + glow(300, 62, 40, '#fff', .16) + stars(8, 5, '#fff') +
        '<path d="M290 36h20v22h18v20h-18v34h-20V78h-18V58h18z" fill="#fff8dc" transform="translate(0 -6)"/>' + A('pulse', 0, '<circle cx="300" cy="60" r="3" fill="#fff" opacity=".0"/>') +
        '<path d="M0 124q60-18 130-4t130-6q60-6 100 6V148H0z" fill="#16a34a" opacity=".9"/><path d="M0 136q80-12 170-2t190 0V148H0z" fill="#15803d"/>' + egg(60, 124, '#f9a8d4', '#fff', 0) + egg(262, 128, '#93c5fd', '#fff', .9) + egg(30, 134, '#fde68a', '#f472b6', 1.7) + egg(336, 132, '#c4b5fd', '#fff', .4) + tulip(100, '#f472b6') + tulip(112, '#fb7185') + tulip(244, '#facc15') + tulip(232, '#f472b6');
    },
    diya: function () {
      var d = function (x, y, s, dl) { return G(x, y, s, '<path d="M-22 0h44c0 14-10 24-22 24S-22 14-22 0z" fill="#b45309"/><path d="M-22 0h44" stroke="#fbbf24" stroke-width="2.5"/>' + A('pulse', dl, '<circle cy="-12" r="26" fill="#fbbf24" opacity=".2"/><path d="M0-32c9 9 11 18 0 28-11-10-9-19 0-28z" fill="#fb923c"/><path d="M0-23c4 5 5 10 0 15-5-5-4-10 0-15z" fill="#fde047"/>')); };
      var gate = function (x, s) { return G(x, 148, s, '<path d="M-34 0V-52l8-6h14l5 8v50zM34 0V-52l-8-6H12l-5 8v50z" fill="#1c1917" opacity=".88"/><path d="M-34-30h27M34-30H7M-34-14h27M34-14H7" stroke="#3b2f2a" stroke-width="2"/><path d="M-14-58l-4-10M14-58l4-10" stroke="#1c1917" stroke-width="3"/>'); };
      return DEFS + stars(16, 2, '#fff') + G(298, 46, 1, A('spin', 0, '<circle r="38" fill="none" stroke="#fde68a" stroke-width="1.6" stroke-dasharray="3 7" opacity=".5"/>', 40)) + glow(298, 46, 34, '#fff7d6', .14) + '<circle cx="298" cy="46" r="22" fill="#fff7d6"/><circle cx="291" cy="40" r="4" fill="#e8dfb8" opacity=".6"/><circle cx="305" cy="52" r="3" fill="#e8dfb8" opacity=".5"/>' +
        '<path d="M0 148V126q60-14 120-4t120-6 120 8V148z" fill="#14100e" opacity=".85"/>' + gate(268, .8) + gate(330, .5) + d(36, 112, 1, 0) + d(88, 120, .8, .5) + d(250, 126, .6, 1);
    },
    lotus: function () {
      var lotus = function (x, y, s, d) { var p = '', cols = ['#f9a8d4', '#f472b6', '#fbcfe8']; [[-52, 0], [52, 0], [-30, -1], [30, -1]].forEach(function (a, i) { p += '<path d="M0 0C-12-8-10-26 0-38c10 12 12 30 0 38z" fill="' + cols[i % 3] + '" transform="rotate(' + a[0] + ')"/>'; }); return G(x, y, s, A('fl', d, p + '<path d="M0 0C-9-8-8-26 0-36c8 10 9 28 0 36z" fill="#fce7f3"/><circle cy="-4" r="4" fill="#fde047"/>')); };
      var stupa = function (x, s) { return G(x, 120, s, '<path d="M-46 0v-8h92v8zM-38-8v-8h76v8zM-30-16v-8h60v8z" fill="#0f3f3a" opacity=".9"/><path d="M-18-24a18 18 0 0 1 36 0z" fill="#0f3f3a" opacity=".9"/><path d="M0-42v-16" stroke="#0f3f3a" stroke-width="3"/><path d="M-5-52h10M-3.5-47h7" stroke="#fde68a" stroke-width="1.6"/>'); };
      var fly = ''; for (var i = 0; i < 9; i++) fly += G(20 + i * 40, 128, 1, A('rise', -i * .4, '<circle r="2.2" fill="#fde68a"/><circle r="5" fill="#fde68a" opacity=".25"/>')); 
      return DEFS + stars(10, 7, '#fff') + glow(296, 48, 46, '#fde68a', .12) + '<circle cx="296" cy="48" r="26" fill="#fff7d6" opacity=".92"/>' + stupa(300, .75) +
        '<path d="M0 118q45-8 90 0t90 0 90 0 90 0V148H0z" fill="#0e7490" opacity=".7"/><path d="M0 130q45-7 90 0t90 0 90 0 90 0V148H0z" fill="#115e59" opacity=".85"/>' + lotus(60, 130, .8, 0) + lotus(180, 134, 1, .9) + lotus(310, 132, .75, 1.7) + fly;
    },
    flag: function () {
      var f = ''; for (var i = 0; i < 10; i++) { var x = 8 + i * 38, y = 6 + Math.sin(i / 9 * Math.PI) * 24; f += G(x, y, 1, A('sw', i * .2, '<path d="M-14 0h28v30l-14-9-14 9z" fill="' + (i % 2 ? '#fff' : '#ef4444') + '"/>')); }
      var flag = G(300, 12, 1, '<rect x="-1.5" y="0" width="3" height="126" rx="1.5" fill="#e5e7eb"/><circle cy="-1" r="3.4" fill="#fbbf24"/>' + A('sw', 0, '<path d="M1.5 4h36q-8 8 0 16t-0 16H1.5z" fill="#ef4444"/><path d="M1.5 20h36q-8 8 0 16t-0 0H1.5z" fill="#fff"/>', 3.2));
      return DEFS + '<path d="M-5 8Q180 66 365 8" stroke="#fde68a" stroke-width="1.6" fill="none"/>' + f + stars(8, 9, '#fff') + flag +
        '<path d="M0 148V128q50-16 110-4t120-2 130 6V148z" fill="#7f1d1d" opacity=".55"/><path d="M0 148V138q80-10 170-2t190 0V148z" fill="#450a0a" opacity=".6"/>';
    },
    heart: function () {
      var h = ''; for (var i = 0; i < 12; i++) h += G(i * 31 + 14, 128 - i % 3 * 10, 1, A('rise', -i * .35, '<g fill="' + (i % 2 ? '#fb7185' : '#fda4af') + '">' + heart(.6 + i % 4 * .22) + '</g>', 3 + i % 3));
      return DEFS + stars(6, 4, '#fff') + glow(298, 54, 46, '#fff', .12) + G(298, 54, 3, A('pulse', 0, '<g fill="#fff" opacity=".92">' + heart(1) + '</g>')) + G(298, 54, 1.7, '<g fill="#fb7185" opacity=".55">' + heart(1) + '</g>') + h;
    },
    night: function () {
      return DEFS + stars(18, 6, '#fff') + A('fl', 0, '<circle cx="300" cy="44" r="22" fill="#fde68a" opacity=".95"/><circle cx="292" cy="38" r="22" fill="#4338ca" opacity=".9"/>') + '<path d="M0 120q45-24 90 0t90 0 90 0 90 0V148H0z" fill="#1e1b4b" opacity=".55"/><path d="M0 132q45-18 90 0t90 0 90 0 90 0V148H0z" fill="#0f172a" opacity=".6"/>';
    }
  };

  function nextHoliday(rel) {
    var H = window.DKHol; if (!H) return null;
    var now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12), best = null, pref = REL_GRP[rel] || null;
    [now.getFullYear(), now.getFullYear() + 1].forEach(function (y) { H.all(y).forEach(function (h) {
      var d = Math.round((h.date - t0) / 864e5); if (d < 0) return;
      var score = d - (pref && h.grp && h.grp.indexOf(pref) >= 0 ? 9 : 0);
      if (!best || score < best.score) best = { h: h, d: d, score: score };
    }); });
    return best;
  }
  function decoFor() {
    var H = window.DKHol, P_ = null; try { P_ = P; } catch (e) {}
    var rel = P_ && P_.religion, pick = null, key = 'malam', title = '', sub = '', party = false;
    try { pick = H && H.pick(new Date()); } catch (e) {}
    if (pick) {
      key = pick.themes[0]; var m = pick.main;
      title = pick.names.join(' & ');
      sub = m.d === 0 ? 'Hari ini' : m.d < 0 ? 'Sedang berlangsung' : m.d + ' hari lagi'; party = m.d === 0;
    } else {
      var n = nextHoliday(rel);
      if (n) { key = n.h.theme; title = n.h.name; sub = n.d === 0 ? 'Hari ini' : 'H-' + n.d; }
    }
    if (!PAL[key]) key = 'malam';
    var g = GROUP[key] || 'night', c = PAL[key];
    var sceneFn = SCENES[g] || SCENES.night, svg = '<svg class="sc" viewBox="0 0 360 148" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g transform="translate(-358 0)">' + sceneFn() + '</g><g transform="translate(358 0)">' + sceneFn() + '</g><g>' + sceneFn() + '</g></svg>';
    var pop = party && H && H.icon ? '<svg class="pop" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">' + H.icon('popper', 14).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>' : '';
    var cap = title ? '<span class="cap"><b>' + esc(title) + '</b><small>' + pop + esc(sub) + '</small></span>' : '';
    return '<div class="pf-deco" style="--d1:' + c[0] + ';--d2:' + c[1] + '" role="img" aria-label="' + esc(title || 'Hiasan') + '">' + svg + cap + '</div>';
  }
  function decorate() { try { var h = $1('#modal .pf-head'); if (h && !h.querySelector('.pf-deco')) h.insertAdjacentHTML('afterbegin', decoFor()); } catch (e) { console.error(e); } }
  new MutationObserver(decorate).observe(doc.body, { childList: true, subtree: true });
  if (typeof window.DKProfileView === 'function') {
    var _pv = window.DKProfileView;
    window.DKProfileView = function () {
      var r = _pv.apply(this, arguments);
      try { var h = $1('#modal .pf-head'); if (h && !h.querySelector('.pf-deco')) h.insertAdjacentHTML('afterbegin', decoFor()); } catch (e) { console.error(e); }
      return r;
    };
  }

  /* ---------- 4. Favorit: bisa untuk transaksi yang sudah ada ---------- */
  var STAR = '<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3.4l2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.6 6.9 19.4l1-5.8L3.7 9.5l5.8-.8z"/></svg>';
  function fkey(type, name) { return type + '|' + String(name || '').trim().toLowerCase(); }
  function findTx(id) { try { return D.tx.filter(function (x) { return x.id === id; })[0]; } catch (e) { return null; } }
  function isFav(t) { try { return t && t.type !== 'tf' && (D.favs || []).some(function (x) { return fkey(x.type, x.name) === fkey(t.type, t.name); }); } catch (e) { return false; } }
  function burst(el) {
    if (calm()) return; var b = doc.createElement('span'); b.className = 'dk-burst';
    for (var i = 0; i < 8; i++) { var a = i * 45 * Math.PI / 180, r = 18 + (i % 2) * 6, s = doc.createElement('i'); s.style.setProperty('--x', Math.cos(a) * r + 'px'); s.style.setProperty('--y', Math.sin(a) * r + 'px'); s.style.background = i % 2 ? '#ffcc00' : '#fff1a8'; b.appendChild(s); }
    el.appendChild(b); setTimeout(function () { b.remove(); }, 700);
  }
  function setFav(t, on) {
    D.favs = (D.favs || []).filter(function (x) { return fkey(x.type, x.name) !== fkey(t.type, t.name); });
    if (on) { D.favs.unshift({ id: uid(), type: t.type, name: t.name, amount: t.amount, cat: t.cat || '', wallet: t.wallet, memo: t.memo || '' }); D.favs = D.favs.slice(0, 12); }
    save('favs');
  }
  function paint(btn, on) {
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var lbl = btn.querySelector('span:not(.dk-burst)'); if (lbl) lbl.textContent = on ? 'Difavoritkan' : 'Tambah ke favorit';
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); if (on) burst(btn);
  }
  function toggle(id) {
    var t = findTx(id); if (!t || t.type === 'tf') { toast('Transfer tidak bisa dijadikan favorit.'); return null; }
    var on = !isFav(t); setFav(t, on); return on;
  }
  try {
    var _row = txRow;
    txRow = function (t) {
      var h = _row.apply(this, arguments);
      if (!t || t.type === 'tf') return h;
      var on = isFav(t), b = '<button type="button" class="trow-fav' + (on ? ' on' : '') + '" data-favtx="' + esc(t.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Hapus dari favorit' : 'Tambah ke favorit') + '">' + STAR + '</button>';
      var i = h.lastIndexOf('</div>'); return i < 0 ? h : h.slice(0, i) + b + h.slice(i);
    };
  } catch (e) { console.error(e); }
  try {
    var _det = txDetail;
    txDetail = function (id) {
      var r = _det.apply(this, arguments);
      try {
        var t = findTx(id), mb = $1('#modal .mb'); if (t && t.type !== 'tf' && mb && !$1('#modal .fav-detail')) {
          var on = isFav(t); mb.insertAdjacentHTML('beforebegin', '<button type="button" class="fav-detail' + (on ? ' on' : '') + '" data-favtx="' + esc(id) + '" aria-pressed="' + on + '">' + STAR + '<span>' + (on ? 'Difavoritkan' : 'Tambah ke favorit') + '</span></button>');
        }
      } catch (e) { console.error(e); }
      return r;
    };
  } catch (e) { console.error(e); }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-favtx]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var on = toggle(b.dataset.favtx); if (on === null) return;
    paint(b, on);
    doc.querySelectorAll('[data-favtx="' + b.dataset.favtx + '"]').forEach(function (o) { if (o !== b) { o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); var l = o.querySelector('span:not(.dk-burst)'); if (l) l.textContent = on ? 'Difavoritkan' : 'Tambah ke favorit'; } });
    var row = b.closest('.fp-item'); if (row) row.classList.toggle('is-fav', on);
  }, true);

  /* halaman Alat Bantu: tombol "+ Dari transaksi" */
  try {
    var _tools = R.tools;
    R.tools = function () {
      var h = _tools.apply(this, arguments);
      return String(h).replace('<h2>Transaksi favorit</h2>', '<div class="row sp"><h2>Transaksi favorit</h2><button type="button" class="btn sm" data-favpick>+ Dari transaksi</button></div>');
    };
  } catch (e) { console.error(e); }
  function pickModal() {
    var list = []; try { list = D.tx.filter(function (t) { return t.type !== 'tf'; }).slice().sort(function (a, b) { return (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')); }).slice(0, 60); } catch (e) {}
    var body = list.length ? '<p class="muted sm">Ketuk bintang pada transaksi yang ingin dijadikan favorit.</p><div class="fp-list">' + list.map(function (t) {
      var h = txRow(t); return '<div class="fp-item">' + h.replace('data-act="detail"', 'data-nodetail="1"') + '</div>';
    }).join('') + '</div>' : '<p class="fp-empty">Belum ada transaksi. Catat transaksi dulu, lalu pilih yang ingin difavoritkan.</p>';
    openModal('Pilih dari transaksi', body + '<div class="mb"><button type="button" class="btn" id="fpDone">Selesai</button></div>', null);
    var d = $1('#fpDone'); if (d) d.onclick = function () { closeModal(); setTimeout(function () { try { render(); } catch (e) {} }, 120); };
  }
  doc.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-favpick]')) { e.preventDefault(); pickModal(); } });

  /* ---------- 5. Tanya DuitKu: animasi ---------- */
  var SP = '<svg class="ic-sp %c" viewBox="-7 -7 14 14" aria-hidden="true"><path d="M0-6l1.7 4 4.3.4-3.3 2.9 1 4.2L0 3 -3.7 5.5l1-4.2L-6 -1.6l4.3-.4z" fill="currentColor"/></svg>';
  function dress(card) {
    if (!card || card.dataset.fx) return; card.dataset.fx = '1';
    ['o1', 'o2', 'o3'].forEach(function (c) { var o = doc.createElement('span'); o.className = 'ic-orb ' + c; o.setAttribute('aria-hidden', 'true'); card.insertBefore(o, card.firstChild); });
    var lg = $1('.ic-logo', card); if (lg) lg.insertAdjacentHTML('beforeend', SP.replace('%c', 's1') + SP.replace('%c', 's2') + SP.replace('%c', 's3'));
    card.querySelectorAll('.ic-sugs .ic-chip').forEach(function (c, i) { c.style.setProperty('--k', Math.min(i, 12)); });
  }
  function typeText(row) {
    var b = row.querySelector('.ic-b'); if (!b || calm()) return;
    var tgt = b.querySelector('.ic-sum') || b.querySelector('p'); if (!tgt || tgt.children.length) return;
    var full = tgt.textContent; if (!full || full.length > 260) return;
    tgt.textContent = ''; tgt.classList.add('ic-caret');
    var i = 0, step = Math.max(1, Math.ceil(full.length / 70)), sc = $1('#icScroll');
    (function tick() {
      i = Math.min(full.length, i + step); tgt.textContent = full.slice(0, i);
      if (sc && sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140) sc.scrollTop = sc.scrollHeight;
      if (i < full.length) setTimeout(tick, 16); else { tgt.classList.remove('ic-caret'); tgt.textContent = full; }
    })();
  }
  function watch() {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.id === 'ichat' || (n.querySelector && n.querySelector('#ichat'))) dress($1('#ichat'));
          if (m.target && m.target.id === 'icScroll' && n.classList.contains('ic-row') && !n.dataset.fx) {
            n.dataset.fx = '1'; n.classList.add('ic-new');
            if (n.classList.contains('ic-a') && !n.classList.contains('ic-typing')) typeText(n);
          }
        });
      });
    }).observe(doc.body, { childList: true, subtree: true });
    dress($1('#ichat'));
  }
  doc.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'icForm') return;
    var b = e.target.querySelector('.ic-send'); if (b) { b.classList.remove('fly'); void b.offsetWidth; b.classList.add('fly'); setTimeout(function () { b.classList.remove('fly'); }, 600); }
  }, true);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch); else watch();
})();
