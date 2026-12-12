/* Phần BỔ SUNG cho khối Trung tâm tiêm chủng: nhóm "Khách cũ". Không sửa mã app, chỉ thêm mục, dùng lại đúng lớp giao diện của app. */
(function(){
var MAU=!!window.__DEMO_MOCK; /* true: demo dữ liệu giả; false: bản demo đăng nhập thật, phải ghi rõ Khách cũ là số liệu mẫu */
var CNT={sau:0,mui:0,mua:0,cu:0,all:0};
/* Việc khách cũ của người đang đăng nhập: dùng cho chuông, dòng chào Hôm nay và số trên menu */
var KC=[],kcLuc=0,kcKy='',kcTk='',kcDem='';   /* kcTk: số đang giữ là của tài khoản nào. Đăng xuất không tải lại trang, máy dùng chung không được lẫn người trước */
function kcDs(){return ME&&kcTk===ME.ma_tk?KC:[]}
function kcCan(){return kcDs().filter(function(k){return !k.cho&&k.s>=40}).sort(function(a,b){return b.s-a.s})}   /* đúng mục "Cần làm" ở màn chăm sóc */
function soKc(){var n=MAU?CNT.all:kcCan().length;return n?'<span class="n">'+n+'</span>':''}
function kcOn(){return String(S.page).indexOf('kc_')===0}
function go(p){S.page=p;S.sel=null;S.open=false;window.scrollTo(0,0);render();document.querySelectorAll('.modal').forEach(function(m){m.remove()})}
function btn(p,icon,label,cls,extra){var b=document.createElement('button');b.type='button';b.className=cls+(S.page===p?' on':'');b.dataset.kc=p;b.innerHTML=ic(icon)+label+(extra||'');b.onclick=function(){go(p)};return b}
function decorate(){if(!ME)return;if(kcTk&&kcTk!==ME.ma_tk){KC=[];kcTk='';kcKy='';CNT={sau:0,mui:0,mua:0,cu:0,all:0}}var asm=ME.vai_tro==='ASM',ql=ME.vai_tro==='QUAN_LY',side=document.getElementById('side'),tabs=document.getElementById('tabs');
 if(side&&side.children.length&&!side.querySelector('[data-kc]')){var g=[].filter.call(side.querySelectorAll('.grp'),function(x){return x.textContent.trim()===(asm?'Dữ liệu':'Hiệu quả')})[0];if(g){var h=document.createElement('div');h.className='grp';h.textContent='Khách cũ';h.dataset.kcg=1;var a=[h,btn('kc_nhap','user','Nhập khách','nav'),btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc())];if(ql)a.push(btn('kc_tt','chart','Khách cũ trung tâm','nav'));if(asm)a.push(btn('kc_tt','chart','Quản lý khách cũ','nav'));a.forEach(function(n){side.insertBefore(n,g)})}}
 if(tabs&&tabs.children.length&&!tabs.querySelector('[data-kc]')){var t=btn('kc_cham','team','Khách cũ','tab',!MAU&&kcCan().length?'<i class="tdot" aria-hidden="true"></i>':'');t.style.position='relative';t.onclick=kcSheet;var more=tabs.querySelector('#tmore');more?tabs.insertBefore(t,more):tabs.appendChild(t);tabs.style.setProperty('--n',tabs.children.length)}
 document.querySelectorAll('[data-kc]').forEach(function(b){b.classList.toggle('on',b.dataset.kc===S.page||(b.classList.contains('tab')&&kcOn()))})}
function kcSheet(){var d=document.createElement('div');d.className='modal';var c=document.createElement('div');c.className='card';c.style.cssText='width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))';c.innerHTML='<h2 style="font-size:17px;margin:2px 4px 8px">Khách cũ</h2>';
 c.appendChild(btn('kc_nhap','user','Nhập khách','nav'));c.appendChild(btn('kc_cham','call','Chăm sóc khách cũ','nav',soKc()));if(ME.vai_tro==='ASM')c.appendChild(btn('kc_tt','chart','Quản lý khách cũ','nav'));if(ME.vai_tro==='QUAN_LY')c.appendChild(btn('kc_tt','chart','Khách cũ trung tâm','nav'));
 d.appendChild(c);document.body.appendChild(d);d.onclick=function(e){if(e.target===d)d.remove()}}
/* Hàng "Khách cũ" trên Hôm nay: nhân bản đúng ô của app rồi đổi chữ */
function home(){return ME&&S.page===(ME.vai_tro==='ASM'?'a_tq':'today')}
function todayRow(){var m=document.getElementById('main');if(!m||m.querySelector('[data-kcrow]'))return;var asm=ME.vai_tro==='ASM',w=m.querySelector('.hnw');
 if(asm){var tv=m.querySelector('section.tov');if(!tv)return;w=document.createElement('div');w.className='hnw';w.style.gridColumn='1/-1';tv.insertBefore(w,tv.firstChild)}else if(!w)return;
 var h=document.createElement('div');h.className='hng';h.dataset.kcrow=1;h.textContent='Khách cũ';var row=document.createElement('div');row.className='hngr';
 [['kc_cham','teal',CNT.sau,'Hỏi thăm sau tiêm','D+1, D+3, D+7','call'],['kc_cham','warn',CNT.mui,'Đến hạn mũi tiếp','Trong 7 ngày hoặc đã trễ','clock'],['kc_cham','teal',CNT.mua,'Đã mua chưa tiêm','Cần chốt lịch','list'],['kc_nhap','ok','＋','Nhập khách vừa tiêm','Nhập tay hoặc tải file','user']].forEach(function(x){var b=document.createElement('button');b.type='button';b.className='hnk '+x[1];b.innerHTML='<span class="hnki" aria-hidden="true">'+ic(x[5])+'</span><span class="hnkn">'+x[2]+'</span><span class="hnkl">'+x[3]+'</span><span class="hnks">'+x[4]+'</span>';b.onclick=function(){go(x[0])};row.appendChild(b)});
 var first=asm?null:w.querySelectorAll('.hng')[1];w.insertBefore(h,first||null);w.insertBefore(row,first||null);
 /* ASM: nút làm bài trắc nghiệm ngay trên Tổng quan */
 if(asm){var h2=document.createElement('div');h2.className='hng';h2.dataset.kcrow=2;h2.textContent='Học tập';var r2=document.createElement('div');r2.className='hngr';var b=document.createElement('button');b.type='button';b.className='hnk teal';b.innerHTML='<span class="hnki" aria-hidden="true">'+ic('book')+'</span><span class="hnkn">▶</span><span class="hnkl">Làm bài trắc nghiệm</span><span class="hnks">Câu đã duyệt, chấm ngay</span>';b.onclick=function(){go('tn_thu')};r2.appendChild(b);w.appendChild(h2);w.appendChild(r2)}}
function skin(f){var d=f.contentDocument;if(!d||d.getElementById('skin'))return;var cs=getComputedStyle(document.documentElement),v=['--teal','--teal-d','--navy','--orange','--ink','--muted','--soft','--line','--bg','--tint','--card','--brand'].map(function(n){var x=cs.getPropertyValue(n).trim();return x?n+':'+x+' !important':''}).filter(Boolean).join(';');
 [].forEach.call(document.querySelectorAll('link[rel=stylesheet],style'),function(n){if(/@font-face/.test(n.textContent||'')||/fonts/.test(n.href||''))d.head.appendChild(d.importNode(n,true))});
 var s=d.createElement('style');s.id='skin';s.textContent=':root{'+v+'}body{background:transparent!important;font-family:'+getComputedStyle(document.body).fontFamily+' !important}main{padding-left:0!important;padding-right:0!important}';d.head.appendChild(s)}
function frame(){var m=document.getElementById('main'),f=m.querySelector('iframe[data-kcf]'),h=S.page==='kc_nhap'?'#nhap':'#cham',src='kc.html';
 var note='';
 if(S.page==='kc_tt'){if(!MAU){soThat(m);return}if(ME.vai_tro!=='ASM'){m.innerHTML=note+trungTam();return}src='kc-asm.html';h=''}
 if(f&&f.getAttribute('src').indexOf(src+'?')!==0)f=null;
 if(!f){m.innerHTML=note+'<iframe class="cocf" data-kcf title="Khách cũ" src="'+src+'?embed=1'+h+'"></iframe>';f=m.querySelector('iframe[data-kcf]');f.onload=function(){skin(f);fit()}}else{try{if(f.contentWindow.location.hash!==h)f.contentWindow.location.hash=h}catch(e){}}fit()}
function fit(){var f=document.querySelector('iframe[data-kcf]');if(!f)return;var tb=document.getElementById('tabs'),r=tb&&!tb.hidden?tb.getBoundingClientRect():null,bot=r&&r.height&&r.top>innerHeight/2?innerHeight-r.top:0;f.style.height=Math.max(320,innerHeight-f.getBoundingClientRect().top-bot-8)+'px'}
addEventListener('resize',fit);
function trungTam(){var R=[['Nguyễn Demo An',7,3,2,1,1],['Trần Demo Bình',5,2,2,1,0],['Lê Demo Chi',8,3,3,1,2],['Phạm Demo Dung',3,1,1,1,0]];
 return '<div class="card"><h2 style="font-size:18px;margin:0 0 4px">Khách cũ của trung tâm</h2><div class="meta">Số liệu để Bác sĩ trưởng nhắc việc. Phạm vi xem do ASM cấp; không hiện SĐT khách người khác giữ.</div></div><div class="card" style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tr>'+['Nhân viên','Cần chăm','Sau tiêm','Đến hạn','Đã mua','Quá hạn'].map(function(x){return '<th style="text-align:left;padding:8px;font-size:12px;color:var(--soft)">'+x+'</th>'}).join('')+'</tr>'+R.map(function(a){return '<tr>'+a.map(function(x,i){return '<td style="padding:10px 8px;border-top:1px solid var(--line);white-space:nowrap">'+(i?x:'<b>'+x+'</b>')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}
/* Số liệu thật cho Bác sĩ trưởng / ASM: đếm từ u_kc_ds theo phạm vi máy chủ cho phép (không hiện SĐT, không hiện tên khách) */
function chu(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function soThat(m){var dau='<div class="card"><h2 style="font-size:18px;margin:0 0 4px">'+(ME.vai_tro==='ASM'?'Quản lý khách cũ':'Khách cũ của trung tâm')+'</h2><div class="meta">Số liệu thật theo người đang chăm sóc.</div></div>';
 if(!m.querySelector('[data-kctt]'))m.innerHTML=dau+'<div class="card" data-kctt>Đang tải…</div>';
 rpc('u_kc_ds',{p_gom_xong:true}).then(function(a){if(S.page!=='kc_tt')return;var o={},nay=Date.now();(a||[]).forEach(function(k){var cc=!k.ma_tk_cham&&!k.id_shop&&!k.nhan_them,g=cc?'chua-chia':k.ma_tk_cham,r=o[g]=o[g]||{ten:k.nguoi_cham||(cc?'Chưa chia':'Để chung, chờ nhận'),tong:0,mo:0,chua:0,hen:0,bs:0,xong:0,thieu:0};r.tong++;if(k.trang_thai==='XONG'){r.xong++;return}r.mo++;if(k.thieu)r.thieu++;if(!k.so_lan&&(!k.sau_xong||k.loai_file))r.chua++;if(k.hen_luc&&new Date(k.hen_luc).getTime()<nay)r.hen++;if(k.can_bs)r.bs++});
  var R=Object.keys(o).map(function(x){return o[x]}).sort(function(x,y){return y.mo-x.mo}),h=['Người chăm sóc','Tổng','Đang chăm','Chưa điền tên/SĐT','Chưa ghi lần nào','Quá giờ hẹn','Cần bác sĩ','Đã xong'];
  m.innerHTML=dau+(R.length?'<div class="card" data-kctt style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tr>'+h.map(function(x){return '<th style="text-align:left;padding:8px;font-size:12px;color:var(--soft)">'+x+'</th>'}).join('')+'</tr>'+R.map(function(r){return '<tr>'+[r.ten,r.tong,r.mo,r.thieu,r.chua,r.hen,r.bs,r.xong].map(function(x,i){return '<td style="padding:10px 8px;border-top:1px solid var(--line);white-space:nowrap">'+(i?x:'<b>'+chu(x)+'</b>')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>':'<div class="card" data-kctt>Chưa có khách cũ nào được nhập.</div>')},
 function(e){var c=m.querySelector('[data-kctt]');if(c)c.textContent=(e&&e.message)||'Không tải được số liệu.'})}
/* Đếm khách cũ lấy từ chính màn chăm sóc */
function count(){kcLuc=Date.now();var tk=kcDem=(ME&&ME.ma_tk)||'',f=document.createElement('iframe');f.src='kc.html?embed=1';f.style.display='none';f.onload=function(){var w=f.contentWindow;(w.KCLIVE?w.KCLIVE.ready:Promise.resolve()).then(function(){
 /* đổi tài khoản giữa chừng, hoặc không tải được: bỏ lượt này, giữ số cũ (và không đếm nhầm khách mẫu) */
 if(!MAU&&(!ME||ME.ma_tk!==tk||!w.KCLIVE||w.KCLIVE.loi)){f.remove();return}
 try{var td=agY(new Date()),d7=agY(new Date(Date.now()+7*864e5));CNT={sau:0,mui:0,mua:0,cu:0,all:0};w.K.filter(function(k){return !k.xong&&!k.cho}).forEach(function(k){var t=w.task(k),g=t.g==='cho'?'cu':t.g;CNT.all++;
 /* thẻ "Đến hạn mũi tiếp": chỉ khách cần làm, ngày hẹn trong 7 ngày tới hoặc đã trễ (khách nhập tay thì màn chăm sóc đã tự lọc mốc này) */
 if(g==='mui'&&(t.s<40||(k.lf&&!(k.ngayHen&&k.ngayHen<=d7))))return;CNT[g]++});CNT.all=+w.document.getElementById('cnt').textContent||CNT.all;KC=w.K.filter(function(k){return !k.xong}).map(function(k){return {ma:k.ma,ten:k.ten,cho:!!k.cho,tu:!!k.tuNhap,s:w.task(k).s,tre:!!k.ngayHen&&k.ngayHen<td}});kcTk=tk}catch(e){}f.remove();document.querySelectorAll('[data-kc],[data-kcg],[data-kcrow]').forEach(function(x){if(x.dataset.kcrow){x.nextSibling.remove()}x.remove()});decorate();if(home())todayRow();kcBao()},function(){f.remove()})};document.body.appendChild(f)}
/* Số việc khách cũ đổi thì cập nhật chuông và vẽ lại Hôm nay */
function kcBao(){var ky=KC.map(function(k){return k.ma+(k.cho?'c':'')+(k.s>=40?'!':'')}).sort().join();if(ky!==kcKy){kcKy=ky;if(window.agRe)agRe(true)}}
var R=window.render;
window.render=function(){if(ME&&kcOn()){daDem=0;if(ME.vai_tro==='ASM'){var p=S.page;if(!document.querySelector('#main iframe[data-kcf]')&&!document.querySelector('#side [data-kc]')){S.page='a_tq';R.apply(this,arguments);S.page=p}frame();document.querySelectorAll('#side [data-p].on,#tabs [data-p].on').forEach(function(x){x.classList.remove('on')})}else{shell();if(window.mbarSet)mbarSet();frame()}}else R.apply(this,arguments);decorate();if(home())todayRow();vaiBar()};
var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;if(!window.ME&&typeof ME==='undefined')return;if(ME){if(!MAU&&D&&(!daDem||kcDem!==ME.ma_tk)){daDem=1;count()}decorate();if(home())todayRow()}})}).observe(document.body,{childList:true,subtree:true});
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
document.addEventListener('visibilitychange',function(){kcMoi(60000)});
/* Dữ liệu về trước khi tải xong tệp thì lần vẽ đầu thiếu mục Khách cũ, ASM còn bị vẽ nhầm màn nhân viên: vẽ lại một lần. */
if(ME&&D)render();
})();
