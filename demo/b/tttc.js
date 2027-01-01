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
 if(side&&side.children.length&&!side.querySelector('[data-kc]')){var g=[].filter.call(side.querySelectorAll('.grp'),function(x){return x.textContent.trim()===(asm?'Dữ liệu':'Hiệu quả')})[0];if(g){var h=document.createElement('div');h.className='grp';h.textContent='Khách cũ';h.dataset.kcg=1;var a=[h,btn('kc_nhap',asm?'swap':'user',asm?'Phân công khách cũ':'Nhập khách','nav'),btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc())];if(ql)a.push(btn('kc_tt','chart','Khách cũ trung tâm','nav'));if(asm)a.push(btn('kc_tt','chart','Quản lý khách cũ','nav'));a.forEach(function(n){side.insertBefore(n,g)})}}
 if(tabs&&tabs.children.length&&!tabs.querySelector('[data-kc]')){var t=btn('kc_cham','team','Khách cũ','tab',!MAU&&kcCan().length?'<i class="tdot" aria-hidden="true"></i>':'');t.style.position='relative';t.onclick=kcSheet;var more=tabs.querySelector('#tmore');more?tabs.insertBefore(t,more):tabs.appendChild(t);tabs.style.setProperty('--n',tabs.children.length)}
 document.querySelectorAll('[data-kc]').forEach(function(b){b.classList.toggle('on',b.dataset.kc===S.page||(b.classList.contains('tab')&&kcOn()))})}
window.kcDemLai=function(){if(ME&&kcOn())count()};   /* vừa ghi hoặc hoàn tác xong: số trên menu, chuông giảm theo ngay, không đợi rời màn */
window.kcMenu=decorate;   /* menu vừa vẽ xong là gắn nhóm Khách cũ ngay, không đợi nhịp sau (trước đây có lúc nháy hoặc thiếu) */
function kcSheet(){var d=document.createElement('div');d.className='modal';var c=document.createElement('div');c.className='card';c.style.cssText='width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))';c.innerHTML='<h2 style="font-size:17px;margin:2px 4px 8px">Khách cũ</h2>';
 c.appendChild(btn('kc_nhap',ME.vai_tro==='ASM'?'swap':'user',ME.vai_tro==='ASM'?'Phân công khách cũ':'Nhập khách','nav'));c.appendChild(btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc()));if(ME.vai_tro==='ASM')c.appendChild(btn('kc_tt','chart','Quản lý khách cũ','nav'));if(ME.vai_tro==='QUAN_LY')c.appendChild(btn('kc_tt','chart','Khách cũ trung tâm','nav'));
 d.appendChild(c);document.body.appendChild(d);d.onclick=function(e){if(e.target===d)d.remove()}}
/* Hàng "Khách cũ" trên Hôm nay: nhân bản đúng ô của app rồi đổi chữ */
function home(){return ME&&S.page===(ME.vai_tro==='ASM'?'a_tq':'today')}
/* 19/12 (anh Hải: Hôm nay không khớp khách đang xử lý). NV, QL: bốn thẻ cộng lại đúng bằng số "Cần làm" ở Chăm sóc khách cũ (trước đây khách "Mời tiêm" từ file không có thẻ). */
function kcGiao(){var a=DB.tk===(ME&&ME.ma_tk)?DB.kc:null;if(!a)return null;if(kcGiao.a===a&&kcGiao.h===DB.hd)return kcGiao.o;kcGiao.h=DB.hd;var o={cho:0,chua:0};
 a.forEach(function(k){if(k.trang_thai==='HUY')return;if(!k.ma_tk_cham&&k.trang_thai==='MO'){if(k.id_shop||k.nhan_them)o.cho++;else o.chua++}});
 if(a.du===false&&a.kho)o.chua+=a.kho.so;kcGiao.a=a;return kcGiao.o=o}
function sv(n){return n.toLocaleString('vi-VN')}
function moKc(p,loc){window.KCLOC=loc||null;go(p)}
window.KCPC=function(cd){moKc('kc_nhap',{chia:1,cd:cd||''})};   /* nạp file xong bấm Chia: sang màn Phân công khách cũ, đúng chủ đề vừa nạp */
/* 28/12 (anh Hải: Tổng quan dài, trùng): ASM xem ba nguồn khách trong một bảng, thay hàng thẻ Khách cũ và các nút Data TCQG. Số bấm được mở đúng danh sách đã đếm */
/* 01/01 (anh Hải: Tổng quan, Kho Data chưa thấy hết data trong app): tổng từng nguồn = đã giao + để chung chờ nhận + chưa giao, dùng chung cho hai màn. Khách cũ đếm theo việc (một khách có thể có nhiều việc) */
function tongNg(){if(MAU||!D)return null;var L=dbMuc(),g=kcGiao(),n=function(l){return dbSo(L,l).giao},o={data:Object.keys(D.cus).length,coc:dbSan('coc')?n('coc'):null,kc:dbSan('kc')&&g?n('kc')+g.cho+g.chua:null};o.ca=o.coc==null||o.kc==null?null:o.data+o.coc+o.kc;return o}
function svc(n){return n==null?'…':sv(n)}
var KHO_NG=[['data','Data TCQG'],['coc','Data Cọc'],['kc','Khách cũ']];
/* 01/01 (anh Hải: bấm loại data nào thì đổi dữ liệu ngay trong Kho Data, không nhảy sang menu khác). Danh sách một nguồn lấy từ số đã có trên máy; khách cũ chưa giao thì đọc thêm một lần */
var KHK={tk:'',luc:0,a:null,dang:false,loi:false},KHM={};
function khoDu(){if(KHK.tk!==ME.ma_tk)KHK={tk:ME.ma_tk,luc:0,a:null,dang:false,loi:false};var g=DB.kc;if(!g||g.du!==false||!(g.kho&&g.kho.so)||KHK.dang||Date.now()-KHK.luc<60000)return;KHK.dang=true;var o=KHK;
 KCDS(false,true).then(function(a){if(o!==KHK)return;var moi=!o.a||o.a!==a;o.a=a;o.dang=o.loi=false;o.luc=Date.now();if(moi)khoLai()},function(){if(o!==KHK)return;o.dang=false;o.loi=true;o.luc=Date.now();khoLai()})}
function khoLai(){if(ME&&S.page==='a_kho'&&window.KHOLOAI&&KHOLOAI()&&!document.querySelector('.modal')){var e=document.activeElement;if(e&&/^(INPUT|SELECT)$/.test(e.tagName)&&document.getElementById('main').contains(e))return;var y=window.pageYOffset;render();window.scrollTo(0,y)}}
window.VXKL=function(l){if(MAU||!D||!dbSan(l))return null;if(l==='kc')khoDu();var M=dbMuc(),k=l==='kc'?KHK.a:null;if(KHM.M===M&&KHM.l===l&&KHM.k===k)return KHM.o;var G=DB[l],R={},ds=[];G.forEach(function(x){R[l==='coc'?x.ma_coc:x.ma_kc]=x});
 M.forEach(function(x){if(x.loai!==l)return;var g=R[x.id]||{};ds.push({x:x,sdt:g.sdt||'',ma:l==='kc'?g.ma_lcv||'':'',tt:x.tt!=='cho'?x.tt:g.id_shop||g.nhan_them?'chung':'kho'})});
 if(k)k.forEach(function(g){if(R[g.ma_kc]||g.trang_thai==='HUY'||g.ma_tk_cham)return;ds.push({x:{loai:'kc',id:g.ma_kc,ten:g.ho_ten||'',phu:g.vaccine||'',ng:'',shop:g.id_shop,ns:g.ngay_sinh||'',cdTen:g.ten_chu_de||'',d_giao:null},sdt:g.sdt||'',ma:g.ma_lcv||'',tt:g.id_shop||g.nhan_them?'chung':'kho'})});
 KHM={M:M,l:l,k:k,o:{ds:ds,thieu:l==='kc'&&G.du===false&&G.kho&&!k?G.kho.so:0,loi:KHK.loi}};return KHM.o};
window.VXKHO=function(){var o=tongNg();if(!o)return '';return '<div class="khng" id="khng"><span class="meta">Cả app <b>'+svc(o.ca)+'</b></span>'+KHO_NG.map(function(x){var on=x[0]===(window.KHOLOAI&&KHOLOAI()||'data');return '<button type="button" class="chip'+(on?' dx':'')+'" data-khng="'+x[0]+'" aria-pressed="'+on+'"><i class="cvd bl-'+x[0]+'"></i>'+x[1]+'<em>'+svc(o[x[0]])+'</em></button>'}).join('')+'</div>'};
function khoNg(){var e=document.getElementById('khng'),h=e&&window.VXKHO();if(h&&e.outerHTML!==h&&e._h!==h){var d=document.createElement('div');d.innerHTML=h;d.firstChild._h=h;e.replaceWith(d.firstChild)}}
document.addEventListener('click',function(e){var b=ME&&e.target&&e.target.closest&&e.target.closest('[data-khng]');if(b&&window.KHOMO)KHOMO(b.dataset.khng)});
window.VXNGUON=function(kho,tong,cho){if(MAU||!D)return '';var L=dbMuc().filter(function(x){return x.tt!=='cho'}),g=kcGiao(),con=g?g.chua:0,TG=tongNg();
 function go(p,t){return '<button type="button" class="ksl" data-go="'+p+'">'+t+'</button>'}
 function dong(l,ten,phu,chua){var s=dbSan(l),r=dbSo(L,l),p=r.giao?Math.round(r.lam/r.giao*100):0,o=function(n,c){return lsO(n,c,null,null,l)};
  return '<tr class="h-'+l+'"><td><i class="cvd bl-'+l+'"></i>'+ten+(phu?'<small>'+phu+'</small>':'')+'</td><td class="num ngt0"><b>'+svc(TG[l])+'</b></td>'+(s?[o(r.giao,'tat'),o(r.chua,'chua'),'<span class="ngl">'+o(r.lam,'lam')+' <i class="bqs">'+p+'%</i></span><span class="bar2"><i style="width:'+p+'%"></i></span>',r.tre?'<span class="ngt">'+o(r.tre,'tre')+'</span>':'0']:['…','…','…','…']).map(function(v){return '<td class="num">'+v+'</td>'}).join('')+'<td class="num">'+chua+'</td></tr>'}
 return '<div class="card ngk"><table data-nopg><thead><tr><th>Nguồn khách</th><th class="num">Tổng</th><th class="num">Được giao</th><th class="num">Chưa làm</th><th class="num">Đã làm</th><th class="num">Quá hạn</th><th class="num">Chưa giao</th></tr></thead><tbody>'+
  dong('data',go('a_kho','Data TCQG'),[cho?sv(cho)+' chờ Quản lý chia':'',TG.data&&dbSan('data')&&dbSo(L,'data').giao+kho>TG.data?sv(dbSo(L,'data').giao+kho-TG.data)+' khách giao lần hai':''].filter(Boolean).join(' · '),kho?'<button type="button" class="ksn" data-go="a_pc">'+sv(kho)+'</button>':'0')+
  dong('coc',go('coc_tq','Data Cọc'),'','–')+
  dong('kc',go('kc_tt','Khách cũ'),'Đếm theo việc cần chăm'+(g&&g.cho?' · '+sv(g.cho)+' để chung, chờ nhận':''),g?con?'<button type="button" class="ksn" data-kcchia>'+sv(con)+'</button>':'0':'…')+caApp()+'</tbody></table></div>';
 function caApp(){if(TG.ca==null)return '';var r=dbSo(L,'*'),p=r.giao?Math.round(r.lam/r.giao*100):0;return '<tr class="ngca"><td><b>Cả app</b></td>'+[sv(TG.ca),lsO(r.giao,'tat'),lsO(r.chua,'chua'),lsO(r.lam,'lam')+' <i class="bqs">'+p+'%</i>',lsO(r.tre,'tre'),sv(kho+con)].map(function(v){return '<td class="num"><b>'+v+'</b></td>'}).join('')+'</tr>'}};
function hangKc(){var co=MAU||kcTk===ME.ma_tk,c=CNT,n=function(x){return co?sv(x):'–'},moi=(c.moi||0)+c.cu,can=kcCan().length;
 return {ten:'Khách cũ'+(co&&!MAU?' · '+sv(can)+' cần làm':''),hn:MAU||!co?0:kcHomNay(),k5:1,the:[['kc_cham','teal',n(moi),'Mời tiêm khách cũ','Theo danh sách được giao','team',{f:c.moi&&c.cu?'can':c.cu?'cu':'moi'}],['kc_cham','teal',n(c.sau),'Hỏi thăm sau tiêm','D+1, D+3, D+7','call',{f:'sau'}],['kc_cham','warn',n(c.mui),'Đến hạn mũi tiếp','Sắp tới hạn hoặc đã trễ','clock',{f:'mui'}],['kc_cham','teal',n(c.mua),'Đã mua chưa tiêm','Cần chốt lịch','list',{f:'mua'}],['kc_nhap','ok','＋','Nhập khách vừa tiêm','Nhập tay hoặc tải file','user']]}}
/* số khách cũ đã ghi kết quả hôm nay: cùng cách đếm với dòng chào và bộ lọc Theo ngày */
function kcHomNay(){if(!DB.kc||!DB.xong||DB.tk!==ME.ma_tk)return 0;var ky=DB.luc;if(kcHomNay.ky===ky&&kcHomNay.tk===ME.ma_tk)return kcHomNay.n;kcHomNay.ky=ky;kcHomNay.tk=ME.ma_tk;return kcHomNay.n=dbCua(dbMuc()).filter(function(x){return x.loai==='kc'&&x.hn}).length}
document.addEventListener('click',function(e){if(ME&&e.target&&e.target.closest&&e.target.closest('[data-kcchia]'))moKc('kc_nhap',{chia:1})});
function todayRow(){var m=document.getElementById('main');if(!m||ME.vai_tro==='ASM')return;var H=hangKc(),ky=JSON.stringify(H),cu=m.querySelector('[data-kcrow="1"]');
 if(cu){if(cu._ky===ky)return;cu._ky=ky;veHang(cu,cu.nextSibling,H);return}
 var w=m.querySelector('.hnw');if(!w)return;
 var h=document.createElement('div');h.className='hng';h.dataset.kcrow=1;h._ky=ky;var row=document.createElement('div');veHang(h,row,H);w.appendChild(h);w.appendChild(row)}
function veHang(h,row,H){h.textContent=H.ten;h.classList.toggle('dbh2',!!H.hn);if(H.hn){var b=document.createElement('button');b.type='button';b.className='dbln';b.textContent='Đã chăm '+H.hn+' ›';b.title='Khách cũ đã chăm hôm nay';b.onclick=function(){moKc('kc_cham',{ngay:agY(new Date())})};h.appendChild(b)}
 row.className='hngr'+(H.k5?' h3 kc5':'');row.innerHTML='';H.the.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.className='hnk '+x[1]+' h-'+['kc','luc','vang','tim','kc'][i]+(x[2]===0||x[2]==='0'?' z':'');b.innerHTML='<span class="hnki" aria-hidden="true">'+ic(x[5])+'</span><span class="hnkn">'+x[2]+'</span><span class="hnkl">'+x[3]+'</span><span class="hnks">'+x[4]+'</span>';b.onclick=function(){moKc(x[0],x[6])};row.appendChild(b)})}
function skin(f){var d=f.contentDocument;if(!d||d.getElementById('skin'))return;var cs=getComputedStyle(document.documentElement),v=['--teal','--teal-d','--navy','--orange','--ink','--muted','--soft','--line','--bg','--tint','--card','--brand'].map(function(n){var x=cs.getPropertyValue(n).trim();return x?n+':'+x+' !important':''}).filter(Boolean).join(';');
 [].forEach.call(document.querySelectorAll('link[rel=stylesheet],style'),function(n){if(/@font-face/.test(n.textContent||'')||/fonts/.test(n.href||''))d.head.appendChild(d.importNode(n,true))});
 var s=d.createElement('style');s.id='skin';s.textContent=':root{'+v+'}body{background:transparent!important;font-family:'+getComputedStyle(document.body).fontFamily+' !important}main{padding-left:0!important;padding-right:0!important}';d.head.appendChild(s)}
/* máy tự chuyển sáng, tối lúc đang mở app: lấy lại bảng màu cho khung Khách cũ, không thì chữ lẫn vào nền */
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(){[].forEach.call(document.querySelectorAll('iframe[data-kcf]'),function(f){var d=f.contentDocument,k=d&&d.getElementById('skin');if(k){k.remove();skin(f)}})})}catch(e){}
function frame(){var m=document.getElementById('main'),f,h=S.page==='kc_nhap'||S.page==='a_nap'?'#nhap':'#cham',src='kc.html';
 var note='';
 if(S.page==='kc_tt'){if(!MAU){kfOff();soThat(m);return}if(ME.vai_tro!=='ASM'){kfOff();m.innerHTML=note+trungTam();return}src='kc-asm.html';h=''}
 var k=kfOn('iframe[data-kcf][src^="'+src+'?"]','<iframe class="cocf" data-kcf title="Khách cũ" src="'+src+'?embed=1&v=1231a'+h+'"></iframe>');f=k.f;f.__h=h;   /* 30/12: khung nạp ngầm chưa kịp nhận trang thì tự đọc màn cần mở ở đây */
 if(!k.cu){f.onload=function(){skin(f);fit()}}else{try{if(f.contentWindow.location.hash!==h)f.contentWindow.location.hash=h}catch(e){}}try{f.contentWindow.KCLIVE.nap(S.page==='a_nap')}catch(e){}if(window.KCLOC||window.KCMA)try{f.contentWindow.KCLIVE.loc()}catch(e){}   /* khung chưa tải xong thì tự đọc KCLOC khi xong */
 fit()}
