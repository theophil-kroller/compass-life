import {homeProtocol276} from "./local-health-coach-v059276.js";
import {view71,peers71,peerView71} from './cardio-trends-v059271.js';
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const f=x=>Number.isFinite(x)?x.toLocaleString('de-AT',{maximumFractionDigits:1}):'–';
const day=d=>d.split('-').reverse().join('.');
const back=(d,n)=>new Date(Date.parse(d)-86400000*n).toISOString().slice(0,10);
const minute=r=>/^([01]\d|2[0-3]):[0-5]\d$/.test(r.measurementTime)?60*Number(r.measurementTime.slice(0,2))+Number(r.measurementTime.slice(3)):null;
const period=r=>{const t=minute(r);return t===null?'':t>=300&&t<720?'am':t>=1020&&t<1440?'pm':'';};
export const openOmron70=r=>r?.kind==='bp'&&!r.deleted&&r.context==='unknown'&&['OMRON','OMRON TruRead'].includes(r.source);
export function pair70(rows,slot){
 const times=rows.filter(r=>period(r)===slot).map(minute);
 return times.some(t=>times.includes(t+1)||times.includes(t+2));
}
const meanBP=a=>[avg(a.map(r=>r.systolic)),avg(a.map(r=>r.diastolic))];
const pair=a=>a.map(f).join(' / ');
const metric=(label,value,unit)=>`<div><small>${label}</small><b>${value}</b><small>${unit}</small></div>`;
function plot(rows,key,limits,peer){
 const sys=key==='systolic',vals=rows.map(r=>r[key]),low=sys?90:60,[cut,high]=limits;
 const lo=Math.min(low-14,Math.floor(Math.min(...vals)/10)*10-5),hi=Math.max(high+14,Math.ceil(Math.max(...vals)/10)*10+5);
 const start=Date.parse(rows[0].day),end=Date.parse(rows.at(-1).day);
 const x=r=>start===end?211:54+320*(Date.parse(r.day)-start)/(end-start);
 const y=v=>195-176*(v-lo)/(hi-lo);
 const label=sys?'Systolisch':'Diastolisch',ref=peer?.bp[sys?0:1];
 const bands=[[lo,low,'#4797e1','niedrig'],[low,cut,'#20b889','im grünen Bereich'],[cut,high,'#e8aa26','erhöht'],[high,hi,'#ec5659','hoch']];
 const last=vals.at(-1),band=bands.find(([a,b])=>last>=a&&last<b);
 return `<div class="bp71plot"><strong>${label} · mmHg</strong>
 <div class="bp71last"><i style="background:${band[2]}"></i>Ø ${f(last)} · ${band[3]}</div>
 <svg viewBox="0 0 405 230" role="img" aria-label="${label} in mmHg nach Datum. Grenzen ${low}, ${cut}, ${high}. Zuletzt ${f(last)}.">
 ${bands.map(([a,b,c])=>`<rect x="44" y="${y(b)}" width="342" height="${y(a)-y(b)}" fill="${c}" opacity=".28"/>`).join('')}
 ${[low,cut,high].map((v,i)=>`<path d="M44 ${y(v)}H386" stroke="${bands[[0,2,3][i]][2]}" stroke-width="1.7"/><text x="38" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
 ${ref?`<path d="M44 ${y(ref)}H386" stroke="currentColor" stroke-dasharray="6 5" opacity=".8"><title>RKI Ø ${f(ref)}</title></path>`:''}
 ${rows.map((r,i)=>`${i&&back(r.day,1)===rows[i-1].day?`<path d="M${x(rows[i-1])} ${y(vals[i-1])}L${x(r)} ${y(vals[i])}" stroke="currentColor" stroke-width="2"/>`:''}<circle cx="${x(r)}" cy="${y(vals[i])}" r="${i===rows.length-1?6:3.5}" stroke="currentColor" stroke-width="2" fill="${bands.find(([a,b])=>vals[i]>=a&&vals[i]<b)[2]}"><title>${day(r.day)} · ${f(vals[i])} mmHg</title></circle>`).join('')}
 ${(start===end?[rows[0]]:[rows[0],rows.at(-1)]).map((r,i)=>`<text x="${x(r)}" y="218" text-anchor="${start===end?'middle':i?'end':'start'}">${day(r.day)}</text>`).join('')}</svg>
 ${ref?`<small>┄ Gruppenmittel · ${f(ref)} mmHg · ${peer.label}</small>`:''}</div>`;
}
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
 ${['home','unknown','office'].map(k=>{
 const rows=b.groups[k].points.map(r=>({day:r.day,systolic:r.sys,diastolic:r.dia}));if(!rows.length)return '';
 return `<h4>${k==='home'?'Heimwerte':k==='office'?'Praxiswerte':'Messort offen'} · Tagesmittel nach Datum</h4><div class="bp70plots">${plot(rows,'systolic',[120,k==='office'?140:135],peer)}${plot(rows,'diastolic',[70,k==='office'?90:85],peer)}</div><div class="legend74">${[['#4797e1','Niedrig'],['#20b889','Grüner Bereich'],['#e8aa26','Erhöht'],['#ec5659','Hoch']].map(([color,label])=>`<span><i style="background:${color}"></i>${label}</span>`).join('')}</div>`;}).join('')}
 <h4>Heimprotokoll · letzte 7 Tage</h4>
 <p><b>${protocol.days}/7 vollständige Messtage</b> · ${protocol.summary||'Heimmittel ab drei vollständigen Tagen'}${protocol.extras?' · '+protocol.extras+' zusätzliche Messungen':''}</p>
 ${protocol.interpretation?`<p>${protocol.interpretation}</p>`:''}
 <div class="bp70week"><div><strong>Tag</strong><span>Morgens</span><span>Nachmittag</span><span>Abends</span><span>Ort offen</span><span>Weitere</span></div>${calendar}</div>
 <details><summary>Zeiten &amp; Symbole</summary><small>Zahl = Messungen · ✓ Paar im Abstand von 1–2 Minuten · – kein Wert. Nachmittag = 12–17 Uhr. Weitere = Praxis, ausgeschlossene Werte, Nacht oder fehlende Uhrzeit. Compass verwendet 05–12 und 17–24 Uhr als Zeitfenster. Je zwei Messungen morgens und abends für 3 bis 7 Tage. Nachmittagswerte bleiben im Verlauf.</small></details>
 ${view71(m,b)}<details><summary>Vergleichsgruppe &amp; Ruhepuls</summary>${Number.isInteger(age)?`<small>Mit ${age} Jahren · Vergleich nach Altersgruppe</small>`:''}${peerView71(peer,pulse)}</details><details><summary>Morgen, Abend und Vorwoche</summary>${trends(m,home)}</details>
 <h4>Am selben Tag · ${day(last.day)}</h4>${night?`<div class="bp70stats">${night}</div><small>Vergleich mit den vorigen 28 Tagen ab sieben Werten pro Messgröße. Zeitliches Zusammentreffen belegt keine Ursache.</small>`:'<small>Für diesen Tag fehlen passende Schlaf-, HRV-, Stress- oder Gewichtsdaten.</small>'}
 </section>`;
}
