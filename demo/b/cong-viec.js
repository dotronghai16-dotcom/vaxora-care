/* 27/12 (anh Hải): báo cáo CÔNG VIỆC ĐÃ LÀM, gộp mọi hoạt động của Data TCQG, Data Cọc, Khách cũ vào một chỗ; bấm dòng nào ra đủ nội dung dòng đó.
   ASM xem ở Báo cáo, Quản lý xem ở Lịch sử (chỉ Shop mình). Chỉ đọc. Đơn vị đếm: LƯỢT GHI KẾT QUẢ còn hiệu lực, tính cho người ghi, nên số và danh sách luôn khớp nhau.
   Kết quả Data TCQG, Cọc lấy từ dữ liệu app đã tải; Khách cũ (kèm nội dung ghi) và các lần bấm gọi, nhắn lấy từ u_cv (SQL 058). Máy chủ chưa có 058 thì dùng nhật ký Khách cũ sẵn có, nội dung ghi đọc riêng cho dòng đang hiện. */
var CV = (function () {
  var B = { tab: 'th', k: '0', tu: '', den: '', shop: '', tk: '', loai: '', v: 'KQ', gom: 'ng', q: '', p: 1, het: 0, lui: [] }, KH = { tk: '' }, MEM = {}, hen = 0;
  var LOAI = [['data', 'Data TCQG'], ['coc', 'Data Cọc'], ['kc', 'Khách cũ']], TL = { data: 'Data TCQG', coc: 'Data Cọc', kc: 'Khách cũ' };
  var NH = [['tot', 'Hẹn / tiêm', 't-ok'], ['dang', 'Chưa chốt', 't-dang'], ['chua', 'Chưa gặp được', 't-new'], ['dung', 'Từ chối, dừng', 't-late']], NT = {}; NH.forEach(function (x) { NT[x[0]] = x });
  var CHUA = /^(KHONG_NGHE|BAN|KHONG_LL_3_LAN|HET|CHUA_PH|KHONG_GUI)$/, DUNG = /^(DANG_TIEM_NOI_KHAC|NOI_KHAC|TU_CHOI|SAI_SO)$/, TOT = /^(HEN_QUA_TIEM|DY_CHUA_CHOT|DA_TIEM_LC|DA_TIEM_KHAC_TIEP|HEN_TIEM|DY|DA_TIEM)$/;
  function so(n) { return Number(n || 0).toLocaleString('vi-VN') }
  function hai(n) { return ('0' + n).slice(-2) }
  function ngay(i) { var d = new Date(); return agY(new Date(d.getFullYear(), d.getMonth(), d.getDate() - i)) }
  function dau(s) { return new Date(s + 'T00:00:00').getTime() }
  function cuoi(s) { var d = new Date(s + 'T00:00:00'); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() }
  function dm(t) { var d = new Date(t); return hai(d.getDate()) + '/' + hai(d.getMonth() + 1) }
  function gio(t) { var d = new Date(t); return hai(d.getHours()) + ':' + hai(d.getMinutes()) }
  function ngayTron(s) { return typeof s === 'string' && s.length === 10 }   /* chỉ có ngày, không có giờ */
  function khong(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase() }
  function asm() { return ME.vai_tro === 'ASM' }
  function khoang() { return B.k === 'tu' ? [B.tu, B.den] : B.k === '1' ? [ngay(1), ngay(1)] : [ngay(B.k === '0' ? 0 : B.k - 1), ngay(0)] }
  function tenK() { var g = khoang(); return B.k === '0' ? 'Hôm nay' : B.k === '1' ? 'Hôm qua' : B.k !== 'tu' ? B.k + ' ngày gần đây' : dm(dau(g[0])) + (g[0] === g[1] ? '' : ' – ' + dm(dau(g[1]))) }
  /* Khoảng liền trước, dài bằng khoảng đang xem, để so sánh; chỉ dùng khi xem tối đa 7 ngày cho nhẹ */
  function truoc() { var g = khoang(), a = new Date(g[0] + 'T00:00:00'), n = Math.round((cuoi(g[1]) - dau(g[0])) / 864e5), b = new Date(g[1] + 'T00:00:00'); if (n > 7 || KH.cu) return null; a.setDate(a.getDate() - n); b.setDate(b.getDate() - n); return [agY(a), agY(b)] }
  /* tên kết quả hiện trên màn thuộc nhóm nào, để tô màu */
  function nhomTen() { var M = {}, N = CVN(), k; (D.rr || []).concat(N.DB.qd || []).forEach(function (r) { M[r.ten] = r.ma }); for (k in N.kc) M[N.kc[k]] = k; return function (t) { return M[t] ? nhom(M[t]) : 'lam' } }
  function nhom(ma) { return TOT.test(ma) ? 'tot' : DUNG.test(ma) ? 'dung' : CHUA.test(ma) ? 'chua' : 'dang' }

  /* Đọc phần Khách cũ và gọi, nhắn. Giữ một khoảng ngày trên máy; khoảng có hôm nay thì mỗi phút chỉ hỏi lại hôm nay, 30 phút đọc lại cả khoảng */
  function tai() {
    if (KH.tk !== ME.ma_tk) KH = { tk: ME.ma_tk, m: null, ban: 0 }; var t = KH, g = [(truoc() || khoang())[0], khoang()[1]], hn = ngay(0), trong = t.m && t.tu <= g[0] && t.den >= g[1]; if (t.dang || t.cu) return;
    var ca = !trong || Date.now() - t.ca > 1800000, nay = g[1] >= hn; if (!ca && (!nay || Date.now() - t.luc < 60000)) return; if (t.loi && Date.now() - t.loi < 15000) return;
    t.dang = 1; rpc('u_cv', { p_tu: ca ? g[0] : hn, p_den: ca ? g[1] : hn }).then(function (r) {
      if (KH !== t) return; t.dang = 0; t.loi = 0; t.luc = Date.now(); if (ca) { t.m = {}; t.tu = g[0]; t.den = g[1]; t.ca = t.luc; t.thieu = r.thieu; t.xa = r.ds.length ? r.ds[r.ds.length - 1][4] : 0 } else Object.keys(t.m).forEach(function (k) { if (t.m[k][4] >= dau(hn)) delete t.m[k] });
      r.ds.forEach(function (d) { t.m[d[0] + d[1]] = d }); t.ten = r.ten || {}; t.nv = Object.assign(t.nv || {}, r.nv); t.ban++; ve()
    }, function (e) { if (KH !== t) return; t.dang = 0; if (/could not find|schema cache|does not exist/i.test((e && e.message) || '')) t.cu = 1; else { t.loi = Date.now(); t.chu = (e && e.message) || 'Không tải được.' } ve() })
  }
  function du() { var N = CVN(), g = khoang(), t = KH; return N.DB.xong && t.tk === ME.ma_tk && (t.cu ? !!N.DB.hd : !!t.m && t.tu <= g[0] && t.den >= g[1]) }

  /* Mọi việc trong khoảng ngày: {l nguồn, id, t lúc, tk ai làm, shop, cd, v loại việc KQ|GOI|NHAN|CHIA, kq, nh nhóm kết quả, lan, nd nội dung ghi, hen, ten} */
  function moi(g) {
    g = g || khoang(); var N = CVN(), DB = N.DB, kg = g.join(), ky = [ME.ma_tk, KH.ban, KH.cu, DB.doi, DB.xong, loadedAt, D.tt.length, D.events.length].join('|'); if (MEM.ky !== ky || MEM.D !== D || Object.keys(MEM.m).length > 4) MEM = { ky: ky, D: D, m: {} }; if (MEM.m[kg]) return MEM.m[kg];
    var a = dau(g[0]), b = cuoi(g[1]), L = [], T = {}, C = {}, K = {}, TEN = {}; D.turns.forEach(function (t) { T[t.ma_luot] = t }); (DB.coc || []).forEach(function (c) { if (c.trang_thai !== 'HUY') C[c.ma_coc] = c }); (D.rr || []).concat(DB.qd || []).forEach(function (r) { TEN[r.ma] = r.ten });
    function o(l, id, t, tk, v, x) { t = +t; if (!(t >= a && t < b)) return; x.l = l; x.id = id; x.t = t; x.tk = tk; x.v = v; if (v === 'KQ') x.nh = nhom(x.ma); L.push(x) }
    function dt(ma, x) { var t = T[ma], c = t && D.cus[t.ma_khach]; if (!t) return null; x.shop = t.id_shop; x.cd = N.cd(t); x.ten = (c && c.ho_ten) || t.ma_khach; return x }
    function co(ma, x) { var c = C[ma]; if (!c) return null; x.shop = c.id_shop; x.ten = c.ten_kh || c.ten_tiem || ''; return x }
    D.tt.forEach(function (x) { if (x.huy_luc || !(+x.d >= a)) return; var m = isMsg(x), r = (m || x.vong != null) && dt(x.ma_luot, { ma: x.ma_kq_goi, kq: m ? (cat(x.loai_tuong_tac) || {}).ten || 'Nhắn tin' : TEN[x.ma_kq_goi] || x.ma_kq_goi || '', lan: x.vong, nd: N.nd(x), hen: x.ngay_hen }); if (r) o('data', x.ma_luot, x.d, x.ma_tk, m ? 'NHAN' : 'KQ', r) });
    if (!asm()) D.events.forEach(function (e) { var n = { GIAO: 'Giao lượt', THU_HOI: 'Thu hồi', CHUYEN_SHOP_SANG_EMPLOYEE: 'Chia cho nhân viên', CHUYEN_EMPLOYEE_SANG_SHOP: 'Lấy lại về Shop' }[e.loai], r = n && dt(e.ma_luot, { kq: n, nd: e.ly_do }); if (r) o('data', e.ma_luot, e.d, e.nguoi_thuc_hien, 'CHIA', r) });
    (DB.ghi || []).forEach(function (x) { if (x.huy_luc) return; var r = co(x.ma_coc, { ma: x.ma_kq, kq: TEN[x.ma_kq] || x.ma_kq, lan: x.vong, nd: N.nd(x), hen: x.ngay_hen }); if (r) o('coc', x.ma_coc, new Date(x.thoi_gian), x.ma_tk, 'KQ', r) });
    function kenh(k, gui) { return (N.kenh[k] || k) + (gui === 'KHONG_GUI' ? ' · không gửi được' : gui === 'DA_GUI' ? ' · đã gửi' : '') }
    if (KH.cu) {
      (DB.kc || []).forEach(function (k) { K[k.ma_kc] = k });
      (DB.hd || []).forEach(function (h) { if (h.huy) return; var kq = h.kieu === 'KQ'; o('kc', h.ma_kc, new Date(h.luc), h.ma_tk, kq ? 'KQ' : h.kenh === 'GOI' ? 'GOI' : 'NHAN', { shop: h.id_shop || '', cd: (K[h.ma_kc] || {}).chu_de, ten: h.ho_ten || '', vx: h.vaccine, ma: h.ma_kq, kq: kq ? h.ten_kq || N.kc[h.ma_kq] || h.ma_kq : kenh(h.kenh, h.gui), lan: h.vong, tre: kq }) });
      (DB.tap || []).forEach(function (x) { var r = co(x.ma_coc, { kq: kenh(x.kenh) }); if (r) o('coc', x.ma_coc, new Date(x.luc), x.ma_tk, x.kenh === 'GOI' ? 'GOI' : 'NHAN', r) })
    } else Object.keys(KH.m || {}).forEach(function (k) {
      var d = KH.m[k], r, kq = d[0] === 'K'; if (d[0] === 'T' || d[0] === 'C') { r = d[0] === 'T' ? dt(d[2], { kq: kenh(d[5]) }) : co(d[2], { kq: kenh(d[5]) }); if (r) o(d[0] === 'T' ? 'data' : 'coc', d[2], d[4], d[3], d[5] === 'GOI' ? 'GOI' : 'NHAN', r); return }
      o('kc', d[2], d[4], d[3], kq ? 'KQ' : d[5] === 'GOI' ? 'GOI' : 'NHAN', { shop: d[11] || '', cd: d[12], ten: d[9] || '', vx: d[10], ma: d[7], kq: kq ? KH.ten[d[7]] || N.kc[d[7]] || d[7] : kenh(d[5], d[6]), lan: d[8], hen: d[13], nd: d[14] || '' })
    });
    L.sort(function (x, y) { return y.t - x.t }); return MEM.m[kg] = L
  }
  function ten(tk) { return (D.acc[tk] || {}).ho_ten || (KH.nv || {})[tk] || CVN().ten(tk) }
  function loc(bo, g, moiNg) { var q = khong(B.q.trim()).split(/\s+/).filter(Boolean); return moi(g).filter(function (x) { return (!B.shop || x.shop === B.shop) && (moiNg || !B.tk || x.tk === B.tk) && (bo || !B.loai || x.l === B.loai) && (!q.length || (x.s = x.s || khong(x.ten + ' ' + x.kq + ' ' + (x.nd || '') + ' ' + ten(x.tk)), q.every(function (w) { return x.s.indexOf(w) >= 0 }))) }) }
  function khach(L) { var m = {}; L.forEach(function (x) { m[x.l + x.id] = 1 }); return Object.keys(m).length }

  /* Một dòng việc: giờ, khách và nguồn, kết quả, nguyên văn nội dung đã ghi, người làm */
  function dong(x, mot) {
    var cd = (cat(x.cd) || {}).ten || x.vx || '', hn = x.hen ? new Date(ngayTron(x.hen) ? x.hen + 'T00:00:00' : x.hen) : null, h = hn && !isNaN(hn) ? 'Hẹn ' + dm(hn) + (hn.getHours() || hn.getMinutes() ? ' ' + gio(hn) : '') : '';
    return ['<span class="cvg">' + (mot ? gio(x.t) : dm(x.t) + ' ' + gio(x.t)) + '</span>',
      '<button type="button" class="ksl" data-lsm="' + esc(x.l + '|' + x.id) + '" data-lst="' + x.t + '">' + (esc(x.ten) || 'Chưa có tên') + '</button><small><i class="cvd bl-' + x.l + '"></i>' + TL[x.l] + (cd ? ' · ' + esc(cd) : '') + '</small>',
      (x.v === 'KQ' ? '<span class="tag ' + NT[x.nh][2] + '">' + esc(x.kq) + '</span>' + (x.lan ? '<small>lần ' + x.lan + '</small>' : '') : esc(x.kq)),
      (x.nd ? '<div class="cvn">' + esc(x.nd) + '</div>' : x.tre && window.LSNOTE ? LSNOTE('kc', x.id, '', 1, x.t) : '') + (h ? '<b class="cvh">' + h + '</b>' : ''),
      esc(ten(x.tk)) + '<small>' + esc(x.shop ? shopName(x.shop) : 'Chưa gắn Shop') + '</small>']
  }
  var COT = ['Lúc', 'Khách', 'Kết quả', 'Nội dung đã ghi', 'Người làm'];
  function motNgay() { var g = khoang(); return g[0] === g[1] }
  function csvDong(x) { var d = new Date(x.t), n = x.hen ? new Date(x.hen) : null; return [agY(d) + ' ' + gio(d), TL[x.l], x.id, x.ten, x.shop ? shopName(x.shop) : '', ten(x.tk), { KQ: 'Ghi kết quả', GOI: 'Bấm gọi', NHAN: 'Nhắn tin', CHIA: 'Giao, chia' }[x.v], x.kq, x.v === 'KQ' ? NT[x.nh][1] : '', x.lan || '', x.nd || '', n && !isNaN(n) ? agY(n) : '', (cat(x.cd) || {}).ten || x.vx || ''] }
  var CSVH = ['thoi_gian', 'nguon', 'ma', 'ho_ten', 'shop', 'nguoi_lam', 'viec', 'ket_qua', 'nhom_ket_qua', 'lan', 'noi_dung_ghi', 'ngay_hen', 'chu_de_vaccine'];
  /* Bấm con số: đúng những việc đã đếm. ma = nhóm kết quả | kiểu gom | khoá */
  function mo(ma) {
    var p = ma.split('|'), c = p[0], PV = [], i; for (i = 1; i < p.length; i += 2) PV.push([p[i], p[i + 1]]);
    var L = loc().filter(function (x) { return PV.every(function (q) { return khoa(q[0], x) === q[1] }) }), mot = motNgay() || PV.some(function (q) { return q[0] === 'ngay' }), CH = chieuCv(L);
    /* 28/12: mở cả cụm trong cùng phạm vi, chọn sẵn đúng phần vừa bấm */
    var GR = [['KQ', 'Đã ghi kết quả'], ['gap', 'Gặp được khách'], ['tot', 'Hẹn / tiêm'], ['trong', 'Gặp, chưa ghi'], ['LH', 'Gọi và nhắn'], ['GOI', 'Bấm gọi'], ['NHAN', 'Nhắn tin']].map(function (g) { return [g[0], g[1], function (x) { return thuoc(g[0], x) }, { an: g[0] === 'LH' || g[0] === 'trong' }] }), g0 = GR.some(function (g) { return g[0] === c }) ? c : 'KQ', chon = NT[c] && c !== 'tot' ? { tt: c } : c.slice(0, 2) === 'l:' ? { loai: c.slice(2) } : null;
    ASM.X.u.listModal({ title: function (ch, n, g) { var t = GR.filter(function (x) { return x[0] === g })[0]; return [t ? t[1] : 'Tất cả việc', ch.tt && ch.tt !== g ? NT[ch.tt] ? NT[ch.tt][1] : ch.tt === 'GOI' ? 'Bấm gọi' : 'Nhắn tin' : '', ch.loai ? TL[ch.loai] : ''].concat(PV.map(function (q) { return nhan(q[0], q[1]) })).filter(Boolean).join(' · ') },
      sub: function (ch, n, g, I) { return esc(tenK()) + ' · ' + so(n) + ' lượt, ' + so(khach(I)) + ' khách · bấm vào dòng để xem đủ nội dung' }, items: L, tat: 'Tất cả việc', g: g0, groups: GR, chon: chon, tb: 'cvt', cols: COT, ve: window.LSVE, row: function (x) { return dong(x, mot) }, chieu: CH, csv: asm() ? { name: 'cong-viec-da-lam', head: CSVH, row: csvDong } : null,
      nhip: function (ch, g) {
        var x = mot ? 'gio' : 'ngay', lh = /^(LH|GOI|NHAN)$/.test(g), them = PV.concat(['shop', 'ng', 'loai'].filter(function (k) { return ch[k] != null }).map(function (k) { return [k === 'loai' ? 'l' : k, ch[k]] })), I = VXBD.tomLoc(g ? L.filter(function (v) { return thuoc(g, v) }) : L, CH, { chon: ch }); if (PV.some(function (q) { return q[0] === 'gio' })) return null;
        return { ten: mot ? 'Theo giờ' : 'Theo ngày', k: { don: lh ? 'lần' : 'lượt' }, Z: gomBd({ s: lh ? 'lh' : 'nh', x: x, thoi: true }, I), mo: function (v) { mo([v].concat(them.map(function (q) { return q.join('|') })).join('|')) } }
      } })
  }
  function chieuCv(L) {
    var U = ASM.X.u, CH = U.chieuK(function () { return null }, function (x) { return x.l }, function (x) { return x.shop }, function (x) { return x.tk }); CH[0] = { ma: 'tt', ten: 'Kết quả', P: NH.map(function (n) { return [n[0], n[1], n[0]] }).concat([['GOI', 'Bấm gọi', 'GOI'], ['NHAN', 'Nhắn tin', 'NHAN']]), lay: function (x) { return x.v === 'KQ' ? x.nh : x.v } };
    return U.chieuGon(CH, L)
  }
  function khoa(gom, x) { return gom === 'ngay' ? agY(new Date(x.t)) : gom === 'gio' ? String(new Date(x.t).getHours()) : gom === 'ng' ? x.tk : gom === 'shop' ? x.shop : gom === 'cd' ? x.cd || '-' : gom === 'kq' ? tenKq(x) : x.l }
  function tenKq(x) { var t = x.kq || 'Chưa rõ'; return (ASM.X.u.bcGop || {})[t] || t }
  function nhan(gom, k) { return gom === 'ngay' ? dm(dau(k)) : gom === 'gio' ? k + '–' + (+k + 1) + 'h' : gom === 'ng' ? ten(k) : gom === 'shop' ? (k ? shopName(k) : 'Chưa gắn Shop') : gom === 'cd' ? (cat(k) || {}).ten || 'Không gắn chủ đề' : gom === 'kq' ? k : TL[k] }
  function nut(n, ma, lop) { return n ? '<button type="button" class="ksn' + (lop || '') + '" data-cvx="' + esc(ma) + '">' + so(n) + '</button>' : '<span class="meta">0</span>' }

  function tab() { return asm() ? '<div class="chips" style="margin-bottom:10px">' + [['th', 'Tổng hợp'], ['cv', 'Từng việc đã làm'], ['td', 'Tiến độ từng người']].map(function (x) { return '<button type="button" class="chip' + (B.tab === x[0] ? ' on' : '') + '" data-cv="tab|' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>' : '' }
  function trang() {
    CVN().tai(); if (asm() && !B.mo1) { B.mo1 = 1; B.k = '7' } if (!B.tu) { B.tu = ngay(6); B.den = ngay(0) } var gu = document.activeElement && document.activeElement.id === 'cvq' ? document.activeElement.selectionStart : -1; if (gu >= 0) setTimeout(function () { var e = document.getElementById('cvq'); if (e) { e.focus(); e.setSelectionRange(gu, gu) } });
    var cu = B.k === 'tu', g = khoang();
    var h = '<div class="greet"><h1>' + (asm() ? 'Báo cáo' : 'Lịch sử xử lý') + '</h1><p>' + (asm() ? B.tab === 'th' ? 'Cả khu vực, từng Shop, từng người. Bấm tên để vào sâu, bấm số để xem khách.' : 'Ai đã làm gì, kết quả ra sao. Bấm số để xem khách.' : 'Shop đã làm gì, kết quả ra sao. Bấm số để xem khách.') + '</p></div>' + tab();
    h += (th() ? '<div class="thk">' : '') + '<div class="chips ov cvk">' + [['0', 'Hôm nay'], ['1', 'Hôm qua'], ['7', '7 ngày'], ['30', '30 ngày']].map(function (x) { return '<button type="button" class="chip' + (B.k === x[0] ? ' on' : '') + '" data-cv="k|' + x[0] + '">' + x[1] + '</button>' }).join('') +
      '<details class="xp"><summary class="chip' + (cu ? ' on' : '') + '" aria-label="Chọn khoảng ngày">' + ic('clock') + (cu ? ' ' + tenK() : '') + '</summary><div class="xpm"><label class="field" style="margin:0">Từ ngày<input type="date" id="cvtu" max="' + ngay(0) + '" value="' + esc(g[0]) + '"></label><label class="field" style="margin:0">Đến ngày<input type="date" id="cvden" max="' + ngay(0) + '" value="' + esc(g[1]) + '"></label><button type="button" class="btn b1" data-cv="ngay|1">Xem</button></div></details></div>';
    var x = than(); return h + '<div id="cvb" class="cvb">' + x[0] + '</div>' + (th() ? '</div>' : '') + '<div id="cvkq">' + x[1] + '</div>'
  }
  function th() { return asm() && B.tab === 'th' && !!window.BAOCAO }
  function than() {
    tai(); var U = ASM.X.u, san = du(), T = loc(true), L = B.loai ? T.filter(function (x) { return x.l === B.loai }) : T, KQ = L.filter(function (x) { return x.v === 'KQ' }), n = {}, SH, ds, h = '', mot = motNgay();
    KQ.forEach(function (x) { n[x.nh] = (n[x.nh] || 0) + 1 });
    /* lọc: Shop, nhân viên, tìm; Quản lý chỉ một Shop thì không hiện ô Shop */
    var ngu = {}; moi().forEach(function (x) { if (x.v !== 'CHIA' && (!B.shop || x.shop === B.shop)) ngu[x.tk] = (ngu[x.tk] || 0) + (x.v === 'KQ' ? 1 : 0) }); if (B.shop || !asm()) Object.keys(D.acc).forEach(function (k) { var a = D.acc[k]; if (a.trang_thai === 'HOAT_DONG' && a.vai_tro !== 'ASM' && (B.shop ? a.id_shop === B.shop : a.id_shop === ME.id_shop)) ngu[k] = ngu[k] || 0 }); if (B.tk) ngu[B.tk] = ngu[B.tk] || 0;
    SH = asm() ? U.shops().map(function (s) { return [s.id_shop, s.ten_shop] }) : []; ds = Object.keys(ngu).sort(function (a, b) { return ngu[b] - ngu[a] || ten(a).localeCompare(ten(b), 'vi') }).map(function (k) { return [k, ten(k) + (ngu[k] ? ' (' + so(ngu[k]) + ')' : '')] });
    h += '<div class="tbar2' + (th() ? ' thlc' : '') + '">' + (SH.length ? U.sel('cvshop', [['', 'Tất cả Shop']].concat(SH), B.shop) : '') + U.sel('cvtk', [['', 'Mọi nhân viên']].concat(ds), B.tk) + (th() ? '' : '<label class="search">' + ic('search') + '<input id="cvq" type="search" placeholder="Tìm khách, nội dung ghi" value="' + esc(B.q) + '" autocomplete="off"></label>') + (asm() ? '<button type="button" class="btn b3" data-cv="csv|1" aria-label="Xuất file">' + ic('download') + '<span>Xuất file</span></button>' : '') + '</div>'; var loc_ = h; h = '';
    if (KH.loi) h += '<div class="note">Chưa đọc được phần Khách cũ: ' + esc(KH.chu) + ' <button type="button" class="dbl" data-cv="lai|1">Thử lại</button></div>'; else if (!san) return [loc_, '<div class="card"><div class="meta">Đang gom việc của cả ba nguồn…</div></div>'];
    if (KH.cu && CVN().DB.hd && CVN().DB.hd.length >= 3000 && dau(khoang()[0]) < +new Date(CVN().DB.hd[CVN().DB.hd.length - 1].luc)) h += '<div class="note">Khách cũ hiện chỉ đọc được 3.000 việc gần nhất, từ ' + dm(CVN().DB.hd[CVN().DB.hd.length - 1].luc) + '.</div>'; if (KH.thieu && KH.xa > dau(khoang()[0])) h += '<div class="note">Khoảng ngày này quá nhiều việc, chỉ hiện 20.000 việc gần nhất.</div>';
    if (B.lui.length && !th()) h += '<div class="luim" style="margin-bottom:10px">' + VXBD.lui('data-cv="lui|"', 'Quay lại ' + (B.lui[B.lui.length - 1].shop && !B.lui[B.lui.length - 1].tk ? esc(shopName(B.lui[B.lui.length - 1].shop)) : asm() ? 'cả khu vực' : 'cả Shop')) + '</div>';
    /* nguồn */
    var tk = T.filter(function (x) { return x.v === 'KQ' }); h += '<div class="chips cvl">' + [['', 'Cả ba nguồn']].concat(LOAI).map(function (l) { var m = l[0] ? tk.filter(function (x) { return x.l === l[0] }).length : tk.length; return '<button type="button" class="chip' + (B.loai === l[0] ? ' on' : '') + '" data-cv="loai|' + l[0] + '">' + (l[0] ? '<i class="cvd bl-' + l[0] + '"></i>' : '') + l[1] + '<em>' + so(m) + '</em></button>' }).join('') + '</div>';
    if (th()) return [loc_, BAOCAO.than(h)];
    /* 28/12 (anh Hải: nhìn giống Tổng quan): một con số và một thanh kết quả thay cho hàng năm ô. Màu cùng bộ với biểu đồ */
    var nl = {}; KQ.forEach(function (x) { nl[x.tk] = 1 }); nl = Object.keys(nl).length;
    function mau(k) { return VXBD.MAUS[k][0] } function pt(v) { var p = v / KQ.length * 100; return (p < 1 ? '<1' : Math.round(p)) + '%' }
    h += '<div class="card cvr"><div class="cvr1"><button type="button" class="ksl" data-cvx="KQ"' + (KQ.length ? '' : ' disabled') + '><b>' + so(khach(KQ)) + '</b> khách đã xử lý ' + (B.k === '0' || B.k === '1' ? tenK().toLowerCase() : tenK()) + '</button><span class="meta">' + so(KQ.length) + ' lượt ghi kết quả' + (B.tk || !nl ? '' : ' · ' + nl + ' người làm') + '</span></div>' + (KQ.length ? '<div class="bct">' + NH.filter(function (x) { return n[x[0]] }).map(function (x) { var v = n[x[0]]; return '<i class="nh-' + x[0] + '" data-cvx="' + x[0] + '" style="flex:' + v + ' 1 0;background:var(' + mau(x[0]) + ')" title="' + x[1] + ': ' + so(v) + '">' + (v / KQ.length >= .09 ? pt(v) : '') + '</i>' }).join('') + '</div><div class="lg bcl">' + NH.map(function (x) { var v = n[x[0]] || 0; return '<button type="button" data-cvx="' + x[0] + '"' + (v ? '' : ' disabled') + '><i style="background:var(' + mau(x[0]) + ')"></i>' + x[1] + ' <b>' + so(v) + '</b></button>' }).join('') + '</div>' : '') + '</div>';
    /* tổng hợp: gom theo nhân viên, Shop, nguồn */
    var gom = B.tk && B.gom === 'ng' ? 'loai' : B.gom, G = {}, cho = L.filter(function (x) { return x.v !== 'CHIA' }); cho.forEach(function (x) { var k = khoa(gom, x), r = G[k] = G[k] || { k: k, KQ: 0, kh: {}, GOI: 0, NHAN: 0, tot: 0, dang: 0, chua: 0, dung: 0, data: 0, coc: 0, kc: 0, sh: {} }; r[x.v]++; if (x.v === 'KQ') { r[x.nh]++; r[x.l]++; r.kh[x.l + x.id] = 1; r.sh[x.shop] = 1 } });
    var gs = Object.keys(G).map(function (k) { return G[k] }).sort(function (a, b) { return b.KQ - a.KQ || (b.GOI + b.NHAN) - (a.GOI + a.NHAN) }), hien = B.het ? gs : gs.slice(0, 5), GN = [['ng', 'Nhân viên'], ['shop', 'Shop'], ['loai', 'Nguồn khách']].filter(function (x) { return (x[0] !== 'ng' || !B.tk) && (x[0] !== 'shop' || asm() && !B.shop && !B.tk) }); if (!GN.some(function (x) { return x[0] === gom })) gom = GN[0][0];
    function phu(r) { return gom === 'loai' ? '' : '<small>' + (gom === 'ng' && !B.shop && asm() && (D.acc[r.k] || {}).id_shop ? '<span class="cvsh">' + esc(shopName(D.acc[r.k].id_shop)) + '</span>' : '') + LOAI.filter(function (l) { return r[l[0]] }).map(function (l) { return '<span class="cvs"><i class="cvd bl-' + l[0] + '"></i>' + l[1].replace('Data ', '') + ' ' + so(r[l[0]]) + '</span>' }).join(' ') + '</small>' }
    h += '<div class="card cvc"><div class="row2"><h2 style="margin:0">Tổng hợp theo</h2><div class="chips">' + GN.map(function (x) { return '<button type="button" class="chip' + (gom === x[0] ? ' on' : '') + '" data-cv="gom|' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div></div>' + (gs.length ? '<div class="tw"><table class="cvg2" data-nopg><thead><tr><th></th><th class="num">Lượt ghi</th><th class="num">Khách</th>' + NH.map(function (x) { return '<th class="num">' + x[1] + '</th>' }).join('') + '<th class="num">Bấm gọi</th><th class="num">Nhắn tin</th></tr></thead><tbody>' +
      hien.map(function (r) { var q = '|' + gom + '|' + r.k; return '<tr><td class="rh">' + (gom === 'loai' ? '<b><i class="cvd bl-' + r.k + '"></i>' + TL[r.k] + '</b>' : '<button type="button" class="ksl" data-cv="' + (gom === 'ng' ? 'tk' : 'shop') + '|' + esc(r.k) + '"' + (r.k ? '' : ' disabled') + '>' + esc(nhan(gom, r.k)) + '</button>') + phu(r) + '</td><td class="num bqd" data-label="Lượt ghi">' + nut(r.KQ, 'KQ' + q) + '</td><td class="num" data-label="Khách">' + so(Object.keys(r.kh).length) + '</td>' + NH.map(function (x) { return '<td class="num" data-label="' + x[1] + '">' + nut(r[x[0]], x[0] + q) + '</td>' }).join('') + '<td class="num bqc" data-label="Bấm gọi">' + nut(r.GOI, 'GOI' + q) + '</td><td class="num" data-label="Nhắn tin">' + nut(r.NHAN, 'NHAN' + q) + '</td></tr>' }).join('') + '</tbody></table></div>' + (gs.length > 5 ? '<button type="button" class="btn b3" data-cv="het|' + (B.het ? '' : 1) + '" style="width:100%;margin-top:8px">' + (B.het ? 'Thu gọn' : 'Xem tất cả ' + gs.length) + '</button>' : '') : '<div class="meta" style="margin-top:8px">Chưa có việc nào ' + (B.k === '0' ? 'hôm nay' : 'trong khoảng này') + '.</div>') + (gom === 'ng' && !B.q && !B.loai ? vang() : '') + '</div>';
    /* từng việc */
    var V = [['KQ', 'Kết quả', KQ], ['LH', 'Gọi, nhắn', L.filter(function (x) { return x.v === 'GOI' || x.v === 'NHAN' })]]; if (!asm()) V.push(['CHIA', 'Giao, chia TCQG', L.filter(function (x) { return x.v === 'CHIA' })]);
    var R = (V.filter(function (x) { return x[0] === B.v })[0] || V[0])[2], per = PGR.size(), sp = Math.max(1, Math.ceil(R.length / per)), mo_ = B.mo || B.q.trim(); B.p = Math.min(B.p, sp);
    h += '<div class="card cvc" id="cvds"><div class="row2"><h2 style="margin:0"><button type="button" class="cvm" data-cv="mo|1" aria-expanded="' + !!mo_ + '">Từng việc đã làm<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h2><div class="chips">' + V.map(function (x) { return '<button type="button" class="chip' + (B.v === x[0] ? ' on' : '') + '" data-cv="v|' + x[0] + '">' + x[1] + '<em>' + so(x[2].length) + '</em></button>' }).join('') + '</div></div>' + (!mo_ ? '' : '<table class="cvt" data-nopg><thead><tr>' + COT.map(function (c) { return '<th>' + c + '</th>' }).join('') + '</tr></thead><tbody>' +
      (R.length ? R.slice((B.p - 1) * per, B.p * per).map(function (x) { return '<tr>' + dong(x, mot).map(function (c) { return '<td>' + c + '</td>' }).join('') + '</tr>' }).join('') : '<tr><td colspan="5" class="empty">Chưa có việc nào.</td></tr>') + '</tbody></table>' +
      (R.length > per ? '<div class="row2 cvp"><span class="meta">' + so(R.length) + ' việc · trang ' + B.p + '/' + sp + '</span><div style="display:flex;gap:8px"><button type="button" class="btn b3" data-cv="p|-1" aria-label="Trang trước"' + (B.p <= 1 ? ' disabled' : '') + '>‹</button><button type="button" class="btn b3" data-cv="p|1" aria-label="Trang sau"' + (B.p >= sp ? ' disabled' : '') + '>›</button></div></div>' : '')) + '</div>';
    if (KQ.length || L.some(function (x) { return x.v !== 'CHIA' })) { CF.nut = asm() && KQ.length ? '<button type="button" class="chip on" data-cv="gui|1">Gửi nhân viên</button>' : ''; h += VXBD.the('cv', CF) }
    if (KH.cu) { clearTimeout(hen); hen = setTimeout(function () { var e = document.getElementById('cvds'); if (e && window.LSVE) LSVE(e) }, 60) } return [loc_, h]
  }
  /* Ai đang giữ khách mà cả khoảng này chưa ghi kết quả nào */
  function vangDs() {
    var co = {}, g = {}, E = window.VXTHEM && VXTHEM(); if (!E || !E.du) return []; moi().forEach(function (x) { if (x.v === 'KQ') co[x.tk] = 1 }); function th(tk, s) { if (tk && !co[tk] && (!B.shop || s === B.shop) && (!B.tk || tk === B.tk)) g[tk] = (g[tk] || 0) + 1 }
    D.turns.forEach(function (t) { if (t.recipient_type === 'EMPLOYEE' && t.trang_thai !== 'HOAN_THANH' && t.trang_thai !== 'THU_HOI') th(t.ma_tk_nhan, t.id_shop) }); E.ds.forEach(function (x) { if (x.tt !== 'xong' && x.tt !== 'het') th(x.ng, x.shop) }); return Object.keys(g).filter(function (k) { return (D.acc[k] || {}).trang_thai === 'HOAT_DONG' }).sort(function (a, b) { return g[b] - g[a] }).map(function (k) { return [k, g[k]] })
  }
  function vang() {
    var A = vangDs(); if (!A.length) return '';
    return '<details class="cvv"><summary>' + A.length + ' người đang giữ khách nhưng chưa ghi kết quả nào ' + (B.k === '0' ? 'hôm nay' : 'trong khoảng này') + '</summary><div class="cvvl">' + A.map(function (a) { var k = a[0]; return '<div><b>' + esc(ten(k)) + '</b><small>' + (asm() && !B.shop ? esc(shopName(D.acc[k].id_shop)) + ' · ' : '') + 'đang giữ ' + so(a[1]) + ' khách</small></div>' }).join('') + '</div></details>'
  }
  /* ===== 27/12 tối (anh Hải): biểu đồ tự chọn, đánh giá, ảnh gửi nhân viên. Tính ngay trên máy từ số đang hiện theo đúng bộ lọc; không lưu gì lên máy chủ, ảnh không có tên hay số điện thoại khách ===== */
  var soLe = VXBD.soLe, phan = VXBD.phan, dai = VXBD.dai, got = VXBD.got, chuS = VXBD.chuS, MAUS = VXBD.MAUS, PH = VXBD.PH; try { B.mo = (JSON.parse(localStorage.getItem('cv_bd') || '{}') || {}).mo } catch (e) { }
  function luu() { try { localStorage.setItem('cv_bd', JSON.stringify({ mo: B.mo ? 1 : 0 })) } catch (e) { } }
  /* Biểu đồ của màn này, theo quy chuẩn chung ở bieu-do.js */
  var CF = {
    s: [['nh', 'Kết quả'], ['l', 'Nguồn khách'], ['ph', 'Từ ghi tới hẹn tiêm', 'pheu'], ['ai', 'Ai làm ngày nào', 'luoi'], ['lh', 'Gọi và nhắn', '', 'lần'], ['gap', 'Tỷ lệ gặp được', 'le'], ['hen', 'Tỷ lệ hẹn / tiêm', 'le']], x: [['ngay', 'Theo ngày', 'thoi'], ['gio', 'Theo giờ', 'thoi'], ['ng', 'Theo nhân viên'], ['shop', 'Theo Shop']], don: 'lượt', mac: [{ d: 'song', x: '', s: 'nh' }, { d: 'tron', x: '', s: 'l' }, { d: 'nhiet', x: '', s: 'ai' }],
    kho: [{ d: 'pheu', x: '', s: 'ph' }, { d: 'cot', x: 'ng', s: 'nh' }, { d: 'vong', x: 'ng', s: 'hen' }, { d: 'cot', x: 'gio', s: 'nh' }, { d: 'duong', x: 'ngay', s: 'gap' }],
    hop: function (s, x) { return s === 'ai' ? x === 'ng' || x === 'shop' && asm() && !B.shop && !B.tk : x === 'ngay' ? !motNgay() : x === 'ng' ? !B.tk : x === 'shop' ? asm() && !B.shop && !B.tk : true }, tu: function (s, c) { var m = motNgay(); return { x: m ? (B.tk || c.d === 'song' ? 'gio' : 'ng') : 'ngay', d: m && B.tk && !s[2] ? 'tron' : c.d } },
    lay: function (k) { return gomBd(k, loc()) }, mo: function (v) { if (v.slice(0, 3) === 'nx:') VXNX.mo(v.slice(3)); else if (v.slice(0, 3) === 'tk>') { sau(); B.tk = v.slice(3); B.p = 1; B.het = 0; ve() } else mo(v) }, dg: function () { return danhGia() }
  };
  function lop(s) { return s === 'ph' ? [['KQ', 'Đã ghi kết quả', 'chua'], ['gap', 'Gặp được khách', 'dang'], ['tot', 'Hẹn / tiêm', 'tot']] : s === 'l' ? LOAI.map(function (l) { return ['l:' + l[0], l[1], l[0]] }) : s === 'lh' ? [['GOI', 'Bấm gọi', 'GOI'], ['NHAN', 'Nhắn tin', 'NHAN']] : s === 'nh' ? NH.map(function (n) { return [n[0], n[1], n[0]] }) : s === 'gap' ? [['gap', 'Tỷ lệ gặp được', 'lam']] : [['tot', 'Tỷ lệ hẹn / tiêm', 'tot']] }
  /* Gặp được = nói chuyện được với đúng khách; số sai, không tìm thấy khách thì không tính */
  function gapD(x) { return x.v === 'KQ' && x.nh !== 'chua' && !/^(SAI_SO|KHONG_THAY)$/.test(x.ma) }
  function thuoc(c, x) { return c === 'KQ' || c === 'kh' ? x.v === 'KQ' : c === 'LH' ? x.v === 'GOI' || x.v === 'NHAN' : c === 'gap' ? gapD(x) : c === 'trong' ? x.v === 'KQ' && gapD(x) && !x.nd && !x.hen : c.slice(0, 2) === 'l:' ? x.v === 'KQ' && x.l === c.slice(2) : NT[c] ? x.v === 'KQ' && x.nh === c : x.v === c }
  function gomBd(k, L) {
    if (k.s === 'ph') { var F = lop('ph'), vf = F.map(function (f) { return L.filter(function (x) { return thuoc(f[0], x) }).length }); return { S: F, R: [{ k: '', n: vf[0], v: vf }], n: vf[0], ma: function (a) { return a || '' } } }
    if (k.s === 'ai') {
      var t = motNgay() ? 'gio' : 'ngay', Zt = gomBd({ s: 'nh', x: t, thoi: true }, L), O = {}, vt = {}; Zt.R.forEach(function (r, j) { vt[r.k] = j });
      L.forEach(function (x) { if (x.v !== 'KQ') return; var q = khoa(k.x, x), r = O[q] = O[q] || { k: q, ten: nhan(k.x, q), n: 0, v: Zt.R.map(function () { return 0 }) }; r.n++; r.v[vt[khoa(t, x)]]++ });
      return { S: Zt.R.map(function (r) { return [r.k, r.ten, r.nho || r.ten] }), R: VXBD.xep(k, Object.keys(O).map(function (q) { return O[q] })), n: Zt.n, ma: function (a, r) { return r ? 'KQ|' + k.x + '|' + r.k + (a ? '|' + t + '|' + a : '') : '' } }
    }
    var S = lop(k.s), goc = k.s === 'lh' ? 'LH' : 'KQ', G = {}, R, i, g = khoang(); function o(key) { return G[key] = G[key] || { k: key, n: 0, v: S.map(function () { return 0 }) } }
    if (k.x === 'ngay') for (i = dau(g[0]); i < cuoi(g[1]); i = cuoi(agY(new Date(i)))) o(agY(new Date(i)));
    L.forEach(function (x) { if (!thuoc(goc, x)) return; var r = o(khoa(k.x, x)); r.n++; S.forEach(function (s, j) { if (thuoc(s[0], x)) r.v[j]++ }) });
    if (k.x === 'gio' && Object.keys(G).length) { var h = Object.keys(G).map(Number), a = Math.min.apply(0, h.concat(8)), b = Math.max.apply(0, h.concat(19)); for (i = a; i <= b; i++) o(String(i)) }
    R = Object.keys(G).map(function (q) { return G[q] }); R.forEach(function (r) { r.p = r.n ? r.v[0] / r.n : 0; r.ten = nhan(k.x, r.k); r.nho = k.x === 'gio' ? r.k + 'h' : '' });
    if (k.thoi) R.sort(k.x === 'gio' ? function (a, b) { return a.k - b.k } : function (a, b) { return a.k < b.k ? -1 : 1 }); else VXBD.xep(k, R);
    return { S: S, R: R, n: R.reduce(function (t, r) { return t + r.n }, 0), ma: function (a, r) { return (a || goc) + (r ? '|' + k.x + '|' + r.k : '') } }
  }

  /* Đánh giá: so với cả nhóm trong cùng bộ lọc, và với khoảng ngày liền trước (tính tới cùng giờ) */
  function dem(L) { var o = { n: 0, gap: 0, tot: 0, nd: 0 }; L.forEach(function (x) { if (x.v !== 'KQ') return; o.n++; if (!gapD(x)) return; o.gap++; if (x.nh === 'tot') o.tot++; if (x.nd || x.hen) o.nd++ }); return o }
  function danhGia() {
    var L = loc(), ca = loc(false, null, 1), P = {}, Q = dem(ca), M = dem(L), it = motNgay() ? 5 : 10, tb, ng, g = truoc(), so_ = '', D1 = [], tot = [], can = [], H = {}, hay; if (!Q.n) return null;
    ca.forEach(function (x) { if (x.v === 'KQ') (P[x.tk] = P[x.tk] || []).push(x) }); ng = Object.keys(P); ng.forEach(function (k) { P[k] = dem(P[k]) }); tb = Q.n / ng.length;
    if (g && KH.m && KH.tu <= g[0] && !KH.thieu) { var lui = dau(khoang()[0]) - dau(g[0]), T = dem(loc(false, g).filter(function (x) { return x.t < Date.now() - lui })), pc = T.n ? Math.round((M.n - T.n) / T.n * 100) : 0; var KT = B.k === '0' ? 'hôm qua cùng giờ' : B.k === '1' ? 'hôm trước' : 'kỳ trước'; if (T.n) so_ = pc > 200 ? KT + ' ' + so(T.n) + ' lượt' : (B.tk ? '' : 'tổng lượt ') + (pc > 0 ? '▲ ' + pc + '%' : pc < 0 ? '▼ ' + -pc + '%' : 'bằng') + ' so với ' + KT }
    D1.push(['Nhịp làm', B.tk ? so(M.n) + ' lượt' : soLe(tb) + ' lượt/người', [B.tk ? 'trung bình nhóm ' + soLe(tb) : ng.length + ' người có làm', so_].filter(Boolean).join(' · '), M.n ? 'KQ' : '']);
    L.forEach(function (x) { if (x.v !== 'KQ') return; var h = Math.floor(new Date(x.t).getHours() / 2) * 2, r = H[h] = H[h] || [0, 0]; r[0]++; if (gapD(x)) r[1]++ }); hay = Object.keys(H).filter(function (h) { return H[h][0] >= 10 && H[h][1] / H[h][0] > M.gap / M.n + .03 }).sort(function (a, b) { return H[b][1] / H[b][0] - H[a][1] / H[a][0] })[0];
    if (M.n) { D1.push(['Gặp được khách', phan(M.gap, M.n) + '%', [B.tk ? 'nhóm ' + phan(Q.gap, Q.n) + '%' : '', hay ? 'dễ gặp nhất ' + hay + '–' + (+hay + 2) + 'h (' + phan(H[hay][1], H[hay][0]) + '%)' : ''].filter(Boolean).join(' · ') || so(M.gap) + '/' + so(M.n) + ' lượt', M.gap ? 'gap' : '']);
      D1.push(['Hẹn / tiêm', phan(M.tot, M.n) + '%', B.tk ? so(M.tot) + ' lượt · nhóm ' + phan(Q.tot, Q.n) + '%' : so(M.tot) + '/' + so(M.n) + ' lượt', M.tot ? 'tot' : '']);
      if (M.gap && !KH.cu) D1.push(['Có ghi nội dung', phan(M.nd, M.gap) + '%', M.gap > M.nd ? so(M.gap - M.nd) + ' lượt gặp khách còn để trống' : 'ghi đủ mọi lượt gặp khách', M.gap > M.nd ? 'trong' : 'gap']) }
    ng.sort(function (a, b) { return P[b].tot - P[a].tot || P[b].n - P[a].n }).forEach(function (k) { var p = P[k]; if (!B.tk && p.n >= it && p.n >= tb && p.tot && p.tot / p.n >= Q.tot / Q.n) tot.push([k, so(p.n) + ' lượt · ' + so(p.tot) + ' hẹn / tiêm']) });
    ng.sort(function (a, b) { return P[b].n - P[a].n }).forEach(function (k) { var p = P[k]; if (p.n < it || B.tk && k !== B.tk || ng.length < 2) return; var t = p.gap / p.n <= Q.gap / Q.n - .15 ? 'gặp được ' + phan(p.gap, p.n) + '% (nhóm ' + phan(Q.gap, Q.n) + '%), nên đổi giờ gọi' : p.gap >= it && !p.tot ? 'gặp ' + so(p.gap) + ' lượt chưa có hẹn nào' : !KH.cu && p.gap >= it && p.nd / p.gap < .5 ? so(p.gap - p.nd) + '/' + so(p.gap) + ' lượt gặp khách chưa ghi nội dung' : ''; if (t) can.push([k, t]) });
    function mk(a) { return [B.tk ? '' : ten(a[0]), a[1], B.tk ? '' : 'tk>' + a[0]] } return { d: D1, tot: tot.slice(0, 3).map(mk), can: can.slice(0, 5).map(mk), tenCan: 'Cần hỗ trợ', n: M, tb: tb, them: B.tk && window.VXNX ? VXNX.nguoi(B.tk) : null }
  }
  /* Ảnh và lời nhắn gửi nhân viên: vẽ trên máy, chỉ có số và tên nhân viên */
  function phamVi() { return [B.tk ? ten(B.tk) : B.shop ? shopName(B.shop) : asm() ? 'Tất cả Shop' : shopName(ME.id_shop), B.loai ? TL[B.loai] : ''].filter(Boolean).join(' · ') }
  function kyTen() { var g = khoang(); return B.k === 'tu' ? tenK() : tenK() + ' (' + dm(dau(g[0])) + (g[0] === g[1] ? '' : ' – ' + dm(dau(g[1]))) + ')' }
  function loiNhan(kem) {
    var G = danhGia(), M = G.n, V = B.tk ? [] : vangDs(), t = ['Kết quả chăm khách ' + kyTen().replace(/^H/, 'h') + ' · ' + phamVi(), so(M.n) + ' lượt ghi' + (B.tk ? ' (trung bình nhóm ' + soLe(G.tb) + ')' : '') + ', gặp được khách ' + phan(M.gap, M.n) + '%, hẹn / tiêm ' + so(M.tot) + ' lượt.'];
    if (G.tot.length) t.push('Làm tốt: ' + G.tot.map(function (a) { return (a[0] || ten(B.tk)) + ' (' + a[1].replace(' · ', ', ') + ')' }).join('; ') + '.');
    if (kem) { if (G.can.length) t.push('Cần hỗ trợ:'); G.can.forEach(function (a) { t.push('• ' + (a[0] ? a[0] + ': ' : '') + a[1]) }); if (V.length) t.push('Chưa ghi kết quả: ' + V.slice(0, 10).map(function (v) { return ten(v[0]) }).join(', ') + (V.length > 10 ? ' và ' + (V.length - 10) + ' người nữa' : '') + '.') } return t.join('\n')
  }
  function anh(kem) {
    var W = 720, P = 32, w = W - 2 * P, m = function (k) { return MAUS[k][1] }, L = loc(), G = danhGia(), n = {}, y, s, now = dm(Date.now()) + ' ' + gio(Date.now()); L.forEach(function (x) { if (x.v === 'KQ') n[x.nh] = (n[x.nh] || 0) + 1 });
    s = '<rect width="' + W + '" height="96" fill="#146767"/>' + chuS(P, 44, 'Công việc đã làm', 26, '#fff', 800) + chuS(P, 72, got(kyTen() + ' · ' + phamVi(), w, 15), 15, '#fff'); y = 128;
    [['Lượt ghi', G.n.n]].concat(NH.map(function (x) { return [x[1], n[x[0]] || 0] })).forEach(function (a, i) { var x = P + w / 5 * i; s += chuS(x, y, a[0], 12.5, m('mut')) + chuS(x, y + 32, so(a[1]), 28, m('ink'), 800) + (i && G.n.n ? chuS(x + dai(so(a[1]), 28, 800) + 6, y + 32, phan(a[1], G.n.n) + '%', 13, m('mut'), 600) : '') }); y += 56;
    VXBD.bd('cv').forEach(function (c) { var k = VXBD.kieu('cv', c), z = VXBD.hinh(k, gomBd(k, L), w, m, c.h); s += '<path d="M' + P + ' ' + y + 'H' + (W - P) + '" stroke="#E0E5EB"/>' + chuS(P, y + 30, k.tenS + (k.d === 'tron' ? '' : ' ' + k.tenX.toLowerCase().replace('shop', 'Shop')), 17, m('ink'), 700) + '<g transform="translate(' + P + ' ' + (y + 46) + ')">' + z.s + '</g>'; y += z.h + 68; if (z.n && !c.h) { s += chuS(P, y - 8, 'Còn ' + (z.n - 8) + (k.x === 'ng' ? ' người khác' : ' Shop khác'), 12.5, m('mut')); y += 14 } });
    s += '<path d="M' + P + ' ' + y + 'H' + (W - P) + '" stroke="#E0E5EB"/>' + chuS(P, y + 30, 'Đánh giá', 17, m('ink'), 700); y += 58; G.d.forEach(function (d) { s += chuS(P, y, d[0], 14, m('mut')) + chuS(P + 150, y, d[1], 15, m('ink'), 700) + chuS(P + 290, y, got(d[2], w - 290, 13.5), 13.5, m('mut')); y += 28 });
    [['Làm tốt', G.tot, '#1b7f4f'], ['Cần hỗ trợ', kem ? G.can : [], '#a85a00']].forEach(function (b) { if (!b[1].length) return; y += 8; s += chuS(P, y, b[0], 14, b[2], 700); b[1].forEach(function (a) { var t = a[0]; s += chuS(P + 150, y, t, 14, m('ink'), 600) + chuS(P + 150 + (t ? dai(t, 14, 600) + 12 : 0), y, got(a[1], w - 162 - dai(t, 14, 600), 13.5), 13.5, m('mut')); y += 26 }) });
    y += 14; s += chuS(P, y, 'Vaxora Care · số liệu lúc ' + now, 12, m('mut')); y += 24; return { w: W, h: Math.ceil(y), s: '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + Math.ceil(y) + '" viewBox="0 0 ' + W + ' ' + Math.ceil(y) + '" font-family="' + PH + '"><rect width="100%" height="100%" fill="#fff"/>' + s + '</svg>' }
  }
  function gui() {
    if (B.q.trim()) { toast('Xoá ô tìm trước khi gửi, để ảnh đủ số liệu.', 0, 1); return }
    var G = danhGia(); if (!G || !G.n.n) { toast('Chưa có số liệu để gửi.', 0, 1); return } var d = document.createElement('div'), blob = null, tenT = 'cong-viec-' + khoang().join('_') + '.png', coCan = G.can.length || !B.tk && vangDs().length; d.className = 'modal';
    d.innerHTML = '<div class="card cvgm"><div class="row2" style="align-items:center"><h2 style="margin:0">Gửi nhân viên</h2><button type="button" class="btn b3" data-g="x">Đóng</button></div><div class="cvg3"><div class="cvgi"><div class="spin"></div></div><div class="cvgr"><label class="meta" for="cvgt">Lời nhắn, sửa được</label><textarea id="cvgt" rows="7"></textarea>' + (coCan ? '<label class="cvgc"><input type="checkbox" data-g="kem"> Kèm phần cần hỗ trợ</label>' : '') + '<div class="cvgb">' + (matchMedia('(pointer:coarse)').matches && navigator.canShare ? '<button type="button" class="btn b1" data-g="gui">Gửi</button>' : '') + '<button type="button" class="btn b1" data-g="chep">Chép ảnh</button><button type="button" class="btn b3" data-g="tai">Tải ảnh</button><button type="button" class="btn b3" data-g="loi">Chép lời nhắn</button></div></div></div></div>';
    document.body.appendChild(d); var o = d.querySelector('.cvgi'), t = d.querySelector('textarea');
    function lam() {
      var k = d.querySelector('[data-g=kem]'), kem = !!(k && k.checked), a = anh(kem), i = new Image(); t.value = loiNhan(kem); blob = null;
      i.onload = function () { var c = document.createElement('canvas'); c.width = a.w * 2; c.height = a.h * 2; var x = c.getContext('2d'); x.scale(2, 2); x.drawImage(i, 0, 0, a.w, a.h); c.toBlob(function (b) { if (!b || !d.isConnected) return; blob = b; var u = URL.createObjectURL(b); o.innerHTML = '<img alt="Ảnh kết quả sẽ gửi" src="' + u + '">' }, 'image/png') }; i.onerror = function () { o.innerHTML = '<div class="meta">Máy này không dựng được ảnh. Anh chị chép lời nhắn để gửi.</div>' }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.s)
    }
    d.onclick = function (e) {
      var b = e.target.closest('[data-g]'), k = b && b.dataset.g; if (e.target === d || k === 'x') return d.remove(); if (k === 'kem') return lam(); if (k === 'loi') { copy(t.value); toast('Đã chép lời nhắn'); return } if (!k) return; if (!blob) { toast('Ảnh đang dựng, thử lại sau giây lát.', 0, 1); return }
      if (k === 'tai') { var l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = tenT; document.body.appendChild(l); l.click(); l.remove(); return }
      if (k === 'gui') { navigator.share({ files: [new File([blob], tenT, { type: 'image/png' })], text: t.value }).catch(function () { }); return }
      try { navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () { toast('Đã chép ảnh, dán vào Zalo để gửi') }, function () { toast('Trình duyệt không cho chép ảnh. Dùng nút Tải ảnh.', 0, 1) }) } catch (x) { toast('Trình duyệt không cho chép ảnh. Dùng nút Tải ảnh.', 0, 1) }
    }; lam()
  }
  /* bấm tên người, tên Shop: nhớ chỗ đang đứng để Quay lại */
  function sau() { B.lui.push({ shop: B.shop, tk: B.tk, gom: B.gom, het: B.het, y: window.pageYOffset }); setTimeout(function () { var e = document.getElementById('cvkq'); if (e && e.getBoundingClientRect().top < 0) window.scrollTo(0, Math.max(0, window.pageYOffset + e.getBoundingClientRect().top - 90)) }) }
  function ve() { var e = document.getElementById('cvkq'); if (!e || !ME || !D) return; var a = document.activeElement, mo = !!e.querySelector('.cvv[open]'), x = than(); if (!(a && a.id === 'cvq')) document.getElementById('cvb').innerHTML = x[0]; e.innerHTML = x[1]; if (mo && (a = e.querySelector('.cvv'))) a.open = true }
  function xuat() { var L = loc().slice(); if (KH.cu) toast('Bản này chưa kèm nội dung ghi của Khách cũ'); ASM.X.u.download('cong-viec-da-lam-' + khoang().join('_') + '.csv', CSVH.join(',') + '\n' + L.map(function (x) { return csvDong(x).map(ASM.X.u.csvCell).join(',') }).join('\n')); if (!KH.cu) toast('Đã xuất ' + so(L.length) + ' việc') }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || typeof ME === 'undefined' || !ME || !D) return; var x = t.closest('[data-cvx]'); if (x) { mo(x.dataset.cvx); return }
    var b = t.closest('[data-cv]'); if (b) {
      var p = b.dataset.cv.split('|'), k = p[0], v = p.slice(1).join('|');
      if (k === 'lui') { var g = B.lui.pop(); if (g) { B.shop = g.shop; B.tk = g.tk; B.gom = g.gom; B.het = g.het; B.p = 1; ve(); window.scrollTo(0, g.y) } return } if (k === 'tk' || k === 'shop') sau(); if (k === 'tab' || k === 'k') B.lui = [];
      if (k === 'tab' && v !== 'cv') { B.q = '' } if (k === 'csv') return th() ? BAOCAO.xuat() : xuat(); if (k === 'p') { B.p += +v; ve(); var c = document.getElementById('cvds'); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); return }
      if (k === 'mo') { B.mo = B.mo ? '' : 1; luu(); return ve() } if (k === 'gui') return gui();
      if (k === 'lai') { KH.loi = 0; return ve() } if (k === 'ngay') { var a = document.getElementById('cvtu').value, d = document.getElementById('cvden').value; if (!a || !d || a > d) { toast('Chọn khoảng ngày hợp lệ.', 0, 1); return } if (dau(d) - dau(a) > 92 * 864e5) { toast('Chọn tối đa 3 tháng một lần.', 0, 1); return } B.tu = a; B.den = d; B.k = 'tu' } else B[k] = v;
      if (k === 'v') { B.mo = 1; luu() } if (k !== 'v' && k !== 'het') B.het = 0; B.p = 1; if (k === 'shop') B.tk = ''; if (k === 'tab' || k === 'k' || k === 'ngay') render(); else ve(); return
    }
    /* bấm chỗ nào trên dòng cũng mở đủ nội dung của khách đó, ở báo cáo này và mọi danh sách khách */
    var r = t.closest('.cvt tbody tr, .lm tbody tr, .hst tbody tr'); if (!r || t.closest('button,a,input,select,label,summary') || String(window.getSelection && getSelection())) return; var m = r.querySelectorAll('[data-lsm],[data-kcmo]'); if (m.length === 1) m[0].click()
  });
  document.addEventListener('change', function (e) { var i = e.target && e.target.id; if (i === 'cvshop') { B.shop = e.target.value; B.tk = '' } else if (i === 'cvtk') B.tk = e.target.value; else return; B.lui = []; B.p = 1; B.het = 0; ve() });
  var go = 0; document.addEventListener('input', function (e) { if (!e.target || e.target.id !== 'cvq') return; B.q = e.target.value; B.p = 1; clearTimeout(go); go = setTimeout(ve, 220) });
  setInterval(function () { if (!document.hidden && document.getElementById('cvkq') && !document.querySelector('.modal') && KH.luc && Date.now() - KH.luc > 60000) tai() }, 20000);
  return { trang: trang, tab: tab, nhom: nhom, nhomTen: nhomTen, la: function () { return B.tab !== 'td' }, di: function (k, v) { sau(); B[k] = v; if (k === 'shop') B.tk = ''; B.p = 1; B.het = 0; ve() },
    /* lên một cấp ở đường đi của Báo cáo */ len: function (v) { B.lui = []; if (v === 'shop') B.shop = B.shop || (D.acc[B.tk] || {}).id_shop || ''; else B.shop = ''; B.tk = ''; B.het = 0; ve(); window.scrollTo(0, 0) }, viecDaLam: function () { B.tab = 'cv'; B.v = 'KQ'; B.mo = 1; render(); var e = document.getElementById('cvds'); if (e) e.scrollIntoView({ block: 'start' }) },
    /* phần dùng chung cho bao-cao.js */
    kn: { B: B, NH: NH, NT: NT, TL: TL, gap: gapD, loc: loc, khoang: khoang, tenK: tenK, ten: ten, tenKq: tenKq, ve: ve, vang: vangDs, vangHtml: vang, luc: function (t) { return dm(t) + ' ' + gio(t) },
      truoc: function () { var g = truoc(); if (!g || !KH.m || KH.tu > g[0] || KH.thieu) return null; var l = dau(khoang()[0]) - dau(g[0]); return loc(false, g).filter(function (x) { return x.t < Date.now() - l }) },
      bieuDo: function () { var L = loc(); if (!L.some(function (x) { return x.v !== 'CHIA' })) return ''; CF.nut = L.some(function (x) { return x.v === 'KQ' }) ? '<button type="button" class="chip on" data-cv="gui|1">Gửi nhân viên</button>' : ''; return VXBD.the('cv', CF, 'bd') } } }
})();
