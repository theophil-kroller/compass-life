import {ANATOMY_REGIONS,exerciseMuscleRoles122} from './strength-anatomy-v57737.js';

const DAY = 86400000;
const shift = (date, offset) => new Date(Date.parse(date + 'T12:00Z') + offset * DAY).toISOString().slice(0,10);
const finite = Number.isFinite;
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const firstSet = exercise => (exercise.confirmedSets || []).find(set => set.confirmed === true && set.setNumber === 0)
 ?? (exercise.confirmedSets || []).find(set => set.confirmed === true && set.setNumber === 1);
const warmup = set => set.warmup === true || set.isWarmup === true || ['warm-up','warmup','warm_up','warmUp'].includes(set.setType ?? set.kind);
const validSet = set => (set.reps > 0 || set.durationSeconds > 0 || set.confirmed === true) && set.reps !== 0;
const median = values => {
 const sorted = [...values].sort((a,b)=>a-b), mid = Math.floor(sorted.length/2);
 return sorted.length % 2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
};

export function volume277(period,today) {
 const monday = shift(today,-((new Date(today+'T12:00Z').getUTCDay()+6)%7));
 const weeks = Array.from({length:6},(_,index)=>({start:shift(monday,7*(index-5)), muscles:{}, logged:0, unknown:0, assumed:0}));
 for (const session of period.sessions || []) {
  for (const set of session.sets || []) {
   if (!validSet(set)) continue;
   const day=set.completedDay || set.day || session.day;
   const week=weeks.findLast(item=>day>=item.start);
   if (!week || day>today) continue;
   const isWarmup=warmup(set);
   week.logged++;
   const roles=exerciseMuscleRoles122(set.exerciseId);
   if (!roles) {week.unknown++;continue;}
   if (!isWarmup && set.source==='garmin-fit-set') week.assumed++;
   for (const id of new Set([...roles.primary,...roles.secondary])) {
    const totals=week.muscles[id]??={direct:0,indirect:0,warmup:0};
    totals[isWarmup?'warmup':roles.primary.includes(id)?'direct':'indirect']++;
   }
  }
  const week=weeks.findLast(item=>session.day>=item.start);
  const unidentified=Math.max(0,(session.reportedSets||0)-(session.sets?.length||0));
  if (week && session.day<=today && unidentified) {week.unknown+=unidentified;week.logged+=unidentified;}
 }
 return weeks;
}

export function freshness277(row, now=Date.now(), rules={}) {
 const currentHours=Number.isFinite(rules.currentHours)&&rules.currentHours>=12&&rules.currentHours<=36?rules.currentHours:24;
 const limitedDays=Number.isFinite(rules.limitedDays)&&rules.limitedDays>=2&&rules.limitedDays<=5?rules.limitedDays:3;
 const contextDays=Number.isFinite(rules.contextDays)&&rules.contextDays>=4&&rules.contextDays<=10&&rules.contextDays>limitedDays?rules.contextDays:7;
 if (!row?.day && !row?.measuredAt) return 'fehlt';
 const timestamp=Date.parse(row.measuredAt||'');
 if (finite(timestamp)&&timestamp<=now) {
  const hours=(now-timestamp)/3600000;
  if(hours<currentHours)return 'aktuell';
  if(hours<=limitedDays*24)return 'eingeschränkt';
  if(hours<=contextDays*24)return 'Verlauf';
  return 'veraltet';
 }
 if (!/^\d{4}-\d{2}-\d{2}$/.test(row.day||'')) return 'fehlt';
 const age=(Date.parse(new Date(now).toLocaleDateString('sv-SE')+'T12:00Z')-Date.parse(row.day+'T12:00Z'))/DAY;
 if(age===0)return 'Uhrzeit fehlt';
 if(age<0)return 'fehlt';
 if(age<=limitedDays)return 'eingeschränkt';
 if(age<=contextDays)return 'Verlauf';
 return 'veraltet';
}

