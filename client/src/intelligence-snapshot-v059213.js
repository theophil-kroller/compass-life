import {warningEvidence111} from './personal-warning-evidence-v0592111.js';
import {healthInputs277} from './strength-hypertrophy-v059277.js';
import {homeProtocol276,recoveryCoach276} from "./local-health-coach-v059276.js";
/** Local, derived, disposable snapshot. No transport, polling or UI dependencies. */
import {brief71,trends71} from './cardio-trends-v059271.js';
import {bpModel209} from './healthspan-cardio-v059209.js';
import {healthspanModel191} from './healthspan-v059191.js';
import {earlyWarning211} from './healthspan-early-warning-v059211.js';
import {capacity203} from './healthspan-capacity-v059203.js';
import {sleepDebt210} from './healthspan-consolidation-v059210.js';
import {healthIndex196} from './healthspan-longevity-v059196.js';
export const SNAPSHOT_VERSION=2;
const finite=Number.isFinite;
const shift=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&finite(Date.parse(d+'T12:00Z'))&&new Date(d+'T12:00Z').toISOString().slice(0,10)===d;
const round=v=>finite(v)?Math.round(v*10)/10:null;
// Only the Health Connect inputs consumed by the snapshot; deterministic and bounded.
export function snapshotHealthDays216(rows,today){
 const map=new Map();for(const r of Array.isArray(rows)?rows:[]){if(!dayOK(r?.day)||r.day>today||r.day<shift(today,-92))continue;
 const sleepMinutes=finite(r.sleepMinutes)&&r.sleepMinutes>=1&&r.sleepMinutes<=1440?r.sleepMinutes:null;
 const steps=finite(r.steps)&&r.steps>=0&&r.steps<=200000?r.steps:null;
 if(sleepMinutes!==null||steps!==null)map.set(r.day,{day:r.day,sleepMinutes,steps});}
 return [...map.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
const coverage216=v=>[finite(v?.battery?.value)?1:0,v?.hrv?.recentN||0,v?.sleepDebt?.count||0,Array.isArray(v?.capacity?.components)?v.capacity.components.length:0,v?.warning?.evaluated||0];
export async function snapshotSignature213({state,today,healthDays=[]}){
 const h=state.healthImports||{},j=state.nutritionJournal||{},b=state.healthspan191||{};
 // Include actual values, not just lengths/last dates: imports can correct historic rows.
 const input=JSON.stringify([SNAPSHOT_VERSION,"hypertrophy277","warningEvidence111",today,h.garminNights,h.garminWellness,h.garminHrv,h.garminFitness,h.garminSessions,snapshotHealthDays216(healthDays,today),j.entries,j.customFoods,state.workTime?.days,b.measurements,b.labArchive192,b.profile?.birthDate,b.profile?.hrvAnchor222]);
 const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
 return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
export function snapshotFromModel213(m,fitness=[],computedAt=new Date().toISOString(),state={}){
 const q=earlyWarning211(m),cap=capacity203(m,fitness),metric=id=>m.metrics?.find(r=>r.id===id)?.allRows||[];
 const series=(id,n,lo,hi)=>{const map=new Map(metric(id).filter(r=>finite(r.value)&&r.value>=lo&&r.value<=hi&&!r.deleted).map(r=>[r.day,r.value]));return Array.from({length:n},(_,i)=>{const day=shift(m.today,i-n+1);return {day,value:round(map.get(day))};});};
 const sig=id=>q.signals.find(r=>r.id===id),battery=series('batteryWake',8,0,100),last=battery.slice(-2).filter(r=>r.value!==null).at(-1)||null,hrv=sig('hrv'),wake=sig('batteryWake');
 const dailyBattery=series('battery',8,0,100),lastDaily=dailyBattery.slice(0,-1).filter(r=>r.value!==null).at(-1)||null;
 const index=healthIndex196(m.metrics,m.today,'28');
 const debt=sleepDebt210(metric('sleep'),m.today,28),prev=sleepDebt210(metric('sleep'),shift(m.today,-28),28);
 const debtDelta=debt.count===28&&prev.count===28?round(debt.hours-prev.hours):null;
 const bp=bpModel209(m),readings=bp.all,cardio=trends71(m,readings);
 const evidence=warningEvidence111(m);
 return {version:SNAPSHOT_VERSION,day:m.today,computedAt,personalEvidence:{...evidence,computedAt,series:evidence.series.map(s=>({...s,points:s.points.slice(-90)}))},hypertrophy277:healthInputs277(m,q,cardio,debt,bp.latest&&['OMRON','OMRON TruRead'].includes(bp.latest.source)&&bp.latest.movement!=='yes'?bp.latest:null,state),cardio71:brief71(cardio),home276:homeProtocol276(readings,m.today),coach276:recoveryCoach276(cardio),warning:{status:q.status,action:q.action,insight:q.insight,period:{start:q.start,end:q.end,baselineStart:q.baseStart,baselineEnd:q.baseEnd},flags:q.signals.filter(x=>x.bad===true).map(x=>x.id),evaluated:q.evaluated,signals:q.signals.filter(x=>x.bad===true).map(x=>({id:x.id,label:x.label,unit:x.unit,current:round(x.current),baseline:round(x.baseline),referenceKind:x.referenceKind||null,referenceStart:x.referenceStart||null,referenceEnd:x.referenceEnd||null}))},
   battery:{value:last?.value??null,day:last?.day??null,median7:round(wake.current),delta:round(wake.delta),recentN:wake.recentN,baseN:wake.baseN,points:battery},
   dailyBattery:{value:lastDaily?.value??null,day:lastDaily?.day??null,points:dailyBattery.slice(0,-1)},
   healthScore:{value:round(index.current.score),momentum:round(index.momentum),start:index.current.start,end:index.current.end,domains:index.current.parts.filter(p=>p.score!==null).length},
   hrv:{rangeLow:round(hrv.rangeLow),rangeHigh:round(hrv.rangeHigh),rangeN:hrv.baseN,mean7:q.hrvModel.stale?null:round(q.hrvModel.mean7),median7:null,baseline:round(hrv.baseline),delta:round(hrv.delta),recentN:hrv.recentN,baseN:hrv.baseN,referenceKind:hrv.referenceKind,referenceStart:hrv.referenceStart,referenceEnd:hrv.referenceEnd,comparison:hrv.hrvComparison,trends:q.hrvModel.trends.map(t=>({n:t.n,delta:round(t.delta),count:t.count})),points:series('hrv',8,1,500)},
   sleepDebt:{hours:round(debt.hours),count:debt.count,n:28,delta:debtDelta,start:debt.start,end:debt.end,points:debt.points.map(p=>({day:p.day,value:p.debt===null?null:round(p.cumulative)}))},
   capacity:{value:round(cap.current),day:cap.date,baseline:round(cap.baseline),delta:round(cap.delta),momentum:round(cap.momentum),components:cap.ids}};
}
export function computeSnapshot213({state,today,healthDays=[]}){return snapshotFromModel213(healthspanModel191(state,{today,span:'28',healthDays}),state.healthImports?.garminFitness||[],new Date().toISOString(),state);}
export function validSnapshot213(v){return v?.version===SNAPSHOT_VERSION&&dayOK(v.day)&&finite(Date.parse(v.computedAt))&&typeof v.signature==='string'&&/^[a-f0-9]{64}$/.test(v.signature)&&['attention','watch','stable','unknown'].includes(v.warning?.status)&&!!v.battery&&!!v.hrv&&!!v.sleepDebt&&!!v.capacity;}
/** Local lifecycle. Read the encrypted cache before first Today paint on unlock.
 * No network dependency; retain confirmed minimal Health Connect inputs offline.
 */
export function createSnapshotEngine213({context,load,save,visible=()=>true,defer,signature=snapshotSignature213,compute=computeSnapshot213,onChange=()=>{}}){
 let value=null,dirty=true,queued=false,running=false,epoch=0,revision=0,active=false,error=false,waitingSource=false,dropSource=false,verified=false;
 const notify=()=>{try{onChange(read());}catch(ex){console.warn('Compass: Statusanzeige konnte nicht aktualisiert werden',ex);}};
 let ticket=0,urgent=false;
 function refreshNow(){
   if(!active)return;
   dirty=true;urgent=true;
   if(!running&&visible()&&context()?.state){ticket++;queued=false;return run(epoch);}
 }
 function read(){const c=context();return {snapshot:active&&c?.state?value:null,stale:!active||!value||dirty||waitingSource||value.day!==c?.today,pending:active&&(queued||running||dirty),verified:active&&verified&&!waitingSource&&value?.day===c?.today,error,waitingSource};}
 function enqueue(){if(!active||!dirty||queued||running||!visible()||!context()?.state)return;if(urgent){void run(epoch);return;}queued=true;const e=epoch,t=++ticket;defer(()=>{if(e!==epoch||t!==ticket)return;queued=false;void run(e);});}
 async function run(e){if(!active||e!==epoch||!visible()||!context()?.state)return;urgent=false;running=true;const rev=revision;let changed=false;try{
   const raw=context(),confirmed=raw.healthDaysReady!==false;
   const cachedSource=Array.isArray(value?.sourceHealthDays)?value.sourceHealthDays:null;
   const c={...raw,healthDays:snapshotHealthDays216(confirmed?raw.healthDays:dropSource?[]:cachedSource||raw.healthDays,raw.today)};
   const key=await signature(c);
   const current=()=>e===epoch&&active&&rev===revision&&context()?.state===raw.state&&context()?.today===raw.today;
   if(!current()){changed=true;return;}
   const same=!error&&value?.day===c.today&&value.signature===key&&validSnapshot213(value);
   if(!same){
     const next={...compute(c),signature:key};if(!validSnapshot213(next))throw Error('Ungültiger Snapshot');
     // Legacy .15 snapshots do not identify their remote inputs. Do not overwrite
     // a useful last calculation with a poorer unconfirmed startup result.
     if(!confirmed&&!dropSource&&value&&cachedSource===null&&coverage216(value).some((count,i)=>count>coverage216(next)[i])){waitingSource=true;verified=false;dirty=false;error=false;return;}
     if(confirmed||cachedSource!==null||dropSource)next.sourceHealthDays=c.healthDays;
     // Commit before declaring fresh; on storage failure retain the computed values
     // in memory, report the failure and retry on the next actual event.
     value=next;notify();
     try{await save(next);}catch(ex){if(current())value=next;throw ex;}
     if(!current()){changed=true;return;}value=next;
   }else if(raw.healthDaysReady===true&&cachedSource===null){
     const next={...value,sourceHealthDays:c.healthDays};await save(next);if(!current()){changed=true;return;}value=next;
   }
   waitingSource=!confirmed&&c.healthDays.length>0;verified=true;dirty=false;error=false;dropSource=false;
 }catch{if(e===epoch){error=true;verified=false;dirty=true;}}finally{if(e===epoch){running=false;notify();if(urgent)dirty=true;if(changed||rev!==revision||urgent)enqueue();}}}
 function request(){if(!active)return;revision++;dirty=true;enqueue();}
 function resume(){if(!active)return;if(value?.day!==context()?.today||!value)dirty=true;enqueue();}
 function forgetHealthSource(){if(!active)return;value=null;waitingSource=false;verified=false;dropSource=true;request();notify();}
 function stop(){urgent=false;ticket++;epoch++;revision++;active=false;value=null;dirty=true;queued=false;running=false;error=false;waitingSource=false;dropSource=false;verified=false;}
 function start({eager=false}={}){stop();active=true;const e=epoch;running=true;
   const restore=async()=>{if(e!==epoch)return;try{const cached=await load();if(e===epoch&&active&&validSnapshot213(cached)){value=cached;waitingSource=context()?.healthDaysReady===false&&(!Array.isArray(cached.sourceHealthDays)||cached.sourceHealthDays.length>0);}}catch{}finally{if(e===epoch){running=false;notify();}}
     if(e!==epoch||!active)return;
     if(eager&&!value&&visible())await run(e);else enqueue();
   };
   if(eager)return restore();defer(restore);
 }
 return {start,stop,request,resume,read,forgetHealthSource,refreshNow};
}
