/** Compact Today visuals built from the existing Smart Tape and Fitdays models. */
import {bodyMeasurementDashboardModel} from './body-measurements-v05918.js';
import {vtaperOverviewModel141} from './vtaper-overview-v059141.js';
import {bodySnapshot195} from './healthspan-premium-v059195.js';
import {strengthPeriod} from './strength-insights-v57728.js';
import {volume277} from './strength-hypertrophy-v059277.js';
import {vtaperTapeCheckins141} from './vtaper-overview-v059141.js';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=Number.isFinite;
const fmt=(x,n=1)=>finite(x)?x.toLocaleString('de-AT',{minimumFractionDigits:n,maximumFractionDigits:n}):'–';
const signed=x=>finite(x)?`${x>0?'+':''}${fmt(x)}`:'–';
const dateLabel=d=>d?`${d.slice(8,10)}.${d.slice(5,7)}.`:'';

function vtaperCard292(state,today){
 const tape=bodyMeasurementDashboardModel(state,{today,range:'all'});
 const model=vtaperOverviewModel141(tape,null,{comparisonMode:'total'});
 if(!model.comparable||!model.daySessions||model.daySessions.length<2)return '';
 const rows=model.daySessions.slice(-16).map(s=>({day:s.day,value:s.values.shoulder/s.values.waist})).filter(p=>finite(p.value));
 if(rows.length<2)return '';
 const lo=Math.min(...rows.map(p=>p.value)),hi=Math.max(...rows.map(p=>p.value)),pad=Math.max(.015,(hi-lo)*.2),min=lo-pad,max=hi+pad;
 const x=i=>18+i*264/(rows.length-1),y=v=>12+(max-v)/(max-min)*74;
 const path=rows.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' '),last=rows.at(-1),deltaPct=model.total.ratioPct;
 return `<article class="tss292-card tss292-vtaper"><header><span><small>SMART TAPE · SCHULTER ÷ TAILLE</small><strong>Dein V-Taper-Verlauf</strong></span><b>${fmt(last.value,3)}</b></header><svg viewBox="0 0 300 112" role="img" aria-label="Schulter-Taille-Verhältnis: ${rows.length} vollständige Messungen von ${rows[0].day} bis ${last.day}"><path d="${path}" fill="none" stroke="#c6a24b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${rows.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.value)}" r="${i===rows.length-1?4:2.5}" fill="${i===rows.length-1?'#e4be55':'#7a8b72'}"><title>${esc(p.day)} · ${fmt(p.value,3)}</title></circle>`).join('')}<text x="18" y="105">${esc(dateLabel(rows[0].day))}</text><text x="282" y="105" text-anchor="end">${esc(dateLabel(last.day))}</text></svg><p><strong>${signed(deltaPct)} %</strong><span>Relative Veränderung seit erster vollständiger Messung · ${rows.length} Check-ins</span></p></article>`;
}

function compositionCard292(state,today){
 const model=bodySnapshot195(state?.healthImports?.fitdays||[],today,'90');
 const changes=model.changes.filter(x=>finite(x.delta));
 if(!changes.length||!model.first||!model.last)return '';
 const colors={weight:'#446d95',muscle:'#287b5b',fatMass:'#a9562a'},scale=Math.max(.1,...changes.map(x=>Math.abs(x.delta)));
 const shortLabel=c=>c.key==='fatMass'?'Fett':c.key==='muscle'?'Muskel':'Gewicht';
 const rows=changes.map(c=>{
  const width=Math.abs(c.delta)===0?0:Math.max(2,Math.abs(c.delta)/scale*46),left=c.delta<0?50-width:50;
  const value=c.delta===0?fmt(0,1):`${c.delta<0?'−':'+'}${fmt(Math.abs(c.delta),1)}`;
  const direction=c.delta<0?'minus':c.delta>0?'plus':'null';
  const spoken=c.delta===0?'keine Veränderung':`${direction} ${fmt(Math.abs(c.delta),1)} Kilogramm`;
  return `<div class="tss292-delta-row"><span>${esc(shortLabel(c))}</span><div class="tss292-delta-track" role="img" aria-label="${esc(shortLabel(c))}: ${spoken}"><i style="left:${left}%;width:${width}%;background:${colors[c.key]}"></i><b aria-hidden="true"></b></div><strong>${value} kg</strong></div>`;
 }).join('');
 return `<article class="tss292-card tss292-body"><header><span><small>KÖRPERZUSAMMENSETZUNG · FITDAYS</small><strong>Körpertrend</strong></span><span>${model.count} Messtage</span></header><div class="tss292-delta-chart" role="group" aria-label="Veränderung der Körperzusammensetzung in Kilogramm"><div class="tss292-delta-heading"><span>Messwert</span><span>Veränderung (kg)</span></div>${rows}</div><p><span>${esc(model.first.day)} – ${esc(model.last.day)}</span></p></article>`;
}

export function trainingLifeSnapshot292(state,{today=new Date().toLocaleDateString('sv-SE')}={}){
 if(!state)return '';
 const cards=[vtaperCard292(state,today),compositionCard292(state,today)].filter(Boolean);
 if(!cards.length)return '';
 return `<details class="tss292-shell" data-training-snapshot-disclosure ${globalThis.__compassTodayTrainingSnapshotOpen292!==false?'open':''} aria-label="Körperentwicklung: motivierende Verlaufsdiagramme"><summary class="tss292-heading"><span><strong>Körperentwicklung</strong><small>Deine Messreihen im Verlauf</small></span><span class="tss292-toggle" aria-hidden="true">⌄</span></summary><div class="tss292-actions"><button type="button" data-action="ins750-open" data-id="body">Körperanalyse öffnen →</button></div><div class="tss292-grid">${cards.join('')}</div></details>`;
}

/** Local, reproducible derived record for the dashboards. It is refreshed by
 * the shared scheduler after each durable state write (including Smart Import
 * Hub commits) and encrypted in the device vault. Raw measurements remain the
 * source of truth; these aggregates can always be rebuilt. */
export async function buildTrainingProgressSnapshot292(state,{today=new Date().toLocaleDateString('sv-SE'),computedAt=new Date().toISOString()}={}){
 if(!state)return null;
 const tape=bodyMeasurementDashboardModel(state,{today,range:'all'});
 const paired=vtaperTapeCheckins141(tape).map(x=>({day:x.day,shoulderCm:x.values.shoulder,waistCm:x.values.waist,ratio:x.values.shoulder/x.values.waist}));
 const body=bodySnapshot195(state?.healthImports?.fitdays||[],today,'90');
 const training=strengthPeriod(state,{range:'all',today});
 const weeks=volume277(training,today).map(w=>({start:w.start,logged:w.logged,unknown:w.unknown,assumed:w.assumed,muscles:w.muscles}));
 const source={today,bodyMeasurements:state.nutritionJournal?.bodyMeasures88||[],fitdays:state.healthImports?.fitdays||[],strength:training.sessions||[]};
 const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(source)));
 const signature=[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
 return {version:'0.5.92.96',today,computedAt,signature,vtaper:paired,composition:{count:body.count,first:body.first||null,last:body.last||null,changes:(body.changes||[]).filter(x=>finite(x.delta)).map(({key,label,delta})=>({key,label,delta}))},weeks};
}
