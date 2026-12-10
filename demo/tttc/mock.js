/* Máy chủ giả cho bản demo khối TTTC: KHÔNG gọi CSDL thật. Mọi dữ liệu ở đây là giả. */
(function(){
var SK='lc_sb_demo_tttc',VAI=((location.search+(function(){try{return parent.location.search}catch(e){return ''}})()).match(/[?&]vai=(ql|asm)/)||[])[1]||'nv';
var pad=function(n){return (n<10?'0':'')+n},day=function(o){var d=new Date(Date.now()+o*864e5);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},ts=function(o){return new Date(Date.now()+o*864e5).toISOString()};
var UID={nv:'u-nv',ql:'u-ql',asm:'u-asm'};
var ACC=[['TK-NV1','Nguyễn Demo An','NHAN_VIEN','u-nv'],['TK-NV2','Trần Demo Bình','NHAN_VIEN','u2'],['TK-NV3','Lê Demo Chi','NHAN_VIEN','u3'],['TK-NV4','Phạm Demo Dung','NHAN_VIEN','u4'],['TK-QL','BS. Demo Hà','QUAN_LY','u-ql'],['TK-ASM','Demo ASM','ASM','u-asm']].map(function(a){return {ma_tk:a[0],ho_ten:a[1],vai_tro:a[2],auth_uid:a[3],id_shop:'S1',email:a[0].toLowerCase()+'@demo.invalid',trang_thai:'HOAT_DONG',sdt:null,mk_doi_luc:ts(-9),dang_nhap_luc:ts(0)}});
var CAT=[];[['CHU_DE','CD1','Khai thác KH sơ sinh'],['CHU_DE','CD3','Nhắc mũi tiêm tiếp theo'],['LOAI_TUONG_TAC','GOI','Gọi điện'],['LOAI_TUONG_TAC','ZALO','Nhắn Zalo'],['LOAI_TUONG_TAC','NHAN_SMS','Nhắn SMS'],['LOAI_TUONG_TAC','NHAN_CHEP','Chép tin'],['KET_QUA_LIEN_LAC','NGHE','Nghe máy'],['KET_QUA_LIEN_LAC','KHONG_NGHE','Không nghe máy'],['KET_QUA_LIEN_LAC','HEN_LAI','Hẹn gọi lại'],['KET_QUA','DAT_LICH','Đặt lịch tiêm'],['KET_QUA','TU_CHOI','Từ chối']].forEach(function(c,i){CAT.push({ma_dm:c[0]+'_'+c[1],loai:c[0],ma:c[1],ten:c[2],thu_tu:i,dang_dung:true})});
var NAMES=['Bé Demo Minh','Bé Demo Na','Bé Demo Khôi','Chị Demo Lan','Bé Demo Bông','Anh Demo Sơn','Bé Demo Cún','Chị Demo Mai','Bé Demo Tít','Bé Demo Gạo','Bé Demo Su','Anh Demo Nam'];
var CUS=[],CC=[],TURNS=[],EV=[],TT=[];
NAMES.forEach(function(n,i){var kh='KH-'+(1000+i),lx='LX-'+(1000+i),owner=i<8?'TK-NV1':i<10?'TK-NV2':'TK-NV3',done=i===7||i===9;
 CUS.push({ma_khach:kh,ma_tcqg:'TC-DEMO-'+(100+i),ho_ten:n,ngay_sinh:i===2?(String(new Date().getFullYear()-2)+day(0).slice(4)):day(-(200+i*170)),nam_sinh:'2025'});
 CC.push({ma_khach:kh,ma_nlh:'N'+i,quan_he:'ME',contact_people:{ma_nlh:'N'+i,ho_ten:'Mẹ Demo '+(i+1),sdt:'0900 000 '+pad(100+i)}});
 TURNS.push({ma_luot:lx,ma_khach:kh,ma_lan_pc:'LPC-1',id_shop:'S1',ma_chu_de:i%3?'CHU_DE_CD1':'CHU_DE_CD3',recipient_type:'EMPLOYEE',ma_tk_nhan:owner,trang_thai:done?'HOAN_THANH':i===1?'DANG_XU_LY':'DA_GIAO',ma_ket_qua:done?'KET_QUA_DAT_LICH':'',thoi_gian_giao_ban_dau:ts(-2),thoi_gian_hoan_thanh:done?ts(0):null,han_lien_he:day(i%4),recipient_type_ban_dau:'EMPLOYEE',nguoi_nhan_ban_dau:owner});
 EV.push({ma_su_kien:'SK'+i,ma_luot:lx,loai:'GIAO',thoi_gian:ts(-2),nguoi_thuc_hien:'TK-ASM',den:owner,ly_do:''});
 if(i===1||done)TT.push({ma_tt:'TT'+i,ma_luot:lx,ma_tk:owner,loai_tuong_tac:'LOAI_TUONG_TAC_GOI',ket_qua_lien_lac:i===1?'KET_QUA_LIEN_LAC_HEN_LAI':'KET_QUA_LIEN_LAC_NGHE',ghi_chu:'',thoi_gian:ts(-1),sdt_lien_he:'0900 000 100'})});
var PH=[],PV=[],PG=[],PS=[],VX=['Vaccine 6 trong 1','Vaccine phế cầu','Vaccine HPV','Vaccine cúm mùa','Vaccine viêm não Nhật Bản'];
['Bé Demo Bi','Chị Demo Thu','Bé Demo Sóc','Anh Demo Hùng','Bé Demo Nhím','Bé Demo Ken'].forEach(function(n,i){var ma='COC-'+(5000+i),owner=i<4?'TK-NV1':'TK-NV2';
 PH.push({ma_coc:ma,ten_kh:'Mẹ '+n,ten_tiem:n,ngay_sinh:day(-(300+i*200)),ngay_phieu:day(-[1,26,4,8,0,3][i]),han:day([29,2,24,1,30,27][i]),trang_thai:'MO',nguoi_nhap:owner,nhap_luc:ts(-[1,26,4,8,0,3][i]),id_shop:'S1',phan_loai:'MOI',so_don:'DH-DEMO-'+i,ma_kh_lcv:'LCV-DEMO-'+i,nguon_nhap:'TAY'});
 PV.push({ma_coc:ma,ten:VX[i%5],stt:1});PS.push({ma_coc:ma,sdt:'0900 000 '+pad(200+i)});
 if(i===2)PG.push({ma_coc:ma,vong:1,ma_kq:'KHONG_NGHE',thoi_gian:ts(-2),ngay_hen:null,huy_luc:null,ma_tk:owner})});
var RR=[['HEN_GOI_LAI','Hẹn gọi lại'],['KHONG_NGHE','Không nghe máy'],['DA_TIEM_LC','Đã tiêm tại Long Châu'],['TU_CHOI','Khách từ chối']].map(function(r,i){return {ma:r[0],ten:r[1],thu_tu:i,dang_dung:true}});
var T={accounts:ACC,shops:[{id_shop:'S1',ma_shop:'TTTC01',ten_shop:'TTTC Demo 01'}],catalog:CAT,turns:TURNS,customers:CUS,customer_contacts:CC,turn_events:EV,interactions:TT,runs:[{ma_lan_pc:'LPC-1',thoi_gian:ts(-2),muc_dich:'Khai thác KH sơ sinh',nguoi_phan_cong:'TK-ASM'}],
 coc_phieu:PH,coc_vaccine:PV,coc_ghi:PG,coc_sdt:PS,result_rules:RR,app_config:[],
 lib_rows:['Ưu đãi demo mùa đông','Combo demo cho bé','Ưu đãi demo HPV'].map(function(n,i){return {id:i,loai:'CTKM',ma_lo:'LO20261201',data:{ten_chuong_trinh:n,tu_ngay:day(-9),den_ngay:day(20+i*5)}}})};
try{localStorage.setItem(SK,JSON.stringify({access:'demo',refresh:'demo',exp:Date.now()+864e7,uid:UID[VAI]}))}catch(e){}
var that=window.fetch;
window.fetch=function(u,o){u=String(u&&u.url||u);var i=u.indexOf('https://demo.invalid');if(i!==0)return that.apply(this,arguments);
 var p=u.slice(20),body=[],m;
 if((m=p.match(/^\/rest\/v1\/rpc\/(\w+)/))){var ok=/u_qz_cua_toi|u_tap_log|u_coc_tap/.test(m[1]);return Promise.resolve(new Response(JSON.stringify(ok?[]:{message:'Bản demo không lưu dữ liệu.'}),{status:ok?200:400}))}
 if((m=p.match(/^\/rest\/v1\/(\w+)\?(.*)/))){body=(T[m[1]]||[]).slice();var q=m[2],f;
  if((f=q.match(/(?:^|&)auth_uid=eq\.([^&]+)/)))body=body.filter(function(x){return x.auth_uid===decodeURIComponent(f[1])});
  if((f=q.match(/(?:^|&)nguoi_nhap=eq\.([^&]+)/)))body=body.filter(function(x){return x.nguoi_nhap===decodeURIComponent(f[1])});
  if((f=q.match(/(?:^|&)loai=eq\.([^&]+)/)))body=body.filter(function(x){return x.loai===f[1]});
  if(m[1]==='coc_tap')body=[]}
 else if(/\/auth\/v1\/token/.test(p))body={access_token:'demo',refresh_token:'demo',expires_in:864000,user:{id:UID[VAI]}};
 var txt=JSON.stringify(body);return new Promise(function(r){setTimeout(function(){r(new Response(txt,{status:200,headers:{'Content-Type':'application/json'}}))},180)})};
})();
