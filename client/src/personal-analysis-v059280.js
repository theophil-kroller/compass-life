/**
 * Compass 0.5.92.81 · Local Personal Intelligence cycles and observations.
 * Reuses existing nutrition, health, strength and research models. This module
 * reports observations and coverage; it does not infer causation or turn missing
 * entries into zeroes.
 */
import {nutritionTrendsIndex} from './nutrition-trends-v57726.js';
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
function nutritionWindow(index,start,end){
 const rows=[...index.days.entries()].filter(([d,b])=>d>=start&&d<=end&&b.summary?.entries>0).map(([day,b])=>({day,summary:b.summary}));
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
 const domains={nutrition:nutrition.loggedDays,training:trainingDays.size,hrv:hrv.length,sleep:sleep.length,bloodPressure:new Set(bp.map(r=>r.day)).size,bodyComposition:weight.length,research:researchData.count};
 return {start,end,days:Math.round((dateAt(end)-dateAt(start))/DAY_MS)+1,domains,
  nutrition:{loggedDays:nutrition.loggedDays,proteinDays:nutrition.proteinDays,proteinMean:nutrition.proteinMean,kcalDays:nutrition.kcalDays,kcalMean:nutrition.kcalMean,partialDays:nutrition.partialDays},
  training:{days:trainingDays.size,knownWorkSets:sets.length,setsPerTrainingDay:trainingDays.size?sets.length/trainingDays.size:null},
  physiology:{hrvDays:hrv.length,hrvMedian:median(hrv.map(r=>r.value)),sleepDays:sleep.length,sleepMean:mean(sleep.map(r=>r.value)),nightStressDays:stress.length,nightStressMedian:median(stress.map(r=>r.value)),rhrDays:rhr.length,rhrMedian:median(rhr.map(r=>r.value)),bodyBatteryDays:battery.length,bodyBatteryWakeMedian:median(battery.map(r=>r.value)),bpSessions:bp.length,bpSystolicMedian:median(bp.map(r=>r.systolic)),bpDiastolicMedian:median(bp.map(r=>r.diastolic)),weightDays:weight.length,weightMedian:median(weight.map(r=>r.value))},
  research:{loggedIntervals:researchData.count,minutes:researchData.minutes},
  sourceFreshness:{healthLastDay:health.latestDay||null,trainingLastDay:strength.latest||null,nutritionLastDay:nutrition.loggedDays?nutrition.lastDay||null:null}};
}
function periodBounds(today,length){return {start:shift(today,1-length),end:today};}
function monday(d){const x=dateAt(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return dayStamp(x);}
function quarterBounds(day){const d=dateAt(day),q=Math.floor(d.getMonth()/3),year=d.getFullYear(),start=new Date(year,q*3,1,12),end=new Date(year,q*3+3,0,12);return {start:dayStamp(start),end:dayStamp(end),label:`Q${q+1} ${year}`,closed:day>dayStamp(end)};}
function cycleBounds(today,anchor){const start=monday(anchor),elapsed=Math.max(0,Math.round((dateAt(monday(today))-dateAt(start))/DAY_MS)),index=Math.floor(elapsed/42),activeStart=shift(start,index*42);return {anchor:start,index,active:{index:index+1,start:activeStart,end:shift(activeStart,41)},completed:index?{index,start:shift(activeStart,-42),end:shift(activeStart,-1)}:null};}
function firstObservedDay(state,health,nutrition,strength){const rows=[...Object.values(health.metricsById).flatMap(m=>(m.allRows||[]).map(r=>r.day)),...nutrition.days.keys(),...strength.events.map(r=>r.day),...(state?.timeJournal?.entries||[]).map(r=>r.start?.slice?.(0,10)),...(state?.quickWorktime?.sessions||[]).map(r=>r.start?.slice?.(0,10))].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x||''));return rows.sort()[0]||null;}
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

