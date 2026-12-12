/* Nối màn "Khách cũ" (kc.html) vào CSDL thật qua các hàm u_kc_* (pilot-supabase/025).
   Chỉ bật khi màn được nhúng trong app đã đăng nhập thật. Mở riêng kc.html hoặc ở bản demo dữ liệu giả thì giữ nguyên bản mẫu. */
(function(){
var P;try{P=window.parent!==window&&window.parent;if(!P||P.__DEMO_MOCK||!P.ME||typeof P.rpc!=='function')return}catch(e){return}
var ME=P.ME,KENH={'Zalo':'ZALO','SMS':'SMS','Sao chép':'SAO_CHEP'},TEN_KENH={GOI:'Gọi',ZALO:'Zalo',SMS:'SMS',SAO_CHEP:'Sao chép'};
var VN=function(t){return new Date(new Date(t).getTime()+7*36e5).toISOString()};
var hn=VN(Date.now()).slice(0,10);HOMNAY=hn;TD=new Date(+hn.slice(0,4),+hn.slice(5,7)-1,+hn.slice(8));
var shop=(ME.id_shop&&P.shopName&&P.shopName(ME.id_shop))||'Long Châu';
function sdtNv(){return ME.sdt||''}
DC=shop;
function goi(fn,body){return P.rpc(fn,body)}
function loi(e){toast((e&&e.message)||'Không kết nối được máy chủ. Thử lại.')}
function rid(){return P.rid()}
function sach(s){return String(s||'').replace(/[<>"&]/g,' ').trim()}

/* ---------- vaccine: tên tự do trong CSDL → dòng VX của màn ---------- */
var GOC=VX.slice(),MAU_VX=[[/6\s*(trong|in)\s*1|6in1|hexaxim|infanrix/i,0],[/cúm|vaxigrip|influvac/i,1],[/hpv|gardasil/i,2],[/lao|bcg/i,3],[/sốt xuất huyết|qdenga|sxh/i,4],[/não mô cầu|nmc|bexsero|menactra|nimenrix/i,5],[/não nhật bản|vnnb|imojev|jevax/i,6]];
function vxi(ten){ten=sach(ten);for(var i=0;i<VX.length;i++)if(VX[i][0]===ten)return i;
 var m=MAU_VX.filter(function(x){return x[0].test(ten)})[0],g=m?GOC[m[1]]:null;
 VX.push(g?[ten,g[1],g[2],g[3]]:[ten,1,0,'KHAC']);return VX.length-1}

/* ---------- dòng CSDL → khách trên màn ---------- */
function xung(x){var t=x.ho_ten.trim();if(/^(Bé|Chị|Anh) /.test(t))return t;
 var tuoi=x.ngay_sinh?(TD-new Date(x.ngay_sinh))/864e5/365.25:null,p=tuoi!==null&&tuoi<14?'Bé':x.gioi_tinh==='Nam'?'Anh':x.gioi_tinh==='Nữ'?'Chị':'';
 return p?p+' '+t:t}
var SO={},cu={};
function khach(x){var id=SO[x.ma_kc]||(SO[x.ma_kc]=nid++),o=cu[x.ma_kc]||{};
 return {id:id,ma:x.ma_kc,ten:xung(x),loai:x.loai,vx:vxi(x.vaccine),mui:x.mui,ngay:x.ngay,sdt:x.sdt||'',sinh:x.ngay_sinh||'',lcv:x.ma_lcv||'',tqg:x.ma_tcqg||'',ph:x.phu_huynh||'',gt:x.gioi_tinh||'',gc:x.ghi_chu||'',
  lan:x.so_lan,xong:x.trang_thai==='XONG'?1:0,sauXong:x.sau_xong?1:0,hen:x.hen_luc?VN(x.hen_luc).slice(0,16):null,bs:x.can_bs||null,ngayGhi:x.ghi_hom_nay?HOMNAY:null,
  his:o.his||[],sent:o.sent||[],nhan:o.nhan||false,goi:o.goi||false,loi:o.loi||false}}
function tim(ma){return K.filter(function(k){return k.ma===ma})[0]}
var daTai=false,loiTai='';
function taiDs(){return goi('u_kc_ds',{p_gom_xong:true}).then(function(a){K.forEach(function(k){cu[k.ma]=k});K=(a||[]).filter(function(x){return x.cua_toi}).map(khach);daTai=true;loiTai='';
 if(cur!==null&&!K.some(function(k){return k.id===cur}))cur=null;drawL();chk();var k=K.filter(function(k){return k.id===cur})[0];if(k)return nap(k)},function(e){loiTai=(e&&e.message)||'Không tải được danh sách.';drawL();loi(e)})}
function gio(t){var v=VN(t);return (v.slice(0,10)===HOMNAY?'hôm nay':v.slice(8,10)+'/'+v.slice(5,7))+' '+v.slice(11,16)}
function nap(k){return goi('u_kc_chi_tiet',{p_ma_kc:k.ma}).then(function(d){k=tim(k.ma);if(!k)return;
 var ghi=(d.ghi||[]).filter(function(g){return !g.huy_luc}),moc=ghi.length?new Date(ghi[0].thoi_gian).getTime():0,lh=d.lien_he||[],moi=lh.filter(function(l){return new Date(l.luc).getTime()>moc});
 function cuoi(f){var x=moi.filter(f)[0];return x?new Date(x.luc).getTime():false}
 k.goi=cuoi(function(l){return l.kenh==='GOI'});k.nhan=cuoi(function(l){return l.gui==='DA_GUI'});k.loi=cuoi(function(l){return l.gui==='KHONG_GUI'});
 k.sent=lh.filter(function(l){return l.gui==='DA_GUI'}).map(function(l){var t=new Date(l.luc).getTime();return {lan:ghi.filter(function(g){return new Date(g.thoi_gian).getTime()<t}).length+1,kenh:TEN_KENH[l.kenh],text:l.noi_dung||'',gio:gio(l.luc)}});
 k.his=ghi.map(function(g){var ct=[g.ngay_hen&&'hẹn '+gio(g.ngay_hen),g.ten_vaccine,g.ngay_tiem&&'tiêm '+dm(g.ngay_tiem),g.noi_tiem,g.ly_do,g.ghi_chu].filter(Boolean).join(' · ');
  return {lan:g.vong,kq:g.ten,gio:gio(g.thoi_gian),kenh:g.kenh==='GOI'?'Gọi':'Nhắn tin',tl:g.co_phan_hoi,ct:ct,luc:new Date(g.thoi_gian).getTime()}});
 if(cur===k.id)drawD()},loi)}

/* ---------- danh sách, chi tiết ---------- */
var drawL0=drawL;drawL=function(){drawL0();if(!K.length)$('#ls').innerHTML='<div class="cs-empty">'+(loiTai?esc(loiTai):daTai?'Chưa có khách nào của anh/chị. Sang mục Nhập khách để thêm.':'Đang tải danh sách…')+'</div>'};
var openK0=openK;openK=function(id,q){openK0(id,q);var k=K.filter(function(k){return k.id===id})[0];if(k)nap(k)};
var drawD0=drawD;drawD=function(){drawD0();var k=K.filter(function(k){return k.id===cur})[0];if(!k)return;var b;
 if((b=$('#bg')))b.onclick=function(){var a=document.createElement('a');a.href='tel:'+k.sdt;a.target='_top';document.body.appendChild(a);a.click();a.remove();
  goi('u_kc_lien_he',{p_ma_kc:k.ma,p_kenh:'GOI',p_gui:null,p_noi_dung:null,p_req:rid()}).then(function(){return nap(k)},loi)};
 if((b=$('#bc')))b.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(k.sdt).catch(function(){});toast('Đã chép SĐT.')}};

/* ---------- soạn và gửi tin ---------- */
var shopNgan=shop.replace(/^(TTTC|Trung tâm tiêm chủng( Long Châu)?)\s+/i,'');
function thay(s){var sd=sdtNv();return String(s).split('\n').filter(function(l){return l.indexOf('bản đồ minh họa')<0&&(sd||!/hotline.*09xx/i.test(l))}).join('\n')
 .replace(/NV Demo A/g,function(){return ME.ho_ten}).replace(/Trung tâm Demo \((?:địa chỉ )?minh họa\)|Demo 01/g,function(m){return m==='Demo 01'?shopNgan:shop})
 .replace(/(?:· |: )?(?:📞 )?09xx xxx xxx/g,function(m){return sd?m.replace('09xx xxx xxx',sd):''})}
kyTen=function(){return 'Em '+ME.ho_ten+(sdtNv()?' · 📞 '+sdtNv():'')};
var compose0=compose;compose=function(k,t,step,c,o){o.km=false;return thay(compose0(k,t,step,c,o))};
var cards0=cards;cards=function(k,t,step){var a=cards0(k,t,step);
 if(!a.length&&step!=='gy'){var w=who(k),vx=VX[k.vx][0].replace(/^Vaccine /,'');a=[{id:'chung',ti:'Tin hỏi thăm chung',sub:'Kho chưa có mẫu riêng cho vaccine này',text:w.chao+'\n\nEm nhắn hỏi thăm '+w.B+' sau khi tiêm vaccine '+vx+' tại Long Châu. Mình cần xem lại lịch tiêm thì cứ nhắn em nha.\n\nNV Demo A'}]}
 return a};
var drawS0=drawS;drawS=function(){drawS0();var km=document.querySelector('#msh [data-sw="km"]');if(km)km.parentNode.remove();var dc=document.querySelector('#msh [data-sw="dc"]');if(dc)dc.parentNode.querySelector('small').textContent=shop};
/* bấm Zalo/SMS: chép tin rồi mở đúng ứng dụng (chạy trước hộp hỏi "đã gửi chưa") */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-send]');if(!b||!SS)return;var w=b.dataset.send,tx=SS.text,tel=String(SS.k.sdt).replace(/\D/g,''),ua=navigator.userAgent;
 if(navigator.clipboard)navigator.clipboard.writeText(tx).catch(function(){});
 if(w==='Zalo'){var u='https://zalo.me/'+tel;if(/Android|iPhone|iPad|iPod/i.test(ua))window.top.location.href=u;else window.open(u,'_blank','noopener')}
 if(w==='SMS'){var a=document.createElement('a');a.href='sms:'+tel+(/iPhone|iPad|iPod/.test(ua)?'&':'?')+'body='+encodeURIComponent(tx);a.target='_top';document.body.appendChild(a);a.click();a.remove()}},true);
askSent=function(k,w,tx){var h=document.createElement('div');h.className='mm';h.style.zIndex=80;h.innerHTML='<div class="ms" style="height:auto"><div class="mh"><div><b>Tin đã tới tay khách chưa?</b><small>'+esc(k.ten)+' · '+esc(w)+'</small></div></div><div class="body" style="padding-bottom:16px"><div class="hint" style="margin-bottom:10px">Tin đã được chép sẵn. Chỉ chọn "Đã gửi" khi tin đã nằm trong khung chat hoặc hộp tin gửi đi.</div><div class="res"><button data-a="DA_GUI">✓ Đã gửi</button><button data-a="KHONG_GUI">Không gửi được</button><button data-a="">Chưa gửi, để sau</button></div></div></div>';
 document.body.appendChild(h);var req=rid();h.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=b.dataset.a;if(!a){h.remove();toast('Chưa tính là đã nhắn.');return}b.disabled=true;
  goi('u_kc_lien_he',{p_ma_kc:k.ma,p_kenh:KENH[w],p_gui:a,p_noi_dung:tx,p_req:req}).then(function(){h.remove();toast(a==='DA_GUI'?'Đã lưu: đã nhắn khách.':'Đã lưu: không gửi được.');nap(k)},function(e){b.disabled=false;loi(e)})}})};

