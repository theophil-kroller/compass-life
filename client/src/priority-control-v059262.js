/** Personal Next Actions presentation; never changes project hierarchy or deadlines. */
export const PRIORITIES62=[['','Nicht klassifiziert','flag'],['q1','Wichtig und dringend','flame'],['q2','Wichtig, nicht dringend','target'],['q3','Dringend, nicht wichtig','clock'],['q4','Weder wichtig noch dringend','down']];
const validPriority=p=>PRIORITIES62.some(x=>x[0]===p);
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const ids=x=>Array.isArray(x)?[...new Set(x.filter(id=>typeof id==='string'&&id.length>0&&id.length<=100))].slice(0,10000):[];
const validStamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
function latest(a,b){if(!validStamp(a?.updatedAt))return b;if(!validStamp(b?.updatedAt))return a;return a.updatedAt>b.updatedAt?a:a.updatedAt<b.updatedAt?b:JSON.stringify(a)>=JSON.stringify(b)?a:b;}
export function mergePriority62(a,b){
 const result={priorities:{}};const order=latest(a?.order,b?.order);if(validStamp(order?.updatedAt))result.order={ids:ids(order.ids),updatedAt:order.updatedAt};
 for(const id of [...new Set([...Object.keys(dict(a?.priorities)),...Object.keys(dict(b?.priorities))])].sort()){
  if(['__proto__','constructor','prototype'].includes(id))continue;
  const left=a?.priorities?.[id],right=b?.priorities?.[id],p=latest(validPriority(left?.value)?left:null,validPriority(right?.value)?right:null);
  if(validStamp(p?.updatedAt)&&validPriority(p.value))result.priorities[id]={value:p.value,updatedAt:p.updatedAt};
 }return result;
}
export const priority62=(state,id)=>{const p=state?.nextPriority62?.priorities?.[id]?.value;return validPriority(p)?p:'';};
export function ordered62(state,items,key=x=>x.id){const order=state?.nextPriority62?.order?.ids??state?.uiPreferences?.nextActionManualOrder??[];const ranks=new Map(ids(order).map((id,i)=>[id,i]));return [...items].sort((a,b)=>(ranks.get(key(a))??Infinity)-(ranks.get(key(b))??Infinity)||0);}
// View-only preference: never rewrite the encrypted manual task order.
export const PRIORITY_SORT_KEY64='compass.nextPriority64.sort';
export function readPrioritySort64(storage){try{return storage?.getItem(PRIORITY_SORT_KEY64)==='priority'?'priority':'manual';}catch{return 'manual';}}
export function writePrioritySort64(storage,value){const mode=value==='priority'?'priority':'manual';try{storage?.setItem(PRIORITY_SORT_KEY64,mode);}catch{}return mode;}
export function ordered64(state,items,mode='manual',key=x=>x.id){const manual=ordered62(state,items,key);if(mode!=='priority')return manual;const groups=[[],[],[],[],[]];for(const item of manual){const p=priority62(state,key(item));groups[p?Number(p.slice(1))-1:4].push(item);}return groups.flat();}
export function moveOrder62(state,all,source,target,after,updatedAt){
 const list=ordered62(state,all.map(id=>({id}))).map(x=>x.id);if(source===target||!list.includes(source)||!list.includes(target))return null;
 const next=list.filter(id=>id!==source);next.splice(next.indexOf(target)+(after?1:0),0,source);if(next.every((id,i)=>id===list[i]))return null;
 // Retain unavailable task IDs so their saved order is not discarded on a filtered day.
 const previous=ids(state?.nextPriority62?.order?.ids??state?.uiPreferences?.nextActionManualOrder);const present=new Set(next);const queue=[...next];const combined=previous.map(id=>present.has(id)?queue.shift():id).filter(Boolean).concat(queue);
 return {order:{ids:ids(combined),updatedAt},priorities:{}};
}
export function priorityChange62(id,value,updatedAt){if(!validPriority(value)||!id||['__proto__','constructor','prototype'].includes(id))throw Error('Priorität ungültig.');return {priorities:{[id]:{value,updatedAt}}};}
const paths={sort:'<path d="M4 5h14M4 10h10M4 15h6M19 11v9m-3-3 3 3 3-3"/>',flag:'<path d="M5 21V4m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',flame:'<path d="M12 22c-4 0-7-3-7-7 0-3 2-5 4-7 0 3 2 4 2 4 3-3 3-7 2-10 5 4 7 8 7 13 0 4-3 7-8 7Z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',down:'<path d="M12 4v15m-6-6 6 6 6-6"/>',grip:'<g fill="currentColor" stroke="none"><circle cx="9" cy="5" r="1.7"/><circle cx="15" cy="5" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="19" r="1.7"/><circle cx="15" cy="19" r="1.7"/></g>'};
function svg(name){return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;}
export function priorityControl62(state,id,h){const p=priority62(state,id),def=PRIORITIES62.find(x=>x[0]===p);return `<label class="pc62-priority pc62-${p||'none'}" title="${h(def[1])} · Priorität ändern">${svg(def[2])}<select data-pc62-priority="${h(id)}" aria-label="Priorität: ${h(def[1])}">${PRIORITIES62.map(([v,t])=>`<option value="${v}" ${v===p?'selected':''}>${h((v?v.toUpperCase()+' · ':'')+t)}</option>`).join('')}</select></label>`;}
export function poolRow62(state,id,markup,h,sortMode='manual'){const manual=sortMode!=='priority';return `<div class="pc62-row" data-pc62-row="${h(id)}"><button type="button" class="pc62-grip" data-pc62-grip="${h(id)}" title="${manual?'Ziehen zum Sortieren · Pfeiltasten zum Verschieben':'Zum Verschieben auf manuelle Reihenfolge wechseln'}" aria-label="Aufgabe verschieben" ${manual?'':'disabled'}>${svg('grip')}</button>${markup}${priorityControl62(state,id,h)}</div>`;}
export function priorityFilters62(filter,sortMode='manual',scope='workday'){const filterAction=scope==='next'?'next65-priority-filter':scope==='project'?'project65-priority-filter':'workday62-priority-filter',sortAction=scope==='next'?'next65-sort':scope==='project'?'project65-sort':'workday64-sort';return `<div class="pc62-filters" role="group" aria-label="Priorität filtern"><button type="button" data-action="${filterAction}" data-id="all" aria-pressed="${filter==='all'}">Alle</button>${PRIORITIES62.slice(1).map(([v,t,i])=>`<button type="button" class="pc62-${v}" data-action="${filterAction}" data-id="${v}" title="${t}" aria-label="${t}" aria-pressed="${filter===v}">${svg(i)}</button>`).join('')}<button type="button" class="pc64-sort" data-action="${sortAction}" data-id="toggle" aria-pressed="${sortMode==='priority'}" aria-label="${sortMode==='priority'?'Prioritätssortierung aktiv · zu manueller Reihenfolge wechseln':'Manuelle Reihenfolge aktiv · nach Q1–Q4 sortieren'}" title="${sortMode==='priority'?'Q1–Q4 · Klick für manuelle Reihenfolge':'Manuell · Klick für Q1–Q4'}">${svg('sort')}</button></div>`;}
const controllers=new WeakMap();
/** Pointer sorting on grip only; native card drag remains available for calendar. */
export function bindPriority62(root,{move,priority,feedback}){
 if(controllers.has(root))return controllers.get(root);
 let g=null,saving=false;
 const report=ex=>feedback(ex?.message||'Priorität konnte nicht gespeichert werden.',true);
 const restore=x=>{if(x.row.isConnected){if(x.next?.parentElement===x.list)x.list.insertBefore(x.row,x.next);else x.list.append(x.row);}x.row.classList.remove('pc62-dragging');};
 const cancel=()=>{if(!g)return;const x=g;g=null;restore(x);};
 const commit=async(fn)=>{if(saving)return;saving=true;try{await fn();}catch(ex){report(ex);}finally{saving=false;}};
 root.addEventListener('pointerdown',e=>{const handle=e.target.closest?.('[data-pc62-grip]');if(!handle||handle.disabled||e.button!==0||g||saving)return;const row=handle.closest('[data-pc62-row]'),list=row.parentElement;e.preventDefault();handle.focus({preventScroll:true});g={handle,row,list,next:row.nextElementSibling,pointer:e.pointerId,y:e.clientY,target:null,after:false};root.setPointerCapture(e.pointerId);});
 root.addEventListener('pointermove',e=>{if(!g||g.pointer!==e.pointerId||Math.abs(e.clientY-g.y)<4&&!g.target)return;const x=g,r=x.list.getBoundingClientRect();if(e.clientX<r.left-15||e.clientX>r.right+15){restore(x);x.target=null;return;}x.row.classList.add('pc62-dragging');if(e.clientY<r.top+24)x.list.scrollTop-=12;else if(e.clientY>r.bottom-24)x.list.scrollTop+=12;
  const rows=[...x.list.querySelectorAll(':scope > [data-pc62-row]')].filter(el=>el!==x.row);if(!rows.length)return;const target=rows.find(el=>e.clientY<el.getBoundingClientRect().bottom)||rows.at(-1),box=target.getBoundingClientRect(),after=e.clientY>box.top+box.height/2;x.target=target;x.after=after;const before=after?target.nextElementSibling:target;if(before!==x.row)x.list.insertBefore(x.row,before);});
 root.addEventListener('pointerup',e=>{if(!g||g.pointer!==e.pointerId)return;const x=g;g=null;const target=x.target?.dataset.pc62Row;restore(x);if(target)void commit(()=>move(x.row.dataset.pc62Row,target,x.after));});
 for(const event of ['pointercancel','lostpointercapture'])root.addEventListener(event,e=>{if(g?.pointer===e.pointerId)cancel();});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&g){e.preventDefault();cancel();return;}const handle=e.target.closest?.('[data-pc62-grip]');if(!handle||handle.disabled||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const row=handle.closest('[data-pc62-row]'),after=e.key==='ArrowDown',other=after?row.nextElementSibling:row.previousElementSibling;if(other?.dataset.pc62Row)void commit(()=>move(row.dataset.pc62Row,other.dataset.pc62Row,after));});
 root.addEventListener('change',e=>{const el=e.target.closest?.('[data-pc62-priority]');if(!el)return;const old=[...el.options].find(o=>o.defaultSelected)?.value??'';if(saving){el.value=old;return;}const value=el.value;el.disabled=true;void commit(async()=>{try{await priority(el.dataset.pc62Priority,value);}catch(ex){el.value=old;throw ex;}finally{el.disabled=false;}});});
 window.addEventListener('blur',cancel);const controller={active:()=>!!g||saving,cancel};controllers.set(root,controller);return controller;
}

