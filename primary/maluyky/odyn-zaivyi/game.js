'use strict';
const el=id=>document.getElementById(id);
let index=0, started=false, solved=false, finished=false, enabled=true, tried=new Set(), effect=null, audio=null, ac=null, serial=0;
const question="Яка картинка зайва?";
const retry="Спробуй ще! Знайди дві схожі картинки.";
const end="Молодець! Усі картинки розгадані!";
function stopSound(){
 serial++;
 if(audio){audio.pause();audio.currentTime=0;}
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 if(effect){ for(const o of effect){try{o.stop();}catch{}}effect=null; }
}
function announce(file, words, kind){
 stopSound(); if(!enabled)return;
 const token=serial;
 try {
  const Context=window.AudioContext||window.webkitAudioContext;
  if(Context&&kind){
   ac??=new Context();
   if(ac.state==='suspended')ac.resume().catch(()=>{});
   const notes={tap:[480],retry:[400,470],good:[523,659,784],finish:[523,659,784,1047]}[kind];
   effect=notes.map((hz,i)=>{
    const t=ac.currentTime+i*.094, o=ac.createOscillator(), g=ac.createGain();
    o.type='sine';o.frequency.value=hz;
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.05,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.12);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.13);return o;
   });
  }
 }catch{}
 // Start embedded speech in the tap event so it also works on mobile.
 const current=new Audio('audio/'+file+'.mp3'); audio=current;
 const fallback=()=>{
  if(token!==serial||!enabled||!window.SpeechSynthesisUtterance||!window.speechSynthesis)return;
  current.onerror=null;
  const voices=window.speechSynthesis.getVoices();
  const voice=voices.find(v=>/^uk([-_]|$)/i.test(v.lang));
  if(!voice)return;
  const u=new SpeechSynthesisUtterance(words);u.lang='uk-UA';u.voice=voice;u.rate=.85;window.speechSynthesis.speak(u);
 };
 current.onerror=fallback;current.play().catch(fallback);
}
function make(tag,cls,txt){const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n}
function render(){
 const r=rounds[index];
 el('progress').replaceChildren(...rounds.map((_,i)=>make('span',i<index||finished?'past':i===index&&started?'now':'')));
 el('progress').setAttribute('aria-label',finished?'Усі завдання пройдено':started?'Завдання '+(index+1)+' із '+rounds.length:'Гра ще не почалася');
 el('start').hidden=started;el('actions').hidden=!started;
 el('next').hidden=!solved&&!finished;
 el('next').textContent=finished?'Зіграти ще':index===rounds.length-1?'Завершити':'Далі';
 el('repeat').textContent=solved?'🔊 Повторити':'🔊 Послухати';
 el('instruction').textContent=finished?'Усі картинки розгадані!':'Дві картинки схожі. Яка зайва?';
 const box=el('cards');box.replaceChildren();
 if(finished){const t=make('div','finish','🏆');t.setAttribute('aria-hidden','true');box.append(t);return;}
 r.cards.forEach(([symbol,name],i)=>{
  const b=make('button','card');b.type='button';
  b.disabled=!started||solved;b.setAttribute('aria-label',name);
  if(!started)b.classList.add('preview');if(solved&&i===r.odd)b.classList.add('correct');if(tried.has(i)&&!solved)b.classList.add('tried');
  const icon=make('span','icon',symbol);icon.setAttribute('aria-hidden','true');
  b.append(icon,make('span','name',name));b.addEventListener('click',()=>pick(i,b));box.append(b);
 });
}
function feedback(title,detail){el('feedback').replaceChildren();if(title)el('feedback').append(make('strong','',title));if(detail)el('feedback').append(make('span','',detail));}
function begin(){
 started=true; solved=false; finished=false; index=0; tried.clear();feedback('','');render();
 announce('start','Знайди зайву картинку. Дві картинки схожі.','tap');
}
function pick(i,b){
 if(!started||solved||finished)return;
 const r=rounds[index];
 if(i!==r.odd){tried.add(i);b.classList.add('tried');feedback('',retry);announce('retry',retry,'retry');return;}
 solved=true;feedback('Молодець!',r.why);render();announce('why-'+index,'Молодець! '+r.why,'good');
}
el('start').addEventListener('click',begin);
el('repeat').addEventListener('click',()=>finished?announce('finish',end,'good'):solved?announce('why-'+index,'Молодець! '+rounds[index].why,'good'):announce('ask',question,'tap'));
el('next').addEventListener('click',()=>{
 if(finished){begin();return;}
 if(!solved)return;
 if(index===rounds.length-1){finished=true;render();feedback('Молодець!','Ти розгадав усі картинки.');announce('finish',end,'finish');return;}
 index++;solved=false;tried.clear();feedback('','');render();announce('ask',question,'tap');
});
el('sound').addEventListener('click',()=>{
 enabled=!enabled;el('sound').setAttribute('aria-pressed',String(enabled));
 el('sound').setAttribute('aria-label',enabled?'Звук увімкнено':'Звук вимкнено');
 el('sound').textContent=enabled?'🔊 Звук':'🔇 Тихо';
 if(enabled)announce('sound','Звук увімкнено.','tap');else stopSound();
});
render();
