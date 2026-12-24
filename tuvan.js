/* TƯ VẤN MŨI TIÊM (anh Hải 24/12/2026). Nằm trong Từ điển vaccine, tab thứ hai.
   Tệp này chỉ có cách tính và giao diện. Quy tắc phác đồ nằm trên máy chủ (u_tv_cau_hinh), không ghi ở đây; chưa có hoặc bác sĩ chưa duyệt thì app dùng tab "Theo tuổi" cũ.
   Thứ tự: 1 sắp hết hạn tuổi → 2 mũi đến hạn, trễ → 3 còn thiếu theo tuổi (bệnh nền tảng của trẻ nhỏ, mùa, hàng ưu tiên tháng chỉ xếp trong bậc 3). */
window.TVTIEM=(function(){
'use strict';
var DAY=864e5,Q=null,CF=null,dang=null,luc=0,tk='';
/* ---------- ngày tháng: chuỗi YYYY-MM-DD, cộng theo lịch ---------- */
function iso(d){return d.toISOString().slice(0,10)}
function nay(){var d=new Date();return iso(new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())))}
function so(s){return Date.parse(s+'T00:00:00Z')}
function cach(a,b){return Math.round((so(b)-so(a))/DAY)}
function cong(s,k,am){var m=/^(\d+)([dwmy])/.exec(k),n=+m[1]*(am?-1:1),d=new Date(so(s));if(m[2]==='d'||m[2]==='w'){d.setUTCDate(d.getUTCDate()+n*(m[2]==='w'?7:1));return iso(d)}
 var g=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n*(m[2]==='y'?12:1));var c=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(g,c));return iso(d)}
function max(a,b){return a>b?a:b}
function dm(s){return s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):''}
function tuoi(ns,t){var a=new Date(so(ns)),b=new Date(so(t)),m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()-(b.getUTCDate()<a.getUTCDate()?1:0);return m<2?Math.floor(cach(ns,t)/7)+' tuần tuổi':m<24?m+' tháng tuổi':m<180&&m%12?Math.floor(m/12)+' tuổi '+m%12+' tháng':Math.floor(m/12)+' tuổi'}
function gap(k){return k==='1y'?'1 năm':k.replace(/^(\d+)([dwmy]).*/,function(_,n,u){return n+' '+{d:'ngày',w:'tuần',m:'tháng',y:'năm'}[u]})}
/* ---------- tính cho một khách ----------
   kh = {ns, gt:'NAM'|'NU'|'', che:''|'cb'|'mt', tuan, nen}; H = {nhóm bệnh: {t:'chua'|'co'|'du'|'kr', v, m:[ngày hoặc '']}} */
