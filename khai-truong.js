/* 29/12 (anh Hải): mẫu tin mời khai trương Tiêm chủng Long Châu Thanh Trì, cho mọi khách cọc của 7 nhà thuốc vệ tinh và trung tâm.
   Dùng ngắn hạn: tự ẩn sau ngày DEN, ASM tắt sớm được ở Thư viện. Gỡ hẳn: bỏ thẻ script khai-truong.js trong index.html, xoá tệp này và thư mục km/ (app.js, coc/ tự về như cũ).
   Không nhắc hạn cọc, tiền cọc với khách (quy ước 05/12); không hứa chắc suất miễn phí hay món quà lớn vì số lượng ít. */
(function () {
  'use strict';
  var MO = '2027-01-09', DEN = '2027-01-15', KHOA = 'KTR-TAT', TT = '58279', SHOP = ['82325', '81843', '82243', '80890', '82311', '81950', '81322', TT];
  var NOI = 'Tiêm chủng Long Châu Thanh Trì', DC = 'Tầng 1, Bluegem Tower, đường Nguyễn Bồ, Tứ Hiệp, Thanh Trì', HL = '0775 040 657';
  var ANH = [{ id: 'kt1', ten: 'Tờ rơi khai trương', tep: 'to-roi-khai-truong-1', url: 'km/kt1.jpg', anh_nho: 'km/kt1n.jpg', mime: 'image/jpeg' }, { id: 'kt2', ten: 'Mặt sau: gói, vui chơi', tep: 'to-roi-khai-truong-2', url: 'km/kt2.jpg', anh_nho: 'km/kt2n.jpg', mime: 'image/jpeg' }];
  var NHO = ['Suất miễn phí có hạn: mỗi ngày 5 khách cúm, 10 mẹ bầu uốn ván, ai đến trước được trước.', 'Quà lớn có ít: khách chốt thì gọi trung tâm hỏi còn quà rồi mới hẹn.', 'Khách hỏi có tiêm được không: để bác sĩ trung tâm trả lời.'];
  /* quà lớn theo bảng CTKM khai trương (cột Giá trị Bill, Tên SP Tặng): [mã, nhóm, mốc triệu, tên trong tin, tên trên ô]. ASM sửa mốc, tắt món đã hết ở Thư viện, lưu ở dòng KTR-QUA */
  var MON = [['OTO', 'GBE', 20, 'ô tô điện cho bé', 'Ô tô điện'], ['CHOI', 'GBE', 15, 'xe chòi chân', 'Xe chòi chân'], ['NHIET', 'GBE', 10, 'nhiệt kế hồng ngoại', 'Nhiệt kế hồng ngoại'], ['HUT', 'GBAU', 20, 'máy hút sữa điện đôi', 'Máy hút sữa'], ['HAM', 'GBAU', 10, 'máy hâm và tiệt trùng bình sữa', 'Máy hâm, tiệt trùng'], ['LOC', 'GNHA', 20, 'máy lọc không khí', 'Máy lọc khí'], ['CHON', 'GNHA', 10, 'chọn một món, chảo chống dính, nước yến, Omega 3 hoặc bộ tẩy trang', 'Chọn 1: chảo, nước yến, Omega 3, tẩy trang']];
  var DKQ = { GBE: 'Ô tô điện, xe chòi chân có rất ít: khách chốt gói thì gọi trung tâm hỏi còn quà rồi mới hẹn. Gói bé không cộng ưu đãi khác.', GBAU: 'Số điện thoại trên hóa đơn phải là số của mẹ bầu, có khai tuần thai. Quà có ít, hỏi trung tâm trước. Không cộng ưu đãi khác.', GNHA: 'Máy lọc có rất ít. Hỏi trung tâm cách tính hóa đơn chung rồi mới hứa khách.', SAP: 'Dùng khi đã tính gói cho khách. Chỉ thêm mũi bác sĩ thấy cần.' };

  function nay() { return new Date(Date.now() + 252e5).toISOString().slice(0, 10) }
  function cong(n) { return new Date(Date.parse(nay() + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10) }
  function dm(s) { return s.slice(8, 10) + '/' + s.slice(5, 7) }
  function hoa(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }
  function dong(kh) { return (typeof D !== 'undefined' && D && D.tpl || []).filter(function (x) { return String(x.tieu_de || '').indexOf(kh) === 0 }) }
  function co() { return dong(KHOA) }
  function dongQua() { return dong('KTR-QUA').filter(function (x) { return x.trang_thai === 'DANG_DUNG' }).pop() }
  /* mon('GBE') = món đang còn của nhóm, mốc cao trước; mon() = đủ cả bảy món cho ASM */
  function mon(n) {
    var o = {}, r = dongQua(); String(r && r.noi_dung || '').replace(/([A-Z]+):([\d.]+):([01])/g, function (a, m, t, c) { o[m] = [+t, c === '1'] });
    var L = MON.map(function (x) { var s = o[x[0]]; return { ma: x[0], n: x[1], m: s && s[0] > 0 ? s[0] : x[2], ten: x[3], ngan: x[4], con: s ? s[1] : true } });
    return n ? L.filter(function (x) { return x.n === n && x.con }).sort(function (a, b) { return b.m - a.m }) : L
  }
  function con(ma) { return mon().some(function (x) { return x.ma === ma && x.con }) }
  function tr(m) { return String(m).replace('.', ',') + ' triệu' }
  function moc(ma) { return tr(mon().filter(function (x) { return x.ma === ma })[0].m) }
  function bac(n) { var L = mon(n).map(function (x) { return '🎁 ' + (n === 'GBE' ? 'Gói từ ' : 'Từ ') + tr(x.m) + ': ' + x.ten }); if (n === 'GNHA') L.push('🎁 Từ 1,5 triệu: chọn một món quà khai trương'); return L.join('\n') }
  function ke(n, noi) { return mon(n).reverse().map(function (x) { return 'từ ' + tr(x.m) + noi + x.ten }).join(', ') }
  /* câu quà lớn hợp với khách, gắn ngay sau câu "hóa đơn từ 1,5 triệu đều có quà" */
  function nhan(k) {
    var L = mon(k.loai).reverse(), n = L.length, cuoi = n && L[n - 1].ten, dau = L.slice(0, -1).map(function (x) { return x.ten }).join(', ');
    if (k.loai === 'GBE' && n) return '. Gói cho bé từ ' + tr(L[0].m) + (n > 1 ? ' có quà lớn hơn: ' + dau + ', cao nhất là ' + cuoi : ' có ' + cuoi);
    if (k.loai === 'GBAU' && k.thang != null && n) return '. Mẹ bầu có quà riêng từ ' + tr(L[0].m) + ': ' + (n > 1 ? dau + ', cao nhất là ' : '') + cuoi;
    return con('LOC') ? ', cao nhất là máy lọc không khí cho hóa đơn từ ' + moc('LOC') : ', tùy theo giá trị hóa đơn'
  }
  /* hai mẫu mời chung tóm gọn cả bảng CTKM: bacM() xếp theo mốc hóa đơn, nhaC() xếp theo nhà có bé, mẹ bầu, cả nhà. Mốc cao trước, món ASM tắt thì tự bỏ */
  var K3 = { OTO: 'ô tô điện', CHOI: 'xe chòi chân', NHIET: 'nhiệt kế', HUT: 'máy hút sữa', HAM: 'máy hâm sữa', LOC: 'máy lọc không khí' }, K10 = ['chảo chống dính', 'nước yến', 'Omega 3'];
  function hoac(L) { return (L.length > 1 ? L.slice(0, -1).join(', ') + ' hoặc ' : '') + L[L.length - 1] }
  function gom(L) { var o = []; L.sort(function (a, b) { return b.m - a.m }).forEach(function (x) { if (!o.length || o[o.length - 1].m !== x.m) o.push({ m: x.m, L: [] }); o[o.length - 1].L = o[o.length - 1].L.concat(x.t) }); return o }
  function bacM() {
    var L = []; [['GBE', ' (gói cho bé)'], ['GBAU', ' (mẹ bầu)']].forEach(function (n) { var x = mon(n[0])[0]; if (x) L.push({ m: x.m, t: K3[x.ma] + n[1] }) });
    mon('GNHA').forEach(function (x) { L.push({ m: x.m, t: K3[x.ma] || K10 }) }); L.push({ m: 3.5, t: ['dầu gội xả', 'thau rổ', 'balo cho bé'] }, { m: 1.5, t: ['sữa rửa mặt', 'hộp trữ đông'] });
    return gom(L).map(function (g) { return '🎁 Từ ' + tr(g.m) + ': ' + hoac(g.L) }).join('\n')
  }
  function nhaC() {
    return [['GBE', '👶 Gói cho bé'], ['GBAU', '🤰 Mẹ bầu'], ['GNHA', '🏠 Cả nhà']].map(function (n) {
      var L = mon(n[0]), S = L.filter(function (x) { return K3[x.ma] }), t = gom((S.length ? S : L).map(function (x) { return { m: x.m, t: K3[x.ma] || K10 } })).map(function (g, i) { return (i ? '' : 'từ ') + tr(g.m) + (i ? ' ' : ' tặng ') + hoac(g.L) }).join(', ');
      if (n[0] === 'GNHA') t = t ? t + ', từ 1,5 triệu đã có quà' : 'từ 1,5 triệu đều có quà'; return t && n[1] + ': ' + t
    }).filter(Boolean).join('\n')
  }
  function tat() { return co().some(function (x) { return x.trang_thai === 'DANG_DUNG' }) }
  function han() { return nay() <= DEN }
  function hop(ma) { return han() && SHOP.indexOf(String(ma)) >= 0 && !tat() }
  function pha() { var n = nay(); return n < '2027-01-08' ? 'truoc' : n < MO ? 'mai' : n === MO ? 'nay' : n < DEN ? 'trong' : 'cuoi' }

  /* câu đổi theo ngày: trước khai trương, đúng ngày, trong tuần, ngày cuối */
  function cau(p) {
    var o = ' tại Bluegem Tower, đối diện Cầu Tứ Hiệp', tr2 = p === 'truoc' || p === 'mai', cu = p === 'cuoi', mo = p === 'truoc' ? 'Thứ Bảy 09/01 tới, ' + NOI + ' khai trương' + o : p === 'mai' ? 'Ngày mai 09/01, ' + NOI + ' khai trương' + o : p === 'nay' ? 'Hôm nay ' + NOI + ' khai trương' + o : NOI + ' vừa khai trương' + o;
    var tu = tr2 ? 'Từ 09/01 đến 15/01' : cu ? 'Hôm nay là ngày cuối của tuần khai trương' : 'Từ nay đến hết 15/01';
    return {
      MOIC: 'Em mời nhà mình ghé ' + (cu ? NOI + ', hôm nay là ngày cuối của tuần khai trương' : 'tuần khai trương ' + NOI + ', ' + (p === 'truoc' ? 'từ 09/01 đến 15/01' : p === 'mai' ? 'từ ngày mai 09/01 đến 15/01' : p === 'nay' ? 'từ hôm nay đến 15/01' : 'còn đến hết 15/01')) + ' ạ', MN: cu ? 'hôm nay' : 'mỗi ngày',
      MO: mo, MOT: p === 'trong' || cu ? mo : mo.charAt(0).toLowerCase() + mo.slice(1), TU: tu, TUT: cu ? 'hôm nay là ngày cuối,' : tu.charAt(0).toLowerCase() + tu.slice(1) + ',', NGAY: cu ? tu + ',' : tu + ', mỗi ngày',
      HAN: tr2 ? 'Quà tặng từ 09/01 đến 15/01, số lượng có hạn ạ.' : cu ? 'Hôm nay là ngày cuối tặng quà, số lượng có hạn ạ.' : 'Quà tặng đến hết 15/01, số lượng có hạn ạ.', HOI: cu ? 'tiện giờ nào hôm nay' : 'tiện ngày nào trong tuần khai trương', HOI2: cu ? 'tiện giờ nào hôm nay' : 'tiện ngày nào', TOI: tr2 ? 'tới đây' : 'giờ',
      CON: (cu ? 'Hôm nay là ngày cuối của tuần khai trương ở ' + NOI : tr2 ? 'Tuần khai trương ở ' + NOI + ' từ 09/01 đến 15/01' : 'Tuần khai trương ở ' + NOI + ' còn đến hết 15/01') + ', hóa đơn từ 1,5 triệu đều có quà',
      KHI: p === 'truoc' ? 'Trung tâm khai trương 7 giờ sáng Thứ Bảy 09/01.' : p === 'mai' ? 'Trung tâm khai trương 7 giờ sáng mai, Thứ Bảy 09/01.' : p === 'nay' ? 'Hôm nay trung tâm khai trương, mình qua được luôn ạ.' : 'Trung tâm mở cửa rồi, tuần khai trương đến hết 15/01.'
    }
  }

  /* k = hồ sơ khách: nhom C đang cọc, A đã mua còn cọc, D1 mới hết cọc, D2 hết lâu, B đã mua hết cọc; gem = cọc ở Bluegem; lan = đã xử lý mấy lần */
  var dc = function (k) { return k.nhom === 'C' }, da = function (k) { return k.nhom === 'A' }, dm1 = function (k) { return k.nhom === 'D1' }, dl = function (k) { return k.nhom === 'D2' }, ql = function (k) { return k.lan > 0 }, bang = function (n) { return function (k) { return k.nhom === n } };
  var CUOI = '\n\n{XH} {HOI}, ', QB = '{QUA}{BE}';
  var T = {
    /* anh Hải 29/12: hai mẫu chung tóm gọn cả CTKM, cho lúc nhân viên chưa rõ khách cần gì */
    CHUNG: { gon: 1, n: 'Mời chung', i: 'loa', m: [
      { g: 'Theo mốc quà', i: 'gift', t: '{MOIC}. Quà theo hóa đơn:\n\n{BACM}\n💉 Miễn phí vắc xin lao, cúm, uốn ván mẹ bầu cho khách đến sớm\n💳 Cà thẻ, trả góp, thanh toán từng phần\n\n{XH} quan tâm mũi nào cứ nhắn em, em báo giá và quà đi kèm ạ. Quà có hạn, mình nhắn sớm giúp em nhé.' },
      { g: 'Theo từng nhà', i: 'nha', p: 1, t: '{MOIC}. Nhà nào cũng có quà theo hóa đơn:\n\n{NHAC3}\n💉 Miễn phí: vắc xin lao, {MN} 5 suất cúm, 10 suất uốn ván mẹ bầu\n🎈 Khu vui chơi, chụp hình miễn phí\n💳 Cà thẻ, trả góp, thanh toán từng phần\n\n{XH} cần tư vấn cho bé, mẹ bầu hay cả nhà thì nhắn em, em xem gói hợp rồi báo giá ạ. Quà có hạn, mình nhắn sớm giúp em nhé.' }] },
    COC: { cc: 1, n: 'Đang cọc', i: 'clock', m: [
      { g: 'Cọc ở Bluegem', h: function (k) { return dc(k) && k.gem }, t: '{MO}. Mình đang quan tâm {VX}, nên em nhắn {X} sắp xếp tiêm đúng dịp này ạ.\n\n' + QB + CUOI + 'nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Cọc ở Bluegem', h: function (k) { return dc(k) && k.gem }, t: '{VXH} mình đang quan tâm, {TOI} tiêm ngay ở Thanh Trì được rồi ạ. {MO}.\n\n' + QB + CUOI + 'em đặt lịch cho mình nhé?' },
      { g: 'Cọc nơi khác', h: function (k) { return (dc(k) || da(k)) && !k.gem }, t: 'Mình đang quan tâm {VX}, nên em báo {X} tin này ạ. {MO}, nhà mình có thêm chỗ tiêm để chọn.\n\n' + QB + '\n\n{XH} muốn tiêm ở Thanh Trì thì nhắn em, em xem lịch cho mình trước nhé ạ.' },
      { g: 'Cọc nơi khác', h: function (k) { return (dc(k) || da(k)) && !k.gem }, t: '{MO}. Em nhớ mình đang quan tâm {VX}, nên nhắn để {X} tiện chọn chỗ tiêm ạ.\n\n' + QB + '\n\nMình thích tiêm ở Thanh Trì hay ở chỗ cũ hơn ạ? {XH} nhắn em, em xem lịch cho mình nhé.' },
      { g: 'Đã mua, còn cọc', h: function (k) { return da(k) && k.gem }, t: 'Em cảm ơn mình đã chọn Long Châu ạ. {MO}. {VXH} mình còn quan tâm, {X} sắp xếp tiêm đúng dịp này cho tiện nhé.\n\n' + QB + CUOI + 'nhắn em đặt lịch trước ạ.' },
      { g: 'Nhắn lại', nl: 1, h: ql, t: 'Em có nhắn mình về {VX}, chắc mình bận nên em nhắn lại ngắn thôi ạ. {MO}.\n\n{QUA}' + CUOI + 'trả lời em một tiếng là em đặt lịch ngay ạ.' }] },
    LAI: { n: 'Mời quay lại', i: 'reset', m: [
      { g: 'Mới hết cọc', h: dm1, t: 'Trước đây mình có quan tâm {VX} mà chưa tiện tiêm, nên em nhắn lại ạ.\n\n{MO}. ' + QB + '\n\nMình còn muốn tiêm {MUI} không ạ? {XH} nhắn em một tiếng, em xem lịch cho mình trước nhé.' },
      { g: 'Mới hết cọc', h: dm1, t: '{MO}. Em nhớ mình từng quan tâm {VX}, nên nhắn để {X} biết ạ.\n\n' + QB + ' Bác sĩ khám và tư vấn trước khi tiêm, mình cứ qua hỏi thêm cũng được.' + CUOI + 'em đặt lịch cho mình nhé?' },
      { g: 'Hết cọc lâu', h: dl, t: 'Lâu rồi bên em chưa hỏi thăm mình ạ. Hồi trước mình có quan tâm {VX}, đến nay mình đã tiêm ở đâu chưa ạ?\n\nNếu chưa thì mình qua trung tâm mới ở Thanh Trì cho tiện. {MO}. ' + QB + '\n\n{XH} nhắn em biết mình tiêm chưa nhé, em xem tiếp giúp mình ạ.' },
      { g: 'Hết cọc lâu', h: dl, t: 'Em xem lại thì trước đây mình có quan tâm {VX} mà chưa ghé tiêm ạ.\n\n{MO}. ' + QB + '\n\nMình còn cần {MUI} không ạ? Nếu thôi rồi thì {X} cứ nhắn em, em không nhắn thêm để đỡ phiền mình.' },
      { g: 'Nhắn lại', nl: 1, h: ql, t: 'Em có nhắn mình về {VX}, sợ mình bận trôi tin nên em nhắn lại ạ. {MO}.\n\n{QUA}\n\n{XH} còn cần thì trả lời em một chữ, em xem lịch cho mình ngay ạ.' }] },
    CU: { n: 'Đã mua', i: 'check', m: [
      { g: 'Cảm ơn, tra lịch sử tiêm', h: bang('B'), t: 'Em cảm ơn mình đã chọn Long Châu ạ. {MO}, nhà mình qua tiêm cho tiện.\n\n' + QB + '\n\nNhà mình còn mũi nào cần tiêm tiếp không ạ? {XH} nhắn em họ tên, ngày sinh {AI}, {TRA} rồi bác sĩ rà lại cho mình nhé.' },
      { g: 'Mời mũi còn thiếu', h: function (k) { return !!k.them }, t: 'Em cảm ơn mình đã chọn Long Châu ạ. Em xem hồ sơ tại Long Châu chưa thấy mình có mũi {THEM}, nếu mình chưa tiêm ở nơi khác thì dịp này sắp xếp luôn cho tiện.\n\n{MO}. ' + QB + CUOI + 'em đặt lịch bác sĩ tư vấn cho mình nhé?' },
      { g: 'Nhắn lại', nl: 1, h: ql, t: 'Em có nhắn mình về trung tâm mới ở Thanh Trì, sợ mình bận trôi tin nên em nhắn lại ạ. {MO}.\n\n{QUA}\n\n{XH} nhắn em họ tên, ngày sinh {AI}, {TRA} xem còn mũi nào cần tiêm rồi báo mình nhé ạ.' }] },
    SAP: { n: 'Sắp đủ mốc quà', i: 'gift', m: [['GBE', 'Gói cho bé', 'Gói của bé nhà mình gần tới mốc quà tiếp theo rồi ạ:'], ['GBAU', 'Mẹ bầu', 'Em tính cho mình thì gần tới mốc quà tiếp theo rồi ạ:'], ['GNHA', 'Cả nhà', 'Em tính cho nhà mình thì gần tới mốc quà tiếp theo rồi ạ:']].map(function (x) {
      return { g: x[1], be: x[0] === 'GBE', lon: x[0] === 'GBAU', u: function (k) { return k.loai === x[0] }, h: function () { return mon(x[0]).length > 0 || x[0] === 'GNHA' }, t: x[2] + '\n\n{B_' + x[0] + '}\n\nNhà mình còn mũi nào cần tiêm thì gộp luôn đợt này, vừa có thêm quà vừa đỡ đi lại. Mũi nào chưa cần thì em không thêm ạ. {TT} {HAN}\n\n{XH} muốn em gửi bảng chi phí để mình xem không ạ?' } }) },
    /* quà lớn làm điểm nhấn: câu có p là câu phụ, chỉ hiện khi bấm chọn */
    GBE: { lon: 1, n: 'Gói cho bé', i: 'xe', pd: 'Khu vui chơi', m: [
      { g: 'Các mốc quà', h: function () { return mon('GBE').length > 0 }, t: 'Nhà mình tính tiêm gói cho bé thì chọn dịp này rất hợp ạ. {MO}, mua gói vắc xin cho bé được tặng quà lớn:\n\n{B_GBE}\n\n{TTG} {HAN}\n\n{HOIBE}' },
      { g: 'Ô tô điện', h: function () { return con('OTO') }, t: 'Dịp khai trương, gói vắc xin cho bé từ {M_OTO} được tặng luôn một chiếc ô tô điện, em nghĩ bé nhà mình sẽ thích lắm ạ 😊{P_GBE}\n\n{MO}. {TTG} {HAN}\n\n{HOIBE}' },
      { g: 'Khu vui chơi', p: 1, t: '{MO}. Ở đây có khu vui chơi miễn phí cho bé, có trò chơi đổi quà, cả nhà chụp hình được nhận ảnh miễn phí ạ.\n\n{QUA}\n\n{XH} nhắn em họ tên, ngày sinh của bé, {TRA} xem bé tới mũi nào rồi đặt lịch cho mình nhé ạ.' },
      { g: 'Lao miễn phí', p: 1, h: function (k) { return k.thang == null || k.thang < 12 }, t: '{MO}. Dịp này vắc xin lao được miễn phí, bác sĩ khám cho bé rồi mới tiêm ạ.\n\n{QUA}\n\n{XH} nhắn em họ tên, ngày sinh của bé, {TRA} xem bé tới mũi nào rồi đặt lịch cho mình nhé ạ.' }] },
    GBAU: { lon: 1, chi: 1, n: 'Mẹ bầu', i: 'binh', pd: 'Uốn ván miễn phí', m: [
      { g: 'Các mốc quà', h: function () { return mon('GBAU').length > 0 }, t: 'Em có tin này cho mẹ bầu nhà mình ạ. {MO}, mẹ bầu có quà riêng theo hóa đơn:\n\n{B_GBAU}\n\nHóa đơn tính chung cả gia đình, chồng và ông bà tiêm cùng đợt để đón bé thì cộng vào được ạ. {TT} {HAN}\n\nMình đang ở tuần thai bao nhiêu rồi ạ? {XH} nhắn em, em nhờ bác sĩ xem mũi nào hợp rồi báo chi phí cho mình nhé.' },
      { g: 'Máy hút sữa', h: function () { return con('HUT') }, t: 'Nhà mình sắp đón bé thì món này dùng được ngay ạ: máy hút sữa điện đôi, tặng mẹ bầu có hóa đơn từ {M_HUT}.{P_GBAU}\n\n{MO}. Hóa đơn tính chung cả gia đình, nên cả nhà tiêm cùng đợt thì dễ tới mốc hơn ạ. {TT} {HAN}\n\nNhà mình có mấy người cần tiêm, {X} nhắn em, em tính thử hóa đơn rồi báo lại nhé ạ.' },
      { g: 'Uốn ván miễn phí', p: 1, h: function (k) { return !(k.uv && (dc(k) || da(k))) || !mon('GBAU').length }, t: 'Em có tin này cho mẹ bầu nhà mình ạ. {MO}.\n\n{NGAY} 10 mẹ bầu đến sớm nhất được tiêm uốn ván miễn phí, bác sĩ khám và xem tuần thai trước khi tiêm. Hóa đơn từ 1,5 triệu thì có thêm quà khai trương.\n\nMình đang ở tuần thai bao nhiêu rồi ạ? {XH} nhắn em, em hỏi bác sĩ rồi đặt lịch cho mình nhé.' }] },
    GNHA: { lon: 1, n: 'Cả nhà', i: 'loc', pd: 'Quà theo hóa đơn', m: [
      { g: 'Các mốc quà', t: '{MO}. Nhà mình đi tiêm cùng đợt này thì hóa đơn càng cao, quà càng lớn ạ:\n\n{B_GNHA}\n\n{VXNHA}{TT} {HAN}\n\nNhà mình có mấy người cần tiêm, {X} nhắn em, em hỏi trung tâm rồi báo mức quà cao nhất nhé ạ.' },
      { g: 'Máy lọc không khí', h: function () { return con('LOC') }, t: 'Mùa này Hà Nội nhiều bụi mịn, em nghĩ nhà mình sẽ cần món này ạ: máy lọc không khí, tặng hóa đơn từ {M_LOC}.{P_GNHA}\n\n{MO}. {TT} {HAN}\n\n{XH} muốn em tính thử hóa đơn cho cả nhà thì nhắn em nhé, em hỏi trung tâm rồi báo lại ngay ạ.' },
      { g: 'HPV đi hai người', h: function (k) { return k.hpv }, t: 'Mình {QT} mũi HPV, mũi này cả nam và nữ đều tiêm được ạ. Rủ người nhà hay bạn bè đi cùng đợt thì vừa vui, vừa dễ tới mốc quà lớn:\n\n{B_GNHA}\n\n{MO}. {TT} {HAN}\n\nCó người đi cùng thì {X} nhắn em nhé, em hỏi trung tâm rồi báo mình mức quà ạ.' },
      { g: 'Cúm miễn phí', p: 1, h: function (k) { return !(k.cum && (dc(k) || da(k))) }, t: 'Cúm nên tiêm nhắc mỗi năm một lần, nhà mình năm nay chưa tiêm thì đi dịp này cho tiện ạ.\n\n{MO}. {NGAY} 5 khách đến sớm nhất được tiêm cúm miễn phí, bác sĩ khám rồi mới tiêm. Hóa đơn từ 1,5 triệu thì có thêm quà khai trương.\n\nNhà mình đi mấy người, {X} nhắn em đặt lịch trước nhé ạ.' }] },
    GOI: { n: 'Gọi chưa gặp', i: 'call', m: [
      { g: 'Có vắc xin quan tâm', h: function (k) { return k.nhom !== 'B' }, t: 'Em vừa gọi mà chưa gặp được mình ạ. Em gọi về {VX} mình {QT}, với lại {MOT}.\n\n{QUA}\n\n{XH} tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.' },
      { g: 'Khách đã mua', h: bang('B'), t: 'Em vừa gọi mà chưa gặp được mình ạ. Em gọi để báo {MOT}.\n\n{QUA}\n\n{XH} tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.' }] },
    NHAC: { cc: 1, n: 'Nhắc lịch', i: 'cal', m: [
      { g: 'Khách đã hẹn', t: 'Em nhắc lịch mình đã hẹn ở ' + NOI + ' ạ. Trung tâm ở tầng 1 Bluegem Tower, đối diện Cầu Tứ Hiệp.\n\nMình đi nhớ mang theo căn cước công dân bản gốc để bên em làm hồ sơ cho nhanh, bác sĩ khám rồi mới tiêm ạ.\n\n{XH} vẫn qua được như đã hẹn chứ ạ?' },
      { g: 'Tuần khai trương', t: '{CONQ}\n\n{NHACVX}{XH} {HOI2}, nhắn em đặt lịch cho mình nhé ạ.' }] },
    DUONG: { cc: 1, hoi: 1, n: 'Ở đâu?', i: 'pin', m: [
      { g: 'Đường đi', t: 'Dạ trung tâm ở tầng 1 Bluegem Tower, đường Nguyễn Bồ, Tứ Hiệp, Thanh Trì ạ. Mình đi tới Cầu Tứ Hiệp là thấy ngay đối diện, cách Bệnh viện Nội tiết Trung ương khoảng 300m.\n\n{KHI} Cần hỏi đường thì mình gọi ' + HL + ' giúp em nhé.' }] },
    QUA: { hoi: 1, n: 'Có quà gì?', i: 'gift', m: [
      { g: 'Danh sách quà', t: 'Dạ {TUT} quà tính theo hóa đơn ạ:\n\n🎁 Từ 1,5 triệu: chọn một món, sữa rửa mặt, hộp trữ đông hoặc Ăn Ngon Ngủ Ngon\n🎁 Từ 3,5 triệu: chọn một món, bộ dầu gội xả, bộ thau rổ hoặc balo cho bé{DSQUA}\n\nQuà có hạn, mỗi hóa đơn nhận một chương trình ạ. {XH} cần tiêm mũi nào thì nhắn em, em xem mình được quà nào nhé ạ.' },
      { g: 'Suất miễn phí', p: 1, t: 'Dạ mỗi ngày trung tâm có 5 suất tiêm cúm miễn phí và 10 suất uốn ván miễn phí cho mẹ bầu ạ. Ai đến trước được trước, bác sĩ khám rồi mới tiêm.\n\nHôm nào mình qua được, {X} nhắn em, em hỏi trung tâm trước cho chắc nhé ạ.' }] },
    GOIT: { hoi: 1, n: 'Gói tiêm?', i: 'layers', m: [
      { g: 'Mua trọn gói', t: 'Dạ mua trọn gói thì giá giữ nguyên suốt liệu trình, ưu tiên vắc xin mới, vắc xin hiếm và đảm bảo tiêm đúng lịch ạ. {TT}{GOIQUA}\n\n{XH} nhắn em họ tên, ngày sinh người tiêm, {TRA} rồi bác sĩ xem gói hợp, em báo lại mình nhé.' }] }
  };
  var LON = ['GBE', 'GBAU', 'GNHA'], MOI = Object.keys(T).filter(function (t) { return !T[t].hoi && !T[t].lon && !T[t].gon }), HOI = Object.keys(T).filter(function (t) { return T[t].hoi });
  var IC2 = { nha: '<path d="M4 11.5 12 5l8 6.5M6.5 9.8V19h11V9.8M10 19v-4.6h4V19"/>', loa: '<path d="M4 10v4h3.2L15 18V6l-7.8 4H4zM7.2 14l1.3 5.5h2.6L10 15.4M18 9.4a3.8 3.8 0 0 1 0 5.2"/>', xe: '<path d="M5 16.5H3v-3.6L5.3 8A1.6 1.6 0 0 1 6.8 7h5.9a2 2 0 0 1 1.6.8l2.7 3.7h2.2a1.8 1.8 0 0 1 1.8 1.8v3.2h-2M9.2 16.5h5.6M4 11.5h13M10.5 7v4.5"/><circle cx="7.1" cy="16.8" r="2.1"/><circle cx="16.9" cy="16.8" r="2.1"/>', binh: '<path d="M10.2 5.5V4a1.8 1.8 0 0 1 3.6 0v1.5M8.5 5.5h7v3h-7zM8.3 8.5h7.4l.8 9.7A2.6 2.6 0 0 1 13.9 21h-3.8a2.6 2.6 0 0 1-2.6-2.8zM8 13h3.4M7.7 16.6h3.4"/>', loc: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 7h6M9 10h6M9 13h6"/><circle cx="12" cy="17.3" r="1.1"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/>' };
  function icon(n) { return IC2[n] ? '<svg class="i" viewBox="0 0 24 24">' + IC2[n] + '</svg>' : ic(n) }

  /* tên vắc xin trong file cọc sang tên bệnh khách dễ hiểu. Mũi dại không chờ khai trương nên không đưa vào tin mời */
  var DAI = /VERORAB|ABHAYRAB|INDIRAB|RABI/, RIENG = [[/BEXSERO/, 'não mô cầu B'], [/MENGOC/, 'não mô cầu BC'], [/PROQUAD/, 'sởi, quai bị, rubella, thủy đậu'], [/MORCVAX/, 'tả'], [/MVVAC/, 'sởi'], [/ENVACGEN/, 'tay chân miệng'], [/HBVAX/, 'viêm gan B'], [/TETRAXIM/, '4 trong 1']];
  function benh(n) {
    var b = VXCOC.bo(n), r = RIENG.filter(function (x) { return x[0].test(b) })[0]; if (r) return r[1]; var g = VXCOC.group(n);
    if (!g) return hoa(String(n || '').replace(/\s*\([^)]*\)/g, '').replace(/[\s\/]*\d+([.,]\d+)?\s*(ml|mcg).*$/i, '').trim().toLowerCase());
    return /^(HPV|RSV)/.test(g) ? g : (g.charAt(0).toLowerCase() + g.slice(1)).replace(/\s*–\s*/g, ', ').replace(/([\s,])(Q|R|H|U)(?=[a-zà-ỹ])/g, function (a, x, y) { return x + y.toLowerCase() }).replace(' A + B', ' A và B')
  }
  function ho(o) {
    var L = [], vx = o.vx || [], k = { ma: o.ma || '', nhom: o.nhom || 'C', con: o.con == null ? null : o.con, lan: o.lan || 0, tt: String(o.tt || '') }, m;
    vx.forEach(function (n) { if (DAI.test(VXCOC.bo(n))) { k.dai = true; return } var b = benh(n); if (b && L.indexOf(b) < 0) L.push(b) });
    k.so = L.length; k.vx = !L.length ? '' : L.length > 3 ? 'mấy mũi vắc xin' : 'mũi ' + (L.length > 1 ? L.slice(0, -1).join(', ') + ' và ' : '') + L[L.length - 1];
    k.gem = !k.tt || /blue\s*gem/i.test(k.tt); k.cum = L.indexOf('cúm') >= 0; k.uv = L.indexOf('uốn ván') >= 0; k.them = o.them ? o.them.charAt(1) === o.them.charAt(1).toUpperCase() ? o.them : o.them.charAt(0).toLowerCase() + o.them.slice(1) : '';
    k.thang = null; if (o.ns) k.thang = Math.floor((Date.parse(nay()) - Date.parse(String(o.ns).slice(0, 10))) / 864e5 / 30.4375); else { m = [/(\d+)\s*tuổi/i.exec(o.tuoi || ''), /(\d+)\s*tháng/i.exec(o.tuoi || '')]; if (m[0] || m[1]) k.thang = (m[0] ? +m[0][1] * 12 : 0) + (m[1] ? +m[1][1] : 0) }
    var V = vx.map(function (n) { return VXCOC.bo(n) }).join(' '), nhi = /HEXAXIM|INFANRIX|VAXELIS|PENTAXIM|ROTA/.test(V);
    k.hpv = L.indexOf('HPV') >= 0; k.loai = (k.thang == null ? nhi : k.thang < 72) ? 'GBE' : /ABRYSVO/.test(V) && (k.thang == null || (k.thang >= 216 && k.thang < 540)) ? 'GBAU' : 'GNHA';
    k.be = k.thang == null ? nhi : k.thang < 132; return k
  }
  function goiY(k) { return k.nhom === 'B' ? 'CU' : !k.vx ? 'CHUNG' : k.nhom === 'C' || k.nhom === 'A' ? 'COC' : 'LAI' }
  function mau(t, k) { var L = T[t].m.filter(function (x) { return !x.h || x.h(k) }); return L.length ? L : T[t].m.filter(function (x) { return !x.nl }) }
  /* mỗi khách một câu khác nhau, để không gửi hàng loạt tin giống hệt */
  function dau(t, k) { var L = mau(t, k), n = 0, i, s = String(k.ma); for (i = 0; i < L.length; i++) if (L[i].nl || (L[i].u && L[i].u(k))) return i; var N = L.filter(function (x) { return !x.u && !x.p }); if (!N.length) N = L; for (i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) >>> 0; return L.indexOf(N[n % N.length]) }
  function noi() { var s = typeof D !== 'undefined' && D && ME && D.shops[ME.id_shop] || {}, t = String(s.ten_shop || ''); if (!t || String(s.ma_shop) === TT) return NOI; if (/^\s*VXN?\s/.test(t)) return 'Tiêm chủng Long Châu ' + t.split(',').pop().replace(/^\s*(X|P|TT)\.\s*/, '').trim(); return 'nhà thuốc Long Châu ' + t.replace(/^\s*[A-Z]{2,3}\s+[A-Z]{2,4}\s+/, '').replace(/,\s*(X|P|TT)\.\s*/g, ', ').trim() }
  function viet(m, k, x, t) {
    if (T[t] && T[t].lon && k.loai !== t) { var k0 = k; k = {}; for (var z in k0) k[z] = k0[z]; k.loai = t; if (t === 'GBAU') k.thang = 300 }
    var o = cau(pha()), q = k.nhom === 'C' || k.nhom === 'A' ? 'đang quan tâm' : 'từng quan tâm', v = k.vx || 'mũi tiêm'; o.X = x; o.XH = hoa(x); o.VX = v; o.VXH = hoa(v); o.QT = q; o.THEM = k.them; o.MUI = k.so > 1 ? 'các mũi này' : 'mũi này';
    o.BE = k.be ? ' Bé qua còn được chơi miễn phí ở khu vui chơi của trung tâm.' : ''; o.NHACVX = k.vx && k.nhom !== 'B' ? o.VXH + ' mình ' + q + ', mình sắp xếp kịp dịp này nhé.\n\n' : '';
    o.QUA = o.TU + ', hóa đơn từ 1,5 triệu đều có quà' + nhan(k) + '.'; o.CONQ = o.CON + nhan(k) + ' ạ.'; o.BACM = bacM(); o.NHAC3 = nhaC(); LON.forEach(function (n) { o['B_' + n] = bac(n) }); ['OTO', 'HUT', 'LOC'].forEach(function (m) { o['M_' + m] = moc(m) });
    var con2 = function (n, ma) { return mon(n).filter(function (x) { return x.ma !== ma }) }, A = con2('GBE', 'OTO'), C = con2('GBAU', 'HUT')[0], E = con2('GNHA', 'LOC')[0];
    o.P_GBE = A.length ? ' Gói ' + A.map(function (x) { return 'từ ' + tr(x.m) + ' có ' + x.ten }).join(', ') + '.' : ''; o.P_GBAU = C ? ' Từ ' + tr(C.m) + ' thì có ' + C.ten + '.' : ''; o.P_GNHA = E ? ' Từ ' + tr(E.m) + ' thì được ' + E.ten + '.' : '';
    o.VXNHA = k.vx && k.nhom !== 'B' ? o.VXH + ' mình ' + q + ' cũng tính vào đây ạ. ' : ''; o.AI = k.be ? 'của bé' : 'người tiêm'; o.TRA = 'bên em tra lịch sử tiêm chủng quốc gia'; o.HOIBE = o.XH + ' nhắn em họ tên, ngày sinh của bé, ' + o.TRA + ' rồi bác sĩ lên gói, báo chi phí và quà cho mình nhé ạ.';
    o.TT = 'Hình thức thanh toán đa dạng: cà thẻ, trả góp, thanh toán từng phần.'; o.TTG = 'Hình thức thanh toán đa dạng: cà thẻ, trả góp hoặc thanh toán từng phần, giá giữ nguyên suốt liệu trình.';
    var gb = ke('GBE', ' có '), gu = ke('GBAU', ' '); o.GOIQUA = gb ? ' Dịp khai trương, gói cho bé ' + gb + '.' : '';
    o.DSQUA = mon('GNHA').reverse().map(function (x) { return '\n🎁 Từ ' + tr(x.m) + ': ' + x.ten }).join('') + (gb ? '\n🎁 Gói cho bé: ' + ke('GBE', ' ') : '') + (gu ? '\n🎁 Mẹ bầu: ' + gu : '');
    return m.t.replace(/\{([A-Z0-9_]+)\}/g, function (a, b) { return o[b] != null ? o[b] : a })
  }
  /* cc = tình huống đang hẹn khách qua tiêm, app.js kèm câu nhắc căn cước; tin nói về bé thì câu ghi "đưa bé đi tiêm" */
  function laBe(t, m, k) { return t === 'GBE' || !!m.be || !!k.be && t !== 'GBAU' && t !== 'CHUNG' && !m.lon }
  function hen(S) { vao(S); return !!T[S.kt.t].cc }
  function be(S) { vao(S); var L = mau(S.kt.t, S.ktr); return laBe(S.kt.t, L[S.kt.v % L.length], S.ktr) }
  function chao(x, ten, nv, n, than, ky) { return 'Em chào ' + x + (ten ? ' ' + ten : '') + ' ạ 💙\nEm là ' + nv + ', ' + n + '.\n\n' + than + (ky ? '\n\n' + ky : '') }

  /* ---------- trong khung Soạn tin ---------- */
  function dangKy(S, o) { S.kt = null; S.ktr = o && han() && !tat() ? ho(o) : null; if (S.ktr && !S.ktr.vx && S.ktr.dai) S.ktr = null }
  function vao(S) { if (!S.kt) { var t = goiY(S.ktr); S.kt = { t: t, v: dau(t, S.ktr) } } }
  function tin(S, cx, ky) {
    vao(S); var t = S.kt.t, k = S.ktr, L = mau(t, k), m = L[S.kt.v % L.length], x = S.xh || (T[t].chi ? 'chị' : cx.XUNG_HO), th = viet(m, k, x, t); if (T[t].hoi) return th;
    var goc = String(S.coc ? S.coc.link.ho_ten : S.kc ? S.kc.ten : ''); return chao(x, /^Khách …/.test(goc) || !goc ? '' : cx.TEN_NGUOI_LH, cx.TEN_NV, noi(), th, ky)
  }
  function tab(S) { return '<button role="tab" aria-selected="' + (S.mode === 'KTR') + '" class="ktt' + (S.mode === 'KTR' ? ' on' : '') + '" data-mode="KTR">' + ic('gift') + 'Khai trương</button>' }
  function nhac(k, t) {
    var L = DKQ[t] ? [DKQ[t]] : [], h = k.con != null ? cong(k.con) : '', n = nay(), o = k.gem ? 'Bluegem' : k.tt.replace(/^\s*VXN?\s+[A-Z]{2,4}\s+/, '').replace(/^.*KĐT\s+/, '').replace(/,\s*(X|P)\.\s*.*$/, '').trim(), tu = n < MO ? MO : n;
    if (k.dai) L.push('Khách có cọc mũi dại: không chờ khai trương, hỏi ngay đã tiêm chưa và hẹn chỗ tiêm gần nhất.');
    if (k.nhom === 'C' || k.nhom === 'A') {
      if (!h) L.push('Khách đồng ý thì xem lại cọc trước khi hẹn ngày.');
      else if (k.gem) L.push(h < MO ? 'Cọc hết ' + dm(h) + ', trước khai trương. Khách đồng ý thì lên lại cọc cho kịp.' : h <= tu ? 'Cọc Bluegem hết hôm ' + dm(h) + ': hẹn khách tới ngay.' : h < DEN ? 'Cọc Bluegem còn tới ' + dm(h) + ': hẹn tiêm từ ' + dm(tu) + ' đến ' + dm(h) + '.' : 'Cọc Bluegem còn tới ' + dm(h) + ': hẹn trong tuần khai trương để khách có quà.');
      else L.push('Cọc ở ' + o + ', còn tới ' + dm(h) + '. ' + (h < MO ? 'Khách tiêm sớm được thì hẹn ở đó, đợi khai trương thì lên lại cọc ở Thanh Trì.' : 'Khách muốn tiêm ở Thanh Trì thì lên lại cọc ở Thanh Trì.'));
    } else L.push(k.nhom === 'B' ? 'Khách đã mua: hỏi thăm, xin họ tên, ngày sinh để tra lịch sử tiêm trước.' : 'Cọc cũ đã hết. Khách đồng ý thì lên lại cọc ở Thanh Trì.');
    return L
  }
  function nutT(t, S) { var g = goiY(S.ktr) === t, on = S.kt.t === t; return '<button type="button" class="ktc' + (on ? ' on' : '') + (g ? ' goi' : '') + '" data-kt="' + t + '" aria-pressed="' + on + '">' + icon(T[t].i) + '<span>' + T[t].n + '</span>' + (g ? '<em>Gợi ý</em>' : '') + '</button>' }
  function khoi(S) {
    vao(S); var t = S.kt.t, L = mau(t, S.ktr), ds = function (A) { return A.map(function (x) { return nutT(x, S) }).join('') };
    return '<section class="ktk"><div class="ktn">' + nhac(S.ktr, t).map(function (x) { return '<div>' + esc(x) + '</div>' }).join('') + '</div><div class="mh">Mời chung, tóm gọn CTKM</div><div class="ktg">' + T.CHUNG.m.map(function (m, i) { var on = t === 'CHUNG' && S.kt.v % L.length === i; return '<button type="button" class="ktc ktch' + (on ? ' on' : '') + '" data-kt="CHUNG" data-ktm="' + i + '" aria-pressed="' + on + '">' + icon(m.i) + '<span>' + m.g + '</span>' + (!i && goiY(S.ktr) === 'CHUNG' ? '<em>Gợi ý</em>' : '') + '</button>' }).join('') + '</div><div class="mh mh2">Quà lớn theo gói</div><div class="ktL">' + LON.map(function (x) { var on = x === t, q = mon(x)[0]; return '<button type="button" class="ktl' + (on ? ' on' : '') + '" data-kt="' + x + '" aria-pressed="' + on + '">' + icon(T[x].i) + '<b>' + T[x].n + '</b><small>' + (q ? q.ngan : T[x].pd) + '</small>' + (S.ktr.loai === x ? '<em>Hợp</em>' : '') + '</button>' }).join('') + '</div>' +
      (T[t].lon && L.length > 1 ? '<div class="ktV">' + L.map(function (m, i) { var on = S.kt.v % L.length === i; return '<button type="button" class="ktv' + (on ? ' on' : '') + '" data-ktv="' + i + '" aria-pressed="' + on + '">' + m.g + '</button>' }).join('') + '</div>' : '') +
      '<div class="mh mh2">Chọn tình huống</div><div class="ktg">' + ds(MOI) + '</div><div class="mh mh2">Khách nhắn lại, hỏi</div><div class="ktg g3">' + ds(HOI) + '</div>' +
      '<details class="ktd2"><summary>Điều không được hứa với khách</summary>' + NHO.map(function (x) { return '<div>' + esc(x) + '</div>' }).join('') + '</details></section>'
  }
  function doi(S) { var n = mau(S.kt.t, S.ktr).length; return n > 1 ? '<button type="button" class="mlink ktd" data-ktd>Đổi câu ' + (S.kt.v % n + 1) + '/' + n + '</button>' : '' }
  function anh(S, ve) { return '<section><div class="mh">Tờ rơi gửi kèm</div><div class="imgrow">' + ANH.map(ve).join('') + '</div></section>' }
  function gan(host, S, guard, regen) {
    [].slice.call(host.querySelectorAll('[data-kt]')).forEach(function (b) { b.onclick = function () { var t = b.dataset.kt, i = b.dataset.ktm; if (S.kt.t === t && (i == null || S.kt.v % mau(t, S.ktr).length === +i) || !guard()) return; S.kt = { t: t, v: i == null ? dau(t, S.ktr) : +i }; regen() } });
    [].slice.call(host.querySelectorAll('[data-ktv]')).forEach(function (b) { b.onclick = function () { if (S.kt.v % mau(S.kt.t, S.ktr).length === +b.dataset.ktv || !guard()) return; S.kt.v = +b.dataset.ktv; regen() } });
    var d = host.querySelector('[data-ktd]'); if (d) d.onclick = function () { if (!guard()) return; S.kt.v = (S.kt.v + 1) % mau(S.kt.t, S.ktr).length; regen() }
  }
  function roi(S) { ANH.forEach(function (f) { delete S.img[f.id] }) }

  /* ---------- nút màu trong hồ sơ khách ở Xử lý cọc của tôi ---------- */
  function nut(o) { var k = ho(o); if (!k.vx && k.dai) return ''; return '<button type="button" class="btn" data-ktmo style="width:100%;margin-top:8px;min-height:48px;border:0;color:#fff;background:linear-gradient(100deg,#B30F63,#D9277F);justify-content:center;gap:8px;font-size:14px;white-space:nowrap"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + (typeof IC !== 'undefined' && IC.gift || '') + '</svg>Khai trương: ' + { COC: 'mời tiêm', LAI: 'mời quay lại', CU: 'khách đã mua', CHUNG: 'mời chung' }[goiY(k)] + '</button>' }

  /* ---------- ASM: xem mẫu, sửa mốc quà, tắt hoặc bật lại cho mọi người (dòng KTR-... trong bảng mẫu tin, không cần SQL mới) ---------- */
  function the() {
    if (!han()) return ''; var t = tat(), het = mon().filter(function (x) { return !x.con }).map(function (x) { return x.ngan.toLowerCase() });
    return '<div class="card ktA"><span class="ktA0">' + ic('gift') + '</span><div class="ktA1"><b>Mẫu khai trương Thanh Trì</b><small>' + (t ? 'Đang tắt, nhân viên không thấy.' : '7 nhà thuốc vệ tinh và trung tâm thấy ô màu hồng khi soạn tin cọc. Tự ẩn sau ' + dm(DEN) + '.' + (het.length ? ' Đã hết quà: ' + het.join(', ') + '.' : '')) + '</small></div><div class="ktA2"><button class="btn b3" data-ktx>Xem mẫu</button><button class="btn b3" data-ktg>Quà lớn</button><button class="btn b3" data-ktb="' + (t ? 1 : 0) + '" aria-label="' + (t ? 'Bật lại' : 'Tắt') + ' mẫu khai trương cho mọi người">' + (t ? 'Bật lại' : 'Tắt') + '</button></div></div>'
  }
  function hop1(ten, than) { var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card ktS"><div class="ktH">' + VXBD.lui('data-ktq') + '<b>' + ten + '</b></div>' + than + '</div>'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d || e.target.closest('[data-ktq]')) d.remove() }; return d }
  function viDu(t, m) {
    var o = { ma: 'x', vx: [t === 'GBE' ? 'HEXAXIM' : t === 'GBAU' ? 'ABRYSVO' : 'GARDASIL 9 0.5ML'], them: 'Cúm', con: 20 }, N = t === 'CU' ? ['B'] : t === 'LAI' ? ['D1', 'D2'] : ['C', 'A', 'B'], i, j, k;
    for (i = 0; i < N.length; i++) for (j = 0; j < 4; j++) { o.nhom = N[i]; o.tt = j % 2 ? 'VX HNI KĐT Bắc Linh Đàm' : 'VX HNI BlueGem'; o.lan = j > 1 ? 1 : 0; k = ho(o); if (!m.h || m.h(k)) return k }
    return null
  }
  function xem() {
    function mot(t) {
      var L = T[t].m.map(function (m) { return [m, viDu(t, m)] }).filter(function (x) { return x[1] }), x = T[t].chi || T[t].hoi ? 'chị' : 'anh/chị';
      return '<details class="ktx' + (T[t].lon ? ' lon' : T[t].gon ? ' gon' : '') + '"><summary>' + icon(T[t].i) + '<b>' + T[t].n + '</b><span>' + L.length + ' câu</span></summary>' + L.map(function (y, i) { var v = viet(y[0], y[1], x, t); if (T[t].cc) v = MSG.ccThem(v, MSG.ccMau(laBe(t, y[0], y[1]) ? 'bé' : '', i)); return '<div class="ktm"><em>' + esc(y[0].g) + '</em>' + esc(T[t].hoi ? v : chao(x, 'Lan', 'Thư', 'nhà thuốc Long Châu Đường Cái, Thanh Trì', v)).replace(/\n/g, '<br>') + '</div>' }).join('') + '</details>'
    }
    hop1('Mẫu khai trương Thanh Trì', '<div class="meta">Ví dụ với khách tên Lan. Câu chữ tự đổi khi tới ngày khai trương và ngày cuối.</div>' + ['CHUNG'].concat(LON, MOI, HOI).map(mot).join('') + '<div class="imgrow" style="margin-top:10px">' + ANH.map(function (f) { return '<a class="ithumb" href="' + f.url + '" target="_blank" rel="noopener"><img src="' + f.anh_nho + '" alt="" width="88" height="64"><span>' + f.ten + '</span></a>' }).join('') + '</div>')
  }
  function suaQua() {
    var L = mon(), d = hop1('Quà lớn khai trương', '<div class="meta">Hết món nào thì tắt món đó, tin nhắn tự bỏ dòng ấy. Nhân viên đang mở app thấy đổi sau tối đa 10 phút.</div>' + LON.map(function (n) {
      return '<div class="ktQn">' + T[n].n + '</div>' + L.filter(function (x) { return x.n === n }).map(function (x) { return '<div class="ktQ"><span class="tg"><input type="checkbox" data-mon="' + x.ma + '" aria-label="Còn ' + esc(x.ngan) + '"' + (x.con ? ' checked' : '') + '><i></i></span><b>' + esc(x.ngan) + '</b><label>từ <input type="number" min="1" max="99" step="0.5" inputmode="decimal" value="' + x.m + '" data-moc="' + x.ma + '"> triệu</label></div>' }).join('') }).join('') + '<button class="btn b1" data-ktluu style="width:100%;margin-top:14px">Lưu</button>');
    d.querySelector('[data-ktluu]').onclick = function () {
      var b = this, sai = 0, nd = L.map(function (x) { var m = parseFloat(d.querySelector('[data-moc="' + x.ma + '"]').value); if (!(m > 0 && m < 100)) sai = 1; return x.ma + ':' + m + ':' + (d.querySelector('[data-mon="' + x.ma + '"]').checked ? 1 : 0) }).join(' '), r = dongQua();
      if (sai) { toast('Mốc hóa đơn phải từ 1 tới 99 triệu.', 0, 1); return } b.disabled = true;
      rpc('u_asm_tpl_save', { p_ma: r ? r.ma : '', p_nhom: 'CHUNG', p_buoc: '', p_tieu_de: 'KTR-QUA · Quà lớn khai trương Thanh Trì', p_noi_dung: nd, p_trang_thai: 'DANG_DUNG', p_req: rid() }).then(function () { toast('Đã lưu quà lớn.'); d.remove(); return load(true).then(render) }, function (e) { b.disabled = false; toast((e && e.message) || 'Chưa lưu được, thử lại.', 0, 1) })
    }
  }
  function batTat(bat) {
    var ghi = function () {
      var L = co(), c = L[L.length - 1], xong = function () { toast(bat ? 'Đã bật lại mẫu khai trương.' : 'Đã tắt mẫu khai trương cho mọi người.'); return load(true).then(render) };
      var p = bat ? Promise.all(L.filter(function (x) { return x.trang_thai === 'DANG_DUNG' }).map(function (x) { return rpc('u_asm_tpl_state', { p_ma: x.ma, p_trang_thai: 'NGUNG_DUNG', p_req: rid() }) }))
        : c ? rpc('u_asm_tpl_state', { p_ma: c.ma, p_trang_thai: 'DANG_DUNG', p_req: rid() }) : rpc('u_asm_tpl_save', { p_ma: '', p_nhom: 'CHUNG', p_buoc: '', p_tieu_de: KHOA + ' · Tắt mẫu khai trương Thanh Trì', p_noi_dung: 'Dòng này đang dùng thì mẫu khai trương bị tắt.', p_trang_thai: 'DANG_DUNG', p_req: rid() });
      p.then(xong, function (e) { toast((e && e.message) || 'Chưa lưu được, thử lại.', 0, 1) })
    };
    if (bat) ghi(); else hoi('Tắt mẫu khai trương?\nNhân viên không còn thấy ô Khai trương. Anh bật lại được bất cứ lúc nào trước ngày ' + dm(DEN) + '.', { ok: 'Tắt', huy: 'Để sau' }).then(function (y) { if (y) ghi() })
  }
  document.addEventListener('click', function (e) { var t = e.target, a = t && t.closest && t.closest('[data-ktx],[data-ktg],[data-ktb]'); if (!a) return; if (a.hasAttribute('data-ktx')) xem(); else if (a.hasAttribute('data-ktg')) suaQua(); else batTat(a.dataset.ktb === '1') });

  var st = document.createElement('style'); st.textContent = '.ktk,.ktt,.ktA,.ktS{--kt:#B30F63;--ktn:rgba(217,39,127,.1);--ktv:rgba(217,39,127,.34)}@media(prefers-color-scheme:dark){.ktk,.ktt,.ktA,.ktS{--kt:#FF9CCB;--ktn:rgba(236,90,158,.18);--ktv:rgba(236,90,158,.45)}}' +
    '.mseg.m3{grid-template-columns:1fr 1fr 1.08fr}.mseg .ktt{color:var(--kt);background:var(--ktn);box-shadow:inset 0 0 0 1.5px var(--ktv)}.mseg .ktt.on{color:#fff;background:linear-gradient(100deg,#B30F63,#D9277F);box-shadow:0 4px 12px rgba(179,15,99,.32)}@media(max-width:479px){.mseg.m3 button{font-size:13px;gap:4px;padding:0 2px;white-space:nowrap}.mseg.m3 button:not(.ktt) svg{display:none}.mseg.m3 .ktt svg{width:16px;height:16px}}' +
    '.ktg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ktg.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.ktc{position:relative;display:flex;align-items:center;gap:8px;min-height:46px;padding:6px 10px;border:1.5px solid var(--ktv);border-radius:14px;background:var(--ktn);color:var(--kt);font-weight:700;font-size:14px;text-align:left;min-width:0}.ktc span{min-width:0;line-height:1.2}.ktc svg{flex:none;width:19px;height:19px}.ktc.on{color:#fff;border-color:transparent;background:linear-gradient(100deg,#B30F63,#D9277F)}.ktc em{margin-left:auto;font-style:normal;font-size:11px;font-weight:700;padding:2px 7px;border-radius:99px;background:#fff;color:#B30F63}.ktc.ktch{border-color:rgba(6,122,132,.42);background:rgba(6,122,132,.1);color:var(--teal-d)}.ktc.ktch.on{border-color:transparent;background:linear-gradient(100deg,#055C65,#067A84);color:#fff}.ktch em{color:#055C65}.ktx.gon summary{color:var(--teal-d)}@media(prefers-color-scheme:dark){.ktc.ktch{border-color:rgba(127,214,220,.42);background:rgba(127,214,220,.14)}}.g3 .ktc{padding:6px 8px;gap:6px;font-size:13px;justify-content:center}.g3 .ktc svg{width:17px;height:17px}' +
    '.ktL{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ktl{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:92px;padding:10px 6px 8px;border:1.5px solid rgba(214,140,0,.5);border-radius:16px;background:linear-gradient(165deg,#FFF6DD,#FFE29B);color:#5F3700;text-align:center;min-width:0}.ktl svg{width:28px;height:28px;color:#B5650A}.ktl b{font-size:14.5px;line-height:1.2}.ktl small{font-size:12px;line-height:1.25;font-weight:600}.ktl em{position:absolute;top:-8px;right:6px;font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#B30F63;color:#fff}.ktl.on{background:linear-gradient(165deg,#FFD869,#FFB02E);color:#3D2300;border-color:#B30F63;box-shadow:0 0 0 1.5px #B30F63,0 6px 16px rgba(214,140,0,.32)}.ktl.on svg{color:#8A1650}.ktV{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.ktv{min-height:40px;padding:0 13px;border-radius:99px;border:1.5px solid rgba(214,140,0,.5);background:var(--card);color:var(--ktg);font-weight:650;font-size:13.5px}.ktv.on{background:#5F3700;border-color:#5F3700;color:#FFE9B8}.ktk{--ktg:#7A4700}@media(prefers-color-scheme:dark){.ktk{--ktg:#FFD37A}.ktl{background:linear-gradient(165deg,rgba(255,190,70,.24),rgba(255,170,40,.12));color:#FFE2A6;border-color:rgba(255,190,70,.42)}.ktl svg{color:#FFC65C}.ktv.on{background:#FFC65C;border-color:#FFC65C;color:#3D2300}}' +
    '.ktQn{font-weight:700;margin:12px 0 2px;color:var(--kt)}.ktQ{display:flex;align-items:center;gap:12px;min-height:52px;border-top:1px solid var(--line)}.ktQ b{flex:1;min-width:0;font-weight:600}.ktQ label{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:14px}.ktQ input[type=number]{width:62px;height:42px;text-align:center;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:inherit;font:inherit;font-weight:700}.ktx.lon summary{color:#A35A00}@media(prefers-color-scheme:dark){.ktx.lon summary{color:#FFC65C}}' +
    '.ktn{border-left:4px solid #F2B02A;background:var(--card);border-radius:4px 14px 14px 4px;padding:8px 12px;font-size:14px;line-height:1.4;display:grid;gap:4px}.ktd2{font-size:14px;line-height:1.45}.ktd2>div{margin-bottom:4px;color:var(--muted)}.ktd2 summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center;color:var(--teal-d)}.mlink.ktd{color:var(--kt,#B30F63)}@media(prefers-color-scheme:dark){.mlink.ktd{color:#FF9CCB}}' +
    '.ktA{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px;margin-bottom:12px;border:1.5px solid var(--ktv);background:linear-gradient(var(--ktn),var(--ktn)),var(--card)}.ktA0{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#B30F63,#D9277F)}.ktA0 svg{width:22px;height:22px}.ktA1{flex:1 1 0;min-width:0}.ktA1 b{display:block;font-size:16px}.ktA1 small{display:block;color:var(--muted);line-height:1.4}.ktA2{display:flex;gap:8px;flex-wrap:wrap}@media(max-width:640px){.ktA2{flex:1 1 100%}.ktA2 .btn{flex:1 1 auto;padding:0 10px;font-size:14px;white-space:nowrap}}' +
    '.ktS{width:100%;max-width:640px;border-radius:22px 22px 0 0;padding:16px;max-height:92vh;max-height:92dvh;overflow:auto;overscroll-behavior:contain}.ktH{display:flex;align-items:center;gap:10px;margin-bottom:8px}.ktx{border-top:1px solid var(--line)}.ktx summary{display:flex;align-items:center;gap:10px;min-height:48px;cursor:pointer;color:var(--kt);list-style:none}.ktx summary::-webkit-details-marker{display:none}.ktx summary span{margin-left:auto;color:var(--muted);font-size:13px}.ktx summary svg{width:20px;height:20px}.ktm{background:var(--bg);border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:14px;line-height:1.5}.ktm em{display:block;font-style:normal;font-weight:700;font-size:12px;color:var(--kt);margin-bottom:4px}';
  document.head.appendChild(st);

  window.VXKT = { hop: hop, dangKy: dangKy, tin: tin, be: be, hen: hen, tab: tab, khoi: khoi, doi: doi, anh: anh, ANH: ANH, gan: gan, roi: roi, nut: nut, the: the, noi: { DIA_CHI: DC, HOTLINE: HL, TEN_CO_SO: NOI }, loc: function (L) { return L.filter(function (x) { return String(x.tieu_de || '').indexOf('KTR-') !== 0 }) }, _t: { T: T, laBe: laBe, mon: mon, bacM: bacM, nhaC: nhaC, bac: bac, nhan: nhan, ho: ho, cau: cau, pha: pha, viet: viet, mau: mau, goiY: goiY, nhac: nhac, benh: benh, noi: noi } }
})();
