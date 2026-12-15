/** Descriptive evidence for the existing Early Warning snapshot. No diagnosis.
 * Medical reference rules and personal statistical signals are kept separate.
 */
import {bpDerived222} from './healthspan-bp-metadata-v059222.js';
import {ageAt197} from './healthspan-clinical-v059197.js';
export const WARNING_EVIDENCE_SOURCES=Object.freeze({
 fib4:{organization:'AASLD',title:'Practice Guidance on the clinical assessment and management of nonalcoholic fatty liver disease',year:2023,url:'https://doi.org/10.1097/HEP.0000000000000323',checked:'2026-12-15'},
 bp:{organization:'ESC',title:'2024 ESC Guidelines for the management of elevated blood pressure and hypertension',year:2024,url:'https://doi.org/10.1093/eurheartj/ehae178',checked:'2026-12-15'}
});
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00Z'))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;
const shift=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2:null;};
const valid=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function bpEvidence111(row){
 if(!row||row.deleted||row.method==='estimated'||row.kind!=='bp'||row.unit!=='mmHg'||!dayOK(row.day)||!valid(row.systolic,30,350)||!valid(row.diastolic,15,250))return null;
 const d=bpDerived222(row);if(!d)return null;
 const time=/^([01]\d|2[0-3]):[0-5]\d/.exec(row.measurementTime||'')?.[0];
 const hour=time?Number(time.slice(0,2)):null;
 // Recorded clock time is a fallback. Explicit wake/bed timestamps take priority.
 const stamp=dayOK(row.day)&&time?Date.parse(row.day+'T'+time+':00Z'):NaN;
 const wake=Date.parse(row.wakeTime||''),bed=Date.parse(row.bedTime||'');
 const slot=Number.isFinite(stamp)&&Number.isFinite(wake)&&Math.abs(stamp-wake)<=3*3600000&&stamp>=wake?'morning':
  Number.isFinite(stamp)&&Number.isFinite(bed)&&bed>=stamp&&bed-stamp<=3*3600000?'evening':
  hour===null?'unknown':hour>=5&&hour<12?'morning':hour>=17?'evening':'other';
 return {day:row.day,slot,context:row.context||'unknown',source:row.source||'',time:time||null,
  sys:row.systolic,dia:row.diastolic,pp:d.pp,map:row.position==='standing'||row.movement==='yes'?null:d.map,
  rpp:valid(row.pulse,15,250)&&row.movement!=='yes'&&row.position!=='standing'?row.systolic*row.pulse:null,
  afib:row.afibIndicator==='yes',formula:'PP = SYS − DIA; MAP ≈ DIA + PP/3; RPP = SYS × Puls'};
}
export function fib4Evidence111(rows,birthDate){
 if(!Array.isArray(rows)||!dayOK(birthDate))return [];
 const days=new Map();
 for(const r of rows){if(!r||r.deleted||!dayOK(r.day)||!['ast','alt','platelets'].includes(r.kind))continue;
  const unit=String(r.unit||'').toLowerCase().replace(/\s/g,'');
  if((r.kind==='platelets'?!['g/l','gi/l','10^9/l'].includes(unit):unit!=='u/l')||!valid(r.value,0,10000)||r.value===0)continue;
  const group=days.get(r.day)||{}; (group[r.kind]??=[]).push(r);days.set(r.day,group);
 }
 return [...days].sort(([a],[b])=>a.localeCompare(b)).flatMap(([day,g])=>{
  // Do not mix ambiguous measurements or results from different laboratories.
  if(!['ast','alt','platelets'].every(k=>g[k]?.length===1))return [];
  const [ast,alt,platelets]=['ast','alt','platelets'].map(k=>g[k][0]);
  const source=String(ast.source||'').trim();
  if(!source||![alt,platelets].every(r=>String(r.source||'').trim()===source))return [];
  const age=ageAt197(birthDate,day);if(!Number.isFinite(age)||age<18)return [];
  return [{day,value:age*ast.value/(platelets.value*Math.sqrt(alt.value)),ratio:ast.value/alt.value,age,source,
   inputs:{ast:ast.value,alt:alt.value,platelets:platelets.value},formula:'Alter × AST / (Thrombozyten × √ALT)',reference:WARNING_EVIDENCE_SOURCES.fib4}];
 });
}
export function personalSeries111(rows,today,key){
 if(!dayOK(today))return null;
 const byDay=new Map();for(const r of rows){if(!dayOK(r.day)||r.day>today||!Number.isFinite(r[key]))continue;const a=byDay.get(r.day)||[];a.push(r[key]);byDay.set(r.day,a);}
 const points=[...byDay].sort(([a],[b])=>a.localeCompare(b)).map(([day,v])=>({day,value:median(v)}));
 const summarize=a=>{const value=median(a.map(r=>r.value));return {n:a.length,median:value,mad:value===null?null:median(a.map(r=>Math.abs(r.value-value)))};};
 const windows=[7,30,90,365].map(n=>({days:n,...summarize(points.filter(r=>r.day>=shift(today,1-n)))}));
 const recent=points.filter(r=>r.day>=shift(today,-29)),base=points.filter(r=>r.day>=shift(today,-120)&&r.day<shift(today,-29));
 const a=summarize(recent),b=summarize(base),delta=a.n>=14&&b.n>=30?a.median-b.median:null;
 return {key,windows,all:summarize(points),recent:a,baseline:b,delta,points:points.slice(-365),
  // Statistical observation threshold, not a medical cut-off.
  unusual:delta!==null&&Math.abs(delta)>Math.max(3,3*b.mad)};
}
/** Compare completed nights only. Resolution floors prevent tiny rounding changes
 * from triggering a personal observation. These are statistical UI heuristics.
 */
