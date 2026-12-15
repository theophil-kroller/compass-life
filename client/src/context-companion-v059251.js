/** Read-only companion projections. No task, calendar or journal mutations. */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=Number.isFinite;
const fmt=n=>n.toLocaleString('de-AT',{maximumFractionDigits:1});
export const actionableRisks51=model=>(model?.radar||[]).filter(r=>['overdue','risk','tight','blocked','estimate'].includes(r.status)||r.latePlanned>0||(r.status==='uncertain'&&r.deficit>0));
const reason={overdue:'Überfällig',risk:'Zu wenig Zeit',tight:'Wenig Zeitpuffer',blocked:'Nicht ausführbar',estimate:'Aufwand fehlt',uncertain:'Kapazität unklar'};
export function notice51(model,{duration}={}){
 const risks=actionableRisks51(model),moves=(model?.proposals||[]).length+(model?.unplaced||[]).length;
 const messages=[];
 if(risks.length){const r=risks[0];messages.push(`${r.title||'Aufgabe'} · ${reason[r.status]||'Frist prüfen'}${risks.length>1?' · +'+(risks.length-1)+' weitere Frist(en)':''}`);}
 if(moves)messages.push(`${moves} ${moves===1?'Arbeitsblock':'Arbeitsblöcke'} neu planen`);
 if(model?.researchGap>0)messages.push(`Dissertation: ${duration(model.researchGap)} fehlen im bekannten Plan`);
 return messages.length?`<button type="button" class="wd49-notice" data-action="deadline51-open" aria-haspopup="dialog"><span aria-hidden="true">⚠</span> ${risks.length+moves+(model?.researchGap>0?1:0)} ${risks.length+moves+(model?.researchGap>0?1:0)===1?'Planungshinweis':'Planungshinweise'}</button>`:'';
}
export function deadlineDetails51(model,{duration}={}){
 const risks=actionableRisks51(model),moves=[...(model?.proposals||[]),...(model?.unplaced||[])];
 return `<header class="cc51-dialog-head"><h2 id="cc51-deadline-title">Planungshinweise</h2><button type="button" class="secondary-btn" data-action="deadline51-close" aria-label="Schließen">×</button></header><small>Stand beim Öffnen · keine automatische Umbuchung</small>${risks.map(r=>`<article class="cc51-risk"><strong>${esc(r.title||'Aufgabe')}</strong><small>${r.due?'Frist '+esc(r.due)+' · ':''}${esc(reason[r.status]||'Frist prüfen')}${r.deficit>0?' · '+esc(duration(r.deficit))+' fehlen':''}${r.latePlanned>0?' · '+esc(duration(r.latePlanned))+' nach Frist geplant':''}</small>${r.taskId?`<button type="button" class="text-link" data-action="deadline51-task" data-id="${esc(r.taskId)}">Aufgabe öffnen →</button>`:''}</article>`).join('')}${moves.length?`<h3>Neuplanung</h3>${moves.map(r=>`<article class="cc51-risk"><strong>${esc(r.title||'Arbeitsblock')}</strong><small>${esc(r.reason||'Zeitfenster prüfen')}</small></article>`).join('')}`:''}${model?.researchGap>0?`<p>Dissertation: ${esc(duration(model.researchGap))} fehlen im bekannten Plan.</p>`:''}${!risks.length&&!moves.length&&!(model?.researchGap>0)?'<p>Aktuell kein konkreter Planungshinweis aus den bekannten Daten.</p>':''}<button type="button" class="secondary-btn" data-action="deadline51-plan">Planung öffnen →</button>`;
}
export function companionHealth51(result,day){
 const s=result?.snapshot;if(!s||s.day!==day||result.stale!==false||result.error)return '';
 const b=s.battery||{},c=s.capacity||{},h=s.hrv||{},d=s.sleepDebt||{},w=s.warning||{};
 const items=[];
 if(b.day===day&&finite(b.value)&&b.value>=0&&b.value<=100)items.push(['Body Battery morgens',fmt(b.value)+'/100']);
 // Capacity is based on paired overnight observations, so the latest valid
 // measurement often belongs to yesterday. Show that dated value instead of
 // silently hiding it on the phone; never label it as today's measurement.
 const capacityAge=dayDifference51(day,c.day);
 if(capacityAge>=0&&capacityAge<=1&&finite(c.value)&&c.value>=0&&c.value<=100)items.push([`Metabolic Capacity · Stand ${c.day}`,fmt(c.value)+'/100']);
 if(finite(h.mean7??h.median7)&&h.recentN>0)items.push(['HRV · 7 Tage',fmt(h.mean7??h.median7)+' ms']);
 if(finite(d.hours)&&Number.isInteger(d.count)&&d.count>0&&d.count<=28)items.push(['Schlafdefizit · '+d.count+'/28 Nächte',fmt(d.hours)+' h']);
 const warning=['attention','watch'].includes(w.status)&&Array.isArray(w.flags)&&w.flags.length>0;
 if(!items.length&&!warning)return '';
 return `<section class="cc51-health" aria-label="Aktuelle Gesundheitsinformationen">${warning?`<p class="cc51-health-warning"><strong>Personal Early Warning</strong><small>${esc(w.action||w.insight||'Erholung im Blick behalten.')}</small></p>`:''}${items.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</section>`;
}
function dayDifference51(later,earlier){if(!/^\d{4}-\d\d-\d\d$/.test(later||'')||!/^\d{4}-\d\d-\d\d$/.test(earlier||''))return Infinity;return Math.round((Date.parse(`${later}T12:00:00Z`)-Date.parse(`${earlier}T12:00:00Z`))/86400000);}
export function meetingPreview51(rows){
 return rows.filter(r=>r.points?.length).map(r=>`<section class="cc51-meeting"><button type="button" data-action="agenda-open" data-id="${esc(r.id)}"><strong>${esc(r.title)}</strong><small>${esc(r.time)} · ${r.points.length} offene Gesprächspunkte ›</small></button><ul>${r.points.slice(0,3).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>${r.points.length>3?`<small>+ ${r.points.length-3} weitere</small>`:''}</section>`).join('');
}
