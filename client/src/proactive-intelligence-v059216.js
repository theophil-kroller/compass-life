/** Foreground-only suggestions, based on the existing local snapshot and research ledger.
 * No medical diagnosis, no notification permission, no transport, no background timer. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(n/60).toLocaleString('de-AT',{maximumFractionDigits:1});
const val=n=>Number.isFinite(n)?n.toLocaleString('de-AT',{maximumFractionDigits:1}):'—';
export function warningDetail217(w){const signals=Array.isArray(w?.signals)?w.signals:[];if(!signals.length)return 'Letzter geprüfter Trend · '+(w?.insight||'Persönliche Messreihe')+' · Basis = persönlicher Median der vorhergehenden 28 Tage (gleiche Einheit).';return 'Letzte 7 abgeschlossene Tage (HRV: Mittelwert; sonst Median): '+signals.map(s=>`${s.label}: ${val(s.current)} ${s.unit}${Number.isFinite(s.baseline)?' · '+(s.id==='hrv'&&s.referenceKind?(s.referenceKind==='historical'?'historische 90-Tage-Referenz':'dynamische 28-Tage-Referenz')+' '+s.referenceStart+' – '+s.referenceEnd:'persönliche 28-Tage-Referenz')+': '+val(s.baseline)+' '+s.unit:''}${s.id==='sleep'?' · Ziel: mindestens 7 h pro Nacht':s.id==='batteryWake'?' · ≤50 Punkte an mindestens 4 Tagen auffällig':''}`).join(' | ')+'. Die Referenz beschreibt dein bisheriges Niveau, nicht einen gesunden Zielwert.';}
export function proactiveHints216(result,research,day){
 const hints=[],s=result?.snapshot,w=s?.warning;
 // A previously stored warning may be visible in the detail card, but never
 // becomes a new proactive alert before its local inputs are validated.
 if(s?.day===day&&(result.stale===false||result.verified===true&&result.pending===true)&&!result.error&&['attention','watch'].includes(w?.status)){
  const attention=w.status==='attention';hints.push({id:'recovery-'+w.status,kind:attention?'attention':'watch',title:attention?'Erholung heute priorisieren':'Erholung bewusst einplanen',text:w.action||'Belastung und Erholung anhand deines Befindens abwägen.',detail:warningDetail217(w)});
 }
 // Consider only completed calendar days, and only from Thursday onwards.
 // Explicitly documented research is a lower bound, not a judgment of productivity.
 const r=research;if(r&&Number.isFinite(r.goal)&&r.goal>0&&Number.isFinite(r.actual)&&r.actual>=0&&r.actual<r.goal&&Number.isInteger(r.daysLeft)&&r.daysLeft>=1&&r.daysLeft<=4&&r.total>0&&!hints.some(h=>h.kind==='attention')){
  const expected=r.goal*(7-r.daysLeft)/7;
  if(expected-r.actual>=Math.max(30,r.goal*.15))hints.push({id:'research-pace',kind:'plan',title:'Forschungszeit bewusst reservieren',text:`Noch ${fmt(r.goal-r.actual)} h bis zum Wochenziel laut erfassten Zeiten. Prüfe, ob ein realistischer Forschungsblock in die verbleibenden ${r.daysLeft} Kalendertage passt.`,detail:(r.watchStatus==='complete'?'':'Garmin-Abdeckung nicht vollständig bestätigt. Prüfe zuerst deine Einträge. ')+'Planungshinweis aus dokumentierter Zeit; nicht erfasste Arbeit und die Qualität deiner Forschung werden nicht bewertet.'});
 }
 return hints;
}
export function proactiveMarkup216(hints,{embedded=false}={}){
 if(!hints.length)return '';
 const active=hints.filter(h=>!h.organized),done=hints.filter(h=>h.organized);
 const hint=h=>`<div class="pi216-hint pi216-${h.organized?'organized':esc(h.kind)}"><strong>${esc(h.title)}</strong>${h.organized?'<p>✓ Bereits organisiert · von dir bestätigt</p>':`<p>${esc(h.text)}</p>${h.detail?`<details><summary>Warum dieser Hinweis?</summary><small>${esc(h.detail)}</small></details>`:''}`}${h.organizable?`<div><button type="button" class="secondary-btn pi219-decision" data-action="family219-organized" data-id="${esc(h.id)}" data-step="${h.organized?'open':'done'}">${h.organized?'Wieder öffnen':'Bereits organisiert'}</button></div>`:''}</div>`;
 return `<section class="pi216-card${embedded?' pi226-embedded':''}" aria-label="${embedded?'Vorausschauende Hinweise':'Proactive Intelligence'}">${embedded?'':'<header><span>PROACTIVE INTELLIGENCE</span><small>Lokale Hinweise · keine automatischen Aufgaben</small></header>'}${active.map(hint).join('')}${done.length?`<details class="pi219-organized"><summary>✓ Bereits organisiert (${done.length})</summary>${done.map(hint).join('')}</details>`:''}</section>`;
}
const last=new WeakMap();
export function refreshProactive216(root,day,hints){const host=root?.querySelector('[data-proactive-216]');if(!host||host.dataset.proactive216!==day)return;const html=proactiveMarkup216(hints);if(last.get(host)===html)return;last.set(host,html);if(host.innerHTML!==html)host.innerHTML=html;}