function benh(k){for(var i=0;i<Q.benh.length;i++)if(Q.benh[i].k===k)return Q.benh[i];return null}
function vx(b,k){return b.vx.filter(function(v){return v.k===k})[0]||null}
function ten(b){return b.ngan||b.ten}
function nam(d,ns,x){return (!x.tu||d>=cong(ns,x.tu))&&(!x.den||d<cong(ns,x.den))}
function dem(H,k){var h=H[k];return !h?0:h.t==='du'?9:h.t==='co'?(h.m||[]).length:0}
function du(H,k){return dem(H,k)>=(k==='sau1'?3:1)}
/* khoảng lịch theo tuổi lúc tiêm mũi 1 */
function khoang(v,ns,d1,H){for(var i=0;i<v.lich.length;i++){var b=v.lich[i];if(!nam(d1,ns,b)||b.khi&&H[b.khi]&&!du(H,b.khi)||b.khong&&dem(H,b.khong))continue;return b}return null}
function it(c){var m=c.split('~')[1];return m||c.split('@')[0]}
function sauMui(ns,truoc,c,v){var a=c.split('@'),d=cong(truoc,a[0]);if(v.het&&c.indexOf('~')>0&&d>=cong(ns,v.het))d=cong(truoc,it(c));return a[1]?max(d,cong(ns,a[1])):d}
/* ngày muộn nhất còn bắt đầu được (đủ thời gian tiêm hết các mũi trước tuổi tối đa) */
function hanBatDau(v,b,ns){var h=v.den?iso(new Date(so(cong(ns,v.den))-DAY)):'';if(v.het){var d=cong(ns,v.het);b.c.slice().reverse().forEach(function(c){d=cong(d,it(c),1)});h=h&&h<d?h:d}return h}
function tinh(kh,H,t){
 var ns=kh.ns,mt=kh.che==='mt',tw=+kh.tuan||0,R=[],ko=[],song=[],hot=hotNay(t),mua=Q.mua[+t.slice(5,7)]||[],T2=t>=cong(ns,'2y');
 Q.benh.forEach(function(b){var h=H[b.k];if(h&&h.t==='co')(h.m||[]).forEach(function(d){if(!d)return;var v=vx(b,h.v),s=v?v.song:b.vx.every(function(x){return x.song});if(s)song.push(d)})});song.sort();
 var songCuoi=song[song.length-1]||'',songTu=songCuoi?cong(songCuoi,Q.songCach+'d'):'';
 var N=Q.nhom.filter(function(n){return nam(t,ns,n)})[0]||{chinh:[],them:[]},chinh=N.chinh.slice(),them=N.them.slice();
 if(kh.nen)chinh=Q.benhNen.concat(chinh);if(kh.che==='cb'){them=chinh.concat(them);chinh=Q.chuanBi.slice()}if(mt){chinh=Q.mangThai.slice();them=[]}
 var thu=chinh.concat(them).filter(function(k,i,a){return a.indexOf(k)===i});
 function tuoiOk(v){return v.gioi&&kh.gt&&v.gioi!==kh.gt?'gioi':t<cong(ns,v.tu)?'non':v.den&&t>=cong(ns,v.den)||v.het&&t>=cong(ns,v.het)?'gia':''}
 function lua(v,b,n,truoc,nhac){var o={v:v.k,ten:v.ten,vx:v,b:b,tong:b.c.length+1,con:[],ngay:''};
  if(nhac)o.con=[{nhac:1,ngay:max(truoc,t)}];else{var d=n?max(sauMui(ns,truoc,b.c[n-1],v),t):t;for(var i=n;i<=b.c.length;i++){o.con.push({so:i+1,ngay:d,c:b.c[i]||''});if(i<b.c.length)d=sauMui(ns,d,b.c[i],v)}}
  if(v.song&&songTu>o.con[0].ngay){var x=cach(o.con[0].ngay,songTu);o.cho='cách vaccine sống trước '+Q.songCach+' ngày';o.con.forEach(function(c){c.ngay=cong(c.ngay,x+'d')})}
  o.ngay=o.con[0].ngay;return o}
 Q.benh.forEach(function(b){
  if(b.hoi)return;var h=H[b.k]||null,x={k:b.k,b:b,ten:ten(b),hoi:!h,kr:!!h&&h.t==='kr',n:h&&h.t==='co'?(h.m||[]).length:0,lua:[],ly:[],luu:[],bac:0,han:''},idx=thu.indexOf(b.k),so1=null;
  function bo(ly,tt,ngay){x.tt=tt;x.lyKo=ly;x.ngay=ngay||'';ko.push(x)}
  /* thai kỳ: chỉ những vaccine có ghi tuần thai, một mũi, luôn qua bác sĩ */
  if(mt){var th=b.vx.filter(function(v){return v.thai});if(!th.length){if(b.vx.some(function(v){return !tuoiOk(v)}))bo('Không tiêm khi mang thai, để sau sinh','THAI');return}
   var gan=x.n&&h.m[x.n-1];if(b.nhac==='1y'&&gan&&t<cong(gan,b.nhac)){bo('Đã tiêm '+dm(gan)+', nhắc lại từ '+dm(cong(gan,b.nhac)),'DU',cong(gan,b.nhac));return}
   if(gan&&tw&&cach(gan,t)<=tw*7){bo('Đã tiêm trong thai kỳ này ('+dm(gan)+')','DU');return}
   var w=th[0].thai;if(!tw){x.tt='TUAN';x.ly.push('Nhập tuần thai để biết tiêm được chưa (tuần '+w[0]+' đến '+w[1]+').');x.bac=3}else if(tw>w[1]){bo('Quá tuần '+w[1]+' của thai kỳ','QUA');return}
   else{var tuan0=tw<w[0]?cong(t,(w[0]-tw)*7+'d'):t;x.tt=tw<w[0]?'HEN':'CHUA';x.bac=tw<w[0]?0:3;x.ngay=tuan0;x.ly.push(tw<w[0]?'Tiêm từ tuần '+w[0]+' của thai kỳ, dự kiến '+dm(tuan0)+'.':'Đang trong tuần thai tiêm được (tuần '+w[0]+' đến '+w[1]+').');th.forEach(function(v){var o=lua(v,{c:[]},0,'',0);o.con[0].ngay=o.ngay=tuan0;x.lua.push(o)})}
   x.bs='Bác sĩ sản và bác sĩ tiêm chủng quyết định.'+(th[0].thaiGhi?' '+th[0].thaiGhi:'');x.diem=Math.max(0,idx);R.push(x);return}
  if(h&&h.t==='du'){bo('Khách nói đã tiêm đủ'+(b.nhac?', hỏi thêm ngày mũi cuối để tính mũi nhắc':''),'DU');return}
  if(b.phu&&H[b.phu[0]]&&dem(H,b.phu[0])&&!x.n){bo('Đi cùng '+ten(benh(b.phu[0])),'DU');return}
  /* mũi đã có nhờ vaccine phối hợp của nhóm khác (ProQuad, Twinrix) */
  if(!x.n)Q.benh.forEach(function(c){var hc=H[c.k],vc=hc&&hc.t==='co'&&vx(c,hc.v);if(c.k!==b.k&&vc&&(vc.kem||[]).indexOf(b.k)>=0&&c.k!=='sau1')so1={v:vc,m:hc.m,ten:vc.ten}});
  if(so1){bo('Đã có trong '+so1.ten,'DU');return}
  if(x.n){                                                            /* đang dở hoặc đã xong */
   var cu=vx(b,h.v),m=h.m.slice(),cuoi=m[m.length-1],coNgay=m.filter(Boolean)[0]||'';x.roLoai=!!cu;
   if(!cu)cu=b.vx.filter(function(v){var d=coNgay||t;return !v.sau&&(!v.gioi||v.gioi===kh.gt)&&d>=cong(ns,v.tu)&&(!v.den||d<cong(ns,v.den))})[0]||b.vx[0];
   var bd=khoang(cu,ns,m[0]||coNgay||t,H)||cu.lich[cu.lich.length-1],tong=bd.c.length+1,nh=cu.nhac||b.nhac;x.cu=cu;x.tong=tong;
   if(b.k==='cum'&&x.n<tong&&t>=cong(ns,'9y'))tong=x.n;
   if(b.k==='cum'&&cuoi&&t>=cong(cuoi,'11m'))tong=Math.min(tong,x.n);
   if(x.n>=tong){
    if(!nh){bo('Đã đủ '+tong+' mũi '+cu.ten,'DU');return}
    if(!cuoi){x.tt='HOI';x.ly.push('Cần ngày tiêm mũi gần nhất để tính mũi nhắc ('+gap(nh)+' một lần).');R.push(x);return}
    x.ngay=cong(cuoi,nh);x.nhac=1;b.vx.forEach(function(v){if(!tuoiOk(v)&&!v.sau)x.lua.push(lua(v,{c:[]},0,x.ngay,1))});
    if(!x.lua.length){bo('Quá tuổi tiêm nhắc','QUA');return}
    x.ly.push(t<x.ngay?'Mũi gần nhất '+dm(cuoi)+', nhắc lại từ '+dm(x.ngay)+'.':(b.nhac==='1y'?'Mũi cúm gần nhất '+dm(cuoi)+', đã quá 1 năm.':'Mũi gần nhất '+dm(cuoi)+', nhắc lại mỗi '+gap(nh)+'.'))}
   else{
    if(!cuoi){x.tt='HOI';x.ly.push('Đã tiêm '+x.n+'/'+tong+' mũi '+(x.roLoai?cu.ten:'')+'. Cần ngày mũi gần nhất để tính mũi '+(x.n+1)+'.');R.push(x);return}
    if(cu.het&&t>=cong(ns,cu.het)){var thay=b.vx.filter(function(v){return v.sau&&!tuoiOk(v)})[0];if(!thay){bo('Quá tuổi tiêm tiếp '+cu.ten+' (trước '+dm(cong(ns,cu.het))+')','QUA');return}
     x.bs='Quá tuổi dùng '+cu.ten+', bác sĩ chọn '+thay.ten+' cho mũi còn lại.';x.ngay=max(cong(cuoi,it(bd.c[x.n-1])),cong(ns,cu.het));var o1=lua(thay,{c:[]},0,'',0);o1.con[0].so=x.n+1;o1.tong=tong;x.lua.push(o1)}
    else{if(cu.den&&t>=cong(ns,cu.den))x.bs='Đã qua tuổi dùng '+cu.ten+', bác sĩ quyết định mũi còn lại.';x.ngay=sauMui(ns,cuoi,bd.c[x.n-1],cu);x.lua.push(lua(cu,bd,x.n,cuoi,0))}
    x.ly.push('Đã tiêm '+x.n+'/'+tong+' mũi '+cu.ten+'. Mũi '+(x.n+1)+(t<x.ngay?' từ '+dm(x.ngay)+'.':' đến hạn từ '+dm(x.ngay)+'.'));
    if(!m[0]&&bd!==cu.lich[0]||h.thieu)x.luu.push('Chưa đủ ngày của các mũi trước, bác sĩ xem lại số mũi.')}
   if(b.chuyen&&b.chuyen[cu.k]&&x.lua.length){var cg=b.chuyen[cu.k][Math.min(x.n,3)],cs=vx(b,b.chuyen.sang);x.lua=x.lua.filter(function(o){return o.v===cu.k});if(cg&&cs&&!tuoiOk(cs)){var o2=lua(cs,{c:cg.slice(1)},0,'',0),d0=max(cong(cuoi,cg[0]),o2.ngay),lech=cach(o2.ngay,d0);o2.con.forEach(function(c){c.ngay=cong(c.ngay,lech+'d')});o2.ngay=d0;o2.chuyen='chuyển từ '+cu.ten;x.lua.push(o2)}}
   if(!x.roLoai&&b.vx.length>1&&b.nhac!=='1y')x.luu.push('Chưa rõ loại đã tiêm, đang tính theo '+cu.ten+'.');
   var tre=cach(x.ngay,t);x.tt=tre>30?'TRE':tre>=0?'DEN_HAN':'HEN';x.tre=tre;x.bac=tre>=0?2:0}
  else{                                                                /* chưa tiêm, không rõ hoặc chưa hỏi */
   var non='',gia=false,gioi=0,can='';
   b.vx.forEach(function(v){var a=tuoiOk(v);if(a==='gioi'){gioi++;return}if(a==='non'){var d=cong(ns,v.tu);if(!non||d<non)non=d;return}if(a==='gia'){gia=true;return}
    var bd=khoang(v,ns,t,H);if(!bd){var d2='';v.lich.forEach(function(l){if(l.tu&&cong(ns,l.tu)>t&&(!d2||cong(ns,l.tu)<d2))d2=cong(ns,l.tu)});if(d2&&(!non||d2<non))non=d2;return}
    if(bd.can&&dem(H,bd.can[0])<bd.can[1]){can=bd.can[0];return}
    var hb=hanBatDau(v,bd,ns);if(hb&&t>hb){gia=true;return}var o=lua(v,bd,0,'',0);o.han=hb;x.lua.push(o)});
   if(x.lua.some(function(o){return !o.vx.sau}))x.lua=x.lua.filter(function(o){return !o.vx.sau});
   if(!x.lua.length){
    if(can){if(!H[can]){x.tt='HOI';x.ly.push('Hỏi đã tiêm đủ '+ten(benh(can))+' chưa.');if(thu.indexOf(b.k)>=0)R.push(x)}else bo('Hoàn thành '+ten(benh(can))+' trước','CHO');return}
    if(non){if(idx>=0||cach(t,non)<=400)bo('Chưa đến tuổi, tiêm được từ '+dm(non),'NON',non);return}
    if(gia&&(h||idx>=0))bo((h&&h.t!=='kr'?'Chưa tiêm nhưng đã quá tuổi':'Đã quá tuổi tiêm')+(b.qua?'. '+b.qua:''),'QUA');return}
   if(idx<0)return;                                                     /* không nằm trong nhóm nên xét ở tuổi này */
   x.tt='CHUA';x.bac=3;x.ngay=x.lua.reduce(function(a,o){return !a||o.ngay<a?o.ngay:a},'');x.tong=x.lua[0].tong;
   if(x.ngay>t){x.tt='HEN';x.bac=0;x.ly.push('Tiêm được từ '+dm(x.ngay)+' ('+x.lua[0].cho+').')}
   var han=x.lua.some(function(o){return !o.han})?'':x.lua.reduce(function(a,o){return o.han>a?o.han:a},''),cua=T2?180:60;
   if(han&&cach(t,han)<=cua){x.bac=1;x.han=han}
   /* hạn, số mũi và ghi chú tính riêng cho từng loại: đổi loại thì câu phải đổi theo */
   x.lua.forEach(function(o){o.cau=[];if(o.han&&cach(t,o.han)<=cua)o.cau.push('Phải bắt đầu trước '+dm(cong(o.han,'1d'))+', để lâu là quá tuổi tiêm.');
    var s1=o.b.den&&khoang(o.vx,ns,cong(ns,o.b.den),H),m1=s1&&s1.c.length>o.b.c.length?cong(ns,o.b.den):'';
    if(m1&&cach(t,m1)<=180){o.them1={v:o.vx,it:o.b.c.length+1,nhieu:s1.c.length+1,moc:m1};o.them1.cau='Bắt đầu trước '+dm(m1)+' (tròn '+o.b.den.replace('y',' tuổi').replace('m',' tháng')+') chỉ cần '+o.them1.it+' mũi, sau đó phải '+o.them1.nhieu+' mũi.';o.cau.push(o.them1.cau)}
    o.luu=[o.b.ghi,o.b.hoiGhi&&!H[o.b.khi]?o.b.hoiGhi:'',o.vx.ghi].filter(Boolean)});
   var m0=x.lua[0].them1;if(m0){x.bac=1;x.han=x.han&&x.han<m0.moc?x.han:m0.moc}
   if(!x.ly.length)x.mac=x.kr?'Không rõ đã tiêm chưa, bác sĩ quyết định tiêm từ đầu.':x.hoi?'Đúng tuổi cần có, hỏi khách đã tiêm chưa.':'Chưa tiêm, đúng tuổi cần có.'}
  if(b.ghi)x.luu.push(b.ghi);if(b.can&&t>=cong(ns,b.canTu))x.bs=b.can;
  if(kh.gt==='NU'&&t>=cong(ns,'15y')&&t<cong(ns,'50y')&&x.lua.some(function(o){return o.vx.song}))x.thaiSong=1;
  x.mua=mua.indexOf(b.k)>=0;x.hot=hot.indexOf(b.k)>=0;x.phu=chinh.indexOf(b.k)<0;if(x.phu&&x.bac===1){x.bac=3;x.gap=1}
  x.diem=(idx<0?30:idx)+(x.phu?20:0)-(x.mua?2:0)-(x.hot?3:0)-(b.nen&&!T2?100:0)-(x.gap?15:0);
  R.push(x)});
 /* mũi thường tiêm hồi nhỏ mà chưa hỏi: đưa vào mục hỏi thêm, đừng mời ngay (trừ khi sắp hết tuổi) */
 R.forEach(function(x){if(x.hoi&&x.b.nho&&T2&&x.bac===3&&!mt&&kh.che!=='cb')x.tt='HOI'});
 function xep(a,b){return a.bac-b.bac||(a.bac===1&&a.han!==b.han?(a.han<b.han?-1:1):0)||a.diem-b.diem}
 var lam=R.filter(function(x){return x.bac&&x.tt!=='HOI'}).sort(xep);
 return {uu:lam.filter(function(x){return !x.phu||x.bac<3}),them:lam.filter(function(x){return x.phu&&x.bac===3}),hen:R.filter(function(x){return x.tt==='HEN'}).sort(function(a,b){return a.ngay<b.ngay?-1:1}),hoi:R.filter(function(x){return x.tt==='HOI'}).sort(function(a,b){return a.diem-b.diem}),ko:ko,thu:thu,songTu:songTu>t?songTu:''}}
