import {bodyMeasurementObservations} from './body-measurements-v05918.js';

const validDay=x=>/^\d{4}-\d{2}-\d{2}$/.test(String(x||''));
const daysBetween=(a,b)=>Math.round((Date.parse(`${b}T12:00:00Z`)-Date.parse(`${a}T12:00:00Z`))/86400000);
const median=values=>{const x=values.filter(Number.isFinite).sort((a,b)=>a-b);return x.length?(x.length%2?x[(x.length-1)/2]:(x[x.length/2-1]+x[x.length/2])/2):null;};
const round=(x,n=2)=>Number.isFinite(x)?Number(x.toFixed(n)):null;

/** Observed shoulder/waist outcome. Pairing is deliberately strict so a
 * shoulder value from another session is never combined with a waist value.
 * Four matched check-ins spanning six weeks are required before calling a
 * trend stable or changed. The 1% boundary is a product noise guard, not a
 * biological or clinical threshold.
 */
export function coachVtaperOutcome127(state,{today}={}){
 const cut=validDay(today)?today:new Date().toISOString().slice(0,10),groups=new Map();
 for(const x of bodyMeasurementObservations(state,{today:cut})){
  if(!['shoulder','waist'].includes(x.regionId)||x.qualityStatus==='questionable')continue;
  const key=[x.at,x.source||'',x.method||'',x.protocol||''].join('|');
  const row=groups.get(key)||{day:x.day,at:x.at,source:x.source,method:x.method,protocol:x.protocol};
  row[x.regionId]=x.valueCm;groups.set(key,row);
 }
 const paired=[...groups.values()].filter(x=>Number.isFinite(x.shoulder)&&Number.isFinite(x.waist)&&x.waist>0)
  .sort((a,b)=>a.day.localeCompare(b.day)||String(a.at).localeCompare(String(b.at)));
 const byDay=new Map();for(const x of paired)byDay.set(x.day,x);
 const rows=[...byDay.values()].sort((a,b)=>a.day.localeCompare(b.day));
 const latest=rows.at(-1)||null,first=rows[0]||null;
 const enough=rows.length>=4&&daysBetween(rows[0].day,rows.at(-1).day)>=42;
 const initial=enough?rows.slice(0,2):[],recent=enough?rows.slice(-2):[];
 const ratioOf=x=>x.shoulder/x.waist;
 const startRatio=enough?median(initial.map(ratioOf)):null,trendRatio=enough?median(recent.map(ratioOf)):null,nowRatio=latest?ratioOf(latest):null;
 const change=enough?trendRatio-startRatio:null,relative=enough&&startRatio?change/startRatio:null;
 let status='building';
 if(enough)status=relative>=.01?'improving':relative<=-.01?'declining':'stable';
 const shouldersChange=enough?median(recent.map(x=>x.shoulder))-median(initial.map(x=>x.shoulder)):null;
 const waistChange=enough?median(recent.map(x=>x.waist))-median(initial.map(x=>x.waist)):null;
 const trendLabel={building:'Verlauf noch im Aufbau',improving:'Schulter‑Taille-Verhältnis verbessert sich',stable:'Schulter‑Taille-Verhältnis zuletzt stabil',declining:'Schulter‑Taille-Verhältnis zuletzt rückläufig'}[status];
 const detail=latest?`Aktuell ${round(nowRatio,3).toLocaleString('de-AT')} · ${latest.day}${enough?` · ${change>=0?'+':''}${round(change,3).toLocaleString('de-AT')} seit ${initial[0].day}`:''}`:'Noch keine gepaarte Schulter- und Taillenmessung.';
 return {status,trendLabel,detail,count:rows.length,spanDays:first&&latest?daysBetween(first.day,latest.day):0,
  latestDay:latest?.day||null,latestRatio:nowRatio,delta:change,relativeChange:relative,
  shoulderDelta:shouldersChange,waistDelta:waistChange,rows,
  strategy:status==='improving'?'Das Verhältnis entwickelt sich in die gewünschte Richtung. Den moderaten Kalorienrahmen und den aktuellen Trainingsplan beibehalten, solange die Leistung stabil bleibt.':
   status==='stable'?'Kein klarer Verhältnisfortschritt im letzten Messblock. Gewicht nicht reflexartig erhöhen: bei bestätigtem Schulterplateau zuerst einen kleinen, kontrollierten Volumenschritt prüfen; das Kaloriendefizit moderat halten.':
   status==='declining'?'Das Verhältnis ist im letzten Messblock zurückgegangen. Taille und Schultern getrennt betrachten; keine pauschale Trainingssteigerung. Bei stabiler Taille und bestätigtem Schulterplateau gezielt das Schultervolumen prüfen.':
   'Verlauf noch im Aufbau. Bis vier gepaarte Messungen über mindestens sechs Wochen vorliegen, den Plan über bestätigte Wiederholungen und RIR steuern.'};
}

/** Add at most one weekly set to the shoulder movement only when a repeated
 * outcome plateau and a real, recoverable performance plateau agree. This is
 * reversible and only changes the proposed next workout, never saved history.
 */
export function coachVtaperSetAdjustment127(outcome,exercises,{weeklyShoulderSets=null,healthAttention=false,deload=false,pain=false}={}){
 if(!outcome||!['stable','declining'].includes(outcome.status)||!Array.isArray(exercises)||healthAttention||deload||pain||
   (Number.isFinite(weeklyShoulderSets)&&weeklyShoulderSets>=10))return {exercises,change:null};
 const candidate=exercises.find(x=>x.primary==='shoulders'&&x.plateauEvidence?.status==='possible-plateau'&&
   x.plateauEvidence?.action==='consider-volume'&&x.plateauEvidence?.days>=42&&
   (x.plateauEvidence?.observations||[]).slice(-2).length===2&&
   (x.plateauEvidence.observations||[]).slice(-2).every(s=>Number.isFinite(s.rir)&&s.rir>=2));
 if(!candidate)return {exercises,change:null};
 const change={exerciseId:candidate.id,from:candidate.sets,to:candidate.sets+1,
  reason:'Schulter‑Taille-Verhältnis ohne klaren Fortschritt, dazu ein wiederholtes Schulterplateau und RIR ≥2 in den letzten zwei vergleichbaren Einheiten. Ein zusätzlicher Arbeitssatz ist der nächste kleine Test.'};
 return {exercises:exercises.map(x=>x===candidate?{...x,sets:x.sets+1,
  setCountChanges:[...(x.setCountChanges||[]),{from:x.sets,to:x.sets+1,reason:change.reason}],
  coachOutcomeAdjustment127:true}:x),change};
}
