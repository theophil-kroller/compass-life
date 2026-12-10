/** Local research time ledger. Existing completed records only; no new API or timer. */
const minute=60000;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('de-AT',{maximumFractionDigits:1});
const hours=n=>fmt(n/60)+' h';
const day=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const shift=(d,n)=>{const a=new Date(d);a.setDate(a.getDate()+n);return a;};
const midnight=d=>{const a=new Date(d);a.setHours(0,0,0,0);return a;};
const monday=d=>{const a=midnight(d);return shift(a,-((a.getDay()+6)%7));};
const tag=/\b(?:dissertation|doktorat|forschung|research|literaturreview|literaturrecherche|publikation|phd|doctoral|promotion)\b/iu;
const phdTag=/\b(?:dissertation|doktorat|phd|doctoral|promotion)\b/iu;
const validGoal=v=>v&&typeof v.updatedAt==='string'&&Number.isFinite(Date.parse(v.updatedAt))&&(v.minutes===null||Number.isInteger(v.minutes)&&v.minutes>=30&&v.minutes<=80*60);
export function researchGoal215(state){const v=state?.timeJournal?.researchGoal215;return validGoal(v)?v:null;}
export function mergeResearchGoal215(a,b){const x=validGoal(a)?a:null,y=validGoal(b)?b:null;if(!x)return y;if(!y)return x;const diff=Date.parse(x.updatedAt)-Date.parse(y.updatedAt);if(diff)return diff>0?x:y;return (x.minutes??-1)>=(y.minutes??-1)?x:y;}
export function setResearchGoal215(state,raw,now=new Date()){
 const s=String(raw??'').trim().replace(',','.');const n=s===''?null:Number(s);
 if(n!==null&&(!/^\d+(?:\.\d+)?$/.test(s)||!Number.isFinite(n)||n<.5||n>80||!Number.isInteger(n*2)))throw Error('Bitte 0,5–80 Stunden in halben Stunden eingeben oder das Feld leeren.');
 state.timeJournal??={entries:[],overrides:{}};
 const old=researchGoal215(state),ts=Math.max(+now,old?Date.parse(old.updatedAt)+1:0);
 return state.timeJournal.researchGoal215={minutes:n===null?null:n*60,updatedAt:new Date(ts).toISOString()};
}
function union(rows,from,to){let total=0,end=-Infinity;for(const [a,b] of rows.map(([s,e])=>[Math.max(s,from),Math.min(e,to)]).filter(([s,e])=>e>s).sort((a,b)=>a[0]-b[0]||a[1]-b[1])){total+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}return total/minute;}
export function researchBalance215(state,{activities=[],now=new Date(),watchStatus='unavailable',dissertationOnly=false,dissertationProjectIds=null}={}){
 const end=+now,start=monday(now),old=shift(start,-21),next=shift(start,7),research=[],work=[],journalResearch=[],activityResearch=[];
 const add=(a,b,isResearch,isWork,source)=>{a=Number(a);b=Number(b);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||a>=end||b<=+old||b-a>48*60*minute||b>end)return;if(isResearch){research.push([a,b]);(source==='activity'?activityResearch:journalResearch).push([a,b]);}if(isWork||isResearch)work.push([a,b]);};
 // Prefer newest record for duplicate IDs; overrides and tombstones are authoritative.
 const rows=new Map();for(const [source,list] of [['quick',state?.quickWorktime?.sessions],['manual',state?.timeJournal?.entries]])for(const e of Array.isArray(list)?list:[]){if(!e?.id)continue;const p=rows.get(e.id);if(!p||String(e.updatedAt||e.end||'')>=String(p.updatedAt||p.end||''))rows.set(e.id,{...e,category:e.category||(source==='quick'?'work':'other')});}
 for(const row of rows.values()){const e={...row,...state?.timeJournal?.overrides?.[row.id]};if(e.deleted||!e.start||!e.end)continue;const professional=e.category==='work',classified=(professional||e.category==='project')&&(dissertationOnly?phdTag:tag).test(`${e.project||''} ${e.title||''}`);add(Date.parse(e.start),Date.parse(e.end),classified,professional,'journal');}
 for(const a of activities){if(!a||a.deleted||a.finalized===false||a.category!=='Arbeit'||!Number.isFinite(a.durationMinutes)||a.durationMinutes<=0||a.durationMinutes>1440)continue;const s=Date.parse(a.startedAt);add(s,s+a.durationMinutes*minute,a.activityType==='Forschung'&&(!dissertationOnly||phdTag.test(a.title||'')||dissertationProjectIds?.has(a.projectId)),true,'activity');}
 const goal=researchGoal215(state)?.minutes??null;
 const weeks=Array.from({length:4},(_,i)=>{const s=shift(start,(i-3)*7),e=shift(s,7),to=Math.min(+e,end);return {start:day(s),end:day(shift(e,-1)),minutes:union(research,+s,to)};});
 const days=Array.from({length:7},(_,i)=>{const s=shift(start,i);return {day:day(s),minutes:union(research,+s,Math.min(+shift(s,1),end)),future:+s>end};});
 const actual=weeks.at(-1).minutes,total=union(work,+start,end),remaining=goal===null?null:Math.max(0,goal-actual),daysLeft=7-((now.getDay()+6)%7);
 return {start:day(start),end:day(shift(next,-1)),actual,total,share:total>0?actual/total:null,goal,remaining,daysLeft,perDay:remaining===null?null:remaining/daysLeft,weeks,days,watchStatus,journalMinutes:union(journalResearch,+start,end),activityMinutes:union(activityResearch,+start,end)};
}
export function researchSummary215(m){
 const ratio=m.goal===null?null:Math.min(100,Math.round(m.actual/m.goal*100));const max=Math.max(60,...m.weeks.map(w=>w.minutes),m.goal||0);
 const bars=m.weeks.map((w,i)=>`<div class="rb215-week${i===3?' current':''}"><time>${esc(w.start.slice(8)+'.'+w.start.slice(5,7)+'.')}</time><span class="rb215-rail"><i style="width:${(w.minutes/max*100).toFixed(2)}%"></i></span><strong>${hours(w.minutes)}</strong></div>`).join('');
 const labels=['Mo','Di','Mi','Do','Fr','Sa','So'];const daily=m.days.map((d,i)=>`<div class="rb215-day${d.future?' future':''}"><span>${labels[i]}</span><b>${d.future?'–':fmt(d.minutes/60)}</b></div>`).join('');
 const status=m.watchStatus==='complete'?'Garmin-Historie abgerufen':m.watchStatus==='recent'?'Garmin: zuletzt abgerufene Sessions, ggf. unvollständig':'Garmin-Daten derzeit nicht bestätigt';
 return `<div class="rb215-period">${esc(m.start)} – ${esc(m.end)} · Mo–So</div><div class="rb215-head"><strong>${hours(m.actual)}</strong><span>${m.goal===null?'Wochenziel noch nicht gesetzt':'von '+hours(m.goal)+' Wochenziel'}</span></div>${ratio===null?'':`<div class="rb215-meter" role="progressbar" aria-label="Forschungswochenziel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ratio}"><i style="width:${ratio}%"></i></div><p>${m.remaining>0?'Noch '+hours(m.remaining)+' dokumentierte Forschungszeit bis zum Ziel.':'Wochenziel in den erfassten Daten erreicht.'}${m.remaining>0?' Rechnerisch '+hours(m.perDay)+' pro verbleibendem Kalendertag (inkl. heute).':''}</p>`}<p>${m.share===null?'Keine zuordenbare Arbeitszeit erfasst.':fmt(m.share*100)+' % der erfassten Arbeits-/Forschungszeit'} · ${hours(m.total)} gesamt</p><small>${status} · dokumentierter Zwischenstand</small><div class="rb215-days" aria-label="Forschungsstunden je Wochentag">${daily}</div><details><summary>4 Wochen &amp; Messgrundlage</summary><div class="rb215-history">${bars}</div><p>Zeitjournal ${hours(m.journalMinutes)} · Aktivitäten ${hours(m.activityMinutes)}; Überschneidungen werden nur einmal gezählt. ${status}.</p><p>Nur abgeschlossene, ausdrücklich klassifizierte Forschungsintervalle. Im Zeitjournal: Forschung, Research, Dissertation, Doktorat, PhD, Literaturreview, Literaturrecherche oder Publikation in Titel/Projekt; in Aktivitäten: Tätigkeitsart Forschung. Allgemeine Arbeitszeit, Kalenderblocker und laufende Timer zählen nicht als Forschung. Fehlende Einträge bedeuten nicht, dass nicht gearbeitet wurde. Sessiondauer ist keine Messung der wissenschaftlichen Qualität.</p></details>`;
}
export function researchCard215(m){return `<section class="rb215-card" aria-label="Research &amp; Dissertation Balance"><header><span>RESEARCH &amp; DISSERTATION</span><strong>Forschungszeit · diese Woche</strong></header><div data-research215-summary>${researchSummary215(m)}</div><details${m.goal===null?' open':''}><summary>Wochenziel einstellen</summary><form data-research215-goal><label>Stunden pro Woche<input name="hours" type="number" min="0.5" max="80" step="0.5" inputmode="decimal" placeholder="z. B. 10" value="${m.goal===null?'':m.goal/60}"></label><button class="secondary-btn" type="submit">Speichern</button><small>Leer speichern entfernt das Ziel.</small></form></details><button type="button" class="text-link" data-action="research215-time">Zeitjournal öffnen / Forschung zuordnen →</button></section>`;}
