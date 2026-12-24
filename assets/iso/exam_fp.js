/* 검사 5가지 1인칭 연습 (2026-12-21) — 흉부 X-ray, 채혈, 신장·체중, 혈압, 시력·검안.
   guide_iso.html 의 해당 지점 카드에서 '1인칭으로 미리 해 보기'를 누르면 열림. 접수 키오스크 연습(kiosk.js)과 같은 방식.
   배경은 assets/iso/fp/*.webp (game_assets/tools/fp_bg.py 로 만듦), 손·발·숫자·빨간 테두리는 이 파일 안의 SVG(사진·상표 없음). 숫자·이름은 전부 예시이고 아무것도 받거나 저장하지 않음.
   사용: EXAMFP.open({kind:'xray'|'blood'|'height'|'bp'|'eye'|'psych'|'bank'|'result', parent, tap:fn, ok:fn, beep:fn(freq,sec), onClose:function(r){ r.done }}) */
(function(){
'use strict';
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 그림 도구 (배경 1152x864 → 좌표 360x270, 1칸 = 3.2점) ---------- */
var O='#4a3a33',SK='#f1c9a5',SKD='#dba982',DARK='#2c3040',WHITE='#f7f7f3',MINT='#a9cdbd',CAMO='#7d8059',CAMOD='#5f6445',NAVY='#3a4a66',BLUE='#3d6fb6',RED='#c8453c',LCD='#9ff0b8';
var BASE='assets/iso/fp/',BGS={xray:['xray_clean','xray_man'],blood:['blood','blood_arm','blood_fist','blood_draw','blood_press'],height:['height','height_shoes','height_man','height_rod'],bp:['bp','bp_side','bp_legs'],eye:['eye','eye_lens'],psych:['psych_desk'],bank:['bank_desk'],result:[]},V='?v=20261223e';
function bg(n,ex){return '<image href="'+BASE+n+'.webp'+V+'" x="0" y="0" width="360" height="270" preserveAspectRatio="none"'+(ex||'')+'/>'}
function r(x,y,w,h,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function rr(x,y,w,h,rx,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function c(x,y,rad,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function pt(d,f,o,w){return '<path d="'+d+'" fill="'+(f||'none')+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="'+(w||1.5)+'" stroke-linejoin="round" stroke-linecap="round"')+'/>'}
function tx(x,y,s,size,f,anchor){return '<text x="'+x+'" y="'+y+'" font-size="'+(size||12)+'" fill="'+(f||O)+'" text-anchor="'+(anchor||'middle')+'" font-family="inherit">'+s+'</text>'}
// say = 테두리에 적는 할 일, k = 확대한 장면에서 글자 크기를 맞추는 배율(보이는 폭 / 360). 테두리가 넉넉하면 안에, 좁으면 위쪽 선에 걸쳐 적음
function hot(inner,x,y,w,h,label,say,k){k=k||1;var z=15*k,cw=say.replace(/ /g,'').length*z+(say.split(' ').length-1)*z*.4+16*k,ch=25*k,cx=x+w/2,cy=h>ch*2.3?y+h/2-ch/2:y-ch*.78;var R='x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';return '<g class="xfHot" data-a="hot" role="button" tabindex="0" aria-label="'+label+'">'+inner+'<rect '+R+' fill="transparent"/><rect class="xfRingW" '+R+' rx="8"/><rect class="xfRing" '+R+' rx="8"/>'+rr(cx-cw/2,cy,cw,ch,ch/2,HOT,'#fff')+tx(cx,cy+ch/2+z*.36,say,z,'#fff')+'</g>'}
var HOT='#e8261c';
function chip(x,y,s,w){return rr(x-w/2,y-9,w,18,9,HOT,'#fff')+tx(x,y+4,s,10.5,'#fff')}
function mark(x,y,rad){return '<g class="xfPulse">'+c(x,y,rad+1.5,'none','#fff')+'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="rgba(232,38,28,.28)" stroke="'+HOT+'" stroke-width="2.6"/></g>'}

/* ---------- 장면 (배경마다 자리: 360x270 기준). 사람·팔·다리는 받은 그림을 game_assets/tools/fp_new.py 로 다듬은 것 (2026-12-23) ---------- */
// 흉부 X-ray: 배경을 비우고 기계만 남긴 xray_clean. 판 142~218 x 93~164
function sole(x,o){return '<g transform="translate('+x+' 252) scale('+o+' 1)">'+pt('M-7 -10Q-6 -17 1 -17Q8 -16 7 -7Q5 0 5 4Q6 11 0 12Q-6 12 -5 4Q-5 -2 -7 -10z','rgba(232,38,28,.32)',HOT,2.4)+'</g>'}
function xrayRoom(extra){return bg('xray_clean')+(extra||'')}
function xrayMan(extra,cls){return bg('xray_clean')+'<g class="'+(cls||'')+'">'+bg('xray_man')+'</g>'+(extra||'')}
function metals(){ // 빼 놓을 것 세 가지를 물건 그림으로만
  var s='<g>'+rr(20,176,320,82,10,'rgba(255,255,255,.96)','#9db3a9');
  s+='<g transform="translate(72 206)">'+'<path d="M-20 -20Q-18 14 0 18Q18 14 20 -20" fill="none" stroke="#8a6a1e" stroke-width="4.4"/><path d="M-20 -20Q-18 14 0 18Q18 14 20 -20" fill="none" stroke="#f0cf6a" stroke-width="2.6" stroke-dasharray="2.6 1.6"/>'+c(0,22,5.4,'#f0cf6a','#8a6a1e')+c(-1.4,20.4,1.5,'#fff6d0',0)+'</g>'+tx(72,249,'목걸이',10.5,'#1b2146');
  s+='<g transform="translate(180 208)">'+rr(-12,-23,24,46,4,'#3a4152','#23283a')+rr(-9.5,-18,19,35,1.5,'#9cc4e6',0)+pt('M-9.5 10L3 -18H9.5V-10L-3 17H-9.5z','rgba(255,255,255,.35)',0)+rr(-4,-21.2,8,1.6,.8,'#8a93a8',0)+'</g>'+tx(180,249,'휴대전화',10.5,'#1b2146');
  s+='<g transform="translate(288 208)">'+rr(-25,-16,50,36,6,'#5b83b5','#2f4a70')+pt('M-25 -7H25','none','#2f4a70',1.6)+pt('M-20 -11.5H20','none','#dfe8f4',2)+rr(17,-13.5,6,10,2,'#e9c45c','#8a6a1e')+pt('M-18 0H-2M-18 6H6','none','#87a8d0',1.8)+'</g>'+tx(288,249,'파우치',10.5,'#1b2146');
  return s+'</g>'}
// 채혈대: 팔 받침 105~255 x 185~219
function bloodRoom(extra){return bg('blood')+(extra||'')}
var BX=155,BY=225;   // 팔 안쪽(솜 자리)
function cotton(){return c(BX,BY,9,'#fff','#b9b4ac')+c(BX-3,BY-2,3,'#f1eee9',0)}
// 신장·체중계
function heightRoom(extra){return bg('height')+(extra||'')}
function heightSide(bar,extra){return bg('height_man')+'<g class="'+(bar||'xfBar0')+'">'+bg('height_rod')+'</g>'+(extra||'')}
// 혈압계: 구멍 중심 (159,152) 26x34, 시작 단추 (237,137)
function bpText(a,b){return '<g transform="matrix(1 -.12 .55 .84 188 98)">'+tx(23,8,a,9.5,LCD)+tx(25,20,b,9.5,LCD)+'</g>'}
function bpRoom(extra,a,b){return bg('bp')+bpText(a||'- -',b||'- -')+(extra||'')}
function bpPic(extra,a,b){return bg('bp_side')+'<g transform="matrix(.524 -.033 .25 .6 227.8 71.5)">'+tx(23,10,a||'- -',10.5,LCD)+tx(23,21,b||'- -',10.5,LCD)+'</g>'+(extra||'')}
function legs(){return bg('bp_legs')}
// 검안기: 턱받침 107~253 x 214~250, 이마받침 92~268 x 25~68, 움직이는 머리 부분 84~276 x 66~186
function eyeRoom(extra){return bg('eye')+(extra||'')}
function eyeMove(dir){return bg('eye')+'<rect x="82" y="71" width="196" height="113" fill="#f1e7d4"/><rect x="82" y="150" width="196" height="34" fill="#e9ddc8"/><clipPath id="xfHd"><rect x="83" y="66" width="194" height="119" rx="30"/></clipPath><g class="'+(dir>0?'xfMvR':'xfMvL')+'"><g clip-path="url(#xfHd)">'+bg('eye')+'</g></g>'+
  '<clipPath id="xfFr"><path d="M50 20H310V82H262Q180 52 98 82H50z"/></clipPath><g clip-path="url(#xfFr)">'+bg('eye',' clip-path="url(#xfFh)"')+'</g><clipPath id="xfFh"><path d="M50 20H310V84H280V52Q268 74 262 70Q180 56 98 70Q92 74 80 52V84H50z"/></clipPath>'+
  chip(180,16,dir>0?'기계가 오른쪽 눈으로 이동':'기계가 왼쪽 눈으로 이동',176)+'<g class="xfPulse">'+(dir>0?pt('M150 196H210M200 188L212 196L200 204','none','#fff',7)+pt('M150 196H210M200 188L212 196L200 204','none',HOT,4):pt('M210 196H150M160 188L148 196L160 204','none','#fff',7)+pt('M210 196H150M160 188L148 196L160 204','none',HOT,4))+'</g>'}
function lens(){return bg('eye_lens')+'<clipPath id="xfLc"><circle cx="180" cy="135" r="107"/></clipPath><g clip-path="url(#xfLc)">'+bg('eye_lens',' class="xfLens"')+'</g>'}
// 인성검사장 내 자리: 앉아서 본 컴퓨터
function pc(inner,extra){return bg('psych_desk')+'<g transform="translate(82.2 76.9) scale(.543)">'+rr(50,20,260,152.5,0,'#f7faff',0)+rr(50,20,260,20,0,'#2a4d9c',0)+tx(180,34,'인성검사장 (설명용 화면)',10.5,'#fff')+(inner||'')+'</g>'+(extra||'')}
function line2(y,s,z){return tx(180,y,s,z||13,'#1b2146')}
// 은행 서류(예시)
function form(n,extra){ // 받은 그림의 빈 종이(107~253 x 31~244) 위에 칸과 글을 얹음. 오른손 자리(x 238 뒤, y 122~186)는 비워 둠
  var s=bg('bank_desk')+tx(180,45,'나라사랑카드 신청서',9.6,'#1b2146')+tx(180,54,'(연습용 예시 서류)',6.4,'#7a7f94')+pt('M116 59H244','none','#1b2146',1);
  [['이름',65,20],['신청 은행',88,20],['서명',212,24]].forEach(function(q){s+='<g stroke-width=".8">'+r(116,q[1],40,q[2],'#e9eef8',0)+r(156,q[1],88,q[2],'none','#9aa6c4')+r(116,q[1],40,q[2],'none','#9aa6c4')+'</g>'+tx(136,q[1]+q[2]/2+2.8,q[0],7.4,'#1b2146')});
  var Y=[122,139,156,173,190];s+=Y.map(function(y,i){return pt('M128 '+y+'H'+[222,206,214,198,218][i],'none','#ccd2e2',2)+r(116,y-4,8,8,'#fff','#9aa6c4')}).join('');
  if(n>0)s+=tx(200,78.5,'예 * 시',9,'#2a4d9c')+tx(200,101.5,'내가 고른 은행',8.4,'#2a4d9c');
  if(n>1)s+=Y.map(function(y){return pt('M117.5 '+y+'l2.6 2.6l4.4 -7','none',HOT,1.8)}).join('');
  if(n>2)s+=pt('M176 227q7 -12 10 0t10 -2t9 0q5 -9 10 2t15 -4','none','#1b2146',1.8);
  return s+(extra||'')}
// 결과서: 병역법 시행규칙 별지 제14호의2서식(2024. 6. 20. 개정)의 칸 배치를 따라 그리고 값은 지어낸 예시. 좌표 570x800 (2026-12-23)
function sheet(extra){var L='#3a3a3a',s='<g class="xfDoc">'+r(-2000,-2000,4570,4800,'#cfd6de',0)+r(6,8,570,800,'rgba(20,30,60,.22)',0)+r(0,0,570,800,'#fff','#8f9ab0');
  function t(x,y,v,z,f,a){return tx(x,y,v,z||12,f||'#111',a)}
  function ln(x1,y1,x2,y2,w){return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+L+'" stroke-width="'+(w||.8)+'" fill="none"/>'}
  function dbl(y){return ln(2,y,568,y,1.6)+ln(2,y+4,568,y+4,.8)}
  function cells(y,h,xs,v,z,f){var o='';for(var k=0;k<v.length;k++){if(k)o+=ln(xs[k],y,xs[k],y+h);var q=String(v[k]).split('/n'),m=(xs[k]+xs[k+1])/2;q.forEach(function(w,j){o+=t(m,y+h/2+4+(j-(q.length-1)/2)*14,w,z||12,f)})}return o+ln(xs[0],y+h,xs[xs.length-1],y+h)}
  var I='#1d4fa8'; // 채워 넣은 예시 값
  s+=t(6,14,'■ 병역법 시행규칙 [별지 제14호의2서식]',9.6,'#111','start')+t(214,14,'&lt;개정 2024. 6. 20.&gt;',9.6,'#2432c8','start')+t(285,38,'병역처분([ ✓ ] 병역판정검사 [　] 입영판정검사) 결과서',16.5)+t(566,53,'(앞쪽)',9,'#111','end');
  s+=r(2,57,566,24,'#b9b9b9',L)+t(368,73,'신체검사일')+t(480,73,'2027. ○. ○.',12,I)+dbl(82);
  s+=t(37,115,'수검자',13)+ln(71,86,71,134)+t(75,99,'성명',11,'#111','start')+t(190,102,'예 * 시',14,I)+ln(334,86,334,110)+t(338,99,'생년월일',11,'#111','start')+t(480,102,'○○○○. ○. ○.',12.5,I)+ln(71,110,568,110)+t(75,126,'주소',11,'#111','start')+t(300,127,'○○시 ○○구 (예시)',12,I)+dbl(134);
  s+=t(37,275,'검사',13)+t(37,301,'사항',13)+ln(71,138,71,428);
  s+=ln(148,138,148,297)+ln(226,138,226,297)+ln(302,138,302,297)+t(110,161,'신장')+t(187,161,'체중')+t(264,154,'체질량')+t(264,170,'지수')+t(371,152,'시력(맨눈)')+t(504,152,'혈압(mmHg)')+ln(302,157,568,157)+ln(440,138,440,297)+cells(157,18,[302,369,440,504,568],['좌','우','수축기','이완기'],11.5)+ln(71,175,568,175);
  s+=ln(369,175,369,196)+ln(504,175,504,196)+t(104,190,'175.3',13,I)+t(145,192,'cm',9,'#111','end')+t(180,190,'70.2',13,I)+t(223,192,'kg',9,'#111','end')+[[264,'22.8'],[335,'1.0'],[404,'1.0'],[472,'120'],[536,'80']].map(function(q){return t(q[0],190,q[1],13,I)}).join('')+ln(71,196,568,196);
  s+=t(110,216,'색각')+t(187,216,'안과')+t(264,216,'내과')+t(435,207,'외과')+ln(302,212,568,212)+t(371,224,'일반 · 흉부 · 신경',11.5)+t(504,224,'정형 · 성형',11.5)+ln(71,228,568,228);
  [110,187,264,371,504].forEach(function(x){s+=t(x,243,'정상',12.5,I)});s+=ln(71,249,568,249);
  s+=cells(249,29,[71,148,226,302,369,440,504,568],['이비인후과','비뇨의학과','피부과','신경과','정신건강/n의학과','치과','혈액형'],11.5)+cells(278,20,[71,148,226,302,369,440,504,568],['정상','정상','정상','정상','정상','정상','A'],12.5,I);
  s+=t(320,315,'병　　리　　검　　사',12.5)+ln(71,322,568,322)+cells(322,15,[71,174,277,440,568],['간기능','간염','소변검사','혈당검사'],11.5)+cells(337,16,[71,123,174,225,277,330,385,440,504,568],['AST','ALT','B형','C형','혈뇨','단백뇨','당뇨','Glucose','HbA1c'],11)+cells(353,21,[71,123,174,225,277,330,385,440,504,568],['22','18','음성','음성','음성','음성','음성','92','5.2'],12,I);
  s+=cells(374,18,[71,330,568],['혈구검사(CBC Count)','현미경검사(혈뇨 또는 단백뇨 ‘이상’일 경우)'],11)+cells(392,15,[71,136,201,266,330,453,568],['WBC','RBC','HB','PLT','M-WBC','M-RBC'],11)+cells(407,21,[71,136,201,266,330,453,568],['6.1','4.9','15.0','250','–','–'],12,I)+dbl(428);
  s+=t(37,449,'병역',13)+t(37,465,'처분',13)+ln(71,432,71,469)+t(80,455,'신체등급',12,'#111','start')+t(215,457,'○ 급',17,I)+ln(302,432,302,469)+t(311,455,'병역처분',12,'#111','start')+t(465,457,'○○○○',16,I)+dbl(469);
  s+=r(2,474,566,15,'#b9b9b9',L)+t(285,486,'이상이 있는 검사 과목 병명',11.5)+t(285,528,'해당 없음',13,I)+dbl(562)+r(2,567,566,26,'#b9b9b9',L)+t(285,584,'참　고　사　항',12.5);
  ['※ 병역증은 병역판정검사 또는 입영판정검사를 받은 다음 날 귀하의 메일(나라사랑메일 등)로 보내드리며,','　 받지 못한 경우 병무청 누리집(홈페이지)에서 조회·출력할 수 있습니다.','※ 병역처분 결과서는 병무청 누리집(홈페이지)에서 다시 조회·출력하거나 파일형태로 저장할 수 있습니다.','※ 뒷면의 안내사항 및 유의사항에는 역종별 병역복무내용, 병리검사 참고치 등이 있으니 참고하시기 바랍니다.'].forEach(function(v,k){s+=t(8,614+k*18,v,10,'#111','start')});
  s+=ln(2,686,568,686,1.2)+t(285,722,'발급일자 :　2027 년　○ 월　○ 일',12.5)+t(258,766,'○○지방병무청(병무지청)장',16)+rr(372,738,52,46,0,'none','#d2392f')+t(398,758,'직인',11.5,'#d2392f')+t(398,773,'(예시)',10,'#d2392f')+ln(2,794,568,794,1.2);
  s+='<g transform="rotate(-24 285 400)" opacity=".13">'+[210,430,650].map(function(y){return t(285,y,'연습용 예시',78,'#c81e14')}).join('')+'</g>';
  return s+'</g>'+(extra||'')}

/* ---------- 순서 ----------
   단계: t 제목, say 직원 말(또는 안내), scene 그림, a 할 일:
     {tap:'단추 글'} / {hot:'빨간 테두리 설명'} / {hold:ms, label, no:'손을 뗐을 때 경고'} / {follow:1} (숨 참기: 한 번 누르고 화면을 따라 함) / {choice:[[글, 맞음?, 틀렸을 때 경고]...]} / {wait:ms, label} */
var KINDS={
 xray:{name:'흉부 X-ray 촬영',where:'2층 흉부 X-ray실',steps:[
  {t:'이름 확인',say:'"성함이 어떻게 되세요?"',scene:function(){return xrayRoom()},a:{tap:'이름 말하기'}},
  {t:'금속 빼기',say:'"목걸이, 휴대전화, 파우치는 바구니에 두세요."',scene:function(){return xrayRoom(metals())},
   a:{choice:[['모두 빼서 바구니에 둔다',true],['그대로 지니고 찍는다',false,'금속이나 휴대전화가 사진에 찍혀요. 다시 찍어야 할 수 있어요.']]}},
  {t:'판 앞에 서기',say:'"판 앞의 발 모양에 맞춰 서 주세요."',scene:function(){return xrayRoom(hot(sole(166,1)+sole(194,-1),146,229,68,38,'발 모양 위치','여기에 서기',1))},a:{hot:'바닥의 빨간 발 모양을 눌러 그 자리에 서요.'}},
  {t:'가슴 붙이기',say:'"가슴을 판에 붙이고, 어깨를 앞으로 모아 주세요."',scene:function(){return xrayMan(pt('M160 95H200','none','#fff',6)+pt('M160 95H200','none',HOT,3.4)+mark(162,151,8)+mark(200,151,8)+pt('M136 104Q124 114 130 127M124 119L130 128L137 120M226 104Q238 114 232 127M238 119L232 128L225 120','none','#fff',6)+pt('M136 104Q124 114 130 127M124 119L130 128L137 120M226 104Q238 114 232 127M238 119L232 128L225 120','none',HOT,3.4)+chip(262,78,'턱은 판 위에',84)+chip(284,160,'손등은 허리에',88)+chip(70,104,'어깨는 앞으로',88))},a:{tap:'그림처럼 서기'}},
  {t:'숨 멈추기',say:'"숨 크게 들이마시고… 멈추세요!"',scene:function(){return xrayMan('<g id="xfAir">'+[[70,60],[290,60],[52,96],[308,96],[84,130],[276,130]].map(function(p,k){return '<path class="xfWind" style="animation-delay:'+(k%3*.22)+'s;--dx:'+(180-p[0])*.55+'px;--dy:'+(80-p[1])*.5+'px" d="M'+p[0]+' '+p[1]+'q8 -7 16 0t16 0" fill="none" stroke="#3d8fd6" stroke-width="3.4" stroke-linecap="round"/>'}).join('')+'</g><g id="xfBrT"></g>','xfMan')},a:{follow:1}},
  {t:'끝',say:'"숨 쉬세요. 끝났습니다."',scene:function(){return xrayRoom()},a:{done:1}}],
  sum:['접수에서 이름만 확인해요','금속·휴대전화·파우치는 바구니에','발 모양에 맞춰 서요','가슴은 판에, 턱은 위에, 어깨는 앞으로','숨을 크게 들이마시고 멈춘 채 움직이지 않아요']},
 blood:{name:'채혈',where:'1층 채혈대',steps:[
  {t:'채혈대에 앉기',say:'"안내받은 번호의 채혈대에 앉아 주세요."',scene:function(){return bloodRoom(hot(pt('M126 262a54 13 0 0 1 108 0v20h-108z','#5f8f8a')+pt('M134 260a46 9 0 0 1 92 0','none','#8fbdb4',2.5),116,238,128,31,'채혈대 의자','눌러서 앉기',1))},a:{hot:'빨간 테두리 의자를 눌러 앉아요.'}},
  {t:'팔 펴기',say:'"소매를 걷고 팔을 받침 위에 쭉 펴 주세요."',scene:function(){return bg('blood_arm')},a:{tap:'소매 걷고 팔 펴기'}},
  {t:'주먹 쥐기',say:'"팔에 고무줄을 묶을게요. 주먹을 꽉 쥐세요."',scene:function(){return bg('blood_arm')+hot('',158,142,56,58,'펼친 손','눌러서 주먹 쥐기',.9)},a:{hot:'손을 한 번 누르면 주먹을 쥐어요.'}},
  {t:'주먹 쥔 채로',say:'"좋아요. 펴라고 할 때까지 주먹을 쥐고 계세요."',scene:function(){return bg('blood_fist')+chip(182,140,'주먹 꽉!',62)},a:{tap:'주먹 쥐었어요'}},
  {t:'따끔해요',say:'"소독할게요. 조금 따끔합니다. 움직이지 마세요."',scene:function(){return bg('blood_draw')+chip(196,150,'움직이지 않기',88)},a:{wait:2600,label:'움직이지 않고 기다리는 중…'},tip:'어지러우면 바로 말해요.'},
  {t:'주먹 펴기',say:'"주먹 펴세요. 고무줄 풀게요."',scene:function(){return bg('blood_arm')},a:{tap:'주먹 펴기'}},
  {t:'솜으로 누르기',say:'"솜을 대 드릴게요. 직접 눌러 주세요."',scene:function(){return bg('blood_arm')+cotton()+mark(BX,BY,14)},
   a:{choice:[['살살 문지른다',false,'문지르면 멍이 들 수 있어요. 꾹 누르기만 해요.'],['문지르지 않고 꾹 누른다',true]]}},
  {t:'5분 동안 누르기',say:'"다른 손으로 솜을 누른 채 5분 계세요."',scene:function(){return bg('blood_press')+mark(BX,BY,14)+rr(120,22,120,56,12,DARK,'#fff')+tx(180,38,'솜 누르는 시간',10.5,'#fff')+'<g id="xfTm">'+tx(180,67,'5:00',27,LCD)+'</g>'},a:{wait:5000,timer:300,label:'화면은 누르지 않아도 돼요. 5분을 5초로 줄여 보여 줘요.'}},
  {t:'끝',say:'"끝났습니다. 바로 올라가지 말고 옆 의자에서 5분 쉬세요."',scene:function(){return bloodRoom()},a:{done:1}}],
  sum:['안내받은 채혈대에 앉아요','소매 걷고 팔을 쭉 펴요','고무줄을 묶으면 주먹을 꽉','따끔할 때 움직이지 않아요','솜은 문지르지 말고 5분 동안 꾹 눌러요','바로 일어나 걷지 말고 의자에서 쉬어요']},
 height:{name:'신장·체중 측정',where:'3층 신장·체중',steps:[
  {t:'신발 벗기',say:'"신발은 벗고 올라가 주세요."',scene:function(){return bg('height_shoes')+mark(76,234,38)},
   a:{choice:[['신발을 신은 채 올라간다',false,'신발 굽만큼 키가 크게, 무게도 더 나오게 재져요.'],['신발을 벗고 올라간다',true]]}},
  {t:'발판에 올라서기',say:'"발판 위로 올라가세요."',scene:function(){return (bg('height_shoes')+hot('',106,202,148,64,'발판','눌러서 올라서기',1))},a:{hot:'빨간 테두리 발판을 눌러 올라서요.'}},
  {t:'등 붙이기',say:'"뒤로 돌아서 기둥에 등을 붙이고, 앞을 보세요."',scene:function(){return heightSide('',mark(126,104,8)+mark(131,238,8)+chip(66,104,'등을 기둥에',78)+chip(62,232,'뒤꿈치 붙이기',88)+pt('M166 64H226M218 58L227 64L218 70','none','#fff',6)+pt('M166 64H226M218 58L227 64L218 70','none',HOT,3.4)+chip(268,64,'앞을 보기',70))},a:{choice:[['등과 뒤꿈치를 붙이고 앞을 본다',true],['까치발을 들고 선다',false,'키가 다르게 재져서 다시 재야 해요. 뒤꿈치를 바닥과 기둥에 붙여요.']]}},
  {t:'재는 중',say:'"머리 위로 막대가 내려와요. 움직이지 마세요."',scene:function(){return heightSide('xfBar',chip(256,28,'막대가 내려와요 ▼',122))},a:{wait:3000,label:'가만히 서 있는 중…'}},
  {t:'결과',say:'"다 됐습니다. 내려오세요."',scene:function(){return heightSide('xfBarOn',rr(214,70,130,78,8,DARK)+tx(279,96,'키 175.3 cm',14,LCD)+tx(279,117,'몸무게 70.2 kg',14,LCD)+tx(279,138,'(예시 숫자)',11,'#fff'))},a:{tap:'발판에서 내려오기'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return heightRoom()},a:{done:1}}],
  sum:['신발을 벗어요','발판에 올라서요','등과 뒤꿈치를 기둥에 붙이고 앞을 봐요','막대가 머리로 내려오는 동안 가만히']},
 bp:{name:'혈압 측정',where:'3층 혈압 측정',steps:[
  {t:'의자에 앉기',say:'"의자에 앉아 등을 기대세요."',scene:function(){return bpRoom(hot('',208,188,146,76,'의자','눌러서 앉기',1))},a:{hot:'빨간 테두리 의자를 눌러 앉아요.'}},
  {t:'다리 자세',say:'"다리는 꼬지 말고 바닥에 편하게 두세요."',scene:function(){return legs()},
   a:{choice:[['다리를 꼬고 앉는다',false,'다리를 꼬면 혈압이 높게 나올 수 있어요.'],['두 발을 바닥에 편하게 둔다',true]]}},
  {t:'팔 넣기',say:'"팔을 구멍 안쪽 끝까지 넣어 주세요. 손바닥은 위로."',scene:function(){return bpRoom(hot('',122,108,74,88,'커프 구멍','팔 넣기',1))},a:{hot:'빨간 테두리 구멍을 눌러 팔을 깊숙이 넣어요.'}},
  {t:'시작 버튼',vb:[84,20,216,162],say:'"시작 버튼을 누르세요."',scene:function(){return bpPic(hot('',236,79,31,31,'시작 버튼','시작 누르기',0.6))},a:{hot:'동그란 시작 버튼을 눌러요.'}},
  {t:'재는 중',vb:[84,20,216,162],say:'팔이 꽉 조여요. 말하지 말고 가만히 있어요.',scene:function(){return '<g class="xfSqz">'+bpPic('','· · ·','· · ·')+'</g>'},a:{wait:3200,label:'움직이지 않고 기다리는 중…'}},
  {t:'결과',vb:[84,20,216,162],say:'"다 됐습니다. 팔 빼세요."',scene:function(){return bpPic(pt('M243 74L248 58H262z',DARK)+rr(212,25,84,36,5,DARK)+tx(254,42,'120 / 80',14,LCD)+tx(254,55,'(예시 숫자)',8,'#fff'),'120','80')},a:{tap:'팔 빼기'},
   tip:'높게 나오면 쉬었다가 다시 재요.'},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return bpRoom()},a:{done:1}}],
  sum:['의자에 등을 기대고 앉아요','다리는 꼬지 않아요','팔을 커프 안쪽 끝까지, 손바닥은 위로','재는 동안 말하지 않고 가만히']},
 eye:{name:'시력·검안',where:'3층 시력·검안',steps:[
  {t:'안경·렌즈',say:'"안경이나 렌즈를 쓰고 있나요?"',scene:function(){return eyeRoom()},
   a:{choice:[['쓰고 있으면 쓴다고 말한다',true],['렌즈를 꼈지만 말하지 않는다',false,'렌즈를 낀 채로 재면 눈 상태가 다르게 나올 수 있어요. 먼저 말해요.']]}},
  {t:'앞에 앉기',say:'"턱받침에 턱을 올리고 이마를 붙여 주세요."',scene:function(){return eyeRoom('<rect x="90" y="24" width="180" height="46" rx="10" fill="none" stroke="'+HOT+'" stroke-width="2.4" stroke-dasharray="4 4"/>'+chip(180,16,'이마는 여기에',88)+hot('',103,206,154,48,'턱받침','턱 올리기',1))},a:{hot:'빨간 테두리 턱받침을 눌러 턱을 올려요.'}},
  {t:'기계가 다가와요',say:'"기계가 움직여서 눈을 맞출게요. 가만히 계세요."',scene:function(){return eyeMove(1)},a:{wait:2200,label:'기계가 오른쪽 눈으로 이동하는 중…',motor:1}},
  {t:'안쪽 그림 보기',say:'"안에 보이는 그림을 보세요. 눈을 크게 뜨고 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'오른쪽 눈으로 그림을 보는 중…'}},
  {t:'반대쪽 눈으로',say:'"반대쪽 눈도 볼게요. 얼굴은 그대로 두세요."',scene:function(){return eyeMove(-1)},a:{wait:2600,label:'기계가 왼쪽 눈으로 이동하는 중…',motor:1}},
  {t:'반대쪽 그림 보기',say:'"똑같이 그림을 보세요. 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'왼쪽 눈으로 그림을 보는 중…'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return eyeRoom()},a:{done:1}}],
  sum:['안경이나 렌즈를 쓰면 먼저 말해요','턱을 올리고 이마를 붙여요','안쪽 그림을 보며 깜빡이지 않아요','기계가 움직여도 얼굴은 그대로 둬요']},
 psych:{name:'컴퓨터로 하는 검사',where:'2층 인성검사장 내 자리',steps:[
  {t:'내 자리에 앉기',say:'"자리에 앉아서 화면을 켜고 기다려 주세요."',scene:function(){return pc(line2(92,'병역판정검사',16)+line2(114,'화면을 눌러 시작하세요',11.5),hot('',101,80,158,98,'컴퓨터 화면','눌러서 켜기',1))},a:{hot:'빨간 테두리 화면을 눌러 켜요.'}},
  {t:'세 가지 작성',vb:[100,78,160,120],say:'"컴퓨터로 세 가지를 차례대로 작성합니다."',scene:function(){return pc([['신상명세서','내 기본 정보를 적어요'],['문진표','앓았던 병이나 지금 몸 상태를 적어요'],['인성검사','문항을 읽고 솔직하게 답해요']].map(function(q,k){var y=48+k*41;return rr(64,y,232,35,6,'#eef3fd','#b9c7e6')+c(84,y+17.5,10.5,'#2f6fd6',0)+tx(84,y+22,k+1,13,'#fff')+tx(103,y+15.5,q[0],13.5,'#1b2146','start')+tx(103,y+28.5,q[1],9.8,'#56608a','start')}).join(''))},a:{tap:'확인했어요'},tip:'실제 화면과 문항은 보여 주지 않아요. 무엇을 하는지만 알아 두면 돼요.'},
  {t:'끝',vb:[100,78,160,120],say:'작성 중에 번호가 불리면 멈추고 이동해요. 돌아와서 이어서 하면 돼요.',scene:function(){return pc(line2(88,'신상명세서 → 문진표',14)+line2(110,'→ 인성검사',14)+line2(138,'번호가 불리면 바로 이동해요',11))},a:{done:1}}],
  sum:['신상명세서, 문진표, 인성검사를 차례로 작성해요','모르는 것은 손을 들고 물어봐요','번호가 불리면 멈추고 바로 이동해요','돌아와서 하던 곳부터 이어서 해요']},
 bank:{name:'은행 서류 쓰기',where:'2층 은행 창구',steps:[
  {t:'서류 쓰기',vb:[86,24,196,226],say:'"이름과 고른 은행을 적어 주세요."',scene:function(){return form(0,hot('',153,62,94,49,'이름 칸','눌러서 적기',0.62))},a:{hot:'빨간 테두리 칸을 눌러 적어요. 예시만 들어가요.'}},
  {t:'확인 표시',vb:[86,24,196,226],say:'"읽어 보시고 동의하는 칸에 표시해 주세요."',scene:function(){return form(1,hot('',111,113,118,85,'확인 표시 칸','눌러서 표시하기',0.62))},a:{hot:'빨간 테두리 안을 눌러 표시해요.'},tip:'실제 서류는 은행마다 달라요.'},
  {t:'서명하기',vb:[86,24,196,226],say:'"마지막으로 서명해 주세요."',scene:function(){return form(2,hot('',153,208,94,32,'서명 칸','눌러서 서명하기',0.62))},a:{hot:'빨간 테두리 칸을 눌러 서명해요.'}},
  {t:'검사 호출',vb:[86,24,196,226],say:'"검사 받으러 이동할게요. 모여 주세요!"',scene:function(){return form(3,'<g class="xfPulse">'+chip(180,201,'검사 호출!',74)+'</g>')},
   a:{choice:[['은행 일을 끝내고 간다',false,'검사가 항상 먼저예요. 은행은 3층 검사가 끝난 뒤 이어서 할 수 있어요.'],['검사부터 다녀온다',true]]}},
  {t:'끝',vb:[86,24,196,226],say:'"서류 받았습니다. 접수됐어요."',scene:function(){return form(3)},a:{done:1}}],
  sum:['인성검사를 마친 뒤 내 자리에서 서류를 써요','고른 은행 창구에 내요','검사 호출이 오면 검사가 먼저예요','다 못 했으면 3층 검사가 끝난 뒤 이어서 해요']},
 result:{name:'결과서 보기',where:'3층 결과배부 창구',steps:[
  {t:'결과서 살펴보기',vb:[-12,-8,594,822],say:'"결과서 나왔습니다. 내용을 확인해 주세요."',scene:function(){return sheet()},a:{tap:'가까이 보기'},tip:'파란 값은 지어낸 예시예요.'},
  {t:'검사 사항 (왼쪽)',vb:[66,134,240,298],say:'키와 몸무게, 진료과별 결과, 간 기능과 혈액 검사 결과가 적혀 있어요.',scene:function(){return sheet()},a:{tap:'오른쪽 칸 보기'}},
  {t:'검사 사항 (오른쪽)',vb:[298,134,274,298],say:'시력과 혈압, 외과와 치과, 소변과 혈당 검사 결과예요.',scene:function(){return sheet()},a:{tap:'신체등급 보기'}},
  {t:'신체등급',vb:[66,426,506,150],say:'오늘 결정된 신체등급과 병역처분이에요. 이상이 있는 과목이 있으면 그 아래에 적혀요.',scene:function(){return sheet(hot('',74,434,492,34,'신체등급과 병역처분','눌러서 확인하기',1.35))},a:{hot:'빨간 테두리 칸을 눌러 확인해요.'}},
  {t:'참고 사항',vb:[0,562,570,236],say:'병역증은 다음 날 메일로 오고, 결과서는 병무청 누리집에서 다시 볼 수 있어요.',scene:function(){return sheet()},a:{tap:'다 봤어요'}},
  {t:'끝',vb:[-12,-8,594,822],say:'결과서는 잃어버리지 않게 잘 챙겨요.',scene:function(){return sheet()},a:{done:1}}],
  sum:['이름과 검사 결과가 맞는지 봐요','신체등급과 병역처분을 확인해요','궁금하거나 다른 점이 있으면 그 자리에서 물어봐요','결과서를 챙겨 2층 탈의실로 가요']}};

/* ---------- 모양 ---------- */
var css=document.createElement('style');
css.textContent=[
'#xf{position:absolute;inset:0;z-index:66;display:flex;flex-direction:column;background:#14172a;color:#fff;opacity:0;transition:opacity .3s;touch-action:manipulation;word-break:keep-all}',
'#xf.on{opacity:1}','#xf button{font:inherit;cursor:pointer}',
'#xf button:focus-visible,#xf .xfHot:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}',
'#xfTop{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#1b2146;border-bottom:3px solid #f4f1e8}',
'#xfTop .n{font-size:13.2px;background:#ffd23f;color:#1b2146;border-radius:3px;padding:2px 7px;white-space:nowrap}',
'#xfTop .t{flex:1;font-size:16.5px}',
'#xfTop button,#xfBot button.sub{min-height:40px;padding:6px 12px;font-size:14.3px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:5px}',
'#xfStage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#0e1020;overflow:hidden}',
'#xfStage image{image-rendering:auto}','#xfStage svg{width:100%;height:100%;max-width:560px;display:block;shape-rendering:crispEdges}',
'#xfStage svg text{shape-rendering:auto;font-weight:700}',
'.xfRingW{fill:none;stroke:#fff;stroke-width:6;opacity:.9}','.xfRing{fill:rgba(232,38,28,.12);stroke:#e8261c;stroke-width:3.6;stroke-dasharray:9 4;animation:xfRing 1s linear infinite}',
'.xfDoc{font-family:"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif}','#xfStage svg .xfDoc text{font-weight:400}',
'.xfPulse{animation:xfPulse .8s ease-in-out infinite alternate}','@keyframes xfPulse{from{opacity:1}to{opacity:.45}}',
'.xfMvL{animation:xfMvL 2.3s cubic-bezier(.45,0,.4,1) forwards}','@keyframes xfMvL{0%{transform:translateX(11px)}10%{transform:translateX(12px)}100%{transform:translateX(-11px)}}',
'.xfMvR{animation:xfMvR 2s cubic-bezier(.45,0,.4,1) forwards}','@keyframes xfMvR{0%{transform:translateX(0)}12%{transform:translateX(-1px)}100%{transform:translateX(11px)}}',
'.xfWind{opacity:0}','#xfStage.in .xfWind{animation:xfWind .75s ease-in infinite}','@keyframes xfWind{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}',
'.xfMan{transform-origin:180px 240px}','#xfStage.stop svg{animation:xfStop .5s ease-out}','@keyframes xfStop{0%{transform:scale(1.03)}100%{transform:scale(1)}}',
'.xfBar0{transform:translateY(-10px)}','.xfBarOn{transform:translateY(10.6px)}',
'#xfPick{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;max-width:420px;margin:0 auto;display:flex;flex-direction:column;gap:8px;padding:12px;background:rgba(20,26,58,.72);border:2px solid rgba(255,255,255,.75);border-radius:12px;animation:xfUp .3s ease-out}','@keyframes xfUp{from{transform:translateY(20px);opacity:0}}',
'#xfPick.done button{opacity:.45}#xfPick.done button.ok{opacity:1;background:#2f7a52;color:#fff;border-color:#fff}#xfPick.done button.ok i{background:#fff;color:#2f7a52}','#xfPick b i{font-style:normal;font-size:14.3px;background:#ffd23f;color:#1b2146;border-radius:4px;padding:2px 8px;margin-right:8px;text-shadow:none}','#xfPick button{display:flex;align-items:center;gap:10px;text-align:left}','#xfPick button i{flex:none;width:32px;height:32px;line-height:32px;text-align:center;border-radius:50%;background:#1d6fc4;color:#fff;font-style:normal;font-size:18px}','#xfPick b{font-size:16.5px;font-weight:400;text-align:center;color:#fff;text-shadow:0 1px 3px #000}','#xfPick button{min-height:50px;padding:8px 12px;font-size:16.5px;line-height:1.35;background:rgba(255,255,255,.94);color:#1b2146;border:2px solid #5cc8f5;border-radius:8px}',
'#xfPh{list-style:none;display:flex;flex-direction:row;gap:6px;margin:0;padding:0}','#xfPh li{flex:1;padding:8px 2px;text-align:center;font-size:15.4px;background:#2d3878;border:2px solid #4a5596;border-radius:6px;color:#c9d3ff}','#xfPh li.on{background:#fff;color:#1b2146;border-color:#5cc8f5}','#xfPh li.ok{background:#2f7a52;color:#fff}',
'#xfAct .two{display:flex;gap:8px}#xfAct .two .main{flex:2}#xfAct .two .opt{flex:1;text-align:center}','.xfBig{animation:xfBig .3s ease-out;transform-origin:180px 30px}','@keyframes xfBig{from{transform:scale(1.25)}}','#xf [hidden]{display:none!important}',
'#xfWarn{position:absolute;inset:0;z-index:5;background:rgba(10,12,28,.72);display:flex;align-items:center;justify-content:center;padding:20px}',
'#xfWarn>div{width:100%;max-width:330px;background:#fff;color:#1b2146;border:4px solid #e8261c;border-radius:12px;padding:16px 16px 14px;text-align:center;animation:xfShake .4s}',
'#xfWarn svg{width:84px;height:74px;display:block;margin:0 auto 6px}','#xfWarn b{display:block;font-size:21px;color:#c81e14;font-weight:400;margin-bottom:6px}','#xfWarn p{font-size:16px;line-height:1.6;margin-bottom:12px}',
'#xfWarn button{width:100%;min-height:48px;background:#e8261c;color:#fff;border:0;border-radius:6px;font-size:17px}',
'@keyframes xfShake{0%,100%{transform:none}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}',
'.xfHot{cursor:pointer}','.xfHot:hover .xfRing{stroke-width:5}',
'@keyframes xfRing{to{stroke-dashoffset:-26}}',
'.xfBar{animation:xfBar 2.6s cubic-bezier(.4,0,.3,1) forwards}','@keyframes xfBar{from{transform:translateY(-10px)}to{transform:translateY(10.6px)}}',
'.xfSqz{animation:xfSqz .8s ease-in-out infinite alternate;transform-origin:159px 152px}','@keyframes xfSqz{to{transform:scale(1.012)}}',
'.xfLens{animation:xfLens 2.2s ease-out forwards}','@keyframes xfLens{from{filter:blur(6px)}to{filter:blur(0)}}',
'#xfFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}',
'#xfBot{padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:#1b2146;border-top:3px solid #f4f1e8;display:flex;flex-direction:column;gap:8px}',
'#xfSay{font-size:16.5px;line-height:1.45;background:#f4f1e8;color:#1b2146;border-radius:6px;padding:8px 10px}',
'#xfSay b{display:inline-block;font-size:12.1px;background:#2d3878;color:#fff;border-radius:3px;padding:1px 6px;margin-right:6px;vertical-align:2px}',
'#xfTip{font-size:14.3px;color:#ffe9a8;}','#xfTip:empty{display:none}',
'#xfAct{display:flex;flex-direction:column;gap:6px}',
'#xfAct button.main{min-height:48px;padding:8px;font-size:16.5px;background:#5cc8f5;color:#0c2340;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}',
'#xfAct button.main .pg{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(61,154,92,.45)}',
'#xfAct button.main span{position:relative}',
'#xfAct button.opt{min-height:44px;padding:8px;font-size:15.4px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px;text-align:left}',
'#xfAct .bar{height:12px;background:#2d3878;border:2px solid #f4f1e8;border-radius:6px;overflow:hidden}',
'#xfAct .bar i{display:block;height:100%;width:0;background:#ffd23f}',
'#xfAct ul{margin:0;padding-left:20px;font-size:15.4px;line-height:1.6}',
'#xfRow{display:flex;justify-content:space-between;gap:8px}',
'@media (prefers-reduced-motion: reduce){.xfRing,.xfBar,.xfSqz,.xfLens,.xfMvL,.xfMvR{animation-duration:.01s}.xfPulse,#xfStage.stop svg,#xfWarn>div{animation:none}}'].join('\n');
document.head.appendChild(css);

/* ---------- 움직임 ---------- */
var el=null,opt=null,K=null,i=0,timers=[],token=0,pushed=false,openedAt=0;
function q(s){return el.querySelector(s)}
function later(f,ms){var t=token;timers.push(setTimeout(function(){if(t===token&&el)f()},ms))}
function clearT(){token++;timers.forEach(clearTimeout);timers=[]}
function snd(k){try{if(k==='tap'&&opt.tap)opt.tap();else if(k==='ok'&&opt.ok)opt.ok();else if(k==='warn'&&opt.beep){opt.beep(330,.14);later(function(){opt.beep(220,.3)},150)}else if(k==='stop'&&opt.beep){opt.beep(980,.1);later(function(){opt.beep(980,.22)},140)}else if(k==='motor'&&opt.beep)opt.beep(120+Math.random()*20,.09);else if(k==='shot'&&opt.beep){opt.beep(1400,.05);opt.beep(700,.08)}}catch(e){}}
function tip(t){q('#xfTip').textContent=t||''}
function esc(t){return String(t).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
function paint(){clearT();var st=K.steps[i],a=st.a,n=K.steps.length-1;
  q('#xfN').textContent=a.done?'연습 끝':(i+1)+' / '+n;q('#xfT').textContent=K.name+' · '+st.t;
  q('#xfStage').innerHTML='<svg viewBox="'+(st.vb||[0,0,360,270]).join(' ')+'" role="img" aria-label="'+esc(st.t)+' 장면" preserveAspectRatio="xMidYMid meet">'+st.scene()+'</svg>';
  q('#xfSay').innerHTML=(st.say.charAt(0)==='"'?'<b>직원</b>':'<b>안내</b>')+esc(st.say.replace(/^"|"$/g,''));
  tip(st.tip||'');q('#xfBack').disabled=i===0;
  var act=q('#xfAct'),h='';
  if(a.tap)h='<button type="button" class="main" data-a="next"><span>'+esc(a.tap)+' ▶</span></button>';
  else if(a.hot)h='';
  else if(a.hold)h='<button type="button" class="main" data-a="hold"><i class="pg"></i><span>'+esc(a.label)+'</span></button>';
  else if(a.follow)h='<ol id="xfPh"><li>들이마셔요</li><li>멈춰요</li><li>숨 쉬어요</li></ol><button type="button" class="main" data-a="follow"><span>시작하기 ▶</span></button>';
  else if(a.wait){h='<div class="bar"><i></i></div><div style="font-size:14px;text-align:center">'+esc(a.label)+'</div>';
    later(function(){var b=q('#xfAct .bar i');if(b){b.style.transition='width '+(CALM?.05:a.wait/1000)+'s linear';b.style.width='100%'}},30);
    later(function(){snd('ok');go(1)},CALM?400:a.wait)}
  else if(a.done){h='<ul>'+K.sum.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>'+
    '<div id="xfRow2" style="display:flex;gap:8px"><button type="button" data-a="again" style="min-height:44px;padding:6px 12px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px">다시 해 보기</button>'+
    '<button type="button" class="main" data-a="finish" style="flex:1"><span>연습 마치기 ✓</span></button></div>';snd('ok')}
  act.innerHTML=h;act.hidden=!h;q('#xfStage').className='';
  /* 고르는 문제는 그림 위에 비치는 창으로 (2026-12-25) */
  if(a.choice){var pw=document.createElement('div');pw.id='xfPick';pw.innerHTML='<b><i>문제</i>A와 B 중 맞는 것은?</b>'+a.choice.map(function(o,k){return '<button type="button" data-a="ch" data-k="'+k+'"><i>'+'AB'.charAt(k)+'</i><span>'+esc(o[0])+'</span></button>'}).join('');q('#xfStage').appendChild(pw)}if(a.timer)for(var u=1;u<=10;u++)(function(u){later(function(){var s=Math.round(a.timer*(1-u/10)),g=q('#xfTm');if(g)g.innerHTML=tx(180,67,Math.floor(s/60)+':'+('0'+s%60).slice(-2),27,LCD)},(CALM?300:a.wait*.92)*u/10)})(u);if(a.motor)for(var m=0;m<(CALM?0:9);m++)later(function(){snd('motor')},150+m*220);
  var f=act.querySelector('button')||q('#xfPick button')||q('.xfHot');if(f&&!a.wait)f.focus({preventScroll:true})}
function go(d){i=Math.max(0,Math.min(K.steps.length-1,i+d));paint()}
function back(){if(closeWarn())return true;if(!el||i===0)return false;var j=i-1;while(j>0&&K.steps[j].a.wait)j--;i=j;snd('tap');paint();return true}
/* 맞으면 초록으로 바꿔 알려 준 뒤 넘어감 (2026-12-25) */
function choose(k){var o=K.steps[i].a.choice[k];if(q('#xfPick.done'))return;if(o[1]){snd('ok');var p=q('#xfPick'),b=p.querySelectorAll('button')[k];p.className='done';b.className='ok';b.querySelector('i').textContent='✓';p.querySelector('b').textContent='맞아요!';later(function(){go(1)},CALM?500:950)}else warnPop(o[2])}
// 꾹 누르고 있기: 손을 떼면 처음부터
var holdT=null;
function holdStart(b){var a=K.steps[i].a;if(holdT)return;var pgb=b.querySelector('.pg'),t0=performance.now();snd('tap');
  (function step(){var p=Math.min(1,(performance.now()-t0)/(CALM?300:a.hold));pgb.style.width=(p*100)+'%';
    if(p>=1){holdT=null;if(K===KINDS.xray){snd('shot');var fl=q('#xfFlash');fl.style.opacity='.9';later(function(){fl.style.opacity='0'},180)}else snd('ok');later(function(){go(1)},CALM?50:350);return}
    holdT=requestAnimationFrame(step)})()}
function holdEnd(b){if(!holdT)return;cancelAnimationFrame(holdT);holdT=null;var pgb=b.querySelector('.pg');if(pgb)pgb.style.width='0';snd('no');warnPop(K.steps[i].a.no||'끝날 때까지 손을 떼지 말고 누르고 있어요.')}

/* 잘못 골랐을 때 경고창 */
function warnPop(msg,cb,label){snd('warn');var w=document.createElement('div');w.id='xfWarn';w.setAttribute('role','alertdialog');w.setAttribute('aria-label','주의');
  w.innerHTML='<div><svg viewBox="0 0 84 74"><path d="M42 6L78 68H6z" fill="#ffd23f" stroke="#c81e14" stroke-width="6" stroke-linejoin="round"/><path d="M42 26V48" stroke="#1b2146" stroke-width="7" stroke-linecap="round"/><circle cx="42" cy="58.5" r="4" fill="#1b2146"/></svg><b>잠깐! 이러면 안 돼요</b><p>'+esc(msg)+'</p><button type="button">'+(label||'다시 해 보기')+'</button></div>';
  el.appendChild(w);var b=w.querySelector('button');b.focus({preventScroll:true});w._cb=cb;b.onclick=function(e){e.stopPropagation();closeWarn()}}
function closeWarn(){var w=el&&q('#xfWarn');if(!w)return false;w.remove();if(w._cb){w._cb();return true}var f=q('#xfAct button')||q('#xfPick button')||q('.xfHot');if(f)f.focus({preventScroll:true});return true}

/* 숨 참기: '시작하기'를 한 번 누르면 화면이 이끄는 대로. 누르고 있을 필요도, 실패도 없음 (2026-12-25) */
function big(t,f){q('#xfBrT').innerHTML='<g class="xfBig">'+rr(180-t.length*13-16,8,t.length*26+32,46,23,f,'#fff')+tx(180,40,t,26,'#fff')+'</g>'}
function phase(n){[].forEach.call(el.querySelectorAll('#xfPh li'),function(x,k){x.className=k<n?'ok':k===n?'on':''})}
function follow(){clearT();var st=q('#xfStage'),man=q('.xfMan'),b=q('#xfAct .two')||q('#xfAct .main');b.hidden=true;tip('화면을 따라 같이 숨 쉬어 보세요.');
  phase(0);st.className='in';big('크게 들이마셔요','#1d6fc4');if(man&&!CALM){man.style.transition='transform 2.6s ease-out';void man.getBoundingClientRect();man.style.transform='scale(1.075,1.03)'}
  for(var k=0;k<9;k++)(function(k){later(function(){try{opt.beep(260+k*28,.16)}catch(e){}},k*280)})(k);
  later(function(){phase(1);st.className='stop';snd('stop');big('멈춰요! 3','#e8261c')},2800);
  later(function(){big('멈춰요! 2','#e8261c')},3800);later(function(){big('멈춰요! 1','#e8261c')},4800);
  later(function(){snd('shot');var fl=q('#xfFlash');fl.style.opacity='.9';later(function(){fl.style.opacity='0'},180);phase(2);st.className='';big('찰칵! 숨 쉬세요','#2f8f5b');if(man){man.style.transition='transform .9s';man.style.transform='none'}},5800);
  later(function(){snd('ok');phase(3);tip('직원이 "숨 쉬세요" 할 때까지 멈추면 돼요.');var d=document.createElement('div');d.className='two';d.innerHTML='<button type="button" class="opt" data-a="follow">한 번 더</button><button type="button" class="main" data-a="next"><span>다음 ▶</span></button>';b.replaceWith(d);d.lastChild.focus({preventScroll:true})},7400)}

function open(o){if(el)return;opt=o||{};K=KINDS[opt.kind];if(!K)return;BGS[opt.kind].forEach(function(n){new Image().src=BASE+n+'.webp'+V});i=0;openedAt=performance.now();
  el=document.createElement('div');el.id='xf';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',K.name+' 1인칭 연습');
  el.innerHTML='<div id="xfTop"><span class="n" id="xfN"></span><span class="t" id="xfT"></span><button type="button" id="xfClose">닫기 ✕</button></div>'+
    '<div id="xfStage"></div><div id="xfFlash"></div>'+
    '<div id="xfBot"><div id="xfSay" aria-live="polite"></div><div id="xfTip" aria-live="polite"></div><div id="xfAct"></div>'+
    '<div id="xfRow"><button type="button" class="sub" id="xfBack">◀ 뒤로</button></div></div>';
  (opt.parent||document.body).appendChild(el);
  el.addEventListener('click',function(e){if(e.target.closest('#xfWarn'))return;var hb=e.target.closest('.xfHot');if(hb){snd('ok');go(1);return}
    var b=e.target.closest('button');if(!b)return;
    if(b.id==='xfClose'){snd('tap');close(false);return}
    if(b.id==='xfBack'){back();return}
    var k=b.dataset.a;if(k==='next'){snd('tap');go(1)}else if(k==='ch')choose(+b.dataset.k);else if(k==='follow'){snd('tap');follow()}else if(k==='again'){snd('tap');i=0;paint()}else if(k==='finish')close(true)});
  el.addEventListener('pointerdown',function(e){var b=e.target.closest('button[data-a="hold"]');if(b){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}holdStart(b)}});
  ['pointerup','pointercancel'].forEach(function(ev){el.addEventListener(ev,function(e){var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b)holdEnd(b)})});
  el.addEventListener('contextmenu',function(e){if(e.target.closest('button[data-a="hold"]'))e.preventDefault()});
  el.addEventListener('keydown',function(e){e.stopPropagation();
    var hb=e.target.closest&&e.target.closest('.xfHot');if(hb&&(e.key==='Enter'||e.key===' ')){e.preventDefault();snd('ok');go(1);return}
    var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)holdStart(b);return}
    if(e.key==='Escape'){if(!closeWarn())close(false);return}
    if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll(q('#xfWarn')?'#xfWarn button':'button,.xfHot'),function(x){return !x.disabled}),j=f.indexOf(document.activeElement);e.preventDefault();
      if(f.length)f[(j+(e.shiftKey?-1:1)+f.length)%f.length].focus({preventScroll:true})}});
  el.addEventListener('keyup',function(e){var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b&&(e.key===' '||e.key==='Enter'))holdEnd(b)});
  addEventListener('popstate',onPop);try{history.pushState({examfp:1},'');pushed=true}catch(x){pushed=false}
  paint();void el.offsetWidth;el.classList.add('on')}
function onPop(){if(!el)return;if(performance.now()-openedAt<600){try{history.pushState({examfp:1},'');pushed=true}catch(x){}return} // 닫자마자 다시 열 때, 앞서 닫으며 보낸 '뒤로'가 늦게 도착하는 경우
  pushed=false;if(back()){try{history.pushState({examfp:1},'');pushed=true}catch(x){}}else close(false)}
function close(done){if(!el)return;clearT();if(holdT){cancelAnimationFrame(holdT);holdT=null}
  var e=el,o=opt;removeEventListener('popstate',onPop);el=null;if(pushed){pushed=false;try{history.back()}catch(x){}}
  e.inert=true;e.classList.remove('on');setTimeout(function(){e.remove()},CALM?0:300);
  if(o.onClose)o.onClose({done:!!done,kind:o.kind})}
window.EXAMFP={open:open,close:close,kinds:Object.keys(KINDS),get isOpen(){return !!el}};
})();
