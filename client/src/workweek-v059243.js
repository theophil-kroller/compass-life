import {ordered64,priority62,poolRow62,priorityFilters62} from './priority-control-v059262.js';
import {resizeHandle60} from './calendar-fluidity-v059260.js';
/** Weekly view of the existing personal day-plan engine. No new persistence or external writes. */
import {workdayModel237,touchDuration50} from './workday-v059237.js';
import {workdayColumns238} from './workday-capacity-v059238.js';
import {dayPlanBlocks,placeDayBlock} from './daily-planning-v48.js';
import {isActionAvailable} from './tasks.js';
import {NEXT_ACTION_AREAS_235,nextActionAreaLabel235,nextActionLabels240} from './next-action-organization-v059235.js';
import {config42,localDay42,monday42} from './dissertation-first-v059242.js';
import {enabled44,themeLayers44,themeEditor44,matches44,conflicts44,timeAt44,intervals44} from './time-theming-v059244.js';
const M=60000,DAY=86400000;
export const shiftWeekDay43=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*DAY).toISOString().slice(0,10);
export const weekDays43=day=>Array.from({length:7},(_,i)=>shiftWeekDay43(monday42(day),i));
const label=day=>new Intl.DateTimeFormat('de-AT',{weekday:'short',day:'numeric',month:'numeric'}).format(new Date(day+'T12:00:00'));
const dateLabel=day=>new Intl.DateTimeFormat('de-AT',{day:'numeric',month:'numeric',year:'numeric'}).format(new Date(day+'T12:00:00'));
const clock=(day,t)=>{const d=new Date(t);return localDay42(d)<day?0:localDay42(d)>day?1440:d.getHours()*60+d.getMinutes()+d.getSeconds()/60;};
const hourLabel=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
export function workweekModel43(state,anchor,contextFor,{now=new Date(),dissertationIds=new Set()}={}){
 const days=weekDays43(anchor),models=days.map(day=>{const {forecast,own}=contextFor(day);return {...workdayModel237(state,forecast,day,own,now,null,{skipCarry:true}),forecast};});
 const candidates=new Map(),today=localDay42(now);
 for(const m of models.filter(m=>m.ready&&m.day>=today))for(const x of m.candidates){
  const prev=candidates.get(x.task.id);if(prev)prev.availableDays.push(m.day);else candidates.set(x.task.id,{...x,availableDays:[m.day]});
 }
 const sorted=[...candidates.values()].sort((a,b)=>Number(!!b.due&&b.due<=days[6])-Number(!!a.due&&a.due<=days[6])||Number(b.area==='research')-Number(a.area==='research')||b.score-a.score||a.task.title.localeCompare(b.task.title,'de'));
 const blocks=dayPlanBlocks(state).filter(b=>days.includes(b.day));
 // Count union of dissertation block intervals, not overlapping legacy entries twice.
 let last=-Infinity,dissertationMinutes=0;
 for(const b of blocks.filter(b=>dissertationIds.has(state.tasks?.[b.taskId]?.projectId)&&!state.tasks[b.taskId].archived)){dissertationMinutes+=Math.max(0,b.end-Math.max(last,b.start))/M;last=Math.max(last,b.end);}
 return {anchor,days,models,dissertationIds,candidates:sorted,today,now,readyDays:models.filter(m=>m.ready).length,missing:models.filter(m=>!m.ready).map(m=>m.day),provisional:models.filter(m=>m.workday?.provisional).map(m=>m.day),freeMinutes:models.reduce((n,m)=>n+m.freeMinutes,0),plannedMinutes:models.reduce((n,m)=>n+m.plannedMinutes,0),done:models.reduce((n,m)=>n+m.done,0),blocks:blocks.length,dissertationMinutes,dissertationSelected:dissertationIds.size>0,budget:config42(state).reserved*60};
}
/** Use wall-clock coordinates for all columns, including weeks with a DST change. */
export function weekBounds43(model){
 let first=7*60,last=18*60;
 for(const m of model.models){
  // Availability and free slots may span midnight; only real timed entries
  // justify an earlier visible start. All-day reminders stay above the grid.
  for(const r of m.rows.filter(r=>!r.allDay&&r.kind!=='free'))first=Math.min(first,Math.floor(clock(m.day,r.start)/60)*60);
  for(const r of [...m.rows.filter(r=>!r.allDay),...(m.workday?.windows||[]).map(([start,end])=>({start,end}))])last=Math.max(last,Math.ceil(clock(m.day,r.end)/60)*60);
 }
 return {first:Math.max(0,first),last:Math.min(1440,last)};
}
export function weekTargetDay43(anchor,day,start){
 if(!Number.isSafeInteger(start)||!weekDays43(anchor).includes(day)||localDay42(new Date(start))!==day)throw Error('Das Zeitfenster gehört nicht zur angezeigten Woche.');
 return day;
}
/** Existing validation is also used for the accessible native time picker. */
export function weekPlacement43(state,model,selection,minutes,day,start){
 weekTargetDay43(model.anchor,day,start);
 const m=model.models.find(m=>m.day===day),b=selection?.moveId?dayPlanBlocks(state).find(b=>b.id===selection.moveId):null;
 const x=m?.candidates.find(x=>x.task.id===selection?.taskId);
 if(selection?.moveId&&!b||!selection?.moveId&&!x)throw Error('Aufgabe oder Arbeitsblock an diesem Tag nicht verfügbar.');
 const n=b?b.minutes:x.remaining===null?Math.min(minutes,30):Math.min(minutes,x.remaining);
 return {taskId:selection.taskId,moveId:selection.moveId||null,day,start,minutes:n};
}
function starts43(r){const a=[r.start];for(let t=Math.ceil(r.start/(15*M))*15*M;t+5*M<=r.end;t+=15*M)if(t!==r.start)a.push(t);return a;}
export function weekOptions43(state,model,selection,minutes){
 if(!selection?.taskId)return [];
 const options=[];
 for(const m of model.models)for(const r of m.rows.filter(r=>r.kind==='free'))for(const t of starts43(r)){
  try{const p=weekPlacement43(state,model,selection,minutes,m.day,t);placeDayBlock(state,m.forecast,p,{now:model.now,idFactory:()=> 'preview-week43'});options.push({day:m.day,start:t,exception:conflicts44(state,state.tasks?.[p.taskId],m.day,t,t+p.minutes*M,model.dissertationIds).length>0,preferred:intervals44(state,m.day).some(z=>z.theme!=='flex'&&z.start<=t&&t+p.minutes*M<=z.end&&matches44(state,state.tasks?.[p.taskId],z.theme,model.dissertationIds))});}catch{/* only valid targets offered */}
 }
 return options.sort((a,b)=>Number(a.exception)-Number(b.exception)||Number(b.preferred)-Number(a.preferred)||a.start-b.start);
}
function weekTrack43(state,m,model,bounds,{h,time}){
 const {first,last}=bounds,scale=1.2,day=m.day;
 const pos=(a,b)=>`top:${(clock(day,a)-first)*scale}px;height:${Math.max(1,(clock(day,b)-clock(day,a))*scale)}px`;
 const visibleStart=timeAt44(day,first),visibleEnd=timeAt44(day,last);
 const zones=m.rows.filter(r=>r.kind==='free'&&r.end>visibleStart&&r.start<visibleEnd).map(r=>({...r,start:Math.max(r.start,visibleStart),end:Math.min(r.end,visibleEnd)})).map(r=>{const starts=starts43(r);return `<div class="wd38-free-zone" style="${pos(r.start,r.end)}">${starts.map((t,i)=>`<button type="button" class="wd38-drop" style="top:${(clock(day,t)-clock(day,r.start))*scale}px;height:${Math.max(1,(clock(day,starts[i+1]||r.end)-clock(day,t))*scale)}px" data-day-drop="${t}" data-day="${day}" data-action="workday37-place" data-step="${t}" aria-label="${h(label(day))} ${h(time(t))} einplanen" title="${h(label(day))} ${h(time(t))}"><span>＋ ${h(time(t))}</span></button>`).join('')}</div>`;}).join('');
 const cards=workdayColumns238(m.rows.filter(r=>!r.allDay&&r.kind!=='free')).map(r=>{
  const span=`${time(r.start)}–${time(r.end)}`,style=`${pos(r.start,r.end)};left:calc(${r.column/r.columns*100}% + 2px);width:calc(${100/r.columns}% - 4px)`;
  if(r.kind==='event')return r.eventId?`<button type="button" class="wd38-event wd37-fixed mi46-event" style="${style}" data-action="agenda-open" data-id="${h(r.eventId)}" title="${h(span+' · '+r.title)}" aria-label="${h(r.title)} · Agenda öffnen"><strong>${h(r.title)}</strong><small>${h(span)} · Fix</small></button>`:`<div class="wd38-event wd37-fixed" style="${style}" title="${h(span+' · '+r.title)}"><strong>${h(r.title)}</strong><small>${h(span)} · Fix</small></div>`;
  const b=r.block,t=state.tasks?.[b.taskId],done=b.done||t?.completed,title=t?.title||b.titleSnapshot||'Aufgabe nicht verfügbar';
  const canMove=!done&&t&&!state.taskConflicts?.[b.taskId]&&model.models.some(x=>x.ready&&x.day>=model.today&&isActionAvailable(state,t,x.day));
  const status=done?'Erledigt':r.conflict?'Kalenderkonflikt':r.outside?'Außerhalb Arbeitsrahmen':b.end<+model.now?'Offen':'';
  return `<div class="wd38-event wd37-block ${done?'wd37-done':b.end<+model.now?'wd37-missed':''} ${!done&&(r.conflict||t?.dueDate&&t.dueDate<model.today)?'wd37-overdue':''}" style="${style}" title="${h(span+' · '+title+(status?' · '+status:''))}" draggable="${!!canMove}" data-day-drag="${h(b.taskId)}" data-day-move="${h(b.id)}"><div class="wd38-block-text"><strong>${h(title)}</strong><small>${h(span)}${status?' · '+h(status):''}</small></div><div class="wd38-block-tools">${canMove?`<button type="button" data-action="workday37-move" data-id="${h(b.id)}" aria-label="${h(title)} verschieben" title="Verschieben">↕</button>`:''}<button type="button" data-action="daily-plan-done" data-id="${h(b.id)}" aria-label="${h(title)} ${b.done?'rückgängig':'Block erledigt'}" title="${b.done?'Rückgängig':'Block erledigt'}">${b.done?'↶':'✓'}</button><button type="button" data-action="daily-plan-remove" data-id="${h(b.id)}" aria-label="${h(title)} Block entfernen" title="Entfernen">×</button></div>${canMove&&b.end>+model.now?resizeHandle60(b,h):''}</div>`;
 }).join('');
 const nowLine=day===model.today&&clock(day,+model.now)>=first&&clock(day,+model.now)<last?`<div class="wd38-now" style="top:${(clock(day,+model.now)-first)*scale}px" title="Jetzt ${h(time(+model.now))}"></div>`:'';
 return `<div class="wd38-track ww43-track${!m.ready?' ww43-unknown':''}" data-ww43-track="${day}" data-wd60-day="${day}" data-wd60-wall="${first}" data-wd60-scale="${scale}" style="height:${(last-first)*scale}px">${(m.workday?.windows||[]).filter(([a,b])=>b>visibleStart&&a<visibleEnd).map(([a,b])=>`<div class="wd38-work-window" style="${pos(Math.max(a,visibleStart),Math.min(b,visibleEnd))}" title="Arbeitszeit ${h(time(a))}–${h(time(b))}"></div>`).join('')}${themeLayers44(state,day,pos,h,{first:timeAt44(day,first),last:timeAt44(day,last)})}${zones}${cards}${nowLine}</div>`;
}
export function workweekMarkup43(state,model,{h,time,duration,selection=null,minutes=60,showAll=false,area='all',priorityFilter='all',sortMode='manual',themeEditor=null,reviewMarkup='',planning=false,mobileTasks=false}={}){
 const {days,models,today,anchor,candidates}=model,bounds=weekBounds43(model),selected=state.tasks?.[selection?.taskId];
 if(enabled44(state)){bounds.last=Math.max(bounds.last,20*60);for(const d of days)for(const z of intervals44(state,d).filter(z=>z.theme!=='private')){bounds.last=Math.max(bounds.last,Math.ceil(z.wallEnd/60)*60);}}
 const options=selected?weekOptions43(state,model,selection,minutes):[];
 const ticks=[];for(let t=bounds.first;t<bounds.last;t+=60)ticks.push(`<div class="wd38-hour" style="top:${(t-bounds.first)*1.2}px"><span>${hourLabel(t)}</span></div>`);
 const dayHead=models.map(m=>`<div class="ww43-dayhead${m.day===today?' ww43-today':''}${m.day===anchor?' ww43-selected':''}"><button type="button" data-action="workday37-open-day" data-id="${m.day}" title="Tagesansicht öffnen">${h(label(m.day))}</button><small>${m.ready?h(duration(m.freeMinutes))+' frei':'Keine Kalenderabdeckung'}${m.workday?.provisional?' *':''}</small></div>`).join('');
 const allDay=models.some(m=>m.rows.some(r=>r.allDay))?`<div class="ww43-allday-label">Ganztägig</div>${models.map(m=>`<div class="ww43-allday">${m.rows.filter(r=>r.allDay).map(r=>r.eventId?`<button type="button" class="mi46-allday ${r.blocksTime?'wd38-absence':''}" data-action="agenda-open" data-id="${h(r.eventId)}">${h(r.title)}</button>`:`<span class="${r.blocksTime?'wd38-absence':''}" title="${h(r.title)}">${h(r.title)}</span>`).join('')}</div>`).join('')}`:'';
 return `<section class="wd37-shell ww43-shell wd49-shell" aria-label="Meine Woche"><header class="wd37-header wd49-header"><h2>Mein Arbeitstag</h2><div class="wd49-controls"><button type="button" class="wd37-mini" data-action="workday37-view" data-id="day" aria-pressed="false">Tag</button><button type="button" class="wd37-mini" data-action="workday37-view" data-id="week" aria-pressed="true">Woche</button><button type="button" class="wd37-mini" data-action="workday37-planning49" aria-expanded="${planning}">${planning?'Planung schließen':'Planung'}</button><button type="button" class="wd37-mini wd49-mobile-toggle" data-action="workday37-pool49" aria-expanded="${mobileTasks}">${mobileTasks?'Schließen':'+ Aufgabe'}</button><button type="button" class="wd37-exit" data-action="workday37-toggle" aria-label="Arbeitstag beenden">×</button></div></header>
 ${planning?`<section class="wd49-planning" aria-label="Wochenplanung">
 <div class="wd37-metrics ww43-metrics"><div><small>${enabled44(state)?'Kalenderfrei':'Noch frei'}${model.missing.length?' · bekannte Tage':''}</small><strong>${model.readyDays?h(duration(model.freeMinutes)):'–'}</strong></div><div><small>Eingeplant · ganze Woche</small><strong>${h(duration(model.plannedMinutes))}</strong></div><div><small>Dissertation · geplant / Budget</small><strong>${model.dissertationSelected?h(duration(model.dissertationMinutes))+' / '+h(duration(model.budget)):'–'}</strong>${!model.dissertationSelected?'<small>Projekt in Research First zuordnen</small>':''}</div></div>
 ${model.missing.length||model.provisional.length?`<p class="wd37-warning">${model.missing.length?`Keine Kalenderabdeckung: ${h(model.missing.map(label).join(', '))}. Dort keine neuen Blöcke. `:''}${model.provisional.length?'* Gespeicherte oder unvollständige Kalenderquellen: Planung vorläufig. ':''}<button type="button" class="text-link" data-action="workday38-refresh">Kalender aktualisieren</button></p>`:''}
 ${reviewMarkup}
 ${themeEditor44(state,model,{h,duration,editor:themeEditor})}</section>`:''}
 <div class="wd38-layout wd49-layout${mobileTasks?' wd49-pool-open':''}"><section class="wd37-candidates ww43-candidates"><div class="wd37-subhead"><h3>Next Actions · Woche</h3><label>Block <select id="wd37-duration">${[15,30,45,60,90,120].map(n=>`<option value="${n}" ${n===minutes?'selected':''}>${n} min</option>`).join('')}</select></label></div><div data-wd57-pool>${workweekPool57(state,model,{h,selection,showAll,area,today,priorityFilter,sortMode})}</div></section>
 <section class="wd37-timeline ww43-timeline"><div class="wd37-subhead"><h3>Wochenkalender</h3><div class="wd38-legend"><span>Termin</span><span>Arbeitsblock</span><span>Frei</span></div></div>${selected?`<div class="wd37-selection"><span>${selection.moveId?'Verschieben':'Einplanen'}: <strong>${h(selected.title)}</strong></span><button type="button" data-action="workday37-clear" aria-label="Auswahl aufheben">×</button></div><form id="ww43-place" class="ww43-picker">${touchDuration50(minutes,selection)}<label>Freie Startzeit<select name="target" required ${options.length?'':'disabled'}><option value="">${options.length?'Tag und Uhrzeit auswählen':'Kein passendes Zeitfenster'}</option>${options.map(o=>`<option value="${o.start}" data-day="${o.day}">${h(label(o.day)+' · '+time(o.start)+(o.exception?' · Themen-Ausnahme':o.preferred?' · passendes Thema':''))}</option>`).join('')}</select></label><button type="submit" class="wd37-mini" ${options.length?'':'disabled'}>Einplanen</button></form>`:'<p class="wd37-hint">Aufgabe ziehen oder antippen und freie Startzeit wählen. Tageskopf öffnet den Arbeitstag.</p>'}<div class="ww43-scroll" tabindex="0" aria-label="Wochenkalender horizontal scrollbar"><div class="ww43-grid"><div class="ww43-corner">Zeit</div>${dayHead}${allDay}<div class="wd38-hours ww43-hours" style="height:${(bounds.last-bounds.first)*1.2}px">${ticks.join('')}</div>${models.map(m=>weekTrack43(state,m,model,bounds,{h,time})).join('')}</div></div></section></div></section>`;
}