/* ---------- xếp thành các lần đến tiêm ---------- */
function hop(a,b,mt){if(a.x.k===b.x.k)return false;var r=function(o){return o.vx.rieng||mt&&o.vx.thaiRieng};if(r(a.o)||r(b.o))return false;
 if(a.o.vx.song&&b.o.vx.song&&(a.o.vx.songRieng||b.o.vx.songRieng))return false;return (a.o.vx.tranh||[]).indexOf(b.x.k)<0&&(b.o.vx.tranh||[]).indexOf(a.x.k)<0}
function lich(ds,mt){var V=[],r=function(o){return o.vx.rieng||mt&&o.vx.thaiRieng};
 function vuong(e,d){for(var i=0;i<V.length;i++){var g=Math.abs(cach(V[i].ngay,d));for(var j=0;j<V[i].ds.length;j++){var f=V[i].ds[j];
   if(!g&&!hop(e,f,mt))return cong(V[i].ngay,(e.o.vx.song&&f.o.vx.song?Q.songCach:Q.riengCach)+'d');
   if(g&&g<Q.songCach&&e.o.vx.song&&f.o.vx.song)return cong(V[i].ngay,Q.songCach+'d');if(g&&g<Q.riengCach&&(r(e.o)||r(f.o)))return cong(V[i].ngay,Q.riengCach+'d')}}return ''}
 ds.forEach(function(p){var truoc='';p.o.con.forEach(function(c,i){var e={x:p.x,o:p.o,so:c.so,nhac:c.nhac},d=c.ngay;if(truoc&&i)d=max(d,cong(truoc,cach(p.o.con[i-1].ngay,c.ngay)+'d'));
   var ung=V.filter(function(v){var g=cach(d,v.ngay);return g>=0&&g<=21&&!vuong(e,v.ngay)}).sort(function(a,b){return a.ngay<b.ngay?-1:1})[0];
   if(!ung){for(var n=0;n<40;n++){var k=vuong(e,d);if(!k)break;d=k>d?k:cong(d,'7d')}ung=V.filter(function(v){return v.ngay===d})[0];if(!ung){ung={ngay:d,ds:[]};V.push(ung)}}
   ung.ds.push(e);truoc=ung.ngay})});
 return V.sort(function(a,b){return a.ngay<b.ngay?-1:1})}
function hotNay(t){var H=(CF&&CF.hot)||{},k=t.slice(0,7);if(H[k])return H[k];var a=Object.keys(H).filter(function(x){return x<k}).sort();return a.length?H[a[a.length-1]]:[]}
/* ---------- cấu hình từ máy chủ ---------- */
function tai(rpc,ma,lai){if(ma!==tk){Q=CF=null;luc=0;dang=null;tk=ma}if(dang)return dang;if(!lai&&luc&&Date.now()-luc<600000)return Promise.resolve(CF);
 return dang=rpc('u_tv_cau_hinh',{}).then(function(c){CF=c||{};Q=CF.quy_tac||null;luc=Date.now();dang=null;return CF},function(){luc=Date.now();dang=null;return null})}
