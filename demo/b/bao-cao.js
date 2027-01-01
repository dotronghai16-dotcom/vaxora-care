/* 02/01/2027 (anh Hải): khu BÁO CÁO. Đi từ toàn khu vực xuống Shop rồi xuống từng người; cấp nào cũng trả lời ba câu: tiến độ, công việc, kết quả, rồi tới nội dung khách trả lời.
   Không đọc thêm gì từ máy chủ: Tiến độ lấy từ các việc đang giao (cùng nguồn với Tổng quan), Công việc và Kết quả lấy từ cong-viec.js (lượt ghi trong khoảng ngày đang chọn). */
var BAOCAO = (function () {
  var K = CV.kn, B = K.B, NH = K.NH, SX = { c: '', d: -1 }, HET = { b: 0, k: 0 }, GOM = '', CU = null;
  var SEG = [['chua', 'Chưa làm'], ['dang', 'Đang chăm'], ['hen', 'Có hẹn'], ['xong', 'Đã xong']];
  function so(n) { return Number(n || 0).toLocaleString('vi-VN') }
  function pt(a, b) { if (!b || !a) return '0%'; var p = a / b * 100; return (p < 1 ? '<1' : p > 99 && p < 100 ? '>99' : Math.round(p)) + '%' }
  function mau(k) { return VXBD.MAUS[k][0] }
  function U() { return ASM.X.u }
  function shopCua(tk) { return (D.acc[tk] || {}).id_shop || '' }

  /* Việc đang giao trong đúng phạm vi đang xem */
  function viec() { return U().bcViec(B.shop).filter(function (v) { return (!B.tk || v.ng === B.tk) && (!B.loai || v.loai === B.loai) }) }
  function td(V) { var r = { n: V.length, chua: 0, dang: 0, hen: 0, xong: 0, dy: 0, qh: 0, mo: 0 }; V.forEach(function (v) { r[v.seg]++; if (v.dy) r.dy++; if (v.tre > 0) r.qh++; if (v.mo) r.mo++ }); r.lam = r.n - r.chua; return r }
  /* Việc đã làm trong khoảng ngày */
  function cv(L) { var r = { kq: 0, kh: {}, tot: 0, dang: 0, chua: 0, dung: 0, gap: 0, goi: 0, nhan: 0, nd: 0, ng: {} }; L.forEach(function (x) { if (x.v === 'GOI') r.goi++; else if (x.v === 'NHAN') r.nhan++; if (x.v !== 'KQ') return; r.kq++; r.kh[x.l + x.id] = 1; r[x.nh]++; r.ng[x.tk] = 1; if (K.gap(x)) { r.gap++; if (x.nd || x.hen) r.nd++ } }); r.k = Object.keys(r.kh).length; r.nl = Object.keys(r.ng).length; return r }
  /* so với kỳ trước; kỳ trước quá ít (chênh trên 3 lần) thì chỉ nêu số kỳ trước, không nêu phần trăm */
  function soVoi(a, b, t) { if (!CU || !b) return ''; var l = lech(a, b); return l ? l + ' so với ' + t + ' (' + so(b) + ')' : t + ' ' + so(b) }
  function lech(a, b) { if (!CU || !b) return ''; var p = Math.round((a - b) / b * 100); return p > 200 ? '' : p ? '<span class="' + (p > 0 ? 'bcl-t' : 'bcl-g') + '">' + (p > 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%</span>' : '<span>bằng</span>' }

  function gomCo() { return [['shop', 'Shop'], ['ng', 'Nhân viên'], ['l', 'Nguồn khách'], ['cd', 'Chủ đề']].filter(function (g) { return g[0] === 'shop' ? !B.shop && !B.tk : g[0] === 'ng' ? !B.tk : g[0] === 'l' ? !B.loai : true }) }
  function khoaV(g, v) { return U().bcKhoa(g === 'l' ? 'loai' : g, v) }
  function khoaL(g, x) { return g === 'cd' ? x.cd || '-' : g === 'shop' ? x.shop : g === 'ng' ? x.tk : x.l }
  /* Mỗi dòng ghép tiến độ với công việc của cùng một Shop, người, nguồn hoặc chủ đề */
  function dong(g, V, L, L0) {
    var R = {}, u = U(); function o(k) { return R[k] = R[k] || { k: k, V: [], L: [], L0: [] } }
    if (g === 'shop') u.shops().forEach(function (s) { o(s.id_shop) }); if (g === 'ng' && B.shop) u.staffOf(B.shop).forEach(function (a) { o(a.ma_tk) });
    V.forEach(function (v) { var r = o(khoaV(g, v)); r.V.push(v); if (!r.ten) r.ten = u.bcTen(g === 'l' ? 'loai' : g, v) }); L.forEach(function (x) { if (x.v !== 'CHIA') o(khoaL(g, x)).L.push(x) }); L0.forEach(function (x) { var k = khoaL(g, x); if (R[k]) R[k].L0.push(x) });
    return Object.keys(R).map(function (k) { var r = R[k]; r.t = td(r.V); r.c = cv(r.L); r.c0 = cv(r.L0); r.ten = g === 'ng' ? (k.indexOf('SHOP:') ? K.ten(k) : 'Cả Shop (chưa chia)') : g === 'shop' ? (k ? shopName(k) : 'Chưa gắn Shop') : g === 'l' ? K.TL[k] : r.ten || (cat(k) || {}).ten || (k === '-' ? 'Không gắn chủ đề' : k); return r }).filter(function (r) { return r.t.n || r.c.kq || r.c.goi || r.c.nhan || g === 'shop' || g === 'ng' })
  }
  /* Nhận xét từng dòng: chỉ nêu điều đọc được từ số, không chấm điểm */
  function nx(r, C, tb) {
    var t = r.t, c = r.c, A = []; if (!r.k.indexOf('SHOP:')) return [['Chờ Quản lý chia', 'wa']]; if (t.mo && !c.kq) A.push(['Chưa ghi kết quả nào', 'wa']); else if (c.kq >= 10 && c.gap / c.kq <= C.gap / C.kq - .15) A.push(['Khó gặp khách, nên đổi giờ gọi', 'wa']); else if (c.gap >= 10 && !c.tot) A.push(['Gặp nhiều, chưa ra hẹn', 'wa']);
    if (t.qh >= 10 && t.qh / t.n >= .3) A.push(['Quá hạn nhiều', 'wa']); if (c.kq >= 10 && c.kq >= tb && c.tot && c.tot / c.kq >= C.tot / C.kq) A.push(['Ra hẹn tốt', 'ok']);
    return A.slice(0, 2)
  }
  var COT = [['n', 'Được giao', 't'], ['chua', 'Chưa làm', 't'], ['lam', 'Đã làm', 't'], ['qh', 'Quá hạn', 't'], ['k', 'Khách xử lý', 'c'], ['lh', 'Gọi, nhắn', 'c'], ['gap', 'Gặp được', 'k'], ['tot', 'Hẹn / tiêm', 'k']];
  function gt(r, c) { return c === 'lam' ? (r.t.n ? r.t.lam / r.t.n : -1) : c === 'k' ? r.c.k : c === 'lh' ? r.c.goi + r.c.nhan : c === 'gap' ? (r.c.kq ? r.c.gap / r.c.kq : -1) : c === 'tot' ? r.c.tot : r.t[c] }
  function nutT(n, x, c, lop) { return n ? '<button type="button" class="ksn' + (lop || '') + '" data-thx="' + esc(x + '~' + c) + '">' + so(n) + '</button>' : '<span class="meta">0</span>' }
  function nutL(n, ma, chu) { return n ? '<button type="button" class="ksn" data-cvx="' + esc(ma) + '">' + (chu || so(n)) + '</button>' : '<span class="meta">0</span>' }

  function bang(g, V, L, L0, C) {
    var R = dong(g, V, L, L0), lam = R.filter(function (r) { return r.c.kq }).length, tb = lam ? C.kq / lam : 0, ng = g === 'shop' || g === 'ng', GC = gomCo(), cot = SX.c || 'n';
    R.sort(function (a, b) { return (gt(a, cot) - gt(b, cot)) * SX.d || b.c.k - a.c.k || a.ten.localeCompare(b.ten, 'vi') }); DS = { g: g, R: R }; var it = window.innerWidth < 960 ? 4 : 6, hien = HET.b ? R : R.slice(0, it), T = { t: td(V), c: cv(L), c0: cv(L0) };
    function hang(r, tong) {
      var t = r.t, c = r.c, x = tong ? goc() : (g === 'l' ? 'loai' : g) + '|' + r.k, q = tong ? (B.tk ? '|ng|' + B.tk : '') : '|' + g + '|' + r.k, A = tong ? [] : ng ? nx(r, C, tb) : [], v = g === 'ng' && !B.shop && !tong ? shopCua(r.k) || (r.k.indexOf('SHOP:') ? '' : r.k.slice(5)) : '';
      return '<tr' + (tong ? ' class="thtg"' : '') + '><td class="rh">' + (tong || !ng || !r.k || !r.k.indexOf('SHOP:') ? '<b>' + (g === 'l' && !tong ? '<i class="cvd bl-' + r.k + '"></i>' : '') + esc(tong || r.ten) + '</b>' : '<button type="button" class="ksl" data-cv="' + (g === 'ng' ? 'tk' : 'shop') + '|' + esc(r.k) + '">' + esc(r.ten) + ' ›</button>') + (v ? '<small>' + esc(shopName(v)) + '</small>' : '') + (A.length ? '<small class="thn">' + A.map(function (a) { return '<span class="' + a[1] + '">' + a[0] + '</span>' }).join(' · ') + '</small>' : '') + '</td>' +
        '<td class="num bqd" data-label="Được giao">' + nutT(t.n, x, 'tat') + '</td><td class="num" data-label="Chưa làm">' + nutT(t.chua, x, 'chua') + '</td><td class="num" data-label="Đã làm">' + nutT(t.lam, x, 'lam') + (t.n ? ' <i class="bqs">' + pt(t.lam, t.n) + '</i>' : '') + '</td><td class="num" data-label="Quá hạn">' + nutT(t.qh, x, 'qh', ' qh') + '</td>' +
        '<td class="num bqd" data-label="Xử lý">' + nutL(c.k, 'KQ' + q) + (CU && c.k ? ' <i class="bqs">' + lech(c.k, r.c0.k) + '</i>' : '') + '</td><td class="num" data-label="Gọi, nhắn">' + nutL(c.goi + c.nhan, 'LH' + q) + '</td><td class="num bqd" data-label="Gặp được">' + (c.kq ? nutL(c.gap, 'gap' + q, pt(c.gap, c.kq)) : '<span class="meta">–</span>') + '</td><td class="num" data-label="Hẹn / tiêm">' + nutL(c.tot, 'tot' + q) + (c.tot ? ' <i class="bqs">' + pt(c.tot, c.kq) + '</i>' : '') + '</td></tr>'
    }
    var nhom = [['t', 'Tiến độ hiện tại'], ['c', 'Công việc trong kỳ'], ['k', 'Kết quả trong kỳ']];
    return '<div class="card thb"><div class="row2"><h2 style="margin:0">Chi tiết theo</h2><div class="chips">' + GC.map(function (x) { return '<button type="button" class="chip' + (g === x[0] ? ' on' : '') + '" data-th="gom|' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div></div><div class="tw"><table class="rt rtb tht" style="--c:4" data-nopg><thead><tr class="bqg"><th></th>' + nhom.map(function (n) { return '<th colspan="' + COT.filter(function (c) { return c[2] === n[0] }).length + '"><span>' + n[1] + '</span></th>' }).join('') + '</tr><tr><th></th>' + COT.map(function (c) { return '<th class="num"><button type="button" class="thx" data-th="sx|' + c[0] + '" aria-label="Xếp theo ' + c[1] + '">' + c[1] + (cot === c[0] ? (SX.d < 0 ? ' ▾' : ' ▴') : '') + '</button></th>' }).join('') + '</tr></thead><tbody>' +
      (R.length > 1 ? hang(T, 'Tổng cộng') : '') + hien.map(function (r) { return hang(r) }).join('') + '</tbody></table></div>' + (R.length > it ? '<button type="button" class="btn b3" data-th="het|b" style="width:100%;margin-top:8px">' + (HET.b ? 'Thu gọn' : 'Xem tất cả ' + R.length) + '</button>' : '') + '</div>'
  }
  var DS = null;
  function goc() { return B.tk ? 'ng|' + B.tk : 'tat' }
  function thanh(M, n, kieu, lop) { return '<div class="bct">' + M.filter(function (m) { return m[2] }).map(function (m) { return '<i class="' + lop + m[0] + '" ' + kieu(m[0]) + ' style="flex:' + m[2] + ' 1 0;background:var(' + mau(m[0]) + ')" title="' + m[1] + ': ' + so(m[2]) + '">' + (m[2] / n >= .14 ? pt(m[2], n) : '') + '</i>' }).join('') + '</div><div class="lg bcl">' + M.map(function (m) { return '<button type="button" ' + kieu(m[0]) + (m[2] ? '' : ' disabled') + '><i style="background:var(' + mau(m[0]) + ')"></i>' + m[1] + ' <b>' + so(m[2]) + '</b></button>' }).join('') + '</div>' }

  /* Làm tốt, cần xử lý trước: so các Shop (hoặc các nhân viên) với nhau trong cùng phạm vi */
  function danhGia(V, L, L0, C) {
    var g = B.shop || B.tk ? 'ng' : 'shop', R = B.tk ? [] : dong(g, V, L, L0).filter(function (r) { return r.k.indexOf('SHOP:') }), lam = R.filter(function (r) { return r.c.kq }), tb = lam.length ? C.kq / lam.length : 0, tot = [], can = [], k = (g === 'ng' ? 'tk>' : 'shop>');
    lam.slice().sort(function (a, b) { return b.c.tot - a.c.tot }).forEach(function (r) { if (tot.length < 3 && r.c.kq >= 10 && r.c.kq >= tb && r.c.tot && r.c.tot / r.c.kq >= C.tot / C.kq) tot.push([r.ten, so(r.c.k) + ' khách, ' + so(r.c.tot) + ' hẹn / tiêm (' + pt(r.c.tot, r.c.kq) + ')', k + r.k]) });
    R.map(function (r) { var A = []; if (r.t.qh >= 5) A.push(so(r.t.qh) + ' khách quá hạn gọi'); if (r.t.mo && !r.c.kq) A.push('giữ ' + so(r.t.mo) + ' khách chưa ghi kết quả nào'); else if (r.c.kq >= 10 && r.c.gap / r.c.kq <= C.gap / C.kq - .15) A.push('chỉ gặp được ' + pt(r.c.gap, r.c.kq)); else if (r.c.gap >= 10 && !r.c.tot) A.push('gặp ' + so(r.c.gap) + ' lượt chưa ra hẹn'); return [r, A, r.t.qh + (r.c.kq ? 0 : r.t.mo)] }).filter(function (x) { return x[1].length }).sort(function (a, b) { return b[2] - a[2] }).slice(0, 4).forEach(function (x) { can.push([x[0].ten, x[1].join(', '), k + x[0].k]) });
    return tot.length || can.length ? { d: [], tot: tot, can: can } : null
  }
  /* Chủ đề nào, khách trả lời gì */
  function noiDung(L) {
    var G = {}, KQ = L.filter(function (x) { return x.v === 'KQ' }), A, N = KQ.filter(function (x) { return x.nd }), mx; if (!KQ.length) return '';
    KQ.forEach(function (x) { var k = K.tenKq(x); (G[k] = G[k] || { k: k, n: 0, nh: x.nh }).n++ }); A = Object.keys(G).map(function (k) { return G[k] }).sort(function (a, b) { return b.n - a.n }); mx = A[0].n; var H = HET.k ? A : A.slice(0, 7), q = B.tk ? '|ng|' + B.tk : '';
    return '<div class="t2 thn2"><div class="card"><div class="row2"><h2 style="margin:0">Khách trả lời gì</h2><span class="meta">' + so(KQ.length) + ' lượt ghi</span></div><div class="kqs">' + H.map(function (r) { return '<button type="button" class="kqr" data-cvx="' + esc('KQ' + q + '|kq|' + r.k) + '"><span class="kqn">' + esc(r.k) + '</span><span class="kqb"><i style="width:' + (r.n / mx * 100).toFixed(1) + '%;background:var(' + mau(r.nh) + ')"></i></span><b>' + so(r.n) + ' <i class="bqs">' + pt(r.n, KQ.length) + '</i></b></button>' }).join('') + '</div>' + (A.length > 7 ? '<button type="button" class="btn b3" data-th="het|k" style="width:100%;margin-top:8px">' + (HET.k ? 'Thu gọn' : 'Xem tất cả ' + A.length) + '</button>' : '') + '</div>' +
      '<div class="card"><div class="row2"><h2 style="margin:0">Nhân viên ghi gì</h2><span class="meta">' + so(N.length) + ' lượt có nội dung</span></div>' + (N.length ? '<div class="thg">' + N.slice(0, 3).map(function (x) { return '<div><div class="thg1"><button type="button" class="ksl" data-lsm="' + esc(x.l + '|' + x.id) + '" data-lst="' + x.t + '">' + (esc(x.ten) || 'Chưa có tên') + '</button><span class="tag ' + K.NT[x.nh][2] + '">' + esc(x.kq) + '</span></div><div class="thgn">' + esc(x.nd) + '</div><small>' + esc(K.ten(x.tk)) + ' · ' + K.luc(x.t) + '</small></div>' }).join('') + '</div><button type="button" class="btn b3" data-th="nd|1" style="width:100%;margin-top:8px">Xem từng việc đã làm</button>' : '<div class="meta" style="margin-top:8px">Chưa có nội dung nào trong khoảng này.</div>') + '</div></div>'
  }

  function than(nguon) {
    var V = viec(), L = K.loc(), P = K.truoc(), L0 = P || [], t = td(V), c = cv(L), c0 = cv(L0), G = gomCo(), g = G.some(function (x) { return x[0] === GOM }) ? GOM : G[0][0], ky = K.tenK(), ten = B.tk ? K.ten(B.tk) : B.shop ? shopName(B.shop) : 'Toàn khu vực', h = '', x = goc(), E = window.VXTHEM && VXTHEM(); CU = P ? 1 : 0;
    var q = B.tk ? '|ng|' + B.tk : '', R = B.tk ? [] : dong(B.shop ? 'ng' : 'shop', V, L, L0).filter(function (r) { return r.t.qh }).sort(function (a, b) { return b.t.qh - a.t.qh }), so0 = { '0': 'hôm qua cùng giờ', '1': 'hôm trước' }[B.k] || 'kỳ trước', vg = B.tk ? [] : K.vang();
    if (E && !E.du) h += '<div class="note">Đang tải thêm Cọc, Khách cũ nên số chưa đủ.</div>';
    /* đường đi: khu vực › Shop › người */
    h += '<div class="thd"><div class="thdh"><div class="thdd">' + (B.lui.length ? VXBD.lui('data-cv="lui|"') : '') + (B.shop || B.tk ? '<button type="button" class="ksl" data-th="len|kv">Toàn khu vực</button><i>›</i>' : '') + (B.tk && (B.shop || shopCua(B.tk)) ? '<button type="button" class="ksl" data-th="len|shop">' + esc(shopName(B.shop || shopCua(B.tk))) + '</button><i>›</i>' : '') + '<b>' + esc(ten) + '</b></div>' + nguon + '</div>' +
      '<p>' + (c.kq ? esc(ky) + ' xử lý <b>' + so(c.k) + ' khách</b>' + (lech(c.k, c0.k) ? ' (' + lech(c.k, c0.k) + ' so với ' + so0 + ')' : '') + ', ra <b>' + so(c.tot) + ' hẹn / tiêm</b>.' : esc(ky) + ' chưa ghi kết quả nào.') + (t.qh ? ' Vướng nhất: <b class="bcl-g">' + so(t.qh) + ' khách quá hạn gọi</b>' + (R.length > 1 && R[0].t.qh / t.qh >= .3 ? ', ' + pt(R[0].t.qh, t.qh) + ' ở ' + esc(R[0].ten) : '') + '.' : t.chua ? ' Còn ' + so(t.chua) + ' khách chưa làm.' : '') + '</p></div>';
    function kt(a) { return 'data-thx="' + esc(x + '~' + a) + '"' } function kl(a) { return 'data-cvx="' + esc(a + q) + '"' }
    h += '<div class="th3"><section class="card"><h2>Tiến độ <span class="meta">tới lúc này</span></h2><div class="thv"><button type="button" ' + kt('lam') + (t.lam ? '' : ' disabled') + '>' + pt(t.lam, t.n) + '</button><span>đã làm <b>' + so(t.lam) + '</b> / ' + so(t.n) + ' khách được giao</span></div>' + (t.n ? thanh(SEG.map(function (s) { return [s[0], s[1], t[s[0]]] }), t.n, kt, 'sg-') : '') + '<div class="thp"><button type="button" ' + kt('qh') + (t.qh ? '' : ' disabled') + '>Quá hạn gọi <b' + (t.qh ? ' class="bcl-g"' : '') + '>' + so(t.qh) + '</b></button><button type="button" ' + kt('dy') + (t.dy ? '' : ' disabled') + '>Hẹn / tiêm từ trước tới nay <b>' + so(t.dy) + '</b></button></div></section>' +
      '<section class="card"><h2>Công việc <span class="meta">' + esc(ky.toLowerCase()) + '</span></h2><div class="thv"><button type="button" ' + kl('KQ') + (c.kq ? '' : ' disabled') + '>' + so(c.k) + '</button><span>khách đã xử lý' + (CU && c0.k ? '<br>' + soVoi(c.k, c0.k, so0) : '') + '</span></div><div class="thl"><button type="button" ' + kl('KQ') + (c.kq ? '' : ' disabled') + '><span>Lượt ghi kết quả</span><b>' + so(c.kq) + '</b></button><button type="button" ' + kl('GOI') + (c.goi ? '' : ' disabled') + '><span>Bấm gọi</span><b>' + so(c.goi) + '</b></button><button type="button" ' + kl('NHAN') + (c.nhan ? '' : ' disabled') + '><span>Nhắn tin</span><b>' + so(c.nhan) + '</b></button>' + (B.tk ? '' : '<div><span>Người có làm</span><b>' + so(c.nl) + '</b></div>') + '</div>' + (vg.length ? K.vangHtml() : '') + '</section>' +
      '<section class="card"><h2>Kết quả <span class="meta">' + esc(ky.toLowerCase()) + '</span></h2><div class="thv"><button type="button" ' + kl('tot') + (c.tot ? '' : ' disabled') + '>' + so(c.tot) + '</button><span>hẹn / tiêm, <b>' + pt(c.tot, c.kq) + '</b> số lượt ghi' + (CU && c0.tot ? '<br>' + soVoi(c.tot, c0.tot, so0) : '') + '</span></div>' + (c.kq ? thanh(NH.map(function (n) { return [n[0], n[1], c[n[0]]] }), c.kq, kl, 'nh-') : '') + '<div class="thp"><button type="button" ' + kl('gap') + (c.gap ? '' : ' disabled') + '>Gặp được khách <b>' + pt(c.gap, c.kq) + '</b></button><button type="button" ' + kl('trong') + (c.gap > c.nd ? '' : ' disabled') + '>Gặp mà chưa ghi nội dung <b>' + so(c.gap - c.nd) + '</b></button></div></section></div>';
    h += VXBD.the('th', { dg: function () { return danhGia(V, L, L0, c) }, mo: function (v) { var p = v.split('>'); CV.di(p[0], p[1]) } }, 'dg');
    h += bang(g, V, L, L0, c) + K.bieuDo() + noiDung(L); return h
  }
  function xuat() {
    var g = DS && DS.g, u = U(); if (!g) return; u.download('bao-cao-' + K.khoang().join('_') + '.csv', ['ten', 'shop', 'duoc_giao', 'chua_lam', 'dang_cham', 'co_hen', 'da_xong', 'qua_han', 'khach_xu_ly', 'luot_ghi', 'bam_goi', 'nhan_tin', 'gap_duoc', 'hen_tiem', 'chua_chot', 'chua_gap_duoc', 'tu_choi_dung'].join(',') + '\n' + DS.R.map(function (r) { var t = r.t, c = r.c; return [r.ten, g === 'ng' ? shopName(r.k.indexOf('SHOP:') ? shopCua(r.k) : r.k.slice(5)) : B.shop ? shopName(B.shop) : '', t.n, t.chua, t.dang, t.hen, t.xong, t.qh, c.k, c.kq, c.goi, c.nhan, c.gap, c.tot, c.dang, c.chua, c.dung].map(u.csvCell).join(',') }).join('\n')); toast('Đã xuất ' + DS.R.length + ' dòng')
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || typeof ME === 'undefined' || !ME || !D) return; var b = t.closest('[data-thx]'); if (b) { var p = b.dataset.thx.split('~'); U().bcMo(viec(), p[0], p[1], { shop: B.shop, tk: B.tk, loai: B.loai }); return }
    b = t.closest('[data-th]'); if (!b) return; var q = b.dataset.th.split('|'), k = q[0], v = q[1];
    if (k === 'gom') { GOM = v; HET.b = 0 } else if (k === 'het') HET[v] = !HET[v]; else if (k === 'sx') { if ((SX.c || 'n') === v) SX.d = -SX.d; else SX = { c: v, d: -1 } } else if (k === 'len') return CV.len(v); else if (k === 'nd') return CV.viecDaLam();
    K.ve()
  });
  return { than: than, xuat: xuat }
})();
