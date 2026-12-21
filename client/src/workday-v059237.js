import {ordered64,priority62,poolRow62,priorityFilters62} from './priority-control-v059262.js';
import {resizeHandle60} from './calendar-fluidity-v059260.js';
/** Workday: read-only model and rendering. All writes use the existing validated day-plan engine. */
import {dayPlanBlocks,dayCandidates,placeDayBlock} from './daily-planning-v48.js';
import {isAvailabilityBlock} from './capacity-engine-v44.js';
import {workdayAllDayBlocks238,workdayColumns238} from './workday-capacity-v059238.js';
import {isActionAvailable} from './tasks.js';
import {NEXT_ACTION_AREAS_235,nextActionArea235,nextActionAreaLabel235,nextActionLabels240} from './next-action-organization-v059235.js';
import {enabled44,themeLayers44,matches44,conflicts44,intervals44} from './time-theming-v059244.js';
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
export function workdayModel237(state,forecast,day,events=[],now=new Date(),ownIds=null,{skipCarry=false,dissertationIds=new Set()}={}){
 const all=dayPlanBlocks(state),blocks=all.filter(b=>b.day===day),free=workdayFree237(forecast,day,blocks,now);
 const available=t=>t&&!state?.taskConflicts?.[t.id]&&isActionAvailable(state,t,day);
 const past=skipCarry?[]:all.filter(b=>b.day<day&&b.end<now.getTime()&&!b.done&&available(state.tasks?.[b.taskId]));
 const carry=past.sort((a,b)=>a.start-b.start);
 const reservedByTask=new Map(),plannedIds=new Set();for(const b of all){plannedIds.add(b.taskId);if(!b.done)reservedByTask.set(b.taskId,(reservedByTask.get(b.taskId)||0)+b.minutes);}
 const candidates=dayCandidates(state,day,150,{forecast}).map(x=>{
  const reserved=reservedByTask.get(x.task.id)||0;
  const remaining=x.minutes===null?(plannedIds.has(x.task.id)?0:null):Math.max(0,x.minutes-Math.max(reserved,x.scheduled));
  return {...x,remaining,area:nextActionArea235(x.task,state)};
 }).sort((a,b)=>Number(!!b.due&&b.due<=day)-Number(!!a.due&&a.due<=day)||Number(b.area==='research')-Number(a.area==='research')||b.score-a.score);
 const rows=blocks.map(b=>({kind:'block',start:b.start,end:b.end,block:b}));
 const start=new Date(day+'T00:00:00'),end=new Date(start);end.setDate(end.getDate()+1);
 for(const e of events){
  if(!e||e.status==='cancelled'||(e.transparency==='transparent'&&!e.start?.date)||isAvailabilityBlock(e,forecast?.settings))continue;
  const a=Date.parse(e.start?.dateTime||(e.start?.date?e.start.date+'T00:00:00':'')),b=Date.parse(e.end?.dateTime||(e.end?.date?e.end.date+'T00:00:00':''));
  if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||a>=end.getTime()||b<=start.getTime())continue;
  rows.push({kind:'event',eventId:ownIds&&!ownIds.has(e.id)?null:e.id||null,start:Math.max(a,+start),end:Math.min(b,+end),allDay:!!e.start?.date,blocksTime:!forecast?.workday||!e.start?.date||workdayAllDayBlocks238(e,forecast.workday.explicit),title:ownIds&&!ownIds.has(e.id)?'Belegter Kalenderblock':e.summary||'Kalendertermin'});
 }
 for(const r of rows.filter(r=>r.kind==='block')){r.conflict=rows.some(e=>e.kind==='event'&&e.blocksTime&&e.start<r.end&&r.start<e.end);r.outside=!!forecast?.workday?.flexible&&r.end>+now&&!forecast.workday.windows.some(([a,b])=>r.start>=a&&r.end<=b);}
 rows.push(...free.map(s=>({...s,kind:'free'})));
 rows.sort((a,b)=>a.start-b.start||({event:0,block:1,free:2}[a.kind]-{event:0,block:1,free:2}[b.kind]));
 // Reuse the validated placement path, simulate sequential proposals without touching state.
 let working=state;const suggestions=[];
 for(const b of carry){
  const windows=workdayFree237(forecast,day,dayPlanBlocks(working,day),now);
  for(const s of windows){
   if(s.end-s.start<b.minutes*M)continue;
   const starts=[s.start,...intervals44(state,day).map(z=>z.end).filter(t=>t>s.start&&t+b.minutes*M<=s.end)];
   let placed=false;for(const start of starts){if(conflicts44(state,state.tasks?.[b.taskId],day,start,start+b.minutes*M,dissertationIds).length)continue;const p={taskId:b.taskId,moveId:b.id,day,start,minutes:b.minutes};
   try{const next=placeDayBlock(working,forecast,p,{now});working={...working,uiPreferences:{...working.uiPreferences,dailyPlanBlocks:next}};suggestions.push(p);placed=true;break;}catch{ /* no safe placement */ }}if(placed)break;
  }
 }
 return {day,rows,carry,candidates,suggestions,dissertationIds,forecast,workday:forecast?.workday||null,freeMinutes:free.reduce((n,s)=>n+Math.floor((s.end-s.start)/M),0),plannedMinutes:blocks.reduce((n,b)=>n+b.minutes,0),done:blocks.filter(b=>b.done||state.tasks?.[b.taskId]?.completed).length,blocks:blocks.length,ready:forecast?.status==='ready'};
}
/** Calendar-like geometry: true start/end positions, independent overlap columns,
 * and keyboard/touch/drag targets only inside validated free intervals. */
