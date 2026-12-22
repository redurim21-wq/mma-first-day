/* 검사 5가지 1인칭 연습 (2026-12-21) — 흉부 X-ray, 채혈, 신장·체중, 혈압, 시력·검안.
   guide_iso.html 의 해당 지점 카드에서 '1인칭으로 미리 해 보기'를 누르면 열림. 접수 키오스크 연습(kiosk.js)과 같은 방식.
   배경은 assets/iso/fp/*.webp (game_assets/tools/fp_bg.py 로 만듦), 손·발·숫자·노란 테두리는 이 파일 안의 SVG(사진·상표 없음). 숫자·이름은 전부 예시이고 아무것도 받거나 저장하지 않음.
   사용: EXAMFP.open({kind:'xray'|'blood'|'height'|'bp'|'eye', parent, tap:fn, ok:fn, beep:fn(freq,sec), onClose:function(r){ r.done }}) */
(function(){
'use strict';
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 그림 도구 (배경 1152x864 → 좌표 360x270, 1칸 = 3.2점) ---------- */
var O='#4a3a33',SK='#f1c9a5',SKD='#dba982',DARK='#2c3040',WHITE='#f7f7f3',MINT='#a9cdbd',CAMO='#7d8059',CAMOD='#5f6445',NAVY='#3a4a66',BLUE='#3d6fb6',RED='#c8453c',LCD='#9ff0b8';
var BASE='assets/iso/fp/',BGS={xray:['xray'],blood:['blood'],height:['height','height_on'],bp:['bp'],eye:['eye','eye_lens']};
function bg(n,ex){return '<image href="'+BASE+n+'.webp?v=20261223b" x="0" y="0" width="360" height="270" preserveAspectRatio="none"'+(ex||'')+'/>'}
function r(x,y,w,h,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function rr(x,y,w,h,rx,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function c(x,y,rad,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="1.5"')+'/>'}
function pt(d,f,o,w){return '<path d="'+d+'" fill="'+(f||'none')+'"'+(o===0?'':' stroke="'+(o||O)+'" stroke-width="'+(w||1.5)+'" stroke-linejoin="round" stroke-linecap="round"')+'/>'}
function tx(x,y,s,size,f,anchor){return '<text x="'+x+'" y="'+y+'" font-size="'+(size||12)+'" fill="'+(f||O)+'" text-anchor="'+(anchor||'middle')+'" font-family="inherit">'+s+'</text>'}
function hot(inner,x,y,w,h,label){return '<g class="xfHot" data-a="hot" role="button" tabindex="0" aria-label="'+label+'">'+inner+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent"/><rect class="xfRing" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8"/></g>'}
// 1인칭 팔: (x0,y0) 어깨 쪽 → (x1,y1) 손목. 굵기 w0→w1, 앞부분 sl 만큼 반소매. hand: 'palm'|'fist'|''
function arm(x0,y0,x1,y1,w0,w1,sl,hand,hs){var L=Math.hypot(x1-x0,y1-y0),an=Math.atan2(y1-y0,x1-x0)*180/Math.PI+90,a=w0/2,b=w1/2,k=hs||w1/22;
  var s='<g transform="translate('+x1+' '+y1+') rotate('+an.toFixed(1)+')">';
  if(hand==='palm')s+='<g transform="scale('+k+')">'+pt('M10 -8l9 -9q4 -3 6 1t-2 7l-12 14z',SK)+[[-10,-37],[-4,-41],[2,-40],[8,-35]].map(function(f){return rr(f[0]-3,f[1],6.4,22,3,SK)}).join('')+
     pt('M-12 4V-18q0 -4 4 -4H8q4 0 4 4V4',SK)+pt('M-6 -12q6 5 14 1',null,SKD,1.4)+'</g>';
  if(hand==='fist')s+='<g transform="scale('+k+')">'+rr(-14,-22,28,26,9,SK)+pt('M-7 -21v9M0 -21v10M7 -21v9',null,SKD,1.8)+pt('M-14 -8q12 -5 20 1q3 5 -3 6l-15 -1',SK)+'</g>';
  s+=pt('M'+(-a)+' '+L+'L'+(-b)+' 0L'+b+' 0L'+a+' '+L+'z',SK,0)+pt('M'+(b*.35)+' 0L'+b+' 0L'+a+' '+L+'L'+(a*.35)+' '+L+'z',SKD,0)+pt('M'+(-a)+' '+L+'L'+(-b)+' 0M'+b+' 0L'+a+' '+L);
  if(sl){var y=L*(1-sl);s+=pt('M'+(-a-4)+' '+(L+4)+'L'+(-a-1)+' '+y+'L'+(a+1)+' '+y+'L'+(a+4)+' '+(L+4)+'z',CAMO)+pt('M'+(-a*.6)+' '+(y+7)+'h8l5 5h-9zM'+(a*.1)+' '+(y+16)+'h9l-4 5h-8z',CAMOD,0)}
  return s+'</g>'}
function foot(x,y,shoe){return '<g transform="translate('+x+' '+y+')">'+(shoe?rr(-12,0,24,46,11,'#6f7a8c')+pt('M-6 16h12M-6 22h12M-6 28h12',null,WHITE,1.8):rr(-11,2,22,44,10,WHITE)+pt('M-8 10q8 5 16 0',null,'#cfcfc6',1.6))+'</g>'}

/* ---------- 장면 (배경마다 자리: 360x270 기준) ---------- */
// 흉부 X-ray: 판 142~218 x 93~164, 발 모양 156~204 x 237~262
function xrayRoom(extra){return bg('xray')+(extra||'')}
function elbow(side){return '<g'+(side<0?'':' transform="translate(360 0) scale(-1 1)"')+'>'+pt('M-6 176L34 190Q74 212 58 238Q44 256 -6 276z',SK)+pt('M58 238Q44 256 -6 276V262Q36 250 58 238z',SKD,0)+pt('M-6 170L28 184L20 276L-6 280z',CAMO)+pt('M0 200h12l6 8h-14zM2 236h12l-5 8h-9z',CAMOD,0)+'</g>'}
function xrayClose(extra){return '<g transform="translate(-288 -199.6) scale(2.6)">'+bg('xray')+'</g>'+elbow(-1)+elbow(1)+(extra||'')}
// 채혈대: 팔 받침 105~255 x 185~219
function bloodRoom(extra){return bg('blood')+(extra||'')}
var BX=186,BY=207; // 솜·바늘이 닿는 팔 안쪽
function bloodArm(hand,band,extra){return bg('blood')+arm(166,330,193,176,52,25,0,hand,1.05)+(band?pt('M156 244l44 8',null,O,10)+pt('M156 244l44 8',null,'#5aa9a6',7):'')+(extra||'')}
function pressArm(){return arm(380,322,212,217,50,26,.12,'',1)+'<g transform="translate(212 217) rotate(-58)">'+rr(-13,-24,26,28,9,SK)+rr(-9,-36,8,20,4,SK)+rr(0,-37,8,20,4,SK)+'</g>'}
// 신장·체중계: 화면 162~198 x 73~92, 발판 108~252 x 204~270. height_on = 기둥을 등지고 앞을 보는 장면
function heightRoom(extra){return bg('height')+(extra||'')}
function heightOn(extra){return bg('height_on')+foot(152,216)+foot(208,216)+(extra||'')}
// 혈압계: 구멍 중심 (159,152) 26x34, 화면은 기울어진 네모, 시작 단추 (237,137), 의자 오른쪽 아래
function bpText(a,b){return '<g transform="matrix(1 -.12 .55 .84 188 98)">'+tx(23,8,a,9.5,LCD)+tx(25,20,b,9.5,LCD)+'</g>'}
function bpRoom(extra,a,b){return bg('bp')+bpText(a||'- -',b||'- -')+(extra||'')}
function bpArm(){return '<clipPath id="xfCuff"><path d="M133 152a26 33 0 0 1 52 0v-6H360V270H0V152z"/></clipPath><g clip-path="url(#xfCuff)">'+arm(236,322,156,146,56,34,.1,'')+'</g>'+pt('M133.5 152A26 33 0 0 1 182 136Q166 146 158 164Q150 178 141 174Q133.5 164 133.5 152z','#26272d',0)}
// 앉아서 내려다본 바닥(다리 자세)
function legs(){var s=r(0,0,360,270,'#f0d5ab',0);for(var y=0;y<270;y+=38)s+=pt('M0 '+y+'H360M'+((y*53)%300+30)+' '+y+'v38',null,'#d9b688',1.2);
  function leg(x){return foot(x,58)+pt('M'+(x-15)+' 170L'+(x-10)+' 92H'+(x+10)+'L'+(x+15)+' 170z',SK)+pt('M'+(x+4)+' 92H'+(x+10)+'L'+(x+15)+' 170H'+(x+5)+'z',SKD,0)}
  return s+leg(142)+leg(218)+pt('M84 276L112 158Q142 146 172 158L176 276z',NAVY)+pt('M184 276L188 158Q218 146 248 158L276 276z',NAVY)}
// 검안기: 턱받침 107~253 x 214~250, 이마받침 92~268 x 25~68
function eyeRoom(extra){return bg('eye')+(extra||'')}
function lens(){return bg('eye_lens')+'<clipPath id="xfLc"><circle cx="180" cy="135" r="107"/></clipPath><g clip-path="url(#xfLc)">'+bg('eye_lens',' class="xfLens"')+'</g>'}

/* ---------- 순서 ----------
   단계: t 제목, say 직원 말(또는 안내), scene 그림, a 할 일:
     {tap:'단추 글'} / {hot:'노란 테두리 설명'} / {hold:ms, label} / {choice:[[글, 맞음?, 틀렸을 때 설명]...]} / {wait:ms, label} */
var KINDS={
 xray:{name:'흉부 X-ray 촬영',where:'2층 흉부 X-ray실',steps:[
  {t:'신원 확인',say:'"이름과 생년월일을 말씀해 주세요."',scene:function(){return xrayRoom()},a:{tap:'이름과 생년월일 말하기'},tip:'예시로 연습해요. 실제 이름은 적지 않아요.'},
  {t:'금속 물건 빼기',say:'"목걸이나 몸에 있는 금속은 빼 주세요. 파우치는 바구니에 두세요."',scene:function(){return xrayRoom(pt('M262 214h64l-7 34h-50z','#8db6d8')+pt('M262 214h64',null,O,4)+pt('M266 224h55M268 234h51',null,'#6b98bd',1.4)+arm(62,322,104,226,46,28,.15,'fist',1.1)+pt('M92 206q14 40 28 2',null,O,4)+pt('M92 206q14 40 28 2',null,'#e0bd55',2.2)+arm(250,330,232,236,46,28,.15,'fist',1.1)+rr(214,182,38,30,5,'#3f5a7a')+pt('M214 192h38',null,'#8ea6c4',1.6))},
   a:{choice:[['파우치와 목걸이를 바구니에 둔다',true],['그대로 들고 찍는다',false,'금속이나 휴대전화가 사진에 찍혀 다시 찍어야 할 수 있어요.']]}},
  {t:'촬영판 앞에 서기',say:'"판 앞의 발 모양에 맞춰 서 주세요."',scene:function(){return xrayRoom(hot('',146,228,68,38,'발 모양 위치'))},a:{hot:'바닥의 발 모양을 눌러 그 자리에 서요.'}},
  {t:'가슴을 판에 붙이기',say:'"가슴을 판에 붙이고 턱을 위에 올려 주세요. 손등은 허리에 대고 어깨를 앞으로 모아요."',scene:function(){return xrayClose(pt('M130 42h100',null,'#ffd23f',4)+rr(146,14,68,20,4,DARK)+tx(180,28,'턱은 여기 위에',10,'#ffd23f')+pt('M66 160l16 0m-6 -6l6 6l-6 6M294 160l-16 0m6 -6l-6 6l6 6',null,'#ffd23f',4))},a:{tap:'가슴 붙이고 턱 올리고 어깨 모으기'}},
  {t:'숨 참기',say:'"숨 크게 들이마시고, 참으세요!"',scene:function(){return xrayClose()},a:{hold:2200,label:'숨 참는 동안 꾹 누르고 있기'},tip:'촬영 소리가 날 때까지 2~3초쯤 움직이지 않고 참아요.'},
  {t:'끝',say:'"숨 쉬세요. 끝났습니다."',scene:function(){return xrayRoom()},a:{done:1}}],
  sum:['이름과 생년월일을 말해요','금속·파우치는 바구니에','발 모양에 맞춰 서요','가슴은 판에, 턱은 위에, 어깨는 앞으로','"숨 참으세요" 하면 움직이지 않고 참아요']},
 blood:{name:'채혈',where:'1층 채혈대',steps:[
  {t:'채혈대에 앉기',say:'"안내받은 번호의 채혈대에 앉아 주세요."',scene:function(){return bloodRoom(hot(pt('M126 262a54 13 0 0 1 108 0v20h-108z','#5f8f8a')+pt('M134 260a46 9 0 0 1 92 0',null,'#8fbdb4',2.5),116,238,128,31,'채혈대 의자'))},a:{hot:'노란 테두리 의자를 눌러 앉아요.'}},
  {t:'팔 펴기',say:'"소매를 걷고 팔을 받침 위에 쭉 펴 주세요."',scene:function(){return bloodArm('palm',0)},a:{tap:'소매 걷고 팔 펴기'},tip:'어느 팔로 할지 물어보면 편한 쪽을 말하면 돼요.'},
  {t:'주먹 쥐기',say:'"팔에 고무줄을 묶을게요. 주먹을 꽉 쥐세요."',scene:function(){return bloodArm('fist',1)},a:{hold:1600,label:'주먹 꽉 쥐고 꾹 누르고 있기'}},
  {t:'따끔해요',say:'"소독할게요. 조금 따끔합니다. 움직이지 마세요."',scene:function(){return bloodArm('fist',1,pt('M'+BX+' '+BY+'Q222 222 233 194',null,O,3.6)+pt('M'+BX+' '+BY+'Q222 222 233 194',null,'#e9a29b',1.8)+rr(BX-7,BY-4,14,8,2,WHITE)+rr(225,140,16,54,6,WHITE)+'<rect class="xfLvl" x="227.5" y="191" width="11" height="0" rx="4" fill="'+RED+'"/>'+rr(223,134,20,11,3,'#8a5fb0'))},a:{wait:2600,label:'움직이지 않고 기다리는 중…'},tip:'바늘이 무서우면 고개를 돌리고 있어도 괜찮아요. 어지러우면 바로 말해요.'},
  {t:'주먹 펴기',say:'"주먹 펴세요. 고무줄 풀게요."',scene:function(){return bloodArm('palm',0)},a:{tap:'주먹 펴기'}},
  {t:'솜으로 누르기',say:'"솜을 대 드릴게요. 직접 눌러 주세요."',scene:function(){return bloodArm('palm',0,c(BX,BY,8,WHITE))},
   a:{choice:[['문지르지 않고 꾹 누른다',true],['살살 문지른다',false,'문지르면 멍이 들 수 있어요. 꾹 누르기만 해요.']]}},
  {t:'꾹 누르고 있기',say:'"5분 동안 누르고 계세요."',scene:function(){return bloodArm('palm',0,c(BX,BY,8,WHITE)+pressArm())},a:{hold:2400,label:'솜 위를 꾹 누르고 있기'},tip:'연습이라 몇 초만 해요. 실제로는 5분 동안 눌러요.'},
  {t:'끝',say:'"끝났습니다. 어지러우면 옆 의자에서 쉬었다 가세요."',scene:function(){return bloodRoom()},a:{done:1}}],
  sum:['안내받은 채혈대에 앉아요','소매 걷고 팔을 쭉 펴요','고무줄을 묶으면 주먹을 꽉','따끔할 때 움직이지 않아요','솜은 문지르지 말고 5분 동안 꾹 눌러요','어지러우면 쉬었다 가요']},
 height:{name:'신장·체중 측정',where:'3층 신장·체중',steps:[
  {t:'신발 벗기',say:'"신발은 벗고 올라가 주세요."',scene:function(){return heightRoom(foot(44,216,1)+foot(76,216,1))},
   a:{choice:[['신발을 벗고 올라간다',true],['신발을 신은 채 올라간다',false,'신발 굽만큼 키가 크게, 무게도 더 나오게 재져요.']]}},
  {t:'발판에 올라서기',say:'"발판 위로 올라가세요."',scene:function(){return heightRoom(foot(44,216,1)+foot(76,216,1)+hot('',106,202,148,64,'발판'))},a:{hot:'노란 테두리 발판을 눌러 올라서요.'}},
  {t:'바른 자세',say:'"뒤꿈치를 기둥에 붙이고, 허리 펴고, 앞을 보세요."',scene:function(){return heightOn(pt('M136 264h88',null,'#ffd23f',3))},a:{tap:'뒤로 돌아 뒤꿈치 붙이고 앞 보기'}},
  {t:'재는 중',say:'"머리 위 막대가 내려와요. 움직이지 마세요."',scene:function(){return heightOn('<g class="xfBar">'+rr(96,-34,168,20,5,'#d5dcdc')+rr(96,-20,168,7,3,MINT)+'</g>')},a:{wait:2600,label:'가만히 서 있는 중…'}},
  {t:'결과',say:'"다 됐습니다. 내려오세요."',scene:function(){return heightRoom(tx(180,86,'175.3',11,LCD)+pt('M204 78L222 70V88z',DARK)+rr(220,36,128,82,6,DARK)+tx(284,64,'키 175.3 cm',14,LCD)+tx(284,86,'몸무게 70.2 kg',14,LCD)+tx(284,107,'(예시 숫자)',11,'#fff'))},a:{tap:'발판에서 내려오기'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return heightRoom()},a:{done:1}}],
  sum:['신발을 벗어요','발판에 올라서요','뒤꿈치 붙이고, 허리 펴고, 앞을 봐요','막대가 내려오는 동안 가만히']},
 bp:{name:'혈압 측정',where:'3층 혈압 측정',steps:[
  {t:'의자에 앉기',say:'"의자에 앉아 등을 기대세요."',scene:function(){return bpRoom(hot('',208,188,146,76,'의자'))},a:{hot:'노란 테두리 의자를 눌러 앉아요.'}},
  {t:'다리 자세',say:'"다리는 꼬지 말고 바닥에 편하게 두세요."',scene:function(){return legs()},
   a:{choice:[['두 발을 바닥에 편하게 둔다',true],['다리를 꼬고 앉는다',false,'다리를 꼬면 혈압이 높게 나올 수 있어요.']]}},
  {t:'팔 넣기',say:'"팔을 구멍 안쪽 끝까지 넣어 주세요. 손바닥은 위로."',scene:function(){return bpRoom(hot('',122,108,74,88,'커프 구멍'))},a:{hot:'노란 테두리 구멍을 눌러 팔을 깊숙이 넣어요.'}},
  {t:'시작 버튼',say:'"시작 버튼을 누르세요."',scene:function(){return bpRoom(bpArm()+hot('',221,121,32,32,'시작 버튼'))},a:{hot:'동그란 시작 버튼을 눌러요.'}},
  {t:'재는 중',say:'팔이 꽉 조여요. 말하지 말고 가만히 있어요.',scene:function(){return '<g class="xfSqz">'+bpRoom(bpArm(),'· · ·','· · ·')+'</g>'},a:{wait:3200,label:'움직이지 않고 기다리는 중…'}},
  {t:'결과',say:'"다 됐습니다. 팔 빼세요."',scene:function(){return bpRoom(bpArm()+pt('M226 88L246 72H262z',DARK)+rr(228,14,122,62,6,DARK)+tx(289,39,'120 / 80',18,LCD)+tx(289,62,'(예시 숫자)',11,'#fff'),'120','80')},a:{tap:'팔 빼기'},
   tip:'긴장해서 높게 나오면 잠시 쉬었다가 다시 잴 수 있어요.'},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return bpRoom()},a:{done:1}}],
  sum:['의자에 등을 기대고 앉아요','다리는 꼬지 않아요','팔을 커프 안쪽 끝까지, 손바닥은 위로','재는 동안 말하지 않고 가만히']},
 eye:{name:'시력·검안',where:'3층 시력·검안',steps:[
  {t:'안경·렌즈 말하기',say:'"안경이나 렌즈를 쓰고 있나요?"',scene:function(){return eyeRoom()},
   a:{choice:[['쓰고 있으면 쓴다고 말한다',true],['렌즈를 꼈지만 말하지 않는다',false,'렌즈를 낀 채로 재면 눈 상태가 다르게 나올 수 있어요. 먼저 말해요.']]}},
  {t:'검안기 앞에 앉기',say:'"턱받침에 턱을 올리고 이마를 붙여 주세요."',scene:function(){return eyeRoom(hot('',103,206,154,48,'턱받침'))},a:{hot:'노란 테두리 턱받침을 눌러 턱을 올려요.'}},
  {t:'안쪽 그림 보기',say:'"안에 보이는 그림을 보세요. 눈을 크게 뜨고 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'그림을 보는 중…'},tip:'그림이 흐렸다가 또렷해져요. 기계가 눈 상태를 재는 거예요.'},
  {t:'반대쪽 눈',say:'"반대쪽 눈도 똑같이 볼게요."',scene:function(){return eyeRoom()},a:{tap:'반대쪽도 같은 방법으로'}},
  {t:'반대쪽 그림 보기',say:'"똑같이 그림을 보세요. 깜빡이지 마세요."',scene:function(){return lens()},a:{wait:2400,label:'그림을 보는 중…'}},
  {t:'끝',say:'결과는 기록되어 다음 검사로 넘어가요.',scene:function(){return eyeRoom()},a:{done:1}}],
  sum:['안경이나 렌즈를 쓰면 먼저 말해요','턱을 올리고 이마를 붙여요','안쪽 그림을 보며 깜빡이지 않아요','반대쪽 눈도 똑같이 해요']}};

/* ---------- 모양 ---------- */
var css=document.createElement('style');
css.textContent=[
'#xf{position:absolute;inset:0;z-index:66;display:flex;flex-direction:column;background:#14172a;color:#fff;opacity:0;transition:opacity .3s;touch-action:manipulation;word-break:keep-all}',
'#xf.on{opacity:1}','#xf button{font:inherit;cursor:pointer}',
'#xf button:focus-visible,#xf .xfHot:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}',
'#xfTop{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#1b2146;border-bottom:3px solid #f4f1e8}',
'#xfTop .n{font-size:12px;background:#ffd23f;color:#1b2146;border-radius:3px;padding:2px 7px;white-space:nowrap}',
'#xfTop .t{flex:1;font-size:15px}',
'#xfTop button,#xfBot button.sub{min-height:40px;padding:6px 12px;font-size:13px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:5px}',
'#xfStage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#0e1020;overflow:hidden}',
'#xfStage image{image-rendering:auto}','#xfStage svg{width:100%;height:100%;max-width:560px;display:block;shape-rendering:crispEdges}',
'#xfStage svg text{shape-rendering:auto;font-weight:700}',
'.xfRing{fill:none;stroke:#ffd23f;stroke-width:3;stroke-dasharray:8 5;animation:xfRing 1s linear infinite}',
'.xfHot{cursor:pointer}','.xfHot:hover .xfRing{stroke-width:5}',
'@keyframes xfRing{to{stroke-dashoffset:-26}}',
'.xfBar{animation:xfBar 2.4s ease-out forwards}','@keyframes xfBar{to{transform:translateY(70px)}}',
'.xfLvl{animation:xfLvl 2.4s linear forwards}','@keyframes xfLvl{to{y:154px;height:37px}}',
'.xfSqz{animation:xfSqz .8s ease-in-out infinite alternate;transform-origin:159px 152px}','@keyframes xfSqz{to{transform:scale(1.012)}}',
'.xfLens{animation:xfLens 2.2s ease-out forwards}','@keyframes xfLens{from{filter:blur(6px)}to{filter:blur(0)}}',
'#xfFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}',
'#xfBot{padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:#1b2146;border-top:3px solid #f4f1e8;display:flex;flex-direction:column;gap:8px}',
'#xfSay{font-size:15px;line-height:1.45;background:#f4f1e8;color:#1b2146;border-radius:6px;padding:8px 10px}',
'#xfSay b{display:inline-block;font-size:11px;background:#2d3878;color:#fff;border-radius:3px;padding:1px 6px;margin-right:6px;vertical-align:2px}',
'#xfTip{font-size:13px;color:#ffe9a8;min-height:1.2em}',
'#xfAct{display:flex;flex-direction:column;gap:6px}',
'#xfAct button.main{min-height:48px;padding:8px;font-size:15px;background:#ffd23f;color:#1b2146;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}',
'#xfAct button.main .pg{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(61,154,92,.45)}',
'#xfAct button.main span{position:relative}',
'#xfAct button.opt{min-height:44px;padding:8px;font-size:14px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px;text-align:left}',
'#xfAct .bar{height:12px;background:#2d3878;border:2px solid #f4f1e8;border-radius:6px;overflow:hidden}',
'#xfAct .bar i{display:block;height:100%;width:0;background:#ffd23f}',
'#xfAct ul{margin:0;padding-left:20px;font-size:14px;line-height:1.6}',
'#xfRow{display:flex;justify-content:space-between;gap:8px}',
'@media (prefers-reduced-motion: reduce){.xfRing,.xfBar,.xfLvl,.xfSqz,.xfLens{animation-duration:.01s}}'].join('\n');
document.head.appendChild(css);

/* ---------- 움직임 ---------- */
var el=null,opt=null,K=null,i=0,timers=[],token=0,pushed=false,openedAt=0;
function q(s){return el.querySelector(s)}
function later(f,ms){var t=token;timers.push(setTimeout(function(){if(t===token&&el)f()},ms))}
function clearT(){token++;timers.forEach(clearTimeout);timers=[]}
function snd(k){try{if(k==='tap'&&opt.tap)opt.tap();else if(k==='ok'&&opt.ok)opt.ok();else if(k==='no'&&opt.beep)opt.beep(220,.12);else if(k==='shot'&&opt.beep){opt.beep(1400,.05);opt.beep(700,.08)}}catch(e){}}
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
  else if(a.choice)h=a.choice.map(function(o,k){return '<button type="button" class="opt" data-a="ch" data-k="'+k+'">'+esc(o[0])+'</button>'}).join('');
  else if(a.wait){h='<div class="bar"><i></i></div><div style="font-size:13px;text-align:center">'+esc(a.label)+'</div>';
    later(function(){var b=q('#xfAct .bar i');if(b){b.style.transition='width '+(CALM?.05:a.wait/1000)+'s linear';b.style.width='100%'}},30);
    later(function(){snd('ok');go(1)},CALM?400:a.wait)}
  else if(a.done){h='<div style="font-size:14px">'+esc(K.where)+'에서는 이렇게 하면 돼요.</div><ul>'+K.sum.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>'+
    '<div id="xfRow2" style="display:flex;gap:8px"><button type="button" data-a="again" style="min-height:44px;padding:6px 12px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:6px">다시 해 보기</button>'+
    '<button type="button" class="main" data-a="finish" style="flex:1"><span>연습 마치기 ✓</span></button></div><div style="font-size:12px;opacity:.75">연구용 연습 화면이에요. 실제 기기와 순서는 그날 안내에 따라 조금 다를 수 있어요.</div>';snd('ok')}
  act.innerHTML=h;
  var f=act.querySelector('button')||q('.xfHot');if(f&&!a.wait)f.focus({preventScroll:true})}
function go(d){i=Math.max(0,Math.min(K.steps.length-1,i+d));paint()}
function back(){if(!el||i===0)return false;var j=i-1;while(j>0&&K.steps[j].a.wait)j--;i=j;snd('tap');paint();return true}
function choose(k){var o=K.steps[i].a.choice[k];if(o[1]){snd('ok');go(1)}else{snd('no');tip('✗ '+o[2])}}
// 꾹 누르고 있기: 손을 떼면 처음부터
var holdT=null;
function holdStart(b){var a=K.steps[i].a;if(holdT)return;var pgb=b.querySelector('.pg'),t0=performance.now();snd('tap');
  (function step(){var p=Math.min(1,(performance.now()-t0)/(CALM?300:a.hold));pgb.style.width=(p*100)+'%';
    if(p>=1){holdT=null;if(K===KINDS.xray){snd('shot');var fl=q('#xfFlash');fl.style.opacity='.9';later(function(){fl.style.opacity='0'},180)}else snd('ok');later(function(){go(1)},CALM?50:350);return}
    holdT=requestAnimationFrame(step)})()}
function holdEnd(b){if(!holdT)return;cancelAnimationFrame(holdT);holdT=null;var pgb=b.querySelector('.pg');if(pgb)pgb.style.width='0';snd('no');tip('끝날 때까지 손을 떼지 말고 누르고 있어요.')}

function open(o){if(el)return;opt=o||{};K=KINDS[opt.kind];if(!K)return;BGS[opt.kind].forEach(function(n){new Image().src=BASE+n+'.webp?v=20261223b'});i=0;openedAt=performance.now();
  el=document.createElement('div');el.id='xf';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',K.name+' 1인칭 연습');
  el.innerHTML='<div id="xfTop"><span class="n" id="xfN"></span><span class="t" id="xfT"></span><button type="button" id="xfClose">닫기 ✕</button></div>'+
    '<div id="xfStage"></div><div id="xfFlash"></div>'+
    '<div id="xfBot"><div id="xfSay" aria-live="polite"></div><div id="xfTip" aria-live="polite"></div><div id="xfAct"></div>'+
    '<div id="xfRow"><button type="button" class="sub" id="xfBack">◀ 뒤로</button></div></div>';
  (opt.parent||document.body).appendChild(el);
  el.addEventListener('click',function(e){var hb=e.target.closest('.xfHot');if(hb){snd('ok');go(1);return}
    var b=e.target.closest('button');if(!b)return;
    if(b.id==='xfClose'){snd('tap');close(false);return}
    if(b.id==='xfBack'){back();return}
    var k=b.dataset.a;if(k==='next'){snd('tap');go(1)}else if(k==='ch')choose(+b.dataset.k);else if(k==='again'){snd('tap');i=0;paint()}else if(k==='finish')close(true)});
  el.addEventListener('pointerdown',function(e){var b=e.target.closest('button[data-a="hold"]');if(b){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}holdStart(b)}});
  ['pointerup','pointercancel'].forEach(function(ev){el.addEventListener(ev,function(e){var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b)holdEnd(b)})});
  el.addEventListener('contextmenu',function(e){if(e.target.closest('button[data-a="hold"]'))e.preventDefault()});
  el.addEventListener('keydown',function(e){e.stopPropagation();
    var hb=e.target.closest&&e.target.closest('.xfHot');if(hb&&(e.key==='Enter'||e.key===' ')){e.preventDefault();snd('ok');go(1);return}
    var b=e.target.closest&&e.target.closest('button[data-a="hold"]');if(b&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)holdStart(b);return}
    if(e.key==='Escape'){close(false);return}
    if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll('button,.xfHot'),function(x){return !x.disabled}),j=f.indexOf(document.activeElement);e.preventDefault();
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