/* ---------- ghi nhận, hoàn tác ---------- */
var dangGhi=false;
window.KCLIVE={
 nhom:function(k){return k.loai==='tiem'&&!k.sauXong&&ago(k.ngay)<=10?'sau':'khac'},
 ghi:function(k,o,F,dong){if(dangGhi)return;dangGhi=true;var b=document.querySelector('#rok'),w=document.querySelector('#kqw');if(b)b.disabled=true;
  goi('u_kc_ghi',{p_ma_kc:k.ma,p_ma_kq:o.m,p_ghi_chu:F.note||null,p_ngay_hen:o.hen&&F.hen?F.hen+':00+07:00':null,p_ten_vaccine:F.vac||null,p_ly_do:F.ly||null,p_noi_tiem:F.noi||null,p_ngay_tiem:F.ngay||null,p_req:rid()})
  .then(function(r){dangGhi=false;dong();toast('Đã lưu: '+o.t);var x=tim(k.ma);if(x){x.goi=x.nhan=x.loi=false}taiDs().then(function(){if(r.hoan_thanh&&innerWidth<960)back()})},
        function(e){dangGhi=false;if(b)b.disabled=false;if(w&&w.isConnected)w.textContent=(e&&e.message)||'Không lưu được.';else loi(e)})}};
