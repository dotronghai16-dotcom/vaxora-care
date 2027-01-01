/* 26/12 (anh Hải): liên thông ba nguồn khách Data TCQG, Khách cũ, Cọc. Cùng số điện thoại = cùng nhà.
   Chỉ nhắc để phối hợp, không khoá ai, không chuyển data. Máy chủ chỉ trả nhà mà người đang xem có giữ khách; không gửi số, tên khách, ghi chú của bên kia (SQL 057).
   01/01: danh sách của ASM nặng 2,4 MB mà cứ 10 phút tải lại trọn bộ. Nay chia nhóm, chỉ nhận nhóm vừa đổi (SQL 064) và giữ bản mã hoá trên máy.
   Máy chủ chưa có 057 thì cả phần này tự ẩn. Màn nào cần: đặt <span data-lt="T:mã"> (nhãn ở danh sách) hoặc <div data-ltd="T:mã"> (dòng nhắc ở chi tiết). */
var VXLT = (function () {
  var A = null, IX = {}, SD = {}, luc = 0, dang = null, tk = '', tat = false, lan = 0, chuoi = '', P = null, c62 = false, hen = 0, MO = {}, NG = { T: 'Data TCQG', K: 'Khách cũ', C: 'Cọc' };
  function h(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ngay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
  function cach(t) { var n = Math.round((ngay(Date.now()) - ngay(t)) / 864e5); return n <= 0 ? 'hôm nay' : n === 1 ? 'hôm qua' : n < 31 ? n + ' ngày trước' : dm(t) }
  function dm(t) { var d = new Date(t); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) }
  function shopNgan(s) { var t = /^VX\b/i.test(s || '') && String(s).match(/Thanh Trì|Phú Xuyên/); if (t) return 'Trung tâm ' + t[0]; return String(s || '').replace(/^(VX|LC)\s+(HNI|HNO)?\s*/i, function (m, a) { return a.toUpperCase() === 'VX' ? 'Trung tâm ' : '' }) }
  /* phần tử là một nhà, hoặc [nhà, [khách]] khi khách đó còn ở một nhà đứng trước: nhà đứng trước luôn được hiện */
  function dat(a) { IX = {}; SD = {}; lan++; A = a.map(function (x) { var p = x[1] || [], z = x[0] || x; z.v.forEach(function (v) { (v.m || []).forEach(function (m) { var k = v.l + ':' + m, c = IX[k] = IX[k] || []; if (p.indexOf(k) < 0 && x[0]) c.unshift(z); else c.push(z) }) }); if (z.s) SD[z.s] = z; return z }); if (A[0] && A[0].s) A.sort(function (x, y) { return x.s < y.s ? -1 : 1 }) }
  /* trả danh sách mới, hoặc null khi không có gì đổi */
  function hoi(ai) {
    if (c62 || !window.LUU) return rpc('u_lien_thong', {}).then(function (a) { var c = JSON.stringify(a || []); if (c === chuoi) return null; chuoi = c; return a || [] });
    return (P ? Promise.resolve() : LUU.doc('lt').then(function (x) { if (!P && ai === tk) P = x && x.b === 1 && x.P || {} })).then(function () { return rpc('u_lien_thong_phan', { p_giu: dau() }) }).then(function (r) {
      if (ai !== tk) return null; var b, a = []; for (b in r.p) P[b] = r.p[b]; (r.bo || []).forEach(function (x) { delete P[x] }); var doi = Object.keys(r.p).length || (r.bo || []).length; if (doi) cat(ai); if (!doi && A) return null;
      for (b in P) a = a.concat(P[b][1].map(function (x) { return Array.isArray(x) ? x : [x] })); return a
    }, function (e) { if (!thieu(e)) throw e; c62 = true; return hoi(ai) })
  }
  function dau() { var o = {}; for (var b in P) o[b] = P[b][0]; return o }
  function thieu(e) { return /could not find|schema cache|does not exist/i.test((e && e.message) || '') }
  function cat(ai) { if (hen) return; hen = setTimeout(function () { hen = 0; if (ai === tk && ME) LUU.ghi('lt', { b: 1, P: P }) }, 9000) }
  function tai(moi) {
    if (typeof ME === 'undefined' || !ME) return; if (tk !== ME.ma_tk) { tk = ME.ma_tk; A = null; IX = {}; SD = {}; luc = 0; tat = false; dang = null; chuoi = ''; P = null }
    /* 30/12: lúc vừa mở app, màn chính chưa có chỗ nào cần nhãn thì đợi 5 giây, nhường máy chủ cho số liệu chính */
    if (!moi && !A && !luc && !tat && !document.querySelector('[data-lt],[data-ltd]')) { if (MO.tk !== tk) { MO = { tk: tk, luc: Date.now() }; setTimeout(function () { tai() }, 5100) } if (Date.now() - MO.luc < 5000) return dang }
    if (tat || dang || (!moi && (window.denLuot ? !denLuot(luc, 10) : Date.now() - luc < 600000))) return dang; var ai = tk; luc = Date.now();
    return dang = hoi(ai).then(function (a) { dang = null; if (ai !== tk || !ME) return; if (a) { dat(a); veHet(); if (ME.vai_tro === 'ASM' && S.page === 'a_pc' && !document.querySelector('.modal') && window.ASM) ASM.render() } },
      function (e) { dang = null; if (thieu(e)) tat = true })
  }
  function cua(k) { return (IX[k] || [])[0] || null }
  function minh(z, k) { var l = k[0], m = k.slice(2); return z.v.filter(function (v) { return v.l === l && (v.m || []).indexOf(m) >= 0 })[0] || {} }
  /* các nơi khác của cùng nhà, xếp việc cần để ý lên trước: 3 = vừa liên hệ, 2 = đã hẹn, 1.5 = khách đã từ chối hoặc sai số, 1 = người khác đang giữ */
  function khac(z, k) {
    var me = minh(z, k), nay = Date.now(); return z.v.filter(function (v) { return v !== me }).map(function (v) {
      var ng = v.tk && v.tk !== me.tk, d = 0; if (ng && v.u && nay - new Date(v.u) < 3 * 864e5) d = 3; else if (ng && v.o && v.h) d = 2; else if (v.d) d = 1.5; else if (ng && v.o) d = 1; return { v: v, d: d, be: !!(v.bs && me.bs && v.b === me.b) }
    }).sort(function (a, b) { return b.d - a.d || (b.v.o || 0) - (a.v.o || 0) || String(b.v.u || '').localeCompare(String(a.v.u || '')) })
  }
  function nhan(k) { var z = cua(k); if (!z) return ''; var x = khac(z, k)[0]; return x ? '<span class="lt-n' + (x.d >= 1.5 ? ' lt-w' : '') + '" title="Khách này còn ở ' + h(NG[x.v.l]) + '">' + (x.be ? 'Cùng bé' : 'Cùng nhà') + '</span>' : '' }
  function dai(k) {
    var z = cua(k); if (!z) return ''; var a = khac(z, k), x = a[0]; if (!x) return ''; var v = x.v, me = minh(z, k), toi = ME && v.tk === ME.ma_tk, ai = !v.tk ? '' : toi ? 'anh/chị' : '<b>' + h(v.n) + '</b>' + (v.sh ? ' · ' + h(shopNgan(v.sh)) : ''), nhom = NG[v.l] + (v.vx ? ' (' + h(String(v.vx).split(' · ').slice(0, 2).join(', ')) + ')' : ''), t;
    if (x.d === 3) t = ai + ' vừa liên hệ ' + cach(v.u) + (v.k ? ': ' + h(v.k) : '') + (v.h ? ', hẹn ' + dm(v.h) : '') + '. Hỏi lại trước khi gọi.';
    else if (x.d === 2) t = ai + ' đã hẹn khách ' + dm(v.h) + ' ở ' + nhom + '.';
    else if (x.d === 1.5) t = 'Ở ' + nhom + ', khách đã báo: ' + h(v.k) + (v.u ? ' (' + cach(v.u) + ')' : '') + '.';
    else if (toi && me.tk === v.tk) t = (v.o ? 'Anh/chị cũng đang giữ ' : 'Anh/chị đã chăm xong ') + nhom + '. ' + (v.o ? 'Gọi một lần cho cả hai.' : '');
    else if (v.tk) t = ai + (v.o ? ' đang giữ ' : ' đã chăm xong ') + nhom + '.';
    else t = 'Còn có ở ' + nhom + ', chưa ai chăm.';
    return '<button type="button" class="lt-d' + (x.d >= 1.5 ? ' lt-w' : '') + '" data-ltm="' + h(k) + '"><i aria-hidden="true">' + (x.d >= 1.5 ? '!' : '⌂') + '</i><span><b>' + (x.be ? 'Cùng bé này' : 'Cùng số điện thoại') + (a.length > 1 ? ' · ' + a.length + ' nơi' : '') + ':</b> ' + t + '</span><em aria-hidden="true">›</em></button>'
  }
  var CSS = '.lt-n{display:inline-block;border-radius:99px;padding:1px 8px;font-size:12px;font-weight:700;line-height:18px;background:rgba(29,135,135,.13);white-space:nowrap;vertical-align:middle}.lt-n.lt-w{background:rgba(232,140,20,.2)}[data-lt]:not(:empty){margin-left:6px}[data-ltd]:not(:empty){margin:0 0 10px}' +
    '.lt-d{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:0;border-radius:12px;padding:10px 12px;min-height:44px;font:inherit;font-size:14px;line-height:1.45;color:inherit;background:rgba(29,135,135,.1);cursor:pointer}.lt-d>span{flex:1;min-width:0;font-weight:400;overflow-wrap:anywhere}.lt-d i{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:13px;color:#fff;background:#1d8787}.lt-d em{font-style:normal;opacity:.6;align-self:center;font-size:18px}.lt-d.lt-w{background:rgba(232,140,20,.15)}.lt-d.lt-w i{background:#b45f06}' +
    '.lt-v{border-top:1px solid var(--line);padding:10px 0;display:grid;gap:3px;font-size:14px}.lt-v:first-of-type{border-top:0}.lt-v .meta b{color:var(--ink)}.lt-v label{display:flex;gap:8px;align-items:center;min-height:36px}';
  function css(d) { if (d.getElementById('lt-css')) return; var s = d.createElement('style'); s.id = 'lt-css'; s.textContent = CSS; d.head.appendChild(s) }
  function ve(d) {
    if (!d || !d.querySelectorAll) return; css(d.ownerDocument || d); d.querySelectorAll('[data-lt]').forEach(function (e) { var x = nhan(e.dataset.lt); if (e._lt !== x) { e._lt = x; e.innerHTML = x } });
    d.querySelectorAll('[data-ltd]').forEach(function (e) { var x = dai(e.dataset.ltd); if (e._lt !== x) { e._lt = x; e.innerHTML = x } }); d.querySelectorAll('[data-ltm]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); mo(b.dataset.ltm) } })
  }
  function veHet() { ve(document); document.querySelectorAll('#kf>iframe').forEach(function (f) { try { ve(f.contentDocument) } catch (e) { } }) }
  /* mở đủ các nơi của một nhà */
  function mo(k, z) {
    z = z || cua(k); if (!z) return; var me = k ? minh(z, k) : {}, asm = ME.vai_tro === 'ASM' && z.s, ng = {}, d = document.createElement('div'); d.className = 'modal'; css(document); z.v.forEach(function (v) { if (v.o && v.tk) ng[v.tk] = v.n });
    var be = {}; z.v.forEach(function (v) { if (v.bs) (be[v.b] = be[v.b] || []).push(v) }); var noi = Object.keys(be).map(function (b) { var T = be[b].filter(function (v) { return v.l === 'T' && v.q }), K = be[b].filter(function (v) { return v.l === 'K' && !v.q }), g = T.concat(K).filter(function (v) { return v.m })[0]; return T.length && K.length && g ? g : null }).filter(Boolean)[0];
    var ten = function (v) { return v.tk === ME.ma_tk ? 'Anh/chị' : v.n ? h(v.n) : '' };
    d.innerHTML = '<div class="card" style="width:100%;max-width:560px;border-radius:22px 22px 0 0;padding:18px;max-height:88vh;overflow:auto"><h2 style="font-size:18px;margin:0 0 2px">Cùng nhà' + (z.s ? ' · ' + h(z.s) : '') + '</h2><div class="meta" style="margin-bottom:6px">Cùng số điện thoại, ở ' + z.v.length + ' nơi.' + (z.cn ? ' Người chính: <b style="color:var(--ink)">' + (z.c === ME.ma_tk ? 'Anh/chị' : h(z.cn)) + '</b>' + (z.tay ? ' (ASM chọn)' : '') + '.' : '') + '</div>' +
      z.v.map(function (v) { return '<div class="lt-v"><div><span class="lt-n" style="margin-right:6px">' + NG[v.l] + '</span>' + (v === me ? '<span class="meta">đang xem</span>' : v.bs && me.bs && v.b === me.b ? '<span class="meta">cùng bé</span>' : '') + '</div><div><b>' + (ten(v) || 'Chưa ai chăm') + '</b>' + (v.sh ? ' <span class="meta">· ' + h(shopNgan(v.sh)) + '</span>' : '') + '</div>' + (v.vx ? '<div class="meta">' + h(v.vx) + '</div>' : '') +
        '<div class="meta">' + [v.o ? (v.tk ? 'Đang chăm' : 'Trong kho') : v.tk ? 'Đã xong' : 'Trong kho', v.u ? 'liên hệ ' + cach(v.u) + (v.k ? ': <b>' + h(v.k) + '</b>' : '') : 'chưa liên hệ', v.h ? 'hẹn <b>' + dm(v.h) + '</b>' : ''].filter(Boolean).join(' · ') + '</div></div>' }).join('') +
      (asm && Object.keys(ng).length > 1 ? '<div class="lt-v"><b>Chọn người chính của nhà này</b>' + Object.keys(ng).map(function (t) { return '<label><input type="radio" name="ltc" value="' + h(t) + '"' + (z.c === t ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)">' + h(ng[t]) + '</label>' }).join('') + '<div class="meta">Chỉ để nhắc nhau ai gọi. Data ai giữ vẫn giữ nguyên.</div></div>' : '') +
      '<div class="acts" style="margin-top:8px">' + (noi ? '<button class="btn b2" data-be style="flex:1">Đúng là cùng một bé</button>' : '') + '<button class="btn b3" data-x style="flex:1">Đóng</button></div></div>';
    document.body.appendChild(d); d.onclick = function (e) { if (e.target === d || e.target.closest('[data-x]')) d.remove() };
    d.querySelectorAll('[name=ltc]').forEach(function (r) { r.onchange = function () { rpc('u_lt_chinh', { p_sdt: z.s, p_ma_tk: r.value, p_req: rid() }).then(function () { toast('Đã chọn người chính'); return tai(true) }).then(function () { d.remove(); if (S.page === 'a_pc') ASM.render() }, fail) } });
    var b = d.querySelector('[data-be]'); if (b) b.onclick = function () { b.disabled = true; rpc('u_lt_cung_be', { p_l: noi.l, p_ma: noi.m[0], p_req: rid() }).then(function () { d.remove(); toast('Đã nối: khách cũ mang mã trẻ TCQG'); tai(true) }, function (e) { b.disabled = false; fail(e) }) }
  }
  /* màn vẽ lại lúc nào thì điền nhãn lúc đó; nhìn vào phần tử mới, không vẽ lại cả màn */
  var ch = 0; function nhip() { if (ch) return; ch = 1; requestAnimationFrame(function () { ch = 0; if (typeof ME === 'undefined' || !ME) return; tai(); if (A && A.length) ve(document) }) }
  addEventListener('DOMContentLoaded', function () { new MutationObserver(nhip).observe(document.body, { childList: true, subtree: true }) });
  return { tai: tai, ve: ve, mo: mo, nhan: nhan, dai: dai, co: function () { return !tat && !!A }, ds: function () { return A || [] }, theoSo: function (s) { return SD[s] || null }, lan: function () { return lan }, NG: NG, cach: cach, shopNgan: shopNgan }
})();
