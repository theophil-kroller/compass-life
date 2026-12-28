/**
 * Compass 0.5.92.82 · Local Personal Intelligence cycles and observations.
 * Reuses existing nutrition, health, strength and research models. This module
 * reports observations and coverage; it does not infer causation or turn missing
 * entries into zeroes.
 */
import {nutritionTrendsIndex} from './nutrition-trends-v57726.js';
import {nutritionDayIncomplete132} from './nutrition-day-completeness-v0592132.js';
import {strengthPeriod} from './strength-insights-v57728.js';
import {healthspanModel191} from './healthspan-v059191.js';
import {researchBalance215,researchGoal215} from './research-balance-v059215.js';

const DAY_MS=86400000;
const dayStamp=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateAt=(d)=>new Date(`${d}T12:00:00`);
const shift=(d,n)=>{const x=dateAt(d);x.setDate(x.getDate()+n);return dayStamp(x);};
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
const median=xs=>{if(!xs.length)return null;const a=[...xs].sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const escapeHTML=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,d=1)=>finite(x)?x.toLocaleString('de-AT',{maximumFractionDigits:d}):'–';
export const DEFAULT_FRESHNESS_RULES_281=Object.freeze({currentHours:24,limitedDays:3,contextDays:7});

function trendRows(metric,start,end){return (metric?.allRows||[]).filter(r=>r.day>=start&&r.day<=end&&finite(r.value));}
export function freshness281(source,observedAt,today,{now=new Date()}={}){
 if(!observedAt)return {source,observedAt:null,level:'missing',label:'Keine Messung erfasst.',ageHours:null,ageDays:null};
 const stamp=String(observedAt),dateOnly=/^\d{4}-\d{2}-\d{2}$/.test(stamp),parsed=dateOnly?NaN:Date.parse(stamp);
 if(dateOnly){const ageDays=Math.max(0,Math.floor((dateAt(today)-dateAt(stamp))/DAY_MS));const level=ageDays===0?'date-only':ageDays<=3?'limited-date':ageDays<=7?'context':'stale';return {source,observedAt:stamp,level,label:ageDays===0?'Heute · Uhrzeit nicht gespeichert':`${ageDays} Kalendertage · Uhrzeit nicht gespeichert`,ageHours:null,ageDays};}
 if(!Number.isFinite(parsed))return {source,observedAt:stamp,level:'unknown',label:'Messzeitpunkt nicht lesbar.',ageHours:null,ageDays:null};
 const ageHours=Math.max(0,(+now-parsed)/3600000),ageDays=ageHours/24,level=ageHours<DEFAULT_FRESHNESS_RULES_281.currentHours?'current':ageDays<=DEFAULT_FRESHNESS_RULES_281.limitedDays?'limited':ageDays<=DEFAULT_FRESHNESS_RULES_281.contextDays?'context':'stale';
 return {source,observedAt:stamp,level,label:ageHours<24?`${fmt(ageHours,0)} h`:`${fmt(ageDays,1)} Tage`,ageHours,ageDays};
}
function latestStamp281(rows,stamp=r=>r?.stamp||r?.at||r?.createdAt||r?.day){return [...(rows||[])].filter(r=>r&&!r.deleted).map(stamp).filter(Boolean).map(String).sort((a,b)=>{const pa=Date.parse(a),pb=Date.parse(b);return (Number.isFinite(pa)?pa:Date.parse(a+'T12:00:00'))-(Number.isFinite(pb)?pb:Date.parse(b+'T12:00:00'));}).at(-1)||null;}
function personalTrends281(health,freshness){
 const specs=[['hrv','HRV','ms','down'],['sleep','Schlaf','h','down'],['nightStress','Nächtlicher Stress','/100','up'],['rhr','Ruhepuls','bpm','up'],['batteryWake','Body Battery beim Aufwachen','/100','down']];
 return specs.map(([id,label,unit,signalDirection])=>{const m=health.metricsById[id],fresh=freshness.garmin?.metrics?.[id]||null,base=m?.baselineMedian,delta=m?.delta,cutoff=Math.max(finite(m?.baselineMAD)?m.baselineMAD*1.5:0,finite(base)?Math.abs(base)*.1:0);const material=Boolean(m?.comparable&&finite(delta)&&Math.abs(delta)>cutoff&&fresh&&['current','limited','date-only','limited-date'].includes(fresh.level));return {id,label,unit,signalDirection,recentMedian:m?.recentMedian??null,baselineMedian:base??null,delta:delta??null,baselineMAD:m?.baselineMAD??null,recentDays:m?.recentCount||0,baselineDays:m?.baselineCount||0,comparable:Boolean(m?.comparable),displayThreshold:finite(cutoff)?cutoff:null,material,freshness:fresh};});
}
function freshnessSummary281(state,healthIndex,strength,nutritionIndex,today,now){
 const h=state?.healthImports||{},metrics=healthIndex.metricsById,garmin={source:'Garmin',metrics:{}};
 for(const id of ['hrv','sleep','nightStress','rhr','batteryWake']){const m=metrics[id],stamp=m?.latest?.stamp||m?.latest?.at||m?.latest?.day||null;garmin.metrics[id]=freshness281(id,stamp,today,{now});}
 const bp=(healthIndex.clinical||[]).filter(r=>r.kind==='bp'),bpGroups={morning:[],evening:[],other:[]};
 for(const row of bp){const t=row.measurementTime||(/T\d\d:\d\d/.test(row.createdAt||'')?row.createdAt.slice(11,16):'');const hour=t?Number(t.slice(0,2)):null;bpGroups[hour!==null&&hour>=4&&hour<12?'morning':hour!==null&&hour>=17?'evening':hour!==null?'other':'other'].push(row);}
 const bpFreshness=Object.fromEntries(Object.entries(bpGroups).map(([period,rows])=>{const row=[...rows].sort((a,b)=>String(b.day+' '+(b.measurementTime||b.createdAt||'')).localeCompare(String(a.day+' '+(a.measurementTime||a.createdAt||''))))[0];const observed=row?(row.measurementTime?`${row.day}T${row.measurementTime}`:row.createdAt||row.day):null;return [period,freshness281(`Blutdruck · ${period}`,observed,today,{now})];}));
 const nutritionEntries=(state?.nutritionJournal?.entries||[]).filter(r=>r&&!r.deleted&&r.at),nutritionAt=latestStamp281(nutritionEntries,r=>r.at);
 const strengthAt=latestStamp281(strength.events,r=>r.end||r.start||r.day);
 const bodyAt=metrics.weight?.latest?.stamp||metrics.weight?.latest?.day||latestStamp281(h.fitdays,r=>r.at||r.day);
 const researchAt=latestStamp281([...(state?.timeJournal?.entries||[]),...(state?.quickWorktime?.sessions||[])],r=>r.end||r.updatedAt||r.start);
 return {garmin:{source:'Garmin',metrics:garmin.metrics},bloodPressure:bpFreshness,nutrition:freshness281('Ernährung',nutritionAt,today,{now}),training:freshness281('Training',strengthAt,today,{now}),body:freshness281('Körpergewicht',bodyAt,today,{now}),research:freshness281('Forschung',researchAt,today,{now}),rules:{...DEFAULT_FRESHNESS_RULES_281}};
}
function nutritionWindow(state,index,start,end){
 const rows=[...index.days.entries()].filter(([d,b])=>d>=start&&d<=end&&b.summary?.entries>0&&!nutritionDayIncomplete132(state,d)).map(([day,b])=>({day,summary:b.summary}));
 const protein=rows.filter(x=>finite(x.summary.totals.protein)).map(x=>x.summary.totals.protein);
 const kcal=rows.filter(x=>finite(x.summary.totals.kcal)).map(x=>x.summary.totals.kcal);
 return {loggedDays:rows.length,proteinDays:protein.length,proteinMean:mean(protein),kcalDays:kcal.length,kcalMean:mean(kcal),partialDays:rows.filter(x=>Object.values(x.summary.coverage||{}).some(v=>v.unknown>0||v.partial>0||v.minimum>0)).length};
}
function researchIntervals(state,start,end){
 const byId=new Map(),rows=[...(state?.quickWorktime?.sessions||[]),...(state?.timeJournal?.entries||[])];
 for(const r of rows){if(!r?.id)continue;const prior=byId.get(String(r.id));if(!prior||String(r.updatedAt||r.end||'')>=String(prior.updatedAt||prior.end||''))byId.set(String(r.id),r);}
 const startMs=+dateAt(start),endMs=+dateAt(shift(end,1)),intervals=[];
 for(const row of byId.values()){const e={...row,...state?.timeJournal?.overrides?.[row.id]};if(e.deleted||!['work','project'].includes(e.category)||!/dissertation|doktorat|forschung|research|literaturreview|literaturrecherche|publikation|phd|doctoral|promotion/i.test(`${e.project||''} ${e.title||''}`))continue;
  const a=Date.parse(e.start),b=Date.parse(e.end);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||a>=endMs||b<=startMs||b-a>48*60*60000)continue;intervals.push([Math.max(a,startMs),Math.min(b,endMs)]);
 }
 intervals.sort((a,b)=>a[0]-b[0]);let total=0,last=-Infinity;for(const [a,b] of intervals){total+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b);}return {count:intervals.length,minutes:total/60000};
}
function summarizeWindow({start,end,health,nutrition,strength,research}){
 const h=health.metricsById;
 const hrv=trendRows(h.hrv,start,end),sleep=trendRows(h.sleep,start,end),stress=trendRows(h.nightStress,start,end),rhr=trendRows(h.rhr,start,end),battery=trendRows(h.batteryWake,start,end),weight=trendRows(h.weight,start,end);
 const bp=(health.clinical||[]).filter(r=>r.kind==='bp'&&r.day>=start&&r.day<=end&&finite(r.systolic)&&finite(r.diastolic));
 const sets=strength.events.filter(r=>r.day>=start&&r.day<=end&&(r.knownMuscles||r.primary));
 const trainingDays=new Set(sets.map(r=>r.day));
 const researchData=researchIntervals(research,start,end);
 const windowHealthDays=[hrv,sleep,stress,rhr,battery,weight].flat().map(r=>r.day).filter(Boolean).sort(),windowTrainingDays=[...trainingDays].sort();
 const domains={nutrition:nutrition.loggedDays,training:trainingDays.size,hrv:hrv.length,sleep:sleep.length,bloodPressure:new Set(bp.map(r=>r.day)).size,bodyComposition:weight.length,research:researchData.count};
 return {start,end,days:Math.round((dateAt(end)-dateAt(start))/DAY_MS)+1,domains,
  nutrition:{loggedDays:nutrition.loggedDays,proteinDays:nutrition.proteinDays,proteinMean:nutrition.proteinMean,kcalDays:nutrition.kcalDays,kcalMean:nutrition.kcalMean,partialDays:nutrition.partialDays},
  training:{days:trainingDays.size,knownWorkSets:sets.length,setsPerTrainingDay:trainingDays.size?sets.length/trainingDays.size:null},
  physiology:{hrvDays:hrv.length,hrvMedian:median(hrv.map(r=>r.value)),sleepDays:sleep.length,sleepMean:mean(sleep.map(r=>r.value)),nightStressDays:stress.length,nightStressMedian:median(stress.map(r=>r.value)),rhrDays:rhr.length,rhrMedian:median(rhr.map(r=>r.value)),bodyBatteryDays:battery.length,bodyBatteryWakeMedian:median(battery.map(r=>r.value)),bpSessions:bp.length,bpSystolicMedian:median(bp.map(r=>r.systolic)),bpDiastolicMedian:median(bp.map(r=>r.diastolic)),weightDays:weight.length,weightMedian:median(weight.map(r=>r.value))},
  research:{loggedIntervals:researchData.count,minutes:researchData.minutes},
  sourceFreshness:{healthLastDay:windowHealthDays.at(-1)||null,trainingLastDay:windowTrainingDays.at(-1)||null,nutritionLastDay:nutrition.loggedDays?nutrition.lastDay||null:null}};
}
function periodBounds(today,length){return {start:shift(today,1-length),end:today};}
function monday(d){const x=dateAt(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return dayStamp(x);}
function quarterBounds(day){const d=dateAt(day),q=Math.floor(d.getMonth()/3),year=d.getFullYear(),start=new Date(year,q*3,1,12),end=new Date(year,q*3+3,0,12);return {start:dayStamp(start),end:dayStamp(end),label:`Q${q+1} ${year}`,closed:day>dayStamp(end)};}
function cycleBounds(today,anchor){const start=monday(anchor),elapsed=Math.max(0,Math.round((dateAt(monday(today))-dateAt(start))/DAY_MS)),index=Math.floor(elapsed/42),activeStart=shift(start,index*42);return {anchor:start,index,active:{index:index+1,start:activeStart,end:shift(activeStart,41)},completed:index?{index,start:shift(activeStart,-42),end:shift(activeStart,-1)}:null};}
function firstObservedDay(state,health,nutrition,strength){const rows=[...Object.values(health.metricsById).flatMap(m=>(m.allRows||[]).map(r=>r.day)),...[...nutrition.days.keys()].filter(d=>!nutritionDayIncomplete132(state,d)),...strength.events.map(r=>r.day),...(state?.timeJournal?.entries||[]).map(r=>r.start?.slice?.(0,10)),...(state?.quickWorktime?.sessions||[]).map(r=>r.start?.slice?.(0,10))].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x||''));return rows.sort()[0]||null;}
function observedDomainCount(w){return Object.values(w.domains).filter(n=>n>0).length;}
function observedRecordCount(w){return Object.values(w.domains).reduce((sum,n)=>sum+(Number(n)||0),0);}
function enoughForCycle(w,type){return observedDomainCount(w)>=2&&observedRecordCount(w)>=(type==='quarter'?12:6);}
function trainingRecommendation(w,goal){
 if(!goal?.minutes)return {status:'not-configured',text:'Kein Forschungswochenziel gesetzt; es wird kein Ziel erfunden.'};
 const weeks=(w||[]).filter(x=>x.research?.loggedIntervals>0);
 if(weeks.length<3)return {status:'insufficient',text:'Für eine Zielanpassung fehlen mindestens drei Wochen mit dokumentierten Forschungsintervallen.'};
 const actual=median(weeks.map(x=>x.research.minutes*7/Math.max(1,x.days))),target=goal.minutes;
 if(!finite(actual)||actual<=0)return {status:'insufficient',text:'Zu wenige vergleichbare Forschungsdaten für eine Zielanpassung.'};
 const ratio=actual/target;
 if(ratio>=0.8&&ratio<=1.2)return {status:'stable',text:`Das gesetzte Forschungsziel von ${fmt(target/60)} h/Woche bleibt vorerst bestehen; Median ${fmt(actual/60)} h aus ${weeks.length} dokumentierten Wochen.`};
 const proposed=Math.round(Math.max(60,Math.min(80*60,actual))/30)*30;
 return {status:'review',text:`Ziel überprüfen: dokumentierter Median ${fmt(actual/60)} h/Woche gegenüber ${fmt(target/60)} h Ziel. Vorschlag ${fmt(proposed/60)} h/Woche; erst nach Bestätigung übernehmen.` ,proposedMinutes:proposed};
}
function stableCycleHistory(previous={},items=[]){
 const map=new Map((previous.completed||[]).map(x=>[x.key,x]));
 for(const item of items)if(!map.has(item.key))map.set(item.key,item);
 return [...map.values()].sort((a,b)=>a.key.localeCompare(b.key)).slice(-64);
}