window.kcNap=frame;   /* 26/12: màn Nạp khách của ASM dùng lại đúng phần tải file của khung này */
function fit(){var f=document.querySelector('#kf>iframe.on[data-kcf]');if(!f)return;var tb=document.getElementById('tabs'),r=tb&&!tb.hidden?tb.getBoundingClientRect():null,bot=r&&r.height&&r.top>innerHeight/2?innerHeight-r.top:0;f.style.height=Math.max(320,innerHeight-f.getBoundingClientRect().top-bot-8)+'px'}
addEventListener('resize',fit);
function trungTam(){var R=[['Nguyễn Demo An',7,3,2,1,1],['Trần Demo Bình',5,2,2,1,0],['Lê Demo Chi',8,3,3,1,2],['Phạm Demo Dung',3,1,1,1,0]];
 return '<div class="card"><h2 style="font-size:18px;margin:0 0 4px">Khách cũ của trung tâm</h2><div class="meta">Số liệu để Bác sĩ trưởng nhắc việc. Phạm vi xem do ASM cấp; không hiện SĐT khách người khác giữ.</div></div><div class="card" style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tr>'+['Nhân viên','Cần chăm','Sau tiêm','Đến hạn','Đã mua','Quá hạn'].map(function(x){return '<th style="text-align:left;padding:8px;font-size:12px;color:var(--soft)">'+x+'</th>'}).join('')+'</tr>'+R.map(function(a){return '<tr>'+a.map(function(x,i){return '<td style="padding:10px 8px;border-top:1px solid var(--line);white-space:nowrap">'+(i?x:'<b>'+x+'</b>')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}
/* Số liệu thật cho Bác sĩ trưởng / ASM: đếm từ u_kc_ds theo phạm vi máy chủ cho phép (không hiện SĐT, không hiện tên khách) */
function chu(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* 19/12 (file hơn 10.000 khách làm máy chủ quá giờ): cả app dùng chung một lần tải danh sách khách cũ.
   ASM: mở app chỉ tải khách đã giao + SỐ khách còn trong kho chưa chia (a.kho, a.du=false); KCDS(moi,1) tải thêm cả kho, chỉ gọi ở màn chia.
   Danh sách lớn giữ 3 phút, nhỏ giữ 30 giây; vừa ghi/giao/nạp khách cũ xong thì tải lại ngay. */
var KD={tk:'',o:{},s:{},cu:false},KC_COT=['ma_kc','ho_ten','sdt','ma_lcv','vaccine','ngay_hen','shop_goc','chu_de','kenh','loai_file','ngay_sinh','shop_cho','ma_tk_nhap','tao_luc','trang_thai','nguon','ma_tk_cham','id_shop','nhan_them','so_lan','sau_xong','hen_luc','can_bs','ma_kq','xong_luc','ghi_hom_nay'];
function kcGiu(ten,moi,tai){var nay=Date.now(),x=KD.o[ten];if(!moi&&x&&!((window.__kcGhi||0)>x.luc)&&nay-x.luc<(x.n>2000?180000:30000))return x.p;
 x=KD.o[ten]={luc:nay,n:0};x.p=tai().then(function(a){x.n=a.length;return a},function(e){if(KD.o[ten]===x)delete KD.o[ten];if(e&&/statement timeout/i.test(e.message||''))e.message='Máy chủ đọc danh sách khách cũ quá lâu. Anh/chị thử lại sau ít phút.';throw e});return x.p}
function kcMo(o,kho){var a=o.ds.map(function(r){var x={};KC_COT.forEach(function(c,i){if(r[i]!=null)x[c]=r[i]});
  if(kho){x.trang_thai='MO';x.nguon='TEP';x.so_lan=0;x.sau_xong=!!r[14];x.ghi_hom_nay=false}else if(r[26]){var d=r[26];Object.keys(d).forEach(function(c){x[c]=d[c]})}
  x.thieu=x.sdt==='';x.ten_chu_de=o.cd[x.chu_de]||'';x.nguoi_cham=o.nv[x.ma_tk_cham]||null;x.cua_toi=!!r[26];x.nhan_duoc=false;return x});a.kho={so:o.kho_so||0,thieu:o.kho_thieu||0};a.du=!!kho;return a}
/* 23/12 (dùng gói miễn phí với 250.000 khách): lần đầu tải từng trang rồi giữ bản sao mã hoá trên máy (LUU); từ đó chỉ hỏi máy chủ khách vừa đổi (SQL 041, u_kc_dong_bo).
   Mỗi 10 phút đối chiếu số lượng và mã kiểm với máy chủ, lệch thì tự tải lại cả danh sách. Không có gì đổi thì trả lại ĐÚNG mảng cũ, các màn khỏi tính lại. */
var KC_THEM=['them','ghi_chu','ma_tcqg','phu_huynh','gioi_tinh','loai','mui','ngay','nguoi_coc','ly_do_huy'];
var CU_={},CU_n=0;function gop1(v){if(typeof v!=='string'||v.length>160)return v;var c=CU_[v];if(c!==undefined)return c;if(CU_n++>60000){CU_={};CU_n=0}return CU_[v]=v}
var KC_LAP={vaccine:1,ngay_hen:1,shop_goc:1,chu_de:1,kenh:1,loai_file:1,shop_cho:1,ma_tk_nhap:1,trang_thai:1,nguon:1,ma_tk_cham:1,id_shop:1,nhan_them:1,ma_kq:1,nguoi_coc:1,gioi_tinh:1,loai:1};
function kcDong(r,t,kho){var x={},i;for(i=0;i<(kho?14:26);i++)if(r[i]!=null)x[KC_COT[i]]=KC_LAP[KC_COT[i]]?gop1(r[i]):r[i];if(r[26]&&!kho&&r[26].them){var th=r[26].them;for(i in th)th[i]=gop1(th[i])}
 if(kho){x.trang_thai='MO';x.nguon='TEP';x.so_lan=0;x.sau_xong=!!r[14];x.ghi_hom_nay=false;x.cua_toi=x.nhan_duoc=false}else{if(r[26])KC_THEM.forEach(function(c){if(r[26][c]!=null)x[c]=r[26][c]});x.cua_toi=r[27]===1;x.nhan_duoc=r[27]===2;if(r[28]){x.kq_gan=r[28];x.kq_tot=r[29]?1:0}}
 x._h=r[r.length-1];kcTen(x,t);return x}
function kcTen(x,t){x.thieu=x.sdt==='';x.ten_chu_de=(t.cd||{})[x.chu_de]||'';x.nguoi_cham=(t.nv||{})[x.ma_tk_cham]||null}
function kcGoi(x,kho){var r=KC_COT.slice(0,kho?14:26).map(function(c){return x[c]===undefined?null:x[c]});if(kho)return r.concat([x.sau_xong,x._h]);var o={},co=false;KC_THEM.forEach(function(c){if(x[c]!=null){o[c]=x[c];co=true}});return r.concat([co?o:null,x.cua_toi?1:x.nhan_duoc?2:0,x.kq_gan||null,x.kq_tot?1:null,x._h])}
function kcSync(ph,moi){var t=KD.s[ph],nay=Date.now(),tk=KD.tk,kho=ph==='kho';if(t&&t.p)return t.p;if(t&&t.a&&!moi&&!((window.__kcGhi||0)>t.luc)&&nay-t.luc<(t.a.length>20000?90000:30000))return Promise.resolve(t.a);
 if(!t)t=KD.s[ph]={a:null,ma:{},cd:{},nv:{},moc:null,kiem:0,luc:0};
 function goi(o){return rpc('u_kc_dong_bo',{p_phan:ph,p_moc:o.moc,p_sau:o.sau,p_kiem:!!o.kiem})}
 function chay(dau){var o={moc:dau?null:t.moc,sau:'',kiem:dau||nay-t.kiem>600000},lan=0,g=null,luc,ma=dau?{}:t.ma,them=0,sua=0,bo=0,nhan=0,ds=[],hn,kho1=null,doiTen=false;
  return (function trang(){return goi(o).then(function(r){if(KD.tk!==tk)throw {code:'DOI_TK'};if(!lan++){luc=r.luc;hn=r.hn;if(!dau&&t.hn&&t.hn!==hn){Object.keys(ma).forEach(function(m){ma[m].ghi_hom_nay=false});sua++}   /* sang ngày mới: bỏ dấu đã ghi của hôm qua trước khi nhận phần mới */
    g=r.kiem;if(r.kho_so!=null)kho1={so:r.kho_so,thieu:r.kho_thieu||0};if(r.cd){doiTen=!dau&&JSON.stringify([r.cd,r.nv])!==JSON.stringify([t.cd,t.nv]);t.cd=r.cd;t.nv=r.nv}}
    r.tr.bo.forEach(function(m){if(ma[m]){delete ma[m];bo++}});nhan+=r.tr.ds.length;r.tr.ds.forEach(function(z){var x=kcDong(z,t,kho);var c=ma[x.ma_kc];if(c&&JSON.stringify(kcGoi(c,kho))===JSON.stringify(kcGoi(x,kho)))return;   /* dòng gửi lại vì khoảng gối 90 giây, không có gì mới */
     if(c)sua++;else them++;ma[x.ma_kc]=x;if(dau)ds.push(x)});
    if(r.tr.n===r.lan&&r.tr.cuoi){o.sau=r.tr.cuoi[1];if(!dau)o.moc=r.tr.cuoi[0];o.kiem=false;return trang()}})})().then(function(){
   var a=t.a;if(doiTen){Object.keys(ma).forEach(function(m){kcTen(ma[m],t)});sua++}
   if(dau||!a||them||bo){a=Object.keys(ma).map(function(m){return ma[m]});a.sort(function(x,y){return x.tao_luc<y.tao_luc?1:x.tao_luc>y.tao_luc?-1:0});if(!dau&&t.a)KD.doi=1}else if(sua)a=a.map(function(x){return ma[x.ma_kc]});
   if(a===t.a&&kho1&&t.kho1&&(kho1.so!==t.kho1.so||kho1.thieu!==t.kho1.thieu))a=a.slice();
   if(kho1)t.kho1=kho1;if(!kho)a.kho=t.kho1||{so:0,thieu:0};a.du=kho;
   if(g){t.kiem=nay;var b=0;a.forEach(function(x){b+=x._h});if(g.so!==a.length||+g.bam!==b){if(!dau)return chay(true)}}   /* lệch: tải lại một lần */
   var doi=a!==t.a;t.a=a;t.ma=ma;t.hn=hn;t.luc=Date.now();t.moc=new Date(new Date(luc).getTime()-90000).toISOString();if(doi||nhan>500){if(them+sua>3000||nhan>3000){t.cat=0;clearTimeout(t.hen);t.hen=0}kcCat(ph,t)}return a})}
 t.p=(t.a?Promise.resolve():LUU.doc('kc_'+ph).then(function(x){if(!x||x.b!==1||KD.tk!==tk||Date.now()-new Date(x.moc).getTime()>30*864e5)return;t.cd=x.cd;t.nv=x.nv;t.moc=x.moc;t.hn=x.hn;t.kho1=x.kho1;x.ds.forEach(function(r){var k=kcDong(r,t,kho);t.ma[k.ma_kc]=k});t.a=x.ds.map(function(r){return t.ma[r[0]]})}))
  .then(function(){return chay(!t.a)}).then(function(a){t.p=null;return a},function(e){t.p=null;if(!t.a)delete KD.s[ph];if(e&&/statement timeout/i.test(e.message||''))e.message='Máy chủ đọc danh sách khách cũ quá lâu. Anh/chị thử lại sau ít phút.';throw e});return t.p}
/* cất bản sao lúc rảnh, gộp nhiều lần đổi thành một lần ghi; nhận lại nhiều dòng dù không đổi cũng cất, để bản sao có mốc mới (không thì lần mở nào cũng nhận lại) */
function kcCat(ph,t){t.ban=1;if(t.hen)return;var tk=KD.tk;t.hen=setTimeout(function(){t.hen=0;if(t.ban&&KD.tk===tk&&ME&&ME.ma_tk===tk){t.ban=0;t.cat=Date.now();LUU.ghi('kc_'+ph,{b:1,cd:t.cd,nv:t.nv,moc:t.moc,hn:t.hn,kho1:t.kho1,ds:t.a.map(function(x){return kcGoi(x,ph==='kho')})})}},t.a.length>20000?(t.cat?Math.max(5000,t.cat+600000-Date.now()):6000):4000)}   /* danh sách lớn: cất ngay lần đầu, sau đó cách nhau 10 phút (bản cũ vẫn dùng được, chỉ phải hỏi thêm phần đổi) */
window.KCDS=function(moi,du){if(!ME)return Promise.resolve([]);if(KD.tk!==ME.ma_tk)KD={tk:ME.ma_tk,o:{},s:{},cu:false};var tk=KD.tk;
 function het(m){return kcGiu('het',m,function(){return rpc('u_kc_ds',{p_gom_xong:true}).then(function(a){return a||[]})})}
 function cu(m){if(ME.vai_tro!=='ASM'||KD.cu===2)return het(m);
  var loi=function(e){if(/could not find|schema cache/i.test((e&&e.message)||'')&&KD.tk===tk){KD.cu=2;return het()}throw e},   /* máy chủ chưa có SQL 034 */
   viec=kcGiu('viec',m,function(){return rpc('u_kc_asm',{p_kho:false}).then(function(o){return kcMo(o)})});
  if(!du)return viec.catch(loi);
  return Promise.all([viec,kcGiu('kho',m,function(){return rpc('u_kc_asm',{p_kho:true}).then(function(o){return kcMo(o,1)})})]).then(function(r){var a=r[0].concat(r[1]);a.du=true;return a}).catch(loi)}
 if(KD.cu)return cu(moi);
 var asm=ME.vai_tro==='ASM';return kcSync('viec',moi).then(function(v){if(!asm){v.du=true;return v}if(!du)return v;return kcSync('kho',moi).then(function(k){if(KD.g&&KD.g.v===v&&KD.g.k===k)return KD.g.a;var a=v.concat(k);a.du=true;a.kho={so:k.length,thieu:0};KD.g={v:v,k:k,a:a};return a})})
  .catch(function(e){if(/could not find|schema cache|does not exist/i.test((e&&e.message)||'')&&KD.tk===tk){KD.cu=1;return cu(moi)}throw e})};   /* máy chủ chưa có SQL 041: dùng cách cũ */
/* 20/12 (anh Hải: chưa chia theo Shop, bấm vào không ra khách): bảng Shop → nhân viên, bấm tên hoặc số là ra đúng các khách đó.
   Trạng thái và quá hạn tính cùng một cách với Tổng quan, Báo cáo. */
function kcDaLam(k){return k.so_lan>0||k.trang_thai==='XONG'||!!(k.sau_xong&&!k.loai_file&&k.nguon!=='TEP')}
/* 23/12: khách có nhật ký ghi kết quả cũng là đã làm, kể cả khi bộ đếm lần chăm đã về 0. Quản lý khách cũ, Tổng quan, Báo cáo dùng chung */
function kcCoGhi(k){if(kcCoGhi.a!==DB.hd){kcCoGhi.a=DB.hd;kcCoGhi.o={};(DB.hd||[]).forEach(function(h){if(h.kieu==='KQ'&&!h.huy)kcCoGhi.o[h.ma_kc]=1})}return !!(kcCoGhi.o||{})[k.ma_kc]}
function kcTt(k){return k.trang_thai==='XONG'?'xong':k.hen_luc?'hen':kcDaLam(k)||kcCoGhi(k)?'dang':'chua'}
/* kết quả gần nhất của từng khách: máy chủ gom sẵn (SQL 036), chưa có thì lấy từ nhật ký */
function kcGan(){if(kcGan.a===DB.bc&&kcGan.b===DB.hd&&kcGan.c===DB.kc&&kcGan.tk===DB.tk)return kcGan.o;var o={},ten=(DB.bc&&DB.bc.ten)||{};
 (DB.hd||[]).forEach(function(h){if(h.kieu==='KQ'&&!h.huy&&(!o[h.ma_kc]||h.luc>o[h.ma_kc].luc))o[h.ma_kc]={kq:h.ma_kq,luc:h.luc}});if(DB.bc)(DB.bc.gan||[]).forEach(function(g){o[g[0]]={kq:g[1],tot:!!g[2]}});if(!KD.cu)(DB.kc||[]).forEach(function(k){if(k.kq_gan)o[k.ma_kc]={kq:k.kq_gan,tot:!!k.kq_tot}});
 Object.keys(o).forEach(function(k){o[k].ten=DB_KCTEN[o[k].kq]||ten[o[k].kq]||o[k].kq});kcGan.a=DB.bc;kcGan.b=DB.hd;kcGan.c=DB.kc;kcGan.tk=DB.tk;return kcGan.o=o}
var KS=[['tat','Được giao'],['chua','Chưa làm'],['lam','Đã làm'],['dang','Đang chăm'],['hen','Có hẹn'],['xong','Đã xong'],['qh','Quá hạn gọi'],['bs','Cần bác sĩ'],['thieu','Thiếu tên/SĐT']];
var KSN={tat:'Giao',chua:'Chưa làm',lam:'Đã làm',dang:'Đang chăm',hen:'Có hẹn',xong:'Đã xong',qh:'Quá hạn',bs:'Cần BS',thieu:'Thiếu SĐT'};   /* nhãn ngắn trên điện thoại */
function ksCo(k,c){return c==='tat'?true:c==='lam'?kcTt(k)!=='chua':c==='qh'?dbTreKc(k)>0:c==='bs'?!!k.can_bs&&k.trang_thai!=='XONG':c==='thieu'?!!k.thieu&&k.trang_thai!=='XONG':kcTt(k)===c}
function ksDanh(ten,A,c,pv){var T={chua:['t-new','Chưa làm'],dang:['t-dang','Đang chăm'],hen:['t-hen','Có hẹn'],xong:['t-ok','Đã xong']},G=kcGan(),asm=ME.vai_tro==='ASM',ng={};A.forEach(function(k){ng[k.ma_tk_cham||'']=1});ng=Object.keys(ng).length>1;
 A=A.slice().sort(function(a,b){return dbHang(kcTt(a),a.so_lan)-dbHang(kcTt(b),b.so_lan)||dbTreKc(b)-dbTreKc(a)||String(b.tao_luc||'').localeCompare(String(a.tao_luc||''))});
 var U=ASM.X.u,buoc=/^(chua|dang|hen|xong)$/.test(c);U.listModal({title:ten,sub:function(ch,n){return sv(n)+(n<A.length?' / '+sv(A.length):'')+' khách được giao'},items:A,xoa:{e:function(k){return {l:'kc',k:k.ma_lcv||k.ma_kc,n:k.ho_ten||'Chưa có tên',x:[k.ma_kc],t:k.trang_thai==='XONG'?[]:[k.ma_kc]}},lai:function(G0){var M=DBCON('kc');return A=G0.filter(function(k){return !M||M[k.ma_kc]})}},ve:LSVE,tat:'Được giao',nhip:pv&&function(ch){return nsNhip({shop:ch.shop!=null?ch.shop:pv.shop,tk:ch.ng!=null?ch.ng||null:pv.tk,loai:'kc',chung:ch.ng===''||pv.tk===''})},chon:buoc?{tt:c}:null,chieu:U.chieuGon(U.chieuK(kcTt,null,function(k){return k.id_shop},function(k){return k.ma_tk_cham}),A),g:buoc||c==='tat'?'':c,cols:['Khách'].concat(ng?['Nhân viên']:[],['Chủ đề / vaccine','Ngày nhập','Trạng thái','Kết quả gần nhất','Lần chăm','Hẹn']),
  groups:KS.filter(function(x){return /^(lam|qh|bs|thieu)$/.test(x[0])}).map(function(x){return [x[0],x[1],function(k){return ksCo(k,x[0])}]}),
  row:function(k){var t=T[kcTt(k)],n=dbTreKc(k),kq=G[k.ma_kc]?G[k.ma_kc].ten:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',h=k.hen_luc?agY(new Date(k.hen_luc)):k.ngay_hen||'';
   return ['<button type="button" class="ksl" data-kcmo="'+chu(k.ma_kc)+'">'+(chu(k.ho_ten)||'Chưa có tên')+'</button><small>'+chu(k.ma_lcv||k.ma_kc)+'</small>'].concat(ng?[chu(k.nguoi_cham||'Để chung, chờ nhận')]:[],[chu([k.ten_chu_de,k.vaccine].filter(Boolean).join(' · ')),dbDm(k.tao_luc),'<span class="tag '+t[0]+'">'+t[1]+'</span>',(chu(kq)||'<span class="meta">–</span>')+LSNOTE('kc',k.ma_kc,'',kq),k.so_lan||'<span class="meta">0</span>',(h&&kcTt(k)!=='xong'?dbDm(h+'T12:00:00'):'')+(n?'<small style="color:var(--bad)">quá hạn '+n+' ngày</small>':'')])}})}
/* Lịch sử chăm của một khách, chỉ xem. Máy chủ quyết định ai được xem; SĐT chỉ hiện cho người được phép.
   27/12 (anh Hải: ASM chưa xem được nội dung nhân viên đã chăm từng khách): Data TCQG, Cọc, Khách cũ dùng chung một khung. */
function lsKhung(ten){var d=document.createElement('div');d.className='modal ksw';d.innerHTML='<div class="card dbds ksm" role="dialog" aria-label="Lịch sử chăm khách"><div class="dbh">'+VXBD.lui('data-x')+'<b>'+chu(ten||'Đang tải…')+'</b></div><div></div></div>';document.body.appendChild(d);
 d.onclick=function(e){if(e.target===d||e.target.closest('[data-x]'))d.remove()};return {b:d.querySelector('.dbh b'),v:d.firstChild.lastChild}}
function lsLoi(o,e){o.b.textContent='Không mở được';o.v.innerHTML='<div class="meta">'+chu((e&&e.message)||'Thử lại sau ít phút.')+'</div>'}
function lsGio(x){if(typeof x==='string'&&x.length===10)return dbDm(x+'T12:00:00');return dbDm(x)+' '+new Date(x).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}
function lsNgay(x){return x?String(x).slice(0,10).split('-').reverse().join('/'):''}
function lsH3(t){return '<h3 style="margin:14px 0 4px;font-size:15px">'+t+'</h3>'}
function lsTin(TT){return '<dl class="ksd">'+TT.filter(function(x){return x[1]}).map(function(x){return '<dt>'+x[0]+'</dt><dd>'+chu(x[1])+'</dd>'}).join('')+'</dl>'}
/* phần chữ của một lần ghi: vaccine, lý do, nơi và ngày tiêm, ghi chú */
function lsNd(g){return [g.ten_vaccine,g.ly_do,g.noi_tiem,g.ngay_tiem?'tiêm ngày '+lsNgay(g.ngay_tiem):'',g.ghi_chu].filter(Boolean).join(' · ')}
/* G: các lần ghi, mới nhất trước: {ten, luc, ai, kenh, hen, nd} */
/* 27/12: H là các lần bấm gọi, nhắn, xếp chung theo giờ với kết quả; bấm liền nhau trong ngày thì gộp. Mở từ một dòng báo cáo thì dòng đó được đánh dấu */
var LSX=0;
function lsLan(G,goi,nhan,H){var X=LSX,O=G.map(function(g){g.t=+new Date(g.luc);return g});
 (H||[]).map(function(h){h.lh=1;h.n=1;h.t=+new Date(h.luc);return h}).sort(function(a,b){return b.t-a.t}).forEach(function(h){var c=O[O.length-1];if(c&&c.lh&&!h.tin&&!c.tin&&c.ten===h.ten&&dbDm(c.luc)===dbDm(h.luc)&&!G.some(function(g){return !g.lh&&g.t<c.t&&g.t>h.t})){c.n++;c.gop=(c.gop||[c.t]).concat(h.t);return}O.push(h)});
 O.sort(function(a,b){return b.t-a.t});return lsH3('Lịch sử chăm')+(goi+nhan?'<div class="meta">'+[goi?'Đã bấm gọi '+goi+' lần':'',nhan?(goi?'nhắn tin ':'Nhắn tin ')+nhan+' lần':''].filter(Boolean).join(', ')+'.</div>':'')+
  (O.length?O.map(function(g){var on=X&&(g.t===X||(g.gop||[]).indexOf(X)>=0);return '<div class="kslg'+(g.lh?' lh':'')+(on?' on':'')+'"><b>'+chu(g.ten)+(g.n>1?' '+g.n+' lần':'')+'</b><small>'+[lsGio(g.luc),chu(g.ai),g.kenh,g.hen&&'hẹn '+lsGio(g.hen)].filter(Boolean).join(' · ')+'</small>'+(g.nd?'<p>'+chu(g.nd)+'</p>':'')+(g.tin?'<details'+(on?' open':'')+'><summary>Xem tin đã gửi</summary><p>'+chu(g.tin)+'</p></details>':'')+'</div>'}).join(''):'<div class="meta">Chưa ghi kết quả lần nào.</div>')}
function lsChia(n,A){return A.length?lsH3('Đã chia '+n+' lần')+A.map(function(x){return '<div class="kslg"><b>'+chu(x[0])+'</b><small>'+x[1].filter(Boolean).map(chu).join(' · ')+'</small></div>'}).join(''):''}
/* giữ kết quả đọc trong phút gần nhất: danh sách đã đọc ghi chú thì mở khách ra là có ngay */
var LSC={};function lsKc(ma){var c=LSC[ma];if(c&&c.tk===ME.ma_tk&&Date.now()-c.luc<60000)return c.p;c=LSC[ma]={tk:ME.ma_tk,luc:Date.now(),p:rpc('u_kc_chi_tiet',{p_ma_kc:ma})};c.p.catch(function(){delete LSC[ma]});return c.p}
function ksMo(ma){var o=lsKhung();
 lsKc(ma).then(function(r){var k=r.khach||{},m=k.them||{},G=(r.ghi||[]).filter(function(g){return !g.huy_luc}),goi=0,nhan=0;(r.lien_he||[]).forEach(function(l){if(l.kenh==='GOI')goi++;else if(l.gui!=='KHONG_GUI')nhan++});
  o.b.textContent=k.ho_ten||'Khách chưa có tên';
  o.v.innerHTML=lsTin([['Mã khách',k.ma_lcv],['SĐT',k.sdt],['Nhân viên đang chăm',k.nguoi_cham],['Shop',k.id_shop&&shopName(k.id_shop)],['Chủ đề',(cat(k.chu_de)||{}).ten],['Vaccine mời',k.vaccine],['Mũi gần nhất',m['Mũi gần nhất']],['Gợi ý mời thêm',m['Gợi ý mời thêm']],['Hẹn',k.trang_thai==='XONG'?'':k.hen_luc?lsGio(k.hen_luc):k.ngay_hen&&dbDm(k.ngay_hen+'T12:00:00')]])+
   lsLan(G.map(function(g){return {ten:g.ten||DB_KCTEN[g.ma_kq]||g.ma_kq,luc:g.thoi_gian,ai:g.nguoi||nm(g.ma_tk),kenh:g.kenh==='GOI'?'Gọi':'Nhắn tin',hen:g.ngay_hen,nd:lsNd(g)}}),goi,nhan,(r.lien_he||[]).map(function(l){return {ten:(DB_KENH[l.kenh]||l.kenh)+(l.gui==='DA_GUI'?' · đã gửi':l.gui==='KHONG_GUI'?' · không gửi được':''),luc:l.luc,tin:l.noi_dung}}));
  window.CDS&&CDS.ls(o.v,k.ma_lcv);
  /* 24/12: khách này đã chia mấy lần, qua tay ai (SQL 046; máy chủ chưa có thì bỏ qua) */
  if(ME.vai_tro!=='NHAN_VIEN')rpc('u_kc_chia_ct',{p_ma_kc:ma}).then(function(a){if(!a||!a.length)return;var K={GIAO:'giao cho ',TEP:'giao khi nạp file cho ',NHAN:'tự nhận: ',CHUNG:'để chung',THU:'thu về kho'};
   o.v.insertAdjacentHTML('beforeend',lsChia(a.filter(function(x){return x[1]!=='THU'}).length,a.map(function(x){return [(K[x[1]]||'')+(x[2]&&!/CHUNG|THU/.test(x[1])?x[2]:''),[x[0]?lsGio(x[0]):'chưa rõ ngày',x[4],x[5]&&x[1]!=='NHAN'&&'người chia: '+x[5]]]})))},function(){})},
  function(e){lsLoi(o,e)})}
/* Data TCQG: mọi thứ đã có sẵn trên máy. Gom đủ các lượt của cùng một khách, kể cả lượt người trước đã chăm */
function lsData(ma){var t=D.turns.filter(function(x){return x.ma_luot===ma})[0];if(!t)return;var c=D.cus[t.ma_khach]||{},L=D.links[t.ma_khach]||[],CT={},TEN={},G=[],H=[],nhan=0,o=lsKhung(c.ho_ten||t.ma_khach);
 D.turns.forEach(function(x){if(x.ma_khach===t.ma_khach)CT[x.ma_luot]=x});(D.rr||[]).forEach(function(r){TEN[r.ma]=r.ten});
 D.tt.forEach(function(x){if(!CT[x.ma_luot]||x.huy_luc)return;if(isMsg(x)){nhan++;H.push({ten:(cat(x.loai_tuong_tac)||{}).ten||'Nhắn tin',luc:x.d,ai:nm(x.ma_tk),nd:x.ghi_chu});return}G.push({ten:TEN[x.ma_kq_goi]||x.ma_kq_goi||(cat(x.ket_qua_lien_lac)||{}).ten||'Liên hệ',luc:x.d,ai:nm(x.ma_tk),kenh:'Gọi',hen:x.ngay_hen,nd:lsNd(x)})});G.sort(function(a,b){return b.luc-a.luc});
 var cuoi=G[0],K={CHUYEN_SHOP_SANG_EMPLOYEE:'Chia cho nhân viên',CHUYEN_EMPLOYEE_SANG_SHOP:'Lấy lại về Shop',THU_HOI:'Thu hồi',GIAO:'Giao lượt'},E=D.events.filter(function(e){return CT[e.ma_luot]&&K[e.loai]}).sort(function(a,b){return b.d-a.d});
 o.v.innerHTML=lsTin([['Mã trẻ',c.ma_tcqg],['Ngày sinh',lsNgay(c.ngay_sinh)],['Địa chỉ',c.dia_chi||c.xa_phuong]].concat(L.map(function(l){return [l.quan_he||'Liên hệ',[l.ho_ten,l.sdt].filter(Boolean).join(' · ')]}),
  [['Nhân viên đang chăm',t.recipient_type==='EMPLOYEE'?nm(t.ma_tk_nhan):'Cả Shop (chưa chia)'],['Shop',shopName(t.id_shop)],['Chủ đề',(cat(nsCd(t))||{}).ten],['Hẹn',t.trang_thai!=='HOAN_THANH'&&cuoi&&cuoi.hen?lsGio(cuoi.hen):'']]))+lsLan(G,0,nhan,H)+
  (ME.vai_tro==='NHAN_VIEN'?'':lsChia(E.filter(function(e){return e.loai==='GIAO'}).length,E.map(function(e){return [e.ly_do||K[e.loai],[e.loai==='THU_HOI'&&e.ly_do?'thu hồi':'',lsGio(e.d),shopName((CT[e.ma_luot]||{}).id_shop),e.nguoi_thuc_hien&&(e.loai==='GIAO'?'người giao: ':'người làm: ')+nm(e.nguoi_thuc_hien)]]})))}
/* Cọc: đọc riêng phiếu đang mở, máy chủ lọc theo quyền (Quản lý không nhận SĐT) */
function lsCoc(ma){var o=lsKhung(),q='&ma_coc=eq.'+encodeURIComponent(ma);
 Promise.all([rest('coc_phieu?select=*'+q),rest('coc_ghi?select=*'+q+'&order=thoi_gian.desc'),rest('coc_tap?select=kenh,luc,ma_tk'+q),rest('coc_vaccine?select=ten&order=stt.asc'+q),rest('coc_sdt?select=sdt'+q).catch(function(){return []}),rest('coc_vt?select=ct'+q).catch(function(){return []})]).then(function(a){var c=a[0][0],vt=c&&VXCOC.file(c),ct=(a[5][0]||{}).ct||{};if(!c)throw {message:'Không xem được phiếu này.'};
  var TEN={},G=a[1].filter(function(g){return !g.huy_luc}),goi=0;(DB.qd||[]).concat(D.rr||[]).forEach(function(r){TEN[r.ma]=r.ten});a[2].forEach(function(x){if(x.kenh==='GOI')goi++});
  o.b.textContent=c.ten_kh||c.ten_tiem||'Khách chưa có tên';
  o.v.innerHTML=lsTin([['Số đơn',c.so_don],['SĐT',a[4].map(function(x){return x.sdt}).join(', ')],['Người tiêm',c.ten_tiem!==c.ten_kh&&c.ten_tiem],['Ngày sinh',lsNgay(c.ngay_sinh)],['Vaccine đã cọc',a[3].map(function(x){return x.ten}).join(', ')],['Ngày cọc',lsNgay(c.ngay_phieu)],['Hạn cọc',!vt&&lsNgay(c.han)],['Nhóm',vt&&VXCOC.ten(VXCOC.nhom(c))],['Mã KH (LCV)',vt&&c.ma_kh_lcv],['Bổ sung SĐT',c.bo_sung&&(c.bo_sung.k==='KHONG'?'Đã tra, không có số · ':'')+nm(c.bo_sung.a)+' · '+lsGio(c.bo_sung.l)],['Gợi ý',ct.goi],['Lịch hẹn',ct.hen],['Đã tiêm',ct.tiem],['Nhân viên đang chăm',nm(c.nguoi_nhap)],['Shop',shopName(c.id_shop)],['Hẹn',c.trang_thai==='MO'&&G[0]&&G[0].ngay_hen?lsGio(G[0].ngay_hen):''],['Ghi chú phiếu',c.ghi_chu]])+
   lsLan(G.map(function(g){return {ten:TEN[g.ma_kq]||g.ma_kq,luc:g.thoi_gian,ai:nm(g.ma_tk),kenh:'Gọi',hen:g.ngay_hen,nd:lsNd(g)}}),goi,a[2].length-goi,a[2].map(function(x){return {ten:DB_KENH[x.kenh]||x.kenh,luc:x.luc,ai:nm(x.ma_tk)}}));window.CDS&&CDS.ls(o.v,c.ma_kh_lcv)}).catch(function(e){lsLoi(o,e)})}
function lsMo(loai,id,luc){LSX=+luc||0;return loai==='kc'?ksMo(id):loai==='coc'?lsCoc(id):lsData(id)}
/* Tên khách bấm được và ghi chú gần nhất: mọi danh sách khách dùng chung hai ô này */
window.LSTEN=function(loai,id,ten,lop){return '<button type="button" class="ksl'+(lop?' '+lop:'')+'" data-lsm="'+chu(loai+'|'+id)+'">'+(chu(ten)||'Chưa có tên')+'</button>'};
window.LSNOTE=function(loai,id,nd,lan,luc){return loai==='kc'?(lan?'<small class="lsg" data-lsg="'+chu(id+'|'+(luc?+new Date(luc):''))+'" hidden></small>':''):nd?'<small class="lsg">'+chu(nd)+'</small>':''};
/* Khách cũ: danh sách không kèm ghi chú, chỉ đọc cho 10 dòng đang hiện */
window.LSVE=function(d){d.querySelectorAll('[data-lsg]').forEach(function(n){var p=n.dataset.lsg.split('|');lsKc(p[0]).then(function(r){var G=(r.ghi||[]).filter(function(g){return !g.huy_luc}),g=p[1]?G.filter(function(x){return +new Date(x.thoi_gian)===+p[1]})[0]:G[0],nd=g?lsNd(g):'';if(nd){n.textContent=nd;n.hidden=false}},function(){})})};
window.LSNDG=lsNd;window.KSMO=ksMo;window.LSNV=function(tk){return nsTen(tk)};
/* Số ở Tổng quan Shop, KPI, Đội ngũ bấm ra đúng những khách đã đếm. Ô = cột|shop|người|loại, '*' là tất cả; người 'SHOP:mã' là phần chưa chia.
   Danh sách lấy từ dữ liệu máy chủ đã cấp cho người đang xem: ASM cả khu vực, Quản lý cả Shop mình, nhân viên phần của mình. */
var LS_COT={tat:['Được giao',function(){return true}],chua:['Chưa làm',function(x){return dbBuoc(x)==='chua'}],lam:['Đã làm',function(x){return dbBuoc(x)!=='chua'}],dang:['Đang chăm',function(x){return dbBuoc(x)==='dang'}],hen:['Có hẹn',function(x){return dbBuoc(x)==='hen'}],xong:['Đã xong',function(x){return dbBuoc(x)==='xong'}],tot:['Hẹn / tiêm',function(x){return x.tot}],tre:['Quá hạn gọi',function(x){return x.tre>0}],het:['Cọc hết hạn chưa chốt',function(x){return x.tt==='het'}]};
function lsO(n,cot,shop,tk,loai,lop){return n?'<button type="button" class="ksn'+(lop?' '+lop:'')+'" data-lsd="'+chu([cot,shop||'*',tk||'*',loai||'*'].join('|'))+'" title="Xem danh sách khách">'+sv(n)+'</button>':'0'}
window.LSO=lsO;window.NSNHIP=function(p){return nsNhip(p)};
function lsDs(v,L){var p=v.split('|'),shop=p[1],tk=p[2],loai=p[3],l=DB_LOAI.filter(function(x){return x[0]===loai})[0],buoc=/^(chua|dang|hen|xong)$/.test(p[0]),G={tot:'dy',tre:'qh',lam:'lam',het:'het'}[p[0]]||'',TG={lam:'Đã làm',dy:'Hẹn / tiêm',qh:'Quá hạn gọi',het:'Cọc hết hạn chưa chốt'};
 /* 27/12 đêm: mở cả phạm vi (Shop, người, loại data) rồi chọn sẵn phần vừa bấm, để thấy phần đó nằm đâu trong tổng thể và đổi qua lại được. 28/12: số nào cũng vậy, kèm sóng 14 ngày của đúng phạm vi */
 L=(L||dbMuc()).filter(function(x){return x.tt!=='cho'&&(shop==='*'||x.shop===shop)&&(tk==='*'||(x.ng||'SHOP:'+x.shop)===tk)&&(loai==='*'||x.loai===loai)});
 L.sort(function(a,b){return (b.lc||0)-(a.lc||0)||(+b.d_giao||0)-(+a.d_giao||0)||String(a.ten).localeCompare(String(b.ten),'vi')});
 var pv=[tk==='*'?'':tk.indexOf('SHOP:')===0?'Chưa chia cho ai':nsTen(tk),shop==='*'?(tk==='*'?'Toàn khu vực':''):shopName(shop)].filter(Boolean);
 ASM.X.u.vxMo(function(ch,n,g){return [[TG[g],ch.tt!=null?LS_COT[ch.tt][0]:''].filter(Boolean).join(', ')||'Được giao',l?l[1]:ch.loai!=null?DB_LOAI.filter(function(x){return x[0]===ch.loai})[0][1]:''].filter(Boolean).join(' · ')},
  function(ch,n){return pv.concat(ch.shop!=null?[ch.shop?shopName(ch.shop):'Nhiều Shop cùng nhận']:[],ch.ng!=null?[ch.ng?nsTen(ch.ng):'Chưa chia cho ai']:[]).map(chu).join(' · ')+' · '+sv(n)+' khách'},L,buoc?{tt:p[0]}:null,G,function(ch){return nsNhip({shop:ch.shop!=null?ch.shop:shop==='*'?null:shop,tk:ch.ng!=null?ch.ng||null:tk==='*'?null:tk,loai:ch.loai||(loai==='*'?'':loai),chung:ch.ng===''})})}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-lsd]');if(!b||!ME||!D)return;e.preventDefault();e.stopPropagation();lsDs(b.dataset.lsd)},true);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-lsm]');if(!b||!ME)return;var p=b.dataset.lsm.split('|');lsMo(p[0],p.slice(1).join('|'),b.dataset.lst)});
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-kcmo]');if(b&&ME){LSX=0;ksMo(b.dataset.kcmo)}});
/* cho màn Công việc đã làm (cong-viec.js) dùng lại dữ liệu đã tải */
window.CVN=function(){return {DB:DB,muc:dbMuc,mo:dbMo,ds:lsDs,tai:dbTai,ten:nsTen,cd:nsCd,nd:lsNd,kc:DB_KCTEN,kenh:DB_KENH}};
function soThat(m){var dau='<div class="card"><h2 style="font-size:18px;margin:0 0 4px">'+(ME.vai_tro==='ASM'?'Quản lý khách cũ':'Khách cũ của trung tâm')+'</h2><div class="meta">Theo Shop và người đang chăm. Bấm con số để xem đúng các khách đó.</div><div class="kp2" data-kcg2 style="margin-top:10px"></div></div>';
 /* 16/12 (anh Hải: Quản lý khách cũ chậm): có số đã tải (lần trước, hoặc khung Khách cũ đang giữ) thì hiện ngay, đồng thời tải số mới rồi vẽ lại */
 var cu=soThat.cu&&soThat.cu.tk===ME.ma_tk?soThat.cu.a:null;if(!cu){try{var kf=document.querySelector('#kf>iframe[data-kcf]'),kw=kf&&kf.contentWindow;if(kw&&kw.KCLIVE&&kw.KCLIVE.tat&&kw.KCLIVE.tat().length)cu=kw.KCLIVE.tat()}catch(_){}}
 if(cu)ve(cu);else if(!m.querySelector('[data-kctt]'))m.innerHTML=dau+'<div class="card" data-kctt>Đang tải…</div>';
 dbTai();soThat.ve=function(){if(S.page==='kc_tt'&&soThat.cu&&soThat.cu.tk===ME.ma_tk&&document.body.contains(m))ve(soThat.cu.a)};   /* nhật ký theo ngày về sau thì vẽ lại */
 KCDS().then(function(a){soThat.cu={tk:ME.ma_tk,a:a||[]};if(S.page!=='kc_tt')return;ve(a)},
  function(e){var c=m.querySelector('[data-kctt]');if(c&&!cu)c.textContent=(e&&e.message)||'Không tải được số liệu.'})
 function ve(a){var asm=ME.vai_tro==='ASM',P={},A=[],kho=0,chung=0,nguoi={},KEY={},cuoi='',N=VXNS({loai:'kc'}),NT=dem0();(a||[]).forEach(function(k){if(k.trang_thai==='HUY')return;if(!k.ma_tk_cham&&!k.id_shop&&!k.nhan_them){if(k.trang_thai!=='XONG')kho++;return}
   if(k.ma_tk_cham)nguoi[k.ma_tk_cham]=1;else chung++;A.push(k);var sh=k.id_shop||'',o=P[sh]=P[sh]||{sh:sh,A:[],nv:{},n:dem0(),nn:{}},g=k.ma_tk_cham||'',c=[kcTt(k),dbTreKc(k)>0,k.can_bs&&k.trang_thai!=='XONG',k.thieu&&k.trang_thai!=='XONG'];o.A.push(k);(o.nv[g]=o.nv[g]||[]).push(k);cong(o.n,c);cong(o.nn[g]=o.nn[g]||dem0(),c);cong(NT,c)});
  function dem0(){return {tat:0,chua:0,lam:0,dang:0,hen:0,xong:0,qh:0,bs:0,thieu:0}}
  function cong(n,c){n.tat++;n[c[0]]++;if(c[0]!=='chua')n.lam++;if(c[1])n.qh++;if(c[2])n.bs++;if(c[3])n.thieu++}
  if(a&&a.du===false&&a.kho)kho+=a.kho.so;
  function o1(n,c,ma){n=n[c];return '<td class="num" data-label="'+KSN[c]+'">'+(n?'<button type="button" class="ksn'+(c==='qh'?' qh':'')+'" data-ks="'+ma+'" data-c="'+c+'">'+sv(n)+'</button>':'<span class="meta">0</span>')+'</td>'}
  if(N)N.shops().forEach(function(s){var o=P[s],g=N.nguoi(s);if(!g.length)return;if(!o)o=P[s]={sh:s,A:[],nv:{},n:dem0(),nn:{}};g.forEach(function(k){if(!o.nv[k]){o.nv[k]=[];o.nn[k]=dem0()}})});   /* đã làm hôm nay, hôm qua nhưng nay không còn giữ khách */
  function dong(lop,ten,L,ma,n,sh,tk,gn){KEY[ma]=[ten,L,{shop:ma===cuoi?null:sh,tk:tk}];return '<tr class="'+lop+'"'+(gn&&!gn.nut?gn:'')+'><td class="rh">'+(gn&&gn.nut?gn.nut:'<button type="button" class="ksl" data-ks="'+ma+'" data-c="tat">'+chu(ten)+'</button>')+'</td>'+nsTd(N,sh,tk)+KS.map(function(x){return o1(n,x[0],ma)}).join('')+'</tr>'}
  var i=0,R=Object.keys(P).map(function(x){return P[x]}).sort(function(x,y){return y.A.length-x.A.length}),gon=R.length>1,b=R.map(function(o){var tS=o.sh?shopName(o.sh):'Nhiều Shop cùng nhận';return dong('ks1',tS,o.A,'s'+i++,o.n,o.sh,null,gon?{nut:VXBD.gnNut('kctt',o.sh,tS,Object.keys(o.nv).length+' người')}:'')+Object.keys(o.nv).sort(function(x,y){return (x?0:1)-(y?0:1)||o.nv[y].length-o.nv[x].length}).map(function(g){return dong('ks2',g?(o.nv[g][0]||{}).nguoi_cham||nsTen(g):'Để chung, chờ nhận',o.nv[g],'s'+i++,o.nn[g],o.sh,g,gon?VXBD.gnCon('kctt',o.sh):'')}).join('')}).join('');
  if(R.length>1){cuoi='s'+i;b+=dong('ks1 kst','Tổng '+R.length+' Shop',A,'s'+i++,NT)}KEY.tat=['Tất cả khách cũ đã giao',A,{}];
  var TOT={},CD={};dbMuc().forEach(function(x){if(x.loai==='kc'&&x.tot)TOT[x.id]=1});
  var bd=A.length&&window.VXBD?VXTD('kc',{loai:'kc',dong:1,gon:1,shop:asm?'':ME.id_shop,cdTen:CD,L:A.map(function(k){if(k.chu_de)CD[k.chu_de]=k.ten_chu_de||k.chu_de;return {loai:'kc',ng:k.ma_tk_cham||'',shop:k.id_shop||'',cd:k.chu_de||'',tt:kcTt(k),tre:dbTreKc(k),tot:TOT[k.ma_kc]}}),tot:!!DB.kc,
   ma:function(cot,x,q){return cot+'>'+x+'>'+(q||'')},mo:function(v){if(!v.indexOf('ns:'))return bdMo(v);var y=v.split('>'),q=y[2],L=A.filter(function(k){return (!y[1]||(y[1]==='shop'?(k.id_shop||'')===q:y[1]==='cd'?(k.chu_de||'')===q:(k.ma_tk_cham||'SHOP:'+(k.id_shop||''))===q))&&(y[0]!=='tot'||TOT[k.ma_kc])});ksDanh((y[1]?bdTen(y[1],q,{shop:!asm,cdTen:CD}):'Khách cũ đã giao')+(y[0]==='tot'?' · Hẹn / tiêm':''),L,y[0]==='tre'?'qh':y[0]==='tot'?'lam':y[0],y[1]==='cd'?null:{shop:y[1]==='shop'?q:asm?null:ME.id_shop,tk:y[1]==='ng'?q:null})}}):'';
  m.innerHTML=dau+(R.length?'<div class="card" data-kctt style="padding:6px 8px">'+(gon?'<div class="gnd" style="padding:6px 8px 4px"><span><b>Theo Shop</b> <span class="meta">Bấm tên Shop để xem từng người</span></span>'+VXBD.gnHet('kctt',R.map(function(o){return o.sh}))+'</div>':'')+'<div class="tw"><table class="rt rtb ks" data-nopg style="--c:4"><thead><tr><th>Shop / nhân viên</th><th class="num nsc">Hôm nay</th><th class="num nsc">Hôm qua</th>'+KS.map(function(x){return '<th class="num">'+x[1]+'</th>'}).join('')+'</tr></thead><tbody>'+b+'</tbody></table></div><div class="meta" style="padding:8px 10px">Được giao = Chưa làm + Đã làm. Đã làm (đã chăm ít nhất một lần) = Đang chăm + Có hẹn + Đã xong. Quá hạn gọi: còn mở mà đã qua ngày hẹn, cùng cách tính với Tổng quan. <b>Hôm nay, Hôm qua</b>: số khách đã ghi kết quả trong ngày, tính cho người ghi.</div></div>':'<div class="card" data-kctt>'+(kho?'Chưa giao khách cũ cho ai.':'Chưa có khách cũ nào được nhập.')+'</div>')+bd;
  var x=m.querySelector('[data-kcg2]'),giao=A.length-chung,xong=NT.xong;if(!x)return;
  x.innerHTML='<button type="button" data-ks="tat" data-c="tat"><b>'+sv(giao)+'</b> đã giao cho '+Object.keys(nguoi).length+' người</button>'+(asm?'<button type="button" data-kcchia><b>'+sv(kho)+'</b> chưa giao · chia ngay ›</button>':'')+(chung?'<button type="button" disabled><b>'+sv(chung)+'</b> để chung, chờ nhận</button>':'')+'<button type="button" data-ks="tat" data-c="lam"><b>'+sv(NT.lam)+'</b> đã làm · <b>'+sv(xong)+'</b> đã xong</button>';
  m.querySelectorAll('[data-ks]').forEach(function(n){n.onclick=function(){var y=KEY[n.dataset.ks];if(y)ksDanh(y[0],y[1],n.dataset.c,y[2])}});
}}
/* Đếm khách cũ lấy từ chính màn chăm sóc */
/* 15/12: đếm thẳng từ khung Khách cũ đang giữ sẵn; chưa có khung thì mới tải một bản ẩn như trước */
function count(){kcLuc=Date.now();var tk=kcDem=(ME&&ME.ma_tk)||'',f=null,g=document.querySelector('#kf>iframe[data-kcf][src^="kc.html?"]'),bo=function(){if(f)f.remove()};
 if(g){var gw=null;try{gw=g.contentWindow;if(!(gw.KCLIVE&&gw.KCLIVE.ready&&gw.K))gw=null}catch(e){gw=null}if(gw)dem(gw);else g.addEventListener('load',function(){dem(g.contentWindow)},{once:true});return}
 /* nhân viên, quản lý, ASM (16/12): tải luôn vào khung giữ sẵn, lần đầu bấm Khách cũ là hiện ngay; không tải lại trang ẩn mỗi lần đếm */
 if(window.kfBox&&!MAU&&ME){kfBox().insertAdjacentHTML('beforeend','<iframe class="cocf" data-kcf title="Khách cũ" src="kc.html?embed=1&v=0201a#cham"></iframe>');g=kfBox().lastElementChild;g.onload=function(){skin(g);fit();dem(g.contentWindow)};return}
 f=document.createElement('iframe');f.src='kc.html?embed=1&v=0201a';f.style.display='none';f.onload=function(){dem(f.contentWindow)};document.body.appendChild(f);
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
 var x=HD={tk:ME.ma_tk,luc:Date.now(),p:null};return x.p=hdSync().then(function(a){return a||[]},function(e){if(HD===x)HD={tk:'',luc:0,p:null};throw e})};
