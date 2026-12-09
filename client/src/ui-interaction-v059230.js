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
 return node;
}