const LIFE_DOMAINS_282={nutrition:'Ernährung',training:'Training',hrv:'HRV',sleep:'Schlaf',bloodPressure:'Blutdruck',bodyComposition:'Körperentwicklung',research:'Forschung'};
function lifeEvidenceText282(w,{daily=false}={}){
 if(!w)return null;
 const present=Object.entries(w.domains||{}).filter(([,n])=>Number(n)>0),records=present.reduce((n,[,v])=>n+v,0);
 if(present.length<2||records<(daily?2:6))return null;
 const parts=[];
 if(w.training?.days)parts.push(`${w.training.days} Trainingstage mit ${w.training.knownWorkSets} erfassten Arbeitssätzen`);
 if(w.research?.loggedIntervals)parts.push(`${fmt(w.research.minutes/60)} h dokumentierte Forschungszeit`);
 if(w.nutrition?.loggedDays)parts.push(`Ernährung an ${w.nutrition.loggedDays} Tagen protokolliert`);
 if(w.physiology?.sleepDays>=2)parts.push(`Schlafdaten für ${w.physiology.sleepDays} Nächte`);
 if(w.physiology?.hrvDays>=2)parts.push(`HRV für ${w.physiology.hrvDays} Nächte`);
 if(w.physiology?.weightDays>=2)parts.push(`Körpergewicht an ${w.physiology.weightDays} Tagen`);
 if(w.physiology?.bpSessions>=2)parts.push(`${w.physiology.bpSessions} Blutdruckmessungen`);
 if(w.work?.days)parts.push(`${fmt(w.work.minutes/60)} h protokollierte Arbeitszeit an ${w.work.days} Tagen`);
 if(w.subjective?.checkins)parts.push(`${w.subjective.checkins} subjektive Check-ins`);
 if(w.taskSnapshot?.dueOrOverdue)parts.push(`${w.taskSnapshot.dueOrOverdue} aktuell offene oder überfällige Fristen`);
 if(parts.length<2)return null;
 const observed=parts.slice(0,daily?3:4).join('; '),keys=new Set(present.map(([k])=>k));
 let interpretation='Mehrere Lebensbereiche sind im selben Zeitraum dokumentiert; das schafft eine gemeinsame persönliche Vergleichsbasis, belegt aber keinen Zusammenhang zwischen den Bereichen.';
 if(keys.has('training')&&(keys.has('sleep')||keys.has('hrv')))interpretation='Trainings- und Erholungsdaten liegen im selben Zeitraum vor. Das ermöglicht einen persönlichen Verlaufvergleich; aus der zeitlichen Nähe allein lässt sich keine Ursache ableiten.';
 else if(keys.has('training')&&keys.has('nutrition'))interpretation='Training und Ernährung sind parallel dokumentiert. Damit lässt sich ihre Entwicklung gemeinsam beobachten; für eine belastbare Aussage zum individuellen Zusammenhang braucht es mehr vollständige Zeiträume.';
 else if(keys.has('sleep')&&keys.has('hrv'))interpretation='Schlaf und HRV sind gemeinsam erfasst. Das gibt einen persönlichen Erholungskontext; einzelne Wochenwerte reichen nicht aus, um eine Ursache oder gesundheitliche Bewertung abzuleiten.';
 const caveat=present.length<4?' Die Einordnung ist entsprechend schmal; nicht protokollierte Bereiche bleiben offen.':'';
 return daily?`${interpretation} Heute: ${observed}.${caveat}`:`${interpretation} Erfasst: ${observed}.${caveat}`;
}
export function dailySnapshotText282(personalInsight){
 if(!personalInsight?.text||!personalInsight?.action)return null;
 return `${personalInsight.text} ${personalInsight.action}`;
}
function lifeBasis282(w,start,end){return {period:{start,end},domains:{...(w?.domains||{})},training:w?.training||{},nutrition:{loggedDays:w?.nutrition?.loggedDays||0,proteinDays:w?.nutrition?.proteinDays||0},physiology:{sleepDays:w?.physiology?.sleepDays||0,hrvDays:w?.physiology?.hrvDays||0,bpSessions:w?.physiology?.bpSessions||0,weightDays:w?.physiology?.weightDays||0},work:w?.work||{},research:{loggedIntervals:w?.research?.loggedIntervals||0,minutes:Math.round(w?.research?.minutes||0)},subjective:w?.subjective||{},taskSnapshot:w?.taskSnapshot||null,sourceMeasurementDays:w?.sourceFreshness||{}};}
function augmentLifeWindow282(state,w,today){
 const byId=new Map(),rows=[...(state?.quickWorktime?.sessions||[]),...(state?.timeJournal?.entries||[])];
 for(const r of rows){if(!r?.id||r.deleted)continue;const prior=byId.get(String(r.id));if(!prior||String(r.updatedAt||r.end||'')>=String(prior.updatedAt||prior.end||''))byId.set(String(r.id),r);}
 const a0=+dateAt(w.start),b0=+dateAt(shift(w.end,1)),work=[];
 for(const r of byId.values()){const e={...r,...state?.timeJournal?.overrides?.[r.id]};if(!['work','project'].includes(e.category))continue;const a=Date.parse(e.start),b=Date.parse(e.end);if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a||a>=b0||b<=a0||b-a>48*60*60000)continue;work.push([Math.max(a,a0),Math.min(b,b0)]);}
 work.sort((a,b)=>a[0]-b[0]);let workMs=0,last=-Infinity;const workDays=new Set();for(const [a,b] of work){workMs+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b);workDays.add(dayStamp(new Date(a)));}
 const checkins=(state?.feelingCheckins||[]).filter(x=>!x.deleted&&x.day>=w.start&&x.day<=w.end),out={...w,domains:{...w.domains,work:workDays.size,subjectiveWellbeing:checkins.length},work:{days:workDays.size,minutes:workMs/60000,intervals:work.length},subjective:{checkins:checkins.length,days:new Set(checkins.map(x=>x.day)).size}};
 if(w.end===today){const due=Object.values(state?.tasks||{}).filter(t=>t&&!t.completed&&!t.archived&&typeof t.dueDate==='string'&&t.dueDate<=shift(today,7)&&!state?.projects?.[t.projectId]?.isTemplate);out.taskSnapshot={asOf:today,dueOrOverdue:due.length,overdue:due.filter(t=>t.dueDate<today).length};out.domains.taskSnapshot=due.length;}
 return out;
}
function appendTimeline282(timeline,item){
 const prior=timeline.find(x=>x.key===item.key);
 if(!prior){timeline.push({...item,versions:[{generatedAt:item.generatedAt,basis:item.basis,basisSignature:item.basisSignature,analysis:item.analysis,kind:'original'}]});return;}
 const versions=prior.versions||[{generatedAt:prior.generatedAt,basis:prior.basis,basisSignature:prior.basisSignature,analysis:prior.analysis,kind:'original'}];
 if(versions.at(-1)?.basisSignature!==item.basisSignature)versions.push({generatedAt:item.generatedAt,basis:item.basis,basisSignature:item.basisSignature,analysis:item.analysis,kind:'supplement'});
 prior.versions=versions;prior.latest=versions.at(-1);prior.updatedAt=item.generatedAt;
}
function lifeTimeline282(previous,daily,weekly,history,computedAt,today,personalInsight){
 const timeline=Array.isArray(previous?.lifeTimeline)?structuredClone(previous.lifeTimeline):[];
 const add=(key,type,w,analysis,start,end,basisExtra=null)=>{if(!analysis)return;const basis={...lifeBasis282(w,start,end),...(basisExtra||{})},basisSignature=JSON.stringify({basis,analysis});appendTimeline282(timeline,{key,type,start,end,generatedAt:computedAt,period:{start,end},basis,basisSignature,analysis});};
 const dailyAnalysis=dailySnapshotText282(personalInsight);
 add(`daily:${today}`,'daily',daily,dailyAnalysis,today,today,personalInsight?{insightPeriod:{start:shift(today,-6),end:today},personalInsight:{metric:personalInsight.metric,observedAt:personalInsight.observedAt,recentDays:personalInsight.recentDays,baselineDays:personalInsight.baselineDays,recentMedian:personalInsight.recentMedian,baselineMedian:personalInsight.baselineMedian}}:null);
 if(weekly)add(`weekly:${weekly.end}`,'weekly',weekly,lifeEvidenceText282(weekly),weekly.start,weekly.end);
 for(const cycle of history.filter(x=>x.type==='six-week'||x.type==='quarter')){
  const analysis=cycle.type==='six-week'?lifeEvidenceText282(cycle):lifeEvidenceText282(cycle);
  if(analysis)add(cycle.key,cycle.type,cycle,analysis,cycle.start,cycle.end);
 }
 if(personalInsight){const window=weekly||daily,analysis=`${personalInsight.text} ${personalInsight.action}`;add(`insight:${today}`,'insight',window,analysis,window?.start||today,today);}
 return timeline.sort((a,b)=>String(b.end).localeCompare(String(a.end))).slice(0,2000);
}
export function personalLifeSnapshotCard282(snapshot,day){
 if(!snapshot||snapshot.today!==day)return '';
 const item=(snapshot.lifeTimeline||[]).find(x=>x.key===`daily:${day}`),version=item?.latest||item?.versions?.at(-1);
 if(!version?.analysis||!version?.basis?.personalInsight)return '';
 return `<section class="life282-snapshot" aria-label="Life Snapshot"><div><span>DEIN TAG · LIFE SNAPSHOT</span><small>Stand ${new Date(version.generatedAt).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'})}</small></div><p>${escapeHTML(version.analysis)}</p><button class="text-link" type="button" data-tab="insights">Life Reviews ansehen →</button></section>`;
}
function lifeTimelineMarkup282(snapshot){
 const rows=snapshot?.lifeTimeline||[];
 if(!rows.length)return '<p>Noch keine ausreichend belegten Snapshots oder Reviews. Compass ergänzt sie automatisch, sobald genügend Daten vorliegen.</p>';
 return `<label class="life282-search">Timeline durchsuchen<input type="search" data-life-timeline-search placeholder="Bereich, Zeitraum oder Text" aria-label="Life Timeline durchsuchen"></label><div class="life282-timeline">${rows.map(x=>{const v=x.latest||x.versions?.at(-1)||x,basis=v.basis||{},names={nutrition:'Ernährungstage',training:'Trainingstage',hrv:'HRV-Nächte',sleep:'Schlafnächte',bloodPressure:'Blutdrucktage',bodyComposition:'Körpermessungen',research:'Forschungsintervalle',work:'Arbeitstage',subjectiveWellbeing:'Befindens-Check-ins',taskSnapshot:'offene Fristen'},evidence=Object.entries(basis.domains||{}).filter(([,n])=>n>0).map(([k,n])=>`${names[k]||k} ${n}`).join(' · '),measured=Object.entries(basis.sourceMeasurementDays||{}).filter(([,d])=>d).map(([k,d])=>`${names[k]||k}: ${d}`).join(' · ');return `<article data-life-timeline-entry data-search="${escapeHTML(`${x.type} ${x.start} ${x.end} ${v.analysis} ${Object.keys(basis.domains||{}).join(' ')}`.toLocaleLowerCase())}"><header><b>${({daily:'Daily Life Snapshot',weekly:'Weekly Life Review','six-week':'Six-Week Development Review',quarter:'Quartalsauswertung',insight:'Personal Insights & Recommendations'})[x.type]||'Personal Insight'}</b><span>${escapeHTML(x.start)}${x.end!==x.start?` – ${escapeHTML(x.end)}`:''}</span></header><p>${escapeHTML(v.analysis)}</p><small>${x.versions?.length>1?`${x.versions.length} Fassungen · letzte Ergänzung ${new Date(v.generatedAt).toLocaleString('de-AT')}`:`Erstellt ${new Date(v.generatedAt).toLocaleString('de-AT')}`} · Datenbasis: ${escapeHTML(evidence||'keine ausreichende Datenbasis')}${measured?` · Messdaten: ${escapeHTML(measured)}`:''}</small></article>`;}).join('')}</div>`;
}