undoKq=function(k){goi('u_kc_huy_ghi',{p_ma_kc:k.ma,p_req:rid()}).then(function(){toast('Đã hoàn tác lần vừa ghi.');taiDs()},loi)};

/* ---------- người chăm sóc (ASM, Quản lý chọn khi nhập) ---------- */
var chon=null;
if(ME.vai_tro!=='NHAN_VIEN'){var ds=Object.keys((P.D&&P.D.acc)||{}).map(function(x){return P.D.acc[x]}).filter(function(a){return a.vai_tro!=='ASM'&&a.trang_thai==='HOAT_DONG'&&(ME.vai_tro==='ASM'||a.id_shop===ME.id_shop||a.ma_tk===ME.ma_tk)}).sort(function(a,b){return String(a.ho_ten).localeCompare(b.ho_ten,'vi')});
 var l=document.createElement('label');l.className='f card';l.innerHTML='Người chăm sóc khách nhập vào *<select id="fcs">'+(ME.vai_tro==='ASM'?'<option value="">Chọn người chăm sóc</option>':'')+ds.map(function(a){return '<option value="'+esc(a.ma_tk)+'"'+(a.ma_tk===ME.ma_tk?' selected':'')+'>'+esc(a.ho_ten)+(a.id_shop&&P.shopName?' · '+esc(P.shopName(a.id_shop)):'')+'</option>'}).join('')+'</select>';
 $('#manual').parentNode.insertBefore(l,$('#manual'));chon=l.querySelector('select')}