/* ---------- giao diện: vẽ vào khung từ điển (A = hàm dùng chung do app.js đưa sang, S = trạng thái giữ khi qua lại hồ sơ vaccine) ---------- */
var CSS='.msheet.tvm .mbody{gap:14px}.tvi,.tvk{display:grid;gap:14px;align-content:start;grid-template-columns:minmax(0,1fr);min-width:0}'
+'.tvo1{display:grid;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px;box-shadow:var(--shadow)}.tvo1 .lkage{margin:0}.tvh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.tvh b{font-size:16px}.tvh small,.tvm .mbody small{color:var(--muted);font-size:13px;line-height:1.4}'
+'.tvs{display:flex;gap:6px;flex-wrap:wrap}.tvs button,.tvs label{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:0 12px;min-height:44px;font-weight:600;font-size:14px;display:inline-flex;align-items:center;gap:7px;cursor:pointer}.tvs button.on,.tvs label:has(input:checked){border-color:var(--teal);background:var(--tint);color:var(--teal-d)}.tvs label input[type=checkbox]{width:18px;height:18px;margin:0;accent-color:var(--teal)}.tvs input[type=number]{width:74px}'
+'.tvm input[type=date],.tvm input[type=number],.tvm input[type=text],.tvm select{border:1px solid var(--line);border-radius:12px;padding:9px 10px;background:var(--card);min-height:44px;color:var(--ink);font:inherit;font-size:15px;min-width:0}'
+'.tvls{padding:0 14px 6px}.tvr{border-top:1px solid var(--line);padding:9px 0}.tvr:first-child{border-top:0}.tvr1{display:flex;align-items:center;gap:8px}.tvr1>div:first-child{flex:1;min-width:0}.tvr1 b{display:block;font-size:14px;line-height:1.3}.tvr1 small{display:block}.tvb3{display:flex;flex:none;border:1px solid var(--line);border-radius:12px;overflow:hidden}.tvb3 button{border:0;border-left:1px solid var(--line);background:var(--card);color:var(--muted);font-weight:600;font-size:13px;padding:0 9px;min-height:44px}.tvb3 button:first-child{border-left:0}.tvb3 button.on{background:var(--teal);color:#fff}'
+'.tve{display:grid;gap:8px;margin:8px 0 4px;padding:10px;border-radius:14px;background:var(--bg);border:1px solid var(--line)}.tve select{width:100%}.tvd{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:8px}.tvd label{display:grid;gap:3px;font-size:13px;color:var(--muted)}.tvd input{width:100%}'
+'.tvc{position:relative;display:grid;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px 8px 18px;box-shadow:var(--shadow);overflow:hidden;grid-template-columns:minmax(0,1fr)}.tvc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--teal)}.tvc.tv1:before{background:var(--bad)}.tvc.tv2:before{background:var(--orange)}.tvc1{display:flex;gap:10px;align-items:flex-start}.tvn{flex:none;width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--teal-d);font-weight:700;font-size:14px;display:grid;place-items:center}.tvc1>div{flex:1;min-width:0}.tvc1 b{display:block;font-size:16px;line-height:1.3}.tvc1 small{display:block}.tvc .mtags{margin:0;align-items:flex-start}.tvc .mp{margin:0}.tvc p{margin:0;font-size:14px;line-height:1.5}.tvc p.tvu{color:var(--muted);font-size:13px}.tvc p.tvbs{color:var(--warn);font-size:13px;font-weight:600}.mp.do{background:var(--bad-bg,#fdecea);color:var(--bad)}'
+'.tvx{display:grid;gap:6px}.tvx label{display:flex;gap:9px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:7px 10px;min-height:44px;cursor:pointer;font-size:14px}.tvx label:has(input:checked){border-color:var(--teal);background:var(--tint)}.tvx input{width:18px;height:18px;margin:0;accent-color:var(--teal);flex:none}.tvx span{flex:1;min-width:0}.tvx span small{display:block}.tvx em{font-style:normal;font-weight:700;white-space:nowrap;text-align:right}.tvx em small{display:block;font-weight:500}'
+'.tvq{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:var(--bg)}.tvq>span{flex:1 1 120px;font-weight:600;font-size:14px}.tvf{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:4px}.tvf label{display:inline-flex;align-items:center;gap:7px;font-weight:600;font-size:14px;min-height:44px;cursor:pointer;margin-right:auto}.tvf input{width:19px;height:19px;margin:0;accent-color:var(--teal)}.tvf .mlink{min-height:44px;padding:6px 0}.tvsay{font-size:14px;line-height:1.55;background:var(--bg);border-radius:12px;padding:10px 12px;margin-bottom:6px}'
+'.tvl{display:grid;gap:0;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:4px 14px;box-shadow:var(--shadow)}.tvl>div{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:4px 10px;padding:10px 0;border-top:1px solid var(--line);align-items:baseline}.tvl>div:first-child{border-top:0}.tvl b{font-size:14px}.tvl .meta{white-space:nowrap}.tvl .tong{border-top:2px solid var(--line)}.tvrow{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:9px 12px}.tvrow>div{flex:1;min-width:0}.tvrow b{display:block;font-size:15px}.tvrow small{display:block}'
+'.tvko{display:grid;gap:6px;padding:2px 12px 12px;font-size:14px}.tvko div{display:flex;gap:8px;justify-content:space-between}.tvko span:last-child{color:var(--muted);text-align:right;font-size:13px}.tvasm{display:grid;gap:8px;border:1px dashed var(--teal);border-radius:16px;padding:12px 14px;background:var(--card);font-size:14px;line-height:1.45}.tvasm .btn{min-height:44px}.tvm .mft .abt{flex-direction:row;gap:10px;min-height:52px}.tvm .mft .abt span{justify-items:start;text-align:left}.tvem{display:grid;gap:6px;background:var(--card);border:1.5px dashed var(--line);border-radius:18px;padding:18px 16px;color:var(--muted);font-size:14px;line-height:1.5}.tvem b{color:var(--ink);font-size:16px}'
+'@media(max-width:999px){.tvi{display:contents}#tvls{order:1}.tvk{order:2}#tvas{order:3}#tvas:empty,#tvls:empty{display:none}}@media(min-width:1000px){.tvm .mft .act2{width:100%;max-width:560px;margin-left:auto}.msheet.tvm{max-width:1080px;height:90vh}.msheet.tvm .mbody{display:grid;grid-template-columns:400px minmax(0,1fr);gap:0;padding:0;overflow:hidden}.tvi,.tvk{overflow:auto;overscroll-behavior:contain;padding:14px 16px 18px;height:100%}.tvi{border-right:1px solid var(--line)}.tvb3 button,.tvs button,.tvs label{min-height:40px}.msheet.tvm .mseg{max-width:460px}}'
+'@media(max-width:420px){.tvb3 button{padding:0 7px}.tvl>div{grid-template-columns:80px minmax(0,1fr) auto}}@media(prefers-color-scheme:dark){.tvn,.tvs button.on,.tvs label:has(input:checked){color:#7ee0df}.mp.do{background:#4a1f1f;color:#ffb4ab}}';
var A=null,S=null,R=null,hen=0;
function esc(s){return A.esc(s)}
function khop(v,t){var n=A.nv(t);return v.tim.split('|').some(function(k){return A.has(n,A.nv(k).trim())})}
function gia1(v){var p=A.rows('BANG_GIA').filter(function(r){return khop(v,r.d.ten_vaccine)}).map(function(r){return Number(r.d.gia!=null&&r.d.gia!==''?r.d.gia:r.d.gia_niem_yet)}).filter(function(n){return n>0});return p.length?Math.max.apply(null,p):0}
function km(v){var o=[];A.ctkm().forEach(function(g){if(g.chung)return;g.items.forEach(function(d){if(khop(v,d.ten_sp))o.push({g:g,d:d,combo:/combo/i.test(d.phan_loai||g.loai),goi:/g[oó]i/i.test(d.phan_loai||g.loai)})})});return o}
function tra(d){var n=Number(d.gia_thanh_toan!=null&&d.gia_thanh_toan!==''?d.gia_thanh_toan:d.gia_sau_km);return isNaN(n)?null:n}
/* tiền cho n mũi: gói đúng số mũi nếu có, không thì giá lẻ (đang giảm hoặc niêm yết) */
function tienLo(o){return tien(o.vx,o.con.length,o.tong>o.con.length)}
function tien(v,n,le1){if(!v||!n)return null;var K=km(v).filter(function(x){return !x.combo}),g=K.filter(function(x){return !le1&&x.goi&&+x.d.sl_mui===n&&tra(x.d)}).map(function(x){return tra(x.d)}),l=K.filter(function(x){return !x.goi&&(+x.d.sl_mui||1)===1&&tra(x.d)!=null&&!/bầu|sơ sinh/i.test(x.g.title||'')}).map(function(x){return tra(x.d)}),p=gia1(v),le=l.length?Math.min.apply(null,l):p;
 if(g.length)return {n:Math.min.apply(null,g),goi:1,goc:p*n};return le?{n:le*n,km:l.length&&le<p,goc:p*n}:null}
function st(n){return A.money(n)}
function lyV(x){var c=x.lua&&x.lua.length?chonLua(x):null,l=x.ly.slice(),d=x.lua&&x.lua[0]&&x.lua[0].them1;if(c&&c.cau){l=l.concat(c.cau);if(d&&!c.them1)l.push('Chọn '+x.lua[0].ten+', b'+d.cau.slice(1))}return l.length?l:x.mac?[x.mac]:[]}
function luuV(x){var c=x.lua&&x.lua.length?chonLua(x):null;return (c&&c.luu||[]).concat(x.luu)}
function chonLua(x){var k=S.lua[x.k];return x.lua.filter(function(o){return o.v+(o.chuyen?'*':'')===k})[0]||x.lua[0]}
function kh(){var t=T.nay(),w=+S.tuan||0;return {ns:S.ns,gt:S.gt,che:S.gt==='NU'&&S.ns&&t>=cong(S.ns,'15y')&&t<cong(S.ns,'50y')?S.che:'',tuan:w,nen:S.nen}}
function doiTuoi(){var v=String(S.av||'').trim(),t=T.nay(),m;S.ns='';S.xap='';S.loi='';if(!v)return;
 if(S.am==='ngay'){if(!/^\d{4}-\d\d-\d\d$/.test(v)||v<'1900-01-01'||v>t){S.loi='Ngày sinh không hợp lệ.';return}S.ns=v;return}
 var n=Math.floor(Number(v.replace(',','.')));if(isNaN(n)){S.loi='Nhập bằng số.';return}
 if(S.am==='nam'){if(!/^\d{4}$/.test(v)||n<1900||n>+t.slice(0,4)){S.loi=v.length<4?'':'Năm sinh gồm 4 chữ số.';return}S.ns=n===+t.slice(0,4)?n+'-01-01':n+'-07-01';S.xap='năm sinh'}
 else if(S.am==='tuoi'){if(n<0||n>120){S.loi='Nhập tuổi từ 0 đến 120.';return}S.ns=cong(cong(t,n+'y',1),'6m',1);S.xap='tuổi'}
 else{if(n<0||n>240){S.loi='Nhập số tháng tuổi.';return}S.ns=cong(cong(t,n+'m',1),'15d',1);S.xap='tháng tuổi'}}
