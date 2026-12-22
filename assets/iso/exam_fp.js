/* 검사 5가지 1인칭 연습 (2026-12-21) — 흉부 X-ray, 채혈, 신장·체중, 혈압, 시력·검안.
   guide_iso.html 의 해당 지점 카드에서 '1인칭으로 미리 해 보기'를 누르면 열림. 접수 키오스크 연습(kiosk.js)과 같은 방식.
   배경은 assets/iso/fp/*.webp (game_assets/tools/fp_bg.py 로 만듦), 손·발·숫자·빨간 테두리는 이 파일 안의 SVG(사진·상표 없음). 숫자·이름은 전부 예시이고 아무것도 받거나 저장하지 않음.
   사용: EXAMFP.open({kind:'xray'|'blood'|'height'|'bp'|'eye'|'psych'|'rest'|'bank'|'result', parent, tap:fn, ok:fn, beep:fn(freq,sec), onClose:function(r){ r.done }}) */
(function(){
'use strict';
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 그림 도구 (배경 1152x864 → 좌표 360x270, 1칸 = 3.2점) ---------- */
var O='#4a3a33',SK='#f1c9a5',SKD='#dba982',DARK='#2c3040',WHITE='#f7f7f3',MINT='#a9cdbd',CAMO='#7d8059',CAMOD='#5f6445',NAVY='#3a4a66',BLUE='#3d6fb6',RED='#c8453c',LCD='#9ff0b8';
var BASE='assets/iso/fp/',BGS={xray:['xray_clean','man_back'],blood:['blood','arm_palm','arm_fist','hand_press'],rest:['man_sit'],height:['height','shoes','man_side'],bp:['bp','arm_bp','legs'],eye:['eye','eye_lens'],psych:[],bank:[],result:[]},V='?v=20261224a';
function bg(n,ex){return '<image href="'+BASE+n+'.webp'+V+'" x="0" y="0" width="360" height="270" preserveAspectRatio="none"'+(ex||'')+'/>'}
function r(x,y,w,h,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function rr(x,y,w,h,rx,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function c(x,y,rad,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function pt(d,f,o,w){return '<path d="'+d+'" fill="'+(f||'none')+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="'+(w||1.5)+'" stroke-linejoin="round" stroke-linecap="round"')+'/>'}
function tx(x,y,s,size,f,anchor){return '<text x="'+x+'" y="'+y+'" font-size="'+(size||12)+'" fill="'+(f||O)+'" text-anchor="'+(anchor||'middle')+'" font-family="inherit">'+s+'</text>'}
function hot(inner,x,y,w,h,label){var R='x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';return '<g class="xfHot" data-a="hot" role="button" tabindex="0" aria-label="'+label+'">'+inner+'<rect '+R+' fill="transparent"/><rect class="xfRingW" '+R+' rx="8"/><rect class="xfRing" '+R+' rx="8"/></g>'}
var HOT='#e8261c';
function chip(x,y,s,w){return rr(x-w/2,y-9,w,18,9,HOT,'#fff')+tx(x,y+4,s,10.5,'#fff')}
function mark(x,y,rad){return '<g class="xfPulse">'+c(x,y,rad+1.5,'none','#fff')+'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="rgba(232,38,28,.28)" stroke="'+HOT+'" stroke-width="2.6"/></g>'}

/* ---------- 장면 (배경마다 자리: 360x270 기준). 손·팔·다리·사람 그림 = game_assets/tools/fp_limbs.py, fp_people.py (2026-12-24) ---------- */
// 흉부 X-ray: 배경을 비우고 기계만 남긴 xray_clean. 판 142~218 x 93~164
function sole(x,o){return '<g transform="translate('+x+' 252) scale('+o+' 1)">'+pt('M-7 -10Q-6 -17 1 -17Q8 -16 7 -7Q5 0 5 4Q6 11 0 12Q-6 12 -5 4Q-5 -2 -7 -10z','rgba(232,38,28,.32)',HOT,2.4)+'</g>'}
function xrayRoom(extra){return bg('xray_clean')+(extra||'')}
function xrayMan(extra,cls){return bg('xray_clean')+'<g class="'+(cls||'')+'">'+bg('man_back')+'</g>'+(extra||'')}
function metals(){ // 빼 놓을 것 세 가지를 물건 그림으로만
  var s='<g>'+rr(20,176,320,82,10,'rgba(255,255,255,.96)','#9db3a9');
  s+='<g transform="translate(72 206)">'+'<path d="M-20 -20Q-18 14 0 18Q18 14 20 -20" fill="none" stroke="#8a6a1e" stroke-width="4.4"/><path d="M-20 -20Q-18 14 0 18Q18 14 20 -20" fill="none" stroke="#f0cf6a" stroke-width="2.6" stroke-dasharray="2.6 1.6"/>'+c(0,22,5.4,'#f0cf6a','#8a6a1e')+c(-1.4,20.4,1.5,'#fff6d0',0)+'</g>'+tx(72,249,'목걸이',10.5,'#1b2146');
  s+='<g transform="translate(180 208)">'+rr(-12,-23,24,46,4,'#3a4152','#23283a')+rr(-9.5,-18,19,35,1.5,'#9cc4e6',0)+pt('M-9.5 10L3 -18H9.5V-10L-3 17H-9.5z','rgba(255,255,255,.35)',0)+rr(-4,-21.2,8,1.6,.8,'#8a93a8',0)+'</g>'+tx(180,249,'휴대전화',10.5,'#1b2146');
  s+='<g transform="translate(288 208)">'+rr(-25,-16,50,36,6,'#5b83b5','#2f4a70')+pt('M-25 -7H25','none','#2f4a70',1.6)+pt('M-20 -11.5H20','none','#dfe8f4',2)+rr(17,-13.5,6,10,2,'#e9c45c','#8a6a1e')+pt('M-18 0H-2M-18 6H6','none','#87a8d0',1.8)+'</g>'+tx(288,249,'파우치',10.5,'#1b2146');
  return s+'</g>'}
// 채혈대: 팔 받침 105~255 x 185~219
function bloodRoom(extra){return bg('blood')+(extra||'')}
var BX=187,BY=207;
function bloodArm(hand,band,extra){return bg('blood')+bg(hand==='fist'?'arm_fist':'arm_palm')+(band?pt('M156 229Q176 243 208 233',null,'#2f6b69',9)+pt('M156 229Q176 243 208 233',null,'#5fb3af',6):'')+(extra||'')}
// 신장·체중계
function heightRoom(extra){return bg('height')+(extra||'')}
function heightSide(bar,extra){var s='<defs><linearGradient id="xfW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efdf"/><stop offset="1" stop-color="#efe3cc"/></linearGradient></defs>'+r(0,0,360,232,'url(#xfW)',0)+r(0,222,360,10,'#b9d8cb',0)+r(0,232,360,38,'#e6c79c',0)+pt('M0 232H360','none','#c9a878',1.4)+pt('M0 250H360M70 232V250M210 250V270M290 232V250','none','#d6b485',1.2);
  s+=rr(112,231,112,13,4,'#cfe4da','#5f7a74')+rr(108,241,120,8,3,'#dfe6ea','#6b7682')+rr(127,14,12,219,2,'#dbe2e8','#6b7682');
  for(var y=24;y<220;y+=6)s+=pt('M'+(y%30===24?130:133)+' '+y+'H138','none','#8a97a3',1);
  s+=rr(119,108,16,26,4,'#eef2f4','#6b7682')+r(122,112,10,9,'#2c3340',0)+bg('man_side');
  return s+'<g class="'+(bar||'')+'">'+rr(122,4,22,15,3,'#a9cdbd','#5f7a74')+rr(136,12,58,7,3,'#e4ebef','#4d5966')+'</g>'+(extra||'')}
// 혈압계: 구멍 중심 (159,152) 26x34, 시작 단추 (237,137)
function bpText(a,b){return '<g transform="matrix(1 -.12 .55 .84 188 98)">'+tx(23,8,a,9.5,LCD)+tx(25,20,b,9.5,LCD)+'</g>'}
function bpRoom(extra,a,b){return bg('bp')+bpText(a||'- -',b||'- -')+(extra||'')}
function bpArm(){return '<clipPath id="xfCuff"><path d="M133 152a26 33 0 0 1 52 0v-6H360V270H0V152z"/></clipPath><g clip-path="url(#xfCuff)">'+bg('arm_bp')+'</g>'+pt('M133.5 152A26 33 0 0 1 182 136Q166 146 158 164Q150 178 141 174Q133.5 164 133.5 152z','#26272d',0)}
function legs(){var s=r(0,0,360,270,'#efd3a6',0);for(var y=0;y<270;y+=45)s+=pt('M0 '+y+'H360M'+((y*53)%300+30)+' '+y+'v45','none','#dcb988',1.2);return s+bg('legs')}
// 검안기: 턱받침 107~253 x 214~250, 이마받침 92~268 x 25~68, 움직이는 머리 부분 84~276 x 66~186
function eyeRoom(extra){return bg('eye')+(extra||'')}
function eyeMove(dir){return bg('eye')+'<rect x="82" y="71" width="196" height="113" fill="#f1e7d4"/><rect x="82" y="150" width="196" height="34" fill="#e9ddc8"/><clipPath id="xfHd"><rect x="83" y="66" width="194" height="119" rx="30"/></clipPath><g class="'+(dir>0?'xfMvR':'xfMvL')+'"><g clip-path="url(#xfHd)">'+bg('eye')+'</g></g>'+
  '<clipPath id="xfFr"><path d="M50 20H310V82H262Q180 52 98 82H50z"/></clipPath><g clip-path="url(#xfFr)">'+bg('eye',' clip-path="url(#xfFh)"')+'</g><clipPath id="xfFh"><path d="M50 20H310V84H280V52Q268 74 262 70Q180 56 98 70Q92 74 80 52V84H50z"/></clipPath>'+
  chip(180,16,dir>0?'기계가 왼쪽 눈으로 이동':'기계가 오른쪽 눈으로 이동',176)+'<g class="xfPulse">'+(dir>0?pt('M150 196H210M200 188L212 196L200 204','none','#fff',7)+pt('M150 196H210M200 188L212 196L200 204','none',HOT,4):pt('M210 196H150M160 188L148 196L160 204','none','#fff',7)+pt('M210 196H150M160 188L148 196L160 204','none',HOT,4))+'</g>'}
function lens(){return bg('eye_lens')+'<clipPath id="xfLc"><circle cx="180" cy="135" r="107"/></clipPath><g clip-path="url(#xfLc)">'+bg('eye_lens',' class="xfLens"')+'</g>'}
// 인성검사장 내 자리: 앉아서 본 컴퓨터
function pc(inner,extra){var s=r(0,0,360,270,'#f3e8d3',0)+r(0,118,360,14,'#b9d8cb',0)+r(0,132,360,138,'#d9c6a4',0);
  [18,250].forEach(function(x){s+=rr(x,66,92,58,4,'#c9ced6','#8b93a0')+r(x+38,124,16,12,'#b4bac4',0)});
  s+=pt('M0 270V178L22 132H338L360 178V270z','#dcae78','#8a6440')+pt('M14 150H346','none','#e9c596',3)+rr(158,178,44,16,3,'#8b93a0','#4a5160')+rr(130,190,100,8,3,'#a4abb7','#4a5160');
  s+=rr(42,12,276,170,8,'#3a4050','#23283a')+rr(50,20,260,152,3,'#f7faff',0)+rr(50,20,260,20,0,'#2a4d9c',0)+tx(180,34,'인성검사 (예시 화면)',10.5,'#fff')+(inner||'');
  s+=rr(92,214,150,40,6,'#e8ebf0','#7b8392');for(var j=0;j<3;j++)for(var k=0;k<11;k++)s+=rr(98+k*12.8,219+j*10.5,10.4,8,1.6,'#fff','#b4bac4');
  return s+rr(262,216,24,34,12,'#e8ebf0','#7b8392')+pt('M274 218V230','none','#7b8392',1.6)+(extra||'')}
function line2(y,s,z){return tx(180,y,s,z||13,'#1b2146')}
// 은행 서류(예시)
function form(n,extra){var s=r(0,0,360,270,'#cfa070',0);for(var y=20;y<270;y+=54)s+=pt('M0 '+y+'Q180 '+(y+7)+' 360 '+y,'none','#bd8c5c',1.6);
  s+='<g transform="rotate(-2 180 135)">'+r(66,12,232,254,'rgba(70,40,20,.25)',0)+rr(62,8,232,252,2,'#fffdf8','#a89a86')+tx(178,32,'나라사랑카드 신청서',14,'#1b2146')+tx(178,46,'(연습용 예시 서류)',9.5,'#7a7f94')+pt('M80 54H276','none','#1b2146',1.6);
  [['이름',66],['신청 은행',94],['서명',212]].forEach(function(q){s+=rr(80,q[1],62,24,0,'#e9eef8','#9aa6c4')+rr(142,q[1],134,24,0,'#fff','#9aa6c4')+tx(111,q[1]+16,q[0],10.5,'#1b2146')});
  s+=[128,143,158,173,188].map(function(y,i){return pt('M94 '+y+'H'+(270-(i*37)%60),'none','#ccd2e2',3)+rr(80,y-4.5,8,8,1,'#fff','#9aa6c4')}).join('');
  if(n>0)s+=tx(209,83,'예 * 시',12.5,'#2a4d9c')+tx(209,111,'내가 고른 은행',11.5,'#2a4d9c');
  if(n>1)s+=[128,143,158,173,188].map(function(y){return pt('M81 '+y+'l3 3l5 -8','none',HOT,2)}).join('');
  if(n>2)s+=pt('M172 226q8 -14 12 0t12 -2t10 0q6 -10 12 2t18 -4','none','#1b2146',2.2);
  return s+'</g><g class="xfPen">'+(n<3?'<g transform="translate('+[218,150,244][n]+' '+[84,136,224][n]+') rotate(28)">'+pt('M0 0L-4.5 -12H4.5z','#f2d9b6','#5a4632')+rr(-4.5,-74,9,62,1.5,'#3d6fb6','#23406c')+rr(-4.5,-80,9,8,2,'#e9ebf2','#7b8392')+'</g>':'')+'</g>'+(extra||'')}
// 결과서(예시). 실제 양식·표장이 아니라 무엇이 적혀 있는지만 보여 줌
function sheet(){var s=r(0,0,360,270,'#dfe7ee',0)+r(74,8,220,258,'rgba(20,30,60,.2)',0)+rr(70,4,220,258,2,'#fff','#8f9ab0')+tx(180,26,'병역판정검사 결과서',14.5,'#1b2146')+rr(148,31,64,14,7,HOT,0)+tx(180,41.5,'예시 그림',9.5,'#fff');
  [['이름','예 * 시'],['신장 · 체중','175.3 cm · 70.2 kg'],['혈압','120 / 80'],['시력 (왼 · 오)','1.0 · 1.0'],['진료과 결과','이상소견 없음']].forEach(function(q,i){var y=52+i*22;s+=r(84,y,76,22,'#eef2f8','#b8c1d4')+r(160,y,116,22,'#fff','#b8c1d4')+tx(122,y+15,q[0],9.8,'#46507c')+tx(218,y+15,q[1],10.5,'#1b2146')});
  s+=rr(84,172,92,58,4,'#fff7d6','#d2a92a')+tx(130,188,'신체등급',10.5,'#6b5310')+tx(130,216,'○ 급',21,'#1b2146')+rr(184,172,92,58,4,'#e6f3ec','#5aa07c')+tx(230,188,'병역처분',10.5,'#1f5a3c')+tx(230,214,'○ ○ ○',16,'#1b2146');
  return s+tx(180,248,'실제 결과서와 모양·항목이 달라요',9.8,'#7a7f94')}
// 채혈 뒤 휴식: 의자에 앉은 앞모습
function restScene(fall){var s=r(0,0,360,204,'#eef4f1',0)+r(0,192,360,12,'#b9d8cb',0)+r(0,204,360,66,'#d9e2df',0);for(var x=-40;x<400;x+=60)s+=pt('M'+x+' 204L'+(x*1.3-54)+' 270','none','#c3d0cb',1.4);
  [62,298,180].forEach(function(cx){s+=pt('M'+(cx-20)+' 206V244M'+(cx+20)+' 206V244M'+(cx-26)+' 244H'+(cx+26),'none','#7d8796',4)+rr(cx-32,112,64,72,8,'#3f5284','#26304f')+rr(cx-34,182,68,24,7,'#4a60a0','#26304f')+pt('M'+(cx-26)+' 188H'+(cx+26),'none','#6d83c0',2)});
  return s+'<g class="'+(fall?'xfFall':'')+'">'+bg('man_sit')+'</g>'+(fall?'<g class="xfPulse">'+[[206,176],[262,158],[312,180]].map(function(p){return tx(p[0],p[1],'★',17,'#e0a400')}).join('')+'</g>':'')+'<g id="xfThink"></g>'}

/* ---------- 순서 ----------
   단계: t 제목, say 직원 말(또는 안내), scene 그림, a 할 일:
     {tap:'단추 글'} / {hot:'빨간 테두리 설명'} / {hold:ms, label, no:'손을 뗐을 때 경고'} / {breath:[들이마시기 ms, 멈추기 ms]} / {choice:[[글, 맞음?, 틀렸을 때 경고]...]} / {wait:ms, label} / {rest:1} */
var KINDS={
 xray:{name:'흉부 X-ray 촬영',where:'2층 흉부 X-ray실',steps:[
  {t:'이름 확인',say:'"성함이 어떻게 되세요?"',scene:function(){return xrayRoom()},a:{tap:'이름 말하기'},tip:'여기서는 이름만 확인하면 바로 찍어요. 예시로만 연습하고 실제 이름은 적지 않아요.'},
  {t:'금속 물건 빼기',say:'"목걸이나 몸에 있는 금속은 빼 주세요. 휴대전화와 파우치도 바구니에 두세요."',scene:function(){return xrayRoom(metals())},
   a:{choice:[['모두 빼서 바구니에 둔다',true],['그대로 지니고 찍는다',false,'금속이나 휴대전화가 사진에 찍혀요. 다시 찍어야 할 수 있어요.']]}},
  {t:'촬영판 앞에 서기',say:'"판 앞의 발 모양에 맞춰 서 주세요."',scene:function(){return xrayRoom(hot(sole(166,1)+sole(194,-1),146,229,68,38,'발 모양 위치'))},a:{hot:'바닥의 빨간 발 모양을 눌러 그 자리에 서요.'}},
  {t:'가슴을 판에 붙이기',say:'"가슴을 판에 붙이고 턱을 위에 올려 주세요. 손등은 허리에 대고 어깨를 앞으로 모아요."',scene:function(){return xrayMan(pt('M156 93H204','none','#fff',6)+pt('M156 93H204','none',HOT,3.4)+mark(163,166,8)+mark(197,166,8)+pt('M128 96Q116 108 122 122M116 114L122 123L129 115M232 96Q244 108 238 122M244 114L238 123L231 115','none','#fff',6)+pt('M128 96Q116 108 122 122M116 114L122 123L129 115M232 96Q244 108 238 122M244 114L238 123L231 115','none',HOT,3.4)+chip(258,72,'턱은 판 위에',84)+chip(292,166,'손등은 허리에',88)+chip(66,96,'어깨는 앞으로',88))},a:{tap:'가슴 붙이고 턱 올리고 어깨 모으기'}},
  {t:'숨 들이마시고 멈추기',say:'"숨 크게 들이마시고… 멈추세요!"',scene:function(){return xrayMan('<g id="xfAir">'+[[70,60],[290,60],[52,96],[308,96],[84,130],[276,130]].map(function(p,k){return '<path class="xfWind" style="animation-delay:'+(k%3*.22)+'s;--dx:'+(180-p[0])*.55+'px;--dy:'+(80-p[1])*.5+'px" d="M'+p[0]+' '+p[1]+'q8 -7 16 0t16 0" fill="none" stroke="#3d8fd6" stroke-width="3.4" stroke-linecap="round"/>'}).join('')+'</g><g id="xfBrT">'+chip(180,34,'아래를 꾹 누르면 시작해요',164)+'</g>','xfMan')},a:{breath:[1700,2300]},tip:'이 검사에서 가장 중요한 부분이에요. 숨을 가득 들이마신 채로 움직이지 않아야 해요.'},
  {t:'끝',say:'"숨 쉬세요. 끝났습니다."',scene:function(){return xrayRoom()},a:{done:1}}],
  sum:['접수에서 이름만 확인해요','금속·휴대전화·파우치는 바구니에','발 모양에 맞춰 서요','가슴은 판에, 턱은 위에, 어깨는 앞으로','숨을 크게 들이마시고 멈춘 채 움직이지 않아요']},
 blood:{name:'채혈',where:'1층 채혈대',steps:[
  {t:'채혈대에 앉기',say:'"안내받은 번호의 채혈대에 앉아 주세요."',scene:function(){return bloodRoom(hot(pt('M126 262a54 13 0 0 1 108 0v20h-108z','#5f8f8a')+pt('M134 260a46 9 0 0 1 92 0','none','#8fbdb4',2.5),116,238,128,31,'채혈대 의자'))},a:{hot:'빨간 테두리 의자를 눌러 앉아요.'}},
  {t:'팔 펴기',say:'"소매를 걷고 팔을 받침 위에 쭉 펴 주세요."',scene:function(){return bloodArm('palm',0)},a:{tap:'소매 걷고 팔 펴기'},tip:'어느 팔로 할지 물어보면 편한 쪽을 말하면 돼요.'},
  {t:'주먹 쥐기',say:'"팔에 고무줄을 묶을게요. 주먹을 꽉 쥐세요."',scene:function(){return bloodArm('fist',1)},a:{hold:1600,label:'주먹 꽉 쥐고 꾹 누르고 있기',no:'주먹을 풀었어요. 피를 뽑을 때까지 꽉 쥐고 있어요.'}},
  {t:'따끔해요',say:'"소독할게요. 조금 따끔합니다. 움직이지 마세요."',scene:function(){return bloodArm('fist',1,pt('M'+BX+' '+BY+'Q222 222 233 194','none',O,3.6)+pt('M'+BX+' '+BY+'Q222 222 233 194','none','#e9a29b',1.8)+rr(BX-7,BY-4,14,8,2,WHITE)+rr(225,140,16,54,6,WHITE)+'<rect class="xfLvl" x="227.5" y="191" width="11" height="0" rx="4" fill="'+RED+'"/>'+rr(223,134,20,11,3,'#8a5fb0'))},a:{wait:2600,label:'움직이지 않고 기다리는 중…'},tip:'바늘이 무서우면 고개를 돌리고 있어도 괜찮아요. 어지러우면 바로 말해요.'},
  {t:'주먹 펴기',say:'"주먹 펴세요. 고무줄 풀게요."',scene:function(){return bloodArm('palm',0)},a:{tap:'주먹 펴기'}},
  {t:'솜으로 누르기',say:'"솜을 대 드릴게요. 직접 눌러 주세요."',scene:function(){return bloodArm('palm',0,c(BX,BY,8,WHITE)+mark(BX,BY,14))},
   a:{choice:[['문지르지 않고 꾹 누른다',true],['살살 문지른다',false,'문지르면 멍이 들 수 있어요. 꾹 누르기만 해요.']]}},
  {t:'꾹 누르고 있기',say:'"5분 동안 누르고 계세요."',scene:function(){return bloodArm('palm',0,c(BX,BY,8,WHITE)+bg('hand_press'))},a:{hold:2400,label:'솜 위를 꾹 누르고 있기',no:'손을 뗐어요. 5분 동안 떼지 말고 눌러야 피가 멎어요.'},tip:'연습이라 몇 초만 해요. 실제로는 5분 동안 눌러요.'},
  {t:'끝',say:'"끝났습니다. 바로 올라가지 말고 옆 의자에서 5분 쉬세요."',scene:function(){return bloodRoom()},a:{done:1}}],
  sum:['안내받은 채혈대에 앉아요','소매 걷고 팔을 쭉 펴요','고무줄을 묶으면 주먹을 꽉','따끔할 때 움직이지 않아요','솜은 문지르지 말고 5분 동안 꾹 눌러요','바로 일어나 걷지 말고 의자에서 쉬어요']},
 rest:{name:'채혈 뒤 5분 쉬기',where:'1층 휴식 대기 의자',steps:[
  {t:'의자에 앉기',say:'"솜을 누른 채로 의자에 앉아서 5분 쉬세요."',scene:function(){return restScene().replace(/<g class=""><image[^>]*><\/g>/,'')+hot('',142,106,76,106,'빈 의자')},a:{hot:'빨간 테두리 의자를 눌러 앉아요.'},tip:'채혈 직후 갑자기 일어나면 쓰러질 수 있어요. 그래서 꼭 쉬어야 해요.'},
  {t:'5분 버티기',say:'5분이 다 될 때까지 앉아 있어요. 일어나고 싶은 마음이 들어도 참아요!',scene:function(){return restScene()},a:{rest:1}},
  {t:'끝',say:'"5분 지났습니다. 천천히 일어나세요."',scene:function(){return restScene()},a:{done:1}}],
  sum:['솜을 누른 채로 앉아서 5분 쉬어요','괜찮은 것 같아도 바로 계단을 오르지 않아요','어지러우면 일어나지 말고 앉은 채로 직원을 불러요','5분이 지나면 천천히 일어나요']},
 height:{name:'신장·체중 측정',where:'3층 신장·체중',steps:[
  {t:'신발 벗기',say:'"신발은 벗고 올라가 주세요."',scene:function(){return heightRoom(bg('shoes')+mark(56,232,34))},
   a:{choice:[['신발을 벗고 올라간다',true],['신발을 신은 채 올라간다',false,'신발 굽만큼 키가 크게, 무게도 더 나오게 재져요.']]}},
  {t:'발판에 올라서기',say:'"발판 위로 올라가세요."',scene:function(){return heightRoom(bg('shoes')+hot('',106,202,148,64,'발판'))},a:{hot:'빨간 테두리 발판을 눌러 올라서요.'}},
  {t:'기둥에 등 붙이기',say:'"뒤로 돌아서 기둥에 등을 붙이고, 앞을 보세요."',scene:function(){return heightSide('',mark(143,130,8)+mark(151,227,8)+chip(68,130,'등을 기둥에',78)+chip(68,216,'뒤꿈치 붙이기',88)+pt('M186 86H250M242 80L251 86L242 92','none','#fff',6)+pt('M186 86H250M242 80L251 86L242 92','none',HOT,3.4)+chip(292,86,'앞을 보기',70))},a:{choice:[['등과 뒤꿈치를 붙이고 앞을 본다',true],['까치발을 들고 선다',false,'키가 다르게 재져서 다시 재야 해요. 뒤꿈치를 바닥과 기둥에 붙여요.']]}},
  {t:'재는 중',say:'"머리 위로 막대가 내려와요. 움직이지 마세요."',scene:function(){return heightSide('xfBar',chip(270,40,'막대가 내려와요 ▼',122))},a:{wait:3000,label:'가만히 서 있는 중…'}},
  {t:'결과',say:'"다 됐습니다. 내려오세요."',scene:function(){return heightSide('xfBarOn',rr(214,70,130,78,8,DARK)+tx(279,96,'키 175.3 cm',14,LCD)+tx(279,117,'몸무게 70.2 kg',14,LCD)+tx(279,138,'(예시 숫자)',11,'#fff'))},a:{tap:'발판에서 내려오기'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return heightRoom()},a:{done:1}}],
  sum:['신발을 벗어요','발판에 올라서요','등과 뒤꿈치를 기둥에 붙이고 앞을 봐요','막대가 머리로 내려오는 동안 가만히']},
 bp:{name:'혈압 측정',where:'3층 혈압 측정',steps:[
  {t:'의자에 앉기',say:'"의자에 앉아 등을 기대세요."',scene:function(){return bpRoom(hot('',208,188,146,76,'의자'))},a:{hot:'빨간 테두리 의자를 눌러 앉아요.'}},
  {t:'다리 자세',say:'"다리는 꼬지 말고 바닥에 편하게 두세요."',scene:function(){return legs()},
   a:{choice:[['두 발을 바닥에 편하게 둔다',true],['다리를 꼬고 앉는다',false,'다리를 꼬면 혈압이 높게 나올 수 있어요.']]}},
  {t:'팔 넣기',say:'"팔을 구멍 안쪽 끝까지 넣어 주세요. 손바닥은 위로."',scene:function(){return bpRoom(hot('',122,108,74,88,'커프 구멍'))},a:{hot:'빨간 테두리 구멍을 눌러 팔을 깊숙이 넣어요.'}},
  {t:'시작 버튼',say:'"시작 버튼을 누르세요."',scene:function(){return bpRoom(bpArm()+hot('',221,121,32,32,'시작 버튼'))},a:{hot:'동그란 시작 버튼을 눌러요.'}},
  {t:'재는 중',say:'팔이 꽉 조여요. 말하지 말고 가만히 있어요.',scene:function(){return '<g class="xfSqz">'+bpRoom(bpArm(),'· · ·','· · ·')+'</g>'},a:{wait:3200,label:'움직이지 않고 기다리는 중…'}},
  {t:'결과',say:'"다 됐습니다. 팔 빼세요."',scene:function(){return bpRoom(bpArm()+pt('M226 88L246 72H262z',DARK)+rr(228,14,122,62,6,DARK)+tx(289,39,'120 / 80',18,LCD)+tx(289,62,'(예시 숫자)',11,'#fff'),'120','80')},a:{tap:'팔 빼기'},
   tip:'긴장해서 높게 나오면 잠시 쉬었다가 다시 잴 수 있어요.'},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return bpRoom()},a:{done:1}}],
  sum:['의자에 등을 기대고 앉아요','다리는 꼬지 않아요','팔을 커프 안쪽 끝까지, 손바닥은 위로','재는 동안 말하지 않고 가만히']},
 eye:{name:'시력·검안',where:'3층 시력·검안',steps:[
  {t:'안경·렌즈 말하기',say:'"안경이나 렌즈를 쓰고 있나요?"',scene:function(){return eyeRoom()},
   a:{choice:[['쓰고 있으면 쓴다고 말한다',true],['렌즈를 꼈지만 말하지 않는다',false,'렌즈를 낀 채로 재면 눈 상태가 다르게 나올 수 있어요. 먼저 말해요.']]}},
  {t:'검안기 앞에 앉기',say:'"턱받침에 턱을 올리고 이마를 붙여 주세요."',scene:function(){return eyeRoom('<rect x="90" y="24" width="180" height="46" rx="10" fill="none" stroke="'+HOT+'" stroke-width="2.4" stroke-dasharray="4 4"/>'+chip(180,16,'이마는 여기에',88)+hot('',103,206,154,48,'턱받침'))},a:{hot:'빨간 테두리 턱받침을 눌러 턱을 올려요.'}},
  {t:'기계가 다가와요',say:'"기계가 움직여서 눈을 맞출게요. 가만히 계세요."',scene:function(){return eyeMove(-1)},a:{wait:2200,label:'기계가 오른쪽 눈으로 이동하는 중…',motor:1}},
  {t:'안쪽 그림 보기',say:'"안에 보이는 그림을 보세요. 눈을 크게 뜨고 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'오른쪽 눈으로 그림을 보는 중…'},tip:'그림이 흐렸다가 또렷해져요. 기계가 눈 상태를 재는 거예요.'},
  {t:'반대쪽 눈으로',say:'"반대쪽 눈도 볼게요. 얼굴은 그대로 두세요."',scene:function(){return eyeMove(1)},a:{wait:2600,label:'기계가 왼쪽 눈으로 이동하는 중…',motor:1},tip:'내가 움직이는 게 아니라 기계가 옆으로 옮겨 가요.'},
  {t:'반대쪽 그림 보기',say:'"똑같이 그림을 보세요. 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'왼쪽 눈으로 그림을 보는 중…'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return eyeRoom()},a:{done:1}}],
  sum:['안경이나 렌즈를 쓰면 먼저 말해요','턱을 올리고 이마를 붙여요','안쪽 그림을 보며 깜빡이지 않아요','기계가 움직여도 얼굴은 그대로 둬요']},
 psych:{name:'인성검사',where:'2층 인성검사장 내 자리',steps:[
  {t:'내 자리에 앉기',say:'"자리에 앉아서 화면을 켜고 기다려 주세요."',scene:function(){return pc(line2(92,'병역판정 인성검사',16)+line2(114,'화면을 눌러 시작하세요',11.5),hot('',46,16,268,162,'컴퓨터 화면'))},a:{hot:'빨간 테두리 화면을 눌러 켜요.'}},
  {t:'검사 안내 듣기',say:'"단상에서 안내할게요. 화면과 같이 봐 주세요."',scene:function(){return pc(line2(62,'검사 안내',14.5)+['정답은 없어요. 솔직하게 골라요','문항이 많아 시간이 꽤 걸려요','모르는 것은 손을 들고 물어봐요'].map(function(q,k){return c(74,86+k*26,8,'#2f6fd6',0)+tx(74,90+k*26,k+1,10.5,'#fff')+tx(88,90.5+k*26,q,11.5,'#1b2146','start')}).join(''))},a:{tap:'안내를 듣고 시작하기'}},
  {t:'문항에 답하기',say:'화면의 문장을 읽고 내 생각과 가까운 쪽을 골라요.',scene:function(){return pc(rr(66,50,58,16,8,'#e3e9f6',0)+tx(95,61.5,'예시 1',10,'#2a4d9c')+line2(90,'나는 여러 사람과 함께',14)+line2(110,'있는 것이 편하다.',14)+rr(80,130,92,26,13,'#2f6fd6',0)+tx(126,147.5,'그렇다',12,'#fff')+rr(188,130,92,26,13,'#6d748c',0)+tx(234,147.5,'아니다',12,'#fff'))},a:{choice:[['그렇다',true],['아니다',true]]},tip:'연습용으로 만든 문장이에요. 실제 문항이 아니고, 어느 쪽을 골라도 괜찮아요.'},
  {t:'다음 문항',say:'이렇게 한 문항씩 이어서 답해요.',scene:function(){return pc(rr(66,50,58,16,8,'#e3e9f6',0)+tx(95,61.5,'예시 2',10,'#2a4d9c')+line2(100,'나는 아침에 일찍 일어난다.',14)+rr(80,130,92,26,13,'#2f6fd6',0)+tx(126,147.5,'그렇다',12,'#fff')+rr(188,130,92,26,13,'#6d748c',0)+tx(234,147.5,'아니다',12,'#fff'))},a:{choice:[['그렇다',true],['아니다',true]]}},
  {t:'번호가 불렸어요',say:'"1번부터 20번까지, 탈의실로 이동하세요."',scene:function(){return pc(r(50,40,260,132,'rgba(27,33,70,.55)',0)+rr(76,62,208,84,8,'#fff',HOT)+tx(180,88,'1 ~ 20번',19,HOT)+tx(180,112,'탈의실로 이동하세요',13,'#1b2146')+tx(180,132,'하던 곳은 그대로 남아 있어요',10,'#46507c'))},
   a:{choice:[['하던 것을 멈추고 이동한다',true],['끝까지 다 하고 나중에 간다',false,'조별로 함께 움직여요. 부르면 바로 이동하고, 돌아와서 이어서 하면 돼요.']]}},
  {t:'끝',say:'다른 검사를 다녀온 뒤 같은 자리에서 이어서 해요.',scene:function(){return pc(line2(100,'이어서 하기',16)+line2(120,'다녀온 뒤 이 자리에서 계속해요',11))},a:{done:1}}],
  sum:['자리에 앉아 안내를 들어요','정답은 없으니 솔직하게 골라요','번호가 불리면 멈추고 바로 이동해요','돌아와서 하던 곳부터 이어서 해요']},
 bank:{name:'은행 서류 쓰기',where:'2층 은행 창구',steps:[
  {t:'서류 쓰기',say:'"이름과 고른 은행을 적어 주세요."',scene:function(){return form(0,hot('',134,60,140,62,'이름 칸'))},a:{hot:'빨간 테두리 칸을 눌러 적어요. 예시만 들어가요.'}},
  {t:'확인할 곳 표시하기',say:'"읽어 보시고 동의하는 칸에 표시해 주세요."',scene:function(){return form(1,hot('',70,118,206,84,'확인 표시 칸'))},a:{hot:'빨간 테두리 안을 눌러 표시해요.'},tip:'실제 서류는 은행마다 달라요. 모르는 말은 직원에게 물어봐요.'},
  {t:'서명하기',say:'"마지막으로 서명해 주세요."',scene:function(){return form(2,hot('',142,204,140,34,'서명 칸'))},a:{hot:'빨간 테두리 칸을 눌러 서명해요.'}},
  {t:'검사 호출이 왔어요',say:'"검사 받으러 이동할게요. 모여 주세요!"',scene:function(){return form(3,'<g class="xfPulse">'+chip(306,24,'검사 호출!',86)+'</g>')},
   a:{choice:[['검사부터 다녀온다',true],['은행 일을 끝내고 간다',false,'검사가 항상 먼저예요. 은행은 3층 검사가 끝난 뒤 이어서 할 수 있어요.']]}},
  {t:'끝',say:'"서류 받았습니다. 접수됐어요."',scene:function(){return form(3)},a:{done:1}}],
  sum:['인성검사를 마친 뒤 내 자리에서 서류를 써요','고른 은행 창구에 내요','검사 호출이 오면 검사가 먼저예요','다 못 했으면 3층 검사가 끝난 뒤 이어서 해요']},
 result:{name:'결과서 보기',where:'3층 결과배부 창구',steps:[
  {t:'결과서 살펴보기',say:'"결과서 나왔습니다. 내용을 확인해 주세요."',scene:function(){return sheet()},a:{tap:'내용 확인하기'},tip:'이해를 돕는 예시 그림이에요. 숫자와 이름은 모두 지어낸 것이에요.'},
  {t:'등급과 처분 보기',say:'오늘 결정된 신체등급과 병역처분을 여기서 볼 수 있어요.',scene:function(){return sheet()+hot('',78,166,204,70,'신체등급과 병역처분')},a:{hot:'빨간 테두리 칸을 눌러 확인해요.'}},
  {t:'끝',say:'결과서는 잃어버리지 않게 잘 챙겨요.',scene:function(){return sheet()},a:{done:1}}],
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
'#xfStage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#0e1020;overflow:hidden}',
'#xfStage image{image-rendering:auto}','#xfStage svg{width:100%;height:100%;max-width:560px;display:block;shape-rendering:crispEdges}',
'#xfStage svg text{shape-rendering:auto;font-weight:700}',
'.xfRingW{fill:none;stroke:#fff;stroke-width:6;opacity:.9}','.xfRing{fill:rgba(232,38,28,.12);stroke:#e8261c;stroke-width:3.6;stroke-dasharray:9 4;animation:xfRing 1s linear infinite}',
'.xfPulse{animation:xfPulse .8s ease-in-out infinite alternate}','@keyframes xfPulse{from{opacity:1}to{opacity:.45}}',
'.xfMvL{animation:xfMvL 2s cubic-bezier(.45,0,.4,1) forwards}','@keyframes xfMvL{0%{transform:translateX(0)}12%{transform:translate(1px,0)}100%{transform:translateX(-11px)}}',
'.xfMvR{animation:xfMvR 2.3s cubic-bezier(.45,0,.4,1) forwards}','@keyframes xfMvR{0%{transform:translateX(-11px)}10%{transform:translateX(-12px)}100%{transform:translateX(11px)}}',
'.xfWind{opacity:0}','#xfStage.in .xfWind{animation:xfWind .75s ease-in infinite}','@keyframes xfWind{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}',
'.xfMan{transform-origin:180px 240px}','#xfStage.stop svg{animation:xfStop .5s ease-out}','@keyframes xfStop{0%{transform:scale(1.03)}100%{transform:scale(1)}}',
'.xfPen{animation:xfPen .5s ease-in-out infinite alternate}','@keyframes xfPen{to{transform:translate(5px,3px)}}',
'.xfFall{animation:xfFall .8s ease-in forwards;transform-origin:196px 246px}','@keyframes xfFall{0%{transform:none}30%{transform:rotate(-6deg)}100%{transform:translate(-62px,4px) rotate(82deg)}}',
'.xfBarOn{transform:translateY(39px)}',
'#xfBr{display:block;width:100%;touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none;border-radius:6px}','#xfBr:focus-visible{outline:3px solid #8fe3ff}',
'#xfWarn{position:absolute;inset:0;z-index:5;background:rgba(10,12,28,.72);display:flex;align-items:center;justify-content:center;padding:20px}',
'#xfWarn>div{width:100%;max-width:330px;background:#fff;color:#1b2146;border:4px solid #e8261c;border-radius:12px;padding:16px 16px 14px;text-align:center;animation:xfShake .4s}',
'#xfWarn svg{width:84px;height:74px;display:block;margin:0 auto 6px}','#xfWarn b{display:block;font-size:21px;color:#c81e14;font-weight:400;margin-bottom:6px}','#xfWarn p{font-size:16px;line-height:1.6;margin-bottom:12px}',
'#xfWarn button{width:100%;min-height:48px;background:#e8261c;color:#fff;border:0;border-radius:6px;font-size:17px}',
'@keyframes xfShake{0%,100%{transform:none}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}',
'#xfClock{display:flex;align-items:center;gap:10px;font-size:26px;color:#ffd23f}','#xfClock .bar{flex:1}',
'.xfHot{cursor:pointer}','.xfHot:hover .xfRing{stroke-width:5}',
'@keyframes xfRing{to{stroke-dashoffset:-26}}',
'.xfBar{animation:xfBar 2.6s cubic-bezier(.4,0,.3,1) forwards}','@keyframes xfBar{to{transform:translateY(39px)}}',
'.xfLvl{animation:xfLvl 2.4s linear forwards}','@keyframes xfLvl{to{y:154px;height:37px}}',
'.xfSqz{animation:xfSqz .8s ease-in-out infinite alternate;transform-origin:159px 152px}','@keyframes xfSqz{to{transform:scale(1.012)}}',
'.xfLens{animation:xfLens 2.2s ease-out forwards}','@keyframes xfLens{from{filter:blur(6px)}to{filter:blur(0)}}',
'#xfFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}',
'#xfBot{padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:#1b2146;border-top:3px solid #f4f1e8;display:flex;flex-direction:column;gap:8px}',
'#xfSay{font-size:16.5px;line-height:1.45;background:#f4f1e8;color:#1b2146;border-radius:6px;padding:8px 10px}',
'#xfSay b{display:inline-block;font-size:12.1px;background:#2d3878;color:#fff;border-radius:3px;padding:1px 6px;margin-right:6px;vertical-align:2px}',
'#xfTip{font-size:14.3px;color:#ffe9a8;min-height:1.2em}',
'#xfAct{display:flex;flex-direction:column;gap:6px}',
'#xfAct button.main{min-height:48px;padding:8px;font-size:16.5px;background:#ffd23f;color:#1b2146;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}',
'#xfAct button.main .pg{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(61,154,92,.45)}',
'#xfAct button.main span{position:relative}',
'#xfAct button.opt{min-height:44px;padding:8px;font-size:15.4px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px;text-align:left}',
'#xfAct .bar{height:12px;background:#2d3878;border:2px solid #f4f1e8;border-radius:6px;overflow:hidden}',
'#xfAct .bar i{display:block;height:100%;width:0;background:#ffd23f}',
'#xfAct ul{margin:0;padding-left:20px;font-size:15.4px;line-height:1.6}',
'#xfRow{display:flex;justify-content:space-between;gap:8px}',
'@media (prefers-reduced-motion: reduce){.xfRing,.xfBar,.xfLvl,.xfSqz,.xfLens,.xfMvL,.xfMvR,.xfFall{animation-duration:.01s}.xfPulse,.xfPen,#xfStage.stop svg,#xfWarn>div{animation:none}}'].join('\n');
document.head.appendChild(css);

/* ---------- 움직임 ---------- */
var el=null,opt=null,K=null,i=0,timers=[],token=0,pushed=false,openedAt=0;
function q(s){return el.querySelector(s)}
function later(f,ms){var t=token;timers.push(setTimeout(function(){if(t===token&&el)f()},ms))}
function clearT(){if(brT){cancelAnimationFrame(brT);brT=null}token++;timers.forEach(clearTimeout);timers=[]}
function snd(k){try{if(k==='tap'&&opt.tap)opt.tap();else if(k==='ok'&&opt.ok)opt.ok();else if(k==='warn'&&opt.beep){opt.beep(330,.14);later(function(){opt.beep(220,.3)},150)}else if(k==='stop'&&opt.beep){opt.beep(980,.1);later(function(){opt.beep(980,.22)},140)}else if(k==='motor'&&opt.beep)opt.beep(120+Math.random()*20,.09);else if(k==='fall'&&opt.beep)[420,340,260,180,110].forEach(function(f,j){later(function(){opt.beep(f,.12)},j*110)});else if(k==='shot'&&opt.beep){opt.beep(1400,.05);opt.beep(700,.08)}}catch(e){}}
function tip(t){q('#xfTip').textContent=t||''}
function esc(t){return String(t).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
function paint(){clearT();var st=K.steps[i],a=st.a,n=K.steps.length-1;
  q('#xfN').textContent=a.done?'연습 끝':(i+1)+' / '+n;q('#xfT').textContent=K.name+' · '+st.t;
  q('#xfStage').innerHTML='<svg viewBox="0 0 360 270" role="img" aria-label="'+esc(st.t)+' 장면" preserveAspectRatio="xMidYMid meet">'+st.scene()+'</svg>';
  q('#xfSay').innerHTML=(st.say.charAt(0)==='"'?'<b>직원</b>':'<b>안내</b>')+esc(st.say.replace(/^"|"$/g,''));
  tip(st.tip||'');q('#xfBack').disabled=i===0;
  var act=q('#xfAct'),h='';
  if(a.tap)h='<button type="button" class="main" data-a="next"><span>'+esc(a.tap)+' ▶</span></button>';
  else if(a.hot){tip(st.tip||a.hot);h='<button type="button" class="opt" data-a="next">그림 대신 이 단추를 눌러도 돼요 ▶</button>'}
  else if(a.hold)h='<button type="button" class="main" data-a="hold"><i class="pg"></i><span>'+esc(a.label)+'</span></button>';
  else if(a.breath)h='<svg id="xfBr" viewBox="0 0 340 92" role="button" tabindex="0" aria-label="꾹 누르고 있기: 들이마시고 멈추기"></svg><div style="font-size:14px;text-align:center">촬영이 끝날 때까지 막대를 꾹 누르고 있어요</div>';
  else if(a.rest)h='<div id="xfClock"><span>5:00</span><div class="bar"><i></i></div></div><div id="xfRest" style="display:flex;flex-direction:column;gap:6px;min-height:112px;justify-content:center"></div>';
  else if(a.choice)h=a.choice.map(function(o,k){return '<button type="button" class="opt" data-a="ch" data-k="'+k+'">'+esc(o[0])+'</button>'}).join('');
  else if(a.wait){h='<div class="bar"><i></i></div><div style="font-size:14px;text-align:center">'+esc(a.label)+'</div>';
    later(function(){var b=q('#xfAct .bar i');if(b){b.style.transition='width '+(CALM?.05:a.wait/1000)+'s linear';b.style.width='100%'}},30);
    later(function(){snd('ok');go(1)},CALM?400:a.wait)}
  else if(a.done){h='<div style="font-size:15.5px">'+esc(K.where)+'에서는 이렇게 하면 돼요.</div><ul>'+K.sum.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>'+
    '<div id="xfRow2" style="display:flex;gap:8px"><button type="button" data-a="again" style="min-height:44px;padding:6px 12px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px">다시 해 보기</button>'+
    '<button type="button" class="main" data-a="finish" style="flex:1"><span>연습 마치기 ✓</span></button></div><div style="font-size:13px;opacity:.75">연구용 연습 화면이에요. 실제 기기와 순서는 그날 안내에 따라 조금 다를 수 있어요.</div>';snd('ok')}
  act.innerHTML=h;q('#xfStage').className='';if(a.breath)brPaint(0);if(a.rest)restStart();if(a.motor)for(var m=0;m<(CALM?0:9);m++)later(function(){snd('motor')},150+m*220);
  var f=act.querySelector('button')||q('.xfHot');if(f&&!a.wait)f.focus({preventScroll:true})}
function go(d){i=Math.max(0,Math.min(K.steps.length-1,i+d));paint()}
function back(){if(closeWarn())return true;if(!el||i===0)return false;var j=i-1;while(j>0&&K.steps[j].a.wait)j--;i=j;snd('tap');paint();return true}
function choose(k){var o=K.steps[i].a.choice[k];if(o[1]){snd('ok');go(1)}else warnPop(o[2])}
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
function closeWarn(){var w=el&&q('#xfWarn');if(!w)return false;w.remove();if(w._cb){w._cb();return true}var f=q('#xfAct button')||q('#xfBr')||q('.xfHot');if(f)f.focus({preventScroll:true});return true}

/* 숨 막대(사다리꼴): 오르는 구간 = 들이마시기, 평평한 구간 = 멈추기 */
var brT=null,BR={x0:10,x1:140,x2:330,y0:70,y1:22,b:80};
function brPaint(p){var a=K.steps[i].a.breath,k=a[0]/(a[0]+a[1]),x=p<=k?BR.x0+(BR.x1-BR.x0)*(p/k):BR.x1+(BR.x2-BR.x1)*((p-k)/(1-k)),
  shape='M'+BR.x0+' '+BR.b+'V'+BR.y0+'L'+BR.x1+' '+BR.y1+'H'+BR.x2+'V'+BR.b+'z',y=x<BR.x1?BR.y0+(BR.y1-BR.y0)*(x-BR.x0)/(BR.x1-BR.x0):BR.y1;
  q('#xfBr').innerHTML='<rect width="340" height="92" fill="#0e1020"/><path d="M'+BR.x0+' '+BR.b+'V'+BR.y0+'L'+BR.x1+' '+BR.y1+'V'+BR.b+'z" fill="#26476f"/><path d="M'+BR.x1+' '+BR.y1+'H'+BR.x2+'V'+BR.b+'H'+BR.x1+'z" fill="#6b2430"/>'+
    '<clipPath id="xfBc"><rect x="0" y="0" width="'+x+'" height="92"/></clipPath><g clip-path="url(#xfBc)"><path d="M'+BR.x0+' '+BR.b+'V'+BR.y0+'L'+BR.x1+' '+BR.y1+'V'+BR.b+'z" fill="#4aa8f0"/><path d="M'+BR.x1+' '+BR.y1+'H'+BR.x2+'V'+BR.b+'H'+BR.x1+'z" fill="#e8261c"/></g>'+
    '<path d="'+shape+'" fill="none" stroke="#f4f1e8" stroke-width="2.6" stroke-linejoin="round"/><path d="M'+BR.x1+' '+BR.y1+'V'+BR.b+'" stroke="#f4f1e8" stroke-width="2" stroke-dasharray="4 3"/>'+
    '<g font-family="inherit" font-weight="700" text-anchor="middle" fill="#fff" stroke="#0e1020" stroke-width="3" paint-order="stroke"><text x="88" y="70" font-size="13.5">들이마시기 ↗</text><text x="235" y="58" font-size="17">멈추기 (그대로!)</text></g>'+
    (p>0?'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#fff" stroke="#1b2146" stroke-width="2.5"/>':'')}
function brStart(){if(brT||q('#xfWarn'))return;var a=K.steps[i].a.breath,T=(a[0]+a[1]),t0=performance.now(),k=a[0]/T,ph=0,tick=0,st=q('#xfStage'),man=q('.xfMan'),lab=q('#xfBrT');
  st.className='in';lab.innerHTML=chip(180,34,'숨을 크게 들이마셔요…',152);tip('들이마시는 중… 손을 떼지 마세요.');
  (function step(){if(!el||!q('#xfBr')){brT=null;return}var p=Math.min(1,(performance.now()-t0)/T);brPaint(p);var e=Math.min(1,p/k),big=1-Math.pow(1-e,2);
    if(man&&!CALM)man.style.transform='scale('+(1+.075*big)+','+(1+.03*big)+')';
    if(ph===0&&performance.now()-t0>tick*190){try{opt.beep(260+e*260,.16)}catch(x){}tick++}
    if(p>=k&&ph===0){ph=1;tick=0;st.className='stop';lab.innerHTML='<g class="xfPulse">'+rr(118,4,124,34,17,HOT,'#fff')+tx(180,28,'멈춰요!',21,'#fff')+'</g>';tip('숨을 멈춘 채 그대로! 움직이지 마세요.');snd('stop')}
    if(p>=1){brT=null;snd('shot');var fl=q('#xfFlash');fl.style.opacity='.9';later(function(){fl.style.opacity='0'},180);lab.innerHTML=chip(180,34,'찰칵! 이제 숨 쉬어요',140);if(man){man.style.transition='transform .6s';man.style.transform='none'}later(function(){snd('ok');go(1)},CALM?200:1100);return}
    brT=requestAnimationFrame(step)})()}
function brEnd(){if(!brT)return;cancelAnimationFrame(brT);brT=null;var st=q('#xfStage'),man=q('.xfMan');st.className='';if(man)man.style.transform='none';q('#xfBrT').innerHTML=chip(180,34,'아래를 꾹 누르면 시작해요',164);brPaint(0);
  warnPop('숨을 내쉬거나 움직이면 사진이 흔들려서 다시 찍어야 해요. 끝날 때까지 멈추고 있어요.')}

/* 채혈 뒤 5분 쉬기: 5분(300초)을 줄여서 보여 주고, 중간에 일어나고 싶은 마음이 세 번 듦 */
var THINK=[[235,'별로 안 어지러운데… 그냥 올라갈까?',['5분 될 때까지 앉아 있기','괜찮으니까 일어나기']],[140,'친구가 먼저 올라간대. 같이 갈까?',['먼저 가라고 하고 더 쉬기','얼른 따라 올라가기']],[50,'어? 갑자기 좀 어지러워…',['앉은 채로 손 들고 직원 부르기','물 마시러 일어나기']]];
function restStart(){var left=300,n=0,lastT=performance.now(),pause=false,clk=q('#xfClock span'),bar=q('#xfClock .bar i'),box=q('#xfRest'),t0=token;
  function idle(){box.innerHTML='<div style="font-size:15.5px;text-align:center;line-height:1.6">솜을 꾹 누르고 가만히 쉬는 중…<br><span style="font-size:14px;color:#c9d3ff">연습에서는 시간이 빨리 가요</span></div>'}
  function bubble(s){q('#xfThink').innerHTML=s?'<g>'+c(222,64,3.4,'#fff')+c(232,54,5,'#fff')+rr(20,6,320,34,14,'#fff')+tx(180,28,s,13.5,'#1b2146')+'</g>':''}
  function ask(q3){pause=true;snd('ok');bubble(q3[1]);var o=n%2?[0,1]:[1,0];box.innerHTML=o.map(function(k){return '<button type="button" class="opt" data-r="'+k+'">'+esc(q3[2][k])+'</button>'}).join('');
    [].forEach.call(box.children,function(b){b.onclick=function(e){e.stopPropagation();if(b.dataset.r==='0'){snd('ok');n++;bubble('');idle();pause=false;lastT=performance.now()}else fall()}});box.children[0].focus({preventScroll:true})}
  function fall(){box.innerHTML='';snd('fall');q('#xfStage svg').innerHTML=restScene(true);later(function(){warnPop('채혈 직후에 일어나면 갑자기 핑 돌면서 쓰러질 수 있어요. 넘어지면 크게 다쳐요. 5분은 꼭 앉아서 쉬어요!',function(){paint()},'다시 앉아서 5분 쉬기')},CALM?200:1100)}
  idle();(function tickR(){if(!el||t0!==token)return;var now=performance.now();if(!pause){left=Math.max(0,left-(now-lastT)/1000*22);var s=Math.ceil(left);clk.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);bar.style.width=(100-left/3)+'%';
      if(n<THINK.length&&left<=THINK[n][0])ask(THINK[n]);else if(left<=0){snd('ok');go(1);return}}
    lastT=now;requestAnimationFrame(tickR)})()}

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
    var k=b.dataset.a;if(k==='next'){snd('tap');go(1)}else if(k==='ch')choose(+b.dataset.k);else if(k==='again'){snd('tap');i=0;paint()}else if(k==='finish')close(true)});
  el.addEventListener('pointerdown',function(e){var br=e.target.closest('#xfBr');if(br){e.preventDefault();try{br.setPointerCapture(e.pointerId)}catch(x){}br.focus({preventScroll:true});brStart();return}var b=e.target.closest('button[data-a="hold"]');if(b){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}holdStart(b)}});
  ['pointerup','pointercancel'].forEach(function(ev){el.addEventListener(ev,function(e){brEnd();var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b)holdEnd(b)})});
  el.addEventListener('contextmenu',function(e){if(e.target.closest('button[data-a="hold"],#xfBr'))e.preventDefault()});
  el.addEventListener('keydown',function(e){e.stopPropagation();
    var hb=e.target.closest&&e.target.closest('.xfHot');if(hb&&(e.key==='Enter'||e.key===' ')){e.preventDefault();snd('ok');go(1);return}
    var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)holdStart(b);return}
    if(e.target.id==='xfBr'&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)brStart();return}
    if(e.key==='Escape'){if(!closeWarn())close(false);return}
    if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll(q('#xfWarn')?'#xfWarn button':'button,.xfHot,#xfBr'),function(x){return !x.disabled}),j=f.indexOf(document.activeElement);e.preventDefault();
      if(f.length)f[(j+(e.shiftKey?-1:1)+f.length)%f.length].focus({preventScroll:true})}});
  el.addEventListener('keyup',function(e){if(e.target.id==='xfBr'&&(e.key===' '||e.key==='Enter')){brEnd();return}var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b&&(e.key===' '||e.key==='Enter'))holdEnd(b)});
  addEventListener('popstate',onPop);try{history.pushState({examfp:1},'');pushed=true}catch(x){pushed=false}
  paint();void el.offsetWidth;el.classList.add('on')}
function onPop(){if(!el)return;if(performance.now()-openedAt<600){try{history.pushState({examfp:1},'');pushed=true}catch(x){}return} // 닫자마자 다시 열 때, 앞서 닫으며 보낸 '뒤로'가 늦게 도착하는 경우
  pushed=false;if(back()){try{history.pushState({examfp:1},'');pushed=true}catch(x){}}else close(false)}
function close(done){if(!el)return;clearT();if(brT){cancelAnimationFrame(brT);brT=null}if(holdT){cancelAnimationFrame(holdT);holdT=null}
  var e=el,o=opt;removeEventListener('popstate',onPop);el=null;if(pushed){pushed=false;try{history.back()}catch(x){}}
  e.inert=true;e.classList.remove('on');setTimeout(function(){e.remove()},CALM?0:300);
  if(o.onClose)o.onClose({done:!!done,kind:o.kind})}
window.EXAMFP={open:open,close:close,kinds:Object.keys(KINDS),get isOpen(){return !!el}};
})();