/** Same icon vocabulary for creation; no write until the task itself is saved. */
export function priorityField65(h){return `<fieldset class="pc65-create-priority"><legend>Priorität (optional)</legend><div>${PRIORITIES62.map(([v,t,i])=>`<label class="pc62-${v||'none'}" title="${h(t)}"><input type="radio" name="priority65" value="${v}" aria-label="${h((v?v.toUpperCase()+' · ':'')+t)}" ${v?'':'checked'}/><span>${svg(i)}</span></label>`).join('')}</div></fieldset>`;}
/** Project sorting is view-only, within siblings. Filtering retains ancestors, never changes hierarchy or executable sequential action. */
export function projectPriorityView65(state,projectId,index,filter='all',mode='manual'){
 const filtered=PRIORITIES62.slice(1).some(([p])=>p===filter),locked=filtered||mode==='priority';
 const keep=new Set();
 if(filtered){
  const seen=new Set();
  const visit=(parent,depth)=>{if(depth>15)return false;let found=false;for(const t of index.taskChildren(projectId,parent)){if(seen.has(t.id))continue;seen.add(t.id);const descendant=visit(t.id,depth+1);if(descendant||!t.completed&&priority62(state,t.id)===filter){keep.add(t.id);found=true;}}return found;};visit(null,0);
 }
 const rank=t=>{const p=priority62(state,t.id);return p?Number(p.slice(1)):5;};
 return {filtered,locked,children(parent){const rows=index.taskChildren(projectId,parent).filter(t=>!filtered||keep.has(t.id));return mode==='priority'?[...rows].sort((a,b)=>rank(a)-rank(b)):rows;}};
}
