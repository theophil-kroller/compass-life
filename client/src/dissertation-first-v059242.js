/** Dissertation First: encrypted journal data, explicit output and capacity estimates.
 * No calendar writes, inferred scientific progress, or automatic task completion. */
import {researchBalance215} from './research-balance-v059215.js';
import {dayPlanBlocks} from './daily-planning-v48.js';
const DAY=86400000, M=60000;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validDay=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;
const diff=(a,b)=>Math.round((Date.parse(a+'T12:00Z')-Date.parse(b+'T12:00Z'))/DAY);
const shift=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*DAY).toISOString().slice(0,10);
export const localDay42=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const monday42=d=>shift(d,-((new Date(d+'T12:00Z').getUTCDay()+6)%7));
const dateLabel=d=>d?d.slice(8)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'–';
const hours=n=>Number(n).toLocaleString('de-AT',{maximumFractionDigits:1})+' h';
export const DEFAULT42=Object.freeze({deadline:'2028-12-31',curriculum:'2028-09-30',anchor:'2026-12-10',productiveWeeks:88,target:24,reserved:30,updatedAt:'2026-12-10T00:00:00.000Z'});
const stampOK=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const hourOK=n=>typeof n==='number'&&Number.isFinite(n)&&n>=.5&&n<=80&&Number.isInteger(n*2);
const configOK=c=>c&&validDay(c.deadline)&&(!c.curriculum||validDay(c.curriculum))&&validDay(c.anchor)&&Number.isInteger(c.productiveWeeks)&&c.productiveWeeks>=0&&c.productiveWeeks<=Math.min(520,Math.ceil(Math.max(0,diff(c.deadline,c.anchor))/7))&&hourOK(c.target)&&hourOK(c.reserved)&&c.reserved>=c.target&&stampOK(c.updatedAt);
const outcomeOK=r=>r&&typeof r.text==='string'&&r.text.length<=500&&typeof r.done==='boolean'&&stampOK(r.updatedAt)&&(!r.done||!!r.text.trim());
const keyOK=k=>/^[dw]:/.test(k)&&validDay(k.slice(2))&&(k[0]==='d'||monday42(k.slice(2))===k.slice(2));
function newer(a,b){if(!a)return b;if(!b)return a;const d=Date.parse(a.updatedAt)-Date.parse(b.updatedAt);return d>0?a:d<0?b:JSON.stringify(a)>=JSON.stringify(b)?a:b;}
export function mergeDissertation42(a,b){
 const config=newer(configOK(a?.config)?a.config:null,configOK(b?.config)?b.config:null),outcomes={};
 for(const k of [...new Set([...Object.keys(a?.outcomes||{}),...Object.keys(b?.outcomes||{})])].sort()){
  if(!keyOK(k))continue;const x=a?.outcomes?.[k],y=b?.outcomes?.[k],v=newer(outcomeOK(x)?x:null,outcomeOK(y)?y:null);if(v)outcomes[k]=v;
 }
 return {...(config?{config}:{}),outcomes};
}
export const config42=s=>configOK(s?.timeJournal?.dissertation42?.config)?s.timeJournal.dissertation42.config:DEFAULT42;
export function productive42(c,day,deadline=c.deadline){const base=Math.max(0,diff(c.deadline,c.anchor)),left=Math.max(0,diff(deadline,day));return base?Math.min(520,Math.ceil(left/7),Math.round(c.productiveWeeks*left/base)):0;}
const ensure=s=>{s.timeJournal??={entries:[],overrides:{}};s.timeJournal.dissertation42??={outcomes:{}};return s.timeJournal.dissertation42;};
const nextStamp=(old,now)=>new Date(Math.max(+now,old?Date.parse(old.updatedAt)+1:0)).toISOString();
export function saveConfig42(s,input,day,now=new Date()){
 if(!validDay(day))throw Error('Ungültiger Planungstag.');
 const old=config42(s),deadline=String(input.deadline||''),curriculum=String(input.curriculum||''),target=Number(input.target),reserved=Number(input.reserved),productiveWeeks=String(input.productiveWeeks??'').trim()===''?NaN:Number(input.productiveWeeks);
 const same=deadline===old.deadline&&productiveWeeks===productive42(old,day);
 const c={deadline,curriculum,anchor:same?old.anchor:day,productiveWeeks:same?old.productiveWeeks:productiveWeeks,target,reserved,updatedAt:nextStamp(old,now)};
 if(!configOK(c))throw Error('Bitte gültige Fristen, realistische produktive Wochen und ein Zeitbudget ≥ Wochenziel (0,5–80 h) eingeben.');
 ensure(s).config=c;return c;
}
export function saveOutcome42(s,key,input,day,now=new Date()){
 if(!validDay(day)||![`d:${day}`,`w:${monday42(day)}`].includes(key))throw Error('Der Zeitraum hat sich geändert. Bitte erneut öffnen.');
 const text=String(input.text??'').trim(),done=input.done===true||input.done==='on';
 if(text.length>500||(!text&&done))throw Error('Bitte ein konkretes Ergebnis (max. 500 Zeichen) eingeben.');
 const j=ensure(s);j.outcomes??={};const old=j.outcomes[key];
 return j.outcomes[key]={text,done,updatedAt:nextStamp(outcomeOK(old)?old:null,now)};
}
function plannedMinutes(s,ids,start,end){
 const rows=dayPlanBlocks(s).filter(b=>b.day>=start&&b.day<=end&&ids?.has(s.tasks?.[b.taskId]?.projectId)&&!s.tasks[b.taskId].archived).map(b=>[b.start,b.end]).sort((a,b)=>a[0]-b[0]);
 let total=0,last=-Infinity;for(const [a,b] of rows){total+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b);}return total/M;
}
export function dissertationModel42(s,day,balance,ids){
 const c=config42(s),start=monday42(day),end=shift(start,6),days=Math.max(0,diff(c.deadline,day)),weeks=productive42(c,day),curriculumDays=c.curriculum?diff(c.curriculum,day):null;
 const earlier=c.curriculum&&c.curriculum<c.deadline,earlyWeeks=earlier?productive42(c,day,c.curriculum):null;
 const actual=balance?.dissertation?.actual??researchBalance215(s,{now:new Date(day+'T23:59:59'),dissertationOnly:true,dissertationProjectIds:ids}).actual;
 const outcomes=s?.timeJournal?.dissertation42?.outcomes||{},daily=outcomes[`d:${day}`],weekly=outcomes[`w:${start}`];
 return {c,day,start,end,days,weeks,curriculumDays,earlyWeeks,actual:actual/60,planned:plannedMinutes(s,ids,start,end)/60,projectSelected:!!ids?.size,history:Object.entries(outcomes).filter(([k,r])=>keyOK(k)&&outcomeOK(r)&&r.text&&k!==`d:${day}`&&k!==`w:${start}`&&k.slice(2)<=day).sort(([a],[b])=>b.slice(2).localeCompare(a.slice(2))||a.localeCompare(b)).slice(0,30),daily:outcomeOK(daily)?daily:null,weekly:outcomeOK(weekly)?weekly:null};
}
export function dissertationProgress42(m,{compact=false}={}){const ratio=Math.max(0,Math.min(100,Math.round(m.actual/m.c.target*100)));return `<div class="df42-progress"><span><b>${hours(m.actual)} / ${hours(m.c.target)}</b> · ${compact?'erfasst · Woche':'Dissertationszeit diese Woche'}</span><div class="rb215-meter" role="progressbar" aria-label="Dokumentierte Dissertationszeit" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ratio}"><i style="width:${ratio}%"></i></div></div>`;}
export function countdown42(m){return `<div class="df42-countdown"><div class="df42-metrics"><div><strong>${m.weeks}</strong><small>produktive Wochen (geschätzt)</small></div><div><strong>${hours(m.weeks*m.c.target)}</strong><small>Kapazität beim Wochenziel</small></div><div><strong>${hours(m.c.reserved)}</strong><small>Budget / Woche</small></div></div><div class="df42-grid" role="img" aria-label="${m.weeks} geschätzte produktive Wochen bis ${dateLabel(m.c.deadline)}">${Array.from({length:m.weeks},()=>'<i aria-hidden="true"></i>').join('')}</div><small>${m.days} Kalendertage · Ziel ${dateLabel(m.c.deadline)}${m.days===0?' · Zieldatum erreicht oder überschritten':''}</small>${m.c.curriculum?`<small class="df42-frist">Curriculum 2019: ${dateLabel(m.c.curriculum)} · ${m.curriculumDays<0?'Frist verstrichen':m.curriculumDays+' Kalendertage'}${m.earlyWeeks!==null?' · ca. '+m.earlyWeeks+' produktive Wochen / '+hours(m.earlyWeeks*m.c.target):''}. Abschlussbedingungen klären.</small>`:''}</div>`;}
function outcomeForm42(m,type){const daily=type==='d',key=type+':'+(daily?m.day:m.start),row=daily?m.daily:m.weekly;return `<form class="df42-outcome" id="df42-outcome-${type}" data-id="${key}" data-df42-outcome="${key}"><label>${daily?'Heutiges Research Outcome':'Weekly Research Outcome'}<textarea name="text" rows="2" maxlength="500" placeholder="Konkretes Ergebnis / Definition of Done …">${esc(row?.text||'')}</textarea></label><label class="df42-check"><input type="checkbox" name="done" ${row?.done?'checked':''}> Ergebnis erreicht</label><button type="submit" class="secondary-btn">Speichern</button><small>${daily?dateLabel(m.day):dateLabel(m.start)+' – '+dateLabel(m.end)} · Leer speichern entfernt das Ziel.</small></form>`;}
export function dissertationDetail42(m){return `<div class="df42-detail"><div data-df42-progress>${dissertationProgress42(m)}</div><details data-r49-group="countdown"><summary>Countdown · ${m.weeks} produktive Wochen (geschätzt)</summary><div data-df42-countdown>${countdown42(m)}</div><p><strong>${hours(m.planned)}</strong> in Compass eingeplante Aufgabenblöcke${m.projectSelected?'':' · Dissertationsprojekt noch nicht zugeordnet'}. Budget ${hours(m.c.reserved)} ist eine Zielreservierung, keine tatsächliche Kalenderbuchung.</p><p>Gezählt werden abgeschlossene Zeitjournal-Einträge mit Dissertation, Doktorat, PhD, Doctoral oder Promotion in Titel/Projekt; Forschungsaktivitäten (Garmin / manuell) zählen bei ausdrücklichem Dissertationstitel oder Zuordnung zum gewählten Dissertationsprojekt. Allgemeine Forschung ohne diese Zuordnung zählt nicht. Fehlende Erfassung ist kein Nachweis fehlender Arbeit.</p></details><details data-r49-group="outcomes"><summary>Forschungsziele · Tag &amp; Woche</summary>${outcomeForm42(m,'d')}${outcomeForm42(m,'w')}</details>${m.history.length?`<details><summary>Outcome-Verlauf · letzte ${m.history.length} Einträge</summary><ul>${m.history.map(([k,r])=>`<li><small>${k[0]==='w'?'Woche ab ':''}${dateLabel(k.slice(2))} · ${r.done?'Erreicht':'Offen'}</small><br>${esc(r.text)}</li>`).join('')}</ul></details>`:''}<details data-df42-settings><summary>Dissertationsbudget &amp; Fristen einstellen</summary><form id="df42-config" data-id="${m.day}" data-df42-config><label>Abschlussziel<input type="date" name="deadline" required value="${esc(m.c.deadline)}"></label><label>Curriculum-Frist (optional)<input type="date" name="curriculum" value="${esc(m.c.curriculum)}"></label><label>Geschätzte produktive Wochen ab heute<input type="number" name="productiveWeeks" min="0" max="520" step="1" required value="${m.weeks}"></label><label>Realisierungsziel h/Woche<input type="number" name="target" min="0.5" max="80" step="0.5" required value="${m.c.target}"></label><label>Reservierungsbudget h/Woche<input type="number" name="reserved" min="0.5" max="80" step="0.5" required value="${m.c.reserved}"></label><button type="submit" class="secondary-btn">Speichern</button><small>Produktive Wochen werden proportional zum verbleibenden Kalenderzeitraum fortgeschrieben. Schätzung, keine garantierte Kapazität; keine rückwirkende Änderung deiner Forschungsdaten.</small></form></details><button type="button" class="text-link" data-action="research215-time">Zeitjournal öffnen / Dissertation zuordnen →</button></div>`;}
export function dissertationCompact42(m){return `<div class="df42-compact"><div class="r49-summary"><span class="r49-weeks">${m.weeks} produktive Wochen (geschätzt)</span><div data-df42-progress="compact">${dissertationProgress42(m,{compact:true})}</div></div><details class="df42-desktop" data-df42-grid><summary>Wochenraster</summary><div class="df42-grid" role="img" aria-label="${m.weeks} geschätzte produktive Wochen">${Array.from({length:m.weeks},()=>'<i aria-hidden="true"></i>').join('')}</div></details></div>`;}
