'use strict';
const groups=['Жива природа','Нежива природа','Зроблене людиною'];
const items=[
 ['☁️','Хмара',1,'Хмара складається з краплин води або кристаликів льоду. Вона не є живою.',14,17],
 ['🦋','Метелик',0,'Метелик — жива тварина.',68,18],
 ['💡','Ліхтар',2,'Ліхтар виготовили люди, щоб освітлювати подвір’я.',88,39],
 ['🌳','Дерево',0,'Дерево — жива рослина. Воно росте й розвивається.',20,42],
 ['🪑','Лавка',2,'Лавку виготовили люди. Деревина природна, але сама лавка — виріб.',62,50],
 ['🌼','Квітка',0,'Квітка — частина живої рослини.',12,78],
 ['🪨','Камінь',1,'Камінь є в природі, але не живе й не росте як рослина.',33,73],
 ['💧','Калюжа',1,'Калюжа утворилася з води. Вода належить до неживої природи.',56,82],
 ['⚽','М’яч',2,'М’яч зробили люди для гри.',85,79]
];
let selected=-1, assigned=new Set(), tries=new Set();
function draw(){
 el('progress').textContent='Знахідки: '+assigned.size+' із '+items.length;
 el('objects').replaceChildren();
 for(let i=0;i<items.length;i++){
  const [icon,name,,,x,y]=items[i],b=make('button','object',icon);
  b.type='button';b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(i===selected));b.disabled=assigned.has(i);
  if(b.disabled)b.classList.add('done');b.addEventListener('click',()=>chooseObject(i));el('objects').append(b);
 }
 el('selected').textContent=assigned.size===items.length?'Молодець! Усі дев’ять знахідок розподілено.':selected>=0?items[selected][0]+' '+items[selected][1]+'. До якої групи належить?':'Обери нову знахідку на подвір’ї.';
 el('groups').replaceChildren();
 groups.forEach((g,j)=>{
  const b=make('button','',g);b.type='button';b.disabled=selected<0;
  if(tries.has(j))b.classList.add('try');
  b.addEventListener('click',()=>classify(j,b));el('groups').append(b);
 });
 el('stats').replaceChildren(...groups.map((g,j)=>make('span','',g+': '+items.filter((x,i)=>assigned.has(i)&&x[2]===j).length)));
 el('again').hidden=assigned.size!==items.length;
}
function chooseObject(i){if(assigned.has(i))return;selected=i;tries.clear();el('response').replaceChildren();draw();jump(el('groups'));}
function classify(j,b){
 if(selected<0||assigned.has(selected))return;
 const [,name,right,reason]=items[selected], yes=right===j;
 const r=el('response');r.className='response '+(yes?'good':'hint');
 r.replaceChildren(make('strong','',yes?'Молодець! '+name+' — '+groups[right].toLowerCase()+'.':'Спробуй ще.'),make('span','',yes?reason:'Подумай: чи цей об’єкт живе й росте, чи він неживий і є в природі, чи його виготовила людина?'));
 if(yes){assigned.add(selected);selected=-1;tries.clear();playPraise();draw();jump(r)}else{tries.add(j);b.classList.add('try');jump(r);}
}
el('again').addEventListener('click',()=>{selected=-1;assigned.clear();tries.clear();el('response').replaceChildren();draw();jump(el('yard'));});
draw();
