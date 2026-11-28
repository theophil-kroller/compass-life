/** Compass 0.5.91.41 · Visual V-taper overview before all existing Body Insights.
 * Read-only: real matched Smart Tape sessions + observed Fitdays/training/nutrition.
 * No synthetic percent target, growth claim or automatic exercise prescription.
 */
import {vtaperOverlayPanel143} from './vtaper-overlay-v059143.js';
import {vtaperNutritionHtml144} from './vtaper-nutrition-coach-v059144.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const display=(v,d=1)=>finite(v)?v.toLocaleString('de-AT',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const diff=(v,d=1)=>finite(v)?`${v>0?'+':''}${display(v,d)}`:'–';
const fmtDay=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?`${v.slice(8,10)}.${v.slice(5,7)}.${v.slice(0,4)}`:'–';
const validDate=x=>/^20\d\d-\d\d-\d\d$/.test(x||'');
const span=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);

/** A pair is formed ONLY from the same timestamp/source/method/protocol.
 * No shoulder on Tuesday with waist on Wednesday and no questionable readings.
 */
export function vtaperTapeCheckins141(tapeModel){
 const sessions=new Map();
 for(const region of tapeModel?.series||[]){
  for(const p of region.points||[]){
   if(!finite(p.valueCm)||p.valueCm<=0||!validDate(p.day)||p.qualityStatus==='questionable')continue;
   const key=[p.at,p.source||'',p.method||'',p.protocol||''].join('|');
   const item=sessions.get(key)||{at:p.at,day:p.day,source:p.source,method:p.method,protocol:p.protocol,values:{}};
   item.values[region.id]=p.valueCm;sessions.set(key,item);
  }
 }
 return [...sessions.values()].filter(s=>finite(s.values.shoulder)&&finite(s.values.waist)&&s.values.waist>0)
  .sort((a,b)=>a.at.localeCompare(b.at));
}
const rounded=(v,d=3)=>Math.round(v*10**d)/10**d;
const delta=(previous,latest)=>finite(previous)&&finite(latest)?rounded(latest-previous,2):null;
const pct=(previous,latest)=>finite(previous)&&finite(latest)&&previous>0?rounded(100*(latest/previous-1),2):null;
const get=(values,id)=>finite(values?.[id])?values[id]:null;
const avg=(values,ids)=>ids.every(id=>finite(values?.[id]))?ids.reduce((x,id)=>x+values[id],0)/ids.length:null;

/** Each day contributes its latest complete, quality-accepted paired check-in.
 * All comparisons retain matching timestamps: shoulder and waist are never mixed.
 */
