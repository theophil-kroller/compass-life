/** Local, derived, disposable snapshot. No transport, polling or UI dependencies. */
import {healthspanModel191} from './healthspan-v059191.js';
import {earlyWarning211} from './healthspan-early-warning-v059211.js';
import {capacity203} from './healthspan-capacity-v059203.js';
import {sleepDebt210} from './healthspan-consolidation-v059210.js';
export const SNAPSHOT_VERSION=1;
const finite=Number.isFinite;
const shift=(day,n)=>new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&finite(Date.parse(d+'T12:00Z'));
const round=v=>finite(v)?Math.round(v*10)/10:null;
export async function snapshotSignature213({state,today,healthDays=[]}){
 const h=state.healthImports||{},j=state.nutritionJournal||{},b=state.healthspan191||{};
 // Include actual values, not just lengths/last dates: imports can correct historic rows.
 const input=JSON.stringify([SNAPSHOT_VERSION,today,h.garminNights,h.garminWellness,h.garminHrv,h.garminFitness,h.garminSessions,healthDays,j.entries,j.customFoods,state.workTime?.days,b.measurements,b.labArchive192]);
 const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
 return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
export function snapshotFromModel213(m,fitness=[],computedAt=new Date().toISOString()){
 const q=earlyWarning211(m),cap=capacity203(m,fitness),metric=id=>m.metrics?.find(r=>r.id===id)?.allRows||[];
 const series=(id,n,lo,hi)=>{const map=new Map(metric(id).filter(r=>finite(r.value)&&r.value>=lo&&r.value<=hi&&!r.deleted).map(r=>[r.day,r.value]));return Array.from({length:n},(_,i)=>{const day=shift(m.today,i-n+1);return {day,value:round(map.get(day))};});};
 const sig=id=>q.signals.find(r=>r.id===id),battery=series('batteryWake',8,0,100),last=battery.slice(-2).filter(r=>r.value!==null).at(-1)||null,hrv=sig('hrv'),wake=sig('batteryWake');
 const debt=sleepDebt210(metric('sleep'),m.today,28),prev=sleepDebt210(metric('sleep'),shift(m.today,-28),28);
 const debtDelta=debt.count===28&&prev.count===28?round(debt.hours-prev.hours):null;
 return {version:SNAPSHOT_VERSION,day:m.today,computedAt,warning:{status:q.status,action:q.action,insight:q.insight,period:{start:q.start,end:q.end,baselineStart:q.baseStart,baselineEnd:q.baseEnd},flags:q.signals.filter(x=>x.bad===true).map(x=>x.id),evaluated:q.evaluated},
   battery:{value:last?.value??null,day:last?.day??null,median7:round(wake.current),delta:round(wake.delta),recentN:wake.recentN,baseN:wake.baseN,points:battery},
   hrv:{median7:round(hrv.current),baseline:round(hrv.baseline),delta:round(hrv.delta),recentN:hrv.recentN,baseN:hrv.baseN,points:series('hrv',8,1,500)},
   sleepDebt:{hours:round(debt.hours),count:debt.count,n:28,delta:debtDelta,start:debt.start,end:debt.end,points:debt.points.map(p=>({day:p.day,value:p.debt===null?null:round(p.cumulative)}))},
   capacity:{value:round(cap.current),day:cap.date,baseline:round(cap.baseline),delta:round(cap.delta),momentum:round(cap.momentum),components:cap.ids}};
}
export function computeSnapshot213({state,today,healthDays=[]}){return snapshotFromModel213(healthspanModel191(state,{today,span:'28',healthDays}),state.healthImports?.garminFitness||[]);}
export function validSnapshot213(v){return v?.version===SNAPSHOT_VERSION&&dayOK(v.day)&&finite(Date.parse(v.computedAt))&&typeof v.signature==='string'&&/^[a-f0-9]{64}$/.test(v.signature)&&['attention','watch','stable','unknown'].includes(v.warning?.status)&&!!v.battery&&!!v.hrv&&!!v.sleepDebt&&!!v.capacity;}
/** Coalesce events; no work during render. In-flight work can never publish into a later vault session. */
export function createSnapshotEngine213({context,load,save,visible=()=>true,defer,signature=snapshotSignature213,compute=computeSnapshot213,onChange=()=>{}}){
 let value=null,dirty=true,queued=false,running=false,epoch=0,revision=0,active=false,error=false;
 const notify=()=>{try{onChange(read());}catch{}};
 function read(){const c=context();return {snapshot:active&&c?.state?value:null,stale:!active||!value||dirty||value.day!==c?.today,pending:active&&(queued||running||dirty),error};}
 function enqueue(){if(!active||!dirty||queued||running||!visible()||!context()?.state)return;queued=true;const e=epoch;defer(()=>{if(e!==epoch)return;queued=false;void run(e);});}
 async function run(e){if(!active||e!==epoch||!visible()||!context()?.state)return;running=true;const rev=revision;try{const c=context(),key=await signature(c);if(e!==epoch||!active||rev!==revision||context()?.state!==c.state||context()?.today!==c.today)return;
   if(!(value?.day===c.today&&value.signature===key&&validSnapshot213(value))){const next={...compute(c),signature:key};if(!validSnapshot213(next))throw Error('Ungültiger Snapshot');await save(next);if(e!==epoch||!active||rev!==revision||context()?.state!==c.state||context()?.today!==c.today)return;value=next;}
   dirty=false;error=false;
 }catch{if(e===epoch){error=true;dirty=true;}}finally{if(e===epoch){running=false;notify();if(rev!==revision)enqueue();}}}
 function request(){if(!active)return;revision++;dirty=true;enqueue();}
 function resume(){if(!active)return;if(value?.day!==context()?.today||!value)dirty=true;enqueue();}
 function stop(){epoch++;revision++;active=false;value=null;dirty=true;queued=false;running=false;error=false;}
 function start(){stop();active=true;const e=epoch;running=true;defer(async()=>{if(e!==epoch)return;try{const cached=await load();if(e===epoch&&active&&validSnapshot213(cached))value=cached;}catch{}finally{if(e===epoch){running=false;notify();enqueue();}}});}
 return {start,stop,request,resume,read};
}
