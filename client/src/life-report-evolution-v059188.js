/** Compass Life 0.5.91.88: source-traceable nutrition, coach and Smart Tape report additions.
 * Pure, local-only calculations. Report period is authoritative; missing records are not zeroes.
 */
import {nutritionFoods} from './personal-journal-v5692.js';
import {nutrientEntry} from './nutrition-intelligence-v57712.js';
import {confirmedCoachSets187,comparableCoachProgress187,pairedTapeRatios187} from './life-body-strength-v059187.js';
import {bodyMeasurementObservations} from './body-measurements-v05918.js';

const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}/.test(s)?s.slice(0,10):'';
const inWindow=(d,w)=>d&&d>=w.start&&d<=w.end;
const val=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const r=(x,d=1)=>Math.round(x*10**d)/10**d;
const sum=a=>a.reduce((n,x)=>n+x,0);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=d=>Date.parse(d+'T12:00:00Z');
/** Only actually logged food rows are included. Unknown nutrients are counted, not added as zero. */
export function nutritionReportModel88(state={},w){
 const all=(state.nutritionJournal?.entries||[]).filter(e=>e&&!e.deleted&&inWindow(date(e.at||e.day),w));
 const foods=new Map(nutritionFoods(state).map(x=>[x.id,x]));
 const groups=new Map(),keys=['kcal','protein','carbs','fat','fiber'];
 for(const e of all){
  const d=date(e.at||e.day),group=groups.get(d)||{day:d,entries:0,values:{},known:{},unknown:{},estimated:{}};
  group.entries++;let item;try{item=nutrientEntry(foods.get(e.foodId)||e.foodSnapshot,e);}catch{item={knownKeys:new Set(),values:{},estimatedKeys:new Set(),partialKeys:new Set()};}
  for(const key of keys){
   if(item.knownKeys.has(key)&&val(item.values[key])!==null){group.values[key]=(group.values[key]||0)+item.values[key];group.known[key]=(group.known[key]||0)+1;
    if(item.estimatedKeys.has(key)||item.partialKeys.has(key))group.estimated[key]=(group.estimated[key]||0)+1;
   }else group.unknown[key]=(group.unknown[key]||0)+1;
  }
  groups.set(d,group);
 }
 const days=[...groups.values()].sort((a,b)=>a.day.localeCompare(b.day));
 const macro={};for(const key of keys){const known=days.filter(x=>x.known[key]>0),complete=known.filter(x=>!x.unknown[key]);
  macro[key]={days:known.length,completeDays:complete.length,mean:known.length?r(sum(known.map(x=>x.values[key]))/known.length):null,points:known.map(x=>({day:x.day,value:r(x.values[key])})),estimatedDays:known.filter(x=>x.estimated[key]>0).length};}
 const target=Number(state.nutritionJournal?.proteinCoach88?.targetG);
 const proteinTarget=Number.isFinite(target)&&target>=60&&target<=250?target:null;
 const goalCoverage=proteinTarget===null?null:days.filter(x=>x.known.protein>0&&!x.unknown.protein).map(x=>({day:x.day,protein:x.values.protein,met:x.values.protein>=proteinTarget}));
 return {days,entries:all.length,macro,proteinTarget,goalCoverage,goalMetDays:goalCoverage?.filter(x=>x.met).length??null,notes:'Tage ohne Eintrag sind unbekannt. Protokollierte kcal sind keine gemessene Energiebilanz.'};
}
export function coachReportModel88(state={},w){
 const sets=confirmedCoachSets187(state,w.end,{lookback:w.days}).filter(s=>inWindow(s.day,w));
 const trainingDays=[...new Set(sets.map(x=>x.day))].sort();
 const progress=comparableCoachProgress187(sets).items.filter(x=>inWindow(x.firstDay,w)&&inWindow(x.lastDay,w));
 const monthCount=new Map();for(const d of trainingDays){const m=d.slice(0,7);monthCount.set(m,(monthCount.get(m)||0)+1);}
 const knownLoad=sets.filter(x=>val(x.weightKg)!==null&&val(x.reps)!==null);
 return {sets,trainingDays,progress,monthCount:[...monthCount].sort().map(([month,value])=>({label:month,value})),loadKnownSets:knownLoad.length,volumeKgReps:r(sum(knownLoad.map(x=>x.reps*x.weightKg))),notes:'Coach: ausschließlich bestätigte Sätze. Satzvolumen (kg×Wdh.) beschreibt Trainingsarbeit, nicht gemessene Hypertrophie.'};
}
export function tapeReportModel88(state={},w){
 const series=pairedTapeRatios187(state,w.end,{lookback:w.days}).filter(x=>inWindow(x.day,w));
 const regions=new Map();for(const x of bodyMeasurementObservations(state,{today:w.end})){
  if(!inWindow(x.day,w)||x.qualityStatus==='questionable')continue;
  const arr=regions.get(x.regionId)||[];arr.push({day:x.day,at:x.at,cm:x.valueCm});regions.set(x.regionId,arr);
 }
 const measures=[...regions].map(([region,values])=>{
  values.sort((a,b)=>a.at.localeCompare(b.at));const first=values[0],last=values.at(-1);
  return {region,count:values.length,first:first?.cm??null,last:last?.cm??null,changeCm:values.length>1?r(last.cm-first.cm):null};
 }).sort((a,b)=>a.region.localeCompare(b.region));
 const first=series[0]||null,last=series.at(-1)||null;
 return {series,first,last,ratioChangePct:first&&last&&series.length>1?r((last.ratio/first.ratio-1)*100,2):null,regions:measures,notes:'Nur gleiche Check-in-Zeit, Quelle und Messmethode. V-Taper ist ein Umfangsverhältnis; keine direkte Muskelmassenmessung.'};
}
export function reportExpansionModel88(state={},w){return {nutrition:nutritionReportModel88(state,w),coach:coachReportModel88(state,w),tape:tapeReportModel88(state,w)};}

