'use strict';
const scenes=[
 {place:'Надворі',story:'У тебе м’яч. Де можна пограти з друзями?',right:1,options:[
  ['🚗','На дорозі','Тут їдуть машини. Гратися на дорозі не можна.','street'],
  ['⚽','На майданчику подалі від дороги','Тут є місце для гри й не їздять машини.','park'],
  ['🅿️','На стоянці між машинами','Водій, який виїжджає зі стоянки, може не побачити дитину.','street']]},
 {place:'У школі',story:'На перерві ви хочете пострибати. Де краще це зробити?',right:2,options:[
  ['🪜','На сходах','На сходах можна впасти або завадити іншим пройти.','school'],
  ['💧','На щойно вимитій підлозі','Мокра підлога слизька. Тут легко послизнутися.','school'],
  ['🤸','У дозволеній учителем ігровій зоні','Тут достатньо місця, а вчитель дозволив рухливу гру.','school']]},
 {place:'Удома',story:'Ти хочеш скласти пазл. Де зручно й безпечно?',right:0,options:[
  ['🧩','За вільним столом','На столі є місце для пазла, і ніхто не перечепиться об деталі.','home'],
  ['🚪','На підлозі в проході','Хтось може наступити на деталі або перечепитися.','home'],
  ['🍲','Біля ввімкненої плити','Біля гарячої плити можна обпектися. Для гри обери інше місце.','home']]},
 {place:'Надворі',story:'Після дощу хочеться пограти у квача. Де краще?',right:2,options:[
  ['🚙','На виїзді з двору','Тут виїжджають машини, а водій не завжди бачить дітей.','street'],
  ['🛝','На мокрій гірці','Мокра поверхня слизька. Для квача тут немає безпечного місця.','park'],
  ['🌳','На сухій рівній галявині без машин','На сухій рівній галявині легше бігати, якщо вона далеко від машин.','park']]},
 {place:'У школі',story:'Хочеться пограти в настільну гру на перерві. Де розкласти картки?',right:1,options:[
  ['🚪','У дверному проході','Прохід має бути вільним, щоб люди могли безпечно пройти.','school'],
  ['🎲','За вільним столом у класі з дозволу вчителя','Гра не заважає проходити, а картки не опиняться під ногами.','school'],
  ['🪟','На підвіконні біля відчиненого вікна','Біля відчиненого вікна можна втратити рівновагу. Обери стіл.','school']]},
 {place:'Удома',story:'Де можна будувати вежу з кубиків?',right:0,options:[
  ['🧱','На килимі у вільному куточку кімнати','На килимі можна розкласти кубики так, щоб вони не заважали проходу.','home'],
  ['🪜','На сходинках','Кубики на сходах можуть спричинити падіння.','home'],
  ['🪟','На високому підвіконні','На підвіконня не потрібно залазити заради гри. Для кубиків підійде килим.','home']]}
];
const palette={street:['#d6e7f4','#8c9eaa'],park:['#d5f1fb','#aad691'],school:['#e8e2fa','#d9bed7'],home:['#f9eac6','#e7c28f']};
const svg=([icon,,,kind])=>{
 const [wall,ground]=palette[kind];
 const scene=kind==='street'?'<path d="M0 108h320" stroke="#fff9d5" stroke-width="5" stroke-dasharray="26 12"/>':kind==='park'?'<circle cx="48" cy="39" r="15" fill="#ffd06c"/><path d="M0 80Q90 55 165 82T320 76V130H0Z" fill="'+ground+'"/>':'<rect x="30" y="24" width="52" height="47" rx="5" fill="#f8ffff" stroke="#aabfc1" stroke-width="3"/><path d="M56 24v47M30 48h52" stroke="#aabfc1" stroke-width="3"/>';
 return '<svg class="illustration" viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="130" fill="'+wall+'"/><rect y="80" width="320" height="50" fill="'+ground+'"/>'+scene+'<ellipse cx="177" cy="105" rx="53" ry="8" fill="#123c44" opacity=".12"/><text x="177" y="88" text-anchor="middle" font-size="64">'+icon+'</text></svg>';
};
let i=0,solved=false,finished=false;
function render(){
 const s=scenes[i],box=el('choices');
 el('progress').textContent=finished?'Усі ситуації розглянуто':'Ситуація '+(i+1)+' із '+scenes.length;
 el('story').textContent=finished?'Молодець! Тепер назви одне безпечне місце для гри біля своєї школи.':s.place+': '+s.story;
 el('next').hidden=!solved||finished;el('next').textContent=i===scenes.length-1?'Завершити':'Наступна ситуація';
 el('again').hidden=!finished;box.replaceChildren();
 if(finished){box.append(make('div','win','🏅'));return;}
 s.options.forEach((option,j)=>{
  const b=make('button','card');b.type='button';b.disabled=solved;
  b.innerHTML=svg(option);b.append(make('span','name',option[1]));
  if(solved&&j===s.right)b.classList.add('good');
  b.addEventListener('click',()=>pick(j,b));box.append(b);
 });
}
function pick(j,b){
 if(solved||finished)return;const s=scenes[i],yes=j===s.right;
 const feedback=el('response');feedback.className='response '+(yes?'good':'hint');
 feedback.replaceChildren(make('strong','',yes?'Молодець!':'Спробуй інше місце.'),make('span','',s.options[j][2]));
 if(yes){solved=true;playPraise();render();jump(el('next'));}else{b.classList.add('try');jump(feedback);}
}
el('next').addEventListener('click',()=>{if(!solved||finished)return;el('response').replaceChildren();if(i===scenes.length-1){finished=true;playPraise();}else{i++;solved=false;}render();jump(el('story'));});
el('again').addEventListener('click',()=>{i=0;solved=false;finished=false;el('response').replaceChildren();render();jump(el('story'));});
render();
