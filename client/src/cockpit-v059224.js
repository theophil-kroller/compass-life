/** Pure Today cockpit helpers. No calendar writes; ambiguous titles stay visible. */
import {dayPlanBlocks,placeDayBlock} from './daily-planning-v48.js';
import {isActionAvailable,isTemplateTask} from './tasks.js';
import {remainingTaskMinutes} from './proactive-planner-v47.js';
export const DEFAULT_COLLEAGUES224='rei, wid, gli';
export function colleagueCodes224(raw=DEFAULT_COLLEAGUES224){return [...new Set(String(raw).toLowerCase().split(/[\s,;]+/).filter(s=>/^[a-z]{3}$/.test(s)&&s!=='kro'))].slice(0,100);}
export function colleagueEvent224(e,codes=DEFAULT_COLLEAGUES224){const words=String(e?.summary||'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];return !words.includes('kro')&&colleagueCodes224(codes).some(c=>words.includes(c));}
export function partitionCalendar224(events,codes){const own=[],others=[];for(const e of events||[])(colleagueEvent224(e,codes)?others:own).push(e);return {own,others};}
/** Propose a move of an unfinished past block or a new block for a missed planned date.
 * Do not change deadlines, split tasks, book calendar events or assume missing coverage is free. */
function due224(s,t){const dates=[t.dueDate],seen=new Set();let id=t.projectId;while(id&&!seen.has(id)){seen.add(id);const p=s.projects?.[id];if(!p)break;if(p.kind==='project')dates.push(p.dueDate);id=p.parentId;}return dates.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)).sort()[0]||null;}
export function rollingSuggestions224(state,forecast,now=new Date(),limit=3){if(forecast?.status!=='ready')return [];const today=forecast.from,all=dayPlanBlocks(state),out=[];const tasks=Object.values(state?.tasks||{}).filter(t=>t&&!t.completed&&!t.archived&&!isTemplateTask(state,t)&&!state?.taskConflicts?.[t.id]&&isActionAvailable(state,t,today));tasks.sort((a,b)=>(due224(state,a)||'9999').localeCompare(due224(state,b)||'9999')||Number(!!b.flagged)-Number(!!a.flagged)||String(a.title).localeCompare(String(b.title),'de'));let working=state;for(const t of tasks){const blocks=all.filter(b=>b.taskId===t.id&&!b.done),past=blocks.filter(b=>b.end<now.getTime()),future=blocks.filter(b=>b.end>=now.getTime());if(future.length||(!past.length&&!(t.plannedDate&&t.plannedDate<today)))continue;const due=due224(state,t);if(due&&due<today)continue;const old=past[0],rem=remainingTaskMinutes(t),minutes=old?.minutes??rem;if(!Number.isInteger(minutes)||minutes<5||minutes>240)continue;let found=null;for(const slot of forecast.slots||[]){if(due&&slot.day>due)continue;let start=Math.max(slot.start,now.getTime());start=Math.ceil(start/300000)*300000;const active=dayPlanBlocks(working).filter(b=>b.id!==old?.id&&b.end>start&&b.start<slot.end);for(const b of active){if(start+minutes*60000<=b.start)break;if(start<b.end)start=b.end;}if(start+minutes*60000>slot.end)continue;const p={taskId:t.id,day:slot.day,start,minutes,moveId:old?.id??null};try{const next=placeDayBlock(working,forecast,p,{now,idFactory:()=>`proposal-${t.id}`});working={...working,uiPreferences:{...working.uiPreferences,dailyPlanBlocks:next}};found={...p,title:t.title};break;}catch{continue;}}if(found)out.push(found);if(out.length>=limit)break;}return out;}

/** Outlook calendar membership is explicit, never inferred from unknown titles. Google archive is primary-only. */
export function kroPrefix225(title){return /^\s*(?:kro(?=$|[^\p{L}\p{N}_])|\(\s*kro\s*\)|\[\s*kro\s*\])/iu.test(String(title??''));}
export function calendarChoices225(archive){const rows=new Map();for(const c of archive?.calendars||[])if(c?.id)rows.set(c.id,{id:c.id,name:c.name||'Outlook-Kalender'});for(const e of archive?.events||[]){if(e?.calendar_id&&!rows.has(e.calendar_id))rows.set(e.calendar_id,{id:e.calendar_id,name:'Outlook-Kalender '+String(e.calendar_id).slice(-8)});}return [...rows.values()];}
export function partitionCalendar225(events,personalIds=[]){const ids=new Set(Array.isArray(personalIds)?personalIds:[]),own=[],others=[];for(const e of events||[]){const outlook=e?.source==='outlook_local';const personal=!outlook||e.matchedGoogle233===true||ids.has(e.calendar_id)||(e.copyCalendarIds233||[]).some(id=>ids.has(id))||kroPrefix225(e.summary);(personal?own:others).push(e);}return {own,others};}

/** Display time range, not two appointments; preserve missing end and overnight date. */
export function calendarTimeRange234(event){
 const start=event?.start?.dateTime;if(!start)return 'Ganztägig';
 const a=new Date(start);if(!Number.isFinite(a.getTime()))return 'Termin';
 const fmt=new Intl.DateTimeFormat('de-AT',{hour:'2-digit',minute:'2-digit'}),dayFmt=new Intl.DateTimeFormat('de-AT',{day:'2-digit',month:'2-digit',year:'numeric'});
 const label=fmt.format(a),end=event?.end?.dateTime,b=new Date(end||NaN);
 if(!Number.isFinite(b.getTime())||b<=a)return label;
 return label+'–'+(dayFmt.format(a)===dayFmt.format(b)?'':dayFmt.format(b)+' ')+fmt.format(b);
}
