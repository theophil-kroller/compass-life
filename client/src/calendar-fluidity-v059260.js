/** Local workday gestures. No calendar API writes, no global render during a gesture. */
import {dayPlanBlocks,placeDayBlock} from './daily-planning-v48.js';
import {remainingTaskMinutes} from './proactive-planner-v47.js';
import {timeAt44} from './time-theming-v059244.js';
const M=60000;
export function resizeMinutes60(original,delta){return Math.max(5,Math.min(240,original+Math.round(delta/15)*15));}
export function resizePlan60(state,forecast,id,minutes,{now=new Date(),allowEstimate=false}={}){
 const blocks=dayPlanBlocks(state),b=blocks.find(x=>x.id===id),t=state.tasks?.[b?.taskId];
 if(!b||b.done||!t||t.completed||b.end<=+now)throw Error('Dieser Arbeitsblock ist nicht mehr veränderbar.');
 if(!Number.isSafeInteger(minutes)||minutes<5||minutes>240||b.start+minutes*M<=+now)throw Error('Die neue Dauer muss zwischen 5 und 240 Minuten liegen und in die Zukunft reichen.');
 const remaining=remainingTaskMinutes(t),allocated=blocks.filter(x=>x.id!==id&&x.taskId===b.taskId&&!x.done).reduce((n,x)=>n+x.minutes,0);
 let estimate=null,working=state;
 if(remaining!==null&&allocated+minutes>remaining){
  const target=t.progressTarget??1,current=t.progressTarget==null?0:t.progressCurrent??0;
  if(target<=current)throw Error('Der Aufgabenaufwand ist bereits ausgeschöpft.');
  estimate=Math.ceil((allocated+minutes)*target/(target-current)/5)*5;
  if(estimate>1440)throw Error('Bitte den Aufgabenaufwand zuerst prüfen.');
  working={...state,tasks:{...state.tasks,[t.id]:{...t,estimateMinutes:estimate}}};
 }
 const entries=placeDayBlock(working,forecast,{taskId:b.taskId,day:b.day,start:b.start,minutes,moveId:id},{now:new Date(Math.min(+now,b.start))});
 return {entries,estimateMinutes:estimate,requiresEstimate:estimate!==null&&!allowEstimate,taskId:b.taskId};
}
export function resizeHandle60(b,h){return `<button type="button" class="wd60-resize" draggable="false" data-wd60-resize="${h(b.id)}" data-start="${b.start}" data-minutes="${b.minutes}" aria-label="Blockdauer ändern (${b.minutes} Minuten), Pfeil hoch oder runter" title="Ziehen: Dauer ändern · Pfeiltasten ±15 min"><span></span></button>`;}
/** Track fallback also works on theme labels or a block's own footprint. Final
 * validation remains in the placement engine, never inferred from geometry. */
