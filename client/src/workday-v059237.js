/** Workday: read-only model and rendering. All writes use the existing validated day-plan engine. */
import {dayPlanBlocks,dayCandidates,placeDayBlock} from './daily-planning-v48.js';
import {isAvailabilityBlock} from './capacity-engine-v44.js';
import {isActionAvailable} from './tasks.js';
import {nextActionArea235,nextActionAreaLabel235} from './next-action-organization-v059235.js';
const M=60000;
export function workdayFree237(forecast,day,blocks,now=new Date()){
 if(forecast?.status!=='ready')return [];
 const result=[];
 for(const slot of forecast.days?.find(d=>d.day===day)?.slots||[]){
  let cursor=Math.max(slot.start,now.getTime());
  for(const b of blocks.filter(b=>b.start<slot.end&&b.end>cursor).sort((a,b)=>a.start-b.start)){
   if(b.start>cursor)result.push({start:cursor,end:Math.min(b.start,slot.end)});
   cursor=Math.max(cursor,b.end);
  }
  if(cursor<slot.end)result.push({start:cursor,end:slot.end});
 }
 return result.map(s=>({...s,start:Math.ceil(s.start/(5*M))*5*M})).filter(s=>s.end-s.start>=5*M);
}
export function workdayModel237(state,forecast,day,events=[],now=new Date(),ownIds=null){
 const all=dayPlanBlocks(state),blocks=all.filter(b=>b.day===day),free=workdayFree237(forecast,day,blocks,now);
 const available=t=>t&&!state?.taskConflicts?.[t.id]&&isActionAvailable(state,t,day);
 const past=all.filter(b=>b.day<day&&b.end<now.getTime()&&!b.done&&available(state.tasks?.[b.taskId]));
 const carry=past.sort((a,b)=>a.start-b.start);
 const candidates=dayCandidates(state,day,150,{forecast}).map(x=>{
  const reserved=all.filter(b=>b.taskId===x.task.id&&!b.done).reduce((n,b)=>n+b.minutes,0);
  const remaining=x.minutes===null?(all.some(b=>b.taskId===x.task.id)?0:null):Math.max(0,x.minutes-Math.max(reserved,x.scheduled));
  return {...x,remaining,area:nextActionArea235(x.task,state)};
 }).filter(x=>x.remaining===null||x.remaining>=5).sort((a,b)=>Number(!!b.due&&b.due<=day)-Number(!!a.due&&a.due<=day)||Number(b.area==='research')-Number(a.area==='research')||b.score-a.score);
 const rows=blocks.map(b=>({kind:'block',start:b.start,end:b.end,block:b}));
 const start=new Date(day+'T00:00:00'),end=new Date(start);end.setDate(end.getDate()+1);
 for(const e of events){
  if(!e||e.status==='cancelled'||e.transparency==='transparent'||isAvailabilityBlock(e,forecast?.settings))continue;
  const a=Date.parse(e.start?.dateTime||(e.start?.date?e.start.date+'T00:00:00':'')),b=Date.parse(e.end?.dateTime||(e.end?.date?e.end.date+'T00:00:00':''));
  if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||a>=end.getTime()||b<=start.getTime())continue;
  rows.push({kind:'event',start:Math.max(a,+start),end:Math.min(b,+end),allDay:!!e.start?.date,title:ownIds&&!ownIds.has(e.id)?'Belegter Kalenderblock':e.summary||'Kalendertermin'});
 }
 for(const r of rows.filter(r=>r.kind==='block'))r.conflict=rows.some(e=>e.kind==='event'&&e.start<r.end&&r.start<e.end);
 rows.push(...free.map(s=>({...s,kind:'free'})));
 rows.sort((a,b)=>a.start-b.start||({event:0,block:1,free:2}[a.kind]-{event:0,block:1,free:2}[b.kind]));
 // Reuse the validated placement path, simulate sequential proposals without touching state.
 let working=state;const suggestions=[];
 for(const b of carry){
  const windows=workdayFree237(forecast,day,dayPlanBlocks(working,day),now);
  for(const s of windows){
   if(s.end-s.start<b.minutes*M)continue;
   const p={taskId:b.taskId,moveId:b.id,day,start:s.start,minutes:b.minutes};
   try{const next=placeDayBlock(working,forecast,p,{now});working={...working,uiPreferences:{...working.uiPreferences,dailyPlanBlocks:next}};suggestions.push(p);break;}catch{ /* no safe placement */ }
  }
 }
 return {day,rows,carry,candidates,suggestions,freeMinutes:free.reduce((n,s)=>n+Math.floor((s.end-s.start)/M),0),plannedMinutes:blocks.reduce((n,b)=>n+b.minutes,0),done:blocks.filter(b=>b.done||state.tasks?.[b.taskId]?.completed).length,blocks:blocks.length,ready:forecast?.status==='ready'};
}
export function workdayMarkup237(state,model,{h,time,duration,selection=null,minutes=60,showAll=false,area='all',today=model.day,now=new Date()}={}){
 const {day,rows,carry,candidates,suggestions,ready}=model;
 const selected=selection?.moveId?dayPlanBlocks(state).find(b=>b.id===selection.moveId):null;
 const selectedTask=state.tasks?.[selection?.taskId];
 const moveButton=b=>`<button type="button" class="wd37-mini" data-action="workday37-move" data-id="${h(b.id)}" aria-pressed="${selection?.moveId===b.id}">Verschieben</button>`;
 const canMove=b=>!b.done&&!!state.tasks?.[b.taskId]&&isActionAvailable(state,state.tasks[b.taskId],day)&&!state.taskConflicts?.[b.taskId];
 const overdue=t=>t?.dueDate&&t.dueDate<today;
 const filtered=candidates.filter(x=>area==='all'||x.area===area);
 return `<section class="wd37-shell" aria-label="Mein Arbeitstag"><header class="wd37-header"><div><small>RELAXED CONTROL</small><h2>Mein Arbeitstag</h2><p>${h(new Intl.DateTimeFormat('de-AT',{weekday:'long',day:'numeric',month:'long'}).format(new Date(day+'T12:00:00')))}</p></div><button type="button" class="wd37-exit" data-action="workday37-toggle">× Beenden</button></header>
 <div class="wd37-nav"><button type="button" data-action="workday37-day" data-id="-1" aria-label="Vorheriger Tag">‹</button><button type="button" data-action="reset-today">Heute</button><button type="button" data-action="workday37-day" data-id="1" aria-label="Nächster Tag">›</button><span>${model.done}/${model.blocks} Blöcke erledigt</span></div>
 <div class="wd37-metrics"><div><small>Noch frei</small><strong>${ready?duration(model.freeMinutes):'–'}</strong></div><div><small>Eingeplant</small><strong>${duration(model.plannedMinutes)}</strong></div></div>
 ${!ready?'<p class="wd37-warning">Kalender nicht ausreichend aktuell. Termine und gespeicherte Blöcke bleiben sichtbar; neue Zeitfenster sind gesperrt. <button type="button" class="text-link" data-tab="forecast">Kalender prüfen</button></p>':''}
 ${carry.length?`<section class="wd37-carry"><h3>↶ Offen aus früheren Tagen · ${carry.length}</h3>${carry.map(b=>{const t=state.tasks[b.taskId],p=suggestions.find(x=>x.moveId===b.id);return `<div class="wd37-carry-row ${overdue(t)?'wd37-overdue':''}" draggable="${canMove(b)}" data-day-drag="${h(b.taskId)}" data-day-move="${h(b.id)}"><div><strong>${h(t.title)}</strong><small>${h(b.day)} · ${b.minutes} min${overdue(t)?' · Deadline überfällig':''}</small></div>${p?`<button type="button" class="wd37-mini" data-action="workday37-accept" data-id="${h(b.id)}" data-step="${p.start}">${time(p.start)} übernehmen</button>`:''}${moveButton(b)}<button type="button" class="wd37-mini" data-action="daily-plan-remove" data-id="${h(b.id)}">Entfernen</button></div>`;}).join('')}</section>`:''}
 <section class="wd37-candidates"><div class="wd37-subhead"><h3>Next Actions</h3><label>Block <select id="wd37-duration">${[15,30,45,60,90,120].map(n=>`<option value="${n}" ${n===minutes?'selected':''}>${n} min</option>`).join('')}</select></label></div><div class="wd37-filters">${[['all','Alle'],['research','Forschung'],['teaching','Lehre'],['admin','Admin'],['private','Privat'],['general','Allgemein']].map(([id,label])=>`<button type="button" data-action="workday37-area" data-id="${id}" aria-pressed="${area===id}">${label}</button>`).join('')}</div><div class="wd37-candidate-list">${filtered.slice(0,showAll?150:5).map(x=>`<button type="button" class="wd37-task ${overdue(x.task)?'wd37-overdue':x.task.plannedDate&&x.task.plannedDate<today?'wd37-missed':''}" draggable="${ready}" data-day-drag="${h(x.task.id)}" data-action="workday37-pick" data-id="${h(x.task.id)}" aria-pressed="${selection?.taskId===x.task.id&&!selection?.moveId}"><strong>${h(x.task.title)}</strong><small>${h(nextActionAreaLabel235(x.area))} · ${x.remaining===null?'Aufwand offen':x.remaining+' min Rest'}${overdue(x.task)?' · Deadline überfällig':x.task.plannedDate&&x.task.plannedDate<today?' · Liegen geblieben':''}</small></button>`).join('')||'<small>Keine weiteren passenden Aufgaben.</small>'}</div>${filtered.length>5?`<button type="button" class="text-link" data-action="workday37-more">${showAll?'Weniger':`Weitere ${filtered.length-5}`} anzeigen</button>`:''}</section>
 <section class="wd37-timeline"><div class="wd37-subhead"><h3>Tagesverlauf</h3><small>Fixe Termine · Arbeitsblöcke · freie Zeit</small></div>${selectedTask?`<div class="wd37-selection"><span>${selected?'Verschieben':'Einplanen'}: <strong>${h(selectedTask.title)}</strong></span><button type="button" data-action="workday37-clear">×</button></div>`:'<p class="wd37-hint">Aufgabe ziehen oder antippen, dann eine freie Startzeit wählen.</p>'}
 ${rows.map(r=>{const label=r.allDay?'Ganztägig':`${time(r.start)}–${time(r.end)}`;if(r.kind==='event')return `<div class="wd37-row wd37-fixed"><span>${label}</span><div><strong>${h(r.title)}</strong><small>Fix · Kalender</small></div></div>`;if(r.kind==='block'){const b=r.block,t=state.tasks?.[b.taskId],done=b.done||t?.completed;return `<div class="wd37-row wd37-block ${done?'wd37-done':b.end<now.getTime()?'wd37-missed':''} ${!done&&(overdue(t)||r.conflict)?'wd37-overdue':''}" draggable="${canMove(b)}" data-day-drag="${h(b.taskId)}" data-day-move="${h(b.id)}"><span>${label}</span><div><strong>${h(t?.title||'Aufgabe nicht verfügbar')}</strong><small>${done?'Erledigt':b.end<now.getTime()?'Offen geblieben':'Geplant'} · ${b.minutes} min${b.rescheduleCount?' · neu geplant':''}${r.conflict&&!done?' · Kalenderkonflikt':''}</small><div class="wd37-actions">${canMove(b)?moveButton(b):''}<button type="button" class="wd37-mini" data-action="daily-plan-done" data-id="${h(b.id)}">${b.done?'Rückgängig':'✓ Block erledigt'}</button><button type="button" class="wd37-mini" data-action="daily-plan-remove" data-id="${h(b.id)}">Entfernen</button></div></div></div>`;}const times=[];for(let t=r.start;t+5*M<=r.end;t+=15*M)times.push(t);return `<div class="wd37-row wd37-free"><span>${label}</span><div><strong>Freies Zeitfenster</strong><div class="wd37-targets">${times.map(t=>`<button type="button" data-day-drop="${t}" data-action="workday37-place" data-step="${t}" aria-label="Um ${time(t)} einplanen">${time(t)}</button>`).join('')}</div></div></div>`;}).join('')||'<p class="wd37-hint">Keine Arbeitsblöcke oder freien Fenster für diesen Tag.</p>'}</section><p class="wd37-hint">Arbeitsblöcke sind persönliche Planung, keine Kalenderbuchung. Erledigte Blöcke schließen nicht automatisch die gesamte Aufgabe ab.</p></section>`;
}
