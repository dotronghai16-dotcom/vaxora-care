/* 27/12 (anh Hải): QUY CHUẨN biểu đồ và đánh giá, một bộ dùng chung cho mọi màn số liệu của ASM, Quản lý, Nhân viên (cả khung Cọc, Trắc nghiệm).
   Màn nào cần thì chèn VXBD.the(mã màn, cấu hình) sau phần số tổng, trước bảng dài. Tính trên máy từ số đang hiện, không lưu gì lên máy chủ; lựa chọn của người xem nhớ trên máy theo từng màn.
   Cấu hình: s [[mã, tên, 'le' tỷ lệ | 'diem' điểm | 'mot' một con số, đơn vị]] số liệu · x [[mã, tên, 'thoi' theo thời gian]] xem theo · hop(s, x) có dùng chung được không · mac biểu đồ mặc định [{s, x, d}] · tu(s) tự chọn x, d khi người xem chưa chọn · don đơn vị đếm · nut nút thêm ·
   lay(k) trả {S [[mã, tên, màu]], R [{k, ten, nho, n, v, p}], n, ma(mã phần, dòng)} · mo(chuỗi của ma) mở đúng danh sách · dg() trả {ten, d [[nhãn, số, chú thích]], tot, can [[tên, lý do, chuỗi mở]], tenCan} */
