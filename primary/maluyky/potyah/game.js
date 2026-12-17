'use strict';
const colors=[
 {label:'Червоний',paint:'#e54c56',roof:'#992938',opts:[0,1,2]},
 {label:'Синій',paint:'#4292e1',roof:'#25528d',opts:[0,1,2]},
 {label:'Зелений',paint:'#4ba76a',roof:'#256340',opts:[0,1,2]},
 {label:'Жовтий',paint:'#f7cd42',roof:'#947008',opts:[4,5,3]},
 {label:'Фіолетовий',paint:'#a479d3',roof:'#684090',opts:[4,3,5]},
 {label:'Помаранчевий',paint:'#f29440',roof:'#b35615',opts:[3,5,4]}
];
const voice={
 ask:'Обери вагон такого самого кольору, як потяг.',
 retry:'Поглянь на колір потяга. Спробуй ще!',
 finish:'Молодець! Ти зібрав усі шість потягів!'
};
const e=id=>document.getElementById(id);
let round=0,started=false,solved=false,ended=false,sound=true,current=null,timer=0,seq=0,ac=null,bells=[];
const player=new Audio();
const prompt='Знайди вагон такого самого кольору.';
function stop(){
  seq++;clearTimeout(timer);
  if(current){current.onended=null;current.onerror=null;current.pause();current=null}
  for(const b of bells){try{b.stop()}catch{}}bells=[];
}
function play(file,done=null,cheer=false){
  stop();const t=seq;let complete=false;
  function finish(){if(t!==seq||complete)return;complete=true;clearTimeout(timer);if(done)timer=setTimeout(()=>{if(t===seq)done()},650);}
  if(!sound){if(done)timer=setTimeout(done,1400);return;}
  if(cheer)try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(C){ac??=new C();if(ac.state==='suspended')ac.resume().catch(()=>{});bells=[587,698,880].map((f,j)=>{const at=ac.currentTime+j*.09,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.045,at+.025);g.gain.exponentialRampToValueAtTime(.001,at+.15);o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+.15);return o})}
  }catch{}
  current=player;current.src='audio/'+file+'.mp3';current.onended=finish;current.onerror=finish;
  if(done)timer=setTimeout(finish,6250);
  current.play().catch(finish);
}
function art(color,engine=false){
 const {paint,roof}=colors[color], ink='#203c48';
 const body=engine
 ? '<path d="M12 44h40V25h40v57H10Z" fill="'+paint+'" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round"/><path d="M52 25h40l7 8H47Z" fill="'+roof+'" stroke="'+ink+'" stroke-width="4"/><rect x="58" y="39" width="23" height="20" rx="4" fill="#d6f7ff" stroke="'+ink+'" stroke-width="3"/><path d="M21 44V31h15v13" fill="'+roof+'" stroke="'+ink+'" stroke-width="3"/><circle cx="17" cy="56" r="5" fill="#fff3b3"/>'
 : '<rect x="8" y="38" width="94" height="44" rx="9" fill="'+paint+'" stroke="'+ink+'" stroke-width="4"/><path d="M9 48h91M13 75h84" stroke="'+roof+'" stroke-width="5" stroke-linecap="round"/><rect x="32" y="54" width="46" height="10" rx="5" fill="#fff" opacity=".29"/>';
 return '<svg viewBox="0 15 110 85" aria-hidden="true">'+body+'<path d="M3 80h104" stroke="'+ink+'" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="84" r="10" fill="'+ink+'"/><circle cx="80" cy="84" r="10" fill="'+ink+'"/><circle cx="28" cy="84" r="4" fill="#fff5d5"/><circle cx="80" cy="84" r="4" fill="#fff5d5"/></svg>';
}
function piece(k,engine=false,joined=false){const n=document.createElement('div');n.className='piece'+(joined?' joined':'');n.innerHTML=art(k,engine);return n}
function draw(){
 const color=colors[round],train=e('train'), choices=e('choices');
 e('pips').replaceChildren(...colors.map((_,j)=>{const p=document.createElement('span');p.className=ended||j<round?'past':j===round?'now':'';return p}));
 e('pips').setAttribute('aria-label',ended?'Усі шість потягів зібрано':'Потяг '+(round+1)+' із 6');
 e('prompt').textContent=ended?'Усі шість потягів зібрано!':prompt;
 e('start').hidden=started;e('listen').hidden=!started||ended;e('listen').disabled=solved;e('again').hidden=!ended;
 train.replaceChildren();choices.replaceChildren();
 train.className=ended?'finished':'';train.setAttribute('aria-label',ended?'Гру пройдено':color.label+' потяг');
 if(ended){train.textContent='🚂 🏆';return;}
 train.append(piece(round,true),piece(round),piece(round));
 if(solved)train.append(piece(round,false,true));else{const d=document.createElement('div');d.className='gap';d.textContent='?';d.setAttribute('aria-hidden','true');train.append(d)}
 if(!started)return;
 for(const k of color.opts){const b=document.createElement('button');b.className='choice';b.type='button';b.disabled=solved;b.setAttribute('aria-label',colors[k].label+' вагон');b.innerHTML=art(k);const label=document.createElement('span');label.textContent=colors[k].label;b.append(label);if(solved&&k===round)b.classList.add('good');b.addEventListener('click',()=>pick(k,b));choices.append(b);}
}
function begin(){round=0;started=true;solved=false;ended=false;e('feedback').textContent='';draw();play('ask')}
function depart(){
 e('train').classList.add('depart');
 if(sound&&ac)try{
  const t=ac.currentTime;
  const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.17),ac.sampleRate), noise=buffer.getChannelData(0);
  let smooth=0;
  for(let i=0;i<noise.length;i++){smooth=.66*smooth+.34*(Math.random()*2-1);noise[i]=smooth}
  for(let j=0;j<4;j++){
   const at=t+j*.17,b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
   b.buffer=buffer;f.type='bandpass';f.frequency.value=650-j*50;f.Q.value=.55;
   g.gain.setValueAtTime(.003,at);g.gain.exponentialRampToValueAtTime(.22,at+.027);g.gain.exponentialRampToValueAtTime(.003,at+.155);
   b.connect(f);f.connect(g);g.connect(ac.destination);b.start(at);bells.push(b);
  }
  for(const hz of [392,493]){
   const o=ac.createOscillator(),g=ac.createGain();o.type='sine';
   o.frequency.setValueAtTime(hz,t);o.frequency.linearRampToValueAtTime(hz*.93,t+.31);
   g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.036,t+.065);g.gain.exponentialRampToValueAtTime(.001,t+.42);
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.44);bells.push(o);
  }
 }catch{}
 const token=seq;timer=setTimeout(()=>{if(seq===token)advance()},920);
}
function advance(){
 if(round===colors.length-1){ended=true;e('feedback').textContent=voice.finish;draw();play('finish',null,true);return}
 round++;solved=false;e('feedback').textContent='';draw();play('ask');
}
function pick(k,b){
 if(solved||ended||!started)return;
 if(k!==round){b.classList.add('try');e('feedback').textContent=voice.retry;play('retry');return;}
 solved=true;e('feedback').textContent='Молодець! '+colors[k].label+' вагон причепився.';draw();play('good-'+round,depart,true);
}
e('start').addEventListener('click',begin);e('again').addEventListener('click',begin);e('listen').addEventListener('click',()=>{if(!solved)play('ask')});
e('sound').addEventListener('click',()=>{
 sound=!sound;e('sound').setAttribute('aria-pressed',String(sound));e('sound').textContent=sound?'🔊 Звук':'🔇 Тихо';
 if(solved&&!ended){play('good-'+round,depart,sound);return}
 if(!sound)stop();else play(ended?'finish':'ask');
});
draw();
