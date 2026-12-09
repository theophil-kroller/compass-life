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
/** Compact family-only presentation. The full explanation is one native disclosure, not repeated in every row. */
export function familyPreparationMarkup229(hints=[]){
 if(!hints.length)return '';
 const row=h=>`<div class="pi216-hint pi216-${h.organized?'organized':esc(h.kind)} pi229-family-hint"><details data-family229-detail="${esc(h.id)}"><summary><strong>${esc(h.title)}</strong></summary>${h.organized?'<p>✓ Bereits organisiert · von dir bestätigt</p>':`<p>${esc(h.text)}</p>${h.detail?`<small>${esc(h.detail)}</small>`:''}`}</details>${h.organizable?`<button type="button" class="secondary-btn pi219-decision" data-action="family219-organized" data-id="${esc(h.id)}" data-step="${h.organized?'open':'done'}">${h.organized?'Wieder öffnen':'Bereits organisiert'}</button>`:''}</div>`;
 const active=hints.filter(h=>!h.organized),done=hints.filter(h=>h.organized);
 return `<section class="pi216-card pi226-embedded pi229-family" aria-label="Vorausschauende Familienhinweise">${active.map(row).join('')}${done.length?`<details class="pi219-organized"><summary>✓ Bereits organisiert (${done.length})</summary>${done.map(row).join('')}</details>`:''}</section>`;
}
const hintMarkup229=(kind,hints)=>kind==='family'?familyPreparationMarkup229(hints):proactiveMarkup216(hints,{embedded:true});
export function preparationHost226(kind,day,hints=[]){
 return `<div data-prep226-hints="${esc(kind)}" data-proactive-216="${esc(day)}" aria-live="polite">${hintMarkup229(kind,hints)}</div>`;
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
  const html=hintMarkup229(kind,groups[kind]);if(last.get(host)===html)continue;last.set(host,html);
  if(host.innerHTML!==html){const expanded=!!host.querySelector('.pi219-organized')?.open;const openIds=new Set(Array.from(host.querySelectorAll?.('[data-family229-detail][open]')||[],d=>d.dataset.family229Detail));host.innerHTML=html;if(expanded){const details=host.querySelector('.pi219-organized');if(details)details.open=true;}for(const d of host.querySelectorAll?.('[data-family229-detail]')||[])if(openIds.has(d.dataset.family229Detail))d.open=true;}
 }
}

/** Three-column top preparation, separate from the health rail. */
export function preparationColumn227(id,title,body){return `<section class="prep227-column" data-prep227-column="${esc(id)}" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${body||'<small class="prep227-empty">Keine Einträge</small>'}</section>`;}
