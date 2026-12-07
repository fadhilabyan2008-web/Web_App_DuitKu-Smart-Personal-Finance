/* DuitKu v16 — "Layanan" di bawah Dompet pada form transaksi.
   Dompet bertipe Rekening bank / E-wallet menampilkan pilihan layanan (BRI, BCA, GoPay, OVO, ...) atau isian nama sendiri.
   Hasil baca struk mengisi dompet berdasarkan JENIS (bank / e-wallet / tunai) dan layanan otomatis. */
(function () {
  'use strict';
  var OTHER = '__other';
  function needs(w) { return !!w && (w.type === 'Rekening bank' || w.type === 'E-wallet'); }
  function list(type) { var g = (typeof WALLET_PROV !== 'undefined' && WALLET_PROV[type]) || []; var out = []; g.forEach(function (x) { x[1].forEach(function (n) { if (!/^lainnya$/i.test(n)) out.push(n); }); }); return out; }
  function opts(type, sel) {
    var g = (WALLET_PROV[type] || []), known = list(type), isOther = sel && known.indexOf(sel) < 0;
    return '<option value="">' + (type === 'E-wallet' ? 'Pilih e-wallet…' : 'Pilih bank…') + '</option>' +
      g.map(function (grp) { var a = grp[1].filter(function (n) { return !/^lainnya$/i.test(n); }); return a.length ? '<optgroup label="' + esc(grp[0]) + '">' + a.map(function (n) { return '<option value="' + esc(n) + '"' + (n === sel ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('') +
      '<option value="' + OTHER + '"' + (isOther ? ' selected' : '') + '>Lainnya (tulis sendiri)</option>';
  }
  function fieldHtml(key, type, val) {
    var known = list(type), isOther = !!val && known.indexOf(val) < 0;
    return '<label class="svc-l">Layanan<select name="' + key + '">' + opts(type, val) + '</select></label>' +
      '<label class="svc-n"' + (isOther ? '' : ' hidden') + '>Nama layanan<input name="' + key + 'Name" maxlength="40" placeholder="' + (type === 'E-wallet' ? 'mis. Flip, Bukalapak Wallet' : 'mis. Bank Sinarmas, Bank Mayapada') + '" value="' + (isOther ? esc(val) : '') + '"></label>';
  }
  /* satu slot per pilihan dompet; isi mengikuti jenis dompet yang dipilih */
  function sync(f) {
    if (!f || !f.elements) return;
    [['wallet', 'svc'], ['to', 'svcTo']].forEach(function (p) {
      var sel = f.elements[p[0]]; if (!sel || sel.tagName !== 'SELECT') return;
      var lab = sel.closest('label'), slot = f.querySelector('.svc-slot[data-for="' + p[0] + '"]');
      if (!slot) { slot = document.createElement('div'); slot.className = 'svc-slot'; slot.dataset.for = p[0]; lab.after(slot); }
      var w = wal(sel.value), t = needs(w) ? w.type : '';
      if (slot.dataset.t !== t || slot.dataset.w !== sel.value) {
        var keep = '', cur = f.elements[p[1]];
        if (cur && slot.dataset.t === t) keep = cur.value === OTHER ? ((f.elements[p[1] + 'Name'] || {}).value || '') : cur.value;
        else keep = (f.dataset[p[1] + '0'] || '');
        if (!keep && w && t) { var d = list(t).filter(function (n) { return n === w.name; })[0]; if (d) keep = d; }
        slot.dataset.t = t; slot.dataset.w = sel.value;
        slot.innerHTML = t ? fieldHtml(p[1], t, keep) : ''; slot.hidden = !t;
        if (t && typeof fillPlaceholders === 'function') try { fillPlaceholders(slot); } catch (e) {}
      }
    });
  }
  document.addEventListener('change', function (e) {
    var el = e.target, f = el && el.form; if (!f || f.id !== 'mf') return;
    if (el.name === 'wallet' || el.name === 'to') sync(f);
    if (el.name === 'svc' || el.name === 'svcTo') { var n = f.elements[el.name + 'Name']; if (n) { var l = n.closest('label'); l.hidden = el.value !== OTHER; if (el.value === OTHER) n.focus(); } }
  });
  /* API untuk pemindai struk */
  function setSvc(f, role, name) {
    var key = role === 'to' ? 'svcTo' : 'svc'; sync(f);
    var s = f.elements[key]; if (!s || !name) return false;
    var t = (wal(f.elements[role].value) || {}).type, known = list(t);
    if (known.indexOf(name) > -1) { s.value = name; } else { s.value = OTHER; var n = f.elements[key + 'Name']; if (n) { n.value = name; n.closest('label').hidden = false; } }
    s.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }
  function valOf(f, key) {
    var s = f.elements[key]; if (!s) return '';
    return s.value === OTHER ? String((f.elements[key + 'Name'] || {}).value || '').trim() : s.value;
  }

  var _tx = txModal;
  txModal = function (t) {
    var r = _tx.apply(this, arguments), f = document.getElementById('mf');
    if (f) { f.dataset.svc0 = (t && t.svc) || ''; f.dataset.svcTo0 = (t && t.svcTo) || ''; sync(f); }
    return r;
  };
  if (typeof txSwitch === 'function') { var _sw = txSwitch; txSwitch = function () { var r = _sw.apply(this, arguments); var f = document.getElementById('mf'); setTimeout(function () { sync(f); }, 0); setTimeout(function () { sync(f); }, 420); return r; }; }
  var _save = saveTx;
  saveTx = function (f, t, type) {
    var svc = valOf(f, 'svc'), svcTo = type === 'tf' ? valOf(f, 'svcTo') : '', wid = f.elements.wallet && f.elements.wallet.value;
    var r = _save.apply(this, arguments);
    if (r === true) {
      var rec = t ? D.tx.find(function (x) { return x.id === t.id; }) : D.tx[D.tx.length - 1];
      if (rec) { rec.svc = needs(wal(rec.wallet)) ? svc : ''; rec.svcTo = type === 'tf' && needs(wal(rec.to)) ? svcTo : ''; save('tx'); }
    }
    return r;
  };
  var _row = txRow;
  txRow = function (t) {
    var h = _row.apply(this, arguments), w = wal(t.wallet); if (!w || (!t.svc && !t.svcTo)) return h;
    var name = esc(w.name), add = t.svc && t.svc !== w.name ? ' (' + esc(t.svc) + ')' : '';
    var to = wal(t.to), tn = to ? esc(to.name) : '', addTo = to && t.svcTo && t.svcTo !== to.name ? ' (' + esc(t.svcTo) + ')' : '';
    h = h.replace(' · ' + name, ' · ' + name + add);
    if (addTo) h = h.replace('→ ' + tn, '→ ' + tn + addTo);
    return h;
  };
  var _det = txDetail;
  txDetail = function (id) {
    var r = _det.apply(this, arguments), t = D.tx.find(function (x) { return x.id === id; });
    if (t && (t.svc || t.svcTo)) {
      var rows = document.querySelectorAll('#modal .dl > div');
      rows.forEach(function (d) { var s = d.firstElementChild; if (s && /^Dompet$/.test(s.textContent)) { var b = d.querySelector('b'); if (b) b.textContent = b.textContent + (t.svc ? ' (' + t.svc + ')' : '') ; } });
    }
    return r;
  };
  window.DKSvc = { set: setSvc, sync: sync, needs: needs, list: list };
})();
