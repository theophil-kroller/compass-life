
import {battery217,batteryTone217,batteryLabel217,hrvReference217,scoreGauge217,capacityVisual217} from './early-warning-visual-v059217.js';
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
function metric(label,value,sub,points,{tone="neutral",visual="",extra=""}={}){return `<div class="ew214-metric"><span>${esc(label)}</span><strong class="ew217-${tone}">${esc(value)}</strong><small>${esc(sub)}</small>${visual}${spark(points,label+' – Verlauf; fehlende Werte sind Lücken')||'<span class="ew214-spark ew215-empty-chart" aria-hidden="true"></span>'}${extra}</div>`;}
export function todayEarlyWarningMarkup214(result,day,{expanded=false,compact=false}={}){

 const candidate=result?.snapshot;
 const usable=dayOK(candidate?.day)&&candidate.day<=day&&Object.hasOwn(labels,candidate.warning?.status);
 const fresh=usable&&candidate.day===day&&result?.stale===false&&!result?.error;
 // A same-day snapshot is retained as a labelled last calculation during revalidation.
 // It is never promoted to a current warning while stale or failed.
 const s=usable?candidate:{},w=s.warning||{};
 const evidence=fresh?s.personalEvidence:null;
 const hints=Array.isArray(evidence?.hints)?evidence.hints.slice(0,3):[];
 const cv=fresh?s.cardio71:null;
 const integrated=cv?.days?`<div class="ew71"><b>Herz &amp; Kreislauf · ${esc(cv.days)}/7 Heimmesstage</b><br>${cv.summary?esc(cv.summary):`${esc(cv.paired)} Tage mit HRV und Nachtdaten`}${cv.joined?'<br>'+esc(cv.note):''}</div>`:'';
 const protocol=fresh?s.home276:null,coach=fresh?s.coach276:null;
 const bpProtocol=protocol?.measurements?`<div class="ew71"><b>Blutdruck zu Hause · ${esc(protocol.observedDays)}/7 Messtage</b><br>${protocol.mean?`${esc(protocol.categoryLabel)} · Ø ${esc(protocol.summary)} · ${esc(protocol.days)} vollständige Morgen-/Abendtage`:`${esc(protocol.days)}/3 vollständige Morgen-/Abendtage · Einordnung ab drei Tagen`}${protocol.interpretation?'<br>'+esc(protocol.interpretation):''}<br><small>ESC 2024 · SYS ≥135 oder DIA ≥85: Hypertonie-Schwelle im Heim-Mittel; SYS ≥120 oder DIA ≥70: erhöhter Bereich. Beide Werte zählen.</small></div>`:'';
 const healthCoach=bpProtocol+(coach?`<div class="ew71"><b>Erholung einplanen</b><br>${esc(coach.evidence)}<br>${esc(coach.action)}</div>`:'');
 const status=fresh&&(cv?.joined||hints.length)&&w.status!=='attention'?'watch':fresh?w.status:'unknown';
 const label=hints.some(h=>h.level==='clarify')?'Abklärung empfohlen':hints.length?'Persönlichen Verlauf prüfen':cv?.joined?'Gemeinsame Abweichung':fresh&&cv?.summary&&w.status==='stable'?'Erholung stabil · Kreislauf prüfen':fresh?labels[w.status]:usable?'Letzter berechneter Stand':'Analyse ausstehend';
 const update=fresh?'Lokal berechnet':usable?`Gespeicherter Stand ${candidate.day} · ${result?.error?'Aktualisierung fehlgeschlagen':'Abgleich ausstehend'}`:result?.error?'Lokale Analyse fehlgeschlagen · erneuter Versuch beim nächsten Ereignis':'Lokale Daten werden ausgewertet …';
 const b=s.battery||{},h=s.hrv||{},d=s.sleepDebt||{},c=s.capacity||{};
 const flags=Array.isArray(w.flags)?w.flags.map(x=>flagNames[x]).filter(Boolean):[];
 const previousMorning=Array.isArray(b.points)?b.points.filter(x=>dayOK(x?.day)&&x.day<candidate?.day&&finite(x.value)&&x.value>=0&&x.value<=100).at(-1):null;
 const batteryValid=finite(b.value)&&b.value>=0&&b.value<=100&&dayOK(b.day)&&b.day<=candidate.day&&Date.parse(candidate.day+'T12:00Z')-Date.parse(b.day+'T12:00Z')<=86400000;
 const debtValid=finite(d.hours)&&Number.isInteger(d.count)&&d.count>0&&d.count<=28;
 const sleepSub=debtValid?`${d.count}/28 Nächte erfasst${d.count<28?' · unvollständig':finite(d.delta)?' · '+signed(d.delta)+' h zur Vorperiode':''}`:'Keine verwertbaren Nächte';
 const hrvSub=finite(h.delta)?`${signed(h.delta)} ms zur Referenz · ${fmt(h.recentN)}/7 Tage`:'Persönliche Referenz fehlt';
 const period=w.period||{},hr=hrvReference217(h),cap=capacityVisual217(c),daily=s.dailyBattery||{},score=s.healthScore||{};
 const dailyValid=finite(daily.value)&&daily.value>=0&&daily.value<=100&&dayOK(daily.day)&&daily.day<candidate?.day;
 const scoreLabel=finite(score.value)?score.value>=80?'Hohe Zielerreichung':score.value>=50?'Mittlere Zielerreichung':'Niedrige Zielerreichung':'Noch nicht vollständig berechnet';
 const overview=`<div class="ew217-overview"><div><span>Health Score · 28 Tage</span>${scoreGauge217(score.value)}<small>${scoreLabel}</small></div><div><span>Body Battery Tagesmedian</span>${battery217(dailyValid?daily.value:null,'Body Battery Tagesmedian')}<small>${dailyValid?batteryLabel217(daily.value)+' · '+daily.day:'Kein abgeschlossener Messtag'}</small></div></div>`;
 const evidenceHints=hints.length?`<div class="ew214-evidence">${hints.map(x=>`<article><strong>${x.level==='clarify'?'Abklärung empfohlen':x.level==='notice'?'Hinweis':'Beobachtung'} · ${esc(x.title)}</strong><p>${esc(x.meaning)}</p><p>${esc(x.action)}</p></article>`).join('')}</div>`:'';
 const evidenceDetails=evidence?`<section><h4>Blutdruck und Labor · Messgrundlage</h4>${hints.map(x=>`<p><b>${esc(x.title)}</b> · ${esc(x.rule)} · ${esc(x.source)}${x.n?' · '+esc(x.n)+' Messungen / Tage':''}${finite(x.delta)?' · Δ '+signed(x.delta)+' '+esc(x.unit):''}${spark(x.points,x.title)}</p>`).join('')}${(evidence.labs||[]).slice(-3).map(x=>`<p>FIB-4 · ${esc(x.day)} · ${fmt(x.value)} · ${esc(x.source)}<br><small>${esc(x.formula)} · AST ${fmt(x.inputs.ast)} U/l, ALT ${fmt(x.inputs.alt)} U/l, Thrombozyten ${fmt(x.inputs.platelets)} G/l, Alter ${x.age}</small></p>`).join('')}${(evidence.series||[]).filter(x=>x.key==='pp'&&x.group.startsWith('home|')).slice(0,3).map(x=>`<p>Pulsdruck · ${esc(x.group.split('|')[1])} · ${x.all.n} Messtage${finite(x.recent.median)?' · 30-Tage-Median '+fmt(x.recent.median)+' mmHg':''}</p>`).join('')}<small>Berechnet ${esc(evidence.computedAt)} · Persönliche Abweichungen sind keine klinischen Grenzwerte.</small></section>`:'';
 const details=`<details${expanded?' open':''}><summary>Messgrundlage &amp; Personal Insight</summary>${evidenceDetails}<p>HRV · persönlicher Vergleich, kein klinischer Normbereich.</p><p>${esc(usable?(fresh?'':'Letzter berechneter Stand: ')+(w.insight||'Keine weitere Beobachtung verfügbar.'):'Noch keine berechnete Beobachtung verfügbar.')}</p>${flags.length?`<p>Hinweise: ${esc(flags.join(' · '))}</p>`:''}${dayOK(period.start)&&dayOK(period.end)?`<p>Warnfenster: ${esc(period.start)} – ${esc(period.end)}${dayOK(period.baselineStart)&&dayOK(period.baselineEnd)?` · Kurzzeitreferenz anderer Marker: ${esc(period.baselineStart)} – ${esc(period.baselineEnd)}`:''}</p>`:''}<p>Explorative persönliche Trends, keine medizinische Diagnose oder Burnout-Prognose. Ein unauffälliger Status schließt Beschwerden nicht aus.</p></details>`;
 return `<section class="ew214-card ew214-${status}${compact?' ew74compact':''}" aria-label="Personal Early Warning"><header><span>Personal Early Warning</span><strong><i aria-hidden="true"></i>${label}</strong><small class="ew215-update">${esc(update)}</small></header>${evidenceHints}${integrated}${healthCoach}${overview}${previousMorning&&!batteryValid?`<small>Letzter Morgenwert · ${previousMorning.day} · ${fmt(previousMorning.value)} Punkte</small>`:''}<div class="ew214-grid">${metric('Body Battery morgens',batteryValid?fmt(b.value)+'/100':'—',batteryValid?'Messung '+b.day:'Keine aktuelle Morgenmessung',b.points,{tone:batteryTone217(batteryValid?b.value:null),visual:battery217(batteryValid?b.value:null,'Body Battery morgens'),extra:`<small>${batteryLabel217(batteryValid?b.value:null)}${finite(b.median7)?' · 7-Tage-Median morgens '+fmt(b.median7):''}</small>`})}${metric(h.mean7!=null?'HRV · 7-Tage-Mittel':'HRV · 7-Tage-Median',finite(h.mean7??h.median7)?fmt(h.mean7??h.median7)+' ms':'—',hrvSub,h.points,{tone:hr.tone,visual:hr.html,extra:`<small>${hr.label}</small>${h.trends?.some(t=>finite(t.delta))?`<small>${h.trends.filter(t=>finite(t.delta)).map(t=>t.n+' T: '+signed(t.delta)+' ms').join(' · ')}</small>`:''}`})}${metric('Schlafdefizit · 28 Nächte',debtValid?fmt(d.hours)+' h':'—',sleepSub,d.points,{tone:debtValid&&d.hours>0?'red':debtValid&&d.count===28?'green':'neutral',visual:debtValid?`<div class="ew74debt" role="img" aria-label="Schlafdefizit ${fmt(d.hours)} Stunden, Skala bis 28 Stunden"><i style="width:${Math.min(100,Math.max(0,d.hours/28*100))}%"></i></div><small>0 – 28 h · Basis 7 h/Nacht</small>`:''})}${metric('Metabolic Capacity',finite(c.value)?fmt(c.value)+'/100':'—',finite(c.delta)?signed(c.delta)+' Punkte zur Referenz':dayOK(c.day)?'Messstand '+c.day:'Keine Referenz',null,{tone:cap.tone,visual:cap.html,extra:`<small>${cap.label}${dayOK(c.day)?' · '+c.day:''}</small>`})}</div><p class="ew214-action"><b>${fresh?'Heute':usable?'Letzter Hinweis':'Hinweis'}:</b> ${esc(usable?(w.action||'Weitere Messdaten abwarten.'):'Berechnung läuft.')}</p>${details}</section>`;
}
// Compare canonical markup, not browser-serialized innerHTML (SVG attributes may normalize).
const lastPaint=new WeakMap();
/** Update just this non-interactive island without rerendering task forms. */
export function refreshTodayEarlyWarning214(root,result,day,{compact=false}={}){
 const host=root?.querySelector('[data-early-warning-214]');if(!host||host.dataset['earlyWarning-214']!==day)return;
 const details=host.querySelector('details');
 const expanded=Boolean(details?.open);
 const key=todayEarlyWarningMarkup214(result,day,{compact});
 if(lastPaint.get(host)===key)return;
 const next=expanded?todayEarlyWarningMarkup214(result,day,{expanded,compact}):key;
 lastPaint.set(host,key);
 if(host.innerHTML===next)return;
 // A user working with the details should not lose keyboard focus during a refresh.
 const focused=host.ownerDocument?.activeElement===details?.querySelector('summary');
 host.innerHTML=next;if(focused)host.querySelector('summary')?.focus({preventScroll:true});
}

/** Keep the same island across a full screen or inspector render. No cross-day reuse. */
export function preserveEarlyWarning214(root,render){
 const previous=root.querySelector('[data-early-warning-214]');
 const focused=previous?.ownerDocument?.activeElement===previous?.querySelector('summary');
 render();
 const next=root.querySelector('[data-early-warning-214]');
 if(previous&&next&&previous.dataset['earlyWarning-214']===next.dataset['earlyWarning-214']){
  next.replaceWith(previous);
  if(focused)previous.querySelector('summary')?.focus({preventScroll:true});
 }
}