export function healthInputs277(model, warning, cardio, debt, bloodPressure, state={}) {
 const health=state.healthImports||{};
 const nights=(health.garminNights||[]).filter(row=>!row.deleted&&row.day<=model.today);
 const wellness=(health.garminWellness||[]).filter(row=>!row.deleted&&finite(Date.parse(row.at)));
 const byNight=new Map(nights.map(row=>[row.day,row]));
 const ids=['hrv','rhr','nightStress','sleep','batteryWake'];
 const result=Object.fromEntries(ids.map(id=>{
  const rows=model.metrics.find(metric=>metric.id===id)?.allRows||[];
  const row=rows.filter(row=>!row.deleted&&row.day<=model.today&&finite(row.value)).toSorted((a,b)=>a.day.localeCompare(b.day)).at(-1);
  if(!row)return [id,null];
  let measuredAt=row.measuredAt||row.timestamp||row.endAt||row.start||row.at||(typeof row.stamp==='string'&&row.stamp.includes('T')?row.stamp:null)||null;
  let timeBasis=measuredAt?'Messzeitpunkt':null;
  const night=byNight.get(row.day);
  if(!measuredAt&&night&&['hrv','sleep'].includes(id)) {
   measuredAt=night.end||null;
   if(measuredAt)timeBasis='Schlaffensterende';
  }
  if(!measuredAt&&night&&id==='nightStress') {
   const start=Date.parse(night.start||''),end=Date.parse(night.end||'');
   const last=wellness.filter(item=>finite(item.stress)&&Date.parse(item.at)>=start&&Date.parse(item.at)<=end).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
   measuredAt=last?.at||null;
   if(measuredAt)timeBasis='letzter Messpunkt';
  }
  if(!measuredAt&&night&&id==='batteryWake') {
   const end=Date.parse(night.end||'');
   const point=wellness.filter(item=>Date.parse(item.at)<=end&&end-Date.parse(item.at)<=30*60000&&finite(item.bodyBattery)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
   measuredAt=point?.at||null;
   if(measuredAt)timeBasis='letzter Messpunkt';
  }
  if(!measuredAt&&id==='rhr') {
   const source=(health.garminFitness||[]).filter(item=>!item.deleted&&item.day===row.day&&finite(item.restingHeartRate));
   measuredAt=source.map(item=>item.measuredAt||item.timestamp||item.at).find(value=>finite(Date.parse(value)))||null;
   if(measuredAt)timeBasis='Messzeitpunkt';
  }
  const signal=warning.signals.find(item=>item.id===id);
  return [id,{day:row.day,measuredAt:measuredAt||null,timeBasis,value:row.value,flag:signal?.bad===true,baseline:signal?.baseline??null}];
 }));
 if(result.hrv) result.hrv.momentum=warning.hrvModel.trends.find(item=>item.n===28)?.delta??null;
 if(result.rhr) result.rhr.momentum=cardio.byId.rhr.change;
 if(result.sleep) Object.assign(result.sleep,{deficit:debt.hours,nights:debt.count});
 if(bloodPressure) {
  const time=bloodPressure.measurementTime;
  result.bp={day:bloodPressure.day,measuredAt:/^\d\d:\d\d$/.test(time||'')?bloodPressure.day+'T'+time:null,timeBasis:'Messzeitpunkt',systolic:bloodPressure.systolic,diastolic:bloodPressure.diastolic};
 }
 return result;
}

function performance277(state, exerciseId, today) {
 const rows=[];
 for(const session of state.strengthGuidedSessions || []) {
  if(!session.completed || !session.startedAt) continue;
  const exercise=session.exercises?.find(item=>item.exerciseId===exerciseId);
  const set=exercise&&firstSet(exercise);
  const day=set?.completedDay||session.startedAt.slice(0,10);
  if(day>today||day<shift(today,-42)||!set||warmup(set)||!finite(set.weightKg)||!(set.reps>0)||!finite(set.rir)) continue;
  rows.push({day,at:set.completedAt||session.startedAt,reps:set.reps,rir:set.rir,kg:set.weightKg});
 }
 return rows.sort((a,b)=>a.at.localeCompare(b.at)).slice(-8);
}

export function adaptivePlan277(state, plan, {today, snapshot, nutrition, pain=false, now=Date.now()}={}) {
 const analysisFresh=Boolean(snapshot?.snapshot&&snapshot.stale===false&&!snapshot.error);
 const stored=analysisFresh?snapshot.snapshot.hypertrophy277||{}:{};
 const rawRules=state.strengthJournal?.hypertrophyFreshness||{};
 const freshnessRules={
  currentHours:Number(rawRules.currentHours)||24,
  limitedDays:Number(rawRules.limitedDays)||3,
  contextDays:Number(rawRules.contextDays)||7
 };
 const inputs=Object.fromEntries(['hrv','nightStress','rhr','sleep','batteryWake','bp'].map(key=>{
  const row=stored[key];
  return [key,{...row,freshness:freshness277(row,now,freshnessRules)}];
 }));
 const available=key=>['aktuell','eingeschränkt'].includes(inputs[key].freshness);
 const active=key=>inputs[key].freshness==='aktuell';
 const autonomic=['hrv','rhr','nightStress'].filter(key=>available(key)&&inputs[key].flag);
 const sleep=available('sleep')&&inputs.sleep.flag;
 const battery=available('batteryWake')&&inputs.batteryWake.flag;
 const recentAutonomic=autonomic.some(active);
 const bp=inputs.bp;
 const veryHigh=active('bp')&&(bp.systolic>=180||bp.diastolic>=120);
 const history=Object.fromEntries(plan.exercises.map(exercise=>[exercise.id,performance277(state,exercise.id,today)]));
 const declining=Object.entries(history).filter(([,rows])=>{
  const last=rows.at(-1), comparable=last&&rows.slice(0,-1).filter(row=>Math.abs(row.kg-last.kg)<.05).slice(-3);
  return last && last.day>=shift(today,-7) && comparable.length>=2 &&
   last.reps+last.rir<=median(comparable.map(row=>row.reps+row.rir))-2 && last.rir<=2;
 }).map(([id])=>id);
 const pressure=plan.exercises.filter(exercise=>exercise.ageDays!==null&&exercise.ageDays<=1&&exercise.sevenSets>=6).map(exercise=>exercise.id);
 const reasons=[];
 let mode='Growth';
 if(pain||veryHigh) {
  mode='Recovery';
  if(pain) reasons.push('Trainingsbeschwerden für heute erfasst. Krafttraining pausieren. Bei Beschwerdefreiheit ist leichte Bewegung möglich.');
  if(veryHigh) reasons.push('Sehr hoher Blutdruckwert erfasst. Heute kein Krafttraining. Nach einer Minute erneut messen und bei weiterhin mindestens 180 systolisch oder 120 diastolisch medizinisch Rücksprache halten.');
 } else if(sleep&&recentAutonomic&&active('sleep')||declining.length>=2) {
  mode='Maintenance';
  reasons.push(declining.length>=2?'Leistung bei vergleichbarer Last in mehreren Übungen gesunken.':'Schlaf und autonome Regeneration weichen aktuell von deiner Referenz ab.');
 } else if(sleep||autonomic.length||battery||declining.length||pressure.length||plan.cycle?.deloadActive||
  (!Object.keys(inputs).some(active)&&!Object.values(history).some(rows=>rows.length))) {
  mode='Consolidation';
  if(sleep) reasons.push('Schlaf unter persönlicher Referenz.');
  if(autonomic.length) reasons.push('Autonome Regeneration auffällig ('+autonomic.map(id=>({hrv:'HRV',rhr:'Ruhepuls',nightStress:'Nachtstress'})[id]).join(', ')+').');
  if(battery&&!sleep&&!autonomic.length) reasons.push('Body Battery unter persönlicher Referenz.');
  if(declining.length) reasons.push('Leistung bei gleicher Last gesunken.');
  if(pressure.length) reasons.push('Geplante Muskelgruppen zuletzt mehrfach belastet.');
  if(plan.cycle?.deloadActive) reasons.push('Entlastungswoche aktiv.');
  if(!Object.keys(inputs).some(active)&&!Object.values(history).some(rows=>rows.length)) reasons.push('Aktuelle Messungen und vergleichbare Trainingsleistung fehlen. Last und Umfang zunächst stabil halten.');
 } else reasons.push(Object.keys(inputs).some(active)
  ? 'Reguläre Progression nach bestätigter Trainingsleistung.'
  : 'Keine aktuelle Physiologie-Messung. Progression nur anhand bestätigter Trainingsleistung, nicht anhand angenommener Erholung.');
 const rir={Growth:2,Consolidation:3,Maintenance:4,Recovery:null}[mode];
 const decision={mode,reasons,rir,inputs,nutrition,history,declining,pressure,sourceDay:analysisFresh?snapshot.snapshot.day:null,analysisFresh,rules:freshnessRules,at:new Date(now).toISOString()};
 return {...plan,hypertrophy277:decision,exercises:plan.exercises.map(exercise=>{
  if(mode==='Growth') return exercise;
  const sets=mode==='Maintenance'?Math.max(1,Math.floor(exercise.sets*.65)):exercise.sets;
  const setCountChanges=[...(exercise.setCountChanges||[])];
  if(sets<exercise.sets)setCountChanges.push({from:exercise.sets,to:sets,reason:`Maintenance-Modus wegen ${reasons.join(' ')}`});
  return {...exercise,sets,setCountChanges,targetReps:exercise.targetReps?.slice(0,sets)??null,
   suggestedKg:finite(exercise.lastKg)&&finite(exercise.suggestedKg)&&exercise.suggestedKg>exercise.lastKg?exercise.lastKg:exercise.suggestedKg,
   progressionHint:mode==='Recovery'?'Training pausieren.':'Last stabilisieren · '+rir+' RIR anpeilen.'};
 })};
}

export function afterFirst277(decision, exercise, sets) {
 if(!decision||decision.mode==='Recovery') return null;
 const first=firstSet({confirmedSets:sets});
 if(!first||!finite(first.rir)||!finite(first.weightKg)||!(first.reps>0)||warmup(first)) return null;
 const matching=(decision.history[exercise.id]||[]).filter(row=>Math.abs(row.kg-first.weightKg)<.05);
 const reference=matching.length?median(matching.slice(-3).map(row=>row.reps+row.rir)):null;
 const below=reference!==null&&first.reps+first.rir<=reference-2;
 const hard=first.rir<decision.rir;
 return {reference,below,hard,remaining:Math.max(0,exercise.sets-sets.length-(below||hard?1:0)),
  rir:below||hard?Math.max(3,decision.rir):decision.rir,
  text:below||hard?'Satz war anstrengender als geplant oder als dein Vergleich. Einen verbleibenden Satz streichen, Reserve erhöhen.':'Erster Satz passt zum Plan. Satzanzahl und Reserve beibehalten.'};
}

export function coachHint277(q) {
 if(!q) return '';
 return `<section class="str277-hint" aria-label="Adaptive Hypertrophy Intelligence"><strong>Adaptive Hypertrophy Intelligence · ${q.mode}</strong><p>${escape(q.reasons.join(' '))} ${q.rir===null?'':'Ziel: '+q.rir+' RIR.'}</p><details><summary>Messgrundlage</summary><ul>${Object.entries(q.inputs).map(([id,row])=>`<li>${({hrv:'HRV',rhr:'Ruhepuls',nightStress:'Nachtstress',sleep:'Schlaf',batteryWake:'Body Battery',bp:'Blutdruck'})[id]} · ${escape(row.measuredAt?new Intl.DateTimeFormat('de-AT',{dateStyle:'short',timeStyle:'short'}).format(new Date(row.measuredAt)):row.day||'–')} · ${row.timeBasis?' · '+row.timeBasis:''} · ${row.freshness}${finite(row.value)?' · '+row.value:''}${finite(row.systolic)?' · '+row.systolic+'/'+row.diastolic+' mmHg':''}${finite(row.momentum)?' · Trend '+row.momentum:''}${finite(row.deficit)?' · Schlafdefizit '+row.deficit+' h ('+row.nights+'/28 Nächte)':''}</li>`).join('')}</ul><p>${q.nutrition?escape(q.nutrition.day)+' · protokolliert: '+(q.nutrition.kcal??'–')+' kcal · '+(q.nutrition.protein??'–')+' g Protein':'Ernährungsprotokoll fehlt'}. Protokollierte Mengen dienen als Kontext.</p><p>${q.analysisFresh?'Gesundheitsdaten lokal aktuell ausgewertet.':'Lokale Gesundheitsauswertung wird aktualisiert. Bis dahin fließt sie nicht in die Readiness ein.'} Der Garmin-Import enthält bei aktiven Sätzen häufig keine Aufwärmkennzeichnung. Ein Messwert mit unbekannter Uhrzeit bleibt aus der tagesaktuellen Readiness heraus.</p><p>Sportwissenschaftlich inspirierte Regeln. Garmin-Tageswerte mit unbekannter Uhrzeit werden am Vortag vorsichtig eingestuft. Autonome Marker bilden gemeinsam ein Signal.</p></details></section>`;
}

// Illustrative starting bands shared by all regions. The chart accepts optional
// per-region estimates, and the decision engine never reads these bands.
const starter = [4,8,16];
export function volumeChart277(weeks, state, host) {
 const groups=ANATOMY_REGIONS.filter(region=>weeks.some(week=>week.muscles[region.id]));
 if(!groups.length) {host.textContent='Noch keine zugeordneten Sätze in diesen sechs Kalenderwochen.';return;}
 host.innerHTML=`<label>Muskelgruppe <select>${groups.map(region=>`<option value="${escape(region.id)}">${escape(region.label)}</option>`).join('')}</select></label><div data-chart277></div>`;
 const select=host.querySelector('select'), plot=host.querySelector('[data-chart277]');
 function draw(){
  const personal=state.strengthJournal?.hypertrophyBands?.[select.value];
  const calibrated=Array.isArray(personal)&&personal.length===3&&personal.every((v,i)=>Number.isInteger(v)&&v>0&&v<=100&&(i===0||v>personal[i-1]));
  const [mv,mev,mrv]=calibrated?personal:starter;
  const values=weeks.map(week=>week.muscles[select.value]||{direct:0,indirect:0,warmup:0});
  const max=Math.max(mrv+4,...values.map(row=>row.direct));
  const y=value=>190-value*160/max;
  const ticks=Array.from(new Set([0,mv,mev,mrv,max])).sort((a,b)=>a-b);
  const stripes=[[0,mv,'#697079'],[mv,mev,'#f5d365'],[mev,mrv,'#5ac18e'],[mrv,max,'#e17878']];
  plot.innerHTML=`<svg viewBox="0 0 490 230" role="img" aria-label="Direkte Arbeitssätze pro Muskelgruppe und Kalenderwoche">
   <text x="35" y="17">Dokumentierte direkte Arbeitssätze</text>
   ${stripes.map(([low,high,color])=>`<rect x="36" y="${y(high)}" width="443" height="${y(low)-y(high)}" fill="${color}" opacity=".28"/>`).join('')}
   ${ticks.map(value=>`<text x="30" y="${y(value)+4}" text-anchor="end">${value}</text><path d="M36 ${y(value)}H479" stroke="currentColor" opacity=".22"/>`).join('')}
   <text x="475" y="${y(mv)-3}" text-anchor="end">MV</text><text x="475" y="${y(mev)-3}" text-anchor="end">MEV</text><text x="475" y="${y(mrv)-3}" text-anchor="end">MRV</text>
   ${values.map((row,index)=>{const x=74+index*73;return `<rect x="${x-13}" y="${y(row.direct)}" width="26" height="${190-y(row.direct)}" fill="#dcae3e"><title>${row.direct} direkte Arbeitssätze</title></rect><text x="${x}" y="${y(row.direct)-4}" text-anchor="middle">${row.direct||'–'}</text><text x="${x}" y="209" text-anchor="middle">${escape(weeks[index].start.slice(5))}</text>`;}).join('')}
   <text x="255" y="226" text-anchor="middle">Kalenderwoche ab Montag</text></svg>
   <div class="str277-legend"><span>Grau · unter MV</span><span>Gelb · Erhaltung</span><span>Grün · Wachstum</span><span>Rot · mögliche Überlastung</span></div>
   <p>MV ${mv} · MEV ${mev} · MRV ${mrv} Sätze/Woche. ${calibrated?'Hinterlegte':'Allgemeine illustrative'} Richtwerte, vorläufig und individuell zu kalibrieren. Rot markiert eine geschätzte Grenze. Überlastung lässt sich daraus allein nicht ableiten.</p>
   <table><thead><tr><th>Woche ab</th><th>Direkt</th><th>Indirekt</th><th>Aufwärmen</th></tr></thead><tbody>${values.map((row,index)=>`<tr><th>${escape(weeks[index].start)}${index===5?' · laufend':''}</th><td>${row.direct||'–'}</td><td>${row.indirect||'–'}</td><td>${row.warmup||'nicht erfasst'}</td></tr>`).join('')}</tbody></table>
   <p>Bei deinem V-Taper-Training zählen reguläre Sätze als Arbeitssätze. Aufwärmsätze werden nur separat ausgewiesen, wenn die Quelle sie ausdrücklich markiert. Aufwärmsätze gibt es hier nur beim Five-by-Five. Nicht markierte Garmin-Sätze werden als Arbeitssätze gewertet. ${weeks.reduce((n,w)=>n+w.unknown,0)} Sätze ohne Muskelzuordnung. Ein Satz kann mehrere Muskeln belasten. Muskelwerte nicht addieren. Als allgemeiner Bezug nennt ACSM ungefähr zehn Wochen­sätze je Muskelgruppe für Muskelwachstum. Die Grenzen MV/MEV/MRV bleiben Compass-Heuristiken und nicht individuell validiert. <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener noreferrer">ACSM 2026</a>. Seitenpaare mit gemeinsamer Kennung zählen einmal. Ein Strich steht für keine erfassten Sätze.</p>`;
 }
 select.addEventListener('change',draw);
 draw();
}
