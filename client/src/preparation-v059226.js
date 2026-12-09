/** Single Today preparation surface. Presentation only: all actions and source rules stay in their original modules. */
import {proactiveMarkup216} from './proactive-intelligence-v059216.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const preparationKinds226=['family','health','planning'];
export function preparationHints226(hints=[]){
 const result={family:[],health:[],planning:[]},seen=new Set();
 for(const h of hints){if(!h||seen.has(h.id))continue;seen.add(h.id);const kind=h.kind==='family'||h.kind==='family-urgent'?'family':h.kind==='attention'||h.kind==='watch'?'health':'planning';result[kind].push(h);}
 return result;
}
export function preparationStatus226(hints=[]){
 const active=Object.values(preparationHints226(hints)).flat().filter(h=>!h.organized);
 const urgent=active.filter(h=>h.kind==='attention'||h.kind==='family-urgent').length;
 return {count:active.length,urgent,text:active.length?`${active.length} ${active.length===1?'vorausschauender Hinweis':'vorausschauende Hinweise'}${urgent?' · '+urgent+' mit Priorität':''}`:'',};
}
export function preparationHost226(kind,day,hints=[]){
 return `<div data-prep226-hints="${esc(kind)}" data-proactive-216="${esc(day)}" aria-live="polite">${proactiveMarkup216(hints,{embedded:true})}</div>`;
}
export function preparationGroup226(id,title,body,{open=false,summary=''}={}){
 if(!body)return '';
 return `<details class="prep226-group" data-prep226-group="${esc(id)}"${open?' open':''}><summary><strong>${esc(title)}</strong><small data-prep226-summary="${esc(id)}">${esc(summary)}</small></summary><div class="prep226-body">${body}</div></details>`;
}
export function preparationCount226(hints=[]){const n=hints.filter(h=>!h.organized).length;return n?`${n} ${n===1?'Hinweis':'Hinweise'}`:'';}
const last=new WeakMap();
/** Always update the small top status even when the whole preparation area is folded. */
export function refreshPreparation226(root,day,hints=[]){
 const toolbar=root?.querySelector('[data-prep226-status]');const status=preparationStatus226(preparationHints226(hints).family);
 if(toolbar){if(toolbar.textContent!==status.text)toolbar.textContent=status.text;toolbar.hidden=!status.count;toolbar.dataset.priority=status.urgent?'high':'normal';}
 const groups=preparationHints226(hints);
 for(const kind of preparationKinds226){
  const host=root?.querySelector(`[data-prep226-hints="${kind}"]`);if(!host||host.dataset.proactive216!==day)continue;
  const summary=root.querySelector(`[data-prep226-summary="${kind}"]`);if(summary){const label=preparationCount226(groups[kind]);if(summary.textContent!==label)summary.textContent=label;}
  const html=proactiveMarkup216(groups[kind],{embedded:true});if(last.get(host)===html)continue;last.set(host,html);
  if(host.innerHTML!==html){const expanded=!!host.querySelector('.pi219-organized')?.open;host.innerHTML=html;if(expanded){const details=host.querySelector('.pi219-organized');if(details)details.open=true;}}
 }
}

/** Three-column top preparation, separate from the health rail. */
export function preparationColumn227(id,title,body){return `<section class="prep227-column" data-prep227-column="${esc(id)}" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${body||'<small class="prep227-empty">Keine Einträge</small>'}</section>`;}