export function recoveryPattern111(metrics,today){
 if(!dayOK(today))return null;
 const specs=[['nightHR','Nachtpuls',1,1],['hrv','HRV',-1,1],['nightStress','Nachtstress',1,1],['batteryCharge','Body-Battery-Aufladung',-1,1],['sleep','Schlafdauer',-1,.25]];
 const signals=[];
 for(const [id,label,direction,resolution] of specs){
  const rows=metrics?.find(m=>m.id===id)?.allRows||[],byDay=new Map();
  for(const r of rows)if(dayOK(r?.day)&&r.day<today&&r.day>=shift(today,-35)&&Number.isFinite(r.value))byDay.set(r.day,r.value);
  const recent=[...byDay].filter(([d])=>d>=shift(today,-7)).map(([,v])=>v);
  const base=[...byDay].filter(([d])=>d<shift(today,-7)).map(([,v])=>v);
  if(recent.length<4||base.length<14)continue;
  const baseline=median(base),mad=median(base.map(v=>Math.abs(v-baseline))),current=median(recent);
  if((current-baseline)*direction>Math.max(resolution,3*mad))
   signals.push({id,label,current,baseline,delta:current-baseline,recentN:recent.length,baseN:base.length});
 }
 if(signals.length<2)return null;
 return {id:'recovery-combined',level:'notice',title:'Mehrere Erholungsmarker weichen ab',
  meaning:'Mehrere Messreihen liegen in den letzten sieben Nächten ungünstiger als in den vorherigen 28 Tagen. Belastung, Schlaf oder Messbedingungen können mitwirken.',
  action:'Erholung und Befinden beobachten. Bei Beschwerden oder anhaltender Veränderung ärztlich besprechen.',
  rule:'Mindestens zwei Marker mit je 4/7 aktuellen und 14/28 Referenztagen; Abweichung über 3 × MAD und Messauflösung',
  source:'Garmin und vorhandene Schlafdaten',signals,n:signals.length};
}
export function warningEvidence111(model){
 const today=model.today;if(!dayOK(today))return {hints:[],series:[],labs:[]};
 const raw=(model.clinical||[]).filter(r=>r?.day<=today),seen=new Set();
 const bp=raw.filter(r=>{const k=r.measurementTime?`${r.day}|${r.measurementTime}|${r.systolic}|${r.diastolic}`:r.id;if(!k||seen.has(k))return false;seen.add(k);return true;}).map(bpEvidence111).filter(Boolean);
 const groups=new Map();for(const r of bp){const key=r.context+'|'+r.slot;const a=groups.get(key)||[];a.push(r);groups.set(key,a);}
 const series=[];for(const [group,rows] of groups)for(const key of ['pp','map','rpp']){
  const s=personalSeries111(rows,today,key);if(s?.all.n)series.push({...s,group});
 }
 const hints=[];
 const afibDays=[...new Set(bp.filter(r=>r.afib&&r.day>=shift(today,-6)).map(r=>r.day))].sort();
 if(afibDays.length)hints.push({id:'afib',level:afibDays.length>=2?'clarify':'observe',title:'Rhythmushinweis am Blutdruckgerät',
  meaning:afibDays.length>=2?'Wiederholte Gerätehinweise können auf eine Rhythmusstörung hinweisen.':'Ein einzelner Gerätehinweis kann verschiedene Ursachen haben.',
  action:afibDays.length>=2?'Bitte zeitnah ärztlich abklären lassen.':'In Ruhe erneut messen und den Verlauf beobachten.',
  days:afibDays,n:bp.filter(r=>r.afib&&r.day>=shift(today,-6)).length,rule:'AFib-Gerätehinweise an mindestens zwei Tagen innerhalb von sieben Tagen',source:'Blutdruckgerät'});
 for(const s of series.filter(s=>s.key==='pp'&&s.group.startsWith('home|')&&s.unusual&&s.delta>0&&s.points.at(-1)?.day>=shift(today,-6))){
  hints.push({id:'pp:'+s.group,level:'notice',title:'Pulsdruck über deiner Langzeitspanne',
   meaning:'Der Unterschied zwischen oberem und unterem Blutdruck ist im letzten Monat größer als in der Vorperiode. Pulsdruck ist ein indirekter, unspezifischer Hinweis.',
   action:'Unter vergleichbaren Bedingungen weiter messen. Bei anhaltender Veränderung ärztlich besprechen.',
   n:s.recent.n,baseN:s.baseline.n,delta:s.delta,points:s.points.slice(-90),unit:'mmHg',rule:'30 Tage gegenüber vorherigen 90 Tagen; mindestens 14 bzw. 30 Messtage; Differenz über 3 × MAD und 3 mmHg',source:'Heim-Blutdruck'});
 }
 const recovery=recoveryPattern111(model.metrics,today);if(recovery)hints.push(recovery);
 const labs=fib4Evidence111(raw,model.profile?.birthDate);
 const latest=labs.at(-1),prior=labs.at(-2);
 if(latest&&prior&&latest.value>prior.value&&latest.age>=36&&latest.value>=(latest.age>65?2:1.3)){
  hints.push({id:'fib4',level:'notice',title:'FIB-4 im Verlauf gestiegen',meaning:'Der FIB-4 ist ein indirekter Laborindex. Die Schwellen gelten für die Risikoeinordnung bei entsprechender Lebererkrankung.',
   action:'Den Verlauf im klinischen Kontext ärztlich besprechen.',n:2,rule:'AASLD · altersabhängige Schwellen bei MASLD; nur gleichdatierte Laborwerte',source:latest.source});
 }
 return {hints:hints.sort((a,b)=>({clarify:0,notice:1,observe:2}[a.level]-{clarify:0,notice:1,observe:2}[b.level])).slice(0,3),series,labs,computedAt:new Date().toISOString()};
}
