/* 접수 키오스크 1인칭 연습 (2026-12-15) — guide_iso.html 의 '접수 키오스크' 지점에서만 씀.
   순서 근거: 접수키오스크/ 사진 11장 + 사용자 답변. 실제 이름·번호·사진은 받지도 저장하지도 않음(전부 예시).
   사용: KIOSK.open({parent, tap:fn, ok:fn, shutter:fn, onClose:function(r){ r.done, r.bank }}) */
(function(){
'use strict';

/* ---------- 문구·자료 ---------- */
// 은행 순서와 이름은 실제 키오스크 화면 그대로. 영상은 각 은행 공식 유튜브 채널의 것 (2026-12-15 채널 확인)
var BANKS=[
  {id:'a',name:'신한',video:'https://www.youtube.com/watch?v=2JgmO0f5KBk'},
  {id:'b',name:'IBK기업',video:'https://www.youtube.com/watch?v=o7CdFnSXEwE'},
  {id:'c',name:'하나',video:'https://www.youtube.com/watch?v=E5cMYryARng'}];
var PHONE='01000000000'; // 예시 번호. 어떤 숫자를 눌러도 이 번호가 한 자리씩 채워짐
var FACE='assets/iso/hero/hero_casual_fr_idle.png';
var STEPS=['접수 시작','신분증 넣기','정보 확인','검사대상자 확인','동의와 은행 선택','휴대전화 번호','사진 촬영','등록 완료'];
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 모양 ---------- */
var css=document.createElement('style');
css.textContent=[
'#kz{position:absolute;inset:0;z-index:65;display:flex;flex-direction:column;background:#14172a;color:#fff;opacity:0;transition:opacity .3s;touch-action:manipulation;word-break:keep-all}',
'#kz.on{opacity:1}',
'#kz button,#kz a{font:inherit;cursor:pointer}',
'#kz button:focus-visible,#kz a:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}',
'#kzTop{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#1b2146;border-bottom:3px solid #f4f1e8;z-index:3}',
'#kzTop .n{font-size:13.2px;background:#ffd23f;color:#1b2146;border-radius:3px;padding:2px 7px;white-space:nowrap}',
'#kzTop .t{flex:1;font-size:16.5px}',
'#kzTop button,#kzBot button{min-height:40px;padding:6px 12px;font-size:14.3px;background:#2d3878;color:#fff;border:2px solid #f4f1e8;border-radius:5px}',
'#kzStage{flex:1;position:relative;overflow:hidden;min-height:0;background:linear-gradient(#d9d2c0 0 68%,#a98f6c 68% 69%,#c9b48f 69%)}',
'#kzM{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;transition:transform .65s cubic-bezier(.45,.05,.3,1)}',
'#kzHead{position:relative;height:110px;background:#181a22;border:4px solid #e9ebf2;border-bottom:0;border-radius:22px 22px 0 0}',
'#kzHead .cam{position:absolute;left:50%;top:34px;width:112px;height:42px;margin-left:-56px;background:#2b2e3a;border:3px solid #444a5c;border-radius:20px}',
'#kzHead .cam::before{content:"";position:absolute;left:50%;top:5px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:radial-gradient(circle at 38% 35%,#8fb1ff 0 3px,#27345f 4px 8px,#0a0c1c 9px)}',
'#kzHead .cam::after{content:"";position:absolute;right:12px;top:14px;width:8px;height:8px;border-radius:50%;background:#555b70}',
'#kz.shoot #kzHead .cam::after{background:#7fe0a0;box-shadow:0 0 8px 3px #7fe0a0}',
'#kzScrBox{background:#181a22;border:solid #e9ebf2;border-width:0 4px;padding:0 8px}',
'#kzScr{position:relative;height:100%;background:#f3f6fc;color:#1b2146;overflow:hidden;display:flex;flex-direction:column}',
'#kzScr .hd{flex:none;background:#2a4d9c;color:#fff;text-align:center;padding:9px 6px;font-size:16.5px;border-bottom:3px solid #ffd23f}',
'#kzScr .hd small{font-size:12.1px;background:#ffd23f;color:#1b2146;border-radius:3px;padding:1px 5px;margin-left:6px;vertical-align:1px}',
'#kzScr .bd{flex:1;min-height:0;overflow:auto;padding:14px 12px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;touch-action:pan-y}',
'#kzScr .bd>*{flex-shrink:0}#kzScr .bd>.sp{flex:1}',
'#kzScr h2{font-size:23.1px;line-height:1.45;font-weight:400}',
'#kzScr p{font-size:15.4px;line-height:1.6;color:#46507c}',
'#kzScr .ft{flex:none;display:flex;gap:8px;padding:10px 10px 14px}',
'.kb{flex:1;min-height:52px;padding:8px 6px;font-size:17.6px!important;color:#fff;background:#2f6fd6;border:0;border-radius:26px;box-shadow:0 4px 0 #1c4690;line-height:1.3}',
'.kb.g{background:#6d748c;box-shadow:0 4px 0 #474d61}.kb.sm{font-size:15.4px!important}',
'.kb.off{background:#b9c0d2;box-shadow:0 4px 0 #97a0b8;color:#3d4666}',
'.kb:active,.kp:active,.kb.dn,.kp.dn{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.4)!important;filter:brightness(.9)}',
'.hot{position:relative;animation:kzHot 1.5s ease-in-out infinite}',
'[inert] .hot{animation:none;outline:none}',
'@keyframes kzHot{0%,100%{outline:3px solid rgba(255,190,20,.95);outline-offset:2px}50%{outline:3px solid rgba(255,190,20,.35);outline-offset:6px}}',
'.kbig{width:78%;min-height:120px;border:0;border-radius:12px;background:#2a7aa6;color:#fff;font-size:28.6px!important;box-shadow:0 6px 0 #1b5475}',
'.kbig:active,.kbig.dn{transform:translateY(5px);box-shadow:0 1px 0 #1b5475}',
'.kz3{display:flex;gap:6px;width:100%}.kz3>span{flex:1;font-size:14.3px;padding:8px 2px;border:2px solid #d4dae9;border-radius:6px;background:#fff;line-height:1.5}',
'.kz3 b{display:block;font-size:17.6px;font-weight:400;color:#c23b3b}.kz3 .y b{color:#1f7a4b}',
'.kzId{width:100%;max-width:310px;display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border:2px solid #8fa6da;border-radius:10px;padding:12px}',
'.kzFace{position:relative;flex:none;width:84px;height:100px;background:#cfe0f7;border:2px solid #8fa6da;overflow:hidden}',
'.kzFace img{position:absolute;image-rendering:pixelated;width:211px;left:-65px;top:-23px}',
'.kzId dl{font-size:15.4px;line-height:1.5}.kzId dt{color:#5c678f;font-size:13.2px}.kzId dd{margin-bottom:5px}',
'.kzRow{width:100%;display:flex;gap:6px;align-items:center;text-align:left;font-size:16.5px;line-height:1.4}.kzRow>span{flex:1}.kzRow em{font-style:normal;color:#2a62bd}',
'.kp{min-height:46px;padding:5px 9px;font-size:15.4px!important;line-height:1.25;background:#6d748c;color:#fff;border:0;border-radius:7px;box-shadow:0 3px 0 #474d61}',
'.kp.on{background:#2f6fd6;box-shadow:0 3px 0 #1c4690}.kp.w{background:#fff;color:#1b2146;border:2px solid #aab6d6;box-shadow:none}',
'.kzHr{width:100%;border-top:2px dotted #b7c1db}',
'.kzNote{width:100%;text-align:left;font-size:14.3px!important}',
'.kzBk{display:flex;gap:8px;width:100%}.kzBk .kp{flex:1;min-height:62px;font-size:16.5px!important;padding:4px 2px}',
'.kzBk .kp.on{background:#2f6fd6;color:#fff;border-color:#1c4690}',
'.kzNum{width:100%;max-width:270px;min-height:50px;border:2px solid #8fa6da;border-radius:8px;background:#fff;color:#2a62bd;font-size:24.2px;display:flex;align-items:center;justify-content:center}',
'.kzPad{display:grid;grid-template-columns:repeat(3,66px);gap:8px}.kzPad .kp{font-size:20.9px!important;background:#e2e7f3;color:#1b2146;box-shadow:0 3px 0 #aab4cd;min-height:46px}',
'.kzView{position:relative;width:190px;height:190px;background:#26304f;border:3px solid #2f6fd6;border-radius:6px;overflow:hidden}',
'.kzView img{position:absolute;image-rendering:pixelated;width:307px;left:-60px;top:-22px}',
'.kzView::after{content:"";position:absolute;inset:23px 26px;border:3px dashed #fff;border-radius:50%}',
'.kzOk{width:70px;height:70px;border-radius:50%;background:#2a7aa6;color:#fff;font-size:41.8px;display:flex;align-items:center;justify-content:center}',
'.kzGo{width:100%;background:#dfe9fb;border-radius:8px;padding:20px 10px;font-size:19.8px;line-height:1.7}',
'#kzLoad{position:absolute;inset:0;background:rgba(243,246,252,.88);color:#1b2146;display:flex;align-items:center;justify-content:center;font-size:18.7px;z-index:3}',
'.kzPop{position:absolute;inset:0;background:rgba(20,23,42,.6);display:flex;align-items:center;justify-content:center;padding:14px;z-index:4}',
'.kzPop>div{width:100%;max-width:310px;max-height:100%;overflow:auto;background:#fff;color:#1b2146;border-radius:10px;padding:18px 14px;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center}',
'.kzPop>div>*{flex-shrink:0}.kzPop .r{display:flex;gap:8px;width:100%}',
'#kzReady{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:210px;background:rgba(27,33,70,.9);color:#fff;border-radius:10px;padding:14px 8px;text-align:center;font-size:16.5px;line-height:1.7;z-index:4}',
'#kzReady b{display:block;font-size:30.8px;font-weight:400;color:#ffd23f}',
'#kzDeck{position:relative;height:310px;background:#e9ebf2;border-top:6px solid #181a22;border-radius:0 0 18px 18px;box-shadow:inset 0 -8px 0 #c3c8d6;padding:12px 10px;color:#1b2146}',
'#kzDeck .pt{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:8px}',
'#kzDeck .pt button{background:none;border:0;padding:0;color:#1b2146;font-size:13.2px;text-align:center}',
'#kzDeck .lb{display:block;background:#f8f9fc;border:1px solid #b5bccd;border-radius:4px;padding:4px 1px;margin-bottom:6px;font-size:11.8px;white-space:nowrap}',
'#kzDeck .sl{display:block;height:62px;background:#d3d8e4;border:2px solid #b5bccd;border-radius:6px;position:relative}',
'#kzDeck .sl i{position:absolute;left:8%;right:8%;top:24px;height:14px;background:#14172a;border-radius:3px}',
'#kzDeck .fp i{left:24%;right:24%;top:10px;height:40px;background:#2b2e3a;border:3px solid #14172a}',
'#kzDeck .lo{display:grid;grid-template-columns:1fr 1.35fr;gap:10px;margin-top:14px}',
'#kzDeck .ky{display:grid;grid-template-columns:repeat(3,28px);gap:5px;justify-content:center;border:0;background:none}',
'#kzDeck .ky i{height:23px;background:#f8f9fc;border:1px solid #9aa3b8;border-bottom-width:3px;border-radius:4px}',
'#kzDeck .rf{height:112px;background:#181a22;color:#fff;border:0;border-radius:10px;font-size:14.3px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px}',
'#kz #kzCard{position:absolute;right:20px;bottom:18px;width:142px;height:104px;background:#fff;border:2px solid #5c78b8;border-radius:9px;padding:8px;display:flex;gap:8px;align-items:center;color:#1b2146;text-align:left;font-size:14.3px;line-height:1.5;box-shadow:0 8px 14px rgba(0,0,0,.35);z-index:2}',
'#kzCard .kzFace{width:50px;height:62px}#kzCard .kzFace img{width:125px;left:-39px;top:-14px}',
'#kzDeck .slot i{left:1%;right:1%}#kzDeck .slot.eat i{box-shadow:0 0 0 3px #7fe0a0,0 0 14px 4px #7fe0a0}',
'#kzStand{height:170px;margin:0 22%;background:#c3c8d6;border-bottom:14px solid #9aa3b8}',
'#kzFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:5}',
'#kzFlash.on{animation:kzFl .5s}@keyframes kzFl{0%{opacity:.95}100%{opacity:0}}',
'#kzBot{background:#1b2146;border-top:3px solid #f4f1e8;padding:9px 10px calc(9px + env(safe-area-inset-bottom));z-index:3}',
'#kzTip{min-height:44px;font-size:15.4px;line-height:1.55;color:#ffe68a;display:flex;align-items:center}',
'#kzBot .r{display:flex;gap:8px;margin-top:7px}#kzBot .r button{flex:1}#kzBot button:disabled{opacity:.35}',
'#kzM.still,#kzM.still *{transition:none!important}',
'@media (prefers-reduced-motion: reduce){#kz,#kzM,#kzCard.in{transition:none}.hot{animation:none;outline:3px solid #ffbe14;outline-offset:2px}#kzFlash.on{animation:none}}'
].join('\n');
document.head.appendChild(css);

/* ---------- 상태 ---------- */
var el=null,opt=null,step=0,view='screen',locked=false,token=0,S=null,timers=[],pushed=false;
function q(s){return el.querySelector(s)}
function later(f,ms){var t=token;timers.push(setTimeout(function(){if(el&&t===token)f()},ms))}
function snd(k){if(opt&&opt[k])try{opt[k]()}catch(e){}}
function tip(t){q('#kzTip').textContent=t}

/* ---------- 시선 (기기 전체 / 화면 / 아래 부품 / 위 카메라) ---------- */
var HEAD=110,DECK=310,STAND=170;
function look(v,still){view=v||view;var st=q('#kzStage'),m=q('#kzM'),W=st.clientWidth,H=st.clientHeight,sh=H-8,x=0,y=0,z=1;
  q('#kzScrBox').style.height=sh+'px';
  var all=HEAD+sh+DECK+STAND;
  if(view==='far'){z=Math.min(.62,(H-24)/all);x=(W-W*z)/2;y=H-all*z-6}
  else if(view==='screen')y=-HEAD+4;
  else if(view==='deck')y=H-(HEAD+sh+DECK);
  if(still)m.classList.add('still');
  m.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  if(still){void m.offsetWidth;m.classList.remove('still')}
  q('#kzScr').inert=view==='deck'||view==='camera';q('#kzDeck').inert=view!=='deck'}

/* ---------- 화면 ---------- */
function btn(act,label,cls,hot,style){return '<button type="button" data-a="'+act+'" class="'+(cls||'kb')+(hot?' hot':'')+'"'+(style?' style="'+style+'"':'')+'>'+label+'</button>'}
function face(){return '<span class="kzFace"><img src="'+FACE+'" alt=""></span>'}
var CANCEL=btn('cancel','✕ 취소','kb g');
var VIEW=[
function(){return {tip:'‘접수’를 눌러요.',
  b:'<div class="sp"></div><h2>신체검사 등록</h2><p>신규대상자 · 재검대상자<br>아래 ‘접수’ 버튼을 눌러 주세요</p><div class="sp"></div>'+btn('next','접수','kbig',1)+'<div class="sp"></div>'}},
function(){return {tip:'신분증을 준비하고 ‘신분증 넣으러 가기’를 눌러요.',
  b:'<div class="sp"></div><h2>주민등록증 또는<br>운전면허증을 넣어 주세요</h2><div class="kz3"><span class="y"><b>○ 돼요</b>주민등록증<br>운전면허증</span><span><b>✕ 안 돼요</b>여권 · 자격증<br>학생증</span></div>'+btn('deck','▼ 신분증 넣으러 가기','kb',1,'flex:none;width:90%')+'<div class="sp"></div>',
  f:CANCEL+btn('mobile','모바일 신분증','kb sm')+btn('noid','신분증 없음','kb sm')}},
function(){return {tip:'내 정보가 맞는지 보고 눌러요.',
  b:'<div class="sp"></div><h2>정보가 맞으면<br>‘정보가 맞습니다’를<br>눌러 주세요</h2><div class="kzId">'+face()+'<dl><dt>이름</dt><dd>예*시</dd><dt>주민등록번호</dt><dd>****** - *******</dd></dl></div>'+btn('rescan','스캔 재시도','kp')+'<div class="sp"></div>',
  f:CANCEL+btn('next','○ 정보가 맞습니다','kb',1)}},
function(){return {tip:'‘확인’을 눌러요.',
  b:'<div class="sp"></div><h2>오늘 검사대상자입니다</h2><div class="kzGo">예*시<br>병역판정검사 대상자</div><p>신체검사 등록을 하려면<br>확인을 눌러 주세요</p><div class="sp"></div>',
  f:CANCEL+btn('next','○ 확인','kb',1)}},
function(){var n=!S.c1?0:!S.bank?1:!S.c2?2:!S.c3?3:4;
  var t=['생체정보 ‘동의’를 눌러요. 원하지 않으면 유인접수 창구로 가요.','은행을 하나 골라요.','‘나라사랑카드 발급 동의’를 눌러요.','이어서 ‘개인정보 제3자 제공 동의’를 눌러요.','‘확인’을 눌러요. 은행 서류는 나중에 써요.'][n];
  return {tip:t,
  b:'<div class="kzRow"><span>1) 생체정보 수집·이용 <em>(필수)</em></span>'+btn('doc','원문<br>보기','kp w')+btn('c1',(S.c1?'✓ ':'')+'동의<br>(필수)','kp'+(S.c1?' on':''),n===0)+'</div><p class="kzNote">동의하지 않는 경우 유인접수대로 이동해 주세요.</p><div class="kzHr"></div>'+
    '<div class="kzRow"><span>2) 나라사랑카드 발급 <em>(선택)</em></span>'+btn('benefit','혜택보기','kp w')+'</div><p class="kzNote">병역이행 때 신분 확인, 여비·급여 지급 등에 써요. 카드 발급은 필수가 아닙니다.</p>'+
    '<div class="kzBk" role="group" aria-label="은행 선택">'+BANKS.map(function(b){return btn('bank:'+b.id,(S.bank===b.id?'● ':'○ ')+b.name,'kp w'+(S.bank===b.id?' on':''),n===1)}).join('')+'</div>'+
    (S.bank?'<div class="kzHr"></div><div class="kzRow"><span>2-1) 나라사랑카드 발급 동의</span>'+btn('c2',(S.c2?'✓ ':'')+'동의<br>(선택)','kp'+(S.c2?' on':''),n===2)+'</div><div class="kzRow"><span>2-2) 개인정보 제3자 제공 동의 <em>(필수)</em></span>'+btn('doc','원문<br>보기','kp w')+btn('c3',(S.c3?'✓ ':'')+'동의<br>(필수)','kp'+(S.c3?' on':''),n===3)+'</div>':''),
  f:CANCEL+btn('agree','○ 확인','kb'+(n<4?' off':''),n===4)}},
function(){var full=S.num===PHONE.length,d=PHONE.slice(0,S.num).replace(/^(\d{3})(\d{0,4})(\d{0,4})$/,function(_,a,b,c){return [a,b,c].filter(Boolean).join(' ')});
  var k='';['1','2','3','4','5','6','7','8','9','','0',''].forEach(function(x){k+=x?btn('num',x,'kp'):'<span></span>'});
  return {tip:full?'번호를 다 넣었어요. ‘확인’을 눌러요.':'‘예시 번호 넣기’를 눌러요. 실제 번호는 받지 않아요.',
  b:'<h2>핸드폰 번호를<br>입력해 주세요</h2><div class="kzNum">'+(d||'&nbsp;')+'</div>'+btn('fill','예시 번호 넣기','kp',!full)+'<div class="kzPad">'+k+'</div>',
  f:CANCEL+btn('del','← 지우기','kb sm')+btn('phone','○ 확인','kb'+(full?'':' off'),full)}},
function(){return {tip:'안경과 모자를 벗고 ‘촬영’을 눌러요. 연습이라 카메라는 켜지지 않아요.',
  b:'<h2>사진 촬영을 시작하겠습니다<br>준비가 되면 촬영을 눌러 주세요</h2><div class="kzView"><img src="'+FACE+'" alt="예시 인물"></div><div class="kz3"><span><b>✕</b>안경</span><span><b>✕</b>앞머리</span><span><b>✕</b>모자</span></div>',
  f:CANCEL+btn('shoot','○ 촬영','kb',1)}},
function(){return {tip:'접수가 끝났어요. ‘메인화면’을 눌러요.',
  b:'<div class="sp"></div><div class="kzOk">✓</div><h2>등록이 완료되었습니다</h2><div class="kzGo">인성검사장 내 자리로<br>가세요</div><p>고른 은행: '+(bankName()||'-')+'<br>은행 서류는 인성검사를 마친 뒤 써요.</p><div class="sp"></div>',
  f:btn('print','프린팅하기','kb off')+btn('finish','메인화면','kb',1)}}
];
function bankName(){var b=BANKS.filter(function(x){return x.id===S.bank})[0];return b?b.name:''}
function paint(keep){var bd=q('#kzScr .bd'),top=keep&&bd?bd.scrollTop:0,v=VIEW[step]();
  q('#kzScr').innerHTML='<div class="hd">병역판정검사 접수<small>연습용</small></div><div class="bd">'+v.b+'</div>'+(v.f?'<div class="ft">'+v.f+'</div>':'');
  q('#kzTop .n').textContent=(step+1)+' / '+STEPS.length;q('#kzTop .t').textContent=STEPS[step];
  q('#kzBack').disabled=step===0;tip(v.tip);
  bd=q('#kzScr .bd');bd.scrollTop=top;
  var h=q('#kzScr .hot');if(!h)return;
  if(keep&&bd.contains(h)){var a=h.getBoundingClientRect(),b=bd.getBoundingClientRect();if(a.bottom>b.bottom-8)bd.scrollTop+=a.bottom-b.bottom+16;else if(a.top<b.top+8)bd.scrollTop-=b.top-a.top+16}
  if(document.activeElement===document.body||!el.contains(document.activeElement))h.focus({preventScroll:true})}
/* 은행 영상을 열 때 하던 단계를 기억해 둠. 영상을 보는 동안 휴대전화가 이 화면을 닫거나 같은 창에서 영상이 열려도, 돌아오면 이어서 함 (2026-12-25) */
var KEEP='kzAt';
function keep(){try{localStorage.setItem(KEEP,JSON.stringify({t:Date.now(),step:step,S:S,page:location.pathname.split('/').pop()}))}catch(e){}}
function drop(){try{localStorage.removeItem(KEEP)}catch(e){}}
function saved(){try{var k=JSON.parse(localStorage.getItem(KEEP)||'null');return k&&Date.now()-k.t<36e5&&k.step>=0&&k.step<STEPS.length?k:null}catch(e){return null}}
function setStep(i){step=i;locked=false;
  el.classList.remove('shoot');var r=q('#kzReady');if(r)r.remove();closePop();resetCard();look('screen');paint()}
function go(i,msg){locked=true;var d=document.createElement('div');d.id='kzLoad';d.textContent=msg||'잠시만 기다려 주세요…';
  later(function(){q('#kzScr').appendChild(d)},140);later(function(){snd('ok');setStep(i)},CALM?500:800)}
function resetCard(){var c=q('#kzCard');if(c)c.remove();
  if(step===1){c=document.createElement('button');c.type='button';c.id='kzCard';c.className='hot';c.dataset.a='card';c.style.position='absolute';
    c.innerHTML=face()+'<span>신분증<br>(예시)<br>눌러서<br>밀어 넣기</span>';q('#kzDeck').appendChild(c)}}

/* ---------- 알림창 ---------- */
var popBack=null;
function pop(h,label){closePop();popBack=document.activeElement;var p=document.createElement('div');p.className='kzPop';p.setAttribute('role','dialog');p.setAttribute('aria-label',label);p.innerHTML='<div>'+h+'</div>';
  q('#kzStage').appendChild(p);q('#kzM').inert=true;var f=p.querySelector('.hot')||p.querySelector('button,a');if(f)f.focus({preventScroll:true})}
function closePop(){var p=q('.kzPop');if(!p)return false;p.remove();q('#kzM').inert=false;if(popBack&&el.contains(popBack))popBack.focus({preventScroll:true});return true}
function staff(lead){pop('<h3 style="font-size:20.9px;font-weight:400">유인접수 창구</h3><p style="font-size:16.5px;line-height:1.7">'+(lead?lead+'<br>':'')+'키오스크 옆 유인접수 창구에서<br>직원이 접수를 도와줘요.</p><p style="font-size:14.3px;line-height:1.7;color:#46507c">신분증이 없거나 모바일 신분증만 있을 때<br>생체정보 수집에 동의하지 않을 때<br>키오스크가 어려울 때</p><div class="r">'+btn('close','연습 계속하기','kb sm')+btn('skip','연습 마치기','kb g sm')+'</div>','유인접수 창구 안내')}
function benefit(){pop('<h3 style="font-size:20.9px;font-weight:400">은행별 혜택 영상</h3><p style="font-size:15.4px;line-height:1.6">은행 공식 영상이 새 창에서 열려요.<br>보고 돌아오면 이어서 할 수 있어요.</p>'+
  BANKS.map(function(b){return '<a href="'+b.video+'" target="_blank" rel="noopener noreferrer" class="kb" style="width:100%;flex:none;display:flex;align-items:center;justify-content:center;text-decoration:none">'+b.name+' 나라사랑카드 ▶</a>'}).join('')+
  '<p style="font-size:13.2px;line-height:1.6;color:#46507c">특정 은행을 추천하지 않아요. 혜택은 바뀔 수 있으니 은행에서 다시 확인하세요.</p><div class="r">'+btn('close','닫기','kb g')+'</div>','은행별 혜택 영상')}
function shoot(){locked=true;el.classList.add('shoot');look('camera');tip('위쪽 카메라를 바라봐요.');
  var r=document.createElement('div');r.id='kzReady';r.innerHTML='▲<b>준비</b>위쪽 카메라를 바라보세요';later(function(){q('#kzScr').appendChild(r)},CALM?0:500);
  later(function(){snd('shutter');var f=q('#kzFlash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')},2200);
  later(function(){el.classList.remove('shoot');r.remove();look('screen')},2600);
  later(function(){locked=false;tip('사진이 괜찮으면 ‘다음’, 다시 찍고 싶으면 ‘재촬영’을 눌러요.');
    pop('<h3 style="font-size:19.8px;font-weight:400;color:#2a62bd">촬영이 완료되었습니다</h3><div class="kzView"><img src="'+FACE+'" alt="예시 사진"></div><p style="font-size:16.5px">이 사진으로 진행하시겠습니까?</p><div class="r">'+btn('retake','↻ 재촬영','kb g')+btn('shot','다음 →','kb',1)+'</div>','촬영 완료')},CALM?2700:3300)}

/* ---------- 누르기 ---------- */
var SAY={cancel:'실제 화면에도 있는 취소 버튼이에요. 연습은 그대로 이어 갈게요.',doc:'실제 키오스크에서는 여기서 동의서 원문을 볼 수 있어요.',
  print:'프린팅은 지금 쓰지 않는 기능이에요. ‘메인화면’을 누르면 돼요.',finger:'지문 스캐너는 지금 쓰지 않아요. 오른쪽 신분증 스캐너에 신분증을 넣어요.',
  paper:'출력 기능은 지금 쓰지 않아요. 예시 신분증을 눌러 스캐너에 넣어요.',slot:'아래에 있는 예시 신분증을 누르면 여기로 들어가요.',rfid:'나라사랑카드를 대는 곳이에요. 지금은 신분증을 넣을 차례예요.',key:'숫자 버튼이에요. 지금은 신분증을 넣을 차례예요.'};
/* 신분증: 넣는 곳 앞까지 올린 뒤, 두 번에 나눠 밀어 넣어 사라지게 함 */
function pushCard(b){var sl=q('.slot'),i=sl.querySelector('i').getBoundingClientRect(),c=b.getBoundingClientRect(),dx=i.left+i.width/2-(c.left+c.width/2),dy=i.top+i.height*.55-c.top,h=c.height;
  function end(){b.style.visibility='hidden';sl.classList.remove('eat');snd('ok');tip('신분증을 읽고 있어요.');later(function(){look('screen');go(2,'신분증을 읽고 있어요…')},CALM?200:450)}
  if(CALM||!b.animate){end();return}
  tip('넣는 곳에 맞춰 끝까지 밀어 넣어요.');later(function(){sl.classList.add('eat');snd('tap')},520);later(function(){snd('tap')},1180);
  function k(y,o){return {transform:'translate('+dx+'px,'+(dy-y)+'px)',clipPath:'inset('+y+'px 0 0 0)',offset:o}}
  b.animate([{transform:'none',clipPath:'inset(0 0 0 0)',offset:0},k(0,.27),k(0,.33),k(h*.42,.52),k(h*.42,.62),k(h,1)],{duration:1900,easing:'ease-in-out',fill:'forwards'});later(end,1900)}
function act(a,b){
  if(a==='skip'){close(false);return}
  if(a==='close'){closePop();return}
  if(locked)return;
  b.classList.add('dn');setTimeout(function(){b.classList.remove('dn')},150);
  snd('tap');
  if(SAY[a]){tip(SAY[a]);return}
  if(a==='next')go(step+1);
  else if(a==='deck'){look('deck');tip('예시 신분증을 눌러 오른쪽 스캐너에 넣어요.');var c=q('#kzCard');if(c)c.focus({preventScroll:true})}
  else if(a==='card'){locked=true;b.classList.remove('hot');pushCard(b)}
  else if(a==='mobile')staff('모바일 신분증은');
  else if(a==='noid')staff('신분증이 없으면');
  else if(a==='rescan')setStep(1);
  else if(a==='c1'||a==='c2'||a==='c3'){S[a]=!S[a];paint(true)}
  else if(a.indexOf('bank:')===0){S.bank=a.slice(5);paint(true)}
  else if(a==='benefit')benefit();
  else if(a==='agree'){if(S.c1&&S.bank&&S.c2&&S.c3)go(5);else{paint(true);tip('아직 남은 것이 있어요. 노란 테두리가 있는 곳을 눌러 주세요.')}}
  else if(a==='num'){if(S.num<PHONE.length)S.num++;paint(true)}
  else if(a==='fill'){S.num=PHONE.length;paint(true)}
  else if(a==='del'){S.num=Math.max(0,S.num-1);paint(true)}
  else if(a==='phone'){if(S.num===PHONE.length)go(6);else tip('번호가 아직 덜 들어갔어요. ‘예시 번호 넣기’를 눌러 보세요.')}
  else if(a==='shoot')shoot();
  else if(a==='retake'){closePop();shoot()}
  else if(a==='shot'){closePop();go(7,'데이터 전송 중…')}
  else if(a==='finish')close(true)}
function back(){ // 알림창 → 아래 부품·카메라 보기 → 이전 단계 순으로 되돌림
  var hadPop=!!q('.kzPop');token++;
  if(hadPop){setStep(step);return true}
  if(view==='deck'||view==='camera'){setStep(step);return true}
  if(step>0){setStep(step-1);return true}
  return false}

/* ---------- 열기 · 닫기 ---------- */
function open(o){if(el)return;opt=o||{};token++;timers=[];S={c1:false,c2:false,c3:false,bank:'',num:0};step=0;view='far';locked=true;
  el=document.createElement('div');el.id='kz';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','키오스크 접수 연습');
  el.innerHTML='<div id="kzTop"><span class="n"></span><span class="t"></span><button type="button" data-a="skip">건너뛰기 ✕</button></div>'+
    '<div id="kzStage"><div id="kzM"><div id="kzHead"><div class="cam"></div></div><div id="kzScrBox"><div id="kzScr"></div></div>'+
    '<div id="kzDeck"><div class="pt"><button type="button" data-a="paper"><span class="lb">출력물 나오는 곳</span><span class="sl"><i></i></span></button><button type="button" data-a="finger"><span class="lb">지문 스캐너</span><span class="sl fp"><i></i></span></button><button type="button" data-a="slot"><span class="lb">신분증 스캐너</span><span class="sl slot"><i></i></span></button></div>'+
    '<div class="lo"><button type="button" class="ky" data-a="key" aria-label="숫자 버튼">'+new Array(13).join('<i></i>')+'</button><button type="button" class="rf" data-a="rfid">나라사랑카드</button></div></div><div id="kzStand"></div></div><div id="kzFlash"></div></div>'+
    '<div id="kzBot"><div id="kzTip" aria-live="polite"></div><div class="r"><button type="button" id="kzBack">◀ 뒤로</button><button type="button" id="kzStaff">유인접수 창구 안내</button></div></div>';
  (opt.parent||document.body).appendChild(el);
  el.addEventListener('click',function(e){var b=e.target.closest('button,a');
    if(!b){if(!locked&&!q('.kzPop')&&e.target.closest('#kzM'))tip('노란 테두리가 있는 곳을 눌러 보세요.');return}
    if(b.id==='kzBack'){snd('tap');back();return}
    if(b.id==='kzStaff'){if(!locked){snd('tap');staff()}return}
    if(b.tagName==='A'){keep();return}
    if(b.dataset.a)act(b.dataset.a,b)});
  el.addEventListener('keydown',function(e){e.stopPropagation();
    if(e.key==='Escape'){if(q('.kzPop'))back();else close(false);return}
    if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll('button,a'),function(x){return !x.disabled&&!x.closest('[inert]')}),i=f.indexOf(document.activeElement);e.preventDefault();
      if(f.length)f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus({preventScroll:true})}});
  addEventListener('resize',onResize);addEventListener('popstate',onPop);
  if(window.ResizeObserver){var ro=new ResizeObserver(onResize);ro.observe(q('#kzStage'))} // 안내 글 줄 수가 바뀌어도 기기 화면을 다시 맞춤
  try{history.pushState({kiosk:1},'');pushed=true}catch(e){pushed=false}
  var kp=saved();if(kp){drop();S=kp.S;step=kp.step;look('screen',true);paint();stageH=q('#kzStage').clientHeight+q('#kzStage').clientWidth*1e4;el.classList.add('on');locked=false;benefit();return}
  look('far',true);paint();stageH=q('#kzStage').clientHeight+q('#kzStage').clientWidth*1e4;tip('접수 키오스크 앞에 섰어요.');void el.offsetWidth;el.classList.add('on');
  later(function(){look('screen');snd('ok')},CALM?60:1000);
  later(function(){locked=false;tip(VIEW[0]().tip)},CALM?80:1650)}
var stageH=0;
function onResize(){if(!el)return;var h=q('#kzStage').clientHeight+q('#kzStage').clientWidth*1e4;if(h!==stageH){stageH=h;look(view,true)}}
function onPop(){if(!el)return;pushed=false; // 휴대전화의 '뒤로'도 한 단계씩
  if(back()){try{history.pushState({kiosk:1},'');pushed=true}catch(e){}}else close(false)}
function close(done){if(!el)return;drop();token++;timers.forEach(clearTimeout);var r={done:!!done,bank:done?bankName():''},e=el,o=opt;
  removeEventListener('resize',onResize);removeEventListener('popstate',onPop);
  el=null;S=null;if(pushed){pushed=false;try{history.back()}catch(x){}}
  e.inert=true;e.classList.remove('on');setTimeout(function(){e.remove()},CALM?0:300);
  if(o.onClose)o.onClose(r)}
window.KIOSK={open:open,close:close,saved:saved,get isOpen(){return !!el}};
})();
