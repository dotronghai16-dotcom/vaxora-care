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
function xung(x){var t=x.ho_ten.trim();if(/^(Bé|Chị|Anh) /.test(t)||(x.them&&x.them['Tên là']==='Người mua'))return t;
 var tuoi=x.ngay_sinh?(TD-new Date(x.ngay_sinh))/864e5/365.25:null,p=tuoi!==null&&tuoi<14?'Bé':x.gioi_tinh==='Nam'?'Anh':x.gioi_tinh==='Nữ'?'Chị':'';
 return p?p+' '+t:t}
var SO={},cu={};
var TAT=[];
function khach(x){var id=SO[x.ma_kc]||(SO[x.ma_kc]=nid++),o=cu[x.ma_kc]||{};
 return {id:id,ma:x.ma_kc,cd:x.chu_de||'',tcd:x.ten_chu_de||'',ten:x.ho_ten?xung(x):'Khách chưa có tên',thieu:!!x.thieu,cho:!!x.nhan_duoc&&!x.cua_toi,tuNhap:x.ma_tk_nhap===ME.ma_tk,kenh:x.kenh||'',goc:x.shop_goc||'',coc:x.nguoi_coc||'',lf:x.loai_file||'',ngayHen:x.ngay_hen||'',them:x.them||{},loai:x.loai,vx:vxi(x.vaccine||'Chưa rõ vaccine'),mui:x.mui,ngay:x.ngay||'',sdt:x.sdt||'',sinh:x.ngay_sinh||'',lcv:x.ma_lcv||'',tqg:x.ma_tcqg||'',ph:x.phu_huynh||'',gt:x.gioi_tinh||'',gc:x.ghi_chu||'',
  lan:x.so_lan,xong:x.trang_thai==='XONG'?1:0,sauXong:x.sau_xong?1:0,daGhi:!!x.kq_gan||(!!x.sau_xong&&!x.loai_file&&x.nguon!=='TEP'),hen:x.hen_luc?VN(x.hen_luc).slice(0,16):null,bs:x.can_bs||null,ngayGhi:x.ghi_hom_nay?HOMNAY:null,kq:x.ma_kq||'',xongLuc:x.xong_luc||'',
  his:o.his||[],sent:o.sent||[],nhan:o.nhan||false,goi:o.goi||false,loi:o.loi||false}}
function tim(ma){return K.filter(function(k){return k.ma===ma})[0]}
var daTai=false,loiTai='',TDU=ME.vai_tro!=='ASM',lanTai=0,cuoiTai=null;   /* TDU=false: ASM mới tải khách đã giao, chưa tải kho chưa chia */
/* chung=1: dùng lại danh sách app vừa tải nếu còn mới; vừa ghi xong thì gọi taiDs() để đọc lại */
function dangPc(){try{return P.S.page==='kc_nhap'}catch(e){return false}}
function taiDs(chung,du){var l=++lanTai,cb=$('#chia');du=ME.vai_tro==='ASM'&&(du||!!(cb&&!cb.hidden&&dangPc()));
 return cuoiTai=(P.KCDS?P.KCDS(!chung,du):goi('u_kc_ds',{p_gom_xong:true})).then(function(a){if(l!==lanTai)return cuoiTai;window.KCLIVE.loi=false;TDU=!a||a.du!==false;K.forEach(function(k){cu[k.ma]=k});TAT=a||[];K=TAT.filter(function(x){return x.cua_toi||x.nhan_duoc}).map(khach);if(window.veChia)veChia();daTai=true;loiTai='';
 if(cur!==null&&!K.some(function(k){return k.id===cur}))cur=null;drawL();chk();hetCho();var k=K.filter(function(k){return k.id===cur})[0];if(k)return nap(k)},function(e){if(l!==lanTai)return cuoiTai;window.KCLIVE.loi=true;loiTai=(e&&e.message)||'Không tải được danh sách.';drawL();hetCho();if(!TDU&&window.veChia)veChia();loi(e)})}
function hetCho(){document.documentElement.classList.remove('cho')}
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
  .then(function(r){dangGhi=false;dong();toast('Đã lưu: '+o.t);var x=tim(k.ma);if(x){x.goi=x.nhan=x.loi=false}taiDs().then(function(){var d=$('#dt');if(r.hoan_thanh&&d)d.scrollTop=0;if(P.kcDemLai)P.kcDemLai()})},   /* xong hẳn vẫn giữ màn chi tiết để thấy kết quả, không đóng */
        function(e){dangGhi=false;if(b)b.disabled=false;if(w&&w.isConnected)w.textContent=(e&&e.message)||'Không lưu được.';else loi(e)})}};
undoKq=function(k){goi('u_kc_huy_ghi',{p_ma_kc:k.ma,p_req:rid()}).then(function(){toast('Đã hoàn tác lần vừa ghi.');taiDs().then(function(){if(P.kcDemLai)P.kcDemLai()})},loi)};

/* ---------- người chăm sóc (ASM, Quản lý chọn khi nhập) ---------- */
var chon=null;
var DSNV=[];
if(ME.vai_tro!=='NHAN_VIEN'){var ds=DSNV=Object.keys((P.D&&P.D.acc)||{}).map(function(x){return P.D.acc[x]}).filter(function(a){return a.vai_tro!=='ASM'&&a.trang_thai==='HOAT_DONG'&&(ME.vai_tro==='ASM'||a.id_shop===ME.id_shop||a.ma_tk===ME.ma_tk)}).sort(function(a,b){return String(a.ho_ten).localeCompare(b.ho_ten,'vi')});
 var l=document.createElement('label');l.className='f card';l.id='fcsb';l.innerHTML='Người chăm sóc khách nhập tay *<select id="fcs">'+(ME.vai_tro==='ASM'?'<option value="">Chọn người chăm sóc</option>':'')+ds.map(function(a){return '<option value="'+esc(a.ma_tk)+'"'+(a.ma_tk===ME.ma_tk?' selected':'')+'>'+esc(a.ho_ten)+(a.id_shop&&P.shopName?' · '+esc(P.shopName(a.id_shop)):'')+'</option>'}).join('')+'</select>';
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

/* ---------- nạp file tuỳ biến: tự đoán cột, cho chỉnh, thiếu tên/SĐT thì nhân viên điền sau ---------- */
var COT=[['ma_kh','Mã KH',/mã kh|mã khách|lcv/],['ma_shop','Mã shop',/^mã shop|^mã tttc|^mã trung tâm/],['vaccine','Vaccine',/^vaccine|^tên vaccine|^vắc|mũi còn lại|^mục tiêu/],
 ['ngay','Ngày tiêm/mua',/ngày tiêm|ngày mua/],['ngay_hen','Ngày hẹn',/ngày hẹn|ngày hết gói|dự kiến/],['mui','Số mũi',/^mũi( gần nhất)?$|^đã tiêm$|^số mũi/],
 ['ngay_sinh','Ngày sinh',/ngày sinh|sinh ngày|ngày\/tháng\/năm sinh|^ns$|^dob$/],['phu_huynh','Phụ huynh',/phụ huynh|người giám hộ|tên bố|tên mẹ|^bố mẹ/],['gioi_tinh','Giới tính',/^giới( tính)?$|^gt$/],
 ['ho_ten','Tên khách',/^(họ tên|họ và tên|tên khách|tên kh$|khách hàng|tên bé|tên$)/],['sdt','Số điện thoại',/sđt|số điện thoại|điện thoại/],['nguoi_coc','Người phụ trách',/nv cọc|^nv phụ trách|người phụ trách|tvv/],
 ['kenh','Kênh nguồn',/^nguồn$|^kênh/],['shop_goc','Tên shop nguồn',/^tên shop|^tên tttc/]];
function chu1(v){var s=String(v==null?'':v).trim();return /^(null|n\/a|-|–|—)$/i.test(s)?'':s}
function khoaTd(h){return 'kc_ghep:'+h.join('|').toLowerCase().slice(0,300)}
function loaiFile(ten){var s=ten.toLowerCase().normalize('NFC');return /gói/.test(s)?'GOI':/6\s*[-in]+\s*1|6 trong 1/.test(s)?'6IN1':/cúm/.test(s)?'CUM':ten.replace(/\s*(t|tháng)?\s*\d{1,2}([\/.-]\d{2,4})?/gi,'').trim().slice(0,40)||'FILE'}
var DOC=(P.ASM&&P.ASM.doc)||null;   /* 26/12: dùng chung cách đọc số điện thoại, ngày, mã dài với Data TCQG */
function docSheet(ten,a){var head=-1;for(var i=0;i<Math.min(a.length,10)&&head<0;i++){var h=(a[i]||[]).map(chu1);if(h.filter(Boolean).length>=2&&h.some(function(c){var s=c.toLowerCase().normalize('NFC');return COT.some(function(x){return x[2].test(s)})}))head=i}
 if(head<0)return null;var td=(a[head]||[]).map(chu1),ghep={};td.forEach(function(c,j){var s=c.toLowerCase().normalize('NFC');COT.some(function(x){if(ghep[x[0]]===undefined&&x[2].test(s)){ghep[x[0]]=j;return true}return false})});
 try{var luu=JSON.parse(localStorage.getItem(khoaTd(td))||'null');if(luu){['ngay_sinh','phu_huynh','gioi_tinh'].forEach(function(x){if(luu[x]===undefined&&ghep[x]!==undefined&&Object.keys(luu).every(function(y){return luu[y]!==ghep[x]}))luu[x]=ghep[x]});ghep=luu}}catch(e){}
 var dong=a.slice(head+1).filter(function(r){return r.some(function(c){return chu1(c)!==''})});
 var S={ten:ten,td:td,ghep:ghep,dong:dong,lf:loaiFile(ten),cd:''};S.chon=duDung(S)&&(ghep.vaccine!==undefined||ghep.mui!==undefined);
 S.cdTen=tenSheet(S);nhanCd(S);return S}
function nhanCd(S){if(!laCd(S))return;var lf=loaiFile(S.cdTen);S.lf=/^(CUM|GOI|6IN1)$/.test(lf)?lf:S.cdTen.slice(0,40);S.cd=timCD(S.cdTen)}
/* 19/12 (anh Hải): file chia theo chiến dịch, có cột "Mục tiêu": mỗi sheet một chủ đề. Tên chủ đề lấy ở cột "Chiến dịch", không có thì lấy tên sheet bỏ phần đếm khách */
function laCd(S){return S.ghep.vaccine!==undefined&&/^mục tiêu/i.test(S.td[S.ghep.vaccine].normalize('NFC'))}
function tenSheet(S){var j=S.td.findIndex(function(c){return /^chiến dịch$/i.test(c.normalize('NFC'))}),v={};if(j>=0)S.dong.forEach(function(r){v[chu1(r[j])]=1});v=Object.keys(v).filter(Boolean);
 return (v.length===1?v[0]:S.ten.replace(/\s*[–-]\s*[\d.,]+\s*(KH.*)?$/i,'')).replace(/\s+/g,' ').trim().slice(0,60)||'Khách cũ'}
function timCD(ten){var c=dsCD().filter(function(c){return c.ten.trim().toLowerCase()===ten.toLowerCase()})[0];return c?c.ma_dm:ME.vai_tro==='ASM'?'+':''}
function duDung(S){return S.ghep.ma_kh!==undefined||(S.ghep.ho_ten!==undefined&&S.ghep.sdt!==undefined)}
var SH=[],THU=null;
function dongGui(){var ten={};SH.forEach(function(S){if(S.ghep.nguoi_coc!==undefined)S.dong.forEach(function(r){var m=chu1(r[S.ghep.nguoi_coc]).match(/^(\d+)(?:\.0)?\s*[–-]\s*(.+)$/);if(m)ten[m[1]]=m[2].trim()})});
 var out=[];SH.filter(function(S){return S.chon&&duDung(S)}).forEach(function(S){var dung={};Object.keys(S.ghep).forEach(function(k){dung[S.ghep[k]]=k});
  var cdich=laCd(S),mua=S.ghep.ho_ten!==undefined&&/người mua/i.test(S.td[S.ghep.ho_ten].normalize('NFC')),da={};
  S.dong.forEach(function(r){var g=function(k){return S.ghep[k]===undefined?'':chu1(r[S.ghep[k]])},nc=g('nguoi_coc'),m=nc.match(/^(\d+)(?:\.0)?\s*(?:[–-]\s*(.+))?$/);
   var them={},n=0;S.td.forEach(function(c,j){var v=r[j];if(!c||dung[j]!==undefined||n>=12||chu1(v)===''||/^(mã shop|tttc tiêm|số ngày|còn \(ngày\)|đã hết)/i.test(c)||(cdich&&/^(stt|chiến dịch|mốc mời)$/i.test(c)))return;var t=chu1(v);if(/^mã (trẻ|tcqg|hồ sơ|đối tượng)/i.test(c.normalize('NFC')))c='Mã trẻ';if(typeof v==='number'&&v>40000&&v<60000&&/ngày|mua/i.test(c))t=ngayChuan(v).split('-').reverse().join('/');them[c]=t.slice(0,cdich?220:120);n++});
   var sdt=g('sdt').replace(/[^\d+]/g,'').replace(/^\+?84(?=\d{9}$)/,'0');if(/^[1-9]\d{8}$/.test(sdt))sdt='0'+sdt;
   if(DOC){var so=DOC.docSdt(g('sdt'),'','').lh.filter(function(x){return x.sdt});if(so[0]){sdt=so[0].sdt;if(so[1])them['SĐT 2']=so[1].sdt+(so[1].qh?' ('+so[1].qh+')':'')}}
   var hdNgay=S.ghep.ngay===undefined?'':S.td[S.ghep.ngay].toLowerCase(),mui=parseInt(g('mui'),10);
   var x={_s:S,ma_kh:g('ma_kh'),ma_shop:g('ma_shop').replace(/\.0$/,''),loai_file:S.lf,vaccine:g('vaccine'),mui:isNaN(mui)?1:mui,ngay:ngayChuan(S.ghep.ngay===undefined?'':r[S.ghep.ngay])||'',ngay_hen:ngayChuan(S.ghep.ngay_hen===undefined?'':r[S.ghep.ngay_hen])||'',
    ho_ten:g('ho_ten'),ngay_sinh:ngayChuan(S.ghep.ngay_sinh===undefined?'':r[S.ghep.ngay_sinh],1)||'',phu_huynh:g('phu_huynh'),gioi_tinh:g('gioi_tinh'),sdt:sdt,nguoi_coc:m?(m[2]||ten[m[1]]||'').trim():nc,kenh:g('kenh'),shop_goc:g('shop_goc'),loai:/mua/.test(hdNgay)?'mua':'tiem',them:them};
   if(mua&&x.ho_ten)them['Tên là']='Người mua';
   if(cdich&&gonCd(x,da))return;
   out.push(x)})});
 return out}
/* Dòng của file chiến dịch: việc cần làm, ngày hẹn thật, và gộp các mũi lẻ của cùng một khách vào một việc */
function gonCd(x,da){var t=x.them,tt=String(t['Trạng thái']||''),m=x.vaccine.match(/\(mũi (\d+)\/\d+\)/i);
 x.vaccine=x.vaccine.replace(/^tư vấn:\s*/i,'');x.mui=m?Math.max(0,m[1]-1):0;
 var viec=/nối gói/i.test(x.vaccine)?'Nối gói':/^(trễ|còn|hẹn)/i.test(tt)||(!tt&&x.ngay_hen)?'Nhắc mũi':/^mũi cuối/i.test(tt)?'Nhắc cúm năm':'Mời tiêm';
 /* ngày gói hết, ngày mũi cúm cuối không phải ngày hẹn: giữ lại làm mốc, không tính là quá hẹn */
 if(viec==='Nhắc mũi')delete t['Trạng thái'];else{if(x.ngay_hen)t['Ngày mốc']=x.ngay_hen.split('-').reverse().join('/');x.ngay_hen=''}
 t['Việc']=viec;if(x.ngay_sinh)delete t['Tuổi'];
 Object.keys(t).forEach(function(c){if(/^kiểm tuổi/i.test(c)&&/^✅/.test(t[c]))delete t[c];else if(/^quan hệ$/i.test(c)&&/^khác$/i.test(t[c]))delete t[c];
  else if(/^kiểm thanh toán/i.test(c))t[c]=t[c].replace(/^✅\s*/,'');
  else if(/^mũi .*gần nhất/i.test(c)&&c!=='Mũi gần nhất'){t['Mũi gần nhất']=t[c];delete t[c]}
  else if(/^tổng mũi/i.test(c)){t['Đã tiêm tại LC']=t[c];delete t[c]}});
 var khoa=x.ma_kh.toUpperCase(),cu=x.ma_kh&&da[khoa];if(!cu){da[khoa]=x;x._hen=[x.ngay_hen];return false}
 x._s.gop=(x._s.gop||0)+1;if(cu.vaccine.split(' · ').indexOf(x.vaccine)>=0||cu.vaccine.length+x.vaccine.length>116)return true;
 var truoc=x.ngay_hen&&(!cu.ngay_hen||x.ngay_hen<cu.ngay_hen);cu.vaccine=truoc?x.vaccine+' · '+cu.vaccine:cu.vaccine+' · '+x.vaccine;cu._hen[truoc?'unshift':'push'](x.ngay_hen);
 if(truoc){cu.ngay_hen=x.ngay_hen;cu.mui=x.mui}
 cu.them['Lịch từng mũi']=cu._hen.map(function(n){return n?n.split('-').reverse().join('/'):'chưa có'}).join(' · ');return true}
/* Gửi theo từng chủ đề, mỗi lượt 1.000 dòng (máy chủ nhận tối đa 3.000) */
function phanGui(){SH.forEach(function(S){S.gop=0});var m={},a=[];dongGui().forEach(function(x){var S=x._s,k=S.cd==='+'?'+'+S.cdTen:S.cd;delete x._s;delete x._hen;if(!m[k]){m[k]={cd:S.cd,ten:S.cd==='+'?S.cdTen:S.cd?((P.D.dm[S.cd]||{}).ten||''):tenCD(),rows:[]};a.push(m[k])}m[k].rows.push(x)});
 var goi=[];a.forEach(function(g){for(var i=0;i<g.rows.length;i+=1000)goi.push({cd:g.cd,ten:g.ten,rows:g.rows.slice(i,i+1000)})});return goi}
function ngayChuan(v,sinh){if(typeof v==='number'){if(v<(sinh?367:30000)||v>80000)return '';return new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5).toISOString().slice(0,10)}
 var s=chu1(v),m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/),y=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),d;if(m)d=[m[3],m[2],m[1]];else if(y)d=[y[1],y[2],y[3]];else{var h2=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2})$/);if(!h2)return '';var n2=2000+ +h2[3];if(sinh&&n2>new Date().getFullYear())n2-=100;d=[String(n2),h2[2],h2[1]]}
 var r=d[0]+'-'+('0'+d[1]).slice(-2)+'-'+('0'+d[2]).slice(-2),t=new Date(r+'T00:00:00Z');return !isNaN(t)&&t.toISOString().slice(0,10)===r?r:''}
function xlsxLib(cb){if(window.XLSX)return cb();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=cb;s.onerror=function(){toast('Không tải được bộ đọc Excel. Kiểm tra mạng rồi thử lại.')};document.head.appendChild(s)}
var f=$('#file');f.innerHTML='<p style="margin:0 0 8px"><b>Tải file Excel hoặc CSV.</b> File kiểu nào cũng được: app tự đoán cột, anh/chị chỉnh lại nếu cần. Tối thiểu có <b>Mã KH</b>, hoặc <b>Tên và SĐT</b>. Thiếu tên, SĐT thì người được giao điền sau.</p><div id="cdbox"></div><div id="cach"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o" id="pk" style="flex:1 1 180px">Chọn hoặc thả file vào đây</button><button class="btn o" id="pkmau" type="button" style="flex:0 1 160px">Tải file mẫu</button></div><input type="file" id="tep" accept=".xlsx,.xls,.csv" hidden><div id="ghep"></div>';
$('#pk').onclick=function(){$('#tep').click()};$('#pkmau').onclick=function(){if(P.ASM&&P.ASM.mauKc)P.ASM.mauKc()};
/* ---------- chủ đề: dùng chung danh mục chủ đề giao Data (ASM được thêm mới) ---------- */
function dsCD(){var m=(P.D&&P.D.dm)||{};return Object.keys(m).map(function(x){return m[x]}).filter(function(c){return c.loai==='CHU_DE'&&c.dang_dung!==false}).sort(function(a,b){return (a.thu_tu||0)-(b.thu_tu||0)})}
function opCD(chon){return dsCD().map(function(c){return '<option value="'+esc(c.ma_dm)+'"'+(c.ma_dm===chon?' selected':'')+'>'+esc(c.ten)+'</option>'}).join('')}
function tenCD(){var s=$('#cdtep');return s&&s.value?s.options[s.selectedIndex].textContent:''}
function boXemTruoc(){THU=null;if($('#kqthu'))$('#kqthu').innerHTML=''}
function veCD(chon){$('#cdbox').innerHTML='<label class="f">Chủ đề của đợt này<select id="cdtep"><option value="">Không gắn chủ đề</option>'+opCD(chon)+'</select></label>'+
  (ME.vai_tro==='ASM'?'<button type="button" id="cdsua" style="display:block;border:0;background:none;padding:0;min-height:40px;margin-top:-6px;font-weight:700;color:var(--td2,#0F6E6E)"><i class="ei e-pen"></i>Sửa / xoá chủ đề</button><details style="margin:0 0 12px"><summary style="min-height:40px;cursor:pointer;font-weight:700;color:var(--td2,#0F6E6E);padding-top:8px">＋ Thêm chủ đề mới</summary><label class="f">Tên chủ đề<input id="cdten" maxlength="60" autocomplete="off" placeholder="Ví dụ: Cúm mùa đông xuân"></label><button class="btn o sm" id="cdluu" type="button">Lưu chủ đề</button></details>':'');
 $('#cdtep').onchange=boXemTruoc;var l=$('#cdluu'),su=$('#cdsua');if(su)su.onclick=bangChuDe;
 if(l)l.onclick=function(){var ten=$('#cdten').value.trim();if(!ten){toast('Nhập tên chủ đề.');return}l.disabled=true;
  goi('u_asm_topic_save',{p_ma_dm:null,p_ten:ten,p_dang_dung:true,p_req:rid()}).then(function(r){P.D.dm[r.ma_dm]={ma_dm:r.ma_dm,loai:'CHU_DE',ma:r.ma_dm,ten:ten,thu_tu:999,dang_dung:true};veCD(r.ma_dm);boXemTruoc();toast('Đã thêm chủ đề.')},function(e){l.disabled=false;loi(e)})}}
function veGhep(){THU=null;var h=SH.map(function(S,si){var du=duDung(S);
  return '<div class="card" style="margin:10px 0 0;padding:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:800;min-height:44px"><input type="checkbox" data-sh="'+si+'" '+(S.chon&&du?'checked':'')+(du?'':' disabled')+' style="width:20px;height:20px">'+esc(S.ten)+' <span class="hint">· '+S.dong.length+' dòng</span></label>'+
  (du?'':'<div class="hint">Chưa thấy cột Mã KH (hoặc Tên và SĐT). Chọn cột bên dưới nếu có.</div>')+
  (SH.length>1||laCd(S)?'<label class="f" style="margin:4px 0 8px">Chủ đề của sheet này<select data-cdsh="'+si+'"><option value="">Theo chủ đề chọn ở trên</option>'+(ME.vai_tro==='ASM'&&timCD(S.cdTen)==='+'?'<option value="+"'+(S.cd==='+'?' selected':'')+'>＋ Tạo mới: '+esc(S.cdTen)+'</option>':'')+opCD(S.cd)+'</select></label>':'')+
  '<details'+(S.chon&&!laCd(S)?' open':'')+'><summary style="min-height:36px;cursor:pointer;font-weight:700">Ghép cột</summary>'+COT.map(function(x){return '<label style="display:flex;flex-direction:column;gap:2px;margin-bottom:8px;font-size:13px;font-weight:700">'+x[1]+'<select data-sh="'+si+'" data-c="'+x[0]+'" style="min-height:44px;width:100%;min-width:0;font-weight:400"><option value="">Không có'+(x[0]==='ho_ten'||x[0]==='sdt'?' → điền tay':'')+'</option>'+S.td.map(function(c,j){return c?'<option value="'+j+'"'+(S.ghep[x[0]]===j?' selected':'')+'>'+esc(c)+'</option>':''}).join('')+'</select></label>'}).join('')+'</details></div>'}).join('');
 $('#ghep').innerHTML=h+'<button class="btn" id="xemtr" style="margin-top:12px">Xem trước khi lưu</button><div id="kqthu"></div>';
 $('#ghep').querySelectorAll('input[data-sh]').forEach(function(e){e.onchange=function(){SH[+e.dataset.sh].chon=e.checked;THU=null;$('#kqthu').innerHTML=''}});
 $('#ghep').querySelectorAll('select[data-c]').forEach(function(e){e.onchange=function(){var S=SH[+e.dataset.sh];if(e.value==='')delete S.ghep[e.dataset.c];else S.ghep[e.dataset.c]=+e.value;if(e.dataset.c==='vaccine')nhanCd(S);S.chon=duDung(S);try{localStorage.setItem(khoaTd(S.td),JSON.stringify(S.ghep))}catch(x){}veGhep()}});
 $('#ghep').querySelectorAll('select[data-cdsh]').forEach(function(e){e.onchange=function(){SH[+e.dataset.cdsh].cd=e.value;THU=null;$('#kqthu').innerHTML=''}});
 $('#xemtr').onclick=xemTruoc}
function shops(){var o={};DSNV.forEach(function(a){if(a.id_shop)o[a.id_shop]=(P.shopName&&P.shopName(a.id_shop))||a.id_shop});return Object.keys(o).map(function(x){return [x,o[x]]}).sort(function(a,b){return a[1].localeCompare(b[1],'vi')})}
function oShop(id){var tt=shops().filter(function(s){return /^VX\b|trung tâm/i.test(s[1])})[0];return '<label class="f">Ngoài shop nguồn, cho thêm nơi này được nhận<select id="'+id+'"><option value="">Không thêm</option>'+shops().map(function(s){return '<option value="'+esc(s[0])+'"'+(tt&&tt[0]===s[0]?' selected':'')+'>'+esc(s[1])+'</option>'}).join('')+'</select></label>'}
/* ---------- chọn người chăm: xếp theo shop, chọn cả shop (giống màn Phân công của Data mới) ---------- */
var CHON={ccn:{},cdn:{}};
function boDau(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase()}
function theoShop(){var g={};DSNV.forEach(function(a){var s=a.id_shop||'';(g[s]=g[s]||[]).push(a)});return Object.keys(g).map(function(s){return {id:s,ten:s?((P.shopName&&P.shopName(s))||s):'Chưa gắn shop',nv:g[s]}}).sort(function(a,b){return String(a.ten).localeCompare(b.ten,'vi')})}
function chonNguoi(cls){return DSNV.filter(function(a){return CHON[cls][a.ma_tk]}).map(function(a){return a.ma_tk})}
function tomTat(cls){var n=chonNguoi(cls).length;return '<button type="button" class="btn o" data-ng="'+cls+'">'+(n?'Đã chọn '+n+' người · bấm để sửa':'Chọn người chăm')+'</button>'+
  (cls==='cdn'?[]:theoShop()).map(function(s){var c=s.nv.filter(function(a){return CHON[cls][a.ma_tk]});return c.length?'<div style="font-size:13px;margin-top:6px"><b>'+esc(s.ten)+':</b> '+c.map(function(a){return esc(a.ho_ten)}).join(', ')+'</div>':''}).join('')}
function oNguoi(cls){return '<div id="ng_'+cls+'" style="margin-bottom:10px">'+tomTat(cls)+'</div>'}
function moBang(tren,duoi){var d=document.createElement('div');d.setAttribute('role','dialog');d.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(8,20,30,.5);display:flex;align-items:flex-end;justify-content:center';
  d.innerHTML='<div style="background:var(--nen,#fff);width:100%;max-width:640px;max-height:92%;border-radius:22px 22px 0 0;display:flex;flex-direction:column"><div style="padding:14px 16px 10px;border-bottom:1px solid var(--line)">'+tren+'</div><div data-giua style="overflow:auto;flex:1;min-height:0;padding:0 16px 10px"></div>'+(duoi?'<div style="border-top:1px solid var(--line);padding:10px 16px calc(12px + env(safe-area-inset-bottom))">'+duoi+'</div>':'')+'</div>';
  document.body.appendChild(d);var t=$('#ts');if(t)t.style.zIndex=60;return d}