/** Fixed time axis; no interpolated points. A star marks the first true measurement. */
export function vTaperSvg88(series=[],w){
 const points=series.filter(x=>inWindow(date(x.day),w)&&val(x.ratio)!==null).sort((a,b)=>a.day.localeCompare(b.day));
 if(!points.length)return '';
 const W=920,H=270,L=76,R=35,T=42,B=57,lo=Math.min(...points.map(x=>x.ratio)),hi=Math.max(...points.map(x=>x.ratio));
 const gap=Math.max(.035,(hi-lo)*.24),bottom=lo-gap,top=hi+gap;
 const X=d=>L+(time(d)-time(w.start))/Math.max(1,time(w.end)-time(w.start))*(W-L-R);
 const Y=v=>T+(top-v)/(top-bottom)*(H-T-B);
 const grid=[0,.25,.5,.75,1].map(p=>{const y=T+p*(H-T-B),v=top-p*(top-bottom);return `<line x1="${L}" y1="${r(y)}" x2="${W-R}" y2="${r(y)}" stroke="#e5eee8"/><text x="${L-8}" y="${r(y+4)}" font-size="14" text-anchor="end" fill="#667a6f">${r(v,3)}</text>`;}).join('');
 const spaced=points.length>1?points.map(x=>`${r(X(x.day))},${r(Y(x.ratio))}`).join(' '):'';
 const star=(x,y)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,v=i%2?7:15;return `${r(x+Math.cos(a)*v)},${r(y+Math.sin(a)*v)}`;}).join(' ');
 const dots=points.map((x,i)=>{const cx=r(X(x.day)),cy=r(Y(x.ratio)),start=i===0;return start?`<polygon points="${star(cx,cy)}" fill="#bb9450" stroke="#fff" stroke-width="2"><title>★ Beginn ${safe(x.day)} · ${r(x.ratio,3)}</title></polygon>`:`<circle cx="${cx}" cy="${cy}" r="${i===points.length-1?7:4}" fill="${i===points.length-1?'#204e3d':'#7ba694'}" stroke="#fff" stroke-width="2"><title>${safe(x.day)} · ${r(x.ratio,3)}</title></circle>`;}).join('');
 const first=points[0],last=points.at(-1);
 const firstText=`★ Beginn: ${first.day} · ${r(first.ratio,3)}`;
 const lastText=`Aktuell: ${last.day} · ${r(last.ratio,3)}`;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="V-Taper über den gewählten Berichtszeitraum, ${points.length} vollständige Messungen"><text x="${L}" y="22" font-size="16" fill="#876934">${safe(firstText)}</text><text x="${W-R}" y="22" text-anchor="end" font-size="16" fill="#234b3c">${safe(lastText)}</text>${grid}${spaced?`<polyline points="${spaced}" fill="none" stroke="#c6d9cd" stroke-width="2" stroke-dasharray="3 7"/>`:''}${dots}<text x="${L}" y="${H-16}" font-size="13" fill="#62776a">${safe(w.start)}</text><text x="${W-R}" y="${H-16}" text-anchor="end" font-size="13" fill="#62776a">${safe(w.end)}</text></svg>`;
}
