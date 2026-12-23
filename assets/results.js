/* Practice results only: client-side scores are not authoritative. */
(() => {
'use strict';
const pending = new Set(), saved = new Set();
window.PalmiraResults = Object.freeze({
 newAttempt(){return crypto.randomUUID();},
 async submit(endpoint, attempt) {
  const user = window.PalmiraAuth.current();
  if (!user || !user.id) throw Error('Спочатку увійдіть через Microsoft');
  const u = new URL(endpoint);
  if(u.protocol !== 'https:' || u.username || u.password || u.port || !/(^|\.)api\.powerplatform\.com$|(^|\.)logic\.azure\.com$/.test(u.hostname) || [...u.searchParams.keys()].some(k=>k.toLowerCase()==='sig')) throw Error('Потрібна авторизована адреса Microsoft без sig');
  const {attempt_id,subject,module,task,grade,score,max_score,duration_seconds,correct_answers,total_questions}=attempt;
  if(!/^[0-9a-f-]{36}$/i.test(attempt_id)||![subject,module,task].every(x=>typeof x==='string'&&x.length>0&&x.length<=200)||![score,max_score,duration_seconds,correct_answers,total_questions].every(Number.isFinite)||score<0||max_score<=0||score>max_score||duration_seconds<0||!Number.isInteger(correct_answers)||!Number.isInteger(total_questions)||correct_answers<0||total_questions<=0||correct_answers>total_questions) throw Error('Некоректні дані спроби');
  if(saved.has(attempt_id)||pending.has(attempt_id)) throw Error('Ця спроба вже надіслана або надсилається');
  pending.add(attempt_id);
  try {
   const token=await window.PalmiraAuth.token();
   if(window.PalmiraAuth.current()?.id!==user.id) throw Error('Обліковий запис змінився');
   const r=await fetch(u.href,{method:'POST',redirect:'error',credentials:'omit',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({student_id:user.id,student_name:user.name||user.username,grade:String(grade||''),subject,module,task,score,max_score,percentage:Math.round(score/max_score*10000)/100,duration_seconds,correct_answers,total_questions,attempt_id,mode:'practice'})});
   if(r.status!==200) throw Error('Збереження не підтверджено: HTTP '+r.status);
   const data=await r.json();
   if(data.success!==true) throw Error('Збереження не підтверджено');
   saved.add(attempt_id);
   return data;
  } finally {pending.delete(attempt_id);}
 }
});
})();