function dauBang(ten){return '<div style="display:flex;align-items:center;gap:12px"><button type="button" class="btn o sm lui" data-dong style="display:inline-flex;align-items:center;gap:2px;flex:none;padding:0 12px 0 6px;white-space:nowrap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Quay lại</button><b style="font-size:18px;min-width:0">'+ten+'</b></div>'}
function bangNguoi(cls){
  var sel=CHON[cls],truoc,q='',VN1=cls==='cdn'?viecNg():{};if(cls==='cdn'){CHON.cdn=sel={};tinhChia().dong.forEach(function(d){d.nv.forEach(function(x){if(x.on)sel[x.m]=1})})}truoc=chonNguoi(cls).join();var goc=Object.assign({},sel);
  var d=moBang(dauBang('Chọn người chăm')+'<input type="search" data-tim autocomplete="off" placeholder="Tìm tên hoặc shop" aria-label="Tìm tên hoặc shop" style="margin-top:10px">',
   '<div data-tong style="font-weight:800;margin-bottom:8px"></div><div style="display:flex;gap:8px"><button type="button" class="btn o" data-bo style="flex:1">Bỏ chọn hết</button><button type="button" class="btn" data-dong style="flex:1.4">Xong</button></div>');
  var giua=d.querySelector('[data-giua]');
  function ve(){var cuon=giua.scrollTop;
   giua.innerHTML=theoShop().map(function(s){var nv=!q||boDau(s.ten).indexOf(q)>=0?s.nv:s.nv.filter(function(a){return boDau(a.ho_ten).indexOf(q)>=0});if(!nv.length)return '';
     var da=s.nv.filter(function(a){return sel[a.ma_tk]}).length;
     return '<div style="border-bottom:1px solid var(--line);padding:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:14px">'+esc(s.ten)+'</b><button type="button" data-shop="'+esc(s.id)+'" style="border:0;background:none;padding:0;min-height:44px;flex:none;font-weight:700;color:var(--td)">'+(da===s.nv.length?'bỏ cả shop':'chọn cả shop')+' ('+da+'/'+s.nv.length+')</button></div>'+
      nv.map(function(a){return '<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" data-w="'+esc(a.ma_tk)+'"'+(sel[a.ma_tk]?' checked':'')+' style="width:20px;height:20px;min-height:0;flex:none"><span>'+esc(a.ho_ten)+' <span class="hint">· '+(a.vai_tro==='QUAN_LY'?'Quản lý':'Nhân viên')+(VN1[a.ma_tk]&&VN1[a.ma_tk].giu?' · chưa làm '+VN1[a.ma_tk].chua+'/'+VN1[a.ma_tk].giu:'')+'</span></span></label>'}).join('')+'</div>'}).join('')||'<div class="hint" style="padding:16px 0">Không tìm thấy ai.</div>';
   giua.scrollTop=cuon;
   var n=chonNguoi(cls).length;d.querySelector('[data-tong]').textContent=n?'Đã chọn '+n+' người'+(cls==='ccn'?' · ai đang ít khách nhận trước':''):'Chưa chọn ai'}
  function dong(){d.remove();var o=$('#ng_'+cls);if(o)o.innerHTML=tomTat(cls);if(cls==='ccn'&&chonNguoi(cls).join()!==truoc)boXemTruoc();if(cls==='cdn'&&window.veChia){DSNV.forEach(function(a){var m=a.ma_tk;if(!!sel[m]!==!!goc[m]){CH[m]=sel[m]?1:0;if(!sel[m])delete SOG[m]}});veChia()}}
  d.addEventListener('click',function(e){var b=e.target.closest('[data-dong],[data-bo],[data-shop]');if(e.target===d||(b&&b.hasAttribute('data-dong')))return dong();if(!b)return;
   if(b.hasAttribute('data-bo'))Object.keys(sel).forEach(function(k){delete sel[k]});
   else{var s=theoShop().filter(function(x){return x.id===b.getAttribute('data-shop')})[0],het=s.nv.every(function(a){return sel[a.ma_tk]});s.nv.forEach(function(a){if(het)delete sel[a.ma_tk];else sel[a.ma_tk]=1})}
   ve()});
  giua.addEventListener('change',function(e){var k=e.target.getAttribute('data-w');if(!k)return;if(e.target.checked)sel[k]=1;else delete sel[k];ve()});
  d.querySelector('[data-tim]').oninput=function(){q=boDau(this.value.trim());giua.scrollTop=0;ve()};
  ve()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ng]');if(b)bangNguoi(b.getAttribute('data-ng'))});
/* ---------- sửa, xoá chủ đề (ASM). Xoá = ngừng dùng: khách và lượt đã gắn vẫn giữ tên ---------- */
function bangChuDe(){
  var d=moBang(dauBang('Sửa / xoá chủ đề')+'<div class="hint" style="margin-top:4px">Chủ đề dùng chung với Data mới, nên sửa hay xoá ở đây thì bên đó cũng đổi.</div>','');
  var giua=d.querySelector('[data-giua]');
  function dem(ma){return (TDU?TAT.filter(function(x){return x.chu_de===ma}).length:'…')+' khách cũ · '+((P.D&&P.D.turns)||[]).filter(function(t){return t.ma_chu_de===ma}).length+' lượt Data mới'}
  function ve(){var m=(P.D&&P.D.dm)||{},tat=Object.keys(m).map(function(x){return m[x]}).filter(function(c){return c.loai==='CHU_DE'}).sort(function(a,b){return (a.thu_tu||0)-(b.thu_tu||0)});
   var con=tat.filter(function(c){return c.dang_dung!==false}),da=tat.filter(function(c){return c.dang_dung===false}),cu=giua.querySelector('details'),mo=cu&&cu.open;
   giua.innerHTML=(con.map(function(c){return '<div style="border-bottom:1px solid var(--line);padding:10px 0"><input data-ten="'+esc(c.ma_dm)+'" value="'+esc(c.ten)+'" maxlength="60" aria-label="Tên chủ đề"><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span class="hint" style="flex:1">'+dem(c.ma_dm)+'</span><button type="button" class="btn o sm" data-luu="'+esc(c.ma_dm)+'">Lưu tên</button><button type="button" class="btn o sm" data-xoa="'+esc(c.ma_dm)+'" style="color:var(--bad);border-color:var(--bad)">Xoá</button></div></div>'}).join('')||'<div class="hint" style="padding:16px 0">Chưa có chủ đề nào.</div>')+
    (da.length?'<details'+(mo?' open':'')+'><summary style="min-height:44px;cursor:pointer;font-weight:700;padding-top:10px">Đã xoá ('+da.length+')</summary>'+da.map(function(c){return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0"><span style="flex:1">'+esc(c.ten)+'</span><button type="button" class="btn o sm" data-lai="'+esc(c.ma_dm)+'">Dùng lại</button></div>'}).join('')+'</details>':'')}
  function luu(ma,ten,dung,nut,bao){nut.disabled=true;goi('u_asm_topic_save',{p_ma_dm:ma,p_ten:ten,p_dang_dung:dung,p_req:rid()}).then(function(){P.D.dm[ma].ten=ten;P.D.dm[ma].dang_dung=dung;var cu=$('#cdtep')?$('#cdtep').value:'';veCD(cu);if(cu===ma)boXemTruoc();toast(bao);ve();taiDs(0,1).then(ve)},function(e){nut.disabled=false;loi(e)})}
  d.addEventListener('click',function(e){var b=e.target.closest('[data-dong],[data-luu],[data-xoa],[data-lai]'),ma;if(e.target===d||(b&&b.hasAttribute('data-dong'))){d.remove();return}if(!b)return;
   if((ma=b.getAttribute('data-luu'))){var ten=giua.querySelector('[data-ten="'+ma+'"]').value.trim();if(!ten){toast('Nhập tên chủ đề.');return}luu(ma,ten,true,b,'Đã lưu tên chủ đề.')}
   else if((ma=b.getAttribute('data-xoa'))){P.hoi('Xoá chủ đề "'+P.D.dm[ma].ten+'"?\nKhông còn trong danh sách chọn, cả bên Data mới. Khách và lượt đã gắn vẫn giữ tên này.',{ok:'Xoá',xau:1}).then(function(y){if(y)luu(ma,P.D.dm[ma].ten,false,b,'Đã xoá chủ đề.')})}
   else{ma=b.getAttribute('data-lai');luu(ma,P.D.dm[ma].ten,true,b,'Đã dùng lại chủ đề.')}});
  ve();taiDs(0,1).then(ve)}
if(ME.vai_tro!=='NHAN_VIEN'){
 var MD=ME.vai_tro==='ASM'?'KHO':'NGUOI';
 var R=function(v,t,h){return '<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;min-height:44px"><input type="radio" name="cc" value="'+v+'"'+(v===MD?' checked':'')+' style="width:20px;height:20px;min-height:0;flex:none;margin-top:2px"><span><b>'+t+'</b><br><span class="hint">'+h+'</span></span></label>'};
 $('#cach').innerHTML='<div style="font-weight:800;margin:4px 0">Cách chia</div>'+(ME.vai_tro==='ASM'?R('KHO','Lưu trước, chia sau','Chưa giao ai, chỉ anh/chị thấy. Lưu xong chia ở màn Phân công khách cũ.'):'')+R('NGUOI','Của ai người đó chăm','Giao cho người đã nhận cọc hoặc đang giữ khách.')+
  '<label id="klb" style="display:flex;gap:10px;align-items:center;min-height:40px;margin-left:30px;font-size:14px"><input type="checkbox" id="kchung" style="width:18px;height:18px;min-height:0;flex:none">Không khớp được ai thì để chung (bỏ tick: chia đều trong shop)</label>'+
  R('CHIDINH','Tôi chọn người nhận','Chia đều cả file cho những người anh/chị chọn.')+R('CHUNG','Để chung, ai nhận người đó chăm','Nhân viên shop nguồn thấy và bấm Nhận.')+
  '<div id="ccthem" hidden>'+oShop('shopthem')+'</div><div id="ccnguoi" hidden>'+oNguoi('ccn')+'</div>';
 var doiCach=function(){var v=cach();$('#klb').hidden=!/^NGUOI/.test(v);$('#ccnguoi').hidden=v!=='CHIDINH';$('#ccthem').hidden=!(v==='CHUNG'||v==='NGUOI_CHUNG');THU=null;if($('#kqthu'))$('#kqthu').innerHTML=''};$('#cach').onchange=doiCach;doiCach()}
function cach(){var r=document.querySelector('input[name=cc]:checked');if(!r)return 'NGUOI';return r.value==='NGUOI'&&$('#kchung').checked?'NGUOI_CHUNG':r.value}
veCD('');
function thamSo(rows,thu,req,cd){var c=cach();return {p_rows:rows,p_ma_tk_du_phong:null,p_thu:thu,p_req:req,p_cach:c,p_ma_tks:c==='CHIDINH'?chonNguoi('ccn'):null,p_shop_them:(c==='CHUNG'||c==='NGUOI_CHUNG')&&$('#shopthem').value||null,p_chu_de:cd==='+'?'':cd||($('#cdtep')&&$('#cdtep').value)||''}}
function bang(r,n){var gop=SH.reduce(function(t,S){return t+(S.chon&&S.gop||0)},0);return '<div class="card" style="margin:10px 0 0;padding:10px"><div class="hint" style="margin-bottom:4px">'+(r.theo.length>1?'Chia theo <b>'+r.theo.length+' chủ đề</b>, mỗi sheet một chủ đề.':r.theo[0]&&r.theo[0].ten?'Chủ đề: <b>'+esc(r.theo[0].ten)+'</b>':'Đợt này <b>chưa gắn chủ đề</b>.')+'</div><b>'+(r.thu?'Sẽ thêm ':'Đã thêm ')+r.tao+' khách</b> · cập nhật '+r.cap_nhat+' · đã xong trước đó '+r.da_xong+' · không nạp được '+r.loi.length+' (trên '+(n+gop)+' dòng)'+
 (gop?'<div class="hint" style="margin-top:4px">'+gop+' dòng là mũi khác của khách đã có trong cùng sheet: gộp vào một việc, giữ đủ các mũi.</div>':'')+
 (r.loi.length?'<div class="hint" style="margin-top:4px">'+Object.entries(r.loi.reduce(function(o,l){o[l.ly_do]=(o[l.ly_do]||0)+1;return o},{})).map(function(x){return esc(x[0])+': '+x[1]+' dòng'}).join('<br>')+'</div>':'')+
 (r.theo.length>1?'<div class="tw" style="margin-top:8px"><table><thead><tr><th>Chủ đề</th><th>Thêm</th><th>Cập nhật</th></tr></thead><tbody>'+r.theo.map(function(c){return '<tr><td>'+esc(c.ten||'Chưa gắn chủ đề')+(c.moi?' <span class="hint">(mới)</span>':'')+'</td><td>'+c.tao+'</td><td>'+c.cap_nhat+'</td></tr>'}).join('')+'</tbody></table></div>':'')+
 (r.chia.length?'<div class="tw" style="margin-top:8px;max-height:300px;overflow:auto"><table><thead><tr><th>Shop</th><th>Người nhận</th><th>Số khách</th></tr></thead><tbody>'+r.chia.map(function(c){return '<tr><td>'+esc(c.shop||'—')+'</td><td>'+esc(c.nguoi)+'</td><td>'+c.so+'</td></tr>'}).join('')+'</tbody></table></div>':'')+'</div>'}
function gopKq(goi,kq,thu){var r={thu:thu,tao:0,cap_nhat:0,da_xong:0,loi:[],chia:[],theo:[]},c={},t={};kq.forEach(function(x,i){var g=goi[i],k=g.cd+'|'+g.ten;
  r.tao+=x.tao;r.cap_nhat+=x.cap_nhat;r.da_xong+=x.da_xong;r.loi=r.loi.concat(x.loi);
  x.chia.forEach(function(y){var z=(y.shop||'')+'|'+y.nguoi;if(!c[z]){c[z]={shop:y.shop,nguoi:y.nguoi,so:0};r.chia.push(c[z])}c[z].so+=y.so});
  if(!t[k]){t[k]={ten:g.ten,moi:g.cd==='+',tao:0,cap_nhat:0};r.theo.push(t[k])}t[k].tao+=x.tao;t[k].cap_nhat+=x.cap_nhat});return r}
/* tạo chủ đề ngay trước khi lưu; tên trùng chủ đề đã xoá thì dùng lại chủ đề đó */
function taoCD(ten){var m=P.D.dm,cu=Object.keys(m).map(function(x){return m[x]}).filter(function(c){return c.loai==='CHU_DE'&&c.ten.trim().toLowerCase()===ten.toLowerCase()})[0];if(cu&&cu.dang_dung!==false)return Promise.resolve(cu.ma_dm);
 return goi('u_asm_topic_save',{p_ma_dm:cu?cu.ma_dm:null,p_ten:ten,p_dang_dung:true,p_req:rid()}).then(function(r){var ma=r.ma_dm;if(cu)cu.dang_dung=true;else m[ma]={ma_dm:ma,loai:'CHU_DE',ma:ma,ten:ten,thu_tu:999,dang_dung:true};SH.forEach(function(S){if(S.cd==='+'&&S.cdTen===ten)S.cd=ma});return ma})}
/* chạy lần lượt từng lượt. Mỗi lượt có mã riêng nên bấm lại sau khi lỗi thì phần đã lưu không bị lưu lần nữa */
function chayGoi(ds,bao){var kq=[];return ds.reduce(function(p,g,i){return p.then(function(){bao(i);return g.ts.p_thu||g.cd!=='+'||g.ma?null:taoCD(g.ten).then(function(ma){g.ma=ma;g.ts.p_chu_de=ma})}).then(function(){return goi('u_kc_nhap_tep',g.ts)}).then(function(r){kq.push(r)})},Promise.resolve()).then(function(){return kq})}
function vuongFile(luu){if(!/^(CHIDINH|CHUNG)$/.test(luu[0].ts.p_cach))return '';var i={},da={},ng={},n=0;TAT.forEach(function(x){if(x.trang_thai==='MO'&&x.ma_tk_cham&&x.ma_lcv)i[x.ma_lcv.toUpperCase()]=x.ma_tk_cham});
 luu.forEach(function(g){g.ts.p_rows.forEach(function(r){var k=String(r.ma_kh||'').toUpperCase();if(k&&i[k]&&!da[k]){da[k]=1;n++;ng[i[k]]=(ng[i[k]]||0)+1}})});
 return n?'<div class="warn" style="margin:10px 0 0"><b>'+n+' khách trong file đang có người chăm.</b> Nên chọn “Lưu trước, chia sau”. '+dau('tep','d','Ai đang chăm','<b>Đang chăm:</b> '+kheo(ng,3)+'.<br>Lưu kiểu này thì hai người cùng gọi một khách. Lưu trước, chia sau thì lúc chia app tách sẵn.')+'</div>':''}
function xemTruoc(){var ds=phanGui(),n=ds.reduce(function(t,g){return t+g.rows.length},0);if(!n){toast('Chưa chọn sheet nào đủ cột.');return}var b=$('#xemtr'),tra=function(){b.disabled=false;b.textContent='Xem trước khi lưu'};
 if(cach()==='CHIDINH'&&!chonNguoi('ccn').length){toast('Chọn ít nhất một người nhận.');return}
 var lam=function(thu){return ds.map(function(g){return {cd:g.cd,ten:g.ten,ts:thamSo(g.rows,thu,rid(),g.cd)}})},phan=function(i){return ds.length>1?' '+(i+1)+'/'+ds.length:''};
 b.disabled=true;var thu=lam(true),luu=lam(false);THU=luu;
 chayGoi(thu,function(i){b.textContent='Đang tính…'+phan(i)}).then(function(kq){tra();if(THU!==luu)return;var r=gopKq(thu,kq,true),kho=luu[0].ts.p_cach==='KHO';
  var sos={};luu.forEach(function(g){g.ts.p_rows.forEach(function(x){if(/^0\d{9}$/.test(x.sdt))sos[x.sdt]=1})});sos=Object.keys(sos);$('#kqthu').innerHTML=bang(r,n)+vuongFile(luu)+'<div id="ltnap"></div>'+(r.tao+r.cap_nhat?'<button class="btn or" id="luutep" style="margin-top:10px">'+(kho?'Lưu, chưa chia':'Lưu và chia')+'</button>':'');var l=$('#luutep');
  if(P.VXLT&&P.VXLT.co()&&sos.length)(function buoc(i,d){if(i<sos.length){goi('u_lt_do',{p_sdt:sos.slice(i,i+4000),p_bo:'K'}).then(function(k){buoc(i+4000,{T:d.T+(k.dem.T||0),C:d.C+(k.dem.C||0)})},function(){});return}var o=$('#ltnap');if(!o||THU!==luu||!(d.T+d.C))return;o.innerHTML='<div class="info" style="margin:10px 0 0"><b>'+[d.T?d.T+' số đã có ở Data TCQG':'',d.C?d.C+' số đã có ở Cọc':''].filter(Boolean).join(', ')+'.</b> Vẫn lưu bình thường, app nhắc hai bên phối hợp khi mở khách.</div>'})(0,{T:0,C:0});
  if(l)l.onclick=function(){var chu=l.textContent;l.disabled=b.disabled=true;chayGoi(luu,function(i){l.textContent='Đang lưu…'+phan(i)}).then(function(kq){b.disabled=false;var r=gopKq(luu,kq,false),cd=r.theo.filter(function(x){return x.tao});
    $('#kqthu').innerHTML=bang(r,n)+(kho&&r.tao?(cd.length>1?'<div style="font-weight:800;margin:12px 0 6px">Chia theo chủ đề nào trước?</div>'+cd.map(function(x,i){return '<button class="btn o" data-chia="'+i+'" style="margin-bottom:8px">'+esc(x.ten||'Chưa gắn chủ đề')+' · '+x.tao+' khách →</button>'}).join(''):'<button class="btn" data-chia="0">Chia khách ngay →</button>'):'');
    toast('Đã lưu '+r.tao+' khách.');$('#kqthu').querySelectorAll('[data-chia]').forEach(function(c){c.onclick=function(){var t=cd[+c.dataset.chia].ten||(cd.length>1?'Chưa gắn chủ đề':'');if(P.KCPC)P.KCPC(t);else moChia(t)}});taiDs()},function(e){b.disabled=l.disabled=false;l.textContent=luu.length>1?'Lưu tiếp phần còn lại':chu;loi(e)})}},
 function(e){tra();loi(e)})}
function docTep(file){if(!file)return;SH=[];$('#ghep').innerHTML='<div class="hint" style="margin-top:8px">Đang đọc file…</div>';xlsxLib(function(){var rd=new FileReader();rd.onload=function(){try{
   var wb=/\.csv$/i.test(file.name)?XLSX.read(new TextDecoder('utf-8').decode(rd.result).replace(/^﻿/,''),{type:'string',raw:true}):XLSX.read(new Uint8Array(rd.result),{type:'array',bookFiles:true});
   SH=wb.SheetNames.map(function(n,i){var a=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:'',blankrows:true});if(DOC&&wb.Sheets[n]['!ref']&&!/\.csv$/i.test(file.name))try{DOC.fixLong(a,wb.Sheets[n],DOC.sheetXml(wb,i))}catch(e){}return docSheet(n,a)}).filter(function(S){return S&&S.dong.length});
   if(!SH.length)throw new Error('Không thấy bảng khách nào trong file.');veGhep()}catch(e){$('#ghep').innerHTML='';toast(e.message||'Không đọc được file.')}};rd.readAsArrayBuffer(file)})}
$('#tep').onchange=function(){var f=this.files[0];docTep(f);this.value=''};if(P.ASM&&P.ASM.keoTha)P.ASM.keoTha($('#file'),docTep);

/* ---------- khách nạp từ file: xếp ưu tiên, thẻ "Cần bổ sung" ---------- */
var taskF=task0;task0=function(k){if(!k.lf||k.xong)return taskF(k);
 var d=k.ngayHen?Math.round((new Date(k.ngayHen)-TD)/864e5):null,
  s=d===null?50:d>=-30&&d<=15?95:d<-30&&d>=-90?70:d>15?20:45,
  nhom=Object.keys(k.them).filter(function(x){return /^nhóm/i.test(x)}).map(function(x){return String(k.them[x]).replace(/^\d+\.\s*/,'')})[0],
  khongVx=VX[k.vx][0]==='Chưa rõ vaccine';
 return {s:s,g:khongVx?'cu':'mui',tag:nhom||(d===null?'Theo file':d<0?'Trễ '+(-d)+' ngày':'Còn '+d+' ngày'),cls:s>=90?'hi':s>=50?'md':'',
  why:(d===null?'File không có ngày hẹn.':d<0?'Đã quá hẹn '+(-d)+' ngày.':'Còn '+d+' ngày tới hẹn.')+(d!==null&&d<-90&&/6/.test(k.lf)?' Trễ lâu: hỏi bác sĩ về phác đồ tiêm tiếp trước khi hẹn.':'')}};
FL.splice(1,0,['thieu','Cần bổ sung']);var pickF=pick;pick=function(a,f){return f==='thieu'?!!a.k.thieu&&!a.k.xong:pickF(a,f)};
var drawDF=drawD;drawD=function(){drawDF();var k=K.filter(function(k){return k.id===cur})[0],box=$('#dt');if(!k)return;
 var tt=Object.keys(k.them||{});var them=tt.length?'<div class="sec"><h3>Thông tin từ file</h3><div class="kv">'+tt.map(function(x){return '<span>'+esc(x)+'</span><b>'+esc(k.them[x])+'</b>'}).join('')+'</div></div>':'';
 var card=box.querySelector('.card');if(!card)return;
 if(!k.thieu){if(them)card.insertAdjacentHTML('beforeend',them);return}
 var t=task(k);
 card.innerHTML='<div class="hd2"><button class="xb mb lui" id="bk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Quay lại</button><div style="flex:1"><h2>'+esc(k.ten)+'</h2><div class="hint">'+esc(VX[k.vx][0])+(k.mui?' · mũi '+k.mui:'')+'</div></div><span class="tg t-warn">Cần bổ sung</span></div>'+
  (k.xong?'<div class="hint">Đã đóng.</div>':'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><b style="word-break:break-all">Mã KH: '+esc(k.lcv)+'</b><button class="lnk" id="cma"><i class="ei e-copy"></i>Chép mã</button></div><div class="hint">'+esc(t.why)+' Tra mã này trên hệ thống công ty rồi điền vào đây.</div>'+
  '<label class="f">Tên khách hoặc tên bé<input id="bsten" autocomplete="off"></label><label class="f">Số điện thoại<input id="bssdt" inputmode="tel" autocomplete="off"></label><label class="f">Tên phụ huynh (không bắt buộc)<input id="bsph" autocomplete="off"></label><button class="btn" id="bsluu">Lưu thông tin</button>'+
  '<details class="sec"><summary style="min-height:40px;cursor:pointer;font-weight:700">Không tìm thấy khách</summary><label class="f">Đã tra ở đâu (ít nhất 10 ký tự)<input id="ktn" autocomplete="off"></label><button class="btn o" id="ktluu">Đóng: không tìm thấy</button></details>')+them;
 var b;if((b=$('#bk')))b.onclick=function(){back(k.id)};
 if((b=$('#cma')))b.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(k.lcv).catch(function(){});toast('Đã chép Mã KH.')};
 if((b=$('#bsluu')))b.onclick=function(){var me_=this;me_.disabled=true;goi('u_kc_bo_sung',{p_ma_kc:k.ma,p_ho_ten:$('#bsten').value,p_sdt:$('#bssdt').value,p_phu_huynh:$('#bsph').value,p_req:rid()}).then(function(){toast('Đã lưu. Giờ gọi hoặc nhắn được.');taiDs()},function(e){me_.disabled=false;loi(e)})};
 if((b=$('#ktluu')))b.onclick=function(){var me_=this;me_.disabled=true;goi('u_kc_khong_thay',{p_ma_kc:k.ma,p_ghi_chu:$('#ktn').value,p_req:rid()}).then(function(){toast('Đã đóng khách này.');taiDs()},function(e){me_.disabled=false;loi(e)})}};
/* bỏ các chữ "demo" còn sót trên màn khi chạy thật */
var task00=task0;task0=function(k){var t=task00(k);t.why=t.why.replace('(khoảng cách minh họa)','(dự kiến, kiểm tra lại phác đồ trước khi nhắc)');return t};
var cards1=cards;cards=function(k,t,step){return cards1(k,t,step).map(function(c){c.sub=String(c.sub||'').replace(' (demo tạm)','');return c})};
var fullView0=fullView;fullView=function(text,title){fullView0(text,title);var all=document.querySelectorAll('.mm .cp');var b=all[all.length-1];if(b)b.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(text).catch(function(){});toast('Đã chép tin.')}};
var qt=document.querySelectorAll('.cs-rule p')[1];if(qt)qt.textContent='Mẫu tin lấy theo nhóm vaccine từ kho Nhắc mũi, Khách cũ và CSKH sau tiêm. Đọc lại tin trước khi gửi.';
$('#fn').placeholder='Ví dụ: Bé Nguyễn Gia An';$('#fph').placeholder='Ví dụ: Chị Hạnh';$('#flcv').placeholder='Mã khách Long Châu';
K=[];cur=null;$('#dt').innerHTML='<div class="cs-empty">Chọn một khách ở danh sách.</div>';drawL();chk();
var HIEN=!!(window.frameElement&&window.frameElement.hasAttribute('data-kcf'));
window.KCLIVE.tat=function(){return TAT};/* 16/12: Quản lý khách cũ dùng lại số đã tải */window.KCLIVE.ready=taiDs(1);
/* 15/12: khung được giữ sẵn khi chuyển menu; quay lại sau 5 phút (ASM 30 giây) thì đọc lại danh sách, vừa ghi thì đọc lại ngay (đang mở hộp ghi, đang gõ, hoặc đang xem một khách trên điện thoại thì để nguyên) */
var lucTai=Date.now();window.KCLIVE.moi=function(){var a=document.activeElement;if(dangGhi||document.querySelector('.mm')||(innerWidth<960&&cur!==null)||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))||Date.now()-lucTai<(ME.vai_tro==='ASM'?30000:300000)||(P.ranh&&!P.ranh()))return;lucTai=Date.now();window.KCLIVE.ready=taiDs(1)};
/* mở đúng khách, đúng mục hoặc đúng ngày khi bấm từ màn khác. 19/12: gọi được cả khi khung đã giữ sẵn (trước đây chỉ chạy lúc khung mới tải nên bấm một khách lại ra khách đầu danh sách) */
window.KCLIVE.loc=function(){var ma=P.KCMA||'',x=P.KCLOC;P.KCMA='';P.KCLOC=null;if(!ma&&!x)return;
 if(x&&x.nap){window.KCLIVE.nap(true);if(x.tep)docTep(x.tep);return}
 if(x&&x.chia){moChia(x.cd||'');return}
 window.KCLIVE.ready.then(function(){CDL='';Q='';$('#cs-q').value='';cur=null;$('#dt').classList.remove('open');if(innerWidth<960)$('#dt').hidden=true;
  if(ma){raNgay('all');var k=tim(ma);drawL();if(k)openK(k.id);return}
  if(x.ngay){chonNgay(x.ngay);return}raNgay(x.f||'can');drawL();window.scrollTo(0,0)})};
