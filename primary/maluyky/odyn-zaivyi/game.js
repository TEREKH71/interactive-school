'use strict';
const el=id=>document.getElementById(id);
let index=0, started=false, solved=false, finished=false, enabled=true, tried=new Set(), effect=null, audio=null, ac=null;
const retry="Спробуй ще! Знайди дві схожі картинки.";
function stopSound(){
  if(audio){audio.pause();audio=null;}
  if(effect){for(const o of effect){try{o.stop();}catch{}}effect=null;}
}
function cue(kind){
  stopSound();if(!enabled)return;
  try {
    const Context=window.AudioContext||window.webkitAudioContext;
    if(Context){
      ac??=new Context();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const notes={tap:[480],retry:[400,470],good:[523,659,784],finish:[523,659,784,1047]}[kind];
      effect=notes.map((hz,i)=>{
        const t=ac.currentTime+i*.094,o=ac.createOscillator(),g=ac.createGain();
        o.type='sine';o.frequency.value=hz;
        g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.045,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.12);
        o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.13);return o;
      });
    }
  }catch{}
  if(kind==='good'||kind==='finish'){
    audio=new Audio('audio/bravo.mp3');audio.play().catch(()=>{});
  }
}
function make(tag,cls,txt){const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n}
function render(){
 const r=rounds[index];
 el('progress').replaceChildren(...rounds.map((_,i)=>make('span',i<index||finished?'past':i===index&&started?'now':'')));
 el('progress').setAttribute('aria-label',finished?'Усі завдання пройдено':started?'Завдання '+(index+1)+' із '+rounds.length:'Гра ще не почалася');
 el('start').hidden=started;el('actions').hidden=!started;
 el('next').hidden=!solved&&!finished;
 el('next').textContent=finished?'Зіграти ще':index===rounds.length-1?'Завершити':'Далі';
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
 cue('tap');
}
function pick(i,b){
 if(!started||solved||finished)return;
 const r=rounds[index];
 if(i!==r.odd){tried.add(i);b.classList.add('tried');feedback('',retry);cue('retry');return;}
 solved=true;feedback('Молодець!',r.why);render();cue('good');
}
el('start').addEventListener('click',begin);
el('next').addEventListener('click',()=>{
 if(finished){begin();return;}
 if(!solved)return;
 if(index===rounds.length-1){finished=true;render();feedback('Молодець!','Ти розгадав усі картинки.');cue('finish');return;}
 index++;solved=false;tried.clear();feedback('','');render();cue('tap');
});
el('sound').addEventListener('click',()=>{
 enabled=!enabled;el('sound').setAttribute('aria-pressed',String(enabled));
 el('sound').setAttribute('aria-label',enabled?'Звук увімкнено':'Звук вимкнено');
 el('sound').textContent=enabled?'🔊 Звук':'🔇 Тихо';
 if(enabled)cue('tap');else stopSound();
});
render();
