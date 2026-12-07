/** Presentational only: consumes the already-derived local snapshot, never computes or fetches health data. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=Number.isFinite;
const fmt=v=>finite(v)?v.toLocaleString('de-AT',{maximumFractionDigits:1}):'—';
const signed=v=>finite(v)?(v>0?'+':'')+fmt(v):'—';
const dayOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const labels={attention:'Erholung priorisieren',watch:'Erholung im Blick behalten',stable:'Keine auffällige Kombination',unknown:'Baseline im Aufbau'};
const flagNames={sleep:'Schlafdauer',hrv:'Nächtliche HRV',rhr:'Ruhepuls',nightStress:'Nachtstress',batteryWake:'Body Battery morgens'};
function spark(points,label){
 const p=Array.isArray(points)?points:[],values=p.filter(x=>finite(x?.value)).map(x=>x.value);
 if(p.length<2||p.length>60||values.length<2)return '';
 const lo=Math.min(...values),hi=Math.max(...values),range=hi-lo||1;
 let path='',started=false;const dots=[];
 p.forEach((v,i)=>{if(!finite(v?.value)){started=false;return;}const x=3+i*94/(p.length-1),y=hi===lo?14:25-(v.value-lo)/range*22;path+=`${started?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)} `;started=true;dots.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.6"/>`);});
 return `<svg class="ew214-spark" viewBox="0 0 100 28" role="img" aria-label="${esc(label)}"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.7"/>${dots.join('')}</svg>`;
}
function metric(label,value,sub,points){return `<div class="ew214-metric"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(sub)}</small>${spark(points,label+' – Verlauf; fehlende Werte sind Lücken')}</div>`;}
export function todayEarlyWarningMarkup214(result,day,{expanded=false}={}){
 const s=result?.snapshot,w=s?.warning;
 if(result?.error||result?.stale!==false||!s||s.day!==day||!Object.hasOwn(labels,w?.status)){
  const message=result?.error?'Lokale Analyse derzeit nicht verfügbar. Sie wird beim nächsten Datenereignis erneut geprüft.':'Lokale Analyse wird vorbereitet. Bis zur Aktualisierung wird kein alter Warnstatus angezeigt.';
  return `<section class="ew214-card ew214-unknown" aria-label="Personal Early Warning"><header><span>Personal Early Warning</span><strong>Analyse ausstehend</strong></header><p>${message}</p></section>`;
 }
 const b=s.battery||{},h=s.hrv||{},d=s.sleepDebt||{},c=s.capacity||{};
 const flags=Array.isArray(w.flags)?w.flags.map(x=>flagNames[x]).filter(Boolean):[];
 const batteryValid=finite(b.value)&&b.value>=0&&b.value<=100&&dayOK(b.day)&&b.day<=day&&Date.parse(day+'T12:00Z')-Date.parse(b.day+'T12:00Z')<=86400000;
 const debtValid=finite(d.hours)&&Number.isInteger(d.count)&&d.count>0&&d.count<=28;
 const sleepSub=debtValid?`${d.count}/28 Nächte erfasst${d.count<28?' · unvollständig':finite(d.delta)?' · '+signed(d.delta)+' h zur Vorperiode':''}`:'Keine verwertbaren Nächte';
 const hrvSub=finite(h.delta)?`${signed(h.delta)} ms zur Referenz · ${fmt(h.recentN)}/7 Tage`:'Persönliche Referenz fehlt';
 const period=w.period||{};
 const details=`<details${expanded?' open':''}><summary>Messgrundlage &amp; Personal Insight</summary><p>${esc(w.insight||'Keine weitere Beobachtung verfügbar.')}</p>${flags.length?`<p>Hinweise: ${esc(flags.join(' · '))}</p>`:''}${dayOK(period.start)&&dayOK(period.end)?`<p>Warnfenster: ${esc(period.start)} – ${esc(period.end)}${dayOK(period.baselineStart)&&dayOK(period.baselineEnd)?` · Referenz: ${esc(period.baselineStart)} – ${esc(period.baselineEnd)}`:''}</p>`:''}<p>Explorative persönliche Trends, keine medizinische Diagnose oder Burnout-Prognose. Ein unauffälliger Status schließt Beschwerden nicht aus.</p></details>`;
 return `<section class="ew214-card ew214-${w.status}" aria-label="Personal Early Warning"><header><span>Personal Early Warning</span><strong><i aria-hidden="true"></i>${labels[w.status]}</strong></header><div class="ew214-grid">${metric('Body Battery morgens',batteryValid?fmt(b.value)+'/100':'—',batteryValid?'Messung '+b.day:'Keine aktuelle Morgenmessung',b.points)}${metric('HRV · 7-Tage-Median',finite(h.median7)?fmt(h.median7)+' ms':'—',hrvSub,h.points)}${metric('Schlafdefizit · 28 Nächte',debtValid?fmt(d.hours)+' h':'—',sleepSub,d.points)}${metric('Metabolic Capacity',finite(c.value)?fmt(c.value):'—',finite(c.delta)?signed(c.delta)+' zur Referenz':dayOK(c.day)?'Messstand '+c.day:'Keine Referenz',null)}</div><p class="ew214-action"><b>Heute:</b> ${esc(w.action||'Weitere Messdaten abwarten.')}</p>${details}</section>`;
}
/** Update just this non-interactive island without rerendering task forms. */
export function refreshTodayEarlyWarning214(root,result,day){
 const host=root?.querySelector('[data-early-warning-214]');if(!host||host.dataset.earlyWarning214!==day)return;
 const details=host.querySelector('details');
 const expanded=Boolean(details?.open);
 const next=todayEarlyWarningMarkup214(result,day,{expanded});
 if(host.innerHTML===next)return;
 // A user working with the details should not lose keyboard focus during a refresh.
 const focused=host.ownerDocument?.activeElement===details?.querySelector('summary');
 host.innerHTML=next;if(focused)host.querySelector('summary')?.focus({preventScroll:true});
}
