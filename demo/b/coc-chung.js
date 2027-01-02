/* 27/12 (anh Hải: cọc vệ tinh): Data Cọc tải một lần, trang chính và khung coc/ dùng chung; lần sau chỉ hỏi phần vừa đổi (SQL 059, u_coc_tai).
   Máy chủ chưa có 059 thì đọc ba bảng như cũ. */
(function () {
  'use strict';
  var T = { tk: '' }, NH = { C: ['Đang cọc', 't-ok'], A: ['Đã mua, còn cọc', 't-cam'], D1: ['Mới hết cọc', 't-vang'], B: ['Đã mua, hết cọc', 't-blue'], D2: ['Hết cọc lâu', ''] }, TT = ['C', 'A', 'D1', 'B', 'D2'], HL = 30;
  var VX = [[/GARDASIL|CERVARIX/, 'HPV'], [/MENQUADFI|MENACTRA|NIMENRIX/, 'Não mô cầu ACYW'], [/BEXSERO|VA-?MENGOC/, 'Não mô cầu B / BC'], [/QDENGA/, 'Sốt xuất huyết'], [/HEXAXIM|INFANRIX|HEXA/, '6 trong 1'], [/PENTAXIM/, '5 trong 1'], [/TETRAXIM|BOOSTRIX|ADACEL/, 'Bạch hầu – Ho gà – Uốn ván'], [/PREVENAR|SYNFLORIX|VAXNEUVANCE|PNEUMOVAX|PCV/, 'Phế cầu'], [/VAXIGRIP|INFLUVAC|GCFLU|IVACFLU|CUM/, 'Cúm'], [/ROTATEQ|ROTARIX|ROTAVIN/, 'Rota'], [/ABRYSVO|AREXVY|RSV/, 'RSV'], [/BCG/, 'Lao'], [/VAT\b|TETANUS|UON VAN/, 'Uốn ván'], [/MMR|PRIORIX/, 'Sởi – Quai bị – Rubella'], [/VARIVAX|VARILRIX/, 'Thủy đậu'], [/IMOJEV|JEEV|JEVAX/, 'Viêm não Nhật Bản'], [/TWINRIX/, 'Viêm gan A + B'], [/HAVAX|AVAXIM/, 'Viêm gan A'], [/ENGERIX|HEBERBIOVAC|EUVAX/, 'Viêm gan B'], [/TYPHIM|TYPHOID/, 'Thương hàn'], [/SHINGRIX/, 'Zona'], [/VERORAB|ABHAYRAB|INDIRAB/, 'Dại']];
  function bo(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase() }
  function group(n) { var b = bo(n); for (var i = 0; i < VX.length; i++) if (VX[i][0].test(b)) return VX[i][1]; return '' }
  var BENH = [[/sxh|sốt xuất huyết/, 'Sốt xuất huyết'], [/acyw/, 'Não mô cầu ACYW'], [/(nmc|não mô cầu)\s*bc/, 'Não mô cầu BC'], [/(nmc|não mô cầu)\s*b/, 'Não mô cầu B'], [/phế cầu/, 'Phế cầu'], [/hpv/, 'HPV'], [/rota/, 'Rota'], [/sởi/, 'Sởi, quai bị, Rubella'], [/6\s*(in|trong)\s*1/, '6 trong 1'], [/nhật bản/, 'Viêm não Nhật Bản'], [/uốn ván hấp phụ/, 'Uốn ván']];
  /* tên bệnh trong file công ty sang tên dùng trong tin nhắn */
  function benh(s) { s = String(s || '').normalize('NFC').replace(/\([^)]*\)/g, '').trim(); var t = s.toLowerCase(), b = BENH.filter(function (x) { return x[0].test(t) })[0]; return b ? b[1] : t.charAt(0).toUpperCase() + t.slice(1).replace(/ a\+b$/, ' A+B').replace(/ ([ab])$/, function (m) { return m.toUpperCase() }) }
  var VN = {}, SO = {};   /* cả lô nạp chung một giờ: tính một lần, điện thoại đỡ chậm */
  function vn(d) { if (typeof d === 'string' && VN[d]) return VN[d]; var r = new Date((d ? new Date(d) : new Date()).getTime() + 252e5).toISOString().slice(0, 10); if (typeof d === 'string') VN[d] = r; return r }
  function so(s) { var k = String(s).slice(0, 10); return k in SO ? SO[k] : (SO[k] = Math.round(Date.parse(k + 'T00:00:00Z') / 864e5)) }
  var NAY = { t: 0, n: 0 }; function nay() { var t = Date.now(); if (t - NAY.t > 30000) NAY = { t: t, n: so(vn()) }; return NAY.n }
  function file(c) { return c.nguon_nhap === 'FILE' }
  /* cọc hệ thống tự huỷ sau 30 ngày: C sang D1, A sang B; cọc cuối quá 4 tháng là D2. Cọc mà file nói còn hiệu lực dù đã quá 30 ngày thì tin file, tới 90 ngày */
  function nhom(c) {
    if (!file(c)) return c.han && so(c.han) < nay() ? 'D1' : 'C'; var n = so(c.ngay_phieu || c.nhap_luc), d = nay() - n, g = c.nhom;
    if (d > HL && (d > 90 || so(vn(c.nhap_luc)) - n <= HL)) g = g === 'C' ? 'D1' : g === 'A' ? 'B' : g; return g === 'D1' && d > 120 ? 'D2' : g
  }
  /* số ngày cọc còn hiệu lực; null = không còn cọc hiệu lực */
  function con(c) { if (!file(c)) return c.han ? so(c.han) - nay() : null; var g = nhom(c), k = HL - (nay() - so(c.ngay_phieu)); return (g === 'C' || g === 'A') && k >= 0 ? k : null }
  /* 02/01/2027 (anh Hải): chăm cọc chỉ ở một màn, chia theo cọc còn hiệu lực, đã hết hạn, đã mua; mỗi khách nằm đúng một chỗ */
  function loai(c) { if (con(c) != null && con(c) >= 0) return 'hl'; var g = file(c) ? nhom(c) : ''; return g === 'A' || g === 'B' || c.ngay_mua && so(c.ngay_mua) >= so(c.ngay_phieu) ? 'mua' : 'het' }
  /* ngày để lọc theo khoảng thời gian: khách đã mua tính ngày mua, còn lại ngày lên cọc */
  function ngay(c) { return String(loai(c) === 'mua' && c.ngay_mua || c.ngay_phieu || vn(c.nhap_luc)).slice(0, 10) }
  function cong(s, n) { return new Date((so(s) + n) * 864e5).toISOString().slice(0, 10) } function dm(s) { return s.slice(8, 10) + '/' + s.slice(5, 7) } function gio(t) { return new Date(Date.parse(t) + 252e5).toISOString().slice(11, 16) }
  /* Hôm nay gọi ai. Cọc còn hiệu lực: ngày 1, 3, 7 sau khi lên cọc, còn 5 ngày thì gọi chốt. Vừa mua: hỏi thăm ngày 1, 3, 7. Hết hạn, mua đã lâu: gọi lại sau 3 rồi 7 ngày, mỗi ngày chỉ đưa vào TLN khách (hàm viec).
     Đã hẹn thì đợi tới hẹn. Trễ tính từ lúc cọc vào app, bảng về muộn không tính là nhân viên gọi trễ; cọc trước 01/01/2027 chưa gọi lần nào không tính trễ. g: các lần ghi kết quả chưa huỷ, cũ trước */
  var MG = [1, 3, 7], TLN = 15, THEM = { d: '', n: 0 };
  function lich(c, g) {
    var hom = vn(), l = g[g.length - 1], ql = l ? so(hom) - so(vn(l.thoi_gian)) : 99, t = loai(c), m = c.ngay_mua ? String(c.ngay_mua).slice(0, 10) : '', goc = m || String(c.ngay_phieu || vn(c.nhap_luc)).slice(0, 10), d = so(hom) - so(goc), n = m ? g.filter(function (x) { return vn(x.thoi_gian) > m }).length : g.length, k = con(c), x;
    function o(k, due, chu, cl, v, ic) { return { k: k, due: due, chu: chu, cl: cl, v: v, ic: ic, n: n, tre: 0, loai: t } }
    if (c.trang_thai !== 'MO' || het(c)) return o(c.trang_thai === 'XONG' ? 'xong' : 'off', false, '', '', 'k-off'); if (c.thieu) return o('thieu', false, c.bo_sung && c.bo_sung.k === 'KHONG' ? 'Không có số' : 'Thiếu SĐT', 't-bad', 'k-off');
    if (l && l.ngay_hen) { x = vn(l.ngay_hen); if (x > hom) return o('cho', false, 'Hẹn ' + dm(x), 't-blue', 'k-blue', 'clock'); x = o('hen', true, x === hom ? 'Hẹn ' + gio(l.ngay_hen) + ' hôm nay' : 'Trễ hẹn ' + dm(x), 't-warn', 'k-warn', 'clock'); x.tre = so(hom) - so(vn(l.ngay_hen)); return x }
    if (!ql) return o('cho', false, 'Đã gọi hôm nay', 't-ok', 'k-ok');
    if (t === 'hl' && !m && k <= 5 && ql >= 2) return o('sap', true, k ? 'Còn ' + k + ' ngày, gọi chốt' : 'Hết hạn hôm nay', 't-warn', 'k-warn', 'hour');
    if (t === 'hl' || m && d <= 7) {
      if (n < 3 && d >= MG[n]) { x = o(m ? 'sau' : 'goi', true, '', m ? 't-teal' : 't-bad', m ? 'k-ok' : g.length ? 'k-warn' : 'k-bad', m ? 'msg' : 'call'); x.tre = !n && !m && goc < '2027-01-01' ? 0 : Math.max(0, Math.min(d - MG[n], so(hom) - so(vn(c.nhap_luc)))); x.chu = !n && !m && !x.tre && d > 1 ? 'Chưa gọi lần nào' : (m ? 'Hỏi thăm sau mua' : 'Gọi ngày ' + MG[n]) + (x.tre ? ', trễ ' + x.tre + ' ngày' : ''); return x }
      if (n >= 3) return o('cho', false, 'Đã gọi đủ 3 lần', 't-blue', 'k-blue'); x = cong(goc, MG[n]); return o('cho', false, 'Gọi ' + (x === cong(hom, 1) ? 'ngày mai' : dm(x)), 't-blue', 'k-blue')
    }
    if (n >= 3) return o('cho', false, 'Đã gọi đủ 3 lần', 't-blue', 'k-blue'); x = n ? n > 1 ? 7 : 3 : 0;
    return ql < x ? o('cho', false, 'Gọi lại ' + dm(cong(vn(l.thoi_gian), x)), 't-blue', 'k-blue') : o('tl', false, n ? 'Gọi lại lần ' + (n + 1) : t === 'mua' ? 'Chưa hỏi thăm' : 'Chưa gọi lần nào', n ? 't-warn' : 't-bad', n ? 'k-warn' : 'k-bad', n ? 'call' : 'dot')
  }
  /* Việc hôm nay của một người. L: cọc của người đó, gh(c): các lần ghi. Trả về lịch từng khách, số khách hết hạn còn đợi lượt. Màn Hôm nay và Chăm cọc dùng chung nên luôn cùng một số */
  function viec(L, gh, ho) {   /* ho: đếm hộ người khác, không tính phần mình bấm Lấy thêm */
    var X = {}, K = [], da = 0, hom = vn(); L.forEach(function (c) { var g = gh(c), x = X[c.ma_coc] = lich(c, g); if (x.k === 'tl') K.push([c, x]); if (x.loai !== 'hl' && g.length && vn(g[g.length - 1].thoi_gian) === hom) da++ });
    K.sort(function (a, b) { return a[1].n - b[1].n || TT.indexOf(nhom(a[0])) - TT.indexOf(nhom(b[0])) || so(ngay(b[0])) - so(ngay(a[0])) || (a[0].ma_coc < b[0].ma_coc ? -1 : 1) });
    var n = Math.max(0, TLN + (!ho && THEM.d === hom ? THEM.n : 0) - da); K.slice(0, n).forEach(function (x) { x[1].due = true }); return { x: X, doi: Math.max(0, K.length - n), da: da }
  }
  function them(da) { var hom = vn(); THEM = { d: hom, n: Math.max(THEM.d === hom ? THEM.n : 0, da - TLN) + 10 } }
  function het(c) { return c.trang_thai === 'MO' && !file(c) && con(c) < 0 }

  function dat(r) {
    var c = { ma_coc: r[0], ten_kh: r[1], ngay_phieu: r[2], nguoi_nhap: r[3], id_shop: r[4], nhom: r[5], so_lan_coc: r[6], lap3: !!r[7], hen_lc: r[8], trang_thai: r[9], ma_kq: r[10], xong_luc: r[11], nhap_luc: r[12], ma_kh_lcv: r[15], nguon_nhap: 'FILE', phan_loai: 'MOI', thieu: !r[14] }, x = r[16], k;
    if (x) for (k in x) c[k] = x[k]; if (!c.han) c.han = new Date((so(vn(c.nhap_luc)) + 180) * 864e5).toISOString().slice(0, 10); return c
  }
  function xep(t) {
    var o = { phieu: [], vx: {}, sdt: {}, ghi: [], vxL: [] }, k; for (k in t.R) { var r = t.R[k]; o.phieu.push(t.C[k] || (t.C[k] = dat(r))); if (r[14] && r[14] !== 1) o.sdt[k] = r[14]; if (r[13]) o.vx[k] = r[13].map(function (v) { var y = { ma_coc: k, id: v[0], ten: v[1], nhom: v[2], so_luong: v[3], phan_loai: v[4], lan_len_lai: v[5] }; o.vxL.push(y); return y }) }
    o.phieu.sort(function (a, b) { return a.nhap_luc < b.nhap_luc ? 1 : a.nhap_luc > b.nhap_luc ? -1 : 0 });
    for (k in t.G) if (t.R[t.G[k].ma_coc]) o.ghi.push(t.G[k]); o.ghi.sort(function (a, b) { return a.thoi_gian < b.thoi_gian ? -1 : a.thoi_gian > b.thoi_gian ? 1 : a.id - b.id }); return o
  }
  var KG = ['id', 'ma_coc', 'ma_tk', 'vong', 'ma_kq', 'thoi_gian', 'ngay_hen', 'huy_luc', 'ten_vaccine', 'ly_do', 'noi_tiem', 'ngay_tiem', 'ly_do_len_lai', 'ghi_chu'];
  /* 30/12 (anh Hải: mở app trên điện thoại chờ 3-5 giây): giữ bản sao mã hoá trên máy (LUU trong index.html, đăng xuất là xoá), mở app chỉ hỏi phiếu vừa đổi. Bản sao quá 3 ngày, khác vai trò hoặc lệch tổng số thì tải lại cả. */
  function vai() { return typeof ME !== 'undefined' && ME ? ME.vai_tro : '' }
  function lay(t) {
    if (t.moc || !window.LUU || !vai()) return Promise.resolve(); return LUU.doc('coc').then(function (x) {
      if (!x || x.b !== 1 || x.vai !== vai() || T !== t || t.moc || Date.now() - Date.parse(x.moc) > 3 * 864e5) return;
      t.R = {}; t.C = {}; t.G = {}; t.out = null; x.ds.forEach(function (d) { t.R[d[0]] = d }); x.ghi.forEach(function (g) { t.G[g.id] = g }); t.max = x.max; t.moc = x.moc; t.cat = Date.now()
    }).catch(function () { })
  }
  function cat(t, som) {   /* cất sau khi màn đã vẽ xong; sau đó cách nhau 10 phút, bản cũ vẫn dùng được, chỉ phải hỏi thêm phần đổi */
    if (!window.LUU || !vai() || (t.hen && !som)) return; clearTimeout(t.hen); t.hen = setTimeout(function () {
      t.hen = 0; if (T !== t || !t.moc || !vai()) return; t.cat = Date.now();
      LUU.ghi('coc', { b: 1, vai: vai(), moc: t.moc, max: t.max, ds: Object.keys(t.R).map(function (k) { return t.R[k] }), ghi: Object.keys(t.G).map(function (k) { return t.G[k] }) })
    }, t.cat && !som ? Math.max(5000, t.cat + 600000 - Date.now()) : 5000)
  }
  function hoi(t, rpc, dau) {
    if (dau) { t.R = {}; t.C = {}; t.G = {}; t.moc = null; t.max = 0; t.out = null }
    return rpc('u_coc_tai', { p_moc: t.moc, p_ghi: t.max }).then(function (r) {
      var doi = !t.out; r.ds.forEach(function (d) { if (t.R[d[0]] && JSON.stringify(t.R[d[0]]) === JSON.stringify(d)) return; if (!dau && !t.R[d[0]] && Date.parse(d[12]) < Date.parse(t.moc)) NHAN = Date.now(); t.R[d[0]] = d; delete t.C[d[0]]; doi = true });
      (r.bo || []).forEach(function (m) { if (t.R[m]) { delete t.R[m]; delete t.C[m]; doi = true; NHAN = Date.now() } });
      r.ghi.forEach(function (g) { var o = {}, c = t.G[g[0]]; KG.forEach(function (k, i) { o[k] = g[i] }); if (g[0] > t.max) t.max = g[0]; if (c && c.huy_luc === o.huy_luc) return; t.G[g[0]] = o; doi = true });
      if (!dau && Object.keys(t.R).length !== r.so) { NHAN = Date.now(); return hoi(t, rpc, true) }
      t.moc = new Date(Date.parse(r.luc) - 15000).toISOString(); if (doi) t.out = xep(t); if (doi && (dau || !t.cat || r.ds.length || r.ghi.length || r.bo)) cat(t, dau || r.ds.length > 300); return t.out
    })
  }
  function kieuCu(rest) {
    return Promise.all([rest('coc_phieu?select=*&order=nhap_luc.desc&limit=10000'), rest('coc_vaccine?select=*&order=stt.asc&limit=30000'), rest('coc_ghi?select=*&order=thoi_gian.asc&limit=30000'), rest('coc_sdt?select=*&limit=10000')]).then(function (a) {
      var o = { phieu: a[0], vx: {}, sdt: {}, ghi: a[2], vxL: a[1] }; a[1].forEach(function (v) { (o.vx[v.ma_coc] = o.vx[v.ma_coc] || []).push(v) }); a[3].forEach(function (x) { o.sdt[x.ma_coc] = x.sdt }); return o
    })
  }
  function tai(tk, rpc, rest) {
    if (T.tk !== tk) T = { tk: tk, R: {}, C: {}, G: {}, moc: null, max: 0, out: null, cu: false, p: null }; var t = T;
    function chay() { return t.cu ? kieuCu(rest) : lay(t).then(function () { return hoi(t, rpc, !t.moc) }).catch(function (e) { if (/could not find|schema cache|does not exist/i.test((e && e.message) || '')) { t.cu = true; return kieuCu(rest) } throw e })   /* mạng chập chờn: giữ mốc, lần sau hỏi tiếp phần đổi, không tải lại cả */ }
    /* đang hỏi dở thì đợi xong rồi hỏi tiếp, để không bỏ sót lần ghi vừa lưu */
    var p = t.p ? t.p.then(chay, chay) : chay(); t.p = p; p.then(function () { if (t.p === p) t.p = null }, function () { if (t.p === p) t.p = null }); return p
  }
  /* 01/01: lượt bấm gọi, nhắn chỉ có thêm, không sửa, mà mỗi lần lại tải cả lịch sử. Giữ bản mã hoá trên máy, lần sau chỉ hỏi dòng mới.
     Đọc lại đủ khi có cọc chuyển đến hoặc chuyển đi (NHAN: lượt của cọc ấy được xem hay không cũng đổi theo), và nửa ngày một lần. toi = chỉ lượt của người đang xem (màn Cọc), không thì mọi lượt được xem (Lịch sử, Hôm nay) */
  var B = {}, NHAN = 0;
  function tap(tk, rest, toi) {
    var k = toi ? 'tap_toi' : 'tap', gh = toi ? 5000 : 1000, t = B[k]; if (!t || t.tk !== tk) t = B[k] = { tk: tk, L: null, du: 0, p: null };
    function chay() {
      return (t.L || !window.LUU || !vai() ? Promise.resolve() : LUU.doc(k).then(function (x) { if (x && x.b === 1 && !t.L) { t.L = x.L; t.du = x.du } })).then(function () {
        var dau = !t.L || t.du < NHAN || Date.now() - t.du > 432e5, lon = dau ? 0 : t.L.reduce(function (m, x) { return x.id > m ? x.id : m }, 0);
        return rest('coc_tap?select=id,ma_coc,ma_tk,kenh,luc' + (toi ? '&ma_tk=eq.' + encodeURIComponent(tk) : '') + (lon ? '&id=gt.' + (lon - 50) : '') + '&order=luc.desc&limit=' + gh).then(function (a) {   /* gối 50 số: lượt của người khác có thể lưu xong muộn hơn số của nó */
          var co = {}, moi; if (dau) { t.L = a; t.du = Date.now(); moi = true } else { t.L.forEach(function (x) { co[x.id] = 1 }); a = a.filter(function (x) { return !co[x.id] }); if (a.length) { t.L = a.concat(t.L).sort(function (x, y) { return x.luc < y.luc ? 1 : x.luc > y.luc ? -1 : 0 }).slice(0, gh); moi = true } }
          if (moi && window.LUU && vai()) { clearTimeout(t.hen); t.hen = setTimeout(function () { if (B[k] === t && vai()) LUU.ghi(k, { b: 1, L: t.L, du: t.du }) }, 6000) } return t.L.slice()
        })
      }).then(function (kq) { function xem() { return t.du < NHAN ? chay() : kq } return T.p ? T.p.then(xem, xem) : xem() })
    }
    var p = t.p ? t.p.then(chay, chay) : chay(); t.p = p; p.then(function () { if (t.p === p) t.p = null }, function () { if (t.p === p) t.p = null }); return p
  }
  window.VXCOC = { tai: tai, tap: tap, nhom: nhom, con: con, het: het, file: file, loai: loai, ngay: ngay, lich: lich, viec: viec, them: them, NH: NH, TT: TT, VX: VX, group: group, bo: bo, vn: vn, benh: benh, ten: function (g) { return NH[g][0] }, xoa: function () { T = { tk: '' }; B = {}; THEM = { d: '', n: 0 } } }
})();