/** Cheap dirty check used before scheduling the more expensive model pass. */
export function personalAnalysisSignature280(state,today){
 const last=(rows,keys=[])=>{const a=Array.isArray(rows)?rows:[];let stamp='';for(const r of a){if(!r||r.deleted)continue;const v=String(r.updatedAt||r.at||r.day||r.startedAt||'');if(v>stamp)stamp=v;}return `${a.length}:${stamp}:${keys.map(k=>String(a.at(-1)?.[k]??'')).join(',')}`;};
 const h=state?.healthImports||{},j=state?.nutritionJournal||{},t=state?.timeJournal||{};
 return [today,last(j.entries,['id','amount']),last(state?.strengthJournal?.annotations,['id','exerciseId']),last(state?.strengthGuidedSessions,['id']),...['garminHrv','garminNights','garminWellness','garminFitness','fitdays','garminSessions'].map(k=>`${k}=${last(h[k],['day','hrv','restingHeartRate','systolic','diastolic'])}`),last(h.omronBP||h.omronBloodPressure||h.bloodPressure,['systolic','diastolic']),last(state?.healthspan191?.measurements,['kind','value','systolic','diastolic']),last(state?.healthspan191?.labArchive192,['kind','value']),last(j.bodyMeasures88,['regionId','valueCm']),last(t.entries,['category','project','title']),last(state?.quickWorktime?.sessions,['category','project','title'])].join('|');
}

