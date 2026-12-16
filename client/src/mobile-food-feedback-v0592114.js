// Food capture feedback is deliberately independent of the app-wide toast.
export const FOOD_FEEDBACK_MS = 1400;
export function foodHaptic114(device=globalThis.navigator) {
  try { return typeof device?.vibrate === 'function' && device.vibrate(20); }
  catch { return false; }
}
export function createFoodFeedback114(doc=globalThis.document,device=globalThis.navigator) {
  let timer=null, node=null;
  function show(message,{error=false}={}) {
    if (!doc?.body) return;
    if (node) node.remove();
    clearTimeout(timer);
    node=doc.createElement('div');
    node.className='food114-feedback'+(error?' is-error':'');
    node.setAttribute('role',error?'alert':'status');
    node.setAttribute('aria-live',error?'assertive':'polite');
    node.textContent=message;
    const host=doc.querySelector('.food113-panel [data-food114-feedback]');
    if(host) host.append(node);
    else {node.classList.add('food114-floating');doc.body.append(node);}
    if(!error) foodHaptic114(device);
    const current=node;
    timer=setTimeout(()=>{current.remove();if(node===current)node=null;},error?6000:FOOD_FEEDBACK_MS);
  }
  return {show};
}
// Yield between batches so the keyboard and close button remain responsive.
export async function buildMobileFoodIndex114(foods,entries,searchText,makeIndex,{cancelled=()=>false,yieldTask=()=>new Promise(r=>setTimeout(r,0)),batchSize=64}={}) {
  const searchable=new Map();
  for(let i=0;i<foods.length;i+=batchSize){
    if(cancelled())return null;
    for(const food of foods.slice(i,i+batchSize)) if(food?.id) searchable.set(food,searchText(food));
    if(i+batchSize<foods.length)await yieldTask();
  }
  if(cancelled())return null;
  return makeIndex(foods,entries,food=>searchable.get(food)||'');
}
