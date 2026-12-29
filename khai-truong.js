/* 29/12 (anh Hải): mẫu tin mời khai trương Tiêm chủng Long Châu Thanh Trì, cho khách cọc của 7 nhà thuốc vệ tinh và trung tâm; tối 29/12 thêm khách Data TCQG và Khách cũ.
   Dùng ngắn hạn: tự ẩn sau ngày DEN, ASM tắt sớm được ở Thư viện. Gỡ hẳn: bỏ thẻ script khai-truong.js trong index.html, xoá tệp này và thư mục km/ (app.js, coc/ tự về như cũ).
   Không nhắc hạn cọc, tiền cọc với khách (quy ước 05/12); không hứa chắc suất miễn phí hay món quà lớn vì số lượng ít. */
(function () {
  'use strict';
  var MO = '2027-01-09', DEN = '2027-01-15', KHOA = 'KTR-TAT', TT = '58279', SHOP = ['82325', '81843', '82243', '80890', '82311', '81950', '81322', TT];
  var NOI = 'Tiêm chủng Long Châu Thanh Trì', DC = 'Tầng 1, Bluegem Tower, đường Nguyễn Bồ, Tứ Hiệp, Thanh Trì', HL = '0775 040 657';
  var ANH = [{ id: 'kt1', ten: 'Tờ rơi khai trương', tep: 'to-roi-khai-truong-1', url: 'km/kt1.jpg', anh_nho: 'km/kt1n.jpg', mime: 'image/jpeg' }, { id: 'kt2', ten: 'Mặt sau: gói, vui chơi', tep: 'to-roi-khai-truong-2', url: 'km/kt2.jpg', anh_nho: 'km/kt2n.jpg', mime: 'image/jpeg' }];
  var NHO = ['Suất miễn phí có hạn: mỗi ngày 5 khách cúm, 10 mẹ bầu uốn ván, ai đến trước được trước.', 'Quà lớn có ít: khách chốt thì gọi trung tâm hỏi còn quà rồi mới hẹn.', 'Khách hỏi có tiêm được không: để bác sĩ trung tâm trả lời.'];
  /* quà lớn theo ảnh CTKM anh Hải chốt tối 29/12: [mã, nhóm, mốc triệu, tên trong tin, tên trên ô, 1 = tắt sẵn]. Nhiệt kế có trong bảng Excel nhưng không có trong ảnh nên tắt sẵn.
     ASM sửa mốc, bật tắt từng món ở Thư viện, lưu ở dòng KTR-QUA. Tin không ghi quà có hạn; chỉ suất cúm, uốn ván miễn phí nhấn số lượng có hạn */
  var MON = [['OTO', 'GBE', 20, 'xe ô tô điện cho bé', 'Ô tô điện'], ['CHOI', 'GBE', 15, 'xe chòi chân cho bé', 'Xe chòi chân'], ['NHIET', 'GBE', 10, 'nhiệt kế hồng ngoại', 'Nhiệt kế hồng ngoại', 1], ['HUT', 'GBAU', 20, 'máy hút sữa điện đôi', 'Máy hút sữa'], ['HAM', 'GBAU', 10, 'máy hâm và tiệt trùng bình sữa', 'Máy hâm, tiệt trùng'], ['LOC', 'GNHA', 20, 'quạt lọc không khí', 'Quạt lọc khí'], ['CHON', 'GNHA', 10, 'chọn một món, chảo chống dính, nước yến, Omega 3 hoặc bộ tẩy trang', 'Chọn 1: chảo, nước yến, Omega 3, tẩy trang']];
  var DKQ = { GBE: 'Ô tô điện, xe chòi chân có rất ít: khách chốt gói thì gọi trung tâm hỏi còn quà rồi mới hẹn. Gói bé không cộng ưu đãi khác.', GBAU: 'Số điện thoại trên hóa đơn phải là số của mẹ bầu, có khai tuần thai. Quà có ít, hỏi trung tâm trước. Không cộng ưu đãi khác.', GNHA: 'Quạt lọc có rất ít. Hỏi trung tâm cách tính hóa đơn chung rồi mới hứa khách.', SAP: 'Dùng khi đã tính gói cho khách. Chỉ thêm mũi bác sĩ thấy cần.' };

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
    var L = MON.map(function (x) { var s = o[x[0]]; return { ma: x[0], n: x[1], m: s && s[0] > 0 ? s[0] : x[2], ten: x[3], ngan: x[4], con: s ? s[1] : !x[5] } });
    return n ? L.filter(function (x) { return x.n === n && x.con }).sort(function (a, b) { return b.m - a.m }) : L
  }
  function con(ma) { return mon().some(function (x) { return x.ma === ma && x.con }) }
  function tr(m) { return String(m).replace('.', ',') + ' triệu' }
  function moc(ma) { return tr(mon().filter(function (x) { return x.ma === ma })[0].m) }
  function bac(n) { var L = mon(n).map(function (x) { return '🎁 ' + (n === 'GBE' ? 'Gói từ ' : 'Từ ') + tr(x.m) + ': ' + x.ten }); if (n === 'GNHA') L.push('🎁 Từ 1,5 triệu: chọn một món quà khai trương'); return L.join('\n') }
  function ke(n, noi) { return mon(n).reverse().map(function (x) { return 'từ ' + tr(x.m) + noi + (K3[x.ma] || x.ten) }).join(', ') }
  /* câu quà lớn hợp với khách, gắn ngay sau câu "hóa đơn từ 1,5 triệu đều có quà" */
  function nhan(k) {
    var L = ke(k.loai, ' tặng ');
    if (k.loai === 'GBE' && L) return '. Gói cho bé ' + L;
    if (k.loai === 'GBAU' && k.thang != null && L) return '. Mẹ bầu có quà riêng, ' + L;
    return con('LOC') ? ', cao nhất là quạt lọc không khí cho hóa đơn từ ' + moc('LOC') : ', tùy theo giá trị hóa đơn'
  }
  /* hai mẫu mời chung tóm gọn cả bảng CTKM: bacM() xếp theo mốc hóa đơn, nhaC() xếp theo nhà có bé, mẹ bầu, cả nhà. Mốc cao trước, món ASM tắt thì tự bỏ */
  var K3 = { OTO: 'xe ô tô điện', CHOI: 'xe chòi chân', NHIET: 'nhiệt kế', HUT: 'máy hút sữa điện đôi', HAM: 'máy hâm và tiệt trùng bình sữa', LOC: 'quạt lọc không khí' }, K10 = ['chảo chống dính', 'nước yến', 'Omega 3'];
  function hoac(L) { return (L.length > 1 ? L.slice(0, -1).join(', ') + ' hoặc ' : '') + L[L.length - 1] }
  function gom(L) { var o = []; L.sort(function (a, b) { return b.m - a.m }).forEach(function (x) { if (!o.length || o[o.length - 1].m !== x.m) o.push({ m: x.m, L: [] }); o[o.length - 1].L = o[o.length - 1].L.concat(x.t) }); return o }
  function bacM() {
    var L = []; [['GBE', ' (gói cho bé)'], ['GBAU', ' (mẹ bầu)']].forEach(function (n) { mon(n[0]).forEach(function (x) { L.push({ m: x.m, t: K3[x.ma] + n[1] }) }) });
    mon('GNHA').forEach(function (x) { L.push({ m: x.m, t: K3[x.ma] || K10 }) }); L.push({ m: 3.5, t: ['dầu gội xả', 'thau rổ', 'balo cho bé'] }, { m: 1.5, t: ['sữa rửa mặt', 'hộp trữ đông'] });
    return gom(L).map(function (g) { return '🎁 Từ ' + tr(g.m) + ': ' + hoac(g.L) }).join('\n')
  }
  function nhaC() {
    return [['GBE', '👶 Gói cho bé'], ['GBAU', '🤰 Mẹ bầu'], ['GNHA', '🏠 Cả nhà']].map(function (n) {
      var L = mon(n[0]), S = L.filter(function (x) { return K3[x.ma] }), t = gom((S.length ? S : L).map(function (x) { return { m: x.m, t: K3[x.ma] || K10 } })).map(function (g) { return 'từ ' + tr(g.m) + ' tặng ' + hoac(g.L) }).join(', ');
      if (n[0] === 'GNHA') t = t ? t + ', từ 1,5 triệu đã có quà' : 'từ 1,5 triệu đều có quà'; return t && n[1] + ': ' + t
    }).filter(Boolean).join('\n')
  }
  function tat() { return co().some(function (x) { return x.trang_thai === 'DANG_DUNG' }) }
  function han() { return nay() <= DEN }
  function hop(ma) { return han() && SHOP.indexOf(String(ma)) >= 0 && !tat() }
  function pha() { var n = nay(); return n < '2027-01-08' ? 'truoc' : n < MO ? 'mai' : n === MO ? 'nay' : n < DEN ? 'trong' : 'cuoi' }

  /* câu đổi theo ngày: trước khai trương, đúng ngày, trong tuần, ngày cuối */
  function cau(p, ben) {
    var o = ' tại Bluegem Tower, đối diện Cầu Tứ Hiệp', N = ben ? 'trung tâm bên em' : NOI, tr2 = p === 'truoc' || p === 'mai', cu = p === 'cuoi', mo = p === 'truoc' ? 'Thứ Bảy 09/01 tới, ' + N + ' khai trương' + o : p === 'mai' ? 'Ngày mai 09/01, ' + N + ' khai trương' + o : p === 'nay' ? 'Hôm nay ' + N + ' khai trương' + o : hoa(N) + ' vừa khai trương' + o;
    var tu = tr2 ? 'Từ 09/01 đến 15/01' : cu ? 'Hôm nay là ngày cuối của tuần khai trương' : 'Từ nay đến hết 15/01';
    return {
      MOIC: 'Em mời nhà mình ghé ' + (cu ? NOI + ', hôm nay là ngày cuối của tuần khai trương' : 'tuần khai trương ' + NOI + ', ' + (p === 'truoc' ? 'từ 09/01 đến 15/01' : p === 'mai' ? 'từ ngày mai 09/01 đến 15/01' : p === 'nay' ? 'từ hôm nay đến 15/01' : 'còn đến hết 15/01')) + ' ạ', MPH: '💉 Miễn phí vắc xin lao\n⏰ Miễn phí cúm, uốn ván mẹ bầu, số lượng có hạn: ' + (cu ? 'hôm nay' : 'mỗi ngày') + ' chỉ 5 suất cúm, 10 suất uốn ván',
      MO: mo, MOT: !ben && (p === 'trong' || cu) ? mo : mo.charAt(0).toLowerCase() + mo.slice(1), TU: tu, TUT: cu ? 'hôm nay là ngày cuối,' : tu.charAt(0).toLowerCase() + tu.slice(1) + ',', NGAY: cu ? tu + ',' : tu + ', mỗi ngày',
      HAN: tr2 ? 'Quà tặng từ 09/01 đến 15/01 ạ.' : cu ? 'Hôm nay là ngày cuối tặng quà ạ.' : 'Quà tặng đến hết 15/01 ạ.', HOI: cu ? 'tiện giờ nào hôm nay' : 'tiện ngày nào trong tuần khai trương', HOI2: cu ? 'tiện giờ nào hôm nay' : 'tiện ngày nào', TIEN: cu ? 'giờ tiện hôm nay' : 'ngày tiện', TOI: tr2 ? 'tới đây' : 'giờ',
      CON: (cu ? 'Hôm nay là ngày cuối của tuần khai trương ở ' + NOI : tr2 ? 'Tuần khai trương ở ' + NOI + ' từ 09/01 đến 15/01' : 'Tuần khai trương ở ' + NOI + ' còn đến hết 15/01') + ', hóa đơn từ 1,5 triệu đều có quà',
      KHI: p === 'truoc' ? 'Trung tâm khai trương 7 giờ sáng Thứ Bảy 09/01.' : p === 'mai' ? 'Trung tâm khai trương 7 giờ sáng mai, Thứ Bảy 09/01.' : p === 'nay' ? 'Hôm nay trung tâm khai trương, mình qua được luôn ạ.' : 'Trung tâm mở cửa rồi, tuần khai trương đến hết 15/01.'
    }
  }

  /* k = hồ sơ khách: nhom C đang cọc, A đã mua còn cọc, D1 mới hết cọc, D2 hết lâu, B đã mua hết cọc; gem = cọc ở Bluegem; lan = đã xử lý mấy lần.
     nhom T = Data TCQG, viec = kết quả lần gọi gần nhất; nhom K = Khách cũ, viec = nhac, nam, moi, goi, mua, sau, cu; henN = ngày hẹn hoặc ngày tới lịch; lan của T, K = số tin đã nhắn */
  var dc = function (k) { return k.nhom === 'C' }, da = function (k) { return k.nhom === 'A' }, dm1 = function (k) { return k.nhom === 'D1' }, dl = function (k) { return k.nhom === 'D2' }, ql = function (k) { return k.lan > 0 }, bang = function (n) { return function (k) { return k.nhom === n } }, dt = bang('T'), dk = bang('K'), den = function (k) { return !!(k.loi && k.loi().DEN) }, qua = function (k) { return !!k.henN && k.henN < nay() }, som = function (k) { return !!k.henN && k.henN >= nay() && k.henN < MO }, viec = function (n) { return function (k) { return k.viec === n } }, moiN = function (k) { return !qua(k) && !som(k) }, lao = function (k) { return /lao|bcg/i.test(k.loi && k.loi().VH || '') };
  var CUOI = '\n\n{XH} {HOI}, ', QB = '{QUA}{BE}', QC = '\n\n{QUA}{CHOI}\n\n', TRAB = '{XH} {XN} họ tên, ngày sinh {CUA} nhé, {TRA} xem {TB} tới mũi nào rồi báo mình ạ.';
  var T = {
    /* anh Hải 29/12: hai mẫu chung tóm gọn cả CTKM, cho lúc nhân viên chưa rõ khách cần gì */
    CHUNG: { gon: 1, n: 'Mời chung', i: 'loa', m: [
      { g: 'Theo mốc quà', i: 'gift', t: '{MOIC}. Quà theo hóa đơn:\n\n{BACM}\n{MPH}\n💳 Cà thẻ, trả góp, thanh toán từng phần\n\n{XH} quan tâm mũi nào cứ nhắn em, em báo giá và quà đi kèm ạ.' },
      { g: 'Theo từng nhà', i: 'nha', p: 1, t: '{MOIC}. Nhà nào cũng có quà theo hóa đơn:\n\n{NHAC3}\n{MPH}\n🎈 Khu vui chơi, chụp hình miễn phí\n💳 Cà thẻ, trả góp, thanh toán từng phần\n\n{XH} cần tư vấn cho bé, mẹ bầu hay cả nhà thì nhắn em, em xem gói hợp rồi báo giá ạ.' }] },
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
    /* Data TCQG: bé có tên, ngày sinh trong hệ thống quốc gia nhưng chưa là khách của Long Châu */
    TLAM: { n: 'Làm quen', i: 'mat', m: [
      { g: 'Lao miễn phí', h: function (k) { return k.thang != null && k.thang < 12 }, t: 'Em nhắn báo nhà mình tin vui cho {TB} ạ. {MO}. Dịp này vắc xin lao được miễn phí, {TB} chưa tiêm thì mình đưa qua, bác sĩ khám rồi tiêm cho bé ạ.\n\n{QUA}\n\n' + TRAB },
      { g: 'Giới thiệu trung tâm', h: function (k) { return k.be }, t: 'Em nhắn làm quen với nhà mình ạ. {MO}. {TBH} qua có bác sĩ khám trước khi tiêm,{VUI} cả nhà chụp hình được nhận ảnh.\n\n{QUA}\n\n' + TRAB },
      { g: 'Giới thiệu trung tâm', h: function (k) { return !k.be }, t: 'Em nhắn làm quen với nhà mình ạ. {MO}. Cả nhà đi cùng một đợt cũng được, bác sĩ khám và tư vấn từng người trước khi tiêm.\n\n{QUA}\n\n' + TRAB }] },
    TVX: { n: 'Đến tuổi tiêm', i: 'kim', m: [
      { g: 'Theo tuổi của bé', h: den, t: '{TBH} nay {TUOI}, theo phác đồ đã tới tuổi tiêm {DEN} ạ. {MO}, nhà mình qua dịp này vừa kịp lịch tiêm, vừa có quà.' + QC + 'Nếu {TB} chưa tiêm các mũi này, {X} nhắn em {TIEN}, em đặt lịch bác sĩ khám cho mình nhé ạ.' },
      { g: 'Theo tuổi của bé', h: den, t: '{MO}. Em xem ngày sinh thấy {TB} cũng tới tuổi tiêm {DEN}, nên nhắn để {X} tiện sắp xếp ạ.' + QC + '{XH} {XN} họ tên, ngày sinh {CUA} nhé, {TRA} xem mũi nào còn thiếu rồi đặt lịch cho mình ạ.' },
      { g: 'Cúm miễn phí', p: 1, h: function (k) { return den(k) && /cúm/.test(k.loi().DEN) }, t: '{CUMD} {MO}. {NGAY} chỉ có 5 suất cúm miễn phí cho khách đến sớm nhất, số lượng có hạn nên mình qua sớm giúp em nhé ạ. Bác sĩ khám rồi mới tiêm.\n\nHóa đơn từ 1,5 triệu thì có thêm quà khai trương.{CHOI}\n\n{XH} nhắn em {TIEN}, em đặt lịch cho {TB} nhé ạ.' },
      { g: 'Hỏi lịch tiêm', h: function (k) { return !den(k) }, t: 'Em nhắn để hỗ trợ nhà mình lịch tiêm của {TB} ạ. {MO}, mình qua dịp này vừa được bác sĩ tư vấn, vừa có quà.' + QC + TRAB },
      { g: 'Nhắn lại', nl: 1, h: function (k) { return k.lan > 1 }, t: 'Em có nhắn nhà mình về lịch tiêm của {TB}, chắc mình bận nên em nhắn lại ngắn thôi ạ. {MO}.\n\n{QUA}\n\n{XH} trả lời em một tiếng, em xem lịch cho {TB} ngay ạ.' }] },
    TCHOT: { cc: 1, n: 'Chốt ngày tiêm', i: 'check', m: [
      { g: 'Lao miễn phí', h: function (k) { return moiN(k) && lao(k) }, t: 'Em cảm ơn {X} đã đồng ý cho {TB} tiêm {VH} bên em ạ. {MO}, dịp này vắc xin lao được miễn phí, bác sĩ khám cho bé rồi mới tiêm.\n\n{QUA}' + CUOI + 'nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Lao miễn phí', h: function (k) { return moiN(k) && lao(k) }, t: 'Mình chỉ còn chọn ngày cho {TB} tiêm {VH} thôi ạ. {MO}, mũi lao dịp này được miễn phí, bác sĩ khám cho bé rồi mới tiêm.\n\n{QUA}' + CUOI + 'nhắn em một tiếng là em đặt lịch ngay ạ.' },
      { g: 'Chốt ngày tiêm', h: function (k) { return moiN(k) && !lao(k) }, t: 'Em cảm ơn {X} đã đồng ý cho {TB} tiêm {VH} bên em ạ. {MO}, nhà mình qua dịp này thì vừa được tiêm, vừa có quà.\n\n{QUA}{CHOI}' + CUOI + 'nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Chốt ngày tiêm', h: function (k) { return moiN(k) && !lao(k) }, t: 'Mình chỉ còn chọn ngày cho {TB} tiêm {VH} thôi ạ. {MO}, em xếp lịch cho mình đúng dịp này nhé.\n\n{QUA}{CHOI}' + CUOI + 'nhắn em một tiếng là em đặt lịch ngay ạ.' },
      { g: 'Lịch hẹn đã qua', h: qua, t: 'Em xem lại thì lịch hẹn của {TB} ngày {NH} đã qua rồi, chắc nhà mình bận ạ. {MO}, mình dời sang dịp này cho tiện nhé.\n\n{QUA}{CHOI}' + CUOI + 'nhắn em đặt lại lịch cho mình ạ.' },
      { g: 'Hẹn trước khai trương', h: som, t: 'Em nhắn về lịch hẹn của {TB} ngày {NH} ạ. {MO}, nhà mình muốn dời sang tuần khai trương để có quà thì em xếp lại lịch cho mình nhé.\n\n{QUA}{CHOI}\n\n{XH} nhắn em một tiếng, mình đi đúng ngày cũ hay dời sang dịp này đều được ạ.' }] },
    /* Khách cũ: đã tiêm hoặc đã mua ở Long Châu, tin gọi tên khách ở câu cuối */
    KLICH: { cc: 1, n: 'Đến lịch tiêm', i: 'clock', m: [
      { g: 'Mũi tiếp theo', h: function (k) { return k.viec !== 'nam' && !qua(k) && !(k.henN > DEN) }, t: '{VXH} tiếp theo của {NT} sắp tới lịch rồi ạ. {MO}, nhà mình qua dịp này vừa kịp mũi, vừa có quà.' + QC + '{XH} {HOI}, nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Mũi tiếp theo', h: function (k) { return k.viec !== 'nam' && !qua(k) && !(k.henN > DEN) }, t: '{MO}. Em xem hồ sơ thấy {NT} sắp tới lịch {VX} tiếp theo, nên nhắn để {X} tiện sắp xếp ạ.' + QC + '{XH} {HOI}, nhắn em một tiếng là em đặt lịch ngay ạ.' },
      { g: 'Lịch sau khai trương', cc: 0, h: function (k) { return k.viec !== 'nam' && k.henN > DEN }, t: '{VXH} tiếp theo của {NT} tới lịch ngày {NH} ạ. {MO}, nên em nhắn trước để {X} tiện sắp xếp.' + QC + '{XH} muốn qua đúng dịp này thì nhắn em, em hỏi bác sĩ {NT} tiêm sớm được không, còn mũi nào nên tiêm cùng rồi báo mình nhé ạ.' },
      { g: 'Đã qua lịch', h: function (k) { return k.viec !== 'nam' && qua(k) }, t: 'Em xem lại thì {VX} tiếp theo của {NT} đã qua lịch hẹn rồi ạ. {MO}, mình sắp xếp qua dịp này để được bảo vệ đầy đủ nhé.' + QC + '{XH} {HOI}, nhắn em đặt lại lịch cho mình ạ.' },
      { g: 'Cúm nhắc năm', h: viec('nam'), t: 'Cúm nên tiêm nhắc mỗi năm một lần, {NT} tới đợt nhắc rồi ạ. {MO}. {NGAY} chỉ có 5 suất cúm miễn phí cho khách đến sớm nhất, số lượng có hạn nên mình qua sớm giúp em nhé ạ. Bác sĩ khám rồi mới tiêm.\n\nHóa đơn từ 1,5 triệu thì có thêm quà khai trương.{CHOI}\n\n{XH} {HOI}, nhắn em đặt lịch trước nhé ạ.' },
      { g: 'Cúm nhắc năm', h: viec('nam'), t: '{MO}. Em xem hồ sơ thấy {NT} cũng tới đợt tiêm nhắc cúm năm nay, nên nhắn để {X} tiện sắp xếp ạ.' + QC + '{XH} {HOI}, nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Nhắn lại', nl: 1, h: ql, t: 'Em có nhắn mình về {VX} của {NT}, chắc mình bận nên em nhắn lại ngắn thôi ạ. {MO}.\n\n{QUA}\n\n{XH} {HOI}, trả lời em một tiếng là em đặt lịch ngay ạ.' }] },
    KMUA: { cc: 1, n: 'Hẹn ngày tiêm', i: 'check', m: [
      { g: 'Hẹn ngày tiêm', t: '{NTH} đã chọn {VX} bên em, giờ chỉ còn hẹn ngày tiêm thôi ạ. {MO}, nhà mình có thêm chỗ tiêm cho tiện.\n\nTuần khai trương có khu vui chơi, chụp hình miễn phí. Nhà mình tiêm thêm mũi nào mà hóa đơn từ 1,5 triệu thì có quà ạ.\n\n{XH} {HOI}, nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Hẹn ngày tiêm', t: '{MO}. {VXH} của {NT} vẫn đang chờ lịch tiêm, nên em nhắn để {X} tiện chọn chỗ ạ.\n\nTuần khai trương có khu vui chơi, chụp hình miễn phí. Nhà mình tiêm thêm mũi nào mà hóa đơn từ 1,5 triệu thì có quà ạ.\n\n{XH} {HOI}, nhắn em một tiếng là em đặt lịch ngay ạ.' }] },
    KMOI: { n: 'Mời thêm mũi', i: 'kim', m: [
      { g: 'Theo hồ sơ', h: function (k) { return !!k.vm }, t: 'Em xem hồ sơ tại Long Châu chưa thấy {NT} có {VX}. Nếu mình chưa tiêm ở nơi khác thì dịp này sắp xếp luôn cho tiện ạ.\n\n{MO}. {QUA}{CHOI}\n\n{XH} cần bác sĩ tư vấn trước thì nhắn em, em xếp lịch cho mình nhé ạ.' },
      { g: 'Theo hồ sơ', h: function (k) { return !!k.vm }, t: '{MO}. Hồ sơ tại Long Châu của {NT} chưa có {VX}, nên em nhắn để {X} tiện sắp xếp ạ.' + QC + '{XH} đã tiêm ở nơi khác rồi thì báo em một câu, còn chưa thì em xếp lịch bác sĩ tư vấn cho mình nhé ạ.' },
      { g: 'Chưa rõ mũi nào', h: function (k) { return !k.vm }, t: '{MO}, nên em nhắn mời nhà mình ạ. Bác sĩ khám và xem giúp {NT} còn mũi nào cần tiêm.' + QC + '{XH} {XN} họ tên, ngày sinh {CUA}, {TRA} trước rồi báo mình nhé ạ.' },
      { g: 'Nhắn lại', nl: 1, h: function (k) { return ql(k) && k.viec === 'moi' && !!k.vm }, t: 'Em có nhắn mình về {VX} cho {NT}, không biết mình xem chưa ạ. {MO}.\n\n{QUA}\n\n{XH} còn băn khoăn gì thì nhắn em, em nhờ bác sĩ tư vấn cho mình ạ.' }] },
    KGOI: { n: 'Lên gói', i: 'layers', m: [
      { g: 'Lên gói mới', h: function (k) { return k.viec !== 'goi' }, t: 'Nhà mình tính tiêm theo gói thì chọn dịp này rất hợp ạ, {MOT}.\n\n{QUA}{CHOI}\n\n{TTG}\n\n{XH} nhắn em một tiếng, em nhờ bác sĩ xem hồ sơ, lên gói rồi báo chi phí và quà cho mình nhé ạ.' },
      { g: 'Gói đã kết thúc', h: function (k) { return k.viec === 'goi' && !k.sap }, t: 'Gói tiêm của {NT} tại Long Châu đã kết thúc rồi ạ. Nhà mình tính tiêm tiếp thì chọn dịp này rất hợp, {MOT}.\n\n{QUA}{CHOI}\n\n{TTG}\n\n{XH} nhắn em một tiếng, em nhờ bác sĩ xem hồ sơ, lên gói tiếp theo rồi báo chi phí và quà cho mình nhé ạ.' },
      { g: 'Còn mũi chưa tiêm', cc: 1, h: function (k) { return k.sap }, t: 'Gói tiêm của {NT} bên em còn mũi chưa tiêm, mình sắp xếp qua tiêm sớm nhé ạ. {MO}, nhà mình có thêm chỗ tiêm cho tiện.\n\nNhà mình làm gói tiếp theo đúng dịp này thì có quà ạ. {QUA}{CHOI}\n\n{XH} {HOI}, nhắn em đặt lịch trước để mình đỡ phải chờ nhé ạ.' },
      { g: 'Nhắn lại', nl: 1, h: function (k) { return ql(k) && k.viec === 'goi' && !k.sap }, t: 'Em có nhắn mình về gói tiêm tiếp theo của {NT}, sợ mình bận trôi tin nên em nhắn lại ạ. {MO}.\n\n{QUA}\n\n{XH} nhắn em một tiếng, em nhờ bác sĩ lên gói rồi báo chi phí cho mình nhé ạ.' }] },
    KCU: { n: 'Hỏi thăm', i: 'tim', m: [
      { g: 'Hỏi thăm, tra lịch sử', h: function (k) { return k.viec !== 'sau' }, t: 'Lâu rồi em chưa hỏi thăm, dạo này {NT} có khỏe không ạ? {MO}, nên em nhắn mời nhà mình ghé chơi.' + QC + '{XH} {XN} họ tên, ngày sinh {CUA}, {TRA} xem còn mũi nào tới lịch rồi báo mình nhé ạ.' },
      { g: 'Cảm ơn khách cũ', t: 'Em cảm ơn nhà mình đã tin Long Châu ạ. {MO}, nhà mình qua tiêm cho tiện.' + QC + '{XH} muốn bác sĩ rà lại lịch tiêm thì nhắn em họ tên, ngày sinh {CUA}, {TRA} rồi báo mình nhé ạ.' },
      { g: 'Nhắn lại', nl: 1, h: ql, t: 'Em có nhắn mình về trung tâm mới ở Thanh Trì, sợ mình bận trôi tin nên em nhắn lại ạ. {MO}.\n\n{QUA}\n\n{XH} {XN} họ tên, ngày sinh {CUA}, {TRA} xem còn mũi nào cần tiêm rồi báo mình nhé ạ.' }] },
    SAP: { n: 'Sắp đủ mốc quà', i: 'gift', m: [['GBE', 'Gói cho bé', 'Gói của bé nhà mình gần tới mốc quà tiếp theo rồi ạ:'], ['GBAU', 'Mẹ bầu', 'Em tính cho mình thì gần tới mốc quà tiếp theo rồi ạ:'], ['GNHA', 'Cả nhà', 'Em tính cho nhà mình thì gần tới mốc quà tiếp theo rồi ạ:']].map(function (x) {
      return { g: x[1], be: x[0] === 'GBE', lon: x[0] === 'GBAU', u: function (k) { return k.loai === x[0] }, h: function () { return mon(x[0]).length > 0 || x[0] === 'GNHA' }, t: x[2] + '\n\n{B_' + x[0] + '}\n\nNhà mình còn mũi nào cần tiêm thì gộp luôn đợt này, vừa có thêm quà vừa đỡ đi lại. Mũi nào chưa cần thì em không thêm ạ. {TT} {HAN}\n\n{XH} muốn em gửi bảng chi phí để mình xem không ạ?' } }) },
    /* quà lớn làm điểm nhấn: câu có p là câu phụ, chỉ hiện khi bấm chọn */
    GBE: { lon: 1, n: 'Gói cho bé', i: 'xe', pd: 'Khu vui chơi', m: [
      { g: 'Các mốc quà', h: function () { return mon('GBE').length > 0 }, t: 'Nhà mình tính tiêm gói cho bé thì chọn dịp này rất hợp ạ. {MO}, mua gói vắc xin cho bé được tặng quà lớn:\n\n{B_GBE}\n\n{TTG} {HAN}\n\n{HOIBE}' },
      { g: 'Ô tô điện', h: function () { return con('OTO') }, t: 'Dịp khai trương, gói vắc xin cho bé từ {M_OTO} được tặng luôn một chiếc xe ô tô điện, em nghĩ bé nhà mình sẽ thích lắm ạ 😊{P_GBE}\n\n{MO}. {TTG} {HAN}\n\n{HOIBE}' },
      { g: 'Khu vui chơi', p: 1, t: '{MO}. Ở đây có khu vui chơi miễn phí cho bé, có trò chơi đổi quà, cả nhà chụp hình được nhận ảnh miễn phí ạ.\n\n{QUA}\n\n{XH} nhắn em họ tên, ngày sinh của bé, {TRA} xem bé tới mũi nào rồi đặt lịch cho mình nhé ạ.' },
      { g: 'Lao miễn phí', p: 1, h: function (k) { return k.thang == null || k.thang < 12 }, t: '{MO}. Dịp này vắc xin lao được miễn phí, bác sĩ khám cho bé rồi mới tiêm ạ.\n\n{QUA}\n\n{XH} nhắn em họ tên, ngày sinh của bé, {TRA} xem bé tới mũi nào rồi đặt lịch cho mình nhé ạ.' }] },
    GBAU: { lon: 1, chi: 1, n: 'Mẹ bầu', i: 'binh', pd: 'Uốn ván miễn phí', m: [
      { g: 'Các mốc quà', h: function () { return mon('GBAU').length > 0 }, t: 'Em có tin này cho mẹ bầu nhà mình ạ. {MO}, mẹ bầu có quà riêng theo hóa đơn:\n\n{B_GBAU}\n\nHóa đơn tính chung cả gia đình, chồng và ông bà tiêm cùng đợt để đón bé thì cộng vào được ạ. {TT} {HAN}\n\n{TUAN} {XH} nhắn em, em nhờ bác sĩ xem mũi nào hợp rồi báo chi phí cho mình nhé.' },
      { g: 'Máy hút sữa', h: function () { return con('HUT') }, t: 'Nhà mình sắp đón bé thì món này dùng được ngay ạ: máy hút sữa điện đôi, tặng mẹ bầu có hóa đơn từ {M_HUT}.{P_GBAU}\n\n{MO}. Hóa đơn tính chung cả gia đình, nên cả nhà tiêm cùng đợt thì dễ tới mốc hơn ạ. {TT} {HAN}\n\nNhà mình có mấy người cần tiêm, {X} nhắn em, em tính thử hóa đơn rồi báo lại nhé ạ.' },
      { g: 'Uốn ván miễn phí', p: 1, h: function (k) { return !(k.uv && (dc(k) || da(k))) || !mon('GBAU').length }, t: 'Em có tin này cho mẹ bầu nhà mình ạ. {MO}.\n\n{NGAY} chỉ có 10 suất uốn ván miễn phí cho mẹ bầu đến sớm nhất, số lượng có hạn nên mình qua sớm giúp em nhé ạ. Bác sĩ khám và xem tuần thai rồi mới tiêm. Hóa đơn từ 1,5 triệu thì có thêm quà khai trương.\n\n{TUAN} {XH} nhắn em, em hỏi bác sĩ rồi đặt lịch cho mình nhé.' }] },
    GNHA: { lon: 1, n: 'Cả nhà', i: 'loc', pd: 'Quà theo hóa đơn', m: [
      { g: 'Các mốc quà', t: '{MO}. Nhà mình đi tiêm cùng đợt này thì hóa đơn càng cao, quà càng lớn ạ:\n\n{B_GNHA}\n\n{VXNHA}{TT} {HAN}\n\nNhà mình có mấy người cần tiêm, {X} nhắn em, em hỏi trung tâm rồi báo mức quà cao nhất nhé ạ.' },
      { g: 'Quạt lọc không khí', h: function () { return con('LOC') }, t: 'Mùa này Hà Nội nhiều bụi mịn, em nghĩ nhà mình sẽ cần món này ạ: quạt lọc không khí, tặng hóa đơn từ {M_LOC}.{P_GNHA}\n\n{MO}. {TT} {HAN}\n\n{XH} muốn em tính thử hóa đơn cho cả nhà thì nhắn em nhé, em hỏi trung tâm rồi báo lại ngay ạ.' },
      { g: 'HPV đi hai người', h: function (k) { return k.hpv && !k.loi }, t: 'Mình {QT} mũi HPV, mũi này cả nam và nữ đều tiêm được ạ. Rủ người nhà hay bạn bè đi cùng đợt thì vừa vui, vừa dễ tới mốc quà lớn:\n\n{B_GNHA}\n\n{MO}. {TT} {HAN}\n\nCó người đi cùng thì {X} nhắn em nhé, em hỏi trung tâm rồi báo mình mức quà ạ.' },
      { g: 'Cúm miễn phí', p: 1, h: function (k) { return !(k.cum && (dc(k) || da(k))) }, t: 'Cúm nên tiêm nhắc mỗi năm một lần, nhà mình năm nay chưa tiêm thì đi dịp này cho tiện ạ.\n\n{MO}. {NGAY} chỉ có 5 suất cúm miễn phí cho khách đến sớm nhất, số lượng có hạn nên mình qua sớm giúp em nhé ạ. Bác sĩ khám rồi mới tiêm. Hóa đơn từ 1,5 triệu thì có thêm quà khai trương.\n\nNhà mình đi mấy người, {X} nhắn em đặt lịch trước nhé ạ.' }] },
    GOI: { n: 'Gọi chưa gặp', i: 'call', m: [
      { g: 'Có vắc xin quan tâm', h: function (k) { return !/^[BTK]$/.test(k.nhom) }, t: 'Em vừa gọi mà chưa gặp được mình ạ. Em gọi về {VX} mình {QT}, với lại {MOT}.\n\n{QUA}\n\n{XH} tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.' },
      { g: 'Khách đã mua', h: function (k) { return /^[BK]$/.test(k.nhom) }, t: 'Em vừa gọi mà chưa gặp được mình ạ. Em gọi để báo {MOT}.\n\n{QUA}\n\n{XH} tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.' },
      { g: 'Data TCQG', h: dt, t: '{LG} mà chưa gặp được mình ạ. Em gọi để hỗ trợ lịch tiêm cho {TB}, với lại {MOT}.\n\n{QUA}\n\n{XH} tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.' }] },
    NHAC: { cc: 1, n: 'Nhắc lịch', i: 'cal', m: [
      { g: 'Khách đã hẹn', u: dt, h: function (k) { return dt(k) && !!k.henN && k.henN >= MO && !qua(k) }, t: 'Em nhắc lịch hẹn tiêm {VH} của {TB} ngày {NH} ở ' + NOI + ' ạ. Trung tâm ở tầng 1 Bluegem Tower, đối diện Cầu Tứ Hiệp.\n\nMình đi nhớ mang theo căn cước công dân bản gốc để bên em làm hồ sơ cho nhanh, bác sĩ khám rồi mới tiêm ạ.\n\n{XH} vẫn qua được như đã hẹn chứ ạ?' },
      { g: 'Khách đã hẹn', h: function (k) { return !(dt(k) && k.henN && k.henN >= MO && !qua(k)) }, t: 'Em nhắc lịch mình đã hẹn ở ' + NOI + ' ạ. Trung tâm ở tầng 1 Bluegem Tower, đối diện Cầu Tứ Hiệp.\n\nMình đi nhớ mang theo căn cước công dân bản gốc để bên em làm hồ sơ cho nhanh, bác sĩ khám rồi mới tiêm ạ.\n\n{XH} vẫn qua được như đã hẹn chứ ạ?' },
      { g: 'Tuần khai trương', t: '{CONQ}\n\n{NHACVX}{XH} {HOI2}, nhắn em đặt lịch cho mình nhé ạ.' }] },
    DUONG: { cc: 1, hoi: 1, n: 'Ở đâu?', i: 'pin', m: [
      { g: 'Đường đi', t: 'Dạ trung tâm ở tầng 1 Bluegem Tower, đường Nguyễn Bồ, Tứ Hiệp, Thanh Trì ạ. Mình đi tới Cầu Tứ Hiệp là thấy ngay đối diện, cách Bệnh viện Nội tiết Trung ương khoảng 300m.\n\n{KHI} Cần hỏi đường thì mình gọi ' + HL + ' giúp em nhé.' }] },
    QUA: { hoi: 1, n: 'Có quà gì?', i: 'gift', m: [
      { g: 'Danh sách quà', t: 'Dạ {TUT} quà tính theo hóa đơn ạ:\n\n🎁 Từ 1,5 triệu: chọn một món, sữa rửa mặt, hộp trữ đông hoặc Ăn Ngon Ngủ Ngon\n🎁 Từ 3,5 triệu: chọn một món, bộ dầu gội xả, bộ thau rổ hoặc balo cho bé{DSQUA}\n\nMỗi hóa đơn nhận một chương trình ạ. {XH} cần tiêm mũi nào thì nhắn em, em xem mình được quà nào nhé ạ.' },
      { g: 'Suất miễn phí', p: 1, t: 'Dạ mỗi ngày trung tâm chỉ có 5 suất cúm miễn phí và 10 suất uốn ván miễn phí cho mẹ bầu ạ. Số lượng có hạn, ai đến trước được trước, bác sĩ khám rồi mới tiêm.\n\nHôm nào mình qua được, {X} nhắn em, em hỏi trung tâm trước cho chắc nhé ạ.' }] },
    GOIT: { hoi: 1, n: 'Gói tiêm?', i: 'layers', m: [
      { g: 'Mua trọn gói', t: 'Dạ mua trọn gói thì giá giữ nguyên suốt liệu trình, ưu tiên vắc xin mới, vắc xin hiếm và đảm bảo tiêm đúng lịch ạ. {TT}{GOIQUA}\n\n{XH} nhắn em họ tên, ngày sinh người tiêm, {TRA} rồi bác sĩ xem gói hợp, em báo lại mình nhé.' }] }
  };
  var LON = ['GBE', 'GBAU', 'GNHA'], CHU = ['SAP', 'GOI', 'NHAC'], MCOC = ['COC', 'LAI', 'CU'], MT = ['TLAM', 'TVX', 'TCHOT'], MK = ['KLICH', 'KMOI', 'KGOI', 'KMUA', 'KCU'], HOI = Object.keys(T).filter(function (t) { return T[t].hoi });
  /* sáu tình huống hợp với nguồn khách; Khách cũ: việc đang cần làm đứng đầu */
  function moi(k) { if (k.nhom === 'T') return MT.concat(CHU); if (k.nhom !== 'K') return MCOC.concat(CHU); var g = goiY(k); return [MK.indexOf(g) < 0 ? 'KCU' : g].concat(['KMOI', 'KCU', 'KGOI']).filter(function (t, i, L) { return L.indexOf(t) === i }).slice(0, 3).concat(CHU) }
  var IC2 = { tim: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>', kim: '<path d="m17.5 3 3.5 3.5M19.2 4.8 16 8M13.5 5.5l5 5L10.6 18.4H5.6v-5zM5.6 18.4 3 21M11 8l2.2 2.2M8.6 10.4l2.2 2.2"/>', mat: '<circle cx="12" cy="12.5" r="8.3"/><path d="M9.2 11.3h.01M14.8 11.3h.01M9 14.8a4 4 0 0 0 6 0M12 4.2c-1.3 1-1.3 2.4 0 3.2"/>', nha: '<path d="M4 11.5 12 5l8 6.5M6.5 9.8V19h11V9.8M10 19v-4.6h4V19"/>', loa: '<path d="M4 10v4h3.2L15 18V6l-7.8 4H4zM7.2 14l1.3 5.5h2.6L10 15.4M18 9.4a3.8 3.8 0 0 1 0 5.2"/>', xe: '<path d="M5 16.5H3v-3.6L5.3 8A1.6 1.6 0 0 1 6.8 7h5.9a2 2 0 0 1 1.6.8l2.7 3.7h2.2a1.8 1.8 0 0 1 1.8 1.8v3.2h-2M9.2 16.5h5.6M4 11.5h13M10.5 7v4.5"/><circle cx="7.1" cy="16.8" r="2.1"/><circle cx="16.9" cy="16.8" r="2.1"/>', binh: '<path d="M10.2 5.5V4a1.8 1.8 0 0 1 3.6 0v1.5M8.5 5.5h7v3h-7zM8.3 8.5h7.4l.8 9.7A2.6 2.6 0 0 1 13.9 21h-3.8a2.6 2.6 0 0 1-2.6-2.8zM8 13h3.4M7.7 16.6h3.4"/>', loc: '<rect x="8.2" y="2.5" width="7.6" height="13.5" rx="3.8"/><path d="M12 6.2v6.1M9.6 16h4.8l1.3 5H8.3zM10.6 18.6h2.8"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/>' };
  function icon(n) { return IC2[n] ? '<svg class="i" viewBox="0 0 24 24">' + IC2[n] + '</svg>' : ic(n) }

  /* tên vắc xin trong file cọc sang tên bệnh khách dễ hiểu. Mũi dại không chờ khai trương nên không đưa vào tin mời */
  var DAI = /VERORAB|ABHAYRAB|INDIRAB|RABI/, RIENG = [[/BEXSERO/, 'não mô cầu B'], [/MENGOC/, 'não mô cầu BC'], [/PROQUAD/, 'sởi, quai bị, rubella, thủy đậu'], [/MORCVAX/, 'tả'], [/MVVAC/, 'sởi'], [/ENVACGEN/, 'tay chân miệng'], [/HBVAX/, 'viêm gan B'], [/TETRAXIM/, '4 trong 1']];
  function benh(n) {
    var b = VXCOC.bo(n), r = RIENG.filter(function (x) { return x[0].test(b) })[0]; if (r) return r[1]; var g = VXCOC.group(n);
    if (!g) return hoa(String(n || '').replace(/\s*\([^)]*\)/g, '').replace(/[\s\/]*\d+([.,]\d+)?\s*(ml|mcg).*$/i, '').trim().toLowerCase());
    return /^(HPV|RSV)/.test(g) ? g : (g.charAt(0).toLowerCase() + g.slice(1)).replace(/\s*–\s*/g, ', ').replace(/([\s,])(Q|R|H|U)(?=[a-zà-ỹ])/g, function (a, x, y) { return x + y.toLowerCase() }).replace(' A + B', ' A và B')
  }
  /* tên bệnh viết thường để đọc liền trong câu; tên thương mại thì đổi sang tên bệnh. dep(): tên khách viết hoa cả chữ về dạng thường */
  function thg(s) { return String(s || '').normalize('NFC').replace(/\s*脑/g, ' não').replace(/\s*\([^)]*\)/g, '').replace(/^\s*(vaccine|vắc[ -]?xin|vacxin)\s+/i, '').trim().split(/\s*,\s*|\s+[-–]\s+/).filter(function (x, i) { return !i || /[à-ỹ]/i.test(x) || !(/^(?!ACYW)\p{Lu}[\p{Lu}-]{3,}/u.test(x) || VXCOC.group(x)) }).map(function (x) { return /^(HPV|RSV|Rota)/i.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1) }).join(', ').replace('A+B', 'A và B') }
  function tenVx(s) { return /[à-ỹ]|^\s*(vaccine\s+)?(lao|rota|hpv|zona|\d\s*(trong|in)\s*1)/i.test(String(s || '').normalize('NFC')) ? thg(s) : benh(s) }
  function vaL(L) { return (L.length > 1 ? L.slice(0, -1).join(', ') + ' và ' : '') + (L[L.length - 1] || '') }
  function dep(s) { return String(s || '').normalize('NFC').trim().replace(/\p{Lu}{2,}/gu, function (w) { return w.charAt(0) + w.slice(1).toLowerCase() }) }
  function tuoi(k, ns, chu) {
    var m, nhi = k.nhom === 'T' || /HEXAXIM|INFANRIX|VAXELIS|PENTAXIM|ROTA|[56] TRONG 1/.test(k.V); k.thang = null;
    if (ns) k.thang = Math.floor((Date.parse(nay()) - Date.parse(String(ns).slice(0, 10))) / 864e5 / 30.4375); else { m = [/(\d+)\s*tuổi/i.exec(chu || ''), /(\d+)\s*tháng/i.exec(chu || '')]; if (m[0] || m[1]) k.thang = (m[0] ? +m[0][1] * 12 : 0) + (m[1] ? +m[1][1] : 0) }
    k.loai = (k.thang == null ? nhi : k.thang < 72) ? 'GBE' : /ABRYSVO/.test(k.V) && (k.thang == null || (k.thang >= 216 && k.thang < 540)) ? 'GBAU' : 'GNHA'; k.be = k.thang == null ? nhi : k.thang < 132; return k
  }
  function ho(o) {
    var L = [], vx = o.vx || [], cu = o.nhom === 'K', k = { ma: o.ma || '', nhom: o.nhom || 'C', con: o.con == null ? null : o.con, lan: o.lan || 0, tt: String(o.tt || ''), viec: o.viec || '', henN: o.hen || '', sap: !!o.sap, conM: o.conM || '', het: o.het || '' };
    (cu && /^(cu|sau|goi)$/.test(k.viec) ? [] : o.benh && o.benh.length ? o.benh : vx).forEach(function (n) { if (DAI.test(VXCOC.bo(n)) || /^\s*dại(\s|$)/i.test(n)) { k.dai = true; return } var b = cu ? tenVx(n) : benh(n); if (b && L.indexOf(b) < 0) L.push(b) });
    k.so = L.length; k.vx = !L.length ? '' : L.length > 3 ? 'mấy mũi vắc xin' : 'mũi ' + vaL(L); k.V = vx.concat(o.benh || []).map(function (n) { return VXCOC.bo(n) }).join(' ');
    if (cu) { var M = []; (o.moi || []).forEach(function (n) { var b = tenVx(n); if (b && !/^dại/.test(b) && L.indexOf(b) < 0 && M.indexOf(b) < 0) M.push(b) }); k.vm = k.viec === 'moi' ? k.vx : !M.length ? '' : M.length > 3 ? 'mấy mũi vắc xin' : 'mũi ' + vaL(M) }
    k.gem = !k.tt || /blue\s*gem/i.test(k.tt); k.cum = L.indexOf('cúm') >= 0; k.uv = L.indexOf('uốn ván') >= 0; k.hpv = L.indexOf('HPV') >= 0; k.them = o.them ? o.them.charAt(1) === o.them.charAt(1).toUpperCase() ? o.them : o.them.charAt(0).toLowerCase() + o.them.slice(1) : '';
    if (o.loi) k.loi = function () { var d = o.loi(), v = tenVx(d.VH); d.DEN = vaL((d.DEN || []).map(thg)); d.VH = 'vắc xin' + (v && v !== 'khác' ? ' ' + v : ''); ['TB', 'NT', 'CUA', 'goi'].forEach(function (x) { if (d[x]) d[x] = dep(d[x]) }); return d };
    return tuoi(k, o.ns, o.tuoi)
  }
  function goiY(k) {
    if (k.nhom === 'T') return k.viec === 'HEN_QUA_TIEM' && k.henN >= MO && !qua(k) ? 'NHAC' : /^(HEN_QUA_TIEM|DY_CHUA_CHOT)$/.test(k.viec) ? 'TCHOT' : /^(KHONG_NGHE|BAN)$/.test(k.viec) ? 'GOI' : k.lan || k.viec ? 'TVX' : 'TLAM';
    if (k.nhom === 'K') return { nhac: 'KLICH', nam: 'KLICH', moi: 'KMOI', goi: 'KGOI', mua: 'KMUA' }[k.viec] || 'KCU';
    return k.nhom === 'B' ? 'CU' : !k.vx ? 'CHUNG' : k.nhom === 'C' || k.nhom === 'A' ? 'COC' : 'LAI'
  }
  function mau(t, k) { var L = T[t].m.filter(function (x) { return !x.h || x.h(k) }); return L.length ? L : T[t].m.filter(function (x) { return !x.nl }) }
  /* mỗi khách một câu khác nhau, để không gửi hàng loạt tin giống hệt */
  function dau(t, k) { var L = mau(t, k), n = 0, i, s = String(k.ma); for (i = 0; i < L.length; i++) if (L[i].nl || (L[i].u && L[i].u(k))) return i; var N = L.filter(function (x) { return !x.u && !x.p }); if (!N.length) N = L; for (i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) >>> 0; return L.indexOf(N[n % N.length]) }
  function noi() { var s = typeof D !== 'undefined' && D && ME && D.shops[ME.id_shop] || {}, t = String(s.ten_shop || ''); if (!t || String(s.ma_shop) === TT) return NOI; if (/^\s*VXN?\s/.test(t)) return 'Tiêm chủng Long Châu ' + t.split(',').pop().replace(/^\s*(X|P|TT)\.\s*/, '').trim(); return 'nhà thuốc Long Châu ' + t.replace(/^\s*[A-Z]{2,3}\s+[A-Z]{2,4}\s+/, '').replace(/,\s*(X|P|TT)\.\s*/g, ', ').trim() }
  function viet(m, k, x, t) {
    if (T[t] && T[t].lon && k.loai !== t) { var k0 = k; k = {}; for (var z in k0) k[z] = k0[z]; k.loai = t; if (t === 'GBAU') k.thang = 300 }
    var d = k.loi ? k.loi() : null, dm2 = d && k.nhom === 'K', ben = d && noi() === NOI, o = cau(pha(), ben), q = k.nhom === 'C' || k.nhom === 'A' ? 'đang quan tâm' : 'từng quan tâm', v = (t === 'KMOI' ? k.vm : k.vx) || 'mũi tiêm'; o.X = x; o.XH = hoa(x); o.VX = v; o.VXH = hoa(v); o.QT = q; o.THEM = k.them; o.MUI = k.so > 1 ? 'các mũi này' : 'mũi này';
    o.BE = k.be ? ' Bé qua còn được chơi miễn phí ở khu vui chơi của trung tâm.' : ''; o.NHACVX = k.vx && k.nhom !== 'B' ? o.VXH + ' mình ' + q + ', mình sắp xếp kịp dịp này nhé.\n\n' : '';
    o.QUA = o.TU + ', hóa đơn từ 1,5 triệu đều có quà' + nhan(k) + '.'; o.CONQ = o.CON + nhan(k) + ' ạ.'; o.BACM = bacM(); o.NHAC3 = nhaC(); LON.forEach(function (n) { o['B_' + n] = bac(n) }); ['OTO', 'HUT', 'LOC'].forEach(function (m) { o['M_' + m] = moc(m) });
    var con2 = function (n, ma) { return mon(n).filter(function (x) { return x.ma !== ma }) }, A = con2('GBE', 'OTO'), C = con2('GBAU', 'HUT')[0], E = con2('GNHA', 'LOC')[0];
    o.P_GBE = A.length ? ' Gói ' + A.map(function (x) { return 'từ ' + tr(x.m) + ' có ' + K3[x.ma] }).join(', ') + '.' : ''; o.P_GBAU = C ? ' Từ ' + tr(C.m) + ' thì có ' + C.ten + '.' : ''; o.P_GNHA = E ? ' Từ ' + tr(E.m) + ' thì được ' + E.ten + '.' : '';
    o.VXNHA = k.vx && k.nhom !== 'B' ? o.VXH + ' mình ' + q + ' cũng tính vào đây ạ. ' : ''; o.AI = k.be ? 'của bé' : 'người tiêm'; o.TRA = 'bên em tra lịch sử tiêm chủng quốc gia'; o.HOIBE = o.XH + ' nhắn em họ tên, ngày sinh của bé, ' + o.TRA + ' rồi bác sĩ lên gói, báo chi phí và quà cho mình nhé ạ.';
    o.TT = 'Hình thức thanh toán đa dạng: cà thẻ, trả góp, thanh toán từng phần.'; o.TTG = 'Hình thức thanh toán đa dạng: cà thẻ, trả góp hoặc thanh toán từng phần, giá giữ nguyên suốt liệu trình.';
    var gb = ke('GBE', ' có '), gu = ke('GBAU', ' '); o.GOIQUA = gb ? ' Dịp khai trương, gói cho bé ' + gb + '.' : '';
    o.DSQUA = mon('GNHA').reverse().map(function (x) { return '\n🎁 Từ ' + tr(x.m) + ': ' + x.ten }).join('') + (gb ? '\n🎁 Gói cho bé: ' + ke('GBE', ' ') : '') + (gu ? '\n🎁 Mẹ bầu: ' + gu : '');
    o.TUAN = (d ? 'Mẹ bầu nhà mình' : 'Mình') + ' đang ở tuần thai bao nhiêu rồi ạ?';
    if (d) {
      o.TB = d.TB || 'bé'; o.TBH = hoa(o.TB); o.TUOI = d.TUOI; o.DEN = d.DEN; o.VH = d.VH; o.LG = d.LG || 'Em vừa gọi'; o.NH = k.henN ? dm(k.henN) : ''; o.CUMD = k.thang < 24 ? o.TBH + ' tới tuổi tiêm cúm rồi ạ.' : 'Cúm nên tiêm nhắc mỗi năm một lần, năm nay ' + o.TB + ' chưa tiêm thì đi dịp này cho tiện ạ.'; o.NT = d.NT || 'mình'; o.NTH = hoa(o.NT); o.CUA = d.CUA || 'của ' + o.TB; o.XN = d.mua ? 'nhắn em' : 'xác nhận giúp em';
      o.VUI = k.thang == null || k.thang >= 12 ? ' có khu vui chơi miễn phí,' : ''; o.CHOI = k.be && (k.thang == null || k.thang >= 12) ? ' ' + (dm2 ? d.con ? o.NTH : 'Bé' : o.TBH) + ' qua còn được chơi miễn phí ở khu vui chơi của trung tâm.' : '';
      o.VXNHA = dm2 && k.vx && k.viec !== 'mua' ? o.VXH + ' của ' + o.NT + ' cũng tính vào đây ạ. ' : ''; o.NHACVX = dm2 ? /^(nhac|nam)$/.test(k.viec) && k.vx ? o.VXH + ' của ' + o.NT + ' cũng tới lịch, mình sắp xếp kịp dịp này nhé.\n\n' : '' : o.DEN ? o.TBH + ' đã tới tuổi tiêm ' + o.DEN + ', mình sắp xếp kịp dịp này nhé.\n\n' : '';
    }
    var r = m.t.replace(/\{([A-Z0-9_]+)\}/g, function (a, b) { return o[b] != null ? o[b] : a }); if (ben) r = r.replace(/em hỏi trung tâm (rồi|trước)/g, 'em kiểm tra $1'); if (!d) return r;
    r = r.replace(/nhắn em họ tên, ngày sinh (của bé|người tiêm)/, o.XN + ' họ tên, ngày sinh ' + o.CUA); if (!dm2 || !d.goi || T[t].hoi) return r;
    /* Khách cũ: câu cuối gọi tên khách như các tin Khách cũ khác */
    var i = r.lastIndexOf('\n\n') + 2, c = r.slice(i), e = function (y) { return y.replace(/[/.]/g, '\\$&') }; if (c.indexOf(d.goi) >= 0) return r;
    return r.slice(0, i) + c.replace(new RegExp('(^|[.,?!] )(' + e(o.XH) + '|' + e(x) + ')(?= )'), function (a, b, y) { return b + y + ' ' + d.goi })
  }
  /* cc = tình huống đang hẹn khách qua tiêm, app.js kèm câu nhắc căn cước; tin nói về bé thì câu ghi "đưa bé đi tiêm" */
  function laBe(t, m, k) { return t === 'GBE' || !!m.be || !!k.be && t !== 'GBAU' && t !== 'CHUNG' && !m.lon }
  function coCC(t, m) { return !!(m.cc == null ? T[t].cc : m.cc) }
  function hen(S) { vao(S); var L = mau(S.kt.t, S.ktr); return coCC(S.kt.t, L[S.kt.v % L.length]) }
  function be(S) { vao(S); var L = mau(S.kt.t, S.ktr); return laBe(S.kt.t, L[S.kt.v % L.length], S.ktr) }
  function chao(x, ten, nv, n, than, ky) { return 'Em chào ' + x + (ten ? ' ' + ten : '') + ' ạ 💙\nEm là ' + nv + ', ' + n + '.\n\n' + than + (ky ? '\n\n' + ky : '') }

  /* ---------- trong khung Soạn tin ---------- */
  function dangKy(S, o) { S.kt = null; S.ktr = o && han() && !tat() ? ho(o) : null; if (S.ktr && !S.ktr.vx && S.ktr.dai) S.ktr = null }
  function vao(S) { if (!S.kt) { var t = goiY(S.ktr); S.kt = { t: t, v: dau(t, S.ktr) } } }
  /* ngày sinh hoặc phác đồ vừa đổi: chọn lại câu, trừ khi nhân viên đã tự bấm chọn */
  function lai(S) { if (S.kt && !S.kt.tay) S.kt = null }
  function tin(S, cx, ky) {
    vao(S); var t = S.kt.t, k = S.ktr, L = mau(t, k), m = L[S.kt.v % L.length], x = S.xh || (T[t].chi && (!k.loi || cx.XUNG_HO === 'anh/chị') ? 'chị' : cx.XUNG_HO), th = viet(m, k, x, t); if (T[t].hoi) return th;
    var ten = dep(cx.TEN_NGUOI_LH); if (!ten || ten === 'bạn' || /^Khách …/.test(String(S.coc ? S.coc.link.ho_ten : ''))) ten = ''; return chao(x, ten, cx.TEN_NV, noi(), th, ky)
  }
  function tab(S) { return '<button role="tab" aria-selected="' + (S.mode === 'KTR') + '" class="ktt' + (S.mode === 'KTR' ? ' on' : '') + '" data-mode="KTR">' + ic('gift') + 'Khai trương</button>' }
  function taiCho(s, k) { return k.loi && noi() === NOI ? s.replace('gọi trung tâm hỏi', 'hỏi Quản lý').replace('ỏi trung tâm', 'ỏi Quản lý') : s }
  function nhacTK(k) {
    var n = nay(), h = k.henN, tr2 = n < MO;
    if (k.nhom === 'T') return som(k) ? 'Khách hẹn ngày ' + dm(h) + ', trước khai trương. Mũi cần tiêm sớm thì giữ ngày cũ, hỏi bác sĩ trước khi dời.' : h > DEN ? 'Khách hẹn ngày ' + dm(h) + ', sau tuần khai trương: dời sớm lên thì khách có quà.' : tr2 ? 'Trung tâm mở cửa từ ' + dm(MO) + '. Mũi nào cần tiêm sớm hơn thì hỏi bác sĩ, đừng để ' + (k.be ? 'bé' : 'khách') + ' chờ.' : 'Khách đồng ý thì hẹn trong tuần khai trương, đến hết ' + dm(DEN) + '.';
    if (k.viec === 'nhac') return !h ? 'Xem lại ngày tới lịch của mũi này trước khi hẹn.' : qua(k) ? 'Mũi này quá lịch từ ' + dm(h) + ': hỏi bác sĩ, tiêm sớm được thì đừng đợi quà.' : 'Mũi này tới lịch ' + dm(h) + (h < MO && tr2 ? ', trước khai trương: hỏi bác sĩ có đợi được không, đừng để khách trễ mũi.' : h > DEN ? ', sau tuần khai trương: muốn tiêm sớm hơn phải hỏi bác sĩ.' : ': hẹn trong tuần khai trương để khách có quà.');
    return { sau: 'Khách vừa tiêm: hỏi thăm sức khỏe trước ở Theo quy trình, khách ổn rồi hãy mời.', mua: 'Khách đã trả tiền mũi này: kiểm tra tiêm được ở Thanh Trì không rồi mới hẹn. Quà chỉ tính hóa đơn mới.', nam: 'Hỏi khách năm nay đã tiêm cúm ở nơi khác chưa.', moi: 'Hỏi khách đã tiêm mũi này ở nơi khác chưa.', goi: k.sap ? 'Gói còn ' + (k.conM ? k.conM + ' ' : '') + 'mũi chưa tiêm' + (k.het ? ', hết hạn ' + dm(k.het) : '') + ': ưu tiên tiêm nốt. Quà chỉ tính hóa đơn mới.' : 'Bác sĩ xem hồ sơ rồi mới báo gói và quà.' }[k.viec] || 'Hỏi thăm trước, tra lịch sử tiêm rồi mới mời.'
  }
  function nhac(k, t) {
    if (k.loi || k.nhom === 'T' || k.nhom === 'K') return (DKQ[t] ? [taiCho(DKQ[t], k)] : []).concat(nhacTK(k));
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
      '<div class="mh mh2">Chọn tình huống</div><div class="ktg">' + ds(moi(S.ktr)) + '</div><div class="mh mh2">Khách nhắn lại, hỏi</div><div class="ktg g3">' + ds(HOI) + '</div>' +
      '<details class="ktd2"><summary>Điều không được hứa với khách</summary>' + NHO.map(function (x) { return '<div>' + esc(taiCho(x, S.ktr)) + '</div>' }).join('') + '</details></section>'
  }
  function doi(S) { var n = mau(S.kt.t, S.ktr).length; return n > 1 ? '<button type="button" class="mlink ktd" data-ktd>Đổi câu ' + (S.kt.v % n + 1) + '/' + n + '</button>' : '' }
  function anh(S, ve) { return '<section><div class="mh">Tờ rơi gửi kèm</div><div class="imgrow">' + ANH.map(ve).join('') + '</div></section>' }
  function gan(host, S, guard, regen) {
    [].slice.call(host.querySelectorAll('[data-kt]')).forEach(function (b) { b.onclick = function () { var t = b.dataset.kt, i = b.dataset.ktm; if (S.kt.t === t && (i == null || S.kt.v % mau(t, S.ktr).length === +i) || !guard()) return; S.kt = { t: t, v: i == null ? dau(t, S.ktr) : +i, tay: 1 }; regen() } });
    [].slice.call(host.querySelectorAll('[data-ktv]')).forEach(function (b) { b.onclick = function () { if (S.kt.v % mau(S.kt.t, S.ktr).length === +b.dataset.ktv || !guard()) return; S.kt.v = +b.dataset.ktv; S.kt.tay = 1; regen() } });
    var d = host.querySelector('[data-ktd]'); if (d) d.onclick = function () { if (!guard()) return; S.kt.v = (S.kt.v + 1) % mau(S.kt.t, S.ktr).length; S.kt.tay = 1; regen() }
  }
  function roi(S) { ANH.forEach(function (f) { delete S.img[f.id] }) }

  /* ---------- nút màu trong hồ sơ khách ở Xử lý cọc của tôi ---------- */
  function nut(o) { var k = ho(o); if (!k.vx && k.dai) return ''; return '<button type="button" class="btn" data-ktmo style="display:flex;align-items:center;width:100%;margin-top:8px;min-height:48px;border:0;color:#fff;background:linear-gradient(100deg,#B30F63,#D9277F);justify-content:center;gap:8px;font-size:14px;white-space:nowrap"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + (typeof IC !== 'undefined' && IC.gift || '') + '</svg>Khai trương: ' + { COC: 'mời tiêm', LAI: 'mời quay lại', CU: 'khách đã mua', CHUNG: 'mời chung', TLAM: 'làm quen', TVX: 'mời tiêm', TCHOT: 'chốt ngày', GOI: 'gọi chưa gặp', NHAC: 'nhắc lịch', KLICH: 'đến lịch tiêm', KMOI: 'mời thêm mũi', KGOI: 'lên gói', KMUA: 'hẹn ngày tiêm', KCU: 'hỏi thăm' }[goiY(k)] + '</button>' }

  /* ---------- ASM: xem mẫu, sửa mốc quà, tắt hoặc bật lại cho mọi người (dòng KTR-... trong bảng mẫu tin, không cần SQL mới) ---------- */
  function the() {
    if (!han()) return ''; var t = tat(), het = mon().filter(function (x) { return !x.con }).map(function (x) { return x.ngan.toLowerCase() });
    return '<div class="card ktA"><span class="ktA0">' + ic('gift') + '</span><div class="ktA1"><b>Mẫu khai trương Thanh Trì</b><small>' + (t ? 'Đang tắt, nhân viên không thấy.' : '7 nhà thuốc vệ tinh và trung tâm thấy ô màu hồng khi soạn tin cho khách cọc, Data TCQG, Khách cũ. Tự ẩn sau ' + dm(DEN) + '.' + (het.length ? ' Món đang tắt: ' + het.join(', ') + '.' : '')) + '</small></div><div class="ktA2"><button class="btn b3" data-ktx>Xem mẫu</button><button class="btn b3" data-ktg>Quà lớn</button><button class="btn b3" data-ktb="' + (t ? 1 : 0) + '" aria-label="' + (t ? 'Bật lại' : 'Tắt') + ' mẫu khai trương cho mọi người">' + (t ? 'Bật lại' : 'Tắt') + '</button></div></div>'
  }
  function hop1(ten, than) { var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card ktS"><div class="ktH">' + VXBD.lui('data-ktq') + '<b>' + ten + '</b></div>' + than + '</div>'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d || e.target.closest('[data-ktq]')) d.remove() }; return d }
  function viDu(t, m) {
    var o = { ma: 'x', vx: [t === 'GBE' ? 'HEXAXIM' : t === 'GBAU' ? 'ABRYSVO' : 'GARDASIL 9 0.5ML'], them: 'Cúm', con: 20 }, N = t === 'CU' ? ['B'] : t === 'LAI' ? ['D1', 'D2'] : ['C', 'A', 'B'], i, j, k, ok = function (k) { return !m.h || m.h(k) };
    if (MT.indexOf(t) < 0 && MK.indexOf(t) < 0) for (i = 0; i < N.length; i++) for (j = 0; j < 4; j++) { o.nhom = N[i]; o.tt = j % 2 ? 'VX HNI KĐT Bắc Linh Đàm' : 'VX HNI BlueGem'; o.lan = j > 1 ? 1 : 0; k = ho(o); if (ok(k)) return k }
    /* khách mẫu của Data TCQG và Khách cũ: [viec, ngày hẹn, số tin đã nhắn, tuổi tháng, vắc xin] */
    var lt = MK.indexOf(t) < 0, n = nay(), L = lt ? [['', '', 0, 2, 'Lao'], ['DY_CHUA_CHOT', '', 0, 14, '6 trong 1'], ['HEN_QUA_TIEM', '2027-01-12', 0, 14, '6 trong 1'], ['HEN_QUA_TIEM', cong(-3), 0, 14, 'Cúm'], ['HEN_QUA_TIEM', cong(2), 0, 14, 'Cúm'], ['', '', 2, 14, ''], ['', '', 0, 150, ''], ['', '', 0, null, '']] : [['nhac', '2027-01-12', 0, 20, 'Phế cầu'], ['nhac', cong(-3), 0, 20, 'Phế cầu'], ['nhac', '2027-01-25', 0, 20, 'Phế cầu'], ['nam', '', 0, 40, 'Cúm'], ['moi', '', 0, 20, 'Thủy đậu'], ['moi', '', 0, 20, ''], ['goi', '', 0, 20, ''], ['goi', '', 0, 20, '', 1], ['nhac', '2027-01-12', 1, 20, 'Phế cầu'], ['moi', '', 1, 20, 'Thủy đậu'], ['goi', '', 1, 20, ''], ['cu', '', 1, 20, '']];
    for (i = 0; i < L.length; i++) { k = mauK(lt, L[i], n); if (ok(k)) return k } return null
  }
  function mauK(lt, x, n) { return ho({ ma: 'x', nhom: lt ? 'T' : 'K', viec: x[0], hen: x[1], lan: x[2], benh: lt || !x[4] ? [] : [x[4]], sap: x[5], ns: x[3] == null ? '' : new Date(Date.parse(n) - x[3] * 30.6 * 864e5).toISOString(), loi: function () { return lt ? { TB: x[3] > 130 ? 'bạn An' : 'bé An', DEN: x[3] == null ? [] : x[3] < 3 ? ['6 trong 1', 'Phế cầu', 'Rota'] : ['Cúm', 'Thủy đậu'], TUOI: x[3] > 23 ? Math.floor(x[3] / 12) + ' tuổi' : x[3] + ' tháng tuổi', VH: x[4] } : { con: 1, goi: 'bạn An', NT: 'bạn An', CUA: 'của bạn An' } } }) }
  function xem() {
    function mot(t) {
      var L = T[t].m.map(function (m) { return [m, viDu(t, m)] }).filter(function (x) { return x[1] });
      return '<details class="ktx' + (T[t].lon ? ' lon' : T[t].gon ? ' gon' : '') + '"><summary>' + icon(T[t].i) + '<b>' + T[t].n + '</b><span>' + L.length + ' câu</span></summary>' + L.map(function (y, i) {
        var k = y[1], x = k.nhom === 'T' ? 'mẹ' : k.nhom === 'K' ? 'bố mẹ' : T[t].chi || T[t].hoi ? 'chị' : 'anh/chị', v = viet(y[0], k, x, t); if (coCC(t, y[0])) v = MSG.ccThem(v, MSG.ccMau(k.nhom === 'K' ? 'bạn An' : laBe(t, y[0], k) ? 'bé' : '', i));
        return '<div class="ktm"><em>' + esc(y[0].g) + '</em>' + esc(T[t].hoi ? v : chao(x, k.nhom === 'K' ? 'bạn An' : 'Lan', 'Thư', k.loi ? NOI : 'nhà thuốc Long Châu Đường Cái, Thanh Trì', v)).replace(/\n/g, '<br>') + '</div>' }).join('') + '</details>'
    }
    var nh = function (ten, L) { return '<div class="ktQn">' + ten + '</div>' + L.map(mot).join('') };
    hop1('Mẫu khai trương Thanh Trì', '<div class="meta">Ví dụ với khách tên Lan, bé An. Câu chữ tự đổi khi tới ngày khai trương và ngày cuối.</div>' + ['CHUNG'].concat(LON).map(mot).join('') + nh('Khách cọc', MCOC) + nh('Data TCQG', MT) + nh('Khách cũ', MK) + nh('Khách nào cũng dùng được', CHU.concat(HOI)) + '<div class="imgrow" style="margin-top:10px">' + ANH.map(function (f) { return '<a class="ithumb" href="' + f.url + '" target="_blank" rel="noopener"><img src="' + f.anh_nho + '" alt="" width="88" height="64"><span>' + f.ten + '</span></a>' }).join('') + '</div>')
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
    '.ktg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ktg.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.ktc{position:relative;display:flex;align-items:center;gap:8px;min-height:46px;padding:6px 10px;border:1.5px solid var(--ktv);border-radius:14px;background:var(--ktn);color:var(--kt);font-weight:700;font-size:14px;text-align:left;min-width:0}.ktc span{min-width:0;line-height:1.2}.ktc svg{flex:none;width:19px;height:19px}.ktc.on{color:#fff;border-color:transparent;background:linear-gradient(100deg,#B30F63,#D9277F)}.ktc em{position:absolute;top:-9px;right:10px;font-style:normal;font-size:11px;line-height:14px;font-weight:700;padding:1px 7px;border-radius:99px;background:#fff;color:#B30F63;box-shadow:0 0 0 1.5px #B30F63;white-space:nowrap}.ktc.ktch{border-color:rgba(6,122,132,.42);background:rgba(6,122,132,.1);color:var(--teal-d)}.ktc.ktch.on{border-color:transparent;background:linear-gradient(100deg,#055C65,#067A84);color:#fff}.ktch em{color:#055C65}.ktx.gon summary{color:var(--teal-d)}@media(prefers-color-scheme:dark){.ktc.ktch{border-color:rgba(127,214,220,.42);background:rgba(127,214,220,.14)}}.g3 .ktc{padding:6px 8px;gap:6px;font-size:13px;justify-content:center}.g3 .ktc svg{width:17px;height:17px}' +
    '.ktL{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ktl{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:92px;padding:10px 6px 8px;border:1.5px solid rgba(214,140,0,.5);border-radius:16px;background:linear-gradient(165deg,#FFF6DD,#FFE29B);color:#5F3700;text-align:center;min-width:0}.ktl svg{width:28px;height:28px;color:#B5650A}.ktl b{font-size:14.5px;line-height:1.2}.ktl small{font-size:12px;line-height:1.25;font-weight:600}.ktl em{position:absolute;top:-8px;right:6px;font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#B30F63;color:#fff}.ktl.on{background:linear-gradient(165deg,#FFD869,#FFB02E);color:#3D2300;border-color:#B30F63;box-shadow:0 0 0 1.5px #B30F63,0 6px 16px rgba(214,140,0,.32)}.ktl.on svg{color:#8A1650}.ktV{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.ktv{min-height:40px;padding:0 13px;border-radius:99px;border:1.5px solid rgba(214,140,0,.5);background:var(--card);color:var(--ktg);font-weight:650;font-size:13.5px}.ktv.on{background:#5F3700;border-color:#5F3700;color:#FFE9B8}.ktk{--ktg:#7A4700}@media(prefers-color-scheme:dark){.ktk{--ktg:#FFD37A}.ktl{background:linear-gradient(165deg,rgba(255,190,70,.24),rgba(255,170,40,.12));color:#FFE2A6;border-color:rgba(255,190,70,.42)}.ktl svg{color:#FFC65C}.ktv.on{background:#FFC65C;border-color:#FFC65C;color:#3D2300}}' +
    '.ktQn{font-weight:700;margin:12px 0 2px;color:var(--kt)}.ktQ{display:flex;align-items:center;gap:12px;min-height:52px;border-top:1px solid var(--line)}.ktQ b{flex:1;min-width:0;font-weight:600}.ktQ label{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:14px}.ktQ input[type=number]{width:62px;height:42px;text-align:center;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:inherit;font:inherit;font-weight:700}.ktx.lon summary{color:#A35A00}@media(prefers-color-scheme:dark){.ktx.lon summary{color:#FFC65C}}' +
    '.ktn{border-left:4px solid #F2B02A;background:var(--card);border-radius:4px 14px 14px 4px;padding:8px 12px;font-size:14px;line-height:1.4;display:grid;gap:4px}.ktd2{font-size:14px;line-height:1.45}.ktd2>div{margin-bottom:4px;color:var(--muted)}.ktd2 summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center;color:var(--teal-d)}.mlink.ktd{color:var(--kt,#B30F63)}@media(prefers-color-scheme:dark){.mlink.ktd{color:#FF9CCB}}' +
    '.ktA{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px;margin-bottom:12px;border:1.5px solid var(--ktv);background:linear-gradient(var(--ktn),var(--ktn)),var(--card)}.ktA0{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#B30F63,#D9277F)}.ktA0 svg{width:22px;height:22px}.ktA1{flex:1 1 0;min-width:0}.ktA1 b{display:block;font-size:16px}.ktA1 small{display:block;color:var(--muted);line-height:1.4}.ktA2{display:flex;gap:8px;flex-wrap:wrap}@media(max-width:640px){.ktA2{flex:1 1 100%}.ktA2 .btn{flex:1 1 auto;padding:0 10px;font-size:14px;white-space:nowrap}}' +
    '.ktS{width:100%;max-width:640px;border-radius:22px 22px 0 0;padding:16px;max-height:92vh;max-height:92dvh;overflow:auto;overscroll-behavior:contain}.ktH{display:flex;align-items:center;gap:10px;margin-bottom:8px}.ktx{border-top:1px solid var(--line)}.ktx summary{display:flex;align-items:center;gap:10px;min-height:48px;cursor:pointer;color:var(--kt);list-style:none}.ktx summary::-webkit-details-marker{display:none}.ktx summary span{margin-left:auto;color:var(--muted);font-size:13px}.ktx summary svg{width:20px;height:20px}.ktm{background:var(--bg);border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:14px;line-height:1.5}.ktm em{display:block;font-style:normal;font-weight:700;font-size:12px;color:var(--kt);margin-bottom:4px}';
  document.head.appendChild(st);

  window.VXKT = { hop: hop, dangKy: dangKy, dep: dep, lai: lai, tuoi: function (S, ns) { if (S.ktr) { tuoi(S.ktr, ns); lai(S) } }, rieng: function (S) { return MT.concat(MK, CHU).indexOf(S.kt.t) >= 0 }, tin: tin, be: be, hen: hen, tab: tab, khoi: khoi, doi: doi, anh: anh, ANH: ANH, gan: gan, roi: roi, nut: nut, the: the, noi: { DIA_CHI: DC, HOTLINE: HL, TEN_CO_SO: NOI }, loc: function (L) { return L.filter(function (x) { return String(x.tieu_de || '').indexOf('KTR-') !== 0 }) }, _t: { T: T, laBe: laBe, mon: mon, bacM: bacM, nhaC: nhaC, bac: bac, nhan: nhan, ho: ho, cau: cau, pha: pha, viet: viet, mau: mau, goiY: goiY, moi: moi, nhac: nhac, tenVx: tenVx, benh: benh, noi: noi } }
})();