/** Cheap dirty check used before scheduling the more expensive model pass. */
export function personalAnalysisSignature280(state,today,healthDays=[]){
 const last=(rows,keys=[])=>{const a=Array.isArray(rows)?rows:[];let stamp='';for(const r of a){if(!r||r.deleted)continue;const v=String(r.updatedAt||r.at||r.day||r.startedAt||'');if(v>stamp)stamp=v;}return `${a.length}:${stamp}:${keys.map(k=>String(a.at(-1)?.[k]??'')).join(',')}`;};
 const h=state?.healthImports||{},j=state?.nutritionJournal||{},t=state?.timeJournal||{};
 return [today,last(j.entries,['id','amount']),last(state?.strengthJournal?.annotations,['id','exerciseId']),last(state?.strengthGuidedSessions,['id']),...['garminHrv','garminNights','garminWellness','garminFitness','fitdays','garminSessions'].map(k=>`${k}=${last(h[k],['day','hrv','restingHeartRate','systolic','diastolic'])}`),last(h.omronBP||h.omronBloodPressure||h.bloodPressure,['systolic','diastolic']),last(state?.healthspan191?.measurements,['kind','value','systolic','diastolic']),last(state?.healthspan191?.labArchive192,['kind','value']),last(j.bodyMeasures88,['regionId','valueCm']),last(t.entries,['category','project','title']),last(state?.quickWorktime?.sessions,['category','project','title']),last(healthDays,['day','sleepMinutes','steps','exerciseMinutes']),last(state?.feelingCheckins,['id','day']),last(Object.values(state?.tasks||{}),['id','completed','dueDate'])].join('|');
}

