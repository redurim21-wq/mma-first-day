/* 궁금한 점 남기기 (2026-12-16) — guide_iso.html, career.html, enlist.html 이 함께 씀.
   지금은 시연용: 질문을 이 기기의 브라우저에만 저장하고 어디로도 보내지 않음.
   나중에 서버(예: Supabase)로 바꿀 때는 아래 STORE 의 save / list / remove 와 NOTICE 문구만 고치면 됨.
   2026-12-25: guide_iso.html 은 ASK.set(지점) 뒤 ASK.open(단추)로 염. APP.ask(익명 설문 주소, {p} 자리에 지점 이름)가 있으면 글을 직접 받지 않고 설문을 염.
   사용: ASK.mount({body, head, parent, place, no, stop, faq}) — 안내 카드를 새로 그릴 때마다 부름 */
(function(){
'use strict';

/* ---------- 저장 (기기 안) ---------- */
var KEY='askList',mem=[];
function read(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return mem}}
function write(a){mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
var STORE={
  save:function(q){write(read().concat([q]));return Promise.resolve()},
  list:function(){return Promise.resolve(read())},
  remove:function(id){write(read().filter(function(q){return q.id!==id}));return Promise.resolve()}};

/* ---------- 문구 ---------- */
var MAX=200;
var KINDS=['절차가 궁금해요','안내가 어려워요','이렇게 바뀌면 좋겠어요'];
var WHY='남겨 주신 질문은 안내와 시스템을 고치고, 같은 궁금증으로 생기는 민원을 줄이는 데 큰 도움이 돼요.';
var NOTICE='지금은 시연용이라 질문이 이 기기에만 저장돼요. 아직 연구팀에 전달되지 않아요.';
var AI='AI가 질문에 바로 답하는 기능은 개선 예정이에요.';

/* ---------- 개인정보로 보이는 글 찾기 ---------- */
var PII=[
  ['주민등록번호',/\d{6}[\s\-.]*[1-8]\d{6}/g],
  ['전화번호',/(?:\+?82[\s\-.]*|0)1\d[\s\-.]*\d{3,4}[\s\-.]*\d{4}|0\d{1,2}[\s\-.]+\d{3,4}[\s\-.]+\d{4}/g],
  ['이메일',/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g],
  ['긴 번호',/\d(?:[\s\-]?\d){8,}/g]];
function findPII(t){t=t.normalize('NFKC');return PII.filter(function(p){var hit=t.search(p[1])>=0;if(hit)t=t.replace(p[1],' ');return hit}).map(function(p){return p[0]})}
function maskPII(t){t=t.normalize('NFKC');PII.forEach(function(p){t=t.replace(p[1],'(지움)')});return t}

/* ---------- 모양 ---------- */
var css=document.createElement('style');
css.textContent=[
'#askTop{display:none;font-size:13.2px;min-height:32px;padding:3px 9px;background:#2d3878;color:#ffe68a;border:2px solid #ffd23f;border-radius:5px;white-space:nowrap;align-self:center}',
'#card:has(.askBtn) #askTop{display:block}',
'.askBtn{display:block;width:100%;min-height:46px;margin:12px 0 4px;padding:8px;font-size:14.3px;line-height:1.4;background:#2d3878;color:#ffe68a;border:2px solid #ffd23f;border-radius:5px}',
'#ask{position:absolute;inset:0;z-index:66;background:rgba(10,12,28,.72);display:flex;align-items:flex-end;justify-content:center;color:#fff;touch-action:manipulation;word-break:keep-all;overflow-wrap:anywhere;outline:none}',
'#ask>.w{width:100%;max-height:calc(100% - 12px - env(safe-area-inset-top));display:flex;flex-direction:column;background:#1b2146;border-top:3px solid #f4f1e8;border-radius:12px 12px 0 0;font-size:15.4px;line-height:1.65;animation:askUp .3s ease-out}','@keyframes askUp{from{transform:translateY(100%)}}','@media (prefers-reduced-motion: reduce){#ask>.w{animation:none}}',
'#ask .h{flex:none;display:flex;align-items:center;gap:8px;padding:12px 14px 10px;border-bottom:2px solid #2d3878}',
'#ask .h b{flex:1;font-size:18.7px;font-weight:400;color:#ffd23f}',
'#ask .s{flex:1;min-height:0;overflow:auto;padding:12px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}',
'#ask .f{flex:none;display:flex;gap:8px;padding:10px 14px calc(12px + env(safe-area-inset-bottom));border-top:2px solid #2d3878}',
'#ask button{font:inherit;font-size:15.4px;min-height:44px;padding:7px 12px;background:#2d3878;color:#fff;border:2px solid #8a93c0;border-radius:5px;cursor:pointer}',
'#ask .f button{flex:1;border-color:#f4f1e8}#ask .f .main{flex:2;background:#ffd23f;color:#1b2146;border-color:#fff;font-size:16.5px}',
'#ask button:focus-visible,#ask textarea:focus-visible,#ask summary:focus-visible{outline:3px solid #8fe3ff;outline-offset:2px}',
'#ask .at{display:inline-block;font-size:13.2px;background:#ffd23f;color:#1b2146;border-radius:3px;padding:1px 8px}',
'#ask h3{font-size:15.4px;font-weight:400;color:#ffd23f;margin:14px 0 6px}',
'#ask details{border-bottom:1px solid #2d3878}#ask summary{cursor:pointer;color:#8fb1ff;padding:9px 0}#ask details p{color:#dfe5ff;padding:0 0 10px}',
'#ask .k{display:flex;flex-wrap:wrap;gap:6px}#ask .k button{flex:1 1 30%;font-size:14.3px;line-height:1.35;padding:6px 4px}#ask .k button[aria-checked=true]{background:#ffd23f;color:#1b2146;border-color:#fff}',
'#ask textarea{display:block;width:100%;height:112px;margin-top:8px;padding:10px;font:inherit;font-size:17.6px;line-height:1.5;background:#f4f6ff;color:#1b2146;border:2px solid #8fb1ff;border-radius:5px;resize:none;-webkit-user-select:text;user-select:text}',
'#ask textarea::placeholder{color:#5c678f;opacity:1}',
'#ask .c{display:flex;justify-content:space-between;gap:8px;font-size:13.2px;color:#c9d3ff;margin-top:4px}#ask .c span:last-child{white-space:nowrap}',
'#ask .bad{margin-top:8px;padding:9px 11px;background:#4a2431;border:2px solid #ff9a9a;border-radius:5px}#ask .bad button{display:block;width:100%;margin-top:7px}',
'#ask .n{margin-top:12px;padding:10px 12px;background:#262f66;border-radius:5px;font-size:14.3px;color:#dfe5ff}#ask .n p+p{margin-top:6px}',
'#ask ol{list-style:none;display:flex;gap:6px;margin:12px 0}#ask ol li{flex:1;background:#262f66;border-radius:5px;padding:9px 4px;text-align:center;font-size:13.2px;line-height:1.5;color:#c9d3ff}#ask ol li.on{background:#2f7a52;color:#fff}',
'#ask .q{padding:10px 0;border-bottom:1px solid #2d3878}#ask .q .t{margin:5px 0;white-space:pre-wrap;-webkit-user-select:text;user-select:text}#ask .q .m{display:flex;align-items:center;gap:8px;font-size:13.2px;color:#c9d3ff}#ask .q .m span{flex:1}',
'#ask .big{font-size:20.9px;color:#ffe68a;text-align:center;padding:10px 0 2px}'
].join('\n');
document.head.appendChild(css);

/* ---------- 상태 ---------- */
var ctx=null,el=null,view='write',draft={text:'',kind:KINDS[0]},pushed=false,opener=null,saving=false;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function q(s){return el.querySelector(s)}

var APP=window.APP||{};
function set(c){ctx=c}
function mount(c){ctx=c;
  var b=document.createElement('button');b.type='button';b.className='askBtn';b.textContent='원하는 답이 없나요? 궁금한 점 남기기';bind(b);c.body.appendChild(b);
  if(c.head&&!document.getElementById('askTop')){var t=document.createElement('button');t.type='button';t.id='askTop';t.textContent='? 질문';t.setAttribute('aria-label','궁금한 점 남기기');bind(t);c.head.insertBefore(t,c.head.lastElementChild)}}
function bind(b){b.addEventListener('click',function(e){e.stopPropagation();open(b)});
  b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')e.stopPropagation()})} // 걷기 화면의 Enter·스페이스(다음)와 겹치지 않게

/* ---------- 화면 ---------- */
function head(t,list){return '<div class="h"><b>'+t+'</b>'+(list?'<button type="button" data-k="list">남긴 질문</button>':'')+'<button type="button" data-k="close" aria-label="닫기">✕</button></div>'}
function where(c){return esc(c.place+' · '+(c.no?c.no+'. ':'')+c.stop)}
function paint(v){view=v;var w=q('.w');
  if(v==='write'&&(APP.ask||APP.stage1)){var fq=ctx.faq||[];
    w.innerHTML=head('궁금해요',false)+'<div class="s"><span class="at">'+esc(ctx.stop)+'</span>'+
      (fq.length?fq.map(function(f,i){return '<details'+(i?'':' open')+'><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join(''):'<p style="padding:12px 0">이 지점에는 아직 자주 묻는 질문이 없어요.</p>')+
      '<div class="n"><p>'+(APP.ask?'찾는 답이 없으면 질문을 남겨 주세요. 익명이고, 모아서 안내를 고치는 데 써요. 답장은 드리지 않아요.':'질문 받기는 준비 중이에요. 급한 일은 병무민원상담 1588-9090(평일 9~18시)에 문의해 주세요.')+'</p></div></div>'+
      '<div class="f"><button type="button" data-k="close">닫기</button>'+(APP.ask?'<button type="button" class="main" data-k="form">질문 남기기 ▶</button>':'')+'</div>'}
  else if(v==='write'){var faq=ctx.faq||[];
    w.innerHTML=head('궁금해요',true)+'<div class="s"><span class="at">'+where(ctx)+'</span>'+
      (faq.length?'<h3>자주 묻는 질문</h3>'+faq.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join(''):'')+
      '<h3 id="askK">어떤 질문인가요?</h3><div class="k" role="radiogroup" aria-labelledby="askK">'+KINDS.map(function(k,i){return '<button type="button" role="radio" data-k="kind" data-i="'+i+'" aria-checked="'+(k===draft.kind)+'">'+k+'</button>'}).join('')+'</div>'+
      '<h3><label for="askT">질문이나 의견</label></h3><textarea id="askT" maxlength="'+MAX+'" placeholder="예) 렌즈를 끼고 가도 되나요?"></textarea>'+
      '<div class="c"><span>이름·연락처·주민등록번호·병력은 쓰지 마세요.</span><span id="askC"></span></div><div id="askBad" aria-live="polite"></div>'+
      '<div class="n"><p>답장은 드리지 않고, 모아서 안내를 고치는 데 써요. 급한 일은 병무민원상담 1588-9090(평일 9~18시)에 문의해 주세요.</p></div></div>'+
      '<div class="f"><button type="button" data-k="close">닫기</button><button type="button" class="main" data-k="save">질문 남기기</button></div>';
    var t=q('#askT');t.value=draft.text;t.addEventListener('input',function(){draft.text=t.value;count();if(q('#askBad').firstChild)check()});count()}
  else if(v==='done'){
    w.innerHTML=head('질문을 남겼어요',false)+'<div class="s"><p class="big">고맙습니다!</p><p style="text-align:center">'+WHY+'</p>'+
      '<ol><li class="on">✓<br>남기기</li><li>연구팀<br>검토</li><li>FAQ 반영<br>현장 개선</li></ol>'+
      '<div class="n"><p>'+NOTICE+'</p><p>실제로 운영하면 위 순서로 검토해 반영할 계획이에요.</p><p>'+AI+'</p></div></div>'+
      '<div class="f"><button type="button" data-k="list">남긴 질문</button><button type="button" data-k="again">하나 더</button><button type="button" class="main" data-k="close" style="flex:1.3">돌아가기</button></div>';
    q('.main').focus({preventScroll:true})}
  else STORE.list().then(function(a){if(!el||view!=='list')return;
    w.innerHTML=head('남긴 질문 '+a.length+'개',false)+'<div class="s"><div class="n" style="margin-top:0"><p>'+NOTICE+'</p></div>'+
      (a.length?a.slice().reverse().map(function(x){return '<div class="q"><span class="at">'+where(x)+'</span><div class="t">'+esc(x.text)+'</div><div class="m"><span>'+esc(x.kind)+' · '+day(x.at)+'</span><button type="button" data-k="del" data-id="'+esc(x.id)+'">지우기</button></div></div>'}).join(''):'<p style="padding:24px 0;text-align:center">아직 남긴 질문이 없어요.</p>')+
      '</div><div class="f">'+(a.length?'<button type="button" data-k="copy">모두 복사</button>':'')+'<button type="button" class="main" data-k="again">질문 쓰기</button></div>';el.focus({preventScroll:true})})}
function day(s){var d=new Date(s);return isNaN(d)?'':(d.getMonth()+1)+'월 '+d.getDate()+'일'}
function count(){q('#askC').textContent=draft.text.length+' / '+MAX}
function check(){var p=findPII(draft.text),b=q('#askBad');
  b.innerHTML=p.length?'<div class="bad">'+p.join(', ')+'처럼 보이는 내용이 있어요. 지운 뒤에 남겨 주세요.<button type="button" data-k="mask">그 부분만 지우기</button></div>':'';return !p.length}
function warn(t){q('#askBad').innerHTML='<div class="bad">'+t+'</div>';q('#askBad').scrollIntoView({block:'nearest'})}

function save(){if(saving)return;var t=draft.text.trim();
  if(t.length<5){warn('질문을 5글자 이상 적어 주세요.');q('#askT').focus();return}
  if(!check()){q('#askBad').scrollIntoView({block:'nearest'});return}
  saving=true;
  STORE.save({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),place:ctx.place,no:ctx.no||0,stop:ctx.stop,kind:draft.kind,text:t,state:'접수'})
    .then(function(){saving=false;draft.text='';if(el)paint('done')},function(){saving=false;if(el)warn('저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.')})}
function copy(b){STORE.list().then(function(a){
  var t=a.map(function(x){return '['+x.place+' · '+x.stop+'] '+x.kind+' / '+x.text}).join('\n');
  try{navigator.clipboard.writeText(t).then(function(){b.textContent='복사했어요'},function(){b.textContent='복사할 수 없어요'})}catch(e){b.textContent='복사할 수 없어요'}})}

/* ---------- 열기 · 닫기 ---------- */
function open(from){if(el||!ctx)return;opener=from;el=document.createElement('div');el.id='ask';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','궁금한 점 남기기');
  el.innerHTML='<div class="w"></div>';ctx.parent.appendChild(el);paint('write');el.focus({preventScroll:true});
  el.addEventListener('click',function(e){if(e.target===el){close();return}var b=e.target.closest('[data-k]');if(!b)return;var k=b.dataset.k;
    if(k==='close')close();else if(k==='form')window.open(APP.ask.replace('{p}',encodeURIComponent((ctx.no?ctx.no+'. ':'')+ctx.stop)),'_blank','noopener');else if(k==='save')save();else if(k==='list')paint('list');else if(k==='again'){paint('write');el.focus({preventScroll:true})}
    else if(k==='kind'){draft.kind=KINDS[+b.dataset.i];[].forEach.call(el.querySelectorAll('[data-k=kind]'),function(x){x.setAttribute('aria-checked',x===b)})}
    else if(k==='mask'){draft.text=maskPII(draft.text).slice(0,MAX);q('#askT').value=draft.text;count();check()}
    else if(k==='del')STORE.remove(b.dataset.id).then(function(){paint('list')});
    else if(k==='copy')copy(b)});
  el.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape'){close();return}
    if(e.key==='Tab'){var f=[].slice.call(el.querySelectorAll('button,textarea,summary')),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
  addEventListener('popstate',onPop);try{history.pushState({ask:1},'');pushed=true}catch(e){pushed=false}}
function onPop(){pushed=false;close()} // 휴대전화 '뒤로' = 창 닫기
function close(){if(!el)return;removeEventListener('popstate',onPop);el.remove();el=null;if(pushed){pushed=false;try{history.back()}catch(e){}}
  if(opener&&document.contains(opener))opener.focus({preventScroll:true})}
window.ASK={mount:mount,set:set,open:open,store:STORE,get isOpen(){return !!el}};
})();