function hs(k){return S.H[k]||null}
function tomMui(k){var h=hs(k);if(!h)return '';if(h.t==='chua')return 'chưa tiêm';if(h.t==='kr')return 'không rõ';if(h.t==='du')return 'đã đủ mũi';var d=(h.m||[]).filter(Boolean),v=vx(benh(k),h.v);return (h.m||[]).length+' mũi'+(v?' '+v.ten:'')+(d.length?', gần nhất '+dm(d[d.length-1]):', chưa có ngày')}
function dsHoi(){var t=T.nay(),kq=R,chinh=[],khac=[];Q.benh.forEach(function(b){var h=hs(b.k),tuNho=b.vx.some(function(v){return t>=cong(S.ns,v.tu)&&!(v.gioi&&S.gt&&v.gioi!==S.gt)});if(!tuNho&&!h)return;
  var i=kq.thu.indexOf(b.k);if(b.hoi){if(t<cong(S.ns,'7y')||h)khac.push(b);return}if(i>=0&&i<9)chinh.push([i,b]);else if(h||b.k==='sau1'||i>=0||b.vx.some(function(v){return !v.den||t<cong(S.ns,v.den)}))khac.push(b)});
 return {chinh:chinh.sort(function(a,b){return a[0]-b[0]}).map(function(x){return x[1]}),khac:khac}}
function ba(k){var h=hs(k),t=h?h.t:'';return '<div class="tvb3" role="group" aria-label="'+esc(ten(benh(k)))+'">'+[['chua','Chưa'],['co','Đã tiêm'],['kr','Không rõ']].map(function(o){var on=t===o[0]||o[0]==='co'&&t==='du';return '<button type="button" data-ls="'+k+'|'+o[0]+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'>'+o[1]+'</button>'}).join('')+'</div>'}
function sua(k){var h=hs(k),b=benh(k);if(!h||h.t!=='co'&&h.t!=='du')return '';var n=h.t==='du'?0:(h.m||[]).length,mx=b.nhac==='1y'?3:5,t=T.nay();
 return '<div class="tve">'+(b.vx.length>1?'<select data-lv="'+k+'" aria-label="Loại đã tiêm"><option value="">Loại nào? (không nhớ thì để trống)</option>'+b.vx.map(function(v){return '<option value="'+v.k+'"'+(h.v===v.k?' selected':'')+'>'+esc(v.ten)+'</option>'}).join('')+'</select>':'')
  +'<div class="tvs">'+Array.apply(null,Array(mx)).map(function(_,i){return '<button type="button" data-ln="'+k+'|'+(i+1)+'"'+(n===i+1?' class="on"':'')+' aria-pressed="'+(n===i+1)+'">'+(i+1)+(i?'':' mũi')+'</button>'}).join('')+'<button type="button" data-ln="'+k+'|du"'+(h.t==='du'?' class="on"':'')+' aria-pressed="'+(h.t==='du')+'">Đủ mũi, không nhớ ngày</button></div>'
  +(n?'<div class="tvd">'+h.m.map(function(d,i){return '<label>'+(b.nhac==='1y'&&i===n-1?'Mũi gần nhất':'Mũi '+(i+1))+'<input type="date" min="1950-01-01" max="'+t+'" data-ld="'+k+'|'+i+'" value="'+esc(d||'')+'"></label>'}).join('')+'</div><small>Không nhớ thì để trống. Quan trọng nhất là ngày của mũi gần nhất.</small>':'')+'</div>'}
function dong(b){return '<div class="tvr" data-r="'+b.k+'"><div class="tvr1"><div><b>'+esc(b.k==='sau1'&&T.nay()>=cong(S.ns,'7y')?'Mũi cơ bản hồi nhỏ (5, 6 trong 1)':ten(b))+'</b><small>'+esc(tomMui(b.k)||'chưa hỏi')+'</small></div>'+ba(b.k)+'</div>'+(S.mo===b.k?sua(b.k):hs(b.k)&&/^(co|du)$/.test(hs(b.k).t)?'<button type="button" class="mlink" data-mo="'+b.k+'" style="padding-left:0">Sửa số mũi, ngày tiêm</button>':'')+'</div>'}
function veHoi(){var o=G.querySelector('#tvls');if(!o)return;if(!S.ns||!R){o.innerHTML='';return}var d=dsHoi(),tc=d.chinh.concat(d.khac),da=tc.filter(function(b){return hs(b.k)}).length,rong=G.offsetWidth>=1000||innerWidth>=1000,mo=S.lsMo==null?rong:S.lsMo;
 o.innerHTML='<details class="lkt"'+(mo?' open':'')+' id="tvde"><summary><b>Lịch sử tiêm đã hỏi được: '+da+'/'+tc.length+' nhóm</b><small>'+(mo?'Hỏi được bao nhiêu, máy tính bấy nhiêu.':'Bấm để ghi khách đã tiêm gì, gợi ý sẽ sát hơn.')+'</small></summary><div class="tvls"><div class="tvs" style="padding:4px 0 8px"><button type="button" data-nh="chua">Còn lại chưa tiêm</button>'+(T.nay()>=cong(S.ns,'2y')?'<button type="button" data-nh="nho">Hồi nhỏ tiêm đủ</button>':'')+(da?'<button type="button" data-nh="xoa">Hỏi lại từ đầu</button>':'')+'</div>'+d.chinh.map(dong).join('')+(d.khac.length?'<div class="mh" style="margin:10px 0 2px">Bệnh khác</div>'+d.khac.map(dong).join(''):'')+'</div></details>';
 o.querySelector('#tvde').ontoggle=function(){S.lsMo=this.open}}
/* ---------- kết quả ---------- */
var NHAN={1:['do','Sắp hết hạn'],2:['or','Đến hạn'],3:['','Nên tư vấn']};
function thuoc(x){var o=[],n=NHAN[x.bac]||['','Đợi ngày'];if(x.bac===2&&x.tt==='TRE')n=['or','Trễ '+(x.tre>60?Math.round(x.tre/30.4)+' tháng':x.tre+' ngày')];if(x.gap)n=['do','Sắp hết tuổi'];if(x.bac===3&&!x.gap&&!x.hoi&&!x.kr)n=['gr','Chưa tiêm'];if(x.bac===3&&x.hoi&&!x.gap)n=['ro','Chưa hỏi'];o.push('<span class="mp '+n[0]+'">'+n[1]+'</span>');if(x.mua)o.push('<span class="mp">Đang mùa</span>');if(x.hot)o.push('<span class="mp" title="Chỉ nhân viên thấy">Ưu tiên tháng</span>');return o.join('')}
function luaChon(x){if(!x.lua.length)return '';var c=chonLua(x);return '<div class="tvx" role="radiogroup" aria-label="Loại vaccine '+esc(x.ten)+'">'+(S.moLua===x.k||x.lua.length<3?x.lua:[c]).map(function(o){var n=o.con.length,p=tienLo(o),sm=o.con[0].nhac?'1 mũi nhắc':n+' mũi'+(o.tong>n?' còn lại':'');
  return '<label><input type="radio" name="tv-'+x.k+'" data-lx="'+x.k+'|'+o.v+(o.chuyen?'*':'')+'"'+(o===c?' checked':'')+'><span><b>'+esc(o.ten)+'</b><small>'+esc(sm+(n>1?', cách '+khoangCach(o):'')+(o.chuyen?', '+o.chuyen:'')+(o.ngay>T.nay()?', từ '+dm(o.ngay):''))+'</small></span><em>'+(p?st(p.n)+'<small>'+(o.tong>n?'nếu chưa mua':p.goi?'giá gói':p.km?'đang giảm':n>1?'tổng':'')+'</small>':'<small>chưa có giá</small>')+'</em></label>'}).join('')+(x.lua.length>2&&S.moLua!==x.k?'<button type="button" class="mlink" data-ml="'+x.k+'" style="justify-self:start;padding-left:0">Xem '+(x.lua.length-1)+' loại khác</button>':'')+'</div>'}