setTimeout(function(){if(HIEN&&(P.KCMA||P.KCLOC))window.KCLIVE.loc()});

/* ---------- khách để chung: chờ nhận ---------- */
FL.splice(2,0,['cho','Chờ nhận']);var pickC=pick;pick=function(a,f){return a.k.cho?f==='cho':f==='cho'?false:pickC(a,f)};
var drawDC=drawD;drawD=function(){drawDC();var k=K.filter(function(k){return k.id===cur})[0],box=$('#dt');if(!k)return;
 var nguon=[['Kênh',k.kenh],['Shop nguồn',k.goc],['Người cọc',k.coc]].filter(function(x){return x[1]});
 var ng=nguon.length?'<div class="sec"><h3>Nguồn khách</h3><div class="kv">'+nguon.map(function(x){return '<span>'+x[0]+'</span><b>'+esc(x[1])+'</b>'}).join('')+'</div></div>':'';
 var card=box.querySelector('.card');if(!card)return;
 if(!k.cho){if(ng)card.insertAdjacentHTML('beforeend',ng);return}
 var cung=K.filter(function(x){return x.cho&&(x.ma===k.ma||(k.lcv&&x.lcv===k.lcv))}),them=Object.keys(k.them||{});
 card.innerHTML='<div class="hd2"><button class="xb mb lui" id="bk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Quay lại</button><div style="flex:1"><h2>'+esc(k.ten)+'</h2><div class="hint">'+esc(VX[k.vx][0])+(k.mui?' · mũi '+k.mui:'')+'</div></div><span class="tg t-warn">Chờ nhận</span></div>'+
  '<div class="hint" style="margin:6px 0">Chưa ai chăm khách này. Bấm Nhận thì khách về danh sách của anh/chị'+(cung.length>1?' (cả '+cung.length+' việc cùng mã khách)':'')+'.</div><button class="btn" id="nhanbtn">Nhận khách</button>'+ng+
  (them.length?'<div class="sec"><h3>Thông tin từ file</h3><div class="kv">'+them.map(function(x){return '<span>'+esc(x)+'</span><b>'+esc(k.them[x])+'</b>'}).join('')+'</div></div>':'');
 var b;if((b=$('#bk')))b.onclick=function(){back(k.id)};
 $('#nhanbtn').onclick=function(){var me_=this;me_.disabled=true;goi('u_kc_nhan',{p_ma_kcs:cung.map(function(x){return x.ma}),p_req:rid()}).then(function(){toast('Đã nhận. Khách nằm trong danh sách của anh/chị.');flt='all';taiDs()},function(e){me_.disabled=false;loi(e);taiDs()})}};

/* ---------- lọc và hiện chủ đề ở "Chăm sóc của tôi" ---------- */
var CDL='',NG='';   /* NG: ngày đang lọc (khối cuối tệp) */
$('#fl').insertAdjacentHTML('beforebegin','<label class="f" id="cdloc" hidden style="margin-bottom:8px">Chủ đề<select id="cdls"></select></label>');
var listCD=list;list=function(){var a=listCD();return CDL?a.filter(function(x){return CDL==='-'?!x.k.cd:x.k.cd===CDL}):a};
/* 16/12 (anh Hải: Khách cũ đơ): tra khách theo mã một lần cho mỗi lần vẽ, thay vì dò cả danh sách cho từng dòng */
function theoId(){var M={};K.forEach(function(k){M[k.id]=k});return M}
var drawLCD=drawL;drawL=function(){
 var dem={},trong=0;K.forEach(function(k){if(k.cd){dem[k.cd]=dem[k.cd]||[k.tcd||k.cd,0];dem[k.cd][1]++}else trong++});
 var ma=Object.keys(dem).sort(function(a,b){return dem[a][0].localeCompare(dem[b][0],'vi')});
 if(CDL&&(CDL==='-'?!trong:!dem[CDL]))CDL='';
 $('#cdloc').hidden=!ma.length;
 $('#cdls').innerHTML='<option value="">Tất cả chủ đề ('+K.length+')</option>'+ma.map(function(m){return '<option value="'+esc(m)+'">'+esc(dem[m][0])+' ('+dem[m][1]+')</option>'}).join('')+(ma.length&&trong?'<option value="-">Chưa gắn chủ đề ('+trong+')</option>':'');
 $('#cdls').value=CDL;
 drawLCD();
 $('#cnt').textContent=listCD().filter(function(x){return pick(x,'can')}).length;
 var M=theoId();[].forEach.call(document.querySelectorAll('#ls [data-i]'),function(e){var k=M[e.dataset.i],r=e.querySelector('.r3');if(k&&k.tcd&&r)r.insertAdjacentHTML('afterbegin','<span class="tg t-teal"><i class="ei e-tag"></i>'+esc(k.tcd)+'</span>')})};
$('#cdls').onchange=function(){CDL=this.value;cur=null;drawL()};
var drawDCD=drawD;drawD=function(){drawDCD();var k=K.filter(function(k){return k.id===cur})[0],h=$('#dt .hd2');if(k&&k.tcd&&h)h.insertAdjacentHTML('afterend','<div style="margin:2px 0 6px"><span class="tg t-teal"><i class="ei e-tag"></i>Chủ đề: '+esc(k.tcd)+'</span></div>')};