/* 23/12: nhật ký cũng chỉ lấy dòng mới (SQL 041, u_kc_hd). Danh sách khách có người vào hoặc ra thì đọc lại từ đầu cho đúng phạm vi. */
var HS={tk:''};
function hdSync(){if(KD.cu)return rpc('u_kc_hoat_dong',{});if(HS.tk!==ME.ma_tk)HS={tk:ME.ma_tk,m:null};var t=HS,hn=agY(new Date());
 return (t.m?Promise.resolve():LUU.doc('hd').then(function(x){if(!x||x.hn!==hn)return;t.ten=x.ten;t.nv=x.nv;t.lh=x.lh;t.kg=x.kg;t.moc=x.moc;t.hn=x.hn;t.m={};x.ds.forEach(function(r){t.m[r[0]+'_'+r[1]]=r})})).then(function(){
  if(KD.doi||t.hn!==hn){KD.doi=0;t.m=null}var dau=!t.m;return rpc('u_kc_hd',dau?{p_lh:0,p_kg:0,p_moc:null}:{p_lh:Math.max(1,t.lh-50),p_kg:Math.max(1,t.kg-50),p_moc:t.moc}).then(function(r){
   if(dau){t.m={};t.ten=r.ten||{};t.nv=r.nv||{};t.hn=hn}var moi=false;r.ds.forEach(function(d){var k=d[0]+'_'+d[1],c=t.m[k];if(!c||c.join()!==d.join()){t.m[k]=d;moi=true}});t.lh=r.lh;t.kg=r.kg;t.moc=new Date(new Date(r.luc).getTime()-90000).toISOString();if(!dau&&!moi&&t.a)return t.a;
   var ds=Object.keys(t.m).map(function(k){return t.m[k]}).sort(function(x,y){return x[4]<y[4]?1:x[4]>y[4]?-1:0}).slice(0,3000);t.m={};ds.forEach(function(d){t.m[d[0]+'_'+d[1]]=d});LUU.ghi('hd',{hn:t.hn,ten:t.ten,nv:t.nv,lh:t.lh,kg:t.kg,moc:t.moc,ds:ds});
   return t.a=ds.map(function(d){return {kieu:d[0]?'KQ':'LH',ma_kc:d[2],ma_tk:d[3],luc:d[4],kenh:d[5],gui:d[6],ma_kq:d[7],ten_kq:d[7]?t.ten[d[7]]||d[7]:null,vong:d[8],huy:!!d[9],ho_ten:d[10],vaccine:d[11],id_shop:d[12],trang_thai:d[13],nguoi:t.nv[d[3]]||((D&&D.acc[d[3]])||{}).ho_ten||d[3]}})})}).catch(function(e){if(/could not find|schema cache|does not exist/i.test((e&&e.message)||''))return rpc('u_kc_hoat_dong',{});throw e})}
