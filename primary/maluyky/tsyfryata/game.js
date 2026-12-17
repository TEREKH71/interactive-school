"use strict";
const $=id=>document.getElementById(id);
const names=["нуль","один","два","три","чотири","п’ять","шість","сім","вісім","дев’ять"];
const colors=["#dedfff","#ffe3a0","#c7f1d7","#ffd5e2","#ceeaff"];
const pictures=["","🍎","🍐","🍓","🍊","🍒","🍋","🍇","🍉","🥝"];
let mode="learn", wide=false, target=null, last=null, choices=[], solved=false, wins=0, finished=false;
let currentAudio=null, token=0;
const bank={};
function stop(){
  token++;
  if(currentAudio){currentAudio.pause();currentAudio=null;}
  window.speechSynthesis?.cancel();
  $("sound-note").hidden=true;
}
function media(key){return bank[key]||(bank[key]=new Audio("audio/"+key+".mp3"));}
function speak(key,number){
  stop(); const stamp=token;
  const fallback=()=>{
    if(stamp!==token)return;
    const synth=window.speechSynthesis;
    const voice=synth?.getVoices().find(v=>/^uk(?:[-_]|$)/i.test(v.lang));
    if(voice && typeof SpeechSynthesisUtterance!=="undefined"){
      const msg=new SpeechSynthesisUtterance(key.startsWith("find")?"Знайди цифру "+names[number]:names[number]);
      msg.voice=voice;msg.lang="uk-UA";msg.rate=.86;
      msg.onerror=()=>{if(stamp===token)quiet();};synth.speak(msg);
    }else{quiet();}
  };
  try{
    const a=media(key);currentAudio=a;a.currentTime=0;
    a.play()?.catch(fallback);
  }catch{fallback();}
}
function quiet(){
  $("sound-note").textContent="Не вдалося відтворити звук. Перевірте гучність і спробуйте ще раз.";
  $("sound-note").hidden=false;
}
const values=()=>wide?[0,1,2,3,4,5,6,7,8,9]:[1,2,3,4,5];
function mix(list){
  const a=list.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a;
}
function paint(list){
  $("cards").classList.toggle("quiz",mode==="play");
  $("cards").replaceChildren(...list.map(n=>{
    const b=document.createElement("button"); b.type="button"; b.className="digit"; b.textContent=n;
    b.style.setProperty("--tile",colors[n%colors.length]); b.addEventListener("click",()=>choose(n,b)); return b;
  }));
}
function setMode(which){
  stop();mode=which;target=null;last=null;solved=false;wins=0;finished=false;
  $("learn").setAttribute("aria-pressed",String(which==="learn"));
  $("play").setAttribute("aria-pressed",String(which==="play"));
  $("listen-wrap").hidden=which==="learn";$("listen").disabled=false;
  $("listen-label").textContent="Послухати";
  $("next").hidden=true;$("picture").replaceChildren();$("feedback").textContent="";
  $("prompt").textContent=which==="learn"?"Торкнись цифри":"Яку цифру ти чуєш?";
  paint(which==="learn"?values():[]);progress();
}
function progress(){
  $("progress").hidden=mode==="learn";
  $("progress").textContent="★".repeat(wins)+"☆".repeat(5-wins);
  $("progress").setAttribute("aria-label","Знайдено "+wins+" із 5");
}
function round(){
  const pool=values();
  target=mix(pool.filter(n=>n!==last))[0];last=target;
  choices=mix([target,...mix(pool.filter(n=>n!==target)).slice(0,2)]);
  solved=false;$("next").hidden=true;$("feedback").textContent="";
  $("listen-label").textContent="Послухати ще раз";
  paint(choices);speak("find"+target,target);
}
function choose(n,b){
  if(mode==="learn"){
    for(const button of $("cards").children)button.classList.toggle("pick",button===b);
    $("picture").replaceChildren(...Array.from({length:n},()=>{const s=document.createElement("span");s.textContent=pictures[n];return s;}));
    $("feedback").textContent=n===0?"Нуль. Тут немає фруктів.":names[n][0].toUpperCase()+names[n].slice(1);
    speak("n"+n,n);return;
  }
  if(solved||target===null)return;
  if(n!==target){
    for(const button of $("cards").children)button.classList.toggle("retry",button===b);
    $("feedback").textContent="Спробуй ще раз!";
    speak("find"+target,target); return;
  }
  solved=true;wins++;finished=wins===5;progress();
  $("listen").disabled=true;
  for(const button of $("cards").children){button.classList.remove("retry");button.disabled=true;}
  b.classList.add("good");speak("n"+n,n);
  $("feedback").textContent=finished?"Усі 5 зірочок твої!":"Так! Ти знайшов цифру "+n+"!";
  $("next").textContent=finished?"Зіграти ще":"Наступна цифра";$("next").hidden=false;$("next").focus();
}
$("learn").addEventListener("click",()=>setMode("learn"));
$("play").addEventListener("click",()=>{setMode("play");round();});
$("listen").addEventListener("click",()=>target===null?round():speak("find"+target,target));
$("next").addEventListener("click",()=>{if(finished){wins=0;finished=false;progress();}$("listen").disabled=false;$("listen").focus();round();});
$("range").addEventListener("click",()=>{wide=!wide;$("range").setAttribute("aria-pressed",String(wide));$("range").textContent=wide?"Повернутися до 1–5":"Усі цифри: 0–9";setMode(mode);});
setMode("learn");

