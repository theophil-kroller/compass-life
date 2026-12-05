/** Compass 0.5.91.87 — transparent, descriptive body and strength signals.
 * Coaches' confirmed sets are evidence of work, not a direct measurement of hypertrophy.
 * The combined optional radar score is an editorial tracking heuristic (not a clinical index).
 */
import {bodyMeasurementObservations} from './body-measurements-v05918.js';
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.slice(0,10))?x.slice(0,10):'';
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const clamp=x=>Math.round(Math.max(0,Math.min(100,x)));
const pct=(a,b)=>a>0?Math.round((b/a-1)*1000)/10:null;
const rounded=(x,d=2)=>Math.round(x*10**d)/10**d;
export function confirmedCoachSets187(state={},today='2026-10-20',{lookback=180}={}){
 const start=shift(today,-lookback+1),sets=[];
 for(const session of state.strengthGuidedSessions||[]){
  if(!session||session.deleted===true||session.source!=='compass-guided-v5920')continue;
  for(const exercise of session.exercises||[]){
   if(!exercise?.exerciseId)continue;
   for(const set of exercise.confirmedSets||[]){
    if(set?.confirmed!==true)continue;
    const d=day(set.completedAt||session.startedAt),reps=Number(set.reps),weightKg=Number(set.weightKg);
    if(d<start||d>today||!d)continue;
    sets.push({day:d,exerciseId:exercise.exerciseId,reps:Number.isInteger(reps)&&reps>0?reps:null,weightKg:finite(weightKg)&&weightKg>0?weightKg:null});
   }
  }
 }
 return sets;
}
export function comparableCoachProgress187(sets=[]){
 const grouped=new Map();
 for(const x of sets){if(!x?.exerciseId||!x.day||!Number.isInteger(x.reps)||!finite(x.weightKg))continue;
  const key=`${x.exerciseId}|${x.reps}`,map=grouped.get(key)||new Map();
  map.set(x.day,Math.max(map.get(x.day)||0,x.weightKg));grouped.set(key,map);
 }
 const comparisons=[];
 for(const [key,map] of grouped){const days=[...map].sort((a,b)=>a[0].localeCompare(b[0]));
  if(days.length<2||days[0][0]===days.at(-1)[0])continue;
  const first=days[0][1],last=days.at(-1)[1],changePct=pct(first,last);
  if(changePct===null)continue;
  const [exerciseId,reps]=key.split('|');comparisons.push({exerciseId,reps:Number(reps),firstDay:days[0][0],lastDay:days.at(-1)[0],firstKg:first,lastKg:last,changePct});
 }
 // An exercise can have several comparable repetition groups: prefer most recent comparison.
 const unique=new Map();for(const x of comparisons.sort((a,b)=>b.lastDay.localeCompare(a.lastDay)||b.reps-a.reps)){
  if(!unique.has(x.exerciseId))unique.set(x.exerciseId,x);
 }
 const items=[...unique.values()].sort((a,b)=>a.exerciseId.localeCompare(b.exerciseId));
 const avg=items.length?items.reduce((s,x)=>s+x.changePct,0)/items.length:null;
 return {items,averageChangePct:avg===null?null:rounded(avg,1)};
}
/** V-Taper uses only a paired same-time/same-source/same-method/protocol circumference. */
export function pairedTapeRatios187(state={},today='2026-10-20',{lookback=180}={}){
 const start=shift(today,-lookback+1),byAt=new Map();
 for(const x of bodyMeasurementObservations(state,{today})){
  if(x.qualityStatus==='questionable'||!['shoulder','waist'].includes(x.regionId)||x.day<start||x.day>today)continue;
  const key=[x.at,x.source||'',x.method||'',x.protocol||''].join('|');
  const item=byAt.get(key)||{day:x.day,at:x.at,values:{}};item.values[x.regionId]=x.valueCm;byAt.set(key,item);
 }
 const series=[...byAt.values()].filter(x=>finite(x.values.shoulder)&&finite(x.values.waist)&&x.values.waist>0)
 .map(x=>({day:x.day,at:x.at,shoulderCm:x.values.shoulder,waistCm:x.values.waist,ratio:rounded(x.values.shoulder/x.values.waist,3)}))
 .sort((a,b)=>a.at.localeCompare(b.at));
 // One (last) complete check-in per day; no duplicated point-count bias.
 const byDay=new Map();for(const x of series)byDay.set(x.day,x);
 return [...byDay.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
export function bodyStrengthSignals187(state={}, {today='2026-10-20',period=30,historicalOnly=false,goalScore=null}={}){
 const countStart=shift(today,-period+1),sets=confirmedCoachSets187(state,today);
 const dates=[...new Set(sets.filter(x=>x.day>=countStart).map(x=>x.day))].sort();
 const days=dates.length,expected=period===7?2:Math.ceil(period/7*2);
 const continuity=days?{score:clamp(days/expected*100),value:`${days} Trainingstage / ${period} Tage`,days}:null;
 const progress=comparableCoachProgress187(sets);
 const freshProgress=progress.items.filter(x=>x.lastDay>=countStart);
 const pctProgress=freshProgress.length?rounded(freshProgress.reduce((n,x)=>n+x.changePct,0)/freshProgress.length,1):null;
 const strength=pctProgress===null?null:{score:clamp(50+pctProgress*4),value:`${pctProgress>=0?'+':''}${pctProgress} % bei gleicher Wiederholungszahl`,comparisons:freshProgress.length};
 const tape=pairedTapeRatios187(state,today);
 const latest=tape.at(-1),first=tape[0],change=tape.length>1?pct(first.ratio,latest.ratio):null;
 const taper=change!==null&&latest.day>=countStart?{score:clamp(50+change*7),value:`${change>=0?'+':''}${change} % Ratio-Veränderung`,ratio:latest.ratio,firstRatio:first.ratio,measurements:tape.length}:null;
 const components=[['Zusammensetzung',finite(goalScore)?{score:goalScore,value:'Abstand zum persönlichen Körperziel'}:null],['Trainingskontinuität',continuity],['Kraftprogression',strength],['V-Taper',taper]].filter(x=>x[1]!==null);
 // No sole workout-count score promoted to a universal body score.
 const enough=components.length>=2||finite(goalScore);
 const score=enough?clamp(components.reduce((s,x)=>s+x[1].score,0)/components.length):null;
 const maxDay=[dates.at(-1),latest?.day].filter(Boolean).sort().at(-1)||null;
 return {score,components:components.map(([label,x])=>({label,...x})),trainingDays:days,confirmedSets:sets.filter(x=>x.day>=countStart).length,progress:{...progress,items:freshProgress,averageChangePct:pctProgress},taper:{series:tape,changePct:change},latest:maxDay,method:'Compass-Anzeigenheuristik; keine medizinische Referenz und kein Muskelwachstumsnachweis'};
}
