const shift=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const f=x=>Number.isFinite(x)?x.toLocaleString('de-AT',{maximumFractionDigits:1}):'–';
const delta=x=>Number.isFinite(x)?(x>0?'+':'')+f(x):'–';
function quant(a,p){
 if(!a.length)return null;
 const s=[...a].sort((a,b)=>a-b),k=p*(s.length-1),i=Math.floor(k);
 return s[i]+(s[Math.ceil(k)]-s[i])*(k-i);
}
const median=a=>quant(a,.5);
const specs=[
 ['sys','Systolisch','mmHg',1],['dia','Diastolisch','mmHg',1],
 ['hrv','Nacht-HRV','ms',-1],['nightHR','Schlafpuls','bpm',1],['nightStress','Nachtstress','Pkt.',1],
 ['rhr','Ruhepuls','bpm',1],['sleep','Schlaf','h',-1],['weight','Gewicht','kg',0]
];
function dailyBP(rows){
 const days=new Map();
 for(const r of rows){
  if(r.context!=='home'||r.movement==='yes'||(r.position&&!['unknown','seated'].includes(r.position)))continue;
  const a=days.get(r.day)||[];a.push(r);days.set(r.day,a);
 }
 return [...days].map(([day,a])=>({day,sys:avg(a.map(v=>v.systolic)),dia:avg(a.map(v=>v.diastolic))}));
}
function stat(spec,data,today){
 const [id,label,unit,direction]=spec;
 const span=(from,to)=>data.slice(from,to).filter(Number.isFinite);
 const current=span(0,7),before=span(7,14),base=span(7,97),mid=median(current),ref=median(base);
 const lo=quant(base,.1),hi=quant(base,.9);
 const enough=current.length>=4&&base.length>=14&&span(0,2).length>0;
 const beyond=v=>direction===1?v>hi:direction===-1&&v<lo;
 const flag=Boolean(enough&&beyond(mid)&&current.filter(beyond).length>=3);
 return {id,label,unit,data:data.slice(0,28),count:current.length,n:base.length,mid,lo,hi,ref,flag,enough,
  change:current.length>=3&&before.length>=3?mid-median(before):null};
}
export function trends71(m,all){
 const dates=Array.from({length:97},(_,i)=>shift(m.today,-i)),bp=dailyBP(all);
 const byId={};
 for(const spec of specs){
  const id=spec[0],source=m.metrics?.find(x=>x.id===id)?.allRows||[];
  const map=new Map((id==='sys'||id==='dia'?bp.map(r=>({day:r.day,value:r[id]})):source).filter(x=>!x.deleted&&Number.isFinite(x.value)).map(x=>[x.day,x.value]));
  byId[id]=stat(spec,dates.map(d=>map.get(d)??null),m.today);
 }
 const {sys,dia,hrv,nightHR,nightStress}=byId;
 const ids=[sys,dia,hrv,nightHR,nightStress];
 const paired=dates.slice(0,7).map((_,i)=>i).filter(i=>sys.data[i]!=null&&hrv.data[i]!=null&&(nightHR.data[i]!=null||nightStress.data[i]!=null));
 const signals=[sys.flag||dia.flag?'Blutdruck höher':'',hrv.flag?'HRV niedriger':'',nightHR.flag?'Schlafpuls höher':nightStress.flag?'Nachtstress höher':''].filter(Boolean);
 const higher=(x,i)=>x.flag&&x.data[i]!=null&&x.data[i]>x.hi;
 const overlap=paired.filter(i=>[hrv.flag&&hrv.data[i]<hrv.lo,higher(sys,i)||higher(dia,i),higher(nightHR,i)||higher(nightStress,i)].filter(Boolean).length>=2).length;
 const joined=signals.length>=2&&paired.length>=3&&overlap>=2;
 const initial=x=>{const a=x.data.slice(0,7).filter(Number.isFinite);return median(a.slice(0,3))-median(a.slice(-3));};
 const firstWeek=sys.count>=6&&sys.change==null?'Letzte gegen erste drei Messtage · '+delta(initial(sys))+' / '+delta(initial(dia))+' mmHg':'';
 const note=joined?'Gemeinsame Abweichung an '+overlap+' Tagen. Messbedingungen, Erholung und Verlauf prüfen.':signals.length?'Abweichung von der eigenen Referenz. Kein ausreichend belegtes gemeinsames Muster.':ids.every(x=>x.enough)?'Keine anhaltende Abweichung in den fünf Kernwerten.':'Persönliche Referenz im Aufbau. Fehlende Tage bleiben offen.';
 return {byId,firstWeek,paired:paired.length,signals,joined,note};
}
export function brief71(q){
 return {days:q.byId.sys.count,paired:q.paired,joined:q.joined,summary:[q.signals.join(' · '),q.firstWeek].filter(Boolean).join(' · '),note:q.note};
}
function spark(a){
 const vals=a.filter(Number.isFinite);if(!vals.length)return '';
 const hi=Math.max(...vals),lo=Math.min(...vals);
 const y=v=>hi===lo?16:27-22*(v-lo)/(hi-lo);
 return `<svg viewBox="0 0 170 32" aria-hidden="true">${[...a].reverse().map((v,i,b)=>v==null?'':`${b[i-1]!=null?`<path d="M${4+6*i-6} ${y(b[i-1])}L${4+6*i} ${y(v)}" fill="none" stroke="currentColor" stroke-width="1.7"/>`:''}<circle cx="${4+6*i}" cy="${y(v)}" r="2" fill="currentColor"/>`).join('')}</svg>`;
}
function variability(a){
 const v=a.slice(0,7).filter(Number.isFinite);
 if(v.length<3)return 'ab 3 Tagen';
 const mean=avg(v),sd=Math.sqrt(v.reduce((s,x)=>s+(x-mean)**2,0)/(v.length-1));
 const diffs=a.slice(0,6).flatMap((x,i)=>x!=null&&a[i+1]!=null?[Math.abs(x-a[i+1])]:[]);
 return 'SD '+f(sd)+' · Δ pro Folgetag '+f(diffs.length>=2?avg(diffs):null)+' mmHg';
}
export function view71(m,b){
 const q=trends71(m,b.all),{sys,dia}=q.byId;

 const intro=q.firstWeek?`<p><b>Erster Vergleich</b><br>${q.firstWeek}. Das ist eine erste Richtung, noch kein Langzeittrend.</p>`:'';
 const week=sys.count?`${sys.count}/7 Heimmesstage · ${q.paired} mit HRV und Nachtdaten`:'Noch keine bestätigte Heimmessung in dieser Woche';
 return `<section class="cv71"><small>DEIN VERLAUF · LETZTE 7 TAGE</small>
 <h3>${q.signals.join(' · ')||week}</h3>
 ${q.signals.length?`<div>${week}</div>`:''}<p>${q.note}</p>${intro}
 ${!sys.count&&b.all.some(x=>x.context==='unknown')?'<p>Für den persönlichen Blutdruckvergleich zuerst den Messort prüfen.</p>':''}
 <div class="cv71grid">${Object.values(q.byId).map(x=>`<div class="${x.flag?'cv71flag':''}"><strong>${x.label}</strong><b>${f(x.mid)} <small>${x.unit}</small></b>
 ${spark(x.data)}<small>${x.count}/7 Tage · ${x.change==null?'Vorwoche offen':'Δ '+delta(x.change)+' zur Vorwoche'}</small>
 <small>${x.n>=14?`Eigene Spanne ${f(x.lo)}–${f(x.hi)} · Median ${f(x.ref)}`:`Basis ${x.n}/14 Tage`}</small></div>`).join('')}</div>
 <p>Wochenmedian · Linien zeigen 28 Tage bis heute, jede mit eigener Skala. Lücken bleiben sichtbar. Δ zeigt die Differenz zur Vorwoche.</p>
 <strong>Schwankung der Heimwerte · 7 Tage</strong>
 <div>Systolisch · ${variability(sys.data)}</div><div>Diastolisch · ${variability(dia.data)}</div>
 <details><summary>Wie liest Compass die Entwicklung?</summary>
 <p>Der Wochenwert nutzt alle verfügbaren Tage, beim Blutdruck jeweils das Tagesmittel. Ab je drei Tagen in beiden Wochen erscheint die Differenz der Mediane. SD beschreibt die Streuung der Tagesmittel. Δ pro Folgetag ist die mittlere absolute Änderung über mindestens zwei benachbarte Tagespaare.</p>
 <p>Persönliche Spanne = mittlere 80 % der vorigen 90 Tage ohne aktuelle Woche. Ab 14 Referenztagen und vier aktuellen Tagen, davon einer heute oder gestern, markiert Compass erhöhte Druck-, Puls- und Stresswerte sowie niedrigere HRV oder Schlafdauer, falls der Wochenmedian und mindestens drei Tageswerte außerhalb liegen.</p>
 <p>Für das gemeinsame Signal zählen Blutdruck, HRV und nächtlicher Puls oder Nachtstress als drei Bereiche. Mindestens zwei müssen abweichen, bei mindestens drei gemeinsam erfassten Tagen und davon zwei mit gleichzeitiger Abweichung. Das sind Beobachtungsregeln, keine klinisch validierte Vorhersage. Messzeit und Messhäufigkeit können den Verlauf verändern.</p></details></section>`;
}