function nguoi(){if(!chon)return null;if(!chon.value){toast('Chọn người chăm sóc trước.');chon.focus();return false}return chon.value}

/* ---------- nhập tay ---------- */
$('#fd').max=HOMNAY;$('#fb').max=HOMNAY;
var reqTay=null;
$('#sv').onclick=function(){var cs=nguoi();if(cs===false)return;var b=this;b.disabled=true;reqTay=reqTay||rid();
 var row={ho_ten:$('#fn').value.trim(),loai:mode,vaccine:GOC[+$('#fv').value][0],mui:+$('#fm').value,ngay:$('#fd').value,sdt:$('#fp').value.replace(/\s/g,''),ngay_sinh:$('#fb').value,ma_lcv:$('#flcv').value.trim(),ma_tcqg:$('#ftq').value.trim(),phu_huynh:$('#fph').value.trim(),gioi_tinh:$('#fgt').value,ghi_chu:$('#fgc').value.trim()};
 goi('u_kc_nhap',{p_rows:[row],p_nguon:'TAY',p_ma_tk_cham:cs,p_req:reqTay}).then(function(r){reqTay=null;
  if(r.tao){['fn','fp','fd','fb','flcv','ftq','fph','fgc'].forEach(function(i){$('#'+i).value=''});chk();toast('Đã lưu khách.');taiDs()}
  else{chk();toast(r.trung_khach?'Khách này đã có trên hệ thống, không lưu thêm.':(r.loi[0]&&r.loi[0].ly_do)||'Không lưu được.')}},function(e){reqTay=null;chk();loi(e)})};

/* ---------- nhập file Excel / CSV ---------- */
var COT={ho_ten:/^(tên|họ tên|họ và tên|khách|tên khách)/,ngay_sinh:/ngày sinh/,sdt:/sđt|số điện thoại|điện thoại/,ma_lcv:/lcv/,ma_tcqg:/tcqg/,vaccine:/vaccine|vắc|vac xin|vacxin/,ngay:/^ngày( tiêm| mua)?$|ngày tiêm|ngày mua/,mui:/^mũi/,loai:/^loại/,gioi_tinh:/giới/,phu_huynh:/phụ huynh/,ghi_chu:/ghi chú/};
function ngayChuan(v){if(v===''||v==null)return '';if(typeof v==='number')return new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5).toISOString().slice(0,10);
 var s=String(v).trim(),m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/),y=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),d;
 if(m)d=[m[3],m[2],m[1]];else if(y)d=[y[1],y[2],y[3]];else return null;
 var r=d[0]+'-'+('0'+d[1]).slice(-2)+'-'+('0'+d[2]).slice(-2),t=new Date(r+'T00:00:00Z');return !isNaN(t)&&t.toISOString().slice(0,10)===r?r:null}
