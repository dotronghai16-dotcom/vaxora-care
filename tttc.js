/* Phần BỔ SUNG cho khối Trung tâm tiêm chủng: nhóm "Khách cũ". Không sửa mã app, chỉ thêm mục, dùng lại đúng lớp giao diện của app. */
(function(){
var MAU=!!window.__DEMO_MOCK; /* true: demo dữ liệu giả; false: bản demo đăng nhập thật, phải ghi rõ Khách cũ là số liệu mẫu */
var CNT={sau:0,mui:0,mua:0,cu:0,all:0};
function cntMoi(){return {sau:0,mui:0,moi:0,mua:0,cu:0,xong:0,all:0}}
/* Việc khách cũ của người đang đăng nhập: dùng cho chuông, dòng chào Hôm nay và số trên menu */
var KC=[],kcLuc=0,kcKy='',kcTk='',kcDem='';   /* kcTk: số đang giữ là của tài khoản nào. Đăng xuất không tải lại trang, máy dùng chung không được lẫn người trước */
function kcDs(){return ME&&kcTk===ME.ma_tk?KC:[]}
function kcCan(){return kcDs().filter(function(k){return !k.cho&&k.s>=40}).sort(function(a,b){return b.s-a.s})}   /* đúng mục "Cần làm" ở màn chăm sóc */
function soKc(){var n=MAU?CNT.all:kcCan().length;return n?'<span class="n">'+n+'</span>':''}
function kcOn(){return String(S.page).indexOf('kc_')===0}
function go(p){S.page=p;S.sel=null;S.open=false;window.scrollTo(0,0);render();document.querySelectorAll('.modal').forEach(function(m){m.remove()})}
function btn(p,icon,label,cls,extra){var b=document.createElement('button');b.type='button';b.className=cls+(S.page===p?' on':'');b.dataset.kc=p;b.innerHTML=ic(icon)+label+(extra||'');b.onclick=function(){go(p)};return b}
function decorate(){if(!ME)return;if(kcTk&&kcTk!==ME.ma_tk){KC=[];kcTk='';kcKy='';CNT=cntMoi()}var asm=ME.vai_tro==='ASM',ql=ME.vai_tro==='QUAN_LY',side=document.getElementById('side'),tabs=document.getElementById('tabs');
 if(side&&side.children.length&&!side.querySelector('[data-kc]')){var g=[].filter.call(side.querySelectorAll('.grp'),function(x){return x.textContent.trim()===(asm?'Dữ liệu':'Hiệu quả')})[0];if(g){var h=document.createElement('div');h.className='grp';h.textContent='Khách cũ';h.dataset.kcg=1;var a=[h,btn('kc_nhap','user','Nhập khách','nav'),btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc())];if(ql)a.push(btn('kc_tt','chart','Khách cũ trung tâm','nav'));if(asm)a.push(btn('kc_tt','chart','Quản lý khách cũ','nav'));a.forEach(function(n){side.insertBefore(n,g)})}}
 if(tabs&&tabs.children.length&&!tabs.querySelector('[data-kc]')){var t=btn('kc_cham','team','Khách cũ','tab',!MAU&&kcCan().length?'<i class="tdot" aria-hidden="true"></i>':'');t.style.position='relative';t.onclick=kcSheet;var more=tabs.querySelector('#tmore');more?tabs.insertBefore(t,more):tabs.appendChild(t);tabs.style.setProperty('--n',tabs.children.length)}
 document.querySelectorAll('[data-kc]').forEach(function(b){b.classList.toggle('on',b.dataset.kc===S.page||(b.classList.contains('tab')&&kcOn()))})}
function kcSheet(){var d=document.createElement('div');d.className='modal';var c=document.createElement('div');c.className='card';c.style.cssText='width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))';c.innerHTML='<h2 style="font-size:17px;margin:2px 4px 8px">Khách cũ</h2>';
 c.appendChild(btn('kc_nhap','user','Nhập khách','nav'));c.appendChild(btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc()));if(ME.vai_tro==='ASM')c.appendChild(btn('kc_tt','chart','Quản lý khách cũ','nav'));if(ME.vai_tro==='QUAN_LY')c.appendChild(btn('kc_tt','chart','Khách cũ trung tâm','nav'));
 d.appendChild(c);document.body.appendChild(d);d.onclick=function(e){if(e.target===d)d.remove()}}
/* Hàng "Khách cũ" trên Hôm nay: nhân bản đúng ô của app rồi đổi chữ */
function home(){return ME&&S.page===(ME.vai_tro==='ASM'?'a_tq':'today')}
/* 19/12 (anh Hải: Hôm nay không khớp khách đang xử lý). NV, QL: bốn thẻ cộng lại đúng bằng số "Cần làm" ở Chăm sóc khách cũ (trước đây khách "Mời tiêm" từ file không có thẻ).
   ASM: thẻ cho biết đã giao bao nhiêu, còn bao nhiêu chưa giao (ASM không trực tiếp chăm nên ba thẻ cũ luôn bằng 0). */
function kcGiao(){var a=DB.tk===(ME&&ME.ma_tk)?DB.kc:null;if(!a)return null;if(kcGiao.a===a)return kcGiao.o;var o={giao:0,nguoi:0,lam:0,cho:0,chua:0,xong:0},ng={};
 a.forEach(function(k){if(k.trang_thai==='HUY')return;if(k.ma_tk_cham){o.giao++;if(k.trang_thai==='XONG')o.xong++;ng[k.ma_tk_cham]=1;if(kcDaLam(k))o.lam++}else if(k.trang_thai==='MO'){if(k.id_shop||k.nhan_them)o.cho++;else o.chua++}});
 o.nguoi=Object.keys(ng).length;if(a.du===false&&a.kho)o.chua+=a.kho.so;kcGiao.a=a;return kcGiao.o=o}
function sv(n){return n.toLocaleString('vi-VN')}
function moKc(p,loc){window.KCLOC=loc||null;go(p)}
function hangKc(){if(ME.vai_tro==='ASM'){var g=kcGiao(),s=function(x){return g?sv(x):'–'};
  return {ten:'Khách cũ',the:[['kc_tt','teal',s(g&&g.giao),'Đã giao cho nhân viên',g?g.nguoi+' người đang giữ'+(g.cho?' · '+sv(g.cho)+' để chung, chờ nhận':''):'Đang tải…','team'],['kc_nhap','warn',s(g&&g.chua),'Chưa giao','Còn trong kho · bấm để chia','list',{chia:1}],['kc_tt','ok',s(g&&g.lam),'Đã chăm ít nhất một lần',g?sv(g.xong)+' khách đã xong':'','call'],['kc_nhap','ok','＋','Nhập khách vừa tiêm','Nhập tay hoặc tải file','user']]}}
 var co=MAU||kcTk===ME.ma_tk,c=CNT,n=function(x){return co?sv(x):'–'},moi=(c.moi||0)+c.cu,can=kcCan().length;
 return {ten:'Khách cũ'+(co&&!MAU?' · '+sv(can)+' cần làm':''),hn:MAU||!co?0:kcHomNay(),k5:1,the:[['kc_cham','teal',n(moi),'Mời tiêm khách cũ','Theo danh sách được giao','team',{f:c.moi&&c.cu?'can':c.cu?'cu':'moi'}],['kc_cham','teal',n(c.sau),'Hỏi thăm sau tiêm','D+1, D+3, D+7','call',{f:'sau'}],['kc_cham','warn',n(c.mui),'Đến hạn mũi tiếp','Sắp tới hạn hoặc đã trễ','clock',{f:'mui'}],['kc_cham','teal',n(c.mua),'Đã mua chưa tiêm','Cần chốt lịch','list',{f:'mua'}],['kc_nhap','ok','＋','Nhập khách vừa tiêm','Nhập tay hoặc tải file','user']]}}
/* số khách cũ đã ghi kết quả hôm nay: cùng cách đếm với dòng chào và bộ lọc Theo ngày */
function kcHomNay(){if(!DB.kc||!DB.xong||DB.tk!==ME.ma_tk)return 0;var ky=DB.luc;if(kcHomNay.ky===ky&&kcHomNay.tk===ME.ma_tk)return kcHomNay.n;kcHomNay.ky=ky;kcHomNay.tk=ME.ma_tk;return kcHomNay.n=dbCua(dbMuc()).filter(function(x){return x.loai==='kc'&&x.hn}).length}
function todayRow(){var m=document.getElementById('main');if(!m)return;var asm=ME.vai_tro==='ASM',H=hangKc(),ky=JSON.stringify(H),cu=m.querySelector('[data-kcrow="1"]');
 if(cu){if(cu._ky===ky)return;cu._ky=ky;veHang(cu,cu.nextSibling,H);return}
 var w=m.querySelector('.hnw');
 if(asm){var tv=m.querySelector('section.tov');if(!tv)return;w=tv.querySelector('.hnw[data-kcw]');if(!w){w=document.createElement('div');w.className='hnw';w.dataset.kcw=1;w.style.gridColumn='1/-1';tv.insertBefore(w,tv.firstChild)}}else if(!w)return;
 var h=document.createElement('div');h.className='hng';h.dataset.kcrow=1;h._ky=ky;var row=document.createElement('div');veHang(h,row,H);w.appendChild(h);w.appendChild(row);
 /* ASM: nút làm bài trắc nghiệm ngay trên Tổng quan */
 if(asm){var h2=document.createElement('div');h2.className='hng';h2.dataset.kcrow=2;h2.textContent='Học tập';var r2=document.createElement('div');r2.className='hngr';var b=document.createElement('button');b.type='button';b.className='hnk teal';b.innerHTML='<span class="hnki" aria-hidden="true">'+ic('book')+'</span><span class="hnkn">▶</span><span class="hnkl">Làm bài trắc nghiệm</span><span class="hnks">Câu đã duyệt, chấm ngay</span>';b.onclick=function(){go('tn_thu')};r2.appendChild(b);w.appendChild(h2);w.appendChild(r2)}}
function veHang(h,row,H){h.textContent=H.ten;h.classList.toggle('dbh2',!!H.hn);if(H.hn){var b=document.createElement('button');b.type='button';b.className='dbln';b.textContent='Đã chăm '+H.hn+' ›';b.title='Khách cũ đã chăm hôm nay';b.onclick=function(){moKc('kc_cham',{ngay:agY(new Date())})};h.appendChild(b)}
 row.className='hngr'+(H.k5?' h3 kc5':'');row.innerHTML='';H.the.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='hnk '+x[1]+(x[2]===0||x[2]==='0'?' z':'');b.innerHTML='<span class="hnki" aria-hidden="true">'+ic(x[5])+'</span><span class="hnkn">'+x[2]+'</span><span class="hnkl">'+x[3]+'</span><span class="hnks">'+x[4]+'</span>';b.onclick=function(){moKc(x[0],x[6])};row.appendChild(b)})}