/* ---------- trạng thái chăm sóc hiện rõ trên thẻ và chi tiết (anh Hải 13/12: ghi lần 1 xong không thấy gì, hoàn tất thì tìm không ra) ---------- */
/* Đã ghi một lần trong hôm nay (máy chủ không cho ghi thêm lần nữa): hôm nay không nằm trong "Cần làm", giống cách làm ở cọc */
var taskH=task;task=function(k){var t=taskH(k);return k.xong||k.bs||k.hen||k.ngayGhi!==HOMNAY?t:{s:15,g:t.g,tag:t.tag,cls:'ok',why:t.why}};
/* "Đang chăm" và "Đã xong" đứng ngay sau "Cần làm" để thấy được trên điện thoại */
FL.splice(FL.map(function(f){return f[0]}).indexOf('xong'),1);FL.splice(1,0,['dang','Đang chăm'],['xong','Đã xong']);
var pickD=pick;pick=function(a,f){return f==='dang'?!a.k.cho&&!a.k.xong&&a.k.lan>0:pickD(a,f)};
/* màn điện thoại hẹp: thu gọn để ba mục đầu nằm trọn một hàng */
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:360px){#p2 .chips{gap:3px}#p2 .chip{padding:0 5px;font-size:12px}#p2 .chip em{margin-left:2px;padding:0 4px}}</style>');
var TEN_KQ={ON:'Ổn, không phản ứng',NHE:'Phản ứng nhẹ, đã dặn theo dõi',NANG:'Phản ứng cần bác sĩ',HEN_TIEM:'Hẹn qua tiêm',DY:'Đồng ý, chưa chốt ngày',CAN_NHAC:'Còn cân nhắc',HOAN:'Đang ốm, hoãn tiêm',DA_TIEM:'Đã tiêm tại Long Châu',NOI_KHAC:'Tiêm nơi khác',TU_CHOI:'Không muốn tiêm',HOI:'Cần bác sĩ tư vấn thêm',HEN_LAI:'Hẹn liên hệ lại',SAI_SO:'Sai số, không đúng người',CHUA_PH:'Khách chưa trả lời',KHONG_GUI:'Không gửi được',KHONG_NGHE:'Không nghe máy',BAN:'Máy bận',HET:'Không phản hồi sau 3 lần',KHONG_THAY:'Không tìm thấy khách'};
function trangThai(k){var h=k.his&&k.his[0]&&k.his[0].lan===k.lan?k.his[0]:null;   /* lịch sử đúng lần hiện tại mới dùng */
 if(k.xong)return '✓ Đã hoàn tất'+(k.kq?' · '+(TEN_KQ[k.kq]||k.kq):'')+(k.xongLuc?' · '+gio(k.xongLuc):'');
 if(!(k.lan>0))return '';
 return (k.ngayGhi===HOMNAY?'✓ Đã chăm hôm nay':'Đang chăm')+(h?' · lần '+h.lan+': '+h.kq+' · '+h.gio:' · đã ghi '+k.lan+'/3 lần')}
function mau(k){return k.xong||k.ngayGhi===HOMNAY?'#146767':'var(--mut)'}
/* Kết quả lần gần nhất nằm trong chi tiết từng khách: lấy dần cho các thẻ đang hiện (tối đa 10, chỉ đọc) */
var dangLay=false;
function lay(a){if(dangLay||!a.length)return;dangLay=true;var i=0;(function buoc(){var k=a[i++];if(!k){dangLay=false;veDong(a);return}k._lay=1;nap(k).then(buoc,function(){dangLay=false})})()}
/* 16/12: lấy xong 10 khách thì chỉ sửa đúng 10 thẻ đó; trước đây vẽ lại cả danh sách rồi lại lấy 10 khách tiếp, lặp tới hết danh sách nên máy đơ liên tục */
function veDong(a){a.forEach(function(x){var k=tim(x.ma),e=k&&document.querySelector('#ls [data-i="'+k.id+'"]');if(!e||k.cho)return;var o=e.querySelector('[data-tt]'),s=trangThai(k);if(o)o.remove();if(s)e.insertAdjacentHTML('beforeend','<div data-tt style="margin-top:6px;font-size:13px;font-weight:700;color:'+mau(k)+'">'+esc(s)+'</div>')})}
var drawLT=drawL;drawL=function(){drawLT();var thieu=[],M=theoId();
 [].forEach.call(document.querySelectorAll('#ls [data-i]'),function(e){var k=M[e.dataset.i];if(!k||k.cho)return;var s=trangThai(k);if(!s)return;
  e.insertAdjacentHTML('beforeend','<div data-tt style="margin-top:6px;font-size:13px;font-weight:700;color:'+mau(k)+'">'+esc(s)+'</div>');
  if(!k.xong&&!(k.his&&k.his[0]&&k.his[0].lan===k.lan)&&!k._lay)thieu.push(k)});
 if(HIEN)lay(thieu.slice(0,10))};
var drawDT=drawD;drawD=function(){drawDT();var k=K.filter(function(k){return k.id===cur})[0],h=$('#dt .hd2');if(!k||k.cho||!h)return;var s=trangThai(k);
 if(s)h.insertAdjacentHTML('afterend','<div style="margin:8px 0;padding:10px 12px;border-radius:12px;background:var(--nhat,#eef8f7);font-weight:700;color:'+mau(k)+'">'+esc(s)+(k.xong?'<div style="font-weight:500;margin-top:2px">Khách này nằm ở mục "Đã xong".</div>':'')+'</div>')};

/* ---------- ASM tải Excel dữ liệu đã nạp ---------- */
function ngayVN(s){return s?String(s).slice(0,10).split('-').reverse().join('/'):''}
function lucVN(t){if(!t)return '';var v=VN(t);return ngayVN(v)+' '+v.slice(11,16)}
var COT_XUAT=[['Mã KH',function(x){return x.ma_lcv},14],['Họ tên',function(x){return x.ho_ten},24],['Số điện thoại',function(x){return x.sdt},14],['Phụ huynh',function(x){return x.phu_huynh},18],['Chủ đề',function(x){return x.chu_de},22],['Nhóm việc',function(x){return TEN_NHOM[x.nhom]||x.nhom},12],['Vaccine',function(x){return x.vaccine},28],['Mũi',function(x){return x.mui},6],['Đã tiêm/mua',function(x){return x.loai==='mua'?'Đã mua':'Đã tiêm'},12],['Ngày tiêm/mua',function(x){return ngayVN(x.ngay)},14],['Ngày hẹn',function(x){return ngayVN(x.ngay_hen)},12],
 ['Mã shop',function(x){return x.ma_shop},9],['Shop chăm',function(x){return x.shop},28],['Người chăm',function(x){return x.nguoi_cham||(x.shop?'Chờ nhận':'Chưa chia')},22],['Kênh nguồn',function(x){return x.kenh},16],['Shop nguồn',function(x){return x.shop_goc},24],['Người cọc',function(x){return x.nguoi_coc},20],['Tình trạng',function(x){return x.trang_thai==='XONG'?'Đã đóng':'Đang mở'},11],['Số lần đã ghi',function(x){return x.so_lan},12],
 ['Kết quả gần nhất',function(x){return x.ket_qua},24],['Ghi chú kết quả',function(x){return x.ghi_chu_kq},30],['Lúc ghi',function(x){return lucVN(x.luc_kq)},16],['Người ghi',function(x){return x.nguoi_ghi},20],['Hẹn liên hệ lại',function(x){return lucVN(x.hen_luc)},16],['Số lần gọi, nhắn',function(x){return x.so_lan_lien_he},14],['Ghi chú khách',function(x){return x.ghi_chu_khach},24]];
function taiExcel(ds,ten,nut){var chu=nut.textContent;nut.disabled=true;nut.textContent='Đang tạo file…';var xong=function(){nut.disabled=false;nut.textContent=chu};
 xlsxLib(function(){goi('u_kc_xuat',{p_ma_kcs:ds.map(function(x){return x.ma_kc})}).then(function(a){
   var them=[];a.forEach(function(x){Object.keys(x.them||{}).forEach(function(c){if(them.indexOf(c)<0)them.push(c)})});
   var dong=[COT_XUAT.map(function(c){return c[0]}).concat(them.map(function(c){return 'File: '+c}))].concat(a.map(function(x){return COT_XUAT.map(function(c){var v=c[1](x);return v==null?'':v}).concat(them.map(function(c){return (x.them||{})[c]||''}))}));
   var ws=XLSX.utils.aoa_to_sheet(dong);ws['!cols']=COT_XUAT.map(function(c){return {wch:c[2]}}).concat(them.map(function(){return {wch:18}}));
   var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Khách cũ');XLSX.writeFile(wb,ten.replace(/[\\\/:*?"<>|]/g,' ')+'.xlsx');xong();toast('Đã tải '+a.length+' khách, cả khách đã đóng. File có số điện thoại, giữ cẩn thận.')},function(e){xong();loi(e)})})}
var TEN_NHOM={CUM:'Cúm',GOI:'Nối gói','6IN1':'6 trong 1'};

/* ---------- dấu nhỏ (24/12, anh Hải: màn nhiều chữ thì rối): đỏ = trùng, vàng = lưu ý, xám = xem thêm. Rê chuột hoặc chạm thì khung nổi hiện tại chỗ ---------- */
var MEO={},MEOV={},MT=null;
function dau(k,kieu,ten,html){MEO[k]=html;return '<button type="button" class="dm'+(kieu?' '+kieu:'')+'" data-meo="'+esc(k)+'" aria-expanded="false" aria-label="'+esc(ten)+'">'+(kieu?'!':'i')+'</button>'}
function dongMeo(){if(!MT)return;clearTimeout(MT.h);MT.el.remove();MT.nut.setAttribute('aria-expanded','false');MT=null}
function moMeo(nut,ghim){if(MT&&MT.nut===nut){MT.ghim=MT.ghim||ghim;clearTimeout(MT.h);return}
 dongMeo();var el=document.createElement('div'),r=nut.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;el.className='mt';el.setAttribute('role','status');el.innerHTML=MEO[nut.dataset.meo]||'';document.body.appendChild(el);
 var b=el.getBoundingClientRect(),duoi=h-r.bottom,len=duoi<b.height+16&&r.top>duoi;el.style.left=Math.max(12,Math.min(r.left+r.width/2-28,w-b.width-12))+'px';el.style.maxHeight=Math.max(120,(len?r.top:duoi)-20)+'px';if(len)el.style.bottom=h-r.top+8+'px';else el.style.top=r.bottom+8+'px';
 nut.setAttribute('aria-expanded','true');MT={el:el,nut:nut,ghim:ghim}}
document.addEventListener('click',function(e){var t=e.target,n=t.closest&&t.closest('[data-meo]');if(n){e.preventDefault();if(MT&&MT.nut===n&&MT.ghim)dongMeo();else moMeo(n,true);return}
 if(!MT)return;var v=MT.el.contains(t)&&t.closest('[data-meov]');if(v){dongMeo();MEOV[v.dataset.meov]()}else if(!MT.el.contains(t))dongMeo()});
document.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse')return;var n=e.target.closest&&e.target.closest('[data-meo]');if(n)moMeo(n,false);else if(MT&&MT.el.contains(e.target))clearTimeout(MT.h);else if(MT&&!MT.ghim){clearTimeout(MT.h);MT.h=setTimeout(dongMeo,220)}});
document.addEventListener('keydown',function(e){if(!MT)return;if(e.key==='Escape'){var n=MT.nut;dongMeo();n.focus()}else if(e.key==='Tab'&&!e.shiftKey&&document.activeElement===MT.nut){var b=MT.el.querySelector('button');if(b){e.preventDefault();b.focus()}}});
document.addEventListener('scroll',function(e){if(MT&&!MT.el.contains(e.target))dongMeo()},true);
window.addEventListener('resize',dongMeo);

/* ---------- ASM, Quản lý: phân công khách cũ ----------
   30/12 (anh Hải: chữ "Nhập tay, chỉ định" lẫn với việc phân công; gợi ý phải ưu tiên khách cũ của chính Shop đó, gom theo Shop cho dễ tích; thao tác kéo dài):
   bên trái là kho còn lại theo chủ đề, bên phải là MỘT bảng Shop rồi tới người, ô tích và số khách nằm cùng dòng. Nhập một khách và nạp file để riêng. */
if(ME.vai_tro!=='NHAN_VIEN'){
 var LA_ASM=ME.vai_tro==='ASM',MODE=1,NUT_LUI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Quay lại';
 $('#m2').insertAdjacentHTML('afterend','<button aria-pressed="false" id="m3">Phân công</button>');
 $('#file').insertAdjacentHTML('afterend','<div id="chia" hidden></div>');
 var H2=$('#p1>h2'),H2C=H2.textContent;if(LA_ASM)$('#p1').classList.add('asm');
 $('#p1').insertAdjacentHTML('afterbegin','<div class="pcd" id="pcd" hidden><button type="button" class="xb lui" id="pcl">'+NUT_LUI+'</button><h2></h2><span id="pcn"><button type="button" class="btn o sm" id="pc1">Nhập 1 khách</button><button type="button" class="btn o sm" id="pc2">Nạp file</button></span></div>');
 /* 01/01 (anh Hải): ASM có hai việc riêng, chia khách còn trong kho và giao lại khách đã giao. TL: phần lọc của Giao lại; CGS: cách gợi ý số khách mỗi người */
 var TIEP=function(){return LA_ASM&&XEM==='tiep'},TL={nh:{knm:1},lau:0,lan:null},CGS=[{cach:'du',du:30,them:20},{cach:'them',du:30,them:20}],cg=function(){return CGS[TIEP()?1:0]},MOL={};
 /* SOG: số khách gõ tay của từng người. CH: người tích tay (1), bỏ tay (0). QUA: khách của Shop chưa có nhân viên giao qua Shop nào */
 var trongLoc=function(){return {cd:'',kenh:'',goc:'',nhom:'',ai:LA_ASM?(TIEP()?'':'Chưa chia'):'Chờ nhận'}},LOC=trongLoc(),TICH={},SOG={},CH={},QUA={},MOS={},LTH=false,KTM=false;
 var setM3=function(m){MODE=m;$('#manual').hidden=m!==1;$('#file').hidden=m!==2;$('#chia').hidden=m!==3;if($('#fcsb'))$('#fcsb').hidden=m!==1;$('#app').classList.toggle('pc',m===3&&!NAPM);[1,2,3].forEach(function(i){$('#m'+i).setAttribute('aria-pressed',m===i)});
  if(LA_ASM){$('#pcd').hidden=!!NAPM;$('#pcl').hidden=m===3;$('#pcn').hidden=m!==3;$('#pcd h2').textContent=m===1?'Nhập 1 khách':'Phân công khách cũ'}else{H2.textContent=m===3?'Phân công khách cũ':H2C;$('#p1>.sub').hidden=m===3}};
 /* đổi phần khách đang chọn thì bỏ số gõ tay, khách tích riêng; người đã bỏ tích (nghỉ phép...) vẫn nhớ */
 var doiPhan=function(){TL.giu=null;TL.giuSo=0;SOG={};TICH={};VG='bo'};
 var vaoChia=function(){setM3(3);loiTai='';veChia();taiDs(1);taiPhu()};
 var moChia=function(cd){XEM='chia';LOC=trongLoc();if(cd)LOC.cd=cd;doiPhan();vaoChia();window.scrollTo(0,0)};
 $('#m1').onclick=function(){setM3(1)};$('#m2').onclick=function(){setM3(2)};$('#m3').onclick=vaoChia;$('#pcl').onclick=vaoChia;$('#pc1').onclick=function(){setM3(1);window.scrollTo(0,0)};$('#pc2').onclick=function(){if(P.ASM&&P.ASM.napMo)P.ASM.napMo('K')};
 if(LA_ASM)setM3(3);
 /* khung giữ sẵn mở đúng màn này thì mới tải kho chưa chia */
 var tabPc=tab;tab=function(i){tabPc(i);if(i===1&&MODE===3&&!NAPM&&dangPc())vaoChia()};
 var chuaChia=function(x){return !x.ma_tk_cham&&!x.id_shop&&!x.nhan_them};
 var gia={cd:function(x){return x.ten_chu_de||'Chưa gắn chủ đề'},kenh:function(x){return x.kenh||''},goc:function(x){return x.shop_goc||''},nhom:function(x){return x.loai_file||''},ai:function(x){return x.ma_tk_cham||(chuaChia(x)?'Chưa chia':'Chờ nhận')}};
 var tenAi=function(v){return v==='Chưa chia'?'Kho chưa giao':v==='Chờ nhận'?'Để chung, chờ nhận':tenNv(v)},nguoiGiu=function(){return LOC.ai&&LOC.ai!=='Chưa chia'&&LOC.ai!=='Chờ nhận'?LOC.ai:''};
 var khop=function(x){return Object.keys(LOC).every(function(f){return !LOC[f]||gia[f](x)===LOC[f]})};
 var locRa=function(){return TAT.filter(function(x){return x.trang_thai==='MO'&&khop(x)})};
 /* một khách có thể có nhiều việc (nhiều mũi): gom lại để luôn về cùng một người. Xếp theo ngày hẹn gần trước */
 var NH={},SX=new Intl.Collator('vi');
 var nhomKhach=function(){if(TIEP())return nhomTiep();var ky=JSON.stringify(LOC);if(NH.t===TAT&&NH.ky===ky)return NH.a;var m={},a=[];locRa().forEach(function(x){var k=x.ma_lcv||x.ma_kc;if(!m[k]){m[k]={khoa:k,dau:x,ds:[]};a.push(m[k])}m[k].ds.push(x)});
  var s=function(g){return [g.dau.ngay_hen||'9999',g.dau.shop_goc||'',g.dau.ho_ten||g.khoa].join('|')};
  a.forEach(function(g){g.s=s(g)});a.sort(function(p,q){return SX.compare(p.s,q.s)});NH={t:TAT,ky:ky,a:a};return a};
 var daTich=function(ds){return ds.filter(function(g){return TICH[g.khoa]})};
 var dungDe=function(ds){var t=daTich(ds);return t.length?t:ds};   // chưa tích ai thì tính cả danh sách đang lọc
 var maKc=function(ds){return [].concat.apply([],ds.map(function(g){return g.ds.map(function(x){return x.ma_kc})}))};
 var bangKhach=function(){
  var ds=nhomKhach(),V=vuongDs(ds),q='',hien=100,viec=maKc(ds).length,dauKh=function(g){var n=soLan(g),v=V[g.khoa],c=n>1||(n&&chuaChia(g.dau))?'Đã chia '+n+' lần.':'';return v||c?' '+dau('kh'+g.khoa,v?'d':'v',v?'Vì sao trùng':'Đã chia mấy lần',[v?esc(chuVuong(v))+'.':'',c].filter(Boolean).join('<br>')):''},sachTruoc=function(a){if(VG!=='bo')return a;var s=a.filter(function(g){return !V[g.khoa]});return s.length?s:a};
  var d=moBang(dauBang('Tích chọn khách')+'<input type="search" data-tim autocomplete="off" placeholder="Tìm tên, số điện thoại, mã KH" aria-label="Tìm khách" style="margin-top:10px">'+
    '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn o sm" data-het style="flex:1">Tích tất cả</button><button type="button" class="btn o sm" data-khong style="flex:1">Bỏ tích</button></div>'+
    '<div style="display:flex;gap:8px;margin-top:8px"><input type="number" inputmode="numeric" min="1" data-soluong placeholder="Số khách" aria-label="Số khách muốn tích" style="flex:1;min-width:0;width:auto"><button type="button" class="btn o sm" data-dau>Tích từ đầu</button></div>',
    '<div data-tong style="font-weight:800;margin-bottom:8px"></div><div style="display:flex;gap:8px">'+(LA_ASM?'<button type="button" class="btn o xau" data-go style="flex:1;padding:0 6px">Xoá</button>':'')+'<button type="button" class="btn" data-dong style="flex:1">Xong</button></div>');
  var giua=d.querySelector('[data-giua]');
  /* 30/12 (anh Hải): xoá, thu hồi từng dòng hoặc phần đã tích, xong thì vẫn ở lại danh sách */
  var go=function(a){if(a.length)bangGo(coGiao(a),a,function(t){toast(t);a.forEach(function(g){delete TICH[g.khoa]});LS.luc=0;taiDs().then(function(){ds=nhomKhach();V=vuongDs(ds);viec=maKc(ds).length;ve()}).then(taiPhu,taiPhu)},true)};
  var timThay=function(){return !q?ds:ds.filter(function(g){return g.ds.some(function(x){return boDau([x.ho_ten,x.sdt,x.ma_lcv,x.shop_goc,x.vaccine].join(' ')).indexOf(q)>=0})})};
  var dem=function(){var x=d.querySelector('[data-go]'),c=daTich(ds);if(x){x.disabled=!c.length;x.textContent=coGiao(c.length?c:ds)?'Thu hồi, xoá':'Xoá'}d.querySelector('[data-tong]').textContent='Đã tích '+sv(daTich(ds).length)+' / '+sv(ds.length)+' khách'+(viec>ds.length?' ('+sv(viec)+' việc)':'')};
  var ve=function(){var cuon=giua.scrollTop,a=timThay();
   giua.innerHTML=a.slice(0,hien).map(function(g){var x=g.dau;return '<label style="display:flex;gap:10px;align-items:center;min-height:56px;border-bottom:1px solid var(--line);padding:6px 0"><input type="checkbox" data-khoa="'+esc(g.khoa)+'"'+(TICH[g.khoa]?' checked':'')+' style="width:20px;height:20px;min-height:0;flex:none"><span style="min-width:0"><b>'+esc(x.ho_ten||('Chưa có tên · '+x.ma_lcv))+'</b>'+(g.ds.length>1?' <span class="hint">· '+g.ds.length+' việc</span>':'')+dauKh(g)+'<br><span class="hint">'+[x.ngay_hen?'hẹn '+ngayVN(x.ngay_hen):'',LOC.goc?'':x.shop_goc,x.vaccine,LOC.ai?'':tenAi(gia.ai(x))].filter(Boolean).map(esc).join(' · ')+'</span></span>'+(LA_ASM?'<button type="button" class="xk" data-go1="'+esc(g.khoa)+'" aria-label="Thu hồi, xoá '+esc(x.ho_ten||x.ma_lcv)+'" title="Thu hồi, xoá"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>':'')+'</label>'}).join('')+
     (a.length>hien?'<button type="button" class="btn o" data-them style="margin:10px 0">Xem thêm ('+(a.length-hien)+' khách nữa)</button>':'')||'<div class="hint" style="padding:16px 0">Không có khách nào khớp.</div>';
   giua.scrollTop=cuon;dem()};
  d.addEventListener('click',function(e){var b=e.target.closest('[data-dong],[data-het],[data-khong],[data-dau],[data-them],[data-go],[data-go1]');if(b&&(b.hasAttribute('data-go')||b.hasAttribute('data-go1'))){e.preventDefault();var m=b.getAttribute('data-go1');go(m===null?daTich(ds):ds.filter(function(g){return g.khoa===m}));return}if(e.target===d||(b&&b.hasAttribute('data-dong'))){d.remove();SOG={};veChia();return}if(!b)return;
   if(b.hasAttribute('data-het'))sachTruoc(timThay()).forEach(function(g){TICH[g.khoa]=1});
   else if(b.hasAttribute('data-khong'))TICH={};
   else if(b.hasAttribute('data-dau')){var n=parseInt(d.querySelector('[data-soluong]').value,10);if(!(n>0)){toast('Gõ số khách muốn tích.');return}TICH={};sachTruoc(timThay()).slice(0,n).forEach(function(g){TICH[g.khoa]=1})}
   else hien+=100;
   ve()});
  giua.addEventListener('change',function(e){var k=e.target.getAttribute('data-khoa');if(k===null)return;if(e.target.checked)TICH[k]=1;else delete TICH[k];dem()});
  d.querySelector('[data-tim]').oninput=function(){q=boDau(this.value.trim());hien=100;giua.scrollTop=0;ve()};
  ve()};
 /* ASM thu hồi về kho, xoá (ẩn, khôi phục được) khách đã giao. Mặc định chừa khách đã có người gọi, ghi kết quả hoặc nhân viên tự nhập (Hải 19/12) */
 var loi35=function(e){if(/could not find|schema cache/i.test((e&&e.message)||''))toast('Chưa dùng được: máy chủ chưa chạy bản SQL 035.');else loi(e)};
 var khoiThu=function(ds,chon){if(!LA_ASM)return '';
  var co=chon.length||TIEP()||Object.keys(LOC).some(function(f){return LOC[f]&&!(f==='ai'&&LOC.ai==='Chưa chia')}),t=co?dungDe(ds):[],nt=t.filter(function(g){return g.ds.some(function(x){return !chuaChia(x)})}).length;
  return '<div class="vkm"><button type="button" class="btn o" id="cdthu"'+(nt?'':' disabled')+'>Thu hồi '+(nt?sv(nt)+' khách ':'')+'về kho</button>'+(nt?'':'<p class="hint">Muốn thu hồi thì sang mục Giao lại.</p>')+
   '<button type="button" class="btn o xau" id="cdxoa"'+(t.length?'':' disabled')+'>Xoá '+(t.length?sv(t.length)+' ':'')+'khách</button>'+(t.length?'':'<p class="hint">Muốn xoá thì chọn chủ đề, lọc hoặc tích khách trước.</p>')+'<button type="button" class="btn o" id="cddaxoa">Khách đã xoá, khôi phục</button></div>'};
 var coGiao=function(a){return a.some(function(g){return g.ds.some(function(x){return !chuaChia(x)&&x.trang_thai!=='XONG'})})};
 var bangGo=function(thu,ds,xong,hai){var ca=!!hai&&ds.length===1,v=null,dang=false,ids=maKc(ds),doi=hai&&coGiao(ds);
  var d=moBang(dauBang(hai?ds.length===1?esc(ds[0].dau.ho_ten||ds[0].dau.ma_lcv):sv(ds.length)+' khách đã tích':thu?'Thu hồi về kho chưa chia':'Xoá khách')+(doi?'<div style="display:flex;gap:8px;margin-top:10px">'+[[1,'Thu hồi về kho'],[0,'Xoá']].map(function(x){return '<button type="button" class="btn sm'+(x[0]==!!thu?'':' o')+'" data-kieu="'+x[0]+'" aria-pressed="'+(x[0]==!!thu)+'" style="flex:1">'+x[1]+'</button>'}).join('')+'</div>':''),'<button type="button" class="btn" data-lam disabled'+(thu?'':' style="background:var(--bad);border-color:var(--bad)"')+'>Đang đếm…</button>'),giua=d.querySelector('[data-giua]'),nut=d.querySelector('[data-lam]');
  var so=function(){return v?ca?v.tat:v.chua:0},ten=function(){nut.textContent=(thu?'Thu hồi ':'Xoá ')+so()+' khách';nut.disabled=dang||!so()};
  var ve=function(){var giu=(v.da_lam||0)+(v.tu_nhap||0),y=giua.querySelector('[data-ly]'),ly=y?y.value:'';
   giua.innerHTML='<p style="margin:12px 0 8px">'+(thu?'Khách rời khỏi màn của nhân viên và về kho để chia lại. Lịch sử gọi, nhắn vẫn giữ.':'Khách biến mất khỏi màn của nhân viên và mọi danh sách. Xoá nhầm thì khôi phục được.')+'</p>'+
    v.ai.map(function(a){var n=ca?a.tat:a.chua;return n?'<div style="display:flex;gap:10px;min-height:40px;align-items:center;border-bottom:1px solid var(--line)"><span style="flex:1;min-width:0">'+esc(a.ten)+'</span><b>'+n+' khách</b></div>':''}).join('')+
    (giu?'<label style="display:flex;gap:10px;align-items:flex-start;padding:12px 0"><input type="checkbox" data-ca'+(ca?' checked':'')+' style="width:20px;height:20px;min-height:0;flex:none;margin-top:2px"><span><b>'+(thu?'Thu hồi':'Xoá')+' cả '+giu+' khách nhân viên đã làm'+(v.tu_nhap?' hoặc tự nhập':'')+'</b><br><span class="hint">'+[v.da_lam?v.da_lam+' khách đã có người gọi, nhắn hoặc ghi kết quả':'',v.tu_nhap?v.tu_nhap+' khách nhân viên tự nhập':''].filter(Boolean).join(', ')+'.'+(thu?'':' Xoá thì phần việc này không còn tính trong tiến độ.')+'</span></span></label>':'')+
    (v.o_kho?'<p class="hint" style="margin:8px 0">'+v.o_kho+' khách đã ở sẵn trong kho, không cần thu.</p>':'')+
    (thu?'':'<label class="f" style="margin-top:8px">Lý do xoá (bắt buộc)<input data-ly maxlength="150" autocomplete="off" placeholder="Ghi hoặc chọn bên dưới"></label><div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">'+['Nạp nhầm file','Trùng khách','Data chạy thử','Khách yêu cầu'].map(function(x){return '<button type="button" class="btn o sm" data-ldo style="flex:none;min-height:40px;padding:0 10px;font-size:13px">'+x+'</button>'}).join('')+'</div>');
   y=giua.querySelector('[data-ly]');if(y)y.value=ly;ten()};
  goi('u_kc_xem_thu',{p_ma_kcs:ids,p_thu:thu}).then(function(r){v=r;ve()},function(e){d.remove();loi35(e)});
  giua.addEventListener('change',function(e){if(e.target.hasAttribute('data-ca')){ca=e.target.checked;ve()}});
  d.addEventListener('click',function(e){if(dang)return;if(e.target===d||e.target.closest('[data-dong]')){d.remove();return}var ld=e.target.closest('[data-ldo]');if(ld){giua.querySelector('[data-ly]').value=ld.textContent;return}var kieu=e.target.closest('[data-kieu]');if(kieu){if(+kieu.dataset.kieu!=thu){d.remove();bangGo(!thu,ds,xong,hai)}return}if(!e.target.closest('[data-lam]'))return;
   var y=giua.querySelector('[data-ly]'),ly=y?y.value.trim():'';if(!thu&&ly.length<5){toast('Ghi lý do xoá, ít nhất 5 ký tự.');y.focus();return}
   /* mỗi phần tối đa 1.000 khách, không cắt đôi một khách; các phần của một lần xoá chung một mã đợt để khôi phục một lượt */
   dang=true;nut.disabled=true;nut.textContent=thu?'Đang thu hồi…':'Đang xoá…';var phan=[],da=0,dot=null;for(var i=0;i<ds.length;i+=1000)phan.push(maKc(ds.slice(i,i+1000)));
   phan.reduce(function(p,m){return p.then(function(){return goi(thu?'u_kc_thu':'u_kc_xoa_loat',thu?{p_ma_kcs:m,p_ca_da_lam:ca,p_req:rid()}:{p_ma_kcs:m,p_ca_da_lam:ca,p_ly_do:ly,p_dot:dot,p_req:rid()}).then(function(r){da+=r.khach;dot=r.dot||dot})})},Promise.resolve()).then(function(){d.remove();xong((thu?'Đã thu hồi ':'Đã xoá ')+da+' khách.')},function(e){d.remove();if(da)xong(((e&&e.message)||'Lỗi giữa chừng')+' · mới '+(thu?'thu hồi ':'xoá ')+da+' khách, làm lại cho phần còn lại.');else loi35(e)})})};
 var bangDaXoa=function(xong){var d=moBang(dauBang('Khách đã xoá'),''),giua=d.querySelector('[data-giua]'),ds=[];giua.innerHTML='<p class="hint" style="padding:12px 0">Đang tải…</p>';
  goi('u_kc_dot_xoa',{}).then(function(a){ds=a||[];giua.innerHTML=ds.map(function(x,i){return '<div style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:10px 0"><span style="flex:1;min-width:0"><b>'+x.khach+' khách</b> · '+ngayVN(x.luc)+' '+x.luc.slice(11,16)+'<br><span class="hint">'+esc(x.ly_do)+'</span></span><button type="button" class="btn o sm" data-kp="'+i+'">Khôi phục</button></div>'}).join('')||'<p class="hint" style="padding:12px 0">Chưa xoá khách nào.</p>'},function(e){d.remove();loi35(e)});
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-dong]')){d.remove();return}var b=e.target.closest('[data-kp]');if(!b)return;var x=ds[b.dataset.kp];
   P.hoi('Khôi phục '+x.khach+' khách?\nKhách về lại đúng người đang chăm lúc xoá.',{ok:'Khôi phục'}).then(function(y){if(!y)return;b.disabled=true;b.textContent='Đang khôi phục…';
   goi('u_kc_khoi_phuc',{p_dot:x.dot,p_req:rid()}).then(function(r){d.remove();xong('Đã khôi phục '+r.khach+' khách.'+(r.con?' '+r.con+' việc đã được up lại nên giữ bản mới.':''))},function(e){b.disabled=false;b.textContent='Khôi phục';loi(e)})})})};
 /* ---------- 24/12 (anh Hải: chia thêm mà không thấy đã chia gì, chia mấy lần, có trùng không): tình hình chủ đề, khách vướng, gợi ý, lịch sử, khách trùng ----------
    Tính trên danh sách đã tải sẵn, không hỏi máy chủ thêm. Riêng lịch sử có ngày giờ lấy từ SQL 046; máy chủ chưa có thì hiện phần đang giữ. */
 var XEM='chia',VG='bo',MUC='50',PH={},COC={luc:0,dt:{}},LS={luc:0,lan:null},LSF={cd:'',ng:''},NK={},TR={loai:'ma',tich:{},giu:{},hien:20},CM={},VC={},VN_={};
 var sv=function(n){return Number(n||0).toLocaleString('vi-VN')},tenNv=function(m){var a=((P.D&&P.D.acc)||{})[m];return (a&&a.ho_ten)||(LS.ten&&LS.ten[m])||m||'Chưa rõ'},shopNv=function(m){var a=((P.D&&P.D.acc)||{})[m];return a&&a.id_shop&&P.shopName?P.shopName(a.id_shop)||'':''};
 var khoaK=function(x){return x.ma_lcv||x.ma_kc},ngayGio=function(t){var v=VN(t);return v.slice(8,10)+'/'+v.slice(5,7)+' '+v.slice(11,16)};
 var daLam=function(x){return x.so_lan>0||x.trang_thai==='XONG'||!!x.hen_luc||!!(NK.co&&NK.co[x.ma_kc])};
 var chuTt=function(x){return x.trang_thai==='XONG'?'đã xong':x.hen_luc?'có hẹn '+ngayVN(VN(x.hen_luc).slice(0,10)):daLam(x)?'đang chăm':'chưa làm'};
 /* đang gõ, đang mở ô chọn thì đợi, không vẽ đè lên tay người dùng */
 var veLai=function(){var box=$('#chia'),e=document.activeElement;if(!box||box.hidden)return;if(MT){clearTimeout(veLai.h);veLai.h=setTimeout(veLai,1500);return}if(e&&box.contains(e)&&/^(INPUT|SELECT)$/.test(e.tagName)&&e.type!=='radio'&&e.type!=='checkbox'){clearTimeout(veLai.h);veLai.h=setTimeout(veLai,1500);return}veChia()};
 var taiPhu=function(){
  if(P.KCHD)P.KCHD().then(function(a){if(a===NK.a)return;var co={},gan={};(a||[]).forEach(function(h){if(h.huy)return;if(h.kieu==='KQ')co[h.ma_kc]=1;if(!gan[h.ma_kc])gan[h.ma_kc]=h});NK={a:a,co:co,gan:gan};veLai()},function(){});
  if(ME.vai_tro==='ASM'&&P.rest&&Date.now()-COC.luc>600000){COC.luc=Date.now();P.VXCOC.tai(ME.ma_tk,P.rpc,P.rest).then(function(r){var dt={};r.phieu.forEach(function(c){var d=String(r.sdt[c.ma_coc]||'').replace(/\D/g,'');if(d&&c.trang_thai==='MO')dt[d]=c.nguoi_nhap});COC.dt=dt;veLai()},function(){COC.luc=0})}
  if(!LS.dang&&(!LS.lan||Date.now()-LS.luc>60000)){LS.dang=true;goi('u_kc_chia_ls',{}).then(function(r){var kieu={},dem={},nh={};r.lan.forEach(function(l){kieu[l[0]]=l[2]});r.nhieu.forEach(function(x){nh[x[0]]=1;dem[x[0]]=x[1].filter(function(i){return kieu[i]!=='THU'}).length});LS={luc:Date.now(),lan:r.lan,ten:r.ten,dem:dem,nhieu:nh};veLai()},function(e){LS={luc:Date.now(),lan:null,thieu:/could not find|schema cache|does not exist/i.test((e&&e.message)||''),loi:(e&&e.message)||'Không tải được lịch sử.'};veLai()})}};
 /* tra nhanh, dựng một lần cho mỗi danh sách: khách theo mã, theo số điện thoại, và số của từng chủ đề (đếm KHÁCH, không đếm việc). Còn việc trong kho thì tính là còn lại, giao hết việc mới là đã giao: đúng bằng số khách ở phần chia */
 var chiMuc=function(){if(CM.t===TAT&&CM.nk===NK.a)return CM;var m={},dt={},nh=[],vt={},cd={},T0={kho:0,cho:0,giao:0,nua:0,vg:0,vk:0};   /* nua: đã giao một phần, còn việc trong kho; vg, vk: số VIỆC đã giao, còn kho (cách đếm của Tổng quan) */
  TAT.forEach(function(x){if(x.trang_thai==='HUY')return;var k=khoaK(x);if(vt[k]===undefined){vt[k]=nh.length;nh.push([])}nh[vt[k]].push(x);
   if(x.trang_thai!=='MO'||!x.ma_tk_cham)return;(m[k]=m[k]||[]).push(x);if(x.sdt)(dt[x.sdt]=dt[x.sdt]||[]).push(x)});
  nh.forEach(function(ds){var da={};ds.forEach(function(x){var t=gia.cd(x),o=da[t]=da[t]||{};if(x.ma_tk_cham){o.giao=x.ma_tk_cham;if(daLam(x))o.lam=1;if(x.trang_thai==='XONG')o.xong=(o.xong||0)+1;else o.mo=1}else if(x.trang_thai==='XONG'){o.xong=(o.xong||0)+1}else if(chuaChia(x))o.kho=1;else o.cho=1});
   Object.keys(da).forEach(function(t){var o=da[t],c=cd[t]=cd[t]||{ten:t,kho:0,cho:0,giao:0,lam:0,xong:0,ng:{}};if(o.kho)c.kho++;else if(o.cho)c.cho++;else if(o.giao)c.giao++;
    if(o.giao){if(o.lam)c.lam++;if(o.xong&&!o.mo)c.xong++;var g=c.ng[o.giao]=c.ng[o.giao]||{n:0,lam:0};g.n++;if(o.lam)g.lam++}});
   var L=Object.keys(da).map(function(t){return da[t]}),co=function(k){return L.some(function(o){return o[k]})},gi=co('giao');if(co('kho')){T0.kho++;if(gi)T0.nua++}else if(co('cho'))T0.cho++;else if(gi)T0.giao++;ds.forEach(function(x){if(x.ma_tk_cham)T0.vg++;else if(x.trang_thai==='MO'&&chuaChia(x))T0.vk++})});
  return CM={t:TAT,nk:NK.a,ma:m,dt:dt,nh:nh,cd:cd,tat:T0}};
 var DLC={},demLoc=function(){var tl=TIEP(),ky=tl+JSON.stringify(LOC);if(DLC.t===TAT&&DLC.ky===ky)return DLC.v;var F=Object.keys(gia),v={};F.forEach(function(f){v[f]={}});
  chiMuc().nh.forEach(function(ds,i){ds.forEach(function(x){if(tl&&!x.ma_tk_cham)return;var g={},lech='',so=0;F.forEach(function(f){g[f]=gia[f](x);if(LOC[f]&&g[f]!==LOC[f]){so++;lech=f}});if(so>1)return;
   F.forEach(function(f){if((so&&f!==lech)||!g[f])return;var o=v[f][g[f]]=v[f][g[f]]||{n:0,i:-1};if(x.trang_thai==='MO'&&o.i!==i){o.i=i;o.n++}})})});
  DLC={t:TAT,ky:ky,v:v};return v};
 /* khách vướng: chia tiếp thì hai người cùng gọi một khách */
 var ganNhat=function(a){return a.slice().sort(function(p,q){var x=((NK.gan||{})[p.ma_kc]||{}).luc||'',y=((NK.gan||{})[q.ma_kc]||{}).luc||'';return x<y?1:x>y?-1:0})[0]};
 var vuongDs=function(ds){if(VC.ds===ds&&VC.c===COC.dt&&VC.nk===NK.a)return VC.o;var i=chiMuc(),o={};ds.forEach(function(g){var h=!LOC.ai&&!g.m&&g.ds.filter(function(x){return x.ma_tk_cham})[0],a,d=g.dau.sdt;
   if(h){o[g.khoa]={l:'giu',m:h.ma_tk_cham,x:h};return}
   a=(i.ma[g.khoa]||[]).filter(function(x){return g.ds.indexOf(x)<0});if(a.length){a=ganNhat(a);o[g.khoa]={l:'ma',m:a.ma_tk_cham,x:a};return}
   if(d&&COC.dt[d]){o[g.khoa]={l:'coc',m:COC.dt[d]};return}
   a=(d&&i.dt[d]||[]).filter(function(x){return khoaK(x)!==g.khoa});if(a.length){a=ganNhat(a);o[g.khoa]={l:'dt',m:a.ma_tk_cham,x:a}}});
  VC={ds:ds,c:COC.dt,nk:NK.a,o:o};return o};
 var LV={giu:'đã giao trong chính phần đang chọn',ma:'đang có người chăm ở chủ đề khác',coc:'đang có phiếu cọc chưa xong',dt:'trùng số điện thoại với khách đang có người chăm'};
 var chuVuong=function(v){return (v.l==='giu'?'Đang do ':v.l==='ma'?'Chủ đề khác đang do ':v.l==='coc'?'Có phiếu cọc của ':'Trùng số điện thoại, đang do ')+tenNv(v.m)+(v.l==='ma'||v.l==='dt'?' ('+gia.cd(v.x)+')':'')};
 var phanChia=function(){var het=nhomKhach(),ds=dungDe(het),V=vuongDs(het),r={sach:[],vg:[],ve:{},nve:0,dem:{}},co={};DSNV.forEach(function(a){co[a.ma_tk]=1});
  ds.forEach(function(g){var v=V[g.khoa];if(v){r.vg.push(g);var d=r.dem[v.l]=r.dem[v.l]||{n:0,ng:{}};d.n++;d.ng[v.m]=(d.ng[v.m]||0)+1}if(!v||VG==='van'){r.sach.push(g);return}
   if(VG==='ve'&&co[v.m]&&!g.ds.every(function(x){return x.ma_tk_cham===v.m})){(r.ve[v.m]=r.ve[v.m]||[]).push(g);r.nve++}});return r};
 var soLan=function(g){return Math.max.apply(null,g.ds.map(function(x){return LS.dem&&LS.dem[x.ma_kc]!==undefined?LS.dem[x.ma_kc]:x.ma_tk_cham&&x.nguon==='TEP'?1:0}))};
 var kheo=function(ng,toi){var k=Object.keys(ng).sort(function(a,b){return ng[b]-ng[a]});return k.slice(0,toi).map(function(m){return esc(tenNv(m))+' '+sv(ng[m])}).join(', ')+(k.length>toi?' và '+(k.length-toi)+' người nữa':'')};
 var theXem=function(){var n=trungDs('ma').length;return '<div class="seg nho" role="group" aria-label="Xem gì">'+(LA_ASM?[['chia','Chia <span class="cbf">khách </span>mới'],['tiep','Giao lại']]:[['chia','Chia khách']]).concat([['ls','Lịch sử'],['tr','Trùng'+(n?' '+sv(n):'')]]).map(function(x){return '<button type="button" data-xem="'+x[0]+'" aria-pressed="'+(XEM===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'};
 var lanCuoi=function(ten){if(!LS.lan)return null;var ma=TAT.filter(function(x){return gia.cd(x)===ten})[0];ma=(ma&&ma.chu_de)||'';return gomLan(LS.lan.filter(function(l){return l[6]===ma&&/GIAO|TEP|CHUNG/.test(l[2])}))[0]||null};
 /* còn lại = chưa giao cho ai. Quản lý không thấy kho của ASM nên phần còn lại là khách để chung, chờ nhận */
 var conLai=function(c){return LA_ASM?c.kho:c.kho+c.cho},tongKh=function(c){return c.giao+c.kho+c.cho},thanhKh=function(c){var t=tongKh(c)||1;return '<span class="tb" role="img" aria-label="Đã giao '+Math.round(c.giao/t*100)+' phần trăm"><i style="width:'+c.giao/t*100+'%"></i>'+(LA_ASM&&c.cho?'<i class="ch" style="width:'+c.cho/t*100+'%"></i>':'')+'</span>'};
 var giaoAi=function(ten,c){var k=Object.keys(c.ng).sort(function(a,b){return c.ng[b].n-c.ng[a].n}),l=lanCuoi(ten);
  return dau('cd','','Đang giao cho ai, lần chia gần nhất','<table>'+k.slice(0,8).map(function(m){return '<tr><td>'+esc(tenNv(m))+'</td><td>'+sv(c.ng[m].n)+' khách</td><td>đã làm '+sv(c.ng[m].lam)+'</td></tr>'}).join('')+'</table>'+(k.length>8?'<div>và '+(k.length-8)+' người nữa</div>':'')+(l?'<div>Chia gần nhất: '+(l.luc?ngayGio(l.luc):'chưa rõ ngày')+', '+sv(l.so)+' khách.</div>':'')+'<button type="button" class="lnk" data-meov="ls">Xem lịch sử</button>')};
 var tinhHinh=function(){var C=chiMuc(),T=C.tat,cd=C.cd,a=Object.keys(cd).sort(SX.compare),viec=T.vg+T.vk>tongKh(T);
  return '<section class="card kt" aria-label="Khách còn lại theo chủ đề">'+(viec?'<span class="kti">'+dau('dem','','Cách đếm','Ở đây đếm theo <b>khách</b>. Một khách có thể có nhiều việc (nhiều mũi, nhiều chủ đề), nên cộng các chủ đề lớn hơn tổng.'+(LA_ASM?'<br>Tổng quan đếm theo <b>việc</b>: đã giao '+sv(T.vg)+', còn '+sv(T.vk)+'.':'')+(T.nua?'<br>'+sv(T.nua)+' khách mới giao một phần, vẫn tính là còn lại.':''))+'</span>':'')+'<button type="button" class="kt0" data-cdc="" aria-pressed="'+!LOC.cd+'"><span class="ktn"><b>'+sv(conLai(T))+'</b> khách chưa giao</span><span class="hint">trên tổng '+sv(tongKh(T))+' khách cũ</span>'+thanhKh(T)+'<span class="ktl"><span><i></i>Đã giao <b>'+sv(T.giao)+'</b></span>'+(LA_ASM&&T.cho?'<span><i class="ch"></i>Chờ nhận <b>'+sv(T.cho)+'</b></span>':'')+'<span><i class="cl"></i>Còn lại <b>'+sv(conLai(T))+'</b></span></span></button>'+
   (a.length?'<table class="ktb'+(LOC.cd&&!KTM?' chon':'')+'"><thead><tr><th>Chủ đề</th><th>Tổng</th><th>Đã giao</th><th>Còn lại</th></tr></thead><tbody>'+a.map(function(t){var c=cd[t],on=LOC.cd===t;
     return '<tr data-cdc="'+esc(t)+'"'+(on?' class="on"':'')+'><td><button type="button" class="ktc" data-cdc="'+esc(t)+'" aria-pressed="'+on+'">'+esc(t)+'</button>'+thanhKh(c)+(on&&c.giao?'<small>đã làm '+sv(c.lam)+' '+giaoAi(t,c)+'</small>':'')+(LA_ASM&&c.cho?'<small>'+sv(c.cho)+' chờ nhận</small>':'')+'</td><td>'+sv(tongKh(c))+'</td><td>'+sv(c.giao)+'</td><td><b>'+sv(conLai(c))+'</b></td></tr>'}).join('')+'</tbody></table>'+(LOC.cd&&!KTM?'<button type="button" class="lnk ktm" id="ktm">Xem mọi chủ đề</button>':''):'')+'</section>'};
 var hopVuong=function(c){if(!c.vg.length)return '';
  return '<div class="vg">'+dau('vg','d','Trùng với ai','<table>'+['giu','ma','coc','dt'].filter(function(l){return c.dem[l]}).map(function(l){return '<tr><td><b>'+sv(c.dem[l].n)+'</b></td><td>'+LV[l]+': '+kheo(c.dem[l].ng,3)+'</td></tr>'}).join('')+'</table><button type="button" class="lnk" data-meov="vg">Xem khách</button>')+
   '<span><b>'+sv(c.vg.length)+' trùng</b>'+(VG==='van'?'':'<span class="cbf">, còn '+sv(c.sach.length)+'</span>')+'</span><select id="vgchon" aria-label="Khách trùng thì làm gì">'+[['bo','Không giao'],['ve','Về người đang chăm'],['van','Vẫn chia']].map(function(x){return '<option value="'+x[0]+'"'+(VG===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></div>'};
 var nhomGap=function(c){return c.sach.filter(function(g){var h=g.dau.ngay_hen;return h&&(new Date(h)-TD)/864e5<=7})};
 var diTruoc=function(c){if(daTich(nhomKhach()).length)return '';var a=nhomGap(c),qua=a.filter(function(g){return g.dau.ngay_hen<HOMNAY}).length;return a.length&&a.length<c.sach.length?'<div class="vgd">'+dau('gap','v','Vì sao gấp',[qua?'<b>'+sv(qua)+'</b> khách đã qua ngày hẹn':'',a.length>qua?'<b>'+sv(a.length-qua)+'</b> khách hẹn trong 7 ngày tới':''].filter(Boolean).join('<br>')+'<br>App đã xếp lên đầu.')+'<span><b>'+sv(a.length)+' gấp</b></span><button type="button" class="lnk" id="cdgap">Chỉ chia nhóm này</button></div>':''};
 /* việc đang có của từng người: Khách cũ + Data TCQG + Cọc, và tốc độ làm mỗi ngày trong 7 ngày gần nhất */
 var viecNg=function(){var E=null,N=null;try{E=P.VXTHEM&&P.VXTHEM();N=P.VXNS&&P.VXNS()}catch(e){}if(VN_.t===TAT&&VN_.nk===NK.a&&VN_.e===(E&&E.ds)&&VN_.du===!!(N&&N.du))return VN_.o;
  var o={},cua=function(m){return o[m]=o[m]||{kc:0,kcc:0,giu:0,chua:0,toc:0}},ngay={};
  chiMuc().nh.forEach(function(ds){var da={};ds.forEach(function(x){if(x.trang_thai==='MO'&&x.ma_tk_cham)da[x.ma_tk_cham]=da[x.ma_tk_cham]||daLam(x)});Object.keys(da).forEach(function(m){var c=cua(m);c.kc++;c.giu++;if(!da[m]){c.chua++;c.kcc++}})});
  if(E)E.ds.forEach(function(x){if(x.loai==='coc'&&x.ng&&x.tt!=='xong'&&x.tt!=='het'){var c=cua(x.ng);c.giu++;if(x.tt==='chua')c.chua++}});
  ((P.D&&P.D.turns)||[]).forEach(function(t){if(t.recipient_type!=='EMPLOYEE'||(t.trang_thai!=='DA_GIAO'&&t.trang_thai!=='DANG_XU_LY'))return;var c=cua(t.ma_tk_nhan);c.giu++;if(E&&E.tt&&E.tt[t.ma_luot]?E.tt[t.ma_luot]==='chua':t.trang_thai==='DA_GIAO')c.chua++});
  if(!(N&&N.du))(NK.a||[]).forEach(function(h){if(h.kieu==='KQ'&&!h.huy)((ngay[h.ma_tk]=ngay[h.ma_tk]||{})[VN(h.luc).slice(0,10)]=(ngay[h.ma_tk][VN(h.luc).slice(0,10)]||{}))[h.ma_kc]=1});
  DSNV.forEach(function(a){var c=cua(a.ma_tk),v=[];for(var i=1;i<7;i++){var n=N&&N.du?N.so(i,null,a.ma_tk):Object.keys(((ngay[a.ma_tk]||{})[VN(Date.now()-i*864e5).slice(0,10)])||{}).length;if(n)v.push(n)}var hn=N&&N.du?N.so(0,null,a.ma_tk):0;if(!v.length&&hn)v=[hn];c.toc=v.length?Math.max(1,Math.round(v.reduce(function(x,y){return x+y},0)/v.length)):0});
  VN_={t:TAT,nk:NK.a,e:E&&E.ds,du:!!(N&&N.du),o:o};return o};
 /* Khách cũ của Shop nào (Quản lý chỉ thấy khách Shop mình nên tính là một). Phần đã lọc: mỗi Shop có tổng bao nhiêu, đã giao, còn lại */
 var gocS=function(x){return LA_ASM?x.shop_cho||x.id_shop||'':ME.id_shop||''},tenS=function(s){return s?(P.shopName&&P.shopName(s))||s:'Chưa rõ Shop'};
 var phuShop=function(){var F=['cd','kenh','goc','nhom'].filter(function(f){return LOC[f]}),ky=F.map(function(f){return f+LOC[f]}).join('|');if(PH.t===TAT&&PH.nk===NK.a&&PH.ky===ky)return PH.o;var o={};
  chiMuc().nh.forEach(function(ds){var a=F.length?ds.filter(function(x){return F.every(function(f){return gia[f](x)===LOC[f]})}):ds,g=0,k=0,c=0;a.forEach(function(x){if(x.ma_tk_cham)g=1;else if(x.trang_thai==='MO'){if(chuaChia(x))k=1;else c=1}});if(!(g||k||c))return;
   var s=gocS(a[0]),p=o[s]=o[s]||{giao:0,kho:0,cho:0};if(k)p.kho++;else if(c)p.cho++;else p.giao++});
  PH={t:TAT,nk:NK.a,ky:ky,o:o};return o};
 /* chia đều n khách cho danh sách người, không ai vượt mức của mình; ai ít việc hơn nhận trước phần lẻ */
 var chiaDeu=function(ds,n){var a=ds.slice().sort(function(x,y){return x.ngay-y.ngay}),con=n;while(con>0&&(a=a.filter(function(x){return x.q<x.cap})).length){var p=Math.max(1,Math.floor(con/a.length));a.forEach(function(x){var t=Math.min(p,x.cap-x.q,con);x.q+=t;con-=t})}return n-con};
 var shopCua=function(g){var s=gocS(g.dau);return QUA[s]||s};
 /* Ai nhận bao nhiêu. Người của Shop nào nhận khách cũ của Shop đó; số gõ tay thì giữ nguyên; người được tích thêm ở Shop không có khách thì nhận phần các Shop kia còn dư */
 var tinhChia=function(){var c=phanChia(),V=viecNg(),PS=phuShop(),so={},S={},ids={},bo=nguoiGiu(),toc=DSNV.map(function(a){return (V[a.ma_tk]||{}).toc||0}).filter(Boolean).sort(function(a,b){return a-b}),chung=toc.length?toc[toc.length>>1]:15,ngay=MUC.charAt(0)==='d'?+MUC.slice(1):0;
  c.sach.forEach(function(g){var s=shopCua(g);so[s]=(so[s]||0)+1;ids[s]=1});Object.keys(PS).forEach(function(s){ids[s]=1});
  DSNV.forEach(function(a){if(a.ma_tk===bo)return;var s=a.id_shop||'';(S[s]=S[s]||[]).push(a);if(CH[a.ma_tk])ids[s]=1});
  var D=Object.keys(ids).map(function(s){var L=S[s]||[],kh=so[s]||0,coNv=L.some(function(a){return a.vai_tro!=='QUAN_LY'});
   return {id:s,ten:tenS(s),kh:kh,ps:PS[s]||{giao:0,kho:0,cho:0},nv:L.map(function(a){var v=V[a.ma_tk]||{giu:0,chua:0,toc:0},t=v.toc||chung,m=a.ma_tk,ql=a.vai_tro==='QUAN_LY',on=CH[m]!==undefined?!!CH[m]:kh>0&&(!ql||!coNv);
     return {m:m,ten:a.ho_ten,ql:ql,giu:v.giu,chua:v.chua,toc:t,uoc:!v.toc,ngay:v.chua/t,on:on,tay:on&&SOG[m]!==undefined,q:0,cap:LA_ASM?cg().cach==='het'?Infinity:cg().cach==='du'?Math.max(0,cg().du-(v.kcc||0)):cg().them:ngay?Math.max(0,Math.round(ngay*t-v.chua)):MUC==='het'?Infinity:+MUC}}).sort(function(x,y){return x.ql-y.ql||SX.compare(x.ten,y.ten)})}});
  var tong=c.sach.length,con=tong,tu=function(d){return d.nv.filter(function(x){return x.on&&!x.tay})};
  D.forEach(function(d){d.nv.forEach(function(x){if(x.tay){x.q=SOG[x.m];con-=x.q}})});var qua=Math.max(0,-con);con=Math.max(0,con);
  D.forEach(function(d){con-=chiaDeu(tu(d),Math.min(con,Math.max(0,d.kh-d.nv.reduce(function(s,x){return s+x.q},0))))});
  if(con)con-=chiaDeu([].concat.apply([],D.filter(function(d){return !d.kh}).map(tu)),con);
  /* giao lại: người đang giữ không nhận lại chính khách đó, nên số thật có thể ít hơn số chia đều */
  if(TIEP()&&!qua){D.forEach(function(d){d.q=d.nv.reduce(function(s,x){return s+x.q},0)});var P1=xepKhach({c:c,dong:D});con=tong;D.forEach(function(d){d.nv.forEach(function(x){x.q=(P1[x.m]||[]).length;con-=x.q})})}
  var ng=0;D.forEach(function(d){d.q=0;d.on=0;d.nv.forEach(function(x){d.q+=x.q;if(x.on)d.on++;if(x.q)ng++})});
  D.sort(function(a,b){return conLai(b.ps)-conLai(a.ps)||b.kh-a.kh||tongKh(b.ps)-tongKh(a.ps)||SX.compare(a.ten,b.ten)});
  return {c:c,dong:D,tong:tong+qua-con,con:con,qua:qua,nguoi:ng}};
 /* Khách nào về ai: mỗi Shop xoay vòng theo ngày hẹn để ai cũng có cả khách gấp lẫn khách hẹn xa. Phần nhiều hơn khách của Shop mình thì lấy khách của Shop không ai nhận trước, rồi tới khách dư của Shop khác */
 var xepKhach=function(T){var kho={},phan={},thieu=[],lay={},vong=function(ng,ds){var j=0,con=ng.reduce(function(s,x){return s+x.c},0),giu=[],lay1=function(g,x){x.c--;con--;(phan[x.m]=phan[x.m]||[]).push(g);lay[g.khoa]=1};
   ds.every(function(g){if(!con)return false;for(var k=0;k<ng.length;k++){var x=ng[(j+k)%ng.length];if(x.c&&x.m!==g.m){j=(j+k+1)%ng.length;lay1(g,x);return true}}giu.push(g);return true});
   /* còn chỗ nhưng chỉ còn đúng người đang giữ: đổi chéo với khách đã xếp cho người khác */
   giu.forEach(function(g){var x=ng.filter(function(x){return x.c})[0],y,i=-1;if(!x)return;ng.some(function(v){if(v.m===x.m||v.m===g.m)return false;var a=phan[v.m]||[];for(i=a.length-1;i>=0;i--)if(a[i].m!==x.m){y=v;return true}return false});if(!y)return;var g2=phan[y.m][i];phan[y.m][i]=g;lay[g.khoa]=1;lay1(g2,x)})},co={};
  T.c.sach.forEach(function(g){var s=shopCua(g);(kho[s]=kho[s]||[]).push(g)});
  T.dong.forEach(function(d){if(!d.q)return;co[d.id]=1;var ng=d.nv.filter(function(x){return x.q}).map(function(x){return {m:x.m,c:x.q}});vong(ng,kho[d.id]||[]);thieu=thieu.concat(ng.filter(function(x){return x.c}))});
  if(thieu.length){var du=T.c.sach.filter(function(g){return !lay[g.khoa]});vong(thieu,du.filter(function(g){return !co[shopCua(g)]}).concat(du.filter(function(g){return co[shopCua(g)]})))}
  return phan};
 var chuViec=function(x){return !x.chua?'hết việc':x.ngay<1?'chưa tới 1 ngày việc':'còn '+sv(Math.floor(x.ngay))+' ngày việc'},gop1k=function(v){return v>99999?'99999':v};
 var tenHai=function(t){var n=String(P.VXLT&&P.VXLT.shopNgan?P.VXLT.shopNgan(t):t).split(',')[0].trim();return '<span class="cbf">'+esc(t)+'</span><span class="cbs">'+esc(n||t)+'</span>'};
 var chuShop=function(d,n){if(LA_ASM){var qa=Object.keys(QUA).filter(function(s){return QUA[s]===d.id});return [TIEP()?'đang chọn '+sv(n)+' khách':'còn '+sv(n)+' khách cũ',d.ps.cho&&!TIEP()?sv(d.ps.cho)+' chờ nhận':'',d.nv.length?d.on?d.on+'/'+d.nv.length+' người nhận':'chưa chọn ai':'<span class="cbw">chưa có nhân viên</span>',d.q>d.kh?'lấy thêm '+sv(d.q-d.kh)+' của Shop khác':'',qa.length?'gồm khách '+qa.map(function(s){return esc(tenS(s))}).join(', '):''].filter(Boolean).join(' · ')}var tu=Object.keys(QUA).filter(function(s){return QUA[s]===d.id});return '<span class="cbs">còn <b>'+sv(n)+'</b> · </span>'+(!d.nv.length?'<span class="cbw">chưa có nhân viên</span>'+(LA_ASM&&d.ps.cho?' · '+sv(d.ps.cho)+' chờ nhận':''):[(d.on?d.on+'/'+d.nv.length+' người<span class="cbf"> nhận</span>':'<span class="cbf">'+d.nv.length+' người, </span>chưa chọn<span class="cbf"> ai</span>'),LA_ASM&&d.ps.cho?sv(d.ps.cho)+' chờ nhận':'',d.q>d.kh?'lấy thêm '+sv(d.q-d.kh)+' khách Shop khác':'',tu.length?'gồm khách '+tu.map(function(s){return tenHai(tenS(s))}).join(', '):''].filter(Boolean).join(' · '))},soCon=function(d,ch){return ch&&!TIEP()?conLai(d.ps):d.kh};
 var chuan=function(){return (LA_ASM?LOC.ai==='Chưa chia':LOC.ai==='Chờ nhận')&&!daTich(nhomKhach()).length};
 var bangChia=function(T){var ch=chuan(),mo=function(d){return d.id in MOS?MOS[d.id]:T.dong.length===1},coNg=T.dong.filter(function(d){return d.nv.length}),on=0,tat=0;coNg.forEach(function(d){on+=d.on;tat+=d.nv.length});
  return '<table class="cb"><thead><tr><th><span class="cbx"><input type="checkbox" id="cbhet" aria-label="Tích mọi Shop"'+(on?' checked':'')+'><span>Shop, người nhận'+(T.dong.length>1?'<button type="button" class="lnk" id="cbmo">'+(coNg.every(mo)?'Thu gọn':'Mở hết')+'</button>':'')+'</span></span></th><th class="an">Tổng khách</th><th class="an">Đã giao</th><th class="an">'+(ch?'Còn lại':'Đang chọn')+'</th><th>Nhận thêm</th></tr></thead><tbody>'+T.dong.map(function(d){var m=mo(d),n=soCon(d,ch);
   return '<tr class="sh'+(n||d.q?'':' z')+'"><td><span class="cbx">'+(d.nv.length?'<input type="checkbox" data-csh="'+esc(d.id)+'" aria-label="Chọn cả '+esc(d.ten)+'"'+(d.on?' checked':'')+'>':'<i class="cbk"></i>')+'<span>'+(d.nv.length?'<button type="button" class="cbt" data-cmo="'+esc(d.id)+'" aria-expanded="'+m+'">'+(m?'▾ ':'▸ ')+tenHai(d.ten)+'</button>':'<b>'+tenHai(d.ten)+'</b>')+'<small data-cgc="'+esc(d.id)+'">'+chuShop(d,n)+'</small></span></span></td><td class="an">'+sv(tongKh(d.ps))+'</td><td class="an">'+sv(d.ps.giao)+'</td><td class="an">'+sv(n)+'</td><td>'+
     (d.nv.length?'<input type="number" inputmode="numeric" min="0" max="99999" data-css="'+esc(d.id)+'" value="'+d.q+'" aria-label="Số khách cho '+esc(d.ten)+'">':QUA[d.id]?'<button type="button" class="lnk" data-cbo="'+esc(d.id)+'" title="Bấm để bỏ">qua '+tenHai(tenS(QUA[d.id]))+' ✕</button>':n?'<select data-cqua="'+esc(d.id)+'" aria-label="Khách của '+esc(d.ten)+' giao cho Shop nào"><option value="">Để lại kho</option>'+shops().filter(function(x){return x[0]!==d.id}).map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')+'</select>':'')+'</td></tr>'+
    (m?d.nv.map(function(x){MEO['g'+x.m]='<b>'+esc(x.ten)+'</b><br>'+(x.giu?'Chưa làm '+sv(x.chua)+' / '+sv(x.giu)+' khách đang giữ':'Chưa giữ khách nào')+'<br>'+(x.uoc?'Tạm tính ':'Làm ')+x.toc+' khách/ngày';
      var v='<button type="button" class="nd'+(x.ngay>=14?' lau':'')+'" data-meo="g'+esc(x.m)+'" aria-expanded="false">'+chuViec(x)+'</button>';
      return '<tr class="nv"><td><span class="cbx"><input type="checkbox" id="cn_'+esc(x.m)+'" data-cnv="'+esc(x.m)+'"'+(x.on?' checked':'')+'><span><label for="cn_'+esc(x.m)+'">'+esc(x.ten)+(x.ql?' <span class="hint">· Quản lý</span>':'')+'</label><small class="cbd">'+v+'</small></span></span></td><td class="an" colspan="2">'+(x.giu?'chưa làm '+sv(x.chua)+' / '+sv(x.giu)+' đang giữ':'chưa giữ khách nào')+'</td><td class="an">'+v+'</td><td><input type="number" inputmode="numeric" min="0" max="99999" data-cso="'+esc(x.m)+'" value="'+x.q+'" aria-label="Số khách cho '+esc(x.ten)+'"></td></tr>'}).join(''):'')}).join('')+'</tbody></table>'};
 var chuNut=function(T){var n=T.c.nve,t=T.tong;if(LA_ASM)return {nut:TIEP()?'Chuyển':'Giao',tat:!!T.qua||!(t+n),chinh:T.qua?'Gõ quá '+sv(T.qua)+' khách':t+n?(TIEP()?'Chuyển ':'Giao ')+sv(t+n)+' khách cho '+sv(T.nguoi+Object.keys(T.c.ve).filter(function(m){return !T.dong.some(function(d){return d.nv.some(function(x){return x.m===m&&x.q})})}).length)+' người':'Chưa giao ai',phu:T.qua?'Phần đang chọn có '+sv(T.c.sach.length)+' khách':'Còn trong nhóm này '+sv(T.con)};return {nut:T.qua?'Giao khách':t||n?(nguoiGiu()?'Chuyển ':'Giao ')+sv(t+n)+' khách':'Giao khách',tat:!!T.qua||!(t+n),
  chinh:T.qua?'<span class="cbw">Gõ quá '+sv(T.qua)+' khách</span>':t?'Cho '+sv(T.nguoi)+' người':n?'Về người đang chăm':'Chưa có ai nhận',phu:T.qua?'Phần đang chọn có '+sv(T.c.sach.length)+' khách.':(t&&n?'và '+sv(n)+' về người đang chăm · ':'')+(T.con?'để lại '+(LOC.ai==='Chưa chia'?'kho ':'')+sv(T.con)+' khách':t?'hết phần đang chọn':'')}};
 /* gõ số thì chỉ sửa các ô, dòng liên quan, không vẽ lại bảng (bàn phím điện thoại khỏi đóng) */
 /* giu: ô đang gõ dở thì để yên, không chép đè số lên */
 var veSo=function(giu){var box=$('#chia');if(!$('#cdgiao'))return;var T=tinhChia(),ch=chuan(),o,b=chuNut(T),dat=function(q,v){if((o=box.querySelector(q))&&o!==giu)o.value=v},tich=function(q,on,phan){if((o=box.querySelector(q))){o.checked=on;o.indeterminate=phan}},on=0,tat=0;
  T.dong.forEach(function(d){on+=d.on;tat+=d.nv.length;dat('[data-css="'+d.id+'"]',d.q);tich('[data-csh="'+d.id+'"]',d.on>0,d.on>0&&d.on<d.nv.length&&d.nv.some(function(x){return !x.on&&!x.ql}));if((o=box.querySelector('[data-cgc="'+d.id+'"]')))o.innerHTML=chuShop(d,soCon(d,ch));d.nv.forEach(function(x){dat('[data-cso="'+x.m+'"]',x.q);tich('[data-cnv="'+x.m+'"]',x.on,false)})});
  tich('#cbhet',on>0,T.dong.some(function(d){return d.kh&&d.nv.some(function(x){return !x.on&&!x.ql})}));$('#cdgiao').textContent=b.nut;$('#cdgiao').disabled=b.tat;$('#cdtong').innerHTML=b.chinh;$('#cdcon').textContent=b.phu;if((o=$('#cdxem')))o.disabled=b.tat;box.querySelectorAll('[data-cb="-5"]').forEach(function(e){var i=box.querySelector('[data-cso="'+e.dataset.k+'"]'),n=!(+i.value);e.disabled=n;e.parentNode.classList.toggle('co',!n);e.closest('tr').classList.toggle('tat',!box.querySelector('[data-cnv="'+e.dataset.k+'"]').checked)});$('#cblai').hidden=!Object.keys(SOG).length&&!Object.keys(CH).length&&!Object.keys(QUA).length};
 var ganPhu=function(box){var e;
  box.querySelectorAll('[data-xem]').forEach(function(b){b.onclick=function(){XEM=b.dataset.xem;if(LA_ASM&&(XEM==='chia'||XEM==='tiep')){LOC.ai=trongLoc().ai;doiPhan();CH={}}veChia();if(XEM==='ls'||(XEM==='tiep'&&!NK.a))taiPhu()}});
  MEOV.ls=function(){LSF={cd:LOC.cd,ng:''};XEM='ls';veChia();taiPhu();window.scrollTo(0,0)};
  MEOV.vg=function(){var V=vuongDs(nhomKhach());moDs('Khách trùng',phanChia().vg.map(function(g){return [g.dau,chuVuong(V[g.khoa])]}))};
  if((e=$('#vgchon')))e.onchange=function(ev){ev.stopPropagation();VG=this.value;SOG={};veChia()};
  if((e=$('#cdgap')))e.onclick=function(){TICH={};nhomGap(phanChia()).forEach(function(g){TICH[g.khoa]=1});SOG={};veChia()}};
 /* danh sách khách mở trong bảng: bấm tên là ra lịch sử chăm của khách đó */
 var moDs=function(ten,ds){var hien=60,d=moBang(dauBang(esc(ten))+'<div class="hint" style="margin-top:4px">'+sv(ds.length)+' khách, bấm tên xem lịch sử</div>',''),giua=d.querySelector('[data-giua]');
  var ve=function(){giua.innerHTML=ds.slice(0,hien).map(function(r){var x=r[0];return '<button type="button" class="dk" data-kh="'+esc(x.ma_kc)+'"><b>'+esc(x.ho_ten||('Chưa có tên · '+(x.ma_lcv||'')))+'</b><span class="hint">'+esc([gia.cd(x),x.ma_tk_cham?tenNv(x.ma_tk_cham):gia.ai(x),chuTt(x)].join(' · '))+'</span>'+(r[1]?'<span class="tg t-warn" style="white-space:normal">'+esc(r[1])+'</span>':'')+'</button>'}).join('')+(ds.length>hien?'<button type="button" class="btn o" data-them style="margin:10px 0">Xem thêm ('+sv(ds.length-hien)+' khách nữa)</button>':'')||'<p class="hint" style="padding:12px 0">Không có khách nào.</p>'};
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-dong]')){d.remove();return}if(e.target.closest('[data-them]')){hien+=200;ve();return}var b=e.target.closest('[data-kh]');if(b&&P.KSMO)P.KSMO(b.dataset.kh)});ve()};
 /* ---------- lịch sử chia: các dòng cùng người chia, cùng chủ đề, cách nhau dưới 3 phút là MỘT lần ---------- */
 var KIEU={GIAO:'giao',TEP:'giao khi nạp file',CHUNG:'để chung',THU:'thu về kho',NHAN:'nhân viên tự nhận'};
 var gomLan=function(a){var o=[],mo={};a.forEach(function(l){var t=l[1]?+new Date(l[1]):0,kg=[l[2],l[3],l[6]].join('|'),c=mo[kg];if(c&&c.kieu===l[2]&&c.nguoi===l[3]&&c.cd===l[6]&&Math.abs(c.t-t)<=180000&&(!!c.t===!!t)&&l[2]!=='NHAN'){c.ds.push(l);c.t=t}else{c={luc:l[1],t:t,kieu:l[2],nguoi:l[3],cd:l[6],ds:[l]};mo[kg]=c;o.push(c)}});
  o.forEach(function(c){c.so=c.giu=c.lam=c.xong=0;var ng={};c.ds.forEach(function(l){c.so+=l[7];c.giu+=l[8];c.lam+=l[9];c.xong+=l[10];ng[l[4]||l[5]||'']=1});c.ng=Object.keys(ng)});return o};
 /* máy chủ chưa có SQL 046: dựng tạm từ phần đang giữ, không có ngày giờ */
 var lanTam=function(){var o={},n=0;chiMuc().nh.forEach(function(ds){var da={};ds.forEach(function(x){if(!x.ma_tk_cham||x.nguon!=='TEP')return;var k=x.ma_tk_cham+'|'+(x.chu_de||'');if(da[k])return;da[k]=1;var l=o[k]=o[k]||['T'+(++n),null,'GIAO',null,x.ma_tk_cham,x.id_shop,x.chu_de||'',0,0,0,0];l[7]++;l[8]++;if(daLam(x))l[9]++;if(x.trang_thai==='XONG')l[10]++})});
  return Object.keys(o).map(function(k){return o[k]}).sort(function(a,b){return a[6]<b[6]?-1:a[6]>b[6]?1:b[7]-a[7]})};
 var tenCd=function(ma){if(!ma)return 'Chưa gắn chủ đề';var c=((P.D&&P.D.dm)||{})[ma];return (c&&c.ten)||ma};
 var veLs=function(box){var tam=!LS.lan,tat=tam?lanTam():LS.lan,cd={},ng={};tat.forEach(function(l){cd[tenCd(l[6])]=1;if(l[4])ng[l[4]]=tenNv(l[4])});
  if(LSF.cd&&!cd[LSF.cd])LSF.cd='';if(LSF.ng&&!ng[LSF.ng])LSF.ng='';
  var loc=tat.filter(function(l){return (!LSF.cd||tenCd(l[6])===LSF.cd)&&(!LSF.ng||l[4]===LSF.ng)}),G=gomLan(loc),giao=G.filter(function(g){return g.kieu==='GIAO'||g.kieu==='TEP'}),t=giao.reduce(function(s,g){s.so+=g.so;s.lam+=g.lam;return s},{so:0,lam:0}),nh=TAT.filter(function(x){return LS.dem&&LS.dem[x.ma_kc]>1&&(!LSF.cd||gia.cd(x)===LSF.cd)&&(!LSF.ng||x.ma_tk_cham===LSF.ng)});
  box.innerHTML=theXem()+(LS.dang&&tam?'<p class="hint">Đang tải lịch sử…</p>':tam?'<div class="note">'+(LS.thieu||!LS.loi?'<b>Chưa có ngày giờ.</b> Dưới đây là phần từng người đang giữ. Ngày giờ, số lần chia và khách đã thu hồi sẽ hiện khi bật phần ghi lịch sử trên máy chủ (SQL 046).':esc(LS.loi))+'</div>':'')+
   '<div class="two"><label class="f">Chủ đề<select id="lscd"><option value="">Tất cả</option>'+Object.keys(cd).sort().map(function(c){return '<option'+(LSF.cd===c?' selected':'')+' value="'+esc(c)+'">'+esc(c)+'</option>'}).join('')+'</select></label><label class="f">Người nhận<select id="lsng"><option value="">Tất cả</option>'+Object.keys(ng).sort(function(a,b){return SX.compare(ng[a],ng[b])}).map(function(m){return '<option'+(LSF.ng===m?' selected':'')+' value="'+esc(m)+'">'+esc(ng[m])+'</option>'}).join('')+'</select></label></div>'+
   (giao.length?'<div class="vgd" style="margin:0 0 10px"><span><b>'+sv(t.so)+' khách</b>, làm '+Math.round(t.lam/(t.so||1)*100)+'%</span>'+(nh.length?'<button type="button" class="lnk" id="lsnh">'+sv(nh.length)+' chia nhiều lần</button>':'')+'</div>':'')+
   (G.map(function(g){var la=g.kieu==='GIAO'||g.kieu==='TEP',mo=G.length<4;return '<details class="lc"'+(mo?' open':'')+'><summary><span class="lct"><b>'+esc(tenCd(g.cd))+'</b><b class="mui">'+sv(g.so)+' khách</b></span><span class="lct hint"><span>'+(g.luc?ngayGio(g.luc)+' · ':'')+(la?(tam?'chưa có ngày giờ':g.ng.length+' người'):KIEU[g.kieu])+'</span><span>'+(la?'đã làm '+sv(g.lam):g.kieu==='CHUNG'?'chờ nhận '+sv(g.giu):'')+'</span></span>'+
      (la?'<span class="bar"><i style="width:'+g.lam/(g.so||1)*100+'%"></i></span>':'')+'</summary>'+(tam?'':'<div class="hint" style="margin-bottom:6px">'+esc([g.nguoi&&g.kieu!=='NHAN'?tenNv(g.nguoi)+' '+KIEU[g.kieu]:'',la?'xong '+sv(g.xong):'',la?'còn giữ '+sv(g.giu):''].filter(Boolean).join(' · '))+'</div>')+
      g.ds.map(function(l){return '<div class="gyd"><span><b>'+esc(l[4]?tenNv(l[4]):g.kieu==='THU'?'Về kho chưa chia':'Để chung')+'</b><br><span class="hint">'+sv(l[7])+' khách'+(g.kieu==='THU'?'':(l[4]&&l[8]===l[7]?'':', '+(l[4]?'còn giữ ':'chờ nhận ')+sv(l[8]))+', đã '+(l[4]?'làm ':'nhận ')+sv(l[9]))+'</span></span><button type="button" class="lnk" data-lan="'+esc(l[0])+'">Xem</button></div>'}).join('')+'</details>'}).join('')||'<div class="cs-empty">Chưa chia lần nào.</div>');
  ganPhu(box);$('#lscd').onchange=function(){LSF.cd=this.value;veChia()};$('#lsng').onchange=function(){LSF.ng=this.value;veChia()};
  if($('#lsnh'))$('#lsnh').onclick=function(){moDs('Khách đã chia từ 2 lần',nh.map(function(x){return [x,'đã chia '+LS.dem[x.ma_kc]+' lần']}))};
  box.querySelectorAll('[data-lan]').forEach(function(b){b.onclick=function(){var l=tat.filter(function(l){return String(l[0])===b.dataset.lan})[0],ten=(l[4]?tenNv(l[4]):'Khách')+' · '+tenCd(l[6])+(l[5]&&P.shopName&&P.shopName(l[5])?' · '+P.shopName(l[5]):'');
   if(tam){moDs(ten,TAT.filter(function(x){return x.ma_tk_cham===l[4]&&(x.chu_de||'')===l[6]&&x.nguon==='TEP'}).map(function(x){return [x]}));return}
   b.disabled=true;goi('u_kc_chia_ct',{p_ids:[l[0]]}).then(function(a){b.disabled=false;var m={};a.forEach(function(k){m[k]=1});moDs(ten,TAT.filter(function(x){return m[x.ma_kc]}).map(function(x){return [x,l[4]&&x.ma_tk_cham!==l[4]?(x.ma_tk_cham?'Nay do '+tenNv(x.ma_tk_cham):'Nay ở kho'):'']}))},function(e){b.disabled=false;loi(e)})}})};
 /* ---------- khách trùng: một khách (hoặc một số điện thoại) đang có từ hai người chăm. App không tự chuyển, anh/chị chọn người giữ ---------- */
 var TRC={},trungDs=function(loai){var i=chiMuc();if(TRC.i!==i)TRC={i:i};if(TRC[loai])return TRC[loai];var o=[],m=loai==='ma'?i.ma:i.dt;Object.keys(m).forEach(function(k){var ng={},kh={};m[k].forEach(function(x){(ng[x.ma_tk_cham]=ng[x.ma_tk_cham]||[]).push(x);kh[khoaK(x)]=1});if(Object.keys(ng).length<2||(loai==='dt'&&Object.keys(kh).length<2))return;
   var g=(NK.gan||{}),luc=function(t){return ng[t].map(function(x){return (g[x.ma_kc]||{}).luc||''}).sort().pop()},ds=Object.keys(ng).sort(function(a,b){var p=luc(a),q=luc(b);return p<q?1:p>q?-1:ng[b].length-ng[a].length});o.push({k:k,ng:ng,ds:ds,goi:ds.filter(function(t){return ng[t].some(daLam)}).length})});
  return TRC[loai]=o.sort(function(a,b){return b.goi-a.goi})};
 var veTr=function(box){var A=trungDs('ma'),B=trungDs('dt'),L=TR.loai==='ma'?A:B,co={};DSNV.forEach(function(a){co[a.ma_tk]=1});var giu=function(g){var c=TR.giu[g.k];return c&&g.ng[c]&&co[c]?c:g.ds.filter(function(t){return co[t]})[0]};
  var tich=L.filter(function(g){return TR.tich[g.k]&&giu(g)});
  box.innerHTML=theXem()+'<div class="chips" style="align-items:center">'+[['ma','Cùng khách',A],['dt','Cùng số ĐT',B]].map(function(x){return '<button type="button" class="chip" data-trl="'+x[0]+'" aria-pressed="'+(TR.loai===x[0])+'">'+x[1]+' '+sv(x[2].length)+'</button>'}).join('')+'</div>'+
   (L.length?'<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button type="button" class="btn o sm" id="trhet" style="flex:1;padding:0 8px">'+(tich.length===L.length?'Bỏ tích':'Tích cả '+sv(L.length))+'</button><button type="button" class="btn sm" id="trgop" style="flex:1.3;padding:0 8px"'+(tich.length?'':' disabled')+'>Gộp '+(tich.length?sv(tich.length)+' khách':'khách')+'</button>'+dau('tr','','Cách gộp','Khách đang có từ hai người chăm. Chọn một người giữ rồi bấm Gộp, app không tự chuyển.<br>Cùng số ĐT thường là người nhà: gộp thì một người gọi cho cả nhà.')+'</div>':'<div class="cs-empty">Không có khách nào bị trùng.</div>')+
   L.slice(0,TR.hien).map(function(g){var x=g.ng[g.ds[0]][0],ten=TR.loai==='ma'?x.ho_ten||x.ma_lcv||'':x.sdt,c=giu(g);return '<div class="lc"><label class="rd"><input type="checkbox" data-trt="'+esc(g.k)+'"'+(TR.tich[g.k]?' checked':'')+'><span><b>'+esc(ten)+'</b>'+' '+dau('tr'+g.k,g.goi>1?'d':'',g.goi>1?g.goi+' người đã liên hệ':'Đang ở chủ đề nào',(g.goi>1?'<b>'+g.goi+' người đã liên hệ khách này</b><br>':'')+g.ds.map(function(t){return esc(tenNv(t)+': '+g.ng[t].map(gia.cd).join(', '))}).join('<br>'))+'</span></label>'+
     g.ds.map(function(t){var ds=g.ng[t],gan=ds.map(function(x){return (NK.gan||{})[x.ma_kc]}).filter(Boolean).sort(function(a,b){return a.luc<b.luc?1:-1})[0];return '<label class="rd con"><input type="radio" name="tr_'+esc(g.k)+'" data-trg="'+esc(g.k)+'" value="'+esc(t)+'"'+(c===t?' checked':'')+(co[t]?'':' disabled')+'><span>'+esc(tenNv(t))+(co[t]?'':' (đã khoá)')+'<br><span class="hint">'+esc([TR.loai==='dt'?ds.map(function(x){return x.ho_ten}).join(', '):'',gan?(gan.ten_kq||'đã liên hệ')+' '+ngayGio(gan.luc).slice(0,5):chuTt(ds[0])].filter(Boolean).join(' · '))+'</span></span></label>'}).join('')+'</div>'}).join('')+
   (L.length>TR.hien?'<button type="button" class="btn o" id="trthem">Xem thêm ('+sv(L.length-TR.hien)+' khách nữa)</button>':'');
  ganPhu(box);
  box.querySelectorAll('[data-trl]').forEach(function(b){b.onclick=function(){TR={loai:b.dataset.trl,tich:{},giu:{},hien:20};veChia()}});
  box.querySelectorAll('[data-trt]').forEach(function(e){e.onchange=function(){if(e.checked)TR.tich[e.dataset.trt]=1;else delete TR.tich[e.dataset.trt];veChia()}});
  box.querySelectorAll('[data-trg]').forEach(function(e){e.onchange=function(){TR.giu[e.dataset.trg]=e.value;TR.tich[e.dataset.trg]=1;veChia()}});
  if($('#trthem'))$('#trthem').onclick=function(){TR.hien+=60;veChia()};
  if($('#trhet'))$('#trhet').onclick=function(){if(tich.length===L.length)TR.tich={};else L.forEach(function(g){TR.tich[g.k]=1});veChia()};
  if($('#trgop'))$('#trgop').onclick=function(){var nut=this,v={},so={};tich.forEach(function(g){var c=giu(g);so[c]=(so[c]||0)+1;g.ds.forEach(function(t){if(t!==c)(v[c]=v[c]||[]).push.apply(v[c],g.ng[t].map(function(x){return x.ma_kc}))})});var k=Object.keys(v);
   P.hoi('Gộp '+sv(tich.length)+' khách về một người chăm?\n'+k.map(function(m){return '- '+tenNv(m)+' giữ '+sv(so[m])+' khách'}).join('\n')+'\nNgười còn lại không thấy các khách này nữa. Lịch sử gọi, nhắn vẫn giữ.',{ok:'Gộp khách'}).then(function(y){if(!y)return;nut.disabled=true;nut.textContent='Đang gộp…';
    var viec=[];k.forEach(function(m){for(var i=0;i<v[m].length;i+=1000)viec.push([m,v[m].slice(i,i+1000)])});
    viec.reduce(function(p,w){return p.then(function(){return goi('u_kc_giao',{p_ma_kcs:w[1],p_ma_tk:w[0],p_req:rid()})})},Promise.resolve()).then(function(){toast('Đã gộp '+sv(tich.length)+' khách.')},loi).then(function(){TR={loai:TR.loai,tich:{},giu:{},hien:20};LS.luc=0;taiDs().then(taiPhu,taiPhu)})})}};
 /* ---------- 01/01: ASM chia khách cũ hai bước, cùng kiểu với Phân công Data ---------- */
 var TTK=[['chua','Chưa làm'],['dang','Đang chăm'],['hen','Có hẹn'],['xong','Đã xong']],NHT=[['chua','Chưa làm'],['knm','Chưa liên hệ được'],['cn','Đã liên hệ, chưa chốt'],['moi','Mới giao lại, chưa gọi'],['giu','Nên để nguyên']];
 /* tình trạng của một khách ở phần việc đã giao */
 var ttKh=function(a){var mo=a.filter(function(x){return x.trang_thai==='MO'});return !mo.length?'xong':mo.some(function(x){return x.hen_luc})?'hen':a.some(daLam)?'dang':'chua'};
 /* cả kho hoặc một chủ đề: còn trong kho, đã giao, và từng tình trạng. nua: mới giao một phần việc */
 var TQ={},tongTt=function(cd){if(TQ.t!==TAT||TQ.nk!==NK.a)TQ={t:TAT,nk:NK.a,o:{}};if(TQ.o[cd])return TQ.o[cd];var r={tong:0,kho:0,cho:0,giao:0,nua:0,nk:0,nc:0,g:{},n:{}};
  chiMuc().nh.forEach(function(ds){var a=cd?ds.filter(function(x){return gia.cd(x)===cd}):ds,g=a.filter(function(x){return x.ma_tk_cham}),k=0,c=0;a.forEach(function(x){if(!x.ma_tk_cham&&x.trang_thai==='MO'){if(chuaChia(x))k=1;else c=1}});if(!(g.length||k||c))return;
   r.tong++;var o=k||c?r.n:r.g;if(k)r.kho++;else if(c)r.cho++;else r.giao++;if(g.length){if(k||c){r.nua++;if(k)r.nk++;else r.nc++}var t=ttKh(g);o[t]=(o[t]||0)+1}});return TQ.o[cd]=r};
 /* từng người đang giữ bao nhiêu khách cũ, mỗi tình trạng bao nhiêu */
 var GN={},giuNg=function(){if(GN.t===TAT&&GN.nk===NK.a)return GN.o;var o={};chiMuc().nh.forEach(function(ds){var m={};ds.forEach(function(x){if(x.ma_tk_cham)(m[x.ma_tk_cham]=m[x.ma_tk_cham]||[]).push(x)});Object.keys(m).forEach(function(k){var p=o[k]=o[k]||{n:0,ds:{}},t=ttKh(m[k]);p.n++;p[t]=(p[t]||0)+1;(p.ds[t]=p.ds[t]||[]).push(m[k].filter(function(x){return x.trang_thai==='MO'})[0]||m[k][0])})});GN={t:TAT,nk:NK.a,o:o};return o};
 var KNM={KHONG_NGHE:1,BAN:1,KHONG_GUI:1,CHUA_PH:1,HET:1},KQM={},kqCuoi=function(x){if(!KQM.m||KQM.a!==NK.a){var m={};(NK.a||[]).forEach(function(h){if(h.kieu==='KQ'&&!h.huy&&(!m[h.ma_kc]||h.luc>m[h.ma_kc].luc))m[h.ma_kc]=h});KQM={a:NK.a,m:m}}return KQM.m[x.ma_kc]};
 /* lần giao gần nhất cho người đó ở chủ đề đó */
 var LGN={},lucGiao=function(x){if(LGN.l!==LS.lan){var m={};(LS.lan||[]).forEach(function(l){var k=l[4]+'|'+l[6];if(l[1]&&l[4]&&/GIAO|TEP/.test(l[2])&&!m[k])m[k]=l[1]});LGN={l:LS.lan,m:m}}return LGN.m[x.ma_tk_cham+'|'+(x.chu_de||'')]||''};
 /* khách đã giao, còn mở: mỗi khách một dòng, kèm người giữ (m), nhóm (nh), đã để bao nhiêu ngày (ng). Người trước đã gọi mà người đang giữ chưa gọi thì để riêng (moi), khỏi chuyển đi chuyển lại */
 var NTS={},tiepTat=function(moi){var L=Object.assign({},LOC,{ai:''},moi?{cd:''}:{}),ky=JSON.stringify(L),NT=NTS[moi?1:0]||{};if(NT.t===TAT&&NT.nk===NK.a&&NT.l===LS.lan&&NT.ky===ky)return NT.a;var m={},a=[];
  TAT.forEach(function(x){if(x.trang_thai!=='MO'||!x.ma_tk_cham||!Object.keys(L).every(function(f){return !L[f]||gia[f](x)===L[f]}))return;var k=khoaK(x);if(!m[k]){m[k]={khoa:k,dau:x,ds:[],m:x.ma_tk_cham};a.push(m[k])}if(x.ma_tk_cham!==m[k].m)m[k].hai=1;m[k].ds.push(x)});
  a.forEach(function(g){var kq=g.ds.map(kqCuoi).filter(Boolean).sort(function(p,q){return p.luc<q.luc?1:-1})[0],ma=g.ds.map(function(x){return x.kq_gan}).filter(Boolean)[0]||(kq&&kq.ma_kq)||'',luc='';
   g.nh=g.hai||g.ds.some(function(x){return x.hen_luc||x.can_bs||x.kq_tot||x.nguon==='TAY'})||/^(HEN_TIEM|DY|HOI|HEN_LAI|DA_TIEM)$/.test(ma)?'giu':!g.ds.some(daLam)?'chua':kq&&kq.ma_tk&&kq.ma_tk!==g.m?'moi':KNM[ma]?'knm':'cn';
   g.ds.forEach(function(x){var h=(NK.gan||{})[x.ma_kc];[h&&h.luc,lucGiao(x)].forEach(function(t){if(t&&t>luc)luc=t})});g.ng=luc?Math.floor((Date.now()-new Date(luc))/864e5):999;
   g.s=[g.dau.ngay_hen||'9999',g.dau.shop_goc||'',g.dau.ho_ten||g.khoa].join('|')});
  a.sort(function(p,q){return SX.compare(p.s,q.s)});NTS[moi?1:0]={t:TAT,nk:NK.a,l:LS.lan,ky:ky,a:a};return a};
 var qTl=function(g,bo){if(TL.giu&&TL.giu[g.khoa])return true;return (bo==='nh'||TL.nh[g.nh])&&(bo==='ai'||!LOC.ai||g.m===LOC.ai)&&(!TL.lau||g.ng>=TL.lau)&&(!TL.lan||g.ds.some(function(x){return TL.lan.m[x.ma_kc]}))};
 var NL={},nhomTiep=function(){var a=tiepTat(),ky=JSON.stringify([TL.giuSo||0,TL.nh,LOC.ai,TL.lau,TL.lan&&TL.lan.k]);if(NL.a===a&&NL.ky===ky)return NL.o;NL={a:a,ky:ky,o:a.filter(function(g){return qTl(g)})};return NL.o};
 var chipH=function(on,k,v,ten,n){return '<button type="button" class="chip" data-'+k+'="'+esc(v)+'" aria-pressed="'+!!on+'">'+esc(ten)+(n==null?'':'<em>'+sv(n)+'</em>')+'</button>'};
 var cacTt=function(o,o2){return TTK.map(function(t){return '<span><i class="sg-'+t[0]+'"></i>'+t[1]+' <b>'+sv((o[t[0]]||0)+(o2&&o2[t[0]]||0))+'</b></span>'}).join('')};
 var tenLan=function(g){return (g.luc?ngayGio(g.luc).slice(0,5)+' · ':'')+tenCd(g.cd)},lanGiao=function(){return LS.lan?gomLan(LS.lan.filter(function(l){return /GIAO|TEP/.test(l[2])&&(!LOC.cd||tenCd(l[6])===LOC.cd)})):[]};
 /* đầu màn. Chia mới: cả kho còn bao nhiêu, đã giao ra sao. Giao lại: tổng đã giao chưa trừ gì, mở ra từng lần giao */
 var dauHai=function(){var q=tongTt(LOC.cd),ten=LOC.cd||'Khách cũ',nua=q.nua?dau('nua','','Cách đếm',sv(q.nua)+' khách đã giao một việc (mũi, chủ đề) nhưng còn việc khác trong kho. Đã tính trong số đã giao, và vẫn nằm trong phần chia được ở bước 1.'):'';
  /* đếm như mục Giao lại: đã giao gồm cả khách còn việc khác chưa giao, nên chưa giao + đã giao luôn đúng bằng tổng */
  if(!TIEP())return '<div class="cdi"><span class="to">'+esc(ten)+' <b>'+sv(q.tong)+'</b></span><span>Chưa giao <b>'+sv(q.kho-q.nk)+'</b></span>'+(q.cho-q.nc?'<span>Chờ nhận <b>'+sv(q.cho-q.nc)+'</b></span>':'')+'<span>Đã giao <b>'+sv(q.giao+q.nua)+'</b></span>'+cacTt(q.g,q.n)+(q.nua?'<span>Còn việc khác chưa giao <b>'+sv(q.nua)+'</b>'+nua+'</span>':'')+'</div>';
  var L=lanGiao(),G=tiepTat(),de=G.filter(function(g){return g.nh==='giu'}).length,tong=q.giao+q.nua,mo=MOL.lan;
  return '<section class="card cdb cda"><button type="button" class="cdx" data-clm aria-expanded="'+!!mo+'"><b>'+sv(tong)+'</b> khách đã giao'+(LOC.cd?' ở '+esc(LOC.cd):'')+(L.length?', qua '+sv(L.length)+' lần giao <span>'+(mo?'Thu gọn ▴':'Xem từng lần ▾')+'</span>':'')+'</button><div class="cdi">'+cacTt(q.g,q.n)+nua+'</div><div class="cdi"><span>Giao lại được <b>'+sv(G.length-de)+'</b></span>'+(de?'<span>Nên để nguyên <b>'+sv(de)+'</b>'+dau('giu','','Vì sao để nguyên','Khách đang có hẹn, đã đồng ý, chờ bác sĩ, nhân viên tự nhập, hoặc đang có hai người chăm.<br>Muốn vẫn chuyển thì bấm nhóm Nên để nguyên ở bước 1.')+'</span>':'')+'<span>Đã xong, không giao lại <b>'+sv((q.g.xong||0)+(q.n.xong||0))+'</b></span></div>'+
   (mo?LS.dang&&!LS.lan?'<p class="hint">Đang tải…</p>':'<table class="cdu"><thead><tr><th>Lần giao</th><th class="num">Tổng</th><th class="num">Đang giữ</th><th class="num">Đã làm</th><th class="num an">Đã xong</th></tr></thead><tbody>'+L.slice(0,MOL.lan2?999:8).map(function(g,i){var on=TL.lan&&TL.lan.k===g.ds[0][0];return '<tr'+(on?' class="on"':'')+'><td><button type="button" class="cdv" data-cln="'+i+'" aria-pressed="'+!!on+'">'+esc(tenLan(g))+'</button></td><td class="num"><b>'+sv(g.so)+'</b></td><td class="num">'+sv(g.giu)+'</td><td class="num">'+sv(g.lam)+'</td><td class="num an">'+sv(g.xong)+'</td></tr>'}).join('')+'</tbody></table>'+(L.length>8?'<button type="button" class="lnk" data-clm2>'+(MOL.lan2?'Thu gọn':'Xem thêm '+(L.length-8)+' lần')+'</button>':''):'')+
   (TL.lan?'<div class="cdw">Chỉ lấy khách của lần '+esc(TL.lan.ten)+'. <button type="button" class="lnk" data-clb>Lấy mọi lần</button></div>':'')+'</section>'};
 var locHai=function(r){var t=TIEP(),f3=LOC3.filter(function(f){return LOC[f]}),cds=Object.keys(r.DL.cd).filter(function(k){return r.DL.cd[k].n||LOC.cd===k}).sort(SX.compare),n0=LOC.cd?null:r.ds.length,cdn=function(k){return r.DL.cd[k].n},tatCd=n0,h;if(t){var C={};tatCd=0;tiepTat(1).forEach(function(g){if(!qTl(g))return;tatCd++;var da={};g.ds.forEach(function(x){da[gia.cd(x)]=1});Object.keys(da).forEach(function(k){C[k]=(C[k]||0)+1})});cdn=function(k){return C[k]||0};cds=cds.filter(function(k){return C[k]||LOC.cd===k})}
  h='<div class="chips cdcd">'+chipH(!LOC.cd,'cdc','','Mọi chủ đề',tatCd)+cds.map(function(k){return chipH(LOC.cd===k,'cdc',k,k,cdn(k))}).join('')+'</div>';
  if(t){var N={},A={},G=tiepTat();G.forEach(function(g){if(qTl(g,'nh'))N[g.nh]=(N[g.nh]||0)+1;if(qTl(g,'ai'))A[g.m]=(A[g.m]||0)+1});var KA=Object.keys(A).sort(function(a,b){return A[b]-A[a]}),hien=MOL.ai?KA:KA.slice(0,8);if(LOC.ai&&hien.indexOf(LOC.ai)<0)hien=hien.concat([LOC.ai]);
   h='<div class="cdf"><b>Tình trạng</b><div class="chips">'+NHT.map(function(x){return N[x[0]]||TL.nh[x[0]]?chipH(TL.nh[x[0]],'cnh',x[0],x[1],N[x[0]]||0):''}).join('')+'</div><b>Chủ đề</b>'+h+'<b>Đang ở</b><div class="chips">'+chipH(!LOC.ai,'cai','','Mọi người',KA.reduce(function(s,k){return s+A[k]},0))+hien.map(function(k){return chipH(LOC.ai===k,'cai',k,tenNv(k),A[k]||0)}).join('')+(KA.length>8?'<button type="button" class="chip" data-cai2>'+(MOL.ai?'Thu gọn':'Thêm '+(KA.length-8)+' người')+'</button>':'')+'</div><b>Đã để '+dau('lau','','Tính từ lúc nào','Từ lần liên hệ gần nhất. Chưa ai liên hệ thì từ lần giao gần nhất cho người đó ở chủ đề đó.')+'</b><div class="chips">'+[[0,'Bao lâu cũng lấy'],[3,'Từ 3 ngày'],[7,'Từ 7 ngày'],[14,'Từ 14 ngày']].map(function(x){return chipH(TL.lau===x[0],'clau',x[0],x[1])}).join('')+'</div></div>'}
  else if(r.DL.ai['Chờ nhận']&&r.DL.ai['Chờ nhận'].n)h+='<div class="chips">'+chipH(LOC.ai==='Chưa chia','cai','Chưa chia','Kho chưa giao',(r.DL.ai['Chưa chia']||{n:0}).n)+chipH(LOC.ai==='Chờ nhận','cai','Chờ nhận','Để chung, chờ nhận',r.DL.ai['Chờ nhận'].n)+'</div>';
  return h+'<div class="cdq"><button type="button" class="cdx" id="cbloc" aria-expanded="'+LTH+'">'+(f3.length?esc(f3.map(function(f){return f==='nhom'?TEN_NHOM[LOC[f]]||LOC[f]:LOC[f]}).join(', ')):'Mọi kênh, Shop, nhóm việc')+' <span>'+(LTH?'Thu gọn ▴':'Đổi ▾')+'</span></button><button type="button" class="lnk" id="cdkh"'+(r.ds.length?'':' disabled')+'>'+(r.chon.length?'Đã tích '+sv(r.chon.length)+' khách':'Chọn từng khách')+'</button></div>'+(LTH?'<div class="cbl">'+r.sel('kenh','Kênh')+r.sel('goc','Shop nguồn')+r.sel('nhom','Nhóm việc')+'</div>':'')};
 var thanhN=function(p){return p&&p.n?'<span class="cdr" aria-hidden="true">'+['xong','hen','dang','chua'].map(function(t){return p[t]?'<i class="sg-'+t+'" style="width:'+(p[t]/p.n*100).toFixed(1)+'%"></i>':''}).join('')+'</span>':''};
 var COTN=[['n','Đã giao']].concat(TTK),soN=function(p,k,ma){var n=(p&&p[k])||0;return n?'<button type="button" class="ksn" data-cst="'+esc(ma+'|'+k)+'">'+sv(n)+'</button>':'0'};
 var bangHai=function(T){var GI=giuNg(),V=viecNg(),ch=chuan(),an=0,mo=function(d){return d.id in MOS?MOS[d.id]:T.dong.filter(function(x){return x.nv.length}).length===1};
  var khac=function(ds){var n=ds.reduce(function(s,x){var v=V[x.m];return s+(v?v.chua-(v.kcc||0):0)},0);return n},cot=function(p,ma,k){return COTN.map(function(c){return '<td class="an num">'+soN(p,c[0],ma)+(c[0]==='chua'&&k?'<small title="Data TCQG, Cọc người này chưa làm">+'+sv(k)+' Data, Cọc</small>':'')+'</td>'}).join('')},dt=function(p,ma,k){return '<div class="only-m zbm">'+COTN.filter(function(c,i){return i<2||p&&p[c[0]]}).map(function(c){return '<span>'+c[1].replace('Đã giao','Giao')+' '+soN(p,c[0],ma)+'</span>'}).join('')+(k?'<span>Data, Cọc chưa làm '+sv(k)+'</span>':'')+'</div>'};
  var hang=T.dong.map(function(d){var n=soCon(d,ch);if(!n&&!d.q&&!d.on&&!MOL.shop){an++;return ''}var p={n:0},m=mo(d),k=khac(d.nv);d.nv.forEach(function(x){var g=GI[x.m];if(g)COTN.forEach(function(c){p[c[0]]=(p[c[0]]||0)+(g[c[0]]||0)})});
   var L=d.nv.filter(function(x){return !x.ql||x.on||MOL.ql}),anQl=d.nv.length-L.length;
   return '<tr class="sh"><td><div class="cdp">'+(d.nv.length?'<input type="checkbox" data-csh="'+esc(d.id)+'" aria-label="Chọn cả '+esc(d.ten)+'"'+(d.on?' checked':'')+'><button type="button" class="cdv" data-cmo="'+esc(d.id)+'" aria-expanded="'+m+'">'+esc(d.ten)+' <i>'+(m?'▾':'▸')+'</i></button>':'<i class="kno"></i><b>'+esc(d.ten)+'</b>')+'</div><small class="cdk2" data-cgc="'+esc(d.id)+'">'+chuShop(d,n)+'</small>'+(d.nv.length?thanhN(p)+dt(p,'S:'+d.id,k):'')+'</td>'+(d.nv.length?cot(p,'S:'+d.id,k):'<td class="an" colspan="5"></td>')+'<td class="cdo cds0">'+
     (d.nv.length?'<input type="number" inputmode="numeric" min="0" max="99999" data-css="'+esc(d.id)+'" value="'+d.q+'" aria-label="Số khách cho cả '+esc(d.ten)+'">':QUA[d.id]?'<button type="button" class="lnk" data-cbo="'+esc(d.id)+'" title="Bấm để bỏ">qua '+esc(tenS(QUA[d.id]))+' ✕</button>':n?'<select data-cqua="'+esc(d.id)+'" aria-label="Khách của '+esc(d.ten)+' giao cho Shop nào"><option value="">Để lại</option>'+shops().filter(function(x){return x[0]!==d.id}).map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')+'</select>':'')+'</td></tr>'+
    (m?L.map(function(x){var g=GI[x.m],k=khac([x]);return '<tr class="nv'+(x.on?'':' tat')+'"><td><label class="cdp"><input type="checkbox" data-cnv="'+esc(x.m)+'"'+(x.on?' checked':'')+'><span>'+esc(x.ten)+(x.ql?' <em>Quản lý</em>':'')+'</span></label>'+thanhN(g)+dt(g,x.m,k)+'</td>'+cot(g,x.m,k)+'<td class="cdo"><span class="cdn"><button type="button" data-cb="-5" data-k="'+esc(x.m)+'" aria-label="Bớt 5 khách của '+esc(x.ten)+'">−</button><input type="number" inputmode="numeric" min="0" max="99999" data-cso="'+esc(x.m)+'" value="'+x.q+'" aria-label="Số khách cho '+esc(x.ten)+'"><button type="button" data-cb="5" data-k="'+esc(x.m)+'" aria-label="Thêm 5 khách cho '+esc(x.ten)+'">+</button></span></td></tr>'}).join('')+(anQl?'<tr class="nv"><td colspan="7"><button type="button" class="lnk" data-cql>Giao cả Quản lý ('+anQl+')</button></td></tr>':''):'')}).join('');
  return (hang?'<table class="cdt"><thead><tr><th>Người nhận</th>'+COTN.map(function(c){return '<th class="an num">'+c[1]+'</th>'}).join('')+'<th class="cdo">Giao thêm</th></tr></thead><tbody>'+hang+'</tbody></table>':'')+'<div class="cdq">'+(an||MOL.shop?'<button type="button" class="lnk" data-cshm>'+(MOL.shop?'Ẩn Shop không có khách':'Xem '+an+' Shop không có khách')+'</button>':'')+'<button type="button" class="lnk" data-ng="cdn">Thêm người ở Shop khác</button></div>'};
 var khungHai=function(r){var t=TIEP(),c=r.T.c;
  return theXem()+dauHai()+'<section class="card cdb"><div class="cdh"><h2><i>1</i>'+(t?'Lấy lại khách nào':'Chia khách nào')+'</h2><span class="cds"><b>'+sv(c.sach.length+c.nve)+'</b> khách '+(t?'đang chọn':'sẵn sàng')+'</span></div>'+locHai(r)+(c.vg.length||diTruoc(c)?'<div class="cbv">'+hopVuong(c)+diTruoc(c)+'</div>':'')+(r.trong?'<div class="cdw">'+r.trong+'</div>':'')+'</section>'+
   '<section class="card cdb"><div class="cdh"><h2><i>2</i><span>'+(t?'Giao sang ai':'Giao cho ai')+'<span class="cbf">, mấy khách</span></span>'+dau('gy','','Cách chia','Khách cũ của Shop nào chia cho người của Shop đó, ai ít việc hơn nhận trước phần lẻ.<br>Sửa số ở dòng Shop thì app chia đều cho người đang tích; sửa số từng người thì giữ đúng số đó.'+(t?'<br>Người đang giữ không nhận lại chính khách đó.':''))+'</h2></div><div class="cdg"><select id="cgcach" aria-label="Cách gợi ý số khách">'+[['du','Bù mỗi người đủ số chưa làm'],['them','Giao thêm mỗi người'],['het','Chia hết khách của Shop']].map(function(x){return '<option value="'+x[0]+'"'+(cg().cach===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>'+(cg().cach==='het'?'':'<input type="number" id="cgso" min="1" max="500" inputmode="numeric" value="'+cg()[cg().cach]+'" aria-label="Số khách mỗi người"><span>khách</span>')+'<button type="button" class="lnk" id="cblai" hidden>Về gợi ý</button></div>'+
   (c.sach.length&&!r.T.tong&&!r.T.qua?'<div class="cdw">'+(cg().cach==='du'?'Ai cũng đã có đủ '+cg().du+' khách chưa làm, hoặc Shop không còn người khác. Tăng số này, hoặc bấm + ở từng người.':'Chưa có ai nhận. Tích người ở bảng dưới.')+'</div>':'')+bangHai(r.T)+'</section>'+
   '<div class="pcb"><div><b id="cdtong"></b><small id="cdcon"></small></div><button type="button" class="btn o" id="cdxem">Xem<span class="cbf"> danh sách</span></button><button type="button" class="btn" id="cdgiao" disabled>Giao</button></div>'+r.viec};
 /* bấm trong khung hai bước; trả true nếu đã xử lý */
 var bamHai=function(t,T){var b,v,ve=function(){TL.giu=null;TL.giuSo=0;SOG={};TICH={};veChia()};
  if((b=t.closest('[data-cnh]'))){v=b.dataset.cnh;if(TL.nh[v])delete TL.nh[v];else TL.nh[v]=1;ve()}
  else if((b=t.closest('[data-cai]'))){LOC.ai=b.dataset.cai;ve()}
  else if((b=t.closest('[data-clau]'))){TL.lau=+b.dataset.clau;ve()}
  else if(t.closest('[data-cai2]')){MOL.ai=!MOL.ai;veChia()}
  else if(t.closest('[data-clm]')){MOL.lan=!MOL.lan;veChia()}
  else if(t.closest('[data-clm2]')){MOL.lan2=!MOL.lan2;veChia()}
  else if(t.closest('[data-clb]')){TL.lan=null;ve()}
  else if(t.closest('[data-cshm]')){MOL.shop=!MOL.shop;veChia()}
  else if(t.closest('[data-cql]')){MOL.ql=true;veChia()}
  else if((b=t.closest('[data-cln]'))){var g=lanGiao()[+b.dataset.cln],k=g.ds[0][0];if(TL.lan&&TL.lan.k===k){TL.lan=null;ve();return true}b.disabled=true;goi('u_kc_chia_ct',{p_ids:g.ds.map(function(l){return l[0]})}).then(function(a){var m={};a.forEach(function(x){m[x]=1});TL.lan={k:k,ten:tenLan(g)+' ('+sv(g.so)+' khách)',m:m};LOC.ai='';ve()},function(e){b.disabled=false;loi(e)})}
  else if((b=t.closest('[data-cb]'))){v=b.dataset.k;var q=0;tinhChia().dong.forEach(function(d){d.nv.forEach(function(x){if(x.m===v)q=x.q})});SOG[v]=Math.max(0,q+ +b.dataset.cb);CH[v]=SOG[v]?1:0;if(!SOG[v])delete SOG[v];veSo()}
  else if((b=t.closest('[data-cst]'))){v=b.dataset.cst.split('|');var GI=giuNg(),ds=[],ai=/^S:/.test(v[0])?DSNV.filter(function(a){return (a.id_shop||'')===v[0].slice(2)}).map(function(a){return a.ma_tk}):[v[0]];ai.forEach(function(m){var p=GI[m];if(p)TTK.forEach(function(x){if(v[1]==='n'||v[1]===x[0])ds=ds.concat(p.ds[x[0]]||[])})});moDs((ai.length===1&&!/^S:/.test(v[0])?tenNv(v[0]):tenS(v[0].slice(2)))+' · '+COTN.filter(function(c){return c[0]===v[1]})[0][1].toLowerCase(),ds.map(function(x){return [x]}))}
  else if(t.closest('#cdxem')){var T1=tinhChia(),f=xepKhach(T1),a=[];Object.keys(f).forEach(function(m){f[m].forEach(function(g){a.push([g.dau,'Sang '+tenNv(m)])})});Object.keys(T1.c.ve).forEach(function(m){T1.c.ve[m].forEach(function(g){a.push([g.dau,'Về '+tenNv(m)])})});moDs(TIEP()?'Xem trước khách sẽ chuyển':'Xem trước khách sẽ giao',a)}
  else return false;return true};
 /* vẽ lại thì trả con trỏ về đúng ô vừa bấm */
 var khoaO=function(e){if(!e||!e.getAttribute)return '';if(e.id)return '#'+e.id;var a=['data-csh','data-cmo','data-cdc','data-loc','data-cqua','data-xem'].filter(function(k){return e.hasAttribute(k)})[0];return a?e.tagName.toLowerCase()+'['+a+'="'+e.getAttribute(a).replace(/["\\]/g,'\\$&')+'"]':''};
 var LOC3=['kenh','goc','nhom'],VKM=false;
 window.veChia=function(){var box=$('#chia');dongMeo();if(!box||box.hidden)return;
  box.onclick=box.onchange=box.oninput=null;
  if(!TDU){box.className='card';box.innerHTML=loiTai?'<p>'+esc(loiTai)+'</p><button type="button" class="btn o" id="cdlai">Thử lại</button>':'<p class="hint" style="margin:0">Đang tải khách chưa giao…</p>';if(loiTai)$('#cdlai').onclick=function(){loiTai='';veChia();taiDs(1)};return}
  if(XEM!=='chia'&&!TIEP()){box.className='card';(XEM==='ls'?veLs:veTr)(box);return}
  /* người đang giữ đã chuyển hết khách, chủ đề không còn khách nào: bộ lọc tự về mặc định */
  var DL=demLoc(),het=function(k){return !(DL.ai[k]&&DL.ai[k].n)};if(LOC.cd&&!chiMuc().cd[LOC.cd]){LOC.cd='';doiPhan()}if((nguoiGiu()||(LA_ASM&&LOC.ai==='Chờ nhận'))&&het(LOC.ai)){LOC.ai=trongLoc().ai;doiPhan()}DL=demLoc();
  /* số khách của mỗi lựa chọn tính theo các bộ lọc còn lại đang chọn */
  var sel=function(f,nhan){var v=DL[f];if(LOC[f]&&!v[LOC[f]])v[LOC[f]]={n:0};return '<label class="f">'+nhan+'<select data-loc="'+f+'"><option value="">Tất cả</option>'+Object.keys(v).sort().map(function(g){return '<option value="'+esc(g)+'"'+(LOC[f]===g?' selected':'')+'>'+esc(f==='nhom'?TEN_NHOM[g]||g:g)+' ('+sv(v[g].n)+')</option>'}).join('')+'</select></label>'};
  var chonAi=function(){var v=DL.ai,n=function(k){return v[k]?v[k].n:0},th={},o=function(k,ten){return '<option value="'+esc(k)+'"'+(LOC.ai===k?' selected':'')+'>'+ten+'</option>'};
   Object.keys(v).forEach(function(m){if(m==='Chưa chia'||m==='Chờ nhận'||!n(m))return;var t=shopNv(m)||'Chưa gắn Shop';(th[t]=th[t]||[]).push(m)});
   return '<label class="f">Lấy khách từ<select data-loc="ai">'+(LA_ASM?o('Chưa chia','Kho chưa giao ('+sv(n('Chưa chia'))+')'):'')+(!LA_ASM||n('Chờ nhận')?o('Chờ nhận','Để chung, chờ nhận ('+sv(n('Chờ nhận'))+')'):'')+Object.keys(th).sort(SX.compare).map(function(t){return '<optgroup label="'+esc(t)+'">'+th[t].sort(function(a,b){return SX.compare(tenNv(a),tenNv(b))}).map(function(m){return o(m,esc(tenNv(m))+' đang giữ ('+sv(n(m))+')')}).join('')+'</optgroup>'}).join('')+o('','Tất cả, kể cả đã giao')+'</select></label>'};
  var ds=nhomKhach(),chon=daTich(ds),T=tinhChia(),pc=T.c,n=dungDe(ds).length,tat=TIEP()?[].concat.apply([],ds.map(function(g){return g.ds})):TAT.filter(khop),nk={},cu=nguoiGiu(),loc3=LOC3.filter(function(f){return LOC[f]}).length,e;tat.forEach(function(x){nk[khoaK(x)]=1});nk=Object.keys(nk).length;
  var trong=pc.sach.length||pc.nve?'':TIEP()&&!pc.vg.length?'Không có khách nào ở tình trạng đang chọn. Chọn thêm tình trạng, hoặc bỏ bớt lọc.':pc.vg.length?'Cả '+sv(pc.vg.length)+' khách ở phần này đã có người chăm.':LOC.ai==='Chưa chia'?'Kho đã giao hết phần này. Muốn chuyển khách đã giao thì sang mục Giao lại.':LOC.ai==='Chờ nhận'?'Không có khách nào chờ nhận. Muốn chuyển khách giữa các bạn thì chọn người đang giữ ở ô Lấy khách từ.':'Không có khách nào khớp.';
  var fk=box.contains(document.activeElement)?khoaO(document.activeElement):'';
  var vKhac='<details class="card vk"'+(VKM?' open':'')+'><summary><span><b>Việc khác</b><small>'+(LA_ASM?'Tải Excel, chủ đề, để chung, thu hồi, xoá':'Chủ đề, để chung')+'</small></span></summary><p class="hint">Làm với '+sv(n)+' khách đang '+(chon.length?'tích':'chọn')+': '+esc(LOC.cd||'tất cả chủ đề')+(TIEP()&&!cu?', đã giao':LOC.ai?', '+esc(cu?tenNv(cu)+' đang giữ':tenAi(LOC.ai).toLowerCase()):'')+'.</p>'+
    (LA_ASM?'<button type="button" class="btn o" id="cdtai"'+(nk?'':' disabled')+'><i class="ei e-down"></i>Tải Excel ('+sv(nk)+' khách)</button>':'')+
    '<label class="f">Đổi chủ đề cho '+sv(n)+' khách<select id="cddoi"><option value="?">Chọn chủ đề</option>'+opCD('')+'<option value="">Bỏ chủ đề</option></select></label><button type="button" class="btn o" id="cdgan"'+(n?'':' disabled')+'>Gắn chủ đề</button>'+
    oShop('cdshop')+'<button type="button" class="btn o" id="cdchung"'+(n?'':' disabled')+'>Chuyển '+sv(n)+' khách về để chung</button>'+khoiThu(ds,chon)+'</details>';
  box.className=LA_ASM?'cdm':'pc2';
  box.innerHTML=LA_ASM?khungHai({ds:ds,T:T,DL:DL,sel:sel,chon:chon,trong:trong,viec:vKhac}):theXem()+tinhHinh()+
   '<section class="card cbc" aria-label="Chia cho ai"><div class="cbh"><h3>'+(cu?'Chuyển khách của '+esc(tenNv(cu)):'Chia cho ai')+'</h3><span class="hint">'+esc(LOC.cd||'Tất cả chủ đề')+(chon.length?' · đã tích '+sv(chon.length)+' / '+sv(ds.length)+' khách':'')+'</span></div>'+
   '<div class="cbo">'+chonAi()+'<div class="f"><span class="dg"><label for="gymuc">Mỗi người nhận</label>'+dau('gy','','Cách chia','Khách cũ của Shop nào chia đều cho người của Shop đó, ai ít việc hơn nhận trước phần lẻ.<br>Sửa số ở dòng Shop thì app chia đều cho người đang tích; sửa số từng người thì giữ đúng số đó.<br>Ngày việc = khách chưa làm chia cho số khách mỗi người làm một ngày, lấy 7 ngày gần nhất.')+'</span><select id="gymuc">'+[['30','tối đa 30 khách'],['50','tối đa 50 khách'],['100','tối đa 100 khách'],['d7','vừa đủ 7 ngày việc'],['d14','vừa đủ 14 ngày việc'],['het','chia hết khách của Shop']].map(function(x){return '<option value="'+x[0]+'"'+(MUC===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></div>'+
    '<button type="button" class="btn o" id="cdkh"'+(ds.length?'':' disabled')+'>'+(chon.length?'Đã tích '+sv(chon.length)+' khách':'Chọn từng khách')+'</button><button type="button" class="btn o" id="cbloc" aria-expanded="'+LTH+'">Lọc thêm'+(loc3?' · '+loc3:'')+'</button></div>'+
   '<div class="cbl"'+(LTH?'':' hidden')+'>'+sel('kenh','Kênh')+sel('goc','Shop nguồn')+sel('nhom','Nhóm việc')+'</div>'+
   (pc.vg.length||diTruoc(pc)?'<div class="cbv">'+hopVuong(pc)+diTruoc(pc)+'</div>':'')+(trong?'<p class="cbe">'+trong+'</p>':'')+bangChia(T)+
   '<div class="cbd">'+(LA_ASM?'<button type="button" class="lnk" data-ng="cdn">Thêm người ở Shop khác</button>':'')+'<button type="button" class="lnk" id="cblai" hidden>Về như gợi ý</button></div>'+
   '<div class="pcb"><div><b id="cdtong"></b><small id="cdcon"></small></div><button type="button" class="btn" id="cdgiao" disabled>Giao khách</button></div></section>'+
   vKhac;
  veSo();if(fk&&(e=box.querySelector(fk)))e.focus({preventScroll:true});
  box.querySelector('.vk').ontoggle=function(){VKM=this.open};
  /* tích, gõ: chỉ sửa ô liên quan. Tích lại đúng như gợi ý thì coi như chưa sửa gì */
  var datTich=function(d,x,on){var md=d.kh>0&&(!x.ql||!d.nv.some(function(y){return !y.ql}));if(on===md)delete CH[x.m];else CH[x.m]=on?1:0},shopCo=function(d){var co=d.nv.some(function(y){return !y.ql});return d.nv.filter(function(x){return !x.ql||!co})},tim1=function(id){return tinhChia().dong.filter(function(d){return d.id===id})[0]};
  box.onchange=function(e){var t=e.target,v=t.dataset;
   if(v.loc!==undefined){LOC[v.loc]=t.value;doiPhan();veChia()}
   else if(t.id==='cgcach'){cg().cach=t.value;SOG={};veChia()}
   else if(t.id==='cgso'){cg()[cg().cach]=Math.max(1,Math.min(500,parseInt(t.value,10)||20));SOG={};veChia()}
   else if(t.id==='gymuc'){MUC=t.value;SOG={};veSo()}
   else if(v.cnv!==undefined){tinhChia().dong.forEach(function(d){d.nv.forEach(function(x){if(x.m===v.cnv)datTich(d,x,t.checked)})});delete SOG[v.cnv];veSo()}
   else if(v.csh!==undefined||t.id==='cbhet'){tinhChia().dong.forEach(function(d){if(v.csh!==undefined?d.id!==v.csh:t.checked&&!d.kh)return;d.nv.forEach(function(x){delete SOG[x.m];if(!t.checked)datTich(d,x,false)});if(t.checked)shopCo(d).forEach(function(x){datTich(d,x,true)})});veSo()}
   else if(v.cqua!==undefined){if(t.value)QUA[v.cqua]=t.value;veChia()}
   else if(v.cso!==undefined||v.css!==undefined)veSo()};
  box.oninput=function(e){var v=e.target.dataset,so=Math.max(0,Math.min(99999,parseInt(e.target.value,10)||0)),d,L;
   if(v.cso!==undefined){tinhChia().dong.forEach(function(d){d.nv.forEach(function(x){if(x.m===v.cso&&!x.on)datTich(d,x,true)})});SOG[v.cso]=so;veSo(e.target)}
   else if(v.css!==undefined){d=tim1(v.css);L=d.nv.filter(function(x){return x.on});if(!L.length){L=shopCo(d);L.forEach(function(x){datTich(d,x,true)})}L.sort(function(a,b){return a.ngay-b.ngay}).forEach(function(x,i){SOG[x.m]=Math.floor(so/L.length)+(i<so%L.length?1:0)});veSo(e.target)}};
  box.onclick=function(e){var t=e.target,b;if(t.closest('[data-meo]'))return;
   if(LA_ASM&&bamHai(t,T))return;
   if((b=t.closest('[data-cdc]'))){LOC.cd=b.dataset.cdc;KTM=false;doiPhan();veChia()}
   else if(t.closest('#ktm')){KTM=true;veChia()}
   else if((b=t.closest('[data-cmo]'))){MOS[b.dataset.cmo]=b.getAttribute('aria-expanded')!=='true';veChia()}
   else if((b=t.closest('#cbmo'))){var mo=b.textContent==='Mở hết';T.dong.forEach(function(d){MOS[d.id]=mo});veChia()}
   else if(t.closest('#cblai')){SOG={};CH={};QUA={};veChia()}
   else if(t.closest('#cbloc')){LTH=!LTH;veChia()}
   else if((b=t.closest('[data-cbo]'))){delete QUA[b.dataset.cbo];veChia()}};
  var tai=$('#cdtai');if(tai)tai.onclick=function(){taiExcel(tat,'Khách cũ - '+(LOC.cd||'tất cả chủ đề')+' - '+HOMNAY.split('-').reverse().join('-'),this)};
  var xong=function(t){doiPhan();toast(t);LS.luc=0;taiDs().then(taiPhu,taiPhu)};
  $('#cdkh').onclick=bangKhach;
  if($('#cdthu')){$('#cdthu').onclick=function(){bangGo(true,dungDe(nhomKhach()),xong)};$('#cdxoa').onclick=function(){bangGo(false,dungDe(nhomKhach()),xong)};$('#cddaxoa').onclick=function(){bangDaXoa(xong)}}
  $('#cdgiao').onclick=function(){var T=tinhChia(),c=T.c,nut=this,kv=Object.keys(c.ve),cu=nguoiGiu(),tong=T.tong+c.nve;if(T.qua||!tong)return;
   var D=T.dong.filter(function(d){return d.q}),ke=T.nguoi>8?D.map(function(d){return '- '+d.ten+': '+sv(d.q)+' khách, '+d.nv.filter(function(x){return x.q}).length+' người'}):[].concat.apply([],D.map(function(d){return d.nv.filter(function(x){return x.q}).map(function(x){return '- '+x.ten+': '+sv(x.q)+(D.length>1?' ('+d.ten+')':'')})}));
   P.hoi((cu||TIEP()?'Chuyển ':'Giao ')+sv(tong)+' khách'+(cu?' đang do '+tenNv(cu):TIEP()?' sang người khác':'')+'?\n'+ke.concat(c.nve?['- Về đúng người đang chăm: '+sv(c.nve)]:[]).join('\n')+(T.con?'\nCòn '+sv(T.con)+' khách giữ nguyên.':'')+(TIEP()?'\nNgười đang giữ không thấy các khách này nữa. Lịch sử gọi, nhắn vẫn giữ.':'')+
     (c.vg.length&&VG==='van'?'\nChú ý: '+sv(c.vg.length)+' khách trong nhóm này đang có người khác chăm.':c.vg.length-c.nve>0?'\n'+sv(c.vg.length-c.nve)+' khách trùng để nguyên, không giao.':''),{ok:cu||TIEP()?'Chuyển khách':'Giao khách'}).then(function(y){if(!y)return;
    /* mỗi lần gửi tối đa 500 khách, không cắt đôi một khách */
    var phan=xepKhach(T),viec=[],so=0,i=0,them=function(m,a,ve){for(var k=0;k<a.length;k+=500)viec.push({m:m,a:a.slice(k,k+500),ve:ve})};Object.keys(phan).forEach(function(m){them(m,phan[m])});kv.forEach(function(m){them(m,c.ve[m],1)});nut.disabled=true;
    viec.reduce(function(p,w){return p.then(function(){nut.textContent='Đang giao '+(++i)+'/'+viec.length+'…';return goi('u_kc_giao',{p_ma_kcs:maKc(w.a),p_ma_tk:w.m,p_req:rid()}).then(function(){w.xong=1;so+=w.a.length})})},Promise.resolve()).then(function(){doiPhan();LS.luc=0;toast((TIEP()?'Đã chuyển ':'Đã giao ')+sv(so)+' khách.');taiDs().then(taiPhu,taiPhu)},function(er){
     /* lỗi giữa chừng: chỉ giữ phần chưa giao (đúng khách, đúng người, đúng số) để bấm lại giao nốt */
     var thieu=0;TICH={};SOG={};CH={};DSNV.forEach(function(a){CH[a.ma_tk]=0});viec.forEach(function(w){if(w.xong)return;w.a.forEach(function(g){TICH[g.khoa]=1});thieu+=w.a.length;if(!w.ve){CH[w.m]=1;SOG[w.m]=(SOG[w.m]||0)+w.a.length}});if(TIEP()){TL.giu=Object.assign({},TICH);TL.giuSo=(TL.giuSo||0)+1}LS.luc=0;
     toast(((er&&er.message)||'Không giao được')+' · đã giao '+sv(so)+', còn '+sv(thieu)+' khách đã tích sẵn: bấm '+(TIEP()?'Chuyển':'Giao')+' để giao nốt.');veChia();taiDs().then(taiPhu,taiPhu)})})};
  ganPhu(box);
  $('#cdgan').onclick=function(){var v=$('#cddoi').value,ds=dungDe(nhomKhach()),b=this;if(v==='?'){toast('Chọn chủ đề trước.');return}
   P.hoi((v?'Gắn chủ đề cho ':'Bỏ chủ đề của ')+sv(ds.length)+' khách?',{ok:v?'Gắn chủ đề':'Bỏ chủ đề'}).then(function(y){if(!y)return;b.disabled=true;
   goi('u_kc_chu_de',{p_ma_kcs:maKc(ds),p_chu_de:v,p_req:rid()}).then(function(r){xong('Đã đổi chủ đề '+r.so+' khách'+(r.bo_qua?', bỏ qua '+r.bo_qua+' khách đã có ở chủ đề đó':'')+'.')},function(e){b.disabled=false;loi(e)})})};
  $('#cdchung').onclick=function(){var ds=dungDe(nhomKhach()),ids=maKc(ds),b=this;P.hoi('Chuyển '+sv(ds.length)+' khách về để chung?',{ok:'Chuyển'}).then(function(y){if(!y)return;b.disabled=true;
   goi('u_kc_chung',{p_ma_kcs:ids,p_shop_them:$('#cdshop').value||null,p_req:rid()}).then(function(r){xong('Đã chuyển '+r.so+' khách về để chung.'+(r.so<ids.length?' '+(ids.length-r.so)+' khách giữ nguyên vì chưa biết shop nguồn.':''))},function(e){b.disabled=false;loi(e)})})}};
 /* quay lại màn sau khi đi chỗ khác: đang để trống ô nhập tay thì về lại phần chia */
 if(LA_ASM){var moiPc=window.KCLIVE.moi;window.KCLIVE.moi=function(){if(MODE===1&&!NAPM&&dangPc()&&!$('#fn').value&&!$('#fp').value)vaoChia();moiPc()}}}

/* ---------- Soạn tin dùng chung màn của Data và Cọc; ngày sinh, người giám hộ (Hải 13/12) ---------- */
var TEN_KIEU={ZALO:'Zalo',SMS:'SMS',SAO_CHEP:'Sao chép'};
function luuHs(k,sinh,ph,gt){return goi('u_kc_sua_hs',{p_ma_kc:k.ma,p_ngay_sinh:sinh,p_phu_huynh:ph,p_gioi_tinh:gt,p_req:rid()}).then(function(r){return r},function(e){
  if(/could not find|schema cache/i.test((e&&e.message)||''))throw {message:'Chưa lưu được vào hồ sơ: máy chủ chưa chạy bản SQL 031.'};throw e})}
function tinO(k,t){var them=k.them||{},nf=Object.keys(them).filter(function(x){return /^nhóm/i.test(x)}).map(function(x){return String(them[x])})[0]||k.lf||'',vx=VX[k.vx][0];
  return {ma:k.ma,ten:k.ten,sdt:k.sdt,ngay_sinh:k.sinh,gioi_tinh:k.gt,phu_huynh:k.ph,vaccine:/^chưa rõ/i.test(vx)?'':vx,mui:k.mui,ngay:k.ngay,ngay_hen:k.ngayHen,loai:k.loai,nhom:careStep(t),nhom_file:nf,tu_file:!!k.lf,lan:k.lan,nhan:(k.sent||[]).length,file:choTin(k),
    onSent:function(kieu,tin){askSent(k,TEN_KIEU[kieu],tin)},
    onSaveDob:function(v){return luuHs(k,v,null,null).then(function(){k.sinh=v;taiDs()})}}}
var openSheet0=openSheet;openSheet=function(k,t,kt){var M;try{M=P.MSG}catch(e){}
  if(!M||!M.openKC)return openSheet0(k,t);var o=tinO(k,t);o.ktrMo=kt;M.openKC(o)};
/* 29/12 (anh Hải): nút mẫu khai trương cho nhân viên Trung tâm Thanh Trì; khách vừa tiêm thì hỏi thăm trước, chưa mời */
var drawKt=drawD;drawD=function(){drawKt();var x=list().filter(function(y){return y.k.id===cur})[0],a=$('#dt .acts3'),M,V,o;if(!x||!a||x.k.xong||x.k.thieu||x.k.cho)return;try{M=P.MSG;V=P.VXKT}catch(e){}
  if(!M||!M.ktrK||!V||!(o=M.ktrK(tinO(x.k,x.t)))||o.viec==='sau')return;a.insertAdjacentHTML('afterend',V.nut(o));var b=$('#dt [data-ktmo]');if(b)b.onclick=function(){openSheet(x.k,x.t,1)}};
function tuoiChu(iso){if(!iso)return '';var d=Math.round((TD-new Date(iso+'T00:00:00'))/864e5);if(!(d>=0))return '';return d<60?d+' ngày tuổi':d<730?Math.floor(d/30.4375)+' tháng tuổi':Math.floor(d/365.25)+' tuổi'}
var HS_MO={};
function veHs(k,box){var s=box.querySelector('.card .sec');if(!s)return;
  var mo=HS_MO[k.ma]!==undefined?HS_MO[k.ma]:!k.sinh,tom=k.sinh?'Sinh '+k.sinh.split('-').reverse().join('/')+' · '+tuoiChu(k.sinh):'Chưa có ngày sinh';
  if(k.ph)tom+=' · giám hộ: '+k.ph;
  s.insertAdjacentHTML('afterend','<details class="sec fold" id="hs"'+(mo?' open':'')+'><summary style="flex-wrap:wrap;column-gap:8px;row-gap:4px;padding:4px 0">Tuổi và người giám hộ <span class="tg'+(k.sinh?'':' t-warn')+'" style="white-space:normal">'+esc(tom)+'</span></summary>'+
    '<label class="f">Ngày sinh người tiêm<input type="date" id="hsns" min="1900-01-01" max="'+hn+'" value="'+esc(k.sinh||'')+'"></label>'+
    '<label class="f">Phụ huynh, người giám hộ (bỏ trống nếu khách tự tiêm)<input id="hsph" autocomplete="off" value="'+esc(k.ph||'')+'"></label>'+
    '<label class="f">Giới tính<select id="hsgt">'+['','Nam','Nữ'].map(function(v){return '<option value="'+v+'"'+(v===(k.gt||'')?' selected':'')+'>'+(v||'Chưa rõ')+'</option>'}).join('')+'</select></label>'+
    '<button class="btn o" id="hsluu">Lưu hồ sơ</button><div class="hint">Có ngày sinh thì tin gợi ý vaccine đúng độ tuổi. Có người giám hộ hoặc dưới 18 tuổi thì tin gọi "bố mẹ bạn …".</div></details>');
  var d=$('#hs');d.ontoggle=function(){HS_MO[k.ma]=d.open};
  $('#hsluu').onclick=function(){var b=this,sinh=$('#hsns').value||null,ph=$('#hsph').value.trim(),gt=$('#hsgt').value;
    if(sinh&&(sinh>hn||sinh<'1900-01-01')){toast('Ngày sinh chưa đúng.');return}
    b.disabled=true;luuHs(k,sinh,ph===(k.ph||'')?null:ph,gt===(k.gt||'')?null:gt).then(function(){HS_MO[k.ma]=false;toast('Đã lưu hồ sơ khách.');taiDs()},function(e){b.disabled=false;loi(e)})}}
var drawHS=drawD;drawD=function(){drawHS();var k=K.filter(function(k){return k.id===cur})[0],box=$('#dt');if(!k||!box||k.thieu||k.cho)return;veHs(k,box)};

/* ========== 19/12 (anh Hải): khách từ file chia theo chiến dịch ==========
   Nhân viên cần thấy ngay: mũi tiêm gần nhất và nên mời mũi gì (theo đúng thứ tự trong file). Nằm trong mục "Vaccine" sẵn có, đưa lên trước nút gọi. */
var BENH=[[/sxh|sốt xuất huyết/,'Sốt xuất huyết'],[/(nmc|não mô cầu)\s*acyw/,'Não mô cầu ACYW'],[/(nmc|não mô cầu)\s*bc/,'Não mô cầu BC'],[/(nmc|não mô cầu)\s*b/,'Não mô cầu B'],[/phế cầu/,'Phế cầu'],[/hpv/,'HPV'],[/rota/,'Rota'],[/viêm gan a\s*\+\s*b/,'Viêm gan A+B'],[/viêm gan a/,'Viêm gan A'],[/viêm gan b/,'Viêm gan B'],[/nhật bản/,'Viêm não Nhật Bản'],[/sởi/,'Sởi, quai bị, Rubella'],[/ho gà/,'Bạch hầu, ho gà, uốn ván'],[/bạch hầu/,'Bạch hầu, uốn ván'],[/uốn ván/,'Uốn ván'],[/6 trong 1/,'6 trong 1'],[/5 trong 1/,'5 trong 1'],[/4 trong 1/,'4 trong 1'],[/cúm/,'Cúm'],[/th[ủu][ỷy]? ?đậu/,'Thủy đậu'],[/zona/,'Zona'],[/dại/,'Dại'],[/^tả/,'Tả'],[/lao|bcg/,'Lao']];
function tenBenh(s){s=String(s||'').normalize('NFC').trim();var t=s.toLowerCase(),b=BENH.filter(function(x){return x[0].test(t)})[0];return b?b[1]:s.charAt(0).toUpperCase()+s.slice(1)}
function tenHang(s){s=String(s||'').normalize('NFC').replace(/\([^)]*\)/g,' ').replace(/\s\d+([.,]\d+)?\s*(ml|liều|dose|u\b).*$/i,'').replace(/\s(vial|inj)\b.*$/i,'').replace(/\s+/g,' ').trim();
 if(/^uốn ván/i.test(s))return '';return s.replace(/GCFLU/,'GCFlu').replace(/\p{Lu}{5,}/gu,function(w){return w.charAt(0)+w.slice(1).toLowerCase()})}
/* "Não Mô Cầu B – BEXSERO (mũi 3/3)", "SXH (QDENGA)", "Cúm – A/B/C (nhắc năm)" → tên bệnh, tên vắc xin, mũi thứ mấy */
function tachMui(s){var co={};return String(s||'').normalize('NFC').split(' · ').map(function(p){p=p.trim();if(!p||/nối gói/i.test(p))return null;
  var mui=(p.match(/\(mũi (\d+\/\d+)\)/i)||[])[1]||'',q=p.replace(/\((mũi|nhắc)[^)]*\)/gi,'').trim(),m=q.match(/^(.+?)\s+–\s+(.+)$/)||q.match(/^([^(]+?)\s*\((.+)\)$/),b=tenBenh(m?m[1]:q),h=m?m[2].replace(/\s\d+([.,]\d+)?\s*ml.*$/i,'').split('/').map(tenHang).filter(Boolean):[];
  var k=b+'|'+h.join('/');if(co[k])return null;co[k]=1;
  return {benh:b,hang:h,mui:mui,ten:b+(h.length===1?' ('+h[0]+')':''),tim:h.concat([b])}}).filter(Boolean)}
function ngayNgan(s){var m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*$/);if(!m)return '';return (m[3].length===2?'20'+m[3]:m[3])+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2)}
function cachDay(iso){var d=Math.round((TD-new Date(iso+'T00:00:00'))/864e5);return d<0?'':d===0?'hôm nay':d<45?d+' ngày trước':d<730?Math.round(d/30.44)+' tháng trước':Math.floor(d/365.25)+' năm trước'}
function cotFile(k,re){var t=k.them||{},c=Object.keys(t).filter(function(x){return re.test(x)})[0];return c?String(t[c]):''}
function hsFile(k){if(k._hs!==undefined)return k._hs;var t=k.them||{};if(!t['Việc']||!/^(Nhắc mũi|Nhắc cúm năm|Mời tiêm|Nối gói)$/.test(t['Việc']))return k._hs=null;
 var g=t['Mũi gần nhất']||'',ng=ngayNgan(g),vx=g.replace(/\s*–\s*(\d{1,2}\/\d{1,2}\/\d{2,4})?\s*$/,'').replace(/^[–\s-]+$/,''),goi=cotFile(k,/^tình trạng gói/i),lich=String(t['Lịch từng mũi']||'').split(' · '),chinh=tachMui(VX[k.vx][0]);
 chinh.forEach(function(m,i){m.hen=chinh.length>1&&lich[i]&&/\d/.test(lich[i])?lich[i]:chinh.length===1&&k.ngayHen?ngayVN(k.ngayHen):''});
 var them=tachMui(cotFile(k,/^gợi ý/i)).filter(function(m){return !chinh.some(function(c){return c.benh===m.benh})});
 var moc=ngayNgan(t['Ngày mốc']),tt=t['Trạng thái']||'',lech=moc?Math.round((TD-new Date(moc+'T00:00:00'))/864e5):null,sap=/sắp hết/i.test(tt),con=(goi.match(/còn (\d+) mũi/i)||tt.match(/còn (\d+) mũi/i)||[])[1]||'';
 /* số ngày trong file đứng yên từ hôm xuất file: tính lại theo hôm nay */
 if(t['Việc']==='Nối gói'&&lech!==null)tt=lech>0?'Gói đã hết '+lech+' ngày':lech===0?'Gói hết hôm nay':'Gói còn '+(-lech)+' ngày';
 else if(t['Việc']==='Nhắc cúm năm'&&lech!==null)tt='Mũi cúm cuối cách '+lech+' ngày';
 else if(/^chưa từng tiêm( –|$)/i.test(tt))tt='Chưa tiêm mũi này'+(/đủ tuổi/i.test(tt)?' – đủ tuổi theo phác đồ':'');
 return k._hs={viec:t['Việc'],mua:t['Tên là']==='Người mua',gan:vx?(tenHang(vx)||tenBenh(vx)):'',ganNgay:ng,tong:t['Đã tiêm tại LC']||'',chinh:chinh,them:them,goi:goi,con:con,moc:moc,lech:lech,sap:sap&&lech!==null&&lech<=0,tt:tt,bs:/BS khám|⚠/.test(cotFile(k,/^kiểm tuổi/i))}}
function dsTen(a,n){var b=a.slice(0,n||9).map(function(m){return a.length>1&&n?m.benh:m.ten});return b.join(' · ')+(n&&a.length>n?' +'+(a.length-n):'')}
function viecTxt(h){return h.viec==='Nối gói'?(h.sap?'Nhắc tiêm nốt'+(h.con?' '+h.con+' mũi đã trả':'')+', rồi mời gói tiếp':'Mời gói tiếp theo'):''}
function choTin(k){var h=hsFile(k);if(!h)return null;return {mua:h.mua,viec:{'Nhắc mũi':'nhac','Nhắc cúm năm':'nam','Mời tiêm':'moi','Nối gói':'goi'}[h.viec],chinh:h.chinh,them:h.them,gan:h.gan,ganNgay:h.ganNgay,goiNgay:h.viec==='Nối gói'?h.moc:'',goiSap:h.sap,goiCon:h.con}}
window.KCVAC=function(k){var h=hsFile(k);return h?(h.chinh[0]?h.chinh[0].ten:''):VX[k.vx][0]};

/* việc mời tiêm, nối gói: không có ngày hẹn nên không tính trễ; gói sắp hết, vừa hết thì xếp trước */
var taskCd=task0;task0=function(k){var h=hsFile(k);if(!h||k.xong)return taskCd(k);
 if(h.viec==='Nhắc mũi'){var t0=taskCd(k);if(k.ngayHen===HOMNAY&&t0.tag==='Còn 0 ngày'){t0.tag='Hẹn hôm nay';t0.why='Lịch hẹn là hôm nay.'}return t0}
 var s=h.viec==='Nối gói'?(h.sap?75:Math.max(41,62-Math.max(0,h.lech||0)/18)):h.viec==='Nhắc cúm năm'?58:h.con?54:50;
 return {s:s,g:h.viec==='Nhắc cúm năm'?'mui':'moi',tag:h.tt?h.tt.split(' – ')[0]:h.viec,cls:s>=70?'hi':'md',why:h.viec==='Nối gói'?viecTxt(h)+'.':h.tt?h.tt+'. '+(h.viec==='Nhắc cúm năm'?'Nhắc tiêm cúm năm nay':'Mời theo thứ tự trong file')+', hỏi khách đã tiêm ở nơi khác chưa.':''}};

var drawLF=drawL;drawL=function(){var co=K.some(function(k){return !k.xong&&hsFile(k)&&task(k).g==='moi'}),i=FL.map(function(f){return f[0]}).indexOf('moi');
 if(!NG&&co&&i<0)FL.splice(FL.map(function(f){return f[0]}).indexOf('mui')+1,0,['moi','Mời tiêm']);if(!co&&i>=0){FL.splice(i,1);if(flt==='moi')flt='can'}
 drawLF();var M=theoId();[].forEach.call(document.querySelectorAll('#ls [data-i]'),function(e){var k=M[e.dataset.i],h=k&&hsFile(k);if(!h)return;var a=e.querySelector('.r2'),b=e.querySelector('.vxl'),c=e.querySelector('.r1 .tg');
  if(a)a.textContent=h.gan?'Gần nhất: '+h.gan+(h.ganNgay?' · '+ngayVN(h.ganNgay):''):'Chưa rõ mũi gần nhất';
  if(b)b.innerHTML='<span>'+esc(h.viec==='Nối gói'?viecTxt(h):(h.viec==='Nhắc mũi'?'Nhắc: ':h.viec==='Nhắc cúm năm'?'Nhắc: ':'Mời: ')+(dsTen(h.chinh,3)||'theo tuổi')+(h.chinh.length===1&&h.chinh[0].mui?' · mũi '+h.chinh[0].mui:''))+'</span>';
  if(c&&h.con){c.className='tg t-ok';c.textContent='Còn '+h.con+' mũi đã trả'}})};

var drawCd=drawD;drawD=function(){drawCd();var k=K.filter(function(k){return k.id===cur})[0],h=k&&hsFile(k),card=$('#dt .card');if(!h||!card)return;
 var sub=card.querySelector('.hd2 .hint');if(sub)sub.textContent=(h.mua?'Người mua · người tiêm: ':'')+[k.gt?k.gt.toLowerCase():'',k.sinh?tuoiChu(k.sinh):'chưa có ngày sinh'].filter(Boolean).join(', ')+(k.lcv?' · '+k.lcv:'');
 [].forEach.call(card.querySelectorAll('.sec'),function(s){var t=s.querySelector('h3'),n=t?t.textContent:'';
  if(n==='Thông tin từ file'||n==='Nguồn khách')[].forEach.call(s.querySelectorAll('.kv>span'),function(x){
   if(x.textContent==='Người cọc')x.textContent='NV phụ trách (file)';
   if(/^(Mũi gần nhất|Đã tiêm tại LC|Gợi ý|Tình trạng gói|Tên là|Việc|Trạng thái|Ngày mốc|Lịch từng mũi)/i.test(x.textContent)){x.nextElementSibling.remove();x.remove()}});
  if(n==='Thông tin từ file'&&!s.querySelector('.kv>span'))s.remove()});
 var num=function(a){return a.map(function(m,i){return '<div>'+(a.length>1?(i+1)+'. ':'')+esc(m.ten)+(m.hang.length>1?' <span class="hint">'+esc(m.hang.join(', '))+'</span>':'')+(m.mui?' · mũi '+esc(m.mui):'')+(m.hen?' <span class="hint">hẹn '+esc(m.hen)+'</span>':'')+'</div>'}).join('')};
 var dong=[['Mũi gần nhất',h.gan?esc(h.gan)+(h.ganNgay?' · '+ngayVN(h.ganNgay)+' <span class="hint">('+cachDay(h.ganNgay)+')</span>':''):'File không ghi'],['Đã tiêm tại LC',h.tong?esc(h.tong)+' mũi':''],
  [h.viec==='Nối gói'?'Việc cần làm':h.viec==='Mời tiêm'?'Nên mời':'Cần nhắc','<span style="color:var(--td)">'+(h.viec==='Nối gói'?esc(viecTxt(h)):num(h.chinh)||'Theo tuổi')+'</span>'],
  ['Mời thêm',num(h.them)],['Gói tiêm',esc((h.viec==='Nối gói'&&h.tt?h.tt+(h.moc?' (hết '+ngayVN(h.moc)+')':'')+'. ':'')+h.goi)],['Lưu ý',h.bs?'<i class="ei e-warn"></i>Bác sĩ khám trước khi tiêm':'']].filter(function(x){return x[1]});
 var html='<h3>Vaccine</h3><div class="kv">'+dong.map(function(x){return '<span>'+x[0]+'</span><b>'+x[1]+'</b>'}).join('')+'</div>',cu=[].filter.call(card.querySelectorAll('.sec'),function(s){var t=s.querySelector('h3');return t&&t.textContent==='Vaccine'})[0],dau=card.querySelector('.sec');
 if(!cu){cu=document.createElement('div');cu.className='sec'}cu.innerHTML=html;cu.id='vxfile';if(dau&&dau!==cu)dau.parentNode.insertBefore(cu,dau);else if(!dau)card.appendChild(cu);
 var gy=[].filter.call(card.querySelectorAll('.sec .hint'),function(x){return /^Gợi ý lần này/.test(x.textContent)})[0];
 if(gy)gy.innerHTML='Gợi ý lần này: <b>'+esc(h.viec==='Nối gói'?viecTxt(h):(h.viec==='Mời tiêm'?'Mời ':'Nhắc ')+(h.chinh[0]?h.chinh[0].ten:'theo tuổi'))+'</b>. Bấm Soạn tin để xem, đổi nội dung, rồi gửi Zalo / SMS hoặc chép tin.'};
/* 24/12: mở Tư vấn mũi tiêm (hoặc Theo tuổi khi chưa duyệt) với ngày sinh, giới tính, mũi gần nhất của khách đang xem */
var drawTv=drawD;drawD=function(){drawTv();var k=K.filter(function(k){return k.id===cur})[0],card=$('#dt .card'),M;try{M=P.MSG}catch(e){}if(!k||!card||!M||!M.lookup||k.thieu||k.cho)return;
 var s=[].filter.call(card.querySelectorAll('.sec'),function(x){var t=x.querySelector('h3');return t&&t.textContent==='Vaccine'})[0]||card,b=document.createElement('button');b.type='button';b.className='btn o';b.id='tvkc';b.style.marginTop='10px';b.textContent='Tư vấn vaccine cho khách';
 b.onclick=function(){var h=hsFile(k);M.lookup({tab:'tuoi',kh:{khoa:'KC:'+k.ma,ten:k.ten,ns:k.sinh||'',gt:k.gt||'',da:h&&h.gan?[{ten:h.gan,ngay:h.ganNgay||''}]:[]}})};s.appendChild(b)};
/* ========== 19/12 (anh Hải): lọc theo ngày ở "Chăm sóc của tôi" ==========
   Chọn một ngày: hàng nút đổi thành kết quả đã ghi trong ngày đó kèm số khách, bấm nút nào ra danh sách khách nút đó. Chỉ đọc nhật ký sẵn có (u_kc_hoat_dong, 90 ngày). */
var HDS=null,hdLuc=0,hdDang=false,hdLoi='',NGAY={},FL0=null;
function homNay(){return VN(Date.now()).slice(0,10)}
function ngayDu(d){return ['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'][new Date(d+'T00:00:00').getDay()]+' '+ngayVN(d)}
document.head.insertAdjacentHTML('beforeend','<style>#lcn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px}#lcn.mot{grid-template-columns:minmax(0,1fr)}#lcn #cdloc{margin:0!important;align-content:end}#lcn .f{font-weight:600;font-size:13px}#ngloc{display:grid;gap:5px;align-content:end}#ngloc .dn{display:flex;justify-content:space-between;align-items:center;gap:6px}#ngloc .lnk{min-height:0;padding:10px 4px;margin:-10px -4px;font-size:13px;font-family:inherit}.ngo{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--line);border-radius:12px;padding:0 12px;min-height:48px;font-size:16px;font-weight:400;background:var(--nen,#fff)}.ngo.co{border-color:var(--teal);background:var(--nhat,#eef8f7);font-weight:700}.ngo:focus-within{outline:3px solid var(--teal);outline-offset:1px}.ngo svg{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}.ngo input{position:absolute;inset:0;width:100%;height:100%;min-height:0;opacity:0;cursor:pointer;padding:0;border:0}.ngo input::-webkit-calendar-picker-indicator{position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:pointer}#ls.hn [data-tt]{display:none}#ls.qk [data-tt]::before{content:"Hiện tại: "}@media(min-width:960px){#lcn{grid-template-columns:minmax(0,1fr) 260px}}</style>');
$('#cdloc').insertAdjacentHTML('beforebegin','<div id="lcn"></div>');$('#lcn').appendChild($('#cdloc'));
$('#lcn').insertAdjacentHTML('beforeend','<div class="f" id="ngloc"><span class="dn">Theo ngày<button type="button" class="lnk" id="nghn">Hôm nay</button></span><span class="ngo"><span id="ngt">Chọn ngày</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg><input type="date" id="ngi" aria-label="Xem khách đã chăm trong ngày"></span></div>');
function taiHd(){if(hdDang)return;hdDang=true;hdLoi='';var l=Date.now();(P.KCHD?P.KCHD():goi('u_kc_hoat_dong',{})).then(function(a){HDS=a||[]},function(e){hdLoi=(e&&e.message)||'Không tải được nhật ký.';if(HDS)toast(hdLoi)}).then(function(){hdDang=false;hdLuc=l;if(NG)drawL()})}
/* gom nhật ký của đúng ngày đang chọn theo khách: kết quả ghi sau cùng trong ngày; chỉ bấm gọi, nhắn mà chưa ghi thì để riêng */
function gomNgay(d){var o={},co={};K.forEach(function(k){if(!k.cho)co[k.ma]=k});
 (HDS||[]).forEach(function(h){if(h.huy||!co[h.ma_kc]||VN(h.luc).slice(0,10)!==d)return;var x=o[h.ma_kc]=o[h.ma_kc]||{luc:h.luc};if(h.kieu==='KQ'){if(!x.kq){x.kq=h.ma_kq;x.ten=TEN_KQ[h.ma_kq]||h.ten_kq||h.ma_kq;x.lan=h.vong;x.luc=h.luc}}else if(!x.kenh)x.kenh=h.kenh});
 K.forEach(function(k){if(k.cho)return;var xg=k.xong&&k.xongLuc&&VN(k.xongLuc).slice(0,10)===d,x=o[k.ma];if(!xg&&!(k.ngayGhi===HOMNAY&&d===HOMNAY&&!(x&&x.kq)))return;x=o[k.ma]=x||{luc:k.xongLuc||''};if(xg)x.xong=1;if(!x.kq){x.kq=k.kq||'GHI';x.ten=TEN_KQ[k.kq]||(xg?'Hoàn tất':'Đã ghi nhận');if(k.xongLuc)x.luc=k.xongLuc}});return o}
function raNgay(f){if(FL0){FL.splice.apply(FL,[0,FL.length].concat(FL0));FL0=null}NG='';NGAY={};if(f)flt=f;else if(flt.slice(0,2)==='n:')flt='can'}
function chonNgay(d){if(!d){raNgay();cur=null;drawL();return}NG=d;flt='n:*';cur=null;hdLoi='';if(HDS&&Date.now()-hdLuc>30000)taiHd();drawL()}
var listN=list;list=function(){var a=listN();return NG?a.filter(function(x){return NGAY[x.k.ma]}).sort(function(x,y){return String(NGAY[y.k.ma].luc).localeCompare(String(NGAY[x.k.ma].luc))}):a};
var pickN=pick;pick=function(a,f){if(f.slice(0,2)!=='n:')return pickN(a,f);var x=NGAY[a.k.ma];return !!x&&(f==='n:*'?!!x.kq:f==='n:xong'?!!x.xong:f==='n:lh'?!x.kq:x.kq===f.slice(2))};
function veO(){$('#lcn').classList.toggle('mot',$('#cdloc').hidden);$('#ngt').textContent=NG?ngayVN(NG):'Chọn ngày';$('.ngo').classList.toggle('co',!!NG);$('#nghn').textContent=NG?'Bỏ lọc':'Hôm nay';var i=$('#ngi');i.max=homNay();i.min=VN(Date.now()-90*864e5).slice(0,10);if(i.value!==NG)i.value=NG;$('#ls').classList.toggle('hn',!!NG&&NG===homNay());$('#ls').classList.toggle('qk',!!NG&&NG!==homNay())}
var drawLN=drawL;drawL=function(){
 if(NG&&flt.slice(0,2)!=='n:')raNgay(flt);   /* chỗ khác chuyển sang mục thường (vừa nhận khách...) thì thôi lọc ngày */
 if(!NG){drawLN();veO();var nhom={thieu:1,sau:1,mui:1,moi:1,mua:1,cu:1}[flt];if(nhom)$('#cs-sum').textContent=VIS.length+' khách đang hiện · trong đó '+list().filter(function(x){return pick(x,flt)&&pick(x,'can')}).length+' cần làm';return}
 if((!HDS&&!hdLoi)||(P.__kcGhi||0)>hdLuc)taiHd();   /* tải lỗi thì dừng, chọn lại ngày mới thử lại */
 if(!HDS){veO();$('#fl').innerHTML='';$('#cs-sum').textContent=ngayDu(NG);$('#ls').innerHTML='<div class="cs-empty">'+esc(hdLoi||'Đang tải…')+'</div>';$('#dt').innerHTML='<div class="cs-empty">Chọn một khách ở danh sách.</div>';return}
 NGAY=gomNgay(NG);if(!FL0)FL0=FL.slice();
 var dem={},ten={},n=0,xg=0,lh=0;list().forEach(function(x){var o=NGAY[x.k.ma];if(o.xong)xg++;if(!o.kq){lh++;return}n++;dem[o.kq]=(dem[o.kq]||0)+1;ten[o.kq]=o.ten});
 FL.splice.apply(FL,[0,FL.length,['n:*','Đã chăm'],['n:xong','Đã xong']].concat(Object.keys(dem).sort(function(a,b){return dem[b]-dem[a]}).map(function(m){return ['n:'+m,ten[m]]}),lh?[['n:lh','Mới gọi/nhắn, chưa ghi']]:[]));
 if(!FL.some(function(f){return f[0]===flt})||(flt==='n:*'&&!n&&lh&&cur===null))flt=n||!lh?'n:*':'n:lh';
 drawLN();veO();$('#cs-sum').textContent=ngayDu(NG)+': đã chăm '+n+' khách, '+xg+' đã xong'+(lh?', '+lh+' mới gọi hoặc nhắn':'');
 var M=theoId();[].forEach.call(document.querySelectorAll('#ls [data-i]'),function(e){var k=M[e.dataset.i],o=k&&NGAY[k.ma];if(!o)return;var g=o.luc?VN(o.luc).slice(11,16)+' · ':'',s='<div data-ng style="margin-top:6px;font-size:13px;font-weight:700;color:var(--td2,#146767)">'+(o.kq?'✓ '+g+(o.lan?'Lần '+o.lan+': ':'')+esc(o.ten):g+({GOI:'Đã bấm gọi',SAO_CHEP:'Đã chép tin'}[o.kenh]||'Đã mở '+(TEN_KENH[o.kenh]||'nhắn tin'))+', chưa ghi kết quả')+'</div>',tt=e.querySelector('[data-tt]');if(tt)tt.insertAdjacentHTML('beforebegin',s);else e.insertAdjacentHTML('beforeend',s)});
 var tr=$('#ls .cs-empty');if(tr){if(cur===null)$('#dt').innerHTML='<div class="cs-empty">Chọn một khách ở danh sách.</div>';var co={},gan='';K.forEach(function(k){if(!k.cho)co[k.ma]=1});HDS.forEach(function(h){if(!gan&&h.kieu==='KQ'&&!h.huy&&co[h.ma_kc])gan=VN(h.luc).slice(0,10)});
  tr.innerHTML=n+lh?'Không có khách ở mục này trong ngày '+ngayVN(NG)+'.':'Ngày '+ngayVN(NG)+' chưa ghi nhận khách nào.'+(gan&&gan!==NG?'<br><button type="button" class="btn o" id="nggan" style="margin-top:12px">Xem ngày gần nhất có làm: '+ngayVN(gan)+'</button>':'');var b=$('#nggan');if(b)b.onclick=function(){chonNgay(gan)}}};
$('#ngi').onclick=function(){try{this.showPicker()}catch(e){}};
$('#ngi').onchange=function(){var v=this.value;if(v&&(v<this.min||v>this.max)){toast(v>this.max?'Ngày này chưa tới.':'Chỉ xem được 90 ngày gần nhất.');veO();return}chonNgay(v)};
$('#nghn').onclick=function(){chonNgay(NG?'':homNay())};
var moiN=window.KCLIVE.moi;window.KCLIVE.moi=function(){var t=lucTai;moiN();if(NG&&lucTai!==t)taiHd()};   /* quay lại màn sau 30 giây: đọc lại cả nhật ký ngày */
veO();
/* ---------- 26/12: màn Nạp khách của ASM (một chỗ nạp cho Data TCQG và Khách cũ) dùng lại phần tải file ở đây ---------- */
var NAPM=false;$('#p1').insertAdjacentHTML('afterbegin','<div id="napdau" hidden><h2 style="margin-bottom:2px">Nạp khách</h2><p class="sub">Một chỗ nạp file cho Data TCQG và Khách cũ. App tự nhận loại, ghép cột, xem trước rồi mới lưu.</p><div class="chips" style="display:flex;gap:8px;overflow-x:auto;margin:0 0 10px">'+[['A','Tự nhận'],['T','Data TCQG'],['K','Khách cũ']].map(function(x){return '<button type="button" class="chip" aria-pressed="'+(x[0]==='K')+'" data-napl="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div><div class="hint" id="napnhan" style="margin:0 0 10px" hidden>App nhận ra đây là file <b>khách cũ</b>. Không đúng thì bấm Data TCQG ở trên.</div></div>');
$('#file').insertAdjacentHTML('afterend','<div id="napls" class="card" hidden></div>');
$('#napdau').querySelectorAll('[data-napl]').forEach(function(b){b.onclick=function(){if(b.dataset.napl!=='K')P.ASM.napChon(b.dataset.napl)}});
function napLs(){var o=$('#napls');goi('u_kc_nap_ls',{}).then(function(a){a=a||[];if(!NAPM)return;o.hidden=false;var ten=function(m){return (P.D.acc[m]||{}).ho_ten||m};o.innerHTML='<h3 style="margin:0 0 6px">Lịch sử nạp khách cũ</h3>'+(a.length?'<div class="tw"><table><thead><tr><th>Thời gian</th><th>Người nạp</th><th>Thêm</th><th>Cập nhật</th><th>Lỗi</th></tr></thead><tbody>'+a.slice(0,10).map(function(x){return '<tr><td>'+lucVN(x.luc)+'</td><td>'+esc(ten(x.nguoi))+'</td><td>'+x.tao+'</td><td>'+x.cap_nhat+'</td><td>'+x.loi+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="hint">Chưa có lần nạp nào.</div>')},function(){o.hidden=true})}
window.KCLIVE.nap=function(co){co=!!co;var p=$('#p1');if(co){$('#napnhan').hidden=!(P.ASM&&P.ASM.napTin&&P.ASM.napTin());napLsLuc()}if(co===NAPM)return;NAPM=co;$('#napdau').hidden=!co;$('#app').classList.toggle('nap',co);[].forEach.call(p.children,function(e){if(e.tagName==='H2'||e.className==='sub'||(e.className==='seg'&&e.querySelector('#m1')))e.style.display=co?'none':''});if(!co)$('#napls').hidden=true;
 if(ME.vai_tro!=='NHAN_VIEN'){if(!co&&LA_ASM&&dangPc())vaoChia();else setM3(co?2:LA_ASM?3:1)}};
var lsLuc=0;function napLsLuc(){if(Date.now()-lsLuc<5000)return;lsLuc=Date.now();setTimeout(napLs)}
var taiLS=taiDs;taiDs=function(){var r=taiLS.apply(this,arguments);if(NAPM){lsLuc=0;napLsLuc()}return r};
if(HIEN&&P.S&&P.S.page==='a_nap')window.KCLIVE.nap(true);
/* 02/01: mở Phân công khách cũ ngay lúc app đang tải thì khung đã ở đúng mục trước khi phần này chạy, phải tự gọi tải kho */
else if(LA_ASM&&dangPc()&&!$('#p1').hidden&&!TDU)vaoChia();
/* ---------- 26/12: cùng nhà ở nguồn khác. Nhãn ở danh sách, dòng nhắc ở đầu chi tiết, lấy từ trang chính (lien-thong.js) ---------- */
var drawLTK=drawD;drawD=function(){drawLTK();var k=K.filter(function(k){return k.id===cur})[0],h=k&&$('#dt .hd2');if(h&&!$('#dt [data-ltd]'))h.insertAdjacentHTML('afterend','<div data-ltd="K:'+esc(k.ma)+'" style="margin-top:8px"></div>')};
var ltCho=0;function ltVe(){if(ltCho)return;ltCho=1;requestAnimationFrame(function(){ltCho=0;try{if(P.VXLT){P.VXLT.tai();P.VXLT.ve(document)}}catch(e){}})}
new MutationObserver(ltVe).observe(document.body,{childList:true,subtree:true});ltVe();
})();