function calendarGrid238(state,model,{h,time,now,canMove,moveButton,overdue,compact=false}){
 const {day,rows,workday}=model,base=+new Date(day+'T00:00:00'),next=new Date(base);next.setDate(next.getDate()+1);
 const timed=rows.filter(r=>!r.allDay&&r.kind!=='free'),allDay=rows.filter(r=>r.allDay),free=rows.filter(r=>r.kind==='free');
 const windows=workday?.windows||[],intervals=[...timed,...free,...intervals44(state,day).filter(z=>z.theme!=='private'),...windows.map(([start,end])=>({start,end})),...(Number.isFinite(workday?.flexible?.cutoff)?[{start:workday.flexible.cutoff,end:workday.flexible.cutoff+M}]:[])];
 const hour=60*M,first=Math.max(base,Math.min(base+8*hour,...intervals.map(r=>Math.floor((r.start-base)/hour)*hour+base)));
 const last=Math.min(+next,Math.max(base+(enabled44(state)?20:18)*hour,...intervals.map(r=>Math.ceil((r.end-base)/hour)*hour+base)));
 const scale=compact?54:72,height=Math.max(1,(last-first)/hour)*scale;
 const pos=(a,b)=>`top:${(a-first)/hour*scale}px;height:${Math.max(1,(b-a)/hour*scale)}px`;
 const ticks=[];for(let t=first;t<last;t+=hour){const label=new Intl.DateTimeFormat('en-US',{hour:'numeric',hour12:true}).format(new Date(t));ticks.push(`<div class="wd38-hour" style="top:${(t-first)/hour*scale}px"><span>${h(label)}</span></div>`);}
 const zones=free.map(r=>{const starts=[r.start];for(let t=Math.ceil(r.start/(15*M))*15*M;t+5*M<=r.end;t+=15*M)if(t!==r.start)starts.push(t);return `<div class="wd38-free-zone" style="${pos(r.start,r.end)}" aria-label="Frei ${h(time(r.start))} bis ${h(time(r.end))}">${starts.map((t,i)=>`<button type="button" class="wd38-drop" style="top:${(t-r.start)/hour*scale}px;height:${((starts[i+1]||r.end)-t)/hour*scale}px" data-day-drop="${t}" data-action="workday37-place" data-step="${t}" aria-label="Um ${h(time(t))} einplanen" title="${h(time(t))} · hier einplanen"><span>＋ ${h(time(t))}</span></button>`).join('')}</div>`;}).join('');
 const cards=workdayColumns238(timed).map(r=>{
  const label=`${time(r.start)}–${time(r.end)}`,style=`${pos(r.start,r.end)};left:calc(${r.column/r.columns*100}% + 3px);width:calc(${100/r.columns}% - 6px)`;
  if(r.kind==='event')return r.eventId?`<button type="button" class="wd38-event wd37-fixed mi46-event" style="${style}" data-action="agenda-open" data-id="${h(r.eventId)}" title="${h(label+' · '+r.title)}" aria-label="${h(r.title)} · Agenda öffnen"><strong>${h(r.title)}</strong><small>${h(label)} · Fix</small></button>`:`<div class="wd38-event wd37-fixed" style="${style}" title="${h(label+' · '+r.title)}"><strong>${h(r.title)}</strong><small>${h(label)} · Fix</small></div>`;
  const b=r.block,t=state.tasks?.[b.taskId],done=b.done||t?.completed,title=t?.title||b.titleSnapshot||'Aufgabe nicht verfügbar';
  const target=Number(t?.progressTarget),current=Number(t?.progressCurrent??0),hasProgress=Number.isSafeInteger(target)&&target>0&&Number.isSafeInteger(current)&&current>=0;
  const progress=hasProgress?`<span class="wd104-progress"><span>${Math.min(current,target)}/${target}</span><progress max="${target}" value="${Math.min(current,target)}" aria-label="Fortschritt ${Math.min(current,target)} von ${target}"></progress></span>`:'';
  return `<div class="wd38-event wd37-block ${b.minutes<45?'wd38-short':''} ${done?'wd37-done':b.end<now.getTime()?'wd37-missed':''} ${!done&&(overdue(t)||r.conflict)?'wd37-overdue':''}" style="${style}" title="${h(label+' · '+title+(r.conflict?' · Kalenderkonflikt':r.outside?' · Außerhalb Arbeitsrahmen':''))}" draggable="${canMove(b)}" data-day-drag="${h(b.taskId)}" data-day-move="${h(b.id)}"><button type="button" class="wd38-block-open" data-action="workday-task-open" data-id="${h(b.taskId)}" aria-label="Aufgabe öffnen: ${h(title)}"><strong>${h(title)}</strong><small>${h(label)}${done?' · Erledigt':r.conflict?' · Konflikt':r.outside?' · Außerhalb Arbeitsrahmen':b.end<now.getTime()?' · Offen':''}</small>${progress}</button><div class="wd38-block-tools">${canMove(b)?`<button type="button" data-action="workday37-move" data-id="${h(b.id)}" aria-label="Verschieben" title="Verschieben">↕</button>`:''}<button type="button" data-action="daily-plan-done" data-id="${h(b.id)}" aria-label="${b.done?'Rückgängig':'Block erledigt'}" title="${b.done?'Rückgängig':'Block erledigt'}">${b.done?'↶':'✓'}</button><button type="button" data-action="daily-plan-remove" data-id="${h(b.id)}" aria-label="Entfernen" title="Entfernen">×</button></div>${canMove(b)&&b.end>+now?resizeHandle60(b,h):''}</div>`;
 }).join('');
 const markers=[['Clock-in',workday?.flexible?.clockIn,'start'],[workday?.flexible?.commuteMinutes===null?'19:00 Grenze':'Abfahrt',workday?.flexible?.cutoff,'end']].filter(([,t])=>Number.isFinite(t)&&t>=first&&t<last).map(([label,t,kind])=>`<div class="wd239-marker wd239-${kind}" style="top:${(t-first)/hour*scale}px"><span>${h(label)} ${h(time(t))}</span></div>`).join('');
 const nowLine=+now>=first&&+now<last?`<div class="wd38-now" style="top:${(+now-first)/hour*scale}px" title="Jetzt ${h(time(+now))}"></div>`:'';
 return `${allDay.length?`<div class="wd38-allday"><small>Ganztägig</small><div>${allDay.map(r=>r.eventId?`<button type="button" class="mi46-allday ${r.blocksTime?'wd38-absence':''}" data-action="agenda-open" data-id="${h(r.eventId)}">${h(r.title)}</button>`:`<span class="${r.blocksTime?'wd38-absence':''}" title="${h(r.title)}">${h(r.title)}</span>`).join('')}</div></div>`:''}<div class="wd38-calendar" style="height:${height}px"><div class="wd38-hours">${ticks.join('')}</div><div class="wd38-track" data-wd60-day="${day}" data-wd60-start="${first}" data-wd60-scale="${scale/60}">${windows.map(([a,b])=>`<div class="wd38-work-window" style="${pos(a,b)}" title="Arbeitszeit ${h(time(a))}–${h(time(b))}"></div>`).join('')}${themeLayers44(state,day,pos,h,{first,last})}${zones}${cards}${markers}${nowLine}</div></div>`;
}
/** Native touch picker: offer only starts accepted by the same placement engine. */
export function dayOptions50(state,model,selection,minutes,now=new Date()){
 if(!selection?.taskId||!model.ready)return [];
 const b=selection.moveId?dayPlanBlocks(state).find(x=>x.id===selection.moveId):null;
 const x=model.candidates.find(x=>x.task.id===selection.taskId);
 if(selection.moveId?!b:!x)return [];
 const n=b?b.minutes:x.remaining===null||x.remaining<5?Math.min(minutes,30):Math.min(minutes,x.remaining);
 const result=[];
 for(const r of model.rows.filter(r=>r.kind==='free')){
  const starts=[r.start];for(let t=Math.ceil(r.start/(15*M))*15*M;t+n*M<=r.end;t+=15*M)if(t!==r.start)starts.push(t);
  for(const start of starts){if(start+n*M>r.end)continue;try{
   placeDayBlock(state,model.forecast,{taskId:selection.taskId,moveId:selection.moveId||null,day:model.day,start,minutes:n},{now,idFactory:()=> 'preview-day50'});
   result.push({start,minutes:n,exception:conflicts44(state,state.tasks?.[selection.taskId],model.day,start,start+n*M,model.dissertationIds).length>0});
  }catch{/* stale or invalid targets are never offered */}}
 }
 return result.sort((a,b)=>Number(a.exception)-Number(b.exception)||a.start-b.start);
}
export function touchDuration50(minutes,selection){return selection?.moveId?'':`<label class="wd50-duration">Blockdauer<select data-wd50-duration>${[15,30,45,60,90,120,180,240,300,360].map(n=>`<option value="${n}" ${n===minutes?'selected':''}>${n} min</option>`).join('')}</select></label>`;}
function dayPicker50(state,model,selection,minutes,now,h,time){
 const options=dayOptions50(state,model,selection,minutes,now);
 return `<form id="wd50-place" class="wd50-picker">${touchDuration50(minutes,selection)}<label>Freie Startzeit<select name="target" required ${options.length?'':'disabled'}><option value="">${options.length?'Uhrzeit auswählen':'Kein passendes Zeitfenster'}</option>${options.map(o=>`<option value="${o.start}">${h(time(o.start)+' – '+time(o.start+o.minutes*M)+(o.exception?' · Themen-Ausnahme':''))}</option>`).join('')}</select></label><button type="submit" class="wd37-mini" ${options.length?'':'disabled'}>Einplanen</button></form>`;
}
export function workdayMarkup237(state,model,{h,time,duration,selection=null,minutes=60,showAll=false,area='all',priorityFilter='all',sortMode='manual',today=model.day,now=new Date(),reviewMarkup='',planning=false,mobileTasks=false,compact=false,expanded=false}={}){
 const {day,rows,carry,candidates,suggestions,ready}=model;
 const selected=selection?.moveId?dayPlanBlocks(state).find(b=>b.id===selection.moveId):null;
 const selectedTask=state.tasks?.[selection?.taskId];
 const moveButton=b=>`<button type="button" class="wd37-mini" data-action="workday37-move" data-id="${h(b.id)}" aria-pressed="${selection?.moveId===b.id}">Verschieben</button>`;
 const canMove=b=>!b.done&&!!state.tasks?.[b.taskId]&&isActionAvailable(state,state.tasks[b.taskId],day)&&!state.taskConflicts?.[b.taskId];
 const overdue=t=>t?.dueDate&&t.dueDate<today;
 return `<section class="wd37-shell wd49-shell ${expanded?'wd103-expanded':''}" aria-label="Mein Arbeitstag"><header class="wd37-header wd49-header"><h2>Mein Arbeitstag</h2><div class="wd49-controls"><button type="button" class="wd37-mini wd103-expand" data-action="workday-expand103" aria-pressed="${expanded}" aria-label="${expanded?'Arbeitstag verkleinern':'Arbeitstag vergrößern'}" title="${expanded?'Ansicht verkleinern':'Arbeitstag vergrößern'}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${expanded?'<path d="M8 3v5H3m13-5v5h5M3 16h5v5m8 0v-5h5"/>':'<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"/>'}</svg></button><button type="button" class="wd37-mini" data-action="workday37-view" data-id="day" aria-pressed="true">Tag</button><button type="button" class="wd37-mini" data-action="workday37-view" data-id="week" aria-pressed="false">Woche</button><button type="button" class="wd37-mini" data-action="workday37-planning49" aria-expanded="${planning}">${planning?'Planung schließen':'Planung'}</button><button type="button" class="wd37-mini wd49-mobile-toggle" data-action="workday37-pool49" aria-expanded="${mobileTasks}">${mobileTasks?'Schließen':'+ Aufgabe'}</button><button type="button" class="wd37-exit" data-action="workday37-toggle" aria-label="Arbeitstag beenden">×</button></div></header>
 ${planning?`<section class="wd49-planning" aria-label="Tagesplanung"> <div class="wd37-metrics"><div><small>${(enabled44(state)?'Kalenderfrei':'Noch frei')+(model.workday?.provisional?' · vorläufig':'')}</small><strong>${ready?duration(model.freeMinutes):'–'}</strong></div><div><small>Eingeplant</small><strong>${duration(model.plannedMinutes)}</strong></div></div>
 ${model.workday?`<div class="wd38-work-summary"><strong>${model.workday.explicit?h(model.workday.marker)+' · Arbeitszeit':'Standard-Arbeitszeit'}</strong><span>${model.workday.windows.map(([a,b])=>`${h(time(a))}–${h(time(b))}`).join(' · ')||'Kein Arbeitsfenster'}</span><small>${model.workday.sources.map(x=>`${h(x.name)}: ${x.covered?(x.fresh?'aktuell':'gespeichert'):'keine Tagesabdeckung'}`).join(' · ')}</small></div>`:''}
 ${model.workday?.flexible?`<details class="wd239-schedule"><summary><strong>${model.workday.flexible.clockIn!==null?'Clock-in '+h(time(model.workday.flexible.clockIn)):'Arbeitsrahmen anpassen'}</strong>${model.workday.flexible.home!==null?`<span>Zu Hause 19:00${model.workday.flexible.commuteMinutes===null?' · Heimfahrt noch einstellen':' · Abfahrt '+h(time(model.workday.flexible.cutoff))}</span>`:''}</summary><form id="wd239-schedule" data-day="${h(day)}"><label>Arbeitsende (optional)<input type="time" name="end" value="${h(model.workday.flexible.endTime)}"/></label><label>Heimfahrt (Min.)<input type="number" name="commute" min="0" max="180" step="1" placeholder="offen" value="${model.workday.flexible.commuteMinutes??''}"/></label><button type="submit" class="wd37-mini">Speichern</button><small>Leere Endzeit = Kalender + Clock-in. Mo–Do spätestens 19:00 abzüglich Heimfahrt. Fixe Termine bleiben sichtbar.</small></form></details>`:''}
 ${model.workday?.provisional?'<button type="button" class="text-link" data-action="workday38-refresh">Kalender aktualisieren</button>':''}${reviewMarkup}</section>`:''}
 ${!ready?'<p class="wd37-warning">Keine vollständige Kalenderabdeckung für diesen Tag. Termine bleiben sichtbar; neue Platzierungen sind gesperrt. <button type="button" class="text-link" data-tab="forecast">Kalender prüfen</button></p>':''}
 <div class="wd38-layout wd49-layout${mobileTasks?' wd49-pool-open':''}"><section class="wd37-candidates">${carry.length?`<section class="wd37-carry"><h3>↶ Offen aus früheren Tagen · ${carry.length}</h3>${carry.map(b=>{const t=state.tasks[b.taskId],p=suggestions.find(x=>x.moveId===b.id);return `<div class="wd37-carry-row ${overdue(t)?'wd37-overdue':''}" draggable="${canMove(b)}" data-day-drag="${h(b.taskId)}" data-day-move="${h(b.id)}"><div><strong>${h(t.title)}</strong><small>${h(b.day)} · ${b.minutes} min${overdue(t)?' · Deadline überfällig':''}</small></div>${p?`<button type="button" class="wd37-mini" data-action="workday37-accept" data-id="${h(b.id)}" data-step="${p.start}">${time(p.start)} übernehmen</button>`:''}${moveButton(b)}<button type="button" class="wd37-mini" data-action="daily-plan-remove" data-id="${h(b.id)}">Entfernen</button></div>`;}).join('')}</section>`:''}
 <div class="wd37-subhead"><h3>Next Actions</h3><label>Block <select id="wd37-duration">${[15,30,45,60,90,120,180,240,300,360].map(n=>`<option value="${n}" ${n===minutes?'selected':''}>${n} min</option>`).join('')}</select></label></div><div data-wd57-pool>${workdayPool57(state,model,{h,selection,showAll,area,today,priorityFilter,sortMode})}</div></section>
 <section class="wd37-timeline"><div class="wd37-subhead"><h3>Tageskalender${model.workday?.provisional?' <small title="Gespeicherte Kalenderdaten; neue Termine können fehlen.">· vorläufig</small>':''}</h3><div class="wd38-legend"><span>Termin</span><span>Arbeitsblock</span><span>Frei</span></div></div>${selectedTask?`<div class="wd37-selection"><span>${selected?'Verschieben':'Einplanen'}: <strong>${h(selectedTask.title)}</strong></span><button type="button" data-action="workday37-clear" aria-label="Auswahl aufheben">×</button></div>${dayPicker50(state,model,selection,minutes,now,h,time)}`:'<p class="wd37-hint">Aufgabe ziehen oder antippen, dann eine freie Startzeit wählen.</p>'}${calendarGrid238(state,model,{h,time,now,canMove,moveButton,overdue,compact})}</section></div></section>`;
}