function khoangCach(o){var g=[];for(var i=1;i<o.con.length;i++)g.push(gap(o.con[i-1].c||'0d'));return g.join(' rồi ')}
function noi(x){var k=A.nv(x.b.nc).trim(),r=A.nc().filter(function(r){return A.has(A.nv(r.d.benh),k)})[0];return r?A.ncText(r.d):''}
function the(x,i){var c=x.lua.length?chonLua(x):null,s=noi(x),tk='';
 var t1=c&&c.them1||x.lua[0]&&x.lua[0].them1;if(t1){var p1=tien(t1.v,t1.it),p2=tien(t1.v,t1.nhieu);if(p1&&p2&&p2.n>p1.n)tk=' Tiêm sớm đỡ khoảng '+st(p2.n-p1.n)+'.'}
 return '<article class="tvc tv'+(x.gap?1:x.bac)+'"><div class="tvc1"><span class="tvn">'+i+'</span><div><b>'+esc(x.ten)+'</b>'+(x.b.ngan?'<small>'+esc(x.b.ten)+'</small>':'')+'</div></div><div class="mtags">'+thuoc(x)+'</div><p>'+esc(lyV(x).join(' ')+tk)+'</p>'+(luuV(x).length?'<p class="tvu">'+esc(luuV(x).join(' '))+'</p>':'')+(x.bs?'<p class="tvbs">'+esc(x.bs)+'</p>':'')+(x.thaiSong&&Q.thaiSong&&c&&c.vx.song?'<p class="tvu">'+esc(Q.thaiSong)+'</p>':'')
  +(x.hoi&&R.che!=='mt'?'<div class="tvq"><span>Khách đã tiêm chưa?</span>'+ba(x.k)+'</div>':S.mo===x.k&&x.n?sua(x.k):'')+luaChon(x)
  +'<div class="tvf">'+(c?'<label><input type="checkbox" data-lc="'+x.k+'"'+(trongLich(x)?' checked':'')+'>Vào lịch</label>':'')+(s?'<button type="button" class="mlink" data-noi="'+x.k+'" aria-expanded="'+(S.noi===x.k)+'">Nói với khách</button>':'')+(c?'<button type="button" class="mlink" data-hs="'+x.k+'">Hồ sơ vaccine</button>':'')+'</div>'+(S.noi===x.k&&s?'<div class="tvsay">'+esc(s)+' <button type="button" class="mlink" data-chep="'+x.k+'">Sao chép câu này</button></div>':'')+'</article>'}
function hang(x){return '<div class="tvrow"><div><b>'+esc(x.ten)+'</b><small>'+esc(lyV(x).join(' '))+'</small></div>'+(x.lua.length?'<div class="tvs" style="flex:none"><label title="Đưa vào lịch"><input type="checkbox" data-lc="'+x.k+'"'+(trongLich(x)?' checked':'')+' aria-label="Đưa '+esc(x.ten)+' vào lịch">Vào lịch</label></div>':'')+'</div>'}
function trongLich(x){if(S.chon[x.k]!=null)return S.chon[x.k];return R.uu.indexOf(x)>=0&&R.uu.indexOf(x)<3||x.tt==='HEN'&&x.n>0}
function keHoach(){return R.uu.concat(R.them,R.hen).filter(function(x){return x.lua.length&&trongLich(x)})}
function gopCombo(ds){var out=[],k=ds.map(function(x){return x.k});A.ctkm().forEach(function(g){if(g.chung||!/combo/i.test(g.loai))return;var B={};g.items.forEach(function(d){Q.benh.forEach(function(b){b.vx.forEach(function(v){if(khop(v,d.ten_sp))(B[b.k]=B[b.k]||[]).push(v.ten)})})});var kk=Object.keys(B);if(kk.length<2||!kk.every(function(z){return R.uu.concat(R.them,R.hen).some(function(x){return x.k===z&&x.lua.length&&x.lua.some(function(o){return B[z].indexOf(o.ten)>=0})})}))return;out.push({ten:g.title,k:kk,du:kk.every(function(z){return k.indexOf(z)>=0}),den:g.den,ghi:g.note})});return out}
function veKq(){var o=G.querySelector('#tvk');if(!o)return;var y=o.scrollTop,t=T.nay(),h='';
 if(!S.ns){R=null;o.innerHTML=duyet()+'<div class="tvem"><b>Nhập ngày sinh để bắt đầu</b><span>Máy xếp thứ tự: mũi sắp hết tuổi, mũi trễ, rồi mũi còn thiếu theo tuổi.</span><span>Hỏi thêm khách đã tiêm những gì, gợi ý sẽ đổi theo ngay.</span></div>'+cuoi();veHoi();return}
 var K=kh();R=tinh(K,S.H,t);R.che=K.che;var top=R.uu.slice(0,S.het?99:3),con=R.uu.slice(3),pl=keHoach();
 h+=duyet()+'<div class="tvh"><b>'+esc((S.ten?S.ten+' · ':'')+tuoi(S.ns,t))+'</b>'+(S.xap?'<small>Tính gần đúng theo '+S.xap+'. Có ngày sinh thì ngày hẹn mới chính xác.</small>':'')+'</div>';
 if(R.songTu)h+='<div class="mnote"><span>Vừa tiêm vaccine sống, mũi vaccine sống khác từ '+dm(R.songTu)+'.</span></div>';
 h+='<section><div class="mh">'+(R.uu.length?'Tư vấn ngay':'Hôm nay chưa có mũi nào cần tiêm')+'</div>'+top.map(function(x,i){return the(x,i+1)}).join('')+(con.length&&!S.het?'<button type="button" class="abt o" data-het="1">Xem tiếp '+con.length+' mũi: '+esc(con.map(function(x){return x.ten}).join(', '))+'</button>':'')+'</section>';
 if(pl.length){var L=lich(pl.map(function(x){return {x:x,o:chonLua(x)}}),K.che==='mt'),tong=0,thieu=0;pl.forEach(function(x){var c=chonLua(x),p=tienLo(c);if(p)tong+=p.n;else thieu++});
  h+='<section><div class="mh">Lịch tiêm đề xuất</div><div class="tvl">'+L.map(function(v){return '<div><b>'+(v.ngay<=t?'Hôm nay':dm(v.ngay))+'</b><span>'+v.ds.map(function(e){return esc(e.x.ten)+' <small>'+esc(e.o.ten+(e.nhac?', mũi nhắc':', mũi '+e.so))+'</small>'}).join('<br>')+'</span><small class="meta">'+(v.ds.length>1?v.ds.length+' mũi':'')+'</small></div>'}).join('')+'<div class="tong"><b>Tạm tính</b><span><small>'+(thieu?thieu+' loại chưa có giá. ':'')+'Theo giá và khuyến mãi hôm nay, chưa gồm phí khám, phí lưu trữ nếu có</small></span><b>'+(tong?st(tong):'–')+'</b></div></div><div class="mnote"><span>Đã tách vaccine sống cách nhau '+Q.songCach+' ngày và các loại không tiêm chung. Bác sĩ khám và quyết định số mũi mỗi lần.</span></div></section>'}
 var C=gopCombo(pl);if(C.length)h+='<section><div class="mh">Combo hợp với khách</div>'+C.map(function(c){var vm=c.k.indexOf('rsv')>=0&&K.che==='mt';return '<div class="lkb"><b>'+esc(c.ten)+'</b><div>'+esc(c.k.map(function(k){return ten(benh(k))}).join(' + '))+(c.du?'. Cả hai đã có trong lịch.':'. Thêm đủ vào lịch thì được giá combo.')+'</div>'+(vm?'<div class="meta">Mua chung được, nhưng phải tiêm riêng, cách nhau ít nhất 2 tuần.</div>':'')+'<div class="meta">Áp dụng đến '+esc(A.dmy(c.den))+'</div></div>'}).join('')+'</section>';
 if(R.hoi.length)h+='<section><div class="mh">Cần hỏi thêm</div>'+R.hoi.map(function(x){return '<div class="tvc tv3"><div class="tvr1"><div><b>'+esc(x.ten)+'</b><small>'+esc(lyV(x).join(' '))+'</small></div>'+(x.hoi?ba(x.k):'')+'</div>'+(x.hoi?'':sua(x.k))+'</div>'}).join('')+'</section>';
 if(R.hen.length)h+='<section><div class="mh">Đợi đến ngày</div>'+R.hen.map(hang).join('')+'</section>';
 if(R.them.length)h+='<details class="lkt" id="tvth"'+(S.moThem?' open':'')+'><summary><b>Có thể tư vấn thêm ('+R.them.length+')</b><small>'+esc(R.them.map(function(x){return x.ten}).join(', '))+'</small></summary><div style="display:grid;gap:10px;padding:2px 10px 12px">'+(S.moThem?R.them.map(function(x,i){return the(x,R.uu.length+i+1)}).join(''):'')+'</div></details>';
 if(R.ko.length){var th=R.ko.filter(function(x){return x.tt==='THAI'}),kc=R.ko.filter(function(x){return x.tt!=='THAI'});h+='<details class="lkt"><summary><b>Không tư vấn lúc này ('+R.ko.length+')</b><small>Đã đủ mũi, chưa đến tuổi, quá tuổi'+(th.length?', không dùng khi mang thai':'')+'</small></summary><div class="tvko">'+(th.length?'<div><span>'+esc(th.map(function(x){return x.ten}).join(', '))+'</span><span>Không tiêm khi mang thai</span></div>':'')+kc.map(function(x){return '<div><span>'+esc(x.ten)+'</span><span>'+esc(x.lyKo)+'</span></div>'}).join('')+'</div></details>'}
 o.innerHTML=h+cuoi();o.scrollTop=y;var d=o.querySelector('#tvth');if(d)d.ontoggle=function(){if(this.open!==!!S.moThem){S.moThem=this.open;if(this.open)veKq()}};
 veHoi();veChan()}