export function buildPersonalAnalysis280(state,{today=dayStamp(new Date()),healthDays=[],activities=[],previous=null,computedAt=new Date().toISOString()}={}){
 const health=healthspanModel191(state,{today,span:'90',healthDays,activities});
 const healthIndex={metricsById:Object.fromEntries(health.metrics.map(m=>[m.id,m])),clinical:health.clinical,latestDay:health.metrics.map(m=>m.latest?.day).filter(Boolean).sort().at(-1)||null};
 const nutritionIndex=nutritionTrendsIndex(state),rawStrength=strengthPeriod(state,{range:'all',today});
 const freshness=freshnessSummary281(state,healthIndex,rawStrength,nutritionIndex,today,new Date(computedAt));
 const personalTrends=personalTrends281(healthIndex,freshness);
 const research=state||{};
 const rolling=[7,14,28,42,90].map(days=>{const {start,end}=periodBounds(today,days),nutrition=nutritionWindow(state,nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end&&!nutritionDayIncomplete132(state,d)).sort().at(-1)||null;return {days,...summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research})};});
 const completed=[];
 // Align blocks to the first observed local day and backfill supported history.
 // Keys are persisted once, so later imports cannot rewrite old summaries.
 const firstDay=firstObservedDay(state,healthIndex,nutritionIndex,rawStrength),anchor=previous?.cycleAnchor|| (firstDay?monday(firstDay):monday(today));
 const block=cycleBounds(today,anchor);
 for(let i=0;i<block.index;i++){const start=shift(block.anchor,i*42),end=shift(start,41),key=`six-week:${end}`;if((previous?.completed||[]).some(x=>x.key===key))continue;const nutrition=nutritionWindow(state,nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end&&!nutritionDayIncomplete132(state,d)).sort().at(-1)||null;const summary=summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research});if(enoughForCycle(summary,'six-week'))completed.push({key,type:'six-week',...summary,createdAt:computedAt,interpretation:'Beobachtungszusammenfassung; kein Kausalnachweis.'});}
 // Backfill closed quarters from the first observed data quarter; freeze each
 // sufficiently covered summary after its first local computation.
 const quarter=quarterBounds(today),firstQuarter=firstDay?quarterBounds(firstDay):quarter;let qStart=firstQuarter.start;
 while(qStart<quarter.start){const d=dateAt(qStart),q=Math.floor(d.getMonth()/3),year=d.getFullYear(),end=dayStamp(new Date(year,q*3+3,0,12)),label=`Q${q+1} ${year}`,key=`quarter:${label}`;if(!(previous?.completed||[]).some(x=>x.key===key)){const nutrition=nutritionWindow(state,nutritionIndex,qStart,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(day=>day>=qStart&&day<=end).sort().at(-1)||null;const summary=summarizeWindow({start:qStart,end,health:healthIndex,nutrition,strength:rawStrength,research});if(enoughForCycle(summary,'quarter'))completed.push({key,type:'quarter',label,...summary,createdAt:computedAt,interpretation:'Quartalsrückblick aus dokumentierten Beobachtungen; Zusammenhänge sind nicht kausal.'});}const next=new Date(year,q*3+3,1,12);qStart=dayStamp(next);}
 const history=stableCycleHistory(previous||{},completed);
 const dailyWindow=(()=>{const {start,end}=periodBounds(today,1),nutrition=nutritionWindow(state,nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end&&!nutritionDayIncomplete132(state,d)).sort().at(-1)||null;return augmentLifeWindow282(state,summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research}),today);})();
 const lastWeekly=(previous?.lifeTimeline||[]).filter(x=>x.type==='weekly').sort((a,b)=>String(b.end).localeCompare(String(a.end)))[0];
 const weeklyDue=!lastWeekly||dateAt(shift(today,-1))-dateAt(lastWeekly.end)>=7*DAY_MS;
 const weeklyBounds=lastWeekly?{start:lastWeekly.start,end:lastWeekly.end}:weeklyDue?{start:shift(today,-7),end:shift(today,-1)}:null;
 const weeklyWindow=weeklyBounds?(()=>{const {start,end}=weeklyBounds,nutrition=nutritionWindow(state,nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end&&!nutritionDayIncomplete132(state,d)).sort().at(-1)||null;return augmentLifeWindow282(state,summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research}),today);})():null;
 const freshCycles=history.map(x=>{const nutrition=nutritionWindow(state,nutritionIndex,x.start,x.end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=x.start&&d<=x.end&&!nutritionDayIncomplete132(state,d)).sort().at(-1)||null;return {...augmentLifeWindow282(state,summarizeWindow({start:x.start,end:x.end,health:healthIndex,nutrition,strength:rawStrength,research}),today),key:x.key,type:x.type,label:x.label,createdAt:x.createdAt};});
 const current42=rolling.find(x=>x.days===42),goal=researchGoal215(state);
 const targetReview=trainingRecommendation([...(history.filter(x=>x.type==='six-week').slice(-2)),current42],goal);
 const lastPeriod=rolling.find(x=>x.days===7),candidates=personalTrends.filter(x=>x.material&&lastPeriod?.training.days>0).sort((a,b)=>Math.abs(b.delta)/(b.displayThreshold||1)-Math.abs(a.delta)/(a.displayThreshold||1));
 const best=candidates[0]||null;
 const positive=best?.delta>0,negative=best?.delta<0;const personalInsight=best?{id:`personal-trend:${best.id}:${today}`,metric:best.id,label:best.label,delta:best.delta,unit:best.unit,recentMedian:best.recentMedian,baselineMedian:best.baselineMedian,recentDays:best.recentDays,baselineDays:best.baselineDays,observedAt:best.freshness?.observedAt||null,trainingDays:lastPeriod.training.days,text:`${best.label}${positive?' ↑':negative?' ↓':''}: ${fmt(best.recentMedian)} ${best.unit} im 7-Tage-Median, zuvor ${fmt(best.baselineMedian)} ${best.unit}.`,action:`Training: ${lastPeriod.training.days} von 7 Tagen${negative?'. Wenn du dich erschöpft fühlst, heute keine Progression erzwingen':''}.`}:null;
 const lifeTimeline=lifeTimeline282(previous,dailyWindow,weeklyWindow,freshCycles,computedAt,today,personalInsight);
 const signatures={nutrition:(state?.nutritionJournal?.entries||[]).length,training:rawStrength.events.length,health:Object.values(state?.healthImports||{}).reduce((n,x)=>n+(Array.isArray(x)?x.length:0),0),research:(state?.timeJournal?.entries||[]).length+(state?.quickWorktime?.sessions||[]).length};
 return {schema:1,version:'0.5.92.122',computedAt,today,rolling,cycleAnchor:anchor,activeBlock:block.active,completed:history,lastAnalysisAt:computedAt,quarter:quarter.closed?quarter.label:`laufendes Quartal ${quarter.label}`,adaptiveGoalReview:targetReview,personalTrends,personalInsight,freshness,lifeTimeline,lifeSnapshot:lifeTimeline.find(x=>x.key===`daily:${today}`)?.latest||lifeTimeline.find(x=>x.key===`daily:${today}`)?.versions?.at(-1)||null,signatures,notes:['Fehlende Einträge werden nicht als Nullwerte gewertet.','Auswertungen beschreiben Beobachtungen und belegen keine Ursache.','Physiologische Aktualität wird am Messzeitpunkt, nicht am Importzeitpunkt bewertet.','Vergleichsschwelle: 1,5 × persönliche Baseline-MAD; falls diese null ist, 10 % der Baseline. Dies ist nur ein Anzeige-/Rauschfilter, keine klinische Schwelle.','Korrelierte Erholungsindikatoren werden nicht zu einem Score addiert.','Snapshots und Reviews bleiben versioniert; spätere Daten ergänzen einen Nachtrag statt die ursprüngliche Einschätzung zu ersetzen.']};
}