function skin(f){var d=f.contentDocument;if(!d||d.getElementById('skin'))return;var cs=getComputedStyle(document.documentElement),v=['--teal','--teal-d','--navy','--orange','--ink','--muted','--soft','--line','--bg','--tint','--card','--brand'].map(function(n){var x=cs.getPropertyValue(n).trim();return x?n+':'+x+' !important':''}).filter(Boolean).join(';');
 [].forEach.call(document.querySelectorAll('link[rel=stylesheet],style'),function(n){if(/@font-face/.test(n.textContent||'')||/fonts/.test(n.href||''))d.head.appendChild(d.importNode(n,true))});
 var s=d.createElement('style');s.id='skin';s.textContent=':root{'+v+'}body{background:transparent!important;font-family:'+getComputedStyle(document.body).fontFamily+' !important}main{padding-left:0!important;padding-right:0!important}';d.head.appendChild(s)}
function frame(){var m=document.getElementById('main'),f,h=S.page==='kc_nhap'?'#nhap':'#cham',src='kc.html';
 var note='';
 if(S.page==='kc_tt'){if(!MAU){kfOff();soThat(m);return}if(ME.vai_tro!=='ASM'){kfOff();m.innerHTML=note+trungTam();return}src='kc-asm.html';h=''}
 var k=kfOn('iframe[data-kcf][src^="'+src+'?"]','<iframe class="cocf" data-kcf title="Khách cũ" src="'+src+'?embed=1&v=1220b'+h+'"></iframe>');f=k.f;
 if(!k.cu){f.onload=function(){skin(f);fit()}}else{try{if(f.contentWindow.location.hash!==h)f.contentWindow.location.hash=h}catch(e){}}if(window.KCLOC||window.KCMA)try{f.contentWindow.KCLIVE.loc()}catch(e){}   /* khung chưa tải xong thì tự đọc KCLOC khi xong */
 fit()}