function docDong(a){var head=-1,map={};for(var i=0;i<Math.min(a.length,10)&&head<0;i++){var m={};(a[i]||[]).forEach(function(c,j){var s=String(c||'').trim().toLowerCase().normalize('NFC');Object.keys(COT).some(function(k){if(m[k]===undefined&&COT[k].test(s)){m[k]=j;return true}return false})});if(m.ho_ten!==undefined&&m.sdt!==undefined){head=i;map=m}}
 if(head<0)throw new Error('Không thấy dòng tiêu đề có cột Tên và SĐT. Bấm "Tải file mẫu" để xem đúng cột.');
 return a.slice(head+1).filter(function(r){return r.some(function(c){return String(c||'').trim()!==''})}).map(function(r){var g=function(k){return map[k]===undefined?'':r[map[k]]},t=function(k){return String(g(k)==null?'':g(k)).trim()};
  var sdt=t('sdt').replace(/[^\d+]/g,'').replace(/^\+?84(?=\d{9}$)/,'0');if(/^[1-9]\d{8}$/.test(sdt))sdt='0'+sdt;
  var x={ho_ten:t('ho_ten'),sdt:sdt,vaccine:t('vaccine'),ngay:ngayChuan(g('ngay')),ngay_sinh:ngayChuan(g('ngay_sinh')),mui:parseInt(t('mui'),10)||1,loai:/mua/i.test(t('loai'))?'mua':'tiem',ma_lcv:t('ma_lcv'),ma_tcqg:t('ma_tcqg'),gioi_tinh:t('gioi_tinh'),phu_huynh:t('phu_huynh'),ghi_chu:t('ghi_chu')},w=[];
  if(x.ho_ten.length<2)w.push('Thiếu tên');if(!/^0\d{9}$/.test(x.sdt))w.push('SĐT chưa đúng 10 số');if(!x.vaccine)w.push('Thiếu vaccine');
  if(!x.ngay||x.ngay>HOMNAY||x.ngay<'2015-01-01')w.push('Ngày tiêm/mua trống hoặc sai (ngày/tháng/năm)');if(x.ngay_sinh===null)w.push('Ngày sinh sai định dạng');
  x.ngay=x.ngay||'';x.ngay_sinh=x.ngay_sinh||'';return {x:x,loi:w.join(', ')}})}
function xlsxLib(cb){if(window.XLSX)return cb();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=cb;s.onerror=function(){toast('Không tải được bộ đọc Excel. Kiểm tra mạng rồi thử lại.')};document.head.appendChild(s)}
var ROWS=[];
function veXem(){var ok=ROWS.filter(function(r){return !r.loi}),sai=ROWS.length-ok.length,xem=ROWS.filter(function(r){return r.loi}).concat(ok).slice(0,60);
 $('#pv').hidden=false;$('#pvb').innerHTML=xem.map(function(r){var x=r.x;return '<tr><td>'+esc(x.ho_ten)+'</td><td>'+esc(x.ma_lcv||'—')+'</td><td>'+esc(x.ma_tcqg||'—')+'</td><td>'+esc(x.vaccine)+'</td><td>'+dm(x.ngay)+'</td><td>'+(r.loi?'<span class="pill md">Cần xem</span><div class="hint">'+esc(r.loi)+'</div>':'<span class="pill ok">Sẵn sàng</span>')+'</td></tr>'}).join('');
 $('#pvs').textContent='Lưu '+ok.length+' khách sẵn sàng';$('#pvs').disabled=!ok.length;$('#pvh').textContent=ROWS.length+' dòng trong file · '+ok.length+' sẵn sàng · '+sai+' cần xem (không lưu)'+(ROWS.length>60?' · bảng chỉ hiện 60 dòng đầu, dòng lỗi xếp trước':'')}