/** Shared markup for full and scoped task-pool updates. */
export function workweekPool57(state,model,{h,selection=null,showAll=false,area='all',priorityFilter='all',sortMode='manual',today=model.today}={}){
 const {candidates}=model;
 const filtered=ordered64(state,candidates.filter(x=>area==='all'||(area==='dissertation'?matches44(state,x.task,area,model.dissertationIds):x.area===area)),sortMode,x=>x.task.id).filter(x=>priorityFilter==='all'||priority62(state,x.task.id)===priorityFilter);
 return `<div class="wd37-filters">${[['all','Alle'],...(enabled44(state)||area==='dissertation'?[['dissertation','Dissertation']]:[]),...NEXT_ACTION_AREAS_235.filter(a=>a.id!=='general'||candidates.some(x=>x.area==='general')).map(a=>[a.id,a.label])].map(([id,l])=>`<button type="button" data-action="workday37-area" data-id="${id}" aria-pressed="${area===id}">${h(l)}</button>`).join('')}</div>${priorityFilters62(priorityFilter,sortMode)}<div class="wd37-candidate-list">${filtered.slice(0,showAll?150:5).map(x=>poolRow62(state,x.task.id,`<button type="button" class="wd37-task ${x.task.dueDate&&x.task.dueDate<today?'wd37-overdue':x.task.plannedDate&&x.task.plannedDate<today?'wd37-missed':''}" draggable="true" data-day-drag="${h(x.task.id)}" data-action="workday37-pick" data-id="${h(x.task.id)}" aria-pressed="${selection?.taskId===x.task.id&&!selection?.moveId}"><strong>${h(x.task.title)}</strong><small>${h(nextActionAreaLabel235(x.area))}${nextActionLabels240(x.task).length?' · '+h(nextActionLabels240(x.task).map(t=>'#'+t).join(' ')):''} · ${x.remaining===null?'Aufwand offen':x.remaining+' min Rest'}${x.availableDays[0]>today?' · ab '+h(label(x.availableDays[0])):''}</small></button>`,h,sortMode)).join('')||'<small>Keine weiteren passenden Aufgaben in dieser Woche.</small>'}</div>${filtered.length>5?`<button type="button" class="text-link" data-action="workday37-more">${showAll?'Weniger':`Weitere ${filtered.length-5}`} anzeigen</button>`:''}`;
}