var VXBD = (function () {
  var C = {}, NHO = {}, DANG = [['cot', 'Cột'], ['duong', 'Đường'], ['tron', 'Tròn']], PH = "Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif", DO = document.createElement('canvas').getContext('2d');
  /* Màu theo ý nghĩa, giống nhau ở mọi màn: tiến độ nhạt tới đậm; TCQG xanh dương, Cọc cam, Khách cũ xanh ngọc. Mã màu bên phải dùng cho ảnh gửi đi (luôn nền sáng) */
  var MAUS = { chua: ['--sg0', '#C9D6DD'], dang: ['--sg1', '#62B5BC'], hen: ['--sg2', '#168791'], tot: ['--sg2', '#168791'], xong: ['--sg3', '#05525A'], dung: ['--sg4', '#8A97A3'], data: ['--bl3', '#4A5FD0'], coc: ['--bl2', '#E56A17'], kc: ['--bl1', '#04959B'], GOI: ['--sg1', '#62B5BC'], NHAN: ['--sg3', '#05525A'], tre: ['--bad', '#b3261e'], ink: ['--ink', '#101519'], mut: ['--muted', '#455768'], ke: ['--line', '#E0E5EB'], nen: ['--card', '#ffffff'] };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }
  function so(n) { return Number(n || 0).toLocaleString('vi-VN') }
  function soLe(n) { return n.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) }
  function phan(a, b) { return b ? Math.round(a / b * 100) : 0 }
  function tim(A, k) { return A.filter(function (x) { return x[0] === k })[0] }
  function dai(t, px, dam) { DO.font = (dam || 400) + ' ' + px + 'px ' + PH; return DO.measureText(String(t).replace(/\d/g, '0')).width }   /* chữ số trong app rộng đều nhau */
  function got(t, w, px, dam) { if (dai(t, px, dam) <= w) return t; while (t.length > 1 && dai(t + '…', px, dam) > w) t = t.slice(0, -1); return t.trim() + '…' }
  function chuS(x, y, t, px, mau, dam, neo) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + px + '"' + (dam ? ' font-weight="' + dam + '"' : '') + (neo ? ' text-anchor="' + neo + '"' : '') + ' style="fill:' + mau + '">' + esc(t) + '</text>' }
  function khoi(x, y, w, h, tron, mau, ma) { var r = Math.min(4, w / 2, h / 2), d = tron === 'tren' ? 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (y + h) + 'z' : tron === 'phai' ? 'M' + x + ' ' + y + 'h' + (w - r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'q0 ' + r + ' ' + -r + ' ' + r + 'h' + -(w - r) + 'z' : 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z'; return '<path d="' + d + '" style="fill:' + mau + '"' + (ma ? ' data-bdm="' + esc(ma) + '"' : '') + '/>' }
  /* Kiểu xem đang dùng được; chọn không hợp thì tự lùi về kiểu gần nhất */
  function kieu(cf, c) {
    var s = tim(cf.s, c.s) || cf.s[0], A = cf.x.filter(function (x) { return !cf.hop || cf.hop(s[0], x[0]) }), t = c.x && tim(A, c.x) || !cf.tu ? c : cf.tu(s, c), x = tim(A, t.x) || A[0], D_ = DANG.filter(function (d) { return d[0] === 'duong' ? x[2] === 'thoi' : d[0] === 'tron' ? !s[2] : 1 });
    return { s: s[0], tenS: s[1], X: A, x: x[0], tenX: x[1], thoi: x[2] === 'thoi', D: D_, d: (tim(D_, t.d) || D_[0])[0], le: s[2] === 'le' || s[2] === 'diem', diem: s[2] === 'diem', don: s[3] || cf.don || 'khách' }
  }
  /* Vẽ một biểu đồ rộng W; m(k) cho màu (màn hình theo sáng, tối; ảnh gửi đi luôn nền sáng). Trả về mã SVG và chiều cao */
  function hinh(k, Z, W, m, het) {
    var S = Z.S, R = Z.R, s = '', y = 0, i; if (!Z.n) return { h: 60, s: chuS(0, 34, 'Chưa có số liệu.', 14, m('mut')), n: 0 };
    function tl(p) { return Math.round(p * 100) + (k.diem ? '' : '%') } function ma(a, r) { return Z.ma ? Z.ma(a, r) : '' } function goc(r) { return r.n ? ma('', r) : '' }
    function tip(r) { return r.ten + '\n' + (k.le ? S[0][1] + ': ' + tl(r.p) + (k.diem ? ' · ' + so(r.n) + ' ' + k.don : ' (' + so(r.v[0]) + '/' + so(r.n) + ' ' + k.don + ')') : S.map(function (q, j) { return r.v[j] ? q[1] + ': ' + so(r.v[j]) : '' }).filter(Boolean).concat(S.length > 1 ? 'Tổng: ' + so(r.n) : []).join('\n')) }
    if (k.d === 'tron') {
      var tg = S.map(function (q, j) { return R.reduce(function (t, r) { return t + r.v[j] }, 0) }), hep = W < 340, H = hep ? 172 + S.length * 30 : Math.max(176, S.length * 30 + 26), X0 = Math.max(0, (W - 400) / 2), cx = hep ? W / 2 : X0 + 82, cy = hep ? 80 : H / 2, r1 = 76, r2 = 48, g0 = -Math.PI / 2, lx = hep ? 0 : X0 + 184, ly = hep ? 188 : cy - (S.length - 1) * 15 + 5;   /* khung hẹp: chú thích nằm dưới vòng tròn */
      S.forEach(function (q, j) {
        if (tg[j]) { var g1 = g0 + tg[j] / Z.n * Math.PI * 2, P = function (r, g) { return (cx + r * Math.cos(g)).toFixed(2) + ' ' + (cy + r * Math.sin(g)).toFixed(2) }, f = g1 - g0 > Math.PI ? 1 : 0; s += (tg[j] === Z.n ? '<circle cx="' + cx + '" cy="' + cy + '" r="62" style="fill:none;stroke:' + m(q[2]) + ';stroke-width:28"' : '<path d="M' + P(r1, g0) + 'A' + r1 + ' ' + r1 + ' 0 ' + f + ' 1 ' + P(r1, g1) + 'L' + P(r2, g1) + 'A' + r2 + ' ' + r2 + ' 0 ' + f + ' 0 ' + P(r2, g0) + 'z" style="fill:' + m(q[2]) + ';stroke:' + m('nen') + ';stroke-width:2"') + (ma(q[0]) ? ' data-bdm="' + esc(ma(q[0])) + '"' : '') + ' data-bdtip="' + esc(q[1] + ': ' + so(tg[j]) + ' (' + phan(tg[j], Z.n) + '%)') + '"/>'; g0 = g1 }
        s += '<rect x="' + lx + '" y="' + (ly + j * 30 - 10) + '" width="11" height="11" rx="3" style="fill:' + m(q[2]) + '"/>' + chuS(lx + 19, ly + j * 30, got(q[1], W - lx - 104, 13), 13, m('mut')) + chuS(Math.min(W, X0 + 400), ly + j * 30, so(tg[j]) + ' · ' + phan(tg[j], Z.n) + '%', 13, m('ink'), 700, 'end')
      });
      return { h: H, s: s + chuS(cx, cy + 4, so(Z.n), 24, m('ink'), 800, 'middle') + chuS(cx, cy + 21, k.don, 12, m('mut'), 0, 'middle'), n: 0 }
    }
    if (!k.thoi) {
      var A = het || R.length < 11 ? R : R.slice(0, 8), mx = k.le ? 1 : R.reduce(function (t, r) { return Math.max(t, r.n) }, 1);
      A.forEach(function (r) {
        var v = k.le ? tl(r.p) : so(r.n), px = k.diem ? ' điểm' : k.le ? ' / ' + so(r.n) + ' ' + k.don : '', w = dai(v, 13, 700) + dai(px, 12) + 10, x = 0, g = goc(r); s += '<g data-bdtip="' + esc(tip(r)) + '"' + (k.le && !k.diem && r.n < 5 ? ' opacity=".5"' : '') + '><rect x="0" y="' + y + '" width="' + W + '" height="34" fill="transparent"' + (g ? ' data-bdm="' + esc(g) + '"' : '') + '/>' + chuS(0, y + 14, got(r.ten, W - w, 13, 500), 13, m('ink'), 500) + (px ? chuS(W, y + 14, px, 12, m('mut'), 0, 'end') : '') + chuS(W - (px ? dai(px, 12) : 0), y + 14, v, 13, m('ink'), 700, 'end');
        if (k.le) s += khoi(0, y + 20, W, 9, 'phai', m('ke')) + (r.v[0] ? khoi(0, y + 20, Math.max(3, W * Math.min(1, r.p)), 9, 'phai', m(S[0][2]), ma(S[0][0], r)) : ''); else { var cuoiJ = -1; r.v.forEach(function (q, j) { if (q) cuoiJ = j }); r.v.forEach(function (q, j) { if (!q) return; var b = W * q / mx; s += khoi(+x.toFixed(1), y + 20, +Math.max(2, b - (j < cuoiJ ? 2 : 0)).toFixed(1), 9, j === cuoiJ ? 'phai' : '', m(S[j][2]), ma(S[j][0], r)); x += b }) } s += '</g>'; y += 38
      }); y -= 4
    } else {
      var n = R.length, HH = W < 420 ? 190 : 216, T = 18, day = HH - 22, dg_ = k.d === 'duong', mx2 = k.le ? 1 : R.reduce(function (t, r) { return Math.max(t, dg_ ? Math.max.apply(0, r.v) : r.n) }, 1), tho = mx2 / 4, muoi = Math.pow(10, Math.floor(Math.log(tho) / Math.LN10)), bc = k.le ? .25 : Math.max(1, (muoi >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]).filter(function (q) { return q * muoi >= tho - 1e-9 })[0] * muoi), top = Math.ceil(mx2 / bc - 1e-9) * bc, nhY = function (v) { return k.le ? tl(v) : so(v) }, Lf = dai(nhY(top), 11) + 10, cw = (W - Lf) / n, bw = Math.max(2, Math.min(28, cw * .7)), Y = function (v) { return T + (day - T) * (1 - v / top) }, nho = function (r) { return r.nho || r.ten }, rN = R.reduce(function (t, r) { return Math.max(t, dai(nho(r), 11)) }, 0), buocN = Math.ceil((rN + 8 + Math.max(0, (rN - cw) / 2)) / cw)   /* nhãn cuối bị đẩy vào trong mép */, D_ = S.map(function () { return [] });
      for (i = 0; i <= top + 1e-9; i += bc) s += '<path d="M' + Lf.toFixed(1) + ' ' + Y(i).toFixed(1) + 'H' + W + '" style="stroke:' + m('ke') + ';stroke-width:1"/>' + chuS(Lf - 6, Y(i) + 4, nhY(i), 11, m('mut'), 0, 'end');
      R.forEach(function (r, q) {
        var x = Lf + cw * q + cw / 2, dinh = k.le ? Y(r.p) : Y(r.n), nh = k.le ? tl(r.p) : so(r.n), f = day, g = goc(r); s += '<g data-bdtip="' + esc(tip(r)) + '"' + (k.le && r.n < 5 && !dg_ ? ' opacity=".5"' : '') + '><rect class="cvhv" x="' + (x - cw / 2).toFixed(1) + '" y="' + T + '" width="' + cw.toFixed(1) + '" height="' + (day - T) + '" fill="transparent"' + (g ? ' data-bdm="' + esc(g) + '"' : '') + '/>';
        if (dg_) S.forEach(function (z, j) { if (!k.le || r.n) D_[j].push([x, Y(k.le ? r.p : r.v[j]), q]) }); else {
          var cj = -1; r.v.forEach(function (z, j) { if (z) cj = j }); r.v.forEach(function (z, j) { if (!z) return; var hh = k.le ? day - Y(r.p) : day - Y(z), h2 = Math.max(1.5, hh - (j < cj ? 2 : 0)); s += khoi(+(x - bw / 2).toFixed(1), +(f - h2).toFixed(1), +bw.toFixed(1), +h2.toFixed(1), j === cj ? 'tren' : '', m(S[j][2]), ma(S[j][0], r)); f -= hh });
          if (r.n && dai(nh, 11, 600) + 3 < cw) s += chuS(x, dinh - 5, nh, 11, m('ink'), 600, 'middle')
        }
        s += '</g>'; if ((n - 1 - q) % buocN === 0) { var mep = x + dai(nho(r), 11) / 2 > W; s += chuS(mep ? W : x, HH - 5, nho(r), 11, m('mut'), 0, mep ? 'end' : 'middle') }
      });
      if (dg_) D_.forEach(function (P, j) { if (!P.length) return; s += '<g style="pointer-events:none"><path d="' + P.map(function (p, a) { return (a && p[2] === P[a - 1][2] + 1 ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) }).join('') + '" style="fill:none;stroke:' + m(S[j][2]) + ';stroke-width:2;stroke-linejoin:round"/>' + (cw > 12 ? P.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" style="fill:' + m(S[j][2]) + ';stroke:' + m('nen') + ';stroke-width:2"/>' }).join('') : '') + '</g>' }); y = HH
    }
    if (S.length > 1) { var lx2 = 0; y += 22; S.forEach(function (q) { var w = 17 + dai(q[1], 12) + 16; if (lx2 && lx2 + w - 16 > W) { lx2 = 0; y += 20 } s += '<rect x="' + lx2.toFixed(1) + '" y="' + (y - 10) + '" width="11" height="11" rx="3" style="fill:' + m(q[2]) + '"/>' + chuS(lx2 + 17, y, q[1], 12, m('mut')); lx2 += w }); y += 6 }
    return { h: Math.ceil(y), s: s, n: !k.thoi && R.length > 10 ? R.length : 0 }
  }
  /* Gom nhanh: ds các việc → S, R theo khoá; phan(việc) trả vị trí phần (hoặc -1), dem(việc) có tính vào mẫu số không */
  function gom(k, ds, S, o) {
    var G = {}, R; ds.forEach(function (x) { if (o.dem && !o.dem(x)) return; var key = o.khoa(x), r = G[key] = G[key] || { k: key, n: 0, v: S.map(function () { return 0 }) }, j = o.phan(x); r.n++; if (j >= 0) r.v[j]++ });
    R = Object.keys(G).map(function (q) { var r = G[q]; r.p = r.n ? r.v[0] / r.n : 0; r.ten = o.ten(q); return r }); xep(k, R); return { S: S, R: R, n: R.reduce(function (t, r) { return t + r.n }, 0), ma: o.ma }
  }
  function xep(k, R) { return R.sort(function (a, b) { return k.le ? (b.n >= 5) - (a.n >= 5) || b.p - a.p || b.n - a.n : b.n - a.n }) }

  /* ---------- khung trên màn ---------- */
  function nho(id) { if (!NHO[id]) { var v = null; try { v = JSON.parse(localStorage.getItem('bd_' + id) || 'null') } catch (e) { } NHO[id] = { an: v && v.an ? 1 : 0, bd: (v && v.bd && v.bd.length ? v.bd.slice(0, 4) : C[id].mac).map(function (c) { return { s: c.s, x: c.x, d: c.d } }) } } return NHO[id] }
  function luu(id) { try { localStorage.setItem('bd_' + id, JSON.stringify({ an: NHO[id].an, bd: NHO[id].bd.map(function (c) { return { s: c.s, x: c.x, d: c.d } }) })) } catch (e) { } }
  function o(i, t, A, v) { return '<select class="bd' + t + '" data-bd="' + i + '|' + t + '" aria-label="' + { d: 'Dạng biểu đồ', x: 'Xem theo', s: 'Số liệu' }[t] + '">' + A.map(function (a) { return '<option value="' + a[0] + '"' + (a[0] === v ? ' selected' : '') + '>' + esc(a[1]) + '</option>' }).join('') + '</select>' }
  function ruot(id) {
    var cf = C[id], n = nho(id); return '<div class="bdhd"><h2><button type="button" class="cvm" data-bdn="an" aria-expanded="' + !n.an + '">Biểu đồ<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h2><div class="chips">' + (n.bd.length < 4 && !n.an ? '<button type="button" class="chip" data-bdn="them">+ Thêm</button>' : '') + (cf.nut || '') + '</div></div>' + (n.an ? '' : '<div class="cvbg">' + n.bd.map(function (c, i) {
      var k = kieu(cf, c); return '<section class="cvbi"><div class="cvbs">' + (cf.s.length > 1 ? o(i, 's', cf.s, k.s) : '') + (k.d === 'tron' || k.X.length < 2 ? '' : o(i, 'x', k.X, k.x)) + (k.D.length > 1 ? o(i, 'd', k.D, k.d) : '') + (n.bd.length > 1 ? '<button type="button" class="cvbx" data-bdn="bo|' + i + '" aria-label="Bỏ biểu đồ này">×</button>' : '') + '</div><div class="cvbh" data-bdh="' + i + '"></div></section>' }).join('') + '</div>')
  }
  function mau(k) { return 'var(' + MAUS[k][0] + ')' }
  function ve(e) {
    var id = e.dataset.bdt, cf = C[id]; if (!cf) return; e.querySelectorAll('[data-bdh]').forEach(function (d) {
      var i = +d.dataset.bdh, c = nho(id).bd[i], W = Math.floor(d.clientWidth); if (!c || W < 120) return; var k = kieu(cf, c), z = hinh(k, cf.lay(k), W, mau, c.h);
      d.innerHTML = '<svg width="' + W + '" height="' + z.h + '" viewBox="0 0 ' + W + ' ' + z.h + '" role="img" aria-label="Biểu đồ ' + esc(k.tenS) + '">' + z.s + '</svg>' + (z.n ? '<button type="button" class="bdl" data-bdn="het|' + i + '">' + (c.h ? 'Thu gọn' : 'Xem đủ ' + z.n) + '</button>' : ''); d.__w = W
    })
  }
  /* Vẽ sau khi màn đã hiện để không chậm chuyển menu; khung đổi bề rộng (xoay máy, mở lại màn đang giữ) thì tự vẽ lại */
  var RO = new ResizeObserver(function (L) { L.forEach(function (x) { var e = x.target, d = e.querySelector('[data-bdh]'); if (!e.isConnected) { RO.unobserve(e); return } if (d && d.clientWidth >= 120 && Math.abs(d.clientWidth - (d.__w || 0)) > 1) requestAnimationFrame(function () { if (e.isConnected) ve(e) }) }) });
  function gan() { document.querySelectorAll('[data-bdt]').forEach(function (e) { if (!e.__bd) { e.__bd = 1; RO.observe(e) } }) }
  function dgThe(id, G) {
    if (!G) return ''; function ds(t, A, l) { return A && A.length ? '<div class="cvdl ' + l + '"><b>' + t + '</b>' + A.map(function (a) { return '<div>' + (a[0] ? (a[2] ? '<button type="button" class="bdl" data-bdm="' + esc(a[2]) + '">' + esc(a[0]) + '</button> ' : '<b class="bdl">' + esc(a[0]) + '</b> ') + '<span>' + esc(a[1]) + '</span>' : a[2] ? '<button type="button" class="bdl" data-bdm="' + esc(a[2]) + '">' + esc(a[1]) + ' ›</button>' : '<span>' + esc(a[1]) + '</span>') + '</div>' }).join('') + '</div>' : '' }
    var t = ds('Làm tốt', G.tot, 'ok') + ds(G.tenCan || 'Cần xử lý trước', G.can, 'wa'); return '<div class="card" data-bdg="' + id + '"><div class="bdhd"><h2>' + (G.ten || 'Đánh giá') + '</h2></div><div class="cvdd">' + G.d.map(function (d) { return '<div><span class="l">' + d[0] + '</span><b>' + esc(d[1]).replace(/ (.*)$/, ' <em>$1</em>') + '</b><small>' + esc(d[2]) + '</small></div>' }).join('') + '</div>' + (t ? '<div class="cvd2">' + t + '</div>' : '') + '</div>'
  }
  function the(id, cf) { C[id] = cf; setTimeout(gan); return (cf.s ? '<div class="card" data-bdt="' + id + '">' + ruot(id) + '</div>' : '') + (cf.dg ? dgThe(id, cf.dg()) : '') }

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return; var b = t.closest('[data-bdm]'), c = b && b.closest('[data-bdt],[data-bdg]'), id = c && (c.dataset.bdt || c.dataset.bdg); if (id && C[id] && C[id].mo) { C[id].mo(b.dataset.bdm); return }
    b = t.closest('[data-bdn]'); c = b && b.closest('[data-bdt]'); if (!c) return; id = c.dataset.bdt; var p = b.dataset.bdn.split('|'), n = nho(id); if (p[0] === 'het') { n.bd[+p[1]].h = !n.bd[+p[1]].h; return ve(c) }
    if (p[0] === 'an') n.an = n.an ? 0 : 1; else if (p[0] === 'bo') n.bd.splice(+p[1], 1); else { var cf = C[id], co = {}; n.bd.forEach(function (x) { co[kieu(cf, x).s] = 1 }); n.bd.push({ s: (cf.s.filter(function (x) { return !co[x[0]] })[0] || cf.s[0])[0], x: '', d: 'cot' }) } luu(id); c.innerHTML = ruot(id); ve(c)
  });
  document.addEventListener('change', function (e) { var t = e.target, bd = t && t.dataset && t.dataset.bd, c = bd && t.closest('[data-bdt]'); if (!c) return; var id = c.dataset.bdt, q = bd.split('|'), g = nho(id).bd[+q[0]], k = kieu(C[id], g); g.d = k.d; g.x = g.x && k.x; g[q[1]] = t.value; if (q[1] === 'd' && !g.x) g.x = k.x; g.h = 0; luu(id); c.innerHTML = ruot(id); ve(c); q = c.querySelector('[data-bd="' + bd + '"]'); if (q) q.focus() });
  /* ô nhỏ hiện số khi rê chuột lên biểu đồ */
  var TIP; document.addEventListener('pointermove', function (e) { var g = e.pointerType === 'mouse' && e.target.closest && e.target.closest('[data-bdtip]'); if (!g) { if (TIP) TIP.hidden = true; return } if (!TIP) { TIP = document.createElement('div'); TIP.className = 'cvtip'; document.body.appendChild(TIP) } TIP.textContent = g.dataset.bdtip; TIP.hidden = false; TIP.style.left = Math.min(innerWidth - TIP.offsetWidth - 8, e.clientX + 14) + 'px'; TIP.style.top = Math.max(8, e.clientY - TIP.offsetHeight - 12) + 'px' });

  var G0 = getComputedStyle(document.documentElement).getPropertyValue('--sg0').trim() ? '' : ':root{--sg0:#C9D6DD;--sg1:#62B5BC;--sg2:#168791;--sg3:#05525A;--sg4:#8A97A3;--bl1:#04959B;--bl2:#E56A17;--bl3:#4A5FD0}@media(prefers-color-scheme:dark){:root{--sg0:#2B4558;--sg1:#23747D;--sg2:#37A7B0;--sg3:#9ADDE2;--sg4:#6C7B88;--bl1:#199AA4;--bl2:#D9702A;--bl3:#6F83EA}.cvbs select{background:var(--card)}}[data-bdt],[data-bdg]{margin-top:10px}[data-bdt] h2,[data-bdg] h2{font-size:17px}[data-bdt] svg.i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}';   /* khung Cọc, Trắc nghiệm chưa có bộ màu này */
  var st = document.createElement('style'); st.textContent = G0 +
    '#cvkq [data-bdt],#cvkq [data-bdg]{margin-top:14px}.bdhd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}.bdhd h2{margin:0}.bdhd .chips{margin:0}.cvm{border:0;background:none;padding:0;font:inherit;color:inherit;display:inline-flex;align-items:center;gap:6px;min-height:44px}.cvm svg.i{transition:transform .2s;color:var(--teal-d)}.cvm[aria-expanded=true] svg.i{transform:rotate(180deg)}' +
    '.cvbg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:22px 28px;margin-top:10px}.cvbi{min-width:0}.cvbs{display:flex;gap:6px;margin-bottom:12px}.cvbs select{min-width:0;flex:1 1 auto;border:1px solid var(--line);border-radius:var(--r-sm,12px);background:var(--card);padding:0 8px;min-height:42px;font-size:14px;font-weight:600;text-overflow:ellipsis}.cvbx{border:0;background:none;width:36px;min-height:42px;font-size:20px;color:var(--muted);flex:none;margin-left:auto}.cvbh{min-height:170px}.cvbh svg{display:block;overflow:visible}.cvbh [data-bdm]{cursor:pointer}.cvbh g:hover>.cvhv{fill:var(--tint)}' +
    '.cvtip{position:fixed;z-index:80;pointer-events:none;white-space:pre-line;background:var(--navy);color:#fff;border-radius:10px;padding:8px 11px;font-size:13px;line-height:1.5;box-shadow:0 6px 20px rgba(8,42,62,.3)}.bdl{border:0;background:none;padding:0;font:inherit;font-weight:600;color:var(--ink);text-align:left}button.bdl{text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}.cvbh>.bdl{min-height:40px;color:var(--teal-d);text-decoration:none}' +
    '.cvdd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 20px;margin-top:10px}.cvdd .l{display:block;font-size:13px;color:var(--muted)}.cvdd b{display:block;font-size:20px;letter-spacing:-.3px}.cvdd em{font-style:normal;font-size:14px;letter-spacing:0}.cvdd small{display:block;color:var(--muted);font-size:13px}.cvd2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px 28px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}.cvdl>b{font-size:14px}.cvdl.ok>b{color:var(--ok)}.cvdl.wa>b{color:var(--warn)}.cvdl>div{padding:5px 0;font-size:14px}.cvdl .bdl{margin-right:6px}.cvdl span{color:var(--muted)}' +
    '@media(max-width:959px){.cvdd{grid-template-columns:repeat(2,minmax(0,1fr))}.cvbs{flex-wrap:wrap}.cvbs select{flex:1 1 76px;order:2}.cvbs .bdx{flex:1 1 152px}.cvbs .bds{flex:1 1 60%;order:0}.cvbx{order:1}}@media(prefers-color-scheme:dark){.cvm svg.i,.cvbh>.bdl{color:#7fd6dc}}';
  document.head.appendChild(st);
  return { the: the, hinh: hinh, kieu: function (id, c) { return kieu(C[id], c) }, bd: function (id) { return nho(id).bd }, gom: gom, xep: xep, MAUS: MAUS, dai: dai, got: got, chuS: chuS, so: so, soLe: soLe, phan: phan, PH: PH }
})();
