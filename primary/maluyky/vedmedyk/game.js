'use strict';
const rounds=[
 ['table','under','Посади ведмедика під стіл.','Тепер ведмедик під столом.'],
 ['table','on','Посади ведмедика на стіл.','Тепер ведмедик на столі.'],
 ['table','near','Посади ведмедика поруч зі столом.','Тепер ведмедик поруч зі столом.'],
 ['box','in','Посади ведмедика в коробку.','Тепер ведмедик у коробці.'],
 ['box','near','Посади ведмедика поруч із коробкою.','Тепер ведмедик поруч із коробкою.'],
 ['chair','on','Посади ведмедика на стілець.','Тепер ведмедик на стільці.'],
 ['chair','near','Посади ведмедика поруч зі стільцем.','Тепер ведмедик поруч зі стільцем.'],
 ['chair','under','Посади ведмедика під стілець.','Тепер ведмедик під стільцем.']
];
const phrases={
 retry:'Спробуй інше місце!',
 finish:'Молодець! Ти знайшов усі місця для ведмедика.',
 intro:'Де сховався ведмедик? Послухай завдання.'
};
const furniture={
 table:'<rect x="82" y="157" width="21" height="112" rx="5" fill="#a86349"/><rect x="282" y="157" width="21" height="112" rx="5" fill="#a86349"/><rect x="63" y="145" width="258" height="27" rx="10" fill="#fbb66f" stroke="#824a38" stroke-width="4"/>',
 box:'<path d="M100 163 128 143H246L273 163 254 257H120Z" fill="#e39756" stroke="#864a28" stroke-width="4"/><path d="M100 163H273L248 198H122Z" fill="#8a4c38"/><path d="M100 163 65 182 106 198 122 198M273 163l33 19-42 16h-16" fill="#fac692" stroke="#864a28" stroke-width="4" stroke-linejoin="round"/><path d="M122 199h127l5 58H120Z" fill="#ffc381"/><path d="M161 229h51" stroke="#b56d4a" stroke-width="4" stroke-linecap="round"/>',
 chair:'<rect x="113" y="149" width="18" height="125" rx="5" fill="#307766"/><rect x="237" y="149" width="18" height="125" rx="5" fill="#307766"/><path d="M120 157V73q0-15 18-15h93q17 0 17 15v84" fill="#8bd9ab" stroke="#307766" stroke-width="5"/><rect x="96" y="151" width="175" height="25" rx="8" fill="#6dc29a" stroke="#307766" stroke-width="4"/>'
};
const spotsByKind={
 table:[['on',38,42,'На столі'],['under',38,76,'Під столом'],['near',80,76,'Поруч зі столом']],
 box:[['in',36,61,'У коробці'],['near',80,75,'Поруч із коробкою']],
 chair:[['on',37,43,'На стільці'],['under',37,76,'Під стільцем'],['near',80,76,'Поруч зі стільцем']]
};
const e=id=>document.getElementById(id);
let i=0,playing=false,solved=false,finished=false,sound=true,current=null,ac=null,tones=[];
function silence(){
 if(current){current.pause();current=null}
 for(const tone of tones){try{tone.stop()}catch{}} tones=[];
}
function speak(file,ping=false){
 silence();if(!sound)return;
 if(ping)try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(C){ac??=new C();if(ac.state==='suspended')ac.resume().catch(()=>{});tones=[523,659,784].map((hz,j)=>{const t=ac.currentTime+j*.085,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.value=.001;g.gain.exponentialRampToValueAtTime(.06,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.13);return o})}
 }catch{}
 current=new Audio('audio/'+file+'.mp3');current.play().catch(()=>{});
}
function svg(kind){
 return '<svg viewBox="0 0 500 320" preserveAspectRatio="none" aria-hidden="true"><rect x="398" y="31" width="64" height="67" rx="8" fill="#f7fcff" stroke="#8466a6" stroke-width="4"/><path d="M430 33v65m-31-34h61" stroke="#8466a6" stroke-width="3"/><ellipse cx="193" cy="269" rx="128" ry="14" fill="#bc825a" opacity=".2"/>'+furniture[kind]+'</svg>';
}
function draw(){
 const [kind,key,question]=rounds[i];
 e('pips').replaceChildren(...rounds.map((_,j)=>{const s=document.createElement('span');s.className=finished||j<i?'past':playing&&j===i?'now':'';return s}));
 e('pips').setAttribute('aria-label',finished?'Гру завершено':'Завдання '+(i+1)+' із '+rounds.length);
 e('prompt').textContent=finished?'Усі місця знайдено!':playing?question:'Послухай, куди посадити ведмедика, і торкнися цього місця.';
 e('start').hidden=playing;e('listen').hidden=!playing;e('next').hidden=!solved&&!finished;e('next').textContent=finished?'Грати ще':i===rounds.length-1?'Завершити':'Далі';
 e('listen').textContent=solved&&!finished?'🔊 Повторити':'🔊 Послухати';
 e('furniture').innerHTML=finished?'':svg(kind);e('spots').replaceChildren();
 if(!playing||finished){const b=document.createElement('span');b.className='ghost'+(finished?' done':'');b.textContent=finished?'🧸⭐':'🧸';b.setAttribute('aria-hidden','true');e('spots').append(b);return;}
 for(const [id,x,y,label] of spotsByKind[kind]){
  const b=document.createElement('button');b.type='button';b.className='spot'+(id==='in'?' inside':'');b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');b.setAttribute('aria-label',label);
  b.textContent=solved&&id===key?'🧸':'🐾';b.disabled=solved;
  if(solved&&id===key)b.classList.add('good');b.addEventListener('click',()=>pick(id,b));e('spots').append(b);
 }
}
function pick(id,b){
 if(!playing||finished||solved)return;
 if(id!==rounds[i][1]){b.classList.add('try');e('feedback').textContent=phrases.retry;speak('retry');return;}
 solved=true;e('feedback').textContent='Молодець! '+rounds[i][3];draw();speak('good-'+i,true);
}
function begin(){i=0;playing=true;finished=false;solved=false;e('feedback').textContent='';draw();speak('ask-0')}
e('start').addEventListener('click',begin);
e('listen').addEventListener('click',()=>speak(finished?'finish':solved?'good-'+i:'ask-'+i,solved));
e('next').addEventListener('click',()=>{if(finished){begin();return;}if(!solved)return;if(i===rounds.length-1){finished=true;e('feedback').textContent=phrases.finish;draw();speak('finish',true);return;}i++;solved=false;e('feedback').textContent='';draw();speak('ask-'+i)});
e('sound').addEventListener('click',()=>{sound=!sound;e('sound').setAttribute('aria-pressed',String(sound));e('sound').textContent=sound?'🔊 Звук':'🔇 Тихо';if(!sound)silence();else speak(!playing?'intro':finished?'finish':solved?'good-'+i:'ask-'+i)});
draw();