// RKI DEGS1, tables 1 and 2. Means and empirical category frequencies, not individual percentiles.
const degs={
 male:[[124.78,70.04,32.6,36.6,22.7,8.1],[124.62,73.75,34.7,34.4,23.7,7.2],[127.08,77.96,29.1,29.5,21.5,19.9],[129.81,79.70,21.6,26.9,28.2,23.4],[129,76.05,27.7,25.6,22.9,23.8],[130.27,73.29,27.1,22.5,19.8,30.7]],
 female:[[113.33,66.33,75.9,19.2,4,.9],[113.45,69.72,74.3,17.1,6.3,2.3],[117.90,72.23,61,21.1,9.7,8.2],[123.67,74.50,42.8,23.1,18.8,15.3],[127.71,73.03,32.9,22.8,22.6,21.7],[131.46,71.30,22.9,23.9,20.5,32.8]]
};
const nhanes={male:[[61,69,76],[61,68,77],[60,67,75]],female:[[66,74,82],[64,71,79],[64,70,78]]};
export function peers71(m,age){
 const p=m.profile||{},g=p.metabolicProfile||{},sex=['male','female'].includes(p.sex)?p.sex:g.sex;
 if(!Number.isInteger(age)&&Number.isInteger(g.birthYear)&&g.birthMonth>=1&&g.birthMonth<=12){
  const month=+m.today.slice(5,7),yr=+m.today.slice(0,4)-g.birthYear;
  if(month!==+g.birthMonth||yr%10!==0)age=yr-Number(month<g.birthMonth);
 }
 if(!['male','female'].includes(sex)||!Number.isInteger(age)||age<18||age>79)return null;
 const i=Math.max(0,Math.floor(age/10)-2);
 return {label:(sex==='male'?'Männer':'Frauen')+' · '+['18–29','30–39','40–49','50–59','60–69','70–79'][i]+' Jahre',bp:degs[sex][i],pulse:age<20?null:nhanes[sex][Math.floor(age/20)-1],group:Math.floor(age/20)*20};
}
export function peerView71(peer,pulse){
 if(!peer)return '<aside>Für den Gruppenvergleich bitte Geburtsdatum und Geschlecht im Gesundheitsprofil prüfen. Referenzdaten für 18–79 Jahre.</aside>';
 const [s,d,...bands]=peer.bp,a=peer.pulse;
 return `<section class="cv71"><small>BEVÖLKERUNGSVERGLEICH · ${peer.label}</small>
 <h3>${f(s)} / ${f(d)} mmHg · Gruppenmittel</h3>
 <p>Die RKI-Untersuchung in Deutschland fand folgende Verteilung. Vergleich zur Orientierung, kein persönlicher Zielbereich. Heimmessung und Studienmessung sind nur eingeschränkt vergleichbar.</p>
 ${['unter 120 und 80','ab 120 oder 80','ab 130 oder 85','ab 140 oder 90'].map((l,i)=>`<div class="cv71bar"><span>${l}</span><i style="width:${bands[i]}%"></i><strong>${f(bands[i])} %</strong></div>`).join('')}
 <small>SYS / DIA in mmHg · höchste zutreffende Gruppe · historische Studiengrenzen. <a target="_blank" rel="noopener" href="https://edoc.rki.de/bitstream/handle/176904/1493/27o1T5kanfuvA.pdf#page=4">RKI · DEGS1, Tab. 1–2</a></small>
 ${a?`<h4>Ruhepuls · ${peer.group}–${peer.group+19} Jahre</h4>
 <p>Mittlere 50 % · ${a[0]}–${a[2]} bpm · Median ${a[1]} bpm. ${Number.isFinite(pulse)?`Dein Messpuls von ${f(pulse)} bpm liegt ${pulse<a[0]?'unterhalb':pulse>a[2]?'oberhalb':'innerhalb'} dieser Spanne.`:''} Nur bei Ruhe vergleichbar. <a target="_blank" rel="noopener" href="https://stacks.cdc.gov/view/cdc/12363/cdc_12363_DS1.pdf">US-NHANES, Tab. 2–3</a></p>`:''}</section>`;
}