var f=$('#file');f.querySelector('p').innerHTML='<b>Tải file Excel hoặc CSV.</b> Cột: Tên, Ngày sinh, SĐT, Mã LCV, Mã TCQG, Vaccine, Ngày, Mũi, Loại (đã tiêm / đã mua), Giới tính, Phụ huynh, Ghi chú. Ngày ghi theo ngày/tháng/năm. Xem trước rồi mới lưu.';
$('#pk').textContent='Chọn file';var inp=document.createElement('input');inp.type='file';inp.accept='.xlsx,.xls,.csv';inp.hidden=true;f.appendChild(inp);
var mau=document.createElement('button');mau.className='btn o';mau.style.marginTop='8px';mau.textContent='Tải file mẫu';$('#pk').insertAdjacentElement('afterend',mau);
mau.onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿Tên,Ngày sinh,SĐT,Mã LCV,Mã TCQG,Vaccine,Ngày,Mũi,Loại,Giới tính,Phụ huynh,Ghi chú\r\n'],{type:'text/csv'}));a.download='mau-khach-cu.csv';document.body.appendChild(a);a.click();a.remove()};
var h=document.createElement('p');h.className='hint';h.id='pvh';h.style.margin='10px 0 0';$('#pv').insertBefore(h,$('#pv').firstChild);
$('#pk').onclick=function(){inp.click()};
inp.onchange=function(){var file=inp.files[0];if(!file)return;ROWS=[];$('#pv').hidden=true;xlsxLib(function(){var r=new FileReader();r.onload=function(){try{var wb;
   if(/\.csv$/i.test(file.name))wb=XLSX.read(new TextDecoder('utf-8').decode(r.result).replace(/^﻿/,''),{type:'string',raw:true});else wb=XLSX.read(new Uint8Array(r.result),{type:'array'});
   ROWS=docDong(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''}));if(!ROWS.length)throw new Error('File không có dòng khách nào.');veXem()}catch(e){toast(e.message||'Không đọc được file.')}inp.value=''};r.readAsArrayBuffer(file)})};
$('#pvs').onclick=function(){var cs=nguoi();if(cs===false)return;var b=this,ok=ROWS.filter(function(r){return !r.loi});if(!ok.length)return;b.disabled=true;
 var tao=0,trung=0,hong=[],i=0;
 (function lo(){var phan=ok.slice(i,i+500);if(!phan.length){ROWS=ROWS.filter(function(r){return r.loi}).concat(hong);veXem();$('#pvh').textContent='Đã lưu '+tao+' khách · '+trung+' trùng đã có · '+ROWS.length+' dòng còn lại cần xem';toast('Đã lưu '+tao+' khách.');taiDs();return}
  goi('u_kc_nhap',{p_rows:phan.map(function(r){return r.x}),p_nguon:'TEP',p_ma_tk_cham:cs,p_req:rid()}).then(function(r){tao+=r.tao;trung+=r.trung_khach;r.loi.forEach(function(l){var d=phan[l.dong-1];if(d){d.loi=l.ly_do;hong.push(d)}});i+=500;lo()},
   function(e){ROWS=ok.slice(i).concat(hong,ROWS.filter(function(r){return r.loi}));veXem();loi(e)})})()};

/* bỏ các chữ "demo" còn sót trên màn khi chạy thật */
var task00=task0;task0=function(k){var t=task00(k);t.why=t.why.replace('(khoảng cách minh họa)','(dự kiến, kiểm tra lại phác đồ trước khi nhắc)');return t};
var cards1=cards;cards=function(k,t,step){return cards1(k,t,step).map(function(c){c.sub=String(c.sub||'').replace(' (demo tạm)','');return c})};
var fullView0=fullView;fullView=function(text,title){fullView0(text,title);var all=document.querySelectorAll('.mm .cp');var b=all[all.length-1];if(b)b.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(text).catch(function(){});toast('Đã chép tin.')}};
var qt=document.querySelectorAll('.cs-rule p')[1];if(qt)qt.textContent='Mẫu tin lấy theo nhóm vaccine từ kho Nhắc mũi, Khách cũ và CSKH sau tiêm. Đọc lại tin trước khi gửi.';
$('#fn').placeholder='Ví dụ: Bé Nguyễn Gia An';$('#fph').placeholder='Ví dụ: Chị Hạnh';$('#flcv').placeholder='Mã khách Long Châu';
K=[];cur=null;drawL();chk();
window.KCLIVE.ready=taiDs();
})();