export function personalAnalysisTodayHint281(snapshot,day){
 const insight=snapshot?.personalInsight;if(!insight||snapshot.today!==day)return null;
 const freshness=snapshot.freshness?.garmin?.metrics?.[insight.metric];if(!freshness||!['current','limited','date-only','limited-date'].includes(freshness.level))return null;
 return {id:insight.id,kind:'watch',title:'Persönlicher Trend im Trainingskontext',text:[insight.text,insight.action].filter(Boolean).join(' '),detail:`7-Tage-Median gegenüber der persönlichen Referenz. Letzte Messung: ${freshness.observedAt||'unbekannt'}.${freshness.level.includes('date')?' Zeit nicht mitgeliefert.':''}`};
}

export function personalAnalysisCard280(snapshot){
 const windows=snapshot?.rolling||[];
 const labels={nutrition:'Ernährung',training:'Training',hrv:'HRV',sleep:'Schlaf',bloodPressure:'Blutdruck',bodyComposition:'Körpergewicht',research:'Forschung'};
 const fmtWindow=w=>`<details class="pi280-window"><summary><strong>${w.days} Tage</strong><span>${w.start} – ${w.end}</span><small>${observedDomainCount(w)} Bereiche mit Daten</small></summary><div class="pi280-grid">${Object.entries(w.domains||{}).map(([k,n])=>`<div><span>${labels[k]||k}</span><b>${n} ${k==='training'?'Trainingstage':'Messtage'}</b></div>`).join('')}</div><p>Protein: ${fmt(w.nutrition.proteinMean)} g/Tag aus ${w.nutrition.proteinDays} protokollierten Tagen · Kraft: ${w.training.knownWorkSets} bekannte Arbeitssätze an ${w.training.days} Tagen</p><p>HRV-Median: ${fmt(w.physiology.hrvMedian)} ms (${w.physiology.hrvDays} Nächte) · Schlaf: ${fmt(w.physiology.sleepMean)} h (${w.physiology.sleepDays} Nächte) · Ruhepuls: ${fmt(w.physiology.rhrMedian,0)} bpm (${w.physiology.rhrDays} Messungen)</p><p>Blutdruck: ${fmt(w.physiology.bpSystolicMedian,0)}/${fmt(w.physiology.bpDiastolicMedian,0)} mmHg aus ${w.physiology.bpSessions} Sitzungen · Gewicht: ${fmt(w.physiology.weightMedian)} kg (${w.physiology.weightDays} Tage)</p></details>`;
 if(!snapshot)return `<section class="pi280-card"><header><span>PERSONAL INTELLIGENCE</span><strong>Analyse wird lokal vorbereitet</strong></header><p>Die Auswertung läuft im Hintergrund, sobald Compass ruhig ist.</p></section>`;
 const cycles=(snapshot.completed||[]).slice(-4).reverse();
 const goal=snapshot.adaptiveGoalReview||{};
 const trends=(snapshot.personalTrends||[]).filter(x=>x.comparable),freshRows=[];
 const addFresh=(x,label)=>{if(x)freshRows.push({...x,metricLabel:label});};
 for(const [id,m] of Object.entries(snapshot.freshness?.garmin?.metrics||{}))addFresh(m,({hrv:'HRV',sleep:'Schlaf',nightStress:'Nächtlicher Stress',rhr:'Ruhepuls',batteryWake:'Body Battery beim Aufwachen'})[id]||id);
 for(const [id,m] of Object.entries(snapshot.freshness?.bloodPressure||{}))addFresh(m,({morning:'Blutdruck morgens',evening:'Blutdruck abends',other:'Blutdruck sonstige Zeit'})[id]||id);
 for(const x of [snapshot.freshness?.nutrition,snapshot.freshness?.training,snapshot.freshness?.body,snapshot.freshness?.research])addFresh(x,x?.source);
 const freshnessLabel=x=>({current:'Aktuell',limited:'Eingeschränkt aktuell',context:'Nur längerfristiger Kontext',stale:'Veraltet',missing:'Keine Daten','date-only':'Heute · Uhrzeit fehlt','limited-date':'Begrenzt · nur Datum','unknown':'Zeitpunkt unklar'})[x]||'Zeitpunkt unklar';
 const freshnessHtml=freshRows.map(x=>{const measured=x.observedAt?( /^\d{4}-\d{2}-\d{2}$/.test(x.observedAt)?`${x.observedAt} · Uhrzeit nicht gespeichert`:new Date(x.observedAt).toLocaleString('de-AT')):'Keine Messung erfasst';return `<div class="pi281-fresh-row"><span>${escapeHTML(x.metricLabel)}</span><b>${escapeHTML(freshnessLabel(x.level))}</b><small>${escapeHTML(measured)} · Alter: ${escapeHTML(x.label||'unbekannt')}</small></div>`;}).join('');
 const insight=snapshot.personalInsight;
 const trendHtml=trends.map(x=>`<div class="pi281-trend-row"><b>${escapeHTML(x.label)}</b><span>${fmt(x.recentMedian)} ${escapeHTML(x.unit)} · Referenz ${fmt(x.baselineMedian)} ${escapeHTML(x.unit)}</span><small>${x.delta>0?'+':''}${fmt(x.delta)} ${escapeHTML(x.unit)} · ${x.recentDays} vs. ${x.baselineDays} Messtage · ${escapeHTML(freshnessLabel(x.freshness?.level))}</small></div>`).join('');
 return `<section class="pi280-card" aria-label="Bereichsübergreifende persönliche Analyse"><header><span>PERSONAL INTELLIGENCE · ${escapeHTML(snapshot.quarter||'')}</span><strong>Lokale Analysezyklen</strong></header><p class="pi280-meta">Stand ${escapeHTML(new Date(snapshot.computedAt).toLocaleString('de-AT'))} · Aktueller 6-Wochen-Block: ${snapshot.activeBlock?.start||'–'} – ${snapshot.activeBlock?.end||'–'} · 7 / 14 / 28 / 42 / 90 Tage · verschlüsselt lokal</p>${insight?`<aside class="pi281-insight"><b>Persönliche Beobachtung</b><p>${escapeHTML(insight.text)}</p>${insight.action?`<small>${escapeHTML(insight.action)}</small>`:''}</aside>`:''}<details class="life282-reviews"><summary>Life Snapshots &amp; Reviews (${(snapshot.lifeTimeline||[]).length})</summary>${lifeTimelineMarkup282(snapshot)}<small>Beobachtungen aus vorhandenen Compass-Daten. Keine Kausalnachweise oder Diagnosen. Bei später importierten Daten bleibt die Erstfassung erhalten; aktualisierte Einordnungen werden als Nachtrag gespeichert.</small></details><div class="pi280-windows">${windows.map(fmtWindow).join('')}</div><details class="pi281-details"><summary>Persönliche Trends (${trends.length})</summary>${trendHtml||'<p>Noch nicht genug vergleichbare Messungen für einen Baseline-Vergleich.</p>'}<small class="pi281-note">Anzeige erst bei mindestens 4 aktuellen und 14 Baseline-Messtagen. Die Abweichungsschwelle filtert kleine Schwankungen; sie ist kein medizinischer Referenzbereich.</small></details><details class="pi281-details"><summary>Datenaktualität nach Quelle</summary>${freshnessHtml||'<p>Für die Quellen liegen noch keine Messzeitpunkte vor.</p>'}<small class="pi281-note">Aktuell: &lt;24 h · eingeschränkt: 1–3 Tage · Kontext: 4–7 Tage · veraltet: &gt;7 Tage. Wenn nur ein Datum vorliegt, ist keine Stundenangabe ableitbar. Blutdruckzeiten morgens, abends und sonstige Zeiten bleiben getrennt. Es zählt der Messzeitpunkt, nicht der Importzeitpunkt.</small></details><details class="pi280-history"><summary>Abgeschlossene Entwicklungsblöcke &amp; Quartale (${(snapshot.completed||[]).length})</summary>${cycles.length?cycles.map(x=>`<article><b>${x.type==='quarter'?'Quartal':'6-Wochen-Block'} · ${escapeHTML(x.label||x.end)}</b><span>${x.start} – ${x.end} · ${observedDomainCount(x)} Bereiche mit Daten</span><small>${escapeHTML(x.interpretation||'Beobachtungszusammenfassung')}</small></article>`).join(''):'<p>Noch kein ausreichend belegter abgeschlossener Zeitraum.</p>'}</details><details class="pi280-goal"><summary>Adaptive Zielprüfung</summary><p>${escapeHTML(goal.text||'Für eine Zielanpassung werden zunächst vergleichbare Daten gesammelt.')}</p><small>Änderungen an bestehenden Nutzerzielen werden hier nur vorgeschlagen, nie still überschrieben.</small></details><details class="pi280-method"><summary>Datenqualität &amp; Methodik</summary><ul>${(snapshot.notes||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul><p>Diese Ansicht aggregiert bestehende Compass-Analysen. Keine neue medizinische Bewertung und keine Cloud-Abfrage.</p></details></section>`;
}
