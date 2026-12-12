/**
 * Compass 0.5.92.80 · Local Personal Intelligence cycles.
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

function trendRows(metric,start,end){return (metric?.allRows||[]).filter(r=>r.day>=start&&r.day<=end&&finite(r.value));}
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
 const signatures={nutrition:(state?.nutritionJournal?.entries||[]).length,training:rawStrength.events.length,health:Object.values(state?.healthImports||{}).reduce((n,x)=>n+(Array.isArray(x)?x.length:0),0),research:(state?.timeJournal?.entries||[]).length+(state?.quickWorktime?.sessions||[]).length};
 return {schema:1,version:'0.5.92.80',computedAt,today,rolling,cycleAnchor:anchor,activeBlock:block.active,completed:history,lastAnalysisAt:computedAt,quarter:quarter.closed?quarter.label:`laufendes Quartal ${quarter.label}`,adaptiveGoalReview:targetReview,signatures,notes:['Fehlende Einträge werden nicht als Nullwerte gewertet.','Auswertungen beschreiben Beobachtungen und belegen keine Ursache.','Physiologische Tagesaktualität wird aus Messzeitpunkten der Quellmodelle übernommen.','Abgeschlossene Perioden werden nach dem ersten ausreichend belegten Abschluss nicht überschrieben.']};
}

export function personalAnalysisCard280(snapshot){
 const windows=snapshot?.rolling||[];
 const labels={nutrition:'Ernährung',training:'Training',hrv:'HRV',sleep:'Schlaf',bloodPressure:'Blutdruck',bodyComposition:'Körpergewicht',research:'Forschung'};
 const fmtWindow=w=>`<details class="pi280-window"><summary><strong>${w.days} Tage</strong><span>${w.start} – ${w.end}</span><small>${observedDomainCount(w)} Bereiche mit Daten</small></summary><div class="pi280-grid">${Object.entries(w.domains||{}).map(([k,n])=>`<div><span>${labels[k]||k}</span><b>${n} ${k==='training'?'Trainingstage':'Messtage'}</b></div>`).join('')}</div><p>Protein: ${fmt(w.nutrition.proteinMean)} g/Tag aus ${w.nutrition.proteinDays} protokollierten Tagen · Kraft: ${w.training.knownWorkSets} bekannte Arbeitssätze an ${w.training.days} Tagen</p><p>HRV-Median: ${fmt(w.physiology.hrvMedian)} ms (${w.physiology.hrvDays} Nächte) · Schlaf: ${fmt(w.physiology.sleepMean)} h (${w.physiology.sleepDays} Nächte) · Ruhepuls: ${fmt(w.physiology.rhrMedian,0)} bpm (${w.physiology.rhrDays} Messungen)</p><p>Blutdruck: ${fmt(w.physiology.bpSystolicMedian,0)}/${fmt(w.physiology.bpDiastolicMedian,0)} mmHg aus ${w.physiology.bpSessions} Sitzungen · Gewicht: ${fmt(w.physiology.weightMedian)} kg (${w.physiology.weightDays} Tage)</p></details>`;
 if(!snapshot)return `<section class="pi280-card"><header><span>PERSONAL INTELLIGENCE</span><strong>Analyse wird lokal vorbereitet</strong></header><p>Die Auswertung läuft im Hintergrund, sobald Compass ruhig ist.</p></section>`;
 const cycles=(snapshot.completed||[]).slice(-4).reverse();
 const goal=snapshot.adaptiveGoalReview||{};
 return `<section class="pi280-card" aria-label="Bereichsübergreifende persönliche Analyse"><header><span>PERSONAL INTELLIGENCE · ${escapeHTML(snapshot.quarter||'')}</span><strong>Lokale Analysezyklen</strong></header><p class="pi280-meta">Stand ${escapeHTML(new Date(snapshot.computedAt).toLocaleString('de-AT'))} · Aktueller 6-Wochen-Block: ${snapshot.activeBlock?.start||'–'} – ${snapshot.activeBlock?.end||'–'} · 7 / 14 / 28 / 42 / 90 Tage · verschlüsselt lokal</p><div class="pi280-windows">${windows.map(fmtWindow).join('')}</div><details class="pi280-history"><summary>Abgeschlossene Entwicklungsblöcke &amp; Quartale (${(snapshot.completed||[]).length})</summary>${cycles.length?cycles.map(x=>`<article><b>${x.type==='quarter'?'Quartal':'6-Wochen-Block'} · ${escapeHTML(x.label||x.end)}</b><span>${x.start} – ${x.end} · ${observedDomainCount(x)} Bereiche mit Daten</span><small>${escapeHTML(x.interpretation||'Beobachtungszusammenfassung')}</small></article>`).join(''):'<p>Noch kein ausreichend belegter abgeschlossener Zeitraum.</p>'}</details><details class="pi280-goal"><summary>Adaptive Zielprüfung</summary><p>${escapeHTML(goal.text||'Für eine Zielanpassung werden zunächst vergleichbare Daten gesammelt.')}</p><small>Änderungen an bestehenden Nutzerzielen werden hier nur vorgeschlagen, nie still überschrieben.</small></details><details class="pi280-method"><summary>Datenqualität &amp; Methodik</summary><ul>${(snapshot.notes||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul><p>Diese Ansicht aggregiert bestehende Compass-Analysen. Keine neue medizinische Bewertung und keine Cloud-Abfrage.</p></details></section>`;
}