function fit(){var f=document.querySelector('#kf>iframe.on[data-kcf]');if(!f)return;var tb=document.getElementById('tabs'),r=tb&&!tb.hidden?tb.getBoundingClientRect():null,bot=r&&r.height&&r.top>innerHeight/2?innerHeight-r.top:0;f.style.height=Math.max(320,innerHeight-f.getBoundingClientRect().top-bot-8)+'px'}
addEventListener('resize',fit);
function trungTam(){var R=[['Nguyễn Demo An',7,3,2,1,1],['Trần Demo Bình',5,2,2,1,0],['Lê Demo Chi',8,3,3,1,2],['Phạm Demo Dung',3,1,1,1,0]];
 return '<div class="card"><h2 style="font-size:18px;margin:0 0 4px">Khách cũ của trung tâm</h2><div class="meta">Số liệu để Bác sĩ trưởng nhắc việc. Phạm vi xem do ASM cấp; không hiện SĐT khách người khác giữ.</div></div><div class="card" style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tr>'+['Nhân viên','Cần chăm','Sau tiêm','Đến hạn','Đã mua','Quá hạn'].map(function(x){return '<th style="text-align:left;padding:8px;font-size:12px;color:var(--soft)">'+x+'</th>'}).join('')+'</tr>'+R.map(function(a){return '<tr>'+a.map(function(x,i){return '<td style="padding:10px 8px;border-top:1px solid var(--line);white-space:nowrap">'+(i?x:'<b>'+x+'</b>')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}
/* Số liệu thật cho Bác sĩ trưởng / ASM: đếm từ u_kc_ds theo phạm vi máy chủ cho phép (không hiện SĐT, không hiện tên khách) */
function chu(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* 19/12 (file hơn 10.000 khách làm máy chủ quá giờ): cả app dùng chung một lần tải danh sách khách cũ.
   ASM: mở app chỉ tải khách đã giao + SỐ khách còn trong kho chưa chia (a.kho, a.du=false); KCDS(moi,1) tải thêm cả kho, chỉ gọi ở màn chia.
   Danh sách lớn giữ 3 phút, nhỏ giữ 30 giây; vừa ghi/giao/nạp khách cũ xong thì tải lại ngay. */
var KD={tk:'',o:{},cu:false},KC_COT=['ma_kc','ho_ten','sdt','ma_lcv','vaccine','ngay_hen','shop_goc','chu_de','kenh','loai_file','ngay_sinh','shop_cho','ma_tk_nhap','tao_luc','trang_thai','nguon','ma_tk_cham','id_shop','nhan_them','so_lan','sau_xong','hen_luc','can_bs','ma_kq','xong_luc','ghi_hom_nay'];
function kcGiu(ten,moi,tai){var nay=Date.now(),x=KD.o[ten];if(!moi&&x&&!((window.__kcGhi||0)>x.luc)&&nay-x.luc<(x.n>2000?180000:30000))return x.p;
 x=KD.o[ten]={luc:nay,n:0};x.p=tai().then(function(a){x.n=a.length;return a},function(e){if(KD.o[ten]===x)delete KD.o[ten];if(e&&/statement timeout/i.test(e.message||''))e.message='Máy chủ đọc danh sách khách cũ quá lâu. Anh/chị thử lại sau ít phút.';throw e});return x.p}
function kcMo(o,kho){var a=o.ds.map(function(r){var x={};KC_COT.forEach(function(c,i){if(r[i]!=null)x[c]=r[i]});
  if(kho){x.trang_thai='MO';x.nguon='TEP';x.so_lan=0;x.sau_xong=!!r[14];x.ghi_hom_nay=false}else if(r[26]){var d=r[26];Object.keys(d).forEach(function(c){x[c]=d[c]})}
  x.thieu=x.sdt==='';x.ten_chu_de=o.cd[x.chu_de]||'';x.nguoi_cham=o.nv[x.ma_tk_cham]||null;x.cua_toi=!!r[26];x.nhan_duoc=false;return x});a.kho={so:o.kho_so||0,thieu:o.kho_thieu||0};a.du=!!kho;return a}
window.KCDS=function(moi,du){if(!ME)return Promise.resolve([]);if(KD.tk!==ME.ma_tk)KD={tk:ME.ma_tk,o:{},cu:false};var tk=KD.tk;
 function het(m){return kcGiu('het',m,function(){return rpc('u_kc_ds',{p_gom_xong:true}).then(function(a){return a||[]})})}
 if(ME.vai_tro!=='ASM'||KD.cu)return het(moi);
 var loi=function(e){if(/could not find|schema cache/i.test((e&&e.message)||'')&&KD.tk===tk){KD.cu=true;return het()}throw e},   /* máy chủ chưa có SQL 034: dùng cách cũ */
  viec=kcGiu('viec',moi,function(){return rpc('u_kc_asm',{p_kho:false}).then(function(o){return kcMo(o)})});
 if(!du)return viec.catch(loi);
 return Promise.all([viec,kcGiu('kho',moi,function(){return rpc('u_kc_asm',{p_kho:true}).then(function(o){return kcMo(o,1)})})]).then(function(r){var a=r[0].concat(r[1]);a.du=true;return a}).catch(loi)};
/* 20/12 (anh Hải: chưa chia theo Shop, bấm vào không ra khách): bảng Shop → nhân viên, bấm tên hoặc số là ra đúng các khách đó.
   Trạng thái và quá hạn tính cùng một cách với Tổng quan, Báo cáo. */
function kcDaLam(k){return k.so_lan>0||k.trang_thai==='XONG'||!!(k.sau_xong&&!k.loai_file&&k.nguon!=='TEP')}
function kcTt(k){return k.trang_thai==='XONG'?'xong':k.hen_luc?'hen':kcDaLam(k)?'dang':'chua'}
/* kết quả gần nhất của từng khách: máy chủ gom sẵn (SQL 036), chưa có thì lấy từ nhật ký */
function kcGan(){if(kcGan.a===DB.bc&&kcGan.b===DB.hd&&kcGan.tk===DB.tk)return kcGan.o;var o={},ten=(DB.bc&&DB.bc.ten)||{};
 (DB.hd||[]).forEach(function(h){if(h.kieu==='KQ'&&!h.huy&&(!o[h.ma_kc]||h.luc>o[h.ma_kc].luc))o[h.ma_kc]={kq:h.ma_kq,luc:h.luc}});if(DB.bc)(DB.bc.gan||[]).forEach(function(g){o[g[0]]={kq:g[1],tot:!!g[2]}});
 Object.keys(o).forEach(function(k){o[k].ten=DB_KCTEN[o[k].kq]||ten[o[k].kq]||o[k].kq});kcGan.a=DB.bc;kcGan.b=DB.hd;kcGan.tk=DB.tk;return kcGan.o=o}
var KS=[['tat','Được giao'],['chua','Chưa làm'],['dang','Đang chăm'],['hen','Có hẹn'],['xong','Đã xong'],['qh','Quá hạn gọi'],['bs','Cần bác sĩ'],['thieu','Thiếu tên/SĐT']];
var KSN={tat:'Giao',chua:'Chưa làm',dang:'Đang chăm',hen:'Có hẹn',xong:'Đã xong',qh:'Quá hạn',bs:'Cần BS',thieu:'Thiếu SĐT'};   /* nhãn ngắn trên điện thoại */
function ksCo(k,c){return c==='tat'?true:c==='qh'?dbTreKc(k)>0:c==='bs'?!!k.can_bs&&k.trang_thai!=='XONG':c==='thieu'?!!k.thieu&&k.trang_thai!=='XONG':kcTt(k)===c}
function ksDanh(ten,A,c){var T={chua:['t-new','Chưa làm'],dang:['t-prog','Đang chăm'],hen:['t-prog','Có hẹn'],xong:['t-ok','Đã xong']},G=kcGan(),asm=ME.vai_tro==='ASM',ng={};A.forEach(function(k){ng[k.ma_tk_cham||'']=1});ng=Object.keys(ng).length>1;
 A=A.slice().sort(function(a,b){return dbTreKc(b)-dbTreKc(a)||String(b.tao_luc||'').localeCompare(String(a.tao_luc||''))});
 ASM.X.u.listModal({title:ten,sub:sv(A.length)+' khách được giao · bấm tên khách để xem lịch sử chăm',items:A,g:c==='tat'?'':c,cols:['Khách'].concat(ng?['Nhân viên']:[],['Chủ đề / vaccine','Ngày nhập','Trạng thái','Kết quả gần nhất','Lần chăm','Hẹn']),
  groups:KS.slice(1).map(function(x){return [x[0],x[1],function(k){return ksCo(k,x[0])}]}),
  row:function(k){var t=T[kcTt(k)],n=dbTreKc(k),kq=G[k.ma_kc]?G[k.ma_kc].ten:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',h=k.hen_luc?agY(new Date(k.hen_luc)):k.ngay_hen||'';
   return ['<button type="button" class="ksl" data-kcmo="'+chu(k.ma_kc)+'">'+(chu(k.ho_ten)||'Chưa có tên')+'</button><small>'+chu(k.ma_lcv||k.ma_kc)+'</small>'].concat(ng?[chu(k.nguoi_cham||'Để chung, chờ nhận')]:[],[chu([k.ten_chu_de,k.vaccine].filter(Boolean).join(' · ')),dbDm(k.tao_luc),'<span class="tag '+t[0]+'">'+t[1]+'</span>',chu(kq)||'<span class="meta">–</span>',k.so_lan||'<span class="meta">0</span>',(h&&kcTt(k)!=='xong'?dbDm(h+'T12:00:00'):'')+(n?'<small style="color:var(--bad)">quá hạn '+n+' ngày</small>':'')])}})}
/* Một khách cũ: thông tin và lịch sử chăm, chỉ xem. Máy chủ quyết định ai được xem; SĐT chỉ ASM và người đang chăm nhận được */
function ksMo(ma){var d=document.createElement('div');d.className='modal ksw';d.innerHTML='<div class="card dbds ksm" role="dialog" aria-label="Lịch sử chăm khách"><div class="dbh"><b>Đang tải…</b><button type="button" class="btn b3" data-x>Đóng</button></div><div></div></div>';document.body.appendChild(d);
 d.onclick=function(e){if(e.target===d||e.target.closest('[data-x]'))d.remove()};var c=d.firstChild,b=c.querySelector('.dbh b'),v=c.lastChild;
 function gio(x){return dbDm(x)+' '+new Date(x).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}
 rpc('u_kc_chi_tiet',{p_ma_kc:ma}).then(function(r){var k=r.khach||{},m=k.them||{},G=(r.ghi||[]).filter(function(g){return !g.huy_luc}),goi=0,nhan=0;(r.lien_he||[]).forEach(function(l){if(l.kenh==='GOI')goi++;else if(l.gui!=='KHONG_GUI')nhan++});
  b.textContent=k.ho_ten||'Khách chưa có tên';
  var TT=[['Mã khách',k.ma_lcv],['SĐT',k.sdt],['Nhân viên đang chăm',k.nguoi_cham],['Shop',k.id_shop&&shopName(k.id_shop)],['Chủ đề',(cat(k.chu_de)||{}).ten],['Vaccine mời',k.vaccine],['Mũi gần nhất',m['Mũi gần nhất']],['Gợi ý mời thêm',m['Gợi ý mời thêm']],['Hẹn',k.trang_thai==='XONG'?'':k.hen_luc?gio(k.hen_luc):k.ngay_hen&&dbDm(k.ngay_hen+'T12:00:00')]].filter(function(x){return x[1]});
  v.innerHTML='<dl class="ksd">'+TT.map(function(x){return '<dt>'+x[0]+'</dt><dd>'+chu(x[1])+'</dd>'}).join('')+'</dl><h3 style="margin:14px 0 4px;font-size:15px">Lịch sử chăm</h3>'+(goi+nhan?'<div class="meta">Đã bấm gọi '+goi+' lần, nhắn tin '+nhan+' lần.</div>':'')+
   (G.length?G.map(function(g){return '<div class="kslg"><b>'+chu(g.ten||DB_KCTEN[g.ma_kq]||g.ma_kq)+'</b><small>'+gio(g.thoi_gian)+' · '+chu(g.nguoi||nm(g.ma_tk))+' · '+(g.kenh==='GOI'?'Gọi':'Nhắn tin')+(g.ngay_hen?' · hẹn '+gio(g.ngay_hen):'')+'</small>'+(g.ghi_chu||g.ly_do?'<p>'+chu([g.ly_do,g.ghi_chu].filter(Boolean).join(' · '))+'</p>':'')+'</div>'}).join(''):'<div class="meta">Chưa ghi kết quả lần nào.</div>')},
  function(e){b.textContent='Không mở được';v.innerHTML='<div class="meta">'+chu((e&&e.message)||'Thử lại sau ít phút.')+'</div>'})}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-kcmo]');if(b&&ME)ksMo(b.dataset.kcmo)});
function soThat(m){var dau='<div class="card"><h2 style="font-size:18px;margin:0 0 4px">'+(ME.vai_tro==='ASM'?'Quản lý khách cũ':'Khách cũ của trung tâm')+'</h2><div class="meta">Theo Shop và người đang chăm. Bấm tên hoặc con số để xem đúng các khách đó.</div><div class="kp2" data-kcg2 style="margin-top:10px"></div></div>';
 /* 16/12 (anh Hải: Quản lý khách cũ chậm): có số đã tải (lần trước, hoặc khung Khách cũ đang giữ) thì hiện ngay, đồng thời tải số mới rồi vẽ lại */
 var cu=soThat.cu&&soThat.cu.tk===ME.ma_tk?soThat.cu.a:null;if(!cu){try{var kf=document.querySelector('#kf>iframe[data-kcf]'),kw=kf&&kf.contentWindow;if(kw&&kw.KCLIVE&&kw.KCLIVE.tat&&kw.KCLIVE.tat().length)cu=kw.KCLIVE.tat()}catch(_){}}
 if(cu)ve(cu);else if(!m.querySelector('[data-kctt]'))m.innerHTML=dau+'<div class="card" data-kctt>Đang tải…</div>';
 KCDS().then(function(a){soThat.cu={tk:ME.ma_tk,a:a||[]};if(S.page!=='kc_tt')return;ve(a)},
  function(e){var c=m.querySelector('[data-kctt]');if(c&&!cu)c.textContent=(e&&e.message)||'Không tải được số liệu.'})
 function ve(a){var asm=ME.vai_tro==='ASM',P={},A=[],kho=0,chung=0,nguoi={},KEY={};(a||[]).forEach(function(k){if(k.trang_thai==='HUY')return;if(!k.ma_tk_cham&&!k.id_shop&&!k.nhan_them){if(k.trang_thai!=='XONG')kho++;return}
   if(k.ma_tk_cham)nguoi[k.ma_tk_cham]=1;else chung++;A.push(k);var sh=k.id_shop||'',o=P[sh]=P[sh]||{sh:sh,A:[],nv:{}},g=k.ma_tk_cham||'';o.A.push(k);(o.nv[g]=o.nv[g]||[]).push(k)});
  if(a&&a.du===false&&a.kho)kho+=a.kho.so;
  function o1(L,c,ma){var n=0;L.forEach(function(k){if(ksCo(k,c))n++});return '<td class="num" data-label="'+KSN[c]+'">'+(n?'<button type="button" class="ksn'+(c==='qh'?' qh':'')+'" data-ks="'+ma+'" data-c="'+c+'">'+sv(n)+'</button>':'<span class="meta">0</span>')+'</td>'}
  function dong(lop,ten,L,ma){KEY[ma]=[ten,L];return '<tr class="'+lop+'"><td class="rh"><button type="button" class="ksl" data-ks="'+ma+'" data-c="tat">'+chu(ten)+'</button></td>'+KS.map(function(x){return o1(L,x[0],ma)}).join('')+'</tr>'}
  var i=0,R=Object.keys(P).map(function(x){return P[x]}).sort(function(x,y){return y.A.length-x.A.length}),b=R.map(function(o){return dong('ks1',o.sh?shopName(o.sh):'Nhiều Shop cùng nhận',o.A,'s'+i++)+Object.keys(o.nv).sort(function(x,y){return (x?0:1)-(y?0:1)||o.nv[y].length-o.nv[x].length}).map(function(g){return dong('ks2',g?o.nv[g][0].nguoi_cham||nm(g):'Để chung, chờ nhận',o.nv[g],'s'+i++)}).join('')}).join('');
  if(R.length>1)b+=dong('ks1','Tổng '+R.length+' Shop',A,'s'+i++);KEY.tat=['Tất cả khách cũ đã giao',A];
  m.innerHTML=dau+(R.length?'<div class="card" data-kctt style="padding:6px 8px"><div class="tw"><table class="rt rtb ks" data-nopg style="--c:4"><thead><tr><th>Shop / nhân viên</th>'+KS.map(function(x){return '<th class="num">'+x[1]+'</th>'}).join('')+'</tr></thead><tbody>'+b+'</tbody></table></div><div class="meta" style="padding:8px 10px">Chưa làm + Đang chăm + Có hẹn + Đã xong = Được giao. Quá hạn gọi: còn mở mà đã qua ngày hẹn, cùng cách tính với Tổng quan.</div></div>':'<div class="card" data-kctt>'+(kho?'Chưa giao khách cũ cho ai.':'Chưa có khách cũ nào được nhập.')+'</div>');
  var x=m.querySelector('[data-kcg2]'),giao=A.length-chung,xong=A.filter(function(k){return k.trang_thai==='XONG'}).length;if(!x)return;
  x.innerHTML='<button type="button" data-ks="tat" data-c="tat"><b>'+sv(giao)+'</b> đã giao cho '+Object.keys(nguoi).length+' người</button>'+(asm?'<button type="button" data-kcchia><b>'+sv(kho)+'</b> chưa giao · chia ngay ›</button>':'')+(chung?'<button type="button" disabled><b>'+sv(chung)+'</b> để chung, chờ nhận</button>':'')+'<button type="button" data-ks="tat" data-c="xong"><b>'+sv(xong)+'</b> đã xong</button>';
  m.querySelectorAll('[data-ks]').forEach(function(n){n.onclick=function(){var y=KEY[n.dataset.ks];if(y)ksDanh(y[0],y[1],n.dataset.c)}});
  var c=x.querySelector('[data-kcchia]');if(c)c.onclick=function(){moKc('kc_nhap',{chia:1})}}}
/* Đếm khách cũ lấy từ chính màn chăm sóc */
/* 15/12: đếm thẳng từ khung Khách cũ đang giữ sẵn; chưa có khung thì mới tải một bản ẩn như trước */
function count(){kcLuc=Date.now();var tk=kcDem=(ME&&ME.ma_tk)||'',f=null,g=document.querySelector('#kf>iframe[data-kcf][src^="kc.html?"]'),bo=function(){if(f)f.remove()};
 if(g){var gw=null;try{gw=g.contentWindow;if(!(gw.KCLIVE&&gw.KCLIVE.ready&&gw.K))gw=null}catch(e){gw=null}if(gw)dem(gw);else g.addEventListener('load',function(){dem(g.contentWindow)},{once:true});return}
 /* nhân viên, quản lý, ASM (16/12): tải luôn vào khung giữ sẵn, lần đầu bấm Khách cũ là hiện ngay; không tải lại trang ẩn mỗi lần đếm */
 if(window.kfBox&&!MAU&&ME){kfBox().insertAdjacentHTML('beforeend','<iframe class="cocf" data-kcf title="Khách cũ" src="kc.html?embed=1&v=1220b#cham"></iframe>');g=kfBox().lastElementChild;g.onload=function(){skin(g);fit();dem(g.contentWindow)};return}
 f=document.createElement('iframe');f.src='kc.html?embed=1&v=1220b';f.style.display='none';f.onload=function(){dem(f.contentWindow)};document.body.appendChild(f);
 function dem(w){(w.KCLIVE?w.KCLIVE.ready:Promise.resolve()).then(function(){
 /* đổi tài khoản giữa chừng, hoặc không tải được: bỏ lượt này, giữ số cũ (và không đếm nhầm khách mẫu) */
 if(!MAU&&(!ME||ME.ma_tk!==tk||!w.KCLIVE||w.KCLIVE.loi)){bo();return}
 try{var td=agY(new Date());CNT=cntMoi();w.K.forEach(function(k){if(k.cho)return;if(k.xong){CNT.xong++;return}var t=w.task(k);CNT.all++;if(t.s>=40)CNT[t.g]++});CNT.all=+w.document.getElementById('cnt').textContent||CNT.all;
  KC=w.K.filter(function(k){return !k.xong}).map(function(k){return {ma:k.ma,ten:k.ten,cho:!!k.cho,tu:!!k.tuNhap,s:w.task(k).s,tre:!!k.ngayHen&&k.ngayHen<td}});kcTk=tk}catch(e){}bo();document.querySelectorAll('[data-kc],[data-kcg],[data-kcrow]').forEach(function(x){if(x.dataset.kcrow){x.nextSibling.remove()}x.remove()});decorate();if(home())todayRow();kcBao()},bo)}}
/* Số việc khách cũ đổi thì cập nhật chuông và vẽ lại Hôm nay */
function kcBao(){var ky=KC.map(function(k){return k.ma+(k.cho?'c':'')+(k.s>=40?'!':'')}).sort().join();if(ky!==kcKy){kcKy=ky;if(window.agRe)agRe(true)}}
/* ===== Đồng bộ trạng thái mọi việc được giao (anh Hải 13/12) =====
   Data TCQG, Data Cọc, Khách cũ đếm theo MỘT cách: Chưa làm · Đang chăm · Có hẹn · Đã xong · Hôm nay.
   Dùng cho Hôm nay, Tổng quan ASM, Lịch sử, KPI, Đội ngũ. Chỉ đọc, không đổi dữ liệu. */
/* Nhật ký khách cũ 90 ngày: Hôm nay, Lịch sử và bộ lọc Theo ngày (kc-that.js) dùng chung một lần tải; vừa ghi xong thì tải lại */
var HD={tk:'',luc:0,p:null};
window.KCHD=function(){if(!ME)return Promise.resolve([]);if(HD.p&&HD.tk===ME.ma_tk&&!((window.__kcGhi||0)>HD.luc)&&Date.now()-HD.luc<30000)return HD.p;
 var x=HD={tk:ME.ma_tk,luc:Date.now(),p:null};return x.p=rpc('u_kc_hoat_dong',{}).then(function(a){return a||[]},function(e){if(HD===x)HD={tk:'',luc:0,p:null};throw e})};
var DB={tk:'',luc:0,dang:false,xong:false,coc:null,ghi:null,tap:null,vx:null,kc:null,hd:null,qd:null,bc:null};
var DB_LOAI=[['data','Data TCQG'],['coc','Data Cọc'],['kc','Khách cũ']],DB_TT=[['chua','Chưa làm'],['dang','Đang chăm'],['hen','Có hẹn'],['xong','Đã xong'],['hn','Hôm nay']];
var DB_GOOD=['HEN_QUA_TIEM','DY_CHUA_CHOT','DA_TIEM_LC','DA_TIEM_KHAC_TIEP'],DB_KCGOOD=['HEN_TIEM','DY','DA_TIEM'];
var DB_KCTEN={ON:'Ổn, không phản ứng',NHE:'Phản ứng nhẹ',NANG:'Phản ứng cần bác sĩ',HEN_TIEM:'Hẹn qua tiêm',DY:'Đồng ý, chưa chốt ngày',CAN_NHAC:'Còn cân nhắc',HOAN:'Đang ốm, hoãn tiêm',DA_TIEM:'Đã tiêm tại Long Châu',NOI_KHAC:'Tiêm nơi khác',TU_CHOI:'Không muốn tiêm',HOI:'Cần bác sĩ tư vấn',HEN_LAI:'Hẹn liên hệ lại',SAI_SO:'Sai số',CHUA_PH:'Khách chưa trả lời',KHONG_GUI:'Không gửi được',KHONG_NGHE:'Không nghe máy',BAN:'Máy bận',HET:'Không phản hồi sau 3 lần'};
var DB_KENH={GOI:'Bấm gọi',ZALO:'Mở Zalo',SMS:'Mở SMS',SAO_CHEP:'Chép tin',TIN:'Nhắn tin'};
function dbDm(v){var s=v?agY(new Date(v)):'';return s?s.slice(8,10)+'/'+s.slice(5,7):''}
function dbHomNay(v){return !!v&&agY(new Date(v))===agY(new Date())}
function dbXoa(){if(!(window.__kfGhi>(DB.xoa||0)))return;DB.xoa=Date.now();DB.luc=0;DB.cu=DB.dang;if(S.cocAt)S.cocAt=1}   /* 15/12: chỉ khi trong lúc ở màn đó có ghi dữ liệu */   /* vừa rời màn cọc / khách cũ: đọc lại cả bảng và ô cọc */
function dbTai(){if(MAU||!ME||!D)return;if(DB.tk!==ME.ma_tk)DB={tk:ME.ma_tk,luc:0,dang:false,xong:false,coc:null,ghi:null,tap:null,vx:null,kc:null,hd:null,qd:null,bc:null};
 if(DB.dang||Date.now()-DB.luc<60000)return;DB.dang=true;var tk=DB.tk,bo=function(){return null};
 Promise.all([
  rest('coc_phieu?select=ma_coc,ten_kh,ten_tiem,ngay_sinh,trang_thai,han,ngay_phieu,nhap_luc,nguoi_nhap,id_shop,ma_kq,xong_luc&order=nhap_luc.desc&limit=10000').catch(bo),
  rest('coc_ghi?select=ma_coc,ma_tk,vong,ma_kq,thoi_gian,ngay_hen,huy_luc&order=thoi_gian.asc&limit=30000').catch(bo),
  rest('coc_tap?select=ma_coc,ma_tk,kenh,luc&order=luc.desc&limit=2000').catch(bo),
  rest('coc_vaccine?select=ma_coc,ten&order=stt.asc&limit=30000').catch(bo),
  KCDS().catch(bo),
  KCHD().catch(bo),   /* có sau khi chạy SQL 031; chưa có thì tính theo danh sách khách */
  rest('result_rules?select=ma,ten').catch(bo),
  ME.vai_tro==='ASM'?rpc('u_kc_bao_cao',{}).catch(bo):null   /* số gom sẵn để vẽ Báo cáo (SQL 036); chưa có thì Báo cáo dùng nhật ký */
 ]).then(function(a){if(DB.tk!==tk)return;DB.dang=false;DB.luc=Date.now();DB.xong=true;
  if(a[0])DB.coc=a[0];if(a[1])DB.ghi=a[1];if(a[2])DB.tap=a[2];if(a[3])DB.vx=a[3];if(a[4])DB.kc=a[4];DB.hd=a[5];if(a[6])DB.qd=a[6];DB.bc=a[7]||DB.bc;if(DB.cu){DB.cu=false;DB.luc=0;dbTai();return}dbCapNhat()},function(){DB.dang=false;DB.luc=Date.now()})}
var dbDaVe='';
function dbKyThem(){var E=window.VXTHEM();return E?E.xong+'|'+E.du+'|'+E.ds.map(function(x){return [x.id,x.tt,x.ng,x.shop,x.tre,x.tot?1:0,x.kq,x.kqg,x.lan,x.hen].join()}).join(';')+'|'+(E.bc?E.bc.ngay.map(function(n){return n[4]}).join():''):''}
function dbCapNhat(){if(!ME||!D)return;dbVeSheet();if(home())todayRow();if(document.querySelector('.modal'))return;var p=S.page;if(p==='today'){dbVe();return}if(p==='data'){dbGomTrang(document.getElementById('main'));return}
 if(ME.vai_tro==='ASM'){if(p==='a_tq'||p==='a_bc'){var ky=dbKyThem();if(ky!==dbDaVe){dbDaVe=ky;var cu=window.pageYOffset;render();window.scrollTo(0,cu)}}return}
 if(p==='hist'||p==='kpi'||p==='team'){var y=window.pageYOffset;render();window.scrollTo(0,y)}}

/* Số ngày trễ. Cọc và Data TCQG theo treMoc: đã hẹn thì quá ngày hẹn, chưa hẹn thì mốc D+1, D+3, D+7 (phiếu sắp hết hạn, hết hạn tính riêng).
   Khách cũ: còn mở, có người nhận, đã qua ngày hẹn (giờ hẹn đã ghi, không có thì ngày hẹn trong file). */
function dbTreCoc(c,g){if(c.trang_thai!=='MO')return 0;var td=agY(new Date()),con=agDiff(c.han,td);if(isNaN(con)||con<=AG_EXP)return 0;
 var n=g.length,last=g[n-1];if(last&&last.thoi_gian&&agY(new Date(last.thoi_gian))===td)return 0;
 return treMoc(c.ngay_phieu||c.nhap_luc,n,last&&last.ngay_hen)}
function dbTreKc(k){if(k.trang_thai!=='MO'||!k.ma_tk_cham)return 0;var td=agY(new Date()),h=k.hen_luc?agY(new Date(k.hen_luc)):(k.ngay_hen||'');return h&&h<td?agDiff(td,h):0}
/* Gom ba loại việc về một dạng: {loai,id,ten,phu,tt,hn,xongHn,tot,ng,shop,han,lc} */
function dbMuc(){var L=[],ghiCua={},tap={},hdCua={},lan={};
 /* gom lần liên hệ theo lượt một lần, để tài khoản có nhiều Data không bị chậm (cùng cách tính với handledToday và tdt của app) */
 D.tt.forEach(function(x){var o=lan[x.ma_luot]=lan[x.ma_luot]||{vong:0,hn:false,tot:false};if(x.huy_luc)return;if(x.vong!=null){o.vong++;o.x=x;if(x.d&&dbHomNay(x.d))o.hn=true}if(GOOD_GOI.indexOf(x.ma_kq_goi)>=0)o.tot=true});
 D.turns.forEach(function(t){if(t.trang_thai==='THU_HOI')return;var c=D.cus[t.ma_khach]||{},la=D.lastAny[t.ma_luot],xong=t.trang_thai==='HOAN_THANH',o=lan[t.ma_luot]||{vong:0},kq=cat(t.ma_ket_qua);
  var tt=xong?'xong':catOf(t)==='back'?'hen':(t.trang_thai==='DANG_XU_LY'||o.vong||la)?'dang':'chua';
  L.push({loai:'data',id:t.ma_luot,ten:c.ho_ten||'',phu:topic(t),tt:tt,hn:!!o.hn||!!(t.d_xong&&dbHomNay(t.d_xong)),xongHn:xong&&dbHomNay(t.d_xong),tot:!!o.tot||(xong&&!!kq&&GOOD_KQ.indexOf(kq.ma)>=0),ng:t.recipient_type==='EMPLOYEE'?t.ma_tk_nhan:'',shop:t.id_shop,lc:la?la.d:null,tre:treData(t,o),t:t,them:tt==='hen'?'Hẹn gọi lại':xong&&kq?kq.ten:''})});
 if(DB.coc){(DB.ghi||[]).forEach(function(g){if(!g.huy_luc)(ghiCua[g.ma_coc]=ghiCua[g.ma_coc]||[]).push(g)});(DB.vx||[]).forEach(function(v){var a=tap[v.ma_coc]=tap[v.ma_coc]||[];vxAdd(a,v.ten)});
  var td=agY(new Date()),TEN={};(DB.qd||[]).forEach(function(r){TEN[r.ma]=r.ten});
  DB.coc.forEach(function(c){if(c.trang_thai==='HUY')return;var g=ghiCua[c.ma_coc]||[],last=g[g.length-1],xong=c.trang_thai==='XONG',het=!xong&&c.han&&agDiff(c.han,td)<0;
   var tt=xong?'xong':het?'het':last&&last.ngay_hen?'hen':g.length?'dang':'chua';
   L.push({loai:'coc',id:c.ma_coc,ten:c.ten_kh||c.ten_tiem||'',phu:(tap[c.ma_coc]||[]).join(', '),tt:tt,hn:g.some(function(x){return dbHomNay(x.thoi_gian)})||(xong&&dbHomNay(c.xong_luc)),xongHn:xong&&dbHomNay(c.xong_luc),
    tot:DB_GOOD.indexOf(c.ma_kq)>=0||g.some(function(x){return DB_GOOD.indexOf(x.ma_kq)>=0}),ng:c.nguoi_nhap,shop:c.id_shop,han:c.han,lc:last?new Date(last.thoi_gian):null,
    them:tt==='hen'?'Hẹn '+dbDm(last.ngay_hen):tt==='dang'?'Đã chăm '+g.length+' lần':tt==='xong'?(TEN[c.ma_kq]||'Hoàn tất'):tt==='het'?'Hết hạn '+dbDm(c.han):'',
    d_giao:c.nhap_luc?new Date(c.nhap_luc):null,d_xong:c.xong_luc?new Date(c.xong_luc):null,tre:dbTreCoc(c,g),kq:c.ma_kq?TEN[c.ma_kq]||c.ma_kq:'',kqg:last?TEN[last.ma_kq]||last.ma_kq:c.ma_kq?TEN[c.ma_kq]||c.ma_kq:'',dt:c.ma_kq==='DA_TIEM_LC'||g.some(function(x){return x.ma_kq==='DA_TIEM_LC'||x.ma_kq==='DA_TIEM_KHAC_TIEP'}),lan:g.length,hen:tt==='hen'?last.ngay_hen:'',ns:c.ngay_sinh||'',tiem:c.ten_tiem||'',cd:'',cdTen:''})})}
 if(DB.kc){var GAN=kcGan();(DB.hd||[]).forEach(function(h){(hdCua[h.ma_kc]=hdCua[h.ma_kc]||[]).push(h)});
  DB.kc.forEach(function(k){if(k.trang_thai==='HUY')return;var h=hdCua[k.ma_kc]||[],kq=h.filter(function(x){return x.kieu==='KQ'&&!x.huy}),xong=k.trang_thai==='XONG';
   var gan=GAN[k.ma_kc],daGhi=kcDaLam(k)||kq.length>0,tt=!k.ma_tk_cham&&!xong?'cho':xong?'xong':k.hen_luc?'hen':daGhi?'dang':'chua';
   L.push({loai:'kc',id:k.ma_kc,ten:k.ho_ten||'',phu:k.vaccine||'',tt:tt,hn:kq.some(function(x){return dbHomNay(x.luc)})||!!k.ghi_hom_nay||(xong&&dbHomNay(k.xong_luc)),xongHn:xong&&dbHomNay(k.xong_luc),
    tot:!!(gan&&gan.tot)||DB_KCGOOD.indexOf(k.ma_kq)>=0||kq.some(function(x){return DB_KCGOOD.indexOf(x.ma_kq)>=0}),ng:k.ma_tk_cham||'',shop:k.id_shop,lc:h.length?new Date(h[0].luc):null,
    them:tt==='hen'?'Hẹn '+dbDm(k.hen_luc):tt==='xong'?(DB_KCTEN[k.ma_kq]||'Hoàn tất'):tt==='dang'?(k.so_lan?'Đã chăm '+k.so_lan+' lần':'Đã hỏi thăm'):'',
    d_giao:k.tao_luc?new Date(k.tao_luc):null,d_xong:k.xong_luc?new Date(k.xong_luc):null,tre:dbTreKc(k),kq:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',kqg:gan?gan.ten:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',dt:k.ma_kq==='DA_TIEM'||kq.some(function(x){return x.ma_kq==='DA_TIEM'}),lan:k.so_lan||0,hen:k.hen_luc||'',ns:k.ngay_sinh||'',cd:k.chu_de||'',cdTen:k.ten_chu_de||''})})}
 return L}
/* ASM · Tổng quan, Báo cáo (app.js) tính trên toàn bộ việc được giao: Data TCQG của app cộng Cọc và Khách cũ ở đây */
var DB_THEM={ky:'',ds:[]};
window.VXTHEM=function(){if(MAU||!ME||!D)return null;var ky=DB.tk+'|'+DB.luc+'|'+DB.xong+'|'+agY(new Date());
 if(DB_THEM.ky!==ky){DB_THEM.ky=ky;var M=dbMuc();DB_THEM.ds=M.filter(function(x){return x.loai!=='data'&&x.tt!=='cho'});DB_THEM.tt={};M.forEach(function(x){if(x.loai==='data')DB_THEM.tt[x.id]=x.tt})}
 return {xong:DB.xong,du:!!(DB.coc&&DB.kc),ds:DB.tk===ME.ma_tk?DB_THEM.ds:[],tt:DB_THEM.tt||{},bc:DB.bc,ghi:DB.ghi||[],hd:DB.hd||[]}};
function dbCua(L){return L.filter(function(x){return x.ng===ME.ma_tk})}
function dbShopLoc(){var e=ME.vai_tro==='ASM'?document.getElementById('fshop'):null;return e&&e.value?e.value:''}
/* Quản lý chưa chọn: có việc riêng thì xem của mình, không có thì xem cả Shop */
function dbCaShop(L){if(ME.vai_tro!=='QUAN_LY')return false;if(S.dbq)return S.dbq==='shop';return !(L||dbMuc()).some(function(x){return x.ng===ME.ma_tk&&x.tt!=='cho'})}
function dbPham(){var L=dbMuc();if(dbCaShop(L))return L.filter(function(x){return x.shop===ME.id_shop});if(ME.vai_tro!=='ASM')return dbCua(L);var s=dbShopLoc();return s?L.filter(function(x){return x.shop===s}):L}
function dbDem(L,loai,tt){return L.filter(function(x){return (loai==='*'||x.loai===loai)&&x.tt!=='cho'&&(tt==='hn'?x.hn:tt==='*'?true:x.tt===tt)}).length}
function dbSan(loai){return loai==='data'?true:loai==='coc'?!!DB.coc:!!DB.kc}

/* ---------- bảng tiến độ ---------- */
function dbBang(){var L=dbPham(),asm=ME.vai_tro==='ASM',o='<table><thead><tr><th></th>'+DB_TT.map(function(t){return '<th>'+t[1]+'</th>'}).join('')+'</tr></thead><tbody>';
 [['*','Tổng']].concat(DB_LOAI).forEach(function(l){var san=l[0]==='*'?dbSan('coc')&&dbSan('kc'):dbSan(l[0]);
  o+='<tr'+(l[0]==='*'?' class="sum"':' class="trong"')+'><th>'+l[1]+'<small>'+(san?dbDem(L,l[0],'*')+' việc':DB.xong?'chưa tải được':'đang tải…')+'</small></th>'+DB_TT.map(function(t){var n=san?dbDem(L,l[0],t[0]):null;return '<td>'+(n===null?'<span>–</span>':n?'<button type="button" data-db="'+l[0]+':'+t[0]+'" aria-label="'+l[1]+', '+t[1]+': '+n+'">'+n+'</button>':'<span>0</span>')+'</td>'}).join('')+'</tr>'});
 o+='</tbody></table>';
 var het=L.filter(function(x){return x.loai==='coc'&&x.tt==='het'}).length,cho=DB.kc?DB.kc.filter(function(k){return !k.ma_tk_cham&&k.trang_thai==='MO'}).length+(DB.kc.du===false&&DB.kc.kho?DB.kc.kho.so:0):0;
 var ghi=['Tổng là toàn bộ việc được giao; ba dòng dưới là trong đó. Bấm vào số để xem danh sách. “Hôm nay” là việc đã ghi nhận trong ngày.'];
 if(het)ghi.push(het+' phiếu cọc đã hết hạn chưa chốt (tính trong tổng) <button type="button" class="dbl" data-db="coc:het" style="padding:0">Xem</button>.');
 if(cho)ghi.push(cho+' khách cũ chưa có người nhận (chưa tính).');
 return o+'<p class="meta">'+ghi.join(' ')+'</p>'}
/* Gộp ba loại việc theo người nhận: Đội ngũ (QL) và Báo cáo (ASM) dùng chung */
function dbTheoNguoi(L){var R={};L.forEach(function(x){if(x.tt==='cho')return;var k=x.ng||'SHOP:'+x.shop,r=R[k]=R[k]||{ma:k,shop:x.shop,tong:0,mo:0,xong:0,tot:0,hn:0,lq:null,l:{data:0,coc:0,kc:0}};r.tong++;r.l[x.loai]++;if(x.tt==='xong')r.xong++;else if(x.tt!=='het')r.mo++;if(x.tot)r.tot++;if(x.hn)r.hn++;if(x.lc&&(!r.lq||x.lc>r.lq))r.lq=x.lc});
 return Object.keys(R).map(function(k){return R[k]}).sort(function(a,b){return b.mo-a.mo})}
/* ---------- đặt vào bố cục sẵn có, không thêm khối mới (anh Hải 13/12) ---------- */
function dbChu(e,txt){if(e&&e.textContent!==txt)e.textContent=txt}
function dbNut(cha,lop){var b=cha.querySelector('[data-dbsh]');if(!b){b=document.createElement('button');b.type='button';b.className=lop;b.dataset.dbsh=1;b.title='Data TCQG, Data Cọc, Khách cũ';b.setAttribute('aria-haspopup','dialog');cha.appendChild(b)}return b}
/* NV, QL: một dòng chữ bên phải tiêu đề “Cần xử lý hôm nay” */
function dbLienKet(m){var h=m.querySelector('.hnw[aria-label="Việc hôm nay"]>.hng');if(!h)return;h.classList.add('dbh2');var L=dbPham();
 dbChu(dbNut(h,'dbln'),dbSan('coc')&&dbSan('kc')?(dbCaShop()?'Cả Shop ':'Tiến độ ')+dbDem(L,'*','xong')+'/'+dbDem(L,'*','*')+' xong ›':'Tiến độ ›')}
/* Quản lý: hai thẻ sẵn có “Đội ngũ Shop” và “Cần chú ý ở Shop” tính đủ ba loại */
function dbDoiNgu(m){if(ME.vai_tro!=='QUAN_LY'||!DB.coc||!DB.kc)return;var dn=null,cy=null;m.querySelectorAll('.two>.card').forEach(function(c){var h=c.querySelector('h2'),s=h?h.textContent:'';if(s.indexOf('Đội ngũ')===0)dn=c;else if(s.indexOf('Cần chú ý')===0)cy=c});if(!dn&&!cy)return;
 var L=dbMuc().filter(function(x){return x.shop===ME.id_shop}),A=dbTheoNguoi(L).filter(function(r){return r.ma.indexOf('SHOP:')!==0});
 var TRE={},tl={data:0,coc:0,kc:0},nT=0;L.forEach(function(x){if(x.tre>0){nT++;tl[x.loai]++;TRE[x.ng]=(TRE[x.ng]||0)+1}});
 if(dn){var sig=A.map(function(r){return r.ma+':'+r.xong+'/'+r.tong+':'+(TRE[r.ma]||0)}).join();if(dn.dataset.dbsig!==sig){dn.dataset.dbsig=sig;dn.innerHTML='<h2>Đội ngũ Shop <span class="pill">cả 3 loại data</span></h2>'+(A.length?A.map(function(r){return '<div class="mem">'+(window.avaHtml?avaHtml(r.ma,nm(r.ma)):'<div class="ava">'+esc(ini(nm(r.ma)))+'</div>')+'<div><b>'+esc(nm(r.ma))+'</b>'+(TRE[r.ma]?' <small style="color:var(--warn);font-weight:600">'+TRE[r.ma]+' quá hạn</small>':'')+'<div class="bar"><i style="width:'+Math.round(r.xong/Math.max(1,r.tong)*100)+'%"></i></div></div><b>'+r.xong+'/'+r.tong+'</b></div>'}).join(''):'<div class="meta">Chưa có việc nào.</div>')}}
 if(!cy)return;var lam={};L.forEach(function(x){if(x.hn&&x.ng)lam[x.ng]=1});D.tt.forEach(function(x){if(x.d&&dbHomNay(x.d))lam[x.ma_tk]=1});
 [[DB.ghi,'thoi_gian'],[DB.tap,'luc'],[DB.hd,'luc']].forEach(function(n){(n[0]||[]).forEach(function(g){if(dbHomNay(g[n[1]]))lam[g.ma_tk]=1})});
 var nghi=A.filter(function(r){return r.mo>0&&!lam[r.ma]}),sg=[nT,tl.data,tl.coc,tl.kc,TRE['']||0].join()+'|'+nghi.map(function(r){return r.ma+':'+r.mo}).join();if(cy.dataset.dbsig===sg&&cy.querySelector('.alert[data-db]'))return;cy.dataset.dbsig=sg;
 cy.querySelectorAll('.alert').forEach(function(x){x.remove()});
 var gap=nT?'<div class="alert a-bad" data-db><i>⚠</i><div><b>'+nT+' khách quá hạn gọi</b><small>'+[tl.data?'Data TCQG '+tl.data:'',tl.coc?'Cọc '+tl.coc:'',tl.kc?'Khách cũ '+tl.kc:'',TRE['']?'chưa chia '+TRE['']:''].filter(Boolean).join(' · ')+'</small></div></div>':'';
 cy.insertAdjacentHTML('beforeend',gap+nghi.map(function(r){return '<div class="alert a-warn" data-db><i>⏱</i><div><b>'+esc(nm(r.ma))+' chưa liên hệ khách nào hôm nay</b><small>Đang giữ '+r.mo+' khách chưa xong</small></div></div>'}).join('')+(!gap&&!nghi.length?'<div class="alert" data-db><i>✓</i><div><b>Chưa có gì cần chú ý</b></div></div>':''))}
/* Bảng đủ ba loại: mở từ dòng chữ trên, không chiếm chỗ ở màn chính */
function dbVeSheet(){var d=document.querySelector('.modal[data-dbsheet]');if(!d||!ME||!D)return;var c=d.firstChild,s=dbShopLoc(),ca=dbCaShop();
 var td=ME.vai_tro==='ASM'?'Tiến độ xử lý '+(s?'· '+shopName(s):'toàn khu vực'):ca?'Tiến độ xử lý cả Shop':'Tiến độ xử lý của tôi';
 var html='<div class="dbh"><b>'+esc(td)+'</b><button type="button" class="btn b3" data-dbx>Đóng</button></div>'+(ME.vai_tro==='QUAN_LY'?'<div class="chips dbq">'+[['toi','Của tôi'],['shop','Cả Shop']].map(function(x){return '<button type="button" class="chip '+((ca?'shop':'toi')===x[0]?'on':'')+'" data-dbq="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>':'')+'<div class="dbt">'+dbBang()+'</div>';
 if(c._sig!==html){c._sig=html;c.innerHTML=html}}
function dbMoBang(){var d=document.createElement('div');d.className='modal';d.dataset.dbsheet=1;d.innerHTML='<div class="card dbds" role="dialog" aria-label="Tiến độ xử lý"></div>';d.onclick=function(e){if(e.target===d||e.target.closest('[data-dbx]')){d.remove();dbCapNhat()}};document.body.appendChild(d);dbVeSheet()}
function dbVe(){if(!ME||!D||MAU)return;dbVeSheet();var m=document.getElementById('main');if(!m)return;
 if(ME.vai_tro==='ASM')return;
 if(S.page!=='today')return;dbLienKet(m);dbDoiNgu(m);dbChao(m);dbGom(m)}
/* 19/12 (anh Hải: Data được giao không thấy khách đang xử lý): ba mục Cần gọi, Hẹn lại, Đã xong đếm đủ Data TCQG, Cọc, Khách cũ.
   Data TCQG vẫn là thẻ như cũ; Cọc, Khách cũ là một dòng có số, bấm vào ra đúng danh sách. Trang "Data được giao" cũng có hai dòng này. */
function dbGomSo(tab){var A=agData(),L=dbCua(dbMuc()),can={};A.exp.concat(A.care).forEach(function(x){can['coc'+x.c.ma_coc]=1});var kc=kcCan();kc.forEach(function(k){can['kc'+k.ma]=1});
 var hen=L.filter(function(x){return x.loai!=='data'&&x.tt==='hen'&&!can[x.loai+x.id]}),xong=L.filter(function(x){return x.loai!=='data'&&x.tt==='xong'}),la=function(a,l){return a.filter(function(x){return x.loai===l})};
 /* còn lại cho đủ phép cộng: cần gọi + đã gọi hôm nay chờ lần sau + chưa tới hạn + hẹn lại + đã xong = số khách cũ được giao */
 var con=L.filter(function(x){return x.loai==='kc'&&x.tt!=='hen'&&x.tt!=='xong'&&x.tt!=='cho'&&!can['kc'+x.id]}),hn=con.filter(function(x){return x.hn}).length;
 return {hn:hn,chua:con.length-hn,need:{kc:kc.length,coc:A.exp.length+A.care.length},back:{kc:la(hen,'kc'),coc:la(hen,'coc')},done:{kc:kcTk===ME.ma_tk?CNT.xong||0:0,coc:la(xong,'coc')}}}
function dbGom(m){var seg=m.querySelector('.seg2'),list=m.querySelector('.work .list');if(!seg||!list||!DB.coc||!DB.kc)return;var G=dbGomSo(),dai=function(x){return x&&x.length!=null?x.length:x||0},cnt={need:0,back:0,done:0};D.turns.filter(mine_).forEach(function(t){cnt[catOf(t)]++});
 ['need','back','done'].forEach(function(k){var e=seg.querySelector('[data-t="'+k+'"] em');if(e)dbChu(e,String(cnt[k]+dai(G[k].kc)+dai(G[k].coc)))});
 var g=G[S.tab],chu={need:'cần gọi',back:'hẹn lại, chưa tới ngày',done:'đã xong'}[S.tab],ra=[['kc','Khách cũ',S.tab!=='need'?'':[G.hn?sv(G.hn)+' khách khác đã gọi hôm nay, chờ lần sau':'',G.chua?sv(G.chua)+' khách chưa tới hạn':''].filter(Boolean).join(' · ')],['coc','Data Cọc','']].filter(function(x){return dai(g[x[0]])}).map(function(x){return '<button type="button" class="dbr" data-dbg="'+x[0]+':'+S.tab+'"><span><b>'+x[1]+': '+sv(dai(g[x[0]]))+' khách '+chu+'</b><small>'+(x[2]||'Bấm để mở danh sách')+'</small></span><i aria-hidden="true">›</i></button>'}).join('');
 var c=list.querySelector('[data-dbgom]'),trong=list.querySelector('.card.empty');if(!ra){if(c)c.remove();if(trong)trong.hidden=false;return}
 if(!c){c=document.createElement('div');c.className='card dbgom';c.dataset.dbgom=1;list.insertBefore(c,list.firstChild)}if(c._sig!==ra){c._sig=ra;c.innerHTML=ra}if(trong)trong.hidden=true}
/* trang Data được giao (menu): hai dòng dẫn sang Khách cũ, Cọc của chính người đang xem */
function dbGomTrang(m){var t=m.querySelector('.greet');if(!t||!DB.coc||!DB.kc)return;var L=dbCua(dbMuc()).filter(function(x){return x.tt!=='cho'}),ra=[['kc','Khách cũ'],['coc','Data Cọc']].map(function(x){var a=L.filter(function(y){return y.loai===x[0]});return a.length?'<button type="button" class="dbr" data-dbg="'+x[0]+':'+(x[0]==='kc'?'all':'need')+'"><span><b>'+x[1]+': '+sv(a.length)+' khách được giao</b><small>Đã xong '+a.filter(function(y){return y.tt==='xong'}).length+' · Bấm để mở danh sách</small></span><i aria-hidden="true">›</i></button>':''}).join(''),c=m.querySelector('[data-dbgom]');
 if(!ra){if(c)c.remove();return}if(!c){c=document.createElement('div');c.className='card dbgom';c.dataset.dbgom=1;t.parentNode.insertBefore(c,t.nextSibling)}if(c._sig!==ra){c._sig=ra;c.innerHTML=ra}}
function dbGomMo(v){var p=v.split(':'),l=p[0],t=p[1];if(l==='kc'&&t!=='back'){moKc('kc_cham',{f:t==='done'?'xong':t==='all'?'all':'can'});return}if(l==='coc'&&t==='need'){S.page='coc_my';S.sel=null;S.open=false;window.scrollTo(0,0);render();return}
 dbMo(l+':'+(t==='back'?'hen':'xong'),dbGomSo()[t][l],(l==='kc'?'Khách cũ':'Data Cọc')+' · '+(t==='back'?'Hẹn lại, chưa tới ngày':'Đã xong'))}
/* Dòng chào và vòng tròn trên Hôm nay: tính cả ba loại việc */
function dbChao(m){var p=m.querySelector('.hero2 .greet p'),ring=m.querySelector('.ring2');if(!p||!DB.coc||!DB.kc)return;var L=dbCua(dbMuc()),hn=dbDem(L,'*','hn'),xh=L.filter(function(x){return x.xongHn}).length,tot=L.filter(function(x){return x.tot}).length;
 var now=new Date(),txt='Việc của bạn · '+esc(now.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'}))+' · đã ghi nhận hôm nay <b>'+hn+'</b> · đã xong <b>'+xh+'</b> · hẹn/đã tiêm <b>'+tot+'</b>';
 if(p._dbsig!==txt){p._dbsig=txt;p.innerHTML=txt}
 if(!ring)return;var rong={};L.forEach(function(x){rong[x.loai+x.id]=x.hn});
 var con=0,A=agData();D.turns.filter(mine_).forEach(function(t){var k=catOf(t);if((k==='need'||k==='back')&&!rong['data'+t.ma_luot])con++});
 A.exp.concat(A.care).forEach(function(x){if(!rong['coc'+x.c.ma_coc])con++});kcCan().forEach(function(k){if(!rong['kc'+k.ma])con++});
 var tong=hn+con,pc=tong?Math.round(hn/tong*100):0,sig=hn+'/'+tong;if(ring.dataset.dbsig===sig)return;ring.dataset.dbsig=sig;
 var cc=2*Math.PI*30,rf=ring.querySelector('.rf');if(rf){rf.dataset.off=cc*(1-(tong?hn/tong:0));rf.style.strokeDashoffset=rf.dataset.off}
 var b=ring.querySelector('div b'),sm=ring.querySelector('div small');if(b)b.textContent=pc+'%';if(sm)sm.textContent=hn+'/'+tong;ring.title='Đã ghi nhận '+hn+' trên '+tong+' việc hôm nay'}

/* ---------- danh sách khi bấm vào số ---------- */
function dbMo(ma,LL,ten){var p=ma.split(':'),loai=p[0],tt=p[1],asm=ME.vai_tro==='ASM',L=LL||dbPham().filter(function(x){return (loai==='*'||x.loai===loai)&&x.tt!=='cho'&&(tt==='hn'?x.hn:x.tt===tt)});
 var tenTt=tt==='het'?'Hết hạn chưa chốt':DB_TT.filter(function(t){return t[0]===tt})[0][1],tenL=loai==='*'?'Tất cả':DB_LOAI.filter(function(l){return l[0]===loai})[0][1];
 var tenLoai={data:'Data TCQG',coc:'Cọc',kc:'Khách cũ'};
 L.sort(function(a,b){return (b.lc||0)-(a.lc||0)||String(a.ten).localeCompare(String(b.ten),'vi')});
 var d=document.createElement('div');d.className='modal';var c=document.createElement('div');c.className='card dbds';
 c.innerHTML='<div class="dbh"><b>'+esc(ten||tenL+' · '+tenTt)+' ('+L.length+')</b><button type="button" class="btn b3" data-dbx>Đóng</button></div>'+(L.length?L.slice(0,100).map(function(x,i){
   var khoa=asm||x.ng!==ME.ma_tk,phu=[loai==='*'?tenLoai[x.loai]:'',x.phu,x.them,(asm||khoa)&&x.ng?nm(x.ng):''].filter(Boolean).join(' · ');
   return '<button type="button" class="dbr" data-dbi="'+i+'"'+(khoa?' disabled':'')+'><span><b>'+esc(x.ten)+'</b><small>'+esc(phu)+'</small></span>'+(khoa?'':'<i aria-hidden="true">›</i>')+'</button>'}).join('')+(L.length>100?'<p class="meta">Còn '+(L.length-100)+' việc nữa, xem ở màn tương ứng.</p>':''):'<p class="meta">Không còn việc nào ở mục này.</p>');
 d.appendChild(c);document.body.appendChild(d);
 d.onclick=function(e){if(e.target===d||e.target.closest('[data-dbx]')){d.remove();return}var r=e.target.closest('[data-dbi]');if(!r||r.disabled)return;var x=L[+r.dataset.dbi];d.remove();dbDi(x)}}
function dbDi(x){document.querySelectorAll('.modal').forEach(function(m){m.remove()});
 if(x.loai==='data'){S.page='today';S.tab=catOf(x.t);S.sel=x.id;S.open=innerWidth<960;render();return}
 if(x.loai==='coc'){S.cocGo=x.id;S.page='coc_my';S.sel=null;S.open=false;window.scrollTo(0,0);render();return}
 window.KCMA=x.id;moKc('kc_cham')}
document.addEventListener('click',function(e){var g=e.target&&e.target.closest&&e.target.closest('[data-dbg]');if(g&&ME&&D){e.preventDefault();dbGomMo(g.dataset.dbg);return}var o=e.target&&e.target.closest&&e.target.closest('[data-dbsh]');if(o&&ME&&D){e.preventDefault();dbTai();dbMoBang();return}
 var b=e.target&&e.target.closest&&e.target.closest('[data-db]');if(b&&ME&&D){e.preventDefault();dbMo(b.dataset.db);return}
 var f=e.target&&e.target.closest&&e.target.closest('[data-dbh]');if(f){S.dbh=f.dataset.dbh;render();return}var c=e.target&&e.target.closest&&e.target.closest('[data-dbq]');if(c){S.dbq=c.dataset.dbq;dbVe()}});

/* ---------- Lịch sử, KPI, Đội ngũ: cùng gom đủ ba loại ---------- */
function dbViec(){var it=[],TEN={},C={},T={};(DB.qd||[]).forEach(function(r){TEN[r.ma]=r.ten});(DB.coc||[]).forEach(function(c){C[c.ma_coc]=c});D.turns.forEach(function(t){T[t.ma_luot]=t});
 var dt=function(loai,d,ma,a,who,x){var t=T[ma]||{},c=D.cus[t.ma_khach]||{};it.push({loai:loai,d:d,ten:c.ho_ten||'',ma:ma,a:a,who:who,x:x})};
 D.events.forEach(function(e){dt('data',e.d,e.ma_luot,({GIAO:'Giao lượt',BAT_DAU_XU_LY:'Bắt đầu xử lý',HOAN_THANH:'Hoàn thành',THU_HOI:'Thu hồi',CHUYEN_SHOP_SANG_EMPLOYEE:'Chia cho nhân viên'})[e.loai]||e.loai,e.nguoi_thuc_hien,e.ly_do)});
 D.tt.forEach(function(x){dt('data',x.d,x.ma_luot,[(cat(x.loai_tuong_tac)||{}).ten||'Liên hệ',(cat(x.ket_qua_lien_lac)||{}).ten].filter(Boolean).join(' · '),x.ma_tk,x.ghi_chu)});
 (DB.ghi||[]).forEach(function(g){var c=C[g.ma_coc];if(!c)return;it.push({loai:'coc',d:new Date(g.thoi_gian),ten:c.ten_kh,ma:g.ma_coc,a:(g.huy_luc?'Đã hủy lần ghi: ':'Lần '+g.vong+': ')+(TEN[g.ma_kq]||g.ma_kq),who:g.ma_tk,x:g.ngay_hen&&!g.huy_luc?'Hẹn '+dbDm(g.ngay_hen):''})});
 (DB.tap||[]).forEach(function(g){var c=C[g.ma_coc];if(!c)return;it.push({loai:'coc',d:new Date(g.luc),ten:c.ten_kh,ma:g.ma_coc,a:DB_KENH[g.kenh]||g.kenh,who:g.ma_tk})});
 if(DB.hd)DB.hd.forEach(function(h){it.push({loai:'kc',d:new Date(h.luc),ten:h.ho_ten,ma:h.vaccine||'',a:h.kieu==='LH'?(DB_KENH[h.kenh]||h.kenh)+(h.gui==='DA_GUI'?' · đã gửi':h.gui==='KHONG_GUI'?' · không gửi được':''):(h.huy?'Đã hủy lần ghi: ':'Lần '+h.vong+': ')+(h.ten_kq||h.ma_kq),who:h.ma_tk,whoTen:h.nguoi})});
 else (DB.kc||[]).forEach(function(k){if(k.trang_thai==='XONG'&&k.xong_luc)it.push({loai:'kc',d:new Date(k.xong_luc),ten:k.ho_ten,ma:k.vaccine||'',a:'Đã xong: '+(DB_KCTEN[k.ma_kq]||'Hoàn tất'),who:k.ma_tk_cham,whoTen:k.nguoi_cham})});
 return it.sort(function(a,b){return (b.d||0)-(a.d||0)})}
var histGoc=window.histPage,kpiGoc=window.kpiPage,teamGoc=window.teamPage;
window.histPage=function(){if(MAU||!ME||ME.vai_tro==='ASM')return histGoc.apply(this,arguments);dbTai();var f=S.dbh||'',it=dbViec(),n={data:'Data TCQG',coc:'Data Cọc',kc:'Khách cũ'};
 if(f==='hn')it=it.filter(function(x){return x.d&&dbHomNay(x.d)});else if(f)it=it.filter(function(x){return x.loai===f});
 var chip=[['','Tất cả'],['hn','Hôm nay'],['data','Data TCQG'],['coc','Data Cọc'],['kc','Khách cũ']].map(function(c){return '<button type="button" class="chip '+(f===c[0]?'on':'')+'" data-dbh="'+c[0]+'">'+c[1]+'</button>'}).join('');
 var ghi=!DB.xong?'Đang tải lịch sử cọc và khách cũ…':(!DB.hd?'Khách cũ: hiện mới thấy việc đã xong; từng lần chăm sẽ có sau khi máy chủ được cập nhật.':'');
 return mtop()+'<div class="greet"><h1>Lịch sử xử lý</h1><p>50 hoạt động gần nhất của cả Data TCQG, Data Cọc và Khách cũ.</p></div><div class="chips">'+chip+'</div>'+(ghi?'<div class="note">'+esc(ghi)+'</div>':'')+'<div class="card" style="padding:6px 8px"><table class="hst"><thead><tr><th>Thời gian</th><th>Khách</th><th>Hoạt động</th></tr></thead><tbody>'+(it.length?it.slice(0,50).map(function(x){return '<tr><td>'+dstr(x.d)+'</td><td><b>'+esc(x.ten)+'</b><small>'+esc(n[x.loai]+(x.ma?' · '+x.ma:''))+'</small></td><td>'+esc(x.a)+'<small>'+esc(x.whoTen||nm(x.who))+(x.x?' · '+esc(x.x):'')+'</small></td></tr>'}).join(''):'<tr><td colspan="3" class="empty">Chưa có hoạt động nào.</td></tr>')+'</tbody></table></div>'};
window.kpiPage=function(){if(MAU||!ME||ME.vai_tro==='ASM')return kpiGoc.apply(this,arguments);dbTai();var L=dbCua(dbMuc()).filter(function(x){return x.tt!=='cho'});
 /* Hải 14/12: người xem phải tự kiểm được phép tính. Còn lại = được giao − đã xong; hoàn thành = đã xong ÷ được giao (cùng cách với dòng tiến độ). */
 var pc=function(a,b){return b?Math.round(a/b*100)+'%':'–'};
 var so=function(loai){var a=L.filter(function(x){return loai==='*'||x.loai===loai}),xong=a.filter(function(x){return x.tt==='xong'}).length;return {giao:a.length,xong:xong,con:a.length-xong,ht:pc(xong,a.length),tot:a.filter(function(x){return x.tot}).length,lam:a.filter(function(x){return x.tt==='dang'||x.tt==='hen'||x.tt==='xong'||x.tot}).length,het:a.filter(function(x){return x.tt==='het'}).length}};
 var T=so('*'),san=dbSan('coc')&&dbSan('kc'),o=function(v){return san?v:'…'};
 var giai=!san?'Đang tải cọc và khách cũ…':!T.giao?'Chưa có việc được giao.':'<b>Còn lại</b> = Được giao − Đã xong: '+T.giao+' − '+T.xong+' = '+T.con+(T.het?' (gồm '+T.het+' phiếu cọc đã hết hạn)':'')+'.<br><b>Hoàn thành</b> = Đã xong ÷ Được giao: '+T.xong+' ÷ '+T.giao+' = '+T.ht+'.<br><b>Chốt hẹn</b> = Hẹn / tiêm ÷ Khách đã liên hệ: '+T.tot+' ÷ '+T.lam+' = '+pc(T.tot,T.lam)+'.';
 return mtop()+'<div class="greet"><h1>KPI</h1><p>Chỉ số tạm để xem, gồm Data TCQG, Data Cọc và Khách cũ. Công thức KPI chính thức chưa chốt nên chưa dùng để đánh giá.</p></div><div class="stats"><div class="card st"><div class="l">Được giao</div><div class="v">'+o(T.giao)+'</div></div><div class="card st"><div class="l">Đã xong</div><div class="v">'+o(T.xong)+'</div></div><div class="card st"><div class="l">Còn lại</div><div class="v">'+o(T.con)+'</div></div><div class="card st"><div class="l">Hoàn thành</div><div class="v">'+o(T.ht)+'</div></div></div>'+
  '<div class="card dbt"><table><thead><tr><th></th><th>Được giao</th><th>Đã xong</th><th>Còn lại</th><th>Hoàn thành</th><th>Hẹn / tiêm</th></tr></thead><tbody>'+DB_LOAI.concat([['*','Tổng']]).map(function(l){var r=so(l[0]),s=l[0]==='*'?san:dbSan(l[0]);return '<tr'+(l[0]==='*'?' class="sum"':'')+'><th>'+l[1]+'</th>'+[r.giao,r.xong,r.con,r.ht,r.tot].map(function(v){return '<td><span>'+(s?v:'…')+'</span></td>'}).join('')+'</tr>'}).join('')+'</tbody></table><p class="meta">'+giai+'</p></div>'};
window.teamPage=function(){if(MAU||!ME||ME.vai_tro!=='QUAN_LY')return teamGoc.apply(this,arguments);dbTai();var A=dbTheoNguoi(dbMuc().filter(function(x){return x.ng&&x.shop===ME.id_shop})),san=dbSan('coc')&&dbSan('kc');
 return mtop()+'<div class="greet"><h1>Đội ngũ</h1><p>Tiến độ từng người trong Shop, gồm Data TCQG, Data Cọc và Khách cũ.'+(san?'':' Đang tải cọc và khách cũ…')+'</p></div><div class="card" style="padding:6px 8px"><table class="rt rtb" style="--c:3"><thead><tr><th>Nhân viên</th><th>Được giao</th><th>Đang mở</th><th>Đã xong</th><th>Hôm nay</th><th>Hẹn / đã tiêm</th><th>Ghi nhận gần nhất</th></tr></thead><tbody>'+A.map(function(x){return '<tr><td class="rh"><b>'+esc(nm(x.ma))+'</b><small>Data '+x.l.data+' · Cọc '+x.l.coc+' · Khách cũ '+x.l.kc+'</small></td><td data-label="Được giao">'+x.tong+'</td><td data-label="Đang mở">'+x.mo+'</td><td data-label="Đã xong">'+x.xong+'</td><td data-label="Hôm nay">'+x.hn+'</td><td data-label="Hẹn / tiêm">'+x.tot+'</td><td data-label="Gần nhất">'+(x.lq?ago(x.lq):'chưa có')+'</td></tr>'}).join('')+'</tbody></table></div>'};
(function(){var s=document.createElement('style');s.textContent='@media(min-width:700px){.hngr.h3.kc5{grid-template-columns:repeat(5,minmax(0,1fr))}}.dbgom{padding:2px 14px}.dbgom .dbr{min-height:60px}.dbgom .dbr:first-child{border-top:0}.work .list .dbgom{margin:0 0 10px}.dbt{padding:8px 10px;overflow-x:auto}.dbt table{width:100%;border-collapse:collapse;table-layout:fixed}.dbt th,.dbt td{padding:6px 2px;text-align:center;border-bottom:1px solid var(--line);vertical-align:middle}.dbt th{text-transform:none;letter-spacing:0}.dbt thead th{font-size:11px;font-weight:700;color:var(--muted);line-height:1.25}.dbt tbody th{text-align:left;font-size:13px;line-height:1.3;color:var(--ink)}.dbt thead th:first-child{width:30%}.dbt th small{display:block;font-weight:500;font-size:11px;color:var(--muted)}.dbt tr.sum th,.dbt tr.sum td{border-bottom:0;font-weight:800}.dbt td span{color:var(--muted);font-size:15px}.dbt td button{min-width:36px;min-height:36px;border:1px solid var(--line);border-radius:10px;background:var(--tint);color:var(--teal-d);font:inherit;font-weight:800;font-size:15px;cursor:pointer;padding:0 6px}.dbt td button:active{transform:scale(.96)}.dbt p.meta{margin:8px 2px 2px;font-size:12px}.dbl{border:0;background:none;color:var(--teal-d);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:4px}.hng.dbh2{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.dbln{border:0;background:none;margin:-10px -4px;padding:10px 4px;color:var(--teal-d);font:inherit;font-size:13px;line-height:17px;font-weight:700;letter-spacing:0;text-transform:none;cursor:pointer}.kp-hero button.dbmeta{display:block;border:0;background:none;margin:-6px 0;padding:6px 0;font-family:inherit;line-height:inherit;text-align:left;color:var(--teal-d);font-weight:600;cursor:pointer}.dbds .dbt tr.sum th,.dbds .dbt tr.sum td{border-bottom:2px solid var(--line)}.dbds .dbt tr.trong th{padding-left:10px;font-weight:600}.dbds .dbt tr.trong:last-child th,.dbds .dbt tr.trong:last-child td{border-bottom:0}.dbq{margin:0 0 8px}.dbds{width:100%;max-width:520px;max-height:82vh;overflow:auto;border-radius:22px 22px 0 0;padding:14px}.dbh{display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:-14px;background:var(--card);padding:6px 0 10px;z-index:1}.dbr{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;border:0;border-top:1px solid var(--line);background:none;font:inherit;color:inherit;padding:10px 2px;cursor:pointer}.dbr:disabled{cursor:default;color:inherit;opacity:1}.dbr b{display:block}.dbr small{display:block;color:var(--muted);font-size:12px}.dbr i{font-style:normal;color:var(--muted);font-size:20px}';document.head.appendChild(s)})();
var R=window.render,vuaKc=false,vuaMan=false;
window.render=function(){var oMan=!!(ME&&/^(kc_|coc_|a_xoa)/.test(String(S.page)));if(vuaMan&&!oMan)dbXoa();vuaMan=oMan;var oKc=!!(ME&&kcOn());if(vuaKc&&!oKc)daDem=0;vuaKc=oKc;   /* vừa rời màn khách cũ thì đếm lại, kẻo Hôm nay còn số trước khi ghi */
 if(ME&&kcOn()){daDem=0;if(ME.vai_tro==='ASM'){var p=S.page;if(!document.querySelector('#kf>iframe[data-kcf]')&&!document.querySelector('#side [data-kc]')){S.page='a_tq';R.apply(this,arguments);S.page=p}frame();document.querySelectorAll('#side [data-p].on,#tabs [data-p].on').forEach(function(x){x.classList.remove('on')})}else{shell();if(window.mbarSet)mbarSet();frame()}}else R.apply(this,arguments);decorate();if(home()){todayRow();dbTai();dbVe()}else if(ME&&S.page==='data'&&!MAU){dbTai();dbGomTrang(document.getElementById('main'))}else if(ME&&ME.vai_tro==='ASM'&&S.page==='a_bc'){dbTai();dbVe()}vaiBar()};
var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;if(!window.ME&&typeof ME==='undefined')return;if(ME){if(!MAU&&D&&(!daDem||kcDem!==ME.ma_tk)){daDem=1;count()}decorate();if(home()){todayRow();dbTai();dbVe()}else if(ME&&S.page==='data'&&!MAU){dbTai();dbGomTrang(document.getElementById('main'))}else if(ME&&ME.vai_tro==='ASM'&&S.page==='a_bc'){dbTai();dbVe()}}})}).observe(document.body,{childList:true,subtree:true});
var daDem=0;if(MAU)count();
/* Nút đổi vai để mọi quyền cùng thử */
function vaiBar(){var e=document.getElementById('env');if(!MAU||!e)return;e.style.setProperty('display','block','important');if(e.querySelector('[data-vai]'))return;var cur=(location.search.match(/[?&]vai=(ql|asm)/)||[])[1]||'nv';e.textContent='Demo dữ liệu giả · đang xem màn của: ';
 [['nv','Nhân viên'],['ql','Quản lý / BS trưởng'],['asm','ASM']].forEach(function(r){var a=document.createElement('a');a.dataset.vai=r[0];a.href='?vai='+r[0];a.textContent=r[1];a.style.cssText='color:inherit;display:inline-block;margin:2px 3px;padding:4px 10px;border:1px solid currentColor;border-radius:99px;text-decoration:none;'+(cur===r[0]?'font-weight:800;background:rgba(255,255,255,.35)':'');e.appendChild(a)});if(window.mbarH)mbarH()}
vaiBar();setTimeout(vaiBar,600);
/* Chuông thông báo (anh Hải 13/12: giao khách cũ xong nhân viên không thấy báo): thêm việc khách cũ cho Nhân viên, Quản lý */
var blI=window.blItems,blG=window.blGo,agT=window.agTotal;
window.blItems=function(){var L=blI.apply(this,arguments),ds=kcDs();if(MAU||!ME||ME.vai_tro==='ASM'||!ds.length)return L;
 var td=agY(new Date()),ten=function(k){return k.ten},giu=ds.filter(function(k){return !k.cho}),moi=giu.filter(function(k){return !k.tu&&!BL.seen['kcm:'+k.ma]})   /* khách tự nhập thì không báo "được giao" */,can=kcCan(),cho=ds.filter(function(k){return k.cho});
 giu.forEach(function(k){if(BL.seen['kcm:'+k.ma])BL.seen['kcm:'+k.ma]=td});   /* còn đang giữ thì không báo "mới" lại khi dấu đã đọc hết hạn */
 if(moi.length)L.push({k:'care',tone:'ok',p:2.2,ids:moi.map(function(k){return 'kcm:'+k.ma}),t:moi.length+' khách cũ mới được giao',s:blNm(moi,ten),go:'kc'});
 if(can.length)L.push({k:'care',tone:can.some(function(k){return k.tre})?'warn':'teal',p:2.4,ids:['kcd:'+td],t:can.length+' khách cũ cần chăm',s:blNm(can,ten),go:'kc'});
 if(cho.length)L.push({k:'data',tone:'teal',p:3.5,ids:cho.map(function(k){return 'kcc:'+k.ma}),t:cho.length+' khách cũ để chung, chờ người nhận',s:blNm(cho,ten),go:'kc'});
 return L};
window.blGo=function(it){if(!it||it.go!=='kc')return blG.apply(this,arguments);blRead(it.ids);blClose();blUpd();go('kc_cham')};
window.agTotal=function(){return agT.apply(this,arguments)+(!MAU&&ME&&ME.vai_tro!=='ASM'?kcCan().length:0)};
/* Đọc lại việc khách cũ khi app đang mở (5 phút một lần) và khi quay lại app */
function kcMoi(cach){if(MAU||!ME||ME.vai_tro==='ASM'||!D||document.hidden||navigator.onLine===false||kcOn()||document.querySelector('.modal')||Date.now()-kcLuc<cach)return;count()}
setInterval(function(){kcMoi(300000)},60000);
document.addEventListener('visibilitychange',function(){kcMoi(60000);if(!document.hidden&&ME&&D&&home())dbTai()});
setInterval(function(){if(!document.hidden&&ME&&D&&home())dbTai()},60000);
/* Dữ liệu về trước khi tải xong tệp thì lần vẽ đầu thiếu mục Khách cũ, ASM còn bị vẽ nhầm màn nhân viên: vẽ lại một lần. */
if(ME&&D)render();
})();