function cuoi(){return '<div class="mnote"><span>Khách đang sốt, từng dị ứng nặng, suy giảm miễn dịch hoặc mới truyền máu thì chuyển bác sĩ trước.'+(CF.duyet_boi?' Quy tắc do '+esc(CF.duyet_boi)+' duyệt ngày '+dm(iso(new Date(CF.duyet_luc)))+'.':'')+'</span></div><button type="button" class="mlink" data-cu="1" style="justify-self:start;padding-left:0">Xem mọi vaccine hợp tuổi này</button>'}
function duyet(){return A.asm&&!CF.duyet?'<div class="mwarn"><b>Bản xem trước.</b> Bác sĩ chưa duyệt quy tắc nên nhân viên, Quản lý chưa thấy màn này.</div>':''}
function veAsm(){var o=G.querySelector('#tvas');if(!o||!A.asm)return;var t=T.nay(),th=t.slice(0,7),H=T.hotNay(t),E=S.suaHot;
 o.innerHTML='<div class="tvasm"><div class="tvh"><b>Dành cho ASM</b></div><div>Ưu tiên tháng '+(+t.slice(5,7))+': <b>'+esc(H.map(function(k){return benh(k)?ten(benh(k)):k}).join(', ')||'chưa chọn')+'</b></div>'+(E?'<div class="tvs">'+Q.benh.filter(function(b){return !b.hoi}).map(function(b){return '<label><input type="checkbox" data-hot="'+b.k+'"'+(E[b.k]?' checked':'')+'>'+esc(ten(b))+'</label>'}).join('')+'</div><div class="tvs"><button type="button" class="on" data-as="luuhot">Lưu ưu tiên tháng</button><button type="button" data-as="huyhot">Huỷ</button></div>':'<div class="tvs"><button type="button" data-as="suahot">Đổi hàng ưu tiên</button></div>')
  +'<div>'+(CF.duyet?'Bác sĩ <b>'+esc(CF.duyet_boi)+'</b> đã duyệt ngày '+dm(iso(new Date(CF.duyet_luc)))+'. Nhân viên, Quản lý đang dùng được.':'Quy tắc bản '+dm(CF.phien_ban||'')+' chưa ghi nhận bác sĩ duyệt.')+'</div>'+(CF.duyet?'<div class="tvs"><button type="button" data-as="tat">Tạm tắt với nhân viên</button></div>':'<div class="tvs"><input type="text" id="tvbs" placeholder="Tên bác sĩ đã duyệt" aria-label="Tên bác sĩ đã duyệt" style="flex:1 1 170px"><button type="button" data-as="duyet">Ghi nhận đã duyệt</button></div>')+'</div>'}
function veChan(){var o=G.querySelector('#tvft');if(!o)return;var co=!!(S.ns&&R);o.innerHTML='<div class="act2">'+(S.khoa?'<button class="abt '+(S.doi?'p':'g')+'" id="tvluu"'+(S.doi&&!S.dangLuu?'':' disabled')+'>'+A.ic('check')+'<span><b>'+(S.dangLuu?'Đang lưu…':S.doi?'Lưu lịch sử tiêm':'Đã lưu')+'</b><small>'+(S.doi?'lần sau mở là có sẵn':S.luuBoi?esc('bởi '+S.luuBoi):'chưa có gì mới')+'</small></span></button>':'')+'<button class="abt '+(S.khoa&&S.doi?'g':'p')+'" id="tvchep"'+(co&&keHoach().length?'':' disabled')+'>'+A.ic('copy')+'<span><b>Sao chép bản tư vấn</b><small>lịch và giá để gửi khách</small></span></button></div>'}
function banChep(){var t=T.nay(),pl=keHoach(),K=kh(),L=lich(pl.map(function(x){return {x:x,o:chonLua(x)}}),K.che==='mt'),s=['GỢI Ý LỊCH TIÊM'+(S.ten?' CHO '+S.ten.toUpperCase():'')+' ('+tuoi(S.ns,t)+')',''];
 pl.forEach(function(x,i){var c=chonLua(x),n=c.con.length,p=tienLo(c),ly=x.bac===1||x.bac===2||x.tt==='HEN'||c.cau&&c.cau.length?lyV(x)[0]:x.hoi?'Đúng tuổi cần có, nếu chưa tiêm.':'Đúng tuổi cần có.';s.push((i+1)+'. '+x.b.ten+' – '+c.ten.replace(' (nữ)','')+', '+(c.con[0].nhac?'1 mũi nhắc':n+' mũi')+(p?', '+st(p.n)+(c.tong>n?' (nếu chưa mua)':p.goi?' (giá gói)':''):''));s.push('   '+ly+(x.k==='vgb'&&x.bs?' '+x.bs:''))});
 s.push('','Lịch dự kiến:');L.forEach(function(v){s.push('- '+(v.ngay<=t?'Hôm nay':dm(v.ngay))+': '+v.ds.map(function(e){return ten(e.x.b)+(e.nhac?' (mũi nhắc)':' mũi '+e.so)}).join(', '))});
 s.push('','Giá theo bảng giá hôm nay. Bác sĩ khám và quyết định trước khi tiêm.');return s.join('\n')}
/* ---------- khung và thao tác ---------- */
var G=null;
function ve(api){A=api;S=api.S;G=api.host;if(!document.getElementById('tvcss')){var c=document.createElement('style');c.id='tvcss';c.textContent=CSS;document.head.appendChild(c)}if(!S.ok)dau();
 var am=[['ngay','Ngày sinh'],['nam','Năm sinh'],['tuoi','Tuổi (năm)'],['thang','Tháng tuổi']];
 G.innerHTML='<div class="msheet tvm">'+A.head('Theo tuổi và lịch sử tiêm')+'<div class="mbody"><div class="tvi"><div class="tvo1">'+(S.ten?'<div class="tvh"><b>'+esc(S.ten)+'</b></div>':'')+'<div class="lkage"><select id="tvam" aria-label="Cách nhập tuổi">'+am.map(function(m){return '<option value="'+m[0]+'"'+(m[0]===S.am?' selected':'')+'>'+m[1]+'</option>'}).join('')+'</select>'+(S.am==='ngay'?'<input id="tvav" type="date" min="1900-01-01" max="'+T.nay()+'" value="'+esc(S.av)+'" aria-label="Ngày sinh">':'<input id="tvav" type="text" inputmode="numeric" placeholder="'+({nam:'ví dụ 2012',tuoi:'ví dụ 35',thang:'ví dụ 8'})[S.am]+'" value="'+esc(S.av)+'" aria-label="'+am.filter(function(m){return m[0]===S.am})[0][1]+'" autocomplete="off">')+'</div><div id="tvloi"></div><div id="tvgt"></div></div><div id="tvls"></div><div id="tvas"></div></div><div class="tvk" id="tvk"></div></div><div class="mft" id="tvft"></div></div>';
 A.bind();var a=G.querySelector('#tvam'),v=G.querySelector('#tvav');a.onchange=function(){S.am=a.value;S.av='';doiTuoi();ve(A);var n=G.querySelector('#tvav');if(n)n.focus()};
 v.oninput=function(){clearTimeout(hen);hen=setTimeout(function(){if(v.value===S.av)return;S.av=v.value;doiTuoi();moi()},S.am==='ngay'?350:250)};
 var sh=G.querySelector('.msheet');sh.onclick=bam;sh.onchange=doi;moi();if(!S.av&&S.am!=='ngay')v.focus()}
function veGt(){var o=G.querySelector('#tvgt'),t=T.nay(),nu=S.gt==='NU'&&S.ns&&t>=cong(S.ns,'15y')&&t<cong(S.ns,'50y');G.querySelector('#tvloi').innerHTML=S.loi?'<small style="color:var(--bad)">'+esc(S.loi)+'</small>':'';
 o.innerHTML='<div class="tvs"><button type="button" data-gt="NAM"'+(S.gt==='NAM'?' class="on"':'')+' aria-pressed="'+(S.gt==='NAM')+'">Nam</button><button type="button" data-gt="NU"'+(S.gt==='NU'?' class="on"':'')+' aria-pressed="'+(S.gt==='NU')+'">Nữ</button>'+(S.ns&&t>=cong(S.ns,'2y')?'<label title="Tim mạch, tiểu đường, phổi, thận, gan"><input type="checkbox" id="tvne"'+(S.nen?' checked':'')+'>Có bệnh nền</label>':'')+'</div>'+(nu?'<div class="tvs" style="margin-top:8px"><select id="tvch" aria-label="Thai kỳ" style="flex:1 1 180px"><option value="">Không mang thai</option><option value="cb"'+(S.che==='cb'?' selected':'')+'>Chuẩn bị mang thai</option><option value="mt"'+(S.che==='mt'?' selected':'')+'>Đang mang thai</option></select>'+(S.che==='mt'?'<input type="number" id="tvtu" min="1" max="42" inputmode="numeric" placeholder="Tuần" value="'+esc(S.tuan||'')+'" aria-label="Tuần thai">':'')+'</div>':'')}