/** Shared markup for full and scoped task-pool updates. */
export function workdayPool57(state,model,{h,selection=null,showAll=false,area='all',priorityFilter='all',sortMode='manual',today=model.day}={}){
 const {candidates,ready}=model;
 const filtered=ordered64(state,candidates.filter(x=>area==='all'||(area==='dissertation'?matches44(state,x.task,area,model.dissertationIds):x.area===area)),sortMode,x=>x.task.id).filter(x=>priorityFilter==='all'||priority62(state,x.task.id)===priorityFilter);
 const overdue=t=>t?.dueDate&&t.dueDate<today;
 return `<div class="wd37-filters">${[['all','Alle'],...(enabled44(state)||area==='dissertation'?[['dissertation','Dissertation']]:[]),...NEXT_ACTION_AREAS_235.filter(a=>a.id!=='general'||candidates.some(x=>x.area==='general')).map(a=>[a.id,a.label])].map(([id,label])=>`<button type="button" data-action="workday37-area" data-id="${id}" aria-pressed="${area===id}">${label}</button>`).join('')}</div>${priorityFilters62(priorityFilter,sortMode)}<div class="wd37-candidate-list">${filtered.slice(0,showAll?150:5).map(x=>poolRow62(state,x.task.id,`<button type="button" class="wd37-task ${overdue(x.task)?'wd37-overdue':x.task.plannedDate&&x.task.plannedDate<today?'wd37-missed':''}" draggable="${ready}" data-day-drag="${h(x.task.id)}" data-action="workday-task-open" data-id="${h(x.task.id)}"><strong>${h(x.task.title)}</strong><small>${h(nextActionAreaLabel235(x.area))}${nextActionLabels240(x.task).length?' · '+h(nextActionLabels240(x.task).map(t=>'#'+t).join(' ')):''} · ${x.remaining===null?'Aufwand offen':x.remaining===0?'Schätzung erreicht · weiter planbar':x.remaining+' min Rest'}${overdue(x.task)?' · Deadline überfällig':x.task.plannedDate&&x.task.plannedDate<today?' · Liegen geblieben':''}</small></button><button type="button" class="wd112-edit" data-action="workday37-pick" data-id="${h(x.task.id)}" aria-pressed="${selection?.taskId===x.task.id&&!selection?.moveId}" aria-label="Aufgabe einplanen: ${h(x.task.title)}" title="Zeitblock einplanen">＋</button>` ,h,sortMode)).join('')||'<small>Keine weiteren passenden Aufgaben.</small>'}</div>${filtered.length>5?`<button type="button" class="text-link" data-action="workday37-more">${showAll?'Weniger':`Weitere ${filtered.length-5}`} anzeigen</button>`:''}`;
}
