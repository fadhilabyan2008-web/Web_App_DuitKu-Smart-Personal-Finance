/* DuitKu — avatar ilustrasi v2: gradasi latar, bayangan, telinga, pipi, alis, dan aksesori per profesi. */
(function () {
  if (typeof AVS === 'undefined') return;
  var n = 0;
  function eyes(sk, o) {
    o = o || {}; var y = o.y || 21.6;
    return '<g><ellipse cx="20.4" cy="' + y + '" rx="1.35" ry="1.6" fill="#1b1f2a"/><ellipse cx="27.6" cy="' + y + '" rx="1.35" ry="1.6" fill="#1b1f2a"/><circle cx="20.9" cy="' + (y - .6) + '" r=".5" fill="#fff"/><circle cx="28.1" cy="' + (y - .6) + '" r=".5" fill="#fff"/></g>' +
      '<path d="M18.2 18.6q2.2-1.3 4.4-.1M25.4 18.5q2.2-1.2 4.4.1" fill="none" stroke="' + (o.brow || '#3a2a20') + '" stroke-width="1.1" stroke-linecap="round"/>';
  }
  function face(sk, shade, o) {
    o = o || {};
    return '<ellipse cx="15.4" cy="22" rx="1.7" ry="2.3" fill="' + sk + '"/><ellipse cx="32.6" cy="22" rx="1.7" ry="2.3" fill="' + sk + '"/>' +
      '<ellipse cx="24" cy="21" rx="8.6" ry="9.4" fill="' + sk + '"/><ellipse cx="24" cy="27.5" rx="6.2" ry="3" fill="' + shade + '" opacity=".16"/>' +
      '<circle cx="17.8" cy="25" r="1.9" fill="#ff7a8a" opacity=".28"/><circle cx="30.2" cy="25" r="1.9" fill="#ff7a8a" opacity=".28"/>' +
      '<path d="M24 22.6q-.9 1.9 .4 2.5" fill="none" stroke="' + shade + '" stroke-width=".9" stroke-linecap="round" opacity=".7"/>' +
      '<path d="' + (o.grin ? 'M20.6 26.6q3.4 3.2 6.8 0z' : 'M21 26.8q3 2.4 6 0') + '" fill="' + (o.grin ? '#7a2e2e' : 'none') + '" stroke="#8a3d2a" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function body(c1, c2, o) {
    o = o || {}; var id = 'avb' + (++n);
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<path d="M5.5 48c0-9.5 7.5-14.2 18.5-14.2S42.5 38.5 42.5 48z" fill="url(#' + id + ')"/>' + (o.collar || '');
  }
  function neck(sk, shade) { return '<rect x="20.3" y="28" width="7.4" height="8" rx="3" fill="' + sk + '"/><path d="M20.3 31.5q3.7 3 7.4 0v-2.2h-7.4z" fill="' + shade + '" opacity=".25"/>'; }
  function build(o) {
    var gid = 'avg' + (++n), sk = o.skin || '#f2c9a0', sh = o.shade || '#c98a63', hair = o.hair || '#2b2d42';
    var bg = '<defs><radialGradient id="' + gid + '" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="' + o.bg[0] + '"/><stop offset="1" stop-color="' + o.bg[1] + '"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#' + gid + ')"/><circle cx="34" cy="13" r="7" fill="#fff" opacity=".12"/>';
    return bg + (o.back || '') + body(o.shirt[0], o.shirt[1], { collar: o.collar }) + neck(sk, sh) + face(sk, sh, o) + eyes(sk, o) + (o.front || '') + (o.extra || '');
  }
  var H = {
    short: function (c) { return '<path d="M15 20.5c-.6-8 3.6-12.4 9-12.4s9.6 4.4 9 12.4c-1.4-3.2-3.6-5-6.4-5.8-2.6 1-5.8 1-8 .2-1.6 1.2-2.7 3.2-3.6 5.6z" fill="' + c + '"/>'; },
    side: function (c) { return '<path d="M14.8 22c-1-9 3.4-14 9.4-14 5.6 0 9.8 4.2 9 13.6-1-3-2.2-5-4-6.4-4.6 1.6-9.4.8-11.6-1.4-1.6 2-2.4 5-2.8 8.2z" fill="' + c + '"/>'; },
    long: function (c) { return { back: '<path d="M13.6 24c-1.6-11 3-16.5 10.4-16.5S36 13 34.4 24l1 13c-2.5 1.4-4 .5-5-1.5H18.6c-1 2-2.5 2.9-5 1.5z" fill="' + c + '"/>', front: '<path d="M15.4 20c3-1.4 7-4.4 8.6-8 1.6 3.6 5.6 6.6 8.6 8-.6-6.5-4.4-10-8.6-10s-8 3.5-8.6 10z" fill="' + c + '"/>' }; },
    bun: function (c) { return { back: '<circle cx="24" cy="6.8" r="4.4" fill="' + c + '"/>', front: '<path d="M15 20.5c-.6-8 3.6-12.4 9-12.4s9.6 4.4 9 12.4c-2-3.4-5-5.2-9-5.2s-7 1.8-9 5.2z" fill="' + c + '"/>' }; },
    curly: function (c) { return '<g fill="' + c + '"><circle cx="15.5" cy="17" r="4.2"/><circle cx="20" cy="11.6" r="4.6"/><circle cx="27.4" cy="11.4" r="4.6"/><circle cx="32.6" cy="17" r="4.2"/><circle cx="24" cy="12.4" r="5.2"/></g>'; },
    hijab: function (c, sk) { return { back: '<path d="M10 40c-.6-17 3-30 14-30s14.6 13 14 30z" fill="' + c + '"/>', front: '<path d="M14.6 21c0-7.6 4-11.6 9.4-11.6s9.4 4 9.4 11.6c-2.4-2.6-5.6-3.8-9.4-3.8s-7 1.2-9.4 3.8z" fill="' + c + '"/>' }; },
    cap: function (c) { return '<path d="M14.8 19c0-7 4-10.6 9.2-10.6s9.2 3.6 9.2 10.6z" fill="' + c + '"/><path d="M12 19.4h24" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><path d="M30 19.4h8" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>'; },
    bald: function (c) { return '<path d="M15.4 20c.4-2.2 1.2-3.6 2.4-4.6M32.6 20c-.4-2.2-1.2-3.6-2.4-4.6" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>'; },
    gray: function (c) { return H.short(c); }
  };
  function mk(o, hs, hc) {
    var h = H[hs](hc, o.skin);
    if (typeof h === 'string') o.front = (o.front || '') + h; else { o.back = (o.back || '') + h.back; o.front = (o.front || '') + h.front; }
    return build(o);
  }
  var glasses = '<g fill="none" stroke="#1f2937" stroke-width="1.1"><circle cx="20.4" cy="21.6" r="3.1"/><circle cx="27.6" cy="21.6" r="3.1"/><path d="M23.5 21.4h1"/></g>';
  var beard = function (c) { return '<path d="M15.8 24c.6 7 4 11 8.2 11s7.6-4 8.2-11c-1.2 1.6-2.6 2.4-4 2.6-1.2-1.2-2.6-1.8-4.2-1.8s-3 .6-4.2 1.8c-1.4-.2-2.8-1-4-2.6z" fill="' + c + '"/><path d="M21.6 27.4q2.4 1.6 4.8 0" fill="none" stroke="#8a3d2a" stroke-width="1" stroke-linecap="round"/>'; };
  var S = { a: '#f2c9a0', b: '#e0ac82', c: '#c98a63', d: '#8d5a3b' }, SD = { a: '#c98a63', b: '#b07a55', c: '#97623f', d: '#5e3a24' };
  function P(bg, shirt, skin, hs, hc, extra, collar) { return mk({ bg: bg, shirt: shirt, skin: S[skin], shade: SD[skin], hair: hc, extra: extra, collar: collar }, hs, hc); }
  var tie = '<path d="M24 35l-2.2 3.6L24 47l2.2-8.4z" fill="#ef4444"/><path d="M24 34.5l-1.6 1.2h3.2z" fill="#b91c1c"/>';
  var collarW = '<path d="M17.6 34.6L24 41l6.4-6.4-2.4-.8L24 37l-4-3.2z" fill="#fff"/>';
  var steth = '<path d="M17 36c0 5 3 8 7 8" fill="none" stroke="#475569" stroke-width="1.3"/><circle cx="24.4" cy="44.2" r="1.6" fill="#94a3b8"/>';
  var A = {
    'av-teen': P(['#7dd3fc', '#0ea5e9'], ['#fbbf24', '#f59e0b'], 'a', 'side', '#2b2d42', '<path d="M14 19.4a10 10 0 0 1 20 0" fill="none" stroke="#111827" stroke-width="2"/><rect x="11.8" y="19" width="4.4" height="6.6" rx="2.2" fill="#111827"/><rect x="31.8" y="19" width="4.4" height="6.6" rx="2.2" fill="#111827"/>'),
    'av-teen-girl': P(['#fbcfe8', '#f472b6'], ['#a78bfa', '#7c3aed'], 'a', 'long', '#6d4c41', '<path d="M17 14.6q7 3 14 0" fill="none" stroke="#ff7ab0" stroke-width="1.6" stroke-linecap="round"/>'),
    'av-adult': P(['#6ee7b7', '#10b981'], ['#334155', '#1e293b'], 'b', 'side', '#3a2a20', tie, collarW),
    'av-woman': P(['#f9a8d4', '#ec4899'], ['#8b5cf6', '#6d28d9'], 'b', 'long', '#5b3a29'),
    'av-ninja': { _: 1 },
    'av-granny': P(['#c4b5fd', '#8b5cf6'], ['#f9a8d4', '#ec4899'], 'a', 'bun', '#e5e7eb', glasses),
    'av-grandpa': P(['#fde68a', '#f59e0b'], ['#92400e', '#78350f'], 'b', 'bald', '#e5e7eb', '<path d="M15.8 24c.6 6 4 9.6 8.2 9.6s7.6-3.6 8.2-9.6c-1.2 1.4-2.6 2.2-4 2.4-1.2-1-2.6-1.6-4.2-1.6s-3 .6-4.2 1.6c-1.4-.2-2.8-1-4-2.4z" fill="#e5e7eb"/>' + glasses),
    'av-programmer': P(['#818cf8', '#4f46e5'], ['#475569', '#334155'], 'b', 'short', '#1f2937', glasses + '<path d="M13 21.5q0-9 11-9t11 9" fill="none" stroke="#22d3ee" stroke-width="1.6"/><rect x="10.8" y="20" width="4.4" height="6" rx="2.2" fill="#22d3ee"/><rect x="32.8" y="20" width="4.4" height="6" rx="2.2" fill="#22d3ee"/>'),
    'av-gamer': P(['#a78bfa', '#6d28d9'], ['#1e293b', '#0f172a'], 'a', 'side', '#111827', '<path d="M13 21.5q0-9.5 11-9.5t11 9.5" fill="none" stroke="#c4b5fd" stroke-width="2"/><rect x="10.6" y="19.6" width="5" height="7" rx="2.5" fill="#7c3aed" stroke="#c4b5fd" stroke-width=".8"/><rect x="32.4" y="19.6" width="5" height="7" rx="2.5" fill="#7c3aed" stroke="#c4b5fd" stroke-width=".8"/>'),
    'av-student': P(['#7dd3fc', '#0284c7'], ['#2563eb', '#1d4ed8'], 'a', 'short', '#1e293b', '<path d="M16.4 13v3.2c4.2 2 10.9 2 15.2 0V13z" fill="#334155"/><path d="M8.5 10.6L24 3.4l15.5 7.2L24 17.6z" fill="#1e293b"/><path d="M24 10.5l14.5 .1" stroke="#fbbf24" stroke-width="1.1" stroke-linecap="round"/><path d="M38.2 10.8v6.2" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/><circle cx="38.2" cy="17.6" r="1.3" fill="#fbbf24"/>'),
    'av-astronaut': { _: 1 }, 'av-robot': { _: 1 }, 'av-hacker': { _: 1 },
    'av-pupil': P(['#93c5fd', '#3b82f6'], ['#ffffff', '#e2e8f0'], 'b', 'side', '#1e293b', '<path d="M19 34.6l5 4.4 5-4.4" fill="none" stroke="#ef4444" stroke-width="1.6"/><path d="M24 38.4l-1.6 2.6 1.6 6 1.6-6z" fill="#ef4444"/>', '<path d="M17.6 34.6L24 41l6.4-6.4-2.4-.8L24 37l-4-3.2z" fill="#f1f5f9"/>'),
    'av-casual': P(['#fda4af', '#f43f5e'], ['#14b8a6', '#0f766e'], 'b', 'curly', '#3f2d24'),
    'av-elder-man': P(['#94a3b8', '#475569'], ['#475569', '#334155'], 'c', 'bald', '#e5e7eb', beard('#e5e7eb') + glasses),
    'av-elder-woman': P(['#ddd6fe', '#8b5cf6'], ['#a78bfa', '#7c3aed'], 'b', 'bun', '#f3f4f6', ''),
    'av-teen-alt': P(['#93c5fd', '#2563eb'], ['#ef4444', '#b91c1c'], 'c', 'cap', '#111827', ''),
    'av-teen-girl-alt': P(['#f5d0fe', '#c026d3'], ['#f472b6', '#db2777'], 'c', 'long', '#4c1d95', '<path d="M31 11.5l3-2.4 1.4 3.4z" fill="#fde047"/>'),
    'av-adult-casual': P(['#5eead4', '#0d9488'], ['#f59e0b', '#d97706'], 'b', 'short', '#78350f', beard('#78350f')),
    'av-woman-casual': P(['#fbcfe8', '#db2777'], ['#fb7185', '#e11d48'], 'c', 'hijab', '#0ea5e9'),
    'av-professional': P(['#a5b4fc', '#4338ca'], ['#1e293b', '#0f172a'], 'a', 'side', '#2b2d42', tie, collarW),
    'av-artist': P(['#fde68a', '#fb7185'], ['#f472b6', '#be185d'], 'b', 'bun', '#7c2d12', '<path d="M9 14c3-5 9-6 13-4" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/><path d="M15 12.5q9-4 18 0" fill="none" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>'),
    'av-athlete': P(['#fdba74', '#ea580c'], ['#22c55e', '#15803d'], 'd', 'short', '#111827', '<path d="M13.5 17.5q10.5-4.5 21 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'),
    'av-chef': P(['#e2e8f0', '#94a3b8'], ['#ffffff', '#e2e8f0'], 'a', 'short', '#5b3a29', '<g fill="#fff"><circle cx="18" cy="9.5" r="4.4"/><circle cx="24" cy="7.4" r="5"/><circle cx="30" cy="9.5" r="4.4"/><rect x="16.2" y="9.5" width="15.6" height="7" rx="1.6"/></g><path d="M16.4 14.8h15.2" stroke="#cbd5e1" stroke-width=".8"/>', '<path d="M18 34.6l6 7.4 6-7.4" fill="none" stroke="#cbd5e1" stroke-width="1.2"/>'),
    'av-doctor': P(['#a7f3d0', '#14b8a6'], ['#ffffff', '#e2e8f0'], 'b', 'long', '#3f2d24', steth + '<rect x="30.5" y="40" width="5" height="1.6" rx=".8" fill="#14b8a6"/>', '<path d="M17.6 34.6L24 41l6.4-6.4-2.4-.8L24 37l-4-3.2z" fill="#14b8a6"/>'),
    'av-teacher': P(['#fcd34d', '#d97706'], ['#16a34a', '#166534'], 'b', 'side', '#44403c', glasses + '<rect x="33" y="38" width="8" height="6" rx="1" fill="#fff" stroke="#16a34a"/>'),
    'av-traveler': P(['#7dd3fc', '#0369a1'], ['#fb923c', '#ea580c'], 'b', 'cap', '#0f766e', '<path d="M5.5 48c3-6 7-9 11-10" stroke="#78350f" stroke-width="2" fill="none"/>')
  };
  /* karakter khusus (tanpa wajah standar) */
  var gid = 'avx';
  A['av-ninja'] = '<defs><radialGradient id="avn" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#64748b"/><stop offset="1" stop-color="#1e293b"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#avn)"/><path d="M5.5 48c0-9.5 7.5-14.2 18.5-14.2S42.5 38.5 42.5 48z" fill="#0f172a"/><rect x="20" y="28" width="8" height="8" rx="3" fill="#111827"/><ellipse cx="24" cy="21" rx="9.4" ry="10.2" fill="#111827"/><rect x="14.8" y="17.6" width="18.4" height="7" rx="3.5" fill="#f2c9a0"/><ellipse cx="20" cy="21.2" rx="1.5" ry="1.7" fill="#111"/><ellipse cx="28" cy="21.2" rx="1.5" ry="1.7" fill="#111"/><circle cx="20.5" cy="20.6" r=".5" fill="#fff"/><circle cx="28.5" cy="20.6" r=".5" fill="#fff"/><rect x="13.6" y="13.6" width="20.8" height="3.2" rx="1" fill="#ef4444"/><path d="M34 14.4l6 3.4-5.6.6zM34 15.4l5 5-5.4-1z" fill="#dc2626"/><circle cx="34" cy="13" r="7" fill="#fff" opacity=".08"/>';
  A['av-astronaut'] = '<defs><radialGradient id="ava" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#312e81"/><stop offset="1" stop-color="#020617"/></radialGradient><radialGradient id="avv" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#ava)"/><g fill="#fff"><circle cx="8" cy="9" r=".7"/><circle cx="40" cy="14" r=".6"/><circle cx="35" cy="6" r=".5"/><circle cx="10" cy="30" r=".5"/></g><path d="M8 48v-7c0-7 7-11 16-11s16 4 16 11v7z" fill="#e2e8f0"/><rect x="19" y="38" width="10" height="5" rx="1.4" fill="#ef4444"/><circle cx="24" cy="19.5" r="13.2" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.6"/><ellipse cx="24" cy="20" rx="9.2" ry="9.6" fill="url(#avv)" stroke="#67e8f9" stroke-width="1.2"/><path d="M18.5 16.5q2.5-3 6-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><circle cx="21" cy="21" r="1" fill="#fff" opacity=".9"/><circle cx="27" cy="21" r="1" fill="#fff" opacity=".9"/><path d="M21.5 24.4q2.5 2 5 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/>';
  A['av-robot'] = '<defs><radialGradient id="avr" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#64748b"/><stop offset="1" stop-color="#1e293b"/></radialGradient><linearGradient id="avrb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient></defs><circle cx="24" cy="24" r="24" fill="url(#avr)"/><path d="M10 48V37c0-5 6-8 14-8s14 3 14 8v11z" fill="url(#avrb)"/><circle cx="24" cy="39" r="2.4" fill="#22d3ee"/><rect x="11.5" y="9" width="25" height="20" rx="7" fill="url(#avrb)" stroke="#475569" stroke-width="1.4"/><rect x="15" y="14" width="18" height="9.5" rx="4.4" fill="#0f172a"/><circle cx="20" cy="18.8" r="2.4" fill="#22d3ee"/><circle cx="28" cy="18.8" r="2.4" fill="#22d3ee"/><circle cx="20.8" cy="18" r=".7" fill="#fff"/><circle cx="28.8" cy="18" r=".7" fill="#fff"/><path d="M20 25.8h8M24 9V5.4" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="4.4" r="1.6" fill="#f87171"/><rect x="8.4" y="15" width="3.2" height="8" rx="1.6" fill="#64748b"/><rect x="36.4" y="15" width="3.2" height="8" rx="1.6" fill="#64748b"/>';
  A['av-hacker'] = '<defs><radialGradient id="avh" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#14532d"/><stop offset="1" stop-color="#020617"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#avh)"/><g fill="#22c55e" opacity=".35" font-family="monospace" font-size="5"><text x="3" y="9">01</text><text x="36" y="12">10</text><text x="4" y="44">11</text><text x="35" y="42">01</text></g><path d="M8 48c0-7 3-11 8-13-3-3-5-7-5-12 0-8 5-13 13-13s13 5 13 13c0 5-2 9-5 12 5 2 8 6 8 13z" fill="#1f2937"/><ellipse cx="24" cy="23.5" rx="8" ry="9" fill="#0b1220"/><rect x="18" y="21" width="4.6" height="2.6" rx="1.3" fill="#22c55e"/><rect x="25.4" y="21" width="4.6" height="2.6" rx="1.3" fill="#22c55e"/><path d="M20 28.5h8" stroke="#22c55e" stroke-width="1.3" stroke-linecap="round"/>';
  Object.keys(A).forEach(function (k) { AVS[k] = A[k]; });
})();
