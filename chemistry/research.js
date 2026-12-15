"use strict";
const el=id=>document.getElementById(id);
const trials=JSON.parse(el("trials").textContent), trial=el("trial"), run=el("run"), result=el("result");
trial.addEventListener("change",()=>{run.disabled=trial.value==="";result.textContent="Натисни «Спостерігати» для обраного варіанта."});
run.addEventListener("click",()=>{
 if(trial.value==="")return;
 const [name,note,visual]=trials[Number(trial.value)];
 const title=document.createElement("strong");title.textContent=name;
 const detail=document.createElement("p");detail.textContent=note;
 result.replaceChildren(title,detail);
 const diagram=document.createElement("div");diagram.setAttribute("aria-hidden","true");result.append(diagram);
 if(Array.isArray(visual)){diagram.className="chips";for(const color of visual){const chip=document.createElement("span");chip.className="chip";chip.style.backgroundColor=color;diagram.append(chip)}}
 else{diagram.className="diagram";diagram.textContent=visual;}
});
el("save").addEventListener("click",()=>{
 const lines=[el("name").textContent,"Гіпотеза: "+el("hyp").value,""];
 trials.forEach(([name],i)=>lines.push(name,"  Спостереження: "+el("obs"+i).value,"  Пояснення: "+el("why"+i).value));
 lines.push("","Висновок: "+el("conclusion").value);
 const url=URL.createObjectURL(new Blob(["\ufeff",lines.join("\r\n")],{type:"text/plain;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="Хімія-8-дослідження-"+document.body.dataset.research+".txt";
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
});