export function buildPersonalAnalysis280(state,{today=dayStamp(new Date()),healthDays=[],activities=[],previous=null,computedAt=new Date().toISOString()}={}){
 const health=healthspanModel191(state,{today,span:'90',healthDays,activities});
 const healthIndex={metricsById:Object.fromEntries(health.metrics.map(m=>[m.id,m])),clinical:health.clinical,latestDay:health.metrics.map(m=>m.latest?.day).filter(Boolean).sort().at(-1)||null};
 const nutritionIndex=nutritionTrendsIndex(state),rawStrength=strengthPeriod(state,{range:'all',today});
 const freshness=freshnessSummary281(state,healthIndex,rawStrength,nutritionIndex,today,new Date(computedAt));
 const personalTrends=personalTrends281(healthIndex,freshness);
 const research=state||{};
 const rolling=[7,14,28,42,90].map(days=>{const {start,end}=periodBounds(today,days),nutrition=nutritionWindow(nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end).sort().at(-1)||null;return {days,...summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research})};});
 const completed=[];
 // Align blocks to the first observed local day and backfill supported history.
 // Keys are persisted once, so later imports cannot rewrite old summaries.
 const firstDay=firstObservedDay(state,healthIndex,nutritionIndex,rawStrength),anchor=previous?.cycleAnchor|| (firstDay?monday(firstDay):monday(today));
 const block=cycleBounds(today,anchor);
 for(let i=0;i<block.index;i++){const start=shift(block.anchor,i*42),end=shift(start,41),key=`six-week:${end}`;if((previous?.completed||[]).some(x=>x.key===key))continue;const nutrition=nutritionWindow(nutritionIndex,start,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(d=>d>=start&&d<=end).sort().at(-1)||null;const summary=summarizeWindow({start,end,health:healthIndex,nutrition,strength:rawStrength,research});if(enoughForCycle(summary,'six-week'))completed.push({key,type:'six-week',...summary,createdAt:computedAt,interpretation:'Beobachtungszusammenfassung; kein Kausalnachweis.'});}
 // Backfill closed quarters from the first observed data quarter; freeze each
 // sufficiently covered summary after its first local computation.
 const quarter=quarterBounds(today),firstQuarter=firstDay?quarterBounds(firstDay):quarter;let qStart=firstQuarter.start;
 while(qStart<quarter.start){const d=dateAt(qStart),q=Math.floor(d.getMonth()/3),year=d.getFullYear(),end=dayStamp(new Date(year,q*3+3,0,12)),label=`Q${q+1} ${year}`,key=`quarter:${label}`;if(!(previous?.completed||[]).some(x=>x.key===key)){const nutrition=nutritionWindow(nutritionIndex,qStart,end);nutrition.lastDay=[...nutritionIndex.days.keys()].filter(day=>day>=qStart&&day<=end).sort().at(-1)||null;const summary=summarizeWindow({start:qStart,end,health:healthIndex,nutrition,strength:rawStrength,research});if(enoughForCycle(summary,'quarter'))completed.push({key,type:'quarter',label,...summary,createdAt:computedAt,interpretation:'Quartalsrückblick aus dokumentierten Beobachtungen; Zusammenhänge sind nicht kausal.'});}const next=new Date(year,q*3+3,1,12);qStart=dayStamp(next);}
 const history=stableCycleHistory(previous||{},completed);
 const current42=rolling.find(x=>x.days===42),goal=researchGoal215(state);
 const targetReview=trainingRecommendation([...(history.filter(x=>x.type==='six-week').slice(-2)),current42],goal);
 const lastPeriod=rolling.find(x=>x.days===7),candidates=personalTrends.filter(x=>x.material&&lastPeriod?.training.days>0).sort((a,b)=>Math.abs(b.delta)/(b.displayThreshold||1)-Math.abs(a.delta)/(a.displayThreshold||1));
 const best=candidates[0]||null;
 const personalInsight=best?{id:`personal-trend:${best.id}:${today}`,metric:best.id,label:best.label,delta:best.delta,unit:best.unit,recentMedian:best.recentMedian,baselineMedian:best.baselineMedian,recentDays:best.recentDays,baselineDays:best.baselineDays,observedAt:best.freshness?.observedAt||null,trainingDays:lastPeriod.training.days,proteinDays:lastPeriod.nutrition.proteinDays,proteinMean:lastPeriod.nutrition.proteinMean,text:`${best.label} liegt im 7-Tage-Median bei ${fmt(best.recentMedian)} ${best.unit}, gegenüber ${fmt(best.baselineMedian)} ${best.unit} in deiner vorherigen persönlichen Referenz. Im selben Zeitraum: ${lastPeriod.training.days} Trainingstage${lastPeriod.nutrition.proteinDays?`, Protein an ${lastPeriod.nutrition.proteinDays} protokollierten Tagen`:''}.`,action:'Wenn du dich heute erschöpft fühlst, erzwinge keine Progression. Dieser Einzeltrend ist ein persönlicher Vergleich, keine Gesundheitsbewertung und kein Kausalnachweis.'}:null;
 const signatures={nutrition:(state?.nutritionJournal?.entries||[]).length,training:rawStrength.events.length,health:Object.values(state?.healthImports||{}).reduce((n,x)=>n+(Array.isArray(x)?x.length:0),0),research:(state?.timeJournal?.entries||[]).length+(state?.quickWorktime?.sessions||[]).length};
 return {schema:1,version:'0.5.92.81',computedAt,today,rolling,cycleAnchor:anchor,activeBlock:block.active,completed:history,lastAnalysisAt:computedAt,quarter:quarter.closed?quarter.label:`laufendes Quartal ${quarter.label}`,adaptiveGoalReview:targetReview,personalTrends,personalInsight,freshness,signatures,notes:['Fehlende Einträge werden nicht als Nullwerte gewertet.','Auswertungen beschreiben Beobachtungen und belegen keine Ursache.','Physiologische Aktualität wird am Messzeitpunkt, nicht am Importzeitpunkt bewertet.','Vergleichsschwelle: 1,5 × persönliche Baseline-MAD; falls diese null ist, 10 % der Baseline. Dies ist nur ein Anzeige-/Rauschfilter, keine klinische Schwelle.','Korrelierte Erholungsindikatoren werden nicht zu einem Score addiert.','Abgeschlossene Perioden werden nach dem ersten ausreichend belegten Abschluss nicht überschrieben.']};
}

