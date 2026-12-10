/** Rolling Planning .45. Read-only simulation, shared capacity, explicit single-proposal commit.
 * Uses the same local calendar/Clock-in and Time Theming rules as the workday. */
import {dayPlanBlocks,placeDayBlock} from './daily-planning-v48.js';
import {remainingTaskMinutes} from './proactive-planner-v47.js';
import {isActionAvailable,isTemplateTask,projectIsActive,dateIsValid} from './tasks.js';
import {intervals44,matches44,conflicts44,enabled44} from './time-theming-v059244.js';
import {localDay42,monday42,config42} from './dissertation-first-v059242.js';
const M=60000;
const shift=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const dateOK=d=>!!d&&dateIsValid(d);
export function effectiveDue45(state,t){const dates=[t.dueDate],seen=new Set();let id=t.projectId;while(id&&!seen.has(id)){seen.add(id);const p=state.projects?.[id];if(!p)break;if(p.kind==='project'||!p.kind)dates.push(p.dueDate);id=p.parentId;}return dates.filter(dateOK).sort()[0]||null;}
const overlap=(a,b)=>a.start<b.end&&b.start<a.end;
const minutes=(a,b)=>Math.max(0,Math.floor((b-a)/M));
function subtract(slots,start,end){return slots.flatMap(s=>!overlap(s,{start,end})?[s]:[...(s.start<start?[{...s,end:start}]:[]),...(end<s.end?[{...s,start:end}]:[])]);}
function permitted(state,task,slots,ids,limit){const result=[];for(const s of slots){if(s.day>limit||state.taskConflicts?.[task.id]||!isActionAvailable(state,task,s.day))continue;const zones=intervals44(state,s.day),cuts=[s.start,...zones.flatMap(z=>[z.start,z.end]).filter(t=>t>s.start&&t<s.end),s.end].sort((a,b)=>a-b);for(let i=0;i<cuts.length-1;i++){const start=cuts[i],end=cuts[i+1];if(end<=start||conflicts44(state,task,s.day,start,end,ids).length)continue;const preferred=zones.some(z=>z.theme!=='flex'&&z.start<=start&&end<=z.end&&matches44(state,task,z.theme,ids));const last=result.at(-1);if(last&&last.day===s.day&&last.end===start&&last.preferred===preferred)last.end=end;else result.push({day:s.day,start,end,preferred});}}return result;}
const dateLabel=d=>d.slice(8)+'.'+d.slice(5,7)+'.';
export function rollingModel45(state,contextFor,{now=new Date(),dissertationIds=new Set(),horizonDays=14,actualMinutes=null}={}){
 const today=localDay42(now),days=Array.from({length:Math.max(1,Math.min(28,horizonDays))},(_,i)=>shift(today,i)),through=days.at(-1),contexts=new Map(days.map(d=>[d,contextFor(d).forecast])),missing=days.filter(d=>contexts.get(d)?.status!=='ready'),provisional=days.filter(d=>contexts.get(d)?.workday?.provisional),all=dayPlanBlocks(state);
 const allTasks=Object.values(state.tasks||{}),parents=new Set(allTasks.filter(c=>c&&!c.archived&&!c.completed&&c.parentTaskId).map(c=>c.parentTaskId));
 const tasks=allTasks.filter(t=>t&&!t.completed&&!t.archived&&!isTemplateTask(state,t)&&(!t.projectId||projectIsActive(state,t.projectId))&&!parents.has(t.id));
 const active=new Map(tasks.map(t=>[t.id,t]));
 let slots=days.flatMap(day=>contexts.get(day)?.status==='ready'?(contexts.get(day).days?.find(d=>d.day===day)?.slots||[]).map(s=>({day,start:Math.ceil(Math.max(s.start,+now)/M)*M,end:s.end})).filter(s=>s.end-s.start>=5*M):[]).sort((a,b)=>a.start-b.start);
 const rawSlots=slots.map(s=>({...s}));
 for(const b of all)if(b.end>+now)slots=subtract(slots,b.start,b.end);
 const freeMinutes=slots.reduce((n,s)=>n+minutes(s.start,s.end),0);
 const valid=[],pending=[],unverified=[];
 for(const b of all){const t=active.get(b.taskId);if(!t||b.done)continue;const f=contexts.get(b.day),past=b.end<=+now;
  if(past){pending.push({...b,reason:'Liegen geblieben'});continue;}
  if(b.day>through)continue;
  if(f?.status!=='ready'){unverified.push(b);continue;}
  const start=Math.max(b.start,+now),covered=(f.days?.find(d=>d.day===b.day)?.slots||[]).some(s=>s.start<=start&&s.end>=b.end);
  const collision=all.some(x=>x.id!==b.id&&overlap(x,b));
  if(covered&&!collision&&!state.taskConflicts?.[t.id]&&isActionAvailable(state,t,b.day))valid.push(b);
  else if(b.start>=+now)pending.push({...b,reason:collision?'Überlappende Arbeitsblöcke':'Kalender / Arbeitsrahmen geändert'});
  else unverified.push(b); // active work is not automatically moved
 }
 const pendingBy=new Map();for(const b of pending){const a=pendingBy.get(b.taskId)||[];a.push(b);pendingBy.set(b.taskId,a);}
 const entries=tasks.map(t=>({t,due:effectiveDue45(state,t),rem:remainingTaskMinutes(t),dis:dissertationIds.has(t.projectId)})).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||Number(b.dis)-Number(a.dis)||Number(!!b.t.flagged)-Number(!!a.t.flagged)||String(a.t.id).localeCompare(String(b.t.id)));
 let working=state;const proposals=[],radar=[],unplaced=[];
 const propose=(entry,b,n,limit)=>{const {t,due}=entry;const windows=permitted(state,t,slots,dissertationIds,limit).sort((a,b)=>Number(b.preferred)-Number(a.preferred)||a.start-b.start);for(const w of windows){const start=Math.ceil(w.start/(5*M))*5*M;if(start+n*M>w.end)continue;const p={taskId:t.id,moveId:b?.id||null,day:w.day,start,minutes:n};try{const next=placeDayBlock(working,contexts.get(w.day),p,{now,idFactory:()=>`rp45-${t.id}`});working={...working,uiPreferences:{...working.uiPreferences,dailyPlanBlocks:next}};slots=subtract(slots,start,start+n*M);const row={...p,key:b?.id||`task:${t.id}`,title:t.title,originalDay:b?.firstPlannedDay||b?.day||t.plannedDate,previousDay:b?.day||t.plannedDate,reason:b?.reason||'Geplanter Tag verstrichen',due,late:!!due&&w.day>due,preferred:w.preferred,provisional:!!contexts.get(w.day)?.workday?.provisional};proposals.push(row);return row;}catch{/* stale estimate, defer, or placement constraint */}}return null;};
 for(const e of entries){const {t,due,rem}=e,overdue=!!due&&due<today,within=!!due&&due<=through,limit=due&&!overdue&&within?due:through;
  const credit=valid.filter(b=>b.taskId===t.id&&b.day<=limit).reduce((n,b)=>n+minutes(Math.max(b.start,+now),b.end),0);
  let need=rem===null?null:Math.max(0,rem-credit),moved=0;
  const available=days.some(d=>d<=limit&&!state.taskConflicts?.[t.id]&&isActionAvailable(state,t,d));
  for(const b of pendingBy.get(t.id)||[]){const p=available?propose(e,b,b.minutes,limit):null;if(p)moved+=p.minutes;else unplaced.push({key:b.id,title:t.title,day:b.day,minutes:b.minutes,reason:b.reason});}
  // Soft planned dates without any outstanding block can receive one small, explicit proposal.
  if(available&&dateOK(t.plannedDate)&&t.plannedDate<today&&rem!==null&&rem>=5&&!all.some(b=>b.taskId===t.id&&!b.done)&&!proposals.some(p=>p.taskId===t.id)){const p=propose(e,null,Math.min(60,rem),limit);if(p)moved+=p.minutes;}
  if(!due)continue;
  if(need!==null)need=Math.max(0,need-moved);
  let simulated=0;
  // Virtual reservations are shared by all tasks, never written. Earlier hard deadlines get first claim.
  if(within&&available&&need!==null&&need>0){for(const w of permitted(state,t,slots,dissertationIds,limit).sort((a,b)=>a.start-b.start)){if(simulated>=need)break;const start=Math.ceil(w.start/M)*M,n=Math.min(need-simulated,minutes(start,w.end));if(n<5)continue;slots=subtract(slots,start,start+n*M);simulated+=n;}}
  const deficit=need===null?null:Math.max(0,need-simulated),uncertain=missing.some(d=>d<=limit)||provisional.some(d=>d<=limit),blocked=!available;
  const status=overdue?'overdue':!within?'beyond':blocked?'blocked':rem===null?'estimate':deficit>0?(uncertain?'uncertain':'risk'):uncertain?'provisional':'covered';
  radar.push({taskId:t.id,title:t.title,due,remaining:rem,credit,moved,simulated,deficit:within?deficit:null,status,blocked,uncertain,latePlanned:valid.filter(b=>b.taskId===t.id&&b.day>due).reduce((n,b)=>n+b.minutes,0)});
 }
 for(const r of radar.filter(r=>r.status==='covered'&&r.remaining>r.credit)){const t=active.get(r.taskId),slack=permitted(state,t,slots,dissertationIds,r.due).reduce((n,w)=>n+minutes(w.start,w.end),0);if(slack<Math.max(30,Math.ceil((r.remaining-r.credit)*.2)))r.status='tight';}
 const weekEnd=shift(monday42(today),6);
 // Recompute unoccupied protected time separately, before virtual deadline reservations.
 let initialFree=rawSlots;for(const b of all)if(b.end>+now)initialFree=subtract(initialFree,b.start,b.end);
 const protectedFree=initialFree.filter(s=>s.day<=weekEnd).flatMap(s=>intervals44(state,s.day).filter(z=>z.theme==='dissertation').map(z=>({start:Math.max(s.start,z.start),end:Math.min(s.end,z.end)}))).reduce((n,r)=>n+minutes(r.start,r.end),0);
 const plannedResearch=valid.filter(b=>b.day<=weekEnd&&dissertationIds.has(active.get(b.taskId)?.projectId)).reduce((n,b)=>n+minutes(Math.max(b.start,+now),b.end),0),actual=Number.isFinite(actualMinutes)&&actualMinutes>=0?Math.floor(actualMinutes):null,target=config42(state).target*60;
 const researchGap=actual!==null&&dissertationIds.size&&enabled44(state)?Math.max(0,target-actual-plannedResearch-protectedFree):null;
 return {today,through,days,contexts,missing,provisional,freeMinutes,proposals,radar,unplaced,unverified,pendingCount:pending.length,themeEnabled:enabled44(state),dissertationSelected:dissertationIds.size>0,protectedFree,plannedResearch,actual,target,researchGap,budget:config42(state).reserved*60};
}
/** Only an exact current proposal can be accepted. Recalculate in the mutation callback. */
export function acceptRolling45(state,model,key,start,{now=new Date(),dissertationIds=new Set(),idFactory=()=>globalThis.crypto.randomUUID()}={}){
 const p=model.proposals.find(x=>x.key===key&&x.start===start);if(!p)throw Error('Vorschlag nicht mehr aktuell. Planung erneut prüfen.');
 if(conflicts44(state,state.tasks?.[p.taskId],p.day,p.start,p.start+p.minutes*M,dissertationIds).length)throw Error('Geschütztes Zeitfenster wurde geändert.');
 const next=placeDayBlock(state,model.contexts.get(p.day),p,{now,idFactory});
 const block=next.find(b=>b.taskId===p.taskId&&b.start===p.start&&b.day===p.day);
 if(!block)throw Error('Arbeitsblock nicht gefunden.');
 if(!p.moveId&&p.originalDay)block.firstPlannedDay=p.originalDay;
 return next;
}
const statusLabels={tight:'Wenig Zeitpuffer',overdue:'Überfällig',risk:'Kapazität reicht nicht',uncertain:'Kapazität unklar',blocked:'Nicht ausführbar / zurückgestellt',estimate:'Aufwand fehlt',beyond:'Außerhalb Vorschauhorizont',provisional:'Rechnerisch abdeckbar · vorläufig',covered:'Rechnerisch abdeckbar'};
export function rollingMarkup45(model,{h,time,duration,open=false}={}){
 const head=`<div class="rp45-head"><strong>Morning Review · Deadline Radar</strong><button type="button" class="wd37-mini" data-action="workday37-review" aria-expanded="${open}">${open?'Schließen':'Planung prüfen'}</button></div>`;
 if(!open||!model)return `<section class="rp45-panel">${head}</section>`;
 const m=model,risk=m.radar.filter(r=>['overdue','risk','uncertain','blocked','estimate','tight'].includes(r.status)||r.latePlanned>0);
 const row=r=>`<div class="rp45-row"><div><strong>${h(r.title)}</strong><small>Frist ${h(dateLabel(r.due))} · ${h(statusLabels[r.status])}${r.remaining===null?'':` · Rest ${h(duration(r.remaining))}`}${r.deficit>0?` · ${h(duration(r.deficit))} nicht untergebracht`:''}${r.latePlanned?` · ${h(duration(r.latePlanned))} nach Frist geplant`:''}</small></div></div>`;
 return `<section class="rp45-panel">${head}<small>${h(dateLabel(m.today))}–${h(dateLabel(m.through))} · ${m.days.length}-Tage-Vorschau ab heute · keine automatische Umbuchung</small><div class="rp45-metrics"><div><small>Kalenderfrei (bekannt)</small><b>${h(duration(m.freeMinutes))}</b></div><div><small>Offene Arbeitsblöcke</small><b>${m.pendingCount}</b></div><div><small>Fristen prüfen</small><b>${risk.length}</b></div></div>${m.missing.length||m.provisional.length?`<p class="wd37-warning">${m.missing.length} Tage ohne Abdeckung · ${m.provisional.length} Tage vorläufig. Keine Vorschläge für unbekannte Tage. <button type="button" class="text-link" data-action="workday38-refresh">Kalender aktualisieren</button></p>`:''}${m.themeEnabled?`<small>Diese Woche: ${h(duration(m.protectedFree))} noch frei in Dissertationsfenstern · Reservierungsziel ${h(duration(m.budget))}. ${!m.dissertationSelected?'Dissertationsprojekt zuordnen. ':''}Bereits verstrichene Zeit ist nicht enthalten.</small>${m.actual!==null&&m.dissertationSelected?`<small>Dissertation: ${h(duration(m.actual))} dokumentiert / ${h(duration(m.target))} Wochenziel · ${h(duration(m.plannedResearch))} künftige gültige Blöcke.</small>${m.researchGap>0?`<p class="wd37-warning">Im bekannten Plan fehlen ${h(duration(m.researchGap))} zum Wochenziel. Zusätzliche Forschungszeit prüfen; fehlende Zeiterfassung oder Kalenderabdeckung kann die Bilanz verändern.</p>`:''}`:''}`:'<small>Ideal Week nicht aktiv: Forschungszeit ist nicht durch Themenfenster geschützt.</small>'}<h3>Neuplanungsvorschläge · ${m.proposals.length}</h3>${m.proposals.slice(0,12).map(p=>`<div class="rp45-row"><div><strong>${h(p.title)}</strong><small>${h(p.reason)} · ${h(dateLabel(p.previousDay))} → ${h(dateLabel(p.day))} ${h(time(p.start))} · ${h(duration(p.minutes))}${p.late?' · nach Frist':p.preferred?' · passendes Thema':''}${p.provisional?' · vorläufig':''}</small></div><button type="button" class="wd37-mini" data-action="workday37-roll45" data-id="${h(p.key)}" data-step="${p.start}">Übernehmen</button></div>`).join('')||'<small>Keine sichere Neuplanung gefunden oder keine offenen Blöcke.</small>'}${m.proposals.length>12?'<small>Weitere Vorschläge nach Übernahme der ersten Einträge.</small>':''}${m.unplaced.length?`<details><summary>${m.unplaced.length} Blöcke ohne sicheren Vorschlag</summary>${m.unplaced.slice(0,30).map(p=>`<div class="rp45-row"><div><strong>${h(p.title)}</strong><small>${h(dateLabel(p.day))} · ${h(duration(p.minutes))} · ${h(p.reason)}</small></div></div>`).join('')}</details>`:''}${m.unverified.length?`<small>${m.unverified.length} laufende oder nicht prüfbare Blöcke bleiben unverändert.</small>`:''}<h3>Deadline Radar</h3>${risk.slice(0,10).map(row).join('')||'<small>Keine akute Warnung aus den bekannten Daten.</small>'}${risk.length>10?`<details><summary>Weitere ${risk.length-10} Warnungen</summary>${risk.slice(10).map(row).join('')}</details>`:''}${m.radar.length>risk.length?`<details><summary>Weitere Fristen · ${m.radar.length-risk.length}</summary>${m.radar.filter(r=>!risk.includes(r)).map(row).join('')}</details>`:''}<small>Schätzung mit gemeinsamer Kapazität, Aufgaben-/Projektfristen, bekannten Restaufwänden und Themenfenstern. Virtuelle Reservierungen sind keine gespeicherten Arbeitsblöcke. Keine Garantie für Abschluss oder unbekannte Verpflichtungen.</small></section>`;
}
