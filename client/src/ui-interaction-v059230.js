/** UI lifecycle: background paints may be deferred, explicit changes and lock transitions may not. */
export function deferUiRender230({interactive=false,sameView=false,unlocked=false,nutritionMounted=false,nutritionOpen=false,editDeferred=false,contactEditing=false,journalEditing=false}={}){
 return !interactive&&sameView&&unlocked&&((nutritionMounted&&nutritionOpen)||editDeferred||contactEditing||journalEditing);
}
/** Shared gate for nutrition writes, including repeat taps during an async vault save. */
export function createUiWriteGate230(){
 let busy=false;
 return {get busy(){return busy;},async run(work,onBusy=()=>{},onStart=()=>{},onFinish=()=>{}){
  if(busy){onBusy();return false;}
  busy=true;
  try{onStart();await work();return true;}finally{busy=false;onFinish();}
 }};
}
/** Independent feedback remains visible even when the main screen's paint is deferred. */
export function publishUiFeedback230(root,message,{error=false}={}){
 const doc=root?.ownerDocument;if(!doc?.body)return null;
 let node=doc.getElementById('ui230-feedback');
 if(!node){node=doc.createElement('div');node.id='ui230-feedback';node.className='ui230-feedback';doc.body.append(node);}
 node.setAttribute('role',error?'alert':'status');node.setAttribute('aria-live',error?'assertive':'polite');
 node.classList.toggle('is-error',error);node.textContent=String(message||'');node.hidden=false;
 node.tabIndex=0;node.title='Hinweis schließen';node.onclick=()=>{node.hidden=true;};
 node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();node.hidden=true;}};
 return node;
}

/** Serial local writes. A failed operation does not block later captures. */
export function createCaptureQueue112(){
 let tail=Promise.resolve(),pending=0;
 return {get pending(){return pending;},run(work){
  pending++;const result=tail.catch(()=>{}).then(work);
  tail=result.finally(()=>{pending--;});tail.catch(()=>{});return result;
 },idle(){return tail.catch(()=>{});}};
}
export function foodFrequency112(entries=[]){
 const counts=new Map();for(const e of entries){if(!e||e.deleted||!e.foodId)continue;
  const r=counts.get(e.foodId)||{count:0,last:0};r.count++;r.last=Math.max(r.last,Date.parse(e.at)||0);counts.set(e.foodId,r);
 }return counts;
}
