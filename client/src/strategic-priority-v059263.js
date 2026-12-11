/** Read-only Covey suggestions from the existing shared-capacity Deadline Radar.
 * Importance remains a manual decision. Unknown capacity never implies urgency. */
import {priority62,ordered62,PRIORITIES62,priorityControl62} from './priority-control-v059262.js';
const reasons={overdue:'Frist überschritten',risk:'Restaufwand passt nicht in die bekannte freie Zeit',tight:'Wenig Zeitpuffer bis zur Frist'};
export function prioritySuggestions63(state,model){
 const result=new Map();
 for(const r of model?.radar||[]){
  const task=state?.tasks?.[r.taskId];
  if(!task||task.completed||task.archived||r.blocked||priority62(state,r.taskId)!=='q2')continue;
  if(!Object.hasOwn(reasons,r.status)||r.status!=='overdue'&&(r.uncertain||r.remaining==null))continue;
  result.set(r.taskId,{suggested:'q1',reason:reasons[r.status],due:r.due,status:r.status});
 }
 return result;
}
/** Patch only the existing controls; do not rebuild rows, disrupt sorting or write state. */
export function paintPriorityHints63(root,state,model){
 const hints=prioritySuggestions63(state,model);
 for(const select of root.querySelectorAll('[data-pc62-priority]')){
  const p=priority62(state,select.dataset.pc62Priority),def=PRIORITIES62.find(x=>x[0]===p),hint=hints.get(select.dataset.pc62Priority),label=select.closest('.pc62-priority');
  if(!label)continue;
  const reason=hint?`Q1 prüfen: ${hint.reason} · Frist ${hint.due}`:'';
  label.classList.toggle('pc63-suggest',!!hint);
  label.title=def[1]+' · Priorität ändern'+(reason?' · '+reason:'');
  select.setAttribute('aria-label','Priorität: '+def[1]+(reason?' · '+reason:''));
  const option=[...select.options].find(o=>o.value==='q1');
  if(option)option.textContent='Q1 · Wichtig und dringend'+(hint?' · Vorschlag: '+hint.reason:'');
 }
 return hints;
}
/** Only invoked when the user opens the optional Weekly Review matrix. */
export function priorityMatrix63(state,tasks,h){
 const groups=new Map(PRIORITIES62.map(([key])=>[key,[]]));
 for(const t of ordered62(state,tasks))if(t&&!t.archived&&!t.completed)groups.get(priority62(state,t.id)).push(t);
 const row=t=>`<div class="pc63-matrix-row"><span>${h(t.title)}</span>${priorityControl62(state,t.id,h)}</div>`;
 const group=([key,label])=>`<section class="pc63-quadrant pc63-${key||'none'}"><h4>${h(key.toUpperCase()+' · '+label)} <small>${groups.get(key).length}</small></h4><div class="pc63-matrix-list">${groups.get(key).map(row).join('')||'<small>Keine Aufgaben</small>'}</div></section>`;
 const neutral=groups.get('');
 return `<p class="muted-line">Ausführbare Next Actions von heute · manuelle Einstufung. Fristen und Reihenfolge bleiben unverändert.</p><div class="pc63-matrix">${PRIORITIES62.slice(1).map(group).join('')}</div>${neutral.length?`<details data-pc63-neutral><summary>Nicht klassifiziert · ${neutral.length}</summary><div class="pc63-matrix-list">${neutral.map(row).join('')}</div></details>`:''}`;
}
