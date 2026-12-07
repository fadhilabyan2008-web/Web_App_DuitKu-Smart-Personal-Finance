/* DuitKu Mini Games — peluncur game, kerangka layar penuh, dan Coin Catcher.
   Money Tycoon ada di tycoon.js. Semua koin/skor bersifat virtual dan tidak terhubung ke saldo atau transaksi DuitKu. */
(function () {
  'use strict';
  var GK = 'duitku_game_data';
  function gload() { try { var o = JSON.parse(localStorage.getItem(GK)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function gsave(o) { try { localStorage.setItem(GK, JSON.stringify(o)); } catch (e) {} }
  /* data game lama (sudah tidak ada) dibersihkan dari penyimpanan */
  (function () { var g = gload(); if (g.bb || 'sound' in g) { delete g.bb; delete g.sound; gsave(g); } })();

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtN(n) {
    n = Math.floor(Math.max(0, n));
    if (n < 1000) return String(n);
    var u = [['T', 1e12], ['M', 1e9], ['jt', 1e6], ['rb', 1e3]];
    for (var i = 0; i < u.length; i++) {
      if (n >= u[i][1]) {
        var x = n / u[i][1], s = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
        if (s.indexOf('.') > -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
        return s.replace('.', ',') + ' ' + u[i][0];
      }
    }
    return String(n);
  }

  var I = {
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    music: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    sfx: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.4 5c2 0 3.5 1 4.3 2.4h2.6C14.1 6 15.600 5 17.600 5 21 5 23 8.400 21.600 11.700 19.500 16.400 12 21 12 21z" fill="currentColor"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9.500 18h5"/></svg>',
    target: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    rot: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    fit: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/></svg>',
    coin: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="10" fill="#ffd60a"/><circle cx="12" cy="12" r="7.200" fill="none" stroke="#c99700" stroke-width="1.600"/><path d="M12 7v10M14.500 9.300c-.6-.8-1.400-1.200-2.500-1.200-1.400 0-2.400.7-2.400 1.800s1 1.500 2.400 1.900c1.500.4 2.500.8 2.500 1.900s-1 1.800-2.500 1.800c-1 0-1.900-.4-2.500-1.200" fill="none" stroke="#a37400" stroke-width="1.500" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.100-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.100a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.100a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var GAMES = {}, layer = null, active = null, stageEl = null;
  var api = {
    sfx: function (n, v) { if (window.DKAudio) DKAudio.sfx(n, v); },
    music: function (n) { if (window.DKAudio) DKAudio.play(n); },
    stopMusic: function () { if (window.DKAudio) DKAudio.stop(); },
    load: gload, save: gsave, esc: esc, fmtN: fmtN, icon: I,
    close: function () { closeGame(); }
  };

  function shellHtml(def) {
    var a = window.DKAudio ? DKAudio.state() : { music: false, sfx: false };
    return '<header class="gl-bar"><button type="button" class="gl-back" data-g="close" aria-label="Kembali ke Mini Games">' + I.back + '<span>Mini Games</span></button><b class="gl-title">' + esc(def.title) + '</b>' +
      '<div class="gl-ctl"><button type="button" class="gl-ic' + (a.music ? ' on' : '') + '" data-g="music" aria-label="Musik" aria-pressed="' + a.music + '">' + I.music + '</button><button type="button" class="gl-ic' + (a.sfx ? ' on' : '') + '" data-g="sfx" aria-label="Efek suara" aria-pressed="' + a.sfx + '">' + I.sfx + '</button></div></header><div class="gl-stage" id="glStage"></div>';
  }
  function syncAudioBtns() {
    if (!layer || !window.DKAudio) return;
    var a = DKAudio.state();
    [['music', a.music], ['sfx', a.sfx]].forEach(function (p) { var b = layer.querySelector('[data-g="' + p[0] + '"]'); if (b) { b.classList.toggle('on', p[1]); b.setAttribute('aria-pressed', p[1]); } });
  }
  function onLayerClick(e) {
    var b = e.target.closest && e.target.closest('[data-g]'); if (!b || !layer || !layer.contains(b)) return;
    var k = b.dataset.g;
    if (k === 'close') { requestClose(); return; }
    if (k === 'music') { DKAudio.toggle('music'); DKAudio.unlock(); syncAudioBtns(); if (DKAudio.state().music && active && active.def.musicTrack && active.def.wantsMusic && active.def.wantsMusic()) DKAudio.play(active.def.musicTrack); return; }
    if (k === 'sfx') { var on = DKAudio.toggle('sfx'); syncAudioBtns(); if (on) DKAudio.sfx('click'); return; }
    if (active && active.def.onClick) active.def.onClick(b, e);
  }
  function onKey(e) {
    if (!layer) return;
    if (e.key === 'Escape') { if (active && active.def.onEscape && active.def.onEscape()) return; requestClose(); }
  }
  function requestClose() {
    if (window.DKNav && DKNav.has('game')) DKNav.back('game'); else closeNow();
  }
  function openGame(id) {
    var def = GAMES[id]; if (!def || layer) return;
    layer = document.createElement('div'); layer.id = 'gl'; layer.className = 'gl gl-' + id;
    layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', def.title);
    layer.innerHTML = shellHtml(def);
    document.body.appendChild(layer); document.documentElement.classList.add('gl-open');
    stageEl = layer.querySelector('#glStage'); active = { id: id, def: def };
    layer.addEventListener('click', onLayerClick);
    document.addEventListener('keydown', onKey);
    if (window.DKNav) DKNav.push('game', closeNow, function () { try { return !!(active && active.def.onBack && active.def.onBack()); } catch (e) { return false; } });
    if (window.DKAudio) DKAudio.unlock();
    def.mount(stageEl, api);
  }
  function closeNow() {
    if (!layer) return;
    try { if (active && active.def.unmount) active.def.unmount(); } catch (e) { console.error(e); }
    if (window.DKAudio) DKAudio.stop();
    document.removeEventListener('keydown', onKey);
    layer.remove(); layer = null; active = null; stageEl = null;
    document.documentElement.classList.remove('gl-open');
    try { if (typeof page !== 'undefined' && page === 'game' && typeof render === 'function') render(); } catch (e) {}
  }
  function closeGame() { requestClose(); }

  /* ============ Peluncur: halaman Mini Games ============ */
  /* sampul kartu: digambar dengan kode (SVG), tanpa berkas gambar */
  function svgWallet(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
      '<ellipse cx="38" cy="56" rx="42" ry="5" fill="#000" opacity=".22"/>' +
      '<rect y="-8" width="76" height="58" rx="16" fill="url(#cvWy)" stroke="#c2710c" stroke-width="3"/>' +
      '<rect x="5" y="-5" width="66" height="11" rx="8" fill="#fff" opacity=".35"/>' +
      '<rect x="-2" y="-16" width="80" height="16" rx="8" fill="#e59a05" stroke="#c2710c" stroke-width="2.500"/>' +
      '<path d="M12 40 L24 32 L33 36 L46 26" fill="none" stroke="#a65a06" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="42" y="16" width="38" height="22" rx="11" fill="#fff" stroke="#c2710c" stroke-width="2.500"/><circle cx="61" cy="27" r="4.400" fill="#f5b301"/>' +
      '<ellipse cx="28" cy="13" rx="3.800" ry="4.800" fill="#5a3205"/><ellipse cx="46" cy="13" rx="3.800" ry="4.800" fill="#5a3205"/><circle cx="29" cy="11.400" r="1.300" fill="#fff"/><circle cx="47" cy="11.400" r="1.300" fill="#fff"/></g>';
  }
  function svgCoin(x, y, r) { return '<g><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#cvWg)" stroke="#a8730a" stroke-width="2.500"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.62) + '" fill="none" stroke="#a8730a" stroke-opacity=".5" stroke-width="1.500"/><text x="' + x + '" y="' + (y + r * 0.32) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="' + (r * 0.85) + '" font-weight="800" fill="#7a5200">Rp</text></g>'; }
  var CC_RESTART = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  var CC_EXIT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5M15 12H4"/></svg>';
  var CC_TROPHY = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/></svg>';
  var CV_DEFS = '<defs><linearGradient id="cvWy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#f2a900"/></linearGradient><linearGradient id="cvWb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a74a3"/><stop offset="1" stop-color="#1c3f61"/></linearGradient><linearGradient id="cvWg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0a500"/></linearGradient></defs>';
  function skylineSvg(seed, base, hmin, hmax, col, win, a0) {
    var o = '', x = -10, r = seed;
    function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    while (x < 330) {
      var w = 18 + rnd() * 26, h = hmin + rnd() * (hmax - hmin), y = base - h;
      o += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (h + 2).toFixed(1) + '" fill="' + col + '"/>';
      if (rnd() < 0.3) o += '<rect x="' + (x + w * 0.3).toFixed(1) + '" y="' + (y - 14).toFixed(1) + '" width="' + (w * 0.4).toFixed(1) + '" height="15" fill="' + col + '"/><rect x="' + (x + w / 2 - 0.5).toFixed(1) + '" y="' + (y - 28).toFixed(1) + '" width="1.200" height="14" fill="' + col + '"/>';
      for (var wy = y + 6; wy < base - 8; wy += 9) for (var wx = x + 4; wx < x + w - 6; wx += 7) if (rnd() < 0.72) o += '<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="3.500" height="5" fill="' + win + '" opacity="' + a0 + '"/>';
      x += w + 1 + rnd() * 3;
    }
    return o;
  }
  function stallSvg(x, w, h, body, trim, a, b, label) {
    var o = '<g transform="translate(' + x + ' 178)"><rect width="' + w + '" height="-' + h + '" /></g>';
    o = '<g transform="translate(' + x + ' 176)"><rect x="0" y="' + (-h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + body + '" stroke="#000" stroke-opacity=".15"/><rect x="-2" y="' + (-h - 4) + '" width="' + (w + 4) + '" height="6" fill="' + trim + '"/>';
    o += '<rect x="' + (w * 0.14) + '" y="' + (-h + 4) + '" width="' + (w * 0.72) + '" height="9" rx="1.500" fill="#fff" opacity=".92"/><text x="' + (w / 2) + '" y="' + (-h + 11.200) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="6.200" font-weight="800" fill="#5a3a1a">' + label + '</text>';
    for (var i = 0; i < 5; i++) o += '<path d="M' + (-2 + i * (w + 4) / 5) + ' ' + (-h + 15) + 'h' + ((w + 4) / 5) + 'v7a' + ((w + 4) / 10) + ' ' + ((w + 4) / 10) + ' 0 0 1 -' + ((w + 4) / 5) + ' 0z" fill="' + (i % 2 ? b : a) + '"/>';
    o += '<rect x="' + (w * 0.12) + '" y="' + (-h + 28) + '" width="' + (w * 0.46) + '" height="' + (h - 28) + '" fill="#bfe3f7"/><rect x="' + (w * 0.64) + '" y="' + (-h + 28) + '" width="' + (w * 0.24) + '" height="' + (h - 28) + '" fill="#7a4a21"/></g>';
    return o;
  }
  var ART_COIN = '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + CV_DEFS + '<defs><linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eb6f2"/><stop offset=".6" stop-color="#bfe3fb"/><stop offset="1" stop-color="#fff1cf"/></linearGradient><radialGradient id="cvSun" cx=".8" cy=".18" r=".4"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="320" height="200" fill="url(#cvSky)"/><rect width="320" height="200" fill="url(#cvSun)"/>' +
    '<g fill="#fff" opacity=".85"><ellipse cx="58" cy="36" rx="28" ry="8"/><ellipse cx="76" cy="30" rx="18" ry="7"/><ellipse cx="238" cy="58" rx="24" ry="7"/></g>' +
    skylineSvg(7, 178, 50, 105, '#a9bdd1', '#e9f4ff', 0.55) + skylineSvg(23, 178, 36, 80, '#8b9db3', '#d6e8fa', 0.6) +
    '<rect y="176" width="320" height="24" fill="#7d8794"/><rect y="176" width="320" height="2" fill="#fff" opacity=".25"/>' +
    stallSvg(4, 40, 46, '#fde3a6', '#d9954a', '#ef4444', '#fff', 'TOKO') + stallSvg(48, 40, 50, '#e6f7ee', '#1fa971', '#1fa971', '#fff', 'APOTEK') +
    stallSvg(276, 40, 46, '#cfeedd', '#7a5238', '#8b5a2b', '#f5e6c8', 'KAFE') + stallSvg(232, 40, 50, '#ffd9cc', '#c8372d', '#d7263d', '#fff4e0', 'RESTO') +
    svgCoin(112, 34, 11) + svgCoin(176, 66, 11) + svgCoin(224, 24, 10) + '<rect x="200" y="86" width="26" height="17" rx="3" fill="#ff453a" transform="rotate(14 213 95)"/><text x="213" y="98" text-anchor="middle" font-size="9" font-weight="800" font-family="system-ui,sans-serif" fill="#fff" transform="rotate(14 213 95)">Rp</text>' +
    svgWallet(122, 118, 1) + '</svg>';
  function isoBox(x, y, du, dv, h, top, lf, rt) {   /* x,y = titik belakang alas; U=(1,.5) V=(-1,.5) */
    var P = function (a, b, z) { return (x + a - b).toFixed(1) + ',' + (y + (a + b) / 2 - z).toFixed(1); };
    return '<polygon points="' + P(0, dv, 0) + ' ' + P(du, dv, 0) + ' ' + P(du, dv, h) + ' ' + P(0, dv, h) + '" fill="' + lf + '"/><polygon points="' + P(du, 0, 0) + ' ' + P(du, dv, 0) + ' ' + P(du, dv, h) + ' ' + P(du, 0, h) + '" fill="' + rt + '"/><polygon points="' + P(0, 0, h) + ' ' + P(du, 0, h) + ' ' + P(du, dv, h) + ' ' + P(0, dv, h) + '" fill="' + top + '"/>';
  }
  function tycoonScene() {
    var S = 26, ox = 160, oy = 34, o = '';
    var gp = function (i, j, z) { return [ox + (i - j) * S, oy + (i + j) * S / 2 - (z || 0)]; };
    function cell(i, j, fill) { var a = gp(i, j), b = gp(i + 1, j), c = gp(i + 1, j + 1), d = gp(i, j + 1); return '<polygon points="' + [a, b, c, d].map(function (p) { return p.map(function (n) { return n.toFixed(1); }).join(','); }).join(' ') + '" fill="' + fill + '"/>'; }
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) o += cell(i, j, (i === 2 || j === 2) ? '#6b7280' : ((i + j) % 2 ? '#86d98f' : '#7ccf88'));
    /* marka jalan */
    for (var k = 0; k < 5; k++) { if (k === 2) continue; var p1 = gp(2.5, k + 0.35), p2 = gp(2.5, k + 0.65), q1 = gp(k + 0.35, 2.5), q2 = gp(k + 0.65, 2.5); o += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="#fde68a" stroke-width="1.600"/><line x1="' + q1[0] + '" y1="' + q1[1] + '" x2="' + q2[0] + '" y2="' + q2[1] + '" stroke="#fde68a" stroke-width="1.600"/>'; }
    var m = 0.14, B = function (i, j, h, top, lf, rt, deco) {
      var p = gp(i + m, j + m), d = 1 - 2 * m, r = '<ellipse cx="' + gp(i + .5, j + .5)[0] + '" cy="' + (gp(i + .5, j + .5)[1] + 2) + '" rx="' + (S * 0.95) + '" ry="' + (S * 0.45) + '" fill="#000" opacity=".12"/>' + isoBox(p[0], p[1], d * S, d * S, h, top, lf, rt);
      return { z: i + j, svg: r + (deco ? deco(p, d * S, h) : '') };
    };
    var awn = function (col) { return function (p, w, h) { var s = ''; for (var t = 0; t < 4; t++) { var x0 = p[0] - w + t * (w / 4) * 1, y0 = p[1] + w * 0.5 - (t * (w / 4)) * -0.5; s += '<polygon points="' + (p[0] - w + t * w / 4).toFixed(1) + ',' + (p[1] + (w + 0) * 0.5 + t * w / 8 - 9).toFixed(1) + ' ' + (p[0] - w + (t + 1) * w / 4).toFixed(1) + ',' + (p[1] + w * 0.5 + (t + 1) * w / 8 - 9).toFixed(1) + ' ' + (p[0] - w + (t + 1) * w / 4).toFixed(1) + ',' + (p[1] + w * 0.5 + (t + 1) * w / 8 - 3).toFixed(1) + ' ' + (p[0] - w + t * w / 4).toFixed(1) + ',' + (p[1] + w * 0.5 + t * w / 8 - 3).toFixed(1) + '" fill="' + (t % 2 ? '#fff' : col) + '"/>'; } return s; }; };
    var cross = function (col) { return function (p, w, h) { var cx0 = p[0] + w * 0.5, cy0 = p[1] + w * 0.75 - h * 0.55; return '<g fill="' + col + '"><rect x="' + (cx0 - 1.6) + '" y="' + (cy0 - 5) + '" width="3.200" height="10"/><rect x="' + (cx0 - 5) + '" y="' + (cy0 - 1.6) + '" width="10" height="3.200"/></g>'; }; };
    var tree = function (i, j) { var c = gp(i + .5, j + .5); return { z: i + j, svg: '<rect x="' + (c[0] - 1) + '" y="' + (c[1] - 8) + '" width="2" height="9" fill="#7a5238"/><circle cx="' + c[0] + '" cy="' + (c[1] - 14) + '" r="8" fill="#2f9e5b"/><circle cx="' + (c[0] - 4) + '" cy="' + (c[1] - 10) + '" r="5.500" fill="#3fb86c"/>' }; };
    var list = [
      B(0, 0, 48, '#dbeafe', '#60a5fa', '#3b82f6'), B(0, 1, 0, '#86d98f', '#86d98f', '#86d98f'), tree(0, 1), tree(1, 0),
      B(1, 1, 22, '#fff', '#e6f7ee', '#bfe8d2', cross('#1fa971')), B(0, 3, 44, '#e9d5ff', '#a78bfa', '#7c3aed'), B(0, 4, 20, '#a8825a', '#e8c9a0', '#c9a171', awn('#8b5a2b')),
      B(1, 3, 22, '#ef4444', '#ffd9cc', '#f3b6a4', awn('#d7263d')), B(1, 4, 16, '#fcd34d', '#fde68a', '#f5c64f', awn('#ef4444')), B(3, 0, 30, '#fef3c7', '#fde68a', '#f4cf6a'),
      B(3, 1, 24, '#fca5a5', '#fecaca', '#f59e9e'), B(4, 0, 0, '#86d98f', '#86d98f', '#86d98f'), tree(4, 0), B(4, 1, 17, '#f9a8d4', '#fbcfe8', '#f08fc0', awn('#ff8fb1')),
      B(3, 3, 24, '#f1f5f9', '#e2e8f0', '#cbd5e1', awn('#1d6fe0')), B(3, 4, 30, '#c4b5fd', '#ddd6fe', '#a994f0'), B(4, 3, 38, '#fff', '#f1f5f9', '#dbe3ec', cross('#ef4444')), B(4, 4, 26, '#9ca3af', '#cbd5e1', '#8b95a5')
    ];
    list.sort(function (a, b) { return a.z - b.z; });
    list.forEach(function (b) { o += b.svg; });
    return o;
  }
  var ART_TYCOON = '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa6ff"/><stop offset=".7" stop-color="#fbcfe8"/><stop offset="1" stop-color="#fde7c8"/></linearGradient><radialGradient id="gtSun" cx=".2" cy=".15" r=".45"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs><rect width="320" height="200" fill="url(#gtSky)"/><rect width="320" height="200" fill="url(#gtSun)"/>' +
    '<g fill="#fff" opacity=".8"><ellipse cx="54" cy="30" rx="26" ry="7"/><ellipse cx="72" cy="25" rx="16" ry="6"/><ellipse cx="268" cy="44" rx="22" ry="6"/></g>' +
    '<g transform="translate(160 24) scale(.92) translate(-160 0)"><ellipse cx="160" cy="172" rx="150" ry="14" fill="#5b4a3a" opacity=".25"/><path d="M30 99 L160 164 L290 99 L290 109 L160 174 L30 109Z" fill="#8a6a4a"/>' + tycoonScene() + '</g>' +
    '<g transform="translate(224 82)"><circle r="12" fill="url(#cvWg)" stroke="#a8730a" stroke-width="2.500"/><text y="4" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="#7a5200">Rp</text><path d="M-4 11 L0 18 L4 11z" fill="#f0a500"/></g>' + '</svg>';
  ART_TYCOON = ART_TYCOON.replace('<defs><linearGradient id="gtSky"', CV_DEFS + '<defs><linearGradient id="gtSky"');

  function bestOf(k, f) { var o = gload()[k]; return o && o[f] || 0; }
  function launcherHtml() {
    var g = gload(), cb = bestOf('coin', 'best'), tb = bestOf('tycoon', 'best'), tp = (g.tycoon && g.tycoon.level) || 0;
    function card(id, cls, art, title, desc, chips, cta) {
      return '<article class="arc-card ' + cls + '"><div class="arc-art">' + art + '</div><div class="arc-body"><h2>' + title + '</h2><p>' + desc + '</p><div class="arc-chips">' + chips + '</div><button type="button" class="btn arc-play" data-act="gplay" data-g="' + id + '">' + cta + '</button></div></article>';
    }
    return '<header class="hd"><div><h1>Mini Games</h1><p class="muted">Hiburan ringan, lengkap dengan musik dan efek suara. Koin dan skor di sini bersifat virtual: tidak terhubung dengan saldo, transaksi, anggaran, atau data keuangan nyatamu.</p></div></header>' +
      '<div class="arc-grid">' +
      card('coin', 'arc-coin', ART_COIN, 'Coin Catcher', 'Geser dompet untuk menangkap koin emas, hindari tagihan merah, kumpulkan power-up, dan jaga rangkaian combo.', '<span class="arc-chip">Rekor <b>' + cb + '</b></span><span class="arc-chip">Refleks</span>', cb ? 'Main lagi' : 'Main') +
      card('tycoon', 'arc-tycoon', ART_TYCOON, 'Money Tycoon', 'Bangun kota bisnis isometrik dari satu toko kecil: restoran, minimarket, pusat perbelanjaan, hingga gedung bank. Idle tycoon dengan misi dan pencapaian.', '<span class="arc-chip">Skor tertinggi <b>' + fmtN(tb) + '</b></span>' + (tp ? '<span class="arc-chip">Level kota <b>' + tp + '</b></span>' : '<span class="arc-chip">Simulasi</span>'), tp ? 'Lanjutkan kota' : 'Mulai membangun') +
      '</div>';
  }

  /* ============ Coin Catcher ============ */
  var CC = (function () {
    var H = 640, W = 360, scale = 1, dpr = 1, cv, cx, stage, ro, raf = 0, last = 0, root;
    var G, sky, skyline, clouds, stars, hud = {}, keysBound = false;
    var PAL = [['#7dd3fc', '#fef3c7', 0], ['#38bdf8', '#fed7aa', 0], ['#fb923c', '#a78bfa', 0.15], ['#6d28d9', '#1e1b4b', 0.7], ['#0f172a', '#312e81', 1]];

    function mix(a, b, t) { return a + (b - a) * t; }
    function hex(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    function mixC(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(mix(x[0], y[0], t)) + ',' + Math.round(mix(x[1], y[1], t)) + ',' + Math.round(mix(x[2], y[2], t)) + ')'; }
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

    function newState() {
      return { st: 'idle', items: [], parts: [], pops: [], score: 0, lives: 3, level: 1, caught: 0, combo: 0, maxCombo: 0, spawn: 0.6, t: 0, shake: 0, flash: 0, banner: 0, bannerTxt: '', blink: 0,
        p: { x: W / 2, tx: W / 2, w: 80, h: 50, vx: 0, look: 0 }, pw: { magnet: 0, x2: 0, shield: 0 }, keys: { l: 0, r: 0 }, best: bestOf('coin', 'best'), newBest: false, dragging: false, skyT: 0 };
    }
    function genWorld() {
      skyline = buildSkyline();
      clouds = []; for (var i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 180, s: 0.6 + Math.random() * 0.9, v: 4 + Math.random() * 8 });
      stars = []; for (var j = 0; j < 60; j++) stars.push({ x: Math.random() * 1400, y: Math.random() * 360, r: Math.random() * 1.4 + 0.3, ph: Math.random() * 6 });
    }
    /* ---- skyline kota realistis: dua lapis (jauh berkabut, dekat detail) digambar sekali ke kanvas tersembunyi: siang, malam, dan lampu jendela ---- */
    var SKW = 2400;
    function buildSkyline() {
      var out = [];
      [0, 1].forEach(function (L) {
        var bl = [], x = -20, pal = L ? ['#8f9db0', '#b9aa97', '#7f90a6', '#a8b3c0', '#9a8c80', '#6f86a0', '#b4a79a'] : ['#9fb4c8', '#a9bccf', '#97aec4', '#b2c3d3'];
        while (x < SKW) {
          var w = (L ? 34 : 28) + Math.random() * (L ? 52 : 40), r = Math.random(), h = (L ? 120 : 90) + Math.random() * (L ? 150 : 130);
          var kind = r < 0.2 ? 'tower' : r < 0.45 ? 'glass' : r < 0.58 ? 'step' : 'block';
          if (kind === 'tower') { w = 30 + Math.random() * 22; h += 60; }
          bl.push({ x: x, w: w, h: h, kind: kind, col: pal[Math.floor(Math.random() * pal.length)], seed: Math.random() });
          x += w + (L ? 2 + Math.random() * 8 : 1 + Math.random() * 5);
        }
        var o = { bl: bl, L: L, day: document.createElement('canvas'), night: document.createElement('canvas'), lit: document.createElement('canvas') }, hh = 330;
        ['day', 'night', 'lit'].forEach(function (m) { o[m].width = SKW; o[m].height = hh; paintLayer(o[m].getContext('2d'), bl, L, m, hh); });
        out.push(o);
      });
      return out;
    }
    function shade(h, f) { var c = hex(h); return 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); }).join(',') + ')'; }
    function paintLayer(c, bl, L, mode, hh) {
      var fog = mode === 'night' ? '#2b3158' : '#c9dcec', base = hh;
      bl.forEach(function (b) {
        var top = base - b.h, wcol, ink;
        if (mode === 'lit') ink = null;
        else {
          var bc = mode === 'night' ? mixC(b.col, '#1c2142', 0.72) : b.col;
          bc = mixC(bc, fog, L ? 0.12 : 0.5);
          if (b.kind === 'glass') bc = mixC(mode === 'night' ? '#26406a' : '#7fa6c8', fog, L ? 0.05 : 0.5);
          ink = bc;
        }
        var drawBody = function (x, y, w, h, tier) {
          if (ink) {
            var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(ink, 0.1)); g.addColorStop(0.7, ink); g.addColorStop(1, shade(ink, -0.16));
            c.fillStyle = g; c.fillRect(x, y, w, h);
            c.fillStyle = 'rgba(255,255,255,' + (mode === 'night' ? 0.05 : 0.16) + ')'; c.fillRect(x, y, w, 2);
            c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + w - 3, y, 3, h);
          }
          if (L) {
            var cw = 7, ch = 10, gx = 5, gy = 8;
            for (var wy = y + gy; wy < y + h - 14; wy += ch + 5) for (var wx = x + gx; wx < x + w - cw - 3; wx += cw + 4) {
              var rnd = Math.sin(wx * 12.9898 + wy * 78.233 + b.seed * 43758) * 43758.5453; rnd -= Math.floor(rnd);
              if (mode === 'lit') { if (rnd < 0.5) { c.fillStyle = rnd < 0.12 ? 'rgba(190,225,255,.9)' : 'rgba(255,214,120,.95)'; c.fillRect(wx, wy, cw, ch); } }
              else if (mode === 'night') { c.fillStyle = 'rgba(14,20,50,.8)'; c.fillRect(wx, wy, cw, ch); }
              else { c.fillStyle = b.kind === 'glass' ? 'rgba(220,240,255,' + (0.35 + rnd * 0.35) + ')' : 'rgba(70,98,130,' + (0.45 + rnd * 0.3) + ')'; c.fillRect(wx, wy, cw, ch); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(wx, wy, cw, 2); }
            }
          } else if (ink && mode !== 'lit') { c.fillStyle = 'rgba(255,255,255,.07)'; for (var ly = y + 10; ly < y + h; ly += 12) c.fillRect(x, ly, w, 1); }
        };
        drawBody(b.x, top, b.w, b.h + 6);
        if (b.kind === 'step') { drawBody(b.x + b.w * 0.18, top - 38, b.w * 0.64, 40); if (ink) { c.fillStyle = shade(ink, -0.25); c.fillRect(b.x + b.w * 0.45, top - 62, 2, 24); } }
        if (b.kind === 'tower' && ink) {
          drawBody(b.x + b.w * 0.2, top - 46, b.w * 0.6, 48);
          c.strokeStyle = shade(ink, -0.3); c.lineWidth = 2; c.beginPath(); c.moveTo(b.x + b.w / 2, top - 46); c.lineTo(b.x + b.w / 2, top - 84); c.stroke();
          if (mode !== 'day') { c.fillStyle = '#ff5a52'; c.beginPath(); c.arc(b.x + b.w / 2, top - 85, 2.4, 0, 6.283); c.fill(); }
        }
        if (b.kind === 'tower' && mode === 'lit') drawBody(b.x + b.w * 0.2, top - 46, b.w * 0.6, 48);
        if (b.kind === 'block' && ink) { c.fillStyle = shade(ink, -0.22); c.fillRect(b.x + 6, top - 7, 12, 8); c.fillRect(b.x + b.w - 20, top - 5, 9, 6); }
      });
    }

    var SIDE_L = '<aside class="cc-side cc-sl" aria-hidden="true"><h4>Cara main</h4><ul><li><i class="lg-coin"></i><span>Geser dompet untuk menangkap koin <b>+10</b></span></li><li><i class="lg-gem"></i><span>Permata bernilai <b>+50</b></span></li><li><i class="lg-bill"></i><span>Hindari tagihan merah, nyawa berkurang</span></li><li><i class="lg-heart"></i><span>Hati menambah <b>1 nyawa</b></span></li></ul><div class="cc-key"><kbd>←</kbd><kbd>→</kbd><small>atau geser mouse / jari</small></div></aside>';
    var SIDE_R = '<aside class="cc-side cc-sr" aria-hidden="true"><h4>Power-up</h4><ul><li><i class="pu pu-m"></i><span><b>Magnet</b> menarik koin ke dompet</span></li><li><i class="pu pu-x"></i><span><b>Skor ×2</b> menggandakan poin</span></li><li><i class="pu pu-s"></i><span><b>Perisai</b> kebal dari tagihan</span></li></ul><div class="cc-tip"><b>Tips</b><small>Tangkap koin beruntun untuk combo. Combo besar = skor lebih tinggi.</small></div></aside>';
    function mount(stg, ap) {
      stage = stg;
      stage.innerHTML = '<div class="cc"><div class="cc-field"><canvas id="ccv" aria-label="Area permainan Coin Catcher"></canvas>' +
        '<div class="cc-hud" id="ccHud"><div class="cc-chip"><small>Skor</small><b id="ccScore">0</b></div><div class="cc-chip"><small>Level</small><b id="ccLevel">1</b></div><div class="cc-chip cc-lives" id="ccLives" aria-label="Nyawa"></div><div class="cc-chip cc-best"><small>Rekor</small><b id="ccBest">0</b></div><button type="button" class="cc-pause" data-g="ccpause" aria-label="Jeda">' + I.pause + '</button></div>' +
        '<div class="cc-pw" id="ccPw"></div><div class="cc-combo" id="ccCombo" hidden></div><div class="cc-ov" id="ccOv"></div></div>' + SIDE_R + '</div>';
      stage.querySelector('.cc').insertAdjacentHTML('afterbegin', SIDE_L);
      root = stage.querySelector('.cc'); cv = stage.querySelector('#ccv'); cx = cv.getContext('2d');
      hud = { score: stage.querySelector('#ccScore'), level: stage.querySelector('#ccLevel'), lives: stage.querySelector('#ccLives'), best: stage.querySelector('#ccBest'), pw: stage.querySelector('#ccPw'), combo: stage.querySelector('#ccCombo'), ov: stage.querySelector('#ccOv'), pause: stage.querySelector('.cc-pause') };
      G = newState(); sky = 0; genWorld(); fit();
      ro = new ResizeObserver(function () { fit(); }); ro.observe(stage);
      var f = stage.querySelector('.cc-field');
      f.addEventListener('pointerdown', onDown); f.addEventListener('pointermove', onMove); f.addEventListener('pointerup', onUp); f.addEventListener('pointercancel', onUp); f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') G.dragging = false; });
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
      hud.best.textContent = G.best; renderLives(); showOverlay('idle'); draw(); loopOnce();
      if (window.__DUITKU_TEST) window.__coin = G;
    }
    function unmount() {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); ro = null;
      document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis);
      G = null;
    }
    function fit() {
      if (!stage || !cv) return;
      var r = stage.getBoundingClientRect(), sw = Math.max(200, Math.min(r.width, document.documentElement.clientWidth)), sh = Math.max(300, r.height);
      var aspect = sw / sh; if (aspect > 1.05) aspect = 16 / 9; var nw = Math.max(340, Math.min(1240, aspect * H));
      if (G && (G.st === 'run')) nw = W; // jangan ubah dunia saat bermain
      if (nw !== W && G) { var k = nw / W; G.p.x *= k; G.p.tx *= k; G.items.forEach(function (it) { it.x *= k; }); }
      W = nw; scale = Math.min(sw / W, sh / H); dpr = Math.min(2, window.devicePixelRatio || 1);
      var cssW = Math.floor(W * scale), cssH = Math.floor(H * scale);
      cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
      var f = stage.querySelector('.cc-field'); f.style.width = cssW + 'px'; f.style.height = cssH + 'px';
      var spare = (sw - cssW) / 2 - 20; stage.style.setProperty('--ccside', Math.max(0, Math.min(230, spare)).toFixed(0) + 'px'); stage.classList.toggle('cc-wide', spare >= 150);
      cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
      cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      stage.style.setProperty('--ccs', scale.toFixed(3));
      if (G && G.st !== 'run') { draw(); }
    }

    /* ---- kontrol ---- */
    function px(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
    function clampX(x) { return Math.max(G.p.w / 2, Math.min(W - G.p.w / 2, x)); }
    function onDown(e) { if (!G || G.st !== 'run' || (e.target.closest && e.target.closest('button'))) return; G.dragging = true; G.p.tx = clampX(px(e)); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} }
    function onMove(e) { if (!G || G.st !== 'run') return; if (G.dragging || e.pointerType === 'mouse') G.p.tx = clampX(px(e)); }
    function onUp() { if (G) G.dragging = false; }
    function kd(e) {
      if (!G || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { G.keys.l = 1; if (G.st === 'run') e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { G.keys.r = 1; if (G.st === 'run') e.preventDefault(); }
      else if (k === 'p' || k === 'P') { toggle(); }
      else if ((k === ' ' || k === 'Enter') && G.st !== 'run' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); if (G.st === 'pause') resume(); else start(); }
      else if (k === ' ' && G.st === 'run') { e.preventDefault(); pause(); }
    }
    function ku(e) { if (!G) return; var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') G.keys.l = 0; else if (k === 'ArrowRight' || k === 'd' || k === 'D') G.keys.r = 0; }
    function vis() { if (document.hidden && G && G.st === 'run') pause(); }

    /* ---- alur permainan ---- */
    function start() {
      var best = G.best; G = newState(); G.best = best; if (window.__DUITKU_TEST) window.__coin = G;
      G.st = 'run'; last = performance.now(); hud.score.textContent = 0; hud.level.textContent = 1; renderLives(); renderPw(); showOverlay('run');
      if (DKAudio.state().music) DKAudio.play('arcade'); api0.sfx('power', 0.6); hud.pause.innerHTML = I.pause;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }
    function pause() { if (!G || G.st !== 'run') return; G.st = 'pause'; cancelAnimationFrame(raf); DKAudio.stop(); showOverlay('pause'); hud.pause.innerHTML = I.play; draw(); }
    function resume() { if (!G || G.st !== 'pause') return; G.st = 'run'; last = performance.now(); showOverlay('run'); if (DKAudio.state().music) DKAudio.play('arcade'); hud.pause.innerHTML = I.pause; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
    function toggle() { if (!G) return; if (G.st === 'run') pause(); else if (G.st === 'pause') resume(); }
    function over() {
      G.st = 'over'; cancelAnimationFrame(raf); DKAudio.stop(); api0.sfx('over');
      var g = gload(); g.coin = g.coin || {};
      if (G.score > (g.coin.best || 0)) { g.coin.best = G.score; G.newBest = true; }
      G.best = g.coin.best || 0; g.coin.plays = (g.coin.plays || 0) + 1; g.coin.caught = (g.coin.caught || 0) + G.caught; gsave(g);
      hud.best.textContent = G.best; showOverlay('over'); hud.pause.innerHTML = I.pause; draw();
    }
    var api0 = api;

    function spawn() {
      var lv = G.level, r = Math.random(), bill = Math.min(0.34, 0.12 + lv * 0.018), t;
      if (r < bill) t = 'bill';
      else if (r < bill + 0.045) t = 'gem';
      else if (r < bill + 0.065 && G.lives < 5) t = 'heart';
      else if (r < bill + 0.1) t = ['magnet', 'x2', 'shield'][Math.floor(Math.random() * 3)];
      else t = 'coin';
      var rad = t === 'coin' ? 15 : t === 'bill' ? 18 : 17;
      G.items.push({ t: t, x: rad + 8 + Math.random() * (W - 2 * rad - 16), y: -30, vy: (150 + lv * 20 + Math.random() * 55) * (t === 'bill' ? 1.1 : t === 'gem' ? 1.2 : 1), r: rad, rot: Math.random() * 6, vr: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3), ph: Math.random() * 6 });
    }
    function burst(x, y, col, n, spd) { for (var i = 0; i < (n || 10); i++) { var a = Math.random() * 6.283, s = (spd || 100) * (0.4 + Math.random()); G.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, l: 0.55 + Math.random() * 0.3, m: 0.85, c: col, r: 1.5 + Math.random() * 2.4 }); } }
    function pop(x, y, txt, col) { G.pops.push({ x: x, y: y, t: 0, txt: txt, c: col || '#fff' }); }
    function mult() { return Math.min(8, 1 + Math.floor(G.combo / 5)) * (G.pw.x2 > 0 ? 2 : 1); }

    function update(dt) {
      var p = G.p; G.t += dt; G.blink -= dt; if (G.blink < -2.6) G.blink = 0.14;
      var dir = (G.keys.r ? 1 : 0) - (G.keys.l ? 1 : 0);
      if (dir) p.tx = clampX(p.tx + dir * 470 * dt);
      var ox = p.x; p.x += (p.tx - p.x) * Math.min(1, dt * 18); p.vx = (p.x - ox) / Math.max(dt, 0.001);
      ['magnet', 'x2', 'shield'].forEach(function (k) { if (G.pw[k] > 0) { G.pw[k] -= dt; if (G.pw[k] <= 0) { G.pw[k] = 0; renderPw(); } } });
      G.spawn -= dt;
      if (G.spawn <= 0) { G.spawn = Math.max(0.28, 0.82 - G.level * 0.05) * (0.7 + Math.random() * 0.6); spawn(); }
      var py = H - 76, mouth = p.w * 0.46, near = null;
      for (var i = G.items.length - 1; i >= 0; i--) {
        var it = G.items[i];
        if (G.pw.magnet > 0 && (it.t === 'coin' || it.t === 'gem') && it.y > 60) { var dx = p.x - it.x, dy = py - it.y, d = Math.hypot(dx, dy); if (d < 190) { var f = (1 - d / 190) * 520 * dt; it.x += dx / (d || 1) * f; it.y += dy / (d || 1) * f * 0.6; } }
        it.y += it.vy * dt; it.rot += it.vr * dt;
        if (!near && it.t !== 'bill' && it.y < py && it.y > py - 160) near = it;
        if (it.y > py - 22 && it.y < py + 14 && Math.abs(it.x - p.x) < mouth + it.r * 0.5) { G.items.splice(i, 1); catchItem(it); continue; }
        if (it.y > H - 44) {
          G.items.splice(i, 1);
          if (it.t === 'coin' || it.t === 'gem') { if (G.combo > 2) pop(it.x, H - 56, 'combo putus', '#ffd0d0'); G.combo = 0; hudCombo(); }
          burst(it.x, H - 46, it.t === 'bill' ? '#ff6961' : '#ffe066', 4, 60);
        }
      }
      p.look += ((near ? (near.x - p.x) / 60 : 0) - p.look) * Math.min(1, dt * 8);
      for (var j = G.parts.length - 1; j >= 0; j--) { var q = G.parts[j]; q.l -= dt; if (q.l <= 0) { G.parts.splice(j, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 360 * dt; }
      for (var k = G.pops.length - 1; k >= 0; k--) { var o = G.pops[k]; o.t += dt; o.y -= 38 * dt; if (o.t > 0.9) G.pops.splice(k, 1); }
      G.shake = Math.max(0, G.shake - dt * 4); G.flash = Math.max(0, G.flash - dt * 2.4); G.banner = Math.max(0, G.banner - dt);
      var targetSky = Math.min(PAL.length - 1, (G.level - 1) * 0.5); G.skyT += (targetSky - G.skyT) * Math.min(1, dt * 0.8);
    }
    function catchItem(it) {
      var p = G.p, y = H - 90;
      if (it.t === 'coin' || it.t === 'gem') {
        G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
        var v = (it.t === 'gem' ? 50 : 10) * mult(); G.score += v; G.caught++;
        pop(it.x, y, '+' + v, it.t === 'gem' ? '#7dd3fc' : '#ffe066'); burst(it.x, y, it.t === 'gem' ? '#7dd3fc' : '#ffd60a', it.t === 'gem' ? 14 : 8);
        api0.sfx(it.t === 'gem' ? 'gold' : 'coin');
        if (G.caught % 12 === 0) levelUp();
        hudScore(); hudCombo();
      } else if (it.t === 'bill') {
        if (G.pw.shield > 0) { G.pw.shield = 0; renderPw(); pop(it.x, y, 'tertahan!', '#9be7ff'); burst(it.x, y, '#7dd3fc', 14); api0.sfx('power', 0.6); }
        else { G.lives--; G.combo = 0; G.shake = 0.6; G.flash = 1; pop(it.x, y, '−1 nyawa', '#ff8a80'); burst(it.x, y, '#ff6961', 14, 140); api0.sfx('bill'); renderLives(); hudCombo(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} if (G.lives <= 0) { over(); return; } }
      } else if (it.t === 'heart') { G.lives = Math.min(5, G.lives + 1); pop(it.x, y, '+1 nyawa', '#ff9ec7'); burst(it.x, y, '#ff7eb6', 12); api0.sfx('heart'); renderLives(); }
      else { G.pw[it.t] = it.t === 'shield' ? 14 : 9; pop(it.x, y, { magnet: 'Magnet!', x2: 'Skor ×2!', shield: 'Perisai!' }[it.t], '#fff'); burst(it.x, y, '#fff', 12); api0.sfx('power'); renderPw(); }
    }
    function levelUp() { G.level++; G.banner = 1.8; G.bannerTxt = 'LEVEL ' + G.level; api0.sfx('level'); hud.level.textContent = G.level; G.score += 100; hudScore(); }

    /* ---- HUD DOM ---- */
    function hudScore() { hud.score.textContent = G.score; if (G.score > G.best) hud.best.textContent = G.score; }
    function hudCombo() { var m = mult(); if (G.combo >= 3) { hud.combo.hidden = false; hud.combo.innerHTML = 'Combo <b>' + G.combo + '</b> · ×' + m; } else hud.combo.hidden = true; }
    function renderLives() { var h = ''; for (var i = 0; i < 5; i++) h += '<span class="' + (i < G.lives ? 'on' : '') + '">' + I.heart + '</span>'; hud.lives.innerHTML = h; }
    function renderPw() {
      var n = { magnet: 'Magnet', x2: 'Skor ×2', shield: 'Perisai' }, h = '';
      Object.keys(n).forEach(function (k) { if (G.pw[k] > 0) h += '<span class="pw-' + k + '">' + n[k] + '</span>'; });
      hud.pw.innerHTML = h;
    }
    function showOverlay(kind) {
      var o = hud.ov; if (kind === 'run') { o.hidden = true; o.innerHTML = ''; return; } o.hidden = false;
      if (kind === 'idle') o.innerHTML = '<div class="cc-card"><div class="cc-ico">' + I.coin + '</div><h3>Coin Catcher</h3><p>Geser jari (atau mouse / tombol ← →) untuk menggerakkan dompet. Tangkap koin, hindari tagihan merah.</p><ul class="cc-legend"><li><i class="lg-coin"></i>Koin +10</li><li><i class="lg-gem"></i>Permata +50</li><li><i class="lg-bill"></i>Tagihan −1 nyawa</li><li><i class="lg-heart"></i>Hati +1 nyawa</li></ul><button type="button" class="btn cc-go" data-g="ccstart">Mulai bermain</button><small>Rekor: <b>' + G.best + '</b></small></div>';
      else if (kind === 'pause') o.innerHTML = '<div class="cc-card cc-pcard"><div class="cc-badge cc-b-pause">' + I.pause + '</div><h3>Permainan dijeda</h3><div class="cc-stats"><div><small>Skor</small><b>' + G.score + '</b></div><div><small>Level</small><b>' + G.level + '</b></div><div><small>Nyawa</small><b>' + G.lives + '</b></div></div><button type="button" class="btn cc-go" data-g="ccresume">' + I.play + '<span>Lanjutkan</span></button><div class="cc-row2"><button type="button" class="btn ghost" data-g="ccstart">' + CC_RESTART + '<span>Mulai ulang</span></button><button type="button" class="btn ghost" data-g="close">' + CC_EXIT + '<span>Keluar</span></button></div></div>';
      else o.innerHTML = '<div class="cc-card cc-ocard' + (G.newBest ? ' is-best' : '') + '"><div class="cc-badge ' + (G.newBest ? 'cc-b-best' : 'cc-b-over') + '">' + (G.newBest ? CC_TROPHY : I.coin) + '</div><h3>' + (G.newBest ? 'Rekor baru!' : 'Permainan selesai') + '</h3><p class="cc-sub">' + (G.newBest ? 'Kamu mengalahkan rekor sebelumnya. Mantap!' : 'Sedikit lagi menuju rekormu. Coba sekali lagi!') + '</p><div class="cc-final"><small>Skor</small><b>' + G.score + '</b></div><div class="cc-stats"><div><small>Level</small><b>' + G.level + '</b></div><div><small>Combo terbaik</small><b>' + G.maxCombo + '</b></div><div><small>Rekor</small><b>' + G.best + '</b></div></div><button type="button" class="btn cc-go" data-g="ccstart">' + CC_RESTART + '<span>Main lagi</span></button><button type="button" class="btn ghost" data-g="close">Kembali ke Mini Games</button></div>';
    }
    function onClick(b) {
      var k = b.dataset.g;
      if (k === 'ccstart') { api0.sfx('click'); start(); }
      else if (k === 'ccresume') { api0.sfx('click'); resume(); }
      else if (k === 'ccpause') { toggle(); }
    }

    /* ---- gambar ---- */
    function drawSky() {
      var f = Math.min(PAL.length - 1.001, G.skyT), i = Math.floor(f), t = f - i, a = PAL[i], b = PAL[i + 1];
      var g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixC(a[0], b[0], t)); g.addColorStop(1, mixC(a[1], b[1], t));
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      var night = mix(a[2], b[2], t); G.nv = night;
      if (night > 0.05) { cx.save(); cx.fillStyle = '#fff'; stars.forEach(function (s) { var tw = 0.5 + 0.5 * Math.sin(G.t * 2 + s.ph); cx.globalAlpha = night * (0.35 + 0.65 * tw); cx.beginPath(); cx.arc(s.x % W, s.y, s.r, 0, 6.283); cx.fill(); }); cx.restore(); }
      cx.save(); cx.globalAlpha = 0.85 - night * 0.6; cx.fillStyle = '#fff';
      clouds.forEach(function (c) { c.x += c.v * 0.016; if (c.x > W + 80) c.x = -80; cx.beginPath(); cx.ellipse(c.x, c.y, 38 * c.s, 11 * c.s, 0, 0, 6.283); cx.ellipse(c.x + 22 * c.s, c.y - 7 * c.s, 24 * c.s, 9 * c.s, 0, 0, 6.283); cx.ellipse(c.x - 24 * c.s, c.y - 4 * c.s, 22 * c.s, 8 * c.s, 0, 0, 6.283); cx.fill(); });
      cx.restore();
      var orb = cx.createRadialGradient(W * .78, H * .2, 4, W * .78, H * .2, 70); orb.addColorStop(0, night > .5 ? 'rgba(226,232,255,.95)' : 'rgba(255,244,190,.95)'); orb.addColorStop(.25, night > .5 ? 'rgba(200,210,255,.35)' : 'rgba(255,220,120,.35)'); orb.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = orb; cx.fillRect(W * .78 - 80, H * .2 - 80, 160, 160);
      /* kabut tipis di cakrawala lalu dua lapis gedung */
      var hz = cx.createLinearGradient(0, H - 330, 0, H - 40); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, night > 0.4 ? 'rgba(120,130,200,.25)' : 'rgba(255,248,230,.55)'); cx.fillStyle = hz; cx.fillRect(0, H - 330, W, 290);
      skyline.forEach(function (o) {
        var off = (G.t * (o.L ? 7 : 3)) % SKW, y = H - 44 - 330 + 6;
        [-off, SKW - off].forEach(function (x0) {
          if (x0 > W || x0 + SKW < 0) return;
          cx.drawImage(o.day, x0, y);
          if (night > 0.02) { cx.globalAlpha = Math.min(1, night * 1.15); cx.drawImage(o.night, x0, y); cx.globalAlpha = Math.min(1, Math.max(0, (night - 0.2) * 1.3)); cx.drawImage(o.lit, x0, y); cx.globalAlpha = 1; }
        });
      });
      var gg = cx.createLinearGradient(0, H - 44, 0, H); gg.addColorStop(0, mixC('#34d399', '#065f46', night)); gg.addColorStop(1, mixC('#16a34a', '#022c22', night));
      cx.fillStyle = gg; cx.fillRect(0, H - 44, W, 44); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(0, H - 44, W, 3);
    }
    function drawItem(it) {
      var c = cx; c.save(); c.translate(it.x, it.y);
      if (it.t === 'coin') {
        var sx = Math.max(0.16, Math.abs(Math.cos(it.rot))); c.scale(sx, 1);
        c.shadowColor = 'rgba(255,214,10,.6)'; c.shadowBlur = 12;
        var cg = c.createRadialGradient(-it.r * .35, -it.r * .4, 1, 0, 0, it.r * 1.05); cg.addColorStop(0, '#fff3a6'); cg.addColorStop(.45, '#ffd60a'); cg.addColorStop(1, '#e09b00'); c.fillStyle = cg; c.beginPath(); c.arc(0, 0, it.r, 0, 6.283); c.fill(); c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-it.r * .3, -it.r * .45, it.r * .38, it.r * .16, -.6, 0, 6.283); c.fill();
        c.strokeStyle = '#c99700'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, it.r - 2, 0, 6.283); c.stroke();
        c.strokeStyle = '#b07d00'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(3.4, -4.2); c.bezierCurveTo(2, -6, -4.400, -5.200, -3.600, -2); c.bezierCurveTo(-3, 0.400, 3.600, 0.200, 3.600, 3.200); c.bezierCurveTo(3.600, 6, -2, 6.200, -3.600, 4.200); c.stroke();
      } else if (it.t === 'gem') {
        c.rotate(Math.sin(it.rot) * 0.2); c.shadowColor = 'rgba(125,211,252,.8)'; c.shadowBlur = 14;
        c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(0, -17); c.lineTo(15, -4); c.lineTo(0, 17); c.lineTo(-15, -4); c.closePath(); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#bae6fd'; c.beginPath(); c.moveTo(0, -17); c.lineTo(-15, -4); c.lineTo(-4, -4); c.closePath(); c.fill();
        c.fillStyle = '#0ea5e9'; c.beginPath(); c.moveTo(0, 17); c.lineTo(15, -4); c.lineTo(4, -4); c.closePath(); c.fill();
      } else if (it.t === 'bill') {
        c.rotate(Math.sin(it.rot) * 0.5); c.shadowColor = 'rgba(255,69,58,.55)'; c.shadowBlur = 10;
        c.fillStyle = '#ff453a'; rr(c, -15, -19, 30, 38, 4); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#fff'; c.globalAlpha = 0.92; c.fillRect(-9, -11, 18, 3); c.fillRect(-9, -5, 14, 2.6); c.fillRect(-9, 0, 16, 2.6);
        c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 11, 4.200, 0, 6.283); c.fill(); c.fillStyle = '#ff453a'; c.font = '800 8px system-ui'; c.textAlign = 'center'; c.fillText('!', 0, 14);
      } else if (it.t === 'heart') {
        var s = 1 + Math.sin(it.ph + G.t * 6) * 0.08; c.scale(s, s); c.shadowColor = 'rgba(255,100,160,.7)'; c.shadowBlur = 12;
        c.fillStyle = '#ff5fa2'; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -2, -12, -20, 0, -8); c.bezierCurveTo(12, -20, 24, -2, 0, 14); c.fill();
      } else {
        var col = { magnet: '#ff9f0a', x2: '#bf5af2', shield: '#0a84ff' }[it.t];
        c.shadowColor = col; c.shadowBlur = 16; c.fillStyle = col; c.beginPath(); c.arc(0, 0, 17, 0, 6.283); c.fill(); c.shadowBlur = 0;
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 17, 0, 6.283); c.stroke();
        c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
        if (it.t === 'x2') { c.font = '800 15px system-ui'; c.textAlign = 'center'; c.fillText('×2', 0, 5.500); }
        else if (it.t === 'magnet') { c.beginPath(); c.arc(0, 1, 7, Math.PI, 0); c.moveTo(-7, 1); c.lineTo(-7, 8); c.moveTo(7, 1); c.lineTo(7, 8); c.stroke(); }
        else { c.beginPath(); c.moveTo(0, -9); c.lineTo(8, -5); c.lineTo(7, 3); c.quadraticCurveTo(5, 8, 0, 10); c.quadraticCurveTo(-5, 8, -7, 3); c.lineTo(-8, -5); c.closePath(); c.fill(); }
      }
      c.restore();
    }
    function drawShops() {
      var c = cx, gy = H - 44, nv = G.nv || 0, sw = Math.max(64, Math.min(96, W * 0.21));
      function stall(x, w, h, body, trim, stripeA, stripeB, label, kind, flip) {
        c.save(); c.translate(x, gy);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(flip ? -w - 4 : 0, -3, w + 6, 6);
        c.fillStyle = body; rr(c, 0, -h, w, h, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = trim; c.fillRect(-3, -h - 7, w + 6, 9);
        c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(w * .12, -h + 6, w * .76, 15); c.fillStyle = '#5a3a1a'; c.font = '800 10px system-ui,-apple-system,sans-serif'; c.textAlign = 'center'; c.fillText(label, w / 2, -h + 17.5);
        var n = 5, sw2 = (w + 8) / n;
        for (var i = 0; i < n; i++) { c.fillStyle = i % 2 ? stripeB : stripeA; c.beginPath(); c.moveTo(-4 + i * sw2, -h + 24); c.lineTo(-4 + (i + 1) * sw2, -h + 24); c.lineTo(-4 + (i + 1) * sw2 - 1.5, -h + 36); c.arc(-4 + (i + .5) * sw2, -h + 36, sw2 / 2 - 1.5, 0, Math.PI); c.closePath(); c.fill(); }
        var wy = -h + 42, lit = nv > 0.3;
        c.fillStyle = lit ? '#ffe9a0' : '#bfe3f7'; rr(c, w * .1, wy, w * .46, h - 48 + 2, 3); c.fill();
        if (lit) { c.fillStyle = 'rgba(255,233,160,.25)'; c.beginPath(); c.arc(w * .33, wy + 14, 24, 0, 6.283); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(w * .13, wy + 3, 5, h - 54);
        c.fillStyle = '#7a4a21'; rr(c, w * .64, wy + 2, w * .24, h - 46 + 2, 3); c.fill(); c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(w * .67, wy + 20, 1.6, 0, 6.283); c.fill();
        var ix = w * .33, iy = wy + 14;
        if (kind === 'shop') { c.fillStyle = '#ffd60a'; c.strokeStyle = '#c99700'; c.lineWidth = 1.5; c.beginPath(); c.arc(ix, iy, 7, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#a07000'; c.font = '800 9px system-ui'; c.fillText('Rp', ix, iy + 3); }
        else if (kind === 'pharm') { c.fillStyle = '#fff'; c.beginPath(); c.arc(ix, iy, 9, 0, 6.283); c.fill(); c.fillStyle = '#1fa971'; c.fillRect(ix - 2, iy - 6, 4, 12); c.fillRect(ix - 6, iy - 2, 12, 4); }
        else if (kind === 'bakery') { c.fillStyle = '#d9954a'; c.beginPath(); c.ellipse(ix, iy + 1, 10, 6, 0, 0, 6.283); c.fill(); c.strokeStyle = '#a8662a'; c.lineWidth = 1.2; [-4, 0, 4].forEach(function (d) { c.beginPath(); c.moveTo(ix + d - 1.5, iy - 3); c.lineTo(ix + d + 1.5, iy + 4); c.stroke(); }); }
        else if (kind === 'resto') { c.strokeStyle = '#7a2f22'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(ix - 5, iy - 7); c.lineTo(ix - 5, iy + 8); c.moveTo(ix - 8, iy - 7); c.lineTo(ix - 8, iy - 1); c.moveTo(ix - 2, iy - 7); c.lineTo(ix - 2, iy - 1); c.moveTo(ix - 8, iy - 1); c.quadraticCurveTo(ix - 5, iy + 2, ix - 2, iy - 1); c.moveTo(ix + 5, iy + 8); c.lineTo(ix + 5, iy - 7); c.quadraticCurveTo(ix + 9, iy - 4, ix + 5, iy + 1); c.stroke(); }
        else if (kind === 'mart') { c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(ix - 8, iy - 2); c.lineTo(ix + 8, iy - 2); c.lineTo(ix + 6, iy + 8); c.lineTo(ix - 6, iy + 8); c.closePath(); c.fill(); c.strokeStyle = '#1d6fe0'; c.lineWidth = 2; c.beginPath(); c.arc(ix, iy - 2, 6, Math.PI, 0); c.stroke(); }
        else { c.strokeStyle = '#7a5238'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * .22, wy + 10); c.lineTo(w * .22, wy + 19); c.quadraticCurveTo(w * .33, wy + 24, w * .44, wy + 19); c.lineTo(w * .44, wy + 10); c.closePath(); c.stroke(); c.beginPath(); c.arc(w * .45, wy + 14, 3, -1.2, 1.2); c.stroke(); }
        c.restore();
      }
      c.fillStyle = mixC('#7d8794', '#2b3040', nv); c.fillRect(0, gy, W, 44);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, gy, W, 2);
      var L = [['TOKO', 'shop', '#fde3a6', '#d9954a', '#ef4444', '#ffffff', 78], ['APOTEK', 'pharm', '#e6f7ee', '#1fa971', '#1fa971', '#ffffff', 84], ['ROTI', 'bakery', '#f9dcc0', '#c77d3a', '#ff8fb1', '#ffffff', 72]],
        R = [['KAFE', 'cafe', '#cfeedd', '#7a5238', '#8b5a2b', '#f5e6c8', 74], ['RESTO', 'resto', '#ffd9cc', '#c8372d', '#d7263d', '#fff4e0', 80], ['MART', 'mart', '#e9f1fb', '#1d6fe0', '#1d6fe0', '#ff7a1a', 76]],
        cnt = W >= 900 ? 3 : W >= 600 ? 2 : 1, step = sw + 12;
      for (var i = 0; i < cnt; i++) {
        var a1 = L[i], b1 = R[i];
        stall(4 + i * step, sw, a1[6], a1[2], a1[3], a1[4], a1[5], a1[0], a1[1], false);
        stall(W - sw - 4 - i * step, sw, b1[6], b1[2], b1[3], b1[4], b1[5], b1[0], b1[1], true);
      }
      [[4 + cnt * step - 4, 1], [W - 4 - cnt * step + 4, -1]].forEach(function (q) { c.strokeStyle = '#4a5260'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(q[0], gy); c.lineTo(q[0], gy - 44); c.lineTo(q[0] + q[1] * 8, gy - 48); c.stroke(); c.fillStyle = nv > .3 ? '#fff4b0' : '#dfe6ee'; c.beginPath(); c.arc(q[0] + q[1] * 9, gy - 47, 3.4, 0, 6.283); c.fill(); if (nv > .3) { c.fillStyle = 'rgba(255,244,176,.22)'; c.beginPath(); c.arc(q[0] + q[1] * 9, gy - 47, 14, 0, 6.283); c.fill(); } });
    }
    function drawWallet() {
      var p = G.p, c = cx, y = H - 76, tilt = Math.max(-0.22, Math.min(0.22, p.vx * 0.0004));
      c.save(); c.translate(p.x, y); c.rotate(tilt);
      if (G.pw.magnet > 0) { c.strokeStyle = 'rgba(255,159,10,' + (0.35 + 0.25 * Math.sin(G.t * 8)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(0, -10, 62 + Math.sin(G.t * 6) * 4, 0, 6.283); c.stroke(); }
      if (G.pw.shield > 0) { c.fillStyle = 'rgba(10,132,255,.18)'; c.strokeStyle = 'rgba(10,132,255,' + (G.pw.shield < 3 ? 0.4 + 0.4 * Math.sin(G.t * 16) : 0.85) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(0, -8, 58, 0, 6.283); c.fill(); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 36, p.w * 0.5, 7, 0, 0, 6.283); c.fill();
      var w = p.w, hw = w / 2, g = c.createLinearGradient(0, -26, 0, 32); g.addColorStop(0, '#ffd84d'); g.addColorStop(1, '#f2a900');
      c.fillStyle = g; rr(c, -hw, -22, w, 54, 16); c.fill(); c.lineWidth = 3; c.strokeStyle = '#c2710c'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -hw + 5, -19, w - 10, 11, 8); c.fill();
      /* tutup dompet */
      c.fillStyle = '#e59a05'; rr(c, -hw - 2, -30, w + 4, 15, 8); c.fill(); c.strokeStyle = '#c2710c'; c.lineWidth = 2.5; c.stroke();
      /* grafik kecil seperti logo */
      c.strokeStyle = '#a65a06'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-hw + 12, 25); c.lineTo(-hw + 24, 17); c.lineTo(-hw + 33, 21); c.lineTo(-hw + 46, 11); c.stroke();
      /* kancing */
      c.fillStyle = '#fff'; c.strokeStyle = '#c2710c'; c.lineWidth = 2.5; rr(c, hw - 34, 1, 38, 22, 11); c.fill(); c.stroke(); c.fillStyle = '#f5b301'; c.beginPath(); c.arc(hw - 15, 12, 4.4, 0, 6.283); c.fill();
      /* mata */
      var blink = G.blink > 0 && G.blink < 0.14, ex = -4 + p.look * 3;
      c.fillStyle = '#5a3205';
      if (blink) { c.fillRect(ex - 14, -2, 8, 2.4); c.fillRect(ex + 4, -2, 8, 2.4); } else { c.beginPath(); c.ellipse(ex - 10, -1, 3.8, 4.8, 0, 0, 6.283); c.ellipse(ex + 8, -1, 3.8, 4.8, 0, 0, 6.283); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 9, -2.6, 1.3, 0, 6.283); c.arc(ex + 9, -2.6, 1.3, 0, 6.283); c.fill(); }
      c.restore();
    }
    function draw() {
      if (!cx || !G) return;
      var c = cx; c.save(); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      if (G.shake > 0) c.translate((Math.random() - 0.5) * 14 * G.shake, (Math.random() - 0.5) * 14 * G.shake);
      drawSky();
      drawShops(); G.items.forEach(drawItem); drawWallet();
      c.globalCompositeOperation = 'lighter';
      G.parts.forEach(function (q) { c.globalAlpha = Math.max(0, q.l / q.m); c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.283); c.fill(); });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.textAlign = 'center'; c.font = '800 17px system-ui,-apple-system,sans-serif'; c.lineWidth = 4; c.lineJoin = 'round';
      G.pops.forEach(function (o) { c.globalAlpha = Math.max(0, 1 - o.t / 0.9); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeText(o.txt, o.x, o.y); c.fillStyle = o.c; c.fillText(o.txt, o.x, o.y); });
      c.globalAlpha = 1;
      if (G.banner > 0) { var a = Math.min(1, G.banner * 1.5, (1.8 - G.banner) * 4), sc = 1 + (1 - Math.min(1, (1.8 - G.banner) * 3)) * 0.4; c.save(); c.translate(W / 2, H * 0.32); c.scale(sc, sc); c.globalAlpha = a; c.font = '900 40px system-ui,-apple-system,sans-serif'; c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeText(G.bannerTxt, 0, 0); c.fillStyle = '#fff'; c.fillText(G.bannerTxt, 0, 0); c.restore(); }
      if (G.flash > 0) { var rg = c.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75); rg.addColorStop(0, 'rgba(255,69,58,0)'); rg.addColorStop(1, 'rgba(255,69,58,' + (G.flash * 0.55) + ')'); c.fillStyle = rg; c.fillRect(0, 0, W, H); }
      var vg = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      c.restore();
    }
    function loop(now) {
      if (!G || G.st !== 'run') return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt); if (G && G.st === 'run') { draw(); raf = requestAnimationFrame(loop); }
    }
    function loopOnce() { /* gambar awal sudah dilakukan; animasi awan di layar mulai tidak diperlukan */ }

    return { title: 'Coin Catcher', mount: mount, unmount: unmount, onClick: onClick, musicTrack: 'arcade', wantsMusic: function () { return G && G.st === 'run'; }, onEscape: function () { if (G && G.st === 'run') { pause(); return true; } return false; }, onBack: function () { if (G && G.st === 'run') { pause(); return true; } return false; } };
  })();

  GAMES.coin = CC;

  window.DKGames = {
    register: function (id, def) { GAMES[id] = def; },
    open: openGame, close: closeGame, isOpen: function () { return !!layer; },
    load: gload, save: gsave, fmtN: fmtN, esc: esc, icon: I
  };

  /* ---- integrasi ke halaman "Mini Games" ---- */
  if (typeof R !== 'undefined') R.game = launcherHtml;
  if (typeof A !== 'undefined') A.gplay = function (b) { openGame(b.dataset.g); };
})();
