/* LC TCQG HUB: gộp từ các module pager.js, lib-parse.js, asm.js, asm-lib.js, scan-engine.js, asm-scan.js, asm-hr.js, asm-img.js, asm-admin.js, asm-dot2.js, msg.js, icons.js (build 20261206a) */

/* ===== pager.js ===== */
/* PHÂN TRANG CHUNG: mọi bảng và danh sách thẻ trong màn chính đều tự có "số dòng mỗi trang" (10 / 15 / 20) và nút trang trước/sau.
 * Chạy sau mỗi lần vẽ màn hình (PGR.run). Không đổi dữ liệu: chỉ ẩn bớt dòng ngoài trang hiện tại. Bảng có thuộc tính data-nopg tự phân trang riêng (Kho Data).
 * Số dòng chọn được nhớ trên máy (localStorage). Trang hiện tại nhớ theo từng bảng; khi số dòng đổi (lọc, tìm) thì về trang 1. */
var PGR = (function () {
  var KEY = 'lc_pgsz', SIZES = [10, 15, 20, 30, 50, 100], st = {};
  function size() { var v = 15; try { v = Number(localStorage.getItem(KEY)) || 15 } catch (e) { } return SIZES.indexOf(v) >= 0 ? v : 15 }
  function setSize(n) { try { localStorage.setItem(KEY, String(n)) } catch (e) { } }
  function opts() { var s = size(); return SIZES.map(function (n) { return '<option value="' + n + '"' + (n === s ? ' selected' : '') + '>' + n + ' dòng</option>' }).join('') }
  function key(el, i) { var ths = [].slice.call(el.querySelectorAll('thead th')).map(function (t) { return t.textContent.trim() }).join(',').slice(0, 60); return (window.S ? S.page : '') + '|' + (ths || 'list' + i) }
  function run() {
    var root = document.getElementById('main'); if (!root) return;
    [].slice.call(root.querySelectorAll('.pgbar')).forEach(function (b) { b.remove() });
    var n = size(), items = [];
    [].slice.call(root.querySelectorAll('table:not([data-nopg])')).forEach(function (tb) { if (tb.closest('.pgskip')) return; var body = tb.tBodies[0]; if (!body) return; var rows = [].slice.call(body.rows).filter(function (r) { return !r.querySelector('td.empty') }); items.push({ el: tb.closest('.tw') || tb, rows: rows, k: key(tb, items.length) }) });
    [].slice.call(root.querySelectorAll('.list:not([data-nopg])')).forEach(function (l) { if (l.closest('.pgskip')) return; var rows = [].slice.call(l.children).filter(function (c) { return !c.classList.contains('empty') && !c.querySelector(':scope > .empty') }); items.push({ el: l, rows: rows, k: key(l, items.length) }) });
    items.forEach(function (it) {
      var total = it.rows.length, s = st[it.k] || (st[it.k] = { p: 1, n: total }); if (s.n !== total) { s.p = 1; s.n = total }
      var pages = Math.max(1, Math.ceil(total / n)); if (s.p > pages) s.p = pages;
      it.rows.forEach(function (r, i) { r.hidden = !(i >= (s.p - 1) * n && i < s.p * n) });
      if (total <= SIZES[0]) return;
      var a = (s.p - 1) * n + 1, b = Math.min(total, s.p * n), bar = document.createElement('div'); bar.className = 'pgbar'; bar.dataset.k = it.k;
      bar.innerHTML = '<span>Dòng ' + a + '–' + b + ' / ' + total + '</span><span class="sp"></span><label>Hiện <select data-pgsize>' + opts() + '</select></label><button class="btn b3" data-pgd="-1"' + (s.p <= 1 ? ' disabled' : '') + ' aria-label="Trang trước">‹</button><b>' + s.p + '/' + pages + '</b><button class="btn b3" data-pgd="1"' + (s.p >= pages ? ' disabled' : '') + ' aria-label="Trang sau">›</button>';
      it.el.insertAdjacentElement('afterend', bar)
    })
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pgd]'); if (!b) return; var bar = b.closest('.pgbar'), s = st[bar.dataset.k]; if (!s) return; s.p = Math.max(1, s.p + Number(b.dataset.pgd)); run()
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.hasAttribute || !t.hasAttribute('data-pgsize')) return; setSize(Number(t.value)); if (window.ST && window.S && S.page === 'a_kho') ST.pg = 1; if (typeof render === 'function') render()
  });
  var css = '.pgbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 8px 4px;font-size:13px;color:var(--muted)}.pgbar .sp{flex:1}.pgbar select{border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card);min-height:36px;font-size:13px}.pgbar .btn{min-height:36px;min-width:40px;padding:0 10px;font-size:16px}.pgbar b{min-width:44px;text-align:center;color:var(--ink)}';
  try { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s) } catch (e) { }
  return { run: run, size: size }
})();

;

/* ===== lib-parse.js ===== */
/* ĐỌC FILE EXCEL/CSV CHO THƯ VIỆN – cấu hình cột 7 khu + tìm dòng tiêu đề + chuẩn hóa + kiểm tra dòng.
 * Làm theo mô hình của KH-01 (đặc tả 02_DAC-TA-DUNG-LAI): tìm dòng tiêu đề trong 40 dòng đầu, ghép cột theo tên/alias (bỏ dấu, thường hóa),
 * đọc "kỳ áp dụng" ở đầu file, gộp ô merge, ngày Date -> yyyy-mm-dd (cộng 12 giờ), số tiền/%, chuẩn hóa biến về MỘT dạng {{TEN_BIEN}}.
 * Chạy được cả trong trình duyệt (window.LIBP) và Node (để kiểm thử bằng file thật). Server vẫn kiểm lại toàn bộ khi lưu. */
(function (root) {
  function bo(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() }
  /* SDT_NV = SĐT nhân viên (tự điền từ tài khoản); TEN_VACCINE = vaccine nhân viên đã chọn (tự điền); 5 biến còn lại là chỗ nhân viên điền tay trước khi gửi. */
  var VARS = ['XUNG_HO', 'XUNG_HO_HOA', 'TEN_NGUOI_LH', 'TEN_BE', 'TUOI', 'TEN_NV', 'TEN_CO_SO', 'DIA_CHI', 'GIO_MO_CUA', 'HOTLINE', 'SDT_NV', 'TEN_VACCINE', 'NGAY_TIEM', 'SO_MUI', 'NGAY_HEN', 'LINK_GOOGLE_MAPS', 'NOI_DUNG_PHAN_HOI'];
  /* biến cũ của KH-01 -> biến chuẩn (so sau khi bỏ dấu) */
  var VAR_MAP = { 'ten kh': 'TEN_NGUOI_LH', 'ten me': 'TEN_NGUOI_LH', 'ten khach': 'TEN_NGUOI_LH', 'ten khach hang': 'TEN_NGUOI_LH', 'ten phu huynh': 'TEN_NGUOI_LH', 'ten nguoi lien he': 'TEN_NGUOI_LH', 'ten khach hang chung': 'TEN_NGUOI_LH',
    'ten be': 'TEN_BE', 'ten nguoi tiem': 'TEN_BE', 'ten nv': 'TEN_NV', 'ten nhan vien': 'TEN_NV', 'ten tu van vien': 'TEN_NV', 'dia chi shop': 'DIA_CHI', 'dia chi': 'DIA_CHI', 'dia chi diem nhan dien': 'DIA_CHI',
    'hotline': 'HOTLINE', 'hotline bac si': 'HOTLINE', 'ten co so': 'TEN_CO_SO', 'ten shop': 'TEN_CO_SO' };

  /* ---- cấu hình 7 khu (k = tên cột lưu, nhan = tiêu đề file mẫu, alias = tiêu đề khác, bb = bắt buộc, kieu so|ngay, bien = ô nội dung tin, tuKy = ngày có thể lấy từ kỳ áp dụng) ---- */
  var CONFIG = {
    BANG_GIA: { ten: 'Bảng giá', moTa: 'Bảng giá vaccine mũi lẻ. Up thẳng file bảng giá gốc, hệ thống tự tìm dòng tiêu đề và kỳ áp dụng. Nguồn số cho tin nhắn.', cheDo: 'THAY_THE', cot: [
      { k: 'phong_benh', nhan: 'Phòng bệnh', alias: ['loai vaccine'] }, { k: 'ma_sp', nhan: 'Mã sản phẩm', alias: ['ma sp', 'ma hang'] },
      { k: 'ten_vaccine', nhan: 'Tên vaccine', alias: ['ten san pham', 'vaccine', 'ten hang hoa'], bb: 1 }, { k: 'hang', nhan: 'Hãng', alias: ['nha san xuat', 'hang san xuat', 'nuoc san xuat'] },
      { k: 'gia', nhan: 'Giá niêm yết', alias: ['gia', 'gia niem yet mui tiem', 'gia ban', 'don gia', 'gia mui le'], bb: 1, kieu: 'so' },
      { k: 'tu_ngay', nhan: 'Từ ngày', alias: ['ngay bat dau', 'tu ngay ap dung'], kieu: 'ngay', tuKy: 1 }, { k: 'den_ngay', nhan: 'Đến ngày', alias: ['ngay ket thuc', 'den ngay ap dung'], kieu: 'ngay', tuKy: 1 }, { k: 'ghi_chu', nhan: 'Ghi chú' }] },
    CTKM: { ten: 'CTKM tháng', moTa: 'Chương trình khuyến mại theo tháng. Up thẳng file CTKM gốc: hệ thống đọc phần "KM theo sản phẩm" (mũi lẻ, combo, gói). Cần có kỳ áp dụng ở đầu file hoặc cột ngày.', cheDo: 'BO_SUNG', ctkm: 1, cot: [
      { k: 'phan_loai', nhan: 'Phân loại', alias: [] }, { k: 'loai_vaccine', nhan: 'Loại vaccine', alias: [] }, { k: 'noi_dung_ct', nhan: 'Nội dung chương trình', alias: ['noi dung ct'] },
      { k: 'ma_sp', nhan: 'Mã sản phẩm', alias: ['ma sp'] }, { k: 'ten_sp', nhan: 'Tên sản phẩm', alias: ['ten vaccine'], bb: 1 }, { k: 'nha_sx', nhan: 'Nhà sản xuất', alias: ['hang'] },
      { k: 'gia_niem_yet', nhan: 'Giá niêm yết/mũi tiêm', alias: ['gia niem yet', 'gia niem yet mui tiem'], kieu: 'so' }, { k: 'sl_mui', nhan: 'SL mũi/gói', alias: ['sl mui', 'so luong mui'], kieu: 'so' },
      { k: 'gia_goc', nhan: 'Giá gốc', kieu: 'so' }, { k: 'khuyen_mai', nhan: 'Khuyến mãi/giảm giá', alias: ['khuyen mai', 'giam gia'], kieu: 'so', pc: 1 }, { k: 'gia_sau_km', nhan: 'Giá sau khuyến mãi', alias: ['gia sau km'], kieu: 'so' },
      { k: 'gia_1_mui', nhan: 'Giá 1 mũi (khi mua gói)', alias: ['gia 1 mui'], kieu: 'so' }, { k: 'phi_luu_tru', nhan: 'Phí lưu trữ vaccine', alias: ['phi luu tru'], kieu: 'so' }, { k: 'gia_thanh_toan', nhan: 'Giá thanh toán', kieu: 'so' },
      { k: 'pham_vi', nhan: 'Phạm vi áp dụng', alias: ['pham vi'] }, { k: 'tu_ngay', nhan: 'Ngày bắt đầu', alias: ['tu ngay'], kieu: 'ngay', tuKy: 1 }, { k: 'den_ngay', nhan: 'Ngày kết thúc', alias: ['den ngay'], kieu: 'ngay', tuKy: 1 }, { k: 'ghi_chu', nhan: 'Ghi chú' }, { k: 'nhom', nhan: 'Nhóm CT', alias: ['nhom ct'] }, { k: 'ten_chuong_trinh', nhan: 'Tên chương trình', alias: ['ten ct'] }, { k: 'km_kieu', nhan: 'Kiểu KM', alias: [] }] },
    MAU_TUOI: { ten: 'Mẫu Bầu và Nhi', moTa: 'Mẫu tin cho nhóm Bầu và Nhi theo giai đoạn và bước chăm sóc.', cheDo: 'BO_SUNG', cot: [
      { k: 'nhom_tuoi', nhan: 'Nhóm tuổi', bb: 1 }, { k: 'buoc', nhan: 'Bước chăm sóc', alias: ['buoc'] }, { k: 'kenh', nhan: 'Kênh' }, { k: 'ten_mau', nhan: 'Tên mẫu', bb: 1 }, { k: 'noi_dung', nhan: 'Nội dung', bb: 1, bien: 1 }, { k: 'ghi_chu', nhan: 'Ghi chú' }] },
    MAU_CHU_DE: { ten: 'Mẫu theo vaccine và độ tuổi', moTa: 'Mẫu tin theo từng vaccine/chủ đề, chia theo nhóm tuổi/đối tượng.', cheDo: 'BO_SUNG', cot: [
      { k: 'chu_de', nhan: 'Chủ đề', bb: 1 }, { k: 'nhom_ap_dung', nhan: 'Nhóm áp dụng' }, { k: 'ten_mau', nhan: 'Tên mẫu', bb: 1 }, { k: 'noi_dung', nhan: 'Nội dung', bb: 1, bien: 1 }, { k: 'thu_tu', nhan: 'Thứ tự', kieu: 'so' }, { k: 'ghi_chu', nhan: 'Ghi chú' }] },
    MAU_SAU_TIEM: { ten: 'Mẫu CSKH sau tiêm', moTa: 'Mẫu tin chăm sóc sau tiêm (hỏi thăm, dặn dò theo vaccine).', cheDo: 'BO_SUNG', cot: [
      { k: 'ma_mau', nhan: 'Mã mẫu' }, { k: 'nhom_mau', nhan: 'Nhóm mẫu' }, { k: 'vaccine', nhan: 'Vaccine' }, { k: 'thoi_diem', nhan: 'Thời điểm' }, { k: 'doi_tuong', nhan: 'Đối tượng' }, { k: 'kenh', nhan: 'Kênh' }, { k: 'dieu_kien', nhan: 'Điều kiện sử dụng', alias: ['dieu kien'] },
      { k: 'noi_dung', nhan: 'Nội dung tin nhắn', alias: ['noi dung', 'noi dung tin'], bb: 1, bien: 1 }, { k: 'ten_mau', nhan: 'Tên mẫu', bb: 1 }, { k: 'ghi_chu', nhan: 'Ghi chú' }] },
    MAU_CHUNG: { ten: 'Mẫu tin chung', moTa: 'Kho tin nhắn mẫu chung (kết bạn, chăm sóc sau tiêm, vaccine…) dùng tự do.', cheDo: 'THAY_THE', cot: [
      { k: 'ma_tin', nhan: 'Mã tin', alias: ['ma'], bb: 1 }, { k: 'ten_ngan', nhan: 'Tên ngắn' }, { k: 'chu_de', nhan: 'Chủ đề' }, { k: 'ap_dung', nhan: 'Áp dụng cho', alias: ['ap dung'] }, { k: 'noi_dung', nhan: 'Nội dung', alias: ['tin nhan'], bb: 1, bien: 1 },
      { k: 'ma_anh', nhan: 'Mã ảnh' }, { k: 'anh_salechat', nhan: 'Ảnh Salechat', alias: ['duong dan anh'] }, { k: 'thu_tu', nhan: 'Thứ tự', kieu: 'so' }, { k: 'ghi_chu', nhan: 'Ghi chú' }] },
    NGUY_CO: { ten: 'Nguy cơ & đường lây', moTa: 'Nguy cơ, đường lây và điểm cần nhớ theo từng bệnh. Nhân viên bật "Kèm nguy cơ" để chèn vào tin tư vấn.', cheDo: 'THAY_THE', cot: [
      { k: 'benh', nhan: 'Bệnh', bb: 1 }, { k: 'vaccine_ap_dung', nhan: 'Vaccine áp dụng', alias: ['vaccine'] }, { k: 'nguy_co', nhan: 'Nguy cơ', bb: 1, bien: 1 }, { k: 'lay_qua', nhan: 'Lây qua' }, { k: 'diem_can_nho', nhan: 'Điểm cần nhớ' },
      { k: 'tac_nhan', nhan: 'Tác nhân' }, { k: 'trieu_chung', nhan: 'Triệu chứng điển hình', alias: ['trieu chung'] }, { k: 'mua_vung', nhan: 'Mùa cao điểm & vùng miền', alias: ['mua cao diem'] }, { k: 'ghi_chu', nhan: 'Ghi chú' }] }
  };
  /* PHÁC ĐỒ & TỪ ĐIỂN VACCINE (Hải 24/11): mỗi dòng 1 vaccine (tên thương mại). Theo mẫu file KH-01 "UP_PHAC_DO" (ten_vaccine, phong_benh, tuoi_bat_dau_ngay, tuoi_ket_thuc_ngay, so_mui, khoang_cach_ngay, noi_dung_tu_van, luu_y, ghi_chu)
   * và thêm cột cho từ điển tra cứu (nước SX, độ tuổi chỉ định, chống chỉ định, phản ứng sau tiêm, nhóm vaccine chuẩn).
   * File cũ ghi tuổi + nước SX chung trong "Lưu ý" ("6 tuần - 24 tháng · SX: Pháp"): app tự tách ra; tuổi kết thúc để trống thì tự suy từ chữ độ tuổi (có ghi chú để bác sĩ xác nhận). */
  function ageEnd(t) {
    var s = String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'), re = /(?:[-–]|<|duoi)\s*(?:tron\s*)?(?:<\s*)?(\d+)\s*(tuan|thang|tuoi)/g, m, last = null;
    while ((m = re.exec(s))) last = m; if (!last) return null;
    var n = Number(last[1]), u = last[2]; return u === 'tuan' ? n * 7 : u === 'thang' ? Math.round(n * 30.4375) : Math.round(n * 365.25)
  }
  CONFIG.PHAC_DO = { ten: 'Phác đồ & từ điển vaccine', moTa: 'Mỗi dòng một vaccine (tên thương mại): nhóm bệnh, tuổi, phác đồ, nước sản xuất, chống chỉ định, phản ứng sau tiêm. App dùng để gợi ý "vaccine đã đến tuổi", làm nút Từ điển vaccine cho nhân viên và nối đúng tư vấn, nguy cơ, khuyến mãi theo vaccine.', cheDo: 'THAY_THE',
    hau: function (o) {
      /* File từ NotebookLM: tên đánh số "12. Bexsero" → bỏ số thứ tự; ký tự Hán lọt vào chữ ("Viêm脑") → "não" */
      Object.keys(o).forEach(function (k) { if (typeof o[k] === 'string') o[k] = o[k].replace(/\s*脑/g, " não") });
      if (o.ten_vaccine) o.ten_vaccine = String(o.ten_vaccine).replace(/^\s*\d+\s*[.)]\s+/, '').trim();
      var lu = String(o.luu_y || ''), m = /\s*[·•]\s*SX:\s*([^·\n]+?)\s*$/i.exec(lu);
      if (m) { if (!o.nuoc_sx) o.nuoc_sx = m[1].trim(); lu = lu.slice(0, m.index).trim() }
      lu = lu.replace(/^\*\s*/, '').trim(); if (lu && !o.do_tuoi) o.do_tuoi = lu;
      if (o.tuoi_ket_thuc_ngay === undefined || o.tuoi_ket_thuc_ngay === null || o.tuoi_ket_thuc_ngay === '') { var e = ageEnd(o.do_tuoi || lu); if (e != null && e > (Number(o.tuoi_bat_dau_ngay) || 0)) { o.tuoi_ket_thuc_ngay = e; o.ghi_chu = (o.ghi_chu ? o.ghi_chu + ' · ' : '') + 'Tuổi kết thúc tự suy từ độ tuổi chỉ định, cần bác sĩ xác nhận' } }
    },
    cot: [
      { k: 'ten_vaccine', nhan: 'Tên vaccine', alias: ['vaccine', 'ten thuong mai', 'ten vac xin', 'stt ten vaccine', 'stt ten thuong mai'], bb: 1 }, { k: 'phong_benh', nhan: 'Phòng bệnh', alias: ['nhom benh', 'benh phong ngua', 'benh'], bb: 1 },
      { k: 'nhom_vaccine', nhan: 'Nhóm vaccine chuẩn', alias: ['nhom vaccine', 'nhom chuan'] },
      { k: 'tuoi_bat_dau_ngay', nhan: 'Tuổi bắt đầu (ngày)', alias: ['tuoi bat dau', 'tuoi toi thieu ngay', 'tu ngay tuoi'], bb: 1, kieu: 'so' }, { k: 'tuoi_ket_thuc_ngay', nhan: 'Tuổi kết thúc (ngày)', alias: ['tuoi ket thuc', 'tuoi toi da ngay'], kieu: 'so' },
      { k: 'so_mui', nhan: 'Số mũi', alias: ['so mui theo phac do'] }, { k: 'khoang_cach_ngay', nhan: 'Khoảng cách giữa các mũi (ngày)', alias: ['khoang cach', 'khoang cach giua cac mui', 'lich tiem'] },
      { k: 'noi_dung_tu_van', nhan: 'Nội dung tư vấn / phác đồ', alias: ['noi dung tu van', 'phac do', 'phac do tham khao', 'tu van'], bien: 1 },
      { k: 'luu_y', nhan: 'Lưu ý', alias: ['luu y chuyen mon'] }, { k: 'nuoc_sx', nhan: 'Nước sản xuất', alias: ['xuat xu', 'nuoc san xuat', 'nsx'] }, { k: 'do_tuoi', nhan: 'Độ tuổi chỉ định', alias: ['do tuoi', 'chi dinh', 'do tuoi chi dinh', 'doi tuong'] },
      { k: 'chong_chi_dinh', nhan: 'Chống chỉ định / thận trọng', alias: ['chong chi dinh', 'than trong'] }, { k: 'phan_ung', nhan: 'Phản ứng sau tiêm thường gặp', alias: ['phan ung sau tiem', 'tac dung phu', 'phan ung'] }, { k: 'ghi_chu', nhan: 'Ghi chú', alias: ['ghi chu nguon nguon chua neu can y kien bs', 'ghi chu nguon', 'nguon'] }] };
  /* HỎI ĐÁP & XỬ LÝ TỪ CHỐI (Hải 25/11): mỗi dòng một tình huống khách hỏi hoặc từ chối + cách trả lời. "Nhóm vaccine" ghi tên vaccine, nhóm (6 trong 1, Phế cầu…) hoặc "Chung" (áp dụng mọi vaccine). Hiện trong Từ điển vaccine của nhân viên. */
  CONFIG.HOI_DAP = { ten: 'Hỏi đáp & xử lý từ chối', moTa: 'Mỗi dòng một tình huống: khách hỏi hoặc từ chối, kèm cách trả lời. Cột Nhóm vaccine ghi tên vaccine hoặc nhóm (6 trong 1, Phế cầu…), ghi "Chung" nếu áp dụng mọi vaccine. Nhân viên xem trong Từ điển vaccine.', cheDo: 'THAY_THE',
    cot: [
      { k: 'nhom_vaccine', nhan: 'Nhóm vaccine / Vaccine', alias: ['nhom vaccine', 'vaccine', 'ten vaccine', 'nhom vaccine chuan', 'nhom'] }, { k: 'loai', nhan: 'Loại (Hỏi đáp / Từ chối)', alias: ['loai', 'phan loai', 'loai tinh huong'] },
      { k: 'tinh_huong', nhan: 'Khách hỏi / khách nói', alias: ['cau hoi', 'khach hoi', 'khach noi', 'tinh huong', 'ly do tu choi', 'van de'], bb: 1 }, { k: 'tra_loi', nhan: 'Cách trả lời', alias: ['cau tra loi', 'tra loi', 'cach xu ly', 'xu ly', 'goi y tra loi', 'kich ban'], bb: 1, bien: 1 },
      { k: 'luu_y', nhan: 'Lưu ý', alias: ['luu y chuyen mon'] }, { k: 'nguon', nhan: 'Nguồn', alias: ['nguon tai lieu', 'tai lieu'] }, { k: 'ghi_chu', nhan: 'Ghi chú' }] };
  var ORDER = ['BANG_GIA', 'CTKM', 'MAU_TUOI', 'MAU_CHU_DE', 'MAU_SAU_TIEM', 'MAU_CHUNG', 'NGUY_CO', 'PHAC_DO', 'HOI_DAP'];

  function p2(n) { return n < 10 ? '0' + n : '' + n }
  function isoDate(d) { var t = new Date(d.getTime() + 12 * 3600e3); return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()) }
  function cs(v) { if (v == null) return ''; if (v instanceof Date) return isoDate(v); return String(v).trim() }
  function toNum(v) {
    if (v == null || v === '') return null; if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).replace(/[₫đĐ*\s]|VND|vnd/g, ''); if (!s) return null; var pct = /%$/.test(s); s = s.replace('%', '');
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, ''); else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.'); else if (/,/.test(s) && /\./.test(s)) s = s.replace(/,/g, '');
    var n = Number(s); if (!isFinite(n)) return NaN; return pct ? n / 100 : n
  }
  function toDate(v) {
    if (v == null || v === '') return null; if (v instanceof Date) return isoDate(v); var s = String(v).trim(), m;
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) return m[3] + '-' + p2(+m[2]) + '-' + p2(+m[1]);
    return s
  }
  /* chuẩn hóa biến về {{TEN_BIEN}}; trả {t, lat:[biến lạ]} */
  function normVars(t) {
    t = String(t == null ? '' : t);
    function rep(m, inner) { var k = VAR_MAP[bo(inner)]; return k ? '{{' + k + '}}' : m }
    t = t.replace(/\{\{([^{}\n]{1,40})\}\}/g, function (m, i) { var u = i.trim().toUpperCase(); if (VARS.indexOf(u) >= 0) return '{{' + u + '}}'; var k = VAR_MAP[bo(i)] || (u === 'TEN_KHACH' ? 'TEN_NGUOI_LH' : u === 'TEN_NGUOI_TIEM' ? 'TEN_BE' : u === 'TEN_NHAN_VIEN' ? 'TEN_NV' : u === 'DIA_CHI_DIEM_NHAN_DIEN' ? 'DIA_CHI' : u === 'HOTLINE_BAC_SI' ? 'HOTLINE' : ''); return k ? '{{' + k + '}}' : m });
    t = t.replace(/\[([^\[\]\n]{1,40})\]/g, rep).replace(/<([^<>\n]{1,40})>/g, rep);
    return t
  }
  function lat(t) {
    var o = [], r, re = /\{\{([^{}\n]*)\}\}/g; while ((r = re.exec(t))) if (VARS.indexOf(r[1]) < 0) o.push('{{' + r[1] + '}}');
    re = /\[([A-ZÀ-Ỹ][A-ZÀ-Ỹ0-9 _]{2,30})\]/g; while ((r = re.exec(t))) o.push('[' + r[1] + ']'); return o
  }
  /* kiểm tra 1 dòng (bản sao của hàm kiểm trên máy chủ) -> {thieu:[], canh:[]} */
  function check(loai, row) {
    var cfg = CONFIG[loai], th = [], ca = [];
    cfg.cot.forEach(function (c) {
      var v = row[c.k], s = v == null ? '' : String(v).trim();
      if (c.bb && s === '') th.push('Thiếu ' + c.nhan);
      if (s !== '') {
        if (c.kieu === 'so' && !/^-?\d+(\.\d+)?$/.test(s)) th.push(c.nhan + ' không phải số');
        if (c.kieu === 'ngay' && !/^\d{4}-\d{2}-\d{2}$/.test(s)) th.push(c.nhan + ' không phải ngày');
        if (s.length > 5000) th.push(c.nhan + ' quá 5000 ký tự');
        var L = lat(s); if (L.length) ca.push('Biến lạ: ' + L.slice(0, 3).join(', '));
        if (/\.{3,}|…/.test(s) && c.bien) ca.push('Còn chỗ trống "…" cần điền tay');
      }
    });
    return { thieu: th, canh: ca.filter(function (x, i) { return ca.indexOf(x) === i }) }
  }

  /* ---- tìm dòng tiêu đề ---- */
  function colSets(cols) { return cols.map(function (c) { var set = {}; set[bo(c.nhan)] = 1; set[bo(c.k)] = 1; (c.alias || []).forEach(function (a) { set[bo(a)] = 1 }); return { c: c, set: set } }) }
  function findHeader(aoa, cols) {
    var g = colSets(cols), best = null;
    for (var r = 0; r < Math.min(aoa.length, 40); r++) {
      var map = {}, taken = {}, n = 0, row = aoa[r] || [];
      g.forEach(function (x) { for (var j = 0; j < row.length; j++) { if (!taken[j] && row[j] != null && x.set[bo(row[j])]) { map[x.c.k] = j; taken[j] = 1; n++; break } } });
      if (!best || n > best.n) best = { r: r, map: map, n: n };
    }
    return best || { r: 0, map: {}, n: 0 }
  }
  function kyOf(aoa, upto) {
    var out = { ten: '', tu: null, den: null };
    for (var r = 0; r < Math.min(upto, 30); r++) (aoa[r] || []).forEach(function (v) {
      var s = cs(v); if (!s) return; var m;
      if (!out.ten && (m = s.match(/Tên chương trình\s*:?\s*(.+)/i))) out.ten = m[1].trim();
      if (!out.tu && (m = s.match(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{4}))?\s*(?:đến|->|→|-|–)\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/i))) {
        var y2 = +m[6], y1 = m[3] ? +m[3] : y2; out.tu = y1 + '-' + p2(+m[2]) + '-' + p2(+m[1]); out.den = y2 + '-' + p2(+m[5]) + '-' + p2(+m[4]);
      }
    });
    return out
  }
  function emptyRow(r) { return !(r || []).some(function (v) { return v != null && String(v).trim() !== '' }) }

  /* ---- đọc chung ---- */
  function parse(loai, aoa) {
    var cfg = CONFIG[loai], cols = cfg.cot, hd = findHeader(aoa, cols);
    var thieu = cols.filter(function (c) { return c.bb && hd.map[c.k] === undefined && !c.tuKy });
    if (!hd.n || thieu.length) return { loi: 'Không tìm thấy cột bắt buộc: ' + thieu.map(function (c) { return c.nhan }).join(', ') + ' (khớp ' + hd.n + ' cột ở dòng ' + (hd.r + 1) + '). Các cột đọc được ở dòng đó: ' + (aoa[hd.r] || []).filter(function (v) { return v != null && String(v).trim() !== '' }).slice(0, 12).map(cs).join(' | ') };
    var ky = kyOf(aoa, hd.r), rows = [], boQua = [], cur = {}, prog = 0, curProg = null, sec = null, secCond = '';
    for (var r = hd.r + 1; r < aoa.length; r++) {
      var src = aoa[r] || []; if (emptyRow(src)) continue;
      if (cfg.ctkm) {
        var first = cs(src.filter(function (v) { return v != null && String(v).trim() !== '' })[0]);
        if (/^\d+\s*\/\s*\S/.test(first) && r > hd.r + 1) { sec = { nhom: 'N' + p2(++prog), title: first.replace(/^\d+\s*\/\s*/, '').trim() }; secCond = ''; continue }
        if (sec) {   /* các mục sau "2/ …", "3/ …": quà tặng, KOL, vòng quay → nhóm "Ưu đãi chung" (đọc gần đúng) */
          var cells = src.map(cs), nz = cells.filter(Boolean).length, hw = cells.filter(function (x) { return /thời gian áp dụng|tên sản phẩm|tên sp|tên quà|thể lệ|giá trị bill|ghi chú|điều kiện áp dụng|phạm vi/i.test(x) }).length;
          if (hw >= 2) { if (/^quà tặng/i.test(cells[2])) secCond = cells[2]; continue }
          if (cells[2]) secCond = cells[2];
          var name = ''; [4, 5, 3].some(function (i) { var x = cells[i]; if (x && !/^'?\d{5,}/.test(x) && !/^(từ|đến|áp dụng)\b/i.test(x)) { name = x; return true } return false });
          if (!name && nz <= 3) name = cells[2];
          if (!name) { boQua.push({ dong: r + 1, ly_do: 'Mục ' + sec.title + ': dòng không có tên quà' }); continue }
          var g = { nhom: sec.nhom, phan_loai: 'Ưu đãi chung', loai_vaccine: sec.title, noi_dung_ct: secCond, ten_sp: name, ghi_chu: cells.filter(function (x) { return x && x !== name && x !== secCond }).join(' · ').slice(0, 300), tu_ngay: ky.tu || undefined, den_ngay: ky.den || undefined, _dong: r + 1, _uudai: 1 };
          if (/^'?\d{5,}/.test(cells[3] || '')) g.ma_sp = cells[3].replace(/'/g, ''); if (ky.ten) g.ten_chuong_trinh = ky.ten;
          rows.push(g); continue
        }
      }
      var o = {};
      cols.forEach(function (c) {
        if (hd.map[c.k] === undefined) return; var v = src[hd.map[c.k]], val;
        if (c.kieu === 'so') { val = toNum(v); if (val !== null && c.pc && val > 0 && val < 1) o.km_kieu = 'PHAN_TRAM' } else if (c.kieu === 'ngay') val = toDate(v); else val = cs(v);
        if (c.bien && typeof val === 'string') val = normVars(val);
        if (val !== null && val !== '' && !(typeof val === 'number' && isNaN(val))) o[c.k] = val; else if (typeof val === 'number' && isNaN(val)) o[c.k] = String(cs(v));
      });
      if (cfg.ctkm) {
        if (o.phan_loai) { prog++; curProg = { nhom: 'N' + p2(prog), phan_loai: o.phan_loai, loai_vaccine: o.loai_vaccine || '', noi_dung_ct: o.noi_dung_ct || '' }; }
        if (!curProg) { boQua.push({ dong: r + 1, ly_do: 'Chưa thuộc chương trình nào' }); continue }
        if (!o.ten_sp) { boQua.push({ dong: r + 1, ly_do: 'Không có tên sản phẩm' }); continue }
        o.nhom = curProg.nhom; o.phan_loai = curProg.phan_loai; if (!o.loai_vaccine) o.loai_vaccine = curProg.loai_vaccine; if (!o.noi_dung_ct) o.noi_dung_ct = curProg.noi_dung_ct;
        if (ky.ten) o.ten_chuong_trinh = ky.ten; if (!o.km_kieu && o.khuyen_mai > 0 && o.khuyen_mai < 1) o.km_kieu = 'PHAN_TRAM';
      } else {
        cols.forEach(function (c) { if (c.fill === 'tiep') { if (o[c.k] === undefined && cur[c.k] !== undefined) o[c.k] = cur[c.k]; else if (o[c.k] !== undefined) cur[c.k] = o[c.k] } });
        var hasBB = cols.some(function (c) { return c.bb && o[c.k] !== undefined }), nonEmpty = src.filter(function (v) { return v != null && String(v).trim() !== '' }).length;
        if (!hasBB && nonEmpty <= 2) { boQua.push({ dong: r + 1, ly_do: 'Dòng ghi chú, không có dữ liệu chính' }); continue }
      }
      cols.forEach(function (c) { if (c.tuKy && o[c.k] === undefined && ky[c.k === 'tu_ngay' ? 'tu' : 'den']) o[c.k] = ky[c.k === 'tu_ngay' ? 'tu' : 'den'] });
      /* file từ NotebookLM đôi khi lọt ký tự Hán "脑" (não) vào chữ Việt: sửa cho mọi khu */
      Object.keys(o).forEach(function (k) { if (typeof o[k] === 'string' && o[k].indexOf('脑') >= 0) o[k] = o[k].replace(/\s*脑/g, ' não') });
      if (cfg.hau) cfg.hau(o);
      o._dong = r + 1; rows.push(o);
    }
    var tong = rows.length, bad = 0;
    rows.forEach(function (o) { var ck = check(loai, o); o._thieu = ck.thieu; o._canh = ck.canh; if (o._uudai) o._canh.push('Ưu đãi chung: đọc gần đúng, hãy xem lại'); if (ck.thieu.length) bad++ });
    return { rows: rows, ky: ky, boQua: boQua, tong: tong, thieu: bad, hopLe: tong - bad, dongTieuDe: hd.r + 1 }
  }

  /* ---- chọn sheet phù hợp nhất trong workbook (XLSX = thư viện SheetJS) ---- */
  function sheetAoa(XLSX, ws, merge) {
    var aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, blankrows: true });
    if (merge && ws['!merges']) ws['!merges'].forEach(function (m) {
      var v = (aoa[m.s.r] || [])[m.s.c]; if (v == null) return;
      for (var r = m.s.r; r <= m.e.r; r++) { aoa[r] = aoa[r] || []; for (var c = m.s.c; c <= m.e.c; c++) if (aoa[r][c] == null) aoa[r][c] = v }
    });
    return aoa
  }
  function fromWorkbook(XLSX, wb, loai) {
    var cfg = CONFIG[loai], best = null;
    wb.SheetNames.forEach(function (n) {
      var aoa = sheetAoa(XLSX, wb.Sheets[n], !cfg.ctkm), hd = findHeader(aoa, cfg.cot);
      if (!best || hd.n > best.n) best = { n: hd.n, name: n, aoa: aoa }
    });
    if (!best) return { loi: 'File không có sheet nào.' };
    var p = parse(loai, best.aoa); p.sheet = best.name; return p
  }
  /* file mẫu: sheet DU_LIEU (chỉ dòng tiêu đề) + HUONG_DAN (cột, bắt buộc, kiểu, ghi chú) */
  function templateAoa(loai) {
    var cfg = CONFIG[loai];
    return { du_lieu: [cfg.cot.map(function (c) { return c.nhan })], huong_dan: [['Cột', 'Bắt buộc', 'Kiểu', 'Ghi chú']].concat(cfg.cot.map(function (c) { return [c.nhan, c.bb ? 'Có' : '', c.kieu === 'so' ? 'Số' : c.kieu === 'ngay' ? 'Ngày' : 'Chữ', c.bien ? 'Biến trong tin dùng dạng {{TEN_BIEN}}: ' + VARS.join(', ') : (c.tuKy ? 'Có thể bỏ trống nếu file có kỳ áp dụng ở đầu' : '')] })) }
  }
  root.LIBP = { bo: bo, CONFIG: CONFIG, ORDER: ORDER, VARS: VARS, parse: parse, check: check, normVars: normVars, fromWorkbook: fromWorkbook, templateAoa: templateAoa, findHeader: findHeader };
  if (typeof module !== 'undefined') module.exports = root.LIBP;
})(typeof window !== 'undefined' ? window : globalThis);

;

/* ===== asm.js ===== */
/* MÀN ASM (bản thử) – dùng chung khung và dữ liệu với index.html (D, ME, S, rest, rpc, load, esc, ic, toast, ...).
 * ASM = giám đốc kinh doanh khu vực: xem toàn bộ, giao Data (đích danh hoặc cả Shop), bật quyền cho Quản lý chia, thu hồi, nạp khách, xuất dữ liệu.
 * Mọi thao tác ghi qua hàm RPC của cơ sở dữ liệu (chỉ vai trò ASM gọi được). Bản thử: dữ liệu giả, tính tổng hợp ngay trên máy (đủ cho vài trăm dòng). */
var ASM = (function () {
  IC.upload = '<path d="M12 16V4m0 0-4 4m4-4 4 4M5 20h14"/>'; IC.download = '<path d="M12 4v12m0 0-4-4m4 4 4-4M5 20h14"/>'; IC.swap = '<path d="M7 7h12l-3-3M17 17H5l3 3"/>'; IC.book = '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>'; IC.shop = '<path d="M4 9 5.5 4h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/>';
  IC.trash = '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'; IC.more = '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'; IC.shield = '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>';
  var NAV = [['a_tq', 'Tổng quan', 'home'], ['a_bc', 'Báo cáo', 'chart'], ['a_kho', 'Kho Data', 'list'], ['a_pc', 'Phân công Data', 'swap'], ['a_nap', 'Nạp khách', 'upload'], ['a_xoa', 'Xoá data', 'trash'], ['a_tk', 'Nhân sự & tài khoản', 'team'], ['a_tl', 'Thư viện', 'book'], ['a_pd', 'Phác đồ', 'shield'], ['a_nv', 'Kiểm tra gọi & nhắn', 'shield'], ['a_cf', 'Cấu hình ghi nhận', 'shield'], ['acc', 'Của tôi', 'user']];
  var MOBILE = ['a_tq', 'a_kho', 'a_pc', 'a_tk'];
  var X = { pages: {}, binders: [], u: {} };
  var ST = { shop: '', band: '', f: '', q: '', pg: 1, sel: {}, selAll: false, imp: null, bcShop: '', bcSt: '', bcCd: '', pcTab: 'chia', hOpen: {}, hPg: 1 };
  function PAGEN() { return PGR.size() }
  function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d }
  /* Quá hạn gọi của Data TCQG: quy tắc chung treData trong index.html (đã hẹn thì quá ngày hẹn, chưa hẹn thì mốc D+1, D+3, D+7 từ ngày giao) */
  function overdueDays(t) { return treData(t) }
  var AGC = {}, AGD = ''; function ageMonths(c) { var k = c && c.ngay_sinh; if (!k) return null; var t = new Date().toDateString(); if (t !== AGD) { AGD = t; AGC = {} } return k in AGC ? AGC[k] : (AGC[k] = ageMonths1(c)) }
  function ageMonths1(c) { var b = new Date(c.ngay_sinh + 'T00:00:00'); var n = new Date(); return (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth() - (n.getDate() < b.getDate() ? 1 : 0) }
  function ageTxt(c) { var m = ageMonths(c); if (m === null) return ''; return m < 24 ? Math.max(0, m) + ' tháng' : Math.floor(m / 12) + ' tuổi' }
  var BANDS = [['', 'Mọi độ tuổi'], ['0', 'Dưới 2 tháng'], ['1', '2 – 6 tháng'], ['2', '6 – 12 tháng'], ['3', '1 – 2 tuổi'], ['4', '2 – 5 tuổi'], ['5', 'Trên 5 tuổi']];
  function bandOf(c) { var m = ageMonths(c); if (m === null) return ''; return m < 2 ? '0' : m < 6 ? '1' : m < 12 ? '2' : m < 24 ? '3' : m < 60 ? '4' : '5' }

  /* Nhóm tuổi cho Kho Data (Đợt 4). Tuổi tròn: chưa đủ tháng/năm thì vẫn là tuổi cũ (9 tháng 10 ngày = 9 tháng, dưới 1 tuổi).
     Dưới 1 tuổi chia theo tháng, từ 1 tuổi tách từng tuổi đến 17, rồi 18 tuổi trở lên. [mã, tên, ghi chú, từ tháng, đến dưới tháng] */
  var AGE = [['m0', 'Dưới 2 tháng', '0–1 tháng', 0, 2], ['m2', '2 – 5 tháng', '', 2, 6], ['m6', '6 – 11 tháng', '', 6, 12]];
  for (var yy = 1; yy <= 17; yy++) AGE.push(['y' + yy, yy + ' tuổi', yy === 1 ? '12–23 tháng' : yy === 9 ? 'mốc HPV 9–14' : yy === 15 ? 'mốc HPV 15+' : '', yy * 12, (yy + 1) * 12]);
  AGE.push(['y18', '18 tuổi trở lên', '', 216, 1e9], ['na', 'Không rõ tuổi', '', null, null]);
  var AGEM = [['Dưới 1 tuổi', 0, 0], ['1 – 4 tuổi', 1, 4], ['5 – 8 tuổi', 5, 8], ['9 – 14 tuổi · HPV', 9, 14], ['15 tuổi trở lên', 15, null]];
  function ageKey(c) { var m = ageMonths(c); if (m === null || isNaN(m) || m < 0) return 'na'; for (var i = 0; i < AGE.length - 1; i++) if (m < AGE[i][4]) return AGE[i][0]; return 'na' }
  function ageRng() { var a = ST.aFrom === '' || ST.aFrom == null ? null : Number(ST.aFrom), b = ST.aTo === '' || ST.aTo == null ? null : Number(ST.aTo); if (a != null && b != null && a > b) { var t = a; a = b; b = t } return a == null && b == null ? null : [a, b] }
  function inAgeRange(c) { var g = ageRng(); if (!g) return true; var m = ageMonths(c); if (m === null || isNaN(m) || m < 0) return false; var y = Math.floor(m / 12); return (g[0] == null || y >= g[0]) && (g[1] == null || y <= g[1]) }
  function shops() { return Object.keys(D.shops).map(function (k) { return D.shops[k] }).filter(function (s) { return s.trang_thai === 'HOAT_DONG' }).sort(function (a, b) { return a.ma_shop.localeCompare(b.ma_shop) }) }
  function staffOf(id) { return Object.keys(D.acc).map(function (k) { return D.acc[k] }).filter(function (a) { return a.id_shop === id && a.trang_thai === 'HOAT_DONG' && (a.vai_tro === 'NHAN_VIEN' || a.vai_tro === 'QUAN_LY') }) }
  function qlOf(id) { var q = staffOf(id).filter(function (a) { return a.vai_tro === 'QUAN_LY' }).map(function (a) { return a.ho_ten }); return q.length ? q.join(', ') : '–' }
  function turnsByCust() { var m = {}; D.turns.forEach(function (t) { if (t.an_nv && t.trang_thai === 'THU_HOI') return; /* đã gỡ khỏi màn nhân viên: khách coi như ở kho */ (m[t.ma_khach] = m[t.ma_khach] || []).push(t) }); return m }
  function custState(ts) { if (!ts || !ts.length) return 'kho'; return ts.some(open_) ? 'dang' : 'xong' }
  function yes(t) { return tdt(t) }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0 }
  function chuDeOf(t) { return t.ma_chu_de || (D.runs[t.ma_lan_pc] || {}).ma_chu_de || '' }
  function topicsAll() { return D.dm ? Object.keys(D.dm).map(function (k) { return D.dm[k] }).filter(function (c) { return c.loai === 'CHU_DE' }) : [] }
  /* 23/12: khách đang ở bước nào, mọi màn dùng chung một cách đếm: chua, dang, hen, xong (lượt đã thu hồi: thu). tt = bảng bước của Data TCQG lấy từ tttc.js */
  function buocT(t, tt) { return t.trang_thai === 'THU_HOI' ? 'thu' : (tt && tt[t.ma_luot]) || (t.trang_thai === 'HOAN_THANH' ? 'xong' : t.trang_thai === 'DANG_XU_LY' ? 'dang' : 'chua') }
  function buocTT() { return (vxThem() || {}).tt || {} }
  function stTag(b) { var x = VX_TT[b]; return '<span class="tag ' + x[0] + '">' + x[1] + '</span>' }
  function lastRes(t) {
    var xs = D.tt.filter(function (x) { return x.ma_luot === t.ma_luot && !x.huy_luc && x.vong != null }), x = xs[xs.length - 1], rr = x ? (D.rr || []).filter(function (r) { return r.ma === x.ma_kq_goi })[0] : null;
    return { n: xs.length, ten: rr ? rr.ten : (x ? x.ma_kq_goi || '' : ((cat(t.ma_ket_qua) || {}).ten || '')), hen: (x && x.ngay_hen) || '', vac: (x && x.ten_vaccine) || '', nd: x && window.LSNDG ? LSNDG(x) : '' }
  }
  /* Hộp thoại danh sách: nhóm lọc dạng chip, phân trang 10 dòng, tải CSV. o = {title, sub, cols, items, row(it)->[ô HTML], groups:[[mã, nhãn, hàm lọc]], g, csv:{name, head, row(it)->[giá trị]}, chieu, chon: phần tóm tắt trực quan ở trên, bấm để lọc (bieu-do.js)}; title, sub có thể là hàm(phần đang chọn, số khách, nhóm, danh sách).
     28/12: groups hiện thành hàng số liên quan ở trên; nhóm có phần thứ tư {an: ẩn tới khi được chọn, n: hàm(phần đang chọn) cho số đúng khi danh sách tải thiếu}; tat: tên nhóm đầu; nhip(phần đang chọn, nhóm) trả sóng theo ngày (VXBD.nhip) */
  function listModal(o) {
    var st = { g: o.g || '', p: 1 }, CH = o.chieu || [], T = VXBD.tomMoi(o.chon), d = document.createElement('div'); d.className = 'modal';
    /* 30/12 (anh Hải: chưa có nút xoá theo từng dòng, từng nhóm): o.xoa = { e: phần cần xoá của một dòng, lai: danh sách sau khi xoá }, chỉ ASM */
    var XO = window.XOAK && ME.vai_tro === 'ASM' && o.xoa, TK = new Map(), goc = o.items;
    function tich(it, co) { var e = co && XO.e(it); if (e) TK.set(it, e); else TK.delete(it) }
    function xoaD(E) { XOAK(E, function () { TK.clear(); o.items = XO.lai(goc); draw() }) }
    function thanh(L) {
      var b = d.querySelector('.xkb'), n = TK.size; b.hidden = !n; if (!n) return;
      b.innerHTML = '<b>Đã chọn ' + so(n) + ' khách</b><span class="sp"></span>' + (L.length > n ? '<button class="btn b3" data-xkh="1">Chọn cả ' + so(L.length) + '</button>' : '') + '<button class="btn b3" data-xkh="">Bỏ chọn</button><button class="btn b3 xdh" data-xkx>' + ic('trash') + 'Thu hồi, xoá</button>';
      b.querySelectorAll('[data-xkh]').forEach(function (x) { x.onclick = function () { L.forEach(function (it) { tich(it, x.dataset.xkh) }); if (!x.dataset.xkh) TK.clear(); draw() } });
      b.querySelector('[data-xkx]').onclick = function () { xoaD(Array.from(TK.values())) }
    }
    function chu_(v, L) { return typeof v === 'function' ? v(T.chon, L.length, st.g, L) : v }
    function draw() {
      var G = o.groups || [], gf = G.filter(function (x) { return x[0] === st.g })[0], I = gf ? o.items.filter(gf[2]) : o.items, K = VXBD.tomLoc(o.items, CH, T, 'tt'), L = VXBD.tomLoc(I, CH, T), y = d.firstChild ? d.firstChild.scrollTop : 0, per = 10, pages = Math.max(1, Math.ceil(L.length / per)); st.p = Math.min(st.p, pages);
      var R = L.slice((st.p - 1) * per, st.p * per), NH = o.nhip && o.nhip(T.chon, st.g), CU = [['', o.tat || 'Tất cả', null, { n: o.tatN }]].concat(G).filter(function (x) { return !x[2] || x[0] === st.g || !(x[3] && x[3].an) && (x[3] && x[3].n || o.items.some(x[2])) }).map(function (x) { var n = x[3] && x[3].n && x[3].n(T.chon); return { ma: x[0], ten: x[1], on: st.g === x[0] && (x[0] || T.chon.tt == null), n: n != null && n !== false && n !== undefined ? n : x[2] ? K.filter(x[2]).length : K.length } });
      d.innerHTML = '<div class="card lm"><div class="luih">' + VXBD.lui('data-lmx') + '<div><h2 style="font-size:18px;margin:0 0 2px">' + esc(chu_(o.title, L)) + '</h2>' + (o.sub ? '<div class="meta">' + chu_(o.sub, L) + '</div>' : '') + '</div></div>' + (G.length ? VXBD.cum(CU, 'data-lmg') : '') + (NH && NH.tren ? VXBD.nhip(NH) + VXBD.tom(I, CH, T) : VXBD.tom(I, CH, T) + VXBD.nhip(NH)) +
        '<div class="tw"><table data-nopg' + (o.tb ? ' class="' + o.tb + '"' : '') + '><thead><tr>' + (XO ? '<th class="xkt">' + (R.length ? '<label><input type="checkbox" data-xkp aria-label="Chọn cả trang"' + (R.every(function (it) { return TK.has(it) || !XO.e(it) }) && TK.size ? ' checked' : '') + '></label>' : '') + '</th>' : '') + o.cols.map(function (c) { return '<th>' + c + '</th>' }).join('') + (XO ? '<th class="xkc"></th>' : '') + '</tr></thead><tbody>' + (R.length ? R.map(function (it, i) { var e = XO && XO.e(it); return '<tr' + (TK.has(it) ? ' class="picked"' : '') + '>' + (XO ? '<td class="xkt">' + (e ? '<label><input type="checkbox" data-xki="' + i + '" aria-label="Chọn ' + esc(e.n) + '"' + (TK.has(it) ? ' checked' : '') + '></label>' : '') + '</td>' : '') + o.row(it).map(function (c) { return '<td>' + c + '</td>' }).join('') + (XO ? '<td class="xkc">' + (e ? nutXoa('data-xk1="' + i + '"', e.n) : '') + '</td>' : '') + '</tr>' }).join('') : '<tr><td colspan="' + (o.cols.length + (XO ? 2 : 0)) + '" class="empty">Không có dòng nào.</td></tr>') + '</tbody></table></div>' +
        '<div class="row2" style="padding:10px 0 0"><span class="meta">' + L.length + ' dòng · trang ' + st.p + '/' + pages + '</span><div style="display:flex;gap:8px">' + (o.csv ? '<button class="btn b3" data-lmcsv style="min-height:40px">' + ic('download') + 'Tải CSV</button>' : '') + '<button class="btn b3" data-lmp="-1" style="min-height:40px" aria-label="Trang trước"' + (st.p <= 1 ? ' disabled' : '') + '>‹</button><button class="btn b3" data-lmp="1" style="min-height:40px" aria-label="Trang sau"' + (st.p >= pages ? ' disabled' : '') + '>›</button></div></div>' + (XO ? '<div class="bulk xkb" hidden></div>' : '') + '</div>';
      if (XO) {
        thanh(L); d.querySelectorAll('[data-xk1]').forEach(function (b) { b.onclick = function () { xoaD([XO.e(R[b.dataset.xk1])]) } });
        d.querySelectorAll('[data-xki]').forEach(function (b) { b.onchange = function () { tich(R[b.dataset.xki], b.checked); b.closest('tr').classList.toggle('picked', b.checked); thanh(L) } });
        var ca = d.querySelector('[data-xkp]'); if (ca) ca.onchange = function () { R.forEach(function (it) { tich(it, ca.checked) }); draw() }
      }
      d.querySelector('[data-lmx]').onclick = function () { if (VXBD.tomLui(T)) { st.p = 1; TK.clear(); draw() } else d.remove() }; if (y) d.firstChild.scrollTop = y;
      d.querySelectorAll('[data-lmg]').forEach(function (b) { b.onclick = function () { st.g = b.dataset.lmg; st.p = 1; delete T.chon.tt; TK.clear(); draw() } });
      d.querySelectorAll('[data-lmp]').forEach(function (b) { b.onclick = function () { st.p = Math.max(1, st.p + Number(b.dataset.lmp)); draw() } });
      if (o.ve) o.ve(d); d.__nh = NH; if (d.isConnected) VXBD.nhipVe(d, NH);
      var c = d.querySelector('[data-lmcsv]'); if (c) c.onclick = function () { download(o.csv.name + '-' + new Date().toISOString().slice(0, 10) + '.csv', o.csv.head.join(',') + '\n' + L.map(function (it) { return o.csv.row(it).map(csvCell).join(',') }).join('\n')); toast('Đã tải ' + L.length + ' dòng') }
    }
    draw(); document.body.appendChild(d); VXBD.nhipVe(d, d.__nh);
    d.onclick = function (e) { var b = e.target.closest('[data-bdm]'); if (e.target === d) d.remove(); else if (b && d.__nh) d.__nh.mo(b.dataset.bdm, function (g) { st.g = g; st.p = 1; TK.clear(); draw() }); else if (VXBD.tomBam(e, T)) { st.p = 1; TK.clear(); draw() } }
  }
  /* 30/12: phần cần xoá (x), cần thu hồi (t) của một khách trong kho, hay của riêng một lượt giao. Lượt cũ đã thu hồi thì xoá kèm, kẻo khách nằm lại.
     g: khách có nhiều lượt mà một lượt đã có người làm, xoá theo nhóm thì chừa cả khách */
  var LK = {};
  function luotK(k) { if (LK.d !== D) { LK = { d: D, k: {}, l: {} }; D.turns.forEach(function (t) { LK.l[t.ma_luot] = t; if (!t.an_nv) (LK.k[t.ma_khach] = LK.k[t.ma_khach] || []).push(t) }) } return LK.k[k] || [] }
  function xoaP(k, t) {
    var V = luotK(k), A = V.filter(function (v) { return !t || v.ma_luot === t.ma_luot || v.trang_thai === 'THU_HOI' }); if (t && (t.trang_thai === 'THU_HOI' || t.an_nv && V.length)) return null;
    function ma(L) { return L.map(function (v) { return 'L:' + v.ma_luot }) }
    return { l: 'data', k: k, n: (D.cus[k] || {}).ho_ten || k, x: V.length ? ma(A) : ['K:' + k], t: ma(A.filter(function (v) { return v.trang_thai !== 'THU_HOI' })), g: A.length > 1 && A.some(function (v) { return v.trang_thai === 'HOAN_THANH' || v.trang_thai === 'DANG_XU_LY' || D.lastAny[v.ma_luot] }) }
  }
  function nutXoa(a, ten) { return '<button type="button" class="xk" ' + a + ' aria-label="Thu hồi, xoá ' + esc(ten) + '" title="Thu hồi, xoá">' + ic('trash') + '</button>' }
  /* Danh sách khách của một nhóm lượt giao (một người nhận, một lần giao…) kèm trạng thái và kết quả */
  function lsTen(loai, id, ten) { return window.LSTEN ? LSTEN(loai, id, ten) : '<b>' + esc(ten) + '</b>' }
  function lsNote(loai, id, nd, lan) { return window.LSNOTE ? LSNOTE(loai, id, nd, lan) : '' }
  /* 27/12 (anh Hải): mọi danh sách khách cần xử lý xếp chưa làm trên cùng, rồi đã gọi lần 1, 2, 3, đã xong dưới cùng */
  function hang(b, n) { return b === 'thu' ? 99 : b === 'xong' ? 90 : b === 'chua' ? 0 : Math.max(1, n || 0) }
  function xepHang(L, h) { return L.map(function (x, i) { return [h(x), i, x] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] }).map(function (x) { return x[2] }) }
  function demLan() { var n = {}; D.tt.forEach(function (x) { if (x.vong != null && !x.huy_luc) n[x.ma_luot] = (n[x.ma_luot] || 0) + 1 }); return n }
  function hangV() { var LAN = demLan(); return function (v) { return hang(v.b, v.loai === 'data' ? LAN[v.t.ma_luot] : v.x.lan) } }
  /* Tóm tắt trực quan của một danh sách khách: tiến độ, loại data, Shop, nhân viên. b, l, sh, ng: hàm lấy từng phần của một dòng */
  var TOM_TT = [['chua', 'Chưa làm', 'chua'], ['dang', 'Đang chăm', 'dang'], ['hen', 'Có hẹn', 'hen'], ['xong', 'Đã xong', 'xong']];
  function chieuK(b, l, sh, ng) {
    var asm = ME.vai_tro === 'ASM'; return [{ ma: 'tt', ten: 'Tiến độ', P: TOM_TT, lay: function (x) { var k = b(x); return k === 'thu' ? null : k } }].concat(l ? [{ ma: 'loai', ten: 'Loại data', P: [['data', 'Data TCQG', 'data'], ['coc', 'Data Cọc', 'coc'], ['kc', 'Khách cũ', 'kc']], lay: l }] : [],
      asm ? [{ ma: 'shop', ten: 'Theo Shop', lay: function (x) { return sh(x) || '' }, nhan: function (k) { return k ? shopName(k) : 'Nhiều Shop cùng nhận' } }] : [],
      [{ ma: 'ng', ten: 'Theo nhân viên', lay: function (x) { return ng(x) || '' }, nhan: function (k) { return k ? (window.LSNV ? LSNV(k) : nm(k)) : 'Chưa chia cho ai' } }])
  }
  /* Cả khu vực thì chọn Shop trước rồi mới hiện từng người, kẻo quá dài */
  function chieuGon(CH, L) { var s = CH.filter(function (c) { return c.ma === 'shop' })[0], n = CH.filter(function (c) { return c.ma === 'ng' })[0], co = {}; if (s && n) { L.forEach(function (x) { co[s.lay(x)] = 1 }); if (Object.keys(co).length > 1) n.khi = function (ch) { return ch.shop != null || ch.ng != null } } return CH }
  function turnList(title, sub, T) {
    var cache = {}, TT = buocTT(), LAN = demLan(); function lr(t) { return cache[t.ma_luot] || (cache[t.ma_luot] = lastRes(t)) }
    listModal({
      title: title, sub: sub, items: xepHang(T.slice().sort(function (a, b) { return (b.d_giao || 0) - (a.d_giao || 0) }), function (t) { return hang(buocT(t, TT), LAN[t.ma_luot]) }),
      cols: ['Khách', 'Tuổi', 'Chủ đề', 'Ngày giao', 'Trạng thái', 'Kết quả gần nhất', 'Lần xử lý', 'Hẹn / vaccine'],
      chieu: chieuGon(chieuK(function (t) { return buocT(t, TT) }, null, function (t) { return t.id_shop }, function (t) { return t.recipient_type === 'SHOP' ? '' : t.ma_tk_nhan }), T),
      groups: [['dy', 'Hẹn / tiêm', yes], ['thu', 'Đã thu hồi', function (t) { return t.trang_thai === 'THU_HOI' }]],
      xoa: { e: function (t) { return xoaP(t.ma_khach, t) }, lai: function (A) { luotK(''); return A.map(function (t) { return LK.l[t.ma_luot] }).filter(Boolean) } },
      row: function (t) { var c = D.cus[t.ma_khach] || {}, l = (D.links[t.ma_khach] || [])[0] || {}, r = lr(t); return [lsTen('data', t.ma_luot, c.ho_ten || t.ma_khach) + '<small>' + esc(l.sdt || c.ma_tcqg || '') + '</small>', esc(ageTxt(c)), esc((D.dm[chuDeOf(t)] || {}).ten || ''), t.d_giao ? dstr(t.d_giao).slice(0, 5) : '', stTag(buocT(t, TT)), (esc(r.ten) || '<span class="meta">–</span>') + lsNote('data', t.ma_luot, r.nd), r.n ? r.n + '/3' : '<span class="meta">0</span>', esc([r.hen ? r.hen.split('-').reverse().join('/') : '', r.vac].filter(Boolean).join(' · '))] },
      csv: { name: 'danh-sach-khach', head: ['ma_khach', 'ma_ho_so', 'ho_ten', 'ngay_sinh', 'sdt', 'nguoi_nhan', 'shop', 'chu_de', 'ngay_giao', 'trang_thai', 'ket_qua_gan_nhat', 'so_lan_xu_ly', 'ngay_hen', 'vaccine'], row: function (t) { var c = D.cus[t.ma_khach] || {}, l = (D.links[t.ma_khach] || [])[0] || {}, r = lr(t); return [t.ma_khach, c.ma_tcqg, c.ho_ten, c.ngay_sinh, l.sdt, t.recipient_type === 'SHOP' ? 'Cả Shop' : nm(t.ma_tk_nhan), shopName(t.id_shop), (D.dm[chuDeOf(t)] || {}).ten, t.thoi_gian_giao_ban_dau, VX_TT[buocT(t, TT)][1], r.ten, r.n, r.hen, r.vac] } }
    })
  }
  /* Danh sách của một người nhận trong Báo cáo: cùng cột với turnList, thêm cột Loại */
  function vxList(title, sub, V, gon, chon, g0, nhip) {
    var ng = {}; V.forEach(function (v) { ng[v.ng || ''] = 1 }); var nhieu = Object.keys(ng).length > 1;   /* nhiều người thì ghi rõ ai đang giữ khách */
    var GR = [['lam', 'Đã làm', function (v) { return v.b !== 'chua' && v.b !== 'thu' }], ['dy', 'Hẹn / tiêm', function (v) { return v.dy }], ['qh', 'Quá hạn gọi', function (v) { return v.tre > 0 }], ['het', 'Cọc hết hạn', function (v) { return !!v.x && v.x.tt === 'het' }], ['thu', 'Đã thu hồi', function (v) { return v.b === 'thu' }]];
    if (gon) GR = GR.filter(function (g) { var n = V.filter(g[2]).length; return g[0] === g0 || n > 0 && n < V.length });
    var cache = {}; function lr(t) { return cache[t.ma_luot] || (cache[t.ma_luot] = lastRes(t)) }
    function ngayVN(s) { return s ? String(s).slice(0, 10).split('-').reverse().join('/') : '' }
    function o(v) {
      if (v.loai === 'data') {
        var t = v.t, c = D.cus[t.ma_khach] || {}, l = (D.links[t.ma_khach] || [])[0] || {}, r = lr(t);
        return { id: t.ma_luot, nd: r.nd, ten: c.ho_ten || t.ma_khach, phu: l.sdt || c.ma_tcqg || '', c: c, cd: (D.dm[chuDeOf(t)] || {}).ten || '', giao: t.d_giao, tag: stTag(v.b), kq: r.ten, n: r.n, hen: [ngayVN(r.hen), r.vac].filter(Boolean).join(' · '),
          csv: [t.ma_khach, c.ma_tcqg, c.ho_ten, c.ngay_sinh, l.sdt, t.recipient_type === 'SHOP' ? 'Cả Shop' : nm(t.ma_tk_nhan), shopName(t.id_shop), (D.dm[chuDeOf(t)] || {}).ten, t.thoi_gian_giao_ban_dau, VX_TT[v.b][1], r.ten, r.n, r.hen, r.vac, VX_LOAI.data, r.nd] }
      }
      var x = v.x, s = VX_TT[x.tt] || ['t-new', x.tt];
      return { id: x.id, nd: x.nd, ten: x.ten, phu: x.id + (x.tiem && x.tiem !== x.ten ? ' · tiêm: ' + x.tiem : ''), c: { ngay_sinh: x.ns }, cd: [x.cdTen, x.phu].filter(Boolean).join(' · '), giao: x.d_giao, tag: '<span class="tag ' + s[0] + '">' + s[1] + '</span>', kq: x.kqg || x.kq, n: x.lan, hen: x.hen ? dstr(new Date(x.hen)).slice(0, 5) : '',
        csv: [x.id, '', x.ten, x.ns, '', x.ng ? nm(x.ng) : 'Cả Shop', shopName(x.shop), x.cdTen, x.d_giao && !isNaN(x.d_giao) ? x.d_giao.toISOString() : '', s[1], x.kqg || x.kq, x.lan, x.hen ? String(x.hen).slice(0, 10) : '', x.phu, VX_LOAI[x.loai], x.nd] }
    }
    listModal({
      title: title, sub: sub, chon: chon, g: g0, tat: 'Được giao', nhip: nhip, chieu: chieuGon(chieuK(function (v) { return v.b }, function (v) { return v.loai }, function (v) { return v.shop }, function (v) { return v.ng }), V), items: xepHang(gon ? V : V.slice().sort(function (a, b) { return ((b.loai === 'data' ? b.t.d_giao : b.x.d_giao) || 0) - ((a.loai === 'data' ? a.t.d_giao : a.x.d_giao) || 0) }), hangV()),
      cols: ['Khách'].concat(nhieu ? ['Nhân viên'] : [], ['Loại', 'Tuổi', 'Chủ đề / vaccine', 'Ngày giao', 'Trạng thái', 'Kết quả gần nhất', 'Lần xử lý', 'Hẹn / vaccine']),
      groups: GR,
      xoa: { e: function (v) { return v.loai === 'data' ? xoaP(v.t.ma_khach, v.t) : { l: v.loai, k: v.x.kh || v.x.id, n: v.x.ten || v.x.id, x: [v.x.id], t: v.loai === 'kc' && v.b !== 'xong' ? [v.x.id] : [] } },
        lai: function (A) { luotK(''); var M = { kc: window.DBCON && DBCON('kc'), coc: window.DBCON && DBCON('coc') }; return A.filter(function (v) { if (v.loai !== 'data') return !M[v.loai] || M[v.loai][v.x.id]; var t = LK.l[v.t.ma_luot]; return t && (v.b === 'thu' || t.trang_thai !== 'THU_HOI') }) } },
      ve: window.LSVE, row: function (v) { var r = o(v); return [lsTen(v.loai, r.id, r.ten) + '<small>' + esc(r.phu) + '</small>'].concat(nhieu ? [v.ng ? esc(window.LSNV ? LSNV(v.ng) : nm(v.ng)) : '<span class="meta">Cả Shop</span>'] : [], [VX_LOAI[v.loai], esc(ageTxt(r.c)), esc(r.cd), r.giao ? dstr(r.giao).slice(0, 5) : '', r.tag, (esc(r.kq) || '<span class="meta">–</span>') + lsNote(v.loai, r.id, r.nd, r.kq), r.n ? r.n + '/3' : '<span class="meta">0</span>', esc(r.hen)]) },
      csv: ME.vai_tro !== 'ASM' ? null : { name: 'danh-sach-khach', head: ['ma_khach', 'ma_ho_so', 'ho_ten', 'ngay_sinh', 'sdt', 'nguoi_nhan', 'shop', 'chu_de', 'ngay_giao', 'trang_thai', 'ket_qua_gan_nhat', 'so_lan_xu_ly', 'ngay_hen', 'vaccine', 'loai_data', 'ghi_chu_gan_nhat'], row: function (v) { return o(v).csv } }
    })
  }
  /* 27/12: mở từ các số ở Tổng quan Shop, KPI, Tiến độ; L là danh sách của tttc.js nên khớp đúng số vừa bấm */
  function vxMo(title, sub, L, chon, g, nhip) { vxList(title, sub, L.map(function (x) { return { loai: x.loai, t: x.t, x: x, b: window.VXBUOC(x), shop: x.shop, ng: x.ng, dy: x.tot, tre: x.tre } }), true, chon, g, nhip) }
  function sel(id, opts, val) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>' }).join('') + '</select>' }

  /* ---------- khung ---------- */
  /* Data Cọc (04/12): nhóm riêng, mỗi mục mở đúng phần trong trang coc/ */
  var COC = [['tq', 'Tổng quan cọc KV19', 'chart', 'TQ cọc'], ['ds', 'Kho cọc toàn KV', 'list', 'Kho cọc']], CDSM = ['cds', 'Cọc & doanh số', 'chart'];   /* 02/01: coc-doanh-so.js */
  function cocA(x, a) { return '<button class="nav ' + (S.page === 'coc_' + x[0] ? 'on' : '') + '" ' + (a || 'data-p') + '="coc_' + x[0] + '">' + ic(x[2]) + x[1] + '</button>' }
  function shell() {
    function b(x) { return '<button class="nav ' + (S.page === x[0] ? 'on' : '') + '" data-p="' + x[0] + '">' + ic(x[2]) + x[1] + '</button>' }
    $('#side').innerHTML = '<div class="brand">' + LOGO + '</div><div class="grp">Điều phối</div>' + NAV.slice(0, 4).map(b).join('') + '<div class="grp">Data Cọc</div>' + b(CDSM) + COC.map(function (x) { return cocA(x) }).join('') + '<div class="grp">Học tập</div>' + b(['tn_cau', 'Trắc nghiệm', 'book']) + '<div class="grp">Dữ liệu</div>' + NAV.slice(4, 6).map(b).join('') + '<div class="grp">Nhân sự &amp; nội dung</div>' + NAV.slice(6, 9).map(b).join('') + '<div class="grp">Hệ thống</div>' + NAV.slice(9).map(b).join('') +
      '<div class="grp">Công cụ</div><button class="nav" id="lkside">' + ic('book') + 'Từ điển vaccine</button><div class="me" role="button" tabindex="0" title="Tài khoản của tôi">' + (window.avaHtml ? avaHtml(ME.ma_tk, ME.ho_ten) : '<div class="ava">' + esc(ini(ME.ho_ten)) + '</div>') + '<div><b>' + esc(ME.ho_ten) + '</b><small>ASM · Giám đốc kinh doanh KV</small></div></div><div class="vx" style="padding:8px 4px 0;font-size:11px">' + BRAND.line() + '</div>';
    var mob = NAV.filter(function (x) { return MOBILE.indexOf(x[0]) >= 0 }), inMore = MOBILE.indexOf(S.page) < 0 && !/^coc_/.test(S.page) && !/^tn_/.test(S.page);
    $('#tabs').style.setProperty('--n', mob.length + 1 + COC.length);
    $('#tabs').innerHTML = mob.map(function (x) { return '<button class="tab ' + (S.page === x[0] ? 'on' : '') + '" data-p="' + x[0] + '">' + ic(x[2]) + x[1].replace('Nhân sự & tài khoản', 'Nhân sự').replace('Phân công Data', 'Phân công') + '</button>' }).join('') + COC.map(function (x) { return '<button class="tab ' + (S.page === 'coc_' + x[0] ? 'on' : '') + '" data-p="coc_' + x[0] + '">' + ic(x[2]) + x[3] + '</button>' }).join('') + '<button class="tab ' + (inMore ? 'on' : '') + '" id="tmore">' + ic('more') + 'Thêm</button>';
    document.querySelectorAll('[data-p]').forEach(function (e) { e.onclick = function () { S.page = e.dataset.p; ST.pg = 1; ST.sel = {}; render() } });
    var tm = $('#tmore'); if (tm) tm.onclick = function () {
      var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))"><h2 style="font-size:17px;margin:2px 4px 8px">Tất cả mục</h2>' + NAV.map(function (x) { return '<button class="nav ' + (S.page === x[0] ? 'on' : '') + '" data-mp="' + x[0] + '">' + ic(x[2]) + x[1] + '</button>' }).join('') + '<h2 style="font-size:15px;margin:12px 4px 6px">Data Cọc</h2><button class="nav ' + (S.page === 'cds' ? 'on' : '') + '" data-mp="cds">' + ic(CDSM[2]) + CDSM[1] + '</button>' + COC.map(function (x) { return cocA(x, 'data-mp') }).join('') + '<h2 style="font-size:15px;margin:12px 4px 6px">Học tập</h2><button class="nav ' + (S.page === 'tn_cau' ? 'on' : '') + '" data-mp="tn_cau">' + ic('book') + 'Trắc nghiệm</button></div>';
      document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() };
      [].slice.call(d.querySelectorAll('[data-mp]')).forEach(function (b) { b.onclick = function () { S.page = b.dataset.mp; ST.pg = 1; ST.sel = {}; d.remove(); render() } })
    }
  }
  function head(t, p, extra) { return mtop() + '<div class="row2"><div class="greet"><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (extra || '') + '</div>' }

  /* ---------- Tổng quan ---------- */
  /* Hải 13/12: mọi con số tiến độ của ASM tính trên toàn bộ việc được giao (Data TCQG, Data Cọc, Khách cũ), không tách theo loại.
     Lượt đã thu hồi không còn là việc được giao. Cọc và Khách cũ do khối đồng bộ trong tttc.js đưa sang (window.VXTHEM). */
  var VX_LOAI = { data: 'Data TCQG', coc: 'Data Cọc', kc: 'Khách cũ' };
  var VX_TT = { chua: ['t-new', 'Chưa làm'], dang: ['t-dang', 'Đang chăm'], hen: ['t-hen', 'Có hẹn'], xong: ['t-ok', 'Đã xong'], het: ['t-late', 'Hết hạn'], thu: ['t-late', 'Đã thu hồi'] };
  function vxThem() { return window.VXTHEM ? window.VXTHEM() : null }
  /* 23/12: khách đã xử lý hôm nay, hôm qua (tttc.js, VXNS); chưa tải xong thì hiện dấu … */
  function nsBang(l) { return (window.VXNS && window.VXNS(l)) || { du: false, so: function () { return 0 }, o: function () { return '<span class="meta">…</span>' }, nguoi: function () { return [] } } }
  function vxData(t, tt) { return { loai: 'data', t: t, b: buocT(t, tt), shop: t.id_shop, ng: t.recipient_type === 'EMPLOYEE' ? t.ma_tk_nhan : '', mo: open_(t), xong: t.trang_thai === 'HOAN_THANH', dy: yes(t), tre: overdueDays(t), chia: t.recipient_type === 'SHOP' && t.trang_thai === 'DA_GIAO' } }
  function vxKhac(x) { return { loai: x.loai, x: x, b: window.VXBUOC(x), shop: x.shop, ng: x.ng, mo: x.tt !== 'xong' && x.tt !== 'het', xong: x.tt === 'xong', dy: x.tot, tre: x.tre, chia: false } }
  function viec(shopId) {
    var L = [], E = vxThem(), tt = E && E.tt;
    D.turns.forEach(function (t) { if (t.trang_thai !== 'THU_HOI' && (!shopId || t.id_shop === shopId)) L.push(vxData(t, tt)) });
    if (E) E.ds.forEach(function (x) { if (!shopId || x.shop === shopId) L.push(vxKhac(x)) });
    return L
  }
  function vxTen(v) { return v.loai === 'data' ? (D.cus[v.t.ma_khach] || {}).ho_ten || v.t.ma_khach : v.x.ten }
  /* Chưa đọc xong Cọc / Khách cũ thì phải nói rõ, kẻo số một phần bị hiểu là toàn bộ */
  function vxThieu() { var E = vxThem(); return E && E.du ? '' : E && !E.xong ? 'đang tải Cọc, Khách cũ' : 'chưa tải đủ Cọc, Khách cũ' }
  function vxDong(o) {
    var s = so(o.lam) + ' / ' + so(o.luot) + ' · đã xong ' + so(o.xong) + (vxThieu() ? ' · ' + vxThieu() : '');
    return vxThem() ? '<button type="button" class="meta dbmeta" data-dbsh="1" aria-haspopup="dialog" title="Xem trong đó Data TCQG, Data Cọc, Khách cũ">' + s + ' ›</button>' : '<div class="meta">' + s + '</div>'
  }
  function nsDong() { var N = nsBang({ shop: ST.shop }); return '<div class="meta nsl" title="Số khách đã ghi kết quả trong ngày">Hôm nay ' + N.o(0, null, null, 'ksn nsi') + ' · hôm qua ' + N.o(1, null, null, 'ksn nsi') + '</div>' }
  /* 23/12: đếm một lượt cho mọi Shop rồi dùng lại trong cùng lần vẽ (trước đây mỗi Shop quét lại toàn bộ danh sách) */
  var SF = {};
  function statsFor(shopId) {
    var E = vxThem(), ds = E ? E.ds : null;
    if (!(SF.D === D && SF.ds === ds && SF.l === loadedAt && Date.now() - SF.luc < 2000)) {
      SF = { D: D, ds: ds, l: loadedAt, luc: Date.now(), o: { '': moi() } };
      D.turns.forEach(function (t) { if (t.trang_thai !== 'THU_HOI') { var v = vxData(t, E && E.tt); cong(v.shop, v.mo, v.xong, v.dy, v.tre, v.chia, v.b) } });
      if (ds) ds.forEach(function (x) { cong(x.shop, x.tt !== 'xong' && x.tt !== 'het', x.tt === 'xong', x.tot, x.tre, false, window.VXBUOC(x)) })
    }
    var r = SF.o[shopId || ''] || moi(); return { luot: r.luot, mo: r.mo, xong: r.xong, dy: r.dy, qh: r.qh, chia: r.chia, chua: r.chua, dang: r.dang, hen: r.hen, lam: r.luot - r.chua };
    function moi() { return { luot: 0, mo: 0, xong: 0, dy: 0, qh: 0, chia: 0, chua: 0, dang: 0, hen: 0 } }
    function cong(shop, mo, xong, dy, tre, chia, b) { [SF.o[''], shop ? SF.o[shop] = SF.o[shop] || moi() : null].forEach(function (o) { if (!o) return; o.luot++; if (mo) o.mo++; if (xong) o.xong++; else o[b]++; if (dy) o.dy++; if (tre > 0) o.qh++; if (chia) o.chia++ }) }
  }
  /* Tổng quan (26/11/2026): 3 tầng. Tầng 1 chỉ số có thứ bậc, tầng 2 việc cần xử lý ngay + xu hướng 14 ngày, tầng 3 so sánh Shop có tìm kiếm, lọc, sắp xếp. */
  function dkey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  /* Ghim cụm đầu trang (tiêu đề + ô tìm + bộ lọc + chip) ở mọi menu: gom các phần tử đầu trang vào một khung dính */
  function stick(m) {
    var kids = [].slice.call(m.children), grab = [], i; if (kids[0] && kids[0].classList.contains('luim')) kids.shift();   /* nút Quay lại nằm trên cụm ghim */
    for (i = 0; i < kids.length; i++) { var k = kids[i]; if ((i === 0 && k.classList.contains('row2')) || (i > 0 && k.matches && k.matches('.kf,.chips,.top,.tbar2,.seg2'))) grab.push(k); else break }
    if (!grab.length) return; var w = document.createElement('div'); w.className = 'stk'; m.insertBefore(w, grab[0]); grab.forEach(function (k) { w.appendChild(k) });
    /* dòng mô tả trang cuộn đi bình thường, chỉ tiêu đề + công cụ được ghim */
    var pp = w.querySelector('.greet p'); if (pp) { var d = document.createElement('div'); d.className = 'pgd'; d.innerHTML = pp.innerHTML; pp.parentNode.removeChild(pp); w.parentNode.insertBefore(d, w.nextSibling) }
  }
  function shopRows() {
    var N = nsBang(), SH = shops(), rows = SH.map(function (s) { var x = statsFor(s.id_shop); return { s: s, x: x, hn: N.so(0, s.id_shop), hq: N.so(1, s.id_shop), ptr: x.luot ? Math.round(x.xong / x.luot * 100) : -1, plam: x.luot ? Math.round(x.lam / x.luot * 100) : -1, ql: qlOf(s.id_shop), nv: staffOf(s.id_shop).length } });
    var live = rows.filter(function (r) { return r.x.luot > 0 }), best = null, worst = null;
    if (live.length >= 3) { live.forEach(function (r) { if (!best || r.plam > best.plam) best = r; if (!worst || r.plam < worst.plam) worst = r }); if (best === worst) best = worst = null }
    rows.forEach(function (r) { r.tag = r === best ? 'Dẫn đầu' : r === worst ? 'Cần hỗ trợ' : '' });
    var q = (ST.sq || '').trim().toLowerCase(); if (q) rows = rows.filter(function (r) { return (r.s.ten_shop + ' ' + r.s.ma_shop + ' ' + r.ql).toLowerCase().indexOf(q) >= 0 });
    if (ST.late) rows = rows.filter(function (r) { return r.x.qh > 0 });
    var k = ST.ssort || 'qh', dir = ST.sdir || -1, val = function (r) { return k === 'ten' ? r.s.ten_shop : k === 'luot' ? r.x.luot : k === 'chua' ? r.x.chua : k === 'lam' ? r.plam : k === 'dang' ? r.x.dang : k === 'hen' ? r.x.hen : k === 'ptr' ? r.ptr : k === 'dy' ? r.x.dy : k === 'hn' ? r.hn : k === 'hq' ? r.hq : r.x.qh };
    rows.sort(function (a, b) { var A = val(a), B = val(b), c = typeof A === 'string' ? A.localeCompare(B) : A - B; return (c * dir) || a.s.ma_shop.localeCompare(b.s.ma_shop) });
    return rows
  }
  function sortTh(key, label, num) { var on = (ST.ssort || 'qh') === key, dir = ST.sdir || -1; return '<th class="' + (num ? 'num ' : '') + (key === 'hn' || key === 'hq' ? 'nsc ' : '') + (on ? 'on' : '') + '"><button class="srt" data-sort="' + key + '" aria-label="Sắp xếp theo ' + esc(label) + '">' + esc(label) + '<i>' + (on ? (dir < 0 ? '▼' : '▲') : '') + '</i></button></th>' }
  /* 28/12: ô số ở Tổng quan mở cả cụm liên quan (hộp chung của tttc.js), không còn danh sách trơn tại chỗ */
  function lsd(c) { return ' data-lsd="' + c + '|' + (ST.shop ? esc(ST.shop) : '*') + '|*|*" title="Xem khách và các số liên quan"' }
  function pgTq() {
    var tc = turnsByCust(), kho = 0, tot = Object.keys(D.cus).length; Object.keys(D.cus).forEach(function (k) { if (custState(tc[k]) === 'kho') kho++ });
    var all = statsFor(ST.shop), first = ME.ho_ten.trim().split(/\s+/).pop(), SH = shops(), plam = pct(all.lam, all.luot);
    var h = head('Chào ' + (window.buoi ? 'buổi ' + buoi() + ' ' : '') + 'anh ' + esc(first), 'Tổng hợp ' + (ST.shop ? esc(shopName(ST.shop)) : 'toàn khu vực (' + SH.length + ' Shop)') + ' · ' + new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }),
      '<div style="display:flex;gap:8px;align-items:center"><span class="meta">Shop:</span>' + sel('fshop', [['', 'Tất cả Shop']].concat(SH.map(function (s) { return [s.id_shop, s.ten_shop] })), ST.shop) + '</div>');
    /* 28/12 (anh Hải: Tổng quan và Báo cáo nhìn giống nhau, dài): màn này chỉ trả lời "khu vực tới đâu, cần xử lý gì".
       Số chung, biểu đồ, ba nguồn khách, chỗ cần xử lý trước, so sánh các Shop. Ai làm gì mỗi ngày thì xem ở Báo cáo. */
    h += '<section class="tier tov"><h2 class="tl">' + (ST.shop ? esc(shopName(ST.shop)) : 'Toàn khu vực') + '</h2><div class="kp"><div class="card kp-hero"><div class="l">Đã làm / được giao</div><button type="button" class="big"' + lsd('lam') + '>' + plam + '<small>%</small></button><div class="pb" role="progressbar" aria-label="Đã làm" aria-valuenow="' + plam + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + plam + '%"></i></div>' + vxDong(all) + nsDong() + '</div>' +
      '<button class="card kp-m"' + lsd('chua') + '><span class="l">Chưa làm</span><span class="v">' + so(all.chua) + '</span></button><button class="card kp-m"' + lsd('tot') + '><span class="l">Hẹn / tiêm</span><span class="v ok">' + so(all.dy) + '</span></button><button class="card kp-m' + (all.qh ? ' bad' : '') + '"' + lsd('tre') + '><span class="l">Quá hạn gọi</span><span class="v">' + so(all.qh) + '</span></button></div>' +
      (ST.shop ? '' : (window.VXNGUON ? VXNGUON(kho, tot, all.chia) : '') + (window.VXTDMAN ? VXTDMAN('tq', '', null, 'bd') : '') + (window.VXTDMAN ? VXTDMAN('tq', '', null, 'dg') : '')) + '</section>';
    var rows = shopRows(), NS = nsBang(), O = function (n, c, r) { return window.LSO ? LSO(n, c, r.s.id_shop, null, null, 'nsi') : so(n) };
    var tb = rows.map(function (r) { var x = r.x; return '<tr class="click' + (x.luot ? '' : ' idle') + '" data-shop="' + esc(r.s.id_shop) + '"' + '><td class="nm"><b>' + esc(r.s.ten_shop) + '</b> ' + (r.tag ? '<span class="tag ' + (r.tag === 'Dẫn đầu' ? 't-ok' : 't-late') + '">' + r.tag + '</span>' : '') + '<small>' + esc(r.s.ma_shop) + ' · QL ' + esc(r.ql) + ' · ' + r.nv + ' NV</small></td><td class="num nsc">' + NS.o(0, r.s.id_shop) + '</td><td class="num nsc">' + NS.o(1, r.s.id_shop) + '</td><td class="num">' + O(x.luot, 'tat', r) + '</td><td class="num">' + O(x.chua, 'chua', r) + '</td><td class="num pc"><b>' + O(x.lam, 'lam', r) + '</b>' + (r.plam < 0 ? '' : ' <i class="bqs">' + r.plam + '%</i>') + '<div class="bar2"><i style="width:' + Math.max(0, r.plam) + '%"></i></div></td><td class="num">' + O(x.dang, 'dang', r) + '</td><td class="num">' + O(x.hen, 'hen', r) + '</td><td class="num"><b>' + O(x.xong, 'xong', r) + '</b>' + (r.ptr < 0 ? '' : ' <i class="bqs">' + r.ptr + '%</i>') + '</td><td class="num">' + O(x.dy, 'tot', r) + '</td><td class="num">' + (x.qh ? '<span class="tag t-late">' + O(x.qh, 'tre', r) + '</span>' : '0') + '</td></tr>' }).join('');
    var SS = '<section class="tier"><div class="card" style="padding:12px 12px 6px"><div class="row2" style="margin-bottom:8px"><h2 style="margin:0">So sánh các Shop <span class="meta">' + rows.length + '/' + SH.length + '</span></h2><div class="shtool"><div class="search">' + ic('search') + '<input id="sq" placeholder="Tìm Shop, quản lý…" aria-label="Tìm Shop" value="' + esc(ST.sq || '') + '"></div><button class="chip' + (ST.late ? ' on' : '') + '" id="slate">Chỉ Shop quá hạn</button></div></div>' +
      '<div class="tw"><table class="shtb"><thead><tr class="bqg"><th colspan="6"></th><th colspan="3"><span>Trong số đã làm</span></th><th colspan="2"></th></tr><tr>' + sortTh('ten', 'Shop', 0) + sortTh('hn', 'Hôm nay', 1) + sortTh('hq', 'Hôm qua', 1) + sortTh('luot', 'Được giao', 1) + sortTh('chua', 'Chưa làm', 1) + sortTh('lam', 'Đã làm', 1) + sortTh('dang', 'Đang chăm', 1) + sortTh('hen', 'Có hẹn', 1) + sortTh('ptr', 'Đã xong', 1) + sortTh('dy', 'Hẹn\u00a0/ tiêm', 1) + sortTh('qh', 'Quá hạn', 1) + '</tr></thead><tbody>' + (tb || '<tr><td colspan="11" class="empty">Không có Shop phù hợp.</td></tr>') + '</tbody></table></div>' +
      '<div class="meta" style="padding:8px 4px 0">Bấm tên Shop để xem từng nhân viên, bấm con số để xem khách và các số liên quan.</div><details class="cdem"><summary>Cách đếm</summary><b>Đã làm</b>: khách đã chăm ít nhất một lần, gồm Đang chăm, Có hẹn và Đã xong. <b>Đang chăm</b>: đã chăm nhưng chưa có ngày hẹn và chưa xong. <b>Hẹn / tiêm</b>: khách đồng ý, hẹn qua tiêm hoặc đã tiêm. <b>Hôm nay, Hôm qua</b>: số khách đã ghi kết quả trong ngày.' + (rows.some(function (r) { return r.tag }) ? ' Nhãn Dẫn đầu, Cần hỗ trợ tính theo tỉ lệ Đã làm.' : '') + '</details></div>' + '</section>';
    if (ST.shop) h = '<div class="luim">' + VXBD.lui('data-shop=""', 'Quay lại toàn khu vực') + '</div>' + h;
    var BQ = ST.shop && window.VXSHOP && window.VXSHOP(ST.shop);
    if (BQ) h += '<section class="tier">' + BQ.loai + BQ.nguoi + (window.VXTDMAN ? VXTDMAN('shop', ST.shop) : '') + '</section>';
    else if (ST.shop) {
      var staff = staffOf(ST.shop), VS = viec('');
      h += '<div class="card" style="padding:6px 8px"><h2 style="padding:10px 10px 0">Nhân viên · ' + esc(shopName(ST.shop)) + '</h2><div class="tw"><table><thead><tr><th>Nhân viên</th><th class="nsc">Hôm nay</th><th class="nsc">Hôm qua</th><th>Chức danh</th><th>Được giao</th><th>Chưa làm</th><th>Đã làm</th><th>Đã xong</th><th>Hẹn / tiêm</th><th>Quá hạn</th></tr></thead><tbody>' + staff.map(function (a) {
        var T = VS.filter(function (v) { return v.ng === a.ma_tk }), cl = T.filter(function (v) { return v.b === 'chua' }).length, xx = T.filter(function (v) { return v.xong }).length, dy = T.filter(function (v) { return v.dy }).length, qh = T.filter(function (v) { return v.tre > 0 }).length;
        return '<tr><td><b>' + esc(a.ho_ten) + '</b></td><td class="nsc">' + NS.o(0, null, a.ma_tk) + '</td><td class="nsc">' + NS.o(1, null, a.ma_tk) + '</td><td>' + (a.vai_tro === 'QUAN_LY' ? 'Quản lý' : 'Nhân viên') + '</td><td>' + T.length + '</td><td>' + cl + '</td><td>' + (T.length - cl) + '</td><td>' + xx + '</td><td>' + dy + '</td><td>' + (qh ? '<span class="tag t-late">' + qh + '</span>' : '0') + '</td></tr>' }).join('') + '</tbody></table></div></div>';
    }
    return h + (ST.shop ? '' : SS)
  }

  /* ---------- Kho Data ---------- */
  function khoTen(r) { var T = r.ts.filter(function (t) { return t.trang_thai !== 'THU_HOI' }), t = (T.length ? T : r.ts).slice(-1)[0]; return t && window.LSTEN ? LSTEN('data', t.ma_luot, r.c.ho_ten, 'gon') : esc(r.c.ho_ten) }
  /* Kho Data đang xem nguồn nào: '' là Data TCQG, 'coc', 'kc'. Chỉ có tác dụng ở màn Kho Data */
  function khoL() { return S.page === 'a_kho' && window.VXKL && ST.kLoai || '' }
  window.KHOLOAI = khoL;
  window.KHOMO = function (l) { l = l === 'data' ? '' : l; if (l === khoL()) return; ST.kLoai = l; khoBo(); render() };
  function khoBo() { ['q', 'f', 'band', 'aFrom', 'aTo', 'kShop', 'kNv', 'kFrom', 'kTo', 'sFrom', 'sTo', 'kXa', 'kNguon', 'kLo', 'kSo'].forEach(function (k) { ST[k] = '' }); ST.sel = {}; ST.pg = 1 }
  var KLN = { '': ['Chưa giao', 'Đang giao', 'Đã xong'], coc: ['Chưa làm', 'Đang chăm, có hẹn', 'Đã xong, hết hạn'], kc: ['Chưa giao', 'Đang giao', 'Đã xong'] }, KTT = { kho: ['Chưa giao', 't-new'], chung: ['Để chung, chờ nhận', 't-new'], chua: ['Chưa làm', 't-new'], dang: ['Đang chăm', 't-prog'], hen: ['Có hẹn', 't-prog'], xong: ['Đã xong', 't-ok'], het: ['Hết hạn', 't-late'] };
  var TTU = ['kho', 'chung', 'chua', 'dang', 'hen', 'het', 'xong'];   /* chưa làm lên đầu */
  function khoRowsL(l, skipSt, skipAge) {
    var K = VXKL(l), q = ST.q.trim().toLowerCase(), f0 = ST.kFrom ? new Date(ST.kFrom + 'T00:00:00') : null, f1 = ST.kTo ? new Date(ST.kTo + 'T23:59:59') : null; if (!K) return [];
    if (!K.R) K.R = K.ds.map(function (k) { var x = k.x; return { c: { ma_khach: x.id, ho_ten: x.ten, ngay_sinh: x.ns ? String(x.ns).slice(0, 10) : '' }, l: { sdt: k.sdt }, ma: k.ma, x: x, tt: k.tt, st: l === 'coc' ? (k.tt === 'chua' ? 'kho' : /^(xong|het)$/.test(k.tt) ? 'xong' : 'dang') : k.tt === 'kho' ? 'kho' : k.tt === 'xong' ? 'xong' : 'dang' } }).sort(function (a, b) { return TTU.indexOf(a.tt) - TTU.indexOf(b.tt) });
    return K.R.filter(function (r) {
      if (!skipSt && ST.f && r.tt !== ST.f) return false; if (!skipAge && ST.band && ageKey(r.c) !== ST.band) return false; if (!skipAge && !inAgeRange(r.c)) return false;
      if (ST.kShop && r.x.shop !== ST.kShop || ST.kNv && r.x.ng !== ST.kNv) return false; var d = r.x.d_giao; if ((f0 || f1) && !(d && !isNaN(d) && (!f0 || d >= f0) && (!f1 || d <= f1))) return false;
      return !q || (r.x.id + ' ' + r.ma + ' ' + r.x.ten + ' ' + (r.x.tiem || '') + ' ' + r.l.sdt).toLowerCase().indexOf(q) >= 0
    })
  }
  function pgKhoL(l) {
    var K = VXKL(l), h = head('Kho Data', '', '') + VXKHO(), ten = l === 'coc' ? 'Data Cọc' : 'Khách cũ'; if (!K) return h + '<div class="card empty">Đang tải ' + ten + '…</div>';
    var base = khoRows(true), all = ST.f ? base.filter(function (r) { return r.tt === ST.f }) : base, cnt = {}; base.forEach(function (r) { cnt[r.tt] = (cnt[r.tt] || 0) + 1 });
    var pages = Math.max(1, Math.ceil(all.length / PAGEN())); ST.pg = Math.min(ST.pg, pages); var rows = all.slice((ST.pg - 1) * PAGEN(), ST.pg * PAGEN()), nAct = [ST.kShop, ST.kNv, ST.kFrom, ST.kTo, ST.band, ST.aFrom || ST.aTo].filter(Boolean).length, act = nAct || ST.q || ST.f, staffK = ST.kShop ? staffOf(ST.kShop) : [];
    var tag = function (r) { var x = KTT[r.tt] || [r.tt, 't-new']; return '<span class="tag ' + x[1] + '">' + x[0] + '</span>' }, giu = function (r) { return r.x.ng ? nm(r.x.ng) : r.tt === 'chung' ? (r.x.shop ? shopName(r.x.shop) + ' (Shop)' : 'Để chung') : '' }, ct = function (r) { return [r.x.cdTen, r.x.phu].filter(Boolean).join(' · ') }, ma = function (r) { return r.ma || r.x.id }, tn = function (r) { return window.LSTEN && r.tt !== 'kho' ? LSTEN(l, r.x.id, r.x.ten, 'gon') : esc(r.x.ten || 'Chưa có tên') };
    h += '<div class="kf"><div class="search">' + ic('search') + '<input id="kq" placeholder="' + (l === 'coc' ? 'Tìm tên, mã phiếu…' : 'Tìm tên, mã khách, SĐT…') + '" aria-label="Tìm khách" value="' + esc(ST.q) + '"></div><details class="kfa" id="kfa"' + (ST.kOpen ? ' open' : '') + '><summary>Bộ lọc' + (nAct ? ' · ' + nAct + ' đang bật' : '') + '</summary><div class="kfb">' + sel('kshop', [['', 'Mọi Shop']].concat(shops().map(function (x) { return [x.id_shop, x.ten_shop] })), ST.kShop) +
      '<select id="knv" aria-label="Nhân viên"' + (ST.kShop ? '' : ' disabled') + '><option value="">' + (ST.kShop ? 'Mọi nhân viên' : 'Chọn Shop trước') + '</option>' + staffK.map(function (a) { return '<option value="' + esc(a.ma_tk) + '"' + (ST.kNv === a.ma_tk ? ' selected' : '') + '>' + esc(a.ho_ten) + '</option>' }).join('') + '</select>' +
      '<label class="kd"><span>Giao từ</span><input type="date" id="kfrom" value="' + esc(ST.kFrom || '') + '"></label><label class="kd"><span>đến</span><input type="date" id="kto" value="' + esc(ST.kTo || '') + '"></label>' + sel('fband', [['', 'Mọi độ tuổi']].concat(AGE.map(function (a) { return [a[0], a[1]] })), ST.band) + (act ? '<button class="btn b3" id="kclr" style="min-height:42px">Xóa bộ lọc</button>' : '') + '</div></details></div>';
    h += '<div class="chips"><button class="chip ' + (ST.f ? '' : 'on') + '" data-f="">Tất cả<em>' + so(base.length) + '</em></button>' + ['kho', 'chung', 'chua', 'dang', 'hen', 'xong', 'het'].filter(function (k) { return cnt[k] || ST.f === k }).map(function (k) { return '<button class="chip ' + (ST.f === k ? 'on' : '') + '" data-f="' + k + '">' + KTT[k][0] + '<em>' + so(cnt[k] || 0) + '</em></button>' }).join('') + '</div>';
    if (K.thieu) h += '<div class="meta ktot">' + (K.loi ? 'Chưa tải được ' : 'Đang tải thêm ') + so(K.thieu) + ' khách cũ chưa giao' + (K.loi ? ', mở lại màn sau một phút.' : '…') + '</div>';
    h += agePanel('kho') + '<div class="card" style="padding:6px 8px"><div class="row2" style="padding:6px 10px"><b>' + so(all.length) + ' ' + (l === 'coc' ? 'phiếu cọc' : 'khách cũ') + '</b>' + (l === 'kc' ? '<button type="button" class="btn b3" data-khpc style="min-height:38px">Phân công khách cũ</button>' : '') + '</div><div class="tw khotw only-d"><table data-nopg><thead><tr><th>Khách</th><th>Tuổi</th><th>' + (l === 'coc' ? 'Vaccine đã cọc' : 'Chủ đề, vaccine') + '</th><th>Trạng thái</th><th>Đang giữ</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td><b>' + tn(r) + '</b><small>' + esc([ma(r), r.l.sdt].filter(Boolean).join(' · ')) + '</small></td><td>' + esc(ageTxt(r.c)) + '</td><td>' + esc(ct(r)) + '</td><td>' + tag(r) + (r.x.them && r.tt !== 'chua' ? '<small>' + esc(r.x.them) + '</small>' : '') + '</td><td>' + esc(giu(r)) + (r.x.ng && r.x.shop ? '<small>' + esc(shopName(r.x.shop)) + '</small>' : '') + '</td></tr>' }).join('') + (rows.length ? '' : '<tr><td colspan="5" class="empty">Không có khách phù hợp.</td></tr>') + '</tbody></table></div>' +
      '<div class="only-m kcards">' + rows.map(function (r) { return '<div class="kc"><span class="kb"><span class="kt"><b>' + tn(r) + '</b>' + tag(r) + '</span><small>' + esc([ageTxt(r.c), r.l.sdt || ma(r)].filter(Boolean).join(' · ')) + '</small>' + (ct(r) ? '<small>' + esc(ct(r)) + '</small>' : '') + (giu(r) ? '<small>Đang giữ: ' + esc(giu(r)) + '</small>' : '') + '</span></div>' }).join('') + (rows.length ? '' : '<div class="empty">Không có khách phù hợp.</div>') + '</div>' +
      '<div class="row2" style="padding:10px"><span class="meta">' + so(all.length) + ' dòng · trang ' + ST.pg + '/' + pages + '</span><div style="display:flex;gap:8px;align-items:center"><select data-pgsize aria-label="Số dòng mỗi trang" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card);min-height:38px">' + [10, 15, 20, 30, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === PAGEN() ? ' selected' : '') + '>' + n + ' dòng</option>' }).join('') + '</select><button class="btn b3" data-pg="-1" style="min-height:38px" aria-label="Trang trước">‹</button><button class="btn b3" data-pg="1" style="min-height:38px" aria-label="Trang sau">›</button></div></div></div>';
    return h
  }
  document.addEventListener('click', function (e) { if (ME && e.target.closest && e.target.closest('[data-khpc]') && window.KCPC) KCPC('') });
  function khoRows(skipSt, skipAge) {
    if (khoL()) return khoRowsL(khoL(), skipSt, skipAge);
    var XD = xaShop(), XT = /^T:/.test(ST.kXa || '') ? xaCua(ST.kXa.slice(2)) : null, tc = turnsByCust(), q = ST.q.trim().toLowerCase(), f0 = ST.kFrom ? new Date(ST.kFrom + 'T00:00:00') : null, f1 = ST.kTo ? new Date(ST.kTo + 'T23:59:59') : null;
    return Object.keys(D.cus).map(function (k) { var c = D.cus[k], ts = tc[k] || [], l = (D.links[k] || [])[0] || {}; return { c: c, ts: ts, st: custState(ts), l: l } }).filter(function (r) {
      if (!skipSt && ST.f && r.st !== ST.f) return false; if (!skipAge && ST.band && ageKey(r.c) !== ST.band) return false; if (!skipAge && !inAgeRange(r.c)) return false;
      if (ST.kXa && (XT ? !XT[r.c.xa_phuong] : ST.kXa === '_' ? !!r.c.xa_phuong : ST.kXa === '+' ? !XD[r.c.xa_phuong] : ST.kXa === '-' ? !r.c.xa_phuong || !!XD[r.c.xa_phuong] : r.c.xa_phuong !== ST.kXa)) return false; if (ST.kSo && (ST.kSo === 'co') !== !!r.l.sdt) return false; if (ST.kNguon && r.c.ma_nguon !== ST.kNguon) return false; if (ST.kLo && r.c.ma_lo_nap !== ST.kLo) return false;
      if ((ST.sFrom || ST.sTo) && !(r.c.ngay_sinh && (!ST.sFrom || r.c.ngay_sinh >= ST.sFrom) && (!ST.sTo || r.c.ngay_sinh <= ST.sTo))) return false;
      if (ST.kShop && !r.ts.some(function (t) { return t.id_shop === ST.kShop })) return false;
      if (ST.kNv && !r.ts.some(function (t) { return t.recipient_type === 'EMPLOYEE' && t.ma_tk_nhan === ST.kNv })) return false;
      if ((f0 || f1) && !r.ts.some(function (t) { var d = t.d_giao; return d && !isNaN(d) && (!f0 || d >= f0) && (!f1 || d <= f1) })) return false;
      if (q && (r.c.ma_khach + ' ' + r.c.ma_tcqg + ' ' + r.c.ho_ten + ' ' + (r.l.sdt || '') + ' ' + (r.l.ho_ten || '')).toLowerCase().indexOf(q) < 0) return false; return true
    }).sort(function (a, b) { var x = a.c.ma_khach, y = b.c.ma_khach; return x.length - y.length || (x < y ? -1 : x > y ? 1 : 0) })
  }
  function agePanel(mode) {
    if (mode === 'pc' && !ST.ageOpenPc) return '<details class="agp agn1" id="agp" data-pc><summary><b>Xem từng tuổi</b></summary></details>';
    var R = khoRows(true, true), G = {}; AGE.forEach(function (a) { G[a[0]] = { n: 0, kho: 0, dang: 0, xong: 0 } }); R.forEach(function (r) { var x = G[ageKey(r.c)]; x.n++; x[r.st]++ });
    var last = 0; AGE.forEach(function (a, i) { if (a[0] === 'y5' || (a[0] !== 'na' && G[a[0]].n)) last = Math.max(last, i) });
    var L = AGE.slice(0, last + 1).concat(G.na.n ? [AGE[AGE.length - 1]] : []).filter(function (a) { return !khoL() || G[a[0]].n }), mx = Math.max.apply(null, L.map(function (a) { return G[a[0]].n }).concat([1])), g = ageRng(), cols = mode !== 'pc' && L.length > 14 ? 3 : 2;
    var open = ST.ageOpen == null ? window.innerWidth >= 960 : ST.ageOpen, w = function (v) { return (v / mx * 100).toFixed(2) + '%' };
    var inR = function (a) { if (!g || a[3] == null) return false; var lo = g[0] == null ? 0 : g[0] * 12, hi = g[1] == null ? 1e9 : (g[1] + 1) * 12; return a[3] >= lo && a[4] <= hi };
    var mSum = function (lo, hi) { var o = { n: 0, kho: 0 }; AGE.forEach(function (a) { if (a[3] != null && a[3] >= lo * 12 && (hi == null || a[4] <= (hi + 1) * 12)) { o.n += G[a[0]].n; o.kho += G[a[0]].kho } }); return o };
    var pick = R.filter(function (r) { return (!ST.band || ageKey(r.c) === ST.band) && inAgeRange(r.c) }), pickK = pick.filter(function (r) { return r.st === 'kho' }).length;
    var rl = !g ? '' : (g[0] == null || g[0] === 0) && g[1] === 0 ? 'dưới 1 tuổi' : g[0] != null && g[1] != null ? (g[0] === g[1] ? g[0] + ' tuổi' : 'từ ' + g[0] + ' đến ' + g[1] + ' tuổi') : g[0] != null ? 'từ ' + g[0] + ' tuổi trở lên' : 'từ 0 đến ' + g[1] + ' tuổi';
    var lab = [ST.band ? (AGE.filter(function (a) { return a[0] === ST.band })[0] || [])[1] : '', rl].filter(Boolean).join(' và ');
    var h = '<details class="' + (mode === 'pc' ? 'agp agn1" data-pc open' : 'card agp"' + (open ? ' open' : '')) + ' id="agp"><summary><b>' + (mode === 'pc' ? 'Từng tuổi' : 'Phân bổ theo độ tuổi') + '</b><span class="meta">' + R.length.toLocaleString('vi-VN') + ' khách theo bộ lọc đang chọn' + (ST.band || g ? ' (chưa tính lọc tuổi)' : '') + ' · tuổi tròn tính đến ' + new Date().toLocaleDateString('vi-VN') + ', chưa đủ tháng vẫn tính tuổi cũ</span></summary>' +
      '<div class="agm"><span class="meta">Mốc nhanh:</span>' + AGEM.map(function (x) { var s0 = mSum(x[1], x[2]), on = !ST.band && g && g[0] === x[1] && g[1] === x[2]; return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-agm="' + x[1] + ',' + (x[2] == null ? '' : x[2]) + '" aria-pressed="' + !!on + '">' + x[0] + '<em>' + s0.n.toLocaleString('vi-VN') + '</em></button>' }).join('') + '</div>' +
      '<div class="agt"><span><i class="ag-k"></i>' + KLN[khoL()][0] + '</span><span><i class="ag-d"></i>' + KLN[khoL()][1] + '</span><span><i class="ag-x"></i>' + KLN[khoL()][2] + '</span><span class="sp"></span><span>Bấm một dòng để lọc danh sách bên dưới</span></div>' +
      '<div class="agg c' + cols + '" style="--agr:' + Math.ceil(L.length / cols) + '">' + L.map(function (a) { var x = G[a[0]], on = ST.band === a[0]; return '<button type="button" class="agr' + (on ? ' on' : '') + (inR(a) ? ' in' : '') + (x.n ? '' : ' z') + '" data-age="' + a[0] + '" aria-pressed="' + on + '" title="' + (on ? 'Bỏ lọc ' : 'Lọc ') + a[1] + '"><span class="agn">' + a[1] + (a[2] ? '<small>' + a[2] + '</small>' : '') + '</span><span class="agb" aria-hidden="true"><i class="ag-k" style="width:' + w(x.kho) + '"></i><i class="ag-d" style="width:' + w(x.dang) + '"></i><i class="ag-x" style="width:' + w(x.xong) + '"></i></span><span class="agv"><b>' + x.n.toLocaleString('vi-VN') + '</b><small>' + x.kho.toLocaleString('vi-VN') + ' ' + KLN[khoL()][0].toLowerCase() + '</small></span></button>' }).join('') + '</div>' +
      '<div class="agf"><span class="agl"><b>Khoảng tuổi tùy chọn:</b></span><span>từ</span><input id="agfrom" type="number" min="0" max="120" inputmode="numeric" placeholder="0" aria-label="Tuổi từ" value="' + esc(ST.aFrom || '') + '"><span>đến</span><input id="agto" type="number" min="0" max="120" inputmode="numeric" placeholder="…" aria-label="Tuổi đến" value="' + esc(ST.aTo || '') + '"><span>tuổi</span>' +
      (lab ? '<span class="sp"></span><span class="agsel">Đang lọc <b>' + esc(lab) + '</b>: ' + pick.length.toLocaleString('vi-VN') + ' khách, ' + pickK.toLocaleString('vi-VN') + ' ' + KLN[khoL()][0].toLowerCase() + '</span><button type="button" class="btn b3" id="ageclr" style="min-height:40px">Bỏ lọc tuổi</button>' + (mode !== 'pc' && pickK && !khoL() ? '<button type="button" class="btn b1" id="agechia" style="min-height:40px">Chia Data nhóm này →</button>' : '') : '') + '</div></details>';
    return h
  }
  /* ---------- Phân công Data: nhìn là biết đã giao gì, còn lại bao nhiêu trên tổng số (30/12) ----------
     Đếm theo khách, một lần cho mỗi bản dữ liệu. Các số này luôn là cả kho, không đổi theo bộ lọc của danh sách bên dưới. */
  function pdDem() {
    var ng = new Date().toDateString(); if (pdDem.d === D && pdDem.ng === ng) return pdDem.o; var tc = turnsByCust(), z = function () { return { n: 0, kho: 0, dang: 0, xong: 0, ko: 0 } }, o = { T: z(), tuoi: {}, xa: {}, nh: {}, x2: {} }, X = xaShop(), TT = {}; dsTT().forEach(function (t) { TT[t.id_shop] = 1 });
    Object.keys(D.cus).forEach(function (k) { var c = D.cus[k], st = custState(tc[k]), t = dbTuoi(c) || 'na', x = c.xa_phuong || '_', L = X[x] || [], g = x === '_' ? '_' : L.filter(function (i) { return TT[i] })[0] || (L.length ? L[0] : '-'), ko = st === 'kho' && !(D.links[k] || []).some(function (l) { return l.sdt });
      o.x2[x] = g; [o.T, o.tuoi[t] = o.tuoi[t] || z(), o.xa[x] = o.xa[x] || z(), o.nh[g] = o.nh[g] || z()].forEach(function (a) { a.n++; a[st]++; if (ko) a.ko++ }) });
    pdDem.d = D; pdDem.ng = ng; return pdDem.o = o
  }
  function pdChuTuoi() { var g = ageRng(); if (ST.band) return (AGE.filter(function (a) { return a[0] === ST.band })[0] || [])[1] || ''; if (!g) return ''; var t = DBT.filter(function (t) { var r = pdTuoi(t); return String(g[0] == null ? 0 : g[0]) === r[0] && String(g[1] == null ? '' : g[1]) === r[1] })[0]; return t ? t[1].toLowerCase() : 'từ ' + (g[0] || 0) + (g[1] == null ? ' tuổi trở lên' : ' đến ' + g[1] + ' tuổi') }
  function pdThanh(a) { var n = a.n || 1; return '<span class="pdb" role="img" aria-label="Đã giao ' + Math.round((a.dang + a.xong) / n * 100) + ' phần trăm">' + [['x', a.xong], ['d', a.dang]].map(function (v) { return v[1] ? '<i class="' + v[0] + '" style="width:' + (v[1] / n * 100).toFixed(2) + '%"></i>' : '' }).join('') + '</span>' }
  function pdTuoi(t) { return [String(t[2] / 12), t[3] > 1e8 ? '' : String(t[3] / 12 - 1)] }
  function pdNhin() {
    var o = pdDem(), T = o.T, xem = ST.pdXem || 'tuoi', coXa = Object.keys(o.xa).some(function (x) { return x !== '_' }), lon = D.lon; if (xem === 'xa' && !coXa) xem = 'tuoi';
    var h = '<div class="pdt"><section class="card pdk" aria-label="Data còn lại"><div class="pdn"><b>' + so(T.kho) + '</b> khách chưa giao</div><div class="meta">trên tổng ' + so(T.n) + ' khách TCQG</div>' + pdThanh(T) +
      '<div class="pdf">' + [['kho', 'Chưa giao', T.kho, 'k'], ['dang', 'Đang giao', T.dang, 'd'], ['xong', 'Đã xong', T.xong, 'x'], ['', 'Tất cả', T.n, '']].map(function (x) { var on = (ST.f || '') === x[0]; return '<button type="button" class="chip' + (on ? ' on' : '') + (x[0] ? '' : ' an') + '" data-f="' + (on ? '' : x[0]) + '" aria-pressed="' + on + '">' + (x[3] ? '<i class="' + x[3] + '"></i>' : '') + '<span>' + x[1] + '</span><b>' + so(x[2]) + '</b></button>' }).join('') + '</div>' + (T.ko ? '<div class="meta">' + so(T.ko) + ' khách chưa giao còn thiếu số điện thoại.</div>' : '') + '</section>';
    var nut = function (v, ten, on, phu) { return '<button type="button" class="pdr" data-pdr="' + esc(v) + '" aria-pressed="' + !!on + '">' + esc(ten) + (phu ? '<em>' + phu + '</em>' : '') + '</button>' },
      chia = function (v, a, ten) { return lon && a.kho - a.ko > 0 ? '<button type="button" class="btn b3" data-pdc="' + esc(v) + '" aria-label="Chia ' + esc(ten) + '">Chia</button>' : '' },
      dong = function (lop, dau, a, on, c, gan) { return '<tr class="' + lop + (on ? ' on' : '') + '"' + (gan || '') + '><td><div class="pdl">' + dau + pdThanh(a) + '<small class="pdm">đã giao ' + so(a.dang + a.xong) + ' / ' + so(a.n) + '</small></div></td><td class="num an">' + so(a.n) + '</td><td class="num an">' + so(a.dang + a.xong) + '</td><td class="num"><b>' + so(a.kho) + '</b></td><td class="pdc">' + c + '</td></tr>' }, b = '', dau = '<th class="an">Tổng</th><th class="an">Đã giao</th><th>Còn lại</th><th></th>', het = '', id = 'pdxa';
    if (xem === 'tuoi') { var g = ST.band ? null : ageRng(); b = DBT.concat([['na', 'Chưa rõ ngày sinh']]).filter(function (t) { return o.tuoi[t[0]] || t[0] !== 'na' }).map(function (t) { var a = o.tuoi[t[0]] || { n: 0, kho: 0, dang: 0, xong: 0, ko: 0 }, r = t[2] == null ? null : pdTuoi(t), on = r && g && String(g[0] == null ? 0 : g[0]) === r[0] && String(g[1] == null ? '' : g[1]) === r[1]; return dong('', r ? nut('t:' + t[0], t[1], on) : '<b class="pdr">' + t[1] + '</b>', a, on, r ? chia('t:' + t[0], a, t[1]) : '') }).join('') }
    else if (xem === 'xa') {
      var K = Object.keys(o.nh), hang = function (k) { return k === '_' ? 3 : k === '-' ? 2 : laTT(D.shops[k]) ? 0 : 1 }, tenK = function (k) { return k === '_' ? 'Chưa có xã, phường' : k === '-' ? 'Ngoài địa bàn' : tenTT(D.shops[k]) }; K.sort(function (p, q) { return hang(p) - hang(q) || o.nh[q].kho - o.nh[p].kho });
      het = VXBD.gnHet(id, K.filter(function (k) { return k !== '_' && k !== '-' })); b = K.map(function (k) { var XS = Object.keys(o.x2).filter(function (x) { return o.x2[x] === k }).sort(function (p, q) { return o.xa[q].kho - o.xa[p].kho || p.localeCompare(q, 'vi') }), a = o.nh[k], trong = k !== '-' && k !== '_', loc = k === '_' ? '_' : k === '-' ? '-' : 'T:' + k;
        return dong('g', k === '_' ? nut('x:_', tenK(k), ST.kXa === '_') : VXBD.gnNut(trong ? id : 'pdxn', k, tenK(k), so(XS.length) + ' xã'), a, ST.kXa === loc, trong ? chia('s:' + k, a, tenK(k)) : '') + (k === '_' ? '' : (trong ? XS : XS.slice(0, 15)).map(function (x) { return dong('c', nut('x:' + x, x, ST.kXa === x), o.xa[x], ST.kXa === x, trong ? chia('x:' + x, o.xa[x], x) : '', VXBD.gnCon(trong ? id : 'pdxn', k)) }).join('') + (!trong && XS.length > 15 ? '<tr class="c"' + VXBD.gnCon('pdxn', k) + '><td colspan="5" class="meta">và ' + so(XS.length - 15) + ' xã khác, tìm ở ô Mọi xã / phường bên dưới</td></tr>' : '')) }).join('') }
    else {
      var P = {}, R = {}, cong = function (a, x) { a.n++; if (x.tt === 'chua') a.chua++; else a.lam++; if (x.tt === 'xong') a.xong++ }, y = function () { return { n: 0, chua: 0, lam: 0, xong: 0 } }, TC = y(); id = 'pdai'; (window.CVN ? CVN().muc() : []).forEach(function (x) { if (x.loai !== 'data') return; var s = x.shop || '', k = x.ng || 'SHOP:' + s; P[s] = P[s] || y(); R[s] = R[s] || {}; R[s][k] = R[s][k] || y(); cong(P[s], x); cong(R[s][k], x); cong(TC, x) });
      var S1 = Object.keys(P).sort(function (p, q) { return P[q].n - P[p].n }), dg = function (lop, dau, a, s, k, gan) { return '<tr class="' + lop + '"' + (gan || '') + '><td>' + dau + '</td>' + ['n', 'chua', 'lam', 'xong'].map(function (c) { return '<td class="num' + (c === 'xong' ? ' an' : '') + '">' + LSO(a[c], c === 'n' ? 'tat' : c, s, k, 'data') + '</td>' }).join('') + '</tr>' };
      dau = '<th>Được giao</th><th>Chưa làm</th><th>Đã làm</th><th class="an">Đã xong</th>'; het = VXBD.gnHet(id, S1); b = S1.map(function (s) { return dg('g', VXBD.gnNut(id, s, '\u0001', Object.keys(R[s]).length + ' nơi nhận').replace('\u0001', '<span class="pdtf">' + esc(shopName(s)) + '</span><span class="pdts">' + esc((window.VXLT ? VXLT.shopNgan(shopName(s)) : shopName(s)).split(',')[0]) + '</span>'), P[s], s, null) + Object.keys(R[s]).sort(function (p, q) { return R[s][q].n - R[s][p].n }).map(function (k) { return dg('c', '<span class="pdr">' + esc(recvName(k)) + '</span>', R[s][k], s, k, VXBD.gnCon(id, s)) }).join('') }).join('') + (S1.length > 1 || TC.n > T.dang + T.xong ? dg('t', '<b class="pdr">Tổng ' + S1.length + ' Shop' + (TC.n > T.dang + T.xong ? '<em>' + so(TC.n) + ' lượt của ' + so(T.dang + T.xong) + ' khách, có khách giao lại</em>' : '') + '</b>', TC, null, null) : '') || '<tr><td colspan="5" class="empty">Chưa giao Data cho ai.</td></tr>' }
    return h + '<section class="card pdg" aria-label="Còn lại ở đâu"><div class="pdh"><div class="chips" role="group" aria-label="Xem theo">' + [['tuoi', 'Độ tuổi'], coXa && ['xa', 'Xã'], ['ai', 'Đã giao cho ai']].filter(Boolean).map(function (x) { return '<button type="button" class="chip' + (xem === x[0] ? ' on' : '') + '" data-pdx="' + x[0] + '" aria-pressed="' + (xem === x[0]) + '">' + x[1] + '</button>' }).join('') + '</div></div>' +
      '<table class="pdb1" data-nopg><thead><tr><th>' + { tuoi: 'Độ tuổi', xa: 'Nơi phụ trách', ai: 'Người nhận' }[xem] + het + '</th>' + dau + '</tr></thead><tbody>' + b + '</tbody></table>' + (xem === 'tuoi' ? agePanel('pc') : '') + '</section></div>'
  }
  /* bấm một dòng: lọc danh sách. Bấm Chia: sang màn chia theo địa bàn, chọn sẵn đúng nhóm đó */
  function pdGan() {
    if (!$('.pdt')) return; var ve = function (toi) { var y = window.scrollY; ST.pg = 1; render(); window.scrollTo(0, y); if (toi && window.innerWidth < 960) { var e = $('#pdds'); if (e) e.scrollIntoView({ block: 'start' }) } }, tuoi = function (k) { return DBT.filter(function (t) { return t[0] === k })[0] };
    document.querySelectorAll('[data-pdx]').forEach(function (b) { b.onclick = function () { ST.pdXem = b.dataset.pdx; ve() } });
    document.querySelectorAll('[data-pdr]').forEach(function (b) { b.onclick = function () { var v = b.dataset.pdr, k = v.slice(2), on = b.getAttribute('aria-pressed') === 'true', r; if (v[0] === 't') { r = pdTuoi(tuoi(k)); ST.band = ''; ST.aFrom = on ? '' : r[0]; ST.aTo = on ? '' : r[1] } else ST.kXa = on ? '' : k; ST.pdMo = !on; ve(!on) } });
    document.querySelectorAll('.pdf [data-f]').forEach(function (b) { b.onclick = function () { ST.f = b.dataset.f; ST.pdMo = true; ve(true) } }); var md = $('.pdq.card') || $('[data-pdmo]'); if (md) md.onclick = function () { ST.pdMo = !ST.pdMo; ve(ST.pdMo) };
    document.querySelectorAll('[data-pdc]').forEach(function (b) { b.onclick = function () { var v = b.dataset.pdc, k = v.slice(2), s = dbS(), X = xaShop(), id = v[0] === 's' ? k : v[0] === 'x' ? pdDem().x2[k] : '';
      s.xa = {}; s.so = {}; s.bo = {}; s.tt = {}; s.ngoai = false; s.tuoi = {}; if (v[0] === 't') s.tuoi[k] = 1; else { DBT.forEach(function (t) { s.tuoi[t[0]] = 1 }); dsTT().forEach(function (t) { if (t.id_shop !== id) s.tt[t.id_shop] = 1 }); s.vt = !laTT(D.shops[id] || {}); if (v[0] === 'x') Object.keys(X).forEach(function (x) { if (x !== k) s.xa[x] = 1 }) }
      ST.pcTu = window.scrollY + 1; ST.pcTab = 'db'; render(); window.scrollTo(0, 0) } })
  }
  function pgKho(mode) {
    if (mode !== 'pc' && khoL()) return pgKhoL(khoL());
    var all = khoRows(), base = khoRows(true), cnt = { '': base.length, kho: 0, dang: 0, xong: 0 }; base.forEach(function (r) { cnt[r.st]++ });
    var pages = Math.max(1, Math.ceil(all.length / PAGEN())); ST.pg = Math.min(ST.pg, pages); var rows = all.slice((ST.pg - 1) * PAGEN(), ST.pg * PAGEN()), n = Object.keys(ST.sel).length;
    var h = mode === 'pc' ? '' : head('Kho Data', '', '') + (window.VXKHO ? VXKHO() : '');
    var SHK = shops(), staffK = ST.kShop ? staffOf(ST.kShop) : [], act = !!(ST.q || ST.band || ST.aFrom || ST.aTo || ST.f || ST.kShop || ST.kNv || ST.kFrom || ST.kTo || ST.sFrom || ST.sTo || ST.kXa || ST.kNguon || ST.kLo || ST.kSo);
    var nAct = [ST.kShop, ST.kNv, ST.kFrom, ST.kTo, ST.band, ST.aFrom || ST.aTo, ST.sFrom, ST.sTo, ST.kXa, ST.kNguon, ST.kSo].filter(Boolean).length, XA = {}; Object.keys(D.cus).forEach(function (k) { var x = D.cus[k].xa_phuong; if (x) XA[x] = (XA[x] || 0) + 1 }); var XDK = xaShop(), XAK = Object.keys(XA).sort(function (p, q) { return !!XDK[q] - !!XDK[p] || p.localeCompare(q, 'vi') }), kopen = !!ST.kOpen;
    var hep = window.innerWidth < 960, dong = mode === 'pc' && !D.lon && hep && !ST.pdMo && !n && !nAct && !ST.q && !ST.kLo;
    if (mode === 'pc') h += (D.lon ? '' : pdNhin()) + '<div class="pdq' + (dong ? ' card' : '') + '" id="pdds"><h2>Chọn từng khách</h2><span class="meta"><b>' + so(all.length) + '</b> khách' + (function () { var L = [{ kho: 'chưa giao', dang: 'đang giao', xong: 'đã xong' }[ST.f], ST.kXa === '_' ? 'chưa có xã' : ST.kXa === '-' ? 'ngoài địa bàn' : ST.kXa === '+' ? 'trong địa bàn' : /^T:/.test(ST.kXa || '') ? tenTT(D.shops[ST.kXa.slice(2)] || {}) : ST.kXa, pdChuTuoi()].filter(Boolean); return L.length ? ' ' + esc(L.join(', ')) : '' })() + (act && (nAct || ST.q || ST.kLo) ? ' <button type="button" class="lnk" id="kclr2">Bỏ lọc</button>' : '') + '</span>' + (hep && !D.lon && (dong || ST.pdMo) ? '<button type="button" class="lnk" data-pdmo aria-expanded="' + !dong + '">' + (dong ? 'Mở' : 'Thu gọn') + '</button>' : '') + '</div>';
    if (dong) return h;
    h += '<div class="kf"><div class="search">' + ic('search') + '<input id="kq" placeholder="Tìm tên, mã khách, SĐT…" aria-label="Tìm khách" value="' + esc(ST.q) + '"></div><details class="kfa" id="kfa"' + (kopen ? ' open' : '') + '><summary>Bộ lọc' + (nAct ? ' · ' + nAct + ' đang bật' : '') + '</summary><div class="kfb">' +
      sel('kshop', [['', 'Mọi Shop']].concat(SHK.map(function (x) { return [x.id_shop, x.ten_shop] })), ST.kShop) +
      '<select id="knv" aria-label="Nhân viên"' + (ST.kShop ? '' : ' disabled') + '><option value="">' + (ST.kShop ? 'Mọi nhân viên' : 'Chọn Shop trước') + '</option>' + staffK.map(function (a) { return '<option value="' + esc(a.ma_tk) + '"' + (ST.kNv === a.ma_tk ? ' selected' : '') + '>' + esc(a.ho_ten) + '</option>' }).join('') + '</select>' +
      '<label class="kd"><span>Giao từ</span><input type="date" id="kfrom" value="' + esc(ST.kFrom || '') + '"></label><label class="kd"><span>đến</span><input type="date" id="kto" value="' + esc(ST.kTo || '') + '"></label>' +
      (XAK.length ? sel('kxa', [['', 'Mọi xã / phường']].concat(D.lon ? dsTT().map(function (t) { return ['T:' + t.id_shop, 'Xã của ' + tenTT(t)] }) : [], [['+', 'Trong địa bàn Shop'], ['-', 'Ngoài địa bàn'], ['_', 'Chưa có xã / phường']]).filter(function (x) { return D.lon || !/[+-]/.test(x[0]) }).concat(XAK.map(function (x) { return [x, x + ' (' + XA[x] + ')'] })), ST.kXa || '') : '') + (D.src ? sel('knguon', [['', 'Mọi nguồn']].concat(D.src.map(function (s) { return [s.ma, s.ten] })), ST.kNguon || '') : '') +
      sel('kso', [['', 'SĐT: tất cả'], ['co', 'Có SĐT'], ['ko', 'Chưa có SĐT']], ST.kSo || '') + sel('fband', [['', 'Mọi độ tuổi']].concat(AGE.map(function (a) { return [a[0], a[1]] })), ST.band) + '<label class="kd"><span>Sinh từ</span><input type="date" id="sfrom" value="' + esc(ST.sFrom || '') + '"></label><label class="kd"><span>đến</span><input type="date" id="sto" value="' + esc(ST.sTo || '') + '"></label>' + (act ? '<button class="btn b3" id="kclr" style="min-height:42px">Xóa bộ lọc</button>' : '') + '</div></details></div>';
    if (mode !== 'pc' || D.lon) h += '<div class="chips">' + [['', 'Tất cả'], ['kho', 'Chưa giao'], ['dang', 'Đang giao'], ['xong', 'Đã xong']].map(function (x) { return '<button class="chip ' + (ST.f === x[0] ? 'on' : '') + '" data-f="' + x[0] + '">' + x[1] + '<em>' + so(cnt[x[0]]) + '</em></button>' }).join('') + '</div>';
    if (mode !== 'pc') h += (!act ? '' : '<div class="meta ktot">Khớp bộ lọc: <b>' + so(all.length) + '</b> khách Data TCQG' + (ST.kLo ? ' · <button class="chip on" id="klox" style="min-height:32px">Lô nạp ' + esc(ST.kLo) + ' ✕</button>' : '') + '</div>');
    if (mode !== 'pc') h += agePanel(mode);
    var srcN = function (c) { var s = c.ma_nguon && D.src ? D.src.filter(function (x) { return x.ma === c.ma_nguon })[0] : null; return [c.xa_phuong, s ? s.ten : ''].filter(Boolean).join(' · ') };
    var tagK = { kho: '<span class="tag t-new">Chưa giao</span>', dang: '<span class="tag t-prog">Đang giao</span>', xong: '<span class="tag t-ok">Đã xong</span>' };
    var whoOf = function (r) { var op = r.ts.filter(open_)[0]; return op ? (op.recipient_type === 'SHOP' ? shopName(op.id_shop) + ' (Shop)' : nm(op.ma_tk_nhan)) : '' };
    h += '<div class="card" style="padding:6px 8px"><div class="tw khotw only-d"><table data-nopg><thead><tr><th style="width:36px"><input type="checkbox" id="selpg" aria-label="Chọn cả trang" ' + (rows.length && rows.every(function (r) { return ST.sel[r.c.ma_khach] }) ? 'checked' : '') + ' style="width:20px;height:20px"></th><th>Khách</th><th>Tuổi</th><th>Phụ huynh</th><th>Trạng thái</th><th>Đang giữ</th><th class="xkc"></th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr' + (ST.sel[r.c.ma_khach] ? ' class="picked"' : '') + '><td><input type="checkbox" data-k="' + esc(r.c.ma_khach) + '" aria-label="Chọn ' + esc(r.c.ho_ten) + '" ' + (ST.sel[r.c.ma_khach] ? 'checked' : '') + ' style="width:20px;height:20px"></td><td><b>' + khoTen(r) + '</b><span data-lt="T:' + esc(r.c.ma_khach) + '"></span><small>' + esc(r.c.ma_tcqg || r.c.ma_khach) + '</small>' + (srcN(r.c) ? '<small>' + esc(srcN(r.c)) + '</small>' : '') + '</td><td>' + esc(ageTxt(r.c)) + '</td><td>' + esc(r.l.ho_ten || '') + '<small>' + esc(r.l.sdt || '') + '</small></td><td>' + tagK[r.st] + '</td><td>' + esc(whoOf(r)) + '</td><td class="xkc">' + nutXoa('data-xk="' + esc(r.c.ma_khach) + '"', r.c.ho_ten) + '</td></tr>' }).join('') +
      (rows.length ? '' : '<tr><td colspan="7" class="empty">Không có khách phù hợp.</td></tr>') + '</tbody></table></div>' +
      '<div class="only-m kcards"><button class="btn b3" data-selpage style="min-height:40px;justify-self:start">Chọn cả trang</button>' + rows.map(function (r) { return '<label class="kc' + (ST.sel[r.c.ma_khach] ? ' picked' : '') + '"><input type="checkbox" data-k="' + esc(r.c.ma_khach) + '" aria-label="Chọn ' + esc(r.c.ho_ten) + '" ' + (ST.sel[r.c.ma_khach] ? 'checked' : '') + '><span class="kb"><span class="kt"><b>' + khoTen(r) + '</b>' + tagK[r.st] + '</span>' + nutXoa('data-xk="' + esc(r.c.ma_khach) + '"', r.c.ho_ten) + '<small>' + esc(ageTxt(r.c)) + (r.l.ho_ten ? ' · ' + esc(r.l.ho_ten) : '') + '</small>' + (r.l.sdt ? '<small>' + esc(r.l.sdt) + '</small>' : '') + (srcN(r.c) ? '<small>' + esc(srcN(r.c)) + '</small>' : '') + (whoOf(r) ? '<small>Đang giữ: ' + esc(whoOf(r)) + '</small>' : '') + '</span></label>' }).join('') + (rows.length ? '' : '<div class="empty">Không có khách phù hợp.</div>') + '</div>' +
      '<div class="row2" style="padding:10px"><span class="meta">' + all.length + ' khách · trang ' + ST.pg + '/' + pages + '</span><div style="display:flex;gap:8px;align-items:center"><select data-pgsize aria-label="Số dòng mỗi trang" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card);min-height:38px">' + [10, 15, 20, 30, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === PAGEN() ? ' selected' : '') + '>' + n + ' dòng</option>' }).join('') + '</select><button class="btn b3" data-pg="-1" style="min-height:38px" aria-label="Trang trước">‹</button><button class="btn b3" data-pg="1" style="min-height:38px" aria-label="Trang sau">›</button></div></div></div>';
    h += '<div class="bulk" style="' + (n ? '' : 'display:none') + '"><b>Đã chọn ' + n + ' khách</b><span class="sp"></span>' + (all.length > n ? '<button class="btn b3" id="seltop" style="min-height:42px" title="Chọn cả ' + all.length + ' khách đang lọc">Chọn cả ' + all.length + '</button>' : '') + '<button class="btn b3" id="selclr" style="min-height:42px">Bỏ chọn</button><button class="btn b3 xdh" id="xkn" style="min-height:42px">' + ic('trash') + 'Xoá</button>' + cdPick() + '<button class="btn b1" id="asg" style="min-height:42px">Phân công</button></div>';
    return h
  }
  function topicsOn() { return topicsAll().filter(function (c) { return c.dang_dung }).sort(function (a, b) { return (a.thu_tu || 0) - (b.thu_tu || 0) }) }
  function cdPick() { var TP = topicsOn(); if (ST.pcCd && !TP.some(function (c) { return c.ma_dm === ST.pcCd })) ST.pcCd = ''; return '<select id="pcsel-cd" aria-label="Chủ đề giao" title="Chủ đề của lần giao này" style="min-height:42px;max-width:230px;border:0;border-radius:var(--r-sm);padding:0 10px;background:#fff;color:var(--ink);font:inherit;font-weight:600">' + [['', 'Chọn chủ đề giao…']].concat(TP.map(function (c) { return [c.ma_dm, c.ten] })).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === (ST.pcCd || '') ? ' selected' : '') + '>' + esc(o[1]) + '</option>' }).join('') + '</select>' }
  function assignModal() {
    var ks = Object.keys(ST.sel); if (!ks.length) return; var tc = turnsByCust(), openN = ks.filter(function (k) { return custState(tc[k]) === 'dang' }).length;
    var GIU = dbKho().giu, SN = shops().filter(function (x) { return staffOf(x.id_shop).length }).sort(function (a, b) { return laTT(b) - laTT(a) }), m = { kieu: 'NHAN_VIEN', mo: {}, who: {}, shopSel: {}, ql: true, giaolai: false, cd: ST.pcCd || '', han: new Date().toISOString().slice(0, 10) };
    var d = document.createElement('div'); d.className = 'modal'; var GY = D.lon ? goiY(ks) : null; if (GY && GY.co) { m.kieu = 'XA'; m.bo = {}; m.le = '' }
    function draw() {
      var oldCard = d.querySelector('.card'), keepTop = oldCard ? oldCard.scrollTop : 0;
      var topics = topicsOn(); if (m.cd && !topics.some(function (c) { return c.ma_dm === m.cd })) m.cd = ''; var cdTen = m.cd ? (D.dm[m.cd] || {}).ten || '' : '';
      var SH = shops(), nWho = Object.keys(m.who).length, nShop = Object.keys(m.shopSel).length, CX = m.kieu === 'XA' ? chiaXa(GY, m) : null, n = CX ? CX.nguoi : m.kieu === 'SHOP' ? nShop : nWho, per = n ? Math.ceil((ks.length - (m.giaolai ? 0 : openN)) / n) : 0;
      d.innerHTML = '<div class="card" style="width:100%;max-width:640px;border-radius:22px 22px 0 0;padding:18px;max-height:92vh;overflow:auto"><h2 style="font-size:19px;margin:0 0 4px">Phân công ' + ks.length + ' khách</h2><div class="meta" style="margin-bottom:12px">Chia đều cho những người hoặc Shop bạn chọn. Mỗi khách một lượt giao riêng, giữ nguyên mã khách.</div>' +
        '<div class="form2" style="grid-template-columns:1fr;margin:0 0 12px"><div><label class="meta" for="mcd"><b style="color:var(--ink)">1. Chủ đề giao *</b></label><div style="display:flex;gap:8px">' + sel('mcd', [['', '— chọn chủ đề —']].concat(topics.map(function (c) { return [c.ma_dm, c.ten] })), m.cd) + '<button class="btn b3" id="mcdadd" style="min-height:44px;white-space:nowrap" title="Tạo chủ đề mới, ví dụ Cúm, HPV">+ Thêm chủ đề</button></div></div></div>' +
        '<div class="meta" style="margin:0 0 6px"><b style="color:var(--ink)">2. Người nhận</b></div>' +
        '<div class="chips" style="margin-bottom:10px">' + (GY && GY.co ? '<button class="chip ' + (m.kieu === 'XA' ? 'on' : '') + '" data-kieu="XA">Gợi ý theo xã</button>' : '') + '<button class="chip ' + (m.kieu === 'NHAN_VIEN' ? 'on' : '') + '" data-kieu="NHAN_VIEN">Từng nhân viên</button><button class="chip ' + (m.kieu === 'SHOP' ? 'on' : '') + '" data-kieu="SHOP">Cả cục cho Shop</button></div>' +
        (CX ? veXa(GY, m, CX) : m.kieu === 'NHAN_VIEN' ? '<div class="row2" style="margin-bottom:6px"><span class="meta">Đã chọn ' + nWho + ' người</span><button type="button" class="chip" data-mhet>' + (SN.every(function (s) { return m.mo[s.id_shop] }) ? 'Thu gọn hết' : 'Mở hết') + '</button></div><table class="zbt" data-nopg style="margin-bottom:12px"><tbody>' + SN.map(function (s) { var st = staffOf(s.id_shop), nc = st.filter(function (a) { return m.who[a.ma_tk] }).length, mo = !!m.mo[s.id_shop];
            return '<tr class="sh"><td><input type="checkbox" data-allshop="' + esc(s.id_shop) + '" aria-label="Chọn cả ' + esc(s.ten_shop) + '"' + (nc ? ' checked' : '') + (nc && nc < st.length ? ' data-vua' : '') + '><a href="#" data-mosh="' + esc(s.id_shop) + '" aria-expanded="' + mo + '" style="color:inherit">' + (mo ? '▾ ' : '▸ ') + esc(laTT(s) ? tenTT(s) : s.ten_shop) + '</a><small>' + nc + '/' + st.length + ' người nhận</small></td></tr>' +
              (mo ? st.map(function (a) { return '<tr class="nv"><td><label><input type="checkbox" data-w="' + esc(a.ma_tk) + '"' + (m.who[a.ma_tk] ? ' checked' : '') + '>' + esc(a.ho_ten) + ' <span class="meta">· ' + (a.vai_tro === 'QUAN_LY' ? 'Quản lý, ' : '') + 'đang giữ ' + so(GIU[a.ma_tk] || 0) + '</span></label></td></tr>' }).join('') : '') }).join('') + '</tbody></table>'
          : '<div class="meta" style="margin:-2px 0 10px">Giao nguyên cục cho Shop, Quản lý tự chia cho nhân viên theo số lượng từng người. Chọn nhiều Shop thì chia đều giữa các Shop.</div><div class="sec"><h3>Chọn Shop nhận</h3><div style="display:grid;gap:6px">' + SH.map(function (s) { return '<label class="row" style="cursor:pointer"><input type="checkbox" data-sh="' + esc(s.id_shop) + '" ' + (m.shopSel[s.id_shop] ? 'checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span>' + esc(s.ten_shop) + ' <span class="meta">· Quản lý ' + esc(qlOf(s.id_shop)) + '</span></span></label>' }).join('') + '</div></div>' +
            '<label class="sw"><input type="checkbox" id="mql" ' + (m.ql ? 'checked' : '') + '><div><b>Quản lý được chia cho nhân viên</b><small>Bật sẵn. Tắt thì Quản lý chỉ xem, chưa chia được. Đổi lại được ở Phân công, Lịch sử giao.</small></div></label>') +
        '<div class="form2"><div><label class="meta" for="mhan">Hạn liên hệ</label><input type="date" id="mhan" value="' + esc(m.han) + '"></div><div></div></div>' +
        (openN && CX ? '<div class="meta" style="margin-top:8px">Bỏ qua ' + openN + ' khách đang có người giữ.</div>' : openN ? '<label class="sw" style="margin-top:8px"><input type="checkbox" id="mgl" ' + (m.giaolai ? 'checked' : '') + '><div><b>Vẫn giao ' + openN + ' khách đang có lượt mở</b><small>Mặc định bỏ qua để tránh nhiều người cùng gọi một khách. Bật là giao ngoại lệ.</small></div></label>' : '') +
        '<div class="alert" style="margin-top:10px"><i>Σ</i><div><b>' + (CX ? (CX.so ? 'Giao ' + so(CX.so) + ' khách cho ' + n + ' người' + (CX.con ? ' · để lại kho ' + so(CX.con) : '') : 'Chưa chọn người nhận') : n ? 'Giao ' + (ks.length - (m.giaolai ? 0 : openN)) + ' khách cho ' + n + (m.kieu === 'SHOP' ? ' Shop' : ' người') + ' · khoảng ' + per + ' khách mỗi nơi' : 'Chưa chọn người nhận') + '</b><small>' + (cdTen ? 'Chủ đề: ' + esc(cdTen) : 'Chưa chọn chủ đề giao (bắt buộc)') + '</small></div></div>' +
        '<div class="acts" style="margin-top:6px"><button class="btn b3" id="mx" style="flex:1">Hủy</button><button class="btn b1" id="mok" style="flex:1.4" ' + (n && m.cd ? '' : 'disabled') + '>Xác nhận giao</button></div></div>';
      var newCard = d.querySelector('.card'); if (newCard) newCard.scrollTop = keepTop;
      d.querySelectorAll('[data-kieu]').forEach(function (b) { b.onclick = function () { m.kieu = b.dataset.kieu; draw() } });
      d.querySelectorAll('[data-xw]').forEach(function (b) { b.onchange = function () { m.bo[b.dataset.xw] = !b.checked; draw() } }); var xl = d.querySelector('#mle'); if (xl) xl.onchange = function () { m.le = xl.value; draw() };
      d.querySelectorAll('[data-w]').forEach(function (b) { b.onchange = function () { b.checked ? m.who[b.dataset.w] = 1 : delete m.who[b.dataset.w]; draw() } });
      d.querySelectorAll('[data-sh]').forEach(function (b) { b.onchange = function () { b.checked ? m.shopSel[b.dataset.sh] = 1 : delete m.shopSel[b.dataset.sh]; draw() } });
      d.querySelectorAll('[data-vua]').forEach(function (b) { b.indeterminate = true });
      d.querySelectorAll('[data-allshop]').forEach(function (b) { b.onchange = function () { staffOf(b.dataset.allshop).forEach(function (x) { if (b.checked) m.who[x.ma_tk] = 1; else delete m.who[x.ma_tk] }); draw() } });
      d.querySelectorAll('[data-mosh]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); m.mo[a.dataset.mosh] = !m.mo[a.dataset.mosh]; draw() } }); var mh = d.querySelector('[data-mhet]'); if (mh) mh.onclick = function () { var mo = mh.textContent === 'Mở hết'; SN.forEach(function (s) { m.mo[s.id_shop] = mo }); draw() };
      var q = d.querySelector('#mql'); if (q) q.onchange = function () { m.ql = q.checked; draw() }; var g = d.querySelector('#mgl'); if (g) g.onchange = function () { m.giaolai = g.checked; draw() };
      d.querySelector('#mcd').onchange = function () { m.cd = this.value; ST.pcCd = m.cd; draw() };
      d.querySelector('#mhan').onchange = function () { m.han = this.value };
      d.querySelector('#mcdadd').onclick = function () { ASMD2.quickAdd('topic', function (ma) { m.cd = ma; ST.pcCd = ma; draw() }) };
      d.querySelector('#mx').onclick = function () { d.remove() };
      d.querySelector('#mok').onclick = function () {
        var cd = m.cd, han = d.querySelector('#mhan').value, btn = d.querySelector('#mok'); btn.disabled = true; btn.textContent = 'Đang giao…';
        if (CX) { if (CX.so > 5000) { btn.disabled = false; btn.textContent = 'Xác nhận giao'; toast('Mỗi lần giao tối đa 5.000 khách.', 0, 1); return } rpc('u_asm_giao_cum', { p_giao: CX.ds, p_chu_de: cd, p_han: han || null, p_cho_ql_chia: true, p_req: m.req = m.req || rid() }).then(function (r) { d.remove(); ST.sel = {}; toast('Đã giao ' + so(r.so_luot) + ' khách (' + r.ma_lan_pc + ')' + (r.bo_qua ? ', bỏ qua ' + r.bo_qua + ' khách vừa được giao' : '')); if (window.VXLT) VXLT.tai(true); return load(true) }).then(render, function (e) { btn.disabled = false; btn.textContent = 'Xác nhận giao'; fail(e) }); return }
        rpc('u_asm_assign', { p_ma_khachs: ks, p_kieu: m.kieu, p_nguoi_nhan: Object.keys(m.kieu === 'SHOP' ? m.shopSel : m.who), p_chu_de: cd, p_muc_dich: cd && D.dm[cd] ? D.dm[cd].ten : 'Giao Data', p_han: han || null, p_cho_ql_chia: m.ql, p_giao_lai: m.giaolai, p_req: rid() })
          .then(function (r) { d.remove(); ST.sel = {}; toast('Đã giao ' + r.so_luot + ' khách (' + r.ma_lan_pc + ')' + (r.bo_qua ? ', bỏ qua ' + r.bo_qua + ' khách đang có lượt mở' : '')); return load(true) }).then(render, function (e) { btn.disabled = false; btn.textContent = 'Xác nhận giao'; fail(e) })
      }
    }
    draw(); document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }
  }

  /* 26/12 (anh Hải): chọn khách xong thì app xem khách ở xã nào, gợi ý thẳng nhân sự Trung tâm Thanh Trì hay Phú Xuyên. Nhà đang có người chăm thì về đúng người đó. */
  function goiY(ks) {
    var T = dsTT(), X = xaShop(T), tc = turnsByCust(), nha = dbKho().nha, o = { tt: {}, nha: [], le: [], co: false }; T.forEach(function (t) { o.tt[t.id_shop] = { sh: t, ds: [], xa: {} } });
    ks.forEach(function (k) { var c = D.cus[k]; if (!c || custState(tc[k]) === 'dang') return; var S1 = (D.links[k] || []).map(function (l) { return l.sdt }).filter(Boolean), r = { k: k, sdt: S1, xa: c.xa_phuong || '' }, g = S1.map(function (p) { return nha[p] }).filter(function (t) { return t && (D.acc[t] || {}).trang_thai === 'HOAT_DONG' })[0], id = (X[r.xa] || [])[0];
      if (g) { r.tk = g; o.nha.push(r) } if (id) { o.tt[id].ds.push(r); o.tt[id].xa[r.xa] = (o.tt[id].xa[r.xa] || 0) + 1; o.co = true } else o.le.push(r) });
    return o
  }
  function chiaXa(G, m) {   /* m.bo: người bị bỏ chọn; mặc định nhân viên nhận, Quản lý không. m.le: Trung tâm nhận khách ngoài địa bàn, trống = để lại kho */
    var R = {}, con = 0, xong = {}; function cho(tk, r) { (R[tk] = R[tk] || []).push(r.k); xong[r.k] = 1 } G.nha.forEach(function (r) { if (!(m.bo && m.bo['n:' + r.tk])) cho(r.tk, r) });
    Object.keys(G.tt).forEach(function (id) { var L = G.tt[id].ds.concat(m.le === id ? G.le : []).filter(function (r) { return !xong[r.k] }), N = staffOf(id).filter(function (a) { return !boXa(m, a) }), cung = {}; if (!N.length) { con += L.length; return }
      L.forEach(function (r) { var tk = r.sdt.map(function (p) { return cung[p] }).filter(Boolean)[0] || N.reduce(function (a, b) { return (R[b.ma_tk] || []).length < (R[a.ma_tk] || []).length ? b : a }).ma_tk; r.sdt.forEach(function (p) { cung[p] = tk }); cho(tk, r) }) });
    if (!m.le) con += G.le.filter(function (r) { return !xong[r.k] }).length; var K = Object.keys(R); return { R: R, ds: K.map(function (t) { return { tk: t, kh: R[t] } }), nguoi: K.length, so: K.reduce(function (n, t) { return n + R[t].length }, 0), con: con }
  }
  function boXa(m, a) { return a.ma_tk in m.bo ? m.bo[a.ma_tk] : a.vai_tro === 'QUAN_LY' }
  function veXa(G, m, C) {
    var ids = Object.keys(G.tt).filter(function (id) { return G.tt[id].ds.length || m.le === id }), xaT = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] }).map(function (x) { return esc(x) + ' ' + so(o[x]) }).join(', ') }, ng = {}; G.nha.forEach(function (r) { ng[r.tk] = (ng[r.tk] || 0) + 1 });
    return ids.map(function (id) { var g = G.tt[id]; return '<div class="sec"><h3 style="text-transform:none;letter-spacing:0;font-size:15px;color:var(--ink);margin-bottom:2px">' + esc(tenTT(g.sh)) + ' · ' + so(g.ds.length) + ' khách</h3><div class="meta" style="margin-bottom:6px">' + (xaT(g.xa) || 'Khách ngoài địa bàn') + '</div><div style="display:grid;gap:6px">' + staffOf(id).sort(function (a, b) { return (a.vai_tro === 'QUAN_LY') - (b.vai_tro === 'QUAN_LY') }).map(function (a) { var n = (C.R[a.ma_tk] || []).length; return '<label class="row" style="cursor:pointer"><input type="checkbox" data-xw="' + esc(a.ma_tk) + '" ' + (boXa(m, a) ? '' : 'checked') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span style="flex:1">' + esc(a.ho_ten) + ' <span class="meta">· ' + (a.vai_tro === 'QUAN_LY' ? 'Quản lý' : 'Nhân viên') + '</span></span><b>' + (n ? so(n) : '–') + '</b></label>' }).join('') + '</div></div>' }).join('') +
      (G.nha.length ? '<div class="sec"><h3 style="text-transform:none;letter-spacing:0;font-size:15px;color:var(--ink);margin-bottom:2px">Nhà đang có người chăm · ' + so(G.nha.length) + ' khách</h3><div class="meta" style="margin-bottom:6px">Cùng số với khách người đó đang giữ, nên về đúng người.</div><div style="display:grid;gap:6px">' + Object.keys(ng).map(function (t) { var a = D.acc[t]; return '<label class="row" style="cursor:pointer"><input type="checkbox" data-xw="n:' + esc(t) + '" ' + (m.bo['n:' + t] ? '' : 'checked') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span style="flex:1">' + esc(a.ho_ten) + ' <span class="meta">· ' + esc(D.shops[a.id_shop] && laTT(D.shops[a.id_shop]) ? tenTT(D.shops[a.id_shop]) : shopName(a.id_shop)) + '</span></span><b>' + so(ng[t]) + '</b></label>' }).join('') + '</div></div>' : '') +
      (G.le.length ? '<label class="field" style="margin:0 0 10px">' + so(G.le.length) + ' khách chưa xác định xã hoặc ở xã khác' + sel('mle', [['', 'Để lại trong kho']].concat(Object.keys(G.tt).map(function (id) { return [id, 'Giao ' + tenTT(G.tt[id].sh)] })), m.le) + '</label>' : '')
  }

  /* ---------- Phân công (các lần giao) ---------- */
  function pcTurns() {
    var f0 = ST.hFrom ? new Date(ST.hFrom + 'T00:00:00') : null, f1 = ST.hTo ? new Date(ST.hTo + 'T23:59:59') : null;
    return D.turns.filter(function (t) {
      if (ST.hShop && t.id_shop !== ST.hShop) return false;
      if (ST.hNv && !(t.recipient_type === 'EMPLOYEE' && t.ma_tk_nhan === ST.hNv)) return false;
      if (ST.hCd && chuDeOf(t) !== ST.hCd) return false;
      if ((f0 || f1) && !(t.d_giao && (!f0 || t.d_giao >= f0) && (!f1 || t.d_giao <= f1))) return false;
      if (ST.hBand && bandOf(D.cus[t.ma_khach]) !== ST.hBand) return false; return true
    })
  }
  function runsInfo(T) {
    var m = {}, tt = buocTT(); (T || D.turns).forEach(function (t) { var b = buocT(t, tt), r = m[t.ma_lan_pc] = m[t.ma_lan_pc] || { ma: t.ma_lan_pc, n: 0, cl: 0, lam: 0, mo: 0, xong: 0, dy: 0, thu: 0, shopN: 0, empN: 0, chua: 0, T: [] }; r.T.push(t); r.n++; if (b === 'chua') r.cl++; else if (b !== 'thu') r.lam++; if (open_(t)) r.mo++; if (t.trang_thai === 'HOAN_THANH') r.xong++; if (t.trang_thai === 'THU_HOI') r.thu++; if (yes(t)) r.dy++; if (t.recipient_type === 'SHOP') { r.shopN++; if (t.trang_thai === 'DA_GIAO') r.chua++ } else r.empN++ });
    return Object.keys(m).map(function (k) { var r = m[k], run = D.runs[k] || {}; r.run = run; return r }).sort(function (a, b) { return String(b.run.thoi_gian || '').localeCompare(String(a.run.thoi_gian || '')) })
  }
  function recvOf(T) {
    var by = {}, tt = buocTT(); T.forEach(function (t) { var b = buocT(t, tt), k = t.recipient_type === 'EMPLOYEE' ? t.ma_tk_nhan : 'SHOP:' + t.id_shop, x = by[k] = by[k] || { k: k, t: t, n: 0, cl: 0, lam: 0, xong: 0, dy: 0, thu: 0 }; x.n++; if (b === 'chua') x.cl++; else if (b !== 'thu') x.lam++; if (t.trang_thai === 'HOAN_THANH') x.xong++; if (t.trang_thai === 'THU_HOI') x.thu++; if (yes(t)) x.dy++ });
    return Object.keys(by).map(function (k) { return by[k] }).sort(function (a, b) { return b.n - a.n })
  }
  function recvName(k) { return k.indexOf('SHOP:') === 0 ? 'Cả Shop (chưa chia)' : nm(k) }
  function runDetail(r) {
    return '<div class="pcd"><div class="meta" style="margin:0 0 6px">Lần giao ' + esc(r.ma) + ' chia cho ' + recvOf(r.T).length + ' nơi nhận. Bấm "Xem khách" để xem từng khách, trạng thái và kết quả.</div><div class="tw"><table data-nopg><thead><tr><th>Người nhận</th><th>Shop</th><th>Nhận</th><th>Chưa làm</th><th>Đã làm</th><th>Đã xong</th><th>Hẹn / tiêm</th><th>Thu hồi</th><th></th></tr></thead><tbody>' +
      recvOf(r.T).map(function (x) { return '<tr><td><b>' + esc(recvName(x.k)) + '</b></td><td>' + esc(shopName(x.t.id_shop)) + '</td><td>' + x.n + '</td><td>' + x.cl + '</td><td>' + x.lam + '</td><td>' + x.xong + '</td><td>' + x.dy + '</td><td>' + (x.thu ? '<span class="tag t-late">' + x.thu + '</span>' : '0') + '</td><td><button class="btn b3" data-rl="' + esc(r.ma) + '|' + esc(x.k) + '" style="min-height:36px;font-size:13px">Xem khách</button></td></tr>' }).join('') + '</tbody></table></div></div>'
  }
  function pgPc() {
    var tab = ST.pcTab || (D.lon ? 'db' : 'chia'), T0 = pdDem().T, h = head('Phân công Data', /^(chia|db|gl)$/.test(tab) ? '' : 'Còn ' + so(T0.kho) + ' khách chưa giao trên tổng ' + so(T0.n) + '. Đang giao ' + so(T0.dang) + ', đã xong ' + so(T0.xong) + '.', '<button class="btn b3" id="pc-cd" style="min-height:42px">Quản lý chủ đề</button>');
    h += '<div class="chips" style="margin-bottom:10px">' + [['db', 'Chia data mới'], ['gl', 'Giao lại'], ['chia', 'Chọn từng khách'], ['lt', 'Cùng nhà'], ['ls', 'Lịch sử giao']].filter(function (x) { return x[0] === 'lt' ? window.VXLT && VXLT.co() && VXLT.ds().length : D.lon || !/^(db|gl)$/.test(x[0]) }).map(function (x) { return '<button class="chip ' + (tab === x[0] ? 'on' : '') + '" data-pctab="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>';
    if (tab === 'chia' || (/^(db|gl)$/.test(tab) && !D.lon)) return h + pgKho('pc'); if (tab === 'db' || tab === 'gl') return h + pgDb(tab === 'gl' ? 'tiep' : 'kho'); if (tab === 'lt') return h + pgLt();
    var SH = shops(), staffH = ST.hShop ? staffOf(ST.hShop) : [], nAct = [ST.hShop, ST.hNv, ST.hCd, ST.hFrom, ST.hTo, ST.hBand].filter(Boolean).length;
    h += '<div class="pcf">' + sel('hshop', [['', 'Mọi Shop']].concat(SH.map(function (s) { return [s.id_shop, s.ten_shop] })), ST.hShop) +
      '<select id="hnv" aria-label="Nhân viên"' + (ST.hShop ? '' : ' disabled') + '><option value="">' + (ST.hShop ? 'Mọi nhân viên' : 'Chọn Shop để lọc nhân viên') + '</option>' + staffH.map(function (x) { return '<option value="' + esc(x.ma_tk) + '"' + (ST.hNv === x.ma_tk ? ' selected' : '') + '>' + esc(x.ho_ten) + '</option>' }).join('') + '</select>' +
      sel('hcd', [['', 'Mọi chủ đề']].concat(topicsAll().map(function (c) { return [c.ma_dm, c.ten] })), ST.hCd) +
      '<label class="kd"><span>Giao từ</span><input type="date" id="hfrom" value="' + esc(ST.hFrom || '') + '"></label><label class="kd"><span>đến</span><input type="date" id="hto" value="' + esc(ST.hTo || '') + '"></label>' +
      sel('hband', BANDS, ST.hBand) + (nAct ? '<button class="btn b3" id="hclr" style="min-height:42px">Xóa bộ lọc (' + nAct + ')</button>' : '') + '</div>';
    var T = pcTurns(), R = runsInfo(T), sum = { n: 0, lam: 0, xong: 0, dy: 0, thu: 0 }; R.forEach(function (r) { sum.n += r.n; sum.lam += r.lam; sum.xong += r.xong; sum.dy += r.dy; sum.thu += r.thu });
    h += '<div class="kp3"><div class="card kp-m"><div class="l">Lần giao</div><div class="v">' + R.length + '<small> · ' + sum.n + ' lượt</small></div></div><div class="card kp-m"><div class="l">Đã làm</div><div class="v">' + sum.lam + '<small> ' + pct(sum.lam, sum.n - sum.thu) + '% · đã xong ' + sum.xong + '</small></div></div><div class="card kp-m"><div class="l">Hẹn / tiêm</div><div class="v ok">' + sum.dy + '<small> lượt</small></div></div></div>';
    var per = PAGEN(), pages = Math.max(1, Math.ceil(R.length / per)); ST.hPg = Math.min(ST.hPg || 1, pages); var rows = R.slice((ST.hPg - 1) * per, ST.hPg * per);
    h += '<div class="card" style="padding:6px 8px"><div class="tw"><table data-nopg class="pct"><thead><tr><th style="width:28px"></th><th>Lần giao</th><th>Chủ đề</th><th>Ngày giao</th><th>Kiểu</th><th>Lượt</th><th>Chưa làm</th><th>Đã làm</th><th>Đã xong</th><th>Hẹn / tiêm</th><th>Thu hồi</th><th>Quản lý được chia</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
      var run = r.run, d = loc(run.thoi_gian), kieu = r.shopN && r.empN ? 'Đích danh + Shop' : r.shopN ? 'Cả Shop' : 'Đích danh', op = !!ST.hOpen[r.ma];
      return '<tr class="pcr' + (op ? ' on' : '') + '" data-run="' + esc(r.ma) + '" title="Bấm để ' + (op ? 'thu gọn' : 'xem người nhận') + '"><td class="pci">' + (op ? '▾' : '▸') + '</td><td><b>' + esc(r.ma) + '</b></td><td>' + esc((D.dm[run.ma_chu_de] || {}).ten || run.muc_dich || '') + '</td><td>' + dstr(d) + '</td><td>' + kieu + '</td><td>' + r.n + '</td><td>' + r.cl + '</td><td>' + r.lam + '</td><td>' + r.xong + '</td><td>' + r.dy + '</td><td>' + (r.thu ? '<span class="tag t-late">' + r.thu + '</span>' : '0') + '</td><td>' + (r.shopN ? '<label class="row" style="cursor:pointer"><input type="checkbox" data-ql="' + esc(r.ma) + '" ' + (run.cho_ql_chia ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--teal)"><span class="meta">' + (run.cho_ql_chia ? 'Đang bật' : 'Tắt') + (r.chua ? ' · ' + r.chua + ' chờ chia' : '') + '</span></label>' : '<span class="meta">–</span>') + '</td><td>' + (r.mo ? '<button class="btn b3" data-rev="' + esc(r.ma) + '" title="Chỉ thu hồi các lượt chưa làm" style="min-height:36px;font-size:13px">Thu hồi</button>' : '') + '</td></tr>' +
        (op ? '<tr class="pcx"><td colspan="13">' + runDetail(r) + '</td></tr>' : '') }).join('') + (R.length ? '' : '<tr><td colspan="13" class="empty">Không có lần giao nào khớp bộ lọc.</td></tr>') + '</tbody></table></div>' +
      '<div class="row2" style="padding:10px"><span class="meta">' + R.length + ' lần giao · trang ' + ST.hPg + '/' + pages + (nAct ? ' · số liệu chỉ tính các lượt khớp bộ lọc' : '') + '</span><div style="display:flex;gap:8px;align-items:center"><select data-pgsize aria-label="Số dòng mỗi trang" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card);min-height:38px">' + [10, 15, 20, 30, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === per ? ' selected' : '') + '>' + n + ' dòng</option>' }).join('') + '</select><button class="btn b3" data-hpg="-1" style="min-height:38px" aria-label="Trang trước">‹</button><button class="btn b3" data-hpg="1" style="min-height:38px" aria-label="Trang sau">›</button></div></div></div>';
    return h
  }
  function revoke(ma) {
    var T = D.turns.filter(function (t) { return t.ma_lan_pc === ma && open_(t) && t.trang_thai === 'DA_GIAO' }); if (!T.length) { toast('Không có lượt nào chưa làm để thu hồi.', 0, 1); return }
    var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:480px;border-radius:22px 22px 0 0;padding:18px"><h2 style="font-size:18px;margin:0 0 6px">Thu hồi ' + T.length + ' lượt chưa làm</h2><div class="meta" style="margin-bottom:10px">Lượt đã bắt đầu làm giữ nguyên. Lịch sử luôn được giữ. Người đang giữ lượt sẽ không ghi thêm được.</div><label class="field">Lý do (không bắt buộc)<input id="rl" placeholder="Ví dụ: giao lại cho Shop khác"></label><div class="acts"><button class="btn b3" id="rx" style="flex:1">Hủy</button><button class="btn b1" id="rok" style="flex:1.4">Xác nhận thu hồi</button></div></div>';
    document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; d.querySelector('#rx').onclick = function () { d.remove() };
    d.querySelector('#rok').onclick = function () { var b = d.querySelector('#rok'); b.disabled = true; rpc('u_asm_revoke', { p_ma_luots: T.map(function (t) { return t.ma_luot }), p_ly_do: d.querySelector('#rl').value, p_req: rid() }).then(function (r) { d.remove(); toast('Đã thu hồi ' + r.so_luot + ' lượt'); return load(true) }).then(render, function (e) { b.disabled = false; fail(e) }) }
  }

  /* ---------- Chia theo địa bàn (26/12) ----------
     Kho sẵn sàng = chưa giao lần nào, có SĐT. Shop nhận khách ở xã mình phụ trách. Trẻ chung SĐT đi cùng nhau; nhà đang có người chăm thì về đúng người đó.
     Mỗi người giữ tối đa N khách, đã trừ số đang giữ. Gõ số riêng cho từng người thì theo đúng số đó. */
  var DBT = [['t0', 'Dưới 12 tháng', 0, 12], ['t1', '12 – 23 tháng', 12, 24], ['t2', '2 – 5 tuổi', 24, 72], ['t6', '6 – 8 tuổi', 72, 108], ['t9', 'Từ 9 tuổi · HPV', 108, 1e9]];
  /* Hai Trung tâm tiêm chủng (tên Shop bắt đầu bằng VX) là nơi nhận chính của data theo xã; Shop vệ tinh chỉ nhận khi ASM bật */
  var TTTEN = { 58206: 'Phú Xuyên', 58279: 'Thanh Trì' };
  function laTT(x) { return !!TTTEN[x.ma_shop] || /^VX\b/.test(x.ten_shop || '') }
  function tenTT(x) { return TTTEN[x.ma_shop] ? 'Trung tâm ' + TTTEN[x.ma_shop] : x.ten_shop }
  function dsTT() { return shops().filter(function (x) { return laTT(x) && (x.xa_phu_trach || []).length }).sort(function (a, b) { return b.xa_phu_trach.length - a.xa_phu_trach.length }) }
  function xaCua(id) { var x = D.shops[id], o = {}; ((x && x.xa_phu_trach) || []).forEach(function (t) { o[t] = 1 }); return o }
  function xaShop(L) { var o = {}; (L || shops()).forEach(function (s) { (s.xa_phu_trach || []).forEach(function (x) { (o[x] = o[x] || []).push(s.id_shop) }) }); return o }
  function dbS() { return ST.db || (ST.db = { xa: {}, tuoi: { t0: 1 }, max: 30, cach: 'du', them: 20, kieu: 'NV', bo: {}, so: {}, mo: {}, tt: {}, vt: !dsTT().length, ng: 'kho', nh: { cg: 1, het: 1, thu: 1 }, ai: '', lau: 0, luu: {}, han: new Date().toISOString().slice(0, 10) }) }
  function dbTuoi(c) { var m = ageMonths(c); if (m == null || m < 0) return ''; for (var i = 0; i < DBT.length; i++) if (m >= DBT[i][2] && m < DBT[i][3]) return DBT[i][0]; return '' }
  /* 01/01 (anh Hải): khách đã giao mà còn khai thác được, chuyển sang người khác. Đã tiêm, sai số, đang có ngày hẹn thì không đưa vào. */
  var DBN = [['chua', 'Chưa làm'], ['cg', 'Chưa liên hệ được'], ['het', 'Gọi 3 lần không gặp'], ['thu', 'Đã thu hồi'], ['gap', 'Đã gặp, chưa chốt'], ['nk', 'Tiêm nơi khác'], ['tc', 'Từ chối']];
  var DBK = [['hen', 'Có hẹn'], ['tiem', 'Đã tiêm'], ['sai', 'Sai số'], ['ko', 'Thiếu số điện thoại'], ['kh', 'Đã xong, kết quả khác']];   /* đã giao nhưng để nguyên, vẫn tính vào tổng */
  function dbTen(k) { return DBN.concat(DBK).filter(function (x) { return x[0] === k })[0][1] }
  function dbAi(k) { return /^SHOP:/.test(k) ? shopName(k.slice(5)) : nm(k) }
  function dbTiep(o, tc) {
    var tt = buocTT(), V = {}, KG = /^(KHONG_NGHE|BAN|KHONG_LL_3_LAN)$/, KC = { KHONG_LL_3_LAN: 'het', DANG_TIEM_NOI_KHAC: 'nk', TU_CHOI: 'tc', DA_TIEM_LC: 'tiem', DA_TIEM: 'tiem', SAI_SO: 'sai' }, den = Date.now(); o.tk = {}; o.sh = {}; o.tg = { n: 0 }; o.so = {}; o.tiep = []; o.tat = [];
    D.tt.forEach(function (x) { if (!x.huy_luc && x.vong != null) (V[x.ma_luot] = V[x.ma_luot] || []).push(x) });
    D.turns.forEach(function (t) { var b = buocT(t, tt), k = t.recipient_type === 'EMPLOYEE' ? t.ma_tk_nhan : 'SHOP:' + t.id_shop; if (b === 'thu') return; [o.tg, o.tk[k] = o.tk[k] || { n: 0 }, o.sh[t.id_shop] = o.sh[t.id_shop] || { n: 0 }].forEach(function (z) { z.n++; z[b] = (z[b] || 0) + 1 }); if (open_(t)) (D.links[t.ma_khach] || []).forEach(function (l) { if (l.sdt) (o.so[l.sdt] = o.so[l.sdt] || []).push({ k: t.ma_khach, tk: k }) }) });
    if (window.VXLT) VXLT.ds().forEach(function (z) { if (z.s) z.v.forEach(function (v) { if (v.l !== 'T' && v.o && v.tk) (o.so[z.s] = o.so[z.s] || []).push({ k: '', tk: v.tk }) }) });
    Object.keys(D.cus).forEach(function (k) {
      var T = tc[k]; if (!T) return; var mo = T.filter(open_), A = T.filter(function (t) { return t.trang_thai !== 'THU_HOI' }), t = mo[0] || A[A.length - 1] || T[T.length - 1], X = V[t.ma_luot] || [], b = buocT(t, tt), c, x = X[X.length - 1];
      if (mo.length) c = b === 'chua' ? 'chua' : b === 'hen' ? 'hen' : X.some(function (z) { return !KG.test(z.ma_kq_goi || '') }) ? 'gap' : 'cg'; else c = A.length ? KC[(x && x.ma_kq_goi) || (cat(t.ma_ket_qua) || {}).ma] || 'kh' : 'thu';
      var S1 = (D.links[k] || []).filter(function (l) { return l.sdt }).map(function (l) { return l.sdt }), c0 = D.cus[k], z; if (!S1.length && !/^(hen|tiem|sai|kh)$/.test(c)) c = 'ko';
      o.tat.push(z = { lan: t.ma_lan_pc, c: c0, k: k, sdt: S1, xa: c0.xa_phuong || '', t: dbTuoi(c0), nh: c, cu: t.recipient_type === 'EMPLOYEE' ? t.ma_tk_nhan : 'SHOP:' + t.id_shop, sh: t.id_shop, luot: mo.map(function (z) { return z.ma_luot }), lau: Math.floor((den - new Date((x && x.d) || t.d_giao || t.thoi_gian_giao_ban_dau)) / 864e5) }); if (!DBK.some(function (x) { return x[0] === c })) o.tiep.push(z)
    })
  }
  /* khách đang lọc để chia: kho chưa giao, hoặc khách đã giao theo tình trạng, người đang giữ, số ngày để lâu */
  function dbAiLa(r, v) { return !v || (v.slice(0, 2) === 'S:' ? r.sh === v.slice(2) : r.cu === v) }
  function dbLoc(s, o, bo) { return s.ng !== 'tiep' ? o.ds : o.tiep.filter(function (r) { return (bo === 'nh' || s.nh[r.nh]) && (bo === 'ai' || dbAiLa(r, s.ai)) && (!s.lan || r.lan === s.lan) && r.lau >= s.lau }) }
  function dbKho() {   /* gom một lần, chỉ làm lại khi dữ liệu mới tải về */
    var LT = window.VXLT ? VXLT.lan() : 0; if (dbKho.d === D && dbKho.lt === LT) return dbKho.o; var tc = turnsByCust(), o = { ds: [], giu: {}, nha: {}, kho: 0, ko: 0 };
    D.turns.forEach(function (t) { if (!open_(t)) return; var k = t.recipient_type === 'EMPLOYEE' ? t.ma_tk_nhan : 'SHOP:' + t.id_shop; o.giu[k] = (o.giu[k] || 0) + 1; if (t.recipient_type === 'EMPLOYEE') (D.links[t.ma_khach] || []).forEach(function (l) { if (l.sdt) o.nha[l.sdt] = t.ma_tk_nhan }) });
    Object.keys(D.cus).forEach(function (k) { if (tc[k]) return; o.kho++; var S1 = (D.links[k] || []).filter(function (l) { return l.sdt }).map(function (l) { return l.sdt }); if (!S1.length) o.ko++; else { var c = D.cus[k]; o.ds.push({ c: c, k: k, sdt: S1, xa: c.xa_phuong || '', t: dbTuoi(c) }) } });
    if (window.VXLT) VXLT.ds().forEach(function (z) { if (z.s && z.c && (D.acc[z.c] || {}).trang_thai === 'HOAT_DONG') o.nha[z.s] = z.c });   /* nhà đã có người chăm ở Khách cũ hoặc Cọc cũng về đúng người đó */
    dbTiep(o, tc); dbKho.d = D; dbKho.lt = LT; return dbKho.o = o
  }
  function dbChia() {
    var s = dbS(), o = dbKho(), XA = xaShop(), SN = shops().filter(function (x) { return laTT(x) ? !s.tt[x.id_shop] : s.vt }).sort(function (a, b) { return laTT(b) - laTT(a) || (laTT(a) ? (b.xa_phu_trach || []).length - (a.xa_phu_trach || []).length : 0) }), X = xaShop(SN), xs = Object.keys(X), NTT = {}, chon = xs.filter(function (x) { return !s.xa[x] }), NX = {}, NT = {}, P = [], tiep = s.ng === 'tiep', giuNha = 0;
    dbLoc(s, o).forEach(function (r) { var tr = XA[r.xa] ? r.xa : '-', okT = !!s.tuoi[r.t], okX = tr === '-' ? !!s.ngoai : X[tr] && !s.xa[tr]; if (okT && tr !== '-') XA[tr].forEach(function (i) { NTT[i] = (NTT[i] || 0) + 1 }); if (okT) NX[tr] = (NX[tr] || 0) + 1; if (okX) NT[r.t] = (NT[r.t] || 0) + 1; if (okT && okX) P.push(r) });
    /* chuyển người: anh chị em cùng số còn được chính người cũ chăm thì để nguyên, khỏi hai người cùng gọi một nhà */
    if (tiep) for (var lai = true; lai;) { var CO = {}, n0 = P.length; P.forEach(function (r) { CO[r.k] = 1 }); P = P.filter(function (r) { return !r.sdt.some(function (p) { return (o.so[p] || []).some(function (e) { return !CO[e.k] && e.tk === r.cu }) }) }); giuNha += n0 - P.length; lai = P.length < n0 }
    function nhaCua(r, p) { if (!tiep) return o.nha[p]; var e = (o.so[p] || []).filter(function (e) { return !CO[e.k] && e.tk !== r.cu && (D.acc[e.tk] || {}).trang_thai === 'HOAT_DONG' })[0]; return e && e.tk }
    /* người nhận */
    var R = [], theoShop = {}; SN.forEach(function (sh) { var px = (sh.xa_phu_trach || []).filter(function (x) { return !s.xa[x] }); if (!px.length) return; var NV = staffOf(sh.id_shop), L = s.kieu === 'SHOP' ? [{ k: 'SHOP:' + sh.id_shop, ten: 'Cả Shop', nv: NV.length }] : NV.map(function (a) { return { k: a.ma_tk, ten: a.ho_ten, ql: a.vai_tro === 'QUAN_LY', nv: 1 } });
      theoShop[sh.id_shop] = L.map(function (a) { var r = { k: a.k, ten: a.ten, ql: a.ql, shop: sh.id_shop, giu: s.kieu === 'SHOP' ? NV.reduce(function (n, z) { return n + (o.giu[z.ma_tk] || 0) }, o.giu[a.k] || 0) : o.giu[a.k] || 0, ds: [], xa: {}, nx: 0 }; r.bo = r.k in s.bo ? s.bo[r.k] : !!a.ql; r.tay = s.so[r.k] != null; r.cho = r.bo ? 0 : r.tay ? s.so[r.k] : s.cach === 'them' ? s.them * a.nv : Math.max(0, s.max * a.nv - r.giu); R.push(r); return r }) });
    /* gộp nhà: trẻ có chung bất kỳ số nào */
    var cha = {}, nha = {}; function goc(x) { while (cha[x] !== x) { cha[x] = cha[cha[x]]; x = cha[x] } return x } P.forEach(function (r) { r.sdt.forEach(function (p) { if (!cha[p]) cha[p] = p }); for (var i = 1; i < r.sdt.length; i++) cha[goc(r.sdt[i])] = goc(r.sdt[0]) });
    P.sort(function (a, b) { return a.c.ngay_sinh < b.c.ngay_sinh ? 1 : a.c.ngay_sinh > b.c.ngay_sinh ? -1 : 0 }).forEach(function (r) { var g = goc(r.sdt[0]), n = nha[g] = nha[g] || { ds: [], xa: X[r.xa] ? r.xa : '-', giu: null, cu: {} }; n.ds.push(r); if (tiep) n.cu[r.cu] = 1; r.sdt.forEach(function (p) { var g = nhaCua(r, p); if (g) n.giu = g }) });
    var H = Object.keys(nha).map(function (g) { return nha[g] }), BY = {}, veNha = 0; R.forEach(function (r) { BY[r.k] = r });
    /* người đang chăm nhà đó mà chưa có trong bảng (thường ở Shop vệ tinh): thêm vào, chỉ nhận đúng nhà mình đang chăm */
    if (s.kieu === 'NV') H.forEach(function (n) { var a = n.giu && !BY[n.giu] && D.acc[n.giu]; if (!a || a.trang_thai !== 'HOAT_DONG' || !D.shops[a.id_shop]) return; var r = { k: a.ma_tk, ten: a.ho_ten, ql: a.vai_tro === 'QUAN_LY', shop: a.id_shop, giu: o.giu[a.ma_tk] || 0, ds: [], xa: {}, nx: 0, bo: s.bo[a.ma_tk] === true, cho: 0, nha: 1 }; BY[r.k] = r; R.push(r); (theoShop[a.id_shop] = theoShop[a.id_shop] || []).push(r) }); function nhan(r, n) { r.ds = r.ds.concat(n.ds); r.nx += n.ds.length; n.ds.forEach(function (z) { r.xa[z.xa || 'Chưa rõ xã'] = (r.xa[z.xa || 'Chưa rõ xã'] || 0) + 1 }); n.xong = 1 }
    H.forEach(function (n) { var r = n.giu && !n.cu[n.giu] && BY[n.giu]; if (r && !r.bo && (r.nha || r.nx + n.ds.length <= r.cho)) { nhan(r, n); veNha += n.ds.length } });
    /* xã ít người nhận nhất chia trước, để Shop phụ trách nhiều xã còn chỗ bù */
    var TX = {}; H.forEach(function (n) { if (!n.xong) (TX[n.xa] = TX[n.xa] || []).push(n) }); var ung = {}; Object.keys(TX).forEach(function (x) { ung[x] = R.filter(function (r) { return r.cho > 0 && (x === '-' || X[x].indexOf(r.shop) >= 0) }) });
    Object.keys(TX).sort(function (a, b) { return (a === '-') - (b === '-') || sucChua(a) - sucChua(b) }).forEach(function (x) { TX[x].forEach(function (n) { var hay = null, d = 2; ung[x].forEach(function (r) { var c = r.nx + n.ds.length; if (c > r.cho || n.cu[r.k]) return; var v = r.nx / r.cho + (r.tay ? -1 : 0); if (v < d) { d = v; hay = r } }); if (hay) nhan(hay, n) }) });
    function sucChua(x) { return ung[x].reduce(function (n, r) { return n + r.cho }, 0) / Math.max(1, TX[x].length) }
    var giao = R.reduce(function (n, r) { return n + r.nx }, 0); return { giuNha: giuNha, X: X, xs: xs, NTT: NTT, veNha: veNha, chon: chon, NX: NX, NT: NT, P: P, R: R, theoShop: theoShop, giao: giao, day: Object.keys(TX).some(function (x) { return R.some(function (r) { return !r.bo && (x === '-' || X[x].indexOf(r.shop) >= 0) }) }), nguoi: R.filter(function (r) { return r.nx }).length }
  }
  /* 01/01 (anh Hải: màn chia rối): hai việc, hai thẻ riêng. Mỗi thẻ đọc từ trên xuống: lấy khách nào, ai đang còn bao nhiêu, giao thêm mấy. */
  function dbDoi(s, ng) { if (s.ng === ng) return; s.luu[s.ng] = [s.tuoi, s.ngoai]; var L = s.luu[ng] || [{ t0: 1, t1: 1, t2: 1, t6: 1, t9: 1 }, true]; s.ng = ng; s.tuoi = L[0]; s.ngoai = L[1]; s.so = {}; s.bo = {} }
  function pgDb(ng) {
    var s = dbS(); dbDoi(s, ng || 'kho'); var K0 = dbKho(), tiep = s.ng === 'tiep', r = ST.dbKq = dbChia(), h = '', nv = s.kieu === 'NV'; if (!Object.keys(xaShop()).length) return '<div class="card"><div class="empty">Chưa Shop nào có địa bàn.</div><div class="acts"><button class="btn b1" id="db-xa">Chọn xã cho Shop</button></div></div>';
    var chip = function (on, k, v, ten, n) { return '<button class="chip' + (on ? ' on' : '') + '" data-' + k + '="' + esc(v) + '" aria-pressed="' + !!on + '">' + esc(ten) + (n == null ? '' : '<em>' + so(n) + '</em>') + '</button>' }, xs = r.xs.slice().sort(function (a, b) { return (r.NX[b] || 0) - (r.NX[a] || 0) }), nXa = xs.filter(function (x) { return !s.xa[x] }).length;
    var tuoi = '<div class="chips">' + DBT.map(function (t) { return chip(s.tuoi[t[0]], 'dbt', t[0], t[1], r.NT[t[0]]) }).join('') + '</div>', xa = '<div class="chips">' + xs.map(function (x) { return chip(!s.xa[x], 'dbx', x, x, r.NX[x]) }).join('') + chip(s.ngoai, 'dbx', '-', 'Ngoài địa bàn', r.NX['-']) + '</div>';
    var moT = (nXa === xs.length ? 'Mọi xã' : nXa + '/' + xs.length + ' xã') + (s.ngoai ? ', cả ngoài địa bàn' : ''), nT = DBT.filter(function (t) { return s.tuoi[t[0]] }).length; if (tiep) moT = (nT === DBT.length ? 'Mọi tuổi' : nT + '/' + DBT.length + ' nhóm tuổi') + ', ' + moT.toLowerCase();
    /* 1. lấy khách nào */
    h += '<div class="cdm">' + (tiep ? dbTongLai(s, K0) : dbTong(K0)) + '<section class="card cdb"><div class="cdh"><h2><i>1</i>' + (tiep ? 'Lấy lại khách nào' : 'Chia khách nào') + '</h2><span class="cds"><b>' + so(r.P.length) + '</b> khách ' + (tiep ? 'đang chọn' : 'sẵn sàng') + '</span></div>' + (tiep ? dbLocVe(s, K0, chip) : tuoi) +
      '<button type="button" class="cdx" id="db-mo" aria-expanded="' + !!s.moLoc + '">' + moT + ' <span>' + (s.moLoc ? 'Thu gọn ▴' : 'Đổi ▾') + '</span></button>' + (s.moLoc ? '<div class="cdl">' + (tiep ? tuoi : '') + xa + '<button type="button" class="lnk" id="db-xa">Xã của từng Shop</button></div>' : '') +
      (r.giuNha ? '<div class="meta">Để lại ' + so(r.giuNha) + ' khách vì người cũ còn chăm anh chị em cùng số điện thoại.</div>' : '') + '</section>';
    /* 2. chia cho ai, mỗi người bao nhiêu */
    var KH = {}, TH = vxThem(); if (TH && TH.du) TH.ds.forEach(function (v) { if (v.tt === 'chua') { KH[v.ng] = (KH[v.ng] || 0) + 1; KH['S:' + v.shop] = (KH['S:' + v.shop] || 0) + 1 } }); function k2(k, sh) { return KH[(sh ? 'S:' : '') + k] || 0 }
    var o = function (a, ten) { return '<span class="cdn' + (a.nx ? ' co' : '') + '"><button type="button" data-dbc="-5" data-k="' + esc(a.k) + '" aria-label="Bớt 5 khách của ' + esc(ten) + '"' + (a.nx ? '' : ' disabled') + '>−</button><input type="number" min="0" max="2000" inputmode="numeric" data-dbn="' + esc(a.k) + '" value="' + a.nx + '" aria-label="Số khách giao cho ' + esc(ten) + '"><button type="button" data-dbc="5" data-k="' + esc(a.k) + '" aria-label="Thêm 5 khách cho ' + esc(ten) + '">+</button></span>' + (a.tay && a.nx < a.cho ? '<small>chỉ còn ' + a.nx + '</small>' : '') };
    h += '<section class="card cdb"><div class="cdh"><h2><i>2</i>' + (tiep ? 'Giao sang ai' : 'Giao cho ai, mấy khách') + '</h2><div class="cdk" role="group" aria-label="Cách giao">' + [['NV', 'Từng người'], ['SHOP', 'Cả Shop']].map(function (x) { return '<button type="button" data-dbk="' + x[0] + '" aria-pressed="' + (s.kieu === x[0]) + '">' + x[1] + '</button>' }).join('') + '</div></div>' +
      '<div class="cdg"><select id="db-cach" aria-label="Cách gợi ý số khách">' + [['du', 'Cho mỗi người giữ đủ'], ['them', 'Giao thêm mỗi người']].map(function (x) { return '<option value="' + x[0] + '"' + (s.cach === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select><input type="number" id="db-max" min="1" max="500" inputmode="numeric" value="' + (s.cach === 'them' ? s.them : s.max) + '" aria-label="Số khách mỗi người"><span>khách</span>' + (Object.keys(s.so).length || Object.keys(s.bo).length ? '<button type="button" class="lnk" id="db-lai">Về gợi ý</button>' : '') + '</div>' +
      (r.P.length && !r.giao ? '<div class="cdw">' + (r.day ? (s.cach === 'du' ? 'Ai cũng đã giữ đủ ' + s.max + ' khách. Tăng số này hoặc bấm + ở từng người.' : tiep ? 'Không còn ai khác để nhận. Thêm nơi nhận ở cuối bảng.' : 'Chưa chọn người nhận.') : 'Các xã đang chọn chưa có Shop phụ trách.') + '</div>' : '') +
      '<table data-nopg class="cdt"><thead><tr><th>Người nhận</th>' + DBC.map(function (c) { return '<th class="an num">' + c[1] + '</th>' }).join('') + '<th class="cdo">Giao thêm</th></tr></thead><tbody>' + Object.keys(r.theoShop).map(function (id) {
        var L = r.theoShop[id], tt = D.shops[id] && laTT(D.shops[id]), tS = tt ? tenTT(D.shops[id]) : shopName(id), mo = id in s.mo ? s.mo[id] : !!tt, n = L.reduce(function (t, a) { return t + a.nx }, 0), a0 = L[0] || { k: '', nx: 0, bo: true }, M = L.filter(function (a) { return !a.ql || !a.bo || s.ql }), an = L.length - M.length;
        return '<tr class="sh"><td><div class="cdp"><input type="checkbox" data-dbs="' + esc(id) + '" aria-label="Giao cho ' + esc(tS) + '"' + (L.some(function (a) { return !a.bo }) ? ' checked' : '') + '>' + (nv ? '<button type="button" class="cdv" data-dbm="' + esc(id) + '" aria-expanded="' + mo + '">' + esc(tS) + ' <i>' + (mo ? '▾' : '▸') + '</i></button>' : '<b>' + esc(tS) + '</b>') + '</div>' + dbThanh(K0.sh[id]) + dbDt(K0.sh[id], id, null, k2(id, 1)) + '</td>' + dbO(K0.sh[id], id, null, k2(id, 1)) + '<td class="cdo">' + (nv ? '<b class="cdz">' + so(n) + '</b>' : o(a0, tS)) + '</td></tr>' +
          (nv && mo ? M.map(function (a) { return '<tr class="nv' + (a.bo ? ' tat' : '') + '"><td><label class="cdp"><input type="checkbox" data-dbp="' + esc(a.k) + '"' + (a.bo ? '' : ' checked') + '><span>' + esc(a.ten) + (a.ql ? ' <em>Quản lý</em>' : '') + '</span></label>' + dbThanh(K0.tk[a.k]) + dbDt(K0.tk[a.k], null, a.k, k2(a.k)) + '</td>' + dbO(K0.tk[a.k], null, a.k, k2(a.k)) + '<td class="cdo">' + o(a, a.ten) + '</td></tr>' }).join('') + (an || s.ql && L.some(function (a) { return a.ql }) ? '<tr class="nv"><td colspan="7"><button type="button" class="lnk" data-dbql>' + (an ? 'Giao cả Quản lý (' + an + ')' : 'Ẩn Quản lý') + '</button></td></tr>' : '') : '') }).join('') + '</tbody></table>';
    var them = dsTT().filter(function (t) { return s.tt[t.id_shop] }).map(function (t) { return ['' + t.id_shop, tenTT(t)] }); if (shops().some(function (x) { return !laTT(x) && (x.xa_phu_trach || []).length })) them.push(['+', s.vt ? 'Bỏ Shop vệ tinh' : 'Shop vệ tinh']);
    h += (them.length ? '<div class="cdq">' + them.map(function (x) { return '<button type="button" class="lnk" data-dbtt="' + esc(x[0]) + '">' + (/^Bỏ/.test(x[1]) ? '' : '+ ') + esc(x[1]) + '</button>' }).join('') + '</div>' : '') + '</section></div>';
    /* 3. một nút, chủ đề và hạn hỏi trong hộp xác nhận */
    return h + '<div class="bulk cdbar"><b>' + (r.giao ? (tiep ? 'Chuyển ' : 'Giao ') + so(r.giao) + ' khách cho ' + r.nguoi + (nv ? ' người' : ' Shop') : 'Chưa giao ai') + '<small>' + (tiep ? 'Còn lại ' : 'Còn trong nhóm này ') + so(r.P.length - r.giao) + '</small></b><span class="sp"></span><button class="btn b3" id="db-xem"' + (r.giao ? '' : ' disabled') + '>Xem danh sách</button><button class="btn b1" id="db-ok"' + (r.giao ? '' : ' disabled') + '>' + (tiep ? 'Chuyển' : 'Giao') + '</button></div>'
  }
  /* thanh tiến độ của một người: xong, hẹn, đang chăm, chưa làm */
  function dbThanh(x) { if (!x || !x.n) return ''; return '<span class="cdr" aria-hidden="true">' + ['xong', 'hen', 'dang', 'chua'].map(function (b) { return x[b] ? '<i class="sg-' + b + '" style="width:' + (x[b] / x.n * 100).toFixed(1) + '%"></i>' : '' }).join('') + '</span>' }
  /* đã giao bao nhiêu, còn bao nhiêu chưa làm, xong bao nhiêu: của cả Data TCQG, từng Shop, từng người. Bấm số ra đúng những khách đó. */
  var DBC = [['n', 'Đã giao', 'tat'], ['chua', 'Chưa làm', 'chua'], ['dang', 'Đang chăm', 'dang'], ['hen', 'Có hẹn', 'hen'], ['xong', 'Đã xong', 'xong']];
  function dbSoO(x, c, sh, tk) { var n = (x && x[c[0]]) || 0; return window.LSO ? LSO(n, c[2], sh, tk, 'data') : so(n) }
  function dbO(x, sh, tk, kh) { return DBC.map(function (c) { return '<td class="an num">' + dbSoO(x, c, sh, tk) + (c[0] === 'chua' && kh ? '<small title="Việc Cọc, Khách cũ người này chưa làm">+' + so(kh) + ' cọc, khách cũ</small>' : '') + '</td>' }).join('') }
  function dbDt(x, sh, tk, kh) { return '<div class="only-m zbm">' + DBC.filter(function (c, i) { return i < 2 || x && x[c[0]] }).map(function (c) { return '<span>' + c[1].replace('Đã giao', 'Giao') + ' ' + dbSoO(x, c, sh, tk) + '</span>' }).join('') + (kh ? '<span>Cọc, khách cũ chưa làm ' + so(kh) + '</span>' : '') + '</div>' }
  function dbTong(o) { return '<div class="zbn meta zbt0"><span>Data TCQG có <b>' + so(Object.keys(D.cus).length) + '</b></span><span>Chưa giao <b>' + so(o.kho) + '</b></span><span>Đã giao <b>' + dbSoO(o.tg, DBC[0]) + '</b></span>' + DBC.slice(1).map(function (c) { return '<span><i class="cvd sg-' + c[0] + '"></i>' + c[1] + ' <b>' + dbSoO(o.tg, c) + '</b></span>' }).join('') + (function (n) { return n ? '<span>Đã thu hồi, chờ giao lại <b>' + so(n) + '</b></span>' : '' })(o.tiep.filter(function (x) { return x.nh === 'thu' }).length) + '</div>' }
  /* tổng đã giao, chưa trừ gì; bấm vào ra từng lần giao, bấm một lần thì chỉ lấy khách của lần đó */
  function dbTongLai(s, o) {
    var R = {}, K = {}; o.tat.forEach(function (r) { var x = R[r.lan] = R[r.lan] || { n: 0, de: 0 }; x.n++; x[r.nh] = (x[r.nh] || 0) + 1; K[r.nh] = (K[r.nh] || 0) + 1; if (DBK.some(function (z) { return z[0] === r.nh })) { x.de++; K._ = (K._ || 0) + 1 } });
    var ng = function (l) { var x = D.runs[l] || {}, d = x.d || x.thoi_gian || x.created_at, T = d ? 0 : D.turns.filter(function (t) { return t.ma_lan_pc === l })[0]; d = d || T && (T.d_giao || T.thoi_gian_giao_ban_dau); return d ? new Date(d) : new Date(0) }, NG = {}; Object.keys(R).forEach(function (l) { NG[l] = ng(l) });
    var L = Object.keys(R).sort(function (a, b) { return NG[b] - NG[a] }), ten = function (l) { var x = D.runs[l] || {}; return (D.dm[x.ma_chu_de] || {}).ten || x.muc_dich || l }, ngay = function (l) { var d = NG[l]; return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) }, v = function (n) { return n ? so(n) : '0' };
    var dong = function (l) { var x = R[l], cg = (x.cg || 0) + (x.het || 0); return '<tr class="' + (s.lan === l ? 'on' : '') + '"><td><button type="button" class="cdv" data-dblan="' + esc(l) + '" aria-pressed="' + (s.lan === l) + '">' + ngay(l) + ' · ' + esc(ten(l)) + '</button></td><td class="num"><b>' + v(x.n) + '</b></td><td class="num">' + v(x.chua) + '</td><td class="num">' + v(cg) + '</td><td class="num an">' + v((x.gap || 0) + (x.nk || 0) + (x.tc || 0) + (x.thu || 0)) + '</td><td class="num an">' + v(x.de) + '</td></tr>' };
    var de = DBK.filter(function (x) { return K[x[0]] }).map(function (x) { return '<button type="button" class="ksn" data-dbde="' + x[0] + '">' + x[1] + ' ' + so(K[x[0]]) + '</button>' }).join('');
    return '<section class="card cdb cda"><button type="button" class="cdx" id="db-tong" aria-expanded="' + !!s.moLan + '"><b>' + so(o.tat.length) + '</b> khách đã giao, qua ' + L.length + ' lần giao <span>' + (s.moLan ? 'Thu gọn ▴' : 'Xem từng lần ▾') + '</span></button><div class="meta cde"><span>Giao lại được <b>' + so(o.tiep.length) + '</b></span>' + (K._ ? '<span>Để nguyên <b>' + so(K._) + '</b>:</span>' + de : '') + '</div>' +
      (s.moLan ? '<table data-nopg class="cdu"><thead><tr><th>Lần giao</th><th class="num">Tổng</th><th class="num">Chưa làm</th><th class="num">Chưa gặp</th><th class="num an">Nhóm khác</th><th class="num an">Để nguyên</th></tr></thead><tbody>' + L.slice(0, s.moLan2 ? 999 : 8).map(dong).join('') + '</tbody></table>' + (L.length > 8 ? '<button type="button" class="lnk" data-dblan2>' + (s.moLan2 ? 'Thu gọn' : 'Xem thêm ' + (L.length - 8) + ' lần') + '</button>' : '') : '') +
      (s.lan && R[s.lan] ? '<div class="cdw">Chỉ lấy khách của lần ' + ngay(s.lan) + ' · ' + esc(ten(s.lan)) + ' (' + so(R[s.lan].n) + '). <button type="button" class="lnk" data-dblan="">Lấy mọi lần</button></div>' : '') + '</section>'
  }
  function dbLocVe(s, o, chip) {
    var A = {}, N = {}, SH = {}; dbLoc(s, o, 'nh').forEach(function (r) { N[r.nh] = (N[r.nh] || 0) + 1 }); dbLoc(s, o, 'ai').forEach(function (r) { A[r.cu] = (A[r.cu] || 0) + 1; SH[r.sh] = SH[r.sh] || { n: 0, k: {} }; SH[r.sh].n++; SH[r.sh].k[r.cu] = 1 });
    var KA = Object.keys(A).sort(function (a, b) { return A[b] - A[a] }), tong = KA.reduce(function (n, k) { return n + A[k] }, 0), ten = function (k) { return /^SHOP:/.test(k) ? 'Chờ chia ở ' + (window.VXLT ? VXLT.shopNgan(shopName(k.slice(5))) : shopName(k.slice(5))).split(',')[0] : nm(k) }; if (s.ai && !A[s.ai]) KA.push(s.ai);
    return '<div class="cdf"><b>Tình trạng</b><div class="chips">' + DBN.filter(function (x) { return N[x[0]] || s.nh[x[0]] && x[0] !== 'thu' }).map(function (x) { return chip(s.nh[x[0]], 'dbnh', x[0], x[1], N[x[0]] || 0) }).join('') + '</div><b>Đang ở</b><div class="chips">' + chip(!s.ai, 'dbai', '', 'Mọi người', tong) + KA.slice(0, s.moAi ? 999 : 8).concat(s.moAi || KA.slice(0, 8).indexOf(s.ai) >= 0 || !s.ai ? [] : [s.ai]).map(function (k) { return chip(s.ai === k, 'dbai', k, ten(k), A[k] || 0) }).join('') + (KA.length > 8 ? '<button type="button" class="chip" data-dbai2>' + (s.moAi ? 'Thu gọn' : 'Thêm ' + (KA.length - 8) + ' người') + '</button>' : '') + '</div><b>Đã để</b><div class="chips">' + [[0, 'Bao lâu cũng lấy'], [3, 'Từ 3 ngày'], [7, 'Từ 7 ngày'], [14, 'Từ 14 ngày']].map(function (x) { return chip(s.lau === x[0], 'dblau', x[0], x[1]) }).join('') + '</div></div>'
  }
  /* Cùng nhà: một số điện thoại đang nằm ở nhiều nguồn hoặc nhiều người. Bấm một dòng để xem đủ và chọn người chính. */
  function pgLt() {
    var N = { hai: [], cho: [], mot: [] }; VXLT.ds().forEach(function (z) { var t = {}, cho = 0; z.v.forEach(function (v) { if (v.o && v.tk) t[v.tk] = v; if (v.o && !v.tk) cho = 1; if (v.l === 'T' && !v.tk) cho = 1 }); z._n = Object.keys(t); N[z._n.length > 1 ? 'hai' : z._n.length && cho ? 'cho' : 'mot'].push(z) });
    var f = ST.ltF || (N.hai.length ? 'hai' : N.cho.length ? 'cho' : 'mot'), L = N[f], gan = function (z) { return z.v.reduce(function (a, v) { return v.u && (!a || v.u > a.u) ? v : a }, null) }; L.sort(function (a, b) { var x = gan(a), y = gan(b); return (y ? y.u : '') < (x ? x.u : '') ? -1 : 1 });
    return '<div class="chips" style="margin-bottom:10px">' + [['hai', 'Hai người cùng chăm'], ['cho', 'Còn khách chưa giao'], ['mot', 'Một người chăm']].map(function (x) { return '<button class="chip ' + (f === x[0] ? 'on' : '') + '" data-ltf="' + x[0] + '">' + x[1] + '<em>' + so(N[x[0]].length) + '</em></button>' }).join('') + '</div>' +
      '<div class="card" style="padding:6px 8px"><div class="tw"><table class="zbt"><thead><tr><th>Khách</th><th>Người chăm</th><th>Liên hệ gần nhất</th><th class="an">Người chính</th></tr></thead><tbody>' + L.map(function (z) { var g = gan(z), ng = {}; z.v.forEach(function (v) { ng[v.l] = 1 }); return '<tr class="click" data-ltz="' + esc(z.s) + '"><td><b>' + esc(z.s) + '</b><small>' + ['T', 'K', 'C'].filter(function (x) { return ng[x] }).map(function (x) { return VXLT.NG[x] }).join(', ') + '</small></td><td>' + (z._n.map(function (t) { var v = z.v.filter(function (y) { return y.tk === t })[0]; return esc(v.n) + '<small>' + esc(VXLT.shopNgan(v.sh)) + '</small>' }).join('') || '<span class="meta">Chưa ai</span>') + '</td><td>' + (g ? esc(g.n || '') + ' ' + VXLT.cach(g.u) + (g.k ? '<small>' + esc(g.k) + '</small>' : '') : '<span class="meta">Chưa liên hệ</span>') + '</td><td class="an">' + (z.cn ? '<b>' + esc(z.cn) + '</b>' + (z.tay ? '<small>anh chọn</small>' : '') : '–') + '</td></tr>' }).join('') + (L.length ? '' : '<tr><td colspan="4" class="empty">Không có nhà nào.</td></tr>') + '</tbody></table></div></div>'
  }
  function dbXaModal() {
    var SH = shops(), dem = {}, m = {}, d = document.createElement('div'); d.className = 'modal'; dbKho().ds.forEach(function (r) { if (r.xa) dem[r.xa] = (dem[r.xa] || 0) + 1 }); SH.forEach(function (x) { m[x.id_shop] = (x.xa_phu_trach || []).slice() });
    var XS = Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a] }).slice(0, 12); Object.keys(xaShop()).forEach(function (x) { if (XS.indexOf(x) < 0) XS.push(x) }); var goc = JSON.stringify(m); SH.sort(function (a, b) { return laTT(b) - laTT(a) || !!m[b.id_shop].length - !!m[a.id_shop].length });
    d.innerHTML = '<div class="card lm" style="max-width:760px"><h2 style="font-size:18px;margin:0 0 4px">Địa bàn của Trung tâm, Shop</h2><div class="meta" style="margin-bottom:10px">Một xã có thể thuộc nhiều Shop. Shop không chọn xã nào thì không nhận khách khi chia theo địa bàn.</div>' + SH.map(function (x) { return '<b style="font-size:14px">' + esc(laTT(x) ? tenTT(x) : x.ten_shop) + '</b><div class="zba">' + XS.map(function (t) { return '<label><input type="checkbox" data-s="' + esc(x.id_shop) + '" data-x="' + esc(t) + '"' + (m[x.id_shop].indexOf(t) >= 0 ? ' checked' : '') + '>' + esc(t) + '</label>' }).join('') + '</div>' }).join('') + '<div class="acts" style="position:sticky;bottom:-16px;background:var(--card);padding:10px 0"><button class="btn b3" data-h style="flex:1">Hủy</button><button class="btn b1" data-l style="flex:1.4">Lưu địa bàn</button></div></div>';
    document.body.appendChild(d); d.onclick = function (e) { if (e.target === d || e.target.closest('[data-h]')) d.remove() };
    d.querySelectorAll('input[data-x]').forEach(function (b) { b.onchange = function () { var L = m[b.dataset.s], i = L.indexOf(b.dataset.x); if (b.checked && i < 0) L.push(b.dataset.x); if (!b.checked && i >= 0) L.splice(i, 1) } });
    d.querySelector('[data-l]').onclick = function () { var b = this, g = JSON.parse(goc), o = {}; Object.keys(m).forEach(function (k) { if (JSON.stringify(m[k]) !== JSON.stringify(g[k])) o[k] = m[k] }); if (!Object.keys(o).length) { d.remove(); return } b.disabled = true; rpc('u_asm_shop_xa', { p_xa: o, p_req: rid() }).then(function () { d.remove(); toast('Đã lưu địa bàn'); return load(true) }).then(render, function (e) { b.disabled = false; fail(e) }) }
  }
  function dbGan(on) {
    var s = ST.db; if (!$('.cdm') && !$('#db-xa')) return; s = dbS(); function ve() { var y = window.scrollY; render(); window.scrollTo(0, y) }
    document.querySelectorAll('[data-dbnh]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dbnh; s.nh[k] ? delete s.nh[k] : s.nh[k] = 1; s.so = {}; ve() } }); document.querySelectorAll('[data-dbai]').forEach(function (b) { b.onclick = function () { s.ai = b.dataset.dbai; s.so = {}; ve() } }); document.querySelectorAll('[data-dblau]').forEach(function (b) { b.onclick = function () { s.lau = +b.dataset.dblau; s.so = {}; ve() } }); on('[data-dbai2]', 'onclick', function () { s.moAi = !s.moAi; ve() });
    on('#db-tong', 'onclick', function () { s.moLan = !s.moLan; ve() }); on('[data-dblan2]', 'onclick', function () { s.moLan2 = !s.moLan2; ve() }); document.querySelectorAll('[data-dblan]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dblan; s.lan = s.lan === k ? '' : k; s.ai = ''; s.so = {}; ve() } });
    document.querySelectorAll('[data-dbde]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dbde, A = dbKho().tat.filter(function (r) { return r.nh === k }); listModal({ title: dbTen(k) + ' · ' + so(A.length) + ' khách', sub: 'Đã giao, không đưa vào phần giao lại.', items: A, cols: ['Khách', 'Tuổi', 'Đang ở'], row: function (x) { return ['<b>' + esc(x.c.ho_ten) + '</b><small>' + esc(x.sdt.join(', ')) + '</small>', esc(ageTxt(x.c)), esc(dbAi(x.cu)) + '<small>' + esc(shopName(x.sh)) + '</small>'] } }) } });
    on('#db-mo', 'onclick', function () { s.moLoc = !s.moLoc; ve() }); on('#db-cach', 'onchange', function (x) { s.cach = x.value; s.so = {}; ve() }); document.querySelectorAll('[data-dbql]').forEach(function (b) { b.onclick = function () { s.ql = !s.ql; ve() } });
    document.querySelectorAll('[data-dbc]').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, a = ST.dbKq.R.filter(function (x) { return x.k === k })[0], n = Math.max(0, Math.min(2000, (a ? a.nx : 0) + +b.dataset.dbc)); s.so[k] = n; s.bo[k] = !n; ve() } });
    document.querySelectorAll('[data-dbt]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dbt; s.tuoi[k] ? delete s.tuoi[k] : s.tuoi[k] = 1; ve() } }); document.querySelectorAll('.chip[data-dbx]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dbx; if (k === '-') s.ngoai = !s.ngoai; else s.xa[k] ? delete s.xa[k] : s.xa[k] = 1; ve() } });
    document.querySelectorAll('[data-dbtt]').forEach(function (b) { b.onclick = function () { var k = b.dataset.dbtt; if (k === '+') s.vt = !s.vt; else s.tt[k] ? delete s.tt[k] : s.tt[k] = 1; s.so = {}; ve() } });
    document.querySelectorAll('[data-dbk]').forEach(function (b) { b.onclick = function () { s.kieu = b.dataset.dbk; s.so = {}; s.bo = {}; ve() } }); on('#db-max', 'onchange', function (x) { s[s.cach === 'them' ? 'them' : 'max'] = Math.max(1, Math.min(500, Math.round(+x.value) || 20)); s.so = {}; ve() }); on('#db-xa', 'onclick', dbXaModal); on('#db-lai', 'onclick', function (x, e) { e.preventDefault(); s.so = {}; s.bo = {}; ve() });
    document.querySelectorAll('[data-dbm]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); var k = b.dataset.dbm; s.mo[k] = !(k in s.mo ? s.mo[k] : D.shops[k] && laTT(D.shops[k])); ve() } });
    document.querySelectorAll('[data-dbs]').forEach(function (b) { b.onchange = function () { ST.dbKq.theoShop[b.dataset.dbs].forEach(function (a) { s.bo[a.k] = !b.checked || (!!a.ql && b.checked) }); ve() } }); document.querySelectorAll('[data-dbp]').forEach(function (b) { b.onchange = function () { s.bo[b.dataset.dbp] = !b.checked; delete s.so[b.dataset.dbp]; ve() } });
    document.querySelectorAll('[data-dbn]').forEach(function (b) { b.onchange = function () { var k = b.dataset.dbn, n = Math.max(0, Math.min(2000, Math.round(+b.value) || 0)); s.so[k] = n; s.bo[k] = !n; ve() } });
    on('#db-xem', 'onclick', function () { var A = [], r = ST.dbKq; r.R.forEach(function (a) { a.ds.forEach(function (z) { A.push({ a: a, z: z }) }) }); if (s.ng === 'tiep') return listModal({ title: 'Chuyển thử ' + so(A.length) + ' khách', sub: 'Chưa chuyển. Trẻ chung số điện thoại nằm cùng một người.', items: A, cols: ['Khách', 'Tình trạng', 'Đang ở', 'Chuyển sang'], row: function (x) { return ['<b>' + esc(x.z.c.ho_ten) + '</b><small>' + esc(x.z.sdt.join(', ')) + '</small>', esc(dbTen(x.z.nh)) + '<small>' + (x.z.lau > 0 ? 'để ' + x.z.lau + ' ngày' : 'hôm nay') + '</small>', esc(dbAi(x.z.cu)) + '<small>' + esc(shopName(x.z.sh)) + '</small>', esc(s.kieu === 'SHOP' ? shopName(x.a.shop) : x.a.ten) + (s.kieu === 'SHOP' ? '' : '<small>' + esc(shopName(x.a.shop)) + '</small>')] } }); listModal({ title: 'Chia thử ' + so(A.length) + ' khách', sub: 'Chưa giao. Trẻ chung số điện thoại nằm cùng một người.', items: A, cols: ['Khách', 'Tuổi', 'Xã / phường', 'Người nhận'], row: function (x) { return ['<b>' + esc(x.z.c.ho_ten) + '</b><small>' + esc(x.z.sdt.join(', ')) + '</small>', esc(ageTxt(x.z.c)), esc(x.z.xa || 'Chưa rõ'), esc(s.kieu === 'SHOP' ? shopName(x.a.shop) : x.a.ten) + (s.kieu === 'SHOP' ? '' : '<small>' + esc(shopName(x.a.shop)) + '</small>')] } }) });
    on('#db-ok', 'onclick', function (x) {
      var r = ST.dbKq, cd = ST.pcCd, tiep = s.ng === 'tiep', TP = topicsOn(); if (!TP.some(function (c) { return c.ma_dm === cd })) cd = ''; if (r.giao > 5000) { toast('Mỗi lần giao tối đa 5.000 khách. Giảm số khách mỗi người.', 0, 1); return }
      var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:440px;border-radius:22px 22px 0 0;padding:18px"><h2 style="font-size:18px;margin:0 0 6px">' + (tiep ? 'Chuyển ' : 'Giao ') + so(r.giao) + ' khách ' + (tiep ? 'sang ' : 'cho ') + r.nguoi + (s.kieu === 'SHOP' ? ' Shop' : ' người') + '?</h2><div class="cdd"><label for="db-cd">Chủ đề</label>' + sel('db-cd', [['', 'Chọn chủ đề…']].concat(TP.map(function (c) { return [c.ma_dm, c.ten] })), cd) + '<label for="db-han">Hạn liên hệ</label><input type="date" id="db-han" value="' + esc(s.han) + '"></div><div class="meta" style="margin:0 0 12px">' + (tiep ? 'Người đang giữ sẽ không còn thấy khách chưa xong. Lịch sử chăm vẫn giữ, anh xem được ở tên khách.' : '') + '</div><div class="acts"><button class="btn b3" data-h style="flex:1">Hủy</button><button class="btn b1" data-l style="flex:1.4">' + (tiep ? 'Chuyển' : 'Giao') + '</button></div></div>'; document.body.appendChild(d);
      var req = rid(), LU = [], req2 = rid(), daThu = !tiep; if (tiep) r.R.forEach(function (a) { a.ds.forEach(function (z) { LU = LU.concat(z.luot) }) }); if (!LU.length) daThu = true;
      d.onclick = function (e) { if (e.target === d || e.target.closest('[data-h]')) { d.remove(); if (tiep && daThu && LU.length) load(true).then(render, fail) } }; d.querySelector('#db-han').onchange = function () { s.han = this.value }; d.querySelector('#db-cd').onchange = function () { cd = ST.pcCd = this.value }; d.querySelector('[data-l]').onclick = function () { var b = this; if (!cd) { toast('Chọn chủ đề trước.', 0, 1); d.querySelector('#db-cd').focus(); return } b.disabled = true; b.textContent = tiep ? 'Đang chuyển…' : 'Đang giao…';
        /* chuyển = thu về rồi giao; bước sau lỗi thì bấm lại là làm tiếp, đóng hộp thì khách nằm ở nhóm Đã thu hồi */
        (daThu ? Promise.resolve() : rpc('u_asm_revoke', { p_ma_luots: LU, p_ly_do: 'Chuyển người khác chăm', p_req: req2 })).then(function () { daThu = true; return rpc('u_asm_giao_cum', { p_giao: r.R.filter(function (a) { return a.nx }).map(function (a) { var o = { kh: a.ds.map(function (z) { return z.k }) }; if (s.kieu === 'SHOP') o.shop = a.shop; else o.tk = a.k; return o }), p_chu_de: cd, p_han: s.han || null, p_cho_ql_chia: true, p_req: req }) }).then(function (k) { d.remove(); s.so = {}; s.bo = {}; toast((tiep ? 'Đã chuyển ' : 'Đã giao ') + so(k.so_luot) + ' khách (' + k.ma_lan_pc + ')' + (k.bo_qua ? ', bỏ qua ' + k.bo_qua + ' khách vừa được giao' : '')); if (window.VXLT) VXLT.tai(true); return load(true) }).then(render, function (e) { b.disabled = false; b.textContent = tiep ? 'Chuyển tiếp' : 'Giao'; fail(e) }) }
    })
  }

  /* ---------- Nạp Data ---------- */
  var TPL = 'ma_tcqg,ho_ten,ngay_sinh,gioi_tinh,ten_lien_he,quan_he,sdt\nTC900001,Nguyễn Văn An,15/03/2026,M,Nguyễn Thị Lan,Mẹ,0900123456\nTC900002,Trần Bảo Ngọc,2026-01-20,F,Trần Văn Hùng,Bố,0900654321\n';
  var TPLK = 'Mã KH,Tên khách,SĐT,Ngày sinh,Giới tính,Phụ huynh,Vaccine,Số mũi,Ngày tiêm,Ngày hẹn,Mã trẻ,Ghi chú\n1000000000000000001,Nguyễn Văn An,0900123456,15/03/2020,Nam,Nguyễn Thị Lan,Cúm,1,10/12/2025,10/12/2026,,\n1000000000000000002,Trần Bảo Ngọc,0900654321,20/01/2014,Nữ,Trần Văn Hùng,HPV,1,05/11/2026,05/01/2027,,\n';
  /* kéo thả file vào một ô, dùng cho cả màn này và khung Khách cũ */
  function keoTha(e, cb) { if (!e || e._kt) return; e._kt = 1; var o = e.style; e.addEventListener('dragover', function (x) { x.preventDefault(); o.outline = '2px dashed var(--teal)'; o.outlineOffset = '-4px' }); e.addEventListener('dragleave', function () { o.outline = '' }); e.addEventListener('drop', function (x) { x.preventDefault(); o.outline = ''; var F = x.dataTransfer && x.dataTransfer.files, f = F && F[0]; if (f && ST.napL === 'D' && e.id === 'ntha') [].slice.call(F).forEach(function (g) { cb(g) }); else if (f) cb(f) }) }
  var NAP = [
    ['ma_tcqg', 'Mã trẻ (mã TCQG)', ['ma tcqg', 'ma tre ma tcqg', 'ma tre', 'ma so tre', 'ma tre em', 'ma ho so', 'ma doi tuong', 'ma dinh danh', 'ma tiem chung', 'ma khach', 'ma khach hang', 'ma'], 0],
    ['ho_ten', 'Họ tên', ['ho ten', 'ho va ten', 'ten doi tuong', 'ho ten doi tuong', 'ho ten tre', 'ten tre', 'ten khach', 'ten khach hang', 'ho ten khach hang', 'ho va ten doi tuong'], 1],
    ['ngay_sinh', 'Ngày sinh', ['ngay sinh', 'ngay thang nam sinh', 'sinh ngay', 'ngay sinh doi tuong', 'dob', 'ns'], 1],
    ['gioi_tinh', 'Giới tính', ['gioi tinh', 'gt', 'phai'], 0],
    ['ten_lien_he', 'Người liên hệ', ['ten lien he', 'nguoi lien he', 'ho ten nguoi lien he', 'ho ten me', 'ten me', 'ho ten nguoi giam ho', 'nguoi giam ho', 'ten nguoi giam ho', 'ho ten cha me', 'cha me', 'phu huynh', 'ho ten phu huynh', 'me', 'nguoi cham soc'], 0],
    ['quan_he', 'Quan hệ', ['quan he', 'moi quan he', 'quan he voi tre'], 0],
    ['xa_phuong', 'Xã / phường', ['xa phuong', 'phuong xa', 'xa', 'phuong', 'xa phuong thi tran', 'ten xa', 'ten phuong', 'dia ban', 'xa phuong cu tru'], 0],
    ['dia_chi', 'Địa chỉ', ['dia chi', 'dia chi thuong tru', 'dia chi cu tru', 'dia chi lien he', 'noi o', 'noi o hien nay', 'so nha'], 0],
    ['sdt', 'Số điện thoại', ['so dien thoai trich xuat', 'sdt', 'so dien thoai', 'dien thoai', 'so dt', 'dt', 'sdt lien he', 'dien thoai lien he', 'so dien thoai lien he', 'so dien thoai nguoi giam ho', 'phone', 'mobile', 'di dong'], 0]
  ];
  function nrm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/_/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim() }
  function p2(n) { return (n < 10 ? '0' : '') + n }
  function toISO(v) {
    var y, mo, d, m, s;
    if (v instanceof Date) { y = v.getFullYear(); mo = v.getMonth() + 1; d = v.getDate() }
    else if (typeof v === 'number' || /^\d{5}(\.\d+)?$/.test(String(v || '').trim())) { var n = Number(v); if (!(n > 1 && n < 80000)) return null; var dt = new Date(Math.round((n - 25569) * 864e5)); y = dt.getUTCFullYear(); mo = dt.getUTCMonth() + 1; d = dt.getUTCDate() }
    else {
      s = String(v || '').trim().split(/[ T]/)[0];
      if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3] }
      else if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[3].length === 2) y += (y > new Date().getFullYear() % 100 ? 1900 : 2000) }
      else if ((m = s.match(/^(\d{2})(\d{2})(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3] }
      else return null
    }
    var iso = y + '-' + p2(mo) + '-' + p2(d), x = new Date(iso + 'T00:00:00');
    if (isNaN(x) || x > new Date() || y < 1900) return null;
    return (x.getFullYear() === y && x.getMonth() + 1 === mo && x.getDate() === d) ? iso : null
  }
  /* văn bản (CSV/TSV/dán từ Excel) → mảng hai chiều; tự chọn dấu phân cách theo dòng có nhiều cột nhất */
  function textAoa(text) {
    var lines = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n'), probe = lines.slice(0, 30), best = ',', bn = 0;
    ['\t', ';', ','].forEach(function (c) { var n = Math.max.apply(null, probe.map(function (l) { return l.split(c).length })); if (n > bn) { bn = n; best = c } });
    function split(l) { var out = [], cur = '', q = false; for (var i = 0; i < l.length; i++) { var ch = l[i]; if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++ } else q = !q } else if (ch === best && !q) { out.push(cur); cur = '' } else cur += ch } out.push(cur); return out }
    return lines.map(function (l) { return l.trim() ? split(l) : [] })
  }
  /* tìm dòng tiêu đề trong 25 dòng đầu và ghép cột theo tên (bỏ dấu, không phân biệt hoa thường) */
  function guessMap(hdr) {
    var H = hdr.map(nrm), map = {}, used = {};
    NAP.forEach(function (f) { var j = H.findIndex(function (h, i) { return !used[i] && h && (h === nrm(f[0]) || f[2].indexOf(h) >= 0) }); if (j >= 0) { map[f[0]] = j; used[j] = 1 } });
    NAP.forEach(function (f) { if (map[f[0]] != null) return; var best = -1, bl = 0; H.forEach(function (h, i) { if (used[i] || !h) return; f[2].forEach(function (al) { if (al.length >= 5 && h.indexOf(al) >= 0 && al.length > bl) { bl = al.length; best = i } }) }); if (best >= 0) { map[f[0]] = best; used[best] = 1 } });
    return map
  }
  /* dòng tiêu đề gộp ô dọc (vd "Người chăm sóc" ở dòng trên, "Họ tên/SĐT" tách ở dòng dưới):
     ô dòng dưới rỗng thì lấy chữ dòng trên, để dò được cả các cột con nằm ở dòng dưới. */
  function mergeHeaderRow(aoa, i) {
    var r0 = aoa[i - 1] || [], r1 = aoa[i] || [], n = Math.max(r0.length, r1.length), out = [];
    for (var j = 0; j < n; j++) out[j] = (r1[j] != null && String(r1[j]).trim() !== '') ? r1[j] : r0[j];
    return out
  }
  function headerScore(m) { return Object.keys(m).length + (m.ho_ten != null ? 2 : 0) + (m.ngay_sinh != null ? 2 : 0) + (m.sdt != null ? 1 : 0) }
  function findHeader(aoa) {
    var bi = 0, bs = -1, bm = {}, bc = null;
    for (var i = 0; i < Math.min(25, aoa.length); i++) {
      var r = aoa[i] || [], m = guessMap(r), sc = headerScore(m); if (sc > bs) { bs = sc; bi = i; bm = m; bc = null }
      if (i > 0) { var rm = mergeHeaderRow(aoa, i), mm = guessMap(rm), smm = headerScore(mm); if (smm > bs) { bs = smm; bi = i; bm = mm; bc = rm } }
    }
    return { row: bi, map: bm, score: bs, cols: bc }
  }
  /* Một ô có thể ghi nhiều số: "(Mẹ) 09…; (Bố) 09…". Trả về các số dùng được, kèm quan hệ nếu ô có ghi. Đầu số 11 số cũ (01xx) đổi sang đầu 10 số. */
  var DAU11 = { '0120': '070', '0121': '079', '0122': '077', '0126': '076', '0128': '078', '0123': '083', '0124': '084', '0125': '085', '0127': '081', '0129': '082', '0162': '032', '0163': '033', '0164': '034', '0165': '035', '0166': '036', '0167': '037', '0168': '038', '0169': '039', '0186': '056', '0188': '058', '0199': '059' };
  function so1(x) { if (/^84\d{9}$/.test(x)) x = '0' + x.slice(2); if (/^[35789]\d{8}$/.test(x)) x = '0' + x; if (/^01\d{9}$/.test(x) && DAU11[x.slice(0, 4)]) x = DAU11[x.slice(0, 4)] + x.slice(4); return /^0[35789]\d{8}$/.test(x) && !/^0\d(\d)\1{7}$/.test(x) ? x : '' }
  function docSdt(v, ten, qh) {
    var out = [], co = {}, xau = 0; String(v || '').split(/[,;\/|\n]+|\s+-\s+/).forEach(function (m) {
      var n = nrm(m), q = /\bme\b/.test(n) ? 'Mẹ' : /\b(bo|cha|ba)\b/.test(n) ? 'Bố' : /\bong\b/.test(n) ? 'Ông' : '', d = m.replace(/[\s.\-()+]/g, ''), L = d.match(/\d+/g) || [];
      if (L.length === 1 && L[0].length === 20) L = [L[0].slice(0, 10), L[0].slice(10)];
      L.forEach(function (x) { if (x.length < 6) return; var s = so1(x); if (!s) xau++; else if (!co[s]) { co[s] = 1; out.push({ sdt: s, qh: q || (out.length ? '' : qh || ''), ten: ten || '' }) } })
    });
    if (!out.length && ten) out.push({ sdt: '', qh: qh || '', ten: ten }); return { lh: out, xau: xau }
  }
  /* Xã / phường: đọc từ Địa chỉ trước (chỗ ghi "xã …", "phường …" cuối cùng), không có mới lấy cột Xã / phường của file */
  var XAC = ['Thanh Trì', 'Đại Thanh', 'Ngọc Hồi', 'Nam Phù', 'Thanh Liệt', 'Hoàng Liệt', 'Yên Sở'], XAK = null;
  function xaChuan(x) { x = String(x || '').replace(/\s+/g, ' ').trim().replace(/^(xã|phường|thị trấn|thị xã|p\.|x\.)\s*/i, '').replace(/[\s,]*(thành phố|tp\.?)?\s*hà nội$/i, '').trim(); if (!x || /^(xung dot dia ban|chua xac dinh.*)$/.test(nrm(x))) return ''; if (!XAK) { XAK = {}; XAC.forEach(function (n) { XAK[nrm(n)] = n }) } var k = nrm(x); return XAK[k] || (XAK[k] = x.toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase() })) }
  function docXa(dc, cot) { var s = String(dc || '').normalize('NFC'), m, v = '', re = /(?:^|[\s,.(\-])(?:xã|phường|thị trấn|p\.|x\.)\s*([^,\-]+?)\s*(?=,|-|$)/gi; while ((m = re.exec(s))) { v = m[1]; re.lastIndex = m.index + 1 } return xaChuan(v) || xaChuan(cot) }
  function cellStr(v) { if (v == null) return ''; if (v instanceof Date) return v.toISOString().slice(0, 10); return String(v).trim() }
  function buildImp() {
    var S0 = ST.impSrc; if (!S0) return null; var aoa = S0.aoa, hr = S0.hdr, mp = S0.map, out = [];
    for (var i = hr + 1; i < aoa.length; i++) {
      var r = aoa[i] || []; if (!r.some(function (v) { return cellStr(v) !== '' })) continue;
      var o = { _dong: i + 1 }; NAP.forEach(function (f) { o[f[0]] = mp[f[0]] != null ? r[mp[f[0]]] : '' });
      o.ngay_sinh_goc = o.ngay_sinh; o.iso = toISO(o.ngay_sinh); o.ngay_sinh = o.iso ? o.iso.split('-').reverse().join('/') : cellStr(o.ngay_sinh);
      ['ma_tcqg', 'ho_ten', 'gioi_tinh', 'ten_lien_he', 'quan_he', 'sdt', 'xa_phuong', 'dia_chi'].forEach(function (k) { o[k] = cellStr(o[k]) });
      o.maLam = !!((mp.ma_tcqg != null && S0.lossy && S0.lossy[i + ':' + mp.ma_tcqg]) || /^\d+([.,]\d+)?e\+?\d+$/i.test(o.ma_tcqg));
      var sd = docSdt(o.sdt, o.ten_lien_he, o.quan_he); o.lh = sd.lh; o.sdt = sd.lh.filter(function (x) { return x.sdt }).map(function (x) { return x.sdt }).join(', '); o.soXau = !o.sdt && sd.xau > 0; o.xa_phuong = docXa(o.dia_chi, o.xa_phuong);
      var g = nrm(o.gioi_tinh); o.gioi_tinh = g === 'nam' || g === 'male' || g === 'm' ? 'M' : g === 'nu' || g === 'female' || g === 'f' ? 'F' : o.gioi_tinh;
      out.push(o)
    }
    return checkRows(out)
  }
  function checkRows(rows) {
    var seen = {}, have = {}, moi = D.lon; Object.keys(D.cus).forEach(function (k) { if (D.cus[k].ma_tcqg) have[D.cus[k].ma_tcqg] = k });
    function them(r) { var c = D.cus[have[r.ma_tcqg]], L = D.links[c.ma_khach] || [], w = []; if (r.lh.some(function (x) { return x.sdt && !L.some(function (l) { return l.sdt === x.sdt }) })) w.push('số điện thoại'); if (!c.xa_phuong && r.xa_phuong) w.push('xã'); if (!c.dia_chi && r.dia_chi) w.push('địa chỉ'); if (!c.gioi_tinh && r.gioi_tinh) w.push('giới tính'); return w.join(', ') }
    return rows.map(function (r) { var e = '', cat = '', bs = '';
      if (r.maLam) e = 'Mã hồ sơ quá dài, Excel đã làm tròn số cuối'; else if (!r.ho_ten) e = 'Thiếu họ tên'; else if (!r.iso) e = r.ngay_sinh ? 'Ngày sinh không đọc được' : 'Thiếu ngày sinh';
      if (e) cat = 'loi'; else if (r.ma_tcqg && seen[r.ma_tcqg]) { e = 'Trùng Mã hồ sơ trong file (dòng ' + seen[r.ma_tcqg] + ')'; cat = 'trung' } else if (r.ma_tcqg && have[r.ma_tcqg]) { bs = moi ? them(r) : ''; e = bs ? 'Đã có, bổ sung ' + bs : 'Đã có trong kho (bỏ qua)'; cat = bs ? 'bs' : 'dup' }
      if (r.ma_tcqg && !r.maLam && !seen[r.ma_tcqg]) seen[r.ma_tcqg] = r._dong; r.err = e; r.cat = cat || 'ok'; r.ghi = r.sdt ? '' : r.soXau ? 'SĐT sai, vẫn nạp' : 'Chưa có SĐT, vẫn nạp'; return r })
  }
  /* File chia nhiều trang cùng kiểu bảng (mỗi xã một trang): gộp hết. Mã đã gặp ở trang trước thì bỏ, không tính là trùng. */
  function gopTrang(P) {
    var G = P[0], co = {}, j0 = G.hd.map.ma_tcqg, n = 1; if (j0 == null) return 1; G.aoa.slice(G.hd.row + 1).forEach(function (r) { co[cellStr(r[j0])] = 1 });
    P.slice(1).forEach(function (t) { var m = t.hd.map; if (m.ma_tcqg == null || m.ho_ten == null || m.ngay_sinh == null) return; var k = 0, moi = []; t.aoa.slice(t.hd.row + 1).forEach(function (r) { var ma = cellStr(r[m.ma_tcqg]); if (!ma || co[ma]) return; var x = []; Object.keys(G.hd.map).forEach(function (f) { if (m[f] != null) x[G.hd.map[f]] = r[m[f]] }); if (t.lossy[(t.hd.row + 1 + k) + ':' + m.ma_tcqg]) x.lam = 1; k++; moi.push(x); co[ma] = 1 }); if (moi.length) { n++; moi.forEach(function (x) { if (x.lam) G.lossy[G.aoa.length + ':' + j0] = 1; G.aoa.push(x) }) } });
    return n
  }
  function setSrc(aoa, name, kind, sheet, lossy) {
    var hd = findHeader(aoa); ST.impSrc = { aoa: aoa, hdr: hd.row, map: hd.map, name: name, kind: kind, sheet: sheet || '', cols: (hd.cols || aoa[hd.row] || []).map(cellStr), lossy: lossy || {} };
    ST.imp = buildImp(); ST.impRes = null; ST.impBad = false; ST.impF = ''; ST.impPg = 1; render(); napLt()
  }
  /* Số có hơn 15 chữ số trong Excel: máy tính chỉ giữ được khoảng 15-17 chữ số, nên mã hồ sơ dài bị đổi các số cuối.
     File .xlsx: đọc lại nguyên văn chữ số trong file (nếu nơi xuất file còn ghi đủ). Không lấy lại được thì đánh dấu để báo lỗi, không nạp mã sai. */
  function sheetXml(wb, si) {
    try {
      var F = wb.files || {}, get = function (p) { var e = F[p] || F['/' + p]; if (!e || e.content == null) return ''; var c = e.content; return typeof c === 'string' ? c : new TextDecoder('utf-8').decode(c instanceof Uint8Array ? c : new Uint8Array(c)) };
      var ws = ((wb.Workbook || {}).Sheets || [])[si], t = '', m;
      if (ws && ws.id) { m = new RegExp('<Relationship[^>]*Id="' + ws.id + '"[^>]*>').exec(get('xl/_rels/workbook.xml.rels')); if (m) { var tm = /Target="([^"]+)"/.exec(m[0]); if (tm) t = tm[1] } }
      if (!t) t = ((wb.Directory || {}).sheets || [])[si] || '';
      return t ? get('xl/' + t.replace(/^\/?(xl\/)?/, '')) : ''
    } catch (e) { return '' }
  }
  function fixLong(aoa, ws, xml) {
    var rng = XLSX.utils.decode_range(ws['!ref'] || 'A1'), raw = {}, bad = {}, m, re = /<c r="([A-Z]+\d+)"([^>]*)>(?:<f[^>]*\/>|<f[^>]*>[\s\S]*?<\/f>)?<v>([^<]*)<\/v>/g;
    if (xml) while ((m = re.exec(xml))) { if (!/\bt="(s|str|inlineStr|b|e|d)"/.test(m[2]) && m[3].replace(/\D/g, '').length > 15) raw[m[1]] = m[3] }
    aoa.forEach(function (r, i) { (r || []).forEach(function (v, j) { if (typeof v !== 'number' || Math.abs(v) < 1e15) return; var t = raw[XLSX.utils.encode_cell({ r: rng.s.r + i, c: rng.s.c + j })]; if (t && /^\d+$/.test(t)) r[j] = t; else { r[j] = String(v); bad[i + ':' + j] = 1 } }) });
    return bad
  }
  function xlsxLib(cb) { if (window.XLSX) return cb(); var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = cb; s.onerror = function () { toast('Không tải được bộ đọc Excel. Kiểm tra mạng rồi thử lại.', 0, 1) }; document.head.appendChild(s) }
  function decodeText(buf) {
    var b = new Uint8Array(buf);
    if (b[0] === 0xFF && b[1] === 0xFE) return [new TextDecoder('utf-16le').decode(buf), 'Văn bản Unicode (UTF-16)'];
    if (b[0] === 0xFE && b[1] === 0xFF) return [new TextDecoder('utf-16be').decode(buf), 'Văn bản Unicode (UTF-16)'];
    try { return [new TextDecoder('utf-8', { fatal: true }).decode(buf), 'CSV/văn bản UTF-8'] } catch (e) { }
    try { return [new TextDecoder('windows-1258').decode(buf).normalize('NFC'), 'CSV/văn bản Windows-1258 (ANSI tiếng Việt)'] } catch (e) { }
    return [new TextDecoder('windows-1252').decode(buf), 'CSV/văn bản (không rõ bảng mã)']
  }
  /* 26/12 (anh Hải: mỗi khu một cách nạp không ổn): một màn Nạp khách cho Data TCQG và Khách cũ. App nhìn tên cột để nhận loại; hai kho vẫn riêng. */
  function loaiFile(H) { var t = H.map(function (c) { return nrm(c) }), co = function (re) { return t.some(function (x) { return re.test(x) }) }; return co(/^ma (kh|khach)( |$)|lcv/) ? 'K' : co(/^ma (tre|tcqg|ho so|doi tuong)/) && co(/ngay sinh/) ? 'T' : co(/^ma (kh|khach)|lcv|vaccine|vac xin|mui (gan nhat|con lai)|^muc tieu|chien dich|ngay hen|nv coc|tttc/) ? 'K' : 'T' }
  function daNhan(H, f, chu) {   /* true = file khách cũ, đã chuyển sang phần Khách cũ */
    ST.napF = f; ST.napTd = H; ST.napNhan = loaiFile(H); if ((ST.napL || 'A') === 'A' ? ST.napNhan !== 'K' : ST.napL !== 'K') return false; if (!f) f = new File([chu], 'Nội dung dán.csv'); ST.napF = f; ST.napTuNhan = (ST.napL || 'A') === 'A'; ST.napL = 'K'; ST.impSrc = ST.imp = null; window.KCLOC = { nap: 1, tep: f }; render(); return true
  }
  function napKc() { return S.page === 'a_nap' && ST.napL === 'K' && !!window.kcNap }
  function napChon(l) { var f = ST.napF, cu = ST.napL || 'A'; if (cu === l) return; ST.napL = l; ST.napTuNhan = false; ST.imp = ST.impSrc = ST.impLt = null; if (l === 'K') window.KCLOC = { nap: 1, tep: f || null }; render(); if (/T|V/.test(l) && f && (l === 'T' || !ST.vt)) readFile(f) }
  function napDau() { return '<div class="chips" style="margin:0 0 10px">' + [['A', 'Tự nhận'], ['T', 'Data TCQG'], ['K', 'Khách cũ'], ['V', 'Cọc vệ tinh']].concat(window.CDS ? [['D', 'Cọc & doanh số']] : []).map(function (x) { return '<button class="chip ' + ((ST.napL || 'A') === x[0] ? 'on' : '') + '" data-napl="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>' }
  /* số trong file đã có ở Khách cũ, Cọc: hỏi máy chủ theo lượt 4.000 số */
  function napLt() {
    var src = ST.impSrc, A = {}, L, out = { K: 0, C: 0, ds: [] }; ST.impLt = null; if (!window.VXLT || !VXLT.co() || !ST.imp) return; ST.imp.forEach(function (r) { if (r.cat === 'ok' || r.cat === 'bs') r.lh.forEach(function (x) { if (x.sdt) A[x.sdt] = r }) }); L = Object.keys(A);
    (function buoc(i) { if (i >= L.length) { if (ST.impSrc === src) { ST.impLt = out; if (S.page === 'a_nap') { var y = window.scrollY; render(); window.scrollTo(0, y) } } return } rpc('u_lt_do', { p_sdt: L.slice(i, i + 4000), p_bo: 'T' }).then(function (k) { out.K += k.dem.K || 0; out.C += k.dem.C || 0; (k.ds || []).forEach(function (x) { out.ds.push({ s: x[0], l: x[1], tk: x[2], r: A[x[0]] }) }); buoc(i + 4000) }, function () { }) })(0)
  }
  function readFile(f) {
    var rd = new FileReader(); rd.onload = function () {
      var buf = rd.result, b = new Uint8Array(buf), ext = (f.name.split('.').pop() || '').toLowerCase();
      var isZip = b[0] === 0x50 && b[1] === 0x4B, isOle = b[0] === 0xD0 && b[1] === 0xCF, head = new TextDecoder('latin1').decode(b.slice(0, 600)).toLowerCase(), isHtml = /<html|<table/.test(head);
      if (isZip || isOle || ((ext === 'xls' || ext === 'xlsx') && isHtml)) {
        xlsxLib(function () {
          try {
            var wb = XLSX.read(buf, { type: 'array', cellDates: false, raw: !isZip && !isOle, bookFiles: isZip }), P = [];
            wb.SheetNames.forEach(function (n, si) { var aoa = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '', blankrows: true }), hd = findHeader(aoa); P.push({ n: n, si: si, aoa: aoa, hd: hd, sc: hd.score }) });
            if (!P.length) { toast('File Excel không có sheet nào.', 0, 1); return }
            if (vtNhan(P, f)) return; var top = Math.max.apply(null, P.map(function (x) { return x.sc })), best = P.filter(function (x) { return x.sc === top })[0]; P = [best].concat(P.filter(function (x) { return x !== best }));
            if (daNhan((best.hd.cols || best.aoa[best.hd.row] || []).map(cellStr), f)) return;
            P.forEach(function (x) { x.lossy = wb.Sheets[x.n]['!ref'] ? fixLong(x.aoa, wb.Sheets[x.n], isZip ? sheetXml(wb, x.si) : '') : {} }); var soT = gopTrang(P);
            setSrc(best.aoa, f.name, isZip ? 'Excel (.xlsx)' : isOle ? 'Excel 97-2003 (.xls)' : 'Bảng HTML lưu đuôi .xls', soT > 1 ? (soT - 1) + ' sheet khác' : best.n, best.lossy)
          } catch (e) { toast('Không đọc được file Excel: ' + (e.message || e), 0, 1) }
        });
        return
      }
      var dt = decodeText(buf), ao = textAoa(dt[0]), hd = findHeader(ao); ST.impText = ''; if (vtNhan([{ n: '', aoa: ao }], f)) return; if (daNhan((hd.cols || ao[hd.row] || []).map(cellStr), f)) return; setSrc(ao, f.name, dt[1])
    };
    rd.readAsArrayBuffer(f)
  }
  /* 27/12 (anh Hải: cọc vệ tinh): file hệ thống công ty, đọc mọi sheet theo tên cột. Khách về dược sĩ có cọc cuối cùng; ai chưa có tài khoản khớp thì về Quản lý Shop, ASM chọn lại được. */
  var VTC = { g: /^nhom kh/, hl: /^hieu luc coc/, ms: /^ma shop/, tt: /^ten tttc/, ma: /^ma (ds|nv) phu trach/, ds: /^(ds|nv) phu trach/, mb: /^ma (ds|nv) ban/, nb: /^(ds|nv) ban/, tc: /^tt coc gan nhat/, th: /^so thang/, don: /^so don/, tm: /^tong mui/, s: /^sdt/, t: /^ho ten/, l: /lcv/, gioi: /^gioi/, tuoi: /^tuoi/, c: /^so lan len coc/, d1: /^coc lan dau/, n: /^coc gan nhat/, v: /^vaccine coc gan nhat/, tung: /^vaccine da tung/, mua: /^vaccine da mua/, mn: /^mua gan nhat/, tiem: /^da tiem/, mgn: /^mui gan nhat/, hen: /^lich hen/, chua: /^chua tiem/, goi: /^goi y/ };
  function vtCot(aoa) { for (var i = 0; i < Math.min(10, aoa.length); i++) { var H = (aoa[i] || []).map(nrm), m = {}, k, j; for (k in VTC) for (j = 0; j < H.length; j++) if (VTC[k].test(H[j])) { m[k] = j; break } if (m.l != null && m.g != null && m.n != null && m.ma != null) return { row: i, m: m } } return null }
  function vtChu(v) { v = String(v == null ? '' : v).trim(); return /^(null|none|nan|-)$/i.test(v) ? '' : v }
  function vtNgay(v) { var m; if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10); v = vtChu(v); if ((m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(v))) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); return /^\d{4}-\d\d-\d\d/.test(v) ? v.slice(0, 10) : '' }
  function vtHen(s) { var r = [], m, re = /(\d\d)\/(\d\d)(?:\/(\d{4}))?\s*\(/g, nay = Date.now(); while ((m = re.exec(s))) { var y = +(m[3] || new Date().getFullYear()), L = (m[3] ? [y] : [y - 1, y, y + 1]).map(function (q) { return Date.parse(q + '-' + m[2] + '-' + m[1] + 'T00:00:00Z') }).filter(function (t) { return !isNaN(t) }).sort(function (a, b) { return Math.abs(a - nay) - Math.abs(b - nay) }); if (L.length) r.push(L[0]) } return r.length ? new Date(Math.min.apply(null, r)).toISOString().slice(0, 10) : null }
  function vtDoc(P, ten) {
    var K = {}, loi = [], NG = {}, xau = 0, tong = 0, nay = Date.parse(VXCOC.vn());
    P.forEach(function (p) {
      var h = vtCot(p.aoa); if (!h) return; var m = h.m, o = function (r, k) { return m[k] == null ? '' : vtChu(r[m[k]]) };
      p.aoa.slice(h.row + 1).forEach(function (r, i) {
        r = r || []; var l = o(r, 'l').toUpperCase(), g0 = o(r, 'g').charAt(0).toUpperCase(); if (!l && !g0) return; tong++;
        var n = vtNgay(r[m.n]), hl = o(r, 'hl'), g = g0 !== 'D' ? g0 : /[≤<]\s*=?\s*3/.test(hl) ? 'D1' : /6/.test(hl.replace(/\d+\/\d+\/\d+/g, '')) ? 'D2' : nay - Date.parse(n) <= 92 * 864e5 ? 'D1' : 'D2', s = o(r, 's').replace(/\D/g, ''), ma = o(r, 'ma').replace(/\.0+$/, ''), ms = o(r, 'ms').replace(/\.0+$/, ''), goi = o(r, 'goi'), ban = g === 'B' ? o(r, 'mb').replace(/\.0+$/, '') : '', ds = o(r, 'ds'), so0 = function (k) { return parseInt(o(r, k), 10) || '' }; if (ban) { ma = ban; ds = o(r, 'nb') || ds }   /* đã mua, hết cọc: file có cột người bán thì về người bán */
        if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); else if (/^[1-9]\d{8}$/.test(s)) s = '0' + s; if (s && !/^0\d{9}$/.test(s)) { xau++; s = '' }
        var e = !/^(LP|LCV)\d{3,}$/.test(l) ? 'Mã KH (LCV) không đúng' : VXCOC.TT.indexOf(g) < 0 ? 'Không rõ nhóm khách' : !n ? 'Thiếu ngày cọc gần nhất' : !ma ? 'Thiếu mã dược sĩ' : ''; if (e) { loi.push([p.n, h.row + 2 + i, l, e]); return }
        if (K[l] && K[l].n >= n) return; NG[ma] = NG[ma] || { ma: ma, ten: ds, S: {}, n: 0 };
        K[l] = { l: l, s: s || null, t: o(r, 't') || null, g: g, n: n, c: Math.min(9999, parseInt(o(r, 'c'), 10) || 1), r: /lặp\s*3\s*t/i.test(goi), h: vtHen(o(r, 'hen')), p: g === 'A' || g === 'B' ? 'KH_CU' : 'MOI', v: o(r, 'v').split(/\s*[+;]\s*|,\s+/).filter(Boolean).map(function (x) { return [x, VXCOC.group(x)] }), tt: o(r, 'tt'), d: ds, b: !!ban, _ma: ma, _ms: ms,
          ct: { goi: goi, hen: o(r, 'hen'), tiem: o(r, 'tiem'), chua: o(r, 'chua'), tung: o(r, 'tung'), mua: o(r, 'mua'), mn: vtNgay(r[m.mn]), mgn: o(r, 'mgn'), tuoi: o(r, 'tuoi'), gioi: o(r, 'gioi'), d1: vtNgay(r[m.d1]), nb: ban, tc: o(r, 'tc'), huy: /hủy/i.test(hl) ? vtNgay((hl.match(/\d+\/\d+\/\d+/) || [])[0]) : '', th: so0('th'), don: so0('don'), tm: so0('tm'), tt: o(r, 'tt') } };
        var ct = K[l].ct; for (var k in ct) if (!ct[k]) delete ct[k]
      })
    });
    var R = Object.keys(K).map(function (l) { var r = K[l], x = NG[r._ma]; x.n++; x.S[r._ms] = (x.S[r._ms] || 0) + 1; return r });
    for (var ma in NG) NG[ma].ms = Object.keys(NG[ma].S).sort(function (a, b) { return NG[ma].S[b] - NG[ma].S[a] })[0]; /* có người bán ở hai, ba Shop: lấy Shop nhiều khách nhất */ return { ten: ten, R: R, loi: loi, NG: NG, xau: xau, trung: tong - loi.length - R.length }
  }
  function vtNhan(P, f) {   /* true = đã nhận là file cọc vệ tinh */
    if (window.CDS && /^[AD]$/.test(ST.napL || 'A')) { var dd = CDS.nhan(P, f ? f.name : 'Nội dung dán', nrm); if (dd || ST.napL === 'D') { if (dd) { ST.napF = null; ST.napL = 'D'; ST.imp = ST.impSrc = null } else toast('File này không phải bảng Cọc, Doanh số và KH mua, hay Bill thuốc.', 0, 1); render(); return true } }
    if (!/^[AV]$/.test(ST.napL || 'A')) return false; if (!P.some(function (p) { return vtCot(p.aoa) })) { if (ST.napL !== 'V') return false; toast('File này không có các cột của Cọc vệ tinh (Nhóm KH, Mã KH LCV, Cọc gần nhất, Mã DS phụ trách).', 0, 1); return true }
    ST.napF = f; ST.napL = 'V'; ST.imp = ST.impSrc = null; ST.vt = vtDoc(P, f ? f.name : 'Nội dung dán'); ST.vtChon = {}; ST.vtRes = null; vtTai(); render(); return true
  }
  function vtTai() { if (ST.vtDang) return; ST.vtDang = 1; Promise.all([rest('nv_ma?select=ma_nv,ma_tk&limit=5000'), rest('coc_lo?select=*&order=luc.desc&limit=20'), VXCOC.tai(ME.ma_tk, rpc, rest)]).then(function (a) { var M = {}, C = {}; a[0].forEach(function (x) { M[x.ma_nv] = x.ma_tk }); a[2].phieu.forEach(function (c) { if (VXCOC.file(c)) C[c.ma_kh_lcv] = 1 }); ST.vtM = M; ST.vtLo = a[1]; ST.vtCo = C }, function () { ST.vtM = null; ST.vtLo = null }).then(function () { ST.vtDang = 0; if (S.page === 'a_nap' && ST.napL === 'V') render() }) }
  /* ai nhận: đã chọn tay, đã nhớ lần trước, trùng tên trong đúng Shop, trùng tên duy nhất ở Shop khác, cuối cùng là Quản lý Shop */
  function vtAi(x) {
    var T = function (s) { return nrm(String(s || '').replace(/\([^)]*\)/g, '')) }, sh = vtShop(x.ms), A = Object.keys(D.acc).map(function (k) { return D.acc[k] }).filter(function (a) { return a.trang_thai === 'HOAT_DONG' && a.vai_tro !== 'ASM' && a.id_shop && T(a.ho_ten) === T(x.ten) }), O = sh ? A.filter(function (a) { return a.id_shop === sh.id_shop }) : [], q = vtQl(x.ms), nho = D.acc[(ST.vtM || {})[x.ma]];
    if (ST.vtChon[x.ma]) return { tk: ST.vtChon[x.ma], k: 'chon', sh: sh }; if (nho && nho.trang_thai === 'HOAT_DONG' && nho.vai_tro !== 'ASM') return { tk: nho.ma_tk, k: 'khop', sh: sh }; if (O.length === 1) return { tk: O[0].ma_tk, k: 'khop', sh: sh }; if (!O.length && A.length === 1) return { tk: A[0].ma_tk, k: 'khac', sh: sh }; return { tk: q ? q.ma_tk : '', k: q ? 'ql' : 'thieu', sh: sh }
  }
  function vtShop(ms) { return shops().filter(function (s) { return String(s.ma_shop) === ms })[0] }
  function vtQl(ms) { var s = vtShop(ms); return s && staffOf(s.id_shop).filter(function (a) { return a.vai_tro === 'QUAN_LY' })[0] }
  function vtNhanAi(V) { var A = {}, Q = {}; Object.keys(V.NG).forEach(function (m) { A[m] = vtAi(V.NG[m]) }); return { A: A, tk: function (r) { var a = A[r._ma]; if (a.k !== 'ql' && a.k !== 'thieu') return a.tk; if (!(r._ms in Q)) Q[r._ms] = (vtQl(r._ms) || {}).ma_tk || ''; return Q[r._ms] } } }   /* dược sĩ chưa khớp: khách về Quản lý của đúng Shop bán */
  function vtNap() {
    var V = ST.vt, TT = VXCOC.TT, h = '<div class="card tha" id="ntha"><div class="acts" style="flex-wrap:wrap;align-items:center"><label class="btn b2" style="cursor:pointer">' + ic('upload') + 'Chọn file cọc vệ tinh<input type="file" id="nfile" accept=".xlsx,.xls,.csv" hidden></label><span class="meta">Hoặc kéo thả vào đây. Khách về đúng người có cọc cuối cùng, nạp file mới chỉ thêm và cập nhật.</span></div></div>';
    if (!ST.vtLo && !ST.vtDang) { if (ST.vtLo === undefined) vtTai(); else h += '<div class="alert" style="background:var(--warn-bg)"><i>!</i><div><b>Máy chủ chưa sẵn sàng</b><small>Cần chạy SQL 059 trước khi nạp.</small></div></div>' }
    if (V) {
      var N = vtNhanAi(V), SH = {}, can = [], bo = 0, ng = {}, moi = 0, thieu = 0, tg = {}; Object.keys(V.NG).forEach(function (m) { if (N.A[m].k !== 'khop') can.push([V.NG[m], N.A[m]]) }); can.sort(function (a, b) { return (a[1].k === 'thieu' ? 0 : 1) - (b[1].k === 'thieu' ? 0 : 1) || b[0].n - a[0].n });
      V.R.forEach(function (r) { var tk = N.tk(r), sh = tk && D.shops[D.acc[tk].id_shop], k = sh ? sh.id_shop : '-' + r._ms, s = SH[k] = SH[k] || { ten: sh ? tenS(sh) : 'Shop ' + r._ms + ' (chưa có người nhận)', n: 0, t: 0, ng: {} }; s.n++; s[r.g] = (s[r.g] || 0) + 1; tg[r.g] = (tg[r.g] || 0) + 1; if (!r.s) { s.t++; thieu++ } if (tk) { ng[tk] = 1; s.ng[tk] = 1 } else bo++; if (!(ST.vtCo || {})[r.l]) moi++ });
      var n = V.R.length - bo, nn = Object.keys(ng).length;
      h += '<div class="stats stats6">' + [['Khách', V.R.length]].concat(TT.map(function (g) { return [VXCOC.ten(g), tg[g] || 0] })).map(function (x) { return '<div class="card st"><div class="l">' + x[0] + '</div><div class="v">' + so(x[1]) + '</div></div>' }).join('') + '</div>' +
        '<div class="card"><b>' + esc(V.ten) + '</b><div class="meta">' + [so(moi) + ' khách mới', V.R.length - moi ? so(V.R.length - moi) + ' đã có, sẽ cập nhật' : '', so(thieu) + ' thiếu SĐT', V.xau ? so(V.xau) + ' SĐT sai dạng, coi như thiếu' : '', V.trung ? so(V.trung) + ' dòng trùng mã, giữ cọc mới nhất' : '', bo ? so(bo) + ' chưa có người nhận' : ''].filter(Boolean).join(' · ') + '</div>' + (V.loi.length ? '<details style="margin-top:8px"><summary>' + so(V.loi.length) + ' dòng không nạp được</summary><div class="meta">' + V.loi.slice(0, 30).map(function (x) { return esc(x[0] + ' · dòng ' + x[1] + ' · ' + (x[2] || 'không mã') + ': ' + x[3]) }).join('<br>') + '</div></details>' : '') +
        '<div class="acts" style="margin-top:12px"><button class="btn b1" id="vtok"' + (n && !ST.napTien && ST.vtLo ? '' : ' disabled') + '>' + (ST.napTien || 'Giao ' + so(n) + ' khách cho ' + nn + ' người') + '</button></div></div>' +
        (can.length ? '<details class="card"' + (can.length < 9 ? ' open' : '') + '><summary><b>' + can.length + ' dược sĩ chưa khớp tài khoản</b> <span class="meta">' + so(can.reduce(function (t, x) { return t + x[0].n }, 0)) + ' khách, đang để Quản lý Shop nhận</span></summary><div class="tw" style="margin-top:8px"><table data-nopg><thead><tr><th>Dược sĩ trong file</th><th>Khách</th><th>Người nhận</th></tr></thead><tbody>' + can.map(function (x) { var a = x[1], L = a.sh ? staffOf(a.sh.id_shop) : []; if (a.tk && !L.some(function (y) { return y.ma_tk === a.tk })) L = L.concat([D.acc[a.tk]]); return '<tr><td><b>' + esc(x[0].ten || x[0].ma) + '</b><small>' + esc(a.sh ? tenS(a.sh) : 'Shop ' + x[0].ms + ' chưa có trong app') + (a.k === 'khac' ? ' · trùng tên, khác Shop' : '') + '</small></td><td>' + so(x[0].n) + '</td><td><select data-vtnv="' + esc(x[0].ma) + '" aria-label="Người nhận">' + (a.tk ? '' : '<option value="">Chưa giao</option>') + L.map(function (y) { return '<option value="' + esc(y.ma_tk) + '"' + (y.ma_tk === a.tk ? ' selected' : '') + '>' + esc(y.ho_ten) + (y.vai_tro === 'QUAN_LY' ? ' (QL)' : '') + '</option>' }).join('') + '</select></td></tr>' }).join('') + '</tbody></table></div></details>' : '') +
        '<div class="card" style="padding:6px 8px"><div class="tw"><table data-nopg><thead><tr><th>Shop</th><th>Khách</th>' + TT.map(function (g) { return '<th>' + VXCOC.ten(g) + '</th>' }).join('') + '<th>Thiếu SĐT</th><th>Người nhận</th></tr></thead><tbody>' + Object.keys(SH).sort(function (a, b) { return SH[b].n - SH[a].n }).map(function (k) { var s = SH[k]; return '<tr><td><b>' + esc(s.ten) + '</b></td><td>' + so(s.n) + '</td>' + TT.map(function (g) { return '<td>' + so(s[g] || 0) + '</td>' }).join('') + '<td>' + so(s.t) + '</td><td>' + Object.keys(s.ng).length + '</td></tr>' }).join('') + '</tbody></table></div></div>'
    }
    if (ST.vtRes) h += '<div class="alert"><i>✓</i><div><b>Đã giao xong</b><small>' + so(ST.vtRes.moi) + ' khách mới · ' + so(ST.vtRes.cap_nhat) + ' cập nhật' + (ST.vtRes.giu ? ' · ' + so(ST.vtRes.giu) + ' giữ nguyên' : '') + (ST.vtRes.loi.length ? ' · ' + so(ST.vtRes.loi.length) + ' lỗi' : '') + '</small></div><button class="btn b2" data-go="coc_tq" style="min-height:38px;margin-left:auto">Xem Tổng quan cọc</button></div>';
    if (ST.vtLo && ST.vtLo.length) h += '<div class="card" style="padding:6px 8px"><h2 style="padding:10px 10px 0">Lịch sử nạp cọc vệ tinh</h2><div class="tw"><table><thead><tr><th>Lô</th><th>Thời gian</th><th>File</th><th>Dòng</th><th>Mới</th><th>Cập nhật</th></tr></thead><tbody>' + ST.vtLo.map(function (b) { return '<tr><td><b>' + esc(b.ma_lo) + '</b></td><td>' + dstr(loc(b.luc)) + '</td><td style="max-width:260px;overflow-wrap:anywhere">' + esc(b.ten_file) + '</td><td>' + so(b.so_dong) + '</td><td>' + so(b.moi) + '</td><td>' + so(b.cap_nhat) + '</td></tr>' }).join('') + '</tbody></table></div></div>';
    return h
  }
  function tenS(s) { return (s.ma_shop ? s.ma_shop + ' · ' : '') + s.ten_shop }
  function vtGui() {
    var V = ST.vt, N = vtNhanAi(V), M = []; Object.keys(V.NG).forEach(function (m) { var a = N.A[m]; if (/khop|chon/.test(a.k)) M.push({ m: m, tk: a.tk, ten: V.NG[m].ten }) });
    var R = V.R.map(function (r) { var o = {}; for (var k in r) if (k.charAt(0) !== '_' && r[k] != null && r[k] !== false) o[k] = r[k]; o.k = N.tk(r); return o }).filter(function (o) { return o.k }), T = { moi: 0, cap_nhat: 0, giu: 0, loi: [], ma_lo: null }, i = 0;
    function goi(P, req, lan) { return rpc('u_asm_coc_nap', { p_rows: P, p_ma: i ? [] : M, p_ten_file: V.ten, p_lo: T.ma_lo, p_req: req }).catch(function (e) { if (lan < 2 && !(e && /VALIDATION|FORBIDDEN|AUTH/.test(e.code || ''))) return new Promise(function (k) { setTimeout(k, 1500) }).then(function () { return goi(P, req, lan + 1) }); throw e }) }
    function buoc() { if (i >= R.length) return; ST.napTien = 'Đang giao ' + so(i) + '/' + so(R.length) + '…'; var b = $('#vtok'); if (b) { b.disabled = true; b.textContent = ST.napTien } return goi(R.slice(i, i + 1000), rid(), 0).then(function (r) { T.ma_lo = r.ma_lo; T.moi += r.moi; T.cap_nhat += r.cap_nhat; T.giu += r.giu; T.loi = T.loi.concat(r.loi); i += 1000; return buoc() }) }
    Promise.resolve().then(buoc).then(function () { ST.vt = null; toast('Đã giao ' + so(T.moi + T.cap_nhat) + ' khách') }, fail).then(function () { ST.napTien = ''; ST.vtRes = T.ma_lo ? T : null; vtTai(); render() })
  }
  function pgNap() {
    var h = head('Nạp khách', 'Một chỗ nạp file cho Data TCQG, Khách cũ và Cọc vệ tinh. App tự nhận loại, xem trước rồi mới lưu.', '') + napDau(); if (ST.napL === 'V') return h + vtNap(); if (ST.napL === 'D') return h + CDS.nap();
    h += '<div class="card tha" id="ntha"><div class="acts" style="margin-bottom:10px;flex-wrap:wrap"><button class="btn b3" id="tpl">' + ic('download') + 'File mẫu TCQG</button>' + (ST.napL === 'T' ? '' : '<button class="btn b3" id="tplk">' + ic('download') + 'File mẫu khách cũ</button>') + '<label class="btn b2" style="cursor:pointer">' + ic('upload') + 'Chọn file Excel / CSV<input type="file" id="nfile" accept=".xlsx,.xls,.csv,.txt,.tsv" hidden></label></div><textarea id="ntx" style="min-height:120px;font-family:ui-monospace,Menlo,monospace;font-size:13px" placeholder="Kéo thả file vào đây, hoặc dán bảng copy từ Excel (dòng đầu là tên cột)">' + esc(ST.impText || '') + '</textarea><div class="acts" style="margin-top:10px"><button class="btn b1" id="nchk">Kiểm tra nội dung đã dán</button></div></div>';
    var SRC = D.src ? D.src.filter(function (s) { return s.dang_dung }) : null;
    if (SRC) { if (ST.impNguon && !SRC.some(function (s) { return s.ma === ST.impNguon })) ST.impNguon = '';
      h += '<div class="card"><div class="pcf" style="margin:0"><b style="font-size:14px">Nguồn DATA của file này *</b>' + sel('nsrc', [['', '— chọn nguồn —']].concat(SRC.map(function (s) { return [s.ma, s.ten] })), ST.impNguon || '') + '<button class="btn b2" id="nsrcadd" style="min-height:42px">+ Tạo tên nguồn</button><button class="btn b3" id="nsrcm" style="min-height:42px">Quản lý nguồn</button></div><div class="meta" style="margin-top:6px">Mỗi khách nạp vào sẽ ghi nguồn này và mã lô nạp. Sau này lọc theo nguồn ở Kho Data và Phân công Data để giao tiếp, và xem lại ở Báo cáo nạp bên dưới. Ví dụ tạo nguồn: Nguồn Cúm, Nguồn HPV từ công ty.</div></div>' }
    else h += '<div class="alert" style="background:var(--warn-bg)"><i>!</i><div><b>Chưa áp SQL Đợt 2</b><small>Vẫn nạp được như cũ, nhưng nguồn DATA, xã/phường, địa chỉ chưa được lưu.</small></div></div>';
    var S0 = ST.impSrc;
    if (S0 && ST.imp) {
      var miss = NAP.filter(function (f) { return f[3] && S0.map[f[0]] == null });
      h += '<div class="card"><div class="row2"><h2 style="margin:0">Ghép cột</h2><span class="meta">' + esc(S0.name || 'Nội dung dán') + ' · ' + esc(S0.kind) + (S0.sheet ? ' · ' + (/ sheet khác/.test(S0.sheet) ? 'gộp ' + (1 + Number(/(\d+) sheet khác/.exec(S0.sheet)[1])) + ' sheet' : 'sheet "' + esc(S0.sheet) + '"') : '') + ' · tiêu đề ở dòng ' + (S0.hdr + 1) + '</span></div>' +
        (miss.length ? '<div class="alert" style="background:var(--bad-bg);margin-top:8px"><i>!</i><div><b>Chưa tìm thấy cột ' + miss.map(function (f) { return f[1] }).join(', ') + '</b><small>Chọn đúng cột ở ô bên dưới. Nếu tên cột trong file khác, gửi em tên cột để thêm vào bộ nhận diện.</small></div></div>' : '') +
        '<div class="napmap">' + NAP.map(function (f) { return '<label class="field" style="margin:0">' + f[1] + (f[3] ? ' *' : '') + '<select data-map="' + f[0] + '"><option value="">— không có —</option>' + S0.cols.map(function (c, j) { return '<option value="' + j + '"' + (S0.map[f[0]] === j ? ' selected' : '') + '>' + esc(c || ('Cột ' + (j + 1))) + '</option>' }).join('') + '</select></label>' }).join('') +
        '<label class="field" style="margin:0">Dòng tiêu đề<input type="number" id="nhdr" min="1" max="' + S0.aoa.length + '" value="' + (S0.hdr + 1) + '"></label></div></div>';
      var C = { '': ST.imp.length, ok: 0, bs: 0, dup: 0, trung: 0, loi: 0 }, kso = 0; ST.imp.forEach(function (r) { C[r.cat]++; if (r.cat === 'ok' && !r.sdt) kso++ }); var ok = ST.imp.filter(function (r) { return r.cat === 'ok' || r.cat === 'bs' });
      var NF = [['', 'Dòng dữ liệu', ''], ['ok', 'Khách mới', 'var(--ok)'], D.lon ? ['bs', 'Đã có, bổ sung', 'var(--ok)'] : null, ['dup', 'Đã có trong kho (bỏ qua)', ''], ['trung', 'Trùng mã trong file', 'var(--warn, #b26a00)'], ['loi', 'Lỗi (thiếu, sai)', 'var(--bad)']].filter(Boolean), fNow = NF.filter(function (x) { return x[0] === (ST.impF || '') })[0] || NF[0];
      var show = ST.impF ? ST.imp.filter(function (r) { return r.cat === ST.impF }) : ST.imp, per = ST.impPer || 20, pages = Math.max(1, Math.ceil(show.length / per)); ST.impPg = Math.min(Math.max(1, ST.impPg || 1), pages); var a0 = (ST.impPg - 1) * per, page = show.slice(a0, a0 + per);
      h += '<div class="stats ' + (D.lon ? 'stats6' : 'stats5') + '">' + NF.map(function (x) { return '<button type="button" class="card st nf' + ((ST.impF || '') === x[0] ? ' on' : '') + '" data-nf="' + x[0] + '" aria-pressed="' + ((ST.impF || '') === x[0]) + '" title="Bấm để xem danh sách"><div class="l">' + x[1] + '</div><div class="v"' + (x[2] ? ' style="color:' + x[2] + '"' : '') + '>' + C[x[0]] + '</div></button>' }).join('') + '</div>' +
        '<div class="card" style="padding:6px 8px" id="nprev"><div class="row2" style="padding:8px 8px 0;flex-wrap:wrap;gap:8px"><span class="meta"><b style="color:var(--ink)">' + esc(fNow[1]) + '</b> · ' + (show.length ? 'dòng ' + (a0 + 1) + '–' + (a0 + page.length) + ' / ' + show.length : '0 dòng') + (ST.impF ? ' · <a href="#" data-nf="" style="color:var(--teal-d);font-weight:600">xem tất cả</a>' : '') + '</span>' + (show.length ? '<button class="btn b3" id="ncsv" style="min-height:36px;font-size:13px">' + ic('download') + 'Tải danh sách này (CSV)</button>' : '') + '</div><div class="tw"><table data-nopg><thead><tr><th>Dòng</th><th>Mã hồ sơ</th><th>Họ tên</th><th>Ngày sinh</th><th>Giới tính</th><th>Xã / phường</th><th>Liên hệ</th><th>Kết quả kiểm tra</th></tr></thead><tbody>' + page.map(function (r) { return '<tr><td>' + r._dong + '</td><td>' + esc(r.ma_tcqg) + '</td><td>' + esc(r.ho_ten) + '</td><td>' + esc(r.ngay_sinh) + '</td><td>' + esc(r.gioi_tinh) + '</td><td>' + esc(r.xa_phuong) + (r.dia_chi ? '<small>' + esc(r.dia_chi) + '</small>' : '') + '</td><td>' + esc(r.ten_lien_he) + (r.quan_he ? ' (' + esc(r.quan_he) + ')' : '') + '<small>' + esc(r.sdt) + '</small></td><td>' + (r.err ? '<span class="tag ' + (r.cat === 'dup' ? 't-new' : r.cat === 'bs' ? 't-prog' : 't-late') + '">' + esc(r.err) + '</span>' : '<span class="tag t-ok">Hợp lệ</span>') + (r.ghi && r.cat === 'ok' ? '<small>' + r.ghi + '</small>' : '') + '</td></tr>' }).join('') + (show.length ? '' : '<tr><td colspan="8" class="empty">Không có dòng nào.</td></tr>') + '</tbody></table></div>' +
        (show.length > 10 ? '<div class="row2" style="padding:10px"><span class="meta">Trang ' + ST.impPg + '/' + pages + '</span><div style="display:flex;gap:8px;align-items:center"><select id="npgsz" aria-label="Số dòng mỗi trang" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:var(--card);min-height:38px">' + [10, 20, 50, 100].map(function (k) { return '<option value="' + k + '"' + (k === per ? ' selected' : '') + '>' + k + ' dòng</option>' }).join('') + '</select><button class="btn b3" data-npg="-1" style="min-height:38px" aria-label="Trang trước"' + (ST.impPg <= 1 ? ' disabled' : '') + '>‹</button><button class="btn b3" data-npg="1" style="min-height:38px" aria-label="Trang sau"' + (ST.impPg >= pages ? ' disabled' : '') + '>›</button></div></div>' : '') + '</div>' +
        (ST.impLt && (ST.impLt.K || ST.impLt.C) ? '<div class="alert"><i>⌂</i><div><b>' + [ST.impLt.K ? so(ST.impLt.K) + ' số đã có ở Khách cũ' : '', ST.impLt.C ? so(ST.impLt.C) + ' số đã có ở Cọc' : ''].filter(Boolean).join(', ') + '</b><small>Vẫn nạp bình thường. Lúc chia, app ưu tiên người đang chăm nhà đó.</small></div><button class="btn b3" id="nltx" style="min-height:38px;margin-left:auto">Xem</button></div>' : '') +
        (C.loi && ok.length ? '<div class="meta" style="margin:-4px 2px 10px">Bấm Nạp chỉ đưa vào ' + ok.length + ' dòng hợp lệ. Các dòng lỗi, trùng không nạp: sửa trong file rồi nạp lại.</div>' : '') +
        '<div class="acts"><button class="btn b1" id="nok" ' + (ok.length && !ST.napTien && (!SRC || ST.impNguon) ? '' : 'disabled') + '>' + (ST.napTien || 'Nạp ' + so(C.ok) + ' khách mới' + (C.bs ? ', bổ sung ' + so(C.bs) : '')) + '</button>' + (kso ? '<span class="meta" style="align-self:center">' + so(kso) + ' trẻ chưa có SĐT vẫn vào kho, lọc riêng được.</span>' : '') + (SRC && !ST.impNguon && ok.length ? '<span class="meta" style="align-self:center">Chọn nguồn DATA ở trên trước khi nạp.</span>' : '') + '</div>';
    }
    if (ST.impRes) h += '<div class="alert"><i>✓</i><div><b>Đã nạp xong</b><small>' + (ST.impRes.ma_lo ? 'Lô ' + esc(ST.impRes.ma_lo) + ' · ' : '') + 'Thêm mới ' + ST.impRes.them_moi + (ST.impRes.bo_sung != null ? ' · bổ sung ' + ST.impRes.bo_sung : '') + ' · bỏ qua do trùng ' + ST.impRes.trung_bo_qua + ' · lỗi ' + ST.impRes.loi.length + '</small></div><button class="btn b2" data-go="a_kho" style="min-height:38px;margin-left:auto">Mở Kho Data</button></div>';
    if (ST.nghi && ST.nghi.length) { var ngs = ST.nghi.slice(0, 20); h += '<div class="card"><h2 style="margin:0 0 2px">' + ST.nghi.length + ' trẻ cần anh chọn</h2><div class="meta" style="margin-bottom:6px">Gần giống khách đang có nhưng chưa đủ chắc nên chưa nạp.</div><div class="tw"><table data-nopg><thead><tr><th>Trong file</th><th>Khách đang có</th><th></th></tr></thead><tbody>' + ngs.map(function (g, i) { var r = g.r, c = D.cus[g.kh[0]] || {}, L = D.links[g.kh[0]] || []; return '<tr><td><b>' + esc(r.ho_ten) + '</b><small>' + esc(r.ngay_sinh.split('-').reverse().join('/')) + ' · ' + esc(r.lh.map(function (x) { return x.sdt }).filter(Boolean).join(', ') || 'chưa có SĐT') + '</small></td><td><b>' + esc(c.ho_ten || g.kh[0]) + '</b><small>' + esc(L.map(function (x) { return x.sdt }).filter(Boolean).join(', ') || 'chưa có SĐT') + '</small></td><td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn b2" data-ng="' + i + '|gop">Cùng một trẻ</button><button class="btn b3" data-ng="' + i + '|moi">Trẻ khác</button></div></td></tr>' }).join('') + '</tbody></table></div>' + (ST.nghi.length > 20 ? '<div class="meta" style="margin-top:6px">Còn ' + (ST.nghi.length - 20) + ' trẻ, hiện tiếp khi chọn xong.</div>' : '') + '</div>' }
    if (SRC) {
      if (!ST.impHist && !ST.impHistLoading) { ST.impHistLoading = true; rest('import_batches?select=*&order=thoi_gian.desc&limit=50').then(function (r) { ST.impHist = r; ST.impHistLoi = false; ST.impHistLoading = false; if (S.page === 'a_nap') render() }, function () { ST.impHist = []; ST.impHistLoi = true; ST.impHistLoading = false; if (S.page === 'a_nap') render() }) }
      var HB = ST.impHist || [], srcName = function (ma) { var s = (D.src || []).filter(function (x) { return x.ma === ma })[0]; return s ? s.ten : (ma || '') };
      /* 02/01 (anh Hải): lịch sử nạp kèm luôn báo cáo của chính lô đó: còn trong kho bao nhiêu, đã giao, đã làm, ra hẹn bao nhiêu */
      var LN = {}, LT = { con: 0, giao: 0, lam: 0, dy: 0 }; if (HB.length) { HB.forEach(function (b) { LN[b.ma_lo] = { con: 0, k: {}, giao: 0, lam: 0, dy: 0 } }); for (var mk in D.cus) { var l0 = LN[D.cus[mk].ma_lo_nap]; if (l0) l0.con++ } bcBo(viec('')).forEach(function (v) { if (v.loai !== 'data') return; var l = LN[(D.cus[v.t.ma_khach] || {}).ma_lo_nap]; if (!l) return; var o = l.k[v.t.ma_khach] = l.k[v.t.ma_khach] || [0, 0]; if (v.lam) o[0] = 1; if (v.dy) o[1] = 1 }); for (var ml in LN) { var l1 = LN[ml]; for (var kk in l1.k) { l1.giao++; l1.lam += l1.k[kk][0]; l1.dy += l1.k[kk][1] } for (var c0 in LT) LT[c0] += l1[c0] } }
      var loN = function (ma, c, n) { return n ? '<button type="button" class="ksn" data-lox="' + esc(ma + '|' + c) + '">' + so(n) + '</button>' : '<span class="meta">0</span>' };
      h += '<div class="card napbc"><div class="row2"><h2 style="margin:0">Báo cáo nạp Data TCQG</h2>' + (HB.length ? '<span class="meta">' + so(HB.length) + ' lô · ' + so(LT.con) + ' khách trong kho · đã giao ' + so(LT.giao) + ' (' + bcPct(LT.giao, LT.con) + ') · đã làm ' + so(LT.lam) + ' · hẹn / tiêm ' + so(LT.dy) + '</span>' : '') + '</div><div class="tw"><table class="rt rtb" style="--c:4"><thead><tr><th>Lô</th><th>Nguồn, file</th><th class="num">Thêm mới</th><th class="num">Chưa giao</th><th class="num">Đã giao</th><th class="num">Đã làm</th><th class="num">Hẹn / tiêm</th><th></th></tr></thead><tbody>' + HB.map(function (b) { var l = LN[b.ma_lo], cg = l.con - l.giao; return '<tr><td class="rh"><b>' + esc(b.ma_lo) + '</b><small>' + dstr(loc(b.thoi_gian)) + ' · ' + esc(nm(b.nguoi_nap)) + '</small></td><td class="rh napf">' + esc(srcName(b.ma_nguon)) + '<small>' + esc(b.ten_file || '') + '</small><small class="napl">' + so(b.so_dong) + ' dòng' + (b.trung_bo_qua ? ' · trùng ' + so(b.trung_bo_qua) : '') + (b.so_loi ? ' · <b class="bcl-g">lỗi ' + so(b.so_loi) + '</b>' : '') + '</small></td><td class="num" data-label="Thêm mới">' + so(b.them_moi) + '</td><td class="num" data-label="Chưa giao">' + (cg > 0 ? '<button type="button" class="ksn" data-klo="' + esc(b.ma_lo) + '" data-klf="kho">' + so(cg) + '</button>' : '<span class="meta">0</span>') + '</td><td class="num" data-label="Đã giao">' + loN(b.ma_lo, 'tat', l.giao) + (l.giao ? ' <i class="bqs">' + bcPct(l.giao, l.con) + '</i>' : '') + '</td><td class="num" data-label="Đã làm">' + loN(b.ma_lo, 'lam', l.lam) + (l.lam ? ' <i class="bqs">' + bcPct(l.lam, l.giao) + '</i>' : '') + '</td><td class="num" data-label="Hẹn / tiêm">' + loN(b.ma_lo, 'dy', l.dy) + '</td><td>' + (b.them_moi ? '<button class="btn b3" data-klo="' + esc(b.ma_lo) + '" style="min-height:36px;font-size:13px;white-space:nowrap">Xem khách</button>' : '') + '</td></tr>' }).join('') + (HB.length ? '' : '<tr><td colspan="8" class="empty">' + (ST.impHistLoading ? 'Đang tải…' : ST.impHistLoi ? 'Chưa tải được lịch sử nạp. Mở lại màn này để thử lại.' : 'Chưa có lần nạp nào theo cách mới.') + '</td></tr>') + '</tbody></table></div></div>';
    }
    return h
  }
  /* Gửi từng 500 dòng để máy chủ miễn phí không quá giờ. Đứt giữa chừng thì phần đã gửi vẫn đúng: bấm Nạp lại, mã đã có tự bỏ qua. */
  function napLon() {
    var R = ST.imp.filter(function (r) { return r.cat === 'ok' || r.cat === 'bs' }).map(function (r) { return { ma_tcqg: r.ma_tcqg, ho_ten: r.ho_ten, ngay_sinh: r.iso, gioi_tinh: r.gioi_tinh, xa_phuong: r.xa_phuong, dia_chi: r.dia_chi, lh: r.lh } }), tong = { them_moi: 0, bo_sung: 0, trung_bo_qua: 0, loi: [], ma_lo: null }, ng = ST.impNguon, ten = (ST.impSrc && ST.impSrc.name) || 'Nội dung dán', nghi = [], i = 0;
    function noi() { ST.napTien = 'Đang nạp ' + so(i) + '/' + so(R.length) + '…'; var b = $('#nok'); if (b) { b.disabled = true; b.textContent = ST.napTien } }
    function goi(req, lan) { var P = R.slice(i, i + 500); return rpc('u_asm_nap3', { p_rows: P, p_nguon: ng, p_ten_file: ten, p_lo: tong.ma_lo, p_req: req }).catch(function (e) { if (lan < 2 && !(e && /VALIDATION|FORBIDDEN|AUTH/.test(e.code || ''))) return new Promise(function (k) { setTimeout(k, 1500) }).then(function () { return goi(req, lan + 1) }); throw e }) }
    function buoc() { if (i >= R.length) return; noi(); return goi(rid(), 0).then(function (r) { tong.ma_lo = r.ma_lo; ['them_moi', 'bo_sung', 'trung_bo_qua'].forEach(function (k) { tong[k] += r[k] }); r.loi.forEach(function (l) { tong.loi.push(l) }); r.nghi.forEach(function (n) { nghi.push({ r: R[i + n.dong - 1], kh: n.kh, lo: r.ma_lo, ng: ng }) }); i += 500; return buoc() }) }
    buoc().then(function () { ST.imp = null; ST.impSrc = null; ST.impText = ''; toast('Đã nạp ' + so(tong.them_moi) + ' khách mới') }, function (e) { fail(e); return 1 }).then(function (dut) { ST.napTien = ''; ST.impRes = tong.ma_lo ? tong : null; ST.nghi = (ST.nghi || []).concat(nghi); ST.impHist = null; return load(true).then(function () { if (dut && ST.impSrc) ST.imp = buildImp() }) }).then(render, function (e) { fail(e); render() })
  }
  function download(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500) }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }

  /* ---------- Kết quả & xuất ---------- */
  function vxChuDe(v) { return v.loai === 'data' ? chuDeOf(v.t) : v.x.cd }
  function vxKq(v) { return v.loai !== 'data' ? v.x.kq : v.t.ma_ket_qua ? (cat(v.t.ma_ket_qua) || {}).ten || v.t.ma_ket_qua : '' }
  function bcTurns() {
    var st = ST.bcSt, V = st === 'THU_HOI' ? D.turns.filter(function (t) { return t.trang_thai === 'THU_HOI' && (!ST.bcShop || t.id_shop === ST.bcShop) }).map(function (t) { return vxData(t) }) : viec(ST.bcShop);
    return V.filter(function (v) { return (!ST.bcCd || vxChuDe(v) === ST.bcCd) && (!st || st === 'THU_HOI' || v.b === st) })
  }
  /* 20/12 (anh Hải: báo cáo mới liệt kê, cần tổng quan và biểu đồ). Mọi số lấy từ đúng các việc đang lọc; bấm vào số, cột, thanh nào là ra danh sách khách của phần đó. */
  var BC_SEG = [['chua', 'Chưa làm'], ['dang', 'Đang chăm'], ['hen', 'Có hẹn'], ['xong', 'Đã xong']], BC_NHOM = [['shop', 'Shop'], ['ng', 'Nhân viên'], ['loai', 'Loại data'], ['cd', 'Chủ đề']], BC = null;
  var BC_GOP = { 'Hẹn liên hệ lại': 'Hẹn gọi lại', 'Đồng ý tiêm (chưa chốt ngày)': 'Đồng ý, chưa chốt ngày', 'Đang tiêm nơi khác': 'Tiêm nơi khác', 'Không muốn tiêm': 'Từ chối', 'Khách từ chối': 'Từ chối', 'Sai số / không đúng người': 'Sai số', 'Sai số, không đúng người': 'Sai số', 'Không phản hồi sau 3 lần': 'Không liên lạc được sau 3 lần', 'Cần bác sĩ tư vấn thêm': 'Cần bác sĩ tư vấn' };
  function so(n) { return n.toLocaleString('vi-VN') }
  /* Gắn cho mỗi việc: trạng thái, đã làm hay chưa, kết quả GẦN NHẤT (không chỉ kết quả chốt) */
  function bcBo(V) {
    var ix = {}; D.tt.forEach(function (x) { if (!x.huy_luc && x.vong != null) ix[x.ma_luot] = x });
    V.forEach(function (v) {
      if (v.loai === 'data') { var l = ix[v.t.ma_luot], rr = l && (D.rr || []).filter(function (r) { return r.ma === l.ma_kq_goi })[0]; v.seg = v.b !== 'thu' ? v.b : l ? 'dang' : 'chua'; v.kq = rr ? rr.ten : (l && l.ma_kq_goi) || vxKq(v); v.dt = /^DA_TIEM/.test((l && l.ma_kq_goi) || '') }
      else { v.seg = v.b; v.kq = v.x.kqg || v.x.kq; v.dt = !!v.x.dt }
      v.lam = v.seg !== 'chua'; v.kq = BC_GOP[v.kq] || v.kq
    });
    return V
  }
  function bcTen(k, v) { return k === 'shop' ? shopName(v.shop) : k === 'ng' ? (v.ng ? nm(v.ng) : 'Cả Shop (chưa chia)') : k === 'loai' ? VX_LOAI[v.loai] : (cat(vxChuDe(v)) || {}).ten || (v.loai === 'kc' && v.x.cdTen) || 'Không gắn chủ đề' }
  function bcKhoa(k, v) { return k === 'shop' ? v.shop : k === 'ng' ? v.ng || 'SHOP:' + v.shop : k === 'loai' ? v.loai : vxChuDe(v) || '-' }
  /* Một thanh = toàn bộ việc của nhóm, chia theo trạng thái */
  function bcThanh(V, lop) {
    var c = {}, n = V.length || 1; V.forEach(function (v) { c[v.seg] = (c[v.seg] || 0) + 1 });
    return '<span class="' + lop + '">' + BC_SEG.filter(function (s) { return c[s[0]] }).map(function (s) { var p = c[s[0]] / n * 100; return '<i class="sg-' + s[0] + '"' + (lop === 'bct' ? ' data-bcx="seg|' + s[0] + '"' : '') + ' style="flex:' + c[s[0]] + ' 1 0" title="' + s[1] + ': ' + so(c[s[0]]) + ' (' + bcPct(c[s[0]], n) + ')">' + (lop === 'bct' && p >= 9 ? bcPct(c[s[0]], n) : '') + '</i>' }).join('') + '</span>'
  }
  function bcPct(a, b) { if (!b || !a) return '0%'; var p = a / b * 100; return (p < 1 ? '<1' : p > 99 && p < 100 ? '>99' : Math.round(p)) + '%' }
  function pgBc() {
    if (window.CV && CV.la()) return CV.trang();   /* 27/12: công việc đã làm, gộp cả ba nguồn (cong-viec.js) */
    var T = bcBo(bcTurns()), SH = shops(), by = {}, kq = {}, N = { lam: 0, xong: 0, dy: 0, qh: 0, kq: 0, het: 0 }, seg = {};
    T.forEach(function (v) {
      var k = v.ng || 'SHOP:' + v.shop, r = by[k] = by[k] || { k: k, shop: v.shop, n: 0, chua: 0, dang: 0, hen: 0, xong: 0, dy: 0, lam: 0, qh: 0 }; r.n++; r[v.seg]++;
      if (v.x && v.x.tt === 'het') N.het++; if (v.xong) N.xong++; if (v.dy) { r.dy++; N.dy++ } if (v.lam) { r.lam++; N.lam++ } if (v.tre > 0) { r.qh++; N.qh++ }
      seg[v.seg] = (seg[v.seg] || 0) + 1; if (v.lam && v.kq) { kq[v.kq] = (kq[v.kq] || 0) + 1; N.kq++ }
    });
    var h = head('Báo cáo', 'Khách mỗi người đang giữ đã chăm tới đâu. Lọc theo Shop, trạng thái, chủ đề rồi xuất file.', '') + (window.CV ? CV.tab() : '');
    h += '<div class="tbar2 bctb">' + sel('bshop', [['', 'Tất cả Shop']].concat(SH.map(function (s) { return [s.id_shop, s.ten_shop] })), ST.bcShop) + sel('bst', [['', 'Mọi trạng thái']].concat(BC_SEG, [['THU_HOI', 'Đã thu hồi']]), ST.bcSt) + sel('bcd', [['', 'Mọi chủ đề']].concat(topicsAll().map(function (c) { return [c.ma_dm, c.ten] })), ST.bcCd) +
      '<details class="xp"><summary class="btn b1">' + ic('download') + 'Xuất file</summary><div class="xpm"><button class="btn b3" id="xl">Theo từng lượt (' + T.length + ')</button><button class="btn b3" id="xn">Theo nhân viên</button></div></details></div>';
    if (vxThieu()) h += '<div class="note">Số dưới đây chưa phải toàn bộ: ' + vxThieu() + '.</div>';
    BC = { T: T };
    if (!T.length) return h + '<div class="card empty">Không có lượt nào trong phạm vi lọc.</div>';
    /* Toàn cảnh + so sánh theo nhóm */
    var nh = ST.bcNhom || 'shop', G = {}; T.forEach(function (v) { var k = bcKhoa(nh, v); (G[k] = G[k] || []).push(v) }); var gs = Object.keys(G).sort(function (a, b) { return G[b].length - G[a].length }), hien = ST.bcHet ? gs : gs.slice(0, 5);
    var A = '<div class="card"><div class="row2"><h2 style="margin:0">Tiến độ chung</h2><span class="meta">Đã làm <button type="button" class="ksn nsi" data-bcx="lam">' + so(N.lam) + '</button> / <button type="button" class="ksn nsi" data-bcx="tat">' + so(T.length) + '</button> khách được giao</span></div>' + bcThanh(T, 'bct') + '<div class="lg bcl">' + BC_SEG.map(function (s) { return '<button type="button" data-bcx="seg|' + s[0] + '"><i class="sg-' + s[0] + '"></i>' + s[1] + ' <b>' + so(seg[s[0]] || 0) + '</b></button>' }).join('') + '<button type="button" data-bcx="dy">Hẹn / tiêm <b>' + so(N.dy) + '</b></button>' + (N.qh ? '<button type="button" class="tre" data-bcx="qh">Quá hạn gọi <b>' + so(N.qh) + '</b></button>' : '') + (N.het ? '<button type="button" data-bcx="het">Cọc hết hạn chưa chốt <b>' + so(N.het) + '</b></button>' : '') + '</div>' +
      '<div class="row2 bch"><h3>So sánh theo</h3><div class="chips">' + BC_NHOM.map(function (x) { return '<button type="button" class="chip' + (nh === x[0] ? ' on' : '') + '" data-bcnh="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div></div><div class="bcg"><div class="bcr bcr0"><span></span><span></span><span>Đã làm</span></div>' +
      hien.map(function (k) { var V = G[k], l = V.filter(function (v) { return v.lam }).length; return '<button type="button" class="bcr" data-bcx="' + esc(nh + '|' + k) + '"><span class="bcn"><b>' + esc(bcTen(nh, V[0])) + '</b><small>' + so(V.length) + ' khách</small></span>' + bcThanh(V, 'bcs1') + '<b>' + bcPct(l, V.length) + '</b></button>' }).join('') + '</div>' + (gs.length > 5 ? '<button type="button" class="btn b3" id="bchet" style="width:100%;margin-top:8px">' + (ST.bcHet ? 'Thu gọn' : 'Xem tất cả ' + gs.length) + '</button>' : '') + '</div>';
    /* Kết quả gần nhất */
    var ks = Object.keys(kq).sort(function (a, b) { return kq[b] - kq[a] }), mx = ks.length ? kq[ks[0]] : 1, cho = T.length - N.lam, mk = window.CV && window.CVN ? CV.nhomTen() : function () { return 'lam' };
    var K = '<div class="card"><div class="row2"><h2 style="margin:0">Kết quả gần nhất</h2><span class="meta">' + so(N.kq) + ' khách đã có kết quả</span></div>' + (ks.length ? '<div class="kqs">' + ks.map(function (k) { return '<button type="button" class="kqr" data-bcx="' + esc('kq|' + k) + '"><span class="kqn">' + esc(k) + '</span><span class="kqb"><i style="width:' + (kq[k] / mx * 100).toFixed(1) + '%;background:var(' + VXBD.MAUS[mk(k)][0] + ')"></i></span><b>' + so(kq[k]) + '</b></button>' }).join('') + '</div>' : '<div class="meta" style="margin-top:8px">Chưa có khách nào được ghi kết quả trong phạm vi lọc.</div>') + (cho ? '<div class="meta" style="margin-top:10px">Còn ' + so(cho) + ' khách chưa làm lần nào.</div>' : '') + '</div>';
    h += '<div class="t2 bc2">' + A + K + '</div>'; var NS = nsBang({ shop: ST.bcShop, cd: ST.bcCd });
    if (!ST.bcSt) NS.nguoi().forEach(function (k) { if (!by[k]) by[k] = { k: k, shop: (D.acc[k] || {}).id_shop, n: 0, chua: 0, dang: 0, hen: 0, xong: 0, dy: 0, lam: 0, qh: 0 } });
    function nb(r, c, n) { return n ? '<button type="button" class="ksn" data-bcx="' + esc('ng|' + r.k) + '" data-bcc="' + c + '">' + so(n) + '</button>' : '0' }
    function tl(a, b, n) { return '<b>' + n + '</b>' + (b ? ' <i class="bqs">' + bcPct(a, b) + '</i>' : '') }
    h += '<div class="card bqn bcn2" style="padding:6px 8px"><h2 style="padding:10px 10px 0">Theo người nhận</h2><div class="tw"><table class="rt rtb" style="--c:4"><thead><tr class="bqg"><th colspan="6"></th><th colspan="3"><span>Trong số đã làm</span></th><th colspan="3"></th></tr><tr><th>Người nhận</th><th class="num nsc">Hôm nay</th><th class="num nsc">Hôm qua</th><th class="num">Được giao</th><th class="num">Chưa làm</th><th class="num">Đã làm</th><th class="num">Đang chăm</th><th class="num">Có hẹn</th><th class="num">Đã xong</th><th class="num">Hẹn&nbsp;/ tiêm</th><th class="num">Quá hạn</th><th></th></tr></thead><tbody>' + Object.keys(by).map(function (k) { return by[k] }).sort(function (a, b) { return b.n - a.n }).map(function (r) {
      return '<tr><td class="rh"><b>' + esc(r.k.indexOf('SHOP:') === 0 ? 'Cả Shop (chưa chia)' : nm(r.k)) + '</b><small>' + esc(shopName(r.shop)) + '</small></td><td class="num nsc" data-label="Hôm nay">' + (r.k.indexOf('SHOP:') ? NS.o(0, null, r.k) : '–') + '</td><td class="num nsc" data-label="Hôm qua">' + (r.k.indexOf('SHOP:') ? NS.o(1, null, r.k) : '–') + '</td><td class="num bqd" data-label="Được giao">' + nb(r, 'tat', r.n) + '</td><td class="num" data-label="Chưa làm">' + nb(r, 'chua', r.chua) + '</td><td class="num bqd" data-label="Đã làm">' + tl(r.lam, r.n, nb(r, 'lam', r.lam)) + '</td><td class="num bqt3" data-label="Đang chăm">' + nb(r, 'dang', r.dang) + '</td><td class="num bqt3" data-label="Có hẹn">' + nb(r, 'hen', r.hen) + '</td><td class="num bqt3" data-label="Đã xong">' + tl(r.xong, r.n, nb(r, 'xong', r.xong)) + '</td><td class="num bqc" data-label="Hẹn/tiêm">' + nb(r, 'tot', r.dy) + '</td><td class="num bqc" data-label="Quá hạn">' + (r.qh ? '<span class="tag t-late">' + nb(r, 'tre', r.qh) + '</span>' : '0') + '</td><td class="ra" data-label=""><button class="btn b3" data-bcd="' + esc(r.k) + '" style="min-height:36px;font-size:13px">Chi tiết</button></td></tr>' }).join('') + '</tbody></table></div><div class="meta" style="padding:8px 10px"><b>Được giao</b> = Chưa làm + Đã làm. <b>Đã làm</b> (đã chăm ít nhất một lần) = Đang chăm + Có hẹn + Đã xong. <b>Hôm nay, Hôm qua</b>: số khách đã ghi kết quả trong ngày, tính cho người ghi; bấm số để xem.' + (ST.bcSt ? ' Hai cột này không lọc theo trạng thái.' : '') + '</div></div>';
    return h
  }
  /* Bấm vào số, thanh trên Báo cáo: mở cả phạm vi đang lọc, chọn sẵn đúng phần vừa bấm (cot: cột trong bảng Theo người nhận) */
  function bcXem(x, cot) {
    if (!BC) return; var p = x.split('|'), k = p[0], g = p.slice(1).join('|'), V = BC.T, ch0 = {}, g0 = '', ten = '', thu = ST.bcSt === 'THU_HOI', TG = { lam: 'Đã làm', dy: 'Hẹn / tiêm', qh: 'Quá hạn gọi', het: 'Cọc hết hạn chưa chốt' };
    if (k === 'kq' || k === 'cd' || k === 'ng') { V = V.filter(function (v) { return k === 'kq' ? v.lam && v.kq === g : String(bcKhoa(k, v)) === g }); ten = k === 'kq' ? g : V[0] ? bcTen(k, V[0]) : '' }
    else if (k === 'shop' || k === 'loai') ch0[k] = g; else if (k === 'seg' && thu) { V = V.filter(function (v) { return v.seg === g }); ten = 'Đã thu hồi' } else if (k === 'seg') ch0.tt = g; else if (TG[k]) g0 = k;
    if (cot) { cot = { tre: 'qh', tot: 'dy' }[cot] || cot; if (TG[cot]) g0 = cot; else if (cot !== 'tat') ch0.tt = cot }
    function lc(v) { return +(v.loai === 'data' ? v.t.d_giao : v.x.d_giao) || 0 }
    vxList(function (ch, n, gr) { return [ten, [TG[gr], ch.tt != null ? BC_SEG.filter(function (s) { return s[0] === ch.tt })[0][1] : ''].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || 'Được giao' },
      function (ch, n) { return [ch.shop ? shopName(ch.shop) : ST.bcShop ? shopName(ST.bcShop) : k === 'ng' && V[0] ? shopName(V[0].shop) : 'Toàn khu vực', ch.ng ? nm(ch.ng) : BC.tk ? nm(BC.tk) : ''].filter(Boolean).map(esc).join(' · ') + ' · ' + so(n) + ' khách' + (ST.bcSt || ST.bcCd ? ' theo bộ lọc đang chọn' : '') },
      V.slice().sort(function (a, b) { return lc(b) - lc(a) }), true, ch0, g0, k === 'kq' || thu ? null : function (ch) { return window.NSNHIP && NSNHIP({ shop: ch.shop != null ? ch.shop : ST.bcShop || null, tk: ch.ng != null ? ch.ng || null : k === 'ng' ? g : BC.tk || null, loai: ch.loai || BC.loai || '', cd: k === 'cd' ? (g === '-' ? '' : g) : ST.bcCd || '', chung: ch.ng === '' }) })
  }
  function exportTurns() {
    var T = bcTurns(), head = ['ma_luot', 'ma_khach', 'ma_tcqg', 'ho_ten', 'shop', 'nguoi_nhan', 'chu_de', 'trang_thai', 'ket_qua', 'ngay_giao', 'han_lien_he', 'hoan_thanh_luc', 'loai_data'];
    function iso(d) { return d && !isNaN(d) ? d.toISOString() : '' }
    var rows = T.map(function (v) {
      if (v.loai === 'data') { var t = v.t, c = D.cus[t.ma_khach] || {}; return [t.ma_luot, t.ma_khach, c.ma_tcqg, c.ho_ten, shopName(t.id_shop), t.recipient_type === 'SHOP' ? 'Cả Shop' : nm(t.ma_tk_nhan), (cat(t.ma_chu_de) || {}).ten, VX_TT[v.b][1], (cat(t.ma_ket_qua) || {}).ten || '', t.thoi_gian_giao_ban_dau, t.han_lien_he, t.thoi_gian_hoan_thanh || '', VX_LOAI.data].map(csvCell).join(',') }
      var x = v.x; return [x.id, '', '', x.ten, shopName(x.shop), x.ng ? nm(x.ng) : 'Cả Shop', x.cdTen, VX_TT[x.tt][1], x.kq, iso(x.d_giao), x.hen ? String(x.hen).slice(0, 10) : '', v.xong ? iso(x.d_xong) : '', VX_LOAI[x.loai]].map(csvCell).join(',') });
    download('ket-qua-theo-luot-' + new Date().toISOString().slice(0, 10) + '.csv', head.join(',') + '\n' + rows.join('\n')); toast('Đã xuất ' + T.length + ' lượt')
  }
  function exportStaff() {
    var NS = nsBang({ shop: ST.bcShop, cd: ST.bcCd }), by = {}; bcBo(bcTurns()).forEach(function (v) { var k = v.ng || 'SHOP:' + v.shop, r = by[k] = by[k] || { nm: k.indexOf('SHOP:') === 0 ? 'Cả Shop (chưa chia)' : nm(k), shop: shopName(v.shop), n: 0, chua: 0, dang: 0, hen: 0, xong: 0, dy: 0, data: 0, coc: 0, kc: 0 }; r.n++; r[v.loai]++; r[v.seg]++; if (v.dy) r.dy++ });
    if (!ST.bcSt) NS.nguoi().forEach(function (k) { if (!by[k]) by[k] = { nm: nm(k), shop: shopName((D.acc[k] || {}).id_shop), n: 0, chua: 0, dang: 0, hen: 0, xong: 0, dy: 0, data: 0, coc: 0, kc: 0 } });
    download('ket-qua-theo-nhan-vien-' + new Date().toISOString().slice(0, 10) + '.csv', 'nguoi_nhan,shop,duoc_giao,chua_lam,da_lam,dang_cham,co_hen,da_xong,hen_tiem,data_tcqg,data_coc,khach_cu,xu_ly_hom_nay,xu_ly_hom_qua\n' + Object.keys(by).map(function (k) { var r = by[k]; return [r.nm, r.shop, r.n, r.chua, r.n - r.chua, r.dang, r.hen, r.xong, r.dy, r.data, r.coc, r.kc, NS.so(0, null, k), NS.so(1, null, k)].map(csvCell).join(',') }).join('\n')); toast('Đã xuất theo nhân viên')
  }

  /* ---------- Thư viện, Tài khoản ---------- */
  function pgAcc() { return head('Tài khoản của tôi', '', '') + '<div class="card"><div class="alert">' + (window.avaHtml ? avaHtml(ME.ma_tk, ME.ho_ten) : '<div class="ava">' + esc(ini(ME.ho_ten)) + '</div>') + '<div><b>' + esc(ME.ho_ten) + '</b><small>' + esc(ME.email) + ' · ASM</small></div></div>' + (window.avPick ? '<button class="btn b3" id="avpick" style="width:100%;margin-bottom:8px">Đổi hình đại diện</button>' : '') + '<button class="btn b3" id="cpw" style="width:100%;margin-bottom:8px">Đổi mật khẩu</button><button class="btn b3" id="out" style="width:100%">Đăng xuất</button><div class="vxc" id="vxc" role="button" tabindex="0" title="Chạm để sao chép phiên bản"><b>' + BRAND.app + '</b>' + BRAND.mota + '<br><em>' + BRAND.nghia + '</em><br>Biên soạn: ' + BRAND.tacgia + ' · ' + BRAND.kv + '<br>' + BRAND.vtext() + ' · bản dựng ' + BRAND.build() + '</div></div>' }
  X.u = { head: head, sel: sel, shops: shops, staffOf: staffOf, qlOf: qlOf, pct: pct, ST: ST, listModal: listModal, vxMo: vxMo, download: download, csvCell: csvCell, chieuK: chieuK, chieuGon: chieuGon, bcViec: function (s) { return bcBo(viec(s)) }, bcKhoa: bcKhoa, bcTen: bcTen, bcGop: BC_GOP, bcMo: function (T, x, cot, l) { ST.bcShop = l.shop || ''; ST.bcSt = ST.bcCd = ''; BC = { T: T, tk: l.tk || '', loai: l.loai || '' }; bcXem(x, cot) } };

  /* ---------- vẽ và gắn sự kiện ---------- */
  function render() {
    document.body.setAttribute('data-role', 'asm'); shell(); if (window.kcMenu) kcMenu(); var m = $('#main'), p = S.page; /* 16/12 (anh Hải: Điều phối không thấy nội dung): menu ASM vẽ thẳng vào #main, phải ẩn khung giữ sẵn (Trắc nghiệm, Cọc, Khách cũ) và hiện lại #main */ if (p !== 'a_kho' && ST.kLoai) { ST.kLoai = ''; khoBo() } if (p === 'a_pc' && !ST.oPc) { ST.oPc = true; if (!ST.f) ST.f = 'kho' } else if (p === 'a_kho' && ST.oPc) { ST.oPc = false; if (ST.f === 'kho') ST.f = '' } if (p !== 'a_pc') ST.pdMo = false; if (napKc()) { kcNap(); return } if (!/^(tn_|coc_|kc_)/.test(p) && window.kfOff) kfOff(); if (/^tn_/.test(p) && window.tnShow) { tnShow(m, p.slice(3)); return } if (/^coc_/.test(p) && window.cocShow) { cocShow(m, p.slice(4)); return } m.innerHTML = ({ a_tq: pgTq, a_kho: pgKho, a_pc: pgPc, a_nap: pgNap, a_bc: pgBc, acc: pgAcc, cds: window.CDS && CDS.trang }[p] || X.pages[p] || pgTq)(); stick(m);
    var x, on = function (sel, ev, fn) { var el = $(sel); if (el) el[ev] = function (e) { return fn.call(el, el, e) } };
    document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { S.page = b.dataset.go; render() } });
    on('#fshop', 'onchange', function (x) { ST.shop = x.value; render() });
    document.querySelectorAll('[data-shop]').forEach(function (r) { r.onclick = function () { ST.shop = ST.shop === r.dataset.shop ? '' : r.dataset.shop; render(); window.scrollTo(0, 0) } });
    document.querySelectorAll('[data-sort]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var k = b.dataset.sort; if ((ST.ssort || 'qh') === k) ST.sdir = -(ST.sdir || -1); else { ST.ssort = k; ST.sdir = k === 'ten' ? 1 : -1 } render() } });
    on('#sq', 'oninput', function (x) { ST.sq = x.value; var pos = x.selectionStart; render(); var n = $('#sq'); n.focus(); n.setSelectionRange(pos, pos) });
    on('#slate', 'onclick', function () { ST.late = !ST.late; render() });
    document.querySelectorAll('[data-late]').forEach(function (b) { b.onclick = function () { ST.late = true; render(); var t = $('.shtb'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }) } });
    on('#kq', 'oninput', function (x) { ST.q = x.value; ST.pg = 1; var pos = x.selectionStart; render(); var n = $('#kq'); n.focus(); n.setSelectionRange(pos, pos) });
    on('#fband', 'onchange', function (x) { ST.band = x.value; ST.pg = 1; render() });
    document.querySelectorAll('[data-age]').forEach(function (b) { b.onclick = function () { ST.band = ST.band === b.dataset.age ? '' : b.dataset.age; ST.pg = 1; render() } });
    var agp = $('#agp'); if (agp) agp.addEventListener('toggle', function () { if (!agp.hasAttribute('data-pc')) { ST.ageOpen = agp.open; return } if (ST.ageOpenPc === agp.open) return; ST.ageOpenPc = agp.open; var y = window.scrollY; render(); window.scrollTo(0, y) });
    ['#agfrom', '#agto'].forEach(function (id) { on(id, 'onchange', function (x) { var v = String(x.value || '').replace(/\D/g, ''); v = v === '' ? '' : String(Math.min(120, Number(v))); if (id === '#agfrom') ST.aFrom = v; else ST.aTo = v; ST.pg = 1; render(); var n = $(id === '#agfrom' ? '#agto' : '#agfrom'); if (n && id === '#agfrom' && !ST.aTo) n.focus() }) });
    document.querySelectorAll('[data-agm]').forEach(function (b) { b.onclick = function () { var v = b.dataset.agm.split(','), on = b.classList.contains('on'); ST.band = ''; ST.aFrom = on ? '' : v[0]; ST.aTo = on ? '' : v[1]; ST.pg = 1; render() } });
    on('#ageclr', 'onclick', function () { ST.band = ST.aFrom = ST.aTo = ''; ST.pg = 1; render() });
    on('#agechia', 'onclick', function () { S.page = 'a_pc'; ST.pcTab = 'chia'; ST.f = 'kho'; ST.pg = 1; render(); window.scrollTo(0, 0) });
    on('#kshop', 'onchange', function (x) { ST.kShop = x.value; ST.kNv = ''; ST.pg = 1; render() }); on('#knv', 'onchange', function (x) { ST.kNv = x.value; ST.pg = 1; render() });
    on('#kfrom', 'onchange', function (x) { ST.kFrom = x.value; ST.pg = 1; render() }); on('#kto', 'onchange', function (x) { ST.kTo = x.value; ST.pg = 1; render() });
    on('#kfa', 'ontoggle', function (x) { ST.kOpen = x.open });
    on('#sfrom', 'onchange', function (x) { ST.sFrom = x.value; ST.pg = 1; render() }); on('#sto', 'onchange', function (x) { ST.sTo = x.value; ST.pg = 1; render() });
    document.querySelectorAll('[data-ltf]').forEach(function (b) { b.onclick = function () { ST.ltF = b.dataset.ltf; render() } }); document.querySelectorAll('[data-ltz]').forEach(function (b) { b.onclick = function () { VXLT.mo('', VXLT.theoSo(b.dataset.ltz)) } });
    document.querySelectorAll('[data-pctab]').forEach(function (b) { b.onclick = function () { ST.pcTab = b.dataset.pctab; ST.pcTu = 0; ST.pg = 1; render() } });
    on('#hshop', 'onchange', function (x) { ST.hShop = x.value; ST.hNv = ''; ST.hPg = 1; render() }); on('#hnv', 'onchange', function (x) { ST.hNv = x.value; ST.hPg = 1; render() });
    on('#hcd', 'onchange', function (x) { ST.hCd = x.value; ST.hPg = 1; render() }); on('#hband', 'onchange', function (x) { ST.hBand = x.value; ST.hPg = 1; render() });
    on('#hfrom', 'onchange', function (x) { ST.hFrom = x.value; ST.hPg = 1; render() }); on('#hto', 'onchange', function (x) { ST.hTo = x.value; ST.hPg = 1; render() });
    on('#hclr', 'onclick', function () { ST.hShop = ST.hNv = ST.hCd = ST.hFrom = ST.hTo = ST.hBand = ''; ST.hPg = 1; render() });
    document.querySelectorAll('[data-hpg]').forEach(function (b) { b.onclick = function () { ST.hPg = Math.max(1, (ST.hPg || 1) + Number(b.dataset.hpg)); render() } });
    document.querySelectorAll('tr[data-run]').forEach(function (r) { r.onclick = function (e) { if (e.target.closest('input,button,label,a')) return; var k = r.dataset.run, y = window.scrollY; ST.hOpen[k] ? delete ST.hOpen[k] : ST.hOpen[k] = 1; render(); window.scrollTo(0, y) } });
    document.querySelectorAll('[data-rl]').forEach(function (b) { b.onclick = function () { var p = b.dataset.rl.split('|'), ma = p[0], k = p.slice(1).join('|'), T = pcTurns().filter(function (t) { return t.ma_lan_pc === ma && (k.indexOf('SHOP:') === 0 ? t.recipient_type === 'SHOP' && 'SHOP:' + t.id_shop === k : t.recipient_type === 'EMPLOYEE' && t.ma_tk_nhan === k) }); turnList(recvName(k) + ' · ' + ma, function (ch, n) { return esc(shopName(T[0] ? T[0].id_shop : '')) + ' · ' + n + ' khách' }, T) } });
    on('#bcd', 'onchange', function (x) { ST.bcCd = x.value; render() });
    document.querySelectorAll('[data-bcx]').forEach(function (b) { b.onclick = function () { bcXem(b.dataset.bcx, b.dataset.bcc) } });
    document.querySelectorAll('[data-bcnh]').forEach(function (b) { b.onclick = function () { var y = window.scrollY; ST.bcNhom = b.dataset.bcnh; ST.bcHet = false; render(); window.scrollTo(0, y) } });
    on('#bchet', 'onclick', function () { var y = window.scrollY; ST.bcHet = !ST.bcHet; render(); window.scrollTo(0, y) });
    document.querySelectorAll('[data-bcd]').forEach(function (b) { b.onclick = function () { var k = b.dataset.bcd, T = bcTurns().filter(function (v) { return (v.ng || 'SHOP:' + v.shop) === k }); vxList(recvName(k), function (ch, n) { return esc(shopName(T[0] ? T[0].shop : '')) + ' · ' + n + ' lượt theo bộ lọc Báo cáo đang chọn' }, T) } });
    var boLoc = function () { ST.q = ST.band = ST.aFrom = ST.aTo = ST.f = ST.kShop = ST.kNv = ST.kFrom = ST.kTo = ST.sFrom = ST.sTo = ST.kXa = ST.kNguon = ST.kLo = ST.kSo = ''; if (S.page === 'a_pc') ST.f = 'kho'; ST.pg = 1; render() }; on('#kclr', 'onclick', boLoc); on('#kclr2', 'onclick', boLoc);
    document.querySelectorAll('[data-selpage]').forEach(function (b) { b.onclick = function () { var all = khoRows(), rs = all.slice((ST.pg - 1) * PAGEN(), ST.pg * PAGEN()), every = rs.every(function (r) { return ST.sel[r.c.ma_khach] }); rs.forEach(function (r) { every ? delete ST.sel[r.c.ma_khach] : ST.sel[r.c.ma_khach] = 1 }); render() } });
    document.querySelectorAll('.chip[data-f]').forEach(function (b) { b.onclick = function () { ST.f = b.dataset.f; ST.pg = 1; render() } });
    document.querySelectorAll('[data-pg]').forEach(function (b) { b.onclick = function () { ST.pg = Math.max(1, ST.pg + Number(b.dataset.pg)); render() } });
    document.querySelectorAll('input[data-k]').forEach(function (b) { b.onchange = function () { b.checked ? ST.sel[b.dataset.k] = 1 : delete ST.sel[b.dataset.k]; render() } });
    on('#selpg', 'onchange', function (x) { var all = khoRows(), rows = all.slice((ST.pg - 1) * PAGEN(), ST.pg * PAGEN()); rows.forEach(function (r) { x.checked ? ST.sel[r.c.ma_khach] = 1 : delete ST.sel[r.c.ma_khach] }); render() });
    on('#seltop', 'onclick', function () { khoRows().forEach(function (r) { ST.sel[r.c.ma_khach] = 1 }); render() });
    on('#selclr', 'onclick', function () { ST.sel = {}; render() }); on('#asg', 'onclick', assignModal);
    function xoaKho(A) { XOAK(A.map(function (k) { return xoaP(k) }), function () { A.forEach(function (k) { delete ST.sel[k] }) }) }
    on('#xkn', 'onclick', function () { xoaKho(Object.keys(ST.sel)) }); document.querySelectorAll('[data-xk]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); xoaKho([b.dataset.xk]) } });
    document.querySelectorAll('input[data-ql]').forEach(function (b) { b.onchange = function () { b.disabled = true; rpc('u_asm_set_ql_chia', { p_ma_lan_pc: b.dataset.ql, p_value: b.checked }).then(function () { toast(b.checked ? 'Đã cho phép Quản lý chia lần giao ' + b.dataset.ql : 'Đã tắt quyền chia'); return load(true) }).then(render, function (e) { fail(e); load(true).then(render) }) } });
    document.querySelectorAll('[data-rev]').forEach(function (b) { b.onclick = function () { revoke(b.dataset.rev) } });
    on('#tpl', 'onclick', function () { download('mau-nap-khach.csv', TPL) });
    on('#nfile', 'onchange', function (x) { var f = x.files[0]; if (!f) return; if (ST.napL === 'D') [].slice.call(x.files).forEach(function (g) { readFile(g) }); else readFile(f); x.value = '' }); if (ST.napL === 'D' && window.CDS) CDS.napGan(rpc, rest);
    on('#tplk', 'onclick', function () { download('mau-khach-cu.csv', TPLK) }); document.querySelectorAll('[data-napl]').forEach(function (b) { b.onclick = function () { napChon(b.dataset.napl) } });
    on('#nltx', 'onclick', function () { listModal({ title: so(ST.impLt.ds.length) + ' số đã có ở nguồn khác', sub: 'So theo số điện thoại.', items: ST.impLt.ds, cols: ['Trẻ trong file', 'Số', 'Đã có ở', 'Người đang chăm'], row: function (x) { return ['<b>' + esc(x.r.ho_ten) + '</b>', esc(x.s), VXLT.NG[x.l], x.tk ? esc(nm(x.tk)) : '<span class="meta">Chưa ai</span>'] } }) });
    keoTha($('#ntha'), readFile); on('#vtok', 'onclick', vtGui); document.querySelectorAll('[data-vtnv]').forEach(function (s) { s.onchange = function () { ST.vtChon[s.dataset.vtnv] = s.value; var y = window.scrollY, m = s.dataset.vtnv; render(); var d = document.querySelector('[data-vtnv="' + m + '"]'); if (d) d.closest('details').open = true; window.scrollTo(0, y) } });
    on('#nchk', 'onclick', function () { ST.impText = $('#ntx').value; if (!ST.impText.trim()) { toast('Chưa dán nội dung.', 0, 1); return } var a0 = textAoa(ST.impText), h0 = findHeader(a0); if (vtNhan([{ n: '', aoa: a0 }], null)) return; if (daNhan((h0.cols || a0[h0.row] || []).map(cellStr), null, ST.impText)) return; setSrc(textAoa(ST.impText), '', 'Nội dung dán'); if (!ST.imp || !ST.imp.length) toast('Chưa thấy dòng dữ liệu dưới dòng tiêu đề.', 0, 1) });
    document.querySelectorAll('select[data-map]').forEach(function (s) { s.onchange = function () { var y = window.scrollY; if (s.value === '') delete ST.impSrc.map[s.dataset.map]; else ST.impSrc.map[s.dataset.map] = Number(s.value); ST.imp = buildImp(); render(); window.scrollTo(0, y) } });
    on('#nhdr', 'onchange', function (x) { var S0 = ST.impSrc, n = Math.max(1, Math.min(S0.aoa.length, Number(x.value) || 1)) - 1, y = window.scrollY; S0.hdr = n; S0.cols = (S0.aoa[n] || []).map(cellStr); S0.map = guessMap(S0.aoa[n] || []); ST.imp = buildImp(); render(); window.scrollTo(0, y) });
    on('#nbad', 'onclick', function () { ST.impBad = !ST.impBad; render() });
    document.querySelectorAll('[data-nf]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); ST.impF = b.dataset.nf; ST.impPg = 1; render(); var t = $('#nprev'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start' }) } });
    document.querySelectorAll('[data-npg]').forEach(function (b) { b.onclick = function () { ST.impPg = (ST.impPg || 1) + Number(b.dataset.npg); render(); var t = $('#nprev'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start' }) } });
    on('#npgsz', 'onchange', function (x) { ST.impPer = Number(x.value) || 20; ST.impPg = 1; render(); var t = $('#nprev'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start' }) });
    on('#ncsv', 'onclick', function () { var L = ST.impF ? ST.imp.filter(function (r) { return r.cat === ST.impF }) : ST.imp; download('kiem-tra-nap-' + (ST.impF || 'tat-ca') + '-' + new Date().toISOString().slice(0, 10) + '.csv', 'dong,ma_ho_so,ho_ten,ngay_sinh,gioi_tinh,xa_phuong,dia_chi,nguoi_lien_he,quan_he,sdt,ket_qua\n' + L.map(function (r) { return [r._dong, r.ma_tcqg, r.ho_ten, r.ngay_sinh, r.gioi_tinh, r.xa_phuong, r.dia_chi, r.ten_lien_he, r.quan_he, r.sdt, r.err || 'Hợp lệ'].map(csvCell).join(',') }).join('\n')); toast('Đã tải ' + L.length + ' dòng') });
    on('#nsrcadd', 'onclick', function () { ASMD2.quickAdd('source', function (ma) { ST.impNguon = ma }) });
    on('#pcsel-cd', 'onchange', function (x) { ST.pcCd = x.value });
    on('#nsrc', 'onchange', function (x) { ST.impNguon = x.value; render() }); on('#nsrcm', 'onclick', function () { ASMD2.sourceModal() });
    document.querySelectorAll('[data-lox]').forEach(function (b) { b.onclick = function () { var p = b.dataset.lox.split('|'); var M = {}; /* khách có hai chủ đề chỉ tính một lần, giữ việc đi xa nhất */ bcBo(viec('')).forEach(function (v) { var k = v.loai === 'data' && v.t.ma_khach, o = M[k]; if (!k || (D.cus[k] || {}).ma_lo_nap !== p[0]) return; if (!o || (v.dy ? 2 : v.lam ? 1 : 0) > (o.dy ? 2 : o.lam ? 1 : 0)) M[k] = v }); X.u.bcMo(Object.keys(M).map(function (k) { return M[k] }), 'tat', p[1], { loai: 'data' }) } });
    document.querySelectorAll('[data-klo]').forEach(function (b) { b.onclick = function () { ST.kLoai = ''; ST.kLo = b.dataset.klo; ST.f = b.dataset.klf || ''; ST.pg = 1; S.page = 'a_kho'; render() } });
    on('#klox', 'onclick', function () { ST.kLo = ''; ST.pg = 1; render() });
    on('#kso', 'onchange', function (x) { ST.kSo = x.value; ST.pg = 1; render() }); on('#kxa', 'onchange', function (x) { ST.kXa = x.value; ST.pg = 1; render() }); on('#knguon', 'onchange', function (x) { ST.kNguon = x.value; ST.pg = 1; render() });
    on('#pc-cd', 'onclick', function () { ASMD2.topicModal() });
    on('#nok', 'onclick', function (x) { if (D.lon) return napLon(); x.disabled = true; var rows = ST.imp.filter(function (r) { return !r.err }).map(function (r) { return { ma_tcqg: r.ma_tcqg, ho_ten: r.ho_ten, ngay_sinh: r.iso, gioi_tinh: r.gioi_tinh, ten_lh: r.ten_lien_he, quan_he: r.quan_he, sdt: r.sdt, xa_phuong: r.xa_phuong, dia_chi: r.dia_chi } });
      (D.src ? rpc('u_asm_import2', { p_rows: rows, p_nguon: ST.impNguon, p_ten_file: (ST.impSrc && ST.impSrc.name) || 'Nội dung dán', p_req: rid() }) : rpc('u_asm_import', { p_rows: rows, p_req: rid() })).then(function (r) { ST.impRes = r; ST.imp = null; ST.impSrc = null; ST.impText = ''; ST.impHist = null; toast('Đã nạp ' + r.them_moi + ' khách'); return load(true) }).then(render, function (e) { x.disabled = false; fail(e) }) });
    document.querySelectorAll('[data-ng]').forEach(function (b) { b.onclick = function () { var p = b.dataset.ng.split('|'), g = ST.nghi[+p[0]]; document.querySelectorAll('[data-ng]').forEach(function (z) { z.disabled = true });
      rpc('u_asm_nap3', { p_rows: [Object.assign({}, g.r, { gop: p[1] === 'gop' ? g.kh[0] : 'MOI' })], p_nguon: g.ng, p_ten_file: null, p_lo: g.lo, p_req: rid() }).then(function (r) { if (r.loi.length) throw { message: r.loi[0].loi }; ST.nghi.splice(ST.nghi.indexOf(g), 1); if (ST.impRes) { ST.impRes.them_moi += r.them_moi; ST.impRes.bo_sung += r.bo_sung } ST.impHist = null; toast(p[1] === 'gop' ? 'Đã ghép vào khách đang có' : 'Đã thêm khách mới'); return load(true) }).then(render, function (e) { fail(e); render() }) } });
    on('#bshop', 'onchange', function (x) { ST.bcShop = x.value; render() }); on('#bst', 'onchange', function (x) { ST.bcSt = x.value; render() });
    on('#xl', 'onclick', exportTurns); on('#xn', 'onclick', exportStaff); on('#out', 'onclick', function () { (window.avOut || logout)() }); on('#cpw', 'onclick', pwModal); on('#avpick', 'onclick', function () { window.avPick() });
    on('#lkbtn', 'onclick', function () { if (window.MSG) MSG.lookup() });
    on('#vxc', 'onclick', function () { copy(BRAND.app + ' ' + BRAND.vtext() + ' · bản dựng ' + BRAND.build()); toast('Đã sao chép phiên bản') });
    dbGan(on); pdGan(); X.binders.forEach(function (f) { f(on) });
    if (window.PGR) PGR.run();   /* bấm trong màn chỉ vẽ lại ở đây, phải chia trang lại kẻo bảng hiện hết mọi dòng */
  }
  /* đi từ nút Chia ở một dòng sang màn chia: nút Quay lại góc trái lùi đúng một bước về Chia Data */
  function lui(di) { if (S.page !== 'a_pc' || !ST.pcTu || ST.pcTab !== 'db') return ''; if (di) { var y = ST.pcTu - 1; ST.pcTab = 'chia'; ST.pcTu = 0; window.render(); window.scrollTo(0, y) } return 'Chọn từng khách' }
  return { render: render, X: X, lui: lui, napKc: napKc, napChon: napChon, napMo: function (l) { S.page = 'a_nap'; ST.napF = null; ST.napTuNhan = false; ST.napL = l || 'A'; if (l === 'K') window.KCLOC = { nap: 1 }; render() }, napTin: function () { return ST.napTuNhan }, mauKc: function () { download('mau-khach-cu.csv', TPLK) }, keoTha: keoTha,
    doc: { docSdt: docSdt, toISO: toISO, fixLong: fixLong, sheetXml: sheetXml, decodeText: decodeText } };
})();

;

/* ===== asm-lib.js ===== */
/* THƯ VIỆN – KHO TỪ EXCEL (Đợt 1, theo mô hình KH-01): chọn khu -> tải file mẫu / up file -> XEM TRƯỚC (chưa ghi) -> lưu lô CHỜ DUYỆT -> DUYỆT -> ĐANG DÙNG.
 * Lô: Bổ sung (thêm dòng) hoặc Thay thế (lô đang dùng cùng khu chuyển "Đã thay"). Sửa tại ô, xóa dòng, ngừng/kích hoạt lại/xóa lô, tải lô về Excel. Mọi ghi qua hàm RPC chỉ ASM gọi được.
 * Đọc Excel bằng SheetJS ngay trên trình duyệt (lib-parse.js); máy chủ kiểm lại toàn bộ khi lưu. Dữ liệu thử là dữ liệu giả/mẫu. */
var ASMLIB = (function () {
  var P = window.LIBP, LS = { sel: '', parsed: null, tenFile: '', cheDo: '', lots: null, loading: false, lot: null, lotRows: null, busy: false };
  var TRANG = { CHO_DUYET: ['t-late', 'Chờ duyệt'], DANG_DUNG: ['t-ok', 'Đang dùng'], DA_THAY: ['t-new', 'Đã thay'], NGUNG_DUNG: ['t-bad', 'Ngừng dùng'], THIEU: ['t-bad', 'Thiếu'] };
  var SAU = [['Mẫu tin quy trình', 'Các bước D, D+1, D+3, D+7 theo nhóm Lao/6in1. Làm ở đợt sau.'], ['Combo ưu đãi', 'Gói combo dạng bảng. Làm ở đợt sau.']];

  function xlsx(cb) { if (window.XLSX) return cb(); var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = cb; s.onerror = function () { toast('Không tải được bộ đọc Excel. Kiểm tra mạng rồi thử lại.', 0, 1) }; document.head.appendChild(s) }
  function tag(c, t) { return '<span class="tag ' + c + '">' + esc(t) + '</span>' }
  function cut(v, n) { var s = v == null ? '' : String(v); return s.length > n ? s.slice(0, n) + '…' : s }
  function fmt(v) { return typeof v === 'number' ? v.toLocaleString('vi-VN') : v }
  function dt(s) { var d = loc(s); return d ? dstr(d) : '' }
  function cfg() { return P.CONFIG[LS.sel] }
  function loadLots() { if (LS.loading) return; LS.loading = true; return rest('lib_lots?select=*&order=thoi_gian.desc&limit=300').then(function (a) { LS.lots = a; LS.loading = false; if (LS.lot) { var n = a.filter(function (x) { return x.ma_lo === LS.lot.ma_lo })[0]; LS.lot = n || null; if (!n) LS.lotRows = null } render() }, function (e) { LS.loading = false; LS.lots = LS.lots || []; fail(e) }) }
  function openLot(ma) { var l = (LS.lots || []).filter(function (x) { return x.ma_lo === ma })[0]; if (!l) return; LS.lot = l; LS.lotRows = null; render(); rest('lib_rows?select=*&ma_lo=eq.' + encodeURIComponent(ma) + '&order=stt.asc&limit=1000').then(function (a) { LS.lotRows = a; render() }, fail) }
  function reload(keepLot) { LS.loading = false; return loadLots().then(function () { if (keepLot && LS.lot) openLot(LS.lot.ma_lo) }) }

  /* ---------- giao diện ---------- */
  function page() {
    if (LS.lots === null) return '<div class="card empty">Đang tải kho…</div>';
    var h = '<div class="card"><h2>1. Chọn khu vực <span class="pill">Mọi file đều qua Xem trước → Lưu chờ duyệt → Duyệt. Chưa duyệt thì nhân viên chưa thấy gì.</span></h2><div class="form2" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">';
    h += P.ORDER.map(function (k) {
      var c = P.CONFIG[k], dung = 0, nlo = 0; LS.lots.forEach(function (l) { if (l.loai === k) { nlo++; if (l.trang_thai === 'DANG_DUNG') dung += l.so_dong - l.so_dong_thieu } });
      return '<button class="sw" data-lbtile="' + k + '" style="display:block;text-align:left;' + (LS.sel === k ? 'border-color:var(--teal);box-shadow:0 0 0 3px rgba(29,135,135,.15)' : '') + '"><b>' + esc(c.ten) + '</b><small style="margin-top:4px">' + esc(c.moTa.slice(0, 90)) + (c.moTa.length > 90 ? '…' : '') + '</small><div style="margin-top:8px">' + tag(dung ? 't-ok' : 't-new', dung + ' dòng đang dùng') + tag('t-new', nlo + ' lô') + '</div></button>'
    }).join('');
    h += SAU.map(function (s) { return '<div class="sw" style="display:block;opacity:.6;cursor:default"><b>' + esc(s[0]) + '</b><small style="margin-top:4px">' + esc(s[1]) + '</small><div style="margin-top:8px">' + tag('t-new', 'Chưa làm') + '</div></div>' }).join('');
    h += '</div></div>';
    if (LS.sel) h += uploadCard();
    if (LS.parsed) h += previewCard();
    h += lotsCard();
    if (LS.lot) h += lotCard();
    return h
  }
  function uploadCard() {
    var c = cfg(), mode = LS.cheDo || c.cheDo;
    return '<div class="card"><h2>2. Tải tài liệu · ' + esc(c.ten) + '</h2><div class="meta" style="margin-bottom:10px">' + esc(c.moTa) + '</div><div class="row" style="flex-wrap:wrap"><button class="btn b3" id="lb-tpl">' + ic('download') + 'Tải file mẫu (.xlsx)</button><label class="btn b2" style="cursor:pointer">' + ic('upload') + 'Chọn file Excel/CSV<input type="file" id="lb-file" accept=".xlsx,.xls,.csv" hidden></label><span class="meta">Chế độ:</span><select id="lb-mode"><option value="BO_SUNG"' + (mode === 'BO_SUNG' ? ' selected' : '') + '>Bổ sung</option><option value="THAY_THE"' + (mode === 'THAY_THE' ? ' selected' : '') + '>Thay thế</option></select></div>' +
      '<div class="meta" style="margin-top:8px">Anh có thể up thẳng file gốc (hệ thống tự tìm dòng tiêu đề). <b>Bổ sung</b>: thêm dòng mới, giữ nguyên dòng đang dùng. <b>Thay thế</b>: khi Duyệt, lô đang dùng cùng khu chuyển sang "Đã thay" (vẫn lưu, không xóa). Biến trong tin tự đổi về dạng <code>{{TEN_BIEN}}</code>.</div></div>'
  }
  function previewCard() {
    var p = LS.parsed, c = cfg(); if (p.loi) return '<div class="card"><h2>3. Xem trước</h2><div class="err">' + esc(p.loi) + '</div><div class="acts"><button class="btn b3" id="lb-drop">Bỏ file này</button></div></div>';
    var warn = p.rows.filter(function (r) { return r._canh.length }).length;
    var h = '<div class="card"><h2>3. Xem trước và xác nhận <span class="pill">' + esc(LS.tenFile) + (p.sheet ? ' · sheet ' + esc(p.sheet) : '') + '</span></h2><div class="stats stats4"><div class="card st"><div class="l">Dòng đọc được</div><div class="v">' + p.tong + '</div></div><div class="card st"><div class="l">Hợp lệ</div><div class="v" style="color:var(--ok)">' + p.hopLe + '</div></div><div class="card st"><div class="l">Thiếu / sai</div><div class="v" style="color:' + (p.thieu ? 'var(--bad)' : 'inherit') + '">' + p.thieu + '</div></div><div class="card st"><div class="l">Có cảnh báo</div><div class="v" style="color:' + (warn ? 'var(--warn)' : 'inherit') + '">' + warn + '</div></div></div>';
    if (p.ky && p.ky.tu) h += '<div class="alert"><i>📅</i><div><b>Kỳ áp dụng đọc từ đầu file: ' + esc(p.ky.tu) + ' → ' + esc(p.ky.den) + '</b>' + (p.ky.ten ? '<small>' + esc(p.ky.ten) + '</small>' : '') + '</div></div>';
    h += '<div class="meta" style="margin:6px 0">Dòng tiêu đề tìm thấy ở dòng ' + p.dongTieuDe + '. Dòng thiếu thông tin vẫn được lưu nhưng KHÔNG đưa vào dùng khi Duyệt, sửa tại ô sau khi lưu.</div>';
    if (p.boQua.length) h += '<details class="alert a-warn" style="display:block"><summary><b>Hệ thống không đưa vào ' + p.boQua.length + ' dòng</b></summary><div class="meta" style="margin-top:6px">' + p.boQua.slice(0, 20).map(function (b) { return 'Dòng ' + b.dong + ': ' + esc(b.ly_do) }).join('<br>') + '</div></details>';
    h += '<div class="tw"><table><thead><tr><th>Dòng</th><th>Kết quả</th>' + c.cot.map(function (x) { return '<th>' + esc(x.nhan) + '</th>' }).join('') + '</tr></thead><tbody>' + p.rows.slice(0, 50).map(function (r) {
      return '<tr><td>' + r._dong + '</td><td>' + (r._thieu.length ? tag('t-bad', r._thieu.join('; ')) : r._canh.length ? tag('t-late', r._canh.join('; ')) : tag('t-ok', 'Hợp lệ')) + '</td>' + c.cot.map(function (x) { return '<td title="' + esc(r[x.k]) + '">' + esc(cut(fmt(r[x.k]), 60)) + '</td>' }).join('') + '</tr>'
    }).join('') + '</tbody></table></div>' + (p.rows.length > 50 ? '<div class="meta" style="padding:6px">Hiện 50 dòng đầu trong ' + p.rows.length + ' dòng.</div>' : '');
    h += '<div class="acts" style="margin-top:10px"><button class="btn b1" id="lb-save"' + (p.tong ? '' : ' disabled') + '>Lưu ' + p.tong + ' dòng vào lô chờ duyệt</button><button class="btn b3" id="lb-drop">Bỏ file này</button></div></div>';
    return h
  }
  function lotsCard() {
    return '<div class="card" style="padding:6px 8px"><div class="row2" style="padding:10px 10px 0"><h2 style="margin:0">Các lô đã tải</h2><button class="btn b3" id="lb-refresh" style="min-height:38px">Làm mới</button></div><div class="tw"><table><thead><tr><th>Mã lô</th><th>Khu</th><th>File</th><th>Chế độ</th><th>Dòng</th><th>Thiếu</th><th>Trạng thái</th><th>Tải lúc</th><th></th></tr></thead><tbody>' + LS.lots.map(function (l) {
      var st = TRANG[l.trang_thai] || ['t-new', l.trang_thai]; return '<tr' + (LS.lot && LS.lot.ma_lo === l.ma_lo ? ' style="background:var(--tint)"' : '') + '><td><b>' + esc(l.ma_lo) + '</b></td><td>' + esc((P.CONFIG[l.loai] || {}).ten || l.loai) + '</td><td>' + esc(cut(l.ten_file, 40)) + '</td><td>' + (l.che_do === 'THAY_THE' ? 'Thay thế' : 'Bổ sung') + '</td><td>' + l.so_dong + '</td><td>' + (l.so_dong_thieu ? tag('t-bad', l.so_dong_thieu) : '0') + '</td><td>' + tag(st[0], st[1]) + '</td><td>' + esc(dt(l.thoi_gian)) + '</td><td><button class="btn b3" data-lblot="' + esc(l.ma_lo) + '" style="min-height:36px;font-size:13px">Xem</button></td></tr>'
    }).join('') + (LS.lots.length ? '' : '<tr><td colspan="9" class="empty">Chưa có lô nào. Chọn một khu ở trên, tải file mẫu rồi up file.</td></tr>') + '</tbody></table></div></div>'
  }
  function lotCard() {
    var l = LS.lot, c = P.CONFIG[l.loai], st = TRANG[l.trang_thai] || ['t-new', l.trang_thai], canEdit = l.trang_thai === 'CHO_DUYET' || l.trang_thai === 'DANG_DUNG';
    var btn = function (k, t, cls) { return '<button class="btn ' + (cls || 'b3') + '" data-lbact="' + k + '" style="min-height:40px">' + t + '</button>' };
    var h = '<div class="card"><div class="row2"><div><h2 style="margin:0">Lô ' + esc(l.ma_lo) + ' · ' + esc(c.ten) + ' ' + tag(st[0], st[1]) + '</h2><div class="meta">' + esc(l.ten_file || '') + ' · ' + (l.che_do === 'THAY_THE' ? 'Thay thế' : 'Bổ sung') + ' · ' + l.so_dong + ' dòng, thiếu ' + l.so_dong_thieu + (l.thoi_gian_duyet ? ' · duyệt ' + esc(dt(l.thoi_gian_duyet)) : '') + (l.ky && l.ky.tu ? ' · kỳ ' + esc(l.ky.tu) + ' → ' + esc(l.ky.den) : '') + '</div></div><button class="btn b3" id="lb-close" style="min-height:38px">Quay lại</button></div>';
    h += '<div class="acts" style="margin:10px 0;flex-wrap:wrap">' + (l.trang_thai === 'CHO_DUYET' ? btn('approve', 'Duyệt', 'b1') : '') + (canEdit ? btn('stop', 'Ngừng dùng') : '') + (l.trang_thai === 'NGUNG_DUNG' ? btn('react', 'Kích hoạt lại') + btn('del', 'Xóa lô') : '') + btn('xl', ic('download') + 'Tải về Excel (.xlsx)') + '</div>';
    if (l.trang_thai === 'CHO_DUYET') h += '<div class="ro">Lô chờ duyệt: nhân viên chưa thấy. ' + (l.che_do === 'THAY_THE' ? 'Khi Duyệt, các lô đang dùng cùng khu sẽ chuyển "Đã thay".' : 'Khi Duyệt, các dòng hợp lệ được thêm vào dùng, dòng đang dùng giữ nguyên.') + '</div>';
    if (canEdit) h += '<div class="meta" style="margin-bottom:6px">Bấm vào một ô để sửa (Enter = lưu, Esc = hủy). ✕ = xóa dòng.</div>';
    if (LS.lotRows === null) return h + '<div class="empty">Đang tải dòng…</div></div>';
    h += '<div class="tw" style="max-height:480px;overflow:auto"><table><thead><tr><th>#</th><th>Trạng thái</th>' + c.cot.map(function (x) { return '<th>' + esc(x.nhan) + '</th>' }).join('') + '<th>Cảnh báo</th>' + (canEdit ? '<th></th>' : '') + '</tr></thead><tbody>' + LS.lotRows.slice(0, 300).map(function (r) {
      var s = TRANG[r.trang_thai] || ['t-new', r.trang_thai];
      return '<tr' + (r.trang_thai === 'THIEU' ? ' style="background:var(--bad-bg)"' : '') + '><td>' + r.stt + '</td><td>' + tag(s[0], s[1]) + '</td>' + c.cot.map(function (x) { var v = r.data[x.k]; return '<td' + (canEdit ? ' class="sua" data-id="' + r.id + '" data-col="' + x.k + '" style="cursor:text"' : '') + ' title="' + esc(v) + '">' + esc(cut(fmt(v), 70)) + '</td>' }).join('') + '<td class="meta">' + esc(r.canh_bao || '') + '</td>' + (canEdit ? '<td><button class="btn b3" data-lbdel="' + r.id + '" style="min-height:32px;padding:0 10px" aria-label="Xóa dòng">✕</button></td>' : '') + '</tr>'
    }).join('') + '</tbody></table></div>' + (LS.lotRows.length > 300 ? '<div class="meta" style="padding:6px">Hiện 300 dòng đầu trong ' + LS.lotRows.length + ' dòng (tải Excel để xem đủ).</div>' : '') + '</div>';
    return h
  }

  /* ---------- hành động ---------- */
  function handle(name, buf) {
    xlsx(function () {
      try { var wb = XLSX.read(buf, { type: 'array', cellDates: true, codepage: 65001 }); LS.parsed = P.fromWorkbook(XLSX, wb, LS.sel); LS.tenFile = name; render() } catch (e) { toast('Không đọc được file: ' + e.message, 0, 1) }
    })
  }
  function template() { xlsx(function () { var t = P.templateAoa(LS.sel), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.du_lieu), 'DU_LIEU'); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.huong_dan), 'HUONG_DAN'); XLSX.writeFile(wb, 'FILE_MAU_' + LS.sel + '.xlsx') }) }
  function save() {
    var p = LS.parsed; if (!p || !p.rows || LS.busy) return; LS.busy = true; var b = document.getElementById('lb-save'); if (b) b.disabled = true;
    var rows = p.rows.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = r[k] }); return o });
    rpc('u_lib_save_lot', { p_loai: LS.sel, p_ten_file: LS.tenFile, p_che_do: LS.cheDo || cfg().cheDo, p_ky: p.ky, p_rows: rows, p_req: rid() }).then(function (r) { LS.busy = false; LS.parsed = null; toast('Đã lưu lô ' + r.ma_lo + ': ' + r.tong + ' dòng, thiếu ' + r.thieu + '. Đang chờ duyệt.'); return loadLots().then(function () { openLot(r.ma_lo) }) }, function (e) { LS.busy = false; if (b) b.disabled = false; fail(e) })
  }
  function act(k) {
    var l = LS.lot; if (!l) return; var done = function (msg, closeLot) { return function () { toast(msg); if (closeLot) { LS.lot = null; LS.lotRows = null } return reload(!closeLot) } };
    if (k === 'xl') return exportLot();
    if (k === 'approve') { hoi('Duyệt lô ' + l.ma_lo + '?' + (l.che_do === 'THAY_THE' ? '\nCác lô đang dùng cùng khu sẽ chuyển sang "Đã thay".' : '') + '\nCác dòng hợp lệ sẽ hiện cho nhân viên.', { ok: 'Duyệt' }).then(function (y) { if (!y) return; rpc('u_lib_approve', { p_ma_lo: l.ma_lo, p_req: rid() }).then(function (r) { return done('Đã duyệt: ' + r.dung + ' dòng đưa vào sử dụng' + (r.thieu ? ', còn ' + r.thieu + ' dòng thiếu chờ sửa' : ''))() }, fail) }) }
    if (k === 'stop') { hoi('Ngừng dùng lô ' + l.ma_lo + '? Nhân viên sẽ không thấy các dòng này nữa (dữ liệu vẫn giữ).', { ok: 'Ngừng dùng', xau: 1 }).then(function (y) { if (!y) return; rpc('u_lib_stop', { p_ma_lo: l.ma_lo, p_req: rid() }).then(done('Đã ngừng dùng lô'), fail) }) }
    if (k === 'react') rpc('u_lib_reactivate', { p_ma_lo: l.ma_lo, p_req: rid() }).then(done('Đã đưa lô về chờ duyệt'), fail);
    if (k === 'del') { hoi('Xóa hẳn lô ' + l.ma_lo + ' và ' + l.so_dong + ' dòng? Không hoàn tác được (nhật ký vẫn giữ).', { ok: 'Xóa lô', xau: 1 }).then(function (y) { if (!y) return; rpc('u_lib_delete', { p_ma_lo: l.ma_lo, p_req: rid() }).then(done('Đã xóa lô', true), fail) }) }
  }
  function exportLot() {
    var l = LS.lot, c = P.CONFIG[l.loai]; xlsx(function () { var aoa = [c.cot.map(function (x) { return x.nhan })].concat((LS.lotRows || []).map(function (r) { return c.cot.map(function (x) { var v = r.data[x.k]; return v == null ? '' : v }) })); var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'DU_LIEU'); XLSX.writeFile(wb, l.ma_lo + '_' + l.loai + '.xlsx') })
  }
  function editCell(td) {
    if (td.querySelector('input,textarea')) return; var id = Number(td.dataset.id), col = td.dataset.col, r = LS.lotRows.filter(function (x) { return x.id === id })[0]; if (!r) return;
    var cur = r.data[col] == null ? '' : String(r.data[col]), long = cur.length > 50 || /\n/.test(cur), el = document.createElement(long ? 'textarea' : 'input'); el.value = cur; el.style.cssText = 'width:100%;min-width:' + (long ? 280 : 120) + 'px;min-height:' + (long ? 120 : 36) + 'px;border:1px solid var(--teal);border-radius:8px;padding:6px;background:var(--card);color:var(--ink)';
    td.innerHTML = ''; td.appendChild(el); el.focus(); var finished = false;
    function end(save) { if (finished) return; finished = true; if (!save || el.value === cur) { render(); return } rpc('u_lib_edit_row', { p_id: id, p_col: col, p_val: el.value, p_req: rid() }).then(function () { toast('Đã sửa ô'); return reload(true) }, function (e) { fail(e); render() }) }
    el.onkeydown = function (e) { if (e.key === 'Escape') end(false); else if (e.key === 'Enter' && !(long && e.shiftKey)) { e.preventDefault(); end(true) } }; el.onblur = function () { end(true) }
  }
  function bind(on) {
    xlsx(function () { }); if (LS.lots === null && !LS.loading) loadLots();
    [].slice.call(document.querySelectorAll('[data-lbtile]')).forEach(function (b) { b.onclick = function () { LS.sel = b.dataset.lbtile; LS.parsed = null; LS.cheDo = P.CONFIG[LS.sel].cheDo; render() } });
    on('#lb-tpl', 'onclick', template); on('#lb-mode', 'onchange', function (x) { LS.cheDo = x.value });
    on('#lb-file', 'onchange', function (x) { var f = x.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { handle(f.name, rd.result) }; rd.readAsArrayBuffer(f) });
    on('#lb-save', 'onclick', save); on('#lb-drop', 'onclick', function () { LS.parsed = null; render() }); on('#lb-refresh', 'onclick', function () { reload(true) }); on('#lb-close', 'onclick', function () { LS.lot = null; LS.lotRows = null; render() });
    [].slice.call(document.querySelectorAll('[data-lblot]')).forEach(function (b) { b.onclick = function () { openLot(b.dataset.lblot) } });
    [].slice.call(document.querySelectorAll('[data-lbact]')).forEach(function (b) { b.onclick = function () { act(b.dataset.lbact) } });
    [].slice.call(document.querySelectorAll('td.sua')).forEach(function (td) { td.onclick = function () { editCell(td) } });
    [].slice.call(document.querySelectorAll('[data-lbdel]')).forEach(function (b) { b.onclick = function () { hoi('Xóa hẳn dòng này khỏi lô?', { ok: 'Xóa dòng', xau: 1 }).then(function (y) { if (!y) return; rpc('u_lib_del_row', { p_id: Number(b.dataset.lbdel), p_req: rid() }).then(function () { toast('Đã xóa dòng'); return reload(true) }, fail) }) } })
  }
  return { page: page, bind: bind, handle: handle, state: LS, select: function (k) { LS.sel = k; LS.cheDo = P.CONFIG[k].cheDo; LS.parsed = null } }
})();

;

/* ===== scan-engine.js ===== */
/* QUÉT GIÁ & CTKM (Đợt 2): đối chiếu số tiền trong các mẫu tin với Bảng giá + CTKM đang hiệu lực, đề xuất thay tự động, báo CTKM chưa được nhắc.
 * Hàm thuần (không gọi mạng) để kiểm thử bằng file thật. Đầu vào: dòng thư viện {id, loai, trang_thai, data, canh_bao}. Đầu ra: danh sách mẫu kèm cảnh báo và bản đề xuất.
 * Nguyên tắc an toàn: chỉ đề xuất; thay thật do ASM bấm (máy chủ so lại nội dung cũ trước khi ghi). Cảnh báo không chắc chắn (nhiều giá, số lạ) chỉ cho "Sửa tay". */
(function (root) {
  var MSG_TYPES = ['MAU_TUOI', 'MAU_CHU_DE', 'MAU_SAU_TIEM', 'MAU_CHUNG'];
  var STOP = { ml: 1, inj: 1, vial: 1, ong: 1, hap: 1, phu: 1, viet: 1, nam: 1, vaccine: 1, vacxin: 1, dung: 1, dich: 1, tiem: 1, lieu: 1, hop: 1, chai: 1, bom: 1, pfs: 1, prefilled: 1, syringe: 1, ngua: 1, ung: 1, thu: 1, mui: 1, vac: 1, xin: 1 };
  var PROMO = ['giam', 'uu dai', 'ho tro', 'tang ', 'khuyen mai', 'combo', 'voucher', 'mien phi', 'qua tang', 'chuong trinh'];
  function fold(s) { var o = ''; s = String(s == null ? '' : s); for (var i = 0; i < s.length; i++) { var c = s.charAt(i), b = c.normalize('NFD').charAt(0).toLowerCase(); if (c === 'đ' || c === 'Đ') b = 'd'; o += b } return o }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') }
  function keysOf(name) {
    var toks = fold(name).split(/[^a-z0-9]+/).filter(Boolean), out = [];
    toks.forEach(function (t, i) {
      if (t.length < 4 || STOP[t] || /^\d+$/.test(t) || !/[a-z]/.test(t)) return; var nx = toks[i + 1];
      if (nx && /^\d{1,3}$/.test(nx) && toks[i + 2] !== 'ml') out.unshift(t + ' ' + nx); out.push(t)
    });
    return out.filter(function (k, i) { return out.indexOf(k) === i })
  }
  function phraseKey(lv) { var p = fold(lv).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^ngua /, ''); return p.length >= 3 && p.length <= 24 ? p : '' }
  function amountsOf(text) {
    var re = /\d{1,3}(?:[.,]\d{3})+(?:\s?(?:đ|₫|vnđ|vnd|đồng))?/gi, m, out = [];
    while ((m = re.exec(text))) {
      var pre = text.charAt(m.index - 1), nxt = text.charAt(m.index + m[0].length);
      if (/\d/.test(pre || '') || /\d/.test(nxt || '')) continue; var v = Number(m[0].replace(/[^\d]/g, '').replace(/^0+/, '') || 0); if (v < 1000) continue;
      out.push({ text: m[0], val: v, start: m.index, end: m.index + m[0].length, unit: /(đ|₫|vnđ|vnd|đồng)$/i.test(m[0]) })
    }
    return out
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function title(r) { var d = r.data || {}; return r.loai === 'MAU_CHUNG' ? ((d.ma_tin || '') + (d.ten_ngan ? ' – ' + d.ten_ngan : '')) : (d.ten_mau || d.chu_de || ('Dòng ' + r.stt)) }

  /* gom nguồn số liệu: bảng giá, CTKM, tập "số tiền hợp lệ" */
  function sources(rows, incPending, day) {
    var ok = function (r) { return r.trang_thai === 'DANG_DUNG' || (incPending && r.trang_thai === 'CHO_DUYET') };
    var vals = {}, idx = {}, progs = {}, nBG = 0, nCK = 0;
    function addVal(v, src, label) { if (!v || v < 1000) return; if (!vals[v] || (src === 'BG' && vals[v].src !== 'BG')) vals[v] = { src: src, label: label } }
    rows.forEach(function (r) {
      if (!ok(r)) return; var d = r.data || {};
      if (r.loai === 'BANG_GIA') {
        if (d.den_ngay && d.den_ngay < day) return; if (d.tu_ngay && d.tu_ngay > day) return; nBG++;
        var g = Number(d.gia); addVal(g, 'BG', d.ten_vaccine);
        keysOf(d.ten_vaccine).forEach(function (k) { (idx[k] = idx[k] || {})[g] = d.ten_vaccine })
      } else if (r.loai === 'CTKM') {
        if (d.den_ngay && d.den_ngay < day) return; if (d.tu_ngay && d.tu_ngay > day && d.phan_loai !== 'Ưu đãi chung') return; nCK++;
        var p = progs[d.nhom] || (progs[d.nhom] = { nhom: d.nhom, phan_loai: d.phan_loai, loai_vaccine: d.loai_vaccine, noi_dung_ct: d.noi_dung_ct, rows: [], vals: {}, keys: [], uudai: d.phan_loai === 'Ưu đãi chung' });
        p.rows.push(d); var lab = d.ten_sp + ' (' + d.nhom + ')';
        ['gia_niem_yet', 'gia_goc', 'gia_sau_km', 'gia_1_mui', 'phi_luu_tru', 'gia_thanh_toan'].forEach(function (k) { var v = Number(d[k]); if (v >= 1000) { addVal(v, 'CK', lab); if (k !== 'gia_niem_yet' && k !== 'gia_goc') p.vals[v] = 1 } });
        if (d.km_kieu !== 'PHAN_TRAM' && Number(d.khuyen_mai) >= 1000) { addVal(Number(d.khuyen_mai), 'CK', lab); p.vals[Number(d.khuyen_mai)] = 1 }
        amountsOf(d.noi_dung_ct || '').forEach(function (a) { addVal(a.val, 'CK', d.nhom + ': ' + String(d.noi_dung_ct).slice(0, 30)); p.vals[a.val] = 1 });
        keysOf(d.ten_sp).forEach(function (k) { if (p.keys.indexOf(k) < 0) p.keys.push(k) });
        var pk = phraseKey(d.loai_vaccine); if (pk && p.keys.indexOf(pk) < 0) { p.keys.push(pk); (p.phr = p.phr || []).push(pk) }
      }
    });
    return { vals: vals, idx: idx, progs: progs, nBG: nBG, nCK: nCK }
  }
  function occurrences(folded, keys) {
    var occ = []; keys.sort(function (a, b) { return b.length - a.length }).forEach(function (k) {
      var from = 0, i; while ((i = folded.indexOf(k, from)) >= 0) {
        var e = i + k.length, wb = !/[a-z0-9]/.test(folded.charAt(i - 1) || ' ') && !/[a-z0-9]/.test(folded.charAt(e) || ' ');
        if (wb && !occ.some(function (o) { return i < o.end && e > o.start })) occ.push({ key: k, start: i, end: e }); from = i + 1
      }
    });
    return occ
  }
  function nearest(occ, a, text) {
    var bef = null, aft = null;
    occ.forEach(function (o) {
      if (o.end <= a.start) { if (/\d{1,3}(?:[.,]\d{3})+/.test(text.slice(o.end, a.start))) return; var d = a.start - o.end; if (d <= 70 && (!bef || d < bef.d)) bef = { o: o, d: d } }
      else if (o.start >= a.end) { var d2 = o.start - a.end; if (d2 <= 25 && (!aft || d2 < aft.d)) aft = { o: o, d: d2 } }
    });
    var best = bef || aft; if (best) best.o.dist = best.d; return best && best.o
  }

  function scan(rows, opt) {
    opt = opt || {}; var day = opt.day || today(), S = sources(rows, opt.incPending !== false, day), msgs = [], okState = function (r) { return r.trang_thai === 'DANG_DUNG' || (opt.incPending !== false && r.trang_thai === 'CHO_DUYET') };
    var allText = '', progMentioned = {}, bgKeys = Object.keys(S.idx);
    var progKeyList = []; Object.keys(S.progs).forEach(function (n) { var p = S.progs[n]; if (!p.uudai) p.keys.forEach(function (k) { progKeyList.push({ k: k, n: n, phrase: (p.phr || []).indexOf(k) >= 0 }) }) });
    rows.forEach(function (r) {
      if (MSG_TYPES.indexOf(r.loai) < 0 || !okState(r)) return; var text = (r.data && r.data.noi_dung) || ''; if (!text) return;
      var f = fold(text), amts = amountsOf(text), occ = occurrences(f, bgKeys.concat(progKeyList.map(function (x) { return x.k }))), warns = [], edits = [];
      amts.forEach(function (a) {
        var hit = S.vals[a.val]; a.ok = !!hit; a.label = hit ? (hit.src === 'BG' ? 'Bảng giá: ' : 'CTKM: ') + hit.label : '';
        if (a.ok) return; var o = nearest(occ, a, text), vk = o && o.key, P = vk && S.idx[vk] ? Object.keys(S.idx[vk]).map(Number) : [];
        if (vk) a.vk = vk;
        if (P.length === 1 && o.dist > 45) warns.push({ type: 'gia_nhieu', level: 'tay', msg: 'Giá ' + a.text + ' có thể khác giá hiện hành của ' + S.idx[vk][P[0]] + ' (' + fmt(P[0]) + 'đ), nhưng tên vaccine nằm khá xa số tiền nên cần anh xem lại rồi sửa tay.', a: a });
        else if (P.length === 1) { a.sug = P[0]; warns.push({ type: 'gia', level: 'auto', msg: 'Giá ' + a.text + ' khác giá hiện hành của ' + S.idx[vk][P[0]] + ': ' + fmt(P[0]) + 'đ', a: a }); edits.push({ start: a.start, end: a.end, rep: fmt(P[0]) + (a.unit ? 'đ' : '') }) }
        else if (P.length > 1) warns.push({ type: 'gia_nhieu', level: 'tay', msg: 'Giá ' + a.text + ' gần "' + vk + '" nhưng có nhiều giá hiện hành (' + P.map(fmt).join(', ') + '). Chọn giá đúng rồi sửa tay.', a: a });
        else warns.push({ type: 'so_la', level: 'tay', msg: 'Số tiền ' + a.text + ' chưa thấy trong Bảng giá/CTKM hiện hành.', a: a })
      });
      /* CTKM chưa nêu */
      var seenProg = {}, hasPromoWord = PROMO.some(function (w) { return f.indexOf(w) >= 0 });
      var brand = {}; occ.forEach(function (o) { progKeyList.forEach(function (x) { if (x.k === o.key) { if (!seenProg[x.n]) seenProg[x.n] = 1; if (!x.phrase) brand[x.n] = 1 } }) });
      var matched = Object.keys(seenProg);
      matched.forEach(function (n) { var p = S.progs[n]; if (p.uudai) return; if (amts.some(function (a) { return p.vals[a.val] })) { progMentioned[n] = 1; seenProg[n] = 2 } else if (f.indexOf(fold(p.noi_dung_ct || '').slice(0, 28)) >= 0 && (p.noi_dung_ct || '').length > 8) { progMentioned[n] = 1; seenProg[n] = 2 } });
      var doneW = /da tiem|tiem du|tiem roi|da duoc tiem/.test(f), anyM = matched.some(function (n) { return seenProg[n] === 2 });
      var miss = anyM ? [] : matched.filter(function (n) { return seenProg[n] === 1 && !S.progs[n].uudai && (brand[n] || !doneW) });
      if (miss.length && !hasPromoWord) { var p = S.progs[miss[0]], sent = '🎁 ' + String(p.noi_dung_ct || '').replace(/\s+/g, ' ').trim(); warns.push({ type: 'ctkm', level: 'auto', msg: 'Tin có nhắc ' + (p.loai_vaccine || p.rows[0].ten_sp) + ' nhưng chưa nêu CTKM ' + p.nhom + ' (' + String(p.noi_dung_ct || '').slice(0, 70) + ').', sent: sent, prog: p.nhom }); edits.push({ start: text.length, end: text.length, rep: '\n\n' + sent }) }
      (r.canh_bao || '').split('; ').filter(Boolean).forEach(function (c) { warns.push({ type: 'dinh_dang', level: 'tay', msg: c }) });
      var proposed = text; edits.sort(function (a, b) { return b.start - a.start }).forEach(function (e) { proposed = proposed.slice(0, e.start) + e.rep + proposed.slice(e.end) });
      msgs.push({ id: r.id, ma_lo: r.ma_lo, loai: r.loai, trang_thai: r.trang_thai, title: title(r), text: text, amts: amts, warns: warns, proposed: edits.length ? proposed : null, canApply: edits.length > 0 });
      allText += '\n' + f
    });
    var unm = Object.keys(S.progs).map(function (n) { return S.progs[n] }).filter(function (p) { return !p.uudai && !progMentioned[p.nhom] && !Object.keys(p.vals).some(function (v) { return allText.indexOf(String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.')) >= 0 }) });
    var nWarn = msgs.filter(function (m) { return m.warns.some(function (w) { return w.type !== 'dinh_dang' }) }).length;
    return { msgs: msgs, unmentioned: unm.map(function (p) { return { nhom: p.nhom, phan_loai: p.phan_loai, loai_vaccine: p.loai_vaccine, noi_dung_ct: p.noi_dung_ct, sent: '🎁 ' + String(p.noi_dung_ct || '').replace(/\s+/g, ' ').trim() } }), stats: { msgs: msgs.length, bg: S.nBG, ck: S.nCK, warn: nWarn, unm: unm.length, day: day } }
  }
  root.LIBSCAN = { scan: scan, amountsOf: amountsOf, fmt: fmt, fold: fold, keysOf: keysOf };
  if (typeof module !== 'undefined') module.exports = root.LIBSCAN;
})(typeof window !== 'undefined' ? window : globalThis);

;

/* ===== asm-scan.js ===== */
/* THƯ VIỆN – QUÉT GIÁ & CTKM (Đợt 2): rà các mẫu tin so với Bảng giá + CTKM hiện hành, đề xuất thay tự động, báo CTKM chưa mẫu nào nhắc, cho sửa tay.
 * Quét chỉ ĐỌC. Chỉ khi ASM bấm "Áp đề xuất" / "Thay các mẫu đã tích" / "Lưu" (sửa tay) mới ghi, qua hàm u_lib_replace_text (máy chủ so lại nội dung cũ, ghi nhật ký cũ/mới).
 * Logic đối chiếu nằm ở scan-engine.js. Dữ liệu thử là dữ liệu mẫu. */
var ASMSCAN = (function () {
  var SCN = { inc: true, rows: null, res: null, busy: false, filter: 'warn', sel: {}, skip: {}, open: {}, applying: false };
  var TYPES = { MAU_TUOI: 'Bầu và Nhi', MAU_CHU_DE: 'Theo vaccine', MAU_SAU_TIEM: 'CSKH sau tiêm', MAU_CHUNG: 'Mẫu chung' };
  var WT = { gia: ['t-late', 'Giá lệch'], gia_nhieu: ['t-late', 'Nhiều giá'], so_la: ['t-new', 'Số chưa rõ'], ctkm: ['t-today', 'Chưa nêu CTKM'], dinh_dang: ['t-new', 'Định dạng'] };
  try { var st = document.createElement('style'); st.textContent = '.mk-ok{background:#dff3e7;border-radius:4px;padding:0 2px}.mk-bad{background:#ffd9d6;border-radius:4px;padding:0 2px}.mk-new{background:#fff0a8;border-radius:4px;padding:0 2px}.scn pre{white-space:pre-wrap;word-break:break-word;font:inherit;margin:0}details.scn>summary{cursor:pointer;list-style:none;display:flex;gap:10px;align-items:center;flex-wrap:wrap}details.scn>summary::-webkit-details-marker{display:none}'; document.head.appendChild(st) } catch (e) { }

  function mark(text, amts, cls) { var h = '', pos = 0; amts.slice().sort(function (a, b) { return a.start - b.start }).forEach(function (a) { if (a.start < pos) return; h += esc(text.slice(pos, a.start)) + '<span class="' + cls(a) + '">' + esc(text.slice(a.start, a.end)) + '</span>'; pos = a.end }); return h + esc(text.slice(pos)) }
  function scan() {
    SCN.busy = true; render();
    return rest('lib_rows?select=id,ma_lo,loai,stt,data,trang_thai,canh_bao&loai=in.(BANG_GIA,CTKM,MAU_TUOI,MAU_CHU_DE,MAU_SAU_TIEM,MAU_CHUNG)&trang_thai=in.(DANG_DUNG,CHO_DUYET)&limit=5000').then(function (rows) { SCN.rows = rows; SCN.res = LIBSCAN.scan(rows, { incPending: SCN.inc }); SCN.busy = false; SCN.sel = {}; render() }, function (e) { SCN.busy = false; render(); fail(e) })
  }
  function shown() { var r = SCN.res; if (!r) return []; return r.msgs.filter(function (m) { if (SCN.skip[m.id]) return false; if (SCN.filter === 'warn') return m.warns.some(function (w) { return w.type !== 'dinh_dang' }); if (SCN.filter === 'auto') return m.canApply; return true }) }
  function page() {
    var r = SCN.res, h = '<div class="card"><h2>Quét giá &amp; CTKM so với các mẫu tin <span class="pill">chỉ đọc cho tới khi anh bấm thay</span></h2><div class="meta" style="margin-bottom:10px">Đối chiếu Bảng giá và CTKM đang hiệu lực hôm nay với số tiền trong mọi mẫu tin (Bầu–Nhi, theo vaccine, CSKH sau tiêm, mẫu chung). Báo tin ghi giá khác hiện hành (kèm đề xuất thay), tin nhắc vaccine nhưng chưa nêu CTKM, và CTKM chưa mẫu nào nhắc tới. Việc nào hệ thống không chắc thì để anh <b>sửa tay</b>. Đây là gợi ý để anh xem xét.</div><div class="row" style="flex-wrap:wrap"><label class="row" style="cursor:pointer"><input type="checkbox" id="sc-inc" ' + (SCN.inc ? 'checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span>Tính cả lô Chờ duyệt (xem thử)</span></label><span class="sp"></span><button class="btn b1" id="sc-run"' + (SCN.busy ? ' disabled' : '') + '>' + (SCN.busy ? 'Đang quét…' : r ? 'Quét lại' : 'Quét') + '</button></div></div>';
    if (!r) return h + '<div class="card empty">Bấm "Quét" để bắt đầu. Cần có Bảng giá/CTKM và mẫu tin trong Kho từ Excel (đã duyệt, hoặc tick "tính cả lô chờ duyệt").</div>';
    var st = r.stats, list = shown(), nSel = Object.keys(SCN.sel).length, nAuto = r.msgs.filter(function (m) { return m.canApply && !SCN.skip[m.id] }).length;
    h += '<div class="alert"><i>📅</i><div><b>Hôm nay ' + esc(st.day) + ' · đã rà ' + st.msgs + ' mẫu · đang tính ' + st.bg + ' dòng giá, ' + st.ck + ' dòng CTKM</b><small>' + st.warn + ' mẫu có cảnh báo · ' + st.unm + ' CTKM chưa mẫu nào nhắc tới' + (st.bg === 0 ? ' · <b>chưa có Bảng giá nào đang dùng</b>, nên chưa đề xuất được việc thay giá' : '') + '</small></div></div>';
    h += '<div class="chips">' + [['warn', 'Có cảnh báo', r.msgs.filter(function (m) { return !SCN.skip[m.id] && m.warns.some(function (w) { return w.type !== 'dinh_dang' }) }).length], ['auto', 'Có thể tự thay', nAuto], ['all', 'Tất cả', r.msgs.length]].map(function (x) { return '<button class="chip ' + (SCN.filter === x[0] ? 'on' : '') + '" data-scf="' + x[0] + '">' + x[1] + '<em>' + x[2] + '</em></button>' }).join('') + '</div>';
    h += '<div class="row" style="flex-wrap:wrap"><button class="btn b3" id="sc-all" style="min-height:40px">Chọn tất cả mẫu có đề xuất</button><button class="btn b3" id="sc-none" style="min-height:40px">Bỏ chọn</button><span class="sp"></span><button class="btn b1" id="sc-apply" style="min-height:40px"' + (nSel && !SCN.applying ? '' : ' disabled') + '>Thay các mẫu đã tích (' + nSel + ')</button></div>';
    h += '<div class="list" style="margin-top:10px">' + (list.length ? list.map(card).join('') : '<div class="card empty">Không có mẫu nào trong mục này.</div>') + '</div>';
    if (st.unm) h += '<div class="card" style="padding:6px 8px"><h2 style="padding:10px 10px 0">CTKM chưa mẫu nào nhắc tới <span class="pill">' + st.unm + '</span></h2><div class="tw"><table><thead><tr><th>Chương trình</th><th>Loại</th><th>Nội dung</th><th>Câu gợi ý đưa vào mẫu</th><th></th></tr></thead><tbody>' + r.unmentioned.map(function (u, i) { return '<tr><td><b>' + esc(u.nhom) + '</b></td><td>' + esc(u.phan_loai || '') + '<small>' + esc(u.loai_vaccine || '') + '</small></td><td style="white-space:normal;max-width:260px">' + esc(u.noi_dung_ct || '') + '</td><td style="white-space:normal;max-width:300px">' + esc(u.sent) + '</td><td><button class="btn b3" data-sccp="' + i + '" style="min-height:34px;font-size:13px">Chép câu</button></td></tr>' }).join('') + '</tbody></table></div></div>';
    return h
  }
  function card(m) {
    var oth = {}; m.amts.forEach(function (a) { oth[a.val] = 1 });
    var warnN = m.warns.filter(function (w) { return w.type !== 'dinh_dang' }).length, fmtN = m.warns.length - warnN;
    var h = '<details class="card scn" data-scid="' + m.id + '"' + (SCN.open[m.id] ? ' open' : '') + ' style="padding:12px"><summary>' + (m.canApply ? '<input type="checkbox" data-scsel="' + m.id + '" ' + (SCN.sel[m.id] ? 'checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)">' : '') + '<b style="flex:1;min-width:160px">' + esc(m.title) + '</b>' + tag('t-new', TYPES[m.loai] || m.loai) + (m.trang_thai === 'CHO_DUYET' ? tag('t-late', 'chờ duyệt') : '') + (warnN ? tag('t-late', warnN + ' cảnh báo') : tag('t-ok', 'ổn')) + (fmtN ? tag('t-new', fmtN + ' định dạng') : '') + '</summary><div style="margin-top:10px">';
    h += '<div class="script" style="margin:0 0 8px"><pre>' + mark(m.text, m.amts, function (a) { return a.ok ? 'mk-ok' : 'mk-bad' }) + '</pre></div>';
    if (m.amts.length) h += '<div class="meta" style="margin-bottom:6px">Số tiền trong tin: ' + m.amts.map(function (a) { return '<span class="tag ' + (a.ok ? 't-ok' : 't-bad') + '">' + esc(a.text) + (a.ok ? ' ✓ ' + esc(a.label) : ' ✗') + '</span>' }).join('') + '</div>';
    h += m.warns.map(function (w) { var t = WT[w.type] || ['t-new', w.type]; return '<div class="alert ' + (w.level === 'auto' ? 'a-warn' : '') + '" style="margin-bottom:6px"><div>' + tag(t[0], t[1]) + ' ' + esc(w.msg) + (w.level === 'auto' ? '<small>Có đề xuất tự thay</small>' : '') + '</div></div>' }).join('');
    if (m.proposed) h += '<div class="meta" style="margin:8px 0 4px"><b>Bản đề xuất</b> (phần vàng là chỗ thay/thêm)</div><div class="script" style="margin:0 0 8px;background:var(--ok-bg)"><pre>' + mark(m.proposed, LIBSCAN.amountsOf(m.proposed).filter(function (a) { return !oth[a.val] }), function () { return 'mk-new' }).replace(/(\n\n)(🎁[^]*)$/, '$1<span class="mk-new">$2</span>') + '</pre></div>';
    h += '<div class="acts" style="flex-wrap:wrap">' + (m.canApply ? '<button class="btn b1" data-scone="' + m.id + '" style="min-height:40px"' + (SCN.applying ? ' disabled' : '') + '>Áp đề xuất</button>' : '') + '<button class="btn b3" data-scman="' + m.id + '" style="min-height:40px">Sửa tay</button><button class="btn b3" data-scskip="' + m.id + '" style="min-height:40px">Bỏ qua</button></div></div></details>';
    return h
  }
  function tag(c, t) { return '<span class="tag ' + c + '">' + esc(t) + '</span>' }
  function byId(id) { return SCN.res.msgs.filter(function (m) { return m.id === Number(id) })[0] }
  function replace(m, text, why) { return rpc('u_lib_replace_text', { p_id: m.id, p_old: m.text, p_new: text, p_ly_do: why, p_req: rid() }) }
  function applyOne(id) { var m = byId(id); if (!m || !m.proposed) return; SCN.applying = true; render(); replace(m, m.proposed, 'Thay theo quét giá & CTKM').then(function () { SCN.applying = false; toast('Đã thay nội dung mẫu "' + m.title + '"'); return scan() }, function (e) { SCN.applying = false; render(); fail(e) }) }
  function applySel() {
    var ids = Object.keys(SCN.sel); if (!ids.length) return; hoi('Thay nội dung ' + ids.length + ' mẫu theo đề xuất? Nội dung cũ được giữ trong nhật ký.', { ok: 'Thay nội dung' }).then(function (y) { if (!y) return; SCN.applying = true; render(); var ok = 0, bad = [];
    ids.reduce(function (p, id) { return p.then(function () { var m = byId(id); return replace(m, m.proposed, 'Thay theo quét giá & CTKM').then(function () { ok++ }, function (e) { bad.push(m.title + ': ' + (e.message || e.code)) }) }) }, Promise.resolve()).then(function () { SCN.applying = false; toast('Đã thay ' + ok + ' mẫu' + (bad.length ? ', ' + bad.length + ' mẫu không thay được: ' + bad[0] : ''), 0, bad.length ? 1 : 0); return scan() }) })
  }
  function manual(id) {
    var m = byId(id); if (!m) return; var d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = '<div class="card" style="width:100%;max-width:640px;border-radius:22px 22px 0 0;padding:18px;max-height:92vh;overflow:auto"><h2 style="font-size:18px;margin:0 0 4px">Sửa tay · ' + esc(m.title) + '</h2><div class="meta" style="margin-bottom:8px">Sửa nội dung rồi Lưu. Máy chủ kiểm lại: nếu mẫu vừa bị đổi ở nơi khác thì không ghi đè.</div>' + (m.warns.length ? '<div style="margin-bottom:8px">' + m.warns.slice(0, 4).map(function (w) { return '<div class="meta">• ' + esc(w.msg) + '</div>' }).join('') + '</div>' : '') + '<textarea id="sc-t" style="min-height:220px">' + esc(m.text) + '</textarea><div class="acts" style="margin-top:10px"><button class="btn b3" id="sc-x" style="flex:1">Hủy</button>' + (m.proposed ? '<button class="btn b2" id="sc-p" style="flex:1">Dùng bản đề xuất</button>' : '') + '<button class="btn b1" id="sc-s" style="flex:1.4">Lưu</button></div></div>';
    document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; d.querySelector('#sc-x').onclick = function () { d.remove() };
    var p = d.querySelector('#sc-p'); if (p) p.onclick = function () { d.querySelector('#sc-t').value = m.proposed };
    d.querySelector('#sc-s').onclick = function () { var v = d.querySelector('#sc-t').value, b = d.querySelector('#sc-s'); if (v === m.text) { d.remove(); return } b.disabled = true; replace(m, v, 'Sửa tay sau quét giá & CTKM').then(function () { d.remove(); toast('Đã lưu nội dung mẫu'); return scan() }, function (e) { b.disabled = false; fail(e) }) }
  }
  function bind(on) {
    on('#sc-inc', 'onchange', function (x) { SCN.inc = x.checked }); on('#sc-run', 'onclick', scan);
    [].slice.call(document.querySelectorAll('[data-scf]')).forEach(function (b) { b.onclick = function () { SCN.filter = b.dataset.scf; render() } });
    on('#sc-all', 'onclick', function () { SCN.res.msgs.forEach(function (m) { if (m.canApply && !SCN.skip[m.id]) SCN.sel[m.id] = 1 }); render() }); on('#sc-none', 'onclick', function () { SCN.sel = {}; render() }); on('#sc-apply', 'onclick', applySel);
    [].slice.call(document.querySelectorAll('[data-scsel]')).forEach(function (c) { c.onclick = function (e) { e.stopPropagation() }; c.onchange = function () { c.checked ? SCN.sel[c.dataset.scsel] = 1 : delete SCN.sel[c.dataset.scsel]; var b = document.getElementById('sc-apply'); if (b) { var n = Object.keys(SCN.sel).length; b.disabled = !n; b.textContent = 'Thay các mẫu đã tích (' + n + ')' } } });
    [].slice.call(document.querySelectorAll('details[data-scid]')).forEach(function (d) { d.ontoggle = function () { d.open ? SCN.open[d.dataset.scid] = 1 : delete SCN.open[d.dataset.scid] } });
    [].slice.call(document.querySelectorAll('[data-scone]')).forEach(function (b) { b.onclick = function () { applyOne(b.dataset.scone) } });
    [].slice.call(document.querySelectorAll('[data-scman]')).forEach(function (b) { b.onclick = function () { manual(b.dataset.scman) } });
    [].slice.call(document.querySelectorAll('[data-scskip]')).forEach(function (b) { b.onclick = function () { SCN.skip[b.dataset.scskip] = 1; render() } });
    [].slice.call(document.querySelectorAll('[data-sccp]')).forEach(function (b) { b.onclick = function () { copy(SCN.res.unmentioned[Number(b.dataset.sccp)].sent); toast('Đã chép câu gợi ý') } })
  }
  return { page: page, bind: bind, state: SCN, scan: scan }
})();

;

/* ===== asm-hr.js ===== */
/* NHÂN SỰ – NẠP DANH SÁCH TỪ FILE TOÀN BỘ NHÂN SỰ (bản xuất của hệ thống nhân sự): kéo thả file Excel/CSV, app tự tìm dòng tiêu đề (kể cả tiêu đề 2 tầng), nhận cột Họ tên / Email / Chức danh /
 * Mã shop / Cửa hàng / Trạng thái (nhiều cột giống tên thì chọn cột CÓ DỮ LIỆU), so với tài khoản và Shop đang có rồi cho xem trước: Tạo mới / Cập nhật / Không đổi / Lỗi / Bỏ qua.
 * Anh đặt "Chức danh → vai trò" (Nhân viên / Quản lý / Bỏ qua) ngay trên màn xem trước. Shop chưa có được tạo từ file (Mã shop + tên cửa hàng).
 * Bấm Áp dụng mới ghi, từng người, qua hàm chỉ ASM gọi được. Tài khoản mới có mật khẩu ngẫu nhiên hiện một lần, tải được CSV. Không tự khóa người vắng trong file. */
var ASMHR = (function () {
  var P = window.LIBP, H = { aoa: null, name: '', info: null, updRole: true, getSdt: false, createShops: true, onlyActive: true, rules: {}, res: null, busy: false, drag: false };
  var COLS = [
    { k: 'ho_ten', nhan: 'Họ tên', alias: ['ho va ten', 'ho ten', 'ten nhan vien', 'nhan vien', 'ho ten nhan vien', 'full name', 'name', 'ten'], bb: 1 },
    { k: 'email', nhan: 'Email', alias: ['mail', 'dia chi email', 'email cong ty', 'email nhan vien', 'email lien he'], bb: 1 },
    { k: 'chuc_danh', nhan: 'Chức danh', alias: ['vai tro', 'chuc vu cong viec', 'vi tri', 'position', 'role', 'chuc vu'] },
    { k: 'ma_shop', nhan: 'Mã shop', alias: ['ma co so', 'ma cua hang', 'ma nha thuoc', 'ma don vi', 'shop id'] },
    { k: 'ten_shop', nhan: 'Cửa hàng', alias: ['ten shop', 'ten co so', 'co so lam viec', 'co so', 'nha thuoc', 'ten cua hang', 'shop', 'dia diem lam viec', 'noi lam viec', 'trung tam'] },
    { k: 'trang_thai', nhan: 'Trạng thái', alias: ['tinh trang', 'trang thai lam viec'] },
    { k: 'sdt', nhan: 'Số điện thoại', alias: ['sdt', 'dien thoai', 'so dt', 'phone'] }, { k: 'ma_nv', nhan: 'Mã nhân viên', alias: ['ma nv', 'ma so nhan vien'] }];
  var KQ = { moi: ['t-ok', 'Tạo mới'], sua: ['t-today', 'Cập nhật'], giu: ['t-new', 'Không đổi'], loi: ['t-bad', 'Lỗi'], bo: ['t-new', 'Bỏ qua'] };
  var VT = { QUAN_LY: 'Quản lý', NHAN_VIEN: 'Nhân viên', BO: 'Bỏ qua' };

  function xlsx(cb) { if (window.XLSX) return cb(); var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = cb; s.onerror = function () { toast('Không tải được bộ đọc Excel. Kiểm tra mạng.', 0, 1) }; document.head.appendChild(s) }
  function genPw() { var a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = '', b = new Uint32Array(10); (window.crypto || window.msCrypto).getRandomValues(b); for (var i = 0; i < 10; i++) o += a[b[i] % a.length]; return o + '7' }
  function tag(c, t) { return '<span class="tag ' + c + '">' + esc(t) + '</span>' }
  /* SĐT trong file Excel hay mất số 0 đầu (9 chữ số) -> thêm lại; không hợp lệ -> bỏ trống */
  function normPhone(v) { var s = String(v == null ? '' : v).replace(/[^0-9+]/g, ''); if (s.indexOf('+84') === 0) s = '0' + s.slice(3); else if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); else if (/^[1-9]\d{8}$/.test(s)) s = '0' + s; return /^0\d{9}$/.test(s) ? s : '' }
  function core(s) { return P.bo(String(s || '').replace(/\([^)]*\)/g, '')).replace(/^(shop|trung tam|nha thuoc|co so|lc|vx)\s+/, '').replace(/^(hni|hn)\s+/, '').trim() }
  /* quy tắc mặc định theo chức danh (anh sửa được trên màn xem trước) */
  function defaultRule(t) { var b = P.bo(t); if (!b) return 'NHAN_VIEN'; if (/giam doc|(^| )asm( |$)/.test(b)) return 'BO'; if (/(^| )bac si( |$)|bao ve/.test(b)) return 'BO'; if (/truong quan ly|pho quan ly|cua hang truong|quan ly (cua hang|shop)|truong ca/.test(b)) return 'QUAN_LY'; return 'NHAN_VIEN' }
  /* Một Shop có thể có NHIỀU Quản lý (Hải 24/11): mọi người mang chức danh được đặt là Quản lý đều là Quản lý. */
  function describeEx(row) { var ex = row.ex, ch = []; if (ex.ho_ten !== row.ho_ten) ch.push('tên'); if (ex.id_shop !== row.id_shop) ch.push('Shop'); if (row.hasCd && ex.vai_tro !== row.vai_tro) ch.push(VT[ex.vai_tro] + ' → ' + VT[row.vai_tro]); row.kq = ch.length ? 'sua' : 'giu'; row.ghi = ch.length ? 'Đổi: ' + ch.join(', ') : 'Giống tài khoản hiện có' + (ex.trang_thai === 'NGUNG' ? ' (đang bị khóa)' : '') }

  /* tìm dòng tiêu đề; mỗi cột chọn trong các cột cùng tên cột CÓ NHIỀU DỮ LIỆU nhất */
  function findHdr(aoa) {
    var best = null;
    for (var r = 0; r < Math.min(aoa.length, 40); r++) {
      var row = aoa[r] || [], map = {}, taken = {}, n = 0, fill = function (j) { var c = 0; for (var i = r + 1; i < Math.min(aoa.length, r + 60); i++) { var v = (aoa[i] || [])[j]; if (v != null && String(v).trim() !== '') c++ } return c };
      COLS.forEach(function (c) {
        var names = [c.nhan, c.k].concat(c.alias || []).map(function (a) { return P.bo(a) }), cand = [], j, b;
        for (j = 0; j < row.length; j++) { if (taken[j] || row[j] == null) continue; var h = P.bo(row[j]); if (!h) continue; var ix = names.indexOf(h); if (ix >= 0) cand.push({ j: j, p: ix }); else { b = ' ' + h + ' '; var k2 = -1; names.some(function (a, i) { if (a.length >= 4 && b.indexOf(' ' + a + ' ') >= 0) { k2 = i; return true } return false }); if (k2 >= 0) cand.push({ j: j, p: 100 + k2 }) } }
        if (!cand.length) return; cand.forEach(function (x) { x.f = fill(x.j) }); cand.sort(function (a, b2) { return (b2.f > 0) - (a.f > 0) || a.p - b2.p || b2.f - a.f }); map[c.k] = cand[0].j; taken[cand[0].j] = 1; n++
      });
      if (!best || n > best.n) best = { r: r, map: map, n: n }
    }
    return best || { r: 0, map: {}, n: 0 }
  }
  function findShop(code, name, shops) {
    var c = String(code || '').trim(), tc = core(name), hit = [];
    if (c) hit = shops.filter(function (s) { return String(s.ma_shop) === c || s.id_shop === 'S' + c });
    /* Có mã Shop mà không khớp mã nào: KHÔNG đoán theo tên (01/12: Shop 58206, 82357 "…Phú Mỹ…" bị khớp nhầm theo tên vào Shop khác). Chỉ đoán theo tên khi dòng không có mã Shop. */
    if (!c && tc) hit = shops.filter(function (s) { var x = core(s.ten_shop); return x && (x === tc || (tc.length >= 6 && (x.indexOf(tc) >= 0 || tc.indexOf(x) >= 0))) });
    return hit.length === 1 ? { s: hit[0] } : { none: true, n: hit.length }
  }
  /* PHÂN TÍCH (hàm thuần, kiểm thử được): aoa + {shops:[], accs:[]} + tùy chọn */
  function parse(aoa, ctx, o) {
    var hd = findHdr(aoa), miss = COLS.filter(function (c) { return c.bb && hd.map[c.k] === undefined });
    if (!hd.n || miss.length) return { loi: 'Không nhận ra cột bắt buộc: ' + miss.map(function (c) { return c.nhan }).join(', ') + '. Các cột đọc được ở dòng ' + (hd.r + 1) + ': ' + (aoa[hd.r] || []).filter(function (v) { return v != null && String(v).trim() }).slice(0, 14).join(' | ') };
    var cell = function (r, k) { var j = hd.map[k]; return j === undefined ? '' : String(r[j] == null ? '' : r[j]).trim() }, byEmail = {}, titles = {}, seen = {}, rows = [], newShops = {}, shops = ctx.shops.slice();
    ctx.accs.forEach(function (a) { byEmail[String(a.email).toLowerCase()] = a });
    var raw = []; for (var i = hd.r + 1; i < aoa.length; i++) { var r = aoa[i] || []; if (!r.some(function (v) { return v != null && String(v).trim() })) continue; var ho = cell(r, 'ho_ten'), em = cell(r, 'email').toLowerCase().replace(/\s+/g, ''); if (!ho && !em) continue; raw.push({ dong: i + 1, r: r, ho: ho, em: em, cd: cell(r, 'chuc_danh') }); var t = raw[raw.length - 1].cd; if (t) titles[t] = (titles[t] || 0) + 1 }
    var rules = {}; Object.keys(titles).forEach(function (t) { rules[t] = (o.rules && o.rules[t]) || defaultRule(t) });
    raw.forEach(function (x) {
      var r = x.r, rule = x.cd ? rules[x.cd] : 'NHAN_VIEN', st = cell(r, 'trang_thai'), code = cell(r, 'ma_shop'), nm = cell(r, 'ten_shop');
      var row = { dong: x.dong, ho_ten: x.ho, email: x.em, chuc_danh: x.cd, shopTxt: nm || code, ma_shop: code, ten_shop: nm, vai_tro: rule === 'QUAN_LY' ? 'QUAN_LY' : 'NHAN_VIEN', sdt: o.getSdt ? normPhone(cell(r, 'sdt')) : '' }; rows.push(row);
      if (!x.ho) { row.kq = 'loi'; row.ghi = 'Thiếu họ tên'; return }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.em)) { row.kq = 'loi'; row.ghi = 'Email không hợp lệ'; return }
      if (seen[x.em]) { row.kq = 'loi'; row.ghi = 'Trùng email với dòng ' + seen[x.em]; return } seen[x.em] = x.dong;
      if (rule === 'BO') { row.kq = 'bo'; row.ghi = 'Chức danh "' + x.cd + '" đặt là Bỏ qua'; return }
      if (o.onlyActive && st && !/dang lam|hoat dong|^lam viec$/.test(P.bo(st))) { row.kq = 'bo'; row.ghi = 'Không đang làm (' + st + ')'; return }
      var ex = byEmail[x.em]; if (ex && ex.vai_tro === 'ASM') { row.kq = 'bo'; row.ghi = 'Là tài khoản ASM'; return }
      var sh = findShop(code, nm, shops), id = sh.s ? sh.s.id_shop : null;
      if (!id) { if (code && nm && o.createShops && /^[A-Za-z0-9]{3,20}$/.test(code)) { id = 'S' + code; var ns = newShops[id] || (newShops[id] = { ma: code, ten: nm, n: 0 }); ns.n++; row.shopMoi = true } else if (ex && !code && !nm) id = ex.id_shop; else { row.kq = 'loi'; row.ghi = !code && !nm ? 'Thiếu Shop' : sh.n > 1 ? 'Nhiều Shop khớp' : 'Chưa có Shop "' + (nm || code) + '" (bật "Tạo Shop chưa có")'; return } }
      row.id_shop = id; var shName = sh.s ? sh.s.ten_shop : (newShops[id] ? newShops[id].ten : id);
      if (!ex) { row.kq = 'moi'; row.ghi = VT[row.vai_tro] + ' · ' + shName + (row.shopMoi ? ' (Shop mới)' : ''); row.mk = genPw() }
      else { row.ma_tk = ex.ma_tk; row.ex = ex; row.hasCd = !!x.cd && o.updRole !== false; if (!row.hasCd) row.vai_tro = ex.vai_tro; describeEx(row); if (row.sdt && !ex.sdt) { row.addSdt = true; if (row.kq === 'giu') { row.kq = 'sua'; row.ghi = 'Bổ sung SĐT' } else row.ghi += ', bổ sung SĐT' } }
    });
    /* chỉ để báo: Shop trong file mà chưa có Quản lý nào (cả trong file lẫn trong hệ thống) */
    var shopsIn = {}, hasQL = {}; rows.forEach(function (o) { if (o.id_shop && (o.kq === 'moi' || o.kq === 'sua' || o.kq === 'giu')) { shopsIn[o.id_shop] = 1; if (o.vai_tro === 'QUAN_LY') hasQL[o.id_shop] = 1 } });
    var noQL = Object.keys(shopsIn).filter(function (id) { return !hasQL[id] && !ctx.accs.some(function (a) { return a.vai_tro === 'QUAN_LY' && a.id_shop === id && a.trang_thai === 'HOAT_DONG' }) }).length;
    var inFile = {}; rows.forEach(function (x) { inFile[x.email] = 1 }); var vangL = ctx.accs.filter(function (a) { return a.vai_tro !== 'ASM' && a.trang_thai === 'HOAT_DONG' && !inFile[String(a.email).toLowerCase()] });
    return { rows: rows, vang: vangL.length, vangList: vangL.map(function (a) { return { ho_ten: a.ho_ten, vai_tro: a.vai_tro, id_shop: a.id_shop } }), noQL: noQL, titles: Object.keys(titles).map(function (t) { return { t: t, n: titles[t], rule: rules[t] } }).sort(function (a, b) { return b.n - a.n }), newShops: Object.keys(newShops).map(function (k) { return newShops[k] }), dongTieuDe: hd.r + 1, map: hd.map }
  }
  function accs() { return Object.keys(D.acc).map(function (k) { return D.acc[k] }) }
  function shopsAct() { return Object.keys(D.shops).map(function (k) { return D.shops[k] }).filter(function (s) { return s.trang_thai === 'HOAT_DONG' }) }
  function redo() { if (!H.aoa) return; var keep = H.info && H.info.sheet; H.info = parse(H.aoa, { shops: shopsAct(), accs: accs() }, { rules: H.rules, onlyActive: H.onlyActive, createShops: H.createShops, updRole: H.updRole, getSdt: H.getSdt }); if (H.info.rows) H.info.sheet = keep }
  function handle(name, buf) {
    xlsx(function () {
      try {
        var wb = XLSX.read(buf, { type: 'array', cellDates: true, codepage: 65001 }), best = null;
        wb.SheetNames.forEach(function (n) { var aoa = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: true }), hd = findHdr(aoa); if (!best || hd.n > best.n) best = { n: hd.n, aoa: aoa, name: n } });
        H.aoa = best.aoa; H.name = name; H.res = null; H.rules = {}; redo(); if (H.info.rows) H.info.sheet = best.name; render()
      } catch (e) { toast('Không đọc được file: ' + e.message, 0, 1) }
    })
  }
  function card() {
    var h = '<div class="card"><h2>Nạp danh sách nhân sự từ file <span class="pill hrpill">kéo file toàn bộ nhân sự vào đây</span></h2>';
    h += '<div id="hr-drop" style="border:2px dashed ' + (H.drag ? 'var(--teal)' : 'var(--line)') + ';border-radius:16px;padding:var(--dzp,18px);text-align:center;background:' + (H.drag ? 'var(--tint)' : 'var(--bg)') + '"><div style="font-weight:600"><span class="only-d">Kéo thả file Excel/CSV vào đây</span><span class="only-m">Tải file nhân sự (Excel/CSV)</span></div><details class="hrh"' + (window.innerWidth >= 960 ? ' open' : '') + '><summary>File cần có cột nào?</summary><div class="meta" style="margin:4px 0 10px">App tự nhận cột Họ tên, Email, Chức danh, Mã shop, Cửa hàng, Trạng thái (tên cột khác một chút vẫn nhận). Xem trước rồi mới tạo.</div></details><label class="btn b2" style="cursor:pointer">' + ic('upload') + 'Hoặc chọn file<input type="file" id="hr-file" accept=".xlsx,.xls,.csv" hidden></label></div>';
    var f = H.info; if (f && f.loi) h += '<div class="err" style="margin-top:10px">' + esc(f.loi) + '</div>';
    if (f && f.rows) {
      var c = { moi: 0, sua: 0, giu: 0, loi: 0, bo: 0 }; f.rows.forEach(function (o) { c[o.kq]++ }); var todo = c.moi + c.sua;
      h += '<div class="meta" style="margin:10px 0 6px">' + esc(H.name) + (f.sheet ? ' · sheet ' + esc(f.sheet) : '') + ' · dòng tiêu đề ' + f.dongTieuDe + ' · ' + f.rows.length + ' dòng</div><div class="stats stats4" style="grid-template-columns:repeat(5,1fr)">' + [['Tạo mới', c.moi, 'var(--ok)'], ['Cập nhật', c.sua, 'var(--teal-d)'], ['Không đổi', c.giu, 'inherit'], ['Lỗi', c.loi, c.loi ? 'var(--bad)' : 'inherit'], ['Bỏ qua', c.bo, 'inherit']].map(function (x) { return '<div class="card st"><div class="l">' + x[0] + '</div><div class="v" style="color:' + x[2] + '">' + x[1] + '</div></div>' }).join('') + '</div>';
      h += '<div class="card pgskip" style="margin:8px 0"><h2>Chức danh → vai trò trong app <span class="pill">anh sửa được</span></h2><div class="tw"><table><thead><tr><th>Chức danh trong file</th><th>Số người</th><th>Vai trò</th></tr></thead><tbody>' + f.titles.map(function (t, i) { return '<tr><td>' + esc(t.t) + '</td><td>' + t.n + '</td><td><select data-hrt="' + i + '" style="border:1px solid var(--line);border-radius:10px;padding:6px;background:var(--card);min-height:38px">' + ['NHAN_VIEN', 'QUAN_LY', 'BO'].map(function (k) { return '<option value="' + k + '"' + (t.rule === k ? ' selected' : '') + '>' + VT[k] + '</option>' }).join('') + '</select></td></tr>' }).join('') + '</tbody></table></div><div class="meta" style="padding:6px">Một Shop có thể có nhiều Quản lý. "Bỏ qua" = không tạo tài khoản cho chức danh đó.</div></div>';
      h += '<div style="display:grid;gap:8px"><label class="sw"><input type="checkbox" id="hr-act" ' + (H.onlyActive ? 'checked' : '') + '><div><b>Chỉ lấy người đang làm</b><small>Bỏ qua người nghỉ sinh, nghỉ việc… theo cột Trạng thái.</small></div></label><label class="sw"><input type="checkbox" id="hr-shop" ' + (H.createShops ? 'checked' : '') + '><div><b>Tạo Shop chưa có trong hệ thống (' + f.newShops.length + ' Shop)</b><small>' + (f.newShops.length ? f.newShops.slice(0, 5).map(function (s) { return esc(s.ma) + ' · ' + esc(s.ten.slice(0, 40)) }).join('<br>') + (f.newShops.length > 5 ? '<br>…' : '') : 'Tất cả Shop trong file đã có.') + '</small></div></label><label class="sw"><input type="checkbox" id="hr-role" ' + (H.updRole ? 'checked' : '') + '><div><b>Cập nhật vai trò theo chức danh cho người đã có tài khoản</b><small>Bật: người đã có tài khoản mà vai trò khác bảng trên sẽ được đổi. Tắt: người đã có giữ nguyên vai trò, file chỉ để thêm người mới và sửa tên/Shop. Người đúng tên, đúng Shop, đúng vai trò luôn được giữ nguyên.</small></div></label><label class="sw"><input type="checkbox" id="hr-sdt" ' + (H.getSdt ? 'checked' : '') + '><div><b>Lấy SĐT từ file (chỉ điền cho người chưa có SĐT)</b><small>Mặc định TẮT vì SĐT trong file nhân sự thường là số cá nhân. SĐT của nhân viên sẽ hiện trong chữ ký mọi tin nhắn gửi khách: để nhân viên tự nhập ở mục Tài khoản, hoặc anh nhập tay ở bảng Tài khoản.</small></div></label></div>';
      if (f.noQL) h += '<div class="alert" style="margin-top:8px"><i>ℹ</i><div><b>' + f.noQL + ' Shop chưa có Quản lý</b><small>Chưa có ai mang chức danh Quản lý cho các Shop này. Anh chọn Quản lý sau bằng nút "Chọn Quản lý" ở bảng Shop bên dưới.</small></div></div>';
      if (f.vang) h += '<div class="alert" style="margin-top:8px"><i>ℹ</i><div><b>' + f.vang + ' tài khoản đang hoạt động không có trong file</b><small>App không tự khóa hay xóa họ. Anh tự xử lý ở bảng Tài khoản bên dưới: Khóa nếu đã có lịch sử làm việc, Xóa nếu nhập sai hoặc chưa làm gì.</small><details style="margin-top:6px"><summary style="cursor:pointer;font-size:13px">Xem danh sách</summary><div style="font-size:13px;line-height:1.6;margin-top:4px">' + f.vangList.slice(0, 80).map(function (a) { return esc(a.ho_ten) + ' · ' + esc(VT[a.vai_tro] || a.vai_tro) + ' · ' + esc(shopName(a.id_shop)) }).join('<br>') + (f.vangList.length > 80 ? '<br>…' : '') + '</div></details></div></div>';
      h += '<div class="tw" style="margin-top:8px"><table><thead><tr><th>Dòng</th><th>Kết quả</th><th>Họ tên</th><th>Email</th><th>Chức danh</th><th>Shop</th><th>Ghi chú</th></tr></thead><tbody>' + f.rows.map(function (o) { var k = KQ[o.kq]; return '<tr><td>' + o.dong + '</td><td>' + tag(k[0], k[1]) + '</td><td><b>' + esc(o.ho_ten) + '</b></td><td>' + esc(o.email) + '</td><td>' + esc(o.chuc_danh) + '</td><td>' + esc((o.ten_shop || o.shopTxt || '').slice(0, 44)) + '</td><td class="meta" style="white-space:normal">' + esc(o.ghi || '') + '</td></tr>' }).join('') + '</tbody></table></div>';
      h += '<div class="acts" style="margin-top:10px"><button class="btn b1" id="hr-go"' + (todo && !H.busy ? '' : ' disabled') + '>' + (H.busy ? 'Đang áp dụng…' : 'Áp dụng ' + todo + ' thay đổi (' + c.moi + ' mới, ' + c.sua + ' cập nhật' + (f.newShops.length && H.createShops ? ', ' + f.newShops.length + ' Shop mới' : '') + ')') + '</button><button class="btn b3" id="hr-drop-x">Bỏ file này</button></div>'
    }
    if (H.res) {
      var ok = H.res.filter(function (x) { return x.ok }), bad = H.res.filter(function (x) { return !x.ok }), made = ok.filter(function (x) { return x.mk });
      h += '<div class="alert" style="margin-top:10px"><i>✓</i><div><b>Đã xong: ' + ok.length + ' thành công' + (bad.length ? ', ' + bad.length + ' lỗi' : '') + '</b><small>' + made.length + ' tài khoản mới. Mật khẩu ban đầu chỉ hiện ở đây, tải file đăng nhập để gửi nhân viên và nhắc họ đổi mật khẩu.</small></div>' + (made.length ? '<button class="btn b1" id="hr-csv" style="min-height:40px;margin-left:auto">' + ic('download') + 'Tải file đăng nhập (CSV)</button>' : '') + '</div>';
      if (bad.length) h += '<div class="err">' + bad.slice(0, 8).map(function (x) { return 'Dòng ' + x.dong + ' · ' + esc(x.ho_ten) + ': ' + esc(x.msg) }).join('<br>') + '</div>'
    }
    return h + '</div>'
  }
  function apply() {
    var f = H.info, todo = f.rows.filter(function (o) { return o.kq === 'moi' || o.kq === 'sua' }); if (!todo.length || H.busy) return; hoi('Áp dụng ' + todo.length + ' thay đổi nhân sự' + (f.newShops.length && H.createShops ? ' và tạo ' + f.newShops.length + ' Shop mới' : '') + '?', { ok: 'Áp dụng' }).then(function (y) { if (!y) return; H.busy = true; H.res = []; render();
    var shopsToMake = H.createShops ? f.newShops.filter(function (s) { return todo.some(function (o) { return o.shopMoi && o.id_shop === 'S' + s.ma }) }) : [];
    shopsToMake.reduce(function (p, s) { return p.then(function () { return rpc('u_asm_shop_save', { p_ma_shop: s.ma, p_ten_shop: s.ten, p_req: rid() }) }) }, Promise.resolve()).then(function () {
      return todo.reduce(function (p, o) {
        return p.then(function () {
          var req = o.kq === 'moi' ? rpc('u_asm_account_create', { p_ho_ten: o.ho_ten, p_email: o.email, p_vai_tro: o.vai_tro, p_id_shop: o.id_shop, p_mat_khau: o.mk, p_thay_ql: false, p_req: rid(), p_sdt: o.sdt || null }) : rpc('u_asm_account_update', { p_ma_tk: o.ma_tk, p_ho_ten: o.ho_ten, p_vai_tro: o.vai_tro, p_id_shop: o.id_shop, p_trang_thai: (D.acc[o.ma_tk] || {}).trang_thai || 'HOAT_DONG', p_thay_ql: false, p_req: rid(), p_sdt: o.addSdt ? o.sdt : null });
          return req.then(function (r) { H.res.push({ ok: true, dong: o.dong, ho_ten: o.ho_ten, email: o.email, mk: o.kq === 'moi' ? o.mk : '', vai_tro: o.vai_tro, id_shop: o.id_shop }); if (o.kq === 'moi' && r && r.ma_tk && window.ASMMK) return ASMMK.save(r.ma_tk, o.mk, 'ASM_TAO') }, function (e) { H.res.push({ ok: false, dong: o.dong, ho_ten: o.ho_ten, msg: (e && e.message) || (e && e.code) || 'Lỗi' }) })
        })
      }, Promise.resolve())
    }).then(function () { H.busy = false; H.info = null; H.aoa = null; toast('Đã áp dụng danh sách nhân sự'); return load(true).then(render) }, function (e) { H.busy = false; render(); fail(e) }) })
  }
  function csv() {
    var shopN = function (id) { return (D.shops[id] || {}).ten_shop || id }, rows = H.res.filter(function (x) { return x.ok && x.mk }), t = 'ho_ten,email,mat_khau_ban_dau,vai_tro,shop\n' + rows.map(function (x) { return [x.ho_ten, x.email, x.mk, VT[x.vai_tro], shopN(x.id_shop)].map(function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }).join(',') }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv;charset=utf-8' })); a.download = 'dang-nhap-nhan-su-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500)
  }
  function read(f) { var rd = new FileReader(); rd.onload = function () { handle(f.name, rd.result) }; rd.readAsArrayBuffer(f) }
  function bind(on) {
    xlsx(function () { });
    var dz = document.getElementById('hr-drop');
    if (dz) { ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); if (!H.drag) { H.drag = true; dz.style.borderColor = 'var(--teal)'; dz.style.background = 'var(--tint)' } }) }); ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); H.drag = false; dz.style.borderColor = 'var(--line)'; dz.style.background = 'var(--bg)' }) }); dz.addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) read(f) }) }
    on('#hr-file', 'onchange', function (x) { var f = x.files[0]; if (f) read(f) });
    on('#hr-role', 'onchange', function (x) { H.updRole = x.checked; redo(); render() }); on('#hr-sdt', 'onchange', function (x) { H.getSdt = x.checked; redo(); render() }); on('#hr-act', 'onchange', function (x) { H.onlyActive = x.checked; redo(); render() }); on('#hr-shop', 'onchange', function (x) { H.createShops = x.checked; redo(); render() });
    [].slice.call(document.querySelectorAll('[data-hrt]')).forEach(function (s) { s.onchange = function () { var t = H.info.titles[Number(s.dataset.hrt)]; H.rules[t.t] = s.value; redo(); render() } });
    on('#hr-go', 'onclick', apply); on('#hr-csv', 'onclick', csv); on('#hr-drop-x', 'onclick', function () { H.info = null; H.aoa = null; H.res = null; render() })
  }
  if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('dragover', function (e) { e.preventDefault() }); window.addEventListener('drop', function (e) { e.preventDefault() }) }
  return { card: card, bind: bind, handle: handle, parse: parse, findHdr: findHdr, state: H }
})();

;

/* ===== asm-img.js ===== */
/* ẢNH, TỜ RƠI, VOUCHER: kéo thả ảnh/PDF (hoặc cả thư mục) vào, app TỰ NHẬN DIỆN thư mục, chủ đề vaccine, nhóm đối tượng từ tên file/thư mục
 * (anh sửa được trước khi tải lên), kiểm trùng bằng SHA-256, tạo ảnh nhỏ, tải lên kho lưu trữ RIÊNG TƯ của Supabase, ghi thông tin qua hàm chỉ ASM gọi được.
 * Nhân viên dùng ảnh ở màn Gợi ý tin nhắn (msg.js): app gợi ý ảnh hợp với khách và vaccine, nhân viên bấm gửi (chia sẻ sang Zalo) hoặc tải về.
 * Dữ liệu và ảnh thử là dữ liệu mẫu. */
function fileBlob(f) { return tok().then(function (t) { return fetch(URL_ + '/storage/v1/object/authenticated/lib-files/' + f.duong_dan, { headers: { apikey: KEY, Authorization: 'Bearer ' + t } }) }).then(function (r) { if (!r.ok) throw { code: 'LOAD', message: 'Không mở được file (' + r.status + ').' }; return r.blob() }) }
var ASMIMG = (function () {
  var IM = { files: null, loading: false, q: '', thu: '', hidden: false, queue: [], busy: false, prog: '', n: 0 };
  var THU = { VACCINE_DOI_TUONG: 'Vaccine theo đối tượng', CAM_NANG_BAU: 'Cẩm nang chăm sóc bầu', CTKM_VOUCHER: 'Khuyến mãi & voucher', KHAC: 'Khác' };
  var NHOM = { '': '—', BAU: 'Mẹ bầu', NHI: 'Nhi (dưới 9 tuổi)', TRE_LON: 'Trẻ lớn / thanh thiếu niên', NGUOI_LON: 'Người lớn', TAT_CA: 'Tất cả' };
  var VOCAB = [['6 trong 1', ['6in1', '6 in 1', '6 trong 1', 'hexaxim', 'infanrix']], ['Phế cầu', ['phe cau', 'prevenar', 'synflorix', 'vaxneuvance', 'pcv']], ['Rota', ['rota', 'rotarix', 'rotateq', 'rotavin']], ['HPV', ['hpv', 'gardasil']], ['Cúm', ['cum', 'influvac', 'vaxigrip']],
    ['Sởi – Quai bị – Rubella', ['soi', 'mmr', 'rubella', 'quai bi', 'priorix']], ['Thủy đậu', ['thuy dau', 'varivax', 'varilrix']], ['Viêm gan', ['viem gan', 'vgb', 'vga', 'gan b', 'gan a', 'twinrix']], ['Não mô cầu', ['nao mo cau', 'bexsero', 'nimenrix', 'menactra', 'menquadfi', 'vega']], ['Uốn ván – Bạch hầu – Ho gà', ['uon van', 'bach hau', 'ho ga', 'adacel', 'boostrix', '3in1', 'tdap']],
    ['RSV', ['rsv', 'abrysvo', 'beyfortus']], ['Sốt xuất huyết', ['sot xuat huyet', 'sxh', 'qdenga']], ['Zona', ['zona', 'shingrix']], ['Lao', ['lao', 'bcg']], ['Não Nhật Bản', ['nhat ban', 'jevax', 'imojev']], ['Tả – Thương hàn', ['thuong han', 'typhim', 'vi ta']], ['Dại', ['dai', 'verorab', 'speeda']], ['Bại liệt', ['bai liet', 'ipv', 'opv']], ['Viêm não', ['viem nao']]];
  var ALLOWED = { 'image/jpeg': 1, 'image/png': 1, 'image/webp': 1, 'application/pdf': 1 }, EXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' };
  try { var st = document.createElement('style'); st.textContent = '.gal{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important}.gal .card{padding:8px;display:grid;gap:6px;align-content:start}.gal img,.gal .pdf{width:100%;height:110px;object-fit:cover;border-radius:10px;background:var(--bg)}.gal .pdf{display:grid;place-items:center;font-weight:700;color:var(--soft)}.qthumb{width:54px;height:54px;object-fit:cover;border-radius:8px;background:var(--bg)}.qt input,.qt select{border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card);min-height:36px;width:100%;min-width:110px}'; document.head.appendChild(st) } catch (e) { }

  function fold(s) { return window.LIBSCAN ? LIBSCAN.fold(s) : String(s).toLowerCase() }
  function tag(c, t) { return '<span class="tag ' + c + '">' + esc(t) + '</span>' }
  function detect(name, rel) {
    var t = ' ' + fold((rel || '') + ' ' + name).replace(/[^a-z0-9]+/g, ' ') + ' ', has = function (arr) { return arr.some(function (k) { return t.indexOf(' ' + k + ' ') >= 0 || (k.length >= 5 && t.indexOf(k) >= 0) }) };
    var thu = has(['voucher', 'to roi', 'ctkm', 'khuyen mai', 'uu dai', 'combo', 'goi tiem', 'qua tang', 'giam gia', 'sale']) ? 'CTKM_VOUCHER' : has(['bau', 'thai', 'cam nang', 'sau sinh', 'me va be', 'me bau']) ? 'CAM_NANG_BAU' : 'VACCINE_DOI_TUONG';
    var cd = ''; VOCAB.some(function (v) { if (has(v[1])) { cd = v[0]; return true } return false });
    var nhom = has(['bau', 'thai', 'me bau']) ? 'BAU' : has(['tre lon', 'thanh thieu nien', '9 tuoi', 'vi thanh nien']) ? 'TRE_LON' : has(['nguoi lon', 'cao tuoi', 'truong thanh']) ? 'NGUOI_LON' : has(['nhi', 'tre em', 'so sinh', 'be ']) ? 'NHI' : 'TAT_CA';
    return { thu: thu, chu_de: cd, nhom: nhom, ten: String(name).replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() }
  }
  function sha(buf) { return crypto.subtle.digest('SHA-256', buf).then(function (h) { return [].slice.call(new Uint8Array(h)).map(function (b) { return ('0' + b.toString(16)).slice(-2) }).join('') }) }
  function thumb(file) {
    return new Promise(function (res) {
      if (file.type === 'application/pdf') return res(null); var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { try { var m = 150, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); var q = .7, d = c.toDataURL('image/jpeg', q); while (d.length > 38000 && q > .3) { q -= .1; d = c.toDataURL('image/jpeg', q) } URL.revokeObjectURL(url); res(d.length <= 40000 ? d : null) } catch (e) { res(null) } };
      im.onerror = function () { URL.revokeObjectURL(url); res(null) }; im.src = url
    })
  }
  function loadFiles() { if (IM.loading) return; IM.loading = true; return rest('lib_files?select=*&order=thoi_gian.desc&limit=500').then(function (a) { IM.files = a; IM.loading = false; render() }, function (e) { IM.loading = false; IM.files = IM.files || []; fail(e); render() }) }
  function mimeOf(f) { return ALLOWED[f.type] ? f.type : EXT[(f.name.split('.').pop() || '').toLowerCase()] || '' }

  /* ---------- nhận file ---------- */
  function addFiles(items) {
    var list = items.filter(function (x) { return x.file }); if (!list.length) return; IM.busy = true; var total = list.length, done = 0;
    function next() {
      if (!list.length) { IM.busy = false; IM.prog = ''; render(); return }
      var it = list.shift(), f = it.file, mime = mimeOf(f), q = { id: 'q' + (++IM.n), file: f, rel: it.rel || '', mime: mime, size: f.size, inc: true, err: '', dup: '', thumb: null }; IM.prog = 'Đang đọc ' + (++done) + '/' + total + '…'; var d = detect(f.name, q.rel); q.ten = d.ten; q.thu = d.thu; q.chu_de = d.chu_de; q.nhom = d.nhom;
      if (!mime) { q.err = 'Định dạng không hỗ trợ (chỉ JPG, PNG, WEBP, PDF)'; q.inc = false; IM.queue.push(q); return next() }
      if (f.size > 10485760) { q.err = 'Quá 10 MB'; q.inc = false; IM.queue.push(q); return next() }
      f.arrayBuffer().then(sha).then(function (h) { q.sha = h; var ex = (IM.files || []).filter(function (x) { return x.sha256 === h && x.dang_dung === 'CO' })[0] || null; if (ex) q.dup = 'Trùng với "' + ex.ten + '" đã có trong kho'; else if (IM.queue.some(function (o) { return o.sha === h })) q.dup = 'Trùng với file khác trong danh sách này'; if (q.dup) q.inc = false; return thumb(f) }).then(function (t) { q.thumb = t; IM.queue.push(q); if (done % 5 === 0) render(); next() }, function () { q.err = 'Không đọc được file'; q.inc = false; IM.queue.push(q); next() })
    }
    next(); render()
  }
  function walk(entry, path, out) {
    return new Promise(function (res) {
      if (entry.isFile) entry.file(function (f) { out.push({ file: f, rel: path }); res() }, function () { res() });
      else { var rd = entry.createReader(), all = []; (function more() { rd.readEntries(function (es) { if (!es.length) { Promise.all(all.map(function (e) { return walk(e, path + '/' + e.name, out) })).then(res); return } all = all.concat([].slice.call(es)); more() }, function () { res() }) })() }
    })
  }
  function onDrop(e) {
    var dt = e.dataTransfer, out = [], ps = []; if (dt && dt.items && dt.items.length && dt.items[0].webkitGetAsEntry) { [].slice.call(dt.items).forEach(function (it) { var en = it.webkitGetAsEntry && it.webkitGetAsEntry(); if (en) ps.push(walk(en, en.name, out)) }); Promise.all(ps).then(function () { addFiles(out) }) }
    else if (dt && dt.files) addFiles([].slice.call(dt.files).map(function (f) { return { file: f, rel: '' } }))
  }

  /* ---------- tải lên ---------- */
  function upload() {
    var todo = IM.queue.filter(function (q) { return q.inc && !q.err }); if (!todo.length || IM.busy) return; IM.busy = true; var ok = 0, bad = [], n = 0;
    todo.reduce(function (p, q) {
      return p.then(function () {
        IM.prog = 'Đang tải lên ' + (++n) + '/' + todo.length + '…'; render(); var safe = fold(q.file.name).replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file', path = 'files/' + Date.now().toString(36) + (Math.random().toString(36).slice(2, 6)) + '-' + safe;
        return tok().then(function (t) { return fetch(URL_ + '/storage/v1/object/lib-files/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': q.mime, 'cache-control': '3600' }, body: q.file }) }).then(function (r) { if (!r.ok) return r.text().then(function (x) { throw { message: 'Kho lưu trữ từ chối (' + r.status + ')' } }) })
          .then(function () { return rpc('u_file_add', { p_ten: q.ten, p_ten_file: q.file.name, p_thu_muc: q.thu, p_chu_de: q.chu_de, p_nhom: q.nhom, p_mo_ta: q.rel || '', p_mime: q.mime, p_kich_thuoc: q.size, p_sha: q.sha, p_duong_dan: path, p_anh_nho: q.thumb, p_cho_trung: false, p_req: rid() }).catch(function (e) { tok().then(function (t) { fetch(URL_ + '/storage/v1/object/lib-files/' + path, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }) }); throw e }) })
          .then(function () { ok++; q.done = true }, function (e) { bad.push(q.ten + ': ' + ((e && e.message) || (e && e.code) || 'lỗi')); q.err = (e && e.message) || 'Lỗi'; q.inc = false })
      })
    }, Promise.resolve()).then(function () { IM.busy = false; IM.prog = ''; IM.queue = IM.queue.filter(function (q) { return !q.done }); toast('Đã tải lên ' + ok + ' file' + (bad.length ? ', ' + bad.length + ' file lỗi: ' + bad[0] : ''), 0, bad.length ? 1 : 0); return loadFiles() })
  }

  /* ---------- giao diện ---------- */
  function select(name, opts, val, attr) { return '<select ' + attr + '>' + Object.keys(opts).map(function (k) { return '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(opts[k]) + '</option>' }).join('') + '</select>' }
  function page() {
    if (IM.files === null) return '<div class="card empty">Đang tải kho ảnh…</div>';
    var h = '<div class="card"><h2>Tải ảnh, tờ rơi, voucher <span class="pill">tự nhận diện từ tên file và tên thư mục</span></h2><div id="im-drop" style="border:2px dashed var(--line);border-radius:16px;padding:18px;text-align:center;background:var(--bg)"><div style="font-weight:600">Kéo thả ảnh/PDF hoặc cả thư mục vào đây</div><div class="meta" style="margin:4px 0 10px">JPG, PNG, WEBP, PDF, tối đa 10 MB mỗi file. App đoán thư mục (Vaccine theo đối tượng / Cẩm nang bầu / Khuyến mãi & voucher), chủ đề vaccine và nhóm đối tượng; anh xem và sửa trước khi tải lên. File trùng hệt file đã có sẽ bị bỏ qua.</div><div class="row" style="justify-content:center;flex-wrap:wrap"><label class="btn b2" style="cursor:pointer">' + ic('upload') + 'Chọn ảnh/PDF<input type="file" id="im-file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,image/*,application/pdf" hidden></label><label class="btn b3" style="cursor:pointer">Chọn cả thư mục<input type="file" id="im-dir" webkitdirectory multiple hidden></label></div>' + (IM.prog ? '<div class="meta" style="margin-top:8px">' + esc(IM.prog) + '</div>' : '') + '</div></div>';
    if (IM.queue.length) {
      var inc = IM.queue.filter(function (q) { return q.inc && !q.err }).length, THs = {}; Object.keys(THU).forEach(function (k) { THs[k] = THU[k] });
      h += '<div class="card"><h2>Xem trước và xác nhận <span class="pill">' + IM.queue.length + ' file · ' + inc + ' sẽ tải lên</span></h2><datalist id="im-cd">' + VOCAB.map(function (v) { return '<option value="' + esc(v[0]) + '">' }).join('') + '</datalist><div class="tw qt"><table><thead><tr><th></th><th>Ảnh</th><th>Tên hiển thị</th><th>Thư mục</th><th>Chủ đề / vaccine</th><th>Nhóm đối tượng</th><th>Kết quả</th></tr></thead><tbody>' + IM.queue.map(function (q) {
        return '<tr><td><input type="checkbox" data-iq="' + q.id + '" data-f="inc" ' + (q.inc && !q.err ? 'checked' : '') + (q.err ? ' disabled' : '') + ' style="width:20px;height:20px"></td><td>' + (q.thumb ? '<img class="qthumb" src="' + q.thumb + '">' : '<div class="qthumb" style="display:grid;place-items:center;font-size:11px;color:var(--soft)">' + (q.mime === 'application/pdf' ? 'PDF' : '—') + '</div>') + '</td><td><input data-iq="' + q.id + '" data-f="ten" value="' + esc(q.ten) + '"><small>' + esc(q.rel || q.file.name) + '</small></td><td>' + select('', THU, q.thu, 'data-iq="' + q.id + '" data-f="thu"') + '</td><td><input list="im-cd" data-iq="' + q.id + '" data-f="chu_de" value="' + esc(q.chu_de) + '" placeholder="chưa nhận ra"></td><td>' + select('', NHOM, q.nhom, 'data-iq="' + q.id + '" data-f="nhom"') + '</td><td>' + (q.err ? tag('t-bad', q.err) : q.dup ? tag('t-late', q.dup) : tag('t-ok', 'Sẵn sàng')) + '</td></tr>'
      }).join('') + '</tbody></table></div><div class="acts" style="margin-top:10px"><button class="btn b1" id="im-up"' + (inc && !IM.busy ? '' : ' disabled') + '>Tải lên ' + inc + ' file</button><button class="btn b3" id="im-clear"' + (IM.busy ? ' disabled' : '') + '>Xóa danh sách</button></div></div>'
    }
    var all = IM.files, cnt = function (k) { return all.filter(function (f) { return (!k || f.thu_muc === k) && (IM.hidden || f.dang_dung === 'CO') }).length }, q = fold(IM.q);
    var L = all.filter(function (f) { return (!IM.thu || f.thu_muc === IM.thu) && (IM.hidden || f.dang_dung === 'CO') && (!q || fold(f.ten + ' ' + (f.chu_de || '') + ' ' + (f.ten_file || '')).indexOf(q) >= 0) });
    h += '<div class="top tbar" style="flex-wrap:wrap"><div class="search">' + ic('search') + '<input id="im-q" placeholder="Tìm theo tên, chủ đề…" value="' + esc(IM.q) + '"></div><label class="row" style="cursor:pointer"><input type="checkbox" id="im-hid" ' + (IM.hidden ? 'checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span class="meta">Hiện cả ảnh đã ẩn</span></label></div>';
    h += '<div class="chips">' + [['', 'Tất cả']].concat(Object.keys(THU).map(function (k) { return [k, THU[k]] })).map(function (x) { return '<button class="chip ' + (IM.thu === x[0] ? 'on' : '') + '" data-imt="' + x[0] + '">' + esc(x[1]) + '<em>' + cnt(x[0]) + '</em></button>' }).join('') + '</div>';
    h += '<div class="list gal">' + (L.length ? L.map(function (f) { return '<div class="card"' + (f.dang_dung === 'KHONG' ? ' style="opacity:.55"' : '') + '>' + (f.anh_nho ? '<img src="' + f.anh_nho + '" alt="">' : '<div class="pdf">' + (f.mime === 'application/pdf' ? 'PDF' : 'FILE') + '</div>') + '<b style="font-size:14px;line-height:1.3">' + esc(f.ten) + '</b><div>' + tag('t-new', THU[f.thu_muc] || f.thu_muc) + (f.chu_de ? tag('t-today', f.chu_de) : '') + (f.nhom ? tag('t-new', NHOM[f.nhom]) : '') + (f.dang_dung === 'KHONG' ? tag('t-bad', 'đã ẩn') : '') + '</div><div class="row" style="flex-wrap:wrap"><button class="btn b3" data-imv="' + f.id + '" style="min-height:34px;font-size:13px;padding:0 10px">Xem</button><button class="btn b3" data-ime="' + f.id + '" style="min-height:34px;font-size:13px;padding:0 10px">Sửa</button><button class="btn b3" data-imh="' + f.id + '" style="min-height:34px;font-size:13px;padding:0 10px">' + (f.dang_dung === 'CO' ? 'Ẩn' : 'Hiện') + '</button><button class="btn b3" data-imd="' + f.id + '" style="min-height:34px;font-size:13px;padding:0 10px" aria-label="Xóa">✕</button></div></div>' }).join('') : '<div class="card empty" style="grid-column:1/-1">Chưa có ảnh nào. Kéo ảnh vào khung phía trên.</div>') + '</div>';
    return h
  }
  function byId(id) { return (IM.files || []).filter(function (f) { return f.id === id })[0] }
  function view(f) {
    var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:720px;border-radius:22px 22px 0 0;padding:16px;max-height:94vh;overflow:auto;text-align:center"><div class="row2"><h2 style="margin:0;font-size:17px">' + esc(f.ten) + '</h2><button class="btn b3" id="v-x" style="min-height:38px">Quay lại</button></div><div id="v-b" class="meta" style="padding:30px">Đang mở…</div></div>'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; d.querySelector('#v-x').onclick = function () { d.remove() };
    fileBlob(f).then(function (b) { var u = URL.createObjectURL(b), box = d.querySelector('#v-b'); box.style.padding = '10px 0'; box.innerHTML = f.mime === 'application/pdf' ? '<a class="btn b1" href="' + u + '" target="_blank" rel="noopener">Mở PDF</a>' : '<img src="' + u + '" style="max-width:100%;max-height:70vh;border-radius:12px">' }, function (e) { d.querySelector('#v-b').textContent = (e && e.message) || 'Không mở được file.' })
  }
  function edit(f) {
    var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:18px"><h2 style="font-size:18px;margin:0 0 10px">Sửa thông tin</h2><label class="field">Tên hiển thị<input id="e-ten" value="' + esc(f.ten) + '"></label><div class="form2" style="margin-top:0"><div><label class="meta">Thư mục</label>' + select('', THU, f.thu_muc, 'id="e-thu"') + '</div><div><label class="meta">Nhóm đối tượng</label>' + select('', NHOM, f.nhom || '', 'id="e-nhom"') + '</div><div style="grid-column:1/-1"><label class="meta">Chủ đề / vaccine</label><input id="e-cd" list="im-cd2" value="' + esc(f.chu_de || '') + '"><datalist id="im-cd2">' + VOCAB.map(function (v) { return '<option value="' + esc(v[0]) + '">' }).join('') + '</datalist></div><div style="grid-column:1/-1"><label class="meta">Ghi chú</label><input id="e-mt" value="' + esc(f.mo_ta || '') + '"></div></div><div class="acts" style="margin-top:12px"><button class="btn b3" id="e-x" style="flex:1">Hủy</button><button class="btn b1" id="e-ok" style="flex:1.4">Lưu</button></div></div>'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; d.querySelector('#e-x').onclick = function () { d.remove() };
    d.querySelector('#e-ok').onclick = function () { var b = d.querySelector('#e-ok'); b.disabled = true; save(f, { p_ten: d.querySelector('#e-ten').value, p_thu_muc: d.querySelector('#e-thu').value, p_chu_de: d.querySelector('#e-cd').value, p_nhom: d.querySelector('#e-nhom').value, p_mo_ta: d.querySelector('#e-mt').value }).then(function () { d.remove(); toast('Đã lưu') }, function (e) { b.disabled = false; fail(e) }) }
  }
  function save(f, patch) { var o = { p_id: f.id, p_ten: f.ten, p_thu_muc: f.thu_muc, p_chu_de: f.chu_de || '', p_nhom: f.nhom || '', p_mo_ta: f.mo_ta || '', p_dang_dung: f.dang_dung, p_req: rid() }; for (var k in patch) o[k] = patch[k]; return rpc('u_file_update', o).then(function () { return loadFiles() }) }
  function del(f) {
    hoi('Xóa hẳn "' + f.ten + '"? Không hoàn tác được. (Nếu chỉ muốn tạm không dùng, bấm Ẩn.)', { ok: 'Xóa hẳn', xau: 1 }).then(function (y) { if (!y) return; rpc('u_file_delete', { p_id: f.id, p_req: rid() }).then(function (r) { tok().then(function (t) { fetch(URL_ + '/storage/v1/object/lib-files/' + r.duong_dan, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }) }); toast('Đã xóa'); return loadFiles() }, fail) })
  }
  function bind(on) {
    if (IM.files === null && !IM.loading) loadFiles();
    var dz = document.getElementById('im-drop'); if (dz) { ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.style.borderColor = 'var(--teal)'; dz.style.background = 'var(--tint)' }) }); ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.style.borderColor = 'var(--line)'; dz.style.background = 'var(--bg)' }) }); dz.addEventListener('drop', onDrop) }
    on('#im-file', 'onchange', function (x) { addFiles([].slice.call(x.files).map(function (f) { return { file: f, rel: '' } })) });
    on('#im-dir', 'onchange', function (x) { addFiles([].slice.call(x.files).map(function (f) { return { file: f, rel: f.webkitRelativePath || '' } })) });
    on('#im-up', 'onclick', upload); on('#im-clear', 'onclick', function () { IM.queue = []; render() });
    [].slice.call(document.querySelectorAll('[data-iq]')).forEach(function (el) { el.onchange = function () { var q = IM.queue.filter(function (x) { return x.id === el.dataset.iq })[0]; if (!q) return; var k = el.dataset.f; if (k === 'inc') { q.inc = el.checked; var b = document.getElementById('im-up'); if (b) { var n = IM.queue.filter(function (x) { return x.inc && !x.err }).length; b.disabled = !n; b.textContent = 'Tải lên ' + n + ' file' } } else q[k] = el.value } });
    on('#im-q', 'oninput', function (x) { IM.q = x.value; var p = x.selectionStart; render(); var n = document.getElementById('im-q'); if (n) { n.focus(); n.setSelectionRange(p, p) } }); on('#im-hid', 'onchange', function (x) { IM.hidden = x.checked; render() });
    [].slice.call(document.querySelectorAll('[data-imt]')).forEach(function (b) { b.onclick = function () { IM.thu = b.dataset.imt; render() } });
    [].slice.call(document.querySelectorAll('[data-imv]')).forEach(function (b) { b.onclick = function () { view(byId(b.dataset.imv)) } });
    [].slice.call(document.querySelectorAll('[data-ime]')).forEach(function (b) { b.onclick = function () { edit(byId(b.dataset.ime)) } });
    [].slice.call(document.querySelectorAll('[data-imh]')).forEach(function (b) { b.onclick = function () { var f = byId(b.dataset.imh); save(f, { p_dang_dung: f.dang_dung === 'CO' ? 'KHONG' : 'CO' }).then(function () { toast(f.dang_dung === 'CO' ? 'Đã ẩn' : 'Đã hiện') }, fail) } });
    [].slice.call(document.querySelectorAll('[data-imd]')).forEach(function (b) { b.onclick = function () { del(byId(b.dataset.imd)) } })
  }
  return { page: page, bind: bind, state: IM, detect: detect, addFiles: addFiles }
})();

;

/* ===== asm-admin.js ===== */
/* ASM – NHÂN SỰ & TÀI KHOẢN, THƯ VIỆN (mẫu tin, khuyến mãi), PHÁC ĐỒ (vaccine theo tuổi). Mở rộng ASM trong asm.js.
 * Thư viện = "NÓI GÌ" (câu chữ). Phác đồ = "KHI NÀO" (vaccine nào tới tuổi nào). Hai bên gặp nhau ở màn Gợi ý tin nhắn của nhân viên.
 * Mọi ghi qua hàm RPC của cơ sở dữ liệu (chỉ ASM gọi được). Dữ liệu mẫu và câu chữ là DỮ LIỆU GIẢ để thử. */
(function () {
  var X = ASM.X, U = X.u, head = U.head, sel = U.sel, ST = U.ST;
  IC.shield = '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>';
  var VAI = { QUAN_LY: 'Quản lý', NHAN_VIEN: 'Nhân viên' }, TT = { HOAT_DONG: 'Đang hoạt động', NGUNG: 'Đã khóa' };
  var AS = { tk: { shop: '', st: 'HOAT_DONG', q: '', nosdt: false }, tl: { tab: 'kho', nhom: '', st: 'ACTIVE', q: '' }, pd: { tv: '3', tu: '30', tg: '' } };
  var NHOM = { KH_MOI: 'KH mới', CSKH_SAU_TIEM: 'CSKH sau tiêm', BAU_NHI: 'Bầu – Nhi', CHUNG: 'Chung', NGUY_CO: 'Nguy cơ', GOI: 'Lời nói khi gọi' };
  var BUOC = { D: 'D', D1: 'D+1', D3: 'D+3', D7: 'D+7', TRE: 'Trễ lịch' };
  var TPLST = { DANG_DUNG: ['t-ok', 'Đang dùng'], CHO_DUYET: ['t-late', 'Chờ duyệt'], DA_THAY: ['t-new', 'Đã thay'], NGUNG_DUNG: ['t-bad', 'Ngừng dùng'] };
  var UNIT = { ngay: 1, tuan: 7, thang: 30, nam: 365 };

  function modal() { var d = document.createElement('div'); d.className = 'modal'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; return d }
  function sheet(d, inner, w) { d.innerHTML = '<div class="card" style="width:100%;max-width:' + (w || 560) + 'px;border-radius:22px 22px 0 0;padding:18px;max-height:92vh;overflow:auto">' + inner + '</div>' }
  function q(d, s) { return d.querySelector(s) }
  function done(msg) { toast(msg); return load(true).then(render) }
  function genPw() { var a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = '', b = new Uint32Array(10); (window.crypto || window.msCrypto).getRandomValues(b); for (var i = 0; i < 10; i++) o += a[b[i] % a.length]; return o + '7' }
  function tag(cls, t) { return '<span class="tag ' + cls + '">' + esc(t) + '</span>' }
  function accs() { return Object.keys(D.acc).map(function (k) { return D.acc[k] }).filter(function (a) { return a.vai_tro !== 'ASM' }) }
  function openN(ma) { return D.turns.filter(function (t) { return t.ma_tk_nhan === ma && open_(t) }).length }
  function fph(s) { s = String(s || ''); return /^0\d{9}$/.test(s) ? s.slice(0, 4) + ' ' + s.slice(4, 7) + ' ' + s.slice(7) : s }
  function qlList(shopId) { return accs().filter(function (a) { return a.vai_tro === 'QUAN_LY' && a.id_shop === shopId && a.trang_thai === 'HOAT_DONG' }) }
  function fdt(x) { if (!x) return ''; var d = new Date(x); return isNaN(d) ? '' : d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }

  /* ================= NHÂN SỰ & TÀI KHOẢN ================= */
  // Mật khẩu hiện cho ASM (SQL 025): chỉ hiện khi còn khớp mật khẩu đăng nhập hiện tại
  var MK = null, MKat = 0, MKbusy = false;
  function mkGet() {
    if (MKbusy || Date.now() - MKat < 60000) return; MKbusy = true;
    rpc('u_asm_mk_list', {}).then(function (r) { var m = {}; (r || []).forEach(function (x) { m[x.ma_tk] = x }); MK = m; MKat = Date.now(); MKbusy = false; if (S.page === 'a_tk') render() },
      function () { MK = { __err: 1 }; MKat = Date.now(); MKbusy = false; if (S.page === 'a_tk') render() })
  }
  function mkSave(ma, pw, nguon) { return rpc('u_asm_luu_mk', { p_ma_tk: ma, p_mat_khau: pw, p_nguon: nguon }).then(function () { MKat = 0 }, function (e) { MKat = 0; toast('Đã đặt mật khẩu nhưng chưa lưu được để hiện ở Nhân sự: ' + ((e && e.message) || 'lỗi'), 0, 1) }) }
  window.ASMMK = { save: mkSave };
  function mkCell(a) {
    var x = MK && MK[a.ma_tk], doi = a.mk_doi_luc ? tag('t-ok', 'Đã đổi') + '<small>' + esc(fdt(a.mk_doi_luc)) + '</small>' : '<span class="tag t-late">Chưa đổi</span>';
    if (x && x.khop && x.mat_khau) return '<td class="nl mk mkp"><b class="mkv">' + esc(x.mat_khau) + '</b><span class="mks">' + (x.nguon === 'TU_DOI' ? 'Tự đổi' : 'ASM đặt') + ' ' + esc(fdt(x.cap_nhat_luc)) + '</span></td>';
    if (x && !x.khop) return '<td class="nl mk mkp"><span class="tag t-late">Không khớp</span><span class="mks">Đã đổi ở nơi khác, bấm Mật khẩu để đặt lại</span></td>';
    if (MK && !MK.__err) return '<td class="nl mk mkp">' + doi + '<span class="mks">Chưa lưu, bấm Mật khẩu để đặt</span></td>';
    return '<td class="nl mk">' + doi + '</td>'
  }
  function tkRow(a) {
    var n = openN(a.ma_tk), bs = 'style="min-height:36px;font-size:13px"';
    return '<tr><td class="rh"><b>' + esc(a.ho_ten) + '</b><small>' + esc(a.email) + '</small></td><td class="nl">' + (a.vai_tro === 'QUAN_LY' ? tag('t-today', 'Quản lý') : 'Nhân viên') + '</td><td class="rp" data-label="SĐT">' + (a.sdt ? esc(fph(a.sdt)) : '<span class="tag t-late">Chưa có</span>') + '</td><td data-label="Đang giữ">' + (n ? n + ' lượt mở' : '–') + '</td><td class="nl">' + (a.trang_thai === 'HOAT_DONG' ? tag('t-ok', 'Hoạt động') : tag('t-bad', 'Đã khóa')) + '</td>' + mkCell(a) + '<td data-label="Đăng nhập gần nhất">' + (a.dang_nhap_luc ? esc(fdt(a.dang_nhap_luc)) : '<span class="meta">Chưa đăng nhập</span>') + '</td><td class="ra"><div class="row" style="flex-wrap:wrap"><button class="btn b3" data-tkedit="' + esc(a.ma_tk) + '" ' + bs + '>Sửa</button><button class="btn b3" data-tkpw="' + esc(a.ma_tk) + '" ' + bs + '>Mật khẩu</button><button class="btn b3" data-tklock="' + esc(a.ma_tk) + '" ' + bs + '>' + (a.trang_thai === 'HOAT_DONG' ? 'Khóa' : 'Mở khóa') + '</button><button class="btn b3" data-tkdel="' + esc(a.ma_tk) + '" style="min-height:36px;font-size:13px;color:var(--bad)">Xóa</button></div></td></tr>'
  }
  function pgTk() {
    mkGet();
    var f = AS.tk, SH = U.shops(), ql = f.q.trim().toLowerCase(); f.open = f.open || {};
    var L = accs().filter(function (a) { return (!f.shop || a.id_shop === f.shop) && (!f.st || a.trang_thai === f.st) && (!f.nosdt || !a.sdt) && (!ql || (a.ho_ten + ' ' + a.email).toLowerCase().indexOf(ql) >= 0) })
      .sort(function (a, b) { return (a.vai_tro === b.vai_tro ? a.ho_ten.localeCompare(b.ho_ten) : a.vai_tro === 'QUAN_LY' ? -1 : 1) });
    var cnt = { '': accs().length, HOAT_DONG: 0, NGUNG: 0 }; accs().forEach(function (a) { cnt[a.trang_thai] = (cnt[a.trang_thai] || 0) + 1 });
    var h = head('Nhân sự & tài khoản', 'Tạo tài khoản, đổi Shop, chọn Quản lý cho từng Shop (một Shop có thể có nhiều Quản lý), khóa hoặc mở, xóa, đặt lại mật khẩu. Chỉ ASM làm được.', '<button class="btn b1" id="tk-new" aria-label="Thêm tài khoản">+<span class="bt"> Thêm tài khoản</span></button>');
    h += '<div class="tbar2"><div class="search">' + ic('search') + '<input id="tk-q" placeholder="Tìm tên, email…" value="' + esc(f.q) + '"></div>' + sel('tk-shop', [['', 'Tất cả Shop']].concat(SH.map(function (s) { return [s.id_shop, s.ten_shop] })), f.shop) + '</div>';
    var noS = accs().filter(function (a) { return a.trang_thai === 'HOAT_DONG' && !a.sdt }).length;
    h += '<div class="chips">' + [['HOAT_DONG', 'Đang hoạt động'], ['NGUNG', 'Đã khóa'], ['', 'Tất cả']].map(function (x) { return '<button class="chip ' + (f.st === x[0] ? 'on' : '') + '" data-tkst="' + x[0] + '">' + x[1] + '<em>' + (cnt[x[0]] || 0) + '</em></button>' }).join('') + '<button class="chip ' + (f.nosdt ? 'on' : '') + '" data-tknosdt="1" title="Người chưa có SĐT thì tin nhắn của họ thiếu số liên hệ">Chưa có SĐT<em>' + noS + '</em></button></div>';
    var hc = window.ASMHR ? ASMHR.card() : '';
    h += '<details class="hrbox" id="hrbox"' + (f.hrOpen || /id="hr-go"/.test(hc) ? ' open' : '') + '><summary>' + ic('upload') + 'Nạp danh sách nhân sự từ file Excel/CSV</summary>' + hc + '</details>';
    var byShop = {}; L.forEach(function (a) { (byShop[a.id_shop] = byShop[a.id_shop] || []).push(a) });
    var filt = !!(f.q || f.nosdt), shown = SH.filter(function (s) { return (!f.shop || s.id_shop === f.shop) && (byShop[s.id_shop] || (!f.q && !f.nosdt)) });
    h += '<div class="shgs">' + shown.map(function (s) {
      var ms = qlList(s.id_shop), ps = byShop[s.id_shop] || [], o = f.open[s.id_shop], open = o != null ? o : ((filt && ps.length > 0) || f.shop === s.id_shop);
      return '<details class="shg" data-s="' + esc(s.id_shop) + '"' + (open ? ' open' : '') + '><summary><span class="shn1"><b>' + esc(s.ten_shop) + '</b><small>' + (ms.length ? 'Quản lý: ' + ms.map(function (m) { return esc(m.ho_ten) }).join(', ') : '<span class="tag t-late">Chưa có Quản lý</span>') + '</small></span><span class="shcnt">' + ps.length + ' người</span></summary><div class="shb"><div class="shbt"><button class="btn b3" data-setql="' + esc(s.id_shop) + '" style="min-height:36px;font-size:13px">Chọn Quản lý</button>' + (accs().some(function (a) { return a.id_shop === s.id_shop }) ? '<button class="btn b3" data-delshop="' + esc(s.id_shop) + '" style="min-height:36px;font-size:13px;color:var(--bad)">Xóa cả Shop</button>' : '<button class="btn b3" data-delshoprow="' + esc(s.id_shop) + '" style="min-height:36px;font-size:13px;color:var(--bad)">Xóa Shop</button>') + '</div>' +
        (ps.length ? '<div class="tw"><table class="rt rta" data-nopg><thead><tr><th>Họ tên</th><th>Vai trò</th><th>SĐT</th><th>Đang giữ</th><th>Trạng thái</th><th>Mật khẩu</th><th>Đăng nhập gần nhất</th><th style="min-width:270px"></th></tr></thead><tbody>' + ps.map(tkRow).join('') + '</tbody></table></div>' : '<div class="meta" style="padding:6px 2px 10px">Không có tài khoản phù hợp với bộ lọc.</div>') + '</div></details>'
    }).join('') + (shown.length ? '' : '<div class="card"><div class="meta">Không có Shop hoặc tài khoản phù hợp.</div></div>') + '</div>';
    return h
  }
  function creds(title, email, pw) {
    var d = modal(), url = location.origin + location.pathname, txt = 'Đăng nhập ' + BRAND.app + '\nLink: ' + url + '\nEmail: ' + email + '\nMật khẩu: ' + pw;
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">' + esc(title) + '</h2><div class="meta" style="margin-bottom:10px">Mật khẩu này cũng hiện ở cột Mật khẩu trong Nhân sự (chỉ ASM thấy). Gửi cho nhân viên và nhắc đổi mật khẩu ở mục Tài khoản.</div><div class="alert" style="display:block;font-size:15px;line-height:1.7"><div>Email: <b>' + esc(email) + '</b></div><div>Mật khẩu: <b style="font-size:18px;letter-spacing:.5px">' + esc(pw) + '</b></div></div><div class="acts" style="margin-top:8px"><button class="btn b1" id="cc">Chép thông tin đăng nhập</button><button class="btn b3" id="cx">Đóng</button></div>', 480);
    q(d, '#cc').onclick = function () { copy(txt); toast('Đã chép thông tin đăng nhập') }; q(d, '#cx').onclick = function () { d.remove() }
  }
  function accModal(a) {
    var isNew = !a, SH = U.shops(), m = { ho_ten: a ? a.ho_ten : '', email: a ? a.email : '', vai_tro: a ? a.vai_tro : 'NHAN_VIEN', id_shop: a ? a.id_shop : (ST.shop || (SH[0] || {}).id_shop || ''), trang_thai: a ? a.trang_thai : 'HOAT_DONG', mk: isNew ? genPw() : '', thay: false, sdt: a ? a.sdt || '' : '', shMa: '', shTen: '' }, d = modal();
    function draw() {
      var shopMoi = m.id_shop === '__new__';
      sheet(d, '<h2 style="font-size:18px;margin:0 0 10px">' + (isNew ? 'Thêm tài khoản' : 'Sửa tài khoản') + '</h2><div class="form2" style="margin-top:0"><div><label class="meta">Họ tên</label><input id="f-ten" value="' + esc(m.ho_ten) + '"></div><div><label class="meta">Email đăng nhập</label><input id="f-em" type="email" value="' + esc(m.email) + '"' + (isNew ? '' : ' disabled') + '></div><div><label class="meta">Vai trò</label>' + sel('f-vt', [['NHAN_VIEN', 'Nhân viên'], ['QUAN_LY', 'Quản lý']], m.vai_tro) + '</div><div><label class="meta">Shop</label>' + sel('f-sh', SH.map(function (s) { return [s.id_shop, s.ten_shop] }).concat([['__new__', '+ Tạo Shop mới…']]), m.id_shop) + '</div>' +
        (shopMoi ? '<div><label class="meta">Mã shop mới (3–20 chữ/số)</label><input id="f-shma" value="' + esc(m.shMa) + '" autocomplete="off"></div><div><label class="meta">Tên Shop mới</label><input id="f-shten" value="' + esc(m.shTen) + '" autocomplete="off"></div>' : '') +
        '<div style="grid-column:1/-1"><label class="meta">SĐT nhân viên (hiện trong chữ ký mọi tin nhắn gửi khách, 10 số)</label><input id="f-sdt" type="tel" inputmode="tel" placeholder="Ví dụ 0912345678" value="' + esc(m.sdt) + '" autocomplete="off"></div>' +
        (isNew ? '<div style="grid-column:1/-1"><label class="meta">Mật khẩu ban đầu (tối thiểu 8 ký tự)</label><div class="row"><input id="f-mk" value="' + esc(m.mk) + '" autocomplete="off"><button class="btn b3" id="f-gen" style="min-height:44px">Tạo ngẫu nhiên</button></div></div>' : '<div><label class="meta">Trạng thái</label>' + sel('f-tt', [['HOAT_DONG', 'Đang hoạt động'], ['NGUNG', 'Đã khóa']], m.trang_thai) + '</div>') + '</div>' +
        (!isNew && a.vai_tro !== m.vai_tro || !isNew && a.id_shop !== m.id_shop ? '<div class="ro" style="margin-top:10px">Lượt đang giữ vẫn giữ tên người này và vẫn ghi Shop lúc giao. Quản lý cũ của Shop sẽ không còn xem được nếu người này chuyển Shop.</div>' : '') +
        '<div class="acts" style="margin-top:12px"><button class="btn b3" id="f-x" style="flex:1">Hủy</button><button class="btn b1" id="f-ok" style="flex:1.4">' + (isNew ? 'Tạo tài khoản' : 'Lưu') + '</button></div>');
      q(d, '#f-ten').oninput = function (e) { m.ho_ten = e.target.value }; q(d, '#f-sdt').oninput = function (e) { m.sdt = e.target.value }; var em = q(d, '#f-em'); em.oninput = function (e) { m.email = e.target.value };
      q(d, '#f-vt').onchange = function (e) { m.vai_tro = e.target.value; m.thay = false; m.ho_ten = q(d, '#f-ten').value; m.email = em.value; draw() }; q(d, '#f-sh').onchange = function (e) { m.id_shop = e.target.value; m.thay = false; m.ho_ten = q(d, '#f-ten').value; m.email = em.value; draw() };
      var shma = q(d, '#f-shma'); if (shma) shma.oninput = function (e) { m.shMa = e.target.value }; var shten = q(d, '#f-shten'); if (shten) shten.oninput = function (e) { m.shTen = e.target.value };
      var tt = q(d, '#f-tt'); if (tt) tt.onchange = function (e) { m.trang_thai = e.target.value; m.ho_ten = q(d, '#f-ten').value; draw() };
      var mk = q(d, '#f-mk'); if (mk) { mk.oninput = function (e) { m.mk = e.target.value }; q(d, '#f-gen').onclick = function () { m.mk = genPw(); mk.value = m.mk } }
      q(d, '#f-x').onclick = function () { d.remove() };
      q(d, '#f-ok').onclick = function () {
        m.ho_ten = q(d, '#f-ten').value; m.email = em.value; if (mk) m.mk = mk.value; if (shma) m.shMa = shma.value; if (shten) m.shTen = shten.value;
        if (shopMoi && !/^[A-Za-z0-9]{3,20}$/.test(m.shMa.trim())) { fail({ message: 'Mã shop mới phải 3–20 chữ hoặc số.' }); return }
        if (shopMoi && !m.shTen.trim()) { fail({ message: 'Thiếu tên Shop mới.' }); return }
        var b = q(d, '#f-ok'); b.disabled = true;
        (shopMoi ? rpc('u_asm_shop_save', { p_ma_shop: m.shMa.trim(), p_ten_shop: m.shTen.trim(), p_req: rid() }) : Promise.resolve(null)).then(function (sres) {
          var idShop = sres ? sres.id_shop : m.id_shop;
          return isNew ? rpc('u_asm_account_create', { p_ho_ten: m.ho_ten, p_email: m.email, p_vai_tro: m.vai_tro, p_id_shop: idShop, p_mat_khau: m.mk, p_thay_ql: m.thay, p_req: rid(), p_sdt: m.sdt || null }) : rpc('u_asm_account_update', { p_ma_tk: a.ma_tk, p_ho_ten: m.ho_ten, p_vai_tro: m.vai_tro, p_id_shop: idShop, p_trang_thai: m.trang_thai, p_thay_ql: m.thay, p_req: rid(), p_sdt: m.sdt || '' })
        }).then(function (r) { d.remove(); if (isNew) { var pw0 = m.mk; creds('Đã tạo tài khoản', r.email, pw0); mkSave(r.ma_tk, pw0, 'ASM_TAO').then(function () { return load(true) }).then(render) } else done('Đã lưu' + (m.trang_thai === 'NGUNG' && r.luot_dang_giu ? '. Người này còn giữ ' + r.luot_dang_giu + ' lượt mở, hãy thu hồi hoặc giao lại ở mục Phân công.' : '')) }, function (e) { b.disabled = false; fail(e) })
      }
    }
    draw()
  }
  function pwAsm(a) {
    var d = modal(), pw = genPw();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Đặt lại mật khẩu</h2><div class="meta" style="margin-bottom:10px">' + esc(a.ho_ten) + ' · ' + esc(a.email) + '. Mật khẩu cũ sẽ không dùng được nữa.</div><label class="field">Mật khẩu mới (tối thiểu 8 ký tự)<div class="row"><input id="p-pw" value="' + esc(pw) + '" autocomplete="off" style="flex:1"><button class="btn b3" id="p-gen" style="min-height:44px">Tạo ngẫu nhiên</button></div></label><div class="acts"><button class="btn b3" id="p-x" style="flex:1">Hủy</button><button class="btn b1" id="p-ok" style="flex:1.4">Đặt lại</button></div>', 480);
    q(d, '#p-gen').onclick = function () { q(d, '#p-pw').value = genPw() }; q(d, '#p-x').onclick = function () { d.remove() };
    q(d, '#p-ok').onclick = function () { var v = q(d, '#p-pw').value, b = q(d, '#p-ok'); b.disabled = true; rpc('u_asm_account_reset_pw', { p_ma_tk: a.ma_tk, p_mat_khau: v, p_req: rid() }).then(function () { d.remove(); creds('Đã đặt lại mật khẩu', a.email, v); mkSave(a.ma_tk, v, 'ASM_DAT_LAI').then(function () { return load(true) }).then(render) }, function (e) { b.disabled = false; fail(e) }) }
  }
  function lockAsm(a) {
    var on = a.trang_thai === 'HOAT_DONG', n = openN(a.ma_tk), d = modal();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">' + (on ? 'Khóa tài khoản' : 'Mở khóa tài khoản') + '</h2><div class="meta" style="margin-bottom:10px">' + esc(a.ho_ten) + ' · ' + esc(a.email) + '</div>' + (on ? '<div class="ro">Người này sẽ không đăng nhập được nữa. ' + (n ? '<b>Đang giữ ' + n + ' lượt mở</b>: các lượt vẫn mang tên người này, hãy thu hồi hoặc giao lại ở mục Phân công.' : 'Hiện không giữ lượt mở nào.') + ' Lịch sử luôn được giữ.</div>' : '<div class="ro">Người này sẽ đăng nhập lại được với mật khẩu hiện tại.</div>') + '<div class="acts" style="margin-top:10px"><button class="btn b3" id="l-x" style="flex:1">Hủy</button><button class="btn b1" id="l-ok" style="flex:1.4">' + (on ? 'Xác nhận khóa' : 'Mở khóa') + '</button></div>', 480);
    q(d, '#l-x').onclick = function () { d.remove() };
    q(d, '#l-ok').onclick = function () { var b = q(d, '#l-ok'); b.disabled = true; rpc('u_asm_account_update', { p_ma_tk: a.ma_tk, p_ho_ten: a.ho_ten, p_vai_tro: a.vai_tro, p_id_shop: a.id_shop, p_trang_thai: on ? 'NGUNG' : 'HOAT_DONG', p_thay_ql: false, p_req: rid() }).then(function () { d.remove(); done(on ? 'Đã khóa ' + a.ho_ten : 'Đã mở khóa ' + a.ho_ten) }, function (e) { b.disabled = false; fail(e) }) }
  }
  function setQl(shopId) {
    var people = accs().filter(function (a) { return a.id_shop === shopId && a.trang_thai === 'HOAT_DONG' }).sort(function (a, b) { return a.vai_tro === b.vai_tro ? a.ho_ten.localeCompare(b.ho_ten) : a.vai_tro === 'QUAN_LY' ? -1 : 1 }), d = modal();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Chọn Quản lý · ' + esc(shopName(shopId)) + '</h2><div class="meta" style="margin-bottom:10px">Tick những người làm Quản lý của Shop này. Một Shop có thể có nhiều Quản lý. Bỏ tick = chuyển người đó về Nhân viên.</div>' + (people.length ? '<div style="display:grid;gap:6px;margin-bottom:10px">' + people.map(function (a) { return '<label class="row" style="cursor:pointer"><input type="checkbox" data-qw="' + esc(a.ma_tk) + '"' + (a.vai_tro === 'QUAN_LY' ? ' checked' : '') + '><span><b>' + esc(a.ho_ten) + '</b><small style="display:block">' + esc(a.email) + '</small></span></label>' }).join('') + '</div>' : '<div class="ro">Shop này chưa có ai. Hãy thêm tài khoản trước.</div>') + '<div class="acts"><button class="btn b3" id="q-x" style="flex:1">Hủy</button>' + (people.length ? '<button class="btn b1" id="q-ok" style="flex:1.4">Lưu</button>' : '') + '</div>', 480);
    q(d, '#q-x').onclick = function () { d.remove() };
    var ok = q(d, '#q-ok'); if (ok) ok.onclick = function () {
      var chg = people.map(function (a) { return { a: a, on: q(d, '[data-qw="' + a.ma_tk + '"]').checked } }).filter(function (x) { return x.on !== (x.a.vai_tro === 'QUAN_LY') });
      if (!chg.length) { d.remove(); return } ok.disabled = true;
      chg.reduce(function (p, x) { return p.then(function () { return rpc('u_asm_account_update', { p_ma_tk: x.a.ma_tk, p_ho_ten: x.a.ho_ten, p_vai_tro: x.on ? 'QUAN_LY' : 'NHAN_VIEN', p_id_shop: x.a.id_shop, p_trang_thai: 'HOAT_DONG', p_thay_ql: false, p_req: rid() }) }) }, Promise.resolve())
        .then(function () { d.remove(); done('Đã cập nhật Quản lý của ' + shopName(shopId)) }, function (e) { ok.disabled = false; fail(e) })
    }
  }
  function matSauXoa(x) {
    var mat = [];
    if (x.data_luot) mat.push(x.data_luot + ' lượt Data TCQG (' + x.data_khach + ' khách)');
    if (x.coc_phieu) mat.push(x.coc_phieu + ' phiếu cọc');
    if (x.kc_dang_cham) mat.push(x.kc_dang_cham + ' khách cũ đang chăm (' + x.kc_khach + ' khách)');
    return mat
  }
  function delAsm(a) {
    var n = openN(a.ma_tk), d = modal();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Xóa tài khoản</h2><div class="meta" style="margin-bottom:10px">' + esc(a.ho_ten) + ' · ' + esc(a.email) + '</div><div class="meta">Đang tính số liệu sẽ mất…</div>', 480);
    rpc('u_asm_tk_xoa_xem', { p_ma_tk: a.ma_tk }).then(function (x) {
      var mat = matSauXoa(x), giuThem = x.kc_da_nhap_rieng ? ' ' + x.kc_da_nhap_rieng + ' khách cũ do người này nhập nhưng người khác đang chăm sẽ được <b>giữ lại</b> (chỉ đổi người nhập).' : '';
      sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Xóa tài khoản</h2><div class="meta" style="margin-bottom:10px">' + esc(a.ho_ten) + ' · ' + esc(a.email) + '</div>' +
        (n ? '<div class="ro">Đang giữ ' + n + ' lượt mở.</div>' : '') +
        '<div class="err">Xóa hẳn tài khoản này, <b>không hoàn tác được</b>. Người này sẽ không đăng nhập được nữa.' + (mat.length ? ' Mất luôn: ' + mat.join(', ') + ' — cả lịch sử gọi, nhắn, kết quả.' : ' Người này chưa có dữ liệu gì để mất.') + giuThem + '</div>' +
        '<label class="gf">Gõ chữ XOA HAN để xác nhận<input id="x-go" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>' +
        '<div class="acts" style="margin-top:10px"><button class="btn b3" id="x-x" style="flex:1">Hủy</button><button class="btn xdo" id="x-ok" style="flex:1.4" disabled>Xóa hẳn</button></div>', 480);
      q(d, '#x-x').onclick = function () { d.remove() };
      var go = q(d, '#x-go'), ok = q(d, '#x-ok'); go.oninput = function () { ok.disabled = go.value.trim().toUpperCase() !== 'XOA HAN' }; go.focus();
      ok.onclick = function () { ok.disabled = true; rpc('u_asm_account_delete', { p_ma_tk: a.ma_tk, p_req: rid() }).then(function () { d.remove(); done('Đã xóa ' + a.ho_ten) }, function (e) { ok.disabled = false; fail(e) }) }
    }, function (e) { d.remove(); fail(e) })
  }
  function delShop(shopId) {
    var people = accs().filter(function (a) { return a.id_shop === shopId });
    if (!people.length) { toast('Shop này không có tài khoản nào', 0, 1); return }
    var d = modal();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Xóa cả Shop</h2><div class="meta" style="margin-bottom:10px">' + esc(shopName(shopId)) + ' · ' + people.length + ' người</div><div class="meta">Đang tính số liệu sẽ mất…</div>', 480);
    Promise.all(people.map(function (a) { return rpc('u_asm_tk_xoa_xem', { p_ma_tk: a.ma_tk }) })).then(function (xs) {
      var t = { data_luot: 0, data_khach: 0, coc_phieu: 0, kc_dang_cham: 0, kc_khach: 0 };
      xs.forEach(function (x) { Object.keys(t).forEach(function (k) { t[k] += x[k] || 0 }) });
      var mat = matSauXoa(t);
      sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Xóa cả Shop</h2><div class="meta" style="margin-bottom:10px">' + esc(shopName(shopId)) + ' · <b>' + people.length + ' người</b></div>' +
        '<div class="err">Xóa hẳn toàn bộ ' + people.length + ' tài khoản của Shop này, <b>không hoàn tác được</b>. Mọi người sẽ không đăng nhập được nữa.' + (mat.length ? ' Mất luôn: ' + mat.join(', ') + '.' : '') + ' Shop vẫn còn (chỉ hết người); dữ liệu lịch sử cũ của Shop không đổi.</div>' +
        '<div style="font-size:13px;line-height:1.7;margin-bottom:10px">' + people.map(function (a) { return esc(a.ho_ten) }).join(', ') + '</div>' +
        '<label class="gf">Gõ chữ XOA HAN để xác nhận<input id="ds-go" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>' +
        '<div class="acts" style="margin-top:10px"><button class="btn b3" id="ds-x" style="flex:1">Hủy</button><button class="btn xdo" id="ds-ok" style="flex:1.4" disabled>Xóa cả Shop</button></div>', 480);
      q(d, '#ds-x').onclick = function () { d.remove() };
      var go = q(d, '#ds-go'), ok = q(d, '#ds-ok'); go.oninput = function () { ok.disabled = go.value.trim().toUpperCase() !== 'XOA HAN' }; go.focus();
      ok.onclick = function () {
        ok.disabled = true; ok.textContent = 'Đang xóa…'; var loi = [];
        people.reduce(function (p, a) { return p.then(function () { return rpc('u_asm_account_delete', { p_ma_tk: a.ma_tk, p_req: rid() }).catch(function (e) { loi.push(a.ho_ten + ': ' + ((e && e.message) || 'lỗi')) }) }) }, Promise.resolve())
          .then(function () { d.remove(); return load(true).then(render).then(function () { if (loi.length) fail({ message: 'Xong nhưng còn ' + loi.length + ' lỗi: ' + loi.join('; ') }); else toast('Đã xóa cả Shop ' + shopName(shopId) + ' (' + people.length + ' người)') }) })
      }
    }, function (e) { d.remove(); fail(e) })
  }
  function delShopRow(shopId) {
    var d = modal();
    sheet(d, '<h2 style="font-size:18px;margin:0 0 6px">Xóa Shop</h2><div class="meta" style="margin-bottom:10px">' + esc(shopName(shopId)) + ' · 0 người</div>' +
      '<div class="ro">Shop này đã hết người. Xóa thì Shop biến mất khỏi danh sách. Khách và báo cáo cũ của Shop vẫn giữ.</div>' +
      '<div class="acts" style="margin-top:10px"><button class="btn b3" id="dsr-x" style="flex:1">Hủy</button><button class="btn xdo" id="dsr-ok" style="flex:1.4">Xóa Shop</button></div>', 420);
    q(d, '#dsr-x').onclick = function () { d.remove() };
    q(d, '#dsr-ok').onclick = function () {
      var ok = q(d, '#dsr-ok'); ok.disabled = true; ok.textContent = 'Đang xóa…';
      rpc('u_asm_shop_xoa', { p_id_shop: shopId, p_req: rid() }).then(function () { d.remove(); done('Đã xóa Shop ' + shopName(shopId)) }, function (e) { d.remove(); fail(e) })
    }
  }

  /* ================= THƯ VIỆN ================= */
  function used(ma) { return (D.mlog || []).filter(function (x) { return x.ma_mau === ma }).length }
  function pgTl() {
    var f = AS.tl, h = head('Thư viện', f.tab === 'vx' ? 'Danh mục vaccine lẻ: thêm vaccine mới (ví dụ Tay chân miệng) cùng giá một lần, các màn khác tự cập nhật.' : f.tab === 'kho' ? 'Nội dung nhân viên dùng khi nhắn và gọi. Nạp từ file Excel của công ty: xem trước, lưu chờ duyệt, duyệt thì nhân viên mới thấy. Phác đồ (khi nào tiêm gì) ở mục riêng, sẽ bổ sung sau.' : f.tab === 'anh' ? 'Ảnh, tờ rơi, voucher: kéo ảnh vào, app tự nhận diện để nhân viên dùng ở nút Gợi ý tin nhắn.' : f.tab === 'quet' ? 'Rà số tiền và CTKM trong các mẫu tin so với Bảng giá và CTKM hiện hành, thay tự động hoặc sửa tay.' : 'Mẫu soạn tay (tạm): hiện chỉ còn dùng cho chế độ "Theo quy trình" (nhóm KH mới, 4 mốc D, D+1, D+3, D+7 và Trễ lịch) và lời nói khi gọi. Các nhóm khác (CSKH sau tiêm, Bầu–Nhi, Chung, Nguy cơ) đã chuyển sang Kho Excel, nhân viên không còn thấy ở đây.', f.tab === 'mau' ? '<button class="btn b1" id="tl-new">+ Thêm mẫu</button>' : f.tab === 'km' ? '<button class="btn b1" id="km-new">+ Thêm khuyến mãi</button>' : '');
    if (window.VXKT) h += VXKT.the();
    h += '<div class="chips"><button class="chip ' + (f.tab === 'vx' ? 'on' : '') + '" data-tltab="vx">Danh mục vaccine<em>' + ((D.vac || []).filter(function (v) { return v.dang_dung }).length) + '</em></button><button class="chip ' + (f.tab === 'kho' ? 'on' : '') + '" data-tltab="kho">Kho từ Excel</button><button class="chip ' + (f.tab === 'quet' ? 'on' : '') + '" data-tltab="quet">Quét giá &amp; CTKM</button><button class="chip ' + (f.tab === 'anh' ? 'on' : '') + '" data-tltab="anh">Ảnh, tờ rơi, voucher</button><button class="chip ' + (f.tab === 'mau' ? 'on' : '') + '" data-tltab="mau">Mẫu soạn tay (tạm)<em>' + tplDs().length + '</em></button><button class="chip ' + (f.tab === 'km' ? 'on' : '') + '" data-tltab="km">Khuyến mãi soạn tay (tạm)<em>' + D.promos.length + '</em></button></div>';
    return h + (f.tab === 'vx' ? ASMD2.vxPage() : f.tab === 'kho' ? ASMLIB.page() : f.tab === 'quet' ? ASMSCAN.page() : f.tab === 'anh' ? ASMIMG.page() : f.tab === 'mau' ? tplList() : promoList())
  }
  function tplDs() { return window.VXKT ? VXKT.loc(D.tpl) : D.tpl }
  function tplList() {
    var f = AS.tl, ql = f.q.trim().toLowerCase(), all = tplDs();
    var L = all.filter(function (x) { return (!f.nhom || x.nhom === f.nhom) && (f.st === '' || (f.st === 'ACTIVE' ? (x.trang_thai === 'DANG_DUNG' || x.trang_thai === 'CHO_DUYET') : x.trang_thai === f.st)) && (!ql || (x.tieu_de + ' ' + x.noi_dung).toLowerCase().indexOf(ql) >= 0) });
    var h = '<div class="top tbar" style="flex-wrap:wrap"><div class="search">' + ic('search') + '<input id="tl-q" placeholder="Tìm trong mẫu…" value="' + esc(f.q) + '"></div>' + sel('tl-st', [['ACTIVE', 'Đang dùng và chờ duyệt'], ['DANG_DUNG', 'Đang dùng'], ['CHO_DUYET', 'Chờ duyệt'], ['DA_THAY', 'Đã thay'], ['NGUNG_DUNG', 'Ngừng dùng'], ['', 'Tất cả']], f.st) + '</div>';
    h += '<div class="chips">' + [['', 'Tất cả']].concat(Object.keys(NHOM).map(function (k) { return [k, NHOM[k]] })).map(function (x) { return '<button class="chip ' + (f.nhom === x[0] ? 'on' : '') + '" data-tlg="' + x[0] + '">' + x[1] + '<em>' + all.filter(function (t) { return !x[0] || t.nhom === x[0] }).length + '</em></button>' }).join('') + '</div>';
    h += '<div class="card" style="padding:6px 8px"><div class="tw"><table><thead><tr><th>Mẫu</th><th>Nhóm</th><th>Bước</th><th>Trạng thái</th><th>Đã dùng</th><th style="min-width:190px"></th></tr></thead><tbody>' + L.map(function (x) {
      var st = TPLST[x.trang_thai] || ['t-new', x.trang_thai], btn = function (k, t) { return '<button class="btn b3" data-tp' + k + '="' + esc(x.ma) + '" style="min-height:36px;font-size:13px">' + t + '</button>' };
      return '<tr><td style="max-width:420px"><b>' + esc(x.tieu_de) + '</b><small>' + esc(x.ma) + (x.phien_ban > 1 ? ' · bản ' + x.phien_ban : '') + (x.thay_cho ? ' · thay ' + esc(x.thay_cho) : '') + '</small><small style="white-space:normal">' + esc(MSG.preview(x.noi_dung).slice(0, 140)) + (x.noi_dung.length > 140 ? '…' : '') + '</small></td><td>' + esc(NHOM[x.nhom] || x.nhom) + '</td><td>' + esc(BUOC[x.buoc] || '–') + '</td><td>' + tag(st[0], st[1]) + '</td><td>' + used(x.ma) + '</td><td><div class="row" style="flex-wrap:wrap">' + (x.trang_thai === 'CHO_DUYET' ? btn('edit', 'Sửa') + btn('ok', 'Duyệt dùng') : x.trang_thai === 'DANG_DUNG' ? btn('edit', 'Sửa') + btn('off', 'Ngừng') : x.trang_thai === 'NGUNG_DUNG' ? btn('ok', 'Bật lại') : '') + '</div></td></tr>'
    }).join('') + (L.length ? '' : '<tr><td colspan="6" class="empty">Không có mẫu phù hợp.</td></tr>') + '</tbody></table></div></div>';
    return h
  }
  function tplModal(x) {
    var d = modal(), m = { nhom: x ? x.nhom : 'KH_MOI', buoc: x ? (x.buoc || '') : '', tieu: x ? x.tieu_de : '', nd: x ? x.noi_dung : '' };
    function bad() { var o = [], re = /\{\{([^}]*)\}\}/g, r; while ((r = re.exec(m.nd))) if (MSG.VARS.indexOf(r[1]) < 0) o.push(r[0]); return o }
    function draw() {
      var b = bad();
      sheet(d, '<h2 style="font-size:18px;margin:0 0 4px">' + (x ? 'Sửa mẫu ' + esc(x.ma) : 'Thêm mẫu') + '</h2>' + (x && x.trang_thai === 'DANG_DUNG' ? '<div class="ro">Mẫu đang dùng không bị sửa trực tiếp: hệ thống tạo bản mới, bản cũ chuyển "Đã thay" khi bản mới được duyệt dùng.</div>' : '') +
        '<div class="form2" style="margin-top:0"><div><label class="meta">Nhóm</label>' + sel('t-nh', Object.keys(NHOM).map(function (k) { return [k, NHOM[k]] }), m.nhom) + '</div><div><label class="meta">Bước chăm sóc</label>' + sel('t-bu', [['', '— không theo bước —']].concat(Object.keys(BUOC).map(function (k) { return [k, BUOC[k]] })), m.buoc) + '</div><div style="grid-column:1/-1"><label class="meta">Tiêu đề (nhân viên thấy khi chọn mẫu)</label><input id="t-ti" value="' + esc(m.tieu) + '"></div></div>' +
        '<label class="meta" style="display:block;margin-top:10px">Nội dung</label><textarea id="t-nd" style="min-height:130px">' + esc(m.nd) + '</textarea><div class="row" style="margin:6px 0;flex-wrap:wrap"><span class="meta">Chèn:</span>' + MSG.VARS.map(function (v) { return '<button class="chip" data-var="' + v + '" style="min-height:32px;padding:4px 10px;font-size:13px" title="' + esc(MSG.VARDESC[v]) + '">' + v + '</button>' }).join('') + '</div>' +
        (b.length ? '<div class="err">Biến không có trong danh sách: ' + esc(b.join(', ')) + '</div>' : '') + '<div class="script" style="margin:8px 0"><small style="margin:0 0 6px">Xem trước (dữ liệu mẫu)</small>' + esc(MSG.preview(m.nd)) + '</div><div class="meta">' + m.nd.length + '/2000 ký tự</div>' +
        '<div class="acts" style="margin-top:12px;flex-wrap:wrap"><button class="btn b3" id="t-x" style="flex:1">Hủy</button><button class="btn b2" id="t-draft" style="flex:1.2"' + (b.length ? ' disabled' : '') + '>Lưu nháp (chờ duyệt)</button><button class="btn b1" id="t-ok" style="flex:1.4"' + (b.length ? ' disabled' : '') + '>Duyệt và dùng ngay</button></div>');
      var sync = function () { m.nhom = q(d, '#t-nh').value; m.buoc = q(d, '#t-bu').value; m.tieu = q(d, '#t-ti').value; m.nd = q(d, '#t-nd').value };
      q(d, '#t-nh').onchange = function () { sync(); draw() }; q(d, '#t-bu').onchange = sync; q(d, '#t-ti').oninput = sync;
      q(d, '#t-nd').oninput = function () { sync(); var pos = this.selectionStart; draw(); var n = q(d, '#t-nd'); n.focus(); n.setSelectionRange(pos, pos) };
      [].slice.call(d.querySelectorAll('[data-var]')).forEach(function (c) { c.onclick = function () { sync(); var ta = q(d, '#t-nd'), p = ta.selectionStart == null ? m.nd.length : ta.selectionStart, ins = '{{' + c.dataset.var + '}}'; m.nd = m.nd.slice(0, p) + ins + m.nd.slice(ta.selectionEnd == null ? p : ta.selectionEnd); draw(); var n = q(d, '#t-nd'); n.focus(); n.setSelectionRange(p + ins.length, p + ins.length) } });
      q(d, '#t-x').onclick = function () { d.remove() };
      var save = function (st) { sync(); if (!m.tieu.trim() || !m.nd.trim()) { toast('Cần có tiêu đề và nội dung.', 0, 1); return } rpc('u_asm_tpl_save', { p_ma: x ? x.ma : '', p_nhom: m.nhom, p_buoc: m.buoc, p_tieu_de: m.tieu, p_noi_dung: m.nd, p_trang_thai: st, p_req: rid() }).then(function (r) { d.remove(); done(st === 'DANG_DUNG' ? 'Đã duyệt và dùng mẫu ' + r.ma : 'Đã lưu nháp ' + r.ma + ', chờ duyệt') }, fail) };
      q(d, '#t-draft').onclick = function () { save('CHO_DUYET') }; q(d, '#t-ok').onclick = function () { save('DANG_DUNG') }
    }
    draw()
  }
  function tplState(ma, st, msg) { rpc('u_asm_tpl_state', { p_ma: ma, p_trang_thai: st, p_req: rid() }).then(function () { return done(msg) }, fail) }
  function promoList() {
    var h = '<div class="card" style="padding:6px 8px"><div class="tw"><table><thead><tr><th>Khuyến mãi</th><th>Câu dùng trong tin nhắn</th><th>Hiệu lực</th><th>Trạng thái</th><th></th></tr></thead><tbody>' + D.promos.map(function (p) {
      var t0 = new Date().toISOString().slice(0, 10), live = p.trang_thai === 'DANG_DUNG' && p.tu_ngay <= t0 && (!p.den_ngay || p.den_ngay >= t0);
      return '<tr><td><b>' + esc(p.ten) + '</b><small>' + esc(p.ma) + '</small></td><td style="max-width:360px;white-space:normal">' + esc(p.dong) + '</td><td>' + esc(p.tu_ngay) + ' → ' + esc(p.den_ngay || 'không hạn') + '</td><td>' + (live ? tag('t-ok', 'Đang chạy') : p.trang_thai === 'NGUNG_DUNG' ? tag('t-bad', 'Ngừng') : tag('t-new', 'Ngoài hiệu lực')) + '</td><td><button class="btn b3" data-kmedit="' + esc(p.ma) + '" style="min-height:36px;font-size:13px">Sửa</button></td></tr>'
    }).join('') + (D.promos.length ? '' : '<tr><td colspan="5" class="empty">Chưa có khuyến mãi.</td></tr>') + '</tbody></table></div></div>';
    return h
  }
  function promoModal(p) {
    var d = modal(), t0 = new Date().toISOString().slice(0, 10);
    sheet(d, '<h2 style="font-size:18px;margin:0 0 10px">' + (p ? 'Sửa khuyến mãi ' + esc(p.ma) : 'Thêm khuyến mãi') + '</h2><label class="field">Tên (nhân viên thấy khi chọn)<input id="k-ten" value="' + esc(p ? p.ten : '') + '"></label><label class="field">Câu dùng trong tin nhắn<textarea id="k-dong" style="min-height:80px">' + esc(p ? p.dong : '') + '</textarea></label><div class="form2" style="margin-top:0"><div><label class="meta">Từ ngày</label><input id="k-tu" type="date" value="' + esc(p ? p.tu_ngay : t0) + '"></div><div><label class="meta">Đến ngày (trống = không hạn)</label><input id="k-den" type="date" value="' + esc(p && p.den_ngay ? p.den_ngay : '') + '"></div><div><label class="meta">Trạng thái</label>' + sel('k-tt', [['DANG_DUNG', 'Đang dùng'], ['NGUNG_DUNG', 'Ngừng']], p ? p.trang_thai : 'DANG_DUNG') + '</div></div><div class="acts" style="margin-top:12px"><button class="btn b3" id="k-x" style="flex:1">Hủy</button><button class="btn b1" id="k-ok" style="flex:1.4">Lưu</button></div>', 520);
    q(d, '#k-x').onclick = function () { d.remove() };
    q(d, '#k-ok').onclick = function () { var b = q(d, '#k-ok'); b.disabled = true; rpc('u_asm_promo_save', { p_ma: p ? p.ma : '', p_ten: q(d, '#k-ten').value, p_dong: q(d, '#k-dong').value, p_tu: q(d, '#k-tu').value || null, p_den: q(d, '#k-den').value || null, p_trang_thai: q(d, '#k-tt').value, p_req: rid() }).then(function () { d.remove(); done('Đã lưu khuyến mãi') }, function (e) { b.disabled = false; fail(e) }) }
  }

  /* ================= PHÁC ĐỒ ================= */
  function pgPd() {
    var LB = MSG._t.LIB; if (!LB.rows && !LB.err && !AS.pdAsk) { AS.pdAsk = 1; MSG.ensureLib(function () { if (S.page === 'a_pd') render() }) }
    var pi = MSG.pdInfo(), t = AS.pd, days = Math.round(Number(t.tv || 0) * Number(t.tu)), due = MSG.dueRules(days, t.tg);
    var h = head('Phác đồ vaccine', 'Quy tắc "khi nào": vaccine nào đến tuổi nào, tính từ ngày sinh. App dùng để gợi ý "vaccine đã đến tuổi" trong tin nhắn của nhân viên. Dòng chỉ hiện cho nhân viên khi đang dùng.', '<button class="btn b1" id="pd-new">+ Thêm dòng phác đồ</button>');
    h += '<div class="ro"><b>Phác đồ đầy đủ nạp ở Thư viện → "Phác đồ &amp; từ điển vaccine"</b> (kéo file Excel: xem trước, chờ duyệt, bác sĩ duyệt). Từ đó nhân viên có nút <b>Từ điển vaccine</b> và khối "vaccine bé đến tuổi" trong tin nhắn. Bảng nhập tay bên dưới là phác đồ mẫu cũ, chỉ dùng khi chưa nạp phác đồ Excel.<div style="margin-top:10px"><button class="btn b1" id="pd-up">Nạp phác đồ đầy đủ từ Excel →</button></div></div>' + (pi.on ? '<div class="ro" style="background:var(--ok-bg);color:var(--ok)"><b>Đang dùng phác đồ từ Excel</b> (' + pi.n + ' vaccine, ' + pi.groups.length + ' nhóm). Mục "vaccine bé đến tuổi" trong tin nhắn lấy từ đây. Nhóm không tự gợi ý theo tuổi (vẫn tra cứu được trong Từ điển vaccine): <b>' + esc(pi.groups.filter(function (g) { return !g.auto }).map(function (g) { return g.name }).join(', ') || 'không có') + '</b>. Bảng nhập tay bên dưới là phác đồ mẫu cũ, không còn được dùng.</div>' : '<div class="ro" style="background:var(--warn-bg);color:var(--warn)"><b>Dữ liệu mẫu minh họa.</b> Các độ tuổi bên dưới chưa phải phác đồ chuẩn đã duyệt. Bác sĩ cần nhập và duyệt phác đồ thật trước khi dùng cho khách thật; dòng "Chờ duyệt" không hiện cho nhân viên.</div>') + '';
    h += '<div class="card"><h2>Thử nhanh: bé ở tuổi này thì gợi ý những vaccine nào?</h2><div class="row" style="flex-wrap:wrap"><input id="pd-tv" type="number" min="0" value="' + esc(t.tv) + '" style="width:90px;border:1px solid var(--line);border-radius:12px;padding:10px;min-height:44px;background:var(--card)">' + sel('pd-tu', [['1', 'ngày'], ['7', 'tuần'], ['30', 'tháng'], ['365', 'năm']], t.tu) + sel('pd-tg', [['', 'Cả nam và nữ'], ['M', 'Nam'], ['F', 'Nữ']], t.tg) + '<span class="meta">= ' + days + ' ngày tuổi</span></div><div style="margin-top:10px">' + (due.length ? due.map(function (r) { return tag('t-today', r.ten) }).join('') : '<span class="meta">Chưa có vaccine nào đang dùng ở tuổi này.</span>') + '</div></div>';
    h += '<div class="card" style="padding:6px 8px"><div class="tw"><table><thead><tr><th>Vaccine</th><th>Từ tuổi</th><th>Đến tuổi</th><th>Giới tính</th><th>Phác đồ (số mũi, khoảng cách)</th><th>Ghi chú cho nhân viên</th><th>Trạng thái</th><th style="min-width:170px"></th></tr></thead><tbody>' + D.rules.map(function (r) {
      var b = function (k, tx) { return '<button class="btn b3" data-pd' + k + '="' + esc(r.ma) + '" style="min-height:36px;font-size:13px">' + tx + '</button>' };
      return '<tr><td><b>' + esc(r.ten) + '</b><small>' + esc(r.ma_vaccine) + ' · ' + esc(r.ma) + (r.tu_khoa ? ' · từ khóa: ' + esc(r.tu_khoa) : '') + '</small></td><td>' + esc(MSG.dayLabel(r.tu_ngay)) + '<small>' + r.tu_ngay + ' ngày</small></td><td>' + (r.den_ngay == null ? 'Không giới hạn' : esc(MSG.dayLabel(r.den_ngay)) + '<small>' + r.den_ngay + ' ngày</small>') + '</td><td>' + (r.gioi_tinh === 'M' ? 'Nam' : r.gioi_tinh === 'F' ? 'Nữ' : 'Cả hai') + '</td><td style="max-width:220px;white-space:normal">' + esc(r.phac_do || '–') + '</td><td style="max-width:220px;white-space:normal">' + esc(r.cau_goi_y || '–') + '</td><td>' + (r.trang_thai === 'DANG_DUNG' ? tag('t-ok', 'Đang dùng') : r.trang_thai === 'CHO_DUYET' ? tag('t-late', 'Chờ duyệt') : tag('t-bad', 'Ngừng')) + '</td><td><div class="row" style="flex-wrap:wrap">' + b('edit', 'Sửa') + (r.trang_thai === 'CHO_DUYET' ? b('ok', 'Duyệt') : r.trang_thai === 'DANG_DUNG' ? b('off', 'Ngừng') : b('ok', 'Bật lại')) + '</div></td></tr>'
    }).join('') + '</tbody></table></div></div>';
    h += linkCard();
    return h
  }
  /* Kiểm tra liên kết: với từng vaccine trong phác đồ, kho đang có bao nhiêu mẫu để app TỰ CHỌN SẴN khi nhân viên chọn vaccine đó */
  function linkCard() {
    var lib = MSG._t.LIB; if (!lib.rows) { if (!AS.pd.ask) { AS.pd.ask = true; MSG.ensureLib(render) } return '<div class="card"><h2>Liên kết với kho</h2><div class="meta">Đang tải kho mẫu…</div></div>' } MSG.ensureLib();
    var rep = MSG.linkReport(), z = function (n) { return n ? '<span class="tag t-ok">' + n + '</span>' : '<span class="tag t-bad">chưa có</span>' }, bad = rep.filter(function (x) { return !x.tv || !x.nc || !x.km }).length;
    return '<div class="card" style="padding:6px 8px"><h2 style="padding:10px 10px 0">Liên kết với kho <span class="pill">app tự chọn sẵn khi nhân viên chọn vaccine</span></h2><div class="meta" style="padding:0 10px 8px">Với mỗi vaccine trong phác đồ, app tìm trong kho (đang dùng) câu tư vấn, nguy cơ & đường lây, khuyến mãi còn hạn và mẫu sau tiêm của đúng vaccine đó. ' + (bad ? '<b>' + bad + ' vaccine còn thiếu ít nhất một mục</b>: thêm từ khóa ở dòng phác đồ, hoặc bổ sung mẫu vào kho.' : 'Tất cả vaccine đều đã có đủ.') + '</div><div class="tw"><table><thead><tr><th>Vaccine</th><th>Nhóm trong Bảng giá</th><th>Tư vấn</th><th>Nguy cơ</th><th>Khuyến mãi</th><th>Sau tiêm</th></tr></thead><tbody>' + rep.map(function (x) {
      return '<tr><td><b>' + esc(x.name) + '</b><small>' + esc(x.rule.ma) + (x.rule.trang_thai !== 'DANG_DUNG' ? ' · ' + esc(x.rule.trang_thai === 'CHO_DUYET' ? 'chờ duyệt' : 'ngừng') : '') + '</small></td><td>' + (x.groups.length ? esc(x.groups.join('; ').slice(0, 90)) + '<small>' + esc(x.keys.slice(0, 6).join(', ')) + '</small>' : '<span class="tag t-late">Không khớp nhóm nào</span>') + '</td><td>' + z(x.tv) + (x.tvT[0] ? '<small>' + esc(x.tvT[0].slice(0, 50)) + '</small>' : '') + '</td><td>' + z(x.nc) + (x.ncT.length ? '<small>' + esc(x.ncT.slice(0, 3).join(', ')) + '</small>' : '') + '</td><td>' + z(x.km) + '</td><td>' + z(x.st) + (x.st ? '' : '<small>sẽ dùng tin chung</small>') + '</td></tr>'
    }).join('') + '</tbody></table></div></div>'
  }
  function ruleSave(r, patch) { var o = { p_ma: r ? r.ma : '', p_ma_vaccine: r.ma_vaccine, p_ten: r.ten, p_tu_ngay: r.tu_ngay, p_den_ngay: r.den_ngay, p_gioi_tinh: r.gioi_tinh || '', p_phac_do: r.phac_do || '', p_cau: r.cau_goi_y || '', p_trang_thai: r.trang_thai, p_req: rid(), p_tu_khoa: r.tu_khoa == null ? null : r.tu_khoa }; for (var k in patch) o[k] = patch[k]; return rpc('u_asm_rule_save', o) }
  function ruleModal(r) {
    var d = modal(), pick = function (v) { return v == null ? ['', '1'] : [String(v), '1'] };
    sheet(d, '<h2 style="font-size:18px;margin:0 0 10px">' + (r ? 'Sửa phác đồ ' + esc(r.ma) : 'Thêm dòng phác đồ') + '</h2><div class="form2" style="margin-top:0"><div><label class="meta">Mã vaccine (ví dụ 6IN1)</label><input id="r-mv" value="' + esc(r ? r.ma_vaccine : '') + '"></div><div><label class="meta">Tên hiển thị</label><input id="r-ten" value="' + esc(r ? r.ten : '') + '"></div>' +
      '<div><label class="meta">Từ tuổi</label><div class="row"><input id="r-tu" type="number" min="0" value="' + esc(r ? r.tu_ngay : 0) + '" style="flex:1">' + sel('r-tuu', [['1', 'ngày'], ['7', 'tuần'], ['30', 'tháng'], ['365', 'năm']], '1') + '</div></div><div><label class="meta">Đến tuổi (trống = không giới hạn)</label><div class="row"><input id="r-den" type="number" min="0" value="' + esc(r && r.den_ngay != null ? r.den_ngay : '') + '" style="flex:1">' + sel('r-denu', [['1', 'ngày'], ['7', 'tuần'], ['30', 'tháng'], ['365', 'năm']], '1') + '</div></div>' +
      '<div><label class="meta">Giới tính</label>' + sel('r-gt', [['', 'Cả nam và nữ'], ['M', 'Chỉ nam'], ['F', 'Chỉ nữ']], r ? (r.gioi_tinh || '') : '') + '</div><div><label class="meta">Trạng thái</label>' + sel('r-tt', [['CHO_DUYET', 'Chờ duyệt'], ['DANG_DUNG', 'Đang dùng'], ['NGUNG_DUNG', 'Ngừng']], r ? r.trang_thai : 'CHO_DUYET') + '</div>' +
      '<div style="grid-column:1/-1"><label class="meta">Phác đồ: số mũi, khoảng cách (bác sĩ nhập)</label><textarea id="r-pd" style="min-height:70px">' + esc(r ? r.phac_do || '' : '') + '</textarea></div><div style="grid-column:1/-1"><label class="meta">Ghi chú cho nhân viên (hiện cạnh vaccine trong gợi ý)</label><input id="r-ct" value="' + esc(r ? r.cau_goi_y || '' : '') + '"></div><div style="grid-column:1/-1"><label class="meta">Từ khóa nhận diện vaccine (tùy chọn, cách nhau bằng dấu phẩy)</label><input id="r-tk" placeholder="Ví dụ: hexaxim, infanrix hexa" value="' + esc(r ? r.tu_khoa || '' : '') + '"><div class="meta" style="margin-top:4px">App tự nối vaccine này với tư vấn, nguy cơ, khuyến mãi, sau tiêm trong kho theo tên vaccine và Bảng giá. Thêm từ khóa (tên thương mại, cách gọi khác) nếu bảng "Liên kết với kho" bên dưới báo thiếu.</div></div></div><div class="meta" style="margin-top:6px">Tuổi nhập bằng ngày, tuần (7 ngày), tháng (30 ngày) hoặc năm (365 ngày); hệ thống lưu theo ngày.</div><div class="acts" style="margin-top:12px"><button class="btn b3" id="r-x" style="flex:1">Hủy</button><button class="btn b1" id="r-ok" style="flex:1.4">Lưu</button></div>', 600);
    q(d, '#r-x').onclick = function () { d.remove() };
    q(d, '#r-ok').onclick = function () {
      var tu = q(d, '#r-tu').value, den = q(d, '#r-den').value, b = q(d, '#r-ok'); if (tu === '') { toast('Cần nhập "Từ tuổi".', 0, 1); return }
      b.disabled = true; ruleSave({ ma: r ? r.ma : '', ma_vaccine: q(d, '#r-mv').value, ten: q(d, '#r-ten').value, tu_ngay: Math.round(Number(tu) * Number(q(d, '#r-tuu').value)), den_ngay: den === '' ? null : Math.round(Number(den) * Number(q(d, '#r-denu').value)), gioi_tinh: q(d, '#r-gt').value, phac_do: q(d, '#r-pd').value, cau_goi_y: q(d, '#r-ct').value, tu_khoa: q(d, '#r-tk').value, trang_thai: q(d, '#r-tt').value }, {}).then(function () { d.remove(); done('Đã lưu phác đồ') }, function (e) { b.disabled = false; fail(e) })
    }
  }


  /* ================= KIỂM TRA GỌI & NHẮN (mức 1: dấu hiệu để quản lý kiểm tra, KHÔNG phải bằng chứng) ================= */
  AS.nv = { tu: '', den: '', rows: null, loading: false, err: '' };
  function isoD(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function nvScore(r) { var n = 0; ['nhanh', 'roi_ngan', 'dot_bien', 'trung_ghi_chu'].forEach(function (k) { if (Number(r[k]) > 0) n += Number(r[k]) }); if (Number(r.ty_le_khong_nghe) >= 70 && r.tong >= 10) n += 1; return n }
  function nvTags(r) {
    var o = []; [['Lưu nhanh', r.nhanh], ['Rời app ngắn', r.roi_ngan], ['Dồn dập', r.dot_bien], ['Trùng ghi chú', r.trung_ghi_chu]].forEach(function (x) { if (Number(x[1]) > 0) o.push(tag('t-late', x[0] + ' ×' + x[1])) });
    if (Number(r.ty_le_khong_nghe) >= 70 && r.tong >= 10) o.push(tag('t-late', 'Không nghe ' + r.ty_le_khong_nghe + '%')); return o.join('')
  }
  function pgNv() {
    var t = AS.nv, today = isoD(new Date()); if (!t.tu) { t.den = today; t.tu = isoD(new Date(Date.now() - 6 * 864e5)) }
    if (!t.rows && !t.loading && !t.err) { t.loading = true; rpc('u_asm_nghi_van', { p_tu: t.tu, p_den: t.den }).then(function (r) { t.rows = r || []; t.loading = false; render() }, function (e) { t.loading = false; t.err = (e && e.message) || 'Không tải được báo cáo.'; render() }) }
    var h = head('Kiểm tra gọi & nhắn', 'Dấu hiệu bất thường trong cách nhân viên ghi nhận kết quả. Công cụ để quản lý kiểm tra, không phải bằng chứng gian lận.', '');
    var cur = function (n) { return t.den === today && t.tu === isoD(new Date(Date.now() - (n - 1) * 864e5)) }, preset = cur(7) || cur(14) || cur(30);
    h += '<div class="chips ov">' + [7, 14, 30].map(function (n) { return '<button class="chip ' + (cur(n) ? 'on' : '') + '" data-nvr="' + n + '">' + n + ' ngày</button>' }).join('') +
      '<details class="xp"><summary class="chip ' + (preset ? '' : 'on') + '" aria-label="Chọn khoảng ngày">' + ic('clock') + (preset ? '' : ' ' + t.tu.slice(8) + '/' + t.tu.slice(5, 7) + '–' + t.den.slice(8) + '/' + t.den.slice(5, 7)) + '</summary><div class="xpm nvr"><label class="field" style="margin:0">Từ ngày<input type="date" id="nv-tu" value="' + esc(t.tu) + '"></label><label class="field" style="margin:0">Đến ngày<input type="date" id="nv-den" value="' + esc(t.den) + '"></label><button class="btn b1" id="nv-go">Xem báo cáo</button></div></details></div>';
    if (t.err) return h + '<div class="ro" style="background:var(--bad-bg);color:var(--bad)">' + esc(t.err) + '</div>';
    if (t.loading || !t.rows) return h + '<div class="card"><div class="meta">Đang tải…</div></div>';
    var SH = U.shops(), nvOpts = t.rows.filter(function (r) { return !t.shop || (D.acc[r.ma_tk] || {}).id_shop === t.shop }).map(function (r) { return [r.ma_tk, r.ho_ten] });
    h += '<div class="pcf">' + sel('nv-shop', [['', 'Mọi Shop']].concat(SH.map(function (s) { return [s.id_shop, s.ten_shop] })), t.shop || '') + sel('nv-nv', [['', 'Mọi nhân viên (' + nvOpts.length + ')']].concat(nvOpts), t.nv || '') + ((t.shop || t.nv) ? '<button class="btn b3" id="nv-clr" style="min-height:42px">Xóa lọc</button>' : '') + '</div>';
    var rows = t.rows.filter(function (r) { return (!t.shop || (D.acc[r.ma_tk] || {}).id_shop === t.shop) && (!t.nv || r.ma_tk === t.nv) }), flagged = rows.filter(function (r) { return nvScore(r) > 0 }).sort(function (a, b) { return nvScore(b) - nvScore(a) || b.tong - a.tong }), sumTong = 0, sumFlag = 0;
    rows.forEach(function (r) { sumTong += Number(r.tong) || 0; sumFlag += nvScore(r) });
    h += '<div class="kp3"><div class="card kp-m' + (flagged.length ? ' bad' : '') + '"><div class="l">Cần xem</div><div class="v">' + flagged.length + '<small> /' + rows.length + '</small></div></div><div class="card kp-m"><div class="l">Lượt ghi</div><div class="v">' + sumTong + '</div></div><div class="card kp-m"><div class="l">Dấu hiệu</div><div class="v">' + sumFlag + '</div></div></div>';
    h += '<div class="card"><h2>Nên xem trước</h2>' + (flagged.length ? '<div class="nvl">' + flagged.slice(0, 5).map(function (r) { return '<div class="nvr" data-nvd="' + esc(r.ma_tk) + '" role="button" tabindex="0" style="cursor:pointer"><div class="nvh"><b>' + esc(r.ho_ten) + ' <span class="meta">· ' + esc(shopName((D.acc[r.ma_tk] || {}).id_shop)) + '</span></b><span class="meta">' + r.tong + ' lần ghi · Xem danh sách ›</span></div><div class="nvt">' + nvTags(r) + '</div></div>' }).join('') + '</div>' + (flagged.length > 5 ? '<div class="meta" style="margin-top:6px">Còn ' + (flagged.length - 5) + ' nhân viên khác trong bảng chi tiết bên dưới.</div>' : '') : '<div class="alert"><i>✓</i><div><b>Chưa thấy dấu hiệu bất thường</b><small>Trong khoảng ngày đang chọn.</small></div></div>') + '</div>';
    var c = function (n, bad) { return Number(n) > 0 ? tag(bad ? 't-late' : 't-new', n) : '<span class="meta">0</span>' }, open = t.open != null ? t.open : window.innerWidth >= 960;
    h += '<details class="card nvd"' + (open ? ' open' : '') + '><summary>Bảng chi tiết từng nhân viên <span class="meta">(' + rows.length + ')</span></summary><div class="tw"><table class="rt rtb" style="--c:4"><thead><tr><th>Nhân viên</th><th>Số lần ghi</th><th>Lưu nhanh<small>dưới 30 giây sau bấm Gọi</small></th><th>Rời app ngắn<small>dưới 5 giây</small></th><th>Dồn dập<small>từ 6 kết quả trong 10 phút</small></th><th>Trùng ghi chú<small>nội dung lặp từ 3 lần</small></th><th>Không nghe, bận<small>% các lần ghi</small></th><th>Ghi cách cũ<small>không có dấu bấm Gọi</small></th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) { return '<tr data-nvd="' + esc(r.ma_tk) + '" style="cursor:pointer" title="Bấm để xem danh sách lần ghi"><td class="rh"><b>' + esc(r.ho_ten) + '</b><small>' + esc(shopName((D.acc[r.ma_tk] || {}).id_shop)) + '</small></td><td data-label="Lần ghi">' + r.tong + '</td><td data-label="Nhanh">' + c(r.nhanh, 1) + '</td><td data-label="Rời app">' + c(r.roi_ngan, 1) + '</td><td data-label="Dồn dập">' + c(r.dot_bien, 1) + '</td><td data-label="Trùng">' + c(r.trung_ghi_chu, 1) + '</td><td data-label="Không nghe">' + (Number(r.ty_le_khong_nghe) >= 70 && r.tong >= 10 ? tag('t-late', r.ty_le_khong_nghe + '%') : r.ty_le_khong_nghe + '%') + '</td><td data-label="Cách cũ">' + c(r.cach_cu, 0) + '</td></tr>' }).join('') : '<tr><td colspan="8" class="empty meta">Chưa có kết quả nào trong khoảng ngày này.</td></tr>') + '</tbody></table></div></details>';
    h += '<details class="ro nvh"><summary>Cách đọc báo cáo này</summary>Một dòng có nhiều ô cam chưa nói lên điều gì chắc chắn, chỉ nên là lý do để quản lý gọi lại vài khách của nhân viên đó, hoặc đối chiếu với dữ liệu tiêm thực tế. App chỉ biết nhân viên đã bấm nút Gọi hoặc Nhắn, không biết cuộc gọi hay tin nhắn có thật sự xảy ra. Có thể nhân viên gọi bằng máy khác hoặc nhắn Zalo trên máy tính.</details>';
    return h
  }
  /* Danh sách lần ghi của một nhân viên trong khoảng ngày, tính trên máy từ dữ liệu đã tải, cùng tiêu chí với báo cáo máy chủ (u_asm_nghi_van) */
  function nvDetail(ma, g) {
    var t = AS.nv, tu = new Date(t.tu + 'T00:00:00'), den = new Date(t.den + 'T23:59:59'), tm = {}; D.turns.forEach(function (x) { tm[x.ma_luot] = x });
    var it = D.tt.filter(function (x) { return x.ma_tk === ma && x.loai_tuong_tac === 'DM-LT1' && !x.huy_luc && x.d && x.d >= tu && x.d <= den }), nw = it.filter(function (x) { return x.vong != null }), gc = {};
    nw.forEach(function (x) { var k = String(x.ghi_chu || '').trim().toLowerCase(); if (k) gc[k] = (gc[k] || 0) + 1 });
    var F = {
      nhanh: function (x) { return x.vong != null && x.bam_goi_luc && (x.d - new Date(x.bam_goi_luc)) < 30000 },
      roi: function (x) { return x.vong != null && (Number(x.roi_app_giay) || 0) < 5 },
      don: function (x) { return x.vong != null && nw.filter(function (y) { return y.d <= x.d && y.d >= x.d - 600000 }).length >= 6 },
      trung: function (x) { return x.vong != null && gc[String(x.ghi_chu || '').trim().toLowerCase()] >= 3 },
      kn: function (x) { return x.ma_kq_goi === 'KHONG_NGHE' || x.ma_kq_goi === 'BAN' },
      cu: function (x) { return x.vong == null && x.ket_qua_lien_lac !== 'DM-KL6' }
    }, NM = { nhanh: 'Lưu nhanh', roi: 'Rời app ngắn', don: 'Dồn dập', trung: 'Trùng ghi chú', kn: 'Không nghe, bận', cu: 'Ghi cách cũ' };
    var items = it.filter(function (x) { return x.vong != null || F.cu(x) }).sort(function (a, b) { return b.d - a.d });
    U.listModal({
      title: nm(ma) + ' · lần ghi kết quả', sub: esc(shopName((D.acc[ma] || {}).id_shop)) + ' · ' + t.tu.split('-').reverse().join('/') + ' – ' + t.den.split('-').reverse().join('/') + '. Tính trên máy từ dữ liệu đã tải, có thể lệch nhẹ so với số ở bảng.', g: g || '', items: items,
      cols: ['Thời gian', 'Khách', 'Kết quả', 'Lần', 'Bấm Gọi → lưu', 'Rời app', 'Ghi chú', 'Dấu hiệu'],
      groups: Object.keys(NM).map(function (k) { return [k, NM[k], F[k]] }),
      row: function (x) { var tr = tm[x.ma_luot] || {}, c = D.cus[tr.ma_khach] || {}, rr = (D.rr || []).filter(function (r) { return r.ma === x.ma_kq_goi })[0], sec = x.bam_goi_luc ? Math.round((x.d - new Date(x.bam_goi_luc)) / 1000) : null;
        return [dstr(x.d), window.LSTEN ? LSTEN('data', x.ma_luot, c.ho_ten || tr.ma_khach || '') : '<b>' + esc(c.ho_ten || tr.ma_khach || '') + '</b>', esc(rr ? rr.ten : (x.ma_kq_goi || (cat(x.ket_qua_lien_lac) || {}).ten || '')), x.vong != null ? x.vong : '<span class="meta">–</span>', sec == null ? '<span class="meta">–</span>' : sec + ' giây', x.vong != null ? (Number(x.roi_app_giay) || 0) + ' giây' : '<span class="meta">–</span>', esc(String(x.ghi_chu || '').slice(0, 80)), Object.keys(F).filter(function (k) { return k !== 'kn' && F[k](x) }).map(function (k) { return tag('t-late', NM[k]) }).join(' ')] }
    })
  }
  X.pages.a_nv = pgNv;
  X.binders.push(function (on) {
    on('#nv-shop', 'onchange', function (x) { AS.nv.shop = x.value; AS.nv.nv = ''; render() }); on('#nv-nv', 'onchange', function (x) { AS.nv.nv = x.value; render() });
    on('#nv-clr', 'onclick', function () { AS.nv.shop = AS.nv.nv = ''; render() });
    document.querySelectorAll('[data-nvd]').forEach(function (r) { r.onclick = function () { nvDetail(r.dataset.nvd) }; r.onkeydown = function (e) { if (e.key === 'Enter') nvDetail(r.dataset.nvd) } });
    on('#nv-go', 'onclick', function () { var t = AS.nv; t.tu = $('#nv-tu').value; t.den = $('#nv-den').value; if (!t.tu || !t.den || t.tu > t.den) { toast('Chọn khoảng ngày hợp lệ.', 0, 1); return } t.rows = null; t.err = ''; t.loading = false; render() })
  });


  /* ================= CẤU HÌNH GHI NHẬN KẾT QUẢ (ASM tự chỉnh; máy chủ kiểm khoảng giá trị) ================= */
  var CF_KEYS = [
    ['max_vong', 'Số lần xử lý tối đa cho một khách', 'lần, từ 1 đến 10', 1, 10],
    ['max_vong_ngay', 'Số lần xử lý tối đa trong một ngày', 'lần, 0 = không giới hạn', 0, 10],
    ['min_giay_goi', 'Thời gian tối thiểu từ lúc bấm Gọi đến lúc lưu', 'giây, từ 0 đến 600', 0, 600],
    ['bat_buoc_bam_goi', 'Bắt buộc bấm Gọi trong app trước khi lưu', '1 = bắt buộc, 0 = không', 0, 1],
    ['huy_giay', 'Thời gian được hủy lần ghi vừa lưu', 'giây, từ 0 đến 3600', 0, 3600]
  ];
  var CF_FLAGS = [['mien_nhan', 'Miễn nhắn'], ['ghi_chu_bb', 'Bắt buộc ghi chú'], ['can_hen', 'Cần ngày hẹn'], ['can_vaccine', 'Cần vaccine'], ['can_ngay_tiem', 'Cần ngày tiêm'], ['can_noi_tiem', 'Cần nơi tiêm'], ['can_ly_do', 'Cần lý do']];
  var CF_GRP = { chua: 'Chưa liên lạc được', duoc: 'Đã liên lạc được', cuoi: 'Kết thúc lượt' };
  /* THÔNG TIN TRUNG TÂM (tối đa 2): tên, địa chỉ, điểm nhận diện, hotline bác sĩ, giờ mở cửa, link Google Maps, nội dung cố định. Cấu hình MỘT lần, mọi nhà thuốc vệ tinh dùng chung; NV chọn hoặc dùng mặc định. Chỉ ASM sửa (hàm u_asm_tt_save, SQL 027). */
  function ttCard() {
    var T = window.VXTT, st = T && T.st, h = '<div class="card tt-card"><h2>Thông tin trung tâm (dùng chung toàn hệ thống)</h2><div class="meta" style="margin-bottom:8px">Nhập một lần cho tối đa 2 trung tâm. Mọi tin nhắn vaccine (Data, cọc, sau tiêm) của tất cả nhà thuốc tự lấy thông tin này. Nhân viên chọn trung tâm khi soạn tin, hoặc dùng trung tâm mặc định.</div>';
    if (!T) return h + '<div class="meta">Chưa tải được.</div></div>';
    if (!st.rows) { T.load(false, function () { if (document.querySelector('.tt-card')) render() }); return h + '<div class="meta">Đang tải…</div></div>' }
    if (st.err) return h + '<div class="meta" style="color:var(--bad,#b42318)">Chưa bật tính năng này trên máy chủ (cần chạy SQL 027). Trong lúc chờ, dùng dòng TT-TRUNGTAM trong Thư viện.</div></div>';
    var f = function (r, k, ph, n) { return '<input class="tt-f" data-tt="' + k + '" placeholder="' + ph + '" maxlength="' + n + '" value="' + esc(r[k] || '') + '" style="width:100%;margin:3px 0">' };
    st.rows.forEach(function (r, i) {
      h += '<div class="tt-s" data-ma="' + esc(r.ma) + '" style="padding:10px 0;border-top:1px solid var(--line)"><b>Trung tâm ' + (i + 1) + '</b> ' + (r.dang_dung ? '<span class="meta">đang dùng' + (r.mac_dinh ? ' · mặc định' : '') + '</span>' : '<span class="meta">chưa dùng</span>') +
        f(r, 'ten', 'Tên trung tâm (ví dụ: Trung tâm tiêm chủng Long Châu …)', 120) + f(r, 'dia_chi', 'Địa chỉ', 200) + f(r, 'diem_nhan_dien', 'Điểm nhận diện (ví dụ: đối diện cổng chợ…)', 200) + f(r, 'hotline_bs', 'Hotline bác sĩ', 40) + f(r, 'gio_mo_cua', 'Giờ mở cửa', 60) + f(r, 'ban_do', 'Link Google Maps (https://…)', 300) +
        '<textarea class="tt-f" data-tt="noi_dung_co_dinh" placeholder="Nội dung cố định về trung tâm (nếu có), tự chèn vào tin khi bật Địa chỉ trung tâm hoặc dùng biến THONG_TIN_TRUNG_TAM" maxlength="1000" style="width:100%;min-height:70px;margin:3px 0">' + esc(r.noi_dung_co_dinh || '') + '</textarea>' +
        '<div class="row" style="gap:14px;flex-wrap:wrap;align-items:center;margin-top:4px"><label class="meta"><input type="checkbox" class="tt-dd"' + (r.dang_dung ? ' checked' : '') + '> Đang dùng</label><label class="meta"><input type="checkbox" class="tt-md"' + (r.mac_dinh ? ' checked' : '') + '> Mặc định</label><button class="btn b1 tt-save">Lưu trung tâm này</button></div></div>'
    });
    return h + '</div>'
  }
  function pgCf() {
    var h = head('Cấu hình ghi nhận', 'Quy tắc khi nhân viên ghi kết quả gọi và nhắn. Thay đổi có hiệu lực ngay cho mọi nhân viên (nhân viên cần tải lại trang).', '');
    h += ttCard();
    h += '<div class="card"><h2>Quy tắc chung</h2>' + CF_KEYS.map(function (k) {
      return '<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:220px"><b>' + k[1] + '</b><div class="meta">' + k[2] + '</div></div><input type="number" class="cf-n" data-k="' + k[0] + '" min="' + k[3] + '" max="' + k[4] + '" value="' + cfgN(k[0], 0) + '" style="width:90px"><button class="btn b2 cf-ns" data-k="' + k[0] + '">Lưu</button></div>'
    }).join('') + '</div>';
    ['chua', 'duoc', 'cuoi'].forEach(function (g) {
      var L = D.rr.filter(function (r) { return r.nhom === g }).sort(function (a, b) { return a.thu_tu - b.thu_tu });
      if (!L.length) return;
      h += '<div class="card"><h2>' + CF_GRP[g] + '</h2><div class="meta" style="margin-bottom:6px">Mã, nhóm và việc có kết thúc lượt hay không là cố định, không sửa ở đây.</div>' + L.map(function (r) {
        return '<div class="cf-r" data-ma="' + esc(r.ma) + '" style="padding:10px 0;border-top:1px solid var(--line)"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><input class="cf-ten" value="' + esc(r.ten) + '" maxlength="60" style="flex:1;min-width:180px">' + (r.la_cuoi ? tag('t-today', 'Kết thúc lượt') : '') + '<label class="meta"><input type="checkbox" class="cf-dd"' + (r.dang_dung ? ' checked' : '') + '> Đang dùng</label></div>' +
          '<div class="row" style="gap:6px 14px;flex-wrap:wrap;margin:8px 0">' + CF_FLAGS.map(function (f) { return '<label class="meta"><input type="checkbox" class="cf-f" data-f="' + f[0] + '"' + (r[f[0]] ? ' checked' : '') + '> ' + f[1] + '</label>' }).join('') + '</div>' +
          '<div class="row" style="gap:8px;align-items:center"><input class="cf-gy" placeholder="Gợi ý ghi chú cho nhân viên" maxlength="200" value="' + esc(r.goi_y_ghi_chu || '') + '" style="flex:1"><button class="btn b1 cf-rs">Lưu</button></div></div>'
      }).join('') + '</div>'
    });
    return h
  }
  X.pages.a_cf = pgCf;
  X.binders.push(function () {
    [].forEach.call(document.querySelectorAll('.tt-save'), function (b) {
      b.onclick = function () {
        var box = b.closest('.tt-s'), g = function (k) { return box.querySelector('.tt-f[data-tt="' + k + '"]').value.trim() }, mp = g('ban_do');
        if (mp && !/^https:\/\//i.test(mp)) { toast('Link bản đồ phải bắt đầu bằng https://', 0, 1); return }
        var dd = box.querySelector('.tt-dd').checked, md = box.querySelector('.tt-md').checked;
        if (dd && !g('ten') && !g('dia_chi')) { toast('Trung tâm đang dùng cần có tên hoặc địa chỉ.', 0, 1); return }
        if (md && !dd) { toast('Trung tâm mặc định phải đang dùng.', 0, 1); return }
        b.disabled = true;
        rpc('u_asm_tt_save', { p_ma: box.getAttribute('data-ma'), p_ten: g('ten'), p_dia_chi: g('dia_chi'), p_diem: g('diem_nhan_dien'), p_hotline: g('hotline_bs'), p_gio: g('gio_mo_cua'), p_ban_do: mp, p_noi_dung: g('noi_dung_co_dinh'), p_dang_dung: dd, p_mac_dinh: md })
          .then(function () { window.VXTT.load(true, function () { toast('Đã lưu thông tin trung tâm'); render() }) }, function (e) { b.disabled = false; toast((e && e.message) || 'Không lưu được.', 0, 1) })
      }
    })
  });
  X.binders.push(function () {
    [].forEach.call(document.querySelectorAll('.cf-ns'), function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-k'), v = document.querySelector('.cf-n[data-k="' + k + '"]').value;
        if (v === '' || isNaN(Number(v))) { toast('Nhập một số.', 0, 1); return }
        b.disabled = true;
        rpc('u_asm_cfg_save', { p_khoa: k, p_gia_tri: parseInt(v, 10) }).then(function () { done('Đã lưu') }, function (e) { b.disabled = false; toast((e && e.message) || 'Không lưu được.', 0, 1) })
      }
    });
    [].forEach.call(document.querySelectorAll('.cf-rs'), function (b) {
      b.onclick = function () {
        var box = b.closest('.cf-r'), f = function (n) { var e = box.querySelector('.cf-f[data-f="' + n + '"]'); return !!(e && e.checked) };
        b.disabled = true;
        rpc('u_asm_rr_save', { p_ma: box.getAttribute('data-ma'), p_ten: box.querySelector('.cf-ten').value, p_mien_nhan: f('mien_nhan'), p_ghi_chu_bb: f('ghi_chu_bb'), p_can_hen: f('can_hen'), p_can_vaccine: f('can_vaccine'), p_can_ngay_tiem: f('can_ngay_tiem'), p_can_noi_tiem: f('can_noi_tiem'), p_can_ly_do: f('can_ly_do'), p_goi_y: box.querySelector('.cf-gy').value, p_dang_dung: box.querySelector('.cf-dd').checked })
          .then(function () { done('Đã lưu') }, function (e) { b.disabled = false; toast((e && e.message) || 'Không lưu được.', 0, 1) })
      }
    })
  });

  /* ================= đăng ký trang và sự kiện ================= */
  X.pages.a_tk = pgTk; X.pages.a_tl = pgTl; X.pages.a_pd = pgPd;
  X.binders.push(function (on) {
    var all = function (s, fn) { [].slice.call(document.querySelectorAll(s)).forEach(fn) }, byAcc = function (ma) { return D.acc[ma] };
    if (AS.tl.tab === 'vx' && S.page === 'a_tl' && window.ASMD2) ASMD2.bind(on);
    if (AS.tl.tab === 'kho' && S.page === 'a_tl' && window.ASMLIB) ASMLIB.bind(on);
    if (AS.tl.tab === 'quet' && S.page === 'a_tl' && window.ASMSCAN) ASMSCAN.bind(on);
    if (AS.tl.tab === 'anh' && S.page === 'a_tl' && window.ASMIMG) ASMIMG.bind(on);
    if (S.page === 'a_tk' && window.ASMHR) ASMHR.bind(on);
    on('#tk-new', 'onclick', function () { accModal(null) });
    on('#tk-q', 'oninput', function (x) { AS.tk.q = x.value; var p = x.selectionStart; render(); var n = $('#tk-q'); n.focus(); n.setSelectionRange(p, p) });
    on('#tk-shop', 'onchange', function (x) { AS.tk.shop = x.value; render() });
    all('[data-tkst]', function (b) { b.onclick = function () { AS.tk.st = b.dataset.tkst; render() } });
    all('[data-tknosdt]', function (b) { b.onclick = function () { AS.tk.nosdt = !AS.tk.nosdt; render() } });
    all('[data-tkedit]', function (b) { b.onclick = function () { accModal(byAcc(b.dataset.tkedit)) } });
    all('[data-tkpw]', function (b) { b.onclick = function () { pwAsm(byAcc(b.dataset.tkpw)) } });
    all('[data-tklock]', function (b) { b.onclick = function () { lockAsm(byAcc(b.dataset.tklock)) } });
    all('[data-tkdel]', function (b) { b.onclick = function () { delAsm(byAcc(b.dataset.tkdel)) } });
    all('[data-setql]', function (b) { b.onclick = function () { setQl(b.dataset.setql) } });
    all('[data-delshop]', function (b) { b.onclick = function () { delShop(b.dataset.delshop) } });
    all('[data-delshoprow]', function (b) { b.onclick = function () { delShopRow(b.dataset.delshoprow) } });
    /* nhớ nhóm Shop nào đang mở để vẽ lại không bị gập */
    all('.shg > summary', function (sm) { sm.addEventListener('click', function () { var d = sm.parentNode; setTimeout(function () { AS.tk.open[d.getAttribute('data-s')] = d.open }, 0) }) });
    all('#hrbox > summary', function (sm) { sm.addEventListener('click', function () { var d = sm.parentNode; setTimeout(function () { AS.tk.hrOpen = d.open }, 0) }) });
    all('.nvd > summary', function (sm) { sm.addEventListener('click', function () { var d = sm.parentNode; setTimeout(function () { AS.nv.open = d.open }, 0) }) });
    all('[data-nvr]', function (b) { b.onclick = function () { var t = AS.nv, n = Number(b.dataset.nvr); t.den = isoD(new Date()); t.tu = isoD(new Date(Date.now() - (n - 1) * 864e5)); t.rows = null; t.err = ''; t.loading = false; render() } });
    all('[data-tltab]', function (b) { b.onclick = function () { AS.tl.tab = b.dataset.tltab; render() } });
    all('[data-tlg]', function (b) { b.onclick = function () { AS.tl.nhom = b.dataset.tlg; render() } });
    on('#tl-st', 'onchange', function (x) { AS.tl.st = x.value; render() });
    on('#tl-q', 'oninput', function (x) { AS.tl.q = x.value; var p = x.selectionStart; render(); var n = $('#tl-q'); n.focus(); n.setSelectionRange(p, p) });
    on('#tl-new', 'onclick', function () { tplModal(null) });
    all('[data-tpedit]', function (b) { b.onclick = function () { tplModal(D.tpl.filter(function (x) { return x.ma === b.dataset.tpedit })[0]) } });
    all('[data-tpok]', function (b) { b.onclick = function () { tplState(b.dataset.tpok, 'DANG_DUNG', 'Mẫu ' + b.dataset.tpok + ' đang dùng') } });
    all('[data-tpoff]', function (b) { b.onclick = function () { tplState(b.dataset.tpoff, 'NGUNG_DUNG', 'Đã ngừng mẫu ' + b.dataset.tpoff) } });
    on('#km-new', 'onclick', function () { promoModal(null) });
    all('[data-kmedit]', function (b) { b.onclick = function () { promoModal(D.promos.filter(function (x) { return x.ma === b.dataset.kmedit })[0]) } });
    on('#pd-new', 'onclick', function () { ruleModal(null) });
    on('#pd-up', 'onclick', function () { AS.tl.tab = 'kho'; if (window.ASMLIB) ASMLIB.select('PHAC_DO'); S.page = 'a_tl'; render(); var tries = 0, tm = setInterval(function () { var h = [].slice.call(document.querySelectorAll('.card h2')).filter(function (x) { return /^2\./.test(x.textContent.trim()) })[0]; if (h) { clearInterval(tm); h.scrollIntoView({ behavior: 'smooth', block: 'start' }) } else if (++tries > 20) clearInterval(tm) }, 300) });
    all('[data-pdedit]', function (b) { b.onclick = function () { ruleModal(D.rules.filter(function (x) { return x.ma === b.dataset.pdedit })[0]) } });
    all('[data-pdok]', function (b) { b.onclick = function () { var r = D.rules.filter(function (x) { return x.ma === b.dataset.pdok })[0]; ruleSave(r, { p_trang_thai: 'DANG_DUNG' }).then(function () { return done('Phác đồ ' + r.ten + ' đang dùng') }, fail) } });
    all('[data-pdoff]', function (b) { b.onclick = function () { var r = D.rules.filter(function (x) { return x.ma === b.dataset.pdoff })[0]; ruleSave(r, { p_trang_thai: 'NGUNG_DUNG' }).then(function () { return done('Đã ngừng ' + r.ten) }, fail) } });
    on('#pd-tv', 'oninput', function (x) { AS.pd.tv = x.value; var p = x.selectionStart; render(); var n = $('#pd-tv'); n.focus(); n.setSelectionRange(p, p) });
    on('#pd-tu', 'onchange', function (x) { AS.pd.tu = x.value; render() }); on('#pd-tg', 'onchange', function (x) { AS.pd.tg = x.value; render() })
  })
})();

;

/* ===== asm-dot2.js ===== */
/* ĐỢT 2 (30/11/2026): danh mục vaccine lẻ (Thư viện → Danh mục vaccine), chủ đề giao Data, nguồn DATA.
 * Ghi qua RPC trong pilot-supabase/023_dot2_nguon_vaccine_chu_de.sql (chỉ ASM gọi được). Không xóa: chỉ thêm, sửa tên, ngừng dùng.
 * Khi chưa áp SQL 023 (D.src = null) các phần này hiện thông báo, phần còn lại của app chạy như cũ. */
var ASMD2 = (function () {
  var V = { q: '', st: 'on' };
  function ready() { return !!(window.D && D.src) }
  function needSql() { return '<div class="alert" style="background:var(--warn-bg)"><i>!</i><div><b>Chưa áp SQL Đợt 2</b><small>Phần này cần chạy file 023_dot2_nguon_vaccine_chu_de.sql trên Supabase trước. Phần còn lại của app vẫn dùng bình thường.</small></div></div>' }
  function money(n) { return n == null || n === '' ? '<span class="meta">–</span>' : Number(n).toLocaleString('vi-VN') + ' đ' }
  function num(s) { s = String(s == null ? '' : s).replace(/[^\d]/g, ''); return s === '' ? null : Number(s) }
  function sheet(inner, w) { var d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="card" style="width:100%;max-width:' + (w || 560) + 'px;border-radius:22px 22px 0 0;padding:18px;max-height:92vh;overflow:auto">' + inner + '</div>'; document.body.appendChild(d); d.onclick = function (e) { if (e.target === d) d.remove() }; return d }
  function after(msg) { toast(msg); return load(true).then(function () { render() }) }

  /* ---------- Danh mục vaccine lẻ ---------- */
  function vxPage() {
    if (!ready()) return needSql();
    var q = V.q.trim().toLowerCase(), all = D.vac || [], L = all.filter(function (v) { return (V.st === '' || (V.st === 'on' ? v.dang_dung : !v.dang_dung)) && (!q || (v.ten + ' ' + (v.phong_benh || '') + ' ' + (v.hang || '')).toLowerCase().indexOf(q) >= 0) });
    var h = '<div class="pcf"><div class="search" style="flex:1 1 200px;min-width:0;max-width:none">' + ic('search') + '<input id="vx-q" placeholder="Tìm vaccine, bệnh, hãng…" aria-label="Tìm vaccine" value="' + esc(V.q) + '"></div>' + ASM.X.u.sel('vx-st', [['on', 'Đang dùng (' + all.filter(function (v) { return v.dang_dung }).length + ')'], ['off', 'Ngừng dùng'], ['', 'Tất cả']], V.st) + '<button class="btn b1" id="vx-add" style="min-height:42px">+ Thêm vaccine lẻ</button></div>';
    h += '<div class="alert"><i>i</i><div><b>Thêm một lần, dùng ở mọi nơi</b><small>Vaccine đang dùng ở đây tự có trong: ô chọn vaccine khi nhân viên ghi Hẹn qua tiêm hoặc Đã tiêm, Từ điển vaccine, giá trong Gợi ý tin nhắn. Nếu Bảng giá (file Excel) đã có vaccine cùng tên thì giá lấy theo Bảng giá. Không xóa được, chỉ ngừng dùng để giữ lịch sử.</small></div></div>';
    h += '<div class="card" style="padding:6px 8px"><div class="tw"><table><thead><tr><th>Vaccine</th><th>Phòng bệnh</th><th>Hãng</th><th>Giá</th><th>Trạng thái</th><th>Cập nhật</th><th></th></tr></thead><tbody>' + L.map(function (v) {
      return '<tr><td><b>' + esc(v.ten) + '</b><small>' + esc(v.ma) + (v.ghi_chu ? ' · ' + esc(v.ghi_chu) : '') + '</small></td><td>' + esc(v.phong_benh || '') + '</td><td>' + esc(v.hang || '') + '</td><td>' + money(v.gia) + '</td><td>' + (v.dang_dung ? '<span class="tag t-ok">Đang dùng</span>' : '<span class="tag t-new">Ngừng dùng</span>') + '</td><td>' + dstr(loc(v.cap_nhat_luc)) + '</td><td><button class="btn b3" data-vxe="' + esc(v.ma) + '" style="min-height:36px;font-size:13px">Sửa</button></td></tr>' }).join('') +
      (L.length ? '' : '<tr><td colspan="7" class="empty">' + (all.length ? 'Không có vaccine phù hợp.' : 'Chưa có vaccine nào. Bấm "Thêm vaccine lẻ", ví dụ Tay chân miệng.') + '</td></tr>') + '</tbody></table></div></div>';
    return h
  }
  function vxModal(v) {
    v = v || {}; var isNew = !v.ma;
    var d = sheet('<h2 style="font-size:19px;margin:0 0 10px">' + (isNew ? 'Thêm vaccine lẻ' : 'Sửa ' + esc(v.ten)) + '</h2>' +
      '<label class="field">Tên vaccine *<input id="vm-ten" maxlength="120" placeholder="Ví dụ: Vaccine Tay chân miệng" value="' + esc(v.ten || '') + '"></label>' +
      '<div class="form2"><label class="field">Phòng bệnh<input id="vm-pb" placeholder="Ví dụ: Tay chân miệng" value="' + esc(v.phong_benh || '') + '"></label><label class="field">Hãng / nước sản xuất<input id="vm-hang" value="' + esc(v.hang || '') + '"></label></div>' +
      '<div class="form2"><label class="field">Giá lẻ (đồng)<input id="vm-gia" inputmode="numeric" placeholder="Ví dụ: 850000" value="' + (v.gia == null ? '' : esc(String(Number(v.gia)))) + '"></label><label class="field">Ghi chú<input id="vm-gc" value="' + esc(v.ghi_chu || '') + '"></label></div>' +
      (isNew ? '' : '<label class="sw"><input type="checkbox" id="vm-on" ' + (v.dang_dung ? 'checked' : '') + '><div><b>Đang dùng</b><small>Tắt để ẩn khỏi các màn, lịch sử vẫn giữ.</small></div></label>') +
      '<div class="acts" style="margin-top:12px"><button class="btn b3" id="vm-x" style="flex:1">Hủy</button><button class="btn b1" id="vm-ok" style="flex:1.4">' + (isNew ? 'Thêm' : 'Lưu') + '</button></div>', 520);
    d.querySelector('#vm-x').onclick = function () { d.remove() };
    d.querySelector('#vm-ok').onclick = function () {
      var b = this, ten = d.querySelector('#vm-ten').value.trim(), gia = num(d.querySelector('#vm-gia').value), on = d.querySelector('#vm-on');
      if (!ten) { toast('Nhập tên vaccine.', 0, 1); return }
      b.disabled = true;
      rpc('u_asm_vaccine_save', { p_ma: v.ma || null, p_ten: ten, p_phong_benh: d.querySelector('#vm-pb').value, p_hang: d.querySelector('#vm-hang').value, p_gia: gia, p_ghi_chu: d.querySelector('#vm-gc').value, p_dang_dung: on ? on.checked : true, p_req: rid() })
        .then(function () { d.remove(); return after(isNew ? 'Đã thêm ' + ten : 'Đã lưu ' + ten) }, function (e) { b.disabled = false; fail(e) })
    }
  }

  /* ---------- Danh sách sửa nhanh: chủ đề giao Data, nguồn DATA ---------- */
  function listEditor(o) {
    var d = sheet('', 600);
    function draw() {
      var L = o.items();
      d.querySelector('.card').innerHTML = '<div class="row2" style="align-items:flex-start"><div><h2 style="font-size:19px;margin:0 0 4px">' + o.title + '</h2><div class="meta">' + o.sub + '</div></div><button class="btn b3" data-x style="min-height:40px">Quay lại</button></div>' +
        '<div style="display:grid;gap:8px;margin:12px 0">' + L.map(function (x) { return '<div class="row" style="gap:8px;flex-wrap:wrap;border:1px solid var(--line);border-radius:var(--r-md);padding:8px 10px"><input data-n="' + esc(x.ma) + '" value="' + esc(x.ten) + '" maxlength="' + o.max + '" aria-label="Tên" style="flex:1 1 200px;min-height:42px"><label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-on="' + esc(x.ma) + '" ' + (x.on ? 'checked' : '') + ' style="width:20px;height:20px;accent-color:var(--teal)"><span class="meta">Đang dùng</span></label>' + (x.note ? '<span class="meta">' + x.note + '</span>' : '') + '<button class="btn b3" data-sv="' + esc(x.ma) + '" style="min-height:40px">Lưu</button></div>' }).join('') + '</div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><input id="le-new" placeholder="' + o.ph + '" maxlength="' + o.max + '" style="flex:1 1 220px;min-height:44px"><button class="btn b1" id="le-add" style="min-height:44px">+ Thêm</button></div>';
      d.querySelector('[data-x]').onclick = function () { d.remove() };
      function save(ma, ten, on, b) { if (!ten.trim()) { toast('Nhập tên.', 0, 1); return } b.disabled = true; rpc(o.fn, o.args(ma, ten.trim(), on)).then(function () { toast('Đã lưu ' + ten.trim()); return load(true) }).then(function () { render(); draw() }, function (e) { b.disabled = false; fail(e) }) }
      d.querySelectorAll('[data-sv]').forEach(function (b) { b.onclick = function () { var ma = b.dataset.sv; save(ma, d.querySelector('[data-n="' + ma + '"]').value, d.querySelector('[data-on="' + ma + '"]').checked, b) } });
      d.querySelector('#le-add').onclick = function () { save(null, d.querySelector('#le-new').value, true, this) }
    }
    draw()
  }
  function topicModal() {
    if (!ready()) { toast('Cần áp SQL Đợt 2 trước khi thêm chủ đề.', 0, 1); return }
    listEditor({
      title: 'Chủ đề giao Data', sub: 'Chủ đề dùng khi giao Data và để lọc ở Phân công Data, Báo cáo. Không xóa được, chỉ ngừng dùng (lượt đã giao vẫn giữ chủ đề cũ).', ph: 'Tên chủ đề mới, ví dụ: Tay chân miệng', max: 60, fn: 'u_asm_topic_save',
      items: function () { return Object.keys(D.dm).map(function (k) { return D.dm[k] }).filter(function (c) { return c.loai === 'CHU_DE' }).sort(function (a, b) { return (a.thu_tu || 0) - (b.thu_tu || 0) }).map(function (c) { var n = D.turns.filter(function (t) { return t.ma_chu_de === c.ma_dm }).length; return { ma: c.ma_dm, ten: c.ten, on: c.dang_dung, note: n + ' lượt' } }) },
      args: function (ma, ten, on) { return { p_ma_dm: ma, p_ten: ten, p_dang_dung: on, p_req: rid() } }
    })
  }
  function sourceModal() {
    if (!ready()) { toast('Cần áp SQL Đợt 2 trước khi thêm nguồn.', 0, 1); return }
    listEditor({
      title: 'Nguồn DATA', sub: 'Nguồn ghi vào từng khách khi nạp, dùng để lọc ở Kho Data. Không xóa được, chỉ ngừng dùng.', ph: 'Tên nguồn mới, ví dụ: Phòng khám đối tác', max: 80, fn: 'u_asm_source_save',
      items: function () { return (D.src || []).map(function (s) { var n = Object.keys(D.cus).filter(function (k) { return D.cus[k].ma_nguon === s.ma }).length; return { ma: s.ma, ten: s.ten, on: s.dang_dung, note: n + ' khách' } }) },
      args: function (ma, ten, on) { return { p_ma: ma, p_ten: ten, p_dang_dung: on, p_req: rid() } }
    })
  }
  /* Tạo nhanh một tên nguồn hoặc chủ đề rồi chọn luôn (cb nhận mã mới). Chỉ thêm, không xóa. */
  function quickAdd(kind, cb) {
    if (!ready()) { toast('Cần áp SQL Đợt 2 trước.', 0, 1); return }
    var K = kind === 'source' ? { t: 'Tạo tên nguồn DATA', s: 'Ví dụ: Nguồn Cúm, Nguồn HPV từ công ty, Phòng khám đối tác. Tạo một lần, dùng lại cho các lần nạp sau, lọc được ở Kho Data và Phân công Data.', ph: 'Tên nguồn mới', max: 80, fn: 'u_asm_source_save' }
      : { t: 'Thêm chủ đề giao Data', s: 'Ví dụ: Cúm mùa, HPV, Sốt xuất huyết. Dùng khi giao Data và để lọc ở Lịch sử giao, Báo cáo.', ph: 'Tên chủ đề mới', max: 60, fn: 'u_asm_topic_save' };
    var d = sheet('<h2 style="font-size:19px;margin:0 0 4px">' + K.t + '</h2><div class="meta" style="margin-bottom:12px">' + K.s + '</div><input id="qa-n" placeholder="' + K.ph + '" maxlength="' + K.max + '" aria-label="' + K.ph + '" style="width:100%;min-height:46px;border:1px solid var(--line);border-radius:var(--r-sm);padding:10px;font-size:16px;background:var(--card)"><div class="acts" style="margin-top:12px"><button class="btn b3" id="qa-x" style="flex:1">Hủy</button><button class="btn b1" id="qa-ok" style="flex:1.4">Tạo</button></div>', 480);
    var inp = d.querySelector('#qa-n'); setTimeout(function () { inp.focus() }, 50);
    d.querySelector('#qa-x').onclick = function () { d.remove() };
    function go() {
      var ten = inp.value.trim(), b = d.querySelector('#qa-ok'); if (!ten) { toast('Nhập tên.', 0, 1); return } if (b.disabled) return; b.disabled = true; b.textContent = 'Đang tạo…';
      rpc(K.fn, kind === 'source' ? { p_ma: null, p_ten: ten, p_dang_dung: true, p_req: rid() } : { p_ma_dm: null, p_ten: ten, p_dang_dung: true, p_req: rid() })
        .then(function (r) { d.remove(); toast('Đã tạo ' + ten); var ma = r && (kind === 'source' ? r.ma : r.ma_dm); return load(true).then(function () { if (cb && ma) cb(ma); render() }) }, function (e) { b.disabled = false; b.textContent = 'Tạo'; fail(e) })
    }
    d.querySelector('#qa-ok').onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go() }
  }
  function bind(on) {
    on('#vx-q', 'oninput', function (x) { V.q = x.value; var pos = x.selectionStart; render(); var n = $('#vx-q'); if (n) { n.focus(); n.setSelectionRange(pos, pos) } });
    on('#vx-st', 'onchange', function (x) { V.st = x.value; render() });
    on('#vx-add', 'onclick', function () { vxModal(null) });
    document.querySelectorAll('[data-vxe]').forEach(function (b) { b.onclick = function () { vxModal((D.vac || []).filter(function (v) { return v.ma === b.dataset.vxe })[0]) } });
  }
  return { ready: ready, needSql: needSql, vxPage: vxPage, vxModal: vxModal, topicModal: topicModal, sourceModal: sourceModal, quickAdd: quickAdd, bind: bind }
})();

;

/* ===== msg.js ===== */
/* GỢI Ý TIN NHẮN + LỜI NÓI KHI GỌI – dùng chung cho Nhân viên và Quản lý (Quản lý chỉ soạn cho lượt của chính mình).
 * Hai chế độ riêng biệt: "Theo quy trình" (MẶC ĐỊNH; 4 mốc D, D+1, D+3, D+7 + Trễ lịch; mẫu tạm từ msg_templates nhóm KH_MOI) và "Theo vaccine".
 * THEO VACCINE (Hải 24/11 tối): app liệt kê vaccine bé đã đến tuổi theo PHÁC ĐỒ; nhân viên chọn 1 vaccine thì app TỰ TÌM trong kho Excel và CHỌN SẴN câu tư vấn,
 *   nguy cơ & đường lây, khuyến mãi (CTKM còn hạn) hoặc CSKH sau tiêm của ĐÚNG vaccine đó (nối qua Bảng giá: bệnh ↔ tên thương mại; xem hàm profile()).
 *   Nhân viên chỉ bật/tắt hoặc đổi, không phải đi tìm trong cả danh sách. Chế độ "Theo quy trình" cũng gắn được vaccine để tự thêm nguy cơ/khuyến mãi.
 * MỌI tin có chữ ký tự động "Người chăm sóc: <tên NV> · <Shop> / SĐT/Zalo: <SĐT NV>" (SĐT lấy từ tài khoản; chưa có thì nhắc nhập ngay); tắt được bằng công tắc.
 * Chỗ trống trong mẫu ({{NGAY_TIEM}}, {{SO_MUI}}, …) hiện ô để nhân viên điền; còn trống mà gửi thì app hỏi lại.
 * Nhóm khách chỉ theo TUỔI (từ ngày sinh); hiện CHƯA có nhóm "bầu" nên mẫu thuộc nhóm bầu được ẩn (AN_BAU).
 * Giá/CTKM trong mẫu đã được ASM quét và thay khi duyệt Bảng giá/CTKM: nhân viên KHÔNG thay giá tại chỗ.
 * Nội dung kho tải lại mỗi khi mở màn soạn tin nếu đã quá 30 giây (ASM duyệt lô mới thì nhân viên thấy ngay lần mở sau).
 * Ba nút gửi, mỗi nút làm đúng việc của nó rồi tự ghi 1 lần "Nhắn" (hàm u_msg_log):
 *   Zalo     = chép tin + mở zalo.me/<số> (Zalo không cho web điền sẵn tin hay tự kết bạn: nhân viên dán tin rồi gửi/kết bạn)
 *   SMS      = mở app tin nhắn tới số, nội dung điền sẵn (đồng thời chép tin phòng khi máy tính không có app SMS)
 *   Sao chép = chỉ chép tin */
var MSG = (function () {
  var CSS = `
.imgrow,.imggrid{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.imggrid{display:grid;grid-template-columns:repeat(3,1fr);overflow:visible}
.ithumb{flex:none;position:relative;width:96px;border:2px solid var(--line);border-radius:14px;background:var(--card);padding:4px;font-size:11px;text-align:left;color:var(--ink);transition:border-color .15s,transform .12s}
.ithumb:active{transform:scale(.97)}.imggrid .ithumb{width:auto}.ithumb img{width:100%;height:64px;object-fit:cover;border-radius:10px;display:block}
.ithumb.on{border-color:var(--teal);background:var(--tint)}.ithumb span{display:block;margin-top:3px;line-height:1.2;max-height:2.4em;overflow:hidden}
.ick{position:absolute;top:6px;right:6px;background:var(--teal);color:#fff;border-radius:50%;width:20px;height:20px;display:grid;place-items:center;font-size:12px}
.person{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}.person:first-child{border-top:0}.person .phone{font-size:20px}
.btn.bo{border:1.5px solid var(--teal);color:var(--teal-d);background:var(--card);min-height:44px}

/* ---- khung màn soạn tin: kính mờ, tông teal/navy của Long Châu ---- */
.modal.mm{align-items:end;background:rgba(6,24,36,.55);overscroll-behavior:none;touch-action:none}.modal.mm .msheet{touch-action:pan-y}
.modal.mm.first{animation:mslide .2s ease-out}
@keyframes mslide{from{transform:translateY(18px)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.modal.mm.first{animation:none}.abt,.ithumb,.mcard,.mrow{transition:none}}
.msheet{width:100%;max-width:580px;max-height:94vh;max-height:94dvh;display:flex;flex-direction:column;background:var(--bg);border-radius:26px 26px 0 0;overflow:hidden;box-shadow:0 -14px 48px rgba(6,24,36,.38)}
@media(min-width:960px){.modal.mm{align-items:center}.msheet{border-radius:26px;max-height:90vh}}
.mhd{position:relative;flex:none;padding:14px 16px 14px;color:#fff;background:radial-gradient(120% 150% at 0% 0%,rgba(0,187,186,.5),transparent 55%),radial-gradient(90% 130% at 100% 0%,rgba(253,130,6,.2),transparent 52%),linear-gradient(160deg,#0c3b50,#082A3E 62%,#0a2233)}
.mtop{display:flex;align-items:center;gap:12px}.mav{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-weight:700;font-size:18px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.mtt{min-width:0;flex:1}.mtt .t1{font-weight:700;font-size:17px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mtt .t2{font-size:13px;color:rgba(255,255,255,.76);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mclose{flex:none;width:40px;height:40px;border-radius:13px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;transition:background .15s}.mclose:active{background:rgba(255,255,255,.24)}
.mseg{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:12px;padding:4px;border-radius:15px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.mseg button{border:0;background:none;color:rgba(255,255,255,.84);font-weight:600;font-size:15px;min-height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:7px;transition:background .18s,color .18s,box-shadow .18s}
.mseg button.on{background:#fff;color:var(--navy);box-shadow:0 2px 10px rgba(0,0,0,.2)}.mseg button svg{width:18px;height:18px}
.mbody{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 16px 18px;display:flex;flex-direction:column;gap:16px}.mbody>*{flex:none;min-width:0;max-width:100%}
.mbody section{display:grid;gap:8px;align-content:start;grid-template-columns:minmax(0,1fr)}
.mh{display:flex;align-items:center;gap:8px;margin:0;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--soft)}.mh2{margin-top:6px}
.mnote{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;line-height:1.4}
.sg2{flex:none;width:9px;height:9px;border-radius:50%;background:var(--orange);display:inline-block}
.mft{flex:none;padding:10px 16px calc(12px + env(safe-area-inset-bottom));background:rgba(255,255,255,.84);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);border-top:1px solid var(--line);display:grid;gap:8px}
@media (prefers-color-scheme:dark){.mft{background:rgba(17,37,52,.86)}}
.mst{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;line-height:1.35}.cnt{flex:none;font-weight:700;font-size:12px;border-radius:99px;padding:3px 9px;background:var(--tint);color:var(--teal-d)}
.act3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.act3 .abt{flex-direction:column;gap:3px;min-height:64px;padding:8px 4px;text-align:center}.act3 .abt span{justify-items:center;min-width:0;max-width:100%}.act3 .abt small{max-width:100%;overflow:hidden;text-overflow:ellipsis}
.abt{border:0;border-radius:16px;min-height:56px;padding:0 8px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;text-align:left;transition:transform .12s,box-shadow .2s,opacity .2s}
.abt:active{transform:scale(.97)}.abt:disabled{opacity:.45;box-shadow:none}.abt svg{width:22px;height:22px}.abt span{display:grid;line-height:1.15}.abt b{font-size:15px}.abt small{font-size:11px;font-weight:500;opacity:.85;white-space:nowrap}
.abt.p{background:linear-gradient(135deg,#1f9494,#126868);color:#fff;box-shadow:0 8px 18px rgba(29,135,135,.32)}.abt.s{background:var(--navy);color:#fff}.abt.g{background:var(--card);border:1.5px solid var(--line);color:var(--ink)}
.abt.o{border:1.5px solid var(--teal);background:var(--card);color:var(--teal-d);min-height:46px;width:100%}
.mhd{color:var(--ink);background:var(--card);border-bottom:1px solid var(--line);padding:12px 16px 10px}
.mav{background:var(--tint);border:0;color:var(--teal-d);-webkit-backdrop-filter:none;backdrop-filter:none}
.mtt .t2{color:var(--muted)}.mclose{border:0;background:var(--bg);color:var(--ink)}.mclose:active{background:var(--line)}
.mseg{background:var(--bg);border:0;margin-top:10px;-webkit-backdrop-filter:none;backdrop-filter:none}
.mseg button{color:var(--muted);min-height:38px;font-size:14px}.mseg button.on{background:var(--teal);color:#fff;box-shadow:0 4px 12px rgba(29,135,135,.3)}
.abt.s{background:var(--card);border:1.5px solid var(--teal);color:var(--teal-d)}
.act3{grid-template-columns:1.35fr 1fr 1.15fr}.act3 .abt{flex-direction:row;min-height:52px;gap:7px}.act3 .abt small{display:none}.act3 .abt svg{width:20px;height:20px}
.mfull{position:absolute;inset:0;z-index:6;display:grid;align-items:end;justify-items:center;background:rgba(6,24,36,.55)}.mfs{width:100%;max-width:580px;max-height:92dvh;max-height:92vh;display:flex;flex-direction:column;background:var(--card);border-radius:22px 22px 0 0;overflow:hidden}.mfh{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--line)}.mfh b{flex:1;font-size:16px}.mfm{padding:8px 16px;color:var(--muted);font-size:13px}.mfw{color:var(--warn);font-weight:600}.mfb{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 16px 14px;font-size:16px;line-height:1.6;white-space:normal;user-select:text;-webkit-user-select:text}.mff{display:flex;gap:8px;padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}.mff .abt{flex:1;min-height:48px;justify-content:center}.mpv{flex:none;padding:10px 14px 0;background:var(--bg)}.mpv .ed textarea{min-height:0;height:96px;resize:none;font-size:14px;line-height:1.5;padding:8px 12px}
.mpv .ed .eh,.mpv .ed .ef{padding:6px 12px}.mpv .ed .eh b,.mpv .badge,.mpv .cnt{white-space:nowrap}.mpv .badge{font-size:12px;padding:3px 9px}.cnt.warn{background:var(--warn-bg);color:var(--warn)}.act3 .abt b{white-space:nowrap;font-size:15px}.mpv .ed{transition:border-color .3s,box-shadow .3s}.mpv.flash .ed{animation:vflash .9s cubic-bezier(.2,.8,.2,1)}
@keyframes vflash{0%{border-color:var(--teal);box-shadow:0 0 0 4px rgba(0,187,186,.28);background:var(--tint)}100%{border-color:var(--line);box-shadow:var(--shadow)}}.abt.mbig{width:100%;min-height:50px;margin-top:6px}
.stp{display:grid;grid-template-columns:repeat(5,1fr);position:relative;padding-top:2px}.stp:before{content:"";position:absolute;left:10%;right:10%;top:20px;height:2px;background:var(--line)}
.stp button{border:0;background:none;display:grid;justify-items:center;gap:6px;position:relative;padding:0 2px;font-weight:600;font-size:12px;color:var(--muted);min-height:68px;align-content:start}
.stp i{position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--card);border:2px solid var(--line);font-style:normal;font-size:12px;font-weight:700;color:var(--muted);transition:background .18s,border-color .18s,box-shadow .18s,color .18s}
.stp i svg{width:17px;height:17px}.stp button.on i{background:var(--teal);border-color:var(--teal);color:#fff;box-shadow:0 0 0 5px rgba(29,135,135,.17)}.stp button.on{color:var(--ink)}
.stp .sg{position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:var(--orange);border:2px solid var(--bg)}
.tcard{position:relative;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px 14px 12px 18px;box-shadow:var(--shadow);overflow:hidden}
.tcard:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(var(--teal),#00BBBA)}
.tctop{display:flex;align-items:flex-start;gap:10px}.tcard .tt{flex:1;font-weight:700;font-size:16px;line-height:1.3}.tcard .pv{color:var(--muted);font-size:14px;line-height:1.5;margin-top:8px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mtags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mtags:empty{display:none}
.mp{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--tint);color:var(--teal-d);white-space:nowrap}.mp.ro{background:var(--new-bg);color:var(--new)}.mp.gr{background:var(--ok-bg);color:var(--ok)}.mp.or{background:var(--warn-bg);color:var(--warn)}
.mlink{border:0;background:none;color:var(--teal-d);font-weight:700;font-size:14px;padding:6px 4px;min-height:36px;white-space:nowrap}.mlink:active{opacity:.6}
.mlist{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
.mrow,.mcard{width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 14px;display:flex;align-items:center;gap:10px;color:inherit;transition:border-color .15s,transform .12s,background .15s}
.mrow:active,.mcard:active{transform:scale(.99);border-color:var(--teal)}.mrow>div{flex:1;min-width:0}.mrow b{display:block;font-size:15px;margin-bottom:2px}.mrow span{display:block;color:var(--muted);font-size:13px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mrow svg{flex:none;color:var(--soft);width:18px;height:18px}
.mcard{display:grid;gap:6px;grid-template-columns:minmax(0,1fr)}.mcard.on{border-color:var(--teal);background:var(--tint)}.mcard .mc1{display:flex;gap:8px;align-items:flex-start}.mcard .mc1 b{flex:1;font-size:15px;line-height:1.3}.mcard .pv2{color:var(--muted);font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mck{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;color:transparent;transition:background .15s,border-color .15s;margin-top:1px}.mck svg{width:14px;height:14px;stroke-width:3}.mcard.on .mck{background:var(--teal);border-color:var(--teal);color:#fff}
.mwarn,.mempty{background:var(--card);border:1.5px dashed var(--line);border-radius:18px;padding:16px;color:var(--muted);font-size:14px;line-height:1.5}.mempty{display:grid;gap:2px;text-align:center}.mempty b{color:var(--ink);font-size:16px}
.mwarn{background:var(--warn-bg);border-color:transparent;color:var(--warn)}
.ed{background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow);overflow:hidden}
.ed .eh,.ed .ef{display:flex;align-items:center;gap:8px;padding:9px 12px}.ed .eh{border-bottom:1px solid var(--line)}.ed .ef{border-top:1px solid var(--line);color:var(--muted);font-size:13px}.ed .eh b{font-size:15px}
.ed textarea{display:block;border:0;border-radius:0;min-height:190px;padding:12px 14px;line-height:1.6;font-size:16px;background:transparent;resize:vertical;outline:0}
.badge{font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px}.b-ok{background:var(--ok-bg);color:var(--ok)}.b-ed{background:var(--warn-bg);color:var(--warn)}.over{color:var(--bad);font-weight:700}.longw{color:var(--warn);font-weight:700}
.ls{background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow);overflow:hidden}
.li{display:flex;align-items:center;gap:12px;padding:11px 14px;min-height:58px;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);color:inherit;cursor:pointer}.ls>.li:first-child{border-top:0}
.li .ico{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--tint);color:var(--teal-d)}.li .ico svg{width:19px;height:19px}.li .lt{flex:1;min-width:0}.li .lt b{display:block;font-size:15px}.li .lt small{display:block;color:var(--muted);font-size:13px;line-height:1.35}.li .chev{flex:none;color:var(--soft);width:18px;height:18px}
.li:disabled{opacity:.6}.li select{border:1px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--bg);min-height:40px;max-width:55%}
.tg{position:relative;flex:none;width:48px;height:28px}.tg input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}.tg i{position:absolute;inset:0;border-radius:99px;background:#c9d3dc;transition:background .2s}
.tg i:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.28);transition:transform .2s}.tg input:checked+i{background:var(--teal)}.tg input:checked+i:after{transform:translateX(20px)}.tg input:disabled+i{opacity:.5}.tg input:focus-visible+i{outline:2px solid var(--teal);outline-offset:2px}
.vxl2{display:grid;gap:2px;padding:2px 14px 10px 64px;border-top:0}.vxl2 label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;font-size:14px;cursor:pointer}.vxl2 input{width:20px;height:20px;accent-color:var(--teal);flex:none;margin-top:1px}.vxl2 small{display:block;color:var(--muted)}
.sg3{display:flex;gap:6px;flex-wrap:wrap}.sg3 button{border:1.5px solid var(--line);background:var(--card);border-radius:13px;padding:8px 14px;font-weight:600;min-height:42px;color:var(--ink);transition:border-color .15s,background .15s}.sg3 button.on{border-color:var(--teal);background:var(--tint);color:var(--teal-d)}
.mtabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.mtabs::-webkit-scrollbar{display:none}.mtabs button{flex:none;border:0;background:var(--new-bg);color:var(--new);border-radius:99px;padding:0 14px;font-weight:700;font-size:14px;min-height:40px;display:flex;align-items:center;gap:6px;transition:background .15s,color .15s}
.mtabs button.on{background:var(--navy);color:#fff}.mtabs em{font-style:normal;font-size:12px;opacity:.8}
.mchips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.mchips::-webkit-scrollbar{display:none}
#kcbox .mchips{margin-top:6px}@media(min-width:700px){#kcbox .mchips{flex-wrap:wrap}}.mchips button{flex:none;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:0 12px;font-weight:600;font-size:13px;min-height:36px;color:var(--ink)}.mchips button.on{border-color:var(--teal);background:var(--tint);color:var(--teal-d)}
.dkh{display:flex;align-items:center;gap:10px}.dkh .mh{flex:none}.dkh .mchips{min-width:0;padding:0}.dkh button:before{content:"+";margin-right:6px;font-weight:700}.dkh button.on:before{content:"✓"}@media(max-width:374px){.dkh{gap:6px}.dkh button{padding:0 9px}}@media(max-width:349px){.dkh .mh{display:none}}
.msearch{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:0 14px;min-height:46px;color:var(--soft)}.msearch input{border:0;outline:0;background:none;flex:1;min-width:0;color:var(--ink);font:inherit}
.sk{pointer-events:none}.sk i{display:block;height:12px;border-radius:6px;background:linear-gradient(90deg,var(--new-bg),var(--line),var(--new-bg));background-size:200% 100%;animation:msh 1.2s linear infinite}.sk i+i{margin-top:8px;width:70%}@keyframes msh{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.sk i{animation:none}}
@media (prefers-color-scheme:dark){.mlink,.abt.o{color:#7ee0df}.mp,.cnt,.li .ico{color:#7ee0df}.mp.ro{color:var(--muted)}.abt.s{background:#1b4b63}.tg i{background:#3a5163}.mcard.on{background:#12343f}}
.lbtn{background:none;border:0;text-align:left;color:inherit;padding:0;cursor:pointer;font:inherit}
.sdtbox{display:flex;gap:8px;padding:2px 14px 12px 64px}.sdtbox input,.fvi{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);min-height:44px;font:inherit;color:var(--ink)}.sdtbox input{flex:1;min-width:0}.fvi{display:block;width:100%;margin-top:6px}
.mp.zero{background:var(--warn-bg);color:var(--warn)}.mp.lkw{white-space:normal;line-height:1.35;border-radius:12px;text-align:left;max-width:100%}
.lkit{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.lkit input{margin-top:3px}.lkit span{display:grid;gap:1px}.lkds{color:var(--teal-d);font-weight:600;font-size:13px}.lkds:empty{display:none}.lkpin{color:var(--teal-d);margin-top:4px}.lkdp{margin:2px 0 10px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}.lkdi{font-size:13px;line-height:1.45;margin-bottom:8px}.lkch{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}.lkchip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:8px 12px;font-weight:600;font-size:14px;background:var(--card)}.lkchip:has(input:checked){background:var(--teal);border-color:var(--teal);color:#fff}.lkdt{display:grid;gap:4px;margin-bottom:8px}.lkdt input{width:100%}.lkres2{font-size:14px;line-height:1.5;color:var(--ink)}.lkt{background:var(--card);border:1px solid var(--line);border-radius:14px;margin-bottom:8px;overflow:hidden}.lkt summary{list-style:none;cursor:pointer;padding:11px 13px;display:grid;gap:3px}.lkt summary::-webkit-details-marker{display:none}.lkt summary b{font-size:15px;line-height:1.35}.lkt summary small{color:var(--muted);font-size:13px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.lkt[open] summary small{display:none}.lkx{padding:0 13px 6px;font-size:14px;line-height:1.55}.lkt .mlink{margin:2px 13px 11px}
.lkn{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.lkn::-webkit-scrollbar{display:none}.lkn button{flex:0 0 auto;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:7px 12px;font-size:13px;font-weight:600;min-height:36px}
.lkage{display:grid;grid-template-columns:1fr 1.3fr;gap:8px;margin-bottom:6px}.lkage select,.lkage input{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--card);min-height:44px;color:var(--ink);min-width:0;font-size:15px}.mcard.vac .mtags{margin-top:0}.mcard.vac .mc1{align-items:center}
.psw{display:flex;gap:6px;margin-top:10px}.psw button{flex:1;border:1.5px solid var(--line);background:var(--card);border-radius:13px;min-height:42px;font-weight:600;font-size:14px;color:var(--ink);transition:border-color .15s,background .15s}.psw button.on{border-color:var(--teal);background:var(--tint);color:var(--teal-d)}
.ibtn{flex:none;width:42px;height:42px;border-radius:14px;border:1px solid var(--line);background:var(--card);display:grid;place-items:center;color:var(--teal-d);margin-right:8px}.ibtn svg{width:20px;height:20px}
.lkf{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lkf select{border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--card);min-height:44px;color:var(--ink);min-width:0}
.lkp{padding:12px 14px;display:grid;gap:4px;line-height:1.55;font-size:15px}.lkb{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 13px;margin-bottom:8px;font-size:14px;line-height:1.5}.lkb b{display:block;margin-bottom:2px;font-size:15px}.lkb div b{display:inline;font-size:inherit}.lkr{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)}
.act2{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px}.act2 .abt{flex-direction:column;gap:3px;min-height:60px;text-align:center}.act2 .abt span{justify-items:center}
.mrow2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.mrow2 .abt{min-height:48px;font-size:14px}
@media (prefers-color-scheme:dark){.psw button.on{color:#7ee0df}}
`;
  (function () { try { var s = document.createElement('style'); s.id = 'msg-css'; s.textContent = CSS; document.head.appendChild(s) } catch (e) { } })();
  var ICN = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', sms: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>',
    gift: '<path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20"/><path d="M12 7.5C10 7.5 8 6.7 8 5.2S9.6 3 12 7.5zM12 7.5c2 0 4-.8 4-2.3S14.4 3 12 7.5z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M12 9v4M12 16h.01"/>', spark: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', check: '<path d="M5 12l4.5 4.5L19 7"/>', layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>', route: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>', reset: '<path d="M4 4v6h6M20 20v-6h-6M20 10A8 8 0 0 0 6 6L4 10M4 14a8 8 0 0 0 14 4l2-4"/>'
  };
  Object.keys(ICN).forEach(function (k) { if (!IC[k]) IC[k] = ICN[k] });
  var AN_BAU = true;   /* hiện chưa có nhóm khách "bầu" (Hải 24/11): ẩn mẫu thuộc nhóm bầu khỏi nhân viên. Đặt false để hiện lại. */
  var VARS = ['XUNG_HO', 'XUNG_HO_HOA', 'TEN_NGUOI_LH', 'TEN_BE', 'TUOI', 'TEN_NV', 'TEN_CO_SO', 'DIA_CHI', 'GIO_MO_CUA', 'HOTLINE', 'SDT_NV', 'TEN_VACCINE', 'NGAY_TIEM', 'SO_MUI', 'NGAY_HEN', 'LINK_GOOGLE_MAPS', 'NOI_DUNG_PHAN_HOI'];
  var VARDESC = { XUNG_HO: 'mẹ / bố / anh chị…', XUNG_HO_HOA: 'Mẹ / Bố… (đầu câu)', TEN_NGUOI_LH: 'tên người liên hệ', TEN_BE: 'tên bé', TUOI: 'tuổi bé (ngày/tháng/năm)', TEN_NV: 'tên nhân viên', TEN_CO_SO: 'tên Shop', DIA_CHI: 'địa chỉ Shop', GIO_MO_CUA: 'giờ mở cửa', HOTLINE: 'hotline Shop', SDT_NV: 'SĐT nhân viên (tự điền từ tài khoản)', TEN_VACCINE: 'vaccine nhân viên đã chọn (tự điền)', NGAY_TIEM: 'ngày tiêm (nhân viên điền)', SO_MUI: 'mũi thứ mấy (nhân viên điền)', NGAY_HEN: 'ngày hẹn mũi tiếp (nhân viên điền)', LINK_GOOGLE_MAPS: 'link bản đồ Shop (nhân viên điền)', NOI_DUNG_PHAN_HOI: 'nội dung phản hồi (nhân viên điền)' };
  var PHL = { NGAY_TIEM: 'Ngày tiêm (ví dụ 24/11)', SO_MUI: 'Mũi thứ mấy (ví dụ 2)', NGAY_HEN: 'Ngày hẹn mũi tiếp', LINK_GOOGLE_MAPS: 'Link bản đồ Shop', NOI_DUNG_PHAN_HOI: 'Nội dung phản hồi', TEN_VACCINE: 'Tên vaccine', DIA_CHI: 'Địa chỉ Shop', HOTLINE: 'Hotline Shop', GIO_MO_CUA: 'Giờ mở cửa', SDT_NV: 'SĐT của anh/chị' };
  var STEPS = [['D', 'D · Khởi tạo'], ['D1', 'D+1 · Thăm dò'], ['D3', 'D+3 · Thúc đẩy'], ['D7', 'D+7 · Cấp thiết'], ['TRE', 'Trễ lịch']];
  var STEP_SUB = { D: 'Khởi tạo', D1: 'Thăm dò', D3: 'Thúc đẩy', D7: 'Cấp thiết', TRE: 'Trễ lịch' }, STEP_DOT = { D: 'D', D1: 'D+1', D3: 'D+3', D7: 'D+7', TRE: '' };

  /* ---- Data Cọc (04/12-g): mốc và mẫu mặc định cho tin nhắn cọc. Mẫu trong Thư viện có nhóm COC + cùng bước sẽ đứng trước mẫu mặc định. ---- */
  var STEPS0 = STEPS, STEP_SUB0 = STEP_SUB, STEP_DOT0 = STEP_DOT;
  var CSTEPS = [['M', 'KH mới'], ['L1', 'Lên lại 1'], ['L2', 'Lên lại 2'], ['L3', 'Lên lại 3'], ['ST', 'Sau tiêm']];
  var CSUB = { M: 'KH mới', L1: 'Lên lại 1', L2: 'Lên lại 2', L3: 'Lên lại 3', ST: 'Sau tiêm' }, CDOT = { M: '✦', L1: '1', L2: '2', L3: '3', ST: '✚' };
  /* NGUỒN MẪU (Hải 05/12): mẫu tin cọc lấy từ KHO mẫu đã nạp ở Thư viện, không viết cứng trong app.
   *  - KH mới / Lên lại 1-3: kho "Mẫu tin chung" (MAU_CHUNG), dòng có Mã tin COC-M, COC-L1, COC-L2, COC-L3 (đuôi tùy ý: COC-L1-02). Cột "Áp dụng cho" ghi đúng vaccine thì dòng đó đứng trước dòng "Tất cả".
   *    Trong nội dung, dòng [[CUOI]] tách phần đầu và câu kết: nguy cơ + khuyến mãi tự chèn vào giữa hai phần.
   *  - Sau tiêm: kho "Mẫu CSKH sau tiêm" theo vaccine, giống màn Data.
   *  - Nguy cơ, đường lây, khuyến mãi: kho Nguy cơ và kho CTKM theo vaccine đang chọn.
   *  Chưa có dòng COC-* trong kho thì dùng mẫu tạm bên dưới (có nhãn rõ trên màn hình) và hiện nút chép câu lệnh nhờ NotebookLM. */
  var CHAO = 'Em chào {{XUNG_HO}} {{TEN_NGUOI_LH}} ạ 💙\nEm là {{TEN_NV}} – {{TEN_CO_SO}} ạ.\n\n';
  var CTA = 'Nếu {{XUNG_HO}} muốn sắp xếp tiêm, nhắn em ngày giờ thuận tiện, em hỗ trợ đặt lịch cho mình ạ.';
  var CTPL = {
    M: { ma: 'COC-M', tieu_de: 'KH mới · Thông tin vắc xin', noi_dung: CHAO + 'Em gửi mình thông tin về vắc xin {{VACCINE_COC}} mà {{XUNG_HO}} đang quan tâm ạ.', tail: CTA },
    L1: { ma: 'COC-L1', tieu_de: 'Lên lại · Mẫu 1 · Tự nhiên – quan tâm nhu cầu', noi_dung: CHAO + 'Em thấy mình đang quan tâm đến mũi {{VACCINE_COC}}, nên em liên hệ lại để xem {{XUNG_HO}} đã sắp xếp được thời gian tiêm chưa ạ? Nếu mình muốn tiêm, {{XUNG_HO}} gửi em ngày giờ thuận tiện, em hỗ trợ đặt lịch cho mình.' },
    L2: { ma: 'COC-L2', tieu_de: 'Lên lại · Mẫu 2 · Ngắn – sát hành động', noi_dung: CHAO + 'Mũi {{VACCINE_COC}} của mình hiện đã có thể sắp xếp tiêm. {{XUNG_HO_HOA}} xem giúp em thời gian nào tiện, em hỗ trợ đặt lịch trước để mình qua Trung tâm thuận tiện hơn ạ.' },
    L3: { ma: 'COC-L3', tieu_de: 'Lên lại · Mẫu 3 · Gợi nhớ lợi ích + CTA', noi_dung: CHAO + 'Em liên hệ lại về mũi {{VACCINE_COC}} mình đang quan tâm ạ.', tail: CTA }
  };
  /* mẫu tin cọc trong kho cho 1 loại tin; dòng áp dụng riêng cho vaccine đang chọn đứng trước dòng "Tất cả", dòng của vaccine khác bị loại */
  /* mẫu riêng cho vaccine chỉ áp dụng khi TÊN HÃNG trong cột "Áp dụng cho" có trong tên vaccine trên phiếu, và số (13, 20, 9...) phải trùng. Không dùng từ khóa cùng nhóm bệnh: tránh phiếu Prevenar 20 nhận mẫu Prevenar 13 hay Synflorix. Không khớp thì dùng mẫu "Tất cả". */
  function cocNameOk(ap, V) {
    var nm = nv(String(V.name || '') + ' ' + String(V.cocRaw || '')), tk = String(ap).trim().split(' ').filter(function (x) { return x }), brand = '', nums = [];
    tk.forEach(function (x) { if (/^\d+$/.test(x)) nums.push(x); else if (!brand) brand = x });
    if (!brand || !has(nm, brand)) return false;
    var vn = nm.match(/\d+/g) || []; return nums.every(function (x) { return vn.indexOf(x) >= 0 })
  }
  function cocKho(step) {
    var V = S && S.vac, out = [];
    libRows('MAU_CHUNG').forEach(function (r) {
      var d = r.d, m = /^\s*COC[-_ ]?(M|L1|L2|L3)(?![A-Za-z0-9])/i.exec(String(d.ma_tin || '')); if (!m || m[1].toUpperCase() !== step) return;
      var ap = nv(d.ap_dung || ''), gen = !ap.trim() || has(ap, 'tat ca') || has(ap, 'chung'), hit = !gen && !!V && cocNameOk(ap, V); if (!gen && !hit) return;
      var t = nl(String(d.noi_dung || '').replace(/<br\s*\/?>/gi, '\n').replace(/\{\{([A-Z_]+)\}\}|\{([A-Z_]+)\}/g, function (m0, a0, b0) { return '{{' + (a0 || b0) + '}}' }).replace(/\uF499/g, '\uD83D\uDC99')), i = t.indexOf('[[CUOI]]');
      out.push({ ma: String(d.ma_tin).trim(), tieu_de: d.ten_ngan || String(d.ma_tin).trim(), noi_dung: i >= 0 ? t.slice(0, i).trim() : t, tail: i >= 0 ? t.slice(i + 8).trim() : '', src: 'KHO', sc: hit ? 0 : 1, ord: Number(d.thu_tu) || r.stt })
    });
    return out.sort(function (a, b) { return a.sc - b.sc || a.ord - b.ord })
  }
  function cocTplForStep(step) { var k = cocKho(step); if (k.length && !(S && S.vac && profile(S.vac).km.length)) { var u = function (x) { return /ưu đãi|khuyến mãi/i.test(x.noi_dung) ? 1 : 0 }; k = k.slice().sort(function (a, b) { return u(a) - u(b) }) } return k.length ? k : (CTPL[step] ? [CTPL[step]] : []) }
  function cocFind(ma) { var a = []; ['M', 'L1', 'L2', 'L3'].forEach(function (s) { a = a.concat(cocKho(s)) }); return a.filter(function (x) { return x.ma === ma })[0] || CTPL[String(ma).replace('COC-', '')] }
  /* chọn tự động theo vaccine + loại tin: nguy cơ/đường lây và khuyến mãi của ĐÚNG vaccine. Mở màn: chỉ nguy cơ đầu tiên. Khi nhân viên chọn vaccine: đủ nguy cơ + khuyến mãi (như màn Data). Lên lại 1-2 giữ ngắn, không tự thêm. */
  function cocKit() {
    S.nc = {}; S.km = {}; S.pk = null; S.st = null; S.purpose = S.step === 'ST' ? 'ST' : 'TV'; var V = S.vac; if (!V) return; var P = profile(V);
    if (S.step === 'ST') { var s0 = P.st[0] || P.stGen[0]; if (s0) S.st = pickK(s0); return }
    if ((S.step === 'M' || S.step === 'L3') && !(S.pq && /-TC(?![A-Za-z0-9])/i.test(S.pq.ma))) { ncAuto(V, P).forEach(function (r) { S.nc[r.id] = 1 }); if (S.vacPicked) P.km.forEach(function (g) { S.km[g.nhom] = 1 }) }
    /* mẫu có nói tới ưu đãi thì phải kèm ưu đãi, không để hứa suông */
    if (S.pq && /ưu đãi|khuyến mãi/i.test(S.pq.text) && !/-TC(?![A-Za-z0-9])/i.test(S.pq.ma)) P.km.forEach(function (g) { S.km[g.nhom] = 1 })
  }
  /* chọn vaccine thì loại tin gợi ý theo đúng vaccine đó (MOI / KH cũ = KH mới, LEN_LAI = Lên lại theo lần xử lý) và mẫu chọn lại theo vaccine */
  function cocSync(V) {
    if (!S || !S.coc || !V) return;
    if (S.stepAuto && V.cocRaw && S.coc.vst[V.cocRaw] && S.step !== 'ST') S.step = S.coc.vst[V.cocRaw];
    S.pq = pickQT(tplForStep(S.step)[0]); S.t.coc.step = S.step
  }
  /* kho vừa tải xong: nếu đang dùng mẫu tạm mà kho đã có thì đổi sang mẫu kho (khi nhân viên chưa sửa tay) */
  function cocRepick() { if (!S || !S.coc || !S.pq || !S.pq.fb || S.text !== S.base) return; var L = tplForStep(S.step); if (L[0] && !L[0].fb) { S.pq = pickQT(L[0]); S.base = compose(); S.text = S.base } }
  function nblPrompt() {
    return 'Hãy lập bảng "Mẫu tin chung" để nạp vào app Vaxora: tin nhắn Zalo/SMS cho khách ĐÃ ĐẶT CỌC vaccine tại Trung tâm tiêm chủng Long Châu. Chỉ dùng thông tin có trong tài liệu nguồn, không bịa.\n\n' +
      'CỘT (đúng thứ tự, mỗi mẫu một dòng): Mã tin | Tên ngắn | Chủ đề | Áp dụng cho | Nội dung | Thứ tự\n' +
      '- Chủ đề: luôn ghi "Cọc".\n' +
      '- Mã tin: COC-M (KH mới, lần đầu đặt cọc vaccine này: gửi thông tin vaccine khách đang quan tâm); COC-L1 (KH cũ lên lại, Mẫu 1 tự nhiên – quan tâm nhu cầu, hỏi nhẹ đã sắp xếp được thời gian tiêm chưa); COC-L2 (Mẫu 2 ngắn – sát hành động, mời gửi thời gian để đặt lịch trước); COC-L3 (Mẫu 3 gợi nhớ lợi ích + lời mời đặt lịch). Mỗi loại viết 2-3 phương án, đánh mã COC-M-01, COC-M-02, COC-L1-01…\n' +
      '- Áp dụng cho: ghi "Tất cả" nếu dùng chung mọi vaccine; nếu viết riêng cho 1 vaccine thì ghi tên vaccine đó (ví dụ Qdenga, Influvac, Shingrix).\n' +
      '- Thứ tự: số 1, 2, 3 trong từng loại.\n\n' +
      'GIỌNG VĂN: mềm mại, tự nhiên như nhân viên hỏi thăm theo mối quan tâm của khách. Mở đầu "Em chào {{XUNG_HO}} {{TEN_NGUOI_LH}} ạ 💙", rồi "Em là {{TEN_NV}} – {{TEN_CO_SO}} ạ.". Chỉ nhờ một việc: khách gửi ngày giờ thuận tiện để em hỗ trợ đặt lịch. TUYỆT ĐỐI KHÔNG viết: giữ chỗ, hiệu lực đến ngày, hạn cọc, số tiền cọc.\n' +
      'BIẾN được dùng (giữ nguyên dấu {{ }}): {{XUNG_HO}}, {{XUNG_HO_HOA}}, {{TEN_NGUOI_LH}}, {{TEN_NV}}, {{TEN_CO_SO}}, {{VACCINE_COC}} (tên vaccine đang nói tới). Không viết sẵn SĐT, địa chỉ, tên người (app tự chèn chữ ký).\n' +
      'KHÔNG viết đoạn nguy cơ, đường lây, khuyến mãi: app tự chèn từ kho Nguy cơ và kho CTKM theo đúng vaccine. Nếu muốn có câu kết đứng SAU phần tự chèn đó, viết một dòng [[CUOI]] rồi câu kết.\n' +
      'Xuất dạng bảng để dán vào Excel.'
  }
  function copyNbl() {
    var t = nblPrompt(), ok = function () { toast('Đã chép câu lệnh. Gửi ASM để nhờ NotebookLM tổng hợp, rồi nạp vào Thư viện (Mẫu tin chung).') };
    var fb = function (x) { var a = document.createElement('textarea'); a.value = x; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy') } catch (e) { } a.remove(); ok() };
    try { navigator.clipboard.writeText(t).then(ok, function () { fb(t) }) } catch (e) { fb(t) }
  }
  for (var ck0 in CTPL) { CTPL[ck0].buoc = ck0; CTPL[ck0].fb = true; CTPL[ck0].src = 'APP' }
  /* vaccine trên phiếu cọc -> đối tượng vaccine của màn soạn tin (khớp phác đồ theo tên thương mại, rồi bảng giá, không khớp thì giữ tên trên phiếu) */
  function cocVacs() {
    var out = [], seen = {};
    (S.coc.names || []).forEach(function (nm) {
      var V = null, k = brandKey(nm);
      try {
        var r = allRules().filter(function (x) { return (x._brands || []).some(function (b) { return brandKey(b) === k }) || has(nv(x.ten), k) })[0];
        if (r) V = mkVRule(r);
        if (!V) { var g = bgIndex().g.filter(function (x) { return (x.brands || []).some(function (b) { return brandKey(b) === k }) })[0]; if (g) V = mkVbg(g) }
      } catch (e) { V = null }
      if (!V) V = { id: 'coc:' + k, name: nm, phr: phrasesOf(nm), keys: [k], groups: [], from: 'COC' };
      V.cocRaw = nm; V.cocName = nm.split(' - ')[0].trim();
      if (!seen[V.id]) { seen[V.id] = 1; out.push(V) }
    });
    /* cọc vệ tinh: vaccine nên tư vấn thêm theo file */
    (S.coc.them || []).forEach(function (m) { var V = null; try { V = kcTim(m.tim) } catch (e) { V = null } if (V && seen[V.id]) return; out.push(Object.assign({}, V || { phr: phrasesOf(m.benh), keys: [nv(m.ten).trim()], groups: [], from: 'COC' }, { id: 'ct:' + nv(m.ten).trim(), name: m.ten, cocRaw: m.ten, cocName: m.ten, kcFile: 2 })) });
    return out
  }
  var GROUPS = [['KH_MOI', 'KH mới'], ['CSKH_SAU_TIEM', 'CSKH sau tiêm'], ['BAU_NHI', 'Bầu – Nhi'], ['CHUNG', 'Chung']];
  var XH = [['', 'Tự động theo người liên hệ'], ['mẹ', 'mẹ'], ['bố', 'bố'], ['anh', 'anh'], ['chị', 'chị'], ['cô', 'cô'], ['chú', 'chú'], ['bác', 'bác'], ['ông', 'ông'], ['bà', 'bà']];
  var TABS = [['CD', 'Theo vaccine', 'MAU_CHU_DE'], ['NHI', 'Sơ sinh & Nhi', 'MAU_TUOI'], ['CH', 'Mẫu chung', 'MAU_CHUNG'], ['ST', 'Sau tiêm', 'MAU_SAU_TIEM']];
  var LIBT = ['MAU_CHU_DE', 'MAU_TUOI', 'MAU_SAU_TIEM', 'MAU_CHUNG', 'CTKM', 'NGUY_CO', 'BANG_GIA', 'PHAC_DO', 'HOI_DAP'], MAXLEN = 6000, LONG = 900;   /* LONG: từ ngần này ký tự thì cảnh báo "tin dài"; MAXLEN: giới hạn cứng. Lịch sử chỉ ghi 2000 ký tự đầu (u_msg_log). */

  function strip(s) { return String(s || '').replace(/\s*\([^)]*\)/g, '').trim() }
  function given(s) { var p = strip(s).split(/\s+/); return p[p.length - 1] || '' }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }
  function pad(n) { return n < 10 ? '0' + n : '' + n }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : '' }
  function money(n) { return Number(n).toLocaleString('vi-VN') + 'đ' }
  function fph(s) { s = String(s || ''); return /^0\d{9}$/.test(s) ? s.slice(0, 4) + ' ' + s.slice(4, 7) + ' ' + s.slice(7) : s }
  function custDays(c) { var b = c && c.ngay_sinh ? new Date(c.ngay_sinh + 'T00:00:00') : null; return b ? Math.max(0, Math.floor((Date.now() - b) / 86400000)) : null }
  function tuoiTxt(c) { var d = custDays(c); if (d === null) return ''; if (d < 60) return d + ' ngày tuổi'; var m = Math.floor(d / 30.4375); return m < 24 ? m + ' tháng tuổi' : Math.floor(m / 12) + ' tuổi' }
  function dayLabel(d) { if (d == null) return 'không giới hạn'; if (d < 60) return d + ' ngày'; if (d < 730) return Math.round(d / 30.4375) + ' tháng'; var y = d / 365.25; return (Math.round(y * 10) / 10) + ' tuổi' }
  function xungOf(link) { var q = String(link && link.quan_he || '').toLowerCase(); return ['mẹ', 'bố', 'ông', 'bà', 'anh', 'chị', 'cô', 'chú', 'bác'].indexOf(q) >= 0 ? q : 'anh/chị' }
  function telOf(l) { var s = String(l && l.sdt || '').replace(/[\s.\-()]/g, ''); if (/^\+84\d{9}$/.test(s)) s = '0' + s.slice(3); else if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); return s }
  function stepNow(t) { if (t && t.coc) return t.coc.step; if (t && t.kc) return t.kc.step; if (t && t.ma_luot && !gyDaLienHe(t)) return 'D'; var a = ageDays(t.d_giao); return a < 1 ? 'D' : a < 3 ? 'D1' : a < 7 ? 'D3' : 'D7' }
  function fill(text, cx) { return String(text || '').replace(/\{\{([A-Z_]+)\}\}/g, function (m, k) { return cx[k] != null && cx[k] !== '' ? cx[k] : m }) }
  function shopOf() { return (D.shops && D.shops[ME.id_shop]) || {} }
  /* THÔNG TIN TRUNG TÂM do ASM nạp một lần: dòng kho "Mẫu tin chung" có Mã tin TT-TRUNGTAM (hoặc TT-TRUNG-TAM), Nội dung mỗi dòng dạng "Tên mục: giá trị" (Địa chỉ, Điểm nhận diện, Hotline, Giờ mở cửa, Bản đồ, Tên trung tâm). "Áp dụng cho" = Tất cả, hoặc mã Shop để riêng từng Shop (dòng của Shop mình đứng trước). Giá trị bỏ trống hoặc để trong [ ] thì bỏ qua. */
  var TTRE = /^\s*TT[-_ ]?(TRUNG|TAM)/i;
  function ttInfo() {
    var sh = shopOf(), code = String(sh.ma_shop || ''), best = null;
    libRows('MAU_CHUNG').forEach(function (r) {
      var d = r.d || {}; if (!TTRE.test(String(d.ma_tin || ''))) return;
      var ap = nv(d.ap_dung || ''), gen = !ap.trim() || has(ap, 'tat ca') || has(ap, 'chung'), mine = !gen && !!code && ap.split(/[^a-z0-9]+/).indexOf(code.toLowerCase()) >= 0;
      if (!gen && !mine) return; var sc = mine ? 0 : 1, ord = Number(d.thu_tu) || r.stt;
      if (!best || sc < best.sc || (sc === best.sc && ord < best.ord)) best = { sc: sc, ord: ord, d: d }
    });
    var o = {}; if (!best) return o;
    String(best.d.noi_dung || '').replace(/<br\s*\/?>/gi, '\n').split(/\r?\n/).forEach(function (ln) {
      var m = /^\s*([^:：\n]{2,40}?)\s*[:：]\s*(.+?)\s*$/.exec(ln); if (!m) return; var v = m[2];
      if (/^\[.*\]$/.test(v) || /^[.…\s]+$/.test(v)) return;
      var k = nv(m[1]), key = has(k, 'nhan dien') ? 'DIEM_NHAN_DIEN' : has(k, 'dia chi') ? 'DIA_CHI' : (has(k, 'hotline') || has(k, 'tong dai')) ? 'HOTLINE' : (has(k, 'ban do') || has(k, 'maps')) ? 'LINK_GOOGLE_MAPS' : has(k, 'gio') ? 'GIO_MO_CUA' : (has(k, 'ten trung tam') || has(k, 'ten co so') || k.trim() === 'ten') ? 'TEN_CO_SO' : '';
      if (key) o[key] = v
    });
    if (o.DIEM_NHAN_DIEN && o.DIA_CHI) o.DIA_CHI = o.DIA_CHI + ' (' + o.DIEM_NHAN_DIEN + ')';
    return o
  }
  function fk(x) { return window.LIBSCAN ? LIBSCAN.fold(x || '') : String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd') }
  /* Biến tự điền: tên NV, SĐT NV (từ tài khoản), Shop; extra = vaccine đã chọn + chỗ nhân viên đã điền tay. Biến thiếu giá trị thì GIỮ NGUYÊN {{…}} để app nhắc điền. */
  function ctx(c, link, xhOverride, extra) {
    var xh = xhOverride || xungOf(link), sh = shopOf(), o = { XUNG_HO: xh, XUNG_HO_HOA: cap(xh), TEN_NGUOI_LH: given(link && link.ho_ten), TEN_BE: given(c && c.ho_ten) || 'bé', TUOI: tuoiTxt(c), TEN_NV: given(ME.ho_ten), SDT_NV: fph(ME.sdt), TEN_CO_SO: strip(sh.ten_shop) || 'Trung tâm tiêm chủng Long Châu', DIA_CHI: oneLine(sh.dia_chi) || oneLine(sh.ten_shop), GIO_MO_CUA: sh.gio_mo_cua || '', HOTLINE: sh.hotline || '', LINK_GOOGLE_MAPS: '' };
    var tt = ttInfo(); for (var k1 in tt) if (tt[k1]) o[k1] = tt[k1];
    var ct = ctTT(); for (var k2 in ct) if (ct[k2]) o[k2] = ct[k2];
    if (extra) for (var k in extra) if (extra[k] != null && extra[k] !== '') o[k] = extra[k];
    return o
  }
  function preview(text) { return fill(text, { XUNG_HO: 'mẹ', XUNG_HO_HOA: 'Mẹ', TEN_NGUOI_LH: 'Lan', TEN_BE: 'An', TUOI: '3 tháng tuổi', TEN_NV: 'Hiền', SDT_NV: '0900 000 222', TEN_VACCINE: 'Phế cầu', TEN_CO_SO: 'Shop mẫu', DIA_CHI: 'Địa chỉ Shop mẫu', GIO_MO_CUA: '7:30–21:00', HOTLINE: '0900 000 111' }) }
  function activeTpl() { return (D.tpl || []).filter(function (x) { return x.trang_thai === 'DANG_DUNG' }) }
  function tplById(ma) { for (var g in GTPL) if (GTPL[g].ma === ma) return GTPL[g]; return (D.tpl || []).filter(function (x) { return x.ma === ma })[0] || (S && S.coc ? cocFind(ma) : S && S.kc ? kcFind(ma) : undefined) }
  function tplForStep(step) { if (S && S.coc) return cocTplForStep(step); if (S && S.kc) return kcTplForStep(step); var L = activeTpl().filter(function (x) { return x.nhom === 'KH_MOI' && x.buoc === step }); return gyBat() ? gyTpl(step, L) : L }

  /* ================= GỢI Ý THÔNG MINH CHO DATA TCQG (23/12) =================
   * Tin chọn theo 4 thứ: tuổi bé, vaccine đến tuổi trong PHÁC ĐỒ, kết quả lần gọi gần nhất, tin đã gửi trước đó. Mỗi mốc một nội dung khác nhau:
   *   D làm quen + hỏi đã tiêm gì · D+1 tra lịch sử tiêm · D+3 vaccine chính + nguy cơ · D+7 vaccine thứ hai · Trễ lịch.
   * GY_TUOI chỉ là THỨ TỰ nhắc trước/sau trong từng độ tuổi; vaccine ngoài độ tuổi theo phác đồ không bao giờ được đưa vào. Câu nguy cơ lấy từ kho đã duyệt, không thêm kiến thức mới.
   * Mẫu "Quy trình" ASM soạn trong Thư viện vẫn còn, nằm ở "Mẫu khác cùng mốc". */
  var GY_TUOI = [[41, 'lao|viem gan b'], [60, '6in1|phe cau|rota'], [104, '6in1|phe cau|rota|nao mo cau b'], [182, '6in1|phe cau|nao mo cau b|nao mo cau acyw'], [273, 'cum|6in1|phe cau|nao mo cau b'],
    [364, 'soi quai bi rubella|viem nao nhat ban|cum|thuy dau'], [730, 'thuy dau|soi quai bi rubella|viem nao nhat ban|viem gan a|cum'], [1460, 'cum|viem nao nhat ban|thuy dau|viem gan a|phe cau'],
    [3286, '4in1|sot xuat huyet|cum|soi quai bi rubella|thuy dau'], [6574, 'hpv|sot xuat huyet|cum|bach hau ho ga uon van'], [99999, 'cum|hpv|bach hau ho ga uon van|phe cau']];
  function gyBat() { return !!(S && !S.coc && !S.kc && S.t) }
  function gyThuTu(days) { if (days == null) return []; for (var i = 0; i < GY_TUOI.length; i++) if (days <= GY_TUOI[i][0]) return GY_TUOI[i][1].split('|'); return [] }
  function gyKhoa(v) { return nv(v.name || v.ten).trim() }
  function gyXep(L, days) { var o = gyThuTu(days), h = function (v) { var i = o.indexOf(gyKhoa(v)); return i < 0 ? 99 : i }; return L.map(function (v, i) { return [h(v), i, v] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] }).map(function (x) { return x[2] }) }
  function gyChinh() { var d = custDays(cust()), o = gyThuTu(d); return gyXep(dueRules(d, cust().gioi_tinh).map(mkVRule), d).filter(function (v) { return o.indexOf(gyKhoa(v)) >= 0 }) }
  function gyTen(n) { return /^(Rota|HPV)/.test(n) ? n : String(n).split(/\s+-\s+/).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1) }).join(' - ') }
  function gyNoi(L) { L = L.map(function (v) { return gyTen(v.name || v.ten) }); return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' và ' + L[L.length - 1] }
  function gyVars() {
    var c = cust(), d = custDays(c), ten = given(c.ho_ten), be = (d != null && d > 3652 ? 'bạn' : 'bé') + (ten && fk(ten) !== 'be' ? ' ' + ten : ''), L = gyChinh().slice(0, 3), o = { BE: be, BE_HOA: cap(be), AI: d > 3652 ? be : 'bé' }, x = gyCuoi();
    var sap = d != null && d <= 41 ? soonRules(d, c.gioi_tinh).filter(function (r) { return ['6in1', 'phe cau', 'rota'].indexOf(gyKhoa(r)) >= 0 }) : [];
    o.DEN_TUOI = !L.length ? 'em nhắn để hỗ trợ gia đình về lịch tiêm chủng ạ' : (cap(be) + (tuoiTxt(c) ? ' nay ' + tuoiTxt(c) + ', theo phác đồ' : '') + ' đã đến tuổi tiêm ' + gyNoi(L) + (sap.length ? '; từ ' + dayLabel(Math.min.apply(null, sap.map(function (r) { return r.tu_ngay }))) + ' tuổi sẽ đến lịch ' + gyNoi(sap) : '') + ' ạ');
    o.DEN_TUOI = cap(o.DEN_TUOI);
    o.VX_HEN = x && x.ten_vaccine ? oneLine(x.ten_vaccine) : 'vaccine';
    if (x) { var hn = new Date(); hn.setHours(0, 0, 0, 0); o.LUC_GOI = x.d >= hn ? 'Em vừa gọi' : 'Hôm trước em có gọi'; if (x.ngay_hen) { var h = new Date(x.ngay_hen); if (!isNaN(h)) o.NGAY_HEN = pad(h.getDate()) + '/' + pad(h.getMonth() + 1) } }
    return o
  }
  var GCHAO = 'Chào {{XUNG_HO}} {{TEN_NGUOI_LH}}, em là {{TEN_NV}} ở {{TEN_CO_SO}} ạ. ';
  function gyMau(ma, ten, than, cuoi, vi, nc) { return { ma: ma, tieu_de: ten, noi_dung: GCHAO + than, tail: cuoi, src: 'GY', gy: true, vi: vi || 0, nc: !!nc } }
  var GTPL = {
    SS: gyMau('GY-D-SS', 'D · Chúc mừng và hỏi lịch tiêm', 'Em chúc mừng gia đình mình đón thêm thành viên mới, chúc {{BE}} luôn khỏe mạnh.\n\n{{DEN_TUOI}}.', 'Không biết {{BE}} đã tiêm những mũi nào rồi ạ? {{XUNG_HO_HOA}} nhắn em biết, em xem lịch các mũi tiếp theo giúp mình nhé.'),
    D: gyMau('GY-D', 'D · Làm quen và hỏi lịch tiêm', '{{DEN_TUOI}}.', 'Không biết {{BE}} đã tiêm những mũi nào rồi ạ? {{XUNG_HO_HOA}} nhắn em biết, em xem lịch các mũi tiếp theo giúp mình nhé.'),
    D1: gyMau('GY-D1', 'D+1 · Tra lịch sử tiêm', 'Em nhắn hỏi thăm {{BE}} ạ. Để tư vấn đúng mũi, không tiêm trùng cũng không bỏ sót, bên em tra lịch sử tiêm chủng quốc gia của {{BE}} giúp mình trước.', '{{XUNG_HO_HOA}} gửi giúp em thông tin của {{AI}}, em tra cứu rồi báo lại mình ngay ạ.'),
    D3: gyMau('GY-D3', 'D+3 · Vaccine cần tiêm trước', 'Em gửi mình thông tin về vaccine {{TEN_VACCINE}}, {{BE}} đang ở độ tuổi tiêm theo phác đồ ạ.', 'Nếu {{BE}} chưa tiêm mũi này, {{XUNG_HO}} nhắn em ngày thuận tiện, em đặt lịch để bác sĩ khám sàng lọc trước khi tiêm nhé ạ.', 0, 1),
    D7: gyMau('GY-D7', 'D+7 · Thêm một vaccine đến tuổi', '{{BE_HOA}} cũng đang ở độ tuổi tiêm vaccine {{TEN_VACCINE}}, em gửi thêm để mình tham khảo ạ.', 'Mình tiện hôm nào thì nhắn em giữ lịch. Nếu {{BE}} đã tiêm nơi khác, {{XUNG_HO}} báo em một câu để em cập nhật hồ sơ nhé ạ.', 1, 1),
    TRE: gyMau('GY-TRE', 'Trễ lịch · Xem lịch tiêm bù', 'Em xem lại thì {{BE}} ({{TUOI}}) có thể đang trễ một số mũi so với lịch khuyến nghị ạ.', '{{XUNG_HO_HOA}} gửi giúp em thông tin của {{AI}}, em tra cứu lịch sử tiêm chủng quốc gia rồi nhờ bác sĩ xem lịch tiêm bù cho mình nhé ạ.'),
    KHONG_NGHE: gyMau('GY-GOI-NHO', 'Vừa gọi chưa gặp', '{{LUC_GOI}} nhưng chưa gặp được mình ạ. Em gọi để hỗ trợ lịch tiêm cho {{BE}} ({{TUOI}}).', '{{XUNG_HO_HOA}} tiện nghe máy lúc nào thì nhắn em, em gọi lại đúng giờ đó nhé ạ.'),
    HEN_LAI: gyMau('GY-HEN-LAI', 'Nhắn lại theo hẹn', 'Em nhắn lại theo hẹn với {{XUNG_HO}} về lịch tiêm của {{BE}} ạ.', 'Mình tiện nghe máy lúc nào thì nhắn em, em gọi lại nhé ạ.'),
    DY_CHUA_CHOT: gyMau('GY-CHOT', 'Chốt ngày tiêm', 'Em cảm ơn {{XUNG_HO}} đã đồng ý cho {{BE}} tiêm {{VX_HEN}} bên em. Giờ mình chỉ còn chọn ngày giờ thôi ạ.', 'Mình tiện hôm nào, buổi sáng hay buổi chiều, nhắn em giữ lịch trước nhé ạ.'),
    HEN_QUA_TIEM: gyMau('GY-NHAC-HEN', 'Nhắc lịch hẹn tiêm', 'Em nhắc lịch hẹn tiêm {{VX_HEN}} của {{BE}} ngày {{NGAY_HEN}} ạ. Mình nhớ mang theo căn cước công dân bản gốc để bên em làm hồ sơ cho nhanh nhé.', 'Nếu cần đổi giờ, {{XUNG_HO}} nhắn em để em sắp xếp lại ạ.'),
    HEN_QUA: gyMau('GY-QUA-HEN', 'Lịch hẹn đã qua', 'Em xem lại thì lịch hẹn tiêm {{VX_HEN}} của {{BE}} ngày {{NGAY_HEN}} đã qua rồi, không biết mình đã ghé tiêm chưa ạ?', 'Nếu chưa kịp, {{XUNG_HO}} nhắn em ngày thuận tiện, em đặt lại lịch cho mình nhé ạ.')
  };
  /* kết quả lần gọi gần nhất còn hiệu lực (không tính tin nhắn, không tính lần đã hủy) */
  function gyCuoi() { var m = S && S.t && S.t.ma_luot, x = null; (D.tt || []).forEach(function (y) { if (y.ma_luot === m && !y.huy_luc && !isMsg(y)) x = y }); return x }
  function gyDaLienHe(t) { return (D.tt || []).some(function (y) { return y.ma_luot === t.ma_luot && !y.huy_luc }) }
  function gyTheoKq() {
    var x = gyCuoi(); if (!x) return null; var c = D.dm[x.ket_qua_lien_lac], ma = x.ma_kq_goi || (c && c.ma) || ''; if (ma === 'BAN') ma = 'KHONG_NGHE';
    if (ma === 'HEN_QUA_TIEM') { if (!x.ngay_hen) return GTPL.DY_CHUA_CHOT; var hn = new Date(); hn.setHours(0, 0, 0, 0); return new Date(x.ngay_hen) < hn ? GTPL.HEN_QUA : GTPL.HEN_QUA_TIEM }
    return ['KHONG_NGHE', 'HEN_LAI', 'DY_CHUA_CHOT'].indexOf(ma) >= 0 ? GTPL[ma] : null
  }
  function gyDaGui() { var o = {}; (D.mlog || []).forEach(function (x) { if (x.ma_luot === S.t.ma_luot && x.ma_mau) o[x.ma_mau] = 1 }); return o }
  /* mẫu của một mốc: theo kết quả lần gọi (chỉ ở mốc đang gợi ý), mẫu của mốc, rồi mẫu ASM soạn. Mẫu đã gửi cho khách này xuống cuối. */
  function gyTpl(step, kho) {
    var d = custDays(cust()), L = [], k = step === stepNow(S.t) ? gyTheoKq() : null, da = gyDaGui();
    if (k) L.push(k); if (step === 'D') L.push(d != null && d <= 60 ? GTPL.SS : GTPL.D); else if (GTPL[step]) L.push(GTPL[step]);
    kho = kho.filter(function (x) { return tuoiHop(x.noi_dung, d) }); L = L.concat(kho);
    return L.filter(function (x) { return !da[x.ma] }).concat(L.filter(function (x) { return da[x.ma] }))
  }
  /* mẫu chỉ đúng với bé mới sinh (chúc mừng, "tròn 6 tuần"…) thì không gợi ý cho bé lớn hơn */
  function tuoiHop(t, d) { if (d == null) return true; t = String(t || ''); return !((d > 42 && /tròn 6 tuần|\[NGÀY 6 TUẦN\]/i.test(t)) || (d > 60 && /lời chúc mừng|chào đón (thêm )?(một )?(thành viên|thiên thần)|đón (thêm )?thành viên|thiên thần nhỏ|tháng đầu đời/i.test(t))) }
  /* đặt vaccine và câu nguy cơ theo mẫu đang chọn, trừ khi nhân viên đã tự chọn vaccine */
  function gyKit() {
    if (!gyBat() || S.mode !== 'QT' || S.gyChon) return; var L = gyChinh(), q = S.pq || {}; S.km = {}; S.nc = {}; if (!L.length) { return } S.vac = reg(L[Math.min(q.vi || 0, L.length - 1)]);
    if (q.nc) { var a = ncAuto(S.vac, profile(S.vac)); if (a[0]) S.nc[a[0].id] = 1 }
  }
  function gyPk() { var k = pickQT(GTPL.D3); k.src = 'KHO'; k.tag = 'Kho chưa có mẫu đúng tuổi · dùng mẫu của app'; return k }
  function tvDau(P) { var d = custDays(cust()); return P.tv.filter(function (o) { return o.fit !== 'NO' && (S.coc || tuoiHop(o.text, d)) })[0] || null }
  /* PHÁC ĐỒ TỪ EXCEL (khu PHAC_DO): khi đã nạp và duyệt thì THAY phác đồ mẫu nhập tay. Mỗi nhóm vaccine chuẩn (6 trong 1, Phế cầu, Rota…) là một mục; nhóm "đến tuổi" khi có ÍT NHẤT MỘT dòng vaccine
   * thuộc nhóm có tuổi bắt đầu ≤ tuổi bé ≤ tuổi kết thúc (để trống = không giới hạn). Nhóm trong PD_OFF (hoặc ô "Tự gợi ý theo tuổi" = Không) không tự gợi ý nhưng vẫn tra cứu và chọn tay được. */
  var PD_OFF = ['dai', 'uon van', 'thuong han', 'ta', 'zona', 'rsv', 'khac'], PDG = { k: '', v: [] };
  function pdOn() { return libRows('PHAC_DO').length > 0 }
  function pdGroups() {
    var k = 'pd|' + LIB.at + '|' + libRows('PHAC_DO').length; if (PDG.k === k) return PDG.v;
    var by = {}, ord = []; libRows('PHAC_DO').forEach(function (r) {
      var d = r.d, nm = oneLine(d.nhom_vaccine) || shortName(d.phong_benh) || 'Khác', key = nv(nm).trim(); if (!by[key]) { by[key] = { key: key, name: nm, rows: [], keys: [] }; ord.push(key) }
      by[key].rows.push(r); var bk = brandKey(d.ten_vaccine); if (bk && by[key].keys.indexOf(bk) < 0) by[key].keys.push(bk)
    });
    var v = ord.map(function (x) { var g = by[x], fl = g.rows.map(function (r) { return fk(r.d.goi_y_tuoi || '').trim() }).filter(Boolean); g.auto = fl.length ? !fl.some(function (f) { return /^(khong|no|0|false)/.test(f) }) : PD_OFF.indexOf(g.key) < 0; return g });
    PDG = { k: k, v: v }; return v
  }
  function pdAge(r) { var tu = Number(r.d.tuoi_bat_dau_ngay), kt = r.d.tuoi_ket_thuc_ngay; kt = (kt == null || kt === '') ? null : Number(kt); return { tu: isNaN(tu) ? 0 : tu, kt: kt !== null && isNaN(kt) ? null : kt } }
  function pdRule(g, rows) {
    var a = rows.map(pdAge), tu = Math.min.apply(null, a.map(function (x) { return x.tu })), open = a.some(function (x) { return x.kt === null }), kt = open ? null : Math.max.apply(null, a.map(function (x) { return x.kt }));
    return { ma: 'pd:' + g.key, ten: g.name, ma_vaccine: '', tu_ngay: tu, den_ngay: kt, gioi_tinh: null, trang_thai: 'DANG_DUNG', phac_do: '', cau_goi_y: '', tu_khoa: '', cap_nhat_luc: String(LIB.at), _keys: g.keys, _brands: rows.map(function (r) { return r.d.ten_vaccine }) }
  }
  function pdInfo() { var on = pdOn(); return { on: on, n: libRows('PHAC_DO').length, groups: on ? pdGroups().map(function (g) { return { name: g.name, auto: g.auto, n: g.rows.length } }) : [] } }
  function allRules() { return pdOn() ? pdGroups().map(function (g) { return pdRule(g, g.rows) }) : (D.rules || []).filter(function (r) { return r.trang_thai === 'DANG_DUNG' }) }
  function dueRules(days, gender) {
    if (days == null) return [];
    if (pdOn()) return pdGroups().filter(function (g) { return g.auto }).map(function (g) { var q = g.rows.filter(function (r) { var a = pdAge(r); return days >= a.tu && (a.kt === null || days <= a.kt) }); return q.length ? pdRule(g, q) : null }).filter(Boolean);
    return (D.rules || []).filter(function (r) { return r.trang_thai === 'DANG_DUNG' && days >= r.tu_ngay && (r.den_ngay == null || days <= r.den_ngay) && (!r.gioi_tinh || r.gioi_tinh === gender) })
  }
  function soonRules(days, gender) {
    if (days == null) return [];
    if (pdOn()) return pdGroups().filter(function (g) { return g.auto }).map(function (g) {
      var now = g.rows.some(function (r) { var a = pdAge(r); return days >= a.tu && (a.kt === null || days <= a.kt) }), nx = g.rows.filter(function (r) { var a = pdAge(r); return a.tu > days && a.tu - days <= 45 }); return !now && nx.length ? pdRule(g, nx) : null
    }).filter(Boolean);
    return (D.rules || []).filter(function (r) { return r.trang_thai === 'DANG_DUNG' && days < r.tu_ngay && r.tu_ngay - days <= 45 && (!r.gioi_tinh || r.gioi_tinh === gender) })
  }

  /* ---------- hiện trong chi tiết khách ---------- */
  function counters(t) {
    var r = D.tt.filter(function (x) { return x.ma_luot === t.ma_luot && x.vong != null && !x.huy_luc }).length, m = 0, mx = (D.cfg && D.cfg.max_vong) || 3;
    D.tt.forEach(function (x) { if (x.ma_luot === t.ma_luot && isMsg(x) && !x.huy_luc) m++ });
    return '<span class="tag t-new">Lần xử lý ' + Math.min(r, mx) + '/' + mx + '</span><span class="tag t-new">Đã nhắn ' + m + '</span>'
  }

  function scriptBlock(t, link) {
    var c = D.cus[t.ma_khach] || {}, st = stepNow(t), g = activeTpl().filter(function (x) { return x.nhom === 'GOI' }), tp = g.filter(function (x) { return x.buoc === st })[0] || g[0], txt, src;
    if (tp) { txt = fill(tp.noi_dung, ctx(c, link)); src = 'Thư viện · ' + tp.ma + ' · ' + esc(tp.tieu_de) }
    else { txt = 'Chào ' + xungOf(link) + ' ' + given(link && link.ho_ten) + ', em là ' + given(ME.ho_ten) + ' ở trung tâm tiêm chủng Long Châu. Em gọi về bé ' + given(c.ho_ten) + ' (' + tuoiTxt(c) + '). Anh/chị tiện nói chuyện một chút được không ạ?'; src = 'Mẫu tạm (Thư viện chưa có lời nói khi gọi)' }
    return '<div class="sec"><h3>Gợi ý nói khi gọi</h3><div class="script">' + esc(txt) + '<small>' + src + '</small></div></div>'
  }

  /* ---------- KHO MẪU EXCEL (lib_rows đang dùng): tải lại nếu quá 30 giây ---------- */
  /* TRUNG TÂM: tối đa 2 trung tâm, ASM cấu hình MỘT lần (Cấu hình ghi nhận > Thông tin trung tâm). Mọi nhà thuốc vệ tinh dùng chung; NV chọn trung tâm hoặc dùng mặc định. Bảng trung_tam (SQL 027). */
  var TTC = { rows: null, loading: false, err: null, cbs: [] };
  function loadTT(force) {
    if (TTC.loading || (!force && TTC.rows)) return; TTC.loading = true;
    rest('trung_tam?select=*&order=thu_tu.asc').then(function (a) { TTC.rows = a || []; TTC.err = null; TTC.loading = false; afterTT() }, function (e) { TTC.rows = []; TTC.err = e || {}; TTC.loading = false; afterTT() })
  }
  function afterTT() { if (S && host) { if (S.text === S.base) { S.base = compose(); S.text = S.base } draw(true) } var c = TTC.cbs.splice(0); c.forEach(function (f) { try { f() } catch (e) { } }) }
  window.VXTT = { st: TTC, load: function (force, cb) { if (cb) TTC.cbs.push(cb); if (!TTC.loading && TTC.rows && !force) { var c = TTC.cbs.splice(0); c.forEach(function (f) { try { f() } catch (e) { } }); return } loadTT(force) } };
  function ttActive() { return (TTC.rows || []).filter(function (r) { return r.dang_dung && (r.ten || r.dia_chi) }) }
  function ttPick() {
    var L = ttActive(); if (!L.length) return null; var c = S && S.tt, r = L.filter(function (x) { return x.ma === c })[0];
    if (!r) r = L.filter(function (x) { return x.ma === (ME && ME.id_trung_tam) })[0];
    if (!r) { var ls = ''; try { ls = localStorage.getItem('vx_tt') || '' } catch (e) { } r = L.filter(function (x) { return x.ma === ls })[0] || L.filter(function (x) { return x.mac_dinh })[0] || L[0] }
    return r
  }
  function ctTT() {
    var c = ttPick(), o = {}; if (!c) return o;
    if (c.ten) o.TEN_CO_SO = oneLine(c.ten);
    if (c.dia_chi) o.DIA_CHI = oneLine(c.dia_chi) + (c.diem_nhan_dien ? ' (' + oneLine(c.diem_nhan_dien) + ')' : '');
    if (c.hotline_bs) o.HOTLINE = c.hotline_bs; if (c.gio_mo_cua) o.GIO_MO_CUA = c.gio_mo_cua; if (c.ban_do) o.LINK_GOOGLE_MAPS = c.ban_do; if (c.noi_dung_co_dinh) o.THONG_TIN_TRUNG_TAM = c.noi_dung_co_dinh;
    return o
  }
  var LIB = { rows: null, at: 0, loading: false, err: null, cbs: [] };
  function loadLib(force) {
    loadTT();
    if (LIB.loading || (!force && LIB.rows && Date.now() - LIB.at < 30000)) return; LIB.loading = true;
    /* kho mẫu hơn 0,5 MB: hỏi số phiên bản trước, chưa đổi thì dùng bản đang có (trong máy hoặc trong phiên). Máy chủ chưa có SQL 041: dùng lại trong 30 phút. */
    function dat(by, v) { LIB.rows = by; LIB.v = v; LIB.at = Date.now(); LIB.loading = false; LIB.err = null; PC = {}; afterLib() }
    phienBan().then(function (pb) {
      var v = pb && pb.kho;
      if (!force && LIB.rows && (v ? LIB.v === v : Date.now() - (LIB.tai || 0) < 1800000)) { LIB.at = Date.now(); LIB.loading = false; var c = LIB.cbs.splice(0); c.forEach(function (f) { try { f() } catch (e) { } }); return }
      if (force || LIB.rows || !v) return taiKho(v);
      return LUU.doc('kho').then(function (x) { if (x && x.v === v) dat(x.by, v); else return taiKho(v) })
    });
    function taiKho(v) { return rest('lib_rows?select=id,loai,stt,data&trang_thai=eq.DANG_DUNG&loai=in.(' + LIBT.join(',') + ')&order=loai.asc,stt.asc&limit=2000').then(function (a) {
      var by = {}; a.forEach(function (r) { (by[r.loai] = by[r.loai] || []).push({ id: r.id, stt: r.stt, d: r.data || {} }) }); LIB.tai = Date.now(); dat(by, v); if (v) LUU.ghi('kho', { v: v, by: by })
    }, function (e) { LIB.loading = false; LIB.err = e || {}; afterLib() }) }
  }
  function afterLib() { if (S && host) { cocRepick(); kcRepick(); autoVac(); if (S.mode === 'KTR' && S.text === S.base) { VXKT.lai(S); S.base = compose(); S.text = S.base } draw(true) } if (lkHost) lkDraw(); var c = LIB.cbs.splice(0); c.forEach(function (f) { try { f() } catch (e) { } }) }
  function ensureLib(cb) { if (cb) LIB.cbs.push(cb); loadLib(); if (LIB.rows && !LIB.loading) { var c = LIB.cbs.splice(0); c.forEach(function (f) { try { f() } catch (e) { } }) } }
  function isBau(loai, d) {
    if (!AN_BAU) return false; var f = loai === 'MAU_TUOI' ? (d.nhom_tuoi || '') + ' ' + (d.buoc || '') : loai === 'MAU_CHUNG' ? (d.chu_de || '') + ' ' + (d.ap_dung || '') + ' ' + (d.ten_ngan || '') : loai === 'MAU_CHU_DE' ? (d.chu_de || '') + ' ' + (d.nhom_ap_dung || '') : loai === 'MAU_SAU_TIEM' ? (d.ten_mau || '') : '';
    return /(^|[^a-z])(bau|mang thai|thai ky)([^a-z]|$)/.test(fk(f))
  }
  function libRows(loai) { var a = ((LIB.rows && LIB.rows[loai]) || []).filter(function (x) { return !isBau(loai, x.d) }); return loai === 'BANG_GIA' ? a.concat(vxRows(a)) : a }
  /* Đợt 2: vaccine lẻ ASM thêm ở Thư viện → Danh mục vaccine. Thêm vào Bảng giá dạng dòng ảo nếu Bảng giá chưa có tên đó (Bảng giá file Excel luôn được ưu tiên). */
  function vxRows(bg) {
    var V = (window.D && D.vac) || []; if (!V.length) return []; var have = {}; bg.forEach(function (r) { have[String(r.d.ten_vaccine || '').trim().toLowerCase()] = 1 });
    return V.filter(function (v) { return v.dang_dung && !have[String(v.ten || '').trim().toLowerCase()] }).map(function (v) { return { id: 'vx-' + v.ma, stt: 9000 + (v.thu_tu || 0), vx: true, d: { ten_vaccine: v.ten, phong_benh: v.phong_benh || '', hang: v.hang || '', gia: v.gia == null ? '' : Number(v.gia), ghi_chu: v.ghi_chu || 'Danh mục vaccine lẻ (ASM thêm)', ma_sp: v.ma } } })
  }
  function splitRole(s) { var m = /^\s*\[([^\]]+)\]\s*(.*)$/.exec(s || ''); return m ? { role: m[1], title: m[2] || m[1] } : { role: '', title: String(s || '') } }
  function pretty(s) { s = String(s || '').trim(); return s === s.toUpperCase() && /[A-ZÀ-Ỹ]/.test(s) && !/\d/.test(s) ? cap(s.toLowerCase()) : s }
  function nl(s) { return String(s || '').replace(/\r\n?/g, '\n').trim() }
  function oneLine(s) { return String(s || '').replace(/\s+/g, ' ').trim() }
  /* hợp tuổi bé? 'ALL' (không giới hạn) | 'FIT' | 'NO' — chỉ theo TUỔI từ ngày sinh */
  function audFit(text, days) {
    var t = fk(text), y = 365.25, m = 30.4375, lo = null, hi = null, a;
    if (days == null || !t || /tat ca/.test(t)) return 'ALL';
    if ((a = /(\d+)\s*thang\s*[-–]\s*(\d+)\s*tuoi/.exec(t))) { lo = a[1] * m; hi = a[2] * y }
    else if ((a = /(\d+)\s*[-–]\s*(\d+)\s*tuoi/.exec(t))) { lo = a[1] * y; hi = a[2] * y }
    else if ((a = />\s*(\d+)\s*tuoi/.exec(t))) { lo = a[1] * y }
    if (lo !== null) return days >= lo && (hi === null || days <= hi + y) ? 'FIT' : 'NO';
    var g = days < 9 * y ? 'NHI' : days < 18 * y ? 'TRE_LON' : 'NGUOI_LON', set = {};
    if (/so sinh|(^|[^a-z])nhi([^a-z]|$)|6in1|(^|[^a-z])lao([^a-z]|$)/.test(t)) set.NHI = 1;
    if (/tre em/.test(t)) { set.NHI = 1; set.TRE_LON = 1 } if (/thanh thieu nien|tre lon/.test(t)) set.TRE_LON = 1; if (/nguoi truong thanh|nguoi lon|cao tuoi/.test(t)) set.NGUOI_LON = 1;
    return !Object.keys(set).length ? 'ALL' : set[g] ? 'FIT' : 'NO'
  }

  /* ---------- NỐI VACCINE VỚI KHO (Hải 24/11 tối) ----------
   * Nhân viên chọn 1 vaccine (gợi ý theo tuổi bé từ PHÁC ĐỒ) → app tự tìm trong kho: câu tư vấn, nguy cơ & đường lây, CTKM còn hạn, CSKH sau tiêm của ĐÚNG vaccine đó và chọn sẵn.
   * Cách nối: tên vaccine trong phác đồ (+ "từ khóa" ASM nhập) → nhóm bệnh trong BẢNG GIÁ → các tên thương mại (Hexaxim, Prevenar…) → khớp với kho theo
   *   tư vấn: cột chủ đề/nhóm tuổi · nguy cơ: tên bệnh (hoặc vaccine áp dụng) · CTKM: tên sản phẩm · sau tiêm: tên vaccine ghi trong tiêu đề mẫu. */
  function nv(s) { var t = fk(s).replace(/\bvac\s*xin\b|\bvaccine\b|\bvacxin\b|\bvac\b/g, ' ').replace(/\b(\d)\s*(?:trong|in|\.)\s*1\b/g, '$1in1').replace(/[^a-z0-9]+/g, ' ').trim(); return ' ' + t + ' ' }
  function has(h, p) { return !!p && h.indexOf(' ' + p + ' ') >= 0 }
  function anyHas(h, L) { for (var i = 0; i < L.length; i++) if (has(h, L[i])) return true; return false }
  function phrasesOf(txt) {
    var out = []; String(txt || '').split(/[\/,;+&–—]|\s-\s|\svà\s/i).forEach(function (p) { var n = nv(p).trim(); if (!n) return; var t = n.split(' '); while (t.length > 1 && t[t.length - 1].length <= 1) t.pop(); n = t.join(' '); if (n.length >= 3 && out.indexOf(n) < 0) out.push(n) });
    return out
  }
  var GEN = ['uon', 'van', 'bach', 'hau', 'ga', 'soi', 'quai', 'thuy', 'dau', 'viem', 'gan', 'phe', 'cau', 'nao', 'mo', 'dai', 'ta', 'don'], STOP2 = ['virus', 'benh', 'cac', 'ngua', 'nhom', 'viem', 'phoi', 'khac', 'vac', 'xin', 'cua', 'cho', 'nguoi'];
  function brandKey(name) { var t = nv(name).trim().split(' '), a = t[0] || ''; if (a.length >= 3 && GEN.indexOf(a) < 0 && !/^\d/.test(a)) return a; return t.slice(0, 2).join(' ') }
  var BG = { at: -1, g: [] }, VC = {}, PC = {}, VM = {};
  function shortName(n) { return oneLine(String(n || '').replace(/\s*\([^)]*\)/g, '').replace(/^(ngừa|ngua)\s+/i, '').replace(/^các bệnh do\s+/i, '')) || oneLine(n) }
  function bgIndex() {
    if (BG.at === LIB.at && LIB.rows) return BG;
    var by = {}, ord = []; libRows('BANG_GIA').forEach(function (r) {
      var d = r.d, nm = oneLine(d.phong_benh) || 'Khác', k = nv(nm); if (!by[k]) { by[k] = { id: 'bg:' + k.trim(), name: nm, short: shortName(nm), norm: k, brands: [], bn: [], keys: [] }; ord.push(k) }
      var g = by[k]; g.brands.push(d.ten_vaccine); g.bn.push(nv(d.ten_vaccine)); var bk = brandKey(d.ten_vaccine); if (bk && g.keys.indexOf(bk) < 0) g.keys.push(bk)
    });
    BG = { at: LIB.at, g: ord.map(function (k) { return by[k] }) }; return BG
  }
  function mkVRule(r) {
    var ck = 'r:' + r.ma + '|' + LIB.at + '|' + r.cap_nhat_luc + '|' + (r.tu_khoa || '') + '|' + r.tu_ngay + '|' + r.den_ngay; if (VC[ck]) return VC[ck];
    var phr = phrasesOf(r.ten + ';' + (r.tu_khoa || '')), keys = [], groups = [];
    bgIndex().g.forEach(function (g) { if (phr.some(function (p) { return has(g.norm, p) || g.keys.indexOf(p) >= 0 || g.bn.some(function (b) { return has(b, p) }) })) { groups.push(g); g.keys.forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k) }) } });
    (r._keys || []).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k) });
    return (VC[ck] = { id: 'rule:' + r.ma, name: r.ten, rule: r, phr: phr, keys: keys, groups: groups, from: 'RULE' })
  }
  function mkVbg(g) {
    var ck = 'b:' + g.id + '|' + LIB.at; if (VC[ck]) return VC[ck]; var base = nv(g.short).trim(), phr = [base];
    base.split(' ').forEach(function (w) { if (w.length >= 4 && STOP2.indexOf(w) < 0 && phr.indexOf(w) < 0) phr.push(w) });
    return (VC[ck] = { id: g.id, name: g.short, group: g, phr: phr, keys: g.keys.slice(), groups: [g], from: 'BG' })
  }
  function reg(V) { VM[V.id] = V; return V }
  function dueVacs() { if (S && S.coc) return cocVacs(); if (S && S.kc) return kcVacs(); var c = cust(), d = custDays(c); return gyXep(dueRules(d, c.gioi_tinh).map(mkVRule), d) }
  function soonVacs() { if (S && S.coc) return []; var c = cust(), d = custDays(c); return soonRules(d, c.gioi_tinh).map(mkVRule) }
  function ageOf(V) { var r = V.rule; return r ? 'từ ' + dayLabel(r.tu_ngay) + (r.den_ngay != null ? ' đến ' + dayLabel(r.den_ngay) : ' trở lên') : 'theo Bảng giá' }

  var TABS_BY = {};
  function mkItem(tab, loai, r) {
    var d = r.d, o = { tab: tab, loai: loai, id: r.id, stt: r.stt, text: suaMau(nl(d.noi_dung)), ord: Number(d.thu_tu) || r.stt, key: tab + ':' + r.id }, s;
    if (loai === 'MAU_CHU_DE') { s = splitRole(d.ten_mau); o.ma = 'CD-' + r.stt; o.role = s.role; o.ten = s.title; o.group = d.chu_de || 'Khác'; o.aud = d.nhom_ap_dung || ''; o.audFit = o.aud; o.topic = d.chu_de || '' }
    else if (loai === 'MAU_TUOI') { s = splitRole(d.ten_mau); o.ma = 'NHI-' + r.stt; o.role = s.role; o.ten = s.title; o.group = pretty(d.nhom_tuoi) || 'Khác'; o.aud = d.buoc || ''; o.audFit = (d.nhom_tuoi || '') + ' ' + (d.buoc || ''); o.topic = d.nhom_tuoi || '' }
    else if (loai === 'MAU_CHUNG') { o.ma = d.ma_tin || 'TN-' + r.stt; o.ten = d.ten_ngan || d.ma_tin || 'Mẫu chung'; o.role = ''; o.group = d.chu_de || 'Chung'; o.aud = d.ap_dung || ''; o.audFit = o.aud; o.topic = (d.ten_ngan || '') + ' ' + (d.chu_de || '') }
    else { var p = String(d.ten_mau || '').split(/\s+-\s+/), lt = /^([A-Z])\.\s*/.exec(p.slice(2).join(' - ')); o.ma = p[0] || 'ST-' + r.stt; o.role = ''; o.vac = (p[1] && !/^tat ca/.test(fk(p[1]))) ? p[1] : ''; o.aud = ''; o.audFit = ''; o.letter = lt ? lt[1] : ''; o.group = (p.slice(2).join(' - ') || 'Sau tiêm').replace(/^[A-Z]\.\s*/, ''); o.ten = o.vac ? shortName(o.vac) + ' · ' + o.ma : o.group + ' · ' + o.ma; o.topic = '' }
    o.fit = audFit(o.audFit, custDays(cust())); if (!(S && S.coc) && o.fit !== 'NO' && !tuoiHop(o.text, custDays(cust()))) o.fit = 'NO'; return o
  }
  function itemsOf(tab) { var cfg = TABS.filter(function (t) { return t[0] === tab })[0]; return cfg ? libRows(cfg[2]).filter(function (r) { var mt = String((r.d || {}).ma_tin || ''); return cfg[2] === 'MAU_CHUNG' && (TTRE.test(mt) || (!(S && S.kc) && /^\s*KC[-_ ]/i.test(mt))) ? false : (S && S.coc) || !(cfg[2] === 'MAU_CHUNG' && /^\s*COC[-_ ]/i.test(mt)) }).map(function (r) { return mkItem(tab, cfg[2], r) }) : [] }
  function tabName(tab) { var cfg = TABS.filter(function (t) { return t[0] === tab })[0]; return cfg ? cfg[1] : '' }
  function findItem(key) { var i = key.indexOf(':'), tab = key.slice(0, i), id = Number(key.slice(i + 1)); return itemsOf(tab).filter(function (o) { return o.id === id })[0] }
  function khoCount() { return TABS.reduce(function (n, t) { return n + libRows(t[2]).length }, 0) }
  function pickQT(tp) { return tp ? { gy: tp.gy, vi: tp.vi, nc: tp.nc, src: 'QT', ma: tp.ma, ten: tp.tieu_de, text: tp.noi_dung, tail: tp.tail, fb: !!tp.fb, tag: tp.fb ? 'Mẫu tạm của app · kho chưa có' : tp.gy ? 'Gợi ý theo tuổi và lần gọi' : tp.src === 'KHO' ? 'Kho mẫu chung' : 'Mẫu quy trình', role: '', fit: '' } : null }
  function pickK(o) { return { src: 'KHO', ma: o.ma, ten: o.ten, text: o.text, tag: tabName(o.tab), role: o.role, fit: o.fit, aud: o.aud, key: o.key } }

  /* ---------- CTKM hiện hành (kho CTKM, còn hạn theo ngày) và Nguy cơ ---------- */
  function ctkmGroups() {
    var t = todayIso(), by = {}, order = [];
    libRows('CTKM').forEach(function (r) {
      var d = r.d; if ((d.tu_ngay && d.tu_ngay > t) || (d.den_ngay && d.den_ngay < t)) return; var k = d.nhom || ('R' + r.id);
      if (!by[k]) { by[k] = { nhom: k, loai: d.phan_loai || '', chung: d.phan_loai === 'Ưu đãi chung', title: d.noi_dung_ct || d.ten_chuong_trinh || k, items: [], den: d.den_ngay || '', note: '', vac: d.loai_vaccine || '' }; order.push(k) }
      by[k].items.push(d); if (d.den_ngay && d.den_ngay > by[k].den) by[k].den = d.den_ngay
    });
    return order.map(function (k) {
      var g = by[k]; g.note = ''; g.inline = false;
      if (!g.chung) { var ns = []; g.items.forEach(function (d) { var n = oneLine(d.ghi_chu); if (n && ns.indexOf(n) < 0) ns.push(n) }); if (ns.length === 1 && g.items.every(function (d) { return oneLine(d.ghi_chu) === ns[0] })) g.note = ns[0]; else g.inline = ns.length > 0 }
      return g
    }).sort(function (a, b) { return (a.chung - b.chung) || String(a.nhom).localeCompare(String(b.nhom), 'vi', { numeric: true }) })
  }
  function itemLine(d, chung, inline) {
    if (chung) return '- Tặng ' + oneLine(d.ten_sp);
    var pay = d.gia_thanh_toan != null ? d.gia_thanh_toan : d.gia_sau_km != null ? d.gia_sau_km : null, orig = d.gia_niem_yet != null ? d.gia_niem_yet : d.gia_goc, n = inline ? oneLine(d.ghi_chu) : '';
    return '- ' + oneLine(d.ten_sp) + (d.sl_mui > 1 ? ' (' + d.sl_mui + ' mũi)' : '') + (pay != null ? ': ' + (pay === 0 ? 'MIỄN PHÍ' : money(pay)) + (orig && orig > pay ? ' (giá gốc ' + money(orig) + ')' : '') : '') + (n ? ' [' + n + ']' : '')
  }
  function ctkmLines(g) { return g.items.map(function (d) { return itemLine(d, g.chung, g.inline) }).join('\n') + (g.den ? '\n(Áp dụng đến ' + dmy(g.den) + (g.note ? '. ' + g.note : '') + ')' : '') }
  /* tin cọc là của đúng một sản phẩm: chỉ lấy dòng giá của sản phẩm đó (khớp tên và số), không lấy sản phẩm khác cùng nhóm bệnh */
  function kmDong(items, ten) {
    var tk = nv(ten).trim().split(' ').filter(Boolean), chu = tk.filter(function (x) { return !/^\d+$/.test(x) })[0], so = tk.filter(function (x) { return /^\d+$/.test(x) });
    if (!chu) return [];
    var tu = items.map(function (d) { return { d: d, w: nv(d.ten_sp).trim().split(' ') } });
    var du = tu.filter(function (o) { return tk.every(function (x) { return o.w.indexOf(x) >= 0 }) });
    if (!du.length) du = tu.filter(function (o) { return o.w.indexOf(chu) >= 0 && so.every(function (x) { return o.w.indexOf(x) >= 0 }) });
    return du.map(function (o) { return o.d })
  }
  function kmTheoVac(g) { if (S && S.kc && S.vac && S.vac.kcHang && S.vac.kcHang.length && !g.chung) { var hk = S.vac.kcHang.map(brandKey), ik = g.items.filter(function (d) { return hk.some(function (h) { return has(nv(d.ten_sp), h) }) }); return ik.length ? Object.assign({}, g, { items: ik }) : g } if (!(S && S.coc && S.vac && S.vac.cocName) || g.chung) return g; var it = kmDong(g.items, S.vac.cocName); return it.length ? Object.assign({}, g, { items: it }) : g }
  function ctkmText(g) { return (g.chung ? 'Quà tặng theo hóa đơn - ' : 'Đợt này bên em đang có ưu đãi, nhà mình tham khảo ạ:\n') + g.title + '\n' + ctkmLines(g) }
  function ncList() { return libRows('NGUY_CO') }
  function ncKhoa(t) { return String(t || '').replace(/\u8111/g, ' não').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '') }
  /* tự chọn một bệnh: mũi phối hợp lấy dòng phối hợp, còn lại lấy dòng đầu (nhân viên vẫn tích thêm tay được) */
  function ncAuto(V, P) { if (!P.nc.length) return []; var b = nv(String((V && V.name) || '')).trim().split(' ')[0]; var c = ncList().filter(function (r) { return b && /phoi hop/.test(nv(r.d.benh)) && nv(r.d.vaccine_ap_dung).indexOf(b) >= 0 }); return [c[0] || P.nc[0]] }
  function ncText(d) { var cn = window.CAUNOI && window.CAUNOI[ncKhoa(d.benh)]; if (cn) return cn; var e = function (s) { return String(s || '').trim().replace(/[.;]+$/, '') }, s = e(d.benh) + ': ' + e(d.nguy_co) + '.'; if (d.lay_qua) s += ' Lây qua: ' + e(d.lay_qua) + '.'; if (d.diem_can_nho) s += ' Cần nhớ: ' + e(d.diem_can_nho) + '.'; return s }

  /* Hồ sơ nối của 1 vaccine: những gì kho có cho đúng vaccine đó */
  function profile(V) {
    var k = V.id + '|' + LIB.at + '|' + (V.rule ? V.rule.cap_nhat_luc : '') + '|' + todayIso() + '|' + (S && S.t ? S.t.ma_khach : ''); if (PC[k]) return PC[k];
    var phr = V.phr, keys = V.keys, P = { tv: [], nc: [], km: [], st: [], stGen: [] };
    [['CD', 0], ['NHI', 1], ['CH', 2]].forEach(function (t) { itemsOf(t[0]).forEach(function (o) { if (o.topic && anyHas(nv(o.topic), phr)) { o.pri = t[1] + (/ra soat/.test(fk(o.topic)) ? 0.5 : 0); P.tv.push(o) } }) });
    if (!P.tv.length) itemsOf('CH').forEach(function (o) { if (anyHas(nv(o.text.slice(0, 300)), phr)) { o.pri = 3; P.tv.push(o) } });
    P.tv.sort(function (a, b) { return (a.fit === 'NO') - (b.fit === 'NO') || a.pri - b.pri || a.ord - b.ord });
    var rows = ncList(), direct = rows.filter(function (r) { return anyHas(nv(r.d.benh), phr) });
    P.nc = direct.length ? direct : rows.filter(function (r) { var n = nv(r.d.vaccine_ap_dung); return anyHas(n, keys) || anyHas(n, phr) });
    P.km = ctkmGroups().filter(function (g) { return !g.chung && g.items.some(function (d) { var n = nv(d.ten_sp); return anyHas(n, keys) || anyHas(n, phr) }) });
    if (V.kcHang && V.kcHang.length) {
      var hk = V.kcHang.map(brandKey), dung = function (n) { return hk.some(function (h) { return has(nv(n), h) }) };
      P.km = P.km.filter(function (g) { return g.items.some(function (d) { return dung(d.ten_sp) }) }); P.nc = P.nc.filter(function (r) { return dung(r.d.vaccine_ap_dung) }).concat(P.nc.filter(function (r) { return !dung(r.d.vaccine_ap_dung) }))
    }
    if (S && S.coc && V.cocName) P.km = P.km.filter(function (g) { return kmDong(g.items, V.cocName).length });
    var st = itemsOf('ST'); P.st = st.filter(function (o) { return o.letter === 'C' && o.vac && (anyHas(nv(o.vac), phr) || anyHas(nv(o.vac), keys)) }); P.stGen = st.filter(function (o) { return o.letter === 'A' });
    return (PC[k] = P)
  }
  function linkReport() { return allRules().map(function (r) { var V = mkVRule(r), P = profile(V); return { rule: r, name: r.ten, groups: V.groups.map(function (g) { return g.short }), keys: V.keys, tv: P.tv.length, nc: P.nc.length, km: P.km.length, st: P.st.length, tvT: P.tv.slice(0, 3).map(function (o) { return o.ten }), ncT: P.nc.map(function (x) { return x.d.benh }), stT: P.st.map(function (o) { return o.ten }) } }) }

  /* ---------- màn soạn tin ---------- */
  var S = null, host = null;
  /* đổi lựa chọn khi đã sửa tay: tạo lại tin luôn, giữ bản sửa để bấm Hoàn tác lấy lại (không hỏi chen ngang) */
  function guard() {
    if (S.text !== S.base) { var cu = S.text, s0 = S; setTimeout(function () { toast('Đã tạo lại tin theo lựa chọn mới.', function () { if (S !== s0 || !host) return; S.text = cu; S.view = 'main'; draw(true); toast('Đã lấy lại phần anh/chị sửa tay.') }) }, 0) }
    return true
  }
  function onKey(e) { if (e.key === 'Escape' && host) { if (S && (S.view === 'ctkm' || S.view === 'nc')) leaveCheck(); else if (S && S.view !== 'main') { S.view = 'main'; draw() } else close() } }
  /* 29/12 (anh Hải): Trung tâm gọi Data TCQG và Khách cũ cũng có mẫu khai trương. Phần loi đọc lúc soạn: phác đồ tải sau, ngày sinh và xưng hô đổi được khi màn đang mở */
  function ktO(sh) { var s = window.VXKT && D.shops[sh]; return !!s && VXKT.hop(s.ma_shop) }
  function ktrT(t) {
    if (!t || !ktO(t.id_shop)) return null; var x = null, n = 0;
    (D.tt || []).forEach(function (y) { if (y.ma_luot !== t.ma_luot || y.huy_luc) return; if (isMsg(y)) n++; else x = y });
    var c = x && D.dm[x.ket_qua_lien_lac], ma = x ? x.ma_kq_goi || (c && c.ma) || '' : '', h = ma === 'HEN_QUA_TIEM' && x.ngay_hen ? new Date(x.ngay_hen) : null;
    return { ma: t.ma_luot, nhom: 'T', viec: ma, hen: h && !isNaN(h) ? h.getFullYear() + '-' + pad(h.getMonth() + 1) + '-' + pad(h.getDate()) : '', lan: n, ns: (D.cus[t.ma_khach] || {}).ngay_sinh, loi: function () { var v = gyVars(); return { TB: v.BE, TUOI: tuoiTxt(cust()), DEN: gyChinh().slice(0, 3).map(function (y) { return y.name || y.ten }), VH: x && x.ten_vaccine || '', LG: v.LUC_GOI } } }
  }
  function ktrK(o) {
    if (!ktO(ME && ME.id_shop)) return null; var f = o.file, v = o.nhom === 'sau' ? 'sau' : f ? f.viec : { mui: 'nhac', mua: 'mua', moi: 'moi' }[o.nhom] || 'cu';
    return { ma: o.ma, nhom: 'K', viec: v, hen: v === 'nhac' ? o.ngay_hen || '' : '', lan: Number(o.nhan) || 0, ns: o.ngay_sinh, benh: f ? f.chinh.map(function (m) { return m.benh }) : o.vaccine ? [o.vaccine] : [], moi: f ? f.them.map(function (m) { return m.benh }) : [], sap: f && f.goiSap, conM: f && f.goiCon, het: f && f.goiNgay, loi: function () {
      var con = kcCon(), ten = kcTen(), be = kcBe(), mua = kcMua(); return { con: con, mua: mua, goi: !ten ? '' : con ? 'bạn ' + ten : ten, NT: con ? ten ? 'bạn ' + ten : 'bé' : mua ? be ? 'bé' : 'nhà mình' : 'mình', CUA: con ? ten ? 'của bạn ' + ten : 'của bé' : mua ? be ? 'của bé' : 'người tiêm' : 'của mình' }
    } }
  }
  function open(t, ci, kt) {
    var links = D.links[t.ma_khach] || []; if (!links.length) { toast('Khách này chưa có người liên hệ.', 0, 1); return }
    var step = stepNow(t);
    S = { t: t, ci: Math.min(ci || 0, links.length - 1), mode: 'QT', step: step, pq: null, vac: null, purpose: 'TV', pk: null, st: null, km: {}, nc: {}, sig: true, dc: false, xh: '', fv: {}, view: 'main', pt: 'CD', pg: '', pq2: '', lim: 40, pm: true, pctx: 'tv', cf: '', cm: true, nq: '', vq: '', img: {}, iq: '', it: '', text: '', base: '', sending: false, snap: null, dirty: false };
    S.pq = pickQT(tplForStep(step)[0]); if (window.VXKT) VXKT.dangKy(S, ktrT(t));
    lkLock(true); host = document.createElement('div'); host.className = 'modal mm first'; host.onclick = function (e) { if (e.target === host) close() }; document.body.appendChild(host);
    document.addEventListener('keydown', onKey); setTimeout(function () { if (host) host.classList.remove('first') }, 450);
    loadFiles(); loadLib(); autoVac(); regen(); if (kt && S.ktr) setMode('KTR')
  }
  function openCoc(o) {
    if (!o || !o.ma_coc) return; if (host) close();
    var step = o.step && CSUB[o.step] ? o.step : 'M';
    PHL.VACCINE_COC = 'Vaccine trên phiếu cọc';
    S = { t: { ma_luot: 'COC:' + o.ma_coc, ma_khach: 'COC:' + o.ma_coc, d_giao: new Date(), coc: { step: step } }, ci: 0, coc: { ma: o.ma_coc, link: { ho_ten: o.ten_kh || '', quan_he: '', sdt: o.sdt || '', ma_nlh: '' }, cus: { ho_ten: o.ten_tiem || o.ten_kh || '', ngay_sinh: o.ngay_sinh || null }, vars: o.vars || {}, nhan: o.nhan || 0, cnt: o.cnt || '', ai: o.ai || '', names: [].slice.call(o.vaccines || []), them: o.them || [], vst: o.vst || {}, onSent: o.onSent, onSaveDob: o.onSaveDob, dobCu: o.ngay_sinh || '' }, mode: 'QT', step: step, stepAuto: true, vacPicked: false, pq: null, vac: null, purpose: 'TV', pk: null, st: null, km: {}, nc: {}, sig: true, dc: false, xh: '', fv: {}, view: 'main', pt: 'CD', pg: '', pq2: '', lim: 40, pm: true, pctx: 'tv', cf: '', cm: true, nq: '', vq: '', img: {}, iq: '', it: '', text: '', base: '', sending: false, snap: null, dirty: false };
    S.pq = pickQT(tplForStep(step)[0]); if (window.VXKT) VXKT.dangKy(S, o.ktr);
    lkLock(true); host = document.createElement('div'); host.className = 'modal mm first'; host.onclick = function (e) { if (e.target === host) close() }; document.body.appendChild(host);
    document.addEventListener('keydown', onKey); setTimeout(function () { if (host) host.classList.remove('first') }, 450);
    loadFiles(); loadLib(); autoVac(); regen(); if (o.ktrMo && S.ktr) setMode('KTR')
  }
  /* ================= KHÁCH CŨ (Hải 13/12): dùng chung màn soạn tin với Data và Cọc =================
   * Địa chỉ, chữ ký theo trung tâm như tin cọc. Có người giám hộ hoặc dưới 18 tuổi: "bố mẹ bạn <tên>"; còn lại gọi trực tiếp.
   * Câu mở và câu cuối luôn gọi tên. Có ngày sinh thì gợi ý theo phác đồ; vẫn chọn được mọi vaccine, ngoài độ tuổi thì tin nói rõ, không mời đặt lịch. */
  var KSTEPS = [['SAU', 'Sau tiêm'], ['MUI', 'Nhắc mũi'], ['MUA', 'Đã mua'], ['CU', 'Hỏi thăm'], ['MOI', 'Mời thêm']];
  var KSUB = { SAU: 'Sau tiêm', MUI: 'Nhắc mũi', MUA: 'Đã mua', CU: 'Hỏi thăm', MOI: 'Mời thêm' }, KDOT = { SAU: '✚', MUI: '↻', MUA: '✓', CU: '♥', MOI: '＋' };
  var KXH = [['', 'Tự động'], ['bố mẹ', 'bố mẹ'], ['mẹ', 'mẹ'], ['bố', 'bố'], ['anh', 'anh'], ['chị', 'chị'], ['cô', 'cô'], ['chú', 'chú'], ['bác', 'bác'], ['ông', 'ông'], ['bà', 'bà']];
  var TTOAN = 'Hình thức thanh toán đa dạng: cà thẻ, trả góp, thanh toán từng phần';
  function kcMau(ma, ten, than, cuoi) { return { ma: ma, tieu_de: ten, noi_dung: CHAO + than, tail: '{{XUNG_HO_HOA}} {{TEN_NGUOI_LH}} ' + cuoi, fb: true, src: 'APP' } }
  var KTPL = {
    SAU: [kcMau('KC-SAU', 'Hỏi thăm sau tiêm', 'Em nhắn hỏi thăm {{NGUOI_TIEM}} sau mũi {{TEN_VACCINE}}{{NGAY_TXT}} ạ. {{NGUOI_TIEM_HOA}} có ổn không, có sốt, sưng đau chỗ tiêm hay điều gì khác lạ không ạ?', 'thấy có gì bất thường thì nhắn hoặc gọi em ngay, em nhờ bác sĩ tư vấn liền nhé ạ 💙')],
    MUI: [
      kcMau('KC-MUI-01', 'Nhắc mũi · báo sớm', 'Em nhắn để {{XUNG_HO}} tiện sắp xếp: mũi {{TEN_VACCINE}} tiếp theo{{MUI_TXT}} của {{NGUOI_TIEM}} sắp đến lịch rồi ạ{{HEN_TXT}}.', 'tiện hôm nào thì nhắn em, em giữ lịch tiêm trước để mình đến khỏi chờ nhé ạ 💙'),
      kcMau('KC-MUI-02', 'Nhắc mũi · đến hạn', 'Mũi {{TEN_VACCINE}} tiếp theo{{MUI_TXT}} của {{NGUOI_TIEM}} đã gần đến ngày rồi ạ{{HEN_TXT}}. Tiêm đúng đợt thì cơ thể mới đủ kháng thể bảo vệ, mình ráng sắp xếp nhé.', 'gửi em ngày giờ thuận tiện, em đặt lịch cho mình ạ 💙'),
      kcMau('KC-MUI-03', 'Nhắc mũi · nhắc lại', 'Em nhắc lại mũi {{TEN_VACCINE}} tiếp theo của {{NGUOI_TIEM}} vì sợ mình bận quá lỡ mất ạ{{HEN_TXT}}. Còn băn khoăn gì {{XUNG_HO}} cứ hỏi em nha.', 'rảnh hôm nào, nhắn em giữ lịch luôn nhé ạ 💙')],
    TRE: [kcMau('KC-TRE', 'Nhắc mũi · đã qua lịch hẹn', 'Em xem lại thì mũi {{TEN_VACCINE}} tiếp theo của {{NGUOI_TIEM}} đã qua lịch hẹn{{HEN_NGAY}} rồi ạ. Mình sắp xếp tiêm sớm để được bảo vệ đầy đủ nha.', 'gửi em ngày giờ thuận tiện, em đặt lịch cho mình ạ 💙')],
    NAM: [
      kcMau('KC-NAM-01', 'Cúm · tiêm nhắc hằng năm', 'Đã gần một năm kể từ mũi cúm{{NGAY_TXT}} của {{NGUOI_TIEM}} rồi ạ. Vaccine cúm cần tiêm nhắc mỗi năm một lần để duy trì bảo vệ, nên em nhắn để mình tiện sắp xếp.', 'tiện hôm nào ghé tiêm nhắc, nhắn em giữ lịch nhé ạ 💙'),
      kcMau('KC-NAM-02', 'Cúm · đến đợt năm nay', 'Đến đợt tiêm nhắc cúm hằng năm của {{NGUOI_TIEM}} rồi ạ. Nếu năm nay mình chưa tiêm thì sắp xếp sớm để có bảo vệ trong mùa cúm nha.', 'gửi em giờ thuận tiện, em đặt lịch cho mình ạ 💙')],
    MUA: [
      kcMau('KC-MUA-01', 'Đã mua · chốt ngày tiêm', 'Em thấy {{NGUOI_TIEM}} đã mua mũi {{TEN_VACCINE}}{{NGAY_O}} bên em rồi, giờ chỉ còn hẹn ngày tiêm thôi ạ.', 'gửi em ngày giờ thuận tiện, em giữ lịch tiêm cho mình nhé ạ 💙'),
      kcMau('KC-MUA-02', 'Đã mua · còn chờ lịch', 'Mũi {{TEN_VACCINE}} của {{NGUOI_TIEM}} bên em vẫn đang chờ lịch tiêm ạ. Tiêm sớm ngày nào thì được bảo vệ sớm ngày đó.', 'nhắn em giờ nào tiện, em đặt lịch ngay ạ 💙')],
    CU: [
      kcMau('KC-CU-01', 'Hỏi thăm khách cũ', 'Lâu rồi em chưa hỏi thăm, dạo này {{NGUOI_TIEM}} có khỏe không ạ? Em xem lại hồ sơ thấy mình đã tiêm {{TEN_VACCINE}}{{NGAY_O}} bên Long Châu.', 'cần xem lại lịch tiêm thì cứ nhắn em, em tra giúp liền ạ 💙'),
      kcMau('KC-CU-02', 'Hỏi thăm · tra lịch sử tiêm', 'Em nhắn thăm {{NGUOI_TIEM}} một chút, tiện em xem giúp mình còn mũi nào đến hạn không ạ.', 'gửi giúp em thông tin{{CUA_AI}}, em tra cứu lịch sử tiêm chủng quốc gia rồi báo lại ngay ạ 💙')],
    MOI: [
      kcMau('KC-MOI-01', 'Mời thêm · gửi thông tin', 'Em gửi {{XUNG_HO}} thông tin về vaccine {{TEN_VACCINE}} {{THAM_KHAO}} ạ.', 'muốn em giữ lịch hay cần bác sĩ tư vấn thêm thì nhắn em nhé ạ 💙'),
      kcMau('KC-MOI-02', 'Mời thêm · xếp lịch tư vấn', 'Về vaccine {{TEN_VACCINE}} {{XUNG_HO}} đang quan tâm, em gửi thông tin để mình tham khảo ạ.', 'gửi em ngày giờ thuận tiện, em xếp lịch bác sĩ tư vấn và tiêm cho {{NGUOI_TIEM}} nhé ạ 💙')],
    FILE: [
      kcMau('KC-FILE-01', 'Mời tiêm · theo hồ sơ', 'Em xem hồ sơ tiêm tại Long Châu của {{NGUOI_TIEM}}{{GAN_TXT}}, thấy chưa có mũi {{TEN_VACCINE}}. Nếu mình chưa tiêm ở nơi khác thì em gửi thông tin để mình tham khảo ạ.', 'muốn em giữ lịch hay cần bác sĩ tư vấn thêm thì nhắn em nhé ạ 💙'),
      kcMau('KC-FILE-02', 'Mời tiêm · nhắn lại', 'Hôm trước em có nhắn về mũi {{TEN_VACCINE}} cho {{NGUOI_TIEM}}, không biết mình xem qua chưa ạ. Còn băn khoăn về lịch tiêm hay độ tuổi, em nhờ bác sĩ tư vấn giúp mình nha.', 'gửi em ngày giờ thuận tiện, em xếp lịch bác sĩ tư vấn và tiêm cho {{NGUOI_TIEM}} nhé ạ 💙')],
    GOI: [
      kcMau('KC-GOI-01', 'Nối gói · gói đã kết thúc', 'Gói tiêm của {{NGUOI_TIEM}} tại Long Châu đã kết thúc{{GOI_NGAY}} rồi ạ. Em nhắn để mình xem tiếp các mũi cần tiêm trong giai đoạn tới, bác sĩ sẽ tư vấn gói phù hợp với độ tuổi ạ. ' + TTOAN + '.', 'tiện hôm nào thì nhắn em, em xếp lịch bác sĩ xem hồ sơ và tư vấn gói tiếp theo nhé ạ 💙'),
      kcMau('KC-GOI-02', 'Nối gói · tra lịch sử tiêm', 'Em nhắn lại về gói tiêm tiếp theo của {{NGUOI_TIEM}} ạ. Em xem mình còn thiếu mũi nào rồi báo gói phù hợp. ' + TTOAN + ' ạ.', 'gửi giúp em thông tin{{CUA_AI}}, em tra cứu lịch sử tiêm chủng quốc gia rồi báo lại ngay ạ 💙')],
    HET: [kcMau('KC-HET', 'Gói sắp hết hạn', 'Gói tiêm của {{NGUOI_TIEM}} bên em{{CON_MUI}} sắp hết hạn{{GOI_NGAY}} ạ. Mình sắp xếp qua tiêm trong hạn để không lỡ quyền lợi nha.', 'gửi em ngày giờ thuận tiện, em đặt lịch cho mình ạ 💙')],
    SOM: [kcMau('KC-SOM', 'Chưa đến tuổi tiêm', 'Về vaccine {{TEN_VACCINE}} {{XUNG_HO}} hỏi: theo phác đồ, vaccine này tiêm {{KHOANG_TUOI}}. Hiện {{NGUOI_TIEM}} {{TUOI}} nên chưa đến tuổi tiêm ạ.', 'yên tâm, đến tuổi em sẽ nhắn mình sắp lịch. Cần hỏi thêm em nhờ bác sĩ tư vấn ạ 💙')],
    QUA: [kcMau('KC-QUA', 'Đã qua độ tuổi', 'Về vaccine {{TEN_VACCINE}} {{XUNG_HO}} hỏi: theo phác đồ, vaccine này tiêm {{KHOANG_TUOI}}. {{NGUOI_TIEM_HOA}} hiện {{TUOI}}, đã qua độ tuổi theo phác đồ ạ.', 'muốn tìm hiểu phương án khác, em nhờ bác sĩ tại trung tâm tư vấn thêm nhé ạ 💙')]
  };
  /* ASM muốn đổi câu chữ: nạp vào Thư viện (Mẫu tin chung) dòng có Mã tin KC-SAU, KC-MUI, KC-TRE, KC-NAM, KC-MUA, KC-CU, KC-MOI, KC-FILE, KC-GOI, KC-HET, KC-SOM, KC-QUA (đuôi -01, -02… tùy ý); [[CUOI]] tách câu kết. */
  function kcKho(nhom) {
    var out = [], re = new RegExp('^\\s*KC[-_ ]?' + nhom + '(?![A-Za-z0-9])', 'i');
    libRows('MAU_CHUNG').forEach(function (r) {
      var d = r.d; if (!re.test(String(d.ma_tin || ''))) return;
      var t = nl(String(d.noi_dung || '').replace(/<br\s*\/?>/gi, '\n')), i = t.indexOf('[[CUOI]]');
      out.push({ ma: String(d.ma_tin).trim(), tieu_de: d.ten_ngan || String(d.ma_tin).trim(), noi_dung: i >= 0 ? t.slice(0, i).trim() : t, tail: i >= 0 ? t.slice(i + 8).trim() : '', src: 'KHO', ord: Number(d.thu_tu) || r.stt })
    });
    return out.sort(function (a, b) { return a.ord - b.ord })
  }
  function kcDays() { return custDays(S.kc.cus) }
  function kcMua() { return !!(S.kc.file && S.kc.file.mua) }   /* tên trong file là người mua, không phải người tiêm */
  function kcBe() { var d = kcDays(); return kcMua() && d != null && d < 6574 }
  function kcBeTxt() { var d = kcDays(); return d < 730 ? 'bé ' + Math.max(1, Math.floor(d / 30.4375)) + ' tháng nhà mình' : (d < 5114 ? 'bé ' : 'cháu ') + Math.floor(d / 365.25) + ' tuổi nhà mình' }
  function kcGiamHo() { if (kcMua()) return false; var d = kcDays(); return !!S.kc.ph || /^bé(\s|$)/i.test(S.kc.hoTen) || (d != null && d < 6574) }   /* có phụ huynh, hoặc dưới 18 tuổi */
  function kcXh() {
    if (S.xh) return S.xh; if (kcMua()) return 'anh/chị'; if (kcGiamHo()) return 'bố mẹ'; var g = S.kc.cus.gioi_tinh, t = S.kc.hoTen;
    return g === 'Nam' || /^anh\s/i.test(t) ? 'anh' : g === 'Nữ' || /^chị\s/i.test(t) ? 'chị' : 'anh/chị'
  }
  function kcCon() { return !kcMua() && ['bố mẹ', 'mẹ', 'bố'].indexOf(kcXh()) >= 0 }
  function kcTenChon() { var p = strip(S.kc.ten).replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(function (x) { return x && !/\d/.test(x) }), n = p.length, L = []; if (!n) return L; L.push(p[n - 1]); if (n >= 2) L.push(p.slice(-2).join(' ')); if (n >= 3) L.push(p.join(' ')); return L }
  function kcTen() { return S.kc.goi || kcTenChon()[0] || '' }
  function kcGoi() { return kcXh() + (kcCon() ? ' bạn ' : ' ') + kcTen() }
  /* tên trong file thường viết hoa và kèm dung tích: "VAXIGRIP TETRA 0.5ML" đọc trong tin là "Vaxigrip Tetra" */
  function kcGon(n) { return String(n || '').replace(/\s*\([^)]*\)/g, '').replace(/[\s\/]*\d+([.,]\d+)?\s*ml(?![a-z]).*$/i, '').replace(/^\s*(vaccine|vắc[ -]?xin|vacxin)\s+/i, '').trim().replace(/\p{Lu}{5,}/gu, function (w) { return w.charAt(0) + w.slice(1).toLowerCase() }) }
  function kcTenVx(V) { if (S.kc.file) return V ? V.name : ''; var n = kcGon(V ? (V.kcOwn ? S.kc.vaccine : V.name) : S.kc.vaccine); return !n || /^chưa rõ/i.test(n) ? '' : /^bệnh\s/i.test(n) ? 'phòng ' + n.charAt(0).toLowerCase() + n.slice(1) : n }
  function kcHangNam(V) {
    if (S.kc.file) return S.kc.file.viec === 'nam' && (!V || !!V.kcOwn);
    if (!/cum|vaxigrip|influ/.test(fk(kcTenVx(V)))) return false; var d = S.kc.ngay ? (Date.now() - new Date(S.kc.ngay + 'T00:00:00')) / 86400000 : null;
    return (d !== null && d >= 300) || /nhac nam/.test(fk(S.kc.nhomFile || ''))
  }
  /* Vaccine so với tuổi khách theo phác đồ đã duyệt: FIT | NOT_YET (chưa đến) | OVER (đã qua) | UNKNOWN (không đủ dữ liệu). Vaccine khách đang tiêm dở thì không xét. */
  function kcFit(V) {
    var d = kcDays(); if (!V || V.kcOwn) return 'FIT'; if (d == null || !V.rule) return 'UNKNOWN';
    var rows = null; if (pdOn()) { var g = pdGroups().filter(function (x) { return 'pd:' + x.key === V.rule.ma })[0]; if (g) rows = g.rows.map(pdAge) }
    if (!rows) rows = [{ tu: V.rule.tu_ngay || 0, kt: V.rule.den_ngay == null ? null : V.rule.den_ngay }];
    if (rows.some(function (x) { return d >= x.tu && (x.kt === null || d <= x.kt) })) return 'FIT';
    var min = Math.min.apply(null, rows.map(function (x) { return x.tu })); if (d < min) return 'NOT_YET';
    var mo = rows.some(function (x) { return x.kt === null }); return !mo && d > Math.max.apply(null, rows.map(function (x) { return x.kt })) ? 'OVER' : 'NOT_YET'
  }
  function kcNgayTxt() {
    var n = S.kc.ngay; if (!n) return { a: '', b: '' }; var d = Math.round((new Date(todayIso() + 'T00:00:00') - new Date(n + 'T00:00:00')) / 86400000);
    if (d <= 0) return { a: ' tiêm hôm nay', b: ' hôm nay' }; if (d === 1) return { a: ' tiêm hôm qua', b: ' hôm qua' };
    var s = d > 300 ? dmy(n) : dmy(n).slice(0, 5); return { a: ' tiêm ngày ' + s, b: ' ngày ' + s }
  }
  /* điền các chỗ tùy chọn (ngày hẹn, số mũi, ngày tiêm); người lớn gọi trực tiếp thì mẫu kho ghi "bé {{TEN_BE}}" đổi thành xưng hô */
  function kcPrep(t) {
    var n = kcNgayTxt(), h = S.kc.ngayHen || '', tre = h && h < todayIso(), F = S.kc.file, mui = F ? (S.vac && S.vac.kcMui ? ' (mũi ' + S.vac.kcMui + ')' : '') : !S.kc.tuFile && S.kc.mui > 0 ? ' (mũi ' + (S.kc.mui + 1) + ')' : '';
    if (F) {
      if (S.vac && S.vac.kcOwn && S.vac.kcHen) { h = S.vac.kcHen; tre = h < todayIso() }
      t = String(t || '').replace(/\{\{GAN_TXT\}\}/g, F.gan ? ' (mũi gần nhất: ' + F.gan + (F.ganNgay ? ', ngày ' + dmy(F.ganNgay) : '') + ')' : '').replace(/\{\{GOI_NGAY\}\}/g, F.goiNgay ? ' ngày ' + dmy(F.goiNgay) : '').replace(/\{\{CON_MUI\}\}/g, F.goiCon ? ' còn ' + F.goiCon + ' mũi đã trả,' : '');
      if (F.mua) {
        var be = kcBe(), tuoi = /\{\{TUOI\}\}/.test(t), lan = /^\s*\{\{XUNG_HO_HOA\}\}/.test(t) || tuoi ? 1 : 0;
        t = t.replace(/(^|[^\p{L}])[Bb]é\s*\{\{TEN_BE\}\}/gu, '$1{{NGUOI_TIEM}}').replace(/\{\{NGUOI_TIEM\}\}/g, function () { return !be ? (tuoi ? 'mình' : 'nhà mình') : lan++ ? 'bé' : kcBeTxt() }).replace(/\{\{NGUOI_TIEM_HOA\}\}/g, be ? 'Bé' : tuoi ? 'Mình' : 'Nhà mình')
      }
    }
    t = String(t || '').replace(/\{\{CUA_AI\}\}/g, kcMua() ? kcBe() ? ' của bé' : ' người tiêm' : kcCon() ? kcDays() > 3652 ? ' của bạn' : ' của bé' : ' của mình').replace(/\{\{HEN_TXT\}\}/g, h && !tre ? ' (lịch hẹn ' + dmy(h).slice(0, 5) + ')' : '').replace(/\{\{HEN_NGAY\}\}/g, h ? ' ngày ' + dmy(h).slice(0, 5) : '')
      .replace(/\{\{MUI_TXT\}\}/g, mui).replace(/\{\{NGAY_TXT\}\}/g, n.a).replace(/\{\{NGAY_O\}\}/g, n.b);
    if (!kcCon()) t = t.replace(/(^|[^\p{L}])[Bb]é\s*\{\{TEN_BE\}\}/gu, '$1{{XUNG_HO}}');
    if (!kcTenVx(S.vac)) t = t.replace(/ (vaccine )?\{\{TEN_VACCINE\}\}/g, ' vaccine');
    return t
  }
  function kcVars() {
    var xh = kcXh(), con = kcCon(), ten = kcTen(), nt = con ? 'bạn ' + ten : kcMua() ? (kcBe() ? 'bé' : 'mình') : xh, V = S.vac, o = { XUNG_HO: xh, XUNG_HO_HOA: cap(xh), TEN_NGUOI_LH: con ? 'bạn ' + ten : ten, TEN_BE: kcMua() ? nt : ten, NGUOI_TIEM: nt, NGUOI_TIEM_HOA: cap(nt), THAM_KHAO: con || kcBe() ? 'để mình tham khảo cho ' + nt : 'để mình tham khảo' };
    var v = kcTenVx(V); if (v) o.TEN_VACCINE = v; if (V && V.rule) o.KHOANG_TUOI = ageOf(V); return o
  }
  function kcStepOf(nhom) { return { sau: 'SAU', mui: 'MUI', mua: 'MUA', cu: 'CU', moi: 'MOI' }[nhom] || 'CU' }
  function kcTplForStep(step) {
    var V = S.vac, fit = step === 'SAU' ? 'FIT' : kcFit(V), F = S.kc.file, h = F && V && V.kcHen || S.kc.ngayHen || '';
    var nhom = fit === 'NOT_YET' ? 'SOM' : fit === 'OVER' ? 'QUA' : step === 'MUI' && kcHangNam(V) ? 'NAM' : step === 'MUI' && h && h < todayIso() ? 'TRE' : step;
    if (F && nhom === 'MOI') { if (!V && F.viec === 'goi') nhom = F.goiSap ? 'HET' : 'GOI'; else if (V && V.kcFile === 1) nhom = 'FILE' }
    var base = (KTPL[nhom] || []).slice(F && nhom === 'CU' ? 1 : 0);   /* vaccine theo file là mũi nên tiêm, không phải mũi đã tiêm: không dùng câu "đã tiêm …" */ if (nhom === 'HET') base = base.concat(KTPL.GOI.slice(1)); if (nhom === 'FILE') base = base.concat(KTPL.MOI.slice(1));
    if (F && F.viec === 'nam' && nhom === 'NAM') base = base.slice(1);   /* mũi cúm cuối đã hơn một năm: không nói "gần một năm" */ if (nhom === 'NAM' || nhom === 'TRE') base = base.concat(KTPL.MUI.slice(nhom === 'TRE' ? 2 : 0));
    if (nhom === 'CU' && !kcTenVx(V)) base.reverse();
    return kcKho(nhom).concat(base)
  }
  function kcFind(ma) { var a = []; Object.keys(KTPL).forEach(function (k) { a = a.concat(kcKho(k), KTPL[k]) }); return a.filter(function (x) { return x.ma === ma })[0] }
  /* mỗi lần xử lý dùng một mẫu khác nhau */
  function kcPickTpl() { var L = kcTplForStep(S.step); return pickQT(L[Math.max(0, Math.min(S.kc.lan || 0, L.length - 1))]) }
  /* vaccine của khách đứng đầu (khớp phác đồ rồi bảng giá như phiếu cọc), sau đó là vaccine đến tuổi */
  function kcVacs() {
    if (S.kc.file) return kcVacsFile();
    var out = [], seen = {}, nm = S.kc.vaccine;
    if (nm && !/^chưa rõ/i.test(nm)) {
      var V = null, k = brandKey(nm);
      try {
        var r = allRules().filter(function (x) { return (x._brands || []).some(function (b) { return brandKey(b) === k }) || has(nv(x.ten), k) })[0];
        if (r) V = mkVRule(r);
        if (!V) { var g = bgIndex().g.filter(function (x) { return (x.brands || []).some(function (b) { return brandKey(b) === k }) })[0]; if (g) V = mkVbg(g) }
      } catch (e) { V = null }
      if (V) V = Object.assign({}, V, { id: 'kc:' + V.id }); else V = { id: 'kc:' + k, name: nm, phr: phrasesOf(nm), keys: [k], groups: [], from: 'KC' };
      V.kcOwn = true; V.name = cap(kcGon(nm) || nm); seen[V.id.slice(3)] = 1; out.push(V)
    }
    var d = kcDays(); dueRules(d, S.kc.cus.gioi_tinh).map(mkVRule).forEach(function (v) { if (!seen[v.id]) { seen[v.id] = 1; out.push(v) } });
    return out
  }
  /* tìm vắc xin của file trong phác đồ rồi bảng giá: thử tên thương mại trước, tên bệnh sau */
  function kcTim(tim) {
    var phay = function (x) { return String(x || '').split(/[,+]| - /).length }, cungBenh = function (ten, k, goc) { return has(nv(ten), k) && phay(ten) === phay(goc) };   /* "Uốn ván" không được ghép vào nhóm 6 trong 1 */
    for (var i = 0; i < tim.length; i++) {
      var k = nv(tim[i]).trim(), bk = brandKey(tim[i]); if (!k) continue;
      var r = allRules().filter(function (x) { return (x._brands || []).some(function (b) { return brandKey(b) === bk }) || cungBenh(x.ten, k, tim[i]) })[0];
      if (r) {   /* chỉ lấy tuổi của đúng các tên thương mại trong file, không lấy chung cả nhóm */
        var bks = tim.map(brandKey), pg = pdOn() && pdGroups().filter(function (x) { return 'pd:' + x.key === r.ma })[0], dg = pg ? pg.rows.filter(function (x) { return bks.indexOf(brandKey(x.d.ten_vaccine)) >= 0 }) : [];
        return mkVRule(dg.length ? pdRule(pg, dg) : r)
      }
      var g = bgIndex().g.filter(function (x) { return (x.brands || []).some(function (b) { return brandKey(b) === bk }) || cungBenh(x.name || x.norm, k, tim[i]) })[0]; if (g) return mkVbg(g)
    }
    return null
  }
  /* khách từ file chiến dịch (anh Hải 19/12): vắc xin cần nhắc, nên mời theo đúng thứ tự trong file, rồi "Gợi ý mời thêm", cuối cùng mới là vắc xin đến tuổi */
  function kcVacsFile() {
    var F = S.kc.file, out = [], co = {}, own = F.viec === 'nhac' || F.viec === 'nam';
    var them = function (m, i, loai) {
      var V = null; try { V = kcTim(m.tim) } catch (e) { V = null }
      if (V) co[V.id] = 1; var phr = phrasesOf(m.benh);
      V = Object.assign({}, V || { phr: phr, keys: m.hang.map(brandKey), groups: [], from: 'KC' }, { id: 'kf:' + loai + i + ':' + nv(m.ten).trim(), name: m.ten, kcFile: loai, kcOwn: loai === 1 && own, kcMui: m.mui || '', kcHen: kcIso(m.hen), kcHang: m.hang });
      out.push(V)
    };
    F.chinh.forEach(function (m, i) { them(m, i, 1) }); F.them.forEach(function (m, i) { them(m, i, 2) });
    var coTen = {}; out.forEach(function (v) { coTen[nv(v.name).trim().split(' ').slice(0, 3).join(' ')] = 1 });
    dueRules(kcDays(), S.kc.cus.gioi_tinh).map(mkVRule).forEach(function (v) { if (!co[v.id] && !coTen[nv(v.name).trim().split(' ').slice(0, 3).join(' ')]) out.push(v) });
    return out
  }
  function kcIso(d) { var m = String(d || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m ? m[3] + '-' + m[2] + '-' + m[1] : '' }
  function kcKit() {
    S.nc = {}; S.km = {}; S.pk = null; S.st = null; S.purpose = S.step === 'SAU' ? 'ST' : 'TV'; var V = S.vac; if (!V) return; var P = profile(V);
    if (S.step === 'SAU') { var s0 = P.st[0] || P.stGen[0]; if (s0) { S.st = pickK(s0); S.pq = null } return }
    /* chăm trước, mời sau: chỉ tin "Mời thêm" mới tự kèm nguy cơ và khuyến mãi; ngoài độ tuổi thì không kèm */
    var fit = kcFit(V); if (S.step === 'MOI' && fit !== 'NOT_YET' && fit !== 'OVER') { ncAuto(V, P).forEach(function (r) { S.nc[r.id] = 1 }); P.km.forEach(function (g) { S.km[g.nhom] = 1 }) }
  }
  function kcSync(V) {
    if (!S || !S.kc) return; var task = kcStepOf(S.kc.nhom);
    /* chọn lại đúng vaccine trong hồ sơ từ danh sách "Vaccine khác" vẫn là việc của hồ sơ, không phải mời mới */
    var o = V && !V.kcOwn ? kcVacs()[0] : null, cua = !V || V.kcOwn || !!(o && o.kcOwn && o.id === 'kc:' + V.id);
    S.step = cua ? task : 'MOI'; S.t.kc.step = task; S.pq = kcPickTpl()
  }
  /* thư viện vừa tải xong: chọn lại mẫu theo vaccine khi nhân viên chưa sửa tay */
  function kcRepick() { if (!S || !S.kc || !S.pq || S.text !== S.base) return; S.pq = kcPickTpl(); S.base = compose(); S.text = S.base }
  /* câu mở và câu cuối phải gọi tên khách */
  function kcTenTrong(s) { var t = kcTen().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return !t || new RegExp('(^|[^\\p{L}])' + t + '($|[^\\p{L}])', 'u').test(s) }
  function kcGoiTen(parts) {
    var goi = kcGoi(); if (!parts.length) return;
    var dau = parts[0].split('\n').filter(function (x) { return x.trim() })[0] || '';
    if (!kcTenTrong(dau)) {
      var re = /(chào\s+)(bố mẹ|ba mẹ|anh\/chị|anh chị|quý khách|nhà mình|anh|chị|mẹ|bố|cô|chú|bác|ông|bà|mình)(?![\p{L}])/iu;
      if (re.test(dau)) parts[0] = parts[0].replace(re, function (m, a) { return a + goi }); else parts.unshift('Em chào ' + goi + ' ạ 💙')
    }
    var cuoi = parts[parts.length - 1].split('\n').filter(function (x) { return x.trim() }).pop() || '';
    if (parts.length < 2 && !/\n/.test(parts[0])) cuoi = '';
    if (!kcTenTrong(cuoi)) {
      /* câu cuối của mẫu đã là câu mời có xưng hô ("Anh cần thì nhắn em") thì ghép tên vào đó, không thêm câu kết thứ hai */
      var xh = kcXh(), e = function (x) { return x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') }, re2 = new RegExp('(^|[^\\p{L}])(' + e(cap(xh)) + '|' + e(xh) + ')(?![\\p{L}])', 'u');
      var i = parts.length - 1, p = parts[i], k = cuoi ? p.lastIndexOf(cuoi) : -1;
      if (k >= 0 && /nhắn|gọi|liên hệ|báo em|đặt lịch/i.test(cuoi) && re2.test(cuoi)) parts[i] = p.slice(0, k) + cuoi.replace(re2, function (m, a, b) { return a + (b === cap(xh) ? cap(goi) : goi) }) + p.slice(k + cuoi.length);
      else parts.push(cap(goi) + ' cần em tư vấn thêm hay muốn đặt lịch thì nhắn em nhé ạ 💙')
    }
  }
  function openKC(o) {
    if (!o || !o.ma) return; if (host) close();
    var ten = String(o.ten || '').trim(), sach = ten.replace(/^(Bé|Chị|Anh)\s+/, ''), step = kcStepOf(o.nhom);
    var cus = { ho_ten: sach, ngay_sinh: o.ngay_sinh || null, gioi_tinh: o.gioi_tinh || (/^Chị\s/.test(ten) ? 'Nữ' : /^Anh\s/.test(ten) ? 'Nam' : '') };
    S = { t: { ma_luot: 'KC:' + o.ma, ma_khach: 'KC:' + o.ma, d_giao: new Date(), kc: { step: step } }, ci: 0,
      kc: { ma: o.ma, ten: sach, hoTen: ten, cus: cus, ph: String(o.phu_huynh || '').trim(), vaccine: String(o.vaccine || '').trim(), mui: Number(o.mui) || 0, ngay: o.ngay || '', ngayHen: o.ngay_hen || '', nhom: o.nhom || 'cu', nhomFile: o.nhom_file || '', tuFile: !!o.tu_file, file: o.file || null, loai: o.loai || 'tiem', lan: Number(o.lan) || 0, nhan: Number(o.nhan) || 0, goi: '', dobCu: o.ngay_sinh || '', onSent: o.onSent, onSaveDob: o.onSaveDob, link: { ho_ten: sach, quan_he: '', sdt: o.sdt || '', ma_nlh: '' } },
      mode: 'QT', step: step, stepAuto: true, vacPicked: false, pq: null, vac: null, purpose: 'TV', pk: null, st: null, km: {}, nc: {}, sig: true, dc: false, xh: '', fv: {}, view: 'main', pt: 'CD', pg: '', pq2: '', lim: 40, pm: true, pctx: 'tv', cf: '', cm: true, nq: '', vq: '', img: {}, iq: '', it: '', text: '', base: '', sending: false, snap: null, dirty: false };
    S.pq = kcPickTpl(); if (window.VXKT) { var kt = 'ktr' in o ? o.ktr : ktrK(o); if (kt && kt.viec === 'nhac' && !o.file && kcHangNam(null)) kt.viec = 'nam'; VXKT.dangKy(S, kt) }
    lkLock(true); host = document.createElement('div'); host.className = 'modal mm first'; host.onclick = function (e) { if (e.target === host) close() }; document.body.appendChild(host);
    document.addEventListener('keydown', onKey); setTimeout(function () { if (host) host.classList.remove('first') }, 450);
    loadFiles(); loadLib(); autoVac(); regen(); if (o.ktrMo && S.ktr) setMode('KTR')
  }

  /* ---------- ô ngày sinh, xưng hô, tên gọi ở đầu màn soạn tin ---------- */
  function hopNgaySinh(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= '1900-01-01' && v <= todayIso() }
  function nguoiBox() {
    if (!S.kc && !S.coc && custDays(cust()) != null) return '';
    var c = cust(), has_ = custDays(c) != null, kc = S.kc, coc = S.coc, ext = kc || coc;
    var doi = ext && (c.ngay_sinh || '') !== (ext.dobCu || ''), luu = ext && ext.onSaveDob;
    var h = '<section id="kcbox"><div class="mh">' + (kc ? 'Người nhận và tuổi người tiêm' : 'Tuổi người tiêm') + '</div><div class="ls">';
    h += '<div class="li"><span class="ico">' + ic('user') + '</span><span class="lt"><b>Ngày sinh</b><small id="kcage"' + (has_ ? '' : ' style="color:var(--warn)"') + '>' + (has_ ? esc(tuoiTxt(c)) : 'Chưa có, nhập để gợi ý đúng tuổi') + '</small></span><input type="date" class="fvi" id="kcns" style="width:auto;margin:0;flex:none;max-width:170px" min="1900-01-01" max="' + todayIso() + '" value="' + esc(c.ngay_sinh || '') + '" aria-label="Ngày sinh người tiêm"></div>';
    if (doi && has_) h += '<div class="li"><span class="lt"><small>' + (luu ? 'Ngày sinh mới đang dùng cho tin này.' : 'Chỉ dùng cho tin này.') + '</small></span>' + (luu ? '<button class="abt p" id="kcluu" style="min-height:44px;flex:none;padding:0 14px"><b>Lưu vào hồ sơ</b></button>' : '') + '</div>';
    if (kc) {
      var xh = kcXh(), ly = S.xh ? 'anh/chị đã chọn' : kcMua() ? 'tên trong file là người mua' : kc.ph ? 'có người giám hộ: ' + kc.ph : kcGiamHo() ? 'dưới 18 tuổi' : kc.cus.gioi_tinh ? 'theo giới tính trong hồ sơ' : 'hồ sơ chưa có giới tính, chọn lại nếu cần';
      h += '<div class="li" style="display:block"><b>Xưng hô</b><small style="display:block">Đang gọi: <b id="kcgoi">' + esc(kcGoi()) + '</b> (' + esc(ly) + ')</small><div class="mchips" style="margin-top:6px">' + KXH.filter(function (x) { return !kcMua() || ['bố mẹ', 'mẹ', 'bố'].indexOf(x[0]) < 0 }).map(function (x) { return '<button class="' + (S.xh === x[0] ? 'on' : '') + '" data-kxh="' + esc(x[0]) + '">' + esc(x[0] === '' ? 'Tự động' : x[1]) + '</button>' }).join('') + '</div></div>';
      var tens = kcTenChon(); if (tens.length > 1) h += '<div class="li" style="display:block"><b>Tên gọi</b><div class="mchips" style="margin-top:6px">' + tens.map(function (t) { return '<button class="' + (kcTen() === t ? 'on' : '') + '" data-kten="' + esc(t) + '">' + esc(t) + '</button>' }).join('') + '</div></div>';
    }
    h += '</div>';
    if (kc && S.vac && !S.vac.kcOwn) {
      var fit = kcFit(S.vac);
      if (fit === 'NOT_YET' || fit === 'OVER') h += '<div class="mwarn" style="margin-top:8px"><b>' + esc(S.vac.name) + ' theo phác đồ tiêm ' + esc(ageOf(S.vac)) + '.</b> Khách ' + esc(tuoiTxt(c)) + ': ' + (fit === 'NOT_YET' ? 'chưa đến tuổi' : 'đã qua độ tuổi') + '. Tin bên trên không mời đặt lịch.</div>';
      else if (fit === 'UNKNOWN') h += '<div class="mnote"><span>' + (has_ ? 'Kho chưa có độ tuổi của vaccine này nên app không kiểm được tuổi.' : 'Chưa có ngày sinh nên chưa kiểm được vaccine này có hợp tuổi không.') + '</span></div>';
    }
    return h + '</section>'
  }
  function nhanNgaySinh(v) {
    if (!S || !hopNgaySinh(v)) return; var c = cust(); if ((c.ngay_sinh || '') === v) return;
    c.ngay_sinh = v; PC = {}; guard(); if (window.VXKT) VXKT.tuoi(S, v);
    if (S.kc) { if (S.vac) { S.pq = kcPickTpl(); kcKit() } else { S.vacAuto = false; autoVac(); S.pq = kcPickTpl() } }
    S.base = compose(); S.text = S.base; draw(true)
  }
  function bindNguoi() {
    var i = host.querySelector('#kcns'), hen = null;
    if (i) { var ap = function () { clearTimeout(hen); nhanNgaySinh(i.value) }; i.oninput = i.onchange = function () { clearTimeout(hen); hen = setTimeout(ap, 900) }; i.onblur = ap; i.onkeydown = function (e) { if (e.key === 'Enter') ap() } }
    var b = host.querySelector('#kcluu'); if (b) b.onclick = function () {
      var ext = S.kc || S.coc, v = cust().ngay_sinh; b.disabled = true;
      ext.onSaveDob(v).then(function () { ext.dobCu = v; toast('Đã lưu ngày sinh vào hồ sơ.'); if (S && host) draw(true) }, function (e) { b.disabled = false; toast((e && e.message) || 'Chưa lưu được ngày sinh. Tin vẫn dùng ngày vừa nhập.', 0, 1) })
    };
    [].slice.call(host.querySelectorAll('[data-kxh]')).forEach(function (x) { x.onclick = function () { if (!guard()) return; S.xh = x.dataset.kxh; regen() } });
    [].slice.call(host.querySelectorAll('[data-kten]')).forEach(function (x) { x.onclick = function () { if (!guard()) return; S.kc.goi = x.dataset.kten; regen() } })
  }

  /* Hải 25/11: mở màn soạn tin là có sẵn vaccine đầu tiên bé đã đến tuổi (một chạm để đổi hoặc bỏ). Chỉ bật nguy cơ đầu tiên, KHÔNG tự bật khuyến mãi để tin không quá dài. */
  function autoVac() {
    if (!S || S.vacAuto || S.vac || S.mode !== 'QT' || !LIB.rows || S.text !== S.base) return; S.vacAuto = true; if (gyBat()) { gyKit(); S.base = compose(); S.text = S.base; return }
    var due = dueVacs(), dd = custDays(cust()); if (dd != null && dd > 60) { var nl = due.filter(function (v) { return nv(v.name).trim() !== 'lao' }); if (nl.length) due = nl }   /* Lao tiêm lúc sơ sinh: bé trên 2 tháng thì không tự chọn */
    if (S.kc && S.kc.file) { var f1 = due.filter(function (v) { return v.kcFile === 1 }), hop = f1.filter(function (v) { var x = kcFit(v); return x !== 'NOT_YET' && x !== 'OVER' }); due = hop.length ? hop : f1 }
    if (!due.length || (S.kc && !S.kc.file && !due[0].kcOwn)) return; var V = reg(due[0]); S.vac = V; S.purpose = 'TV'; if (S.coc) { cocSync(V); cocKit() } else if (S.kc) { kcSync(V); kcKit() } else { applyKit(); S.km = {}; var k = Object.keys(S.nc); S.nc = {}; if (k[0]) S.nc[k[0]] = 1 }
    S.base = compose(); S.text = S.base
  }
  function close() { document.removeEventListener('keydown', onKey); if (host) { host.remove(); lkLock(false) } host = null; S = null; if (window.__afterMsg) { var f = window.__afterMsg; window.__afterMsg = null; setTimeout(f, 250) } }
  function link() { if (S.coc) return S.coc.link; if (S.kc) return S.kc.link; return (D.links[S.t.ma_khach] || [])[S.ci] || {} }
  function cust() { if (S && S.coc) return S.coc.cus; if (S && S.kc) return S.kc.cus; if (S && S.cusTam) return S.cusTam; return D.cus[S && S.t ? S.t.ma_khach : ''] || {} }
  /* S.mode 'KTR' = mẫu khai trương Thanh Trì (khai-truong.js, dùng tới hết 15/01/2027) */
  function cxS() { var o = cxS0(); if (S.mode === 'KTR') for (var k in VXKT.noi) o[k] = VXKT.noi[k]; return o }
  function cxS0() { var e = {}; if (S.kc) { e = kcVars(); for (var k9 in S.fv) e[k9] = S.fv[k9]; return ctx(cust(), link(), S.xh, e) } if (S.coc) for (var k0 in S.coc.vars) e[k0] = S.coc.vars[k0]; if (S.coc) { var cn = S.vac ? (S.vac.cocName || shortName(S.vac.name)) : S.coc.vars.VACCINE_COC; if (cn) { e.VACCINE_COC = cn; e.TEN_VACCINE = cn } } for (var k in S.fv) e[k] = S.fv[k]; if (S.vac && !S.coc) e.TEN_VACCINE = S.vac.name; if (gyBat()) { var gv = gyVars(); for (var kg in gv) if (e[kg] == null) e[kg] = gv[kg]; if (S.vac && S.pq && S.pq.gy) e.TEN_VACCINE = gyTen(S.vac.name) } return ctx(cust(), link(), S.xh, e) }
  function sigText(cx) { if (S && (S.coc || S.kc || S.mode === 'KTR')) return '📞 Em ' + given(ME.ho_ten) + (cx.SDT_NV ? ': ' + cx.SDT_NV : '') + (cx.DIA_CHI ? '\n📍 ' + cx.DIA_CHI : ''); return 'Người chăm sóc: ' + strip(ME.ho_ten) + ' · ' + cx.TEN_CO_SO + (cx.SDT_NV ? '\nSĐT/Zalo: ' + cx.SDT_NV : '') }
  function sigNeeded(txt) { var d = String(ME.sdt || ''); return !(d && txt.replace(/\D/g, '').indexOf(d) >= 0) }
  /* 29/12 (anh Hải): câu nhắc mang căn cước công dân bản gốc chỉ đi với tin đang hẹn khách qua tiêm: chốt ngày, nhắc lịch, nhắc mũi đến hạn, khách cọc hẹn ngày, khách hỏi đường.
   * Tin hỏi thăm, gửi thông tin, ưu đãi, xin ngày sinh, gọi chưa gặp, sau tiêm thì không chen vào, khách chưa nhận lời mà dặn giấy tờ nghe vô duyên.
   * Câu đứng cuối tin, ngay trên chữ ký, đổi theo khách và lần nhắn. Nhân viên lỡ xoá thì lúc xem đầy đủ, gửi hoặc sao chép app thêm lại. {A} = "đưa bé " khi người tiêm là trẻ. */
  var CCN = 'căn cước công dân bản gốc', CCM = ['Hôm {A}đi tiêm, mình cầm theo ' + CCN + ' để bên em làm hồ sơ cho nhanh nhé ạ.', 'Hôm {A}đi, mình mang giúp em ' + CCN + ' nhé, có sẵn thì làm hồ sơ nhanh lắm ạ.', 'Hôm {A}đi tiêm, mình cầm sẵn ' + CCN + ' cho khỏi phải quay về lấy nhé ạ.'];
  var CCH = /^\s*(GY-(CHOT|NHAC-HEN)|COC[-_ ]?L[12]|KC[-_ ]?(MUI|TRE|NAM|MUA|HET))(?![A-Za-z0-9])/i, CCT = /(nhắc|hẹn|chốt|đặt) lịch|địa chỉ/i;   /* theo mã mẫu của app; mẫu trong kho thì theo tên mẫu, hoặc tin có nói lịch hẹn */
  var CCK = /^\s*(-{5,}|📞|📍|☎|người chăm sóc:|sđt|địa chỉ|hotline|bản đồ|giờ mở cửa|trung tâm tiêm chủng long châu)/i, CCD = /^[-\s]*(dạ,?\s*)?((bên\s+)?em\s+|trung tâm\s+)?(xin\s+)?(trân trọng\s+|kính\s+)*(chúc|cảm ơn|cám ơn|chào)\s/i;
  function ccCo(t) { return /(căn cước|cccd)[^.!?\n]{0,40}gốc|gốc[^.!?\n]{0,40}(căn cước|cccd)/i.test(String(t || '').normalize('NFC')) }
  function ccMau(ai, n) { return CCM[n % CCM.length].replace('{A}', ai ? 'đưa ' + ai + ' ' : '') }
  function ccCan() { return S.cc == null ? ccTu() : !!S.cc }
  function ccTu() { if (S.mode === 'KTR') return VXKT.hen(S); if (S.compact && canCompact()) return false; var p = S.mode === 'QT' && S.pq || S.pk || S.st; return !!p && (CCH.test(p.ma) || !p.gy && !p.fb && (CCT.test(p.ten) || /lịch hẹn/i.test(p.text))) }
  function ccAi() {
    var kt = S.mode === 'KTR', d = custDays(cust()), nho = d != null && d <= 3652, m = kt ? null : S.st || S.pk; if (kt && (S.coc || !/^[TK]$/.test(S.ktr.nhom) || !VXKT.rieng(S))) return VXKT.be(S) ? 'bé' : '';
    if (m && !m.gy && !m.fb && (/bầu|mang thai|cô\/chú|trưởng thành/i.test(m.text) || !/(^|[^\p{L}])(bé|con)(?![\p{L}])/iu.test(m.text))) return '';   /* mẫu trong kho viết cho người lớn */
    if (S.coc || (S.kc && kcMua())) return nho ? 'bé' : ''; var b = S.kc ? kcCon() && (kcTen() || kt) && (d == null || d < 5114) ? kcTen() ? 'bạn ' + kcTen() : 'bé' : '' : d == null || nho ? 'bé' : d < 5114 ? 'bạn ' + given(cust().ho_ten) : ''; return kt ? VXKT.dep(b) : b
  }
  function ccCau() { var n = 0, s = String(S.t.ma_khach || ''), i; for (i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) >>> 0; return ccMau(ccAi(), n % 6 + msgCount() + (S.kc && S.kc.lan || 0)) }
  /* thêm vào tin đã soạn: trên khối chữ ký, địa chỉ và lời chúc, lời cảm ơn cuối tin */
  function ccThem(t, cau) {
    t = String(t || '').trim(); if (!t || ccCo(t)) return t; var c = dkCat(t); return [c[0], cau, c[1]].filter(Boolean).join('\n\n')
  }
  function dkCat(t) {
    var L = t.split('\n'), i = L.length, j; while (i && (!L[i - 1].trim() || CCK.test(L[i - 1]))) i--; j = i; while (j && (!L[j - 1].trim() || CCD.test(L[j - 1]))) j--; if (j) i = j;
    return [L.slice(0, i).join('\n').trim(), L.slice(i).join('\n').trim()]
  }
  /* 29/12 (anh Hải): hàng nút Đính kèm có ở mọi loại tin, mọi nguồn khách. Chưa bấm thì theo mẫu như trước; đã bấm thì theo ý nhân viên cho tới khi đóng màn soạn.
   * Câu thanh toán đứng trước lời mời cuối tin, câu căn cước đứng sau. Tắt thì bỏ đúng câu đó, kể cả câu viết sẵn trong mẫu; phần nhân viên sửa tay vẫn giữ. */
  var DKM = [['cc', 'Mang căn cước'], ['tto', 'Thanh toán']];
  function ttCo(t) { return /(cà thẻ|trả góp)[^.!?\n]{0,60}từng phần/i.test(String(t || '').normalize('NFC')) }
  function ttThem(t) {
    t = String(t || '').trim(); if (!t || ttCo(t)) return t; var c = dkCat(t), P = c[0].split(/\n\s*\n/), n = P.length - (ccCo(P[P.length - 1]) ? 1 : 0); if (n > 2 || n === 2 && P[0].length > 130) n--;
    P.splice(n, 0, TTOAN + ' ạ.'); return [P.join('\n\n').trim(), c[1]].filter(Boolean).join('\n\n')
  }
  function dkBo(t, co) { return String(t || '').split('\n').map(function (L) { return co(L) ? (L.match(/.+?(?:[.!?]+(?=\s|$)|$)\s*/g) || []).filter(function (x) { return !co(x) }).join('').trim() || null : L }).filter(function (L) { return L != null }).join('\n').replace(/\n{3,}/g, '\n\n').trim() }
  function dkGan(t) { t = S.tto == null ? t : S.tto ? ttThem(t) : dkBo(t, ttCo); return ccCan() ? ccThem(t, ccCau()) : S.cc === 0 ? dkBo(t, ccCo) : t }
  function dkBat(k) { return k === 'cc' ? ccCan() || ccCo(S.text) : ttCo(S.text) }
  function dkDoi(k) { var t = S.text, sua = t !== S.base; S[k] = dkBat(k) ? 0 : 1; S.base = compose(); S.text = sua ? dkGan(t) : S.base; draw(true) }
  function dkHang() { return '<div class="dkh"><div class="mh">Đính kèm</div><div class="mchips">' + DKM.map(function (x) { var b = dkBat(x[0]); return '<button type="button" data-dk="' + x[0] + '" aria-pressed="' + b + '"' + (b ? ' class="on"' : '') + '>' + x[1] + '</button>' }).join('') + '</div></div>' }
  function ccGiu() { if (!ccCan()) return false; var t = ccThem(S.text, ccCau()), x = t !== S.text.trim(); if (x) S.text = t; return x }
  function compose() { var t = compose0(); if (S && (S.coc || S.kc)) t = cocClean(t); return dkGan(t) }
  /* lỗi chữ có sẵn trong kho: "màng nào", tên riêng của người soạn mẫu. 29/12: mẫu hỏi mũi đã tiêm đổi sang tra lịch sử tiêm chủng quốc gia, mẫu quyền lợi gói thêm hình thức thanh toán */
  function suaMau(t) { return String(t || '').replace(/màng nào/g, 'màng não').replace(/em là Thảo(?=\s)/g, 'em là {{TEN_NV}}').replace(/nhắn em lịch sử tiêm gần nhất, em hỗ trợ mình kiểm tra và set/g, 'gửi giúp em thông tin của bé, em tra cứu lịch sử tiêm chủng quốc gia rồi set').replace(/\n(Ưu tiên khám nhanh với Bác Sĩ)/, '\n' + TTOAN + '\n$1') }
  /* mẫu Word cũ dùng ngoặc vuông: [NGÀY SINH], [NGÀY 6 TUẦN] tự điền từ ngày sinh; loại khác thì báo là chỗ trống */
  function dienVuong(t) { var b = cust().ngay_sinh; if (!b) return t; var p = b.split('-'), d6 = new Date(+p[0], +p[1] - 1, +p[2] + 42); return t.replace(/\[NGÀY SINH\]/g, dmy(b)).replace(/\[NGÀY 6 TUẦN\]/g, pad(d6.getDate()) + '/' + pad(d6.getMonth() + 1) + '/' + d6.getFullYear()) }
  function dien(t, cx) { return dienVuong(fill(S && S.kc ? kcPrep(nl(t)) : nl(t), cx)) }
  /* tin cọc gửi thẳng cho khách: bỏ dòng còn biến thông tin trung tâm chưa có dữ liệu (ASM chưa nạp), và gộp tên trung tâm bị lặp liền nhau */
  function cocClean(t) {
    var L = String(t).split('\n').filter(function (x) { return !/\{\{(DIA_CHI|HOTLINE|LINK_GOOGLE_MAPS|GIO_MO_CUA|DIEM_NHAN_DIEN|THONG_TIN_TRUNG_TAM)\}\}/.test(x) });
    t = L.join('\n').replace(/(Trung tâm tiêm chủng Long Châu)(\s+Trung tâm tiêm chủng Long Châu)+/gi, '$1').replace(/\n{3,}/g, '\n\n').trim();
    var m = /\n📍 (.+)$/.exec(t); if (m && t.slice(0, m.index).indexOf(m[1]) >= 0) t = t.slice(0, m.index).trim();
    return t
  }
  function tachMoi(t) { var i = Math.max(t.lastIndexOf('. '), t.lastIndexOf('! '), t.lastIndexOf('? '), t.lastIndexOf('\n')); if (i < 0) return null; var dau = t.slice(0, i + 1).trim(), cuoi = t.slice(i + 1).trim(); return dau.length > 40 && /nhắn|gửi|liên hệ|báo em|cho em|đặt lịch|hỗ trợ|tư vấn/i.test(cuoi) && /(ạ|nhé|\?)[.!?\s]*$/i.test(cuoi) ? [dau, cuoi] : null }
  function compose0() {
    var cx = cxS(), parts = [], f = function (t) { return dien(t, cx) }; if (S.mode === 'KTR') return VXKT.tin(S, cx, S.sig ? sigText(cx) : '');
    if (S.compact && canCompact()) {
      compactParts(S.vac).forEach(function (x) { parts.push(f(x)) });
      if (S.dc && parts.join('\n').indexOf(cx.DIA_CHI) < 0) parts.push('Địa chỉ: ' + cx.DIA_CHI + (cx.HOTLINE ? '. Hotline: ' + cx.HOTLINE : '') + '.' + (cx.LINK_GOOGLE_MAPS ? '\nBản đồ: ' + cx.LINK_GOOGLE_MAPS : '') + (cx.THONG_TIN_TRUNG_TAM ? '\n' + cx.THONG_TIN_TRUNG_TAM : ''));
      var t2 = parts.join('\n\n'); if (S.sig && sigNeeded(t2)) t2 = t2 + '\n\n' + sigText(cx); return t2
    }
    if (S.mode === 'QT' && S.pq) parts.push(f(S.pq.text));
    if (S.pk) parts.push(f(S.pk.text));
    if (S.st) parts.push(f(S.st.text));
    var nBase = parts.length;
    ncList().forEach(function (r) { if (S.nc[r.id]) parts.push(ncText(r.d)) });
    /* mẫu có sẵn dòng tiêu đề của chương trình (ví dụ "Combo bảo vệ hô hấp: Giảm 5%") thì chỉ nối các dòng giá ngay dưới tiêu đề đó, không lặp tiêu đề */
    var kmB = [], quaB = [];
    ctkmGroups().forEach(function (g) {
      if (!S.km[g.nhom]) return; g = kmTheoVac(g); var tn = fk(g.title), host = -1; if (tn.length >= 8) for (var i = 0; i < nBase; i++) if (fk(parts[i]).indexOf(tn) >= 0) { host = i; break }
      if (host >= 0) parts[host] = parts[host] + '\n' + ctkmLines(g); else if (g.chung) quaB.push(ctkmText(g)); else kmB.push(g.title + '\n' + ctkmLines(g))
    });
    if (kmB.length) parts.push('Đợt này bên em đang có ưu đãi, nhà mình tham khảo ạ:\n' + kmB.join('\n\n'));
    quaB.forEach(function (x) { parts.push(x) });
    var pt = S.mode === 'QT' ? S.pq : S.kc || (S.pk && S.pk.gy) ? S.pk || S.st : null; if ((S.coc || S.kc || (pt && pt.gy)) && pt && pt.tail) parts.push(f(pt.tail));
    else if (nBase && parts.length > nBase) { var moi = tachMoi(parts[nBase - 1]); if (moi) { parts[nBase - 1] = moi[0]; parts.push(moi[1]) } }
    if (S.kc) kcGoiTen(parts);
    if (S.dc && parts.join('\n').indexOf(cx.DIA_CHI) < 0) parts.push('Địa chỉ: ' + cx.DIA_CHI + (cx.GIO_MO_CUA ? '. Giờ mở cửa: ' + cx.GIO_MO_CUA : '') + (cx.HOTLINE ? '. Hotline: ' + cx.HOTLINE : '') + '.' + (cx.LINK_GOOGLE_MAPS ? '\nBản đồ: ' + cx.LINK_GOOGLE_MAPS : '') + (cx.THONG_TIN_TRUNG_TAM ? '\n' + cx.THONG_TIN_TRUNG_TAM : ''));
    var txt = parts.join('\n\n'); if (S.sig && sigNeeded(txt)) txt = (txt ? txt + '\n\n' : '') + sigText(cx); return txt
  }

  /* ---- Tin gọn: tự tóm tắt Đường lây - Lợi ích - Nguy cơ từ kho NGUY_CO và PHAC_DO đã duyệt (không thêm kiến thức mới) ---- */
  function clip(t, n) {
    t = oneLine(t).replace(/[.;,\s]+$/, ''); if (t.length <= n) return t;
    var cl = t.match(/[^;,]+[;,]?\s*/g) || [t], acc = '';
    for (var i = 0; i < cl.length; i++) { if (acc && (acc + cl[i]).length > n) break; acc += cl[i] }
    if (acc.length > n * 1.4) { acc = acc.slice(0, Math.floor(n * 1.3)); acc = acc.slice(0, acc.lastIndexOf(' ')) }
    return acc.replace(/[.;,\s]+$/, '')
  }
  function lowF(t) { t = oneLine(t); return t ? t.charAt(0).toLowerCase() + t.slice(1) : t }
  function briefLines(V) {
    var g = V.rule ? pdGroups().filter(function (x) { return V.rule.ma === 'pd:' + x.key })[0] : null, d0 = g && g.rows[0] ? g.rows[0].d : null, P = profile(V), nc = P.nc[0] ? P.nc[0].d : null, L = [];
    if (nc && nc.lay_qua) L.push('- Đường lây: ' + clip(nc.lay_qua, 85));
    var pb = d0 && d0.phong_benh ? clip(d0.phong_benh, 85) : (nc ? clip(nc.benh, 70) : '');
    if (pb) { var mui = d0 && /^\d+$/.test(String(d0.so_mui).trim()) ? ', phác đồ ' + String(d0.so_mui).trim() + ' mũi' : ''; L.push('- Lợi ích: phòng ' + pb + mui) }
    if (nc && nc.nguy_co) L.push('- Nguy cơ nếu không tiêm: ' + lowF(clip(nc.nguy_co, 95)));
    return L
  }
  function compactParts(V) {
    var parts = ['Em chào {{XUNG_HO}} {{TEN_NGUOI_LH}} ạ, em là {{TEN_NV}} bên Tiêm chủng Long Châu. Thông tin nhanh về vaccine {{TEN_VACCINE}} cho bé {{TEN_BE}}:'], L = briefLines(V);
    if (L.length) parts.push(L.join('\n'));
    var km = profile(V).km[0]; if (km) { var tt = oneLine(km.title), m2 = tt.slice(1).indexOf(tt.slice(0, 6)); if (m2 > 10) tt = tt.slice(0, m2 + 1).trim() + ' (và các gói khác)'; if (tt.length <= 80) parts.push('Ưu đãi: ' + tt) }
    parts.push('{{XUNG_HO_HOA}} cần em tư vấn thêm thì nhắn lại em nhé ạ.'); return parts
  }
  function canCompact() { return !!(S && !S.coc && !S.kc && S.mode === 'KHO' && S.vac && S.purpose !== 'ST') }
  function toggleCompact() { if (!guard()) return; S.compact = !S.compact; regen() }
  function openFull() {
    if (!host || !S || host.querySelector('.mfull')) return; if (ccGiu()) draw(true); var len = S.text.length, segs = Math.ceil(len / 67), d = document.createElement('div'); d.className = 'mfull';
    d.innerHTML = '<div class="mfs"><div class="mfh"><b>Tin hoàn chỉnh sẽ gửi</b><button class="mclose" id="fx" aria-label="Đóng">' + ic('x') + '</button></div><div class="mfm">' + len + ' ký tự · SMS ≈ ' + segs + ' tin · Zalo gửi trọn một tin' + (segs > 3 && canCompact() && !S.compact ? ' <span class="mfw">Tin dài, nên tóm gọn nếu gửi SMS</span>' : '') + '</div><div class="mfb">' + esc(S.text || 'Chưa có nội dung.').replace(/\n/g, '<br>') + '</div><div class="mff">' + (canCompact() ? '<button class="abt s" id="fcp2">' + (S.compact ? 'Về tin đầy đủ' : 'Tóm gọn tin') + '</button>' : '') + '<button class="abt p" id="fok">Xong</button></div></div>';
    host.appendChild(d); var shut = function () { d.remove() }; d.querySelector('#fx').onclick = shut; d.querySelector('#fok').onclick = shut; d.onclick = function (e) { if (e.target === d) shut() };
    var c2 = d.querySelector('#fcp2'); if (c2) c2.onclick = function () { toggleCompact(); if (host && S) openFull() }
  }
  function regen() { S.base = compose(); S.text = S.base; draw() }
  /* chọn tự động theo vaccine + mục đích: tư vấn, nguy cơ, CTKM (hoặc sau tiêm) của ĐÚNG vaccine đó */
  function applyKit() {
    S.km = {}; S.nc = {}; S.pk = null; S.st = null; if (S.coc && S.mode !== 'KHO') { cocKit(); return } if (S.kc && S.mode !== 'KHO') { kcKit(); return } var V = S.vac; if (!V) return; var P = profile(V);
    if (S.purpose === 'ST') { var s = P.st[0] || P.stGen[0]; if (s) S.st = pickK(s); else if (S.kc) { var ks = pickQT(kcTplForStep('SAU')[0]); if (ks) { ks.src = 'KHO'; ks.tag = 'Mẫu của app · kho chưa có mẫu riêng'; S.st = ks } } return }
    var t0 = tvDau(P); if (S.mode === 'KHO' && t0) S.pk = pickK(t0); else if (S.mode === 'KHO' && gyBat()) S.pk = gyPk();
    ncAuto(V, P).forEach(function (r) { S.nc[r.id] = 1 }); P.km.forEach(function (g) { S.km[g.nhom] = 1 })
    if (S.kc && !S.pk && !S.st) { var k0 = kcPickTpl(); if (k0) { k0.src = 'KHO'; k0.tag = 'Mẫu của app · kho chưa có mẫu riêng'; S.pk = k0 } }
  }
  function setVaccine(V) { if (!guard()) return; S.vac = V; S.gyChon = !!V; if (S.coc) { S.vacPicked = !!V; cocSync(V) } if (S.kc) { S.vacPicked = !!V; kcSync(V) } if (!V) S.compact = false; S.purpose = S.kc && S.step === 'SAU' ? 'ST' : 'TV'; S.view = 'main'; applyKit(); regen() }
  function setMode(m) {
    if (m === S.mode) return; if (!guard()) return; var ktr = S.mode === 'KTR'; S.mode = m; if (ktr) VXKT.roi(S);
    if (m === 'KTR') { } else if (m === 'KHO') { loadLib(); if (S.coc || S.kc) { S.purpose = S.kc && S.step === 'SAU' ? 'ST' : 'TV'; applyKit() } if (S.vac && S.purpose === 'TV' && !S.pk) { var P = profile(S.vac), t1 = tvDau(P); S.pk = t1 ? pickK(t1) : gyBat() ? gyPk() : null; if (S.pk && S.pk.gy) ncAuto(S.vac, P).forEach(function (r) { S.nc[r.id] = 1 }) } } else { S.pk = null; if (!S.pq) S.pq = S.kc ? kcPickTpl() : pickQT(tplForStep(S.step)[0]); if (S.coc) cocKit(); if (S.kc) kcKit(); if (ktr && !S.vacAuto) { S.base = compose(); S.text = S.base; autoVac() } }
    regen()
  }
  function lenInfo(n) { return { txt: n + ' ký tự' + (n > LONG ? ' · SMS ≈ ' + Math.ceil(n / 67) + ' tin' : ''), cls: n > MAXLEN ? 'over' : n > LONG ? 'longw' : '' } }
  function msgCount() { if (S.coc) return S.coc.nhan; if (S.kc) return S.kc.nhan; var m = 0; D.tt.forEach(function (x) { if (x.ma_luot === S.t.ma_luot && isMsg(x)) m++ }); return m }
  function openPH() { var tx0 = String(S.text || ''), m = tx0.match(/\{\{[^{}\n]{1,40}\}\}/g) || [], o = []; (tx0.match(/\[[A-ZÀ-Ỹ][A-ZÀ-Ỹ0-9 _\/]{2,40}\]/g) || []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x) }); m.forEach(function (x) { var n = x.slice(2, -2); if (o.indexOf(n) < 0) o.push(n) }); return o }
  function draw(keep) {
    if (!host || !S) return; var b = host.querySelector('.mbody'), top = keep && b ? b.scrollTop : 0, v = S.view;
    if (v === 'pick') drawPick(); else if (v === 'ctkm') drawCtkm(); else if (v === 'nc') drawNc(); else if (v === 'vac') drawVac(); else if (v === 'img') drawImgs(); else drawMain();
    if (top) { var nb = host.querySelector('.mbody'); if (nb) nb.scrollTop = top }
  }
  function hdrBack(title, sub) { return '<div class="mhd"><div class="mtop"><button class="mclose" id="pb" aria-label="Quay lại">' + ic('back') + '</button><div class="mtt"><div class="t1">' + esc(title) + '</div>' + (sub ? '<div class="t2">' + esc(sub) + '</div>' : '') + '</div><button class="mclose" id="mx" aria-label="Đóng">' + ic('x') + '</button></div></div>' }
  function skeleton() { var h = '<div class="mlist">'; for (var i = 0; i < 3; i++) h += '<div class="mrow sk"><div><i></i><i></i></div></div>'; return h + '</div>' }
  function tcard(p, btn) {
    var cx = cxS();
    return '<div class="tcard"><div class="tctop"><div class="tt">' + esc(p.ten) + '</div>' + (btn ? '<button class="mlink" id="chg">' + btn + '</button>' : '') + '</div><div class="mtags">' + (p.tag ? '<span class="mp">' + esc(p.tag) + '</span>' : '') + (p.role ? '<span class="mp ro">' + esc(p.role) + '</span>' : '') + (p.fit === 'FIT' ? '<span class="mp gr">Hợp tuổi bé</span>' : '') + '</div><div class="pv">' + esc(dien(p.text, cx).replace(/\s+/g, ' ').slice(0, 240)) + '</div></div>'
  }
  function qtBlock() {
    var STEPS = S.coc ? CSTEPS : S.kc ? KSTEPS : STEPS0, STEP_SUB = S.coc ? CSUB : S.kc ? KSUB : STEP_SUB0, STEP_DOT = S.coc ? CDOT : S.kc ? KDOT : STEP_DOT0;
    var now = stepNow(S.t), L = tplForStep(S.step), sel = S.pq && S.pq.ma, alts = L.filter(function (x) { return x.ma !== sel }), cx = cxS();
    var h = '<section><div class="mh">' + (S.coc ? 'Loại tin · mẫu' : S.kc ? 'Việc cần làm với khách' : 'Mốc chăm sóc') + '</div><div class="stp">' + STEPS.map(function (s) { var k = s[0]; return '<button class="' + (S.step === k ? 'on' : '') + '" data-s="' + k + '" aria-pressed="' + (S.step === k) + '"><i>' + (k === 'TRE' ? ic('clock') : STEP_DOT[k]) + (k === now ? '<u class="sg" title="Gợi ý"></u>' : '') + '</i><span>' + STEP_SUB[k] + '</span></button>' }).join('') + '</div><div class="mnote"><u class="sg2"></u><span>' + (S.kc ? 'Chấm xanh là việc gợi ý theo hồ sơ. Mỗi lần xử lý app đổi sang mẫu khác.' : S.coc ? 'Chọn loại tin: KH mới, Lên lại 1-3 (theo app Chăm sóc cọc) hoặc Sau tiêm. Mẫu lấy từ kho đã nạp; đổi vaccine thì tên vaccine, nguy cơ, khuyến mãi đổi theo.' : 'Gợi ý theo số ngày kể từ khi giao. Chọn tay "Trễ lịch" khi khách đã lỡ mũi.') + '</span></div></section>';
    var emp = (S.coc && S.step === 'ST') || (S.kc && S.step === 'SAU') ? (S.st ? tcard(S.st, null) : '<div class="mwarn">' + (S.vac ? '<b>Kho Sau tiêm chưa có mẫu riêng cho ' + esc(S.vac.cocName || S.vac.name) + '.</b>' : '<b>Chọn vaccine ở mục bên dưới</b> để lấy tin chăm sóc sau tiêm đúng vaccine từ kho.') + '</div>') : '<div class="mwarn"><b>Chưa có mẫu cho mốc này.</b> Chuyển sang "Theo vaccine" hoặc tự viết bên dưới.</div>';
    h += '<section><div class="mh">' + (S.coc ? 'Mẫu tin cọc' : S.kc ? 'Mẫu tin khách cũ' : 'Mẫu quy trình') + '</div>' + (S.pq ? tcard(S.pq, null) : emp) + (S.coc && S.pq && S.pq.fb ? '<div class="mwarn" style="margin-top:8px"><b>Kho chưa có mẫu cọc cho loại tin này,</b> đang dùng mẫu tạm của app. <button class="mlink" id="nbl">Chép câu lệnh nhờ NotebookLM</button></div>' : '');
    if (alts.length) h += '<div class="mh mh2">Mẫu khác cùng mốc</div><div class="mlist">' + alts.slice(0, 3).map(function (a) { return '<button class="mrow" data-t="' + esc(a.ma) + '"><div><b>' + esc(a.tieu_de) + '</b><span>' + esc(dien(a.noi_dung, cx).replace(/\s+/g, ' ').slice(0, 100)) + '</span></div>' + ic('chev') + '</button>' }).join('') + '</div>';
    return h + '</section>' + vacChips()
  }
  /* QT: dải chọn vaccine gọn (tùy chọn) */
  function vacChips() {
    if (LIB.loading && !LIB.rows) return ''; var due = dueVacs(); if (S.vac && !due.some(function (v) { return v.id === S.vac.id })) due = due.concat([S.vac]);
    return '<section><div class="mh">' + (S.kc ? 'Vaccine trong tin · đổi là tin đổi theo' : 'Gắn vaccine · tự điền nguy cơ, khuyến mãi (tùy chọn)') + '</div><div class="mchips vch">' + due.map(function (v) { reg(v); return '<button class="' + (S.vac && S.vac.id === v.id ? 'on' : '') + '" data-vac="' + esc(v.id) + '">' + (v.kcFile ? '★ ' : '') + esc(v.name) + '</button>' }).join('') + '<button id="vmore">Vaccine khác…</button></div>' + (S.vac ? '<div class="mnote"><span>Đang gắn ' + esc(S.vac.name) + '.</span><button class="mlink" id="vlook">Xem hồ sơ vaccine</button></div>' : '<div class="mnote"><span>' + (S.kc && S.kc.file ? 'Vaccine có dấu ★ là theo file, đúng thứ tự ưu tiên; còn lại là vaccine đến tuổi.' : S.kc ? 'Đầu tiên là vaccine trong hồ sơ, sau đó là vaccine đến tuổi. Khách hỏi vaccine khác thì bấm "Vaccine khác…": chọn được mọi vaccine.' : S.coc ? 'Chọn vaccine trên phiếu: tên vaccine, nguy cơ, đường lây, khuyến mãi đổi theo. Chạm lại để bỏ chọn (tin nói chung cả phiếu).' : 'Chọn vaccine bé đã đến tuổi theo phác đồ: app tự thêm nguy cơ và khuyến mãi đúng vaccine đó.') + '</span></div>') + '</section>'
  }
  function vacCard(V, dim) {
    reg(V); var P = profile(V), sel = S.vac && S.vac.id === V.id, z = function (n, t) { return '<span class="mp ' + (n ? 'gr' : 'zero') + '">' + t + ' ' + (n || 'chưa có') + '</span>' };
    return '<button class="mcard vac ' + (sel ? 'on' : '') + '" data-vac="' + esc(V.id) + '"' + (dim ? ' style="opacity:.8"' : '') + '><div class="mc1"><b>' + esc(V.name) + '</b><span class="mck">' + ic('check') + '</span></div><div class="mtags"><span class="mp">' + esc((dim ? 'Sắp đến tuổi · ' : '') + (V.kcFile ? (V.kcFile === 1 ? '★ Theo file' : '★ Gợi ý thêm trong file') + (V.rule ? ' · ' + ageOf(V) : '') : V.kcOwn ? 'Trong hồ sơ khách' : V.rule ? cap(ageOf(V)) : 'Theo Bảng giá')) + '</span></div><div class="mtags">' + z(P.tv.length, 'Tư vấn') + z(P.nc.length, 'Nguy cơ') + z(P.km.length, 'Khuyến mãi') + '</div></button>'
  }
  function vacSummary() {
    var V = S.vac, r = V.rule, mau = r && fk(r.phac_do).indexOf('mau') === 0;
    return '<section><div class="mh">Vaccine đang tư vấn</div><div class="tcard"><div class="tctop"><div class="tt">' + esc(V.name) + '</div><span><button class="mlink" id="vlook">Hồ sơ</button><button class="mlink" id="vchg">Đổi vaccine</button></span></div><div class="mtags"><span class="mp">' + esc(V.kcFile && !V.rule ? '★ Theo file' : V.kcOwn ? 'Trong hồ sơ khách' : cap(ageOf(V))) + '</span>' + (mau ? '<span class="mp or">Phác đồ mẫu tạm</span>' : '') + '</div><div class="psw"><button data-pur="TV" class="' + (S.purpose === 'TV' ? 'on' : '') + '">Tư vấn tiêm</button><button data-pur="ST" class="' + (S.purpose === 'ST' ? 'on' : '') + '">CSKH sau tiêm</button></div></div></section>'
  }
  function khoBlock() {
    if (LIB.loading && !LIB.rows) return '<section><div class="mh">Vaccine bé đến tuổi tiêm</div>' + skeleton() + '</section>';
    if (LIB.err && !LIB.rows) return '<section><div class="mwarn">Không tải được kho mẫu (kiểm tra mạng). <button class="mlink" id="lretry">Thử lại</button></div></section>';
    var n = khoCount(); if (!n) return '<section><div class="mwarn"><b>Kho chưa có mẫu nào đang dùng.</b> ASM duyệt lô mẫu ở mục Thư viện thì mẫu sẽ hiện ở đây.</div></section>';
    if (S.vac) return vacSummary();
    var due = dueVacs(), soon = soonVacs(), h = '<section><div class="mh">' + (S.coc ? 'Vaccine trên phiếu cọc' : S.kc ? 'Vaccine của khách · theo tuổi' : 'Vaccine bé đến tuổi tiêm · theo phác đồ') + '</div>';
    h += due.length ? '<div class="mlist">' + due.map(function (v) { return vacCard(v) }).join('') + '</div>' : '<div class="mwarn"><b>Chưa có vaccine nào tới tuổi theo phác đồ.</b> ' + (custDays(cust()) == null ? 'Bé chưa có ngày sinh. ' : '') + 'Chọn "Vaccine khác" bên dưới.</div>';
    if (soon.length) h += '<div class="mh mh2">Sắp đến tuổi (trong 45 ngày)</div><div class="mlist">' + soon.map(function (v) { return vacCard(v, true) }).join('') + '</div>';
    h += '<div class="mrow2"><button class="abt o" id="vmore">' + ic('layers') + 'Vaccine khác</button><button class="abt o" id="bro">' + ic('search') + 'Duyệt kho (' + n + ')</button></div></section>';
    if (S.pk) h += '<section><div class="mh">Mẫu đang chọn</div>' + tcard(S.pk, 'Đổi mẫu') + '</section>';
    return h
  }
  /* các dòng "tự điền theo vaccine": mỗi dòng có công tắc, chạm vào chữ để đổi lựa chọn */
  function kitRow(ico, id, title, sub, on, canTg, warn) {
    return '<div class="li"><span class="ico">' + ic(ico) + '</span><button class="lt lbtn" data-kit="' + id + '"><b>' + esc(title) + '</b><small' + (warn ? ' style="color:var(--warn)"' : '') + '>' + sub + '</small></button><span class="tg"><input type="checkbox" data-tg="' + id + '" aria-label="' + esc(title) + '" ' + (on ? 'checked ' : '') + (canTg ? '' : 'disabled') + '><i></i></span></div>'
  }
  function kitList() {
    var V = S.vac, P = V ? profile(V) : null, cx = cxS(), nm = V ? esc(V.name) : '', rows = '';
    var nSel = function (m) { return Object.keys(m).filter(function (k) { return m[k] }).length };
    var tvSub = S.pk ? esc(S.pk.ten) : V ? (P.tv.length ? P.tv.length + ' mẫu cho ' + nm + ' · chạm để chọn' : 'Kho chưa có mẫu tư vấn riêng cho ' + nm) : 'Chọn vaccine ở trên để tự điền, hoặc chạm để chọn thủ công';
    rows += kitRow('spark', 'tv', 'Câu tư vấn', tvSub, !!S.pk, !!(V && P.tv.length) || !!S.pk, V && !P.tv.length && !S.pk);
    var nc = nSel(S.nc), ncSub = nc ? ncList().filter(function (r) { return S.nc[r.id] }).slice(0, 3).map(function (r) { return esc(r.d.benh) }).join(', ') + (nc > 3 ? '…' : '') : V ? (P.nc.length ? P.nc.length + ' mục cho ' + nm : 'Kho Nguy cơ chưa có ' + nm) : 'Chọn vaccine ở trên để tự điền, hoặc chạm để chọn thủ công';
    rows += kitRow('shield', 'nc', 'Nguy cơ & đường lây', ncSub, nc > 0, !!(V && P.nc.length) || nc > 0, V && !P.nc.length && !nc);
    var km = nSel(S.km), kmSub = km ? km + ' nhóm ưu đãi đã chọn' + (V && P.km.length ? ' · ' + nm : '') : V ? (P.km.length ? P.km.length + ' nhóm ưu đãi còn hiệu lực cho ' + nm : 'Chưa có khuyến mãi còn hiệu lực cho ' + nm) : ctkmGroups().length + ' nhóm ưu đãi còn hiệu lực · chạm để chọn';
    rows += kitRow('gift', 'km', 'Khuyến mãi', kmSub, km > 0, !!(V && P.km.length) || km > 0, V && !P.km.length && !km);
    if (S.mode === 'KHO' || (S.coc && S.step === 'ST') || (S.kc && S.step === 'SAU')) rows += kitRow('chat', 'st', 'CSKH sau tiêm', S.st ? esc(S.st.ten) : V ? (P.st.length ? P.st.length + ' mẫu riêng cho ' + nm : 'Chưa có mẫu riêng · dùng tin chung sau tiêm') : 'Chọn vaccine ở trên để tự điền', !!S.st, !!V || !!S.st);
    var noPhone = !ME.sdt, ktr = S.mode === 'KTR'; if (ktr) rows = '';
    rows += kitRow('user', 'sig', 'Chữ ký người chăm sóc', S.sig ? (noPhone ? 'Chưa có SĐT của anh/chị: tin sẽ thiếu số liên hệ' : esc(strip(ME.ho_ten)) + ' · ' + esc(cx.TEN_CO_SO) + ' · ' + esc(cx.SDT_NV)) : 'Đang tắt: tin không có tên nhân viên, Shop, SĐT', S.sig, true, S.sig && noPhone);
    if (noPhone) rows += '<div class="sdtbox"><input id="mysdt" type="tel" inputmode="tel" placeholder="Nhập SĐT của anh/chị, ví dụ 0912345678" autocomplete="tel" aria-label="SĐT của anh/chị"><button class="abt p" id="sdtsave" style="min-height:44px;flex:none;padding:0 16px"><b>Lưu SĐT</b></button></div>';
    var ttL = ttActive(), ttP = ttPick();
    if (ttL.length > 1 && !ktr) rows += '<div class="li"><span class="ico">' + ic('pin') + '</span><span class="lt"><b>Trung tâm</b><small>Tên, địa chỉ, hotline, bản đồ trong tin theo trung tâm này</small></span><select id="ttsel" aria-label="Trung tâm">' + ttL.map(function (r) { return '<option value="' + esc(r.ma) + '"' + (ttP && r.ma === ttP.ma ? ' selected' : '') + '>' + esc(r.ten || r.ma) + '</option>' }).join('') + '</select></div>';
    if (!ktr) rows += '<label class="li"><span class="ico">' + ic('pin') + '</span><span class="lt"><b>Địa chỉ trung tâm</b><small>' + esc(cx.DIA_CHI) + '</small></span><span class="tg"><input type="checkbox" id="swd" ' + (S.dc ? 'checked' : '') + '><i></i></span></label>';
    if (!S.kc) rows += '<div class="li"><span class="ico">' + ic('user') + '</span><span class="lt"><b>Xưng hô</b></span><select id="xh" aria-label="Xưng hô">' + XH.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === S.xh ? ' selected' : '') + '>' + esc(o[1]) + '</option>' }).join('') + '</select></div>';
    return '<section><div class="mh">' + (ktr ? 'Chữ ký, xưng hô' : V ? 'Tự điền theo ' + nm : 'Thêm vào tin') + '</div><div class="ls">' + rows + '</div></section>'
  }
  function phCard() {
    var L = openPH(); if (!L.length) return '';
    return '<section><div class="mh">Còn chỗ trống cần điền (' + L.length + ')</div><div class="ls">' + L.map(function (n) { return '<div class="li"><span class="lt"><b>' + esc(PHL[n] || n) + '</b><input class="fvi" data-fv="' + esc(n) + '" value="' + esc(S.fv[n] || '') + '" placeholder="Nhập rồi chạm ra ngoài hoặc bấm Enter" aria-label="' + esc(PHL[n] || n) + '"></span></div>' }).join('') + '</div><div class="mnote"><span>Tin còn chỗ trống thì app chưa cho gửi.</span></div></section>'
  }
  function drawMain() {
    var c = cust(), l = link(), links = S.coc || S.kc ? [] : D.links[S.t.ma_khach] || [], tel = telOf(l), edited = S.text !== S.base, len = S.text.length, over = len > MAXLEN, nm = msgCount(), nImg = Object.keys(S.img).length;
    var ini = (given(l.ho_ten) || l.quan_he || '?').charAt(0).toUpperCase(), due = dueVacs();
    var h = '<div class="msheet" role="dialog" aria-label="Soạn tin"><div class="mhd"><div class="mtop"><div class="mav">' + esc(ini) + '</div><div class="mtt">' + (S.coc ? '<div class="t1">Soạn tin cọc · ' + esc(l.ho_ten) + '</div><div class="t2">' + esc(S.coc.ma) + (S.coc.ai ? ' · tiêm cho ' + esc(S.coc.ai) : '') + (tel ? ' · ' + esc(tel) : '') + '</div>' : S.kc ? '<div class="t1">' + esc(S.kc.hoTen) + '</div><div class="t2">Khách cũ · ' + (tuoiTxt(c) ? esc(tuoiTxt(c)) : 'chưa có ngày sinh') + ' · ' + esc(S.kc.file ? (S.kc.file.gan ? 'mũi gần nhất: ' + S.kc.file.gan + (S.kc.file.ganNgay ? ' ' + dmy(S.kc.file.ganNgay) : '') : 'chưa rõ mũi gần nhất') : cap(kcTenVx(null)) || 'Chưa rõ vaccine') + (S.kc.mui && !S.kc.tuFile ? ' · mũi ' + S.kc.mui : '') + '</div>' : '<div class="t1">Soạn tin cho ' + esc(cap(l.quan_he || 'người liên hệ')) + ' ' + esc(given(l.ho_ten)) + '</div><div class="t2">Bé ' + esc(given(c.ho_ten)) + (tuoiTxt(c) ? ' · ' + esc(tuoiTxt(c)) : '') + (tel ? ' · ' + esc(tel) : '') + '</div>') + '</div><button class="mclose" id="mx" style="order:-1" aria-label="Quay lại">' + ic('back') + '</button></div>' +
      '<div class="mseg' + (S.ktr ? ' m3' : '') + '" role="tablist"><button role="tab" aria-selected="' + (S.mode === 'QT') + '" class="' + (S.mode === 'QT' ? 'on' : '') + '" data-mode="QT">' + ic('route') + 'Theo quy trình</button><button role="tab" aria-selected="' + (S.mode === 'KHO') + '" class="' + (S.mode === 'KHO' ? 'on' : '') + '" data-mode="KHO">' + ic('layers') + 'Theo vaccine</button>' + (S.ktr ? VXKT.tab(S) : '') + '</div></div>' +
      '<div class="mpv"><div class="ed"><div class="eh"><b>Tin sẽ gửi</b><button class="mlink" id="mfull" title="Xem toàn bộ nội dung sẽ gửi">Xem đầy đủ</button><span class="sp"></span><span class="cnt' + (nm >= 2 && !S.coc && !S.kc ? ' warn' : '') + '" title="Số lần đã nhắn khách này">' + (S.coc ? esc(S.coc.cnt) : S.kc ? 'Lần ' + Math.min(3, S.kc.lan + 1) + '/3' : 'Nhắn ' + nm + '/2') + '</span><span class="badge ' + (edited ? 'b-ed' : 'b-ok') + '" id="bd">' + (edited ? 'Đã sửa tay' : 'Đúng theo mẫu') + '</span></div><textarea id="tx" aria-label="Nội dung tin" placeholder="Chọn vaccine hoặc mẫu, hoặc tự viết nội dung tin…">' + esc(S.text) + '</textarea><div class="ef"><button class="mlink" id="rs">' + ic('reset').replace('class="i"', 'class="i" style="width:16px;height:16px;vertical-align:-3px"') + ' Khôi phục theo mẫu</button><span class="sp"></span>' + (S.mode === 'KTR' ? VXKT.doi(S) : '') + (canCompact() ? '<button class="mlink" id="cmp">' + (S.compact ? 'Tin đầy đủ' : (len > 201 ? 'Tóm gọn (tin đang dài)' : 'Tóm gọn')) + '</button>' : '') + '<span id="cc" class="' + lenInfo(len).cls + '">' + lenInfo(len).txt + '</span></div></div></div><div class="mbody">' + dkHang();
    if (links.length > 1) h += '<section><div class="mh">Gửi cho</div><div class="sg3">' + links.map(function (x, i) { return '<button data-ci="' + i + '" class="' + (i === S.ci ? 'on' : '') + '">' + esc(cap(x.quan_he || 'Liên hệ')) + (x.ho_ten ? ' ' + esc(given(x.ho_ten)) : '') + '</button>' }).join('') + '</div></section>';
    if (S.mode === 'KTR') h += VXKT.khoi(S) + (S.coc ? '' : nguoiBox()); else h += nguoiBox() + (S.mode === 'QT' ? qtBlock() : khoBlock());
    h += phCard() + kitList() + imgBlock();
    var can = !!S.text.trim() && !over;
    h += '</div><div class="mft">' + (nImg ? '<button class="abt o" id="sendimg">' + ic('image') + 'Gửi kèm ' + nImg + ' ảnh · chia sẻ sang Zalo</button>' : '') + (over || len > LONG ? '<div class="mst"><span>' + (over ? 'Tin quá dài (trên ' + MAXLEN + ' ký tự), hãy rút ngắn để gửi.' : 'Tin dài: Zalo gửi được, SMS sẽ tách nhiều tin. Có thể bấm "Tóm gọn" hoặc tắt bớt phần ở mục "Tự điền" bên dưới.') + '</span></div>' : '') + '<div class="act3">' +
      '<button class="abt p" data-go="ZALO" ' + (can ? '' : 'disabled') + '>' + ic('chat') + '<span><b>Zalo</b><small>chép tin + mở Zalo</small></span></button>' +
      '<button class="abt s" data-go="SMS" ' + (can ? '' : 'disabled') + '>' + ic('sms') + '<span><b>SMS</b><small>' + (tel ? 'tới ' + esc(tel) : 'chưa có số') + '</small></span></button>' +
      '<button class="abt g" data-go="SAO_CHEP" ' + (can ? '' : 'disabled') + '>' + ic('copy') + '<span><b>Sao chép</b><small>chỉ chép tin</small></span></button></div></div></div>';
    host.innerHTML = h; bindMain();
    if (S.lastTxt !== undefined && S.lastTxt !== S.text) { var pv = host.querySelector('.mpv'); if (pv) pv.classList.add('flash') } S.lastTxt = S.text
  }
  function bindMain() {
    var q = function (s) { return host.querySelector(s) }, all = function (s) { return [].slice.call(host.querySelectorAll(s)) };
    q('#mx').onclick = close; bindNguoi(); if (S.mode === 'KTR') VXKT.gan(host, S, guard, regen);
    all('[data-mode]').forEach(function (b) { b.onclick = function () { setMode(b.dataset.mode) } });
    all('[data-dk]').forEach(function (b) { b.onclick = function () { dkDoi(b.dataset.dk) } });
    all('[data-ci]').forEach(function (b) { b.onclick = function () { if (!guard()) return; S.ci = Number(b.dataset.ci); regen() } });
    all('.stp [data-s]').forEach(function (b) { b.onclick = function () { if (!guard()) return; S.step = b.dataset.s; S.pq = S.kc ? kcPickTpl() : pickQT(tplForStep(S.step)[0]); if (S.coc) { S.stepAuto = false; cocKit() } if (S.kc) { S.stepAuto = false; kcKit() } gyKit(); regen() } });
    all('.mrow[data-t]').forEach(function (b) { b.onclick = function () { if (!guard()) return; S.pq = pickQT(tplById(b.dataset.t)); gyKit(); regen() } });
    all('[data-vac]').forEach(function (b) { b.onclick = function () { var V = VM[b.dataset.vac]; if (!V) return; if (S.vac && S.vac.id === V.id && b.closest('.vch')) { if (!guard()) return; S.vac = null; applyKit(); regen(); return } setVaccine(V) } });
    var vm = q('#vmore'); if (vm) vm.onclick = function () { S.vq = ''; S.view = 'vac'; draw() };
    var vl = q('#vlook'); if (vl) vl.onclick = function () { lookup({ q: S.vac.name }) }; var vc = q('#vchg'); if (vc) vc.onclick = function () { if (!guard()) return; S.vac = null; applyKit(); regen() };
    all('[data-pur]').forEach(function (b) { b.onclick = function () { if (S.purpose === b.dataset.pur || !guard()) return; S.purpose = b.dataset.pur; applyKit(); regen() } });
    var chg = q('#chg'); if (chg) chg.onclick = function () { openPick('tv') }; var bro = q('#bro'); if (bro) bro.onclick = function () { S.pm = false; openPick('tv') };
    var nb = q('#nbl'); if (nb) nb.onclick = copyNbl; var lr = q('#lretry'); if (lr) lr.onclick = function () { loadLib(true); draw(true) };
    var tx = q('#tx'); tx.oninput = function () { S.text = tx.value; var ed = S.text !== S.base, bd = q('#bd'), over = S.text.length > MAXLEN; bd.className = 'badge ' + (ed ? 'b-ed' : 'b-ok'); bd.textContent = ed ? 'Đã sửa tay' : 'Đúng theo mẫu'; var cc = q('#cc'); var li = lenInfo(S.text.length); cc.textContent = li.txt; cc.className = li.cls; var can = !!S.text.trim() && !over; all('[data-go]').forEach(function (g) { g.disabled = !can }); all('[data-dk]').forEach(function (b) { var on = dkBat(b.dataset.dk); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on) }) };
    q('#rs').onclick = function () { S.text = S.base; draw(true) };
    var mf = q('#mfull'); if (mf) mf.onclick = openFull; var cp = q('#cmp'); if (cp) cp.onclick = toggleCompact;
    /* các dòng tự điền theo vaccine */
    all('[data-kit]').forEach(function (b) { b.onclick = function () { var k = b.dataset.kit; if (k === 'tv') openPick('tv'); else if (k === 'st') openPick('st'); else if (k === 'nc') { S.nq = ''; enterCheck('nc') } else if (k === 'km') { S.cm = !!(S.vac && profile(S.vac).km.length); enterCheck('ctkm') } else if (k === 'sig') { if (!guard()) return; S.sig = !S.sig; regen() } } });
    all('[data-tg]').forEach(function (b) { b.onchange = function () { if (!guard()) { draw(true); return } toggleKit(b.dataset.tg, b.checked); regen() } });
    var ts = q('#ttsel'); if (ts) ts.onchange = function (e) { if (!guard()) { draw(true); return } S.tt = e.target.value; try { localStorage.setItem('vx_tt', S.tt) } catch (x) { } regen() };
    var sw = q('#swd'); if (sw) sw.onchange = function (e) { if (!guard()) { draw(true); return } S.dc = e.target.checked; regen() };
    var xs = q('#xh'); if (xs) xs.onchange = function (e) { if (!guard()) { draw(true); return } S.xh = e.target.value; regen() };
    var sv = q('#sdtsave'); if (sv) sv.onclick = saveMyPhone; var si2 = q('#mysdt'); if (si2) si2.onkeydown = function (e) { if (e.key === 'Enter') saveMyPhone() };
    all('input[data-fv]').forEach(function (i) { i.onchange = function () { var n = i.dataset.fv, v = i.value.trim(); if (!v) return; S.fv[n] = v; var tok = n.charAt(0) === '[' ? n : '{{' + n + '}}'; S.base = S.base.split(tok).join(v); S.text = S.text.split(tok).join(v); draw(true) }; i.onkeydown = function (e) { if (e.key === 'Enter') i.blur() } });
    all('[data-img]').forEach(function (b) { b.onclick = function () { var k = b.dataset.img; S.img[k] ? delete S.img[k] : S.img[k] = 1; draw(true) } });
    var im = q('#imore'); if (im) im.onclick = function () { S.view = 'img'; draw() }; var si = q('#sendimg'); if (si) si.onclick = sendImages;
    all('[data-go]').forEach(function (b) { b.onclick = function () { send(b.dataset.go) } })
  }
  function toggleKit(k, on) {
    var V = S.vac, P = V ? profile(V) : null;
    if (k === 'tv') { var t3 = on && P && tvDau(P); S.pk = t3 ? pickK(t3) : on && gyBat() ? gyPk() : null }
    else if (k === 'nc') { if (on && P) ncAuto(S.vac, P).forEach(function (r) { S.nc[r.id] = 1 }); else S.nc = {} }
    else if (k === 'km') { if (on && P) P.km.forEach(function (g) { S.km[g.nhom] = 1 }); else S.km = {} }
    else if (k === 'st') { if (on && P) { var s = P.st[0] || P.stGen[0]; S.st = s ? pickK(s) : null } else S.st = null }
    else if (k === 'sig') S.sig = on
  }
  function saveMyPhone() {
    var i = host.querySelector('#mysdt'), b = host.querySelector('#sdtsave'); if (!i || !i.value.trim()) { toast('Nhập SĐT của anh/chị trước khi lưu.', 0, 1); return } b.disabled = true;
    rpc('u_me_save_phone', { p_sdt: i.value, p_req: rid() }).then(function (r) { ME.sdt = r.sdt || null; if (D.acc && D.acc[ME.ma_tk]) D.acc[ME.ma_tk].sdt = r.sdt || null; toast('Đã lưu SĐT. Số này nằm trong chữ ký mọi tin nhắn.'); if (S && host) { var keepEdited = S.text !== S.base; if (keepEdited) { draw(true) } else regen() } }, function (e) { if (b) b.disabled = false; fail(e) })
  }
  function openPick(ctxName) { S.pctx = ctxName; if (ctxName === 'st') S.pt = 'ST'; else if (S.pt === 'ST') S.pt = 'CD'; S.pq2 = ''; S.pg = ''; S.lim = 40; if (S.vac && ctxName !== 'x' && S.pm !== false) S.pm = true; S.view = 'pick'; draw() }

  /* ---------- chọn mẫu từ kho: tab + tìm + lọc nhóm (+ chỉ vaccine đang chọn) ---------- */
  function drawPick() {
    var ctxT = S.pctx || 'tv', tabs = ctxT === 'st' ? TABS.filter(function (t) { return t[0] === 'ST' }) : TABS.filter(function (t) { return t[0] !== 'ST' }), q = fk(S.pq2.trim());
    if (!tabs.some(function (t) { return t[0] === S.pt })) S.pt = tabs[0][0];
    var P = S.vac ? profile(S.vac) : null, matchSet = {}; if (P) P.tv.concat(P.st, P.stGen).forEach(function (o) { matchSet[o.key] = 1 });
    var all = itemsOf(S.pt), onlyM = !!(P && S.pm !== false), groups = {}, order = [];
    var base = onlyM ? all.filter(function (o) { return matchSet[o.key] && (ctxT === 'st' ? true : true) }) : all;
    if (ctxT === 'st' && onlyM) base = all.filter(function (o) { return P.st.some(function (x) { return x.key === o.key }) || P.stGen.some(function (x) { return x.key === o.key }) });
    base.forEach(function (o) { if (!groups[o.group]) { groups[o.group] = 0; order.push(o.group) } groups[o.group]++ });
    order.sort(function (a, b) { return groups[b] - groups[a] || a.localeCompare(b, 'vi') });
    var list = base.filter(function (o) { return (!S.pg || o.group === S.pg) && (!q || fk(o.ten + ' ' + o.text + ' ' + o.group).indexOf(q) >= 0) });
    list.forEach(function (o) { o.hit = !!matchSet[o.key]; o.rk = (o.hit ? 0 : 1) * 10 + (o.fit === 'NO' ? 5 : 0) });
    list.sort(function (a, b) { return a.rk - b.rk || a.ord - b.ord });
    var more = list.length > S.lim, shown = list.slice(0, S.lim), selKey = (ctxT === 'st' ? S.st : S.pk) && (ctxT === 'st' ? S.st.key : S.pk.key);
    var h = '<div class="msheet">' + hdrBack(ctxT === 'st' ? 'Mẫu CSKH sau tiêm' : 'Kho mẫu tin', (onlyM ? 'Chỉ mẫu của ' + S.vac.name + ' · ' : '') + base.length + ' mẫu') + '<div class="mbody">' +
      (tabs.length > 1 ? '<div class="mtabs" role="tablist">' + tabs.map(function (t) { var n = libRows(t[2]).length; return '<button role="tab" class="' + (S.pt === t[0] ? 'on' : '') + '" data-pt="' + t[0] + '">' + esc(t[1]) + '<em>' + n + '</em></button>' }).join('') + '</div>' : '') +
      (P ? '<div class="mchips"><button class="' + (onlyM ? 'on' : '') + '" data-pm="1">Chỉ ' + esc(S.vac.name) + '</button><button class="' + (!onlyM ? 'on' : '') + '" data-pm="0">Cả kho</button></div>' : '') +
      '<div class="msearch">' + ic('search') + '<input id="pqi" placeholder="Tìm trong mẫu…" value="' + esc(S.pq2) + '" aria-label="Tìm mẫu"></div>' +
      (order.length > 1 ? '<div class="mchips"><button class="' + (!S.pg ? 'on' : '') + '" data-pg="">Tất cả · ' + base.length + '</button>' + order.map(function (g) { return '<button class="' + (S.pg === g ? 'on' : '') + '" data-pg="' + esc(g) + '">' + esc(g) + ' · ' + groups[g] + '</button>' }).join('') + '</div>' : '') +
      (LIB.loading && !LIB.rows ? skeleton() : '<div class="mlist">' + (shown.length ? shown.map(function (o) {
        return '<button class="mcard ' + (selKey === o.ma ? 'on' : '') + '" data-k="' + esc(o.key) + '"><div class="mc1"><b>' + esc(o.ten) + '</b></div><div class="mtags">' + (o.hit ? '<span class="mp gr">Đúng vaccine</span>' : '') + (o.fit === 'FIT' ? '<span class="mp gr">Hợp tuổi bé</span>' : o.fit === 'NO' ? '<span class="mp ro">Khác nhóm tuổi</span>' : '') + (o.role ? '<span class="mp ro">' + esc(o.role) + '</span>' : '') + (o.aud && !/tat ca/.test(fk(o.aud)) ? '<span class="mp">' + esc(o.aud.slice(0, 40)) + '</span>' : '') + '</div><div class="pv2">' + esc(o.text.replace(/\s+/g, ' ').slice(0, 200)) + '</div></button>'
      }).join('') + (more ? '<button class="abt o" id="lmore">Hiện thêm (' + (list.length - S.lim) + ')</button>' : '') : '<div class="mwarn">' + (onlyM ? 'Kho chưa có mẫu cho ' + esc(S.vac.name) + '. Bấm "Cả kho" để chọn mẫu khác.' : 'Không có mẫu phù hợp. Thử bỏ bớt bộ lọc.') + '</div>') + '</div>') + '</div></div>';
    host.innerHTML = h;
    host.querySelector('#mx').onclick = close; host.querySelector('#pb').onclick = function () { S.view = 'main'; draw() };
    [].slice.call(host.querySelectorAll('[data-pt]')).forEach(function (b) { b.onclick = function () { S.pt = b.dataset.pt; S.pg = ''; S.lim = 40; draw() } });
    [].slice.call(host.querySelectorAll('[data-pm]')).forEach(function (b) { b.onclick = function () { S.pm = b.dataset.pm === '1'; S.pg = ''; S.lim = 40; draw() } });
    [].slice.call(host.querySelectorAll('[data-pg]')).forEach(function (b) { b.onclick = function () { S.pg = b.dataset.pg; S.lim = 40; draw() } });
    var pi = host.querySelector('#pqi'); pi.oninput = function () { S.pq2 = pi.value; S.lim = 40; var pos = pi.selectionStart; draw(); var n = host.querySelector('#pqi'); n.focus(); n.setSelectionRange(pos, pos) };
    var lm = host.querySelector('#lmore'); if (lm) lm.onclick = function () { S.lim += 40; draw(true) };
    [].slice.call(host.querySelectorAll('.mcard[data-k]')).forEach(function (b) { b.onclick = function () { var o = findItem(b.dataset.k); if (!o) return; if (!guard()) return; if (ctxT === 'st') { S.st = pickK(o); S.purpose = 'ST' } else { S.pk = pickK(o) } S.view = 'main'; regen() } })
  }
  /* màn chọn vaccine khác (ngoài danh sách gợi ý theo tuổi): phác đồ đầy đủ + Bảng giá */
  function drawVac() {
    var q = fk(S.vq.trim()), rules = allRules().filter(function (r) { return !q || fk(r.ten + ' ' + (r.tu_khoa || '') + ' ' + (r._brands || []).join(' ')).indexOf(q) >= 0 }).map(mkVRule), bg = bgIndex().g.filter(function (g) { return !q || fk(g.name + ' ' + g.brands.join(' ')).indexOf(q) >= 0 }).map(mkVbg);
    var h = '<div class="msheet">' + hdrBack('Chọn vaccine', 'App tự nối nguy cơ, khuyến mãi, tư vấn, sau tiêm') + '<div class="mbody"><div class="msearch">' + ic('search') + '<input id="vqi" placeholder="Tìm vaccine hoặc tên thương mại…" value="' + esc(S.vq) + '" aria-label="Tìm vaccine"></div>' +
      '<section><div class="mh">Theo phác đồ (' + rules.length + ')</div>' + (rules.length ? '<div class="mlist">' + rules.map(function (v) { return vacCard(v) }).join('') + '</div>' : '<div class="mnote"><span>Không có dòng phác đồ phù hợp.</span></div>') + '</section>' +
      '<section><div class="mh">Theo Bảng giá (' + bg.length + ')</div>' + (LIB.loading && !LIB.rows ? skeleton() : bg.length ? '<div class="mlist">' + bg.map(function (v) { return vacCard(v) }).join('') + '</div>' : '<div class="mnote"><span>Không có nhóm vaccine phù hợp.</span></div>') + '</section></div></div>';
    host.innerHTML = h; host.querySelector('#mx').onclick = close; host.querySelector('#pb').onclick = function () { S.view = 'main'; draw() };
    [].slice.call(host.querySelectorAll('[data-vac]')).forEach(function (b) { b.onclick = function () { var V = VM[b.dataset.vac]; if (V) setVaccine(V) } });
    var vi = host.querySelector('#vqi'); vi.oninput = function () { S.vq = vi.value; var pos = vi.selectionStart; draw(); var n = host.querySelector('#vqi'); n.focus(); n.setSelectionRange(pos, pos) }
  }

  /* ---------- chọn nhiều: CTKM hiện hành, Nguy cơ ---------- */
  function checkFoot(n) { return '<div class="mft"><button class="abt p" id="done" style="min-height:52px;justify-content:center">' + ic('check') + '<span><b>Xong' + (n ? ' · đã chọn ' + n : '') + '</b></span></button></div>' }
  function bindCheck(sel, key) {
    host.querySelector('#mx').onclick = close; host.querySelector('#pb').onclick = leaveCheck; host.querySelector('#done').onclick = leaveCheck;
    [].slice.call(host.querySelectorAll(sel)).forEach(function (b) { b.onclick = function () { var k = b.dataset.c; if (S[key][k]) delete S[key][k]; else S[key][k] = 1; S.dirty = true; draw(true) } })
  }
  /* mở màn chọn nhiều: chụp lại lựa chọn cũ để hoàn lại nếu nhân viên không muốn mất phần đã sửa tay */
  function enterCheck(view) { S.snap = { km: JSON.parse(JSON.stringify(S.km)), nc: JSON.parse(JSON.stringify(S.nc)) }; S.dirty = false; S.view = view; draw() }
  function leaveCheck() {
    var dirty = S.dirty; S.dirty = false;
    if (!dirty) { S.view = 'main'; draw(); return }
    guard();
    S.view = 'main'; regen()
  }
  function drawCtkm() {
    var G = ctkmGroups(), P = S.vac ? profile(S.vac) : null, mset = {}; if (P) P.km.forEach(function (g) { mset[g.nhom] = 1 });
    var onlyM = !!(P && P.km.length && S.cm), cats = {}, order = []; (onlyM ? G.filter(function (g) { return mset[g.nhom] }) : G).forEach(function (g) { var k = g.chung ? 'Quà tặng' : g.loai || 'Khác'; if (!cats[k]) { cats[k] = 0; order.push(k) } cats[k]++ });
    var list = (onlyM ? G.filter(function (g) { return mset[g.nhom] }) : G).filter(function (g) { return !S.cf || (g.chung ? 'Quà tặng' : g.loai || 'Khác') === S.cf }), n = Object.keys(S.km).filter(function (k) { return S.km[k] }).length;
    list.forEach(function (g) { g.hit = !!mset[g.nhom] }); list.sort(function (a, b) { return (b.hit ? 1 : 0) - (a.hit ? 1 : 0) });
    var h = '<div class="msheet">' + hdrBack('Khuyến mãi hiện hành', G.length ? G.length + ' nhóm ưu đãi còn hiệu lực hôm nay' : 'Chưa có chương trình còn hiệu lực') + '<div class="mbody">' +
      (P ? '<div class="mchips"><button class="' + (onlyM ? 'on' : '') + '" data-cm="1">Chỉ ' + esc(S.vac.name) + ' · ' + P.km.length + '</button><button class="' + (!onlyM ? 'on' : '') + '" data-cm="0">Tất cả · ' + G.length + '</button></div>' : '') +
      (order.length > 1 ? '<div class="mchips"><button class="' + (!S.cf ? 'on' : '') + '" data-cf="">Mọi loại</button>' + order.map(function (k) { return '<button class="' + (S.cf === k ? 'on' : '') + '" data-cf="' + esc(k) + '">' + esc(k) + ' · ' + cats[k] + '</button>' }).join('') + '</div>' : '') +
      '<div class="mnote"><span>Giá và ưu đãi đã khớp Bảng giá/CTKM mới nhất do ASM duyệt. Chọn nhóm nào thì tin sẽ kèm nhóm đó.</span></div><div class="mlist">' +
      (list.length ? list.map(function (g) { return '<button class="mcard ' + (S.km[g.nhom] ? 'on' : '') + '" data-c="' + esc(g.nhom) + '"><div class="mc1"><b>' + esc(g.title) + '</b><span class="mck">' + ic('check') + '</span></div><div class="mtags"><span class="mp">' + esc(g.chung ? 'Quà tặng' : g.loai || 'Ưu đãi') + '</span>' + (g.hit ? '<span class="mp gr">Đúng vaccine</span>' : '') + '<span class="mp ro">' + g.items.length + ' mục' + (g.den ? ' · đến ' + esc(dmy(g.den)) : '') + '</span></div><div class="pv2">' + esc(g.items.slice(0, 3).map(function (d) { return oneLine(d.ten_sp) }).join(' · ')) + '</div></button>' }).join('') : '<div class="mwarn">' + (onlyM ? 'Chưa có khuyến mãi nào còn hiệu lực cho ' + esc(S.vac.name) + '.' : 'Hiện chưa có chương trình khuyến mãi nào còn hiệu lực trong kho.') + '</div>') + '</div></div>' + checkFoot(n) + '</div>';
    host.innerHTML = h; bindCheck('.mcard[data-c]', 'km');
    [].slice.call(host.querySelectorAll('[data-cf]')).forEach(function (b) { b.onclick = function () { S.cf = b.dataset.cf; draw(true) } });
    [].slice.call(host.querySelectorAll('[data-cm]')).forEach(function (b) { b.onclick = function () { S.cm = b.dataset.cm === '1'; S.cf = ''; draw(true) } })
  }
  function drawNc() {
    var P = S.vac ? profile(S.vac) : null, mset = {}; if (P) P.nc.forEach(function (r) { mset[r.id] = 1 }); var q = fk(S.nq.trim()), L = ncList();
    var n = Object.keys(S.nc).filter(function (k) { return S.nc[k] }).length;
    L = L.filter(function (r) { return !q || fk(r.d.benh + ' ' + r.d.nguy_co).indexOf(q) >= 0 }).map(function (r) { r.hit = !!mset[r.id]; return r }); L.sort(function (a, b) { return (b.hit ? 1 : 0) - (a.hit ? 1 : 0) });
    var h = '<div class="msheet">' + hdrBack('Nguy cơ & đường lây', ncList().length + ' bệnh trong kho · nội dung do ASM duyệt') + '<div class="mbody"><div class="msearch">' + ic('search') + '<input id="nqi" placeholder="Tìm bệnh…" value="' + esc(S.nq) + '" aria-label="Tìm bệnh"></div><div class="mlist">' +
      (L.length ? L.map(function (r) { return '<button class="mcard ' + (S.nc[r.id] ? 'on' : '') + '" data-c="' + r.id + '"><div class="mc1"><b>' + esc(r.d.benh) + '</b><span class="mck">' + ic('check') + '</span></div>' + (r.hit ? '<div class="mtags"><span class="mp gr">Đúng vaccine</span></div>' : '') + '<div class="pv2">' + esc(String(r.d.nguy_co || '').replace(/\s+/g, ' ').slice(0, 160)) + '</div></button>' }).join('') : '<div class="mwarn">Không có bệnh phù hợp.</div>') + '</div></div>' + checkFoot(n) + '</div>';
    host.innerHTML = h; bindCheck('.mcard[data-c]', 'nc');
    var ni = host.querySelector('#nqi'); ni.oninput = function () { S.nq = ni.value; var pos = ni.selectionStart; draw(); var m = host.querySelector('#nqi'); m.focus(); m.setSelectionRange(pos, pos) }
  }

  /* ---------- ảnh đính kèm: gợi ý theo khách và vaccine, nhân viên chọn rồi chia sẻ ---------- */
  /* 01/01: ảnh nhỏ nặng 80 KB mà lần nào mở Soạn tin cũng tải lại. Ảnh nhỏ của một tệp không bao giờ đổi: giữ trên máy theo mã tệp, chỉ hỏi danh sách và ảnh nhỏ của tệp mới */
  var ANH = null;
  function loadFiles() {
    if (D.files !== undefined || D.filesLoading) return; D.filesLoading = true;
    var cot = 'lib_files?select=id,ten,thu_muc,chu_de,nhom,mime,duong_dan', dk = '&dang_dung=eq.CO&order=thoi_gian.desc&limit=300';
    (ANH ? Promise.resolve(ANH) : LUU.doc('anh')).then(function (x) {
      if (!x) return rest(cot + ',anh_nho' + dk).then(function (a) { var o = {}; a.forEach(function (f) { o[f.id] = f.anh_nho || '' }); ANH = o; LUU.ghi('anh', o); return a });
      return rest(cot + dk).then(function (a) {
        var thieu = a.filter(function (f) { return !(f.id in x) }).map(function (f) { return f.id });
        return (thieu.length ? rest('lib_files?select=id,anh_nho' + (thieu.length > 40 ? '' : '&id=in.(' + thieu.map(encodeURIComponent).join(',') + ')') + dk) : Promise.resolve([])).then(function (b) {
          var o = {}; b.forEach(function (f) { x[f.id] = f.anh_nho || '' }); a.forEach(function (f) { o[f.id] = x[f.id] || ''; f.anh_nho = o[f.id] || null }); ANH = o; if (b.length) LUU.ghi('anh', o); return a })
      })
    }).then(function (a) { D.files = a; D.filesLoading = false; if (S && host) draw(true) }, function () { D.files = []; D.filesLoading = false })
  }
  function group() { var c = cust(), d = custDays(c); if (d == null) return ''; return d < 9 * 365 ? 'NHI' : d < 18 * 365 ? 'TRE_LON' : 'NGUOI_LON' }
  function imgScore(f, names, grp) {
    var sc = 0, fc = fk(f.chu_de); if (fc && names.some(function (n) { return n.indexOf(fc) >= 0 || fc.indexOf(n) >= 0 || n.split(/\s+/).some(function (t) { return t.length >= 3 && fc.split(/\s+/).indexOf(t) >= 0 }) })) sc += 3;
    if (f.nhom === grp) sc += 2; else if (!f.nhom || f.nhom === 'TAT_CA') sc += 1; if (f.thu_muc === 'CTKM_VOUCHER' && Object.keys(S.km).some(function (k) { return S.km[k] })) sc += 2; return sc
  }
  function imgBlock() {
    if (S.mode === 'KTR') return VXKT.anh(S, thumbBtn); var F = D.files; if (!F || !F.length) return ''; var names = [], pk = S.mode === 'QT' ? S.pq : S.pk;
    if (S.vac) { S.vac.phr.forEach(function (p) { names.push(p) }); S.vac.keys.forEach(function (k) { names.push(k) }) } else dueVacs().forEach(function (v) { v.phr.forEach(function (p) { names.push(p) }) });
    if (pk && pk.ten) names.push(fk(pk.ten));
    var grp = group(), L = F.map(function (f) { return { f: f, s: imgScore(f, names, grp) } }).filter(function (x) { return x.s > 0 }).sort(function (a, b) { return b.s - a.s }).slice(0, 8);
    return '<section><div class="mh">Ảnh đính kèm · gợi ý theo khách và vaccine</div>' + (L.length ? '<div class="imgrow">' + L.map(function (x) { return thumbBtn(x.f) }).join('') + '</div>' : '<div class="mnote"><span>Chưa có ảnh nào hợp. Bấm "Xem tất cả ảnh".</span></div>') + '<button class="abt o" id="imore">' + ic('image') + 'Xem tất cả ảnh (' + F.length + ')</button></section>'
  }
  function thumbBtn(f) { return '<button class="ithumb ' + (S.img[f.id] ? 'on' : '') + '" data-img="' + esc(f.id) + '">' + (f.anh_nho ? '<img src="' + f.anh_nho + '" alt="" width="88" height="64" loading="lazy" decoding="async">' : '<div style="height:64px;display:grid;place-items:center;color:var(--soft)">PDF</div>') + '<span>' + esc(/^https?\b/i.test(f.ten) ? (f.chu_de || 'Ảnh') : f.ten.slice(0, 24)) + '</span>' + (S.img[f.id] ? '<b class="ick">✓</b>' : '') + '</button>' }
  function drawImgs() {
    var F = D.files || [], q = fk(S.iq), L = F.filter(function (f) { return (!S.it || f.thu_muc === S.it) && (!q || fk(f.ten + ' ' + f.chu_de).indexOf(q) >= 0) }), T = { '': 'Tất cả', VACCINE_DOI_TUONG: 'Vaccine', CAM_NANG_BAU: 'Cẩm nang bầu', CTKM_VOUCHER: 'Khuyến mãi' }, nI = Object.keys(S.img).length;
    host.innerHTML = '<div class="msheet">' + hdrBack('Chọn ảnh đính kèm', nI ? nI + ' ảnh đã chọn' : 'Chạm vào ảnh để chọn') + '<div class="mbody"><div class="mchips">' + Object.keys(T).map(function (k) { return '<button class="' + (S.it === k ? 'on' : '') + '" data-it="' + k + '">' + T[k] + '</button>' }).join('') + '</div><div class="msearch">' + ic('search') + '<input id="iqi" placeholder="Tìm ảnh…" value="' + esc(S.iq) + '" aria-label="Tìm ảnh"></div><div class="imggrid">' + (L.length ? L.map(thumbBtn).join('') : '<div class="mwarn" style="grid-column:1/-1">Không có ảnh phù hợp.</div>') + '</div></div>' + checkFoot(nI) + '</div>';
    host.querySelector('#mx').onclick = close; host.querySelector('#pb').onclick = function () { S.view = 'main'; draw() }; host.querySelector('#done').onclick = function () { S.view = 'main'; draw() };
    [].slice.call(host.querySelectorAll('[data-it]')).forEach(function (b) { b.onclick = function () { S.it = b.dataset.it; draw(true) } });
    var qi = host.querySelector('#iqi'); qi.oninput = function () { S.iq = qi.value; var p = qi.selectionStart; draw(); var n = host.querySelector('#iqi'); n.focus(); n.setSelectionRange(p, p) };
    [].slice.call(host.querySelectorAll('[data-img]')).forEach(function (b) { b.onclick = function () { var k = b.dataset.img; S.img[k] ? delete S.img[k] : S.img[k] = 1; draw(true) } })
  }
  function sendImages() {
    if (ccGiu()) draw(true); var ktr = S.mode === 'KTR', F = (ktr ? VXKT.ANH : D.files || []).filter(function (f) { return S.img[f.id] }), text = S.text; if (!F.length) return; if (ktr) copy(text); toast(ktr ? 'Đã chép tin. Gửi ảnh xong thì dán tin vào Zalo.' : 'Đang chuẩn bị ' + F.length + ' ảnh…');
    Promise.all(F.map(function (f) { return (f.url ? fetch(f.url).then(function (r) { if (!r.ok) throw { message: 'Chưa tải được tờ rơi, thử lại.' }; return r.blob() }) : fileBlob(f)).then(function (b) { var ext = f.mime === 'image/png' ? 'png' : f.mime === 'application/pdf' ? 'pdf' : f.mime === 'image/webp' ? 'webp' : 'jpg'; return new File([b], ((f.tep || f.ten).replace(/[^\w\- ]+/g, '').slice(0, 40) || 'anh') + '.' + ext, { type: f.mime }) }) })).then(function (files) {
      if (navigator.canShare && navigator.canShare({ files: files })) return navigator.share({ files: files, text: text }).then(function () { toast(ktr ? 'Tin đã chép sẵn, dán vào Zalo là xong.' : 'Đã mở chia sẻ ảnh. Chọn Zalo để gửi.') }, function (e) { if (e && e.name !== 'AbortError') toast('Không chia sẻ được, đã tải ảnh về máy.', 0, 1) });
      files.forEach(function (f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 800) }); toast('Máy này không chia sẻ trực tiếp được, đã tải ' + files.length + ' ảnh về để anh/chị đính kèm.')
    }, function (e) { fail(e) })
  }

  /* ---------- gửi: mỗi nút làm việc của nó, rồi ghi 1 lần "Nhắn" ---------- */
  function send(kind, bo) {
    if (S.sending) return; bo = bo || {}; var s0 = S; var l = link(), tel = telOf(l), text = S.text.trim(), t = S.t;
    if (!text) { toast('Tin đang trống, hãy chọn vaccine, mẫu hoặc tự viết.', 0, 1); return }
    if (text.length > MAXLEN) { toast('Tin dài quá ' + MAXLEN + ' ký tự, hãy rút ngắn.', 0, 1); return }
    if (kind !== 'SAO_CHEP' && !tel) { toast('Người liên hệ này chưa có số điện thoại.', 0, 1); return }
    var ph = openPH();
    /* chỗ trống không bao giờ được gửi nguyên cho khách: bỏ các dòng đó hoặc quay lại điền */
    if (ph.length) { hoi('Tin còn chỗ trống chưa điền\n' + ph.map(function (n) { return PHL[n] || n }).join(', ') + '. Điền vào ô bên dưới tin, hoặc bỏ các dòng còn trống.', { ok: 'Bỏ dòng trống', huy: 'Quay lại điền' }).then(function (y) { if (!y || S !== s0) return; S.text = S.text.split('\n').filter(function (l) { return !/\{\{[^{}\n]{1,40}\}\}|\[[A-ZÀ-Ỹ][A-ZÀ-Ỹ0-9 _\/]{2,40}\]/.test(l) }).join('\n').replace(/\n{3,}/g, '\n\n').trim(); draw(true) }); return }
    if (!bo.km && !S.coc && S.mode !== 'KTR' && !Object.keys(S.km).some(function (k) { return S.km[k] }) && /ưu đãi|khuyến mãi|voucher|miễn phí|giảm (tới )?\d/i.test(text) && !(S.vac && profile(S.vac).km.length)) { hoi('Tin có nhắc ưu đãi\nKho chưa có chương trình nào còn hạn cho vaccine này. Kiểm lại câu ưu đãi trước khi gửi.', { ok: 'Vẫn gửi', huy: 'Xem lại' }).then(function (y) { if (y && S === s0) send(kind, { km: 1, sdt: bo.sdt }) }); return }
    if (S.sig && !ME.sdt && !bo.sdt) { hoi('Tin thiếu số liên hệ\nTài khoản của anh/chị chưa có SĐT. Nhập ở mục Chữ ký để khách gọi lại được.', { ok: 'Vẫn gửi', huy: 'Quay lại nhập' }).then(function (y) { if (y && S === s0) send(kind, { km: 1, sdt: 1 }) }); return }
    var tcc = ccGiu() ? ' Đã thêm lại câu nhắc mang căn cước.' : ''; text = S.text.trim(); S.sending = true; var edited = S.text !== S.base, pk = S.mode === 'KTR' ? { ma: 'KTR-' + S.kt.t } : S.mode === 'QT' ? S.pq : (S.pk || S.st), tpl = pk ? pk.ma : '', step = S.mode === 'QT' ? S.step : '', nlh = l.ma_nlh, vtag = S.vac ? S.vac.name : '', ktb = S.mode === 'KTR' ? 'Khai trương' : '';
    copy(text);
    /* 07/12: điện thoại (Chrome iPhone/Android) mở Zalo NGAY trong tab hiện tại để hệ điều hành chuyển thẳng sang app Zalo; mở tab mới thì Chrome iPhone để lại tab trống about:blank. Máy tính vẫn mở tab mới. */
    var zu = kind === 'ZALO' ? 'https://zalo.me/' + tel : '', zMob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    var goZ = function () { if (!zu) return; if (zMob) { try { (window.top || window).location.href = zu } catch (_) { location.href = zu } } else window.open(zu, '_blank', 'noopener') };
    if (kind === 'SMS') { var a = document.createElement('a'); a.href = 'sms:' + tel + (/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(text); document.body.appendChild(a); a.click(); a.remove() }
    if (S.coc) { var cb = S.coc.onSent, inf = { mau: tpl, buoc: step, sua: edited, vac: vtag }, m2 = { ZALO: 'Đã chép tin và mở Zalo tới ' + tel + '. Dán tin vào ô chat để gửi.', SMS: 'Đã mở tin nhắn SMS tới ' + tel + ' (tin cũng đã được chép sẵn).', SAO_CHEP: 'Đã chép tin. Dán vào ứng dụng tin nhắn để gửi.' }[kind]; close(); toast(m2 + ' Đã ghi Nhắn cho cọc này.' + tcc); try { if (cb) cb(kind, text, inf) } catch (e) { } goZ(); return }
    if (S.kc) { var cbk = S.kc.onSent, inf3 = { mau: tpl, buoc: step, sua: edited, vac: vtag }, m3 = { ZALO: 'Đã chép tin và mở Zalo tới ' + tel + '. Dán tin vào ô chat để gửi.', SMS: 'Đã mở tin nhắn SMS tới ' + tel + ' (tin cũng đã được chép sẵn).', SAO_CHEP: 'Đã chép tin. Dán vào ứng dụng tin nhắn để gửi.' }[kind]; close(); toast(m3 + tcc); try { if (cbk) cbk(kind, text, inf3) } catch (e) { } goZ(); return }
    var chan = { ZALO: 'ZALO', SMS: 'NHAN_SMS', SAO_CHEP: 'NHAN_CHEP' }[kind], loai = byMa('LOAI_TUONG_TAC', chan), prevSt = t.trang_thai, fake = null;
    if (loai) { fake = { ma_luot: t.ma_luot, ma_tk: ME.ma_tk, loai_tuong_tac: loai.ma_dm, ket_qua_lien_lac: 'DM-KL6', ghi_chu: '', d: new Date(), sdt_lien_he: tel }; D.tt.push(fake); relast(t.ma_luot); if (t.trang_thai === 'DA_GIAO') t.trang_thai = 'DANG_XU_LY' }
    var msg = { ZALO: 'Đã chép tin và mở Zalo tới ' + tel + '. Dán tin vào ô chat để gửi hoặc kết bạn.', SMS: 'Đã mở tin nhắn SMS tới ' + tel + ' (tin cũng đã được chép sẵn).', SAO_CHEP: 'Đã chép tin. Dán vào ứng dụng tin nhắn để gửi.' }[kind];
    close(); toast(msg + ' Đã ghi 1 lần Nhắn.' + tcc); render();
    rpc('u_msg_log', { p_ma_luot: t.ma_luot, p_kenh: kind, p_ma_nlh: nlh || '', p_ma_mau: tpl || '', p_buoc: ktb || step ? ktb || (vtag ? step + ' · ' + vtag : step) : (vtag ? 'Vaccine ' + vtag : ''), p_da_sua: edited, p_noi_dung: text.slice(0, 2000), p_req: rid() })
      .then(function () { return load(true) }).then(render, function (e) { if (fake) { var i = D.tt.indexOf(fake); if (i >= 0) D.tt.splice(i, 1); t.trang_thai = prevSt; relast(t.ma_luot); render() } fail(e) });
    goZ()
  }

  /* ---------- TỪ ĐIỂN VACCINE (Hải 24-25/11): MỘT nút tra cứu mọi thứ về vaccine, lấy từ Thư viện đã duyệt ----------
   * Tab "Tìm vaccine": gõ tên, bệnh, nước sản xuất → hồ sơ: phác đồ, chống chỉ định, nguy cơ & đường lây, giá, khuyến mãi hôm nay, mẫu tư vấn, hỏi đáp & xử lý từ chối, tin sau tiêm.
   * Tab "Tư vấn mũi tiêm" (tuvan.js) thay tab "Theo tuổi" khi máy chủ đã có quy tắc được duyệt. Tab "Theo tuổi": nhập năm sinh / ngày sinh / tuổi → những vaccine tiêm được hiện tại (theo tuổi bắt đầu, kết thúc trong Phác đồ) kèm giá và khuyến mãi.
   * Danh sách = khu "Phác đồ & từ điển vaccine" (nếu đã nạp), không thì Bảng giá. Mở từ màn soạn tin thì có nút "Dùng cho tin nhắn" để tự điền đúng vaccine đó. */
  var LK = null, lkHost = null;
  var LK_AGES = [['', 'Mọi lứa tuổi', null, null], ['A', 'Sơ sinh (dưới 1 tháng)', 0, 30], ['B', '1 – 12 tháng', 30, 365], ['C', '1 – 2 tuổi', 365, 730], ['D', '2 – 9 tuổi', 730, 3285], ['E', '9 – 18 tuổi', 3285, 6570], ['F', 'Người lớn 18 – 50 tuổi', 6570, 18263], ['G', 'Trên 50 tuổi', 18263, 40000]];
  var LK_MODES = [['nam', 'Năm sinh', 'ví dụ 2024'], ['ngay', 'Ngày sinh', 'ví dụ 15/03/2024'], ['tuoi', 'Tuổi (năm)', 'ví dụ 35'], ['thang', 'Tháng tuổi', 'ví dụ 8']];
  function lkRows() {
    var pd = libRows('PHAC_DO'); if (pd.length) { var pn = {}; pd.forEach(function (r) { pn[String(r.d.ten_vaccine || '').trim().toLowerCase()] = 1 });
      return pd.map(function (r) { return { src: 'PD', id: 'pd' + r.id, name: r.d.ten_vaccine || '', benh: oneLine(r.d.phong_benh), d: r.d } }).concat(libRows('BANG_GIA').filter(function (r) { return r.vx && !pn[String(r.d.ten_vaccine || '').trim().toLowerCase()] }).map(function (r) { return { src: 'BG', vx: true, id: 'bg' + r.id, name: r.d.ten_vaccine || '', benh: oneLine(r.d.phong_benh), d: r.d } })) }
    return libRows('BANG_GIA').map(function (r) { return { src: 'BG', id: 'bg' + r.id, name: r.d.ten_vaccine || '', benh: oneLine(r.d.phong_benh), d: r.d } })
  }
  /* Tab "Theo tuổi": vaccine có nhiều dòng chỉ khác khoảng tuổi (ví dụ "Gardasil 9 (9-14t)" và "Gardasil 9 (15-45t)") gộp thành MỘT dòng; số mũi, khoảng cách lấy theo tuổi khách.
   * Chỉ gộp vaccine Hải đã xác nhận (27/11: Gardasil 9, Gardasil 4). Thêm tên gốc (chữ thường, bỏ phần ngoặc) vào LK_GOP khi Hải xác nhận thêm. */
  var LK_GOP = ['gardasil 9', 'gardasil 4'];
  function lkBase(r) { return String(r.name).replace(/\s*\(.*$/, '').trim().toLowerCase() }
  function lkRowsT() {
    var rows = lkRows(), by = {}, out = [];
    rows.forEach(function (r) { var b = lkBase(r); if (r.src === 'PD' && LK_GOP.indexOf(b) >= 0) (by[b] = by[b] || []).push(r) });
    rows.forEach(function (r) {
      var b = lkBase(r), ps = by[b]; if (!ps || ps.length < 2) { out.push(r); return } if (ps[0] !== r) return;
      ps = ps.slice().sort(function (x, y) { return pdAge(x).tu - pdAge(y).tu });
      var d = {}, k; for (k in ps[0].d) d[k] = ps[0].d[k];
      var kts = ps.map(function (x) { return pdAge(x).kt });
      d.ten_vaccine = String(r.name).replace(/\s*\(.*$/, '').trim(); d.tuoi_bat_dau_ngay = pdAge(ps[0]).tu; d.tuoi_ket_thuc_ngay = kts.some(function (x) { return x === null }) ? null : Math.max.apply(null, kts);
      d.do_tuoi = ps.map(function (x) { return lkPartLabel(x) }).join('; '); d.so_mui = ps.map(function (x) { return x.d.so_mui }).join(' hoặc '); d.khoang_cach_ngay = ''; d.noi_dung_tu_van = ps.map(function (x) { return nl(x.d.noi_dung_tu_van || '') }).filter(Boolean).join('\n');
      out.push({ src: 'PD', id: 'gop:' + b, name: d.ten_vaccine, benh: r.benh, d: d, parts: ps })
    });
    return out
  }
  function lkPartLabel(x) { var q = pdAge(x); return dayLabel(q.tu) + (q.kt != null ? ' đến dưới ' + dayLabel(q.kt + 1) : ' trở lên') + ': ' + oneLine(x.d.so_mui || '?') + ' mũi' }
  /* dòng gộp → dòng con hợp tuổi khách (null nếu chưa nhập tuổi hoặc tuổi nằm giữa hai khoảng) */
  function lkPart(row, pa) {
    if (!row.parts) return row; if (!pa || pa.err) return null;
    var hit = row.parts.filter(function (x) { return lkElig(x, pa.a) === 2 }); return hit.length === 1 ? hit[0] : null
  }
  function lkFind(id) { return lkRowsT().filter(function (r) { return r.id === id })[0] || lkRows().filter(function (r) { return r.id === id })[0] }
  function lkVac(row) {
    var ck = 'lk:' + row.id + '|' + LIB.at; if (VC[ck]) return VC[ck];
    var key = brandKey(row.name), groups = bgIndex().g.filter(function (g) { return g.keys.indexOf(key) >= 0 || g.bn.some(function (b) { return has(b, key) }) }), phr = phrasesOf(row.benh + ';' + (row.d.nhom_vaccine || ''));
    groups.forEach(function (g) { phrasesOf(g.short).forEach(function (p) { if (phr.indexOf(p) < 0) phr.push(p) }) });
    var htxt = nv(row.benh + ' ; ' + (row.d.nhom_vaccine || '')); ncList().forEach(function (r) { var b = nv(r.d.benh).trim(); if (b.length >= 3 && has(htxt, b) && phr.indexOf(b) < 0) phr.push(b) });   /* tên bệnh trong kho Nguy cơ nằm trong mô tả bệnh của vaccine (ví dụ "Não mô cầu" ⊂ "Viêm màng não mô cầu B+C") */
    return (VC[ck] = { id: 'lk:' + row.id, name: row.name, phr: phr, keys: [key], groups: groups, from: 'LK', group: groups[0] ? groups[0].short : shortName(row.benh) })
  }
  function lkGroup(row) { var V = lkVac(row); return V.group || shortName(row.benh) || 'Khác' }
  function lkPrice(row) { var key = brandKey(row.name); return libRows('BANG_GIA').filter(function (r) { return has(nv(r.d.ten_vaccine), key) }) }
  function lkKm(row, P) { var key = brandKey(row.name), out = []; P.km.forEach(function (g) { g.items.forEach(function (d) { if (has(nv(d.ten_sp), key)) out.push({ g: g, d: d }) }) }); return out }
  function lkAgeOk(row, a) { if (!a || a[2] == null) return true; var d = row.d, tu = Number(d.tuoi_bat_dau_ngay), kt = d.tuoi_ket_thuc_ngay == null ? null : Number(d.tuoi_ket_thuc_ngay); if (isNaN(tu)) return true; return tu < a[3] && (kt == null || kt >= a[2]) }
  /* văn bản mẫu hiển thị trong từ điển: có khách đang mở thì điền sẵn tên, Shop…; không thì biến {{…}} thành [mô tả] để nhân viên tự thay */
  function lkRaw(t) { var x = nl(t); if (S && host && S.t) { try { x = fill(x, cxS()) } catch (e) { } } return x.replace(/\{\{([A-Z0-9_]+)\}\}/g, function (m, k) { return '[' + (VARDESC[k] || k) + ']' }) }
  /* tuổi từ năm sinh / ngày sinh / tuổi → khoảng ngày [nhỏ nhất, lớn nhất] */
  function lkParseAge(mode, v) {
    v = String(v || '').trim(); if (!v) return null; var now = new Date(), y = now.getFullYear(), t0 = Date.UTC(y, now.getMonth(), now.getDate()), D1 = 86400000, m, n;
    if (mode === 'nam') { n = Number(v); if (!/^\d{4}$/.test(v) || n < 1900 || n > y) return { err: 'Năm sinh gồm 4 chữ số, từ 1900 đến ' + y + '.' }; return { a: [Math.max(0, Math.round((t0 - Date.UTC(n, 11, 31)) / D1)), Math.round((t0 - Date.UTC(n, 0, 1)) / D1)], label: 'sinh năm ' + n + ' (' + (y - n) + ' tuổi)', approx: true } }
    if (mode === 'ngay') { var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if (iso) v = +iso[3] + '/' + +iso[2] + '/' + iso[1]; m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v); if (!m) return { err: 'Nhập ngày sinh dạng 15/03/2024.' }; var b = Date.UTC(+m[3], +m[2] - 1, +m[1]); if (isNaN(b) || new Date(b).getUTCDate() !== +m[1] || b > t0) return { err: 'Ngày sinh không hợp lệ.' }; var d = Math.round((t0 - b) / D1); return { a: [d, d], label: 'sinh ' + v + ' · ' + dayLabel(d) } }
    n = Math.floor(Number(v.replace(',', '.'))); if (isNaN(n) || n < 0 || n > 120) return { err: 'Nhập một số từ 0 đến 120.' };
    if (mode === 'tuoi') return { a: [Math.round(n * 365.25), Math.round((n + 1) * 365.25) - 1], label: 'đã tròn ' + n + ' tuổi', approx: true };
    return { a: [Math.round(n * 30.4375), Math.round((n + 1) * 30.4375) - 1], label: 'đã tròn ' + n + ' tháng', approx: true }
  }
  function lkElig(row, a) { var q = pdAge(row); if (a[0] >= q.tu && (q.kt === null || a[1] <= q.kt)) return 2; return a[1] >= q.tu && (q.kt === null || a[0] <= q.kt) ? 1 : 0 }   /* 2 = chắc chắn, 1 = tùy ngày sinh */
  function lkKmNames() { var out = []; ctkmGroups().forEach(function (g) { if (!g.chung) g.items.forEach(function (d) { out.push(nv(d.ten_sp)) }) }); return out }
  function lkPriceMin(row) { var p = lkPrice(row).map(function (r) { return Number(r.d.gia) }).filter(function (n) { return n > 0 }); return p.length ? Math.min.apply(null, p) : null }
  /* hỏi đáp & xử lý từ chối: khu HOI_DAP (nhóm vaccine = tên vaccine/nhóm/bệnh, hoặc "Chung" cho mọi vaccine) */
  function lkFaq(row, V) {
    var out = []; libRows('HOI_DAP').forEach(function (r) {
      var d = r.d, n = nv(d.nhom_vaccine || ''), gen = !String(d.nhom_vaccine || '').trim() || ['chung', 'tat ca', 'moi vaccine', 'moi loai'].some(function (p) { return has(n, p) });
      var hit = !gen && (anyHas(n, V.phr) || anyHas(n, V.keys) || V.phr.some(function (p) { return has(n, p) }) || has(n, nv(row.d.nhom_vaccine || '').trim()) || has(n, nv(row.name).trim()));
      if (gen || hit) out.push({ gen: gen, d: d })
    });
    return out.sort(function (a, b) { return (a.gen ? 1 : 0) - (b.gen ? 1 : 0) })
  }
  function lookup(opts) {
    if (lkHost) return; opts = opts || {}; LK = { tab: opts.tab || 'tim', q: opts.q || '', age: '', benh: '', lim: 30, sel: null, fromSheet: !!(S && host), am: 'nam', av: '', done: {}, doneOpen: false, cp: {}, tv: { kh: opts.kh || null }, cu: false };
    if (opts.kh && opts.kh.ns) { LK.am = 'ngay'; LK.av = String(opts.kh.ns).slice(0, 10) }
    lkLock(true); lkHost = document.createElement('div'); lkHost.className = 'modal mm first'; lkHost.style.zIndex = 60; lkHost.onclick = function (e) { if (e.target === lkHost) lkClose() }; document.body.appendChild(lkHost);
    document.addEventListener('keydown', lkKey); setTimeout(function () { if (lkHost) lkHost.classList.remove('first') }, 450); loadLib(); lkDraw(); tvTai()
  }
  /* 24/12: Tư vấn mũi tiêm (tuvan.js, chỉ tải khi mở từ điển). Quy tắc lấy từ máy chủ; chưa có hoặc bác sĩ chưa duyệt thì tab thứ hai vẫn là "Theo tuổi" như cũ. */
  var TVN = null;
  function tvNap() { return TVN || (TVN = new Promise(function (ok, loi) { if (window.TVTIEM) return ok(); var e = document.createElement('script'); e.src = 'tuvan.js?v=20261224a'; e.onload = ok; e.onerror = function () { TVN = null; e.remove(); loi() }; document.head.appendChild(e) })) }
  function tvTai(lai) { return tvNap().then(function () { return TVTIEM.tai(rpc, ME && ME.ma_tk, lai) }).then(function () { if (lkHost && LK && !lai && TVTIEM.duoc() && !LK.sel) lkDraw() }, function () { }) }
  function tvCo() { return !!(window.TVTIEM && TVTIEM.duoc()) }
  function tvVe() {
    TVTIEM.ve({ host: lkHost, S: LK.tv, asm: !!(ME && ME.vai_tro === 'ASM'), head: lkHead, bind: lkBindHead, nv: nv, has: has, esc: esc, ic: ic, money: money, dmy: dmy, rows: libRows, ctkm: ctkmGroups, nc: ncList, ncText: ncText, copy: copy, toast: toast, rpc: rpc, rid: rid, fail: fail, hoi: hoi,
      tai: function () { return tvTai(true) },
      hoSo: function (f) { var r = lkRowsT().filter(function (x) { return f(x.name) })[0]; if (!r) return false; LK.sel = r.id; lkDraw(); var nb = lkHost.querySelector('.mbody'); if (nb) nb.scrollTop = 0; return true },
      cu: function (t) { LK.cu = true; if (t.av) { LK.am = t.am; LK.av = t.av } lkDraw() } })
  }
  var LKY = 0, LKN = 0;
  function lkLock(on) {
    var b = document.body;
    if (on) { if (LKN++ > 0) return; var sw = Math.max(0, window.innerWidth - document.documentElement.clientWidth); LKY = window.pageYOffset || 0; b.style.position = 'fixed'; b.style.top = (-LKY) + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%'; if (sw) b.style.paddingRight = sw + 'px' }
    else { if (LKN === 0 || --LKN > 0) return; b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = ''; b.style.width = ''; b.style.paddingRight = ''; window.scrollTo(0, LKY) }
  }
  function lkClose() { document.removeEventListener('keydown', lkKey); if (lkHost) lkHost.remove(); lkHost = null; LK = null; lkLock(false) }
  function lkKey(e) { if (e.key === 'Escape' && lkHost) { if (LK.sel) { LK.sel = null; lkDraw() } else lkClose() } }
  function lkDraw() {
    if (!lkHost || !LK) return; var b = lkHost.querySelector('.mbody'), top = b ? b.scrollTop : 0; if (LK.sel) lkDetail(); else if (LK.tab === 'tuoi') { if (tvCo() && !LK.cu) { tvVe(); return } lkAgeView() } else lkList(); if (top && !LK.sel) { var nb = lkHost.querySelector('.mbody'); if (nb) nb.scrollTop = top }
  }
  function lkHead(sub) {
    return '<div class="mhd"><div class="mtop"><div class="mav">' + ic('book') + '</div><div class="mtt"><div class="t1">Từ điển vaccine</div><div class="t2">' + esc(sub) + '</div></div><button class="mclose" id="lx" style="order:-1" aria-label="Quay lại">' + ic('back') + '</button></div>' +
      '<div class="mseg" role="tablist"><button role="tab" aria-selected="' + (LK.tab === 'tim') + '" class="' + (LK.tab === 'tim' ? 'on' : '') + '" data-lt="tim">' + ic('search') + 'Tìm vaccine</button><button role="tab" aria-selected="' + (LK.tab === 'tuoi') + '" class="' + (LK.tab === 'tuoi' ? 'on' : '') + '" data-lt="tuoi">' + (tvCo() ? ic('shield') + 'Tư vấn mũi tiêm' : ic('clock') + 'Theo tuổi') + '</button></div></div>'
  }
  function lkBindHead() {
    lkHost.querySelector('#lx').onclick = lkClose;
    [].slice.call(lkHost.querySelectorAll('[data-lt]')).forEach(function (b) { b.onclick = function () { LK.tab = b.dataset.lt; LK.cu = false; LK.lim = 30; lkDraw(); var nb = lkHost.querySelector('.mbody'); if (nb) nb.scrollTop = 0 } });
    [].slice.call(lkHost.querySelectorAll('[data-lk]')).forEach(function (b) { b.onclick = function () { LK.sel = b.dataset.lk; lkDraw(); var nb = lkHost.querySelector('.mbody'); if (nb) nb.scrollTop = 0 } })
  }
  function lkSubline(rows) { var pdOn_ = rows.length && rows[0].src === 'PD'; return LIB.rows ? rows.length + ' vaccine' + (pdOn_ ? ' · phác đồ, giá, khuyến mãi, tư vấn' : ' · từ Bảng giá (chưa nạp phác đồ)') : 'Đang tải…' }
  function lkList() {
    var rows = lkRows(), q = fk(LK.q.trim()), qt = q ? q.split(/\s+/) : [], ageSel = LK_AGES.filter(function (a) { return a[0] === LK.age })[0], groups = {}, order = [];
    rows.forEach(function (r) { var g = lkGroup(r); if (!groups[g]) { groups[g] = 0; order.push(g) } groups[g]++ }); order.sort(function (a, b) { return a.localeCompare(b, 'vi') });
    var list = rows.filter(function (r) { return (!LK.benh || lkGroup(r) === LK.benh) && lkAgeOk(r, ageSel) && (!qt.length || (function (hay) { return qt.every(function (t) { return hay.indexOf(t) >= 0 }) })(fk(r.name + ' ' + r.benh + ' ' + (r.d.nuoc_sx || '') + ' ' + (r.d.nhom_vaccine || '') + ' ' + lkGroup(r)))) });
    list.sort(function (a, b) { return lkGroup(a).localeCompare(lkGroup(b), 'vi') || a.name.localeCompare(b.name, 'vi') });
    var more = list.length > LK.lim, shown = list.slice(0, LK.lim);
    var h = '<div class="msheet">' + lkHead(lkSubline(rows)) + '<div class="mbody">' +
      '<div class="msearch">' + ic('search') + '<input id="lq" placeholder="Tên vaccine, bệnh, nước sản xuất… (ví dụ Bexsero, HPV, Bỉ)" value="' + esc(LK.q) + '" aria-label="Tìm vaccine"></div>' +
      '<div class="lkf"><select id="la" aria-label="Lứa tuổi">' + LK_AGES.map(function (a) { return '<option value="' + a[0] + '"' + (a[0] === LK.age ? ' selected' : '') + '>' + esc(a[1]) + '</option>' }).join('') + '</select><select id="lb" aria-label="Nhóm bệnh"><option value="">Mọi nhóm bệnh</option>' + order.map(function (g) { return '<option value="' + esc(g) + '"' + (g === LK.benh ? ' selected' : '') + '>' + esc(g.slice(0, 46)) + ' (' + groups[g] + ')</option>' }).join('') + '</select></div>';
    if (LIB.loading && !LIB.rows) h += skeleton();
    else if (!rows.length) h += '<div class="mwarn"><b>Chưa có dữ liệu để tra cứu.</b> ASM nạp Bảng giá hoặc "Phác đồ & từ điển vaccine" ở mục Thư viện thì danh sách sẽ hiện ở đây.</div>';
    else h += '<div class="mnote"><span>' + list.length + ' kết quả. Chạm vào vaccine để xem hồ sơ.</span></div><div class="mlist">' + (shown.length ? shown.map(function (r) { return lkCard(r) }).join('') + (more ? '<button class="abt o" id="lmore2">Hiện thêm (' + (list.length - LK.lim) + ')</button>' : '') : '<div class="mwarn">Không có vaccine phù hợp bộ lọc.</div>') + '</div>';
    h += '</div></div>'; lkHost.innerHTML = h; lkBindHead();
    var li = lkHost.querySelector('#lq'); li.oninput = function () { LK.q = li.value; LK.lim = 30; var pos = li.selectionStart; lkDraw(); var n = lkHost.querySelector('#lq'); n.focus(); n.setSelectionRange(pos, pos) };
    var sa = lkHost.querySelector('#la'); sa.onchange = function () { LK.age = sa.value; LK.lim = 30; lkDraw() }; var sb = lkHost.querySelector('#lb'); sb.onchange = function () { LK.benh = sb.value; LK.lim = 30; lkDraw() };
    var lm = lkHost.querySelector('#lmore2'); if (lm) lm.onclick = function () { LK.lim += 30; lkDraw() }
  }
  function lkCard(r, extra) {
    var d = r.d, age = r.parts ? d.so_mui + ' mũi, theo tuổi' : d.do_tuoi || '', pm = r.src === 'PD' || r.src === 'BG' ? lkPriceMin(r) : null, tags = (d.nuoc_sx ? '<span class="mp">' + esc(d.nuoc_sx) + '</span>' : '') + (age ? '<span class="mp ro">' + esc(age.slice(0, 40)) + '</span>' : '') + (extra || '');
    return '<button class="mcard" data-lk="' + esc(r.id) + '"><div class="mc1"><b>' + esc(r.name) + '</b>' + ic('chev') + '</div><div class="mnote" style="margin-top:-2px"><span>' + esc(lkGroup(r).slice(0, 60)) + '</span></div>' + (tags ? '<div class="mtags">' + tags + '</div>' : '') + '</button>'
  }
  /* Tab "Theo tuổi": bé/khách ở tuổi này tiêm được những vaccine nào hiện tại */
  function lkAgeView() {
    var rows = lkRowsT().filter(function (r) { return !r.vx }), pdOn_ = rows.length && rows[0].src === 'PD', pa = lkParseAge(LK.am, LK.av), mode = LK_MODES.filter(function (m) { return m[0] === LK.am })[0];
    var h = '<div class="msheet">' + lkHead(lkSubline(rows)) + '<div class="mbody"><div class="lkage"><select id="lam" aria-label="Cách nhập tuổi">' + LK_MODES.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === LK.am ? ' selected' : '') + '>' + esc(m[1]) + '</option>' }).join('') + '</select>' + (LK.am === 'ngay' ? '<input id="lav" type="date" min="1900-01-01" max="' + lkIso(new Date()) + '" value="' + esc(LK.av) + '" aria-label="Ngày sinh">' : '<input id="lav" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" placeholder="' + esc(mode[2]) + '" value="' + esc(LK.av) + '" aria-label="' + esc(mode[1]) + '" autocomplete="off">') + '</div>' + lkDoneBox(rows, pdOn_, pa);
    h += '<div id="lkres">' + lkAgeBody(rows, pdOn_, pa) + '</div></div></div>'; lkHost.innerHTML = h; lkBindHead();
    var am = lkHost.querySelector('#lam'); am.onchange = function () { LK.am = am.value; LK.av = ''; lkDraw(); var n = lkHost.querySelector('#lav'); if (n) n.focus() };
    LK.pa = pa; var rs = lkHost.querySelector('#lkres'); if (rs) rs.onclick = function (e) { var b = e.target.closest ? e.target.closest('[data-lk]') : null; if (b) { LK.sel = b.getAttribute('data-lk'); lkDraw(); var nb = lkHost.querySelector('.mbody'); if (nb) nb.scrollTop = 0 } };
    var av = lkHost.querySelector('#lav'), tm = null, upd = function () { LK.av = av.value; var pa2 = lkParseAge(LK.am, LK.av); LK.pa = pa2; var r = lkHost.querySelector('#lkres'); if (r) r.innerHTML = lkAgeBody(lkRowsT(), true, pa2); lkDoneRefresh(pa2) };
    av.oninput = function () { clearTimeout(tm); tm = setTimeout(upd, 250) }; av.onchange = function () { clearTimeout(tm); upd() };
    var dn = lkHost.querySelector('#lkdone'); if (dn) { dn.ontoggle = function () { LK.doneOpen = dn.open }; dn.onchange = function (e) { lkDoneChange(e.target, upd) } }
    if (!LK.av && !LK.sel && LK.tab === 'tuoi' && LK.am !== 'ngay') av.focus()
  }
  function lkIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function lkTok(benh) { return String(benh || '').split(/[;,\/+\n]|\s-\s/).map(function (x) { return { k: nv(x).trim(), t: x.trim() } }).filter(function (x) { return x.k.length > 2 }) }
  function lkDoneSet(rows) { var o = {}; rows.forEach(function (r) { if (LK.done[r.id]) lkTok(r.benh).forEach(function (x) { o[x.k] = 1 }) }); return o }
  function lkOverlap(r, dset) { var tk = lkTok(r.benh), hit = tk.filter(function (x) { return dset[x.k] }); return hit.length ? { full: hit.length === tk.length, names: hit.map(function (x) { return x.t }) } : null }
  /* ---- số mũi & lịch mũi tiếp theo (đọc từ cột so_mui, khoang_cach_ngay của Phác đồ; chỉ tính ngày khi cách viết rõ ràng) ---- */
  function lkSoMui(v) {
    v = String(v == null ? '' : v).trim(); var m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(v);
    if (m) return { n: Math.min(6, +(m[2] || m[1])), amb: !!m[2] && m[2] !== m[1] };
    var all = [], re = /(\d+)\s*(?:mũi|liều|\()/g, x; while ((x = re.exec(v))) all.push(+x[1]);
    if (!all.length) { var f = /(\d+)/.exec(v); return { n: Math.min(6, f ? +f[1] : 1), amb: true } }
    return { n: Math.min(6, Math.max.apply(null, all)), amb: all.some(function (a) { return a !== all[0] }) }
  }
  function lkGaps(row, n) {
    var t = oneLine(row.d.khoang_cach_ngay || ''); if (n < 2 || !t) return null;
    var lab = /^(Lịch cơ bản|PĐ tiêu chuẩn|Lịch thường quy)\s*:\s*/i.exec(t); if (lab) t = t.slice(lab[0].length).split(';')[0].trim();
    else if (/[;]|hoặc|\(\s*[<>=]|\d\s*[mt]\b/.test(t)) return null;
    var m = /^(\d+(?:\s*-\s*\d+)+)\s*(tháng|ngày)/.exec(t), nums, i, g = [];
    if (m) {
      nums = m[1].split(/\s*-\s*/).map(Number);
      if (nums[0] === 0) { if (nums.length !== n) return null; for (i = 1; i < nums.length; i++) g.push([nums[i] - nums[i - 1], m[2]]); return g }
      if (nums.length !== n - 1) return null; return nums.map(function (x) { return [x, m[2]] })
    }
    m = /^(?:cách\s*)?(\d+)\s*(ngày|tháng)/.exec(t); if (!m) return null;
    for (i = 1; i < n; i++) g.push([+m[1], m[2]]); return g
  }
  function lkAddGap(d, gp) { var x = new Date(d.getTime()); if (gp[1] === 'tháng') x.setMonth(x.getMonth() + gp[0]); else x.setDate(x.getDate() + gp[0]); return x }
  function lkFmtD(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() }
  function lkDoseInfo(row, st) {
    if (row.parts) {
      var pt = lkPart(row, LK.pa), all = row.parts.map(lkPartLabel).join('; ');
      if (!pt) { var mx = Math.max.apply(null, row.parts.map(function (x) { return lkSoMui(x.d.so_mui).n })), got0 = Object.keys(st.m).filter(function (k) { return +k >= 1 && +k <= mx }).length; return { html: '<b>Đã chọn ' + got0 + ' mũi.</b> Số mũi theo tuổi: ' + esc(all) + '. <span class="meta">' + (LK.pa && !LK.pa.err ? 'Tuổi khách hiện nằm ngoài hoặc giữa các khoảng tuổi này: số mũi tính theo tuổi lúc tiêm mũi 1, bác sĩ xác nhận.' : 'Nhập tuổi hoặc ngày sinh của khách ở trên để tính đúng số mũi và mũi tiếp theo.') + '</span>', short: 'đã chọn ' + got0 + ' mũi · số mũi theo tuổi', n: mx } }
      var inf0 = lkDoseInfo(pt, st); inf0.html = '<span class="meta">Theo tuổi khách: ' + esc(lkPartLabel(pt)) + '. Phác đồ tính theo tuổi lúc tiêm mũi 1; khách bắt đầu ở khoảng tuổi khác thì bác sĩ xác nhận.</span><br>' + inf0.html; return inf0
    }
    var sm = lkSoMui(row.d.so_mui), n = sm.n, got = Object.keys(st.m).map(Number).filter(function (k) { return k >= 1 && k <= n }), c = got.length;
    var gaps = sm.amb ? null : lkGaps(row, n), txt = '', short = '';
    if (c >= n) { txt = '<b>Đã đủ ' + n + ' mũi</b> theo phác đồ.' + (/nhắc/i.test(row.d.khoang_cach_ngay || '') ? ' ' + esc(oneLine(row.d.khoang_cach_ngay)) : ''); short = 'đã tiêm đủ ' + n + ' mũi' }
    else {
      var nx = 1; while (st.m[nx]) nx++; short = 'đã tiêm ' + c + '/' + n + ' · còn mũi ' + nx;
      txt = '<b>Đã tiêm ' + c + '/' + n + ' mũi. Mũi tiếp theo: mũi ' + nx + '.</b>';
      if (nx === 1) txt += ' Chưa tiêm mũi nào.';
      else if (gaps && gaps[nx - 2]) {
        var gp = gaps[nx - 2], gtxt = gp[0] + ' ' + gp[1];
        if (st.d) { var ld = new Date(st.d + 'T00:00:00'), due = lkAddGap(ld, gp), late = due.getTime() < Date.now(); txt += ' Cách mũi trước ' + esc(gtxt) + ': <b>' + (late ? 'đã đến hạn từ ' : 'từ ') + esc(lkFmtD(due)) + '</b> (dự kiến, bác sĩ xác nhận).'; short += late ? ' · đã đến hạn' : ' · từ ' + lkFmtD(due) }
        else txt += ' Cách mũi trước ' + esc(gtxt) + '. Chọn ngày tiêm mũi gần nhất để tính ngày.'
      } else if (c) txt += ' Khoảng cách tùy phác đồ, xem mô tả phía trên.'
    }
    if (sm.amb) txt += ' <span class="meta">Số mũi tùy độ tuổi hoặc lịch, hãy đối chiếu phác đồ phía trên.</span>';
    return { html: txt, short: short, n: n }
  }
  function lkDosePanel(row) {
    var st = LK.done[row.id], inf = lkDoseInfo(row, st), d = (lkPart(row, LK.pa) || row).d, n = inf.n, chips = '';
    for (var k = 1; k <= n; k++) chips += '<label class="lkchip"><input type="checkbox" data-m="' + k + '"' + (st.m[k] ? ' checked' : '') + '>Mũi ' + k + '</label>';
    return '<div class="lkdp" data-p="' + esc(row.id) + '"><div class="lkdi">' + (d.noi_dung_tu_van ? '<div>' + esc(oneLine(d.noi_dung_tu_van)) + '</div>' : '') + (d.khoang_cach_ngay ? '<div class="meta">Khoảng cách: ' + esc(oneLine(d.khoang_cach_ngay)) + '</div>' : '') + '</div>' +
      '<div class="lkch"><span class="meta">Mũi đã tiêm:</span>' + chips + '</div>' +
      '<label class="lkdt"><span class="meta">Ngày tiêm mũi gần nhất (nếu biết)</span><input type="date" data-dd max="' + lkIso(new Date()) + '" value="' + esc(st.d || '') + '"></label>' +
      '<div class="lkres2">' + inf.html + '</div></div>'
  }
  function lkDoneChange(el, upd) {
    if (!el || !el.getAttribute) return; var dn = lkHost.querySelector('#lkdone'), pn = el.closest ? el.closest('.lkdp') : null;
    if (el.hasAttribute('data-d')) {
      var id = el.getAttribute('data-d'), row = lkFind(id);
      if (el.checked && row) LK.done[id] = { m: {}, d: '' }; else delete LK.done[id];
      var bx = dn.querySelector('#lkdl'); bx.innerHTML = lkDoneList(lkRowsT(), LK.pa); bx.scrollTop = 0;
      var n = Object.keys(LK.done).length, sm = dn.querySelector('summary b'); if (sm) sm.textContent = 'Khách đã tiêm vaccine nào?' + (n ? ' (' + n + ')' : ''); upd(); return
    }
    if (pn && (el.hasAttribute('data-m') || el.hasAttribute('data-dd'))) {
      var pid = pn.getAttribute('data-p'), st = LK.done[pid], rw = lkFind(pid); if (!st || !rw) return;
      if (el.hasAttribute('data-m')) { var k = +el.getAttribute('data-m'); if (el.checked) st.m[k] = 1; else delete st.m[k] } else st.d = el.value || '';
      var inf2 = lkDoseInfo(rw, st); pn.querySelector('.lkres2').innerHTML = inf2.html; var sd = dn.querySelector('.lkds[data-s="' + pid + '"]'); if (sd) sd.textContent = inf2.short; upd()
    }
  }
  function lkDoneList(rows, pa) {
    var ok = pa && !pa.err ? function (r) { return lkElig(r, pa.a) > 0 } : function () { return true };
    var base = lkBase;
    function item(r) {
      var st = LK.done[r.id], rg = '';
      if (pa && !pa.err && !ok(r)) {
        var sib = rows.filter(function (x) { return x.id !== r.id && base(x) === base(r) && ok(x) });
        rg = '<small class="lkrg">Lịch theo tuổi: ' + esc(oneLine(r.d.do_tuoi || '').slice(0, 60)) + (sib.length ? '. Khách này dùng: <b>' + esc(sib.map(function (x) { return x.name }).join(', ')) + '</b>' : '') + '</small>'
      }
      return '<label class="lkit"><input type="checkbox" data-d="' + esc(r.id) + '"' + (st ? ' checked' : '') + '><span><b>' + esc(r.name) + '</b><small class="lkds" data-s="' + esc(r.id) + '">' + (st ? esc(lkDoseInfo(r, st).short) : '') + '</small>' + rg + '</span></label>' + (st ? lkDosePanel(r) : '')
    }
    function group(list) { var by = {}, ord = []; list.forEach(function (r) { var g = oneLine(r.d.nhom_vaccine) || 'Khác'; if (!by[g]) { by[g] = []; ord.push(g) } by[g].push(r) }); return ord.map(function (g) { return '<div class="mh" style="margin-top:8px">' + esc(g) + '</div>' + by[g].map(item).join('') }).join('') }
    var sel = rows.filter(function (r) { return LK.done[r.id] }), rest = rows.filter(function (r) { return !LK.done[r.id] }), a = rest.filter(ok), b = rest.filter(function (r) { return !ok(r) });
    return (sel.length ? '<div class="mh lkpin">Đã chọn (' + sel.length + ')</div>' + sel.map(item).join('') : '') + group(a) + (b.length ? '<details class="lkt" style="margin-top:10px"><summary><b>Chỉ dùng khi khách đã tiêm hồi nhỏ (' + b.length + ')</b><small>Lịch riêng theo tuổi nhỏ, khách này đã quá tuổi. Mỗi dòng ghi khoảng tuổi và loại đang dùng được</small></summary><div style="padding:0 10px 10px">' + group(b) + '</div></details>' : '')
  }
  function lkDoneRefresh(pa) {
    var box = lkHost && lkHost.querySelector('#lkdl'); if (!box) return; var sig = pa && !pa.err ? pa.a.join(',') : ''; if (sig === LK.dsig) return; LK.dsig = sig; box.innerHTML = lkDoneList(lkRowsT(), pa)
  }
  function lkDoneBox(rows, on, pa) {
    if (!on) return ''; var n = Object.keys(LK.done).length; LK.dsig = pa && !pa.err ? pa.a.join(',') : '';
    return '<details class="lkt" id="lkdone"' + (LK.doneOpen ? ' open' : '') + '><summary><b>Khách đã tiêm vaccine nào?' + (n ? ' (' + n + ')' : '') + '</b><small>Tích vaccine đã tiêm, chọn các mũi đã tiêm để loại trừ và xem mũi tiếp theo</small></summary><div id="lkdl" style="padding:0 10px 10px;max-height:340px;overflow:auto">' + lkDoneList(rows, pa) + '</div></details>'
  }
  function lkAgeBody(rows, pdOn_, pa) {
    var h = '';
    if (LIB.loading && !LIB.rows) h += skeleton();
    else if (!pdOn_) h += '<div class="mwarn"><b>Chưa nạp "Phác đồ & từ điển vaccine".</b> ASM nạp ở mục Thư viện thì mới tra được vaccine theo tuổi.</div>';
    else if (!pa) h += '<div class="mnote"><span>Nhập năm sinh, ngày sinh, tuổi hoặc tháng tuổi để xem vaccine tiêm được hiện tại, kèm giá và khuyến mãi hôm nay.</span></div>';
    else if (pa.err) h += '<div class="mwarn">' + esc(pa.err) + '</div>';
    else {
      var kmN = lkKmNames(), a = pa.a, by = {}, ord = [], offBy = {}, offOrd = [], soon = [], total = 0, offN = 0;
      var gAuto = {}; pdGroups().forEach(function (g) { gAuto[g.key] = g.auto });
      var dset = lkDoneSet(rows), doneL = rows.filter(function (r) { return LK.done[r.id] }), ovL = [];
      rows.forEach(function (r) {
        if (LK.done[r.id]) return;
        var nm = oneLine(r.d.nhom_vaccine) || shortName(r.benh) || 'Khác', key = nv(nm).trim(), auto = gAuto[key] !== false, e = lkElig(r, a);
        var ov = (e && auto) ? lkOverlap(r, dset) : null; if (ov) { ovL.push({ r: r, ov: ov }); return }
        if (e) { var tgt = auto ? by : offBy, o = auto ? ord : offOrd; if (!tgt[nm]) { tgt[nm] = []; o.push(nm) } tgt[nm].push({ r: r, e: e }); if (auto) total++; else offN++ }
        else if (auto) { var q = pdAge(r); if (q.tu > a[1] && q.tu - a[1] <= 45) soon.push(r) }
      });
      var card = function (x) {
        var pm = lkPriceMin(x.r), km = kmN.some(function (n) { return has(n, brandKey(x.r.name)) });
        return lkCard(x.r, (pm ? '<span class="mp gr">từ ' + esc(money(pm)) + '</span>' : '') + (km ? '<span class="mp or">Có khuyến mãi</span>' : '') + (x.e === 1 ? '<span class="mp zero">tùy ngày sinh</span>' : '') + (/^shingrix|mẹ bầu/i.test(x.r.name) ? '<span class="mp or">theo chỉ định</span>' : ''))
      };
      h += '<div class="tcard"><div class="tctop"><div class="tt">Khách ' + esc(pa.label) + '</div></div><div class="mtags"><span class="mp gr">' + total + ' vaccine tiêm được hiện tại</span>' + (ord.length ? '<span class="mp">' + ord.length + ' nhóm</span>' : '') + '</div></div>';
      if (pa.approx && LK.am === 'nam') h += '<div class="mnote"><span>Chỉ biết năm sinh nên có vaccine ghi "tùy ngày sinh". Nhập ngày sinh để chính xác.</span></div>';
      h += ord.length ? ord.map(function (nm) { return '<section><div class="mh">' + esc(nm) + ' (' + by[nm].length + ')</div><div class="mlist">' + by[nm].map(card).join('') + '</div></section>' }).join('') : '<div class="mwarn">Chưa có vaccine nào trong phác đồ phù hợp tuổi này.</div>';
      if (doneL.length) h += '<section><div class="mh">Khách đã tiêm (' + doneL.length + ')</div><div class="mlist">' + doneL.map(function (r) { return lkCard(r, '<span class="mp zero">' + esc(lkDoseInfo(r, LK.done[r.id]).short) + '</span>') }).join('') + '</div></section>';
      if (ovL.length) h += '<section><div class="mh">Trùng bệnh với vaccine đã tiêm (' + ovL.length + ')</div><div class="mnote"><span>Cùng phòng bệnh với vaccine khách đã tiêm. App chưa biết khách đã tiêm mấy mũi, nên bác sĩ quyết định tiêm tiếp, tiêm nhắc hay đổi loại.</span></div><div class="mlist">' + ovL.map(function (x) { return lkCard(x.r, '<span class="mp or">' + (x.ov.full ? 'Trùng toàn bộ: ' : 'Trùng một phần: ') + esc(x.ov.names.slice(0, 3).join(', ')) + '</span>') }).join('') + '</div></section>';
      if (soon.length) h += '<section><div class="mh">Sắp đến tuổi (trong 45 ngày)</div><div class="mlist">' + soon.map(function (r) { return lkCard(r) }).join('') + '</div></section>';
      if (offN) h += '<details class="lkt"><summary><b>Tiêm theo chỉ định riêng (' + offN + ')</b><small>Dại, uốn ván, thương hàn, tả, zona, RSV người lớn… không tự gợi ý theo tuổi, nhưng vẫn tra được</small></summary><div style="padding:0 10px 10px"><div class="mlist">' + offOrd.map(function (nm) { return offBy[nm].map(card).join('') }).join('') + '</div></div></details>';
      h += '<div class="mnote"><span>Dựa trên tuổi bắt đầu, kết thúc trong phác đồ đã duyệt. Bác sĩ quyết định chỉ định cuối cùng.</span></div>'
    }
    return h
  }
  function lkSec(title, body, id) { return body ? '<section' + (id ? ' id="' + id + '"' : '') + '><div class="mh">' + esc(title) + '</div>' + body + '</section>' : '' }
  function lkTpl(o, k) { var t = lkRaw(o.text); LK.cp[k] = t; return '<details class="lkt"><summary><b>' + esc(o.ten) + '</b><small>' + esc(oneLine(t).slice(0, 120)) + '…</small></summary><div class="lkx">' + esc(t).replace(/\n/g, '<br>') + '</div><button class="mlink" data-cp="' + k + '">Sao chép nội dung</button></details>' }
  function lkSummary(row, P, price, km) {
    var d = row.d, L = [row.name + ' – ' + (row.benh || '')]; if (d.do_tuoi) L.push('Độ tuổi: ' + d.do_tuoi); if (d.nuoc_sx) L.push('Nước SX: ' + d.nuoc_sx); if (d.noi_dung_tu_van) L.push('Phác đồ: ' + oneLine(d.noi_dung_tu_van));
    if (P.nc[0]) L.push('Nguy cơ: ' + oneLine(P.nc[0].d.nguy_co).slice(0, 200)); if (price.length) L.push('Giá: ' + price.map(function (r) { return money(r.d.gia) }).join(' / ')); if (km.length) L.push('Khuyến mãi: ' + km.slice(0, 3).map(function (x) { return itemLine(x.d, false, false).replace(/^- /, '') }).join('; '));
    return L.join('\n')
  }
  function lkDetail() {
    var row = lkFind(LK.sel); if (!row) { LK.sel = null; lkDraw(); return }
    var V = lkVac(row), P = profile(V), d = row.d, price = lkPrice(row), km = lkKm(row, P), faq = lkFaq(row, V), has_ = function (v) { return v != null && String(v).trim() !== '' }; LK.cp = {};
    var tu = has_(d.tuoi_bat_dau_ngay) ? Number(d.tuoi_bat_dau_ngay) : null, kt = has_(d.tuoi_ket_thuc_ngay) ? Number(d.tuoi_ket_thuc_ngay) : null, infer = /tự suy/.test(d.ghi_chu || '');
    var age = '';
    if (d.do_tuoi) age += '<div><b>Độ tuổi chỉ định:</b> ' + esc(d.do_tuoi) + '</div>';
    if (tu != null) age += '<div><b>Từ</b> ' + esc(dayLabel(tu)) + (/tuổi$/.test(dayLabel(tu)) ? '' : ' tuổi') + (kt != null ? ' <b>đến</b> ' + esc(dayLabel(kt)) : ' <b>trở lên</b>') + (infer && kt != null ? ' <span class="mp or">tuổi kết thúc tự suy, chờ bác sĩ</span>' : '') + '</div>';
    if (d.noi_dung_tu_van) age += '<div style="margin-top:6px"><b>Phác đồ tham khảo:</b><br>' + esc(nl(d.noi_dung_tu_van)).replace(/\n/g, '<br>') + '</div>';
    if (d.so_mui) age += '<div><b>Số mũi:</b> ' + esc(d.so_mui) + '</div>'; if (d.khoang_cach_ngay) age += '<div><b>Khoảng cách mũi:</b> ' + esc(d.khoang_cach_ngay) + '</div>';
    var pro = ''; if (d.chong_chi_dinh) pro += '<div><b>Chống chỉ định / thận trọng:</b> ' + esc(d.chong_chi_dinh) + '</div>'; if (d.phan_ung) pro += '<div><b>Phản ứng sau tiêm thường gặp:</b> ' + esc(d.phan_ung) + '</div>'; if (d.luu_y) pro += '<div><b>Lưu ý khi tiêm:</b> ' + esc(d.luu_y) + '</div>'; if (d.nhom_vaccine) pro += '<div><b>Nhóm vaccine:</b> ' + esc(d.nhom_vaccine) + '</div>';
    var nc = P.nc.map(function (r) { var x = r.d; return '<div class="lkb"><b>' + esc(x.benh) + '</b><div>' + esc(oneLine(x.nguy_co)) + '</div>' + (x.lay_qua ? '<div><b>Lây qua:</b> ' + esc(oneLine(x.lay_qua)) + '</div>' : '') + (x.trieu_chung ? '<div><b>Triệu chứng:</b> ' + esc(oneLine(x.trieu_chung)) + '</div>' : '') + (x.mua_vung ? '<div><b>Mùa & vùng:</b> ' + esc(oneLine(x.mua_vung)) + '</div>' : '') + (x.diem_can_nho ? '<div><b>Cần nhớ:</b> ' + esc(oneLine(x.diem_can_nho)) + '</div>' : '') + '</div>' }).join('');
    var gia = price.map(function (r) { return '<div class="lkr"><span>' + esc(r.d.ten_vaccine) + '</span><b>' + esc(money(r.d.gia)) + '</b></div>' }).join('') + (price[0] && (price[0].d.tu_ngay || price[0].d.den_ngay) ? '<div class="meta">Kỳ áp dụng: ' + esc(dmy(price[0].d.tu_ngay)) + ' – ' + esc(dmy(price[0].d.den_ngay)) + '</div>' : '');
    var kmh = km.map(function (x) { return '<div class="lkb"><b>' + esc(x.g.title) + '</b><div>' + esc(itemLine(x.d, false, false).replace(/^- /, '')) + '</div>' + (x.d.ghi_chu ? '<div class="meta">' + esc(oneLine(x.d.ghi_chu)) + '</div>' : '') + '<div class="meta">Áp dụng đến ' + esc(dmy(x.g.den)) + '</div></div>' }).join('');
    var tv = P.tv.map(function (o, i) { return lkTpl(o, 'tv' + i) }).join(''), st = P.st.map(function (o, i) { return lkTpl(o, 'st' + i) }).join('');
    var refuse = faq.filter(function (x) { return /tu choi|do dap|ngai|khong muon/.test(fk(x.d.loai || '')) }), qa = faq.filter(function (x) { return refuse.indexOf(x) < 0 });
    var fqItem = function (x, k) { var t = lkRaw(x.d.tra_loi) + (x.d.luu_y ? '\n(Lưu ý: ' + nl(x.d.luu_y) + ')' : ''); LK.cp[k] = lkRaw(x.d.tra_loi); return '<details class="lkt"><summary><b>' + esc(oneLine(x.d.tinh_huong)) + '</b><small>' + (x.gen ? 'Dùng chung mọi vaccine · ' : '') + esc(oneLine(lkRaw(x.d.tra_loi)).slice(0, 100)) + '…</small></summary><div class="lkx">' + esc(t).replace(/\n/g, '<br>') + (x.d.nguon ? '<div class="meta" style="margin-top:6px">Nguồn: ' + esc(oneLine(x.d.nguon)) + '</div>' : '') + '</div><button class="mlink" data-cp="' + k + '">Sao chép câu trả lời</button></details>' };
    var hd = (refuse.length ? '<div class="mh mh2">Khi khách từ chối, do dự (' + refuse.length + ')</div>' + refuse.map(function (x, i) { return fqItem(x, 'fr' + i) }).join('') : '') + (qa.length ? '<div class="mh mh2">Khách hay hỏi (' + qa.length + ')</div>' + qa.map(function (x, i) { return fqItem(x, 'fq' + i) }).join('') : '');
    var nav = [['lks-pd', 'Phác đồ'], ['lks-gia', 'Giá & khuyến mãi'], ['lks-tv', 'Tư vấn' + (P.tv.length ? ' (' + P.tv.length + ')' : '')], ['lks-hd', 'Hỏi đáp, từ chối' + (faq.length ? ' (' + faq.length + ')' : '')], ['lks-st', 'Sau tiêm' + (P.st.length ? ' (' + P.st.length + ')' : '')]];
    var h = '<div class="msheet"><div class="mhd"><div class="mtop"><button class="mclose" id="lb2" aria-label="Quay lại">' + ic('back') + '</button><div class="mtt"><div class="t1">' + esc(row.name) + '</div><div class="t2">' + esc(lkGroup(row)) + '</div></div><button class="mclose" id="lx" aria-label="Đóng">' + ic('x') + '</button></div></div><div class="mbody">' +
      '<div class="tcard"><div class="mtags" style="margin-top:0">' + (d.nuoc_sx ? '<span class="mp">Nước SX: ' + esc(d.nuoc_sx) + '</span>' : '') + (row.benh ? '<span class="mp ro lkw">' + esc(row.benh.slice(0, 120)) + '</span>' : '') + '</div></div>' +
      '<div class="lkn">' + nav.map(function (n) { return '<button data-go="' + n[0] + '">' + esc(n[1]) + '</button>' }).join('') + '</div>' +
      lkSec('Độ tuổi & phác đồ', age ? '<div class="ls lkp">' + age + '</div>' : '<div class="mnote"><span>Chưa có tuổi, phác đồ trong kho cho vaccine này.</span></div>', 'lks-pd') + lkSec('Lưu ý chuyên môn', pro ? '<div class="ls lkp">' + pro + '</div>' : '<div class="mnote"><span>Chưa có chống chỉ định, phản ứng sau tiêm trong kho (ASM bổ sung ở Thư viện → Phác đồ & từ điển vaccine).</span></div>') +
      lkSec('Nguy cơ & đường lây', nc || '<div class="mnote"><span>Kho Nguy cơ chưa có bệnh này.</span></div>') + lkSec('Giá niêm yết', gia || '<div class="mnote"><span>Bảng giá chưa có vaccine này.</span></div>', 'lks-gia') + lkSec('Khuyến mãi còn hiệu lực hôm nay', kmh || '<div class="mnote"><span>Hôm nay chưa có khuyến mãi cho vaccine này.</span></div>') +
      lkSec('Mẫu tư vấn (' + P.tv.length + ')', tv || '<div class="mnote"><span>Kho chưa có mẫu tư vấn riêng cho vaccine này.</span></div>', 'lks-tv') +
      lkSec('Hỏi đáp & xử lý từ chối', hd || '<div class="mnote"><span>Kho chưa có hỏi đáp, tình huống từ chối cho vaccine này. ASM nạp ở Thư viện → "Hỏi đáp & xử lý từ chối".</span></div>', 'lks-hd') +
      lkSec('Tin CSKH sau tiêm (' + P.st.length + ')', st || '<div class="mnote"><span>Kho chưa có tin sau tiêm riêng cho vaccine này.</span></div>', 'lks-st') +
      '<div class="mnote"><span>Nội dung do ASM duyệt trong Thư viện. App chỉ tra cứu và gợi ý, không thay chỉ định của bác sĩ.</span></div></div><div class="mft"><div class="act2">' + (LK.fromSheet ? '<button class="abt p" id="luse">' + ic('chat') + '<span><b>Dùng cho tin nhắn</b><small>tự điền đúng vaccine này</small></span></button>' : '') + '<button class="abt g" id="lcopy">' + ic('copy') + '<span><b>Sao chép tóm tắt</b><small>gửi cho đồng nghiệp</small></span></button></div></div></div>';
    lkHost.innerHTML = h; lkHost.querySelector('#lx').onclick = lkClose; lkHost.querySelector('#lb2').onclick = function () { LK.sel = null; lkDraw() };
    var cp = lkHost.querySelector('#lcopy'); if (cp) cp.onclick = function () { copy(lkSummary(row, P, price, km)); toast('Đã chép tóm tắt ' + row.name) };
    [].slice.call(lkHost.querySelectorAll('[data-cp]')).forEach(function (b) { b.onclick = function () { copy(LK.cp[b.dataset.cp] || ''); toast('Đã sao chép') } });
    [].slice.call(lkHost.querySelectorAll('[data-go]')).forEach(function (b) { b.onclick = function () { var el = lkHost.querySelector('#' + b.dataset.go); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }) } });
    var us = lkHost.querySelector('#luse'); if (us) us.onclick = function () { lkClose(); if (S && host) setVaccine(lkVac(row)) }
  }

  return { open: open, openCoc: openCoc, openKC: openKC, ktrT: ktrT, ktrK: ktrK, ccMau: ccMau, ccThem: ccThem, counters: counters, scriptBlock: scriptBlock, preview: preview, fill: fill, dueRules: dueRules, soonRules: soonRules, pdInfo: pdInfo, custDays: custDays, dayLabel: dayLabel, VARS: VARS, VARDESC: VARDESC, STEPS: STEPS, GROUPS: GROUPS, ensureLib: ensureLib, linkReport: linkReport, lookup: lookup, _t: { briefLines: briefLines, audFit: audFit, ctkmGroups: ctkmGroups, ctkmText: ctkmText, ncText: ncText, itemsOf: itemsOf, libRows: libRows, isBau: isBau, LIB: LIB, nv: nv, phrasesOf: phrasesOf, brandKey: brandKey, mkVRule: mkVRule, mkVbg: mkVbg, profile: profile, bgIndex: bgIndex, linkReport: linkReport } }
})();

;

/* ===== icons.js ===== */
/* Biểu tượng Lucide v1.80.0 (lucide.dev, giấy phép ISC). Ghi đè bộ IC; nạp SAU các module khác. */
(function () {
  var L = {
 "more": "<circle cx=\"12\" cy=\"12\" r=\"1\" /><circle cx=\"19\" cy=\"12\" r=\"1\" /><circle cx=\"5\" cy=\"12\" r=\"1\" />",
 "home": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />",
 "list": "<path d=\"M3 5h.01\" /><path d=\"M3 12h.01\" /><path d=\"M3 19h.01\" /><path d=\"M8 5h13\" /><path d=\"M8 12h13\" /><path d=\"M8 19h13\" />",
 "clock": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" /><path d=\"M12 7v5l4 2\" />",
 "chart": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M18 17V9\" /><path d=\"M13 17V5\" /><path d=\"M8 17v-3\" />",
 "user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /><circle cx=\"12\" cy=\"7\" r=\"4\" />",
 "team": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />",
 "call": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />",
 "msg": "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" />",
 "back": "<path d=\"m15 18-6-6 6-6\" />",
 "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />",
 "search": "<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />",
 "x": "<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />",
 "chat": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />",
 "sms": "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" /><path d=\"M7 11h10\" /><path d=\"M7 15h6\" /><path d=\"M7 7h8\" />",
 "gift": "<path d=\"M12 7v14\" /><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" /><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\" /><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\" />",
 "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"m9 12 2 2 4-4\" />",
 "spark": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />",
 "pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />",
 "image": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /><circle cx=\"9\" cy=\"9\" r=\"2\" /><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />",
 "chev": "<path d=\"m9 18 6-6-6-6\" />",
 "check": "<path d=\"M20 6 9 17l-5-5\" />",
 "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />",
 "book": "<path d=\"M12 5v16\" /><path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\" />",
 "route": "<path d=\"M9 5h8.5a1 1 0 010 7h-11a1 1 0 000 7H15\" /><circle cx=\"18\" cy=\"19\" r=\"3\" /><circle cx=\"6\" cy=\"5\" r=\"3\" />",
 "reset": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />",
 "upload": "<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />",
 "download": "<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />",
 "swap": "<path d=\"M8 3 4 7l4 4\" /><path d=\"M4 7h16\" /><path d=\"m16 21 4-4-4-4\" /><path d=\"M20 17H4\" />",
 "shop": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />"
};
  Object.keys(L).forEach(function (k) { IC[k] = L[k] });
})();

;

/* ===== asm-xoa.js ===== */
/* 20/12 (anh Hải): một màn xoá chung cho Data TCQG, Data Cọc, Khách cũ. Lọc theo chủ đề, đợt giao, Shop, nhân viên, ngày; máy chủ đếm trước (u_xoa_xem), bấm mới làm (u_xoa_lam).
 * THU = gỡ khỏi màn nhân viên; AN = biến mất ở mọi màn, khôi phục được; xoá hẳn chỉ làm trên đợt đã AN và phải gõ chữ xác nhận. Cần SQL 036. */
(function () {
  var X = ASM.X, U = X.u, LOAI = [['data', 'Data TCQG'], ['coc', 'Data Cọc'], ['kc', 'Khách cũ']], TEN = { data: 'Data TCQG', coc: 'Data Cọc', kc: 'Khách cũ' };
  var T = moi('data'), DOT = null, dotLoi = '', lan = 0;
  function moi(l) { return { loai: l, loc: { theo: l === 'data' ? 'giao' : 'nhap' }, ca: false, v: null, c: null, chon: false, ids: {}, tim: '', muc: l === 'coc' ? 'AN' : '', ly: '', hoi: false, het: false, dang: false, loi: '' } }
  function so(n) { return Number(n || 0).toLocaleString('vi-VN') }
  function ngay(s) { s = String(s || '').slice(0, 10); return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '' }
  function cdTen(m) { return m === '-' || !m ? 'Không có chủ đề' : (cat(m) || {}).ten || m }
  function ai(m, shop) { return m && m !== '-' ? nm(m) : shop ? 'Để chung cho Shop' : 'Chưa giao ai' }
  function shTen(s) { return s && s !== '-' ? shopName(s) : 'Chưa thuộc Shop' }
  function coLoc() { return ['cd', 'dot', 'shop', 'nv', 'giao', 'tu', 'den'].some(function (k) { return T.loc[k] }) || soChon() > 0 }
  function soChon() { return T.chon ? Object.keys(T.ids).length : 0 }
  function loiTen(e) { return /could not find|schema cache/i.test((e && e.message) || '') ? 'Máy chủ chưa chạy bản SQL 036 nên chưa dùng được màn này.' : (e && e.message) || 'Có lỗi, thử lại.' }
  function locGui(them, dao) { var o = {}; ['cd', 'dot', 'shop', 'nv', 'giao', 'theo', 'tu', 'den'].forEach(function (k) { if (T.loc[k]) o[k] = T.loc[k] }); if (dao ? !T.ca : T.ca) o.ca = true; if (them) for (var k in them) o[k] = them[k]; return o }
  /* a: số theo bộ lọc + danh sách để tích; b: số của riêng phần đã tích; d: cùng phần đó nhưng đảo "gồm cả data đã có người làm",
     để biết tích ô đó thì thêm bao nhiêu KHÁCH (một khách có thể có nhiều việc, nhiều lượt) */
  function tai() {
    var l = ++lan, ids = T.chon ? Object.keys(T.ids) : [], me = T; T.dang = true; T.hoi = false; ve();
    Promise.all([rpc('u_xoa_xem', { p_loai: T.loai, p_loc: locGui(T.chon ? { ds: 1, tim: T.tim } : null) }), ids.length ? rpc('u_xoa_xem', { p_loai: T.loai, p_loc: locGui({ ids: ids }) }) : null,
      coLoc() ? rpc('u_xoa_xem', { p_loai: T.loai, p_loc: locGui(ids.length ? { ids: ids } : null, true) }).then(null, function () { return null }) : null]).then(function (a) {
      if (l !== lan || me !== T) return; T.dang = false; T.loi = ''; T.v = a[0]; T.c = a[1] || a[0]; T.giuK = a[2] ? Math.abs(a[2].khach - T.c.khach) : null; ve()
    }, function (e) { if (l !== lan || me !== T) return; T.dang = false; T.loi = loiTen(e); ve() })
  }
  /* "Gồm cả …": số khách thêm vào khi tích; việc, lượt của khách đã nằm trong phần xoá thì ghi số việc */
  function giuChu(c) {
    var x = T.giuK, y = c.giu, dv = T.loai === 'coc' ? 'khách' : 'lượt việc';
    if (x == null) return so(y) + ' ' + dv + ' đã có người làm';
    if (!x) return so(y) + ' ' + dv + ' đã có người làm, của khách đã nằm trong phần xoá';
    return so(x) + ' khách đã có người làm' + (y !== x ? ' (' + so(y) + ' ' + dv + ')' : '');
  }
  function taiDot() { rpc('u_xoa_dot', {}).then(function (a) { DOT = a || []; dotLoi = ''; ve() }, function (e) { DOT = []; dotLoi = loiTen(e); ve() }) }
  /* vừa xoá hoặc khôi phục: số ở Tổng quan, Báo cáo, Cọc, Khách cũ phải đọc lại */
  function lamMoi(giu) { window.__kfGhi = window.__kcGhi = Date.now(); if (!giu) document.querySelectorAll('#kf>iframe[data-kcf],#kf>iframe[data-coc]:not([data-coc^="tn:"])').forEach(function (f) { f.remove() }); var c = loading; return c ? c.catch(function () { }).then(function () { return load(true) }) : load(true) }   /* đang tải dở từ trước lúc xoá thì đợi xong rồi đọc lại */

  /* 30/12 (anh Hải): hộp thu hồi, xoá dùng chung cho Kho Data, Phân công Data và mọi danh sách khách của ASM.
     E: mỗi dòng { l: loại, k: mã khách, n: tên, x: mã để xoá, t: mã để thu hồi, g }. Máy chủ đếm trước, chừa khách đã có người làm (một dòng thì làm luôn, có báo).
     Mỗi lượt gọi tối đa 2.000 khách để không quá giờ; hỏng giữa chừng thì bấm lại, chỉ làm tiếp phần chưa xong. */
  var CAT = 2000, LYDO = ['Nạp nhầm file', 'Trùng khách', 'Data chạy thử', 'Khách yêu cầu'], TRONG = { so: 0, khach: 0, ls: 0, so_thu: 0, khach_thu: 0, giu: 0, ai: [] };
  window.XOAK = function (E, xong) {
    E = E.filter(Boolean); if (!E.length) return;
    var mot = E.length === 1, K = { ca: mot, ly: '', loi: '', dang: '', hoi: false }, P = { THU: chia('t'), AN: chia('x') }, lanD = 0, da = 0, DX = [];
    var kho = E.filter(function (e) { return !e.t.length && e.l !== 'coc' }).length, coc = E.filter(function (e) { return e.l === 'coc' }).length, khac = E.some(function (e) { return e.l !== 'data' });
    var d = document.createElement('div'), g; d.className = 'modal ksw'; d.innerHTML = '<div class="card ksm xdhm" role="dialog" aria-modal="true" aria-label="Thu hồi, xoá data" tabindex="-1"></div>'; g = d.firstChild; document.body.appendChild(d);
    K.muc = P.THU.length ? 'THU' : 'AN';
    function chia(f) {
      var R = []; function gop(B) { return [].concat.apply([], B.map(function (x) { return x.i })) }
      LOAI.forEach(function (l) {
        var M = {}, A = []; E.forEach(function (e) { if (e.l !== l[0] || !e[f].length) return; if (!M[e.k]) A.push(M[e.k] = { i: [] }); [].push.apply(M[e.k].i, e[f]); if (e.g && f === 'x' && !mot) M[e.k].g = 1 });
        for (var i = 0; i < A.length; i += CAT) { var B = A.slice(i, i + CAT); R.push({ l: l[0], i1: gop(B), i0: gop(B.filter(function (x) { return !x.g })), req: {} }) }
      }); return R
    }
    /* v0: chừa khách đã có người làm · v1: gồm cả */
    function xem(p, ca) { var i = ca ? p.i1 : p.i0; return i.length ? rpc('u_xoa_xem', { p_loai: p.l, p_loc: ca ? { ids: i, ca: true } : { ids: i } }) : Promise.resolve(TRONG) }
    function dem() {
      var l = ++lanD; ve();
      P[K.muc].reduce(function (h, p) {
        return h.then(function () {
          if (l !== lanD || p.xong || p.v1) return;
          return xem(p, mot).then(function (r) { return mot || !r.giu && p.i0.length === p.i1.length ? [r, r] : xem(p, true).then(function (s) { return [r, s] }) }).then(function (a) { p.v0 = a[0]; p.v1 = a[1] })
        })
      }, Promise.resolve()).then(function () { if (l === lanD) ve() }, function (e) { if (l !== lanD) return; K.loi = loiTen(e); K.hong = true; ve() })
    }
    function tong() {
      var s = { du: true, n: 0, them: 0, ls: 0, giu: 0, ai: [] }, th = K.muc === 'THU', f = th ? 'khach_thu' : 'khach', M = {};
      P[K.muc].forEach(function (p) {
        if (p.xong) return; if (!p.v1) { s.du = false; return } var c = K.ca ? p.v1 : p.v0; s.n += c[f]; s.them += p.v1[f] - p.v0[f]; s.ls += +c.ls; s.giu += c.giu;
        c.ai.forEach(function (a) { var n = th ? a[3] : a[4] ? a[2] : 0, k = a[0] + '|' + a[1]; if (!n) return; if (!M[k]) s.ai.push(M[k] = { a: a, n: 0 }); M[k].n += n })
      }); s.ai.sort(function (x, y) { return y.n - x.n }); return s
    }
    function the(m, ten, ta) { return '<label class="xdm' + (K.muc === m ? ' on' : '') + '"><input type="radio" name="xk-muc" value="' + m + '"' + (K.muc === m ? ' checked' : '') + (K.dang ? ' disabled' : '') + '><span><b>' + ten + '</b><small>' + ta + '</small></span></label>' }
    function dong(t) { return '<div class="ro" style="margin:10px 0 0">' + t + '</div>' }
    function ve() {
      var s = tong(), th = K.muc === 'THU', lam = th ? 'Thu hồi ' : 'Xoá ', kh = mot ? 'khách này' : so(s.n) + ' khách', A = s.ai, f = document.activeElement, vt = f && g.contains(f) && f.hasAttribute('data-ly') ? f.selectionStart : null;
      g.innerHTML = '<div class="luih">' + VXBD.lui('data-thoi') + '<div><h2 style="font-size:18px;margin:0 0 2px">' + (mot ? esc(E[0].n) : so(E.length) + ' khách đã chọn') + '</h2><div class="meta">' + (!s.du ? (K.hong ? '' : 'Đang đếm…') : A.length ? 'Đang giữ: ' + A.slice(0, 2).map(function (x) { return esc(ai(x.a[0], x.a[1])) + (mot ? '' : ' ' + so(x.n)) }).join(' · ') + (A.length > 2 ? ' · ' + so(A.length - 2) + ' người khác' : '') : 'Trong kho, chưa giao') + '</div></div></div>' +
        (P.THU.length ? the('THU', 'Thu hồi về kho', 'Người đang giữ không còn thấy. Lịch sử vẫn giữ, giao lại được.') + the('AN', 'Xoá', 'Biến mất ở mọi màn. Xoá nhầm thì khôi phục được ở mục Xoá data.') : '<p style="margin:4px 0 0">Khách biến mất ở mọi màn. Xoá nhầm thì khôi phục được ở mục Xoá data.</p>') +
        (mot ? s.giu ? dong('Khách này đã có người gọi, nhắn hoặc ghi kết quả.') : '' : s.them ? '<label class="xdc xdg" style="margin:10px 0 0"><input type="checkbox" data-ca' + (K.ca ? ' checked' : '') + (K.dang ? ' disabled' : '') + '><span><b>Gồm cả ' + so(s.them) + ' khách đã có người làm</b><small>Đã gọi, nhắn hoặc ghi kết quả.' + (K.ca ? '' : ' Đang được chừa lại.') + '</small></span></label>' : '') +
        (th && kho ? dong(so(kho) + ' khách đang ở sẵn trong kho, giữ nguyên.') : '') + (th && coc ? dong(so(coc) + ' khách cọc không có kho để về, giữ nguyên.') : '') +
        (th ? '' : '<label class="gf">Lý do xoá <em>*</em><input data-ly maxlength="130" autocomplete="off" placeholder="Ghi hoặc chọn bên dưới" value="' + esc(K.ly) + '"' + (K.dang ? ' disabled' : '') + '></label><div class="chips ov" style="margin-top:8px">' + LYDO.map(function (x, i) { return '<button type="button" class="chip' + (K.ly === x ? ' on' : '') + '" data-ldo="' + i + '">' + x + '</button>' }).join('') + '</div>') +
        (K.loi ? '<div class="err" style="margin:12px 0 0">' + esc(K.loi) + '</div>' : '') +
        (K.hoi ? '<div class="err" style="margin:14px 0 10px">' + lam + '<b>' + kh + '</b>' + (th ? ' về kho?' : (s.ls ? ' và <b>' + so(s.ls) + ' lượt lịch sử</b>' : '') + ' ở mọi màn?') + '</div><div class="acts"><button class="btn b3" data-kh style="flex:1">Không làm</button><button class="btn ' + (th ? 'b1' : 'xdo') + '" data-lam style="flex:1">' + lam + kh + '</button></div>'
          : '<button class="btn ' + (th ? 'b1' : 'xdo') + '" data-lam style="width:100%;margin-top:14px"' + (!K.dang && (K.hong || s.du && s.n) ? '' : ' disabled') + '>' + (K.dang || (K.hong ? 'Thử lại' : !s.du ? 'Đang đếm…' : !s.n ? 'Không có khách nào để ' + (th ? 'thu hồi' : 'xoá') : lam + kh + (th ? ' về kho' : ''))) + '</button>');
      if (vt != null && (f = g.querySelector('[data-ly]'))) { f.focus({ preventScroll: true }); try { f.setSelectionRange(vt, vt) } catch (e) { } }
    }
    /* số ở mọi màn đọc lại rồi mới báo xong; giữ nguyên chỗ đang cuộn */
    function capNhat() {
      DOT = null; return lamMoi(!khac).then(function () { return khac && window.DBLAI ? DBLAI() : 0 }).catch(function () { }).then(function () {
        if (xong) xong(); var y = window.scrollY, b = $('.khotw'), c = b ? b.scrollTop : 0; render(); window.scrollTo(0, y); if ((b = $('.khotw'))) b.scrollTop = c
      })
    }
    function lam() {
      var th = K.muc === 'THU', s = tong(), ca = K.ca, L = P[K.muc].filter(function (p) { return !p.xong }), n0 = 0; if (K.hong) { K.hong = false; K.loi = ''; dem(); return }
      if (!th && K.ly.trim().length < 5) { K.loi = 'Ghi lý do xoá, ít nhất 5 ký tự.'; ve(); g.querySelector('[data-ly]').focus(); return }
      K.loi = ''; if (s.n > 100 && !K.hoi) { K.hoi = true; ve(); return } K.hoi = false; tien();
      function tien() { K.dang = (th ? 'Đang thu hồi' : 'Đang xoá') + (L.length > 1 ? ' ' + so(n0) + ' / ' + so(s.n) : '') + '…'; ve() }
      L.reduce(function (h, p, i) {
        return h.then(function () {
          var c = ca ? p.v1 : p.v0, n = th ? c.so_thu : c.so, loc = { ids: ca ? p.i1 : p.i0 }, q = K.muc + ca; if (!n) return; if (ca) loc.ca = true;
          return rpc('u_xoa_lam', { p_loai: p.l, p_muc: K.muc, p_loc: loc, p_so: n, p_ly_do: th ? '' : K.ly.trim() + (L.length > 1 ? ' (phần ' + (i + 1) + '/' + L.length + ')' : ''), p_req: p.req[q] || (p.req[q] = rid()) }).then(function (r) { p.xong = true; n0 += r.khach; da += r.khach; if (r.dot) DX.push([p.l, r.dot]); tien() })
        })
      }, Promise.resolve()).then(function () {
        K.dang = 'Đang cập nhật số…'; ve(); return capNhat().then(function () { d.remove(); toast((th ? 'Đã thu hồi ' : 'Đã xoá ') + so(da) + ' khách' + (th ? ' về kho' : ''), DX.length ? traLai : 0) })
      }, function (e) {
        K.dang = ''; K.loi = (da ? 'Mới ' + (th ? 'thu hồi ' : 'xoá ') + so(da) + ' khách. ' : '') + (e instanceof TypeError ? 'Mạng chập chờn nên chưa rõ kết quả, số bên dưới đã đếm lại.' : loiTen(e)); P.THU.concat(P.AN).forEach(function (p) { p.v0 = p.v1 = null }); dem(); capNhat()
      })
    }
    function traLai() {
      var n = 0; toast('Đang khôi phục…');
      DX.reduce(function (h, x) { return h.then(function () { return rpc('u_xoa_khoi_phuc', { p_loai: x[0], p_dot: x[1], p_req: rid() }).then(function (r) { n += r.so }) }) }, Promise.resolve()).then(capNhat, function (e) { return capNhat().then(function () { throw e }) }).then(function () { toast('Đã khôi phục ' + so(n) + ' khách') }, function (e) { toast(loiTen(e), 0, 1) })
    }
    function thoi() { if (K.dang) return; lanD++; d.remove() }
    d.onclick = function (e) {
      var b = e.target.closest('[data-thoi],[data-kh],[data-ldo],[data-lam]'); if (K.dang) return; if (e.target === d || b && b.hasAttribute('data-thoi')) thoi(); else if (!b) return;
      else if (b.hasAttribute('data-kh')) { K.hoi = false; ve() } else if (b.hasAttribute('data-ldo')) { K.ly = LYDO[b.dataset.ldo]; K.loi = ''; K.hoi = false; ve() } else lam()
    };
    d.onchange = function (e) { var x = e.target; if (x.name === 'xk-muc') { K.muc = x.value; K.loi = ''; K.hong = K.hoi = false; dem() } else if (x.hasAttribute('data-ca')) { K.ca = x.checked; K.hoi = false; ve() } };
    d.oninput = function (e) { if (e.target.hasAttribute('data-ly')) K.ly = e.target.value }; d.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); thoi() } };
    dem(); g.focus({ preventScroll: true })
  };

  function o(nhan, id, ds, v) { return '<label class="xdf' + (/dot|theo/.test(id) ? ' xdw' : '') + '"><span>' + nhan + '</span>' + U.sel(id, ds, v || '') + '</label>' }
  function them(ds, v, ten) { if (v && !ds.some(function (x) { return x[0] === v })) ds.push([v, ten(v) + ' (0)']); return ds }
  function theDot(x) {
    if (x[0] === '-') return 'Chưa ghi ngày giao (' + so(x[1]) + ')';
    return [ngay(x[2]), T.loai === 'data' ? x[0] : '', x[3] !== null ? cdTen(x[3]) : 'nhiều chủ đề', x[4] > 1 ? x[4] + ' người' : ''].filter(Boolean).join(' · ') + ' (' + so(x[1]) + ')'
  }
  function oLoc() {
    var v = T.v || { cd: [], dot: [], shop: [], nv: [], giao: [0, 0] }, L = T.loc, coc = T.loai === 'coc', h = '';
    if (!coc) h += o('Tình trạng', 'xd-giao', [['', 'Đã giao và trong kho'], ['da', 'Đã giao (' + so(v.giao[0]) + ')'], ['chua', 'Trong kho, chưa giao (' + so(v.giao[1]) + ')']], L.giao) +
      o('Chủ đề', 'xd-cd', them([['', 'Mọi chủ đề']].concat(v.cd.map(function (x) { return [x[0], cdTen(x[0]) + ' (' + so(x[1]) + ')'] })), L.cd, cdTen), L.cd) +
      o('Đợt giao', 'xd-dot', them([['', 'Mọi đợt giao']].concat(v.dot.map(function (x) { return [x[0], theDot(x)] })), L.dot, function (d) { return d.split('|')[0] }), L.dot);
    h += o('Shop', 'xd-shop', them([['', 'Mọi Shop']].concat(v.shop.map(function (x) { return [x[0], shTen(x[0]) + ' (' + so(x[1]) + ')'] })), L.shop, shTen), L.shop) +
      o(coc ? 'Người nhập' : 'Nhân viên', 'xd-nv', them([['', coc ? 'Mọi người nhập' : 'Mọi nhân viên']].concat(v.nv.map(function (x) { return [x[0], ai(x[0], '') + ' (' + so(x[1]) + ')'] })), L.nv, ai), L.nv);
    if (!coc) h += o('Tính ngày theo', 'xd-theo', [['giao', 'Ngày giao'], ['nhap', 'Ngày nhập vào app']], L.theo);
    return h + '<label class="xdf"><span>' + (coc ? 'Nhập từ ngày' : 'Từ ngày') + '</span><input type="date" id="xd-tu" value="' + esc(L.tu || '') + '"></label><label class="xdf"><span>Đến ngày</span><input type="date" id="xd-den" value="' + esc(L.den || '') + '"></label>'
  }
  function oDs() {
    var d = (T.v && T.v.ds) || [], tong = T.v ? T.v.tong : 0;
    return '<div class="xdl"><div class="search">' + ic('search') + '<input id="xd-tim" placeholder="Tìm tên hoặc mã khách" aria-label="Tìm tên hoặc mã khách" value="' + esc(T.tim) + '"></div>' +
      '<label class="xdc"><input type="checkbox" id="xd-tat"' + (d.length && d.every(function (r) { return T.ids[r[0]] }) ? ' checked' : '') + '><span>Chọn ' + so(d.length) + ' dòng đang hiện</span><b>' + (soChon() ? 'Đã chọn ' + so(soChon()) : '') + '</b></label><div class="xds">' +
      (d.map(function (r) { return '<label class="xdc"><input type="checkbox" data-xdid="' + esc(r[0]) + '"' + (T.ids[r[0]] ? ' checked' : '') + '><span><b>' + esc(r[1] || 'Chưa có tên') + '</b><small>' + esc([r[2], ai(r[3], r[4]), r[4] ? shTen(r[4]) : '', r[5] ? 'giao ' + ngay(r[5]) : r[6] ? 'nhập ' + ngay(r[6]) : ''].filter(Boolean).join(' · ')) + '</small></span><small>' + (r[7] ? so(r[7]) + ' lịch sử' : r[8] ? 'đã làm' : '') + '</small></label>' }).join('') || '<div class="meta" style="padding:12px 0">Không có khách nào.</div>') +
      '</div>' + (tong > 200 && !T.tim ? '<div class="meta">Hiện 200 khách mới nhất trong ' + so(tong) + '. Lọc thêm hoặc gõ tên để tìm.</div>' : '') + '</div>'
  }
  function soLam() { var c = T.c; return !c ? [0, 0] : T.muc === 'THU' ? [c.so_thu, c.khach_thu] : [c.so, c.khach] }
  function oKq() {
    var c = T.c, h = ''; if (!c) return '<div class="meta">Đang đếm…</div>';
    if (!coLoc()) return '<div class="meta">Đang có ' + so(c.tong) + ' ' + TEN[T.loai] + '. Chọn ít nhất một bộ lọc ở trên, hoặc bấm “Chọn từng khách”.</div>';
    h += '<div class="xdn"><b>' + so(c.khach) + '</b><span>khách' + (c.so !== c.khach ? ' (' + so(c.so) + ' lượt việc)' : '') + '<small>' + (c.ls ? 'kèm ' + so(c.ls) + ' lượt gọi, nhắn, ghi kết quả' : 'chưa có lịch sử gọi, nhắn') + '</small></span></div>';
    if (c.giu) h += '<label class="xdc xdg"><input type="checkbox" id="xd-ca"' + (T.ca ? ' checked' : '') + '><span><b>Gồm cả ' + giuChu(c) + '</b><small>' + (T.loai === 'kc' ? 'Đã gọi, nhắn, ghi kết quả, hoặc nhân viên tự nhập.' : 'Đã gọi, nhắn hoặc ghi kết quả.') + (T.ca ? ' Đang nằm trong phần xoá.' : ' Đang được chừa lại.') + '</small></span></label>';
    var A = c.ai, n = T.het ? A.length : 6;
    return h + A.slice(0, n).map(function (a) { return '<div class="xda"><span><b>' + esc(a[4] ? ai(a[0], a[1]) : 'Trong kho, chưa giao') + '</b>' + (a[1] ? '<small>' + esc(shTen(a[1])) + '</small>' : '') + '</span><b>' + so(a[2]) + '</b></div>' }).join('') + (A.length > n ? '<button class="btn b3" id="xd-het" style="width:100%;margin-top:8px">Xem cả ' + A.length + ' người</button>' : '')
  }
  function oMuc(m, ten, ta, tat) { return '<label class="xdm' + (T.muc === m ? ' on' : '') + (tat ? ' tat' : '') + '"><input type="radio" name="xd-muc" value="' + m + '"' + (T.muc === m ? ' checked' : '') + (tat ? ' disabled' : '') + '><span><b>' + ten + '</b><small>' + ta + '</small></span></label>' }
  function oLam() {
    var c = T.c || {}, coc = T.loai === 'coc', s = soLam(), n = s[0], k = s[1], chuaGo = T.muc === 'THU' && c.so > c.so_thu, co = coLoc() && !T.dang && n > 0;
    var h = oMuc('THU', 'Gỡ khỏi màn nhân viên', coc ? 'Không có với Data Cọc: cọc do nhân viên tự nhập, không có kho để về.' : 'Nhân viên và Quản lý không còn thấy. Khách về kho, giao lại được cho người khác. ASM vẫn giữ lịch sử.', coc) +
      oMuc('AN', 'Xoá ở mọi màn', 'Biến mất khỏi màn của ASM, Quản lý, nhân viên và mọi con số, kể cả lịch sử. Xoá nhầm thì khôi phục được ở mục “Data đã xoá”.') +
      '<div class="xdm tat"><i></i><span><b>Mất hẳn cả dữ liệu gốc</b><small>Làm sau bước “Xoá ở mọi màn”: bấm “Xoá hẳn” ở mục “Data đã xoá” bên dưới. Không lấy lại được.</small></span></div>';
    if (chuaGo && coLoc()) h += '<div class="ro" style="margin:10px 0 0">' + so(c.so - c.so_thu) + (T.loai === 'kc' ? ' khách đang ở sẵn trong kho hoặc đã chăm xong nên không gỡ. Muốn bỏ cả các khách này, chọn “Xoá ở mọi màn”.' : ' khách đang ở sẵn trong kho nên không cần gỡ.') + '</div>';
    if (T.muc === 'AN') h += '<label class="gf">Lý do xoá <em>*</em><input id="xd-ly" maxlength="150" autocomplete="off" placeholder="Ví dụ: data chạy thử, giao nhầm đợt" value="' + esc(T.ly) + '"></label>';
    h += '<div id="xd-err"></div>';
    var ten = so(k) + ' khách';
    if (T.hoi) return h + '<div class="err" style="margin:12px 0 10px">' + (T.muc === 'THU' ? 'Gỡ <b>' + ten + '</b> khỏi màn nhân viên?' : 'Xoá <b>' + ten + '</b>' + (c.ls ? ' và <b>' + so(c.ls) + ' lượt lịch sử</b>' : '') + ' ở mọi màn?') + '</div><div class="acts"><button class="btn b3" id="xd-kh" style="flex:1">Không làm</button><button class="btn xdo" id="xd-co" style="flex:1">' + (T.muc === 'THU' ? 'Gỡ ' : 'Xoá ') + ten + '</button></div>';
    return h + '<button class="btn ' + (T.muc === 'THU' ? 'b1' : 'xdo') + '" id="xd-hoi" style="width:100%;margin-top:12px"' + (co && T.muc ? '' : ' disabled') + '>' + (!coLoc() ? 'Chưa chọn data' : T.dang ? 'Đang đếm…' : !T.muc ? 'Chọn cách xoá ở trên' : !n ? 'Không có khách nào để ' + (T.muc === 'THU' ? 'gỡ' : 'xoá') : (T.muc === 'THU' ? 'Gỡ ' + ten + ' khỏi màn nhân viên' : 'Xoá ' + ten + ' ở mọi màn')) + '</button>'
  }
  function oDot() {
    if (dotLoi) return '<div class="meta">' + esc(dotLoi) + '</div>'; if (!DOT) return '<div class="meta">Đang tải…</div>'; if (!DOT.length) return '<div class="meta">Chưa xoá data nào.</div>';
    return DOT.map(function (x, i) { return '<div class="xda xdd"><span><b>' + so(x.khach) + ' khách · ' + TEN[x.loai] + '</b><small>' + ngay(x.luc) + ' ' + x.luc.slice(11, 16) + ' · ' + esc(x.ly_do) + '</small></span><button class="btn b3" data-xdkp="' + i + '">Khôi phục</button><button class="btn b3 xdh" data-xdhan="' + i + '">Xoá hẳn</button></div>' }).join('')
  }
  function ve() {
    var g = $('#xd'); if (!g || S.page !== 'a_xoa') return; var f = document.activeElement, fid = f && g.contains(f) ? f.id : '', vt = fid && f.selectionStart != null && f.type !== 'date' ? f.selectionStart : null, cu = g.querySelector('.xds'), cuon = cu ? cu.scrollTop : 0;
    if (T.loi) { g.innerHTML = '<div class="card"><div class="err" style="margin:0">' + esc(T.loi) + '</div></div>'; return }
    g.innerHTML = '<div class="card"><h2>1. Chọn data cần xoá</h2><div class="chips ov">' + LOAI.map(function (l) { return '<button class="chip' + (T.loai === l[0] ? ' on' : '') + '" data-xdl="' + l[0] + '">' + l[1] + '</button>' }).join('') + '</div><div class="xdg4">' + oLoc() + '</div><div class="acts" style="margin-top:12px"><button class="btn b3" id="xd-chon">' + (T.chon ? 'Bỏ chọn từng khách' : 'Chọn từng khách') + '</button><button class="btn b3" id="xd-bo"' + (coLoc() ? '' : ' disabled') + '>Bỏ lọc</button></div>' + (T.chon ? oDs() : '') + '</div>' +
      '<div class="xd2"><div class="card' + (T.dang ? ' xdt' : '') + '"><h2>2. Phần sẽ xoá</h2>' + oKq() + '</div><div class="card"><h2>3. Cách xoá</h2>' + oLam() + '</div></div><div class="card"><h2>Data đã xoá</h2>' + oDot() + '</div>';
    gan(g); if (cuon) { cu = g.querySelector('.xds'); if (cu) cu.scrollTop = cuon } if (fid) { f = document.getElementById(fid); if (f) { f.focus({ preventScroll: true }); if (vt != null) try { f.setSelectionRange(vt, vt) } catch (e) { } } }
  }
  function gan(g) {
    var q = function (s, ev, fn) { g.querySelectorAll(s).forEach(function (e) { e[ev] = function (x) { fn(e, x) } }) };
    q('[data-xdl]', 'onclick', function (e) { if (T.loai !== e.dataset.xdl) { T = moi(e.dataset.xdl); tai() } });
    [['giao'], ['cd'], ['dot'], ['shop'], ['nv'], ['theo'], ['tu'], ['den']].forEach(function (k) { q('#xd-' + k[0], 'onchange', function (e) { T.loc[k[0]] = e.value; if (k[0] === 'shop') T.loc.nv = ''; T.ids = {}; if (k[0] === 'theo' && !T.loc.tu && !T.loc.den) return; tai() }) });
    q('#xd-chon', 'onclick', function () { T.chon = !T.chon; T.ids = {}; T.tim = ''; tai() }); q('#xd-bo', 'onclick', function () { var l = T.loai, ch = T.chon; T = moi(l); T.chon = ch; tai() });
    q('#xd-tim', 'oninput', function (e) { T.tim = e.value.trim(); clearTimeout(gan.t); gan.t = setTimeout(tai, 350) });
    q('[data-xdid]', 'onchange', function (e) { if (e.checked) T.ids[e.dataset.xdid] = 1; else delete T.ids[e.dataset.xdid]; tai() }); q('#xd-tat', 'onchange', function (e) { (T.v.ds || []).forEach(function (r) { if (e.checked) T.ids[r[0]] = 1; else delete T.ids[r[0]] }); tai() });
    q('#xd-ca', 'onchange', function (e) { T.ca = e.checked; tai() }); q('#xd-het', 'onclick', function () { T.het = true; ve() });
    q('[name=xd-muc]', 'onchange', function (e) { T.muc = e.value; T.hoi = false; ve() }); q('#xd-ly', 'oninput', function (e) { T.ly = e.value });
    q('#xd-hoi', 'onclick', function () { if (T.muc === 'AN' && T.ly.trim().length < 5) { bao('Ghi lý do xoá, ít nhất 5 ký tự.'); var y = $('#xd-ly'); if (y) y.focus(); return } T.hoi = true; ve() }); q('#xd-kh', 'onclick', function () { T.hoi = false; ve() });
    q('#xd-co', 'onclick', lam); q('[data-xdkp]', 'onclick', khoiPhuc); q('[data-xdhan]', 'onclick', function (e) { xoaHan(DOT[+e.dataset.xdhan]) })
  }
  function bao(t) { var b = $('#xd-err'); if (b) b.innerHTML = '<div class="err" style="margin:12px 0 0">' + esc(t) + '</div>' }
  function lam(b) {
    var me = T, muc = T.muc, ids = T.chon ? Object.keys(T.ids) : []; b.disabled = true; b.textContent = muc === 'THU' ? 'Đang gỡ…' : 'Đang xoá…';
    rpc('u_xoa_lam', { p_loai: T.loai, p_muc: muc, p_loc: locGui(ids.length ? { ids: ids } : null), p_so: soLam()[0], p_ly_do: T.ly.trim(), p_req: rid() }).then(function (r) {
      var l = T.loai; if (me === T) T = moi(l); DOT = null; return lamMoi().catch(function () { }).then(function () { toast((muc === 'THU' ? 'Đã gỡ ' : 'Đã xoá ') + so(r.khach) + ' khách'); if (S.page === 'a_xoa') { render(); window.scrollTo(0, 0) } })
    }, function (e) { if (me !== T) return; var doi = /vừa đổi/.test((e && e.message) || ''); T.hoi = false; ve(); bao(loiTen(e)); if (doi) { tai(); toast('Số data vừa đổi, đã đếm lại.', 0, 1) } })
  }
  function khoiPhuc(b) {
    var x = DOT[+b.dataset.xdkp]; b.disabled = true; b.textContent = 'Đang trả…';
    rpc('u_xoa_khoi_phuc', { p_loai: x.loai, p_dot: x.dot, p_req: rid() }).then(function (r) { DOT = null; return lamMoi().catch(function () { }).then(function () { toast('Đã khôi phục ' + so(r.so) + ' khách' + (r.con ? ', ' + so(r.con) + ' khách đã được nạp lại nên giữ bản mới' : '')); if (S.page === 'a_xoa') render() }) }, function (e) { b.disabled = false; b.textContent = 'Khôi phục'; toast(loiTen(e), 0, 1) })
  }
  function xoaHan(x) {
    var d = document.createElement('div'); d.className = 'modal ksw'; d.innerHTML = '<div class="card ksm xdhm" role="dialog" aria-modal="true" aria-label="Xoá hẳn"><h2 style="font-size:18px">Xoá hẳn ' + so(x.khach) + ' khách · ' + TEN[x.loai] + '</h2><p style="margin:0 0 4px">Xoá thật khỏi hệ thống: thông tin khách, số điện thoại, lịch sử gọi, nhắn và kết quả của đợt “' + esc(x.ly_do) + '” (' + ngay(x.luc) + ').</p><p style="margin:0;color:var(--bad);font-weight:700">Không lấy lại được.</p><label class="gf">Gõ chữ XOA HAN để xác nhận<input id="xd-go" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div id="xd-hloi"></div><div class="acts" style="margin-top:14px"><button class="btn b3" data-thoi style="flex:1">Không xoá</button><button class="btn xdo" data-han style="flex:1" disabled>Xoá hẳn</button></div></div>';
    document.body.appendChild(d); var i = d.querySelector('#xd-go'), b = d.querySelector('[data-han]'), dang = false, dong = function () { if (!dang) d.remove() };
    d.onclick = function (e) { if (e.target === d) dong() }; d.onkeydown = function (e) { if (e.key === 'Escape') dong() }; d.querySelector('[data-thoi]').onclick = dong; i.oninput = function () { b.disabled = i.value.trim().toUpperCase() !== 'XOA HAN' }; i.focus();
    b.onclick = function () {
      dang = true; b.disabled = true; b.textContent = 'Đang xoá…';
      rpc('u_xoa_han', { p_loai: x.loai, p_dot: x.dot, p_go: i.value, p_req: rid() }).then(function (r) { d.remove(); toast('Đã xoá hẳn ' + so(r.so) + ' khách'); taiDot() }, function (e) { dang = false; b.disabled = false; b.textContent = 'Xoá hẳn'; d.querySelector('#xd-hloi').innerHTML = '<div class="err" style="margin:12px 0 0">' + esc(loiTen(e)) + '</div>' })
    }
  }
  /* mở từ Kho cọc: chọn sẵn loại, Shop, người nhập đang lọc ở đó */
  window.xoaMo = function (l, loc) { T = moi(l); for (var k in loc) if (loc[k]) T.loc[k] = loc[k]; S.page = 'a_xoa'; window.scrollTo(0, 0); render() };
  addEventListener('message', function (e) { if (e.origin !== location.origin || !e.data || e.data.xoaData !== 'coc' || !ME || ME.vai_tro !== 'ASM' || S.page !== 'coc_ds') return; window.xoaMo('coc', { shop: String(e.data.shop || ''), nv: String(e.data.nv || '') }) });
  X.pages.a_xoa = function () { return U.head('Xoá data', 'Lọc đúng phần cần bỏ, xem trước số khách, rồi chọn cách xoá.') + '<div id="xd" class="xd"><div class="card"><div class="meta">Đang đếm…</div></div></div><div id="xddl" class="meta"></div>' };
  /* 23/12: dung lượng Supabase và dọn chữ trong tin cũ (SQL 041). Máy chủ chưa có thì không hiện gì. */
  var DL = null;
  function mb(n) { return so(Math.round(n / 1048576)) }
  function veDL() {
    var e = $('#xddl'); if (!e || !DL) return; var p = Math.round(DL.tong / DL.gioi_han * 100), n = DL.don_duoc.tin;
    e.innerHTML = 'Dung lượng máy chủ: <b' + (p >= 80 ? ' style="color:var(--bad)"' : '') + '>' + mb(DL.tong) + ' / ' + mb(DL.gioi_han) + ' MB (' + p + '%)</b> · ' + so(DL.khach_cu[0]) + ' khách cũ · ' + so(DL.tin[0]) + ' lần nhắn, gọi' + (n ? ' · <button type="button" class="lk" id="xddon">Dọn chữ của ' + so(n) + ' tin cũ hơn 90 ngày ›</button>' : '');
    var b = $('#xddon'); if (b) b.onclick = function () {
      hoi('Dọn nội dung ' + so(n) + ' tin cũ?\nChỉ bỏ phần chữ của tin gửi hơn 90 ngày trước. Ngày giờ, người gửi, kết quả và mọi con số giữ nguyên. Phần chữ đã dọn không lấy lại được.', { ok: 'Dọn', xau: 1 }).then(function (y) { if (!y) return; b.disabled = true; rpc('u_asm_don_kho', { p_ngay: 90, p_req: rid() }).then(function (r) { toast('Đã dọn ' + so(r.tin) + ' tin'); DL = null; taiDL() }, function (e) { b.disabled = false; fail(e) }) })
    }
  }
  function taiDL() { if (DL && Date.now() - DL.luc < 300000) { veDL(); return } rpc('u_asm_dung_luong', {}).then(function (r) { DL = r; DL.luc = Date.now(); veDL() }, function () { }) }
  X.binders.push(function () { if (S.page !== 'a_xoa') return; tai(); taiDot(); taiDL() });
})();
