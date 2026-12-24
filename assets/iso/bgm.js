/* 잔잔한 배경음악 (2026-12-24). 음원 파일 없이 브라우저가 직접 연주하는 짧은 반복 곡(직접 지은 가락, 저작권 문제 없음).
   BGM.init(AudioContext, 단추, 쉬어야 하는지 묻는 함수). 켜고 끈 것은 이 기기에만 기억함 */
(function(){
'use strict';
var AC=null,out=null,on=true,step=0,next=0,T=60/92/2,busy=null,btn=null;
var CH=[[48,64,67,72],[43,62,67,71],[45,60,64,69],[41,60,65,69],[48,64,67,72],[43,62,67,71],[41,60,65,69],[43,62,67,71]]; // C G Am F C G F G
var ME=[76,0,79,0,84,0,83,79, 74,0,79,0,83,0,79,0, 72,0,76,0,81,0,79,76, 77,0,76,0,72,0,0,0, 76,0,79,0,84,0,86,84, 83,0,79,0,74,0,79,0, 81,0,77,0,76,0,74,72, 74,0,0,79,74,0,0,0];
function f(m){return 440*Math.pow(2,(m-69)/12)}
function note(m,t,d,type,v){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f(m);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03)}
function quiet(){return !on||document.hidden||(busy&&busy())}
/* 창을 닫거나 다른 앱으로 가면 바로 멈춤 (2026-12-23 "창을 닫았는데도 노래가 계속 나와"): 화면 숨김·페이지 떠남 신호 + 화면이 1.2초 넘게 그려지지 않으면(다른 화면 속에 들어간 채 닫힌 경우) 소리 장치 자체를 멈춤 */
var seen=0,held=false;
function hold(){if(AC&&AC.state==='running'){held=true;next=0;try{out.gain.cancelScheduledValues(0);out.gain.value=0;AC.suspend()}catch(e){}}}
function back(){if(AC&&held&&!document.hidden){held=false;try{AC.resume()}catch(e){}}}
function beat(){seen=performance.now();if(held)back();requestAnimationFrame(beat)}
function tick(){if(document.hidden||performance.now()-seen>1200){hold();return}if(!AC||AC.state!=='running')return;var q=quiet();out.gain.setTargetAtTime(q?0:.5,AC.currentTime,.15);
  if(q){next=0;return}if(next<AC.currentTime)next=AC.currentTime+.08;
  while(next<AC.currentTime+.6){var k=step%64,c=CH[k>>3],b=k&7;if(b===0||b===4)note(c[0]-(b?-7:0),next,T*3.4,'triangle',.085);
    note(c[1+[0,1,2,1,0,1,2,1][b]],next,T*1.1,'sine',.04);if(ME[k])note(ME[k],next,T*1.9,'triangle',.05);step++;next+=T}}
function paint(){btn.classList.toggle('off',!on);btn.setAttribute('aria-pressed',on);btn.title=on?'배경음악 끄기':'배경음악 켜기'}
window.BGM={init:function(ac,b,fn){if(!ac||AC)return;AC=ac;btn=b;busy=fn;on=!(window.APP&&APP.stage1);try{var v=localStorage.getItem('bgm');if(v)on=v!=='off'}catch(e){} // 검사장 대기실에서 여는 적극행정용은 소리를 끈 채 시작 (2026-12-25)
  
  out=AC.createGain();out.gain.value=0;var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;out.connect(lp);lp.connect(AC.destination);
  btn.addEventListener('click',function(){on=!on;try{localStorage.setItem('bgm',on?'on':'off')}catch(e){}paint();tick()});paint();beat();setInterval(tick,200);
  document.addEventListener('visibilitychange',function(){if(document.hidden)hold();else back()});['pagehide','freeze'].forEach(function(n){addEventListener(n,hold);document.addEventListener(n,hold)});addEventListener('pageshow',back)},
  get on(){return on},get playing(){return !!(AC&&AC.state==='running'&&!quiet())}};
})();