/* số lần chăm theo ngày (Báo cáo ASM): lần đầu 60 ngày, sau đó chỉ hôm qua và hôm nay; 30 phút đọc lại cả 60 ngày một lần */
var BN={tk:''};
function bcSync(){if(KD.cu)return rpc('u_kc_bao_cao',{});if(BN.tk!==ME.ma_tk)BN={tk:ME.ma_tk,o:null,luc:0};var t=BN,dau=!t.o||Date.now()-t.luc>1800000,h=agY(new Date(Date.now()-864e5));
 return rpc('u_kc_bc_ngay',{p_tu:dau?null:h}).then(function(r){if(dau){t.luc=Date.now();return t.o={ngay:r.ngay,ten:r.ten}}var cu=t.o.ngay.filter(function(n){return n[0]>=r.tu});if(JSON.stringify(cu)===JSON.stringify(r.ngay))return t.o;return t.o={ngay:t.o.ngay.filter(function(n){return n[0]<r.tu}).concat(r.ngay),ten:r.ten}},function(e){if(/could not find|schema cache|does not exist/i.test((e&&e.message)||''))return rpc('u_kc_bao_cao',{});throw e})}
var DB={tk:'',luc:0,dang:false,xong:false,coc:null,ghi:null,tap:null,vx:null,kc:null,hd:null,qd:null,bc:null};
var DB_LOAI=[['data','Data TCQG'],['coc','Data Cọc'],['kc','Khách cũ']],DB_TT=[['chua','Chưa làm'],['dang','Đang chăm'],['hen','Có hẹn'],['xong','Đã xong']];
var DB_GOOD=['HEN_QUA_TIEM','DY_CHUA_CHOT','DA_TIEM_LC','DA_TIEM_KHAC_TIEP'],DB_KCGOOD=['HEN_TIEM','DY','DA_TIEM'];
var DB_KCTEN={ON:'Ổn, không phản ứng',NHE:'Phản ứng nhẹ',NANG:'Phản ứng cần bác sĩ',HEN_TIEM:'Hẹn qua tiêm',DY:'Đồng ý, chưa chốt ngày',CAN_NHAC:'Còn cân nhắc',HOAN:'Đang ốm, hoãn tiêm',DA_TIEM:'Đã tiêm tại Long Châu',NOI_KHAC:'Tiêm nơi khác',TU_CHOI:'Không muốn tiêm',HOI:'Cần bác sĩ tư vấn',HEN_LAI:'Hẹn liên hệ lại',SAI_SO:'Sai số',CHUA_PH:'Khách chưa trả lời',KHONG_GUI:'Không gửi được',KHONG_NGHE:'Không nghe máy',BAN:'Máy bận',HET:'Không phản hồi sau 3 lần'};
var DB_KENH={GOI:'Bấm gọi',ZALO:'Mở Zalo',SMS:'Mở SMS',SAO_CHEP:'Chép tin',TIN:'Nhắn tin'};
function dbDm(v){var s=v?agY(new Date(v)):'';return s?s.slice(8,10)+'/'+s.slice(5,7):''}
/* 23/12: mốc hôm nay tính một lần, không dựng lại cho từng khách */
var NY={a:0,b:0,s:''};function nayY(){var n=Date.now();if(n<NY.a||n>=NY.b){var d=new Date();NY.a=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();NY.b=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime();NY.s=agY(d)}return NY.s}
function dbHomNay(v){if(!v)return false;nayY();var t=+new Date(v);return t>=NY.a&&t<NY.b}
function dbXoa(){if(!(window.__kfGhi>(DB.xoa||0)))return;DB.xoa=Date.now();DB.luc=0;DB.cu=DB.dang;if(S.cocAt)S.cocAt=1}   /* 15/12: chỉ khi trong lúc ở màn đó có ghi dữ liệu */   /* vừa rời màn cọc / khách cũ: đọc lại cả bảng và ô cọc */
/* phần hỏi máy chủ của dbTai, không cần D, nên lúc mở app chạy được ngay khi biết ai đăng nhập (dbSom), khỏi đợi màn chính vẽ xong */
var SOM=null;
function dbHoi(tk){var bo=function(){return null};
 var asm=ME.vai_tro==='ASM',f=DB.kyCoc!==undefined&&DB.coc&&DB.ghi?phienBan():Promise.resolve(0);   /* 23/12: phiếu cọc chỉ đọc lại khi máy chủ báo có đổi */
 return f.then(function(pb){var ky=pb&&pb.coc,giu=!!ky&&ky===DB.kyCoc,c=function(q){return giu?null:rest(q).catch(bo)};return Promise.all([
  VXCOC.tai(tk,rpc,rest).catch(bo),null,
  giu?null:(VXCOC.tap?VXCOC.tap(tk,rest):rest('coc_tap?select=ma_coc,ma_tk,kenh,luc&order=luc.desc&limit=1000')).catch(bo),
  null,
  KCDS().then(function(a){if(KD.doi)HD={tk:'',luc:0,p:null};return KCHD().then(function(h){return [a,h]},function(){return [a,null]})},function(){return KCHD().then(function(h){return [null,h]},function(){return [null,null]})}),
  null,   /* có sau khi chạy SQL 031; chưa có thì tính theo danh sách khách */
  DB.qd?null:rest('result_rules?select=ma,ten').catch(bo),
  asm?bcSync().catch(bo):null   /* số gom sẵn để vẽ Báo cáo (SQL 036); chưa có thì Báo cáo dùng nhật ký */,
  ky||phienBan().then(function(x){return x?x.coc:null})
 ])})}
function dbNguoi(){if(DB.tk!==ME.ma_tk)DB={tk:ME.ma_tk,luc:0,dang:false,xong:false,coc:null,ghi:null,tap:null,vx:null,kc:null,hd:null,qd:null,bc:null}}
window.dbSom=function(){if(MAU||!ME)return;dbNguoi();if(DB.xong)return;var tk=ME.ma_tk;KCDS().catch(function(){});KCHD().catch(function(){});SOM={tk:tk,luc:Date.now(),p:dbHoi(tk)};SOM.p.catch(function(){})};
function dbTai(){if(MAU||!ME||!D)return;dbNguoi();
 if(DB.dang||(DB.luc&&!denLuot(DB.luc,!DB.xong||DB.hong?1:ME.vai_tro==='ASM'?2:10)))return;DB.dang=true;   /* 31/12: trước đây máy nào mở màn Hôm nay cũng hỏi 4-5 câu mỗi phút. Vừa ghi xong thì DB.luc=0, đọc lại ngay */
 var tk=DB.tk;
 var so=SOM;SOM=null;(so&&so.tk===tk&&!DB.xong&&Date.now()-so.luc<20000&&!((window.__kfGhi||0)>so.luc)?so.p:dbHoi(tk)).then(function(a){if(DB.tk!==tk)return;var C0=[DB.kc,DB.coc,DB.ghi,DB.hd,DB.bc,DB.vx];DB.dang=false;DB.luc=Date.now();DB.xong=true;DB.hong=!a[0]||!a[4][0]||!a[4][1];   /* thiếu phần nào thì 1 phút sau hỏi lại */
  if(a[0]){DB.coc=a[0].phieu;DB.ghi=a[0].ghi;DB.vx=a[0].vxL}if(a[2])DB.tap=a[2];if(a[4][0])DB.kc=a[4][0];DB.hd=a[4][1]||DB.hd;if(a[6])DB.qd=a[6];DB.bc=a[7]||DB.bc;if(a[8])DB.kyCoc=a[8];[DB.kc,DB.coc,DB.ghi,DB.hd,DB.bc,DB.vx].forEach(function(x,i){if(x!==C0[i])DB.doi=(DB.doi||0)+1});if(DB.cu){DB.cu=false;DB.luc=0;dbTai();return}dbCapNhat()},function(){DB.dang=false;DB.luc=Date.now()})}
/* 30/12: vừa thu hồi, xoá trong một danh sách của ASM thì đọc lại ngay rồi mới báo xong. DBCON: những khách cũ đang có người giữ, phiếu cọc còn hiệu lực trên hệ thống */
window.DBLAI=function(){dbXoa();DB.luc=0;dbTai();return new Promise(function(xong){var n=0;(function cho(){if(!DB.dang||++n>200)xong();else setTimeout(cho,100)})()})};
window.DBCON=function(l){var a=DB[l],o={};if(!a)return null;a.forEach(function(k){if(k.trang_thai!=='HUY'&&(l==='coc'||k.ma_tk_cham||k.id_shop||k.nhan_them))o[l==='coc'?k.ma_coc:k.ma_kc]=1});return o};
var dbDaVe='';
function dbKyThem(){return DB.tk+'|'+DB.xong+'|'+(DB.doi||0)+'|'+agY(new Date())}
function dbCapNhat(){if(!ME||!D)return;dbVeSheet();if(home())todayRow();if(document.querySelector('.modal'))return;var p=S.page;if(p==='kc_tt'){if(soThat.ve)soThat.ve();return}if(p==='today'){dbVe();return}if(p==='data'){dbGomTrang(document.getElementById('main'));return}
 if(ME.vai_tro==='ASM'){if(p==='a_kho'){if(window.KHOLOAI&&KHOLOAI()){var kk=dbKyThem();if(kk!==dbDaVe){dbDaVe=kk;khoLai()}}khoNg();return}if(p==='a_tq'||p==='a_bc'){var ky=dbKyThem();if(ky!==dbDaVe){dbDaVe=ky;var cu=window.pageYOffset;render();window.scrollTo(0,cu)}}return}
 if(p==='hist'||p==='kpi'||p==='team'){var y=window.pageYOffset;render();window.scrollTo(0,y)}}

/* Số ngày trễ. Cọc và Data TCQG theo treMoc: đã hẹn thì quá ngày hẹn, chưa hẹn thì mốc D+1, D+3, D+7 (phiếu sắp hết hạn, hết hạn tính riêng).
   Khách vệ tinh (nạp từ file): chưa gọi lần nào thì chỉ tính Chưa làm, gọi rồi mới tính trễ.
   Khách cũ: còn mở, có người nhận, đã qua ngày hẹn (giờ hẹn đã ghi, không có thì ngày hẹn trong file). */
function dbTreCoc(c,g){if(c.trang_thai!=='MO'||VXCOC.het(c))return 0;var td=agY(new Date()),vt=VXCOC.file(c),con=VXCOC.con(c),n=g.length,last=g[n-1];if(vt?!n:isNaN(con)||con<=AG_EXP)return 0;
 if(last&&last.thoi_gian&&agY(new Date(last.thoi_gian))===td)return 0;
 return treMoc(!vt&&c.ngay_phieu||c.nhap_luc,n,last&&last.ngay_hen)}