function moi(){veGt();veKq();veAsm();veChan()}
function dau(){S.ok=1;S.H=S.H||{};S.lua={};S.chon={};S.am='ngay';S.av='';S.gt='';S.che='';var k=S.kh;if(!k){doiTuoi();return}
 S.khoa=k.khoa||'';S.ten=k.ten||'';if(k.ns){S.av=String(k.ns).slice(0,10)}S.gt=/^n[uữ]/i.test(k.gt||'')?'NU':/nam/i.test(k.gt||'')?'NAM':'';doiTuoi();
 (k.da||[]).forEach(function(d){Q.benh.forEach(function(b){b.vx.forEach(function(v){if(!S.H[b.k]&&khop(v,d.ten))S.H[b.k]={t:'co',v:v.k,m:[d.ngay||''],thieu:1}})})});
 if(S.khoa)A.rpc('u_tv_doc',{p_khoa:S.khoa}).then(function(r){if(!r||!r.lich_su||!G||A.S!==S)return;var l=r.lich_su;if(S.doi)return;S.H=l.H||{};if(l.ns&&!S.ns){S.am='ngay';S.av=l.ns;doiTuoi()}if(l.gt)S.gt=l.gt;S.che=l.che||'';S.nen=!!l.nen;if(l.tuan)S.tuan=+l.tuan+Math.floor(cach(l.tngay||T.nay(),T.nay())/7);S.luuBoi=r.nguoi||'';if(G.querySelector('.tvm'))ve(A)},function(){})}
function ghiDoi(){S.doi=true}
function bam(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,p;
 if(d.ls){p=d.ls.split('|');var h=hs(p[0]);if(h&&(h.t===p[1]||p[1]==='co'&&h.t==='du')){delete S.H[p[0]];if(S.mo===p[0])S.mo=''}else{S.H[p[0]]=p[1]==='co'?{t:'co',v:benh(p[0]).vx.length===1?benh(p[0]).vx[0].k:'',m:['']}:{t:p[1]};S.mo=p[1]==='co'?p[0]:S.mo===p[0]?'':S.mo}ghiDoi();veKq();return}
 if(d.ln){p=d.ln.split('|');h=hs(p[0]);if(p[1]==='du')S.H[p[0]]={t:'du',v:h.v};else{var n=+p[1],m=(h.m||[]).slice();if(m.length>n)m=m.slice(m.length-n);while(m.length<n)m.unshift('');S.H[p[0]]={t:'co',v:h.v||'',m:m}}ghiDoi();veKq();return}
 if(d.mo){S.mo=S.mo===d.mo?'':d.mo;veHoi();return}
 if(d.nh){var ds=dsHoi(),tc=ds.chinh.concat(ds.khac);if(d.nh==='xoa')S.H={};else tc.forEach(function(x){if(!hs(x.k)&&(d.nh==='chua'||x.nho&&d.nh==='nho'))S.H[x.k]={t:d.nh==='chua'?'chua':'du'}});S.mo='';ghiDoi();veKq();return}
 if(d.gt){S.gt=S.gt===d.gt?'':d.gt;ghiDoi();moi();return}
 if(d.ml){S.moLua=d.ml;veKq();return}if(d.het){S.het=1;veKq();return}if(d.noi){S.noi=S.noi===d.noi?'':d.noi;veKq();return}
 if(d.chep){var x=tim(d.chep);if(x){A.copy(noi(x));A.toast('Đã sao chép')}return}
 if(d.hs){x=tim(d.hs);var o=x&&chonLua(x);if(o){S.cuon=(G.querySelector('#tvk')||{}).scrollTop;if(!A.hoSo(function(ten){return khop(o.vx,ten)}))A.toast('Từ điển chưa có hồ sơ '+o.ten,0,1)}return}
 if(d.cu){A.cu(S);return}
 if(d.as){asm(d.as,b);return}
 if(b.id==='tvchep'){A.copy(banChep());A.toast('Đã chép bản tư vấn, dán vào Zalo để gửi');return}
 if(b.id==='tvluu')luu()}
function tim(k){return R.uu.concat(R.them,R.hen,R.hoi).filter(function(x){return x.k===k})[0]}
function doi(e){var x=e.target,d=x.dataset,p;
 if(x.id==='tvne'){S.nen=x.checked;ghiDoi();veKq();return}if(x.id==='tvch'){S.che=x.value;ghiDoi();moi();return}if(x.id==='tvtu'){S.tuan=Math.max(0,Math.min(42,+x.value||0));ghiDoi();veKq();return}
 if(d.lv){S.H[d.lv].v=x.value;ghiDoi();veKq();return}
 if(d.ld){p=d.ld.split('|');var v=x.value,h=hs(p[0]);if(v&&(v<'1950-01-01'||v>T.nay()))return;if(v&&S.ns&&v<S.ns){A.toast('Ngày tiêm trước ngày sinh',0,1);x.value='';v=''}h.m[+p[1]]=v;var s=h.m.filter(Boolean),ss=s.slice().sort();if(s.join()!==ss.join()){var i=0;h.m=h.m.map(function(z){return z?ss[i++]:z})}delete h.thieu;ghiDoi();
  var tk=x.closest('#tvk')?'#tvk':'#tvls';veKq();var n=G.querySelector(tk+' [data-ld="'+d.ld+'"]');if(n)n.focus({preventScroll:true});return}
 if(d.lx){p=d.lx.split('|');S.lua[p[0]]=p[1];veKq();return}
 if(d.lc){S.chon[d.lc]=x.checked;veKq();return}
 if(d.hot){if(x.checked)S.suaHot[d.hot]=1;else delete S.suaHot[d.hot]}}
function luu(){if(S.dangLuu)return;S.dangLuu=1;veChan();A.rpc('u_tv_luu',{p_khoa:S.khoa,p_lich_su:{v:1,ns:S.am==='ngay'?S.ns:'',gt:S.gt,che:S.che,tuan:S.che==='mt'?S.tuan||0:0,tngay:T.nay(),nen:S.nen?1:0,H:S.H},p_req:A.rid()}).then(function(){S.dangLuu=0;S.doi=false;S.luuBoi='bạn, vừa xong';A.toast('Đã lưu lịch sử tiêm');veChan()},function(e){S.dangLuu=0;veChan();A.fail(e)})}
function asm(v){var t=T.nay();if(v==='suahot'){S.suaHot={};T.hotNay(t).forEach(function(k){S.suaHot[k]=1});veAsm();return}if(v==='huyhot'){S.suaHot=null;veAsm();return}
 var xong=function(m){return function(){A.tai().then(function(){S.suaHot=null;A.toast(m);moi()})}};
 if(v==='luuhot'){A.rpc('u_tv_hot',{p_thang:t.slice(0,7),p_ds:Object.keys(S.suaHot),p_req:A.rid()}).then(xong('Đã lưu hàng ưu tiên tháng'),A.fail);return}
 var bs=v==='duyet'?String(G.querySelector('#tvbs').value||'').trim():'';if(v==='duyet'&&bs.length<3){A.toast('Ghi tên bác sĩ đã duyệt',0,1);return}
 A.hoi(v==='duyet'?'Ghi nhận bác sĩ '+bs+' đã duyệt?\nNhân viên và Quản lý sẽ dùng được màn này ngay.':'Tạm tắt với nhân viên?\nNhân viên, Quản lý quay về màn Theo tuổi cũ. Lịch sử tiêm đã lưu vẫn giữ.',{ok:v==='duyet'?'Đã duyệt':'Tạm tắt'}).then(function(y){if(y)A.rpc('u_tv_duyet',{p_bac_si:bs,p_bat:v==='duyet',p_phien_ban:CF.phien_ban,p_req:A.rid()}).then(xong(v==='duyet'?'Đã mở cho nhân viên':'Đã tắt với nhân viên'),A.fail)})}
var T={nay:nay,hotNay:hotNay};
return {tai:tai,ve:ve,duoc:function(){return !!Q},cf:function(){return CF},q:function(){return Q},tinh:tinh,lich:lich,_dat:function(q,cf){Q=q;CF=cf||{hot:{}}},_:{iso:iso,nay:nay,cong:cong,cach:cach,dm:dm,tuoi:tuoi,gap:gap,benh:benh,vx:vx,ten:ten,dem:dem,hotNay:hotNay,nam:nam,max:max}}
})();