export function personalAnalysisTodayHint281(snapshot,day){
 const insight=snapshot?.personalInsight;if(!insight||snapshot.today!==day)return null;
 const freshness=snapshot.freshness?.garmin?.metrics?.[insight.metric];if(!freshness||!['current','limited','date-only','limited-date'].includes(freshness.level))return null;
 return {id:insight.id,kind:'watch',title:'Persönlicher Trend im Trainingskontext',text:`${insight.text} ${insight.action}`,detail:`Persönlicher Vergleich: letzte 7 Tage gegen die vorhergehende persönliche 28-Tage-Referenz (${insight.recentDays} gegen ${insight.baselineDays} Messtage). Letzter Messzeitpunkt: ${freshness.observedAt||'unbekannt'}${freshness.level.includes('date')?' · Quelle enthält nur das Datum':''}. Kein Score, keine Diagnose, keine Aussage über Ursache.`};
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
 return `<section class="pi280-card" aria-label="Bereichsübergreifende persönliche Analyse"><header><span>PERSONAL INTELLIGENCE · ${escapeHTML(snapshot.quarter||'')}</span><strong>Lokale Analysezyklen</strong></header><p class="pi280-meta">Stand ${escapeHTML(new Date(snapshot.computedAt).toLocaleString('de-AT'))} · Aktueller 6-Wochen-Block: ${snapshot.activeBlock?.start||'–'} – ${snapshot.activeBlock?.end||'–'} · 7 / 14 / 28 / 42 / 90 Tage · verschlüsselt lokal</p>${insight?`<aside class="pi281-insight"><b>Persönliche Beobachtung</b><p>${escapeHTML(insight.text)}</p><small>${escapeHTML(insight.action)}</small></aside>`:''}<div class="pi280-windows">${windows.map(fmtWindow).join('')}</div><details class="pi281-details"><summary>Persönliche Trends (${trends.length})</summary>${trendHtml||'<p>Noch nicht genug vergleichbare Messungen für einen Baseline-Vergleich.</p>'}<small class="pi281-note">Anzeige erst bei mindestens 4 aktuellen und 14 Baseline-Messtagen. Die Abweichungsschwelle filtert kleine Schwankungen; sie ist kein medizinischer Referenzbereich.</small></details><details class="pi281-details"><summary>Datenaktualität nach Quelle</summary>${freshnessHtml||'<p>Für die Quellen liegen noch keine Messzeitpunkte vor.</p>'}<small class="pi281-note">Aktuell: &lt;24 h · eingeschränkt: 1–3 Tage · Kontext: 4–7 Tage · veraltet: &gt;7 Tage. Wenn nur ein Datum vorliegt, ist keine Stundenangabe ableitbar. Blutdruckzeiten morgens, abends und sonstige Zeiten bleiben getrennt. Es zählt der Messzeitpunkt, nicht der Importzeitpunkt.</small></details><details class="pi280-history"><summary>Abgeschlossene Entwicklungsblöcke &amp; Quartale (${(snapshot.completed||[]).length})</summary>${cycles.length?cycles.map(x=>`<article><b>${x.type==='quarter'?'Quartal':'6-Wochen-Block'} · ${escapeHTML(x.label||x.end)}</b><span>${x.start} – ${x.end} · ${observedDomainCount(x)} Bereiche mit Daten</span><small>${escapeHTML(x.interpretation||'Beobachtungszusammenfassung')}</small></article>`).join(''):'<p>Noch kein ausreichend belegter abgeschlossener Zeitraum.</p>'}</details><details class="pi280-goal"><summary>Adaptive Zielprüfung</summary><p>${escapeHTML(goal.text||'Für eine Zielanpassung werden zunächst vergleichbare Daten gesammelt.')}</p><small>Änderungen an bestehenden Nutzerzielen werden hier nur vorgeschlagen, nie still überschrieben.</small></details><details class="pi280-method"><summary>Datenqualität &amp; Methodik</summary><ul>${(snapshot.notes||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul><p>Diese Ansicht aggregiert bestehende Compass-Analysen. Keine neue medizinische Bewertung und keine Cloud-Abfrage.</p></details></section>`;
}