function dbTreKc(k){if(k.trang_thai!=='MO'||!k.ma_tk_cham||!(k.hen_luc||k.ngay_hen))return 0;var td=nayY(),h=k.hen_luc?agY(new Date(k.hen_luc)):(k.ngay_hen||'');return h&&h<td?agDiff(td,h):0}
/* Gom ba loại việc về một dạng: {loai,id,ten,phu,tt,hn,xongHn,tot,ng,shop,han,lc} */
var DM={};function dbMuc(){var ky=[DB.tk,ME&&ME.ma_tk,DB.doi||0,DB.xong,!!DB.qd,nayY(),loadedAt,D.tt.length].join('|');if(DM.d===D&&DM.ky===ky&&Date.now()-DM.luc<20000)return DM.a;var a=dbMuc1();DM={d:D,ky:ky,luc:Date.now(),a:a};return a}   /* một lượt vẽ gọi nhiều lần: dùng chung kết quả */
function dbMuc1(){var L=[],ghiCua={},tap={},hdCua={},lan={};
 /* gom lần liên hệ theo lượt một lần, để tài khoản có nhiều Data không bị chậm (cùng cách tính với handledToday và tdt của app) */
 D.tt.forEach(function(x){var o=lan[x.ma_luot]=lan[x.ma_luot]||{vong:0,hn:false,tot:false};if(x.huy_luc)return;if(x.vong!=null){o.vong++;o.x=x;if(x.d&&dbHomNay(x.d))o.hn=true}if(GOOD_GOI.indexOf(x.ma_kq_goi)>=0)o.tot=true});
 D.turns.forEach(function(t){if(t.trang_thai==='THU_HOI')return;var c=D.cus[t.ma_khach]||{},la=D.lastAny[t.ma_luot],xong=t.trang_thai==='HOAN_THANH',o=lan[t.ma_luot]||{vong:0},kq=cat(t.ma_ket_qua);
  var tt=xong?'xong':catOf(t)==='back'?'hen':(t.trang_thai==='DANG_XU_LY'||o.vong||la)?'dang':'chua';
  L.push({loai:'data',id:t.ma_luot,ten:c.ho_ten||'',phu:topic(t),tt:tt,hn:!!o.hn||!!(t.d_xong&&dbHomNay(t.d_xong)),xongHn:xong&&dbHomNay(t.d_xong),tot:!!o.tot||(xong&&!!kq&&GOOD_KQ.indexOf(kq.ma)>=0),ng:t.recipient_type==='EMPLOYEE'?t.ma_tk_nhan:'',shop:t.id_shop,lc:la?la.d:null,lan:o.vong,tre:treData(t,o),t:t,them:tt==='hen'?'Hẹn gọi lại':xong&&kq?kq.ten:''})});
 if(DB.coc){(DB.ghi||[]).forEach(function(g){if(!g.huy_luc)(ghiCua[g.ma_coc]=ghiCua[g.ma_coc]||[]).push(g)});(DB.vx||[]).forEach(function(v){var a=tap[v.ma_coc]=tap[v.ma_coc]||[];vxAdd(a,v.ten)});
  var td=agY(new Date()),TEN={};(DB.qd||[]).forEach(function(r){TEN[r.ma]=r.ten});
  DB.coc.forEach(function(c){if(c.trang_thai==='HUY')return;var g=ghiCua[c.ma_coc]||[],last=g[g.length-1],xong=c.trang_thai==='XONG',het=!xong&&VXCOC.het(c);
   var tt=xong?'xong':het?'het':last&&last.ngay_hen?'hen':g.length?'dang':'chua';
   L.push({loai:'coc',id:c.ma_coc,ten:c.ten_kh||c.ten_tiem||'',phu:(tap[c.ma_coc]||[]).join(', '),tt:tt,hn:g.some(function(x){return dbHomNay(x.thoi_gian)})||(xong&&dbHomNay(c.xong_luc)),xongHn:xong&&dbHomNay(c.xong_luc),
    tot:DB_GOOD.indexOf(c.ma_kq)>=0||g.some(function(x){return DB_GOOD.indexOf(x.ma_kq)>=0}),ng:c.nguoi_nhap,shop:c.id_shop,han:c.han,lc:last?new Date(last.thoi_gian):null,
    them:tt==='hen'?'Hẹn '+dbDm(last.ngay_hen):tt==='dang'?'Đã chăm '+g.length+' lần':tt==='xong'?(TEN[c.ma_kq]||'Hoàn tất'):tt==='het'?'Hết hạn '+dbDm(c.han):'',
    d_giao:c.nhap_luc?new Date(c.nhap_luc):null,d_xong:c.xong_luc?new Date(c.xong_luc):null,tre:dbTreCoc(c,g),kq:c.ma_kq?TEN[c.ma_kq]||c.ma_kq:'',kqg:last?TEN[last.ma_kq]||last.ma_kq:c.ma_kq?TEN[c.ma_kq]||c.ma_kq:'',dt:c.ma_kq==='DA_TIEM_LC'||g.some(function(x){return x.ma_kq==='DA_TIEM_LC'||x.ma_kq==='DA_TIEM_KHAC_TIEP'}),lan:g.length,hen:tt==='hen'?last.ngay_hen:'',ns:c.ngay_sinh||'',tiem:c.ten_tiem||'',cd:'',cdTen:'',nd:last?lsNd(last):''})})}
 if(DB.kc){var GAN=kcGan();(DB.hd||[]).forEach(function(h){(hdCua[h.ma_kc]=hdCua[h.ma_kc]||[]).push(h)});
  DB.kc.forEach(function(k){if(k.trang_thai==='HUY')return;var h=hdCua[k.ma_kc]||[],kq=h.filter(function(x){return x.kieu==='KQ'&&!x.huy}),xong=k.trang_thai==='XONG';
   var gan=GAN[k.ma_kc],tt=!k.ma_tk_cham&&!xong?'cho':kcTt(k);
   L.push({loai:'kc',id:k.ma_kc,kh:k.ma_lcv||k.ma_kc,ten:k.ho_ten||'',phu:k.vaccine||'',tt:tt,hn:kq.some(function(x){return dbHomNay(x.luc)})||!!k.ghi_hom_nay||(xong&&dbHomNay(k.xong_luc)),xongHn:xong&&dbHomNay(k.xong_luc),
    tot:!!(gan&&gan.tot)||DB_KCGOOD.indexOf(k.ma_kq)>=0||kq.some(function(x){return DB_KCGOOD.indexOf(x.ma_kq)>=0}),ng:k.ma_tk_cham||'',shop:k.id_shop,lc:h.length?new Date(h[0].luc):null,
    them:tt==='hen'?'Hẹn '+dbDm(k.hen_luc):tt==='xong'?(DB_KCTEN[k.ma_kq]||'Hoàn tất'):tt==='dang'?(k.so_lan?'Đã chăm '+k.so_lan+' lần':'Đã hỏi thăm'):'',
    d_giao:k.tao_luc?new Date(k.tao_luc):null,d_xong:k.xong_luc?new Date(k.xong_luc):null,tre:dbTreKc(k),kq:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',kqg:gan?gan.ten:k.ma_kq?DB_KCTEN[k.ma_kq]||k.ma_kq:'',dt:k.ma_kq==='DA_TIEM'||kq.some(function(x){return x.ma_kq==='DA_TIEM'}),lan:k.so_lan||0,hen:k.hen_luc||'',ns:k.ngay_sinh||'',cd:k.chu_de||'',cdTen:k.ten_chu_de||''})})}
 return L}
/* ASM · Tổng quan, Báo cáo (app.js) tính trên toàn bộ việc được giao: Data TCQG của app cộng Cọc và Khách cũ ở đây */
var DB_THEM={ky:'',ds:[]};
window.VXTHEM=function(){if(MAU||!ME||!D)return null;var ky=DB.tk+'|'+(DB.doi||0)+'|'+DB.xong+'|'+agY(new Date())+'|'+loadedAt;
 if(DB_THEM.ky!==ky){DB_THEM.ky=ky;var M=dbMuc();DB_THEM.ds=M.filter(function(x){return x.loai!=='data'&&x.tt!=='cho'});DB_THEM.tt={};M.forEach(function(x){if(x.loai==='data')DB_THEM.tt[x.id]=x.tt})}
 return {xong:DB.xong,du:!!(DB.coc&&DB.kc),ds:DB.tk===ME.ma_tk?DB_THEM.ds:[],tt:DB_THEM.tt||{},bc:DB.bc,ghi:DB.ghi||[],hd:DB.hd||[]}};
function dbCua(L){return L.filter(function(x){return x.ng===ME.ma_tk})}
function dbShopLoc(){var e=ME.vai_tro==='ASM'?document.getElementById('fshop'):null;return e&&e.value?e.value:''}
/* Quản lý chưa chọn: có việc riêng thì xem của mình, không có thì xem cả Shop */
function dbCaShop(L){if(ME.vai_tro!=='QUAN_LY')return false;if(S.dbq)return S.dbq==='shop';return !(L||dbMuc()).some(function(x){return x.ng===ME.ma_tk&&x.tt!=='cho'})}
function dbPham(){var L=dbMuc();if(dbCaShop(L))return L.filter(function(x){return x.shop===ME.id_shop});if(ME.vai_tro!=='ASM')return dbCua(L);var s=dbShopLoc();return s?L.filter(function(x){return x.shop===s}):L}
function dbDem(L,loai,tt){return L.filter(function(x){return (loai==='*'||x.loai===loai)&&x.tt!=='cho'&&(tt==='hn'?x.hn:tt==='*'?true:dbBuoc(x)===tt)}).length}
function dbSan(loai){return loai==='data'?true:loai==='coc'?!!DB.coc:!!DB.kc}

/* ---------- bảng tiến độ ---------- */
function dbBang(){var L=dbPham(),asm=ME.vai_tro==='ASM',nS=asm?dbShopLoc()||null:dbCaShop()?ME.id_shop:null,nT=asm||nS?null:ME.ma_tk,o='<table class="db7"><thead><tr><th></th>'+DB_TT.map(function(t){return '<th>'+t[1]+'</th>'}).join('')+'<th class="nsc">Hôm nay</th><th class="nsc">Hôm qua</th></tr></thead><tbody>';
 [['*','Tổng']].concat(DB_LOAI).forEach(function(l){var san=l[0]==='*'?dbSan('coc')&&dbSan('kc'):dbSan(l[0]);
  o+='<tr'+(l[0]==='*'?' class="sum"':' class="trong"')+'><th>'+l[1]+'<small>'+(san?dbDaLam(dbSo(L,l[0])):DB.xong?'chưa tải được':'đang tải…')+'</small></th>'+DB_TT.map(function(t){var n=san?dbDem(L,l[0],t[0]):null;return '<td>'+(n===null?'<span>–</span>':n?'<button type="button" data-db="'+l[0]+':'+t[0]+'" aria-label="'+l[1]+', '+t[1]+': '+n+'">'+n+'</button>':'<span>0</span>')+'</td>'}).join('')+nsTd(VXNS({loai:l[0]==='*'?'':l[0]}),nS,nT,'')+'</tr>'});
 o+='</tbody></table>';
 var het=L.filter(function(x){return x.loai==='coc'&&x.tt==='het'}).length,cho=DB.kc?DB.kc.filter(function(k){return !k.ma_tk_cham&&k.trang_thai==='MO'}).length+(DB.kc.du===false&&DB.kc.kho?DB.kc.kho.so:0):0;
 var ghi=['Chưa làm + Đang chăm + Có hẹn + Đã xong = Được giao; đã chăm ít nhất một lần là đã làm. Bấm vào số để xem danh sách. “Hôm nay”, “Hôm qua” là số khách đã ghi kết quả trong ngày, tính cho người ghi.'];
 if(het)ghi.push('Trong đó có '+het+' phiếu cọc đã hết hạn chưa chốt <button type="button" class="dbl" data-db="coc:het" style="padding:0">Xem</button>.');
 if(cho)ghi.push(cho+' khách cũ chưa có người nhận (chưa tính).');
 return o+'<p class="meta">'+ghi.join(' ')+'</p>'}
/* Gộp ba loại việc theo người nhận: Đội ngũ (QL) và Báo cáo (ASM) dùng chung */
/* Khách đang ở bước nào: chưa làm, đang chăm, có hẹn, đã xong. Phiếu cọc hết hạn chưa chốt: đã chăm lần nào thì là đang chăm, chưa thì là chưa làm (cùng cách đếm Đã làm của Báo cáo). */
function dbBuoc(x){return x.tt==='het'?(x.lan>0?'dang':'chua'):x.tt}
window.VXBUOC=dbBuoc;
/* 27/12 (anh Hải): mọi danh sách khách cần xử lý xếp chưa làm trên cùng, rồi đã gọi lần 1, 2, 3, đã xong dưới cùng */
function dbHang(b,n){return b==='xong'?90:b==='chua'?0:Math.max(1,n||0)}
function dbTheoNguoi(L){var R={};L.forEach(function(x){if(x.tt==='cho')return;var k=x.ng||'SHOP:'+x.shop,r=R[k]=R[k]||{ma:k,shop:x.shop,tong:0,mo:0,xong:0,tot:0,hn:0,tre:0,lq:null,chua:0,dang:0,hen:0,l:{data:0,coc:0,kc:0}};r.tong++;var b=dbBuoc(x);if(b!=='xong')r[b]++;r.l[x.loai]++;if(x.tre>0)r.tre++;if(x.tt==='xong')r.xong++;else if(x.tt!=='het')r.mo++;if(x.tot)r.tot++;if(x.hn)r.hn++;if(x.lc&&(!r.lq||x.lc>r.lq))r.lq=x.lc});
 return Object.keys(R).map(function(k){return R[k]}).sort(function(a,b){return b.mo-a.mo})}
/* ---------- Khách đã xử lý theo ngày (anh Hải 23/12: chỉ có luỹ kế, không biết hằng ngày nhân viên làm được bao nhiêu) ----------
   Mọi màn dùng chung MỘT cách đếm: số KHÁCH đã ghi kết quả trong ngày, tính cho NGƯỜI GHI (không phải người đang giữ khách).
   Một khách ghi nhiều lần trong ngày tính một; lần ghi đã huỷ, hoặc bấm gọi, nhắn mà chưa ghi kết quả thì không tính.
   ASM: khách cũ lấy số máy chủ gom sẵn theo ngày (nhật ký chỉ tải 3.000 dòng mới nhất). */
var NS_SO=14,NSM={};
function nsNgay(i){var d=new Date();return agY(new Date(d.getFullYear(),d.getMonth(),d.getDate()-i))}
function nsBo(){var ky=[DB.tk,ME.ma_tk,DB.doi||0,DB.xong,!!DB.qd,nayY(),loadedAt,D.tt.length].join('|');if(NSM.d===D&&NSM.ky===ky&&Date.now()-NSM.luc<20000)return NSM;
 var n=new Date(),tu=new Date(n.getFullYear(),n.getMonth(),n.getDate()-NS_SO+1).getTime(),O={},TEN={},T={},C={},K={},NV={};
 function them(luc,tk,loai,id,x){var t=+new Date(luc);if(!(t>=tu))return;x.n=agY(new Date(t));var k=[x.n,tk,loai,id].join('|'),c=O[k];if(c&&c.t>=t){c.tot=c.tot||x.tot;return}x.t=t;x.tk=tk;x.loai=loai;x.id=id;x.shop=x.shop||'';x.cd=x.cd||'';if(c)x.tot=x.tot||c.tot;O[k]=x}
 (D.rr||[]).concat(DB.qd||[]).forEach(function(r){TEN[r.ma]=r.ten});D.turns.forEach(function(t){T[t.ma_luot]=t});
 D.tt.forEach(function(x){if(x.huy_luc||x.vong==null||!(+x.d>=tu))return;var t=T[x.ma_luot];if(!t)return;var c=D.cus[t.ma_khach]||{};them(x.d,x.ma_tk,'data',x.ma_luot,{shop:t.id_shop,cd:nsCd(t),ten:c.ho_ten||t.ma_khach,kq:TEN[x.ma_kq_goi]||x.ma_kq_goi||'',nd:lsNd(x),tot:GOOD_GOI.indexOf(x.ma_kq_goi)>=0})});
 (DB.coc||[]).forEach(function(c){if(c.trang_thai!=='HUY')C[c.ma_coc]=c});
 (DB.ghi||[]).forEach(function(g){var c=C[g.ma_coc];if(c&&!g.huy_luc)them(g.thoi_gian,g.ma_tk,'coc',g.ma_coc,{shop:c.id_shop,ten:c.ten_kh||c.ten_tiem||'',kq:TEN[g.ma_kq]||g.ma_kq,nd:lsNd(g),tot:DB_GOOD.indexOf(g.ma_kq)>=0})});
 (DB.kc||[]).forEach(function(k){K[k.ma_kc]=k});
 (DB.hd||[]).forEach(function(h){if(h.nguoi)NV[h.ma_tk]=h.nguoi;if(h.kieu==='KQ'&&!h.huy)them(h.luc,h.ma_tk,'kc',h.ma_kc,{shop:h.id_shop,cd:(K[h.ma_kc]||{}).chu_de,ten:h.ho_ten||'',kq:h.ten_kq||DB_KCTEN[h.ma_kq]||h.ma_kq,tot:DB_KCGOOD.indexOf(h.ma_kq)>=0})});
 return NSM={d:D,ky:ky,luc:Date.now(),tu:nsNgay(NS_SO-1),nv:NV,kho:{},ds:Object.keys(O).map(function(k){return O[k]})}}
/* hai ô Hôm nay, Hôm qua của một dòng */
function nsTd(N,shop,tk,lop){return [0,1].map(function(i){return '<td class="num nsc" data-label="'+(i?'Hôm qua':'Hôm nay')+'">'+(N?N.o(i,shop,tk,lop):'–')+'</td>'}).join('')}
function nsCd(t){return t.ma_chu_de||((D.runs[t.ma_lan_pc]||{}).ma_chu_de)||''}
function nsTen(tk){return (D.acc[tk]||{}).ho_ten||nsBo().nv[tk]||nm(tk)}
/* l = {shop, cd, loai}: lọc chung. .so(ngày, shop, người) ra con số, .o(...) ra ô bấm được; ngày: 0 = hôm nay, 1 = hôm qua; '*' = tất cả */
window.VXNS=function(l){if(MAU||!ME||!D)return null;l=l||{};var B=nsBo(),nk=[l.shop,l.loai,l.cd].join('|'),nc=B.kho[nk],X={},NG={},gom=DB.bc&&DB.bc.ngay;if(nc&&nc.a===DB.bc&&nc.b===DB.hd&&nc.c===DB.coc&&nc.d===DB.ghi)return nc.N;   /* cùng bộ lọc thì dùng lại, khỏi đếm lại */
 var co=function(x){return !l.loai||l.loai===x},du=(!co('coc')||!!(DB.coc&&DB.ghi))&&(!co('kc')||!!(gom||DB.hd));
 /* Quản lý, nhân viên: nhật ký đủ 3.000 dòng mà chưa hết ngày đó thì số của ngày đó có thể thiếu, ghi thêm dấu + */
 var cut=!gom&&co('kc')&&DB.hd&&DB.hd.length>=3000?agY(new Date(DB.hd[DB.hd.length-1].luc)):'';
 function cong(n,shop,tk,sl){[n+'|*|*',n+'|'+shop+'|*',n+'|*|'+tk,n+'|'+shop+'|'+tk].forEach(function(k){X[k]=(X[k]||0)+sl});var g=NG[shop]=NG[shop]||{};if(n>=nsNgay(1))g[tk]=1}
 function hop(shop,cd){return (!l.shop||shop===l.shop)&&(!l.cd||cd===l.cd)}
 B.ds.forEach(function(r){if(co(r.loai)&&!(gom&&r.loai==='kc')&&hop(r.shop,r.cd))cong(r.n,r.shop,r.tk,1)});
 if(gom&&co('kc'))gom.forEach(function(r){if(r[0]>=B.tu&&hop(r[2]||'',r[3]||''))cong(r[0],r[2]||'',r[1],r[5])});
 var N={du:du,so:function(i,shop,tk){return X[nsNgay(i)+'|'+(shop==null?'*':shop)+'|'+(tk==null?'*':tk)]||0},
  /* người có làm hôm nay hoặc hôm qua: để người vừa hết khách vẫn hiện trong bảng */
  nguoi:function(shop){var o={};Object.keys(NG).forEach(function(s){if(shop==null||s===shop)Object.keys(NG[s]).forEach(function(k){o[k]=1})});return Object.keys(o)},shops:function(){return Object.keys(NG)},cut:cut,
  /* mọi Shop (1) hoặc mọi người (2) có làm trong 14 ngày */
  co:function(j){var o={};Object.keys(X).forEach(function(q){q=q.split('|');if(q[j]!=='*'&&q[j]&&q[3-j]==='*')o[q[j]]=1});return Object.keys(o)},
  o:function(i,shop,tk,lop){if(!du)return '<span class="meta">'+(DB.xong?'–':'…')+'</span>';var n=N.so(i,shop,tk),ct=cut&&cut>=nsNgay(i);return n?'<button type="button" class="'+(lop==null?'ksn':lop)+'" data-ns="'+chu([i,shop==null?l.shop||'*':shop,tk==null?'*':tk,l.loai||'',l.cd||''].join('|'))+'" title="'+(ct?'Nhật ký quá dài, số thật có thể cao hơn':'Xem khách đã xử lý')+'">'+sv(n)+(ct?'+':'')+'</button>':'<span class="meta">0</span>'}};B.kho[nk]={a:DB.bc,b:DB.hd,c:DB.coc,d:DB.ghi,N:N};return N};
/* Khách xử lý từng ngày, 14 ngày gần nhất: p {shop, tk, loai, cd}. Nhật ký chưa đủ thì bỏ ngày thiếu, không vẽ số thấp giả */
function nsNgayZ(p){var LO=DB_LOAI.filter(function(l){return !p.loai||l[0]===p.loai}),NL=LO.map(function(l){return VXNS({shop:p.shop||'',loai:l[0],cd:p.cd})}),R=[],cut=NL.reduce(function(a,n){return n.cut>a?n.cut:a},'');for(var i=NS_SO-1;i>=0;i--){var d=nsNgay(i);if(i>1&&d<=cut)continue;var v=NL.map(function(n){return n.so(i,p.shop||null,p.tk||null)});R.push({k:i,ten:i?i===1?'Hôm qua':dbDm(d+'T12:00:00'):'Hôm nay',nho:dbDm(d+'T12:00:00'),n:v.reduce(function(a,b){return a+b},0),v:v})}
 return {S:LO.map(function(l){return [l[0],l[1],l[0]]}),R:R,n:R.reduce(function(a,r){return a+r.n},0),ma:function(a,r){return r?[r.k,p.shop||'*',p.tk||'*',a||p.loai||'',p.cd||''].join('|'):''}}}
/* Sóng theo ngày trong hộp danh sách khách, theo đúng Shop, người, loại data đang chọn; bấm một ngày mở khách của ngày đó */
function nsNhip(p){if(p.chung||p.shop===''||p.tk&&!p.tk.indexOf('SHOP:'))return null;var N=VXNS({shop:p.shop||'',loai:p.loai||'',cd:p.cd});if(!N||!N.du)return null;return {ten:'Khách đã xử lý mỗi ngày',phu:'hôm nay '+N.o(0,p.shop||null,p.tk||null,'ksn nsi')+' · hôm qua '+N.o(1,p.shop||null,p.tk||null,'ksn nsi'),k:{don:'khách'},Z:nsNgayZ(p),mo:nsMo}}
/* Bấm con số: đúng các khách đó, đổi ngày trong 14 ngày gần nhất */
function nsMo(v){var p=v.split('|'),i=+p[0],shop=p[1],tk=p[2],loai=p[3],cd=p[4],a=shop==='*'?null:shop,b=tk==='*'?null:tk,ten=DB_LOAI.filter(function(x){return x[0]===loai})[0];
 var L=nsBo().ds.filter(function(r){return (a==null||r.shop===a)&&(b==null||r.tk===b)&&(!loai||r.loai===loai)&&(!cd||r.cd===cd)}).sort(function(x,y){return y.t-x.t}),TL={};DB_LOAI.forEach(function(x){TL[x[0]]=x[1]});
 function nhan(k){return k===0?'Hôm nay':k===1?'Hôm qua':['CN','T2','T3','T4','T5','T6','T7'][new Date(nsNgay(k)+'T12:00:00').getDay()]+' '+dbDm(nsNgay(k)+'T12:00:00')}
 /* số đúng của một khoảng ngày theo phần đang chọn; đang lọc theo kết quả thì đếm trên danh sách */
 function dem(d,c,ch){if(ch.kq!=null)return null;var N=VXNS({shop:ch.shop!=null?ch.shop:a||'',loai:ch.loai||loai,cd:cd}),n=0,sh=ch.shop!=null?ch.shop:a,nv=ch.ng!=null?ch.ng:b;for(;d<=c;d++)n+=N.so(d,sh,nv);return n}
 function kh(g){return g===''?[0,NS_SO-1]:g==='w'?[0,6]:[+g.slice(1),+g.slice(1)]}
 ASM.X.u.listModal({title:'Khách đã xử lý · '+[b!=null?nsTen(b):a!=null?shopName(a)||'Nhiều Shop cùng nhận':'Tất cả Shop',ten?ten[1]:''].filter(Boolean).join(' · '),sub:function(ch,n,g,I){var x=kh(g),t=dem(x[0],x[1],ch),tot=I.filter(function(r){return r.tot}).length;return (g===''?'14 ngày gần đây':g==='w'?'7 ngày gần đây':nhan(x[0]))+' · <b>'+sv(t==null?n:t)+' khách</b>'+(tot&&(t==null||n>=t)?' · '+sv(tot)+' hẹn / tiêm':'')+(t!=null&&n<t?'. Danh sách chỉ có '+sv(n)+' khách ghi gần nhất':'')},items:L,g:p[0]==='w'?'w':'n'+i,tat:'14 ngày',tatN:function(ch){return dem(0,NS_SO-1,ch)},chieu:ASM.X.u.chieuGon([{ma:'loai',ten:'Loại data',P:DB_LOAI.map(function(x){return [x[0],x[1],x[0]]}),lay:function(r){return r.loai}},{ma:'kq',ten:'Kết quả đã ghi',trai:1,lay:function(r){return r.kq||'Khác'},nhan:function(k){return k}}].concat(ME.vai_tro==='ASM'?[{ma:'shop',ten:'Theo Shop',lay:function(r){return r.shop||''},nhan:function(k){return k?shopName(k):'Nhiều Shop cùng nhận'}}]:[],[{ma:'ng',ten:'Theo nhân viên',lay:function(r){return r.tk},nhan:nsTen}]),L),cols:['Khách'].concat(b==null?['Người ghi']:[],loai?[]:['Loại data'],['Kết quả đã ghi','Lúc ghi']),
  groups:[['w','7 ngày',function(r){return r.n>=nsNgay(6)},{n:function(ch){return dem(0,6,ch)}}]].concat(Array.apply(null,Array(NS_SO)).map(function(_,k){var n=nsNgay(k);return ['n'+k,nhan(k),function(r){return r.n===n},{an:k>1,n:function(ch){return dem(k,k,ch)}}]})),
  nhip:function(ch,g){var sh=ch.shop!=null?ch.shop:a,Z=sh===''?{n:0}:nsNgayZ({shop:sh,tk:ch.ng!=null?ch.ng:b,loai:ch.loai||loai,cd:cd});return {ten:'Mỗi ngày',phu:'bấm một ngày để xem',tren:1,k:{don:'khách',chon:/^n/.test(g)?+g.slice(1):null},Z:Z,mo:function(v,dat){dat('n'+v.split('|')[0])}}},
  ve:LSVE,row:function(r){return [LSTEN(r.loai,r.id,r.ten)].concat(b==null?[chu(nsTen(r.tk))]:[],loai?[]:[TL[r.loai]],[chu(r.kq)+LSNOTE(r.loai,r.id,r.nd,1,r.t),dbDm(r.t)+' '+new Date(r.t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})])}});var M=document.querySelectorAll('.modal');M[M.length-1].classList.add('nsmo')}
/* bắt trước để bấm số trong dòng Shop không bị hiểu là bấm cả dòng */
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-ns]');if(!b||!ME||!D)return;e.preventDefault();e.stopPropagation();nsMo(b.dataset.ns)},true);
/* ---------- đặt vào bố cục sẵn có, không thêm khối mới (anh Hải 13/12) ---------- */
function dbChu(e,txt){if(e&&e.textContent!==txt)e.textContent=txt}
function dbNut(cha,lop){var b=cha.querySelector('[data-dbsh]');if(!b){b=document.createElement('button');b.type='button';b.className=lop;b.dataset.dbsh=1;b.title='Data TCQG, Data Cọc, Khách cũ';b.setAttribute('aria-haspopup','dialog');cha.appendChild(b)}return b}
/* NV, QL: một dòng chữ bên phải tiêu đề “Cần xử lý hôm nay” */
function dbLienKet(m){var h=m.querySelector('.hnw[aria-label="Việc hôm nay"]>.hng');if(!h)return;h.classList.add('dbh2');var T=dbSo(dbPham(),'*');
 dbChu(dbNut(h,'dbln'),dbSan('coc')&&dbSan('kc')?(dbCaShop()?'Cả Shop đã làm ':'Đã làm ')+sv(T.lam)+'/'+sv(T.giao)+' ›':'Tiến độ ›')}
/* Quản lý: hai thẻ sẵn có “Đội ngũ Shop” và “Cần chú ý ở Shop” tính đủ ba loại */
function dbDoiNgu(m){if(ME.vai_tro!=='QUAN_LY'||!DB.coc||!DB.kc)return;var dn=null,cy=null;m.querySelectorAll('.two>.card').forEach(function(c){var h=c.querySelector('h2'),s=h?h.textContent:'';if(s.indexOf('Đội ngũ')===0)dn=c;else if(s.indexOf('Cần chú ý')===0)cy=c});if(!dn&&!cy)return;
 var L=dbMuc().filter(function(x){return x.shop===ME.id_shop}),A=dbTheoNguoi(L).filter(function(r){return r.ma.indexOf('SHOP:')!==0});
 var TRE={},tl={data:0,coc:0,kc:0},nT=0;L.forEach(function(x){if(x.tre>0){nT++;tl[x.loai]++;TRE[x.ng]=(TRE[x.ng]||0)+1}});
 if(dn){var N=VXNS({shop:ME.id_shop}),ng=function(r){return N.du?'Hôm nay '+N.o(0,null,r.ma,'ksn nsi')+' · hôm qua '+N.o(1,null,r.ma,'ksn nsi'):''},sig=A.map(function(r){return r.ma+':'+r.chua+'/'+r.tong+':'+(TRE[r.ma]||0)+ng(r)}).join();if(dn.dataset.dbsig!==sig){dn.dataset.dbsig=sig;dn.innerHTML='<h2>Đội ngũ Shop <span class="pill">đã làm / được giao</span></h2>'+(A.length?A.map(function(r){return '<div class="mem">'+(window.avaHtml?avaHtml(r.ma,nm(r.ma)):'<div class="ava">'+esc(ini(nm(r.ma)))+'</div>')+'<div><b>'+esc(nm(r.ma))+'</b>'+(TRE[r.ma]?' <small style="color:var(--warn);font-weight:600">'+lsO(TRE[r.ma],'tre',ME.id_shop,r.ma,null,'nsi')+' quá hạn</small>':'')+(ng(r)?'<small class="nsm">'+ng(r)+'</small>':'')+'<div class="bar"><i style="width:'+Math.round((r.tong-r.chua)/Math.max(1,r.tong)*100)+'%"></i></div></div><b>'+lsO(r.tong-r.chua,'lam',ME.id_shop,r.ma,null,'nsi')+'/'+lsO(r.tong,'tat',ME.id_shop,r.ma,null,'nsi')+'</b></div>'}).join(''):'<div class="meta">Chưa có việc nào.</div>')}}
 if(!cy)return;var lam={};L.forEach(function(x){if(x.hn&&x.ng)lam[x.ng]=1});D.tt.forEach(function(x){if(x.d&&dbHomNay(x.d))lam[x.ma_tk]=1});
 [[DB.ghi,'thoi_gian'],[DB.tap,'luc'],[DB.hd,'luc']].forEach(function(n){(n[0]||[]).forEach(function(g){if(dbHomNay(g[n[1]]))lam[g.ma_tk]=1})});
 /* 28/12: mỗi nhân viên một dòng, ghi điều cần nhắc nhất (nhan-xet.js); chưa có gì để nhắc thì vẫn báo người hôm nay chưa liên hệ ai. Dòng cuối là người đáng khen */
 var NX=window.VXNX&&VXNX.san()?VXNX.shop(ME.id_shop):{nhac:[]},co={};NX.nhac.forEach(function(x){co[x[0]]=1});
 var nghi=A.filter(function(r){return r.mo>0&&!lam[r.ma]&&!co[r.ma]}),sg=[nT,tl.data,tl.coc,tl.kc,TRE['']||0].join()+'|'+nghi.map(function(r){return r.ma+':'+r.mo}).join()+'|'+NX.nhac.map(function(x){return x[0]+x[2].q}).join()+(NX.khen?NX.khen.t:'');if(cy.dataset.dbsig===sg&&cy.querySelector('.alert[data-db]'))return;cy.dataset.dbsig=sg;
 cy.querySelectorAll('.alert,details').forEach(function(x){x.remove()});
 var gap=nT?'<div class="alert a-bad" data-db><i>'+ic('warn')+'</i><div><b>'+lsO(nT,'tre',ME.id_shop,null,null,'nsi')+' khách quá hạn gọi</b><small>'+[tl.data?'Data TCQG '+tl.data:'',tl.coc?'Cọc '+tl.coc:'',tl.kc?'Khách cũ '+tl.kc:'',TRE['']?'chưa chia '+TRE['']:''].filter(Boolean).join(' · ')+'</small></div></div>':'';
 function dong(ma,ten,nd,v,lop){return '<div class="alert '+lop+'" data-db>'+(window.avaHtml?avaHtml(ma,ten):'')+'<div>'+(v?'<button type="button" class="nxt" data-nxv="'+esc(v)+'">'+esc(ten)+'</button>':'<b>'+esc(ten)+'</b>')+'<small>'+esc(nd)+'</small></div></div>'}
 var R=NX.nhac.map(function(x){return dong(x[0],x[1],x[2].q.charAt(0).toUpperCase()+x[2].q.slice(1),x[2].k+'|'+x[0],'a-warn')}).concat(nghi.map(function(r){return dong(r.ma,nm(r.ma),'Chưa liên hệ khách nào hôm nay, đang giữ '+sv(r.mo)+' khách','','a-warn')}));
 cy.insertAdjacentHTML('beforeend',gap+R.slice(0,5).join('')+(R.length>5?'<details class="nxd"><summary>Thêm '+(R.length-5)+' người</summary>'+R.slice(5).join('')+'</details>':'')+(NX.khen?dong(NX.khen.tk,nm(NX.khen.tk),NX.khen.q,NX.khen.ev?NX.khen.k+'|'+NX.khen.tk:'','a-ok'):'')+(!gap&&!R.length&&!NX.khen?'<div class="alert" data-db><i>'+ic('ok')+'</i><div><b>Chưa có gì cần chú ý</b></div></div>':''))}
/* Bảng đủ ba loại: mở từ dòng chữ trên, không chiếm chỗ ở màn chính */
function dbVeSheet(){var d=document.querySelector('.modal[data-dbsheet]');if(!d||!ME||!D)return;var c=d.firstChild,s=dbShopLoc(),ca=dbCaShop();
 var td=ME.vai_tro==='ASM'?'Tiến độ xử lý '+(s?'· '+shopName(s):'toàn khu vực'):ca?'Tiến độ xử lý cả Shop':'Tiến độ xử lý của tôi';
 var html='<div class="dbh">'+VXBD.lui('data-dbx')+'<b>'+esc(td)+'</b></div>'+(ME.vai_tro==='QUAN_LY'?'<div class="chips dbq">'+[['toi','Của tôi'],['shop','Cả Shop']].map(function(x){return '<button type="button" class="chip '+((ca?'shop':'toi')===x[0]?'on':'')+'" data-dbq="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>':'')+'<div class="dbt">'+dbBang()+'</div>';
 if(c._sig!==html){c._sig=html;c.innerHTML=html}}
function dbMoBang(){var d=document.createElement('div');d.className='modal';d.dataset.dbsheet=1;d.innerHTML='<div class="card dbds" role="dialog" aria-label="Tiến độ xử lý"></div>';d.onclick=function(e){if(e.target===d||e.target.closest('[data-dbx]')){d.remove();dbCapNhat()}};document.body.appendChild(d);dbVeSheet()}
function dbVe(){if(!ME||!D||MAU)return;dbVeSheet();var m=document.getElementById('main');if(!m)return;
 if(ME.vai_tro==='ASM')return;
 if(S.page!=='today')return;dbLienKet(m);dbDoiNgu(m);dbChao(m);dbGom(m);if(window.VXNX)VXNX.ve(m)}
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
function dbGomTrang(m){var t=m.querySelector('.greet');if(!t||!DB.coc||!DB.kc)return;var L=dbCua(dbMuc()).filter(function(x){return x.tt!=='cho'}),ra=[['kc','Khách cũ'],['coc','Data Cọc']].map(function(x){var a=dbSo(L,x[0]);return a.giao?'<button type="button" class="dbr" data-dbg="'+x[0]+':'+(x[0]==='kc'?'all':'need')+'"><span><b>'+x[1]+': '+sv(a.giao)+' khách được giao</b><small>Chưa làm '+sv(a.chua)+' · Đã làm '+sv(a.lam)+' (đã xong '+sv(a.xong)+')</small></span><i aria-hidden="true">›</i></button>':''}).join(''),c=m.querySelector('[data-dbgom]');
 if(!ra){if(c)c.remove();return}if(!c){c=document.createElement('div');c.className='card dbgom';c.dataset.dbgom=1;t.parentNode.insertBefore(c,t.nextSibling)}if(c._sig!==ra){c._sig=ra;c.innerHTML=ra}}
function dbGomMo(v){var p=v.split(':'),l=p[0],t=p[1];if(l==='kc'&&t!=='back'){moKc('kc_cham',{f:t==='done'?'xong':t==='all'?'all':'can'});return}if(l==='coc'&&t==='need'){S.page='coc_my';S.sel=null;S.open=false;window.scrollTo(0,0);render();return}
 dbMo(l+':'+(t==='back'?'hen':'xong'),dbGomSo()[t][l],(l==='kc'?'Khách cũ':'Data Cọc')+' · '+(t==='back'?'Hẹn lại, chưa tới ngày':'Đã xong'))}
/* Dòng chào và vòng tròn trên Hôm nay: tính cả ba loại việc */
function dbChao(m){var p=m.querySelector('.hero2 .greet p'),ring=m.querySelector('.ring2');if(!p||!DB.coc||!DB.kc)return;var N=VXNS(),L=dbCua(dbMuc()),hn=dbDem(L,'*','hn'),xh=L.filter(function(x){return x.xongHn}).length,tot=L.filter(function(x){return x.tot}).length;
 var now=new Date(),txt='Việc của bạn · '+esc(now.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'}))+' · xử lý hôm nay <b>'+N.o(0,null,ME.ma_tk,'ksn nsi')+'</b>, hôm qua <b>'+N.o(1,null,ME.ma_tk,'ksn nsi')+'</b> · xong hôm nay <b>'+xh+'</b> · hẹn/tiêm đến nay <b>'+lsO(tot,'tot',null,ME.ma_tk,null,'nsi')+'</b>';
 if(p._dbsig!==txt){p._dbsig=txt;p.innerHTML=txt}
 if(!ring)return;var rong={};L.forEach(function(x){rong[x.loai+x.id]=x.hn});
 var con=0,A=agData();D.turns.filter(mine_).forEach(function(t){var k=catOf(t);if((k==='need'||k==='back')&&!rong['data'+t.ma_luot])con++});
 A.exp.concat(A.care).forEach(function(x){if(!rong['coc'+x.c.ma_coc])con++});kcCan().forEach(function(k){if(!rong['kc'+k.ma])con++});
 var tong=hn+con,pc=tong?Math.round(hn/tong*100):0,sig=hn+'/'+tong;if(ring.dataset.dbsig===sig)return;ring.dataset.dbsig=sig;
 var cc=2*Math.PI*30,rf=ring.querySelector('.rf');if(rf){rf.dataset.off=cc*(1-(tong?hn/tong:0));rf.style.strokeDashoffset=rf.dataset.off}
 var b=ring.querySelector('div b'),sm=ring.querySelector('div small');if(b)b.textContent=pc+'%';if(sm)sm.textContent=hn+'/'+tong;ring.title='Đã ghi nhận '+hn+' trên '+tong+' việc hôm nay'}

/* ---------- danh sách khi bấm vào số ---------- */
function dbMo(ma,LL,ten){var p=ma.split(':'),loai=p[0],tt=p[1],asm=ME.vai_tro==='ASM';if(asm&&!LL){lsDs([tt,dbShopLoc()||'*','*',loai].join('|'));return}var L=LL||dbPham().filter(function(x){return (loai==='*'||x.loai===loai)&&x.tt!=='cho'&&(tt==='het'?x.tt==='het':dbBuoc(x)===tt)});
 var tenTt=tt==='het'?'Hết hạn chưa chốt':DB_TT.filter(function(t){return t[0]===tt})[0][1],tenL=loai==='*'?'Tất cả':DB_LOAI.filter(function(l){return l[0]===loai})[0][1];
 var tenLoai={data:'Data TCQG',coc:'Cọc',kc:'Khách cũ'};
 L.sort(function(a,b){return dbHang(dbBuoc(a),a.lan)-dbHang(dbBuoc(b),b.lan)||(b.lc||0)-(a.lc||0)||String(a.ten).localeCompare(String(b.ten),'vi')});
 var d=document.createElement('div');d.className='modal';var c=document.createElement('div');c.className='card dbds';
 c.innerHTML='<div class="dbh">'+VXBD.lui('data-dbx')+'<b>'+esc(ten||tenL+' · '+tenTt)+' ('+L.length+')</b></div>'+(L.length?L.slice(0,100).map(function(x,i){
   var khoa=asm||x.ng!==ME.ma_tk,phu=[loai==='*'?tenLoai[x.loai]:'',x.phu,x.them,(asm||khoa)&&x.ng?nm(x.ng):''].filter(Boolean).join(' · ');
   return '<button type="button" class="dbr" data-dbi="'+i+'"'+(khoa?' title="Xem lịch sử chăm"':'')+'><span><b>'+esc(x.ten)+'</b><small>'+esc(phu)+'</small></span><i aria-hidden="true">›</i></button>'}).join('')+(L.length>100?'<p class="meta">Còn '+(L.length-100)+' việc nữa, xem ở màn tương ứng.</p>':''):'<p class="meta">Không còn việc nào ở mục này.</p>');
 d.appendChild(c);document.body.appendChild(d);
 d.onclick=function(e){if(e.target===d||e.target.closest('[data-dbx]')){d.remove();return}var r=e.target.closest('[data-dbi]');if(!r)return;var x=L[+r.dataset.dbi];if(asm||x.ng!==ME.ma_tk){lsMo(x.loai,x.id);return}d.remove();dbDi(x)}}
function dbDi(x){document.querySelectorAll('.modal').forEach(function(m){m.remove()});
 if(x.loai==='data'){S.page='today';S.tab=catOf(x.t);S.sel=x.id;S.open=innerWidth<960;render();return}
 if(x.loai==='coc'){S.cocGo=x.id;S.page='coc_my';S.sel=null;S.open=false;window.scrollTo(0,0);render();return}
 window.KCMA=x.id;moKc('kc_cham')}
document.addEventListener('click',function(e){var g=e.target&&e.target.closest&&e.target.closest('[data-dbg]');if(g&&ME&&D){e.preventDefault();dbGomMo(g.dataset.dbg);return}var o=e.target&&e.target.closest&&e.target.closest('[data-dbsh]');if(o&&ME&&D){e.preventDefault();dbTai();dbMoBang();return}
 var b=e.target&&e.target.closest&&e.target.closest('[data-db]');if(b&&b.dataset.db&&ME&&D){e.preventDefault();dbMo(b.dataset.db);return}
 var f=e.target&&e.target.closest&&e.target.closest('[data-dbh]');if(f){S.dbh=f.dataset.dbh;render();return}var c=e.target&&e.target.closest&&e.target.closest('[data-dbq]');if(c){S.dbq=c.dataset.dbq;dbVe()}});

/* ---------- Lịch sử, KPI, Đội ngũ: cùng gom đủ ba loại ---------- */
function dbViec(){var it=[],TEN={},C={},T={};(DB.qd||[]).forEach(function(r){TEN[r.ma]=r.ten});(DB.coc||[]).forEach(function(c){C[c.ma_coc]=c});D.turns.forEach(function(t){T[t.ma_luot]=t});
 var dt=function(loai,d,ma,a,who,x){var t=T[ma]||{},c=D.cus[t.ma_khach]||{};it.push({loai:loai,id:ma,d:d,ten:c.ho_ten||'',ma:ma,a:a,who:who,x:x})};
 D.events.forEach(function(e){dt('data',e.d,e.ma_luot,({GIAO:'Giao lượt',BAT_DAU_XU_LY:'Bắt đầu chăm',HOAN_THANH:'Đã xong',THU_HOI:'Thu hồi',CHUYEN_SHOP_SANG_EMPLOYEE:'Chia cho nhân viên',CHUYEN_EMPLOYEE_SANG_SHOP:'Lấy lại về Shop'})[e.loai]||e.loai,e.nguoi_thuc_hien,e.ly_do)});
 D.tt.forEach(function(x){dt('data',x.d,x.ma_luot,[(cat(x.loai_tuong_tac)||{}).ten||'Liên hệ',(cat(x.ket_qua_lien_lac)||{}).ten].filter(Boolean).join(' · '),x.ma_tk,x.ghi_chu)});
 (DB.ghi||[]).forEach(function(g){var c=C[g.ma_coc];if(!c)return;it.push({loai:'coc',id:g.ma_coc,d:new Date(g.thoi_gian),ten:c.ten_kh,ma:g.ma_coc,a:(g.huy_luc?'Đã hủy lần ghi: ':'Lần '+g.vong+': ')+(TEN[g.ma_kq]||g.ma_kq),who:g.ma_tk,x:g.ngay_hen&&!g.huy_luc?'Hẹn '+dbDm(g.ngay_hen):''})});
 (DB.tap||[]).forEach(function(g){var c=C[g.ma_coc];if(!c)return;it.push({loai:'coc',id:g.ma_coc,d:new Date(g.luc),ten:c.ten_kh,ma:g.ma_coc,a:DB_KENH[g.kenh]||g.kenh,who:g.ma_tk})});
 if(DB.hd)DB.hd.forEach(function(h){it.push({loai:'kc',id:h.ma_kc,d:new Date(h.luc),ten:h.ho_ten,ma:h.vaccine||'',a:h.kieu==='LH'?(DB_KENH[h.kenh]||h.kenh)+(h.gui==='DA_GUI'?' · đã gửi':h.gui==='KHONG_GUI'?' · không gửi được':''):(h.huy?'Đã hủy lần ghi: ':'Lần '+h.vong+': ')+(h.ten_kq||h.ma_kq),who:h.ma_tk,whoTen:h.nguoi})});
 else (DB.kc||[]).forEach(function(k){if(k.trang_thai==='XONG'&&k.xong_luc)it.push({loai:'kc',id:k.ma_kc,d:new Date(k.xong_luc),ten:k.ho_ten,ma:k.vaccine||'',a:'Đã xong: '+(DB_KCTEN[k.ma_kq]||'Hoàn tất'),who:k.ma_tk_cham,whoTen:k.nguoi_cham})});
 return it.sort(function(a,b){return (b.d||0)-(a.d||0)})}
var histGoc=window.histPage,kpiGoc=window.kpiPage,teamGoc=window.teamPage;
window.histPage=function(){if(MAU||!ME||ME.vai_tro==='ASM')return histGoc.apply(this,arguments);if(ME.vai_tro==='QUAN_LY'&&window.CV)return CV.trang();dbTai();var f=S.dbh||'',it=dbViec(),n={data:'Data TCQG',coc:'Data Cọc',kc:'Khách cũ'};
 if(f==='hn'||f==='hq'){var ng=nsNgay(f==='hn'?0:1);it=it.filter(function(x){return x.d&&agY(new Date(x.d))===ng})}else if(f)it=it.filter(function(x){return x.loai===f});
 var chip=[['','Tất cả'],['hn','Hôm nay'],['hq','Hôm qua'],['data','Data TCQG'],['coc','Data Cọc'],['kc','Khách cũ']].map(function(c){return '<button type="button" class="chip '+(f===c[0]?'on':'')+'" data-dbh="'+c[0]+'">'+c[1]+'</button>'}).join('');
 var ghi=!DB.xong?'Đang tải lịch sử cọc và khách cũ…':(!DB.hd?'Khách cũ: hiện mới thấy việc đã xong; từng lần chăm sẽ có sau khi máy chủ được cập nhật.':'');
 return mtop()+'<div class="greet"><h1>Lịch sử xử lý</h1><p>50 hoạt động gần nhất của cả Data TCQG, Data Cọc và Khách cũ.</p></div><div class="chips">'+chip+'</div>'+(ghi?'<div class="note">'+esc(ghi)+'</div>':'')+'<div class="card" style="padding:6px 8px"><table class="hst"><thead><tr><th>Thời gian</th><th>Khách</th><th>Hoạt động</th></tr></thead><tbody>'+(it.length?it.slice(0,50).map(function(x){return '<tr><td>'+dstr(x.d)+'</td><td><b>'+LSTEN(x.loai,x.id,x.ten,'gon')+'</b><small>'+esc(n[x.loai]+(x.ma?' · '+x.ma:''))+'</small></td><td>'+esc(x.a)+'<small>'+esc(x.whoTen||nm(x.who))+(x.x?' · '+esc(x.x):'')+'</small></td></tr>'}).join(''):'<tr><td colspan="3" class="empty">Chưa có hoạt động nào.</td></tr>')+'</tbody></table></div>'};
/* Bảng theo loại data, KPI và Tổng quan Shop dùng chung một cách ghi (anh Hải 23/12: "8/415" dễ hiểu là mới làm 8 khách):
   Được giao = Chưa làm + Đã làm; Đã làm = Đang chăm + Có hẹn + Đã xong. ns(loại) trả hai ô Hôm nay, Hôm qua. */
function dbPc(a,b){return b?Math.round(a/b*100)+'%':'–'}
function dbDaLam(r){return sv(r.giao)+' được giao'+(r.giao?'<br>đã làm '+sv(r.lam)+' ('+dbPc(r.lam,r.giao)+')':'')}
function dbSo(L,loai){var r={giao:0,chua:0,dang:0,hen:0,xong:0,tot:0,tre:0,het:0};L.forEach(function(x){if(x.tt==='cho'||loai!=='*'&&x.loai!==loai)return;r.giao++;r[dbBuoc(x)]++;if(x.tot)r.tot++;if(x.tre>0)r.tre++;if(x.tt==='het')r.het++});r.lam=r.giao-r.chua;return r}
function dbLoaiBang(L,san,cuoi,ns,ghi,shop,tk){return '<div class="card dbt"><table class="db7 dbk dbk6"><colgroup><col style="width:15%"><col span="2"><col style="width:11%"><col span="7"></colgroup><thead><tr class="bqg"><th colspan="4"></th><th colspan="3"><span>Trong số đã làm</span></th><th colspan="4"></th></tr><tr><th>Theo loại data</th><th>Được giao</th><th>Chưa làm</th><th class="bql">Đã làm</th><th>Đang chăm</th><th>Có hẹn</th><th>Đã xong</th><th class="bqx">Hẹn / tiêm</th><th>Quá hạn</th><th class="nsc">Hôm nay</th><th class="nsc">Hôm qua</th></tr></thead><tbody>'+DB_LOAI.concat([['*',cuoi]]).map(function(l){var r=dbSo(L,l[0]),s=l[0]==='*'?san:dbSan(l[0]),O=function(n,c){return lsO(n,c,shop,tk,l[0],'nsi')},bqs=function(v,g){return g?' <i class="bqs">'+dbPc(v,g)+'</i>':''};return '<tr'+(l[0]==='*'?' class="sum"':'')+'><th>'+(l[0]==='*'?'':'<i class="cvd bl-'+l[0]+'"></i>')+l[1]+'</th>'+[['',O(r.giao,'tat')],['',O(r.chua,'chua')],['bql','<b>'+O(r.lam,'lam')+'</b>'+bqs(r.lam,r.giao)],['',O(r.dang,'dang')],['',O(r.hen,'hen')],['',O(r.xong,'xong')+bqs(r.xong,r.giao)],['bqx',O(r.tot,'tot')],['',O(r.tre,'tre'),r.tre]].map(function(v){return '<td class="'+v[0]+'"'+(v[0]==='bql'?' data-label="Đã làm"':'')+'><span'+(v[2]&&s?' class="bqt"':'')+'>'+(s?v[1]:'…')+'</span></td>'}).join('')+ns(l[0]==='*'?'':l[0])+'</tr>'}).join('')+'</tbody></table><p class="meta">'+ghi.join('<br>')+'</p></div>'}
/* ---------- Biểu đồ, đánh giá theo quy chuẩn chung (bieu-do.js), 27/12 ----------
   p = {L việc đang tính, shop, tk phạm vi đang xem (rỗng là tất cả), loai chỉ một loại data, ma: cách ghép chuỗi mở danh sách, khi khác lsDs}. Số lấy từ đúng các việc mà bảng trên cùng màn đang đếm. */
var BDTD=[['chua','Chưa làm','chua'],['dang','Đang chăm','dang'],['hen','Có hẹn','hen'],['xong','Đã xong','xong']];
function bdKhoa(x,v){return x==='ng'?v.ng||'SHOP:'+v.shop:x==='shop'?v.shop||'':x==='cd'?v.cd||'':v.loai}
function bdTen(x,k,p){if(x==='shop')return k?shopName(k):'Nhiều Shop cùng nhận';if(x==='loai')return DB_LOAI.filter(function(l){return l[0]===k})[0][1];if(x==='cd')return (p.cdTen||{})[k]||'Chưa có chủ đề';return k.indexOf('SHOP:')?nsTen(k):k==='SHOP:'?'Nhiều Shop cùng nhận':p.shop?'Chưa chia cho ai':'Chưa chia · '+shopName(k.slice(5))}
function bdMo(v){if(v.slice(0,3)==='ns:')nsMo(v.slice(3));else if(v.slice(0,3)==='nx:')VXNX.mo(v.slice(3));else lsDs(v)}
window.VXTD=function(id,p,phan){var N=VXNS({shop:p.shop||'',loai:p.loai||''}),nhieu=!p.shop&&!p.tk&&ME.vai_tro==='ASM',cdc=p.loai==='kc';
 function ma(cot,x,k,loai){var sh=p.shop||'*',tk=p.tk||'*',l=loai||p.loai||'*';if(p.ma)return p.ma(cot,x,k);if(x==='shop')sh=k;else if(x==='ng')tk=k;else if(x==='loai')l=k;return [cot,sh,tk,l].join('|')}
 /* 28/12 (anh Hải: nhiều dạng cho đa dạng): sóng theo ngày, tròn tiến độ, phễu từ giao tới hẹn tiêm, vòng tỷ lệ, ô màu ai làm ngày nào. Mặc định khác nhau theo màn, + Thêm mời các dạng còn lại */
 var aiX=nhieu?'shop':'ng',KHO=[{s:'xl',x:'ngay',d:'song'},{s:'td',x:p.tk?'loai':aiX,d:'tron'},{s:'ph',x:'',d:'pheu'}].concat(p.tk?[]:[{s:'nh',x:aiX,d:'nhiet'},{s:'lam',x:aiX,d:'vong'},{s:'td',x:aiX,d:'cot'}],p.loai?[]:[{s:'l',x:p.tk?'loai':aiX,d:'tron'}],p.tk?[]:[{s:'tre',x:aiX,d:'tron'}]);
 function bo(A){return A.map(function(i){return KHO[i]})}
 var cf={s:[['td','Tiến độ']].concat(p.loai?[]:[['l','Loại data']],[['xl','Khách xử lý mỗi ngày'],['ph',p.tot===false?'Từ giao tới đã xong':'Từ giao tới hẹn tiêm','pheu']],p.tk?[]:[['nh','Ai làm ngày nào','luoi']],[['lam','Tỷ lệ đã làm','le']],p.tot===false?[]:[['hen','Tỷ lệ hẹn / tiêm','le']],[['tre','Quá hạn gọi','mot']]),
  x:(nhieu?[['shop','Theo Shop']]:[]).concat(p.tk?[]:[['ng','Theo nhân viên']],p.loai?[]:[['loai','Theo loại data']],cdc?[['cd','Theo chủ đề']]:[],[['ngay',NS_SO+' ngày gần đây','thoi']]),
  hop:function(s,x){return s==='xl'?x==='ngay':s==='nh'?x==='shop'||x==='ng':x!=='ngay'&&!(s==='l'&&x==='loai')||s==='l'&&p.tk&&x==='loai'},mac:bo(p.tk||nhieu&&!p.loai?[0,1,2]:[1,0,4]),kho:KHO,mo:p.mo||bdMo,
  lay:function(k){var z;if(k.s==='xl'){z=nsNgayZ({shop:p.shop,tk:p.tk,loai:p.loai});return {S:z.S,R:z.R,n:z.n,ma:function(a,r){var v=z.ma(a,r);return v&&'ns:'+v}}}
   if(k.s==='ph'){var T=dbSo(p.L,'*');return {S:[['tat','Được giao','chua'],['lam','Đã làm','dang'],p.tot===false?['xong','Đã xong','xong']:['tot','Hẹn / tiêm','tot']],R:[{k:'',n:T.giao,v:[T.giao,T.lam,p.tot===false?T.xong:T.tot]}],n:T.giao,ma:function(a){return a?ma(a,'',''):''}}}
   if(k.s==='nh'){var NL=N||VXNS({shop:p.shop||'',loai:p.loai||''}),X={},sh=k.x==='shop',Sn=[],i;for(i=NS_SO-1;i>=0;i--)Sn.push([String(i),i?i===1?'Hôm qua':dbDm(nsNgay(i)+'T12:00:00'):'Hôm nay',dbDm(nsNgay(i)+'T12:00:00')]);p.L.forEach(function(v){var q=sh?v.shop:v.ng;if(q)X[q]=1});NL.co(sh?1:2).forEach(function(q){X[q]=1});
    var Rn=Object.keys(X).map(function(q){var v=Sn.map(function(d){return NL.so(+d[0],sh?q:p.shop||null,sh?null:q)});return {k:q,ten:sh?shopName(q):nsTen(q),n:v.reduce(function(a,b){return a+b},0),v:v}});VXBD.xep(k,Rn);return {S:Sn,R:Rn,n:Rn.reduce(function(a,r){return a+r.n},0),ma:function(a,r){return r?a?'ns:'+[a,sh?r.k:p.shop||'*',sh?p.tk||'*':r.k,p.loai||'',''].join('|'):ma('tat',k.x,r.k):''}}}
   var S=k.s==='td'?BDTD:k.s==='l'?DB_LOAI.map(function(l){return [l[0],l[1],l[0]]}):[k.s==='lam'?['lam','Đã làm','lam']:k.s==='hen'?['tot','Hẹn / tiêm','tot']:['tre','Quá hạn gọi','tre']],goc=k.s==='hen'?'lam':k.s==='tre'?'tre':'tat';
   return VXBD.gom(k,p.L,S,{khoa:function(v){return bdKhoa(k.x,v)},ten:function(q){return bdTen(k.x,q,p)},dem:goc==='lam'?function(v){return dbBuoc(v)!=='chua'}:goc==='tre'?function(v){return v.tre>0}:null,
    phan:function(v){var b=dbBuoc(v);return k.s==='td'?S.map(function(q){return q[0]}).indexOf(b):k.s==='l'?S.map(function(q){return q[0]}).indexOf(v.loai):k.s==='lam'?(b==='chua'?-1:0):k.s==='hen'?(v.tot?0:-1):0},
    ma:function(a,r){return k.s==='l'&&a?ma('tat',r?k.x:'',r&&r.k,a):ma(a||goc,r?k.x:'',r&&r.k)}})},
  dg:function(){var G=bdDg(p,N,nhieu,ma);if(G&&p.gon){var n=G.d[3];G.phu=n?n[0]+' '+n[1]+' · '+n[2]:'';G.d=[]}return G}};
 cf.dong=p.dong;return VXBD.the(id,cf,phan)};
/* Đánh giá: 4 số chính, rồi ai (Shop nào) làm tốt, chỗ nào cần xử lý trước kèm lý do. Xem riêng một người thì ghi việc nên làm, không so với ai */
function bdDg(p,N,nhieu,ma){var T=dbSo(p.L,'*'),c=VXBD.phan,G={},s=0,i,x=nhieu?'shop':'ng',tot=[],can=[],tre={};if(!T.giao)return null;N=N||VXNS({shop:p.shop||'',loai:p.loai||''});for(i=1;i<7;i++)s+=N.so(i,p.shop||null,p.tk||null);s/=6;
 p.L.forEach(function(v){var k=bdKhoa(x,v);(G[k]=G[k]||[]).push(v);if(v.tre>0)tre[k]=1});
 function mo(n,cot){return n?ma(cot,'',''):''}
 var d=[['Đã làm',c(T.lam,T.giao)+'%',sv(T.lam)+'/'+sv(T.giao)+' khách được giao',mo(T.lam,'lam')]];if(p.tot!==false)d.push(['Hẹn / tiêm',c(T.tot,T.lam)+'%',sv(T.tot)+'/'+sv(T.lam)+' khách đã làm',mo(T.tot,'tot')]);else d.push(['Đã xong',c(T.xong,T.giao)+'%',sv(T.xong)+'/'+sv(T.giao)+' khách được giao',mo(T.xong,'xong')]);
 d.push(['Quá hạn gọi',sv(T.tre)+' khách',T.tre?p.tk?c(T.tre,T.giao)+'% số khách được giao':'của '+Object.keys(tre).length+(nhieu?' Shop':' người'):'không có khách nào trễ',mo(T.tre,'tre')]);
 if(N.du!==false)d.push(['Nhịp làm',VXBD.soLe(s)+' khách/ngày',!s?'6 ngày trước chưa ghi khách nào':T.chua?'còn '+sv(T.chua)+' khách chưa làm, cần ít nhất '+sv(Math.ceil(T.chua/s))+' ngày':'không còn khách chưa làm',s?'ns:'+['w',p.shop||'*',p.tk||'*',p.loai||'',''].join('|'):'']);
 if(p.tk){[[T.tre,'khách quá hạn gọi, gọi trước','tre'],[T.het,'phiếu cọc hết hạn chưa chốt','het'],[T.chua,'khách chưa làm lần nào','chua']].forEach(function(a){if(a[0])can.push(['',sv(a[0])+' '+a[1],ma(a[2])])});if(N.du!==false&&!N.so(0,p.shop||null,p.tk)&&(T.chua||T.dang))can.push(['','Hôm nay chưa ghi kết quả khách nào','']);
  var Y=p.loai?[]:DB_LOAI.map(function(l){var r=dbSo(p.L,l[0]);return [l[0],l[1],r.giao?r.lam/r.giao:1,r]}).filter(function(a){return a[3].giao>9}).sort(function(a,b){return a[2]-b[2]});if(Y.length>1&&Y[Y.length-1][2]-Y[0][2]>=.2)can.push(['',Y[0][1]+' mới làm '+c(Y[0][3].lam,Y[0][3].giao)+'%, thấp nhất trong các loại data',ma('chua','loai',Y[0][0])]);return {ten:'Việc nên làm',d:d,can:can,tenCan:'Theo thứ tự ưu tiên',them:window.VXNX&&VXNX.nguoi(p.tk)}}
 Object.keys(G).forEach(function(k){var r=dbSo(G[k],'*'),t=bdTen(x,k,p),chung=x==='ng'&&!k.indexOf('SHOP:'),im=N.du!==false&&!chung&&!(nhieu?N.so(0,k)+N.so(1,k):N.so(0,p.shop||null,k)+N.so(1,p.shop||null,k)),L=[];
  if(!chung&&r.lam>4&&(p.tot===false?r.xong:r.tot)&&r.lam/r.giao>=T.lam/T.giao&&r.tre/r.giao<=T.tre/T.giao&&(p.tot===false||r.tot/r.lam>=T.tot/T.lam))tot.push([p.tot===false?r.xong:r.tot,[t,'đã làm '+c(r.lam,r.giao)+'%, '+sv(p.tot===false?r.xong:r.tot)+(p.tot===false?' đã xong':' hẹn / tiêm'),ma(p.tot===false?'xong':'tot',x,k)]]);
  if(r.tre)L.push(sv(r.tre)+' khách quá hạn gọi');if(chung&&r.chua)L.push(sv(r.chua)+' khách chưa có người nhận');else if(r.chua&&im)L.push('còn '+sv(r.chua)+' chưa làm, 2 ngày qua chưa ghi khách nào');else if(!r.tre&&p.tot!==false&&r.lam>9&&!r.tot)L.push('đã làm '+sv(r.lam)+' khách, chưa có hẹn nào');
  if(L.length)can.push([r.tre*3+(im||chung?r.chua:0)+1,[t,L.join(' · '),ma(r.tre?'tre':chung||im&&r.chua?'chua':'lam',x,k)]])});
 function lay(A,n){return A.sort(function(a,b){return b[0]-a[0]}).slice(0,n).map(function(a){return a[1]})}
 return {d:d,tot:lay(tot,3),can:lay(can,5),them:!p.loai&&window.VXNX?VXNX.vung(p.shop):null}}
/* Màn của app.js: Tổng quan (cả khu vực, một Shop), Tổng quan Shop, KPI */
function bdMan(id,shop,tk,phan){if(!window.VXBD||!dbSan('coc')||!dbSan('kc'))return '';var L=dbMuc().filter(function(x){return x.tt!=='cho'&&(!shop||x.shop===shop)&&(!tk||x.ng===tk)});return L.length?VXTD(id,{shop:shop,tk:tk,L:L,dong:ME.vai_tro==='ASM',gon:ME.vai_tro==='ASM'},phan):''}
window.VXTDMAN=bdMan;
window.kpiPage=function(){if(MAU||!ME||ME.vai_tro==='ASM')return kpiGoc.apply(this,arguments);dbTai();var L=dbCua(dbMuc()),T=dbSo(L,'*'),san=dbSan('coc')&&dbSan('kc'),o=function(v){return san?v:'…'},the=function(l,v){return '<div class="card st"><div class="l">'+l+'</div><div class="v">'+o(v)+'</div></div>'},tl=function(v,c){return lsO(v,c,null,ME.ma_tk)+(T.giao?' <i class="bqs">'+dbPc(v,T.giao)+'</i>':'')};
 /* Hải 14/12: người xem phải tự kiểm được phép tính */
 var ghi=!san?['Đang tải cọc và khách cũ…']:!T.giao?['Chưa có việc được giao.']:['<b>Được giao</b> = Chưa làm + Đã làm: '+sv(T.giao)+' = '+sv(T.chua)+' + '+sv(T.lam)+'.','<b>Đã làm</b> (đã chăm ít nhất một lần) = Đang chăm + Có hẹn + Đã xong: '+sv(T.lam)+' = '+sv(T.dang)+' + '+sv(T.hen)+' + '+sv(T.xong)+'.','<b>Phần trăm</b> tính trên Được giao: Đã làm '+sv(T.lam)+' ÷ '+sv(T.giao)+' = '+dbPc(T.lam,T.giao)+', Đã xong '+sv(T.xong)+' ÷ '+sv(T.giao)+' = '+dbPc(T.xong,T.giao)+'.','<b>Chốt hẹn</b> = Hẹn / tiêm ÷ Đã làm: '+sv(T.tot)+' ÷ '+sv(T.lam)+' = '+dbPc(T.tot,T.lam)+'.'];if(san&&T.het)ghi.push('Trong đó có '+sv(T.het)+' phiếu cọc đã hết hạn chưa chốt.');
 ghi.push('<b>Hôm nay, Hôm qua</b> = số khách bạn đã ghi kết quả trong ngày đó, một khách tính một lần. Bấm số bất kỳ để xem.');
 return mtop()+'<div class="greet"><h1>KPI</h1><p>Chỉ số tạm để xem, gồm Data TCQG, Data Cọc và Khách cũ. Công thức KPI chính thức chưa chốt nên chưa dùng để đánh giá.</p></div>'+bqNut('kpi')+'<div class="stats">'+the('Được giao',lsO(T.giao,'tat',null,ME.ma_tk))+the('Chưa làm',lsO(T.chua,'chua',null,ME.ma_tk))+the('Đã làm',tl(T.lam,'lam'))+the('Đã xong',tl(T.xong,'xong'))+'</div>'+dbLoaiBang(L,san,'Tổng',function(l){return nsTd(VXNS({loai:l}),null,ME.ma_tk,'')},ghi,null,ME.ma_tk)+bdMan('kpi','',ME.ma_tk)};
/* ---------- Tổng quan Shop (anh Hải 23/12: số của Shop nằm rời rạc, chưa có chỗ nhìn cả Shop và từng người) ----------
   Một chỗ: cả Shop theo loại data rồi từng nhân viên. Quản lý xem ở menu Tổng quan Shop, ASM xem khi chọn một Shop ở Tổng quan. */
/* việc đang giữ của từng người (cả ba loại data) để Quản lý cân số khi chia; hq = số khách hôm qua đã làm, null khi chưa tải xong */
window.VXGIU=function(shop){if(MAU||!ME||!D||!dbSan('coc')||!dbSan('kc'))return null;var o={},N=VXNS({shop:shop});dbTheoNguoi(dbMuc().filter(function(x){return x.shop===shop})).forEach(function(r){o[r.ma]={mo:r.mo,chua:r.chua}});
 Object.keys(D.acc).forEach(function(k){if(D.acc[k].id_shop===shop){o[k]=o[k]||{mo:0,chua:0};o[k].hq=N&&N.du?N.so(1,shop,k):null}});return o};
window.VXSHOP=function(shop){if(MAU||!ME||!D)return null;dbTai();
 var M=dbMuc().filter(function(x){return x.shop===shop}),L=M.filter(function(x){return x.tt!=='cho'}),san=dbSan('coc')&&dbSan('kc'),N=VXNS({shop:shop});
 var T=dbSo(L,'*'),A=dbTheoNguoi(M),co={},chung=null;A=A.filter(function(r){if(r.ma.indexOf('SHOP:')===0){chung=r;return false}co[r.ma]=1;return true});
 /* đủ mặt cả Shop: người chưa được giao, hoặc vừa hết khách nhưng có làm hôm nay, hôm qua */
 N.nguoi(shop).concat(Object.keys(D.acc).filter(function(k){var a=D.acc[k];return a.id_shop===shop&&a.trang_thai==='HOAT_DONG'&&(a.vai_tro==='NHAN_VIEN'||a.vai_tro==='QUAN_LY')})).forEach(function(k){if(!co[k]){co[k]=1;A.push({ma:k,tong:0,xong:0,tot:0,tre:0,lq:null,chua:0,dang:0,hen:0,l:{data:0,coc:0,kc:0}})}});
 function dong(ten,phu,x,tk,ns){var lam=x.tong-x.chua,O=function(n,c){return lsO(n,c,shop,ns===false?'SHOP:'+shop:tk,null,'nsi')},pt=function(v){return x.tong?' <i class="bqs">'+dbPc(v,x.tong)+'</i>':''},o=function(l,c,v){return '<td class="num '+c+'" data-label="'+l+'">'+(san?v:'…')+'</td>'};
  return '<tr><td class="rh"><b>'+esc(ten)+'</b><small>'+phu+'</small></td>'+(ns===false?[0,1].map(function(i){return '<td class="num nsc" data-label="'+(i?'Hôm qua':'Hôm nay')+'"><span class="meta">–</span></td>'}).join(''):nsTd(N,shop,tk))+o('Được giao','bqd',O(x.tong,'tat'))+o('Chưa làm','',O(x.chua,'chua'))+o('Đã làm','bqd','<b>'+O(lam,'lam')+'</b>'+pt(lam))+o('Đang chăm','bqt3',O(x.dang,'dang'))+o('Có hẹn','bqt3',O(x.hen,'hen'))+o('Đã xong','bqt3','<b>'+O(x.xong,'xong')+'</b>'+pt(x.xong))+o('Hẹn/tiêm','bqc',O(x.tot,'tot'))+o('Quá hạn','bqc',x.tre?'<span class="tag t-late">'+O(x.tre,'tre')+'</span>':'0')+'</tr>'}
 function chia(x){return DB_LOAI.filter(function(l){return x.l[l[0]]}).map(function(l){return l[1].replace('Data ','')+' '+sv(x.l[l[0]])}).join(', ')}
 var S0={tong:T.giao,chua:T.chua,dang:T.dang,hen:T.hen,xong:T.xong,tot:T.tot,tre:T.tre};
 var cho=M.length-L.length,ghi=['<b>Đã làm</b>: khách đã chăm ít nhất một lần. Còn chăm tiếp thì nằm ở Đang chăm hoặc Có hẹn, chốt rồi mới sang Đã xong.','<b>Hôm nay, Hôm qua</b>: số khách đã ghi kết quả trong ngày, tính cho người ghi. Bấm số bất kỳ để xem khách.','<b>Hẹn / tiêm</b>: khách đồng ý, hẹn qua tiêm hoặc đã tiêm (đếm riêng, không cộng vào các cột trên).'];if(T.het)ghi.push('Trong đó có '+sv(T.het)+' phiếu cọc đã hết hạn chưa chốt.');if(cho)ghi.push(sv(cho)+' khách cũ chưa có người nhận (chưa tính).');
 return {T:T,san:san,N:N,
  loai:dbLoaiBang(L,san,'Cả Shop',function(l){return nsTd(VXNS({loai:l,shop:shop}),shop,null,'')},ghi,shop),
  nguoi:'<div class="card bqn" style="padding:6px 8px"><table class="rt rtb" style="--c:4"><thead><tr class="bqg"><th colspan="6"></th><th colspan="3"><span>Trong số đã làm</span></th><th colspan="2"></th></tr><tr><th>Theo nhân viên</th><th class="num nsc">Hôm nay</th><th class="num nsc">Hôm qua</th><th class="num">Được giao</th><th class="num">Chưa làm</th><th class="num">Đã làm</th><th class="num">Đang chăm</th><th class="num">Có hẹn</th><th class="num">Đã xong</th><th class="num">Hẹn&nbsp;/ tiêm</th><th class="num">Quá hạn</th></tr></thead><tbody>'+A.map(function(x){var a=D.acc[x.ma]||{};return dong(nsTen(x.ma),[a.vai_tro==='QUAN_LY'?'Quản lý':'',chia(x),x.lq?'ghi '+ago(x.lq):x.tong?'chưa ghi lần nào':'chưa được giao'].filter(Boolean).join(' · '),x,x.ma)}).join('')+(chung?dong('Chưa chia cho ai','để chung của Shop · '+chia(chung),chung,null,false):'')+'</tbody><tfoot>'+dong('Cả Shop',A.length+' người',S0,null)+'</tfoot></table></div>'}};
function bqNut(p){return ME.vai_tro!=='QUAN_LY'?'':'<div class="chips">'+[['team','Cả Shop'],['kpi','Của tôi']].map(function(x){return '<button type="button" class="chip'+(p===x[0]?' on':'')+'" data-bq="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-bq]');if(!b||!ME||!D||S.page===b.dataset.bq)return;S.page=b.dataset.bq;render()});
window.teamPage=function(){if(MAU||!ME||ME.vai_tro!=='QUAN_LY')return teamGoc.apply(this,arguments);var B=VXSHOP(ME.id_shop),T=B.T,o=function(v){return B.san?v:'…'},the=function(l,v){return '<div class="card st"><div class="l">'+l+'</div><div class="v">'+v+'</div></div>'};
 return mtop()+'<div class="greet"><h1>Tổng quan Shop</h1><p>'+esc(shopName(ME.id_shop))+' · gồm Data TCQG, Data Cọc và Khách cũ đã giao.'+(B.san?'':' Đang tải cọc và khách cũ…')+'</p></div>'+bqNut('team')+'<div class="stats">'+the('Được giao',o(lsO(T.giao,'tat',ME.id_shop)))+the('Đã làm',o(lsO(T.lam,'lam',ME.id_shop)+(T.giao?' <i class="bqs">'+Math.round(T.lam/T.giao*100)+'%</i>':'')))+the('Xử lý hôm nay',B.N.o(0,ME.id_shop,null))+the('Xử lý hôm qua',B.N.o(1,ME.id_shop,null))+'</div>'+chiaKhoi()+B.loai+bdMan('shop',ME.id_shop)+B.nguoi};
(function(){var s=document.createElement('style');s.textContent='.nsc{background:var(--tint)}.ksn.nsi{min-height:0;min-width:0;padding:9px 2px;margin:-9px 0;font-weight:700;color:var(--ink)}.kp-hero .nsl{margin-top:2px}.mem small.nsm{display:block;color:var(--muted);font-weight:500}td.nsc:not(.num) .ksn,.nst td.nsc,.nst td.nsc .ksn{text-align:left}@media(min-width:960px){.ks td,.ks th{padding-left:7px;padding-right:7px}.ks th:first-child,.ks td:first-child{min-width:200px}}.nst tr.nstg td{font-weight:700;background:var(--tint)}.dbt table.db7 thead th:first-child{width:24%}.dbk6 thead th:first-child{width:18%!important;text-align:left}.dbt td span.bqt{color:var(--warn);font-weight:700}.bqs{font-style:normal;font-weight:500;font-size:12px;letter-spacing:0;color:var(--muted)}.bqn td.num b{font-weight:700}.dbk6 .bql b{color:var(--ink)}.dbt table.dbk6 .bqg th:first-child{width:auto!important}.bqg th{padding:4px 0 0!important;border:0!important;background:none}.bqg th span{display:block;margin:0 6px;padding-bottom:3px;border-bottom:2px solid var(--line);font-size:11px;font-weight:600;line-height:1.3;letter-spacing:0;text-transform:none;text-align:center;color:var(--muted)}@media(max-width:374px){.dbt .dbk6 td span{font-size:13px}}@media(min-width:600px) and (max-width:1199px){.dbk6 .bqs{display:block}}@media(min-width:600px) and (max-width:959px){.pct td,.pct th{padding-left:5px;padding-right:5px}}@media(max-width:959px){.rt.ks tr{--c:6;column-gap:6px}.rt.ks td[data-label]::before{font-size:11px;line-height:1.25}}@media(min-width:960px) and (max-width:1199px){.ks td,.ks th,.pct td,.pct th,.bcn2 th.num,.bcn2 td.num{padding-left:4px!important;padding-right:4px!important}.ks th:first-child,.ks td:first-child{min-width:150px!important}.pct .btn,.bcn2 .ra .btn{padding-left:9px;padding-right:9px;white-space:nowrap}.bqn .bqs{display:block}.bqn td.rh,.bqn th:first-child{min-width:130px}}@media(min-width:960px){.bqn th{white-space:normal;vertical-align:bottom}.bqn th.num,.bqn td.num{padding-left:6px;padding-right:6px}}.bqn tfoot td{font-weight:700;background:var(--tint)}.bqn{overflow-x:auto}@media(min-width:600px) and (max-width:959px){.dbk{display:table}}.stats .st .v .ksn{font:inherit;letter-spacing:inherit;color:inherit;min-height:0;padding:0}@media(max-width:599px){.bqn .rt tr{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1.08fr) minmax(0,1.1fr);gap:8px 5px}.bqn .rt td[data-label]::before{font-size:11px}.dbk,.dbk thead,.dbk tbody{display:block}.dbk tr{display:grid;grid-template-columns:minmax(56px,1.3fr) repeat(5,minmax(0,1fr));align-items:center;border-bottom:1px solid var(--line)}.dbk tr.sum{border-bottom:0}.dbk th,.dbk td{border-bottom:0!important}.dbk thead th:first-child{width:auto!important}.dbk th.nsc{display:none}.dbk td.nsc{grid-column:1/4;display:flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:0;margin-bottom:6px;font-size:12px;color:var(--muted)}.dbk td.nsc+td.nsc{grid-column:4/7}.dbk td.nsc::before{content:attr(data-label)}.dbk6 tr{grid-template-columns:repeat(6,minmax(0,1fr))}.dbt .dbk6 td span{font-size:14px}.dbk6 .bqg,.dbk6 .bqx,.dbk6 thead th:first-child,.dbk6 th.bql,.dbk6 td:not(.bql) .bqs{display:none}.dbk6 tbody th{grid-column:1/4;order:-2;white-space:nowrap;padding-bottom:0}.dbk6 td.bql{grid-column:4/7;order:-1;text-align:right;font-size:12px;color:var(--muted);padding-bottom:0}.dbk6 td.bql::before{content:attr(data-label) " "}}}@media(max-width:480px){.dbds .dbt table.db7 tr.trong th{padding-left:4px}}@media(max-width:959px){.nsmo .lm>.row2:first-child{flex-wrap:nowrap}.nsmo [data-lmx]{flex:none}.rt:not(.ks) td.nsc .ksn{position:relative;display:block;min-height:0;padding:0}.rt:not(.ks) td.nsc .ksn::after{content:"";position:absolute;inset:-22px -8px -6px}.rt td.nsc{background:none}.rt.ks{--c:5!important}.rt.nst tr.nstg{background:var(--tint)}.rt.nst tr.nstg td{background:none}.bqn .rt tfoot{display:block;margin-top:8px}.bqn .rt tfoot tr{background:var(--tint)}.bqn .rt tfoot td{background:none}.bqn .rt td.num{text-align:left;order:3}.bqn .rt td.nsc{order:1}.bqn .rt td.bqd{order:2}.bqn .rt td.bqc{order:4;grid-column:span 2;display:flex;align-items:center;gap:6px}.bqn .rt td.bqc::before{margin:0}.bqn .rt td[data-label]::before,.dbk6 td.nsc::before{white-space:nowrap}}@media(min-width:700px){.hngr.h3.kc5{grid-template-columns:repeat(5,minmax(0,1fr))}}.dbgom{padding:2px 14px}.dbgom .dbr{min-height:60px}.dbgom .dbr:first-child{border-top:0}.work .list .dbgom{margin:0 0 10px}.dbt{padding:8px 10px;overflow-x:auto}.dbt table{width:100%;border-collapse:collapse;table-layout:fixed}.dbt th,.dbt td{padding:6px 2px;text-align:center;border-bottom:1px solid var(--line);vertical-align:middle}.dbt th{text-transform:none;letter-spacing:0}.dbt thead th{font-size:11px;font-weight:700;color:var(--muted);line-height:1.25}.dbt tbody th{text-align:left;font-size:13px;line-height:1.3;color:var(--ink)}.dbt thead th:first-child{width:30%}.dbt th small{display:block;font-weight:500;font-size:11px;color:var(--muted)}.dbt tr.sum th,.dbt tr.sum td{border-bottom:0;font-weight:800}.dbt td span{color:var(--muted);font-size:15px}.dbt td button{min-width:36px;min-height:36px;border:1px solid var(--line);border-radius:10px;background:var(--tint);color:var(--teal-d);font:inherit;font-weight:800;font-size:15px;cursor:pointer;padding:0 6px}.dbt td button:active{transform:scale(.96)}.dbt p.meta{margin:8px 2px 2px;font-size:12px}.dbl{border:0;background:none;color:var(--teal-d);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:4px}.hng.dbh2{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.dbln{border:0;background:none;margin:-10px -4px;padding:10px 4px;color:var(--teal-d);font:inherit;font-size:13px;line-height:17px;font-weight:700;letter-spacing:0;text-transform:none;cursor:pointer}.kp-hero button.dbmeta{display:block;border:0;background:none;margin:-6px 0;padding:6px 0;font-family:inherit;line-height:inherit;text-align:left;color:var(--teal-d);font-weight:600;cursor:pointer}.dbds .dbt tr.sum th,.dbds .dbt tr.sum td{border-bottom:2px solid var(--line)}.dbds .dbt tr.trong th{padding-left:10px;font-weight:600}.dbds .dbt tr.trong:last-child th,.dbds .dbt tr.trong:last-child td{border-bottom:0}.dbq{margin:0 0 8px}.dbds{width:100%;max-width:520px;max-height:82vh;overflow:auto;border-radius:22px 22px 0 0;padding:14px}.dbh{display:flex;align-items:center;gap:12px;position:sticky;top:-14px;background:var(--card);padding:6px 0 10px;z-index:1}.dbr{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;border:0;border-top:1px solid var(--line);background:none;font:inherit;color:inherit;padding:10px 2px;cursor:pointer}.dbr:disabled{cursor:default;color:inherit;opacity:1}.dbr b{display:block}.dbr small{display:block;color:var(--muted);font-size:12px}.dbr i{font-style:normal;color:var(--muted);font-size:20px}';document.head.appendChild(s)})();
/* 27/12 đêm (anh Hải): bấm từ trong một màn sang màn khác thì màn mới có nút Quay lại màn cũ, cho cả ASM, Quản lý, Nhân viên. Đi bằng menu thì không cần, bắt đầu lại từ đầu */
var LUI=[],luiMan='',luiMenu=0,LUI_TEN={today:'Hôm nay',data:'Data được giao',team:'Tổng quan Shop',hist:'Lịch sử',kpi:'KPI',acc:'Của tôi',a_tq:'Tổng quan',a_kho:'Kho Data',a_pc:'Phân công Data',a_nap:'Nạp khách',a_bc:'Báo cáo',a_xoa:'Xoá data',a_tk:'Nhân sự',a_tl:'Thư viện',a_pd:'Phác đồ',a_nv:'Kiểm tra gọi, nhắn',a_cf:'Cấu hình',coc_my:'Xử lý cọc của tôi',coc_nhap:'Nhập cọc',coc_ds:'Kho cọc',coc_tq:'Tổng quan cọc',cds:'Cọc & doanh số',kc_cham:'Khách cũ',kc_nhap:'Phân công khách cũ',kc_tt:'Quản lý khách cũ'};
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest('[data-luiman]')){if(ME&&ME.vai_tro==='ASM'&&window.ASM&&ASM.lui&&ASM.lui(true))return;var x=LUI.pop();if(!x||!ME)return;luiMan=x.p;S.page=x.p;S.open=false;if(x.p==='today'){S.tab=x.tab;S.sel=x.sel}else S.sel=null;render();window.scrollTo(0,x.y);return}luiMenu=t.closest('#side,#tabs,[data-mp],[data-bq]')?1:0},true);
function luiVe(){if(!ME||!D){LUI=[];luiMan='';return}var p=S.page,i;if(p!==luiMan){i=LUI.map(function(x){return x.p}).lastIndexOf(p);if(!luiMan||luiMenu)LUI=[];else if(i>=0)LUI=LUI.slice(0,i);else if(!(/^coc_/.test(p)&&/^coc_/.test(luiMan))&&!(/^tn_/.test(p)&&/^tn_/.test(luiMan)))LUI.push({p:luiMan,tab:luiVe.tab,sel:luiVe.sel,y:luiVe.y||0});luiMan=p;luiMenu=0}
 luiVe.tab=S.tab;luiVe.sel=S.sel;var x=LUI[LUI.length-1],tr=ME.vai_tro==='ASM'&&window.ASM&&ASM.lui?ASM.lui():'',k=document.getElementById('kf'),m=k&&k.style.display!=='none'?k:document.getElementById('main'),cu=document.querySelector('[data-luih]');if(!m)return;
 if(!x&&!tr){if(cu){cu.remove();if(window.cocFit)cocFit()}return}var ten='Quay lại '+(tr||(x.p==='kc_nhap'&&ME.vai_tro!=='ASM'?'Nhập khách':LUI_TEN[x.p])||(/^tn_/.test(x.p)?'Trắc nghiệm':''));if(cu&&cu.parentNode===m&&cu.dataset.luih===ten&&m.firstElementChild===cu)return;if(cu)cu.remove();
 var d=document.createElement('div');d.className='luim';d.dataset.luih=ten;d.innerHTML=VXBD.lui('data-luiman',ten.trim());m.insertBefore(d,m.firstChild);if(window.cocFit)cocFit()}
addEventListener('scroll',function(){if(ME&&S.page===luiMan)luiVe.y=window.pageYOffset},{passive:true});
var R=window.render,vuaKc=false,vuaMan=false;
window.render=function(){var oMan=!!(ME&&/^(kc_|coc_|a_xoa)/.test(String(S.page)));if(vuaMan&&!oMan)dbXoa();vuaMan=oMan;var oKc=!!(ME&&kcOn());if(vuaKc&&!oKc)daDem=0;vuaKc=oKc;   /* vừa rời màn khách cũ thì đếm lại, kẻo Hôm nay còn số trước khi ghi */
 if(ME&&kcOn()){daDem=0;if(ME.vai_tro==='ASM'){var p=S.page;if(!document.querySelector('#kf>iframe[data-kcf]')&&!document.querySelector('#side [data-kc]')){S.page='a_tq';R.apply(this,arguments);S.page=p}frame();document.querySelectorAll('#side [data-p].on,#tabs [data-p].on').forEach(function(x){x.classList.remove('on')})}else{shell();if(window.mbarSet)mbarSet();frame()}}else R.apply(this,arguments);decorate();if(home()){todayRow();dbTai();dbVe()}else if(ME&&S.page==='data'&&!MAU){dbTai();dbGomTrang(document.getElementById('main'))}else if(ME&&ME.vai_tro==='ASM'&&(S.page==='a_bc'||S.page==='a_kho')){dbTai();dbVe()}luiVe();vaiBar()};
var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;if(!window.ME&&typeof ME==='undefined')return;if(ME){luiVe();if(!MAU&&D&&(!daDem||kcDem!==ME.ma_tk)){daDem=1;count()}decorate();if(home()){todayRow();dbTai();dbVe()}else if(ME&&S.page==='data'&&!MAU){dbTai();dbGomTrang(document.getElementById('main'))}else if(ME&&ME.vai_tro==='ASM'&&(S.page==='a_bc'||S.page==='a_kho')){dbTai();dbVe()}}})}).observe(document.body,{childList:true,subtree:true});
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
setInterval(function(){kcMoi(600000)},60000);
document.addEventListener('visibilitychange',function(){kcMoi(60000);if(!document.hidden&&ME&&D&&home())dbTai()});
setInterval(function(){if(!document.hidden&&ME&&D&&home())dbTai()},60000);
/* Dữ liệu về trước khi tải xong tệp thì lần vẽ đầu thiếu mục Khách cũ, ASM còn bị vẽ nhầm màn nhân viên: vẽ lại một lần. */
if(ME&&D)render();
})();
