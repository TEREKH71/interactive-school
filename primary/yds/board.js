'use strict';
const el=id=>document.getElementById(id);
const praise=el('praise');
let sound=false, fullscreenFallback=false;
el('sound').addEventListener('click',()=>{
 sound=!sound;el('sound').setAttribute('aria-pressed',String(sound));
 el('sound').textContent=sound?'🔊 Звук увімкнено':'🔇 Звук вимкнено';
 if(sound) playPraise();else praise.pause();
});
function playPraise(){
 if(!sound)return;
 try{praise.currentTime=0;praise.play().catch(()=>{});}catch{}
}
function refreshFullscreen(){
 const active=!!document.fullscreenElement||fullscreenFallback;
 el('boardmode').setAttribute('aria-pressed',String(active));
 el('boardmode').textContent=active?'Згорнути екран':'⛶ На дошку';
}
el('boardmode').addEventListener('click',async()=>{
 try{
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  if(fullscreenFallback){fullscreenFallback=false;document.body.classList.remove('board-wide');return;}
  if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();return;}
  throw new Error('unsupported');
 }catch{fullscreenFallback=true;document.body.classList.add('board-wide');}
 finally{refreshFullscreen();}
});
document.addEventListener('fullscreenchange',refreshFullscreen);
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
function jump(target){if(target&&target.scrollIntoView)target.scrollIntoView({block:'nearest',behavior:'instant'});}
