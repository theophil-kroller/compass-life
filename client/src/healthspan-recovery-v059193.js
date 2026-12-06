/** Compass descriptive recovery v1.0. No validated health/illness/fitness-to-exert prediction. */
export const RECOVERY_METHOD_193='1.0.0';
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const med=a=>{const s=[...a].sort((a,b)=>a-b),n=s.length;return n?n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2:null;};
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('de-AT',{maximumFractionDigits:n}):'—';
const signed=x=>Number.isFinite(x)?(x>0?'+':x<0?'−':'')+fmt(Math.abs(x),2):'—';
// floors are practical display/alert heuristics, NOT clinical cutoffs or confidence intervals.
const rules={
 hrv:[5,.10,'Nächtliche HRV variiert individuell. Niedrigere Werte können mit Belastung zusammenhängen; ungewöhnlich hohe Werte sind nicht automatisch günstig.'],
 sleep:[.75,0,'Für Erwachsene sind regelmäßig mindestens 7 Stunden Schlaf ein allgemeiner Orientierungswert. Die Uhr schätzt Schlaf; persönlicher Bedarf variiert.'],
 rhr:[5,0,'Ein höherer Ruhepuls als üblich kann mit Belastung einhergehen. Nur vergleichbare Ruhebedingungen und Messquellen verwenden.'],
 stress:[5,0,'Garmin-Stress ist ein HRV-basierter Modellwert. Nicht als unabhängigen physiologischen Warnindikator zählen.'],
 nightStress:[5,0,'Median im tatsächlich erfassten Schlaffenster; Garmin-Stressbereiche.'],
 batteryWake:[8,0,'Letzte verfügbare Body Battery am Ende des Schlaffensters.'],
 batteryCharge:[8,0,'Nettoänderung zwischen beobachtetem Schlafbeginn und -ende.'],
 batteryPeak:[8,0,'Höchster beobachteter Tageswert, abhängig von Abdeckung.'],
 battery:[8,0,'Body Battery ist ein Hersteller-Modellwert. Der Tagesmedian hängt auch von Messzeitpunkten und Aktivität ab.'],
 kcal:[150,.10,'Protokollierte Energie, nicht der gesamte Bedarf oder tatsächliche Verbrauch. Weniger ist nicht automatisch besser.'],
 fast:[1,0,'Dokumentierte Essenspause, nicht gesichertes Fasten. Eine längere Pause ist nicht automatisch günstiger.'],
 steps:[750,.10,'Schritte zeigen Bewegung, nicht sämtliche Aktivität oder Erholung.'],
 hcSteps:[750,.10,'Separater Health-Connect-Wert; nicht mit Garmin addieren.'],
 hcSleep:[.75,0,'Separate Schlafquelle; nicht zusätzlich zum Garmin-Schlaf als Warnsignal zählen.'],
 weight:[.5,.01,'Gewicht allein unterscheidet nicht zwischen Fett, Muskelmasse und Wasser. Mit Taille und Körperzusammensetzung betrachten.'],
 fat:[1,0,'BIA-Körperfett ist eine Schätzung, beeinflusst durch Hydratation und Messbedingungen. Veränderung in Prozentpunkten.'],
 muscle:[.5,.01,'BIA-Muskelmasse ist eine Schätzung; Wasserhaushalt und Messbedingungen beeinflussen den Wert.'],
 waist:[1,0,'Taillenumfang unter möglichst gleichen Bedingungen messen. Einzelmessungen können schwanken.'],
 training:[15,.15,'Dokumentierte Trainingsdauer pro Trainingstag. Kein Trainingseintrag bedeutet nicht automatisch trainingsfrei; Intensität und Kraftvolumen fehlen hier.'],
 work:[1,0,'Arbeitsstunden sind dokumentierte Zeit, nicht gesamte mentale Belastung. Fehlende Tage sind keine freien Tage.'],
 vo2:[2,0,'VO₂max ist ein Fitnessindikator. Mess- und Schätzverfahren müssen vergleichbar sein.']
};
const slow=new Set(['weight','fat','muscle','waist','vo2']);
const completedOnly=new Set(['stress','battery','batteryPeak','kcal','fast','steps','hcSteps','work','training']);
const core=['hrv','sleep'];
export function interpretMetric193(id,rows,today){
 const [floor,relative,meaning]=rules[id]||[1,0,'Deskriptiver Verlauf; keine medizinische Bewertung.'];
 const isSlow=slow.has(id),end=completedOnly.has(id)?shift(today,-1):today,window=isSlow?30:7,baseWindow=isSlow?60:28,minRecent=isSlow?3:4,minBase=isSlow?3:14,freshDays=isSlow?30:2;
 const byDay=new Map();for(const r of rows||[])if(r&&typeof r.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&r.day<=today&&Number.isFinite(r.value))byDay.set(r.day,{day:r.day,value:r.value});
 const all=[...byDay.values()].sort((a,b)=>a.day.localeCompare(b.day)),recent=all.filter(r=>r.day>=shift(end,1-window)&&r.day<=end),baseline=all.filter(r=>r.day>=shift(end,1-window-baseWindow)&&r.day<=shift(end,-window));
 const b=med(baseline.map(r=>r.value)),m=med(recent.map(r=>r.value)),mad=b===null?null:med(baseline.map(r=>Math.abs(r.value-b))),latest=all.filter(r=>r.day<=end).at(-1)||null;
 const stale=!latest||latest.day<shift(end,1-freshDays),covered=recent.length>=minRecent&&baseline.length>=minBase,band=covered?Math.max(floor,Math.abs(b)*relative,2*1.4826*mad):null;
 const delta=covered?m-b:null,direction=delta===null?'unknown':Math.abs(delta)<=band?'similar':delta>0?'up':'down';
 let status=stale?'Daten fehlen oder sind älter':!covered?'Referenz im Aufbau':direction==='similar'?'Ähnlich persönlicher Referenz':direction==='up'?'Über persönlicher Referenz':'Unter persönlicher Referenz';
 if(!stale&&recent.length>=minRecent&&id==='sleep'&&m<7)status+=' · unter 7 h';
 return {id,end,window,baseWindow,minRecent,minBase,meaning,latest,stale,covered,band,delta,direction,status,recent,baseline,median:m,baselineMedian:b,mad,lower:band===null?null:b-band,upper:band===null?null:b+band,completedOnly:completedOnly.has(id)};
}
const adverse=(id,v,r)=>id==='hrv'?v<r.lower:id==='sleep'?v<7||v<r.lower:id==='rhr'?v>r.upper:false;
export function recoveryModel193(metrics,today){
 const get=id=>metrics.find(m=>m.id===id)?.interpretation,hrv=get('hrv'),sleep=get('sleep'),rhr=get('rhr');
 const usable=r=>r&&!r.stale&&r.covered;
 const adequate=core.every(id=>usable(get(id)));
 const dates=Array.from({length:7},(_,i)=>shift(today,i-6)),pairs=[];
 if(hrv&&sleep){const hm=new Map(hrv.recent.map(x=>[x.day,x.value])),sm=new Map(sleep.recent.map(x=>[x.day,x.value]));for(const day of dates){if(!hm.has(day)||!sm.has(day))continue;const h=hm.get(day),s=sm.get(day);pairs.push({day,h,s,hrvLow:hrv.covered?adverse('hrv',h,hrv):null,sleepLow:sleep.covered?adverse('sleep',s,sleep):null,hrvHigh:hrv.covered?h>hrv.upper:null});}}
 const fresh=pairs.at(-1)?.day>=shift(today,-1),pairedReady=adequate&&pairs.length>=4&&fresh;
 const debt=pairedReady?pairs.filter(p=>p.hrvLow||p.sleepLow).length:null,both=pairedReady?pairs.filter(p=>p.hrvLow&&p.sleepLow).length:null;
 const last=pairs.at(-1);let capacity=null;
 // Atypical high HRV is deliberately not rewarded with a score. Weights/floors are experimental.
 if(pairedReady&&!last.hrvHigh){const h=100*clamp(1-Math.max(0,hrv.lower-last.h)/(3*hrv.band),0,1),s=100*clamp(1-Math.max(0,Math.max(7,sleep.lower)-last.s)/3,0,1);capacity=Math.round((h+s)/2);}
 let status='Keine ausreichende aktuelle Datengrundlage',tone='unknown',message='Synchronisiere Garmin und prüfe die Abdeckung. Ohne ausreichende Daten gibt es keine Entwarnung.';
 if(pairedReady){const high=pairs.filter(p=>p.hrvHigh).length;const rhrHigh=usable(rhr)&&rhr.direction==='up';if(both>=2){status='Wiederholte gemeinsame Abweichungen';tone='attention';message='HRV war an mehreren erfassten Tagen niedriger als üblich und der Schlaf kurz oder unter Referenz. Prüfe Erholung und Befinden; Ursache ist nicht bestimmbar.';}else if(debt>0||high>0||rhrHigh){status='Einzelne oder isolierte Abweichungen';tone='attention';message='Schlaf, HRV oder ergänzender Ruhepuls zeigen auffällige Veränderungen. Beobachte den Verlauf und berücksichtige dein Befinden.';}else{status='Keine modellierten Abweichungen erkannt';tone='neutral';message='Die beobachteten HRV- und Schlafwerte lösten diese Regeln nicht aus. Das ist keine Aussage über Krankheit, Belastbarkeit oder Sicherheit.';}}
 return {status,tone,message,capacity,capacityDay:last?.day||null,debt,both,pairs,pairedReady,observed:pairs.length,restingPulseAvailable:usable(rhr),contexts:['work','training','stress','battery','batteryPeak','kcal','fast'].map(get).filter(Boolean)};
}
export function trendView193(r,unit){
 const direction=r.direction==='up'?'↑':r.direction==='down'?'↓':r.direction==='similar'?'→':'—';
 const delta=r.covered&&!r.stale?`${direction} ${signed(r.delta)} ${esc(unit==='%'?'Prozentpunkte':unit)}`:'—';
 return `<div class="hs193-trend ${r.stale||!r.covered?'hs193-unknown':'hs193-neutral'}"><strong>${esc(r.status)}</strong><span>${delta} · ${r.window}/${r.baseWindow}-Tage-Vergleich</span><small>Aktuell: ${fmt(r.median,2)} (${r.recent.length}/${r.window} Tage) · Referenz: ${fmt(r.baselineMedian,2)} (${r.baseline.length}/${r.baseWindow} Tage)</small>${r.covered?`<small>Persönliches Vergleichsband: ${fmt(r.lower,2)} bis ${fmt(r.upper,2)} ${esc(unit)} (heuristisch)</small>`:`<small>Mindestens ${r.minRecent}/${r.window} und ${r.minBase}/${r.baseWindow} Messungen benötigt.</small>`}<p>${esc(r.meaning)}</p>${r.completedOnly?'<small>Vergleich endet gestern (laufender Tag kann unvollständig sein).</small>':''}</div>`;
}
export function recoveryView193(m){const r=recoveryModel193(m.metrics,m.today),dayRows=r.pairs.map(p=>`<div class="hs193-day"><strong>${esc(p.day.slice(5))}</strong><span>${p.hrvLow===null?'HRV ?':p.hrvLow?'HRV ↓':p.hrvHigh?'HRV ↑':'HRV ≈'} ${fmt(p.h)} ms</span><span>${p.sleepLow===null?'Schlaf ?':p.sleepLow?'Schlaf ↓':'Schlaf ≈'} ${fmt(p.s)} h</span></div>`).join('');return `<div class="hs191-section hs193-top"><h3>Erholung &amp; Frühindikatoren</h3><div class="hs193-summary hs193-${r.tone}"><span class="hs191-kicker">RECOVERY CHECK · EXPERIMENTELL</span><h3>${esc(r.status)}</h3><p>${esc(r.message)}</p><p><strong>${r.observed}/7</strong> Tage mit gemeinsam erfasster HRV und Schlaf · ${r.restingPulseAvailable?'Ruhepuls als Kontext verfügbar':'Ruhepuls nicht ausreichend erfasst'}</p><small>Kein medizinisches Frühwarnsystem. Bei Brustschmerz, Atemnot, Ohnmacht oder anderen akuten Beschwerden nicht auf die App warten.</small></div><div class="hs191-grid"><article class="hs191-card"><span class="hs191-kicker">Daily Capacity · Modellindex</span><strong class="hs191-value">${r.capacity===null?'—':r.capacity+' / 100'}</strong><p>${r.capacity===null?'Keine ausreichende gemeinsame aktuelle Messung oder ungewöhnlich hohe HRV.':`Letzter gemeinsamer Messtag: ${esc(r.capacityDay)}. 100 = kein im Modell erfasstes Defizit, keine Aussage über sichere Belastbarkeit.`}</p><details><summary>Berechnung</summary><p>HRV und Schlaf je 50 %. Abzug bei HRV unter dem Vergleichsband bzw. Schlaf unter 7 h oder persönlicher Untergrenze. Abzug linear bis 3 Bandbreiten bzw. 3 h; begrenzt auf 0–100. Eigene, nicht validierte Gewichtung.</p></details></article><article class="hs191-card"><span class="hs191-kicker">Recovery Debt · beobachtete Tage</span><strong class="hs191-value">${r.debt===null?'—':r.debt+' / '+r.observed}</strong><p>${r.debt===null?'Mindestens 4 gemeinsam gemessene Tage, aktueller Datenstand und Referenzfenster nötig.':`${r.both} Tage mit beiden Abweichungen. ${7-r.observed} Tage ohne gemeinsame Messung; nicht als unauffällig gewertet.`}</p><p>Kein quantifizierter physiologischer Regenerationsschuldenwert.</p></article></div>${dayRows?`<details class="hs191-panel"><summary>Beobachtete Tage · letzte Woche</summary><div class="hs193-days">${dayRows}</div></details>`:''}<details class="hs191-panel"><summary>Belastung &amp; Lebensführung im Kontext</summary><p>Parallele Veränderungen können Hinweise geben, belegen aber keine Ursache. Stress und Body Battery werden wegen gemeinsamer Eingangsdaten nicht als zusätzliche Warnstimmen verwendet.</p>${r.contexts.map(c=>`<div class="hs193-context"><strong>${esc(m.metrics.find(x=>x.id===c.id)?.label||c.id)}</strong><span>${esc(c.status)} · ${c.stale||!c.covered?'—':signed(c.delta)+' '+esc(m.metrics.find(x=>x.id===c.id)?.unit||'')}</span></div>`).join('')}</details></div>`;}
