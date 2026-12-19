import {homeProtocol276} from "./local-health-coach-v059276.js";
import {view71,peers71,peerView71} from './cardio-trends-v059271.js';
import {bloodPressureContext69} from './omron-v059269.js';
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const f=x=>Number.isFinite(x)?x.toLocaleString('de-AT',{maximumFractionDigits:1}):'–';
const day=d=>d.split('-').reverse().join('.');
const back=(d,n)=>new Date(Date.parse(d)-86400000*n).toISOString().slice(0,10);
const minute=r=>/^([01]\d|2[0-3]):[0-5]\d$/.test(r?.measurementTime||'')?60*Number(r.measurementTime.slice(0,2))+Number(r.measurementTime.slice(3)):null;
const period=r=>{const t=minute(r);return t===null?'':t>=300&&t<720?'am':t>=1020&&t<1440?'pm':'';};
const slot=r=>{const t=minute(r);return t===null||t<300?'other':t<720?'am':t<1020?'day':t<1440?'pm':'other';};
const SLOT_META={am:{label:'Morgen',color:'#178b79'},day:{label:'Nachmittag / zusätzliche Messung',color:'#7889c4'},pm:{label:'Abend',color:'#c08c24'},other:{label:'Uhrzeit nicht zugeordnet',color:'#8593a1'}};
export function bpSessions70(rows){
 const eligible=(rows||[]).filter(r=>r?.day&&Number.isFinite(r.systolic)&&Number.isFinite(r.diastolic)).slice().sort((a,b)=>a.day.localeCompare(b.day)||String(a.measurementTime||'').localeCompare(String(b.measurementTime||'')));
 const buckets=new Map();for(const r of eligible){const k=r.day+'|'+slot(r);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(r);}
 const out=[];for(const [key,list] of buckets){const [date,periodKey]=key.split('|');let groups=[];for(const r of list){const t=minute(r),last=groups.at(-1),lastTime=last&&minute(last.at(-1));if(t!==null&&lastTime!==null&&t-lastTime<=10)last.push(r);else groups.push([r]);}
  for(const g of groups){const [sys,dia]=meanBP(g),pulses=g.map(r=>r.pulse).filter(Number.isFinite);out.push({day:date,slot:periodKey,time:g.find(r=>minute(r)!==null)?.measurementTime||'',systolic:sys,diastolic:dia,pulse:avg(pulses),count:g.length,minSys:Math.min(...g.map(r=>r.systolic)),maxSys:Math.max(...g.map(r=>r.systolic)),minDia:Math.min(...g.map(r=>r.diastolic)),maxDia:Math.max(...g.map(r=>r.diastolic)),readings:g.map(r=>({time:r.measurementTime||'',systolic:r.systolic,diastolic:r.diastolic,pulse:Number.isFinite(r.pulse)?r.pulse:null}))});}
 }return out.sort((a,b)=>a.day.localeCompare(b.day)||(minute(a)??1441)-(minute(b)??1441));
}
export const openOmron70=r=>r?.kind==='bp'&&!r.deleted&&bloodPressureContext69(r)==='unknown'&&['OMRON','OMRON TruRead'].includes(r.source);
export function pair70(rows,slot){
 const times=rows.filter(r=>period(r)===slot).map(minute);
 return times.some(t=>times.includes(t+1)||times.includes(t+2));
}
const meanBP=a=>[avg(a.map(r=>r.systolic)),avg(a.map(r=>r.diastolic))];
const pair=a=>a.map(f).join(' / ');
const metric=(label,value,unit)=>`<div><small>${label}</small><b>${value}</b><small>${unit}</small></div>`;
function plot(rows,key,limits,peer){
 const sys=key==='systolic',vals=rows.map(r=>r[key]).filter(Number.isFinite),low=sys?90:60,[cut,high]=limits;
 if(!vals.length)return '';
 const lo=Math.min(low-14,Math.floor(Math.min(...vals)/10)*10-5),hi=Math.max(high+14,Math.ceil(Math.max(...vals)/10)*10+5);
 const start=Date.parse(rows[0].day),end=Date.parse(rows.at(-1).day),x=r=>(start===end?211:54+320*(Date.parse(r.day)-start)/(end-start))+({am:-5,day:0,pm:5,other:0}[r.slot]||0);
 const y=v=>195-176*(v-lo)/(hi-lo),label=sys?'Systolisch':'Diastolisch',ref=peer?.bp[sys?0:1];
 const bands=[[lo,low,'#4797e1','niedrig'],[low,cut,'#20b889','im grünen Bereich'],[cut,high,'#e8aa26','erhöht'],[high,hi,'#ec5659','hoch']];
 const bandFor=v=>bands.find(([a,b])=>v>=a&&v<b)||bands.at(-1);
 const dots=rows.map(r=>{const zone=bandFor(r[key]);return `<circle cx="${x(r)}" cy="${y(r[key])}" r="4.5" stroke="${SLOT_META[r.slot]?.color||SLOT_META.other.color}" stroke-width="2.5" fill="${zone[2]}"><title>${day(r.day)} ${r.time||''} · ${SLOT_META[r.slot]?.label||SLOT_META.other.label} · ${f(r[key])} mmHg${r.count>1?` · Mittel aus ${r.count} Messungen`:''}</title></circle>`;}).join('');
 const ticks=[...new Set([lo,low,cut,high,hi])].filter(Number.isFinite);
 const dates=[...new Set(rows.map(r=>r.day))],xlabels=dates.length===1?[dates[0]]:[dates[0],dates.at(-1)];
 return `<div class="bp71plot"><strong>${label} · mmHg</strong>
 <svg class="bp79-slots-chart" viewBox="0 0 405 230" role="img" aria-label="${label} in mmHg über die Zeit; einzelne Sitzungsmittel und Altersgruppenmittel ${peer?.label||'nicht verfügbar'}.">
 ${bands.map(([a,b,c])=>`<rect x="44" y="${y(b)}" width="342" height="${Math.max(0,y(a)-y(b))}" fill="${c}" opacity=".2"/>`).join('')}
 ${ticks.map(v=>`<path d="M44 ${y(v)}H386" stroke="${v===cut||v===high?'#6c7d8d':'currentColor'}" stroke-width="${v===cut||v===high?'1.5':'1'}" opacity=".5"/><text x="38" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
 ${Number.isFinite(ref)?`<path d="M44 ${y(ref)}H386" stroke="#f3d98f" stroke-width="2" stroke-dasharray="6 5" opacity=".95"><title>RKI-Altersgruppenmittel · ${f(ref)} mmHg · ${peer.label}</title></path>`:''}
 ${dots}
 ${xlabels.map((d,i)=>`<text x="${start===end?211:i?386:44}" y="218" text-anchor="${start===end?'middle':i?'end':'start'}">${day(d)}</text>`).join('')}</svg>
 ${Number.isFinite(ref)?`<small class="bp117-peer-label">┄ RKI-Altersgruppenmittel · ${f(ref)} mmHg · ${peer.label}</small>`:'<small class="bp117-peer-label">Kein Altersvergleich verfügbar. Geburtsdatum und Geschlecht im Gesundheitsprofil prüfen.</small>'}</div>`;
}
function slotSummary(rows,slotKey,key){const a=rows.filter(r=>r.slot===slotKey),values=a.map(r=>r[key]).filter(Number.isFinite);return {value:avg(values),n:values.length,days:new Set(a.map(r=>r.day)).size,min:values.length?Math.min(...values):null,max:values.length?Math.max(...values):null};}
function slotStatsMarkup(rows,slotKey,label,trendRows=[],peer=null){
 const a=rows.filter(r=>r.slot===slotKey).slice().sort((x,y)=>x.day.localeCompare(y.day)||(minute(x)??1441)-(minute(y)??1441));
 const sys=slotSummary(rows,slotKey,'systolic'),dia=slotSummary(rows,slotKey,'diastolic'),n=Math.max(sys.n,dia.n),latest=a.at(-1);
 const trend=trendRows.filter(r=>r.slot===slotKey);
 const history=a.slice(-5).reverse().map(r=>`<div class="bp117-reading"><span>${day(r.day)}${r.time?' · '+r.time:''}</span><b>${f(r.systolic)} / ${f(r.diastolic)} <small>mmHg</small></b></div>`).join('');
 return `<article class="bp117-slot-card bp117-${slotKey}"><header><i style="background:${SLOT_META[slotKey].color}"></i><h4>${label}</h4></header>${latest?`<div class="bp117-latest"><small>Letzte Messsitzung · ${day(latest.day)}${latest.time?' · '+latest.time:''}</small><strong>${f(latest.systolic)} <span>/</span> ${f(latest.diastolic)} <small>mmHg</small></strong><div><span>Systolisch</span><span>Diastolisch</span></div></div>`:`<div class="bp117-empty">Keine ${label.toLowerCase()}messung in den letzten 7 Tagen.</div>`}<div class="bp117-average"><span>7-Tage-Mittel</span><b>${n?`${f(sys.value)} / ${f(dia.value)} mmHg`:'– / –'}</b><small>${n?`${n} Sitzungen an ${sys.days} Tagen`:'Noch keine Messwerte'}</small></div><div class="bp118-chart-pair">${plot(trend,'systolic',[120,135],peer)}${plot(trend,'diastolic',[70,85],peer)}</div>${history?`<details class="bp117-history"><summary>Einzelne Sitzungen ansehen</summary>${history}</details>`:''}</article>`;
}
export function bpPairedTrend122(rows,today){
 const slots=bpSessions70(rows).filter(r=>r.slot==='am'||r.slot==='pm');
 const paired=(from,to)=>{
  const byDay=new Map();
  for(const r of slots){if(r.day<from||r.day>to)continue;const dayRows=byDay.get(r.day)||{};dayRows[r.slot]=r;byDay.set(r.day,dayRows);}
  return [...byDay.values()].filter(x=>x.am&&x.pm).map(x=>({sys:x.pm.systolic-x.am.systolic,dia:x.pm.diastolic-x.am.diastolic}));
 };
 const recent=paired(back(today,6),today),prior=paired(back(today,13),back(today,7));
 if(recent.length<3)return '';
 const gap=[avg(recent.map(x=>x.sys)),avg(recent.map(x=>x.dia))];
 const formatDelta=x=>`${x>0?'+':''}${f(x)}`;
 let text=`An ${recent.length} Tagen mit Morgen- und Abendmessung lag der Abend im Mittel ${formatDelta(gap[0])}/${formatDelta(gap[1])} mmHg gegenüber dem Morgen.`;
 if(prior.length>=3){
  const old=[avg(prior.map(x=>x.sys)),avg(prior.map(x=>x.dia))],change=gap.map((x,i)=>x-old[i]);
  text+=` Der Abstand zur Vorwoche hat sich um ${formatDelta(change[0])}/${formatDelta(change[1])} mmHg verändert.`;
 }
 return `<p class="bp122-insight"><strong>Tagesverlauf</strong> · ${text}</p>`;
}
function historyMarkup(rows,today){const days=[...new Set(rows.map(r=>r.day))].filter(d=>d>=back(today,13)).sort().reverse();if(!days.length)return '<p>Noch keine Messungen in den letzten 14 Tagen.</p>';return `<div class="bp79-history">${days.map(d=>{const entries=rows.filter(r=>r.day===d),groups=['am','day','pm','other'].map(k=>{const a=entries.filter(r=>r.slot===k);if(!a.length)return '';return `<div class="bp79-history-slot"><span><i style="background:${SLOT_META[k].color}"></i>${SLOT_META[k].label}${a[0].time?' · '+a.map(x=>x.time).join(', '):''}</span><b>${a.map(x=>`${f(x.systolic)}/${f(x.diastolic)}${x.count>1?` (Ø ${x.count})`:''}`).join(' · ')} <small>mmHg</small></b>${a.some(x=>x.count>1)?`<small class="bp79-history-raw">Einzelmessungen: ${a.filter(x=>x.count>1).flatMap(x=>x.readings).map(r=>`${r.time||'Uhrzeit offen'} ${f(r.systolic)}/${f(r.diastolic)}`).join(' · ')} mmHg</small>`:''}</div>`;}).join('');return `<article class="bp79-history-day"><strong>${day(d)}</strong>${groups}</article>`;}).join('')}</div>`;}

function trends(m,home){
 const bins=[[],[]];
 for(let i=0;i<14;i++){
  const d=back(m.today,i),a=home.filter(r=>r.day===d);
  if(a.length)bins[+(i>=7)].push(meanBP(a));
 }
 const means=bins.map(a=>[0,1].map(j=>avg(a.map(v=>v[j]))));
 const delta=means[0].map((v,i)=>v-means[1][i]);
 const slotMean=k=>{const a=home.filter(r=>r.day>=back(m.today,6)&&period(r)===k);return a.length?pair(meanBP(a)):'–';};
 return `<h4>Heimtrend · letzte 7 Tage gegen Vorwoche</h4>
 <div class="bp70stats">${metric('Morgens',slotMean('am'),'mmHg · Messmittel')}${metric('Abends',slotMean('pm'),'mmHg · Messmittel')}${metric('Wochenvergleich',bins.every(b=>b.length>=3)?delta.map(x=>(x>0?'+':'')+f(x)).join(' / '):'Noch offen','Δ mmHg · '+bins[0].length+' vs. '+bins[1].length+' Tage')}</div>
 <small>Vergleich der Tagesmittel ab je drei Messtagen pro Woche. Unterschiedliche Messzeiten können den Vergleich verzerren.</small>`;
}
export function dashboard70(m,b,age){
 const last=b.latest;if(!last)return '';
 const ctx=last.context||'unknown',home=b.all.filter(r=>r.context==='home'&&r.movement!=='yes'&&(!r.position||['seated','unknown'].includes(r.position)));
 const session=b.all.filter(r=>r.day===last.day&&(r.context||'unknown')===ctx&&(r===last||(minute(last)!==null&&minute(r)!==null&&Math.abs(minute(last)-minute(r))<=10)));
 const [s,d]=meanBP(session),pulse=avg(session.map(r=>r.pulse).filter(Number.isFinite));
 const range=k=>{const a=session.map(r=>r[k]);return Math.min(...a)+'–'+Math.max(...a);};
 const pending=b.all.filter(openOmron70),peer=peers71(m,age);
 const context={home:'Zu Hause',office:'Praxis',unknown:'Messort offen'}[ctx]||'Messort offen';
 const protocol=homeProtocol276(home,m.today);
 const sessions=bpSessions70(b.points.filter(r=>r.context==='home'&&r.movement!=='yes'&&(!r.position||['seated','unknown'].includes(r.position)))),last7=sessions.filter(r=>r.day>=back(m.today,6));
 const calendar=Array.from({length:7},(_,i)=>back(m.today,6-i)).map(date=>{
  const rows=home.filter(r=>r.day===date);
  const rest=b.all.filter(r=>r.day===date&&!rows.includes(r));
  const cell=(n,pair=false)=>`<span class="${pair?'done':n?'bp71has':''}">${pair?'✓ ':''}${n||'–'}</span>`;
  return `<div><strong>${day(date).slice(0,5)}</strong>${['am','noon','pm'].map(slot=>cell(rows.filter(r=>slot==='noon'?minute(r)>=720&&minute(r)<1020:period(r)===slot).length,pair70(rows,slot))).join('')}${cell(rest.filter(r=>r.context==='unknown'||!r.context).length)}${cell(rest.filter(r=>r.context&&r.context!=='unknown').length+rows.filter(r=>minute(r)===null||minute(r)<300).length)}</div>`;
 }).join('');
 const night=['hrv','sleep','nightStress','weight'].map(id=>{
  const rows=m.metrics?.find(x=>x.id===id)?.allRows||[],v=rows.find(x=>x.day===last.day)?.value;
  if(!Number.isFinite(v))return '';
  const prev=rows.filter(x=>x.day<last.day&&x.day>=back(last.day,28)).map(x=>x.value).filter(Number.isFinite);
  const [name,unit]={hrv:['Nacht-HRV','ms'],sleep:['Schlaf','h'],nightStress:['Nachtstress','/100'],weight:['Gewicht','kg']}[id];
  return metric(name,f(v)+' '+unit,prev.length>=7?'Ø zuvor '+f(avg(prev))+' '+unit:'Vergleich offen');
 }).join('');
 return `<section class="bp70">
 <div class="bp70hero"><small>LETZTE SITZUNG · ${day(last.day)} ${minute(last)!==null?last.measurementTime:''} · ${context}</small>
 <strong>${pair([s,d])} <small>mmHg</small></strong>
 <div>${session.length} ${session.length===1?"Messung":"Messungen"} innerhalb von 10 Minuten${session.length>1?' · Spanne '+range('systolic')+' / '+range('diastolic')+' mmHg':''}</div>
 <p>${s>=180||d>=120?'Sehr hoch · erneut prüfen':s>=(ctx==='office'?140:135)||d>=(ctx==='office'?90:85)?'Hoher Sitzungsmittelwert':s>=90&&s<120&&d<60?'SYS liegt beim Zusammenziehen des Herzens im grünen Bereich. DIA liegt zwischen den Schlägen unter 60 mmHg (blau). Beide Farben können gleichzeitig stimmen. Bei wiederholt niedrigem DIA oder Schwindel ärztlich besprechen.':s<90||d<60?`${s<90&&d<60?'Beide Werte':d<60?'Unterer Wert':'Oberer Wert'} niedrig · bei Wiederholung oder Schwindel ärztlich besprechen.`:s>=120||d>=70?'Sitzungsmittel erhöht':'Beide Werte im grünen Bereich'}</p></div>
 <div class="bp70stats">${metric('Messpuls',f(pulse),'Ø Schläge/min')}
 ${metric('Pulsdruck',f(s-d),'mmHg · SYS − DIA') }${metric('Mitteldruck ≈',f(d+(s-d)/3),'mmHg · geschätzt')}</div>
 ${pending.length?`<aside>${pending.length} OMRON-Werte mit offenem Messort. Nur bestätigen, wenn alle zu Hause gemessen wurden. <button class="secondary-btn" data-action="bp70-home" type="button">Messort für OMRON prüfen</button></aside>`:''}
 <h4>Verlauf · Morgen und Abend</h4><p class="bp117-intro">Morgen und Abend getrennt · Sitzungsmittel ohne Verbindungslinien.</p><div class="legend74 bp79-legend bp118-legend">${[['#4797e1','Niedrig · SYS <90 / DIA <60'],['#20b889','Nicht erhöht · SYS <120 / DIA <70'],['#e8aa26','Erhöht · ab SYS 120 / DIA 70'],['#ec5659','Hypertonie-Schwelle · ab SYS 135 / DIA 85']].map(([color,label])=>`<span><i style="background:${color}"></i>${label}</span>`).join('')}<span><i class="bp118-dash"></i>RKI-Altersgruppenmittel · ${peer?.label||'kein Profilvergleich verfügbar'}</span></div><div class="bp117-slot-grid">${slotStatsMarkup(last7,'am','Morgen',sessions,peer)}${slotStatsMarkup(last7,'pm','Abend',sessions,peer)}</div>${bpPairedTrend122(sessions,m.today)}${last7.some(r=>r.slot==='day')?`<details class="bp117-extra"><summary>Zusätzliche Tagesmessungen · ${last7.filter(r=>r.slot==='day').length} Sitzungen</summary>${slotStatsMarkup(last7,'day','Nachmittag')}</details>`:''}<details class="bp79-history-details"><summary>Messprotokoll · letzte 14 Tage</summary>${historyMarkup(bpSessions70(b.all.filter(r=>r.context==='home')),m.today)}</details><details class="bp79-context-details"><summary>Praxiswerte und Messort offen</summary>${['office','unknown'].map(k=>{const rows=bpSessions70(b.points.filter(r=>(r.context||'unknown')===k));return rows.length?`<h4>${k==='office'?'Praxis':'Messort offen'}</h4><div class="bp70plots">${plot(rows,'systolic',[120,k==='office'?140:135],null)}${plot(rows,'diastolic',[70,k==='office'?90:85],null)}</div>`:'';}).join('')||'<small>Keine entsprechenden Messungen im ausgewählten Zeitraum.</small>'}</details>
 <h4>Heimprotokoll · letzte 7 Tage</h4>
 <p><b>${protocol.days}/7 vollständige Messtage</b> · ${protocol.summary||'Heimmittel ab drei vollständigen Tagen'}${protocol.extras?' · '+protocol.extras+' zusätzliche Messungen':''}</p>
 ${protocol.interpretation?`<p>${protocol.interpretation}</p>`:''}
 <div class="bp70week"><div><strong>Tag</strong><span>Morgens</span><span>Nachmittag</span><span>Abends</span><span>Ort offen</span><span>Weitere</span></div>${calendar}</div>
 <details><summary>Zeiten &amp; Symbole</summary><small>Zahl = Messungen · ✓ Paar im Abstand von 1–2 Minuten · – kein Wert. Nachmittag = 12–17 Uhr. Weitere = Praxis, ausgeschlossene Werte, Nacht oder fehlende Uhrzeit. Compass verwendet 05–12 und 17–24 Uhr als Zeitfenster. Je zwei Messungen morgens und abends für 3 bis 7 Tage. Nachmittagswerte bleiben im Verlauf.</small></details>
 ${view71(m,b)}<details><summary>Vergleichsgruppe &amp; Ruhepuls</summary>${Number.isInteger(age)?`<small>Mit ${age} Jahren · Vergleich nach Altersgruppe</small>`:''}${peerView71(peer,pulse)}</details><details><summary>Morgen, Abend und Vorwoche</summary>${trends(m,home)}</details>
 <h4>Am selben Tag · ${day(last.day)}</h4>${night?`<div class="bp70stats">${night}</div><small>Vergleich mit den vorigen 28 Tagen ab sieben Werten pro Messgröße. Zeitliches Zusammentreffen belegt keine Ursache.</small>`:'<small>Für diesen Tag fehlen passende Schlaf-, HRV-, Stress- oder Gewichtsdaten.</small>'}
 </section>`;
}