export function vtaperDayOptions174(sessions=[]){
 const byDay=new Map();
 for(const s of sessions)if(validDate(s?.day))byDay.set(s.day,s);
 return [...byDay.values()].sort((a,b)=>a.at.localeCompare(b.at));
}
export function vtaperOverviewModel141(tapeModel,transformation=null,{heightCm=null,comparisonMode='recent',fromDay='',toDay=''}={}){
 const sessions=vtaperTapeCheckins141(tapeModel);
 const daySessions=vtaperDayOptions174(sessions);
 const todaySession=daySessions.at(-1)||null;
 const oldestSession=daySessions[0]||null;
 const mode=['recent','total','custom'].includes(comparisonMode)?comparisonMode:'recent';
 const selectedFrom=mode==='custom'?(daySessions.find(x=>x.day===fromDay)||oldestSession):null;
 const selectedTo=mode==='custom'?(daySessions.find(x=>x.day===toDay)||todaySession):null;
 const latest=(mode==='custom'?selectedTo:todaySession)||null;
 const first=mode==='total'?oldestSession:mode==='custom'?selectedFrom:daySessions.at(-2)||null;
 const comparable=!!(latest&&first&&span(first.day,latest.day)>0);
 const comparisonError=mode==='custom'&&!comparable&&latest&&first?'Das Startdatum muss vor dem Enddatum liegen. Bitte zwei verschiedene Messtage wählen.':'';
 const totalComparable=!!(todaySession&&oldestSession&&span(oldestSession.day,todaySession.day)>0);
 const totalRatioStart=totalComparable?oldestSession.values.shoulder/oldestSession.values.waist:null;
 const totalRatioNow=todaySession?todaySession.values.shoulder/todaySession.values.waist:null;
 const total={first:totalComparable?oldestSession:null,last:todaySession,ratioFirst:totalRatioStart,ratioLast:totalRatioNow,
  ratioDelta:totalComparable?delta(totalRatioStart,totalRatioNow):null,
  ratioPct:totalComparable?pct(totalRatioStart,totalRatioNow):null,
  shoulderCm:totalComparable?delta(oldestSession.values.shoulder,todaySession.values.shoulder):null,
  waistCm:totalComparable?delta(oldestSession.values.waist,todaySession.values.waist):null,
  chestCm:totalComparable?delta(get(oldestSession.values,'chest'),get(todaySession.values,'chest')):null,
  hipCm:totalComparable?delta(get(oldestSession.values,'hip'),get(todaySession.values,'hip')):null};
 const v0=first?.values||{},v1=latest?.values||{};
 const ratio0=comparable?v0.shoulder/v0.waist:null;
 const ratio1=latest?latest.values.shoulder/latest.values.waist:null;
 const ratioDelta=comparable?delta(ratio0,ratio1):null;
 const ratioPct=comparable?pct(ratio0,ratio1):null;
 const contexts=new Map((tapeModel?.workoutCheckins||[]).map(x=>[x.at,x]));
 const lastFlag=latest?contexts.get(latest.at):null,baseFlag=first?contexts.get(first.at):null;
 const pump=Boolean(lastFlag?.postWorkout||baseFlag?.postWorkout);
 const relatedPump=Boolean((lastFlag?.possiblePumpRegions||[]).includes('shoulder')||(baseFlag?.possiblePumpRegions||[]).includes('shoulder'));
 const unknownPump=Boolean([lastFlag,baseFlag].some(x=>x?.postWorkout&&(x.linked?.matched?.length??0)===0));
 const uniqueDays=daySessions.filter(x=>comparable&&x.day>=first.day&&x.day<=latest.day).length;
 const historySpan=comparable?span(first.day,latest.day):0;
 const lowConfidence=!comparable||uniqueDays<4||pump||historySpan<21;
 const meaningful=ratioPct!==null&&Math.abs(ratioPct)>=.1;
 const direction=!comparable?'unavailable':!meaningful?'flat':ratioPct>0?'improving':'decreasing';
 const measures=[
  {id:'shoulder',label:'Schultern',goal:'up',change:comparable?delta(v0.shoulder,v1.shoulder):null,first:get(v0,'shoulder'),last:get(v1,'shoulder'),pumpPossible:relatedPump||unknownPump},
  {id:'waist',label:'Taille',goal:'down',change:comparable?delta(v0.waist,v1.waist):null,first:get(v0,'waist'),last:get(v1,'waist'),pumpPossible:false},
  {id:'chest',label:'Brust',goal:'up',change:comparable?delta(get(v0,'chest'),get(v1,'chest')):null,first:get(v0,'chest'),last:get(v1,'chest'),pumpPossible:unknownPump||pump&&Boolean((lastFlag?.possiblePumpRegions||[]).includes('chest')||(baseFlag?.possiblePumpRegions||[]).includes('chest'))},
  {id:'arms',label:'Oberarme Ø',goal:'up',change:comparable?delta(avg(v0,['leftUpperArm','rightUpperArm']),avg(v1,['leftUpperArm','rightUpperArm'])):null,first:avg(v0,['leftUpperArm','rightUpperArm']),last:avg(v1,['leftUpperArm','rightUpperArm']),pumpPossible:unknownPump||pump&&Boolean((lastFlag?.possiblePumpRegions||[]).some(id=>id.endsWith('UpperArm'))||(baseFlag?.possiblePumpRegions||[]).some(id=>id.endsWith('UpperArm')))}
 ];
 const weight=transformation?.weight||null,fat=transformation?.fat||null,c=transformation?.sourceCounts||{};
 return {sessions,daySessions,comparisonMode:mode,comparisonError,selectedFromDay:selectedFrom?.day||oldestSession?.day||'',selectedToDay:selectedTo?.day||todaySession?.day||'',total,
  first:comparable?first:null,latest,heightCm,comparable,ratioFirst:ratio0,ratioLatest:ratio1,ratioDelta,ratioPct,
  direction,lowConfidence,pump,relatedPump,measures,weight:{last:weight?.last?.value??null,delta:weight?.delta??null,days:weight?.count??0},
  fat:{last:fat?.last?.value??null,delta:fat?.delta??null,days:fat?.count??0},
  trainingDays:c.strength??0,sets:c.sets??0,proteinDays:c.protein??0,kcalDays:c.kcal??0,
  proteinPartial:c.proteinPartial??0,period:transformation?.range??'90',source:'read-only-observed-measurements'};
}
function evidenceTone141(row){
 if(!finite(row?.change))return {cls:'missing',label:'Noch kein Vergleich'};
 if(Math.abs(row.change)<.05)return {cls:'steady',label:'Unverändert'};
 if(row.pumpPossible)return {cls:'caution',label:'Pump möglich'};
 const desired=(row.goal==='up'?row.change>0:row.change<0);
 return {cls:desired?'good':'review',label:desired?'Günstige Richtung':'Gegenläufig'};
}
function headline(m){
 if(!m.latest)return {title:'Dein V-Taper startet hier',description:'Sobald eine vollständige Schulter- und Taillenmessung vorliegt, zeigt Compass hier deine persönliche Ausgangsform.'};
 if(!m.comparable)return {title:'Dein V-Taper startet hier',description:'Eine Schulter- und Taillenmessung ist vorhanden. Nach dem nächsten Wochen-Check-in wird die Veränderung sichtbar.'};
 if(m.direction==='improving')return {title:'Deine V-Proportion entwickelt sich positiv',description:`Die gemessene Schulter-Taille-Ratio liegt ${display(Math.abs(m.ratioPct),2)} % über dem gewählten Ausgangswert. ${m.lowConfidence?'Das ist ein früher Hinweis, noch kein gesicherter Körperform-Trend.':'Mehrere Messungen erlauben eine bessere Trendeinordnung, aber keinen direkten Beweis für Muskelzuwachs.'}`};
 if(m.direction==='decreasing')return {title:'Deine V-Proportion ist derzeit niedriger',description:'Diese Messwerte zeigen eine kleinere Schulter-Taille-Ratio. Trainingspump, Tageszeit und Messungenauigkeit mitberücksichtigen, bevor du den Plan änderst.'};
 return {title:'Deine V-Proportion ist bisher weitgehend stabil',description:'Der aktuelle Messunterschied ist klein. Bleib bei vergleichbaren Wochenmessungen, um die weitere Entwicklung zuverlässig sichtbar zu machen.'};
}
function metric141(m){
 const tone=evidenceTone141(m);
 const directionIcon=finite(m.change)?m.change>0?'↗':m.change<0?'↘':'→':'–';
 return `<div class="vt141-change ${tone.cls}"><div><strong>${esc(m.label)}</strong><small>${esc(tone.label)}</small></div><span>${finite(m.change)?`${directionIcon} ${esc(diff(m.change))} cm`:'–'}</span></div>`;
}
function trendChart174(m){
 const rows=m.daySessions||[];
 if(rows.length<2)return '<p class="vt174-trend-empty">Ein Verlauf entsteht ab zwei vollständigen Smart-Tape-Messtagen.</p>';
 const data=rows.map(x=>({day:x.day,ratio:x.values.shoulder/x.values.waist}));
 const values=data.map(x=>x.ratio),min=Math.min(...values),max=Math.max(...values),padding=Math.max(.015,(max-min)*.18);
 const low=min-padding,high=max+padding;
 const start=Date.parse(data[0].day+'T12:00:00Z'),end=Date.parse(data.at(-1).day+'T12:00:00Z');
 const coords=data.map((x,i)=>({day:x.day,ratio:x.ratio,x:34+(end>start?(Date.parse(x.day+'T12:00:00Z')-start)/(end-start):i/Math.max(1,data.length-1))*490,y:102-(x.ratio-low)/(high-low)*78}));
 const path=coords.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
 return `<svg class="vt174-history-svg" viewBox="0 0 560 145" role="img" aria-label="Verlauf Schulter-Taille-Ratio: ${esc(fmtDay(data[0].day))} bis ${esc(fmtDay(data.at(-1).day))}, ${data.length} Messtage">
  <line x1="34" x2="524" y1="102" y2="102" stroke="#66809a" stroke-opacity=".5"/>
  <line x1="34" x2="524" y1="24" y2="24" stroke="#66809a" stroke-opacity=".23"/>
  <text x="1" y="28" font-size="12" fill="#a8c4d7">${esc(display(max,3))}</text>
  <text x="1" y="107" font-size="12" fill="#a8c4d7">${esc(display(min,3))}</text>
  <path d="${path}" fill="none" stroke="#eac582" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${coords.map((p,i)=>`<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${i===0||i===coords.length-1?5:3.5}" fill="${i===coords.length-1?'#8de0bd':'#eac582'}" stroke="#192e45" stroke-width="1.5"><title>${esc(fmtDay(p.day))}: ${esc(display(p.ratio,3))}</title></circle>`).join('')}
  <text x="34" y="131" font-size="12" fill="#b5cade">${esc(fmtDay(data[0].day))}</text>
  <text x="524" y="131" text-anchor="end" font-size="12" fill="#b5cade">${esc(fmtDay(data.at(-1).day))}</text>
 </svg>`;
}
function comparisonControls174(m){
 const modes=[['recent','Letzte Messung'],['total','Seit Beginn'],['custom','Zeitraum wählen']];
 const tabs=modes.map(([id,label])=>`<button type="button" data-action="vtaper-compare-mode" data-id="${id}" class="vt174-mode ${m.comparisonMode===id?'is-current':''}" aria-pressed="${m.comparisonMode===id}">${label}</button>`).join('');
 const options=({selected,edge})=>(m.daySessions||[]).map(s=>`<option value="${esc(s.day)}" ${s.day===selected?'selected':''}>${esc(fmtDay(s.day))}</option>`).join('');
 const selectors=m.comparisonMode==='custom'?`<div class="vt174-dates"><label>Von <select aria-label="V-Taper-Vergleich ab Messtag" data-vtaper-bound="from">${options({selected:m.selectedFromDay})}</select></label><label>Bis <select aria-label="V-Taper-Vergleich bis Messtag" data-vtaper-bound="to">${options({selected:m.selectedToDay})}</select></label></div>`:'';
 return `<div class="vt174-comparison" aria-label="V-Taper-Vergleichszeitraum"><div class="vt174-switch" role="group" aria-label="Vergleich wählen">${tabs}</div>${selectors}${m.comparisonError?`<p class="vt174-warning" role="status">${esc(m.comparisonError)}</p>`:''}</div>`;
}
function lifetimeSummary174(m){
 const t=m.total,valid=finite(t?.ratioPct),start=t?.first?.day,last=t?.last?.day;
 return `<section class="vt174-lifetime" aria-label="V-Taper-Gesamtentwicklung seit erster Messung">
  <div class="vt174-lifetime-left"><span class="vt141-overline">GESAMTENTWICKLUNG · SEIT DEM ERSTEN CHECK-IN</span>
   <div class="vt174-lifetime-numbers"><div><small>Schulter / Taille</small><strong>${valid?`${esc(diff(t.ratioPct,2))} %`:'–'}</strong><span>${valid?`${esc(display(t.ratioFirst,3))} → ${esc(display(t.ratioLast,3))}`:'Zweiter Messtag noch ausständig'}</span></div>
   <div><small>Schultern</small><strong>${valid?esc(diff(t.shoulderCm))+' cm':'–'}</strong><span>Gemessener Umfang</span></div>
   <div><small>Taille</small><strong>${valid?esc(diff(t.waistCm))+' cm':'–'}</strong><span>Gemessener Umfang</span></div></div>
   <p class="vt174-lifetime-dates">${valid?`${esc(fmtDay(start))} – ${esc(fmtDay(last))} · ${m.daySessions.length} vollständige Messtage`:'Noch nicht genügend vollständige Messtage'}</p>
  </div>
  <div class="vt174-trend"><strong>Dein gesamter Ratio-Verlauf</strong>${trendChart174(m)}<small>Gemessene Schulter-Taille-Ratio pro Messtag, keine Schätzung von Muskelzuwachs</small></div>
 </section>`;
}
export function vtaperOverviewHtml141(m,{nutrition=null}={}){
 const word=headline(m),first=m.first,last=m.latest;
 const change=finite(m.ratioPct)?`${diff(m.ratioPct,2)} %`:'–';
 const ratio=finite(m.ratioLatest)?display(m.ratioLatest,3):'–';
 const testability=m.pump?'Mindestens ein Smart-Tape-Check-in wurde nach einem Workout erfasst. Pump kann einzelne Umfänge beeinflussen.':m.lowConfidence?'Mit weniger als vier vergleichbaren Check-ins ist die Entwicklung noch vorläufig.':'Vergleich aus mehreren tatsächlichen Check-ins; Messfehler und Körperwasser bleiben möglich.';
 const ratioHint=m.comparable?`${display(m.ratioFirst,3)} → ${display(m.ratioLatest,3)} · ${fmtDay(first.day)} bis ${fmtDay(last.day)}`:'Schulter ÷ Taille · aus demselben Messtermin';
 const selectedLabel=m.comparisonMode==='total'?'Gesamtvergleich seit der ersten Messung':m.comparisonMode==='custom'?'Vergleich der gewählten Messtage':'Vergleich zum vorherigen Messtag';
 const cards=[
  {label:'Training',value:m.trainingDays?`${m.trainingDays} Tage`:'–',detail:m.sets?`${m.sets} erfasste Sätze`:'Sätze noch nicht vollständig erfasst'},
  {label:'Gewicht',value:finite(m.weight.last)?`${display(m.weight.last)} kg`:'–',detail:finite(m.weight.delta)?`${diff(m.weight.delta)} kg im gewählten Zeitraum`:'Noch kein Gewichtsvergleich'},
  {label:'Körperfett (BIA)',value:finite(m.fat.last)?`${display(m.fat.last)} %`:'–',detail:finite(m.fat.delta)?`${diff(m.fat.delta)} Prozentpunkte, gerätegeschätzt`:'Noch kein BIA-Vergleich'},
  {label:'Ernährungsprotokoll',value:(m.proteinDays||m.kcalDays)?`${Math.max(m.proteinDays,m.kcalDays)} Tage`:'–',detail:`Protein ${m.proteinDays} · kcal ${m.kcalDays} Tage quantifizierbar`}
 ];
 return `<section class="vt141-dashboard" aria-label="V-Taper-Fortschritt zuerst, danach alle bisherigen Körper-Insights">
  <header class="vt141-header"><div><span class="vt141-kicker">COMPASS · DEINE TRANSFORMATION</span><h2>Dein V-Taper-Fortschritt</h2><p>Letzte Messung, Gesamtentwicklung und individuelle Zeiträume · vollständige Smart-Tape-Check-ins</p></div><span class="vt141-confidence">${m.lowConfidence?'Früher Vergleich':'Mehrere Check-ins'}</span></header>
  ${comparisonControls174(m)}
  <div class="vt141-body">
   <div class="vt141-assessment">
    <span class="vt141-overline">SCHULTER / TAILLE · ${esc(selectedLabel)}</span>
    <div class="vt141-ratio-line"><strong class="vt141-ratio">${ratio}</strong><span class="vt141-ratio-change ${m.direction==='improving'?'positive':m.direction==='decreasing'?'negative':'neutral'}">${esc(change)}</span></div>
    <p class="vt141-dates">${esc(ratioHint)}</p>
    <h3>${esc(word.title)}</h3><p class="vt141-explainer">${esc(word.description)}</p>
    <div class="vt141-confidence-note"><span aria-hidden="true">◉</span><span>${esc(testability)}</span></div>
   </div>
   <div class="vt141-compare" aria-label="Vorher-Nachher-Vergleich auf Basis echter Smart-Tape-Umfänge">
    <div class="vt141-compare-head"><strong>Deine Silhouette</strong><small>Modellierte Proportionen</small></div>
    ${vtaperOverlayPanel143(first,last,{heightCm:m.heightCm,pump:m.pump})}
      </div>
  </div>
  ${lifetimeSummary174(m)}
  <div class="vt141-lower"><div class="vt141-changes"><div class="vt141-section-title"><strong>Was hat sich verändert?</strong><small>${esc(selectedLabel)}</small></div><div class="vt141-changes-grid">${m.measures.map(metric141).join('')}</div></div>
   <div class="vt141-effort"><div class="vt141-section-title"><strong>Deine Beständigkeit</strong><small>Insights-Zeitraum oben · kein Ziel-Score</small></div><div class="vt141-effort-grid">${cards.map(c=>`<div><small>${esc(c.label)}</small><strong>${esc(c.value)}</strong><span>${esc(c.detail)}</span></div>`).join('')}</div></div></div>
  ${nutrition?vtaperNutritionHtml144(nutrition):''}
  <footer class="vt141-footer"><span aria-hidden="true">✦</span> <strong>Nächster Schritt:</strong> ${m.comparable?'Weiter regelmäßig morgens wiegen und wöchentlich vor dem Training messen. Erst nach weiteren vergleichbaren Check-ins sollte der Coach den längerfristigen Körperformtrend zur Trainingsplanung heranziehen.':'Smart-Tape-Umfänge wöchentlich erfassen; dann erscheint hier automatisch der erste Vorher-nachher-Vergleich.'} <span class="vt141-footer-detail">↓ Alle bisherigen Messwerte, Muskelgrafiken und Detailanalysen folgen darunter.</span></footer>
 </section>`;
}