export function dropPoint60(track,target,clientY){
 const slot=target.closest?.('[data-day-drop]');
 if(slot&&track.contains(slot))return {day:track.dataset.wd60Day,start:Number(slot.dataset.dayDrop)};
 const rect=track.getBoundingClientRect(),offset=Math.max(0,Math.min(rect.height-1,clientY-rect.top)),minutes=Math.floor(offset/Number(track.dataset.wd60Scale)/15)*15;
 const start=track.dataset.wd60Wall!==undefined?timeAt44(track.dataset.wd60Day,Number(track.dataset.wd60Wall)+minutes):Number(track.dataset.wd60Start)+minutes*M;
 return {day:track.dataset.wd60Day,start};
}
const controllers=new WeakMap();
export function calendarGesture60(root,{place,resize,feedback,time}){
 if(controllers.has(root))return controllers.get(root);
 let drag=null,gesture=null,hover=null;
 const clearHover=()=>{hover?.classList.remove('v48-hover');hover=null;};
 const clearDrag=()=>{drag?.source.classList.remove('v48-dragging');drag=null;clearHover();root.querySelector('.wd60-drop-preview')?.remove();};
 const restore=g=>{g.card.style.height=g.height;g.label.textContent=g.text;g.card.classList.remove('wd60-resizing');g.card.draggable=g.draggable;};
 const cancel=()=>{clearDrag();if(gesture){const g=gesture;gesture=null;restore(g);}};
 const report=ex=>feedback(ex?.message||'Arbeitsblock konnte nicht gespeichert werden.',true);
 const invoke=fn=>Promise.resolve().then(fn).catch(report);
 const trackFor=e=>e.target.closest?.('[data-wd60-day]');
 root.addEventListener('dragstart',e=>{const source=e.target.closest?.('.wd37-shell [data-day-drag]');if(!source)return;if(gesture||!source.draggable||e.target.closest?.('[data-wd60-resize]')){e.preventDefault();return;}drag={source,taskId:source.dataset.dayDrag,moveId:source.dataset.dayMove||null};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag.taskId);source.classList.add('v48-dragging');});
 root.addEventListener('dragover',e=>{if(!drag)return;const sc=e.target.closest?.('.ww43-scroll');if(sc){const r=sc.getBoundingClientRect();if(e.clientX>r.right-35)sc.scrollLeft+=18;else if(e.clientX<r.left+55)sc.scrollLeft-=18;}const track=trackFor(e);if(!track)return;e.preventDefault();e.dataTransfer.dropEffect='move';const slot=e.target.closest?.('[data-day-drop]');if(hover!==slot){clearHover();hover=slot;hover?.classList.add('v48-hover');}const p=dropPoint60(track,e.target,e.clientY);let preview=root.querySelector('.wd60-drop-preview');if(!preview){preview=document.createElement('span');preview.className='wd60-drop-preview';}if(preview.parentElement!==track)track.append(preview);const top=track.dataset.wd60Wall!==undefined?((new Date(p.start).getHours()*60+new Date(p.start).getMinutes())-Number(track.dataset.wd60Wall))*Number(track.dataset.wd60Scale):(p.start-Number(track.dataset.wd60Start))/M*Number(track.dataset.wd60Scale);preview.style.top=`${top}px`;preview.textContent=time(p.start);});
 root.addEventListener('dragleave',e=>{if(!drag)return;const track=trackFor(e);if(track&&!track.contains(e.relatedTarget)){clearHover();root.querySelector('.wd60-drop-preview')?.remove();}});
 root.addEventListener('drop',e=>{const track=trackFor(e);if(!drag||!track)return;e.preventDefault();e.stopPropagation();const item=drag,p=dropPoint60(track,e.target,e.clientY),preview=root.querySelector('.wd60-drop-preview');if(preview){preview.classList.replace('wd60-drop-preview','wd60-saving-preview');preview.textContent=time(p.start)+' · Speichern…';}clearDrag();invoke(()=>place(item.taskId,p.start,item.moveId,p.day)).finally(()=>preview?.remove());});
 root.addEventListener('dragend',clearDrag);
 root.addEventListener('pointerdown',e=>{const handle=e.target.closest?.('[data-wd60-resize]');if(!handle||e.button!==0||gesture)return;const card=handle.closest('.wd37-block'),track=handle.closest('[data-wd60-day]'),label=card?.querySelector('.wd38-block-text small');if(!card||!track||!label)return;e.preventDefault();e.stopPropagation();handle.focus({preventScroll:true});gesture={handle,card,label,text:label.textContent,height:card.style.height,draggable:card.draggable,original:Number(handle.dataset.minutes),minutes:Number(handle.dataset.minutes),start:Number(handle.dataset.start),scale:Number(track.dataset.wd60Scale),y:e.clientY,pointer:e.pointerId};card.draggable=false;card.classList.add('wd60-resizing');handle.setPointerCapture(e.pointerId);});
 root.addEventListener('pointermove',e=>{const g=gesture;if(!g||g.pointer!==e.pointerId)return;g.minutes=resizeMinutes60(g.original,(e.clientY-g.y)/g.scale);g.card.style.height=`${g.minutes*g.scale}px`;g.label.textContent=`${time(g.start)}–${time(g.start+g.minutes*M)} · ${g.minutes} min`;});
 root.addEventListener('pointerup',e=>{const g=gesture;if(!g||g.pointer!==e.pointerId)return;gesture=null;if(g.minutes===g.original){restore(g);return;}invoke(async()=>{try{await resize(g.handle.dataset.wd60Resize,g.minutes,g.original,g.start);}finally{restore(g);}});});
 for(const name of ['pointercancel','lostpointercapture'])root.addEventListener(name,e=>{if(gesture?.pointer===e.pointerId)cancel();});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&(gesture||drag)){e.preventDefault();e.stopPropagation();cancel();return;}const handle=e.target.closest?.('[data-wd60-resize]');if(!handle||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();const n=Number(handle.dataset.minutes),next=resizeMinutes60(n,e.key==='ArrowDown'?15:-15);if(next!==n)invoke(()=>resize(handle.dataset.wd60Resize,next,n,Number(handle.dataset.start)));});
 window.addEventListener('blur',cancel);
 const controller={active:()=>!!(drag?.source.isConnected||gesture?.card.isConnected),cancel};controllers.set(root,controller);return controller;
}
