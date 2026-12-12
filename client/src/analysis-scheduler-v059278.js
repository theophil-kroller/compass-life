/** Local-only coordinator for existing Compass analyses.
 * It serializes and deduplicates jobs, yields while the user is active or a sync
 * is running, and never assumes that a closed PWA can execute background work.
 */
export function createAnalysisScheduler278({
 load=async()=>null,save=async()=>{},visible=()=>true,interacting=()=>false,
 cloudBusy=()=>false,now=()=>Date.now(),quietMs=10000,retryMs=1500,
 requestIdle=typeof requestIdleCallback==='function'?requestIdleCallback:null,
 setTimer=(fn,ms)=>setTimeout(fn,ms),clearTimer=id=>clearTimeout(id),onStatus=()=>{}
}={}){
 let active=false,loading=false,running=false,timer=null,idleTicket=null,lastActivity=0,queue=new Map();
 let completed={},lastError='',epoch=0;
 const status=()=>({active,loading,running,queued:queue.size,lastError,completed:{...completed}});
 function notify(){try{onStatus(status());}catch{}}
 function persist(){const payload={version:1,savedAt:new Date(now()).toISOString(),completed:Object.fromEntries(Object.entries(completed).slice(-40))};Promise.resolve(save(payload)).catch(()=>{});}
 function clearScheduled(){if(timer!==null){clearTimer(timer);timer=null;}if(idleTicket!==null&&typeof cancelIdleCallback==='function')cancelIdleCallback(idleTicket);idleTicket=null;}
 function schedule(key,run,{delay=0,priority=0}={}){
  if(!active||typeof run!=='function')return false;
  const id=String(key||'analysis');const prior=queue.get(id);queue.set(id,{id,run,priority:Number(priority)||0,due:Math.min(prior?.due??Infinity,now()+Math.max(0,Number(delay)||0)),order:prior?.order??now()});
  notify();pump();return true;
 }
 function choose(){return [...queue.values()].filter(j=>j.due<=now()).sort((a,b)=>b.priority-a.priority||a.order-b.order)[0]||null;}
 function blockedUntil(){if(!visible())return Infinity;if(interacting())return now()+retryMs;if(lastActivity&&now()-lastActivity<quietMs)return lastActivity+quietMs;if(cloudBusy())return now()+retryMs;return now();}
 function pump(){
  if(!active||loading||running||timer!==null||idleTicket!==null||!queue.size)return;
  const earliest=Math.min(...[...queue.values()].map(j=>j.due));const allowed=blockedUntil();
  if(!Number.isFinite(allowed))return;
  const wait=Math.max(0,earliest-now(),allowed-now());
  if(wait>0){timer=setTimer(()=>{timer=null;pump();},wait);return;}
  const job=choose();if(!job)return;
  const e=epoch;const start=()=>{idleTicket=null;if(e!==epoch||!active)return;if(blockedUntil()>now()){pump();return;}void execute(queue.get(job.id)||job,e);};
  if(requestIdle){idleTicket=requestIdle(start,{timeout:1200});}else{timer=setTimer(()=>{timer=null;start();},0);}
 }
 async function execute(job,e){
  if(!active||e!==epoch||running)return;queue.delete(job.id);running=true;notify();
  try{await job.run();completed[job.id]=new Date(now()).toISOString();lastError='';persist();}
  catch(ex){lastError=String(ex?.message||ex||'Analyse fehlgeschlagen').slice(0,180);if(active&&e===epoch){const attempts=(job.attempts||0)+1;queue.set(job.id,{...job,attempts,due:now()+Math.min(60000,retryMs*2**Math.min(attempts,5))});}}
  finally{if(e===epoch){running=false;notify();pump();}}
 }
 async function start(){
  if(active)return;active=true;loading=true;const e=++epoch;notify();
  try{const saved=await load();if(e!==epoch||!active)return;if(saved?.version===1&&saved.completed&&typeof saved.completed==='object')completed=Object.fromEntries(Object.entries(saved.completed).filter(([k,v])=>typeof k==='string'&&typeof v==='string').slice(-40));}
  catch(ex){lastError=String(ex?.message||'Scheduler-Status nicht lesbar').slice(0,180);}
  finally{if(e===epoch){loading=false;notify();pump();}}
 }
 function stop(){epoch++;active=false;loading=false;queue.clear();clearScheduled();notify();}
 function noteActivity(at=now()){lastActivity=Number(at)||now();if(active){clearScheduled();pump();}}
 function resume(){if(!active)return;clearScheduled();pump();}
 function clearCompleted(){completed={};persist();notify();}
 return {start,stop,schedule,noteActivity,resume,status,clearCompleted};
}
