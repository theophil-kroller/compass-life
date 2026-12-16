import {WOK_ID_116} from './food-wok-bulgur-tofu-v0592116.js';
import {POMELO_ID} from './food-pomelo-v0592111.js';
import {RAPUNZEL_DRIED_MANGO_ID_179} from './food-rapunzel-dried-mango-v059179.js';
import {FROZEN_BERRY_INDEX_178} from './food-frozen-berries-v059178.js';
import {wholegrainBreadEvidence} from './wholegrain-serving-v059138.js';
import {PLANT_DD_149} from './food-plants-v059149.js';
import {HOFER_FROZEN_PEAS_ID_282} from './food-hofer-frozen-peas-v059282.js';
import {MUSHROOM_LATTE_ID_284} from './food-mushroom-latte-v059284.js';
import {dailyDozenIngredientEvidence404} from './daily-dozen-evidence-v57759404.js';
import {dailyDozenEvidence} from './daily-dozen-auto-v57734.js';
export {dailyDozenEvidence} from './daily-dozen-auto-v57734.js';
/** Dr. Michael Greger's Daily Dozen. User-controlled servings, source-aware.
 * 12 food/activity groups, 24 total daily ticks, including exercise and beverages.
 * No inference from imprecise nutrition logs. Encrypted nutritionJournal sync uses
 * category-level timestamps; different device edits to different categories survive.
 */
export const DAILY_DOZEN=Object.freeze([
 {id:'beans',name:'Hülsenfrüchte',emoji:'🫘',target:3,detail:'z. B. Bohnen, Linsen, Kichererbsen'},
 {id:'berries',name:'Beeren',emoji:'🫐',target:1,detail:'frisch, tiefgekühlt oder ungesüßt'},
 {id:'fruit',name:'Andere Früchte',emoji:'🍎',target:3,detail:'Obst außer Beeren'},
 {id:'cruciferous',name:'Kreuzblütler',emoji:'🥦',target:1,detail:'Brokkoli, Kohl, Rucola'},
 {id:'greens',name:'Grünes Blattgemüse',emoji:'🥬',target:2,detail:'z. B. Grünkohl, Salat'},
 {id:'vegetables',name:'Andere Gemüse',emoji:'🥕',target:2,detail:'verschiedene Gemüsearten'},
 {id:'flax',name:'Gemahlene Leinsamen',emoji:'🌱',target:1,detail:'1 EL gemahlen; nicht nur Omega-3-Kapsel'},
 {id:'nuts',name:'Nüsse und Samen',emoji:'🥜',target:1,detail:'zusätzlich zur Leinsamenportion'},
 {id:'spices',name:'Kräuter und Gewürze',emoji:'🫚',target:1,detail:'z. B. Kurkuma + weitere Kräuter'},
 {id:'wholegrains',name:'Vollkorn',emoji:'🌾',target:3,detail:'z. B. Hafer, Vollkornbrot, Naturreis'},
 {id:'beverages',name:'Getränke',emoji:'💧',target:5,detail:'Wasser, Tee und andere geeignete Getränke'},
 {id:'exercise',name:'Bewegung',emoji:'🚶',target:1,detail:'90 min moderat oder 40 min intensiv laut Greger'}
]);
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T12:00:00Z'));
const clamp=(x,max)=>Math.max(0,Math.min(max,Math.round(Number(x)||0)));
const dateLocal=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const shiftDailyDozenDate=(day,n)=>{const dt=new Date(day+'T12:00:00');dt.setDate(dt.getDate()+n);return dateLocal(dt);};
function breadEvidenceForDay(state,day){
 const custom=new Map((state?.nutritionJournal?.customFoods||[]).map(f=>[f.id,f]));
 const entries=(state?.nutritionJournal?.entries||[]).filter(e=>e&&!e.deleted&&wholegrainBreadEvidence(e.foodId,e.amount,custom.get(e.foodId)));
 return dailyDozenIngredientEvidence404({nutritionJournal:{entries,customFoods:state?.nutritionJournal?.customFoods||[]}},day);
}
export function dailyDozenSummary(state,day){
 const record=state?.nutritionJournal?.dailyDozen?.[day]||{};
 const evidence=dailyDozenEvidence(state,day);
 // The legacy tracker omits a few documented ingredient-based recipes. Use their ingredient
 // evidence here without touching the existing other-food credit rules.
 const customDailyIds=new Set((state?.nutritionJournal?.customFoods||[]).filter(f=>/matcha|kurkuma|turmeric/i.test(String(f.title||''))).map(f=>f.id));
 const recipeEntries=(state?.nutritionJournal?.entries||[]).filter(e=>[WOK_ID_116,'basmati-lentil-dal-broccoli-personal','ironmaxx-vegan-protein-shake-mixed-berries','korean-spicy-tofu-vegetable-strudel','steamed-potatoes-sichuan-veg-personal','black-rice-cooked-personal','homemade-beet-potato-sheep-cheese-salad-20261121','rapunzel-cranberries-apple-concentrate-100g-20261125','turmeric',POMELO_ID,HOFER_FROZEN_PEAS_ID_282,MUSHROOM_LATTE_ID_284,'golden-turtle-peanuts-raw-with-skin-500g'].includes(e?.foodId)||customDailyIds.has(e?.foodId)||String(e?.foodId||'').startsWith('mensa-menu-')||Object.hasOwn(PLANT_DD_149,e?.foodId)||Object.hasOwn(FROZEN_BERRY_INDEX_178,e?.foodId)||e?.foodId===RAPUNZEL_DRIED_MANGO_ID_179);
 const recipeEvidence=dailyDozenIngredientEvidence404({nutritionJournal:{entries:recipeEntries,customFoods:state?.nutritionJournal?.customFoods||[]},mensaCatalog:state?.mensaCatalog},day);
 const breadEvidence=breadEvidenceForDay(state,day);
 const rows=DAILY_DOZEN.map(c=>{const partial=Math.max(0,(Number(evidence.totals[c.id])||0)+(Number(recipeEvidence.totals[c.id])||0)+(c.id==='wholegrains'?(Number(breadEvidence.totals.wholegrains)||0):0)),auto=clamp(partial,c.target),manual=record[c.id];
  const observedAt=[evidence.latestAt?.[c.id],recipeEvidence.latestAt?.[c.id],breadEvidence.latestAt?.[c.id]].filter(Boolean).sort().at(-1)||null,manualAt=Date.parse(manual?.updatedAt||''),evidenceTime=Date.parse(observedAt||''),hasFreshManual=manual!==undefined&&(!Number.isFinite(evidenceTime)||!Number.isFinite(manualAt)||manualAt>=evidenceTime);
  const explicit=hasFreshManual;return {...c,count:explicit?clamp(manual?.count??manual,c.target):auto,source:explicit?'manual':partial>0?'auto':'unknown',auto,partial,provenance:[...(evidence.notes[c.id]||[]),...(recipeEvidence.notes?.[c.id]||[])],updatedAt:manual?.updatedAt||''};});
 const completed=rows.reduce((n,x)=>n+x.count,0),total=rows.reduce((n,x)=>n+x.target,0);
 return {day,rows,completed,total,percentage:Math.round(completed/total*100),completedGroups:rows.filter(x=>x.count===x.target).length,groups:rows.length,evidence};
}
export function setDailyDozen(state,day,id,delta){
 if(!isDay(day))throw Error('Ungültiges Datum.');
 const cat=DAILY_DOZEN.find(c=>c.id===id);if(!cat)throw Error('Unbekannte Daily-Dozen-Kategorie.');
 if(delta!==1&&delta!==-1)throw Error('Ungültige Änderung.');
 state.nutritionJournal??={entries:[],customFoods:[]};
 state.nutritionJournal.dailyDozen??={};
 const record=state.nutritionJournal.dailyDozen[day]??={};
 const prior=record[id]; const suggested=id==='wholegrains'?dailyDozenSummary(state,day).rows.find(x=>x.id===id)?.auto||0:dailyDozenEvidence(state,day).totals[id]||0;
 const value=prior!==undefined?clamp(prior?.count??prior,cat.target):clamp(suggested,cat.target);const next=clamp(value+delta,cat.target);
 if(next===value)return next;
 record[id]={count:next,updatedAt:new Date().toISOString()};return next;
}
/** Reconcile individual checkboxes from desktop / phone; newer change per category wins.
 * No automatic ``0`` backfill; old missing categories are unknown, not checked. */
export function mergeDailyDozen(local={},remote={}){
 const out={};for(const data of [local,remote])for(const [date,values] of Object.entries(data||{})){
  if(!isDay(date)||!values||typeof values!=='object')continue;
  const rec=out[date]??={};for(const cat of DAILY_DOZEN){const item=values[cat.id];
   if(item==null)continue;
   const count=clamp(typeof item==='number'?item:item.count,cat.target);
   const updatedAt=typeof item==='object'?String(item.updatedAt||''):'';
   if(!rec[cat.id]||updatedAt>=String(rec[cat.id].updatedAt||''))rec[cat.id]={count,updatedAt};
  }
 }
 return out;
}
export function dailyDozenView(state,{day=dateLocal(new Date()),today=dateLocal(new Date())}={}){
 const m=dailyDozenSummary(state,day),pct=m.percentage,canNext=day<today;
 return `<section class="dd733-root" aria-label="Dr. Greger Daily Dozen"><div class="dd733-header"><div><h2>🌿 Dr. Greger’s Daily Dozen</h2><p>12 Kategorien · 24 Portionen und Aktivitäten. Eindeutig protokollierte Lebensmittel zählen automatisch; du kannst jede Zuordnung korrigieren.</p></div><a href="https://nutritionfacts.org/topics/daily-dozen/" target="_blank" rel="noopener noreferrer">Originalempfehlungen ↗</a></div>
 <div class="dd733-top"><div class="dd733-day"><button type="button" data-action="dd733-day" data-id="prev" aria-label="Vortag">‹</button><strong>${esc(day)} ${day===today?'· Heute':''}</strong><button type="button" data-action="dd733-day" data-id="next" ${!canNext?'disabled':''} aria-label="Folgetag">›</button><button type="button" data-action="dd733-day" data-id="today">Heute</button></div>
 <div class="dd733-summary"><strong>${m.completed} / ${m.total}</strong><span>abgehakte Portionen · ${pct}%</span><small>${m.completedGroups} von ${m.groups} Kategorien vollständig</small><div class="dd733-meter" role="progressbar" aria-valuenow="${m.completed}" aria-valuemin="0" aria-valuemax="${m.total}" aria-label="Daily Dozen Portionen"><span style="width:${pct}%"></span></div></div></div>
 <div class="dd733-grid">${m.rows.map(x=>`<article class="dd733-item ${x.count>=x.target?'is-complete':''}"><div class="dd733-item-heading"><span class="dd733-icon">${x.emoji}</span><div><strong>${esc(x.name)}</strong><small>${esc(x.detail)}</small>${x.source==='auto'?`<small class="dd734-autoproof" title="${esc(x.provenance.join(' · '))}">${x.count?'✓ Aus Tagebuch erkannt':'Teilportion dokumentiert'}</small>`:x.source==='manual'?'<small class="dd734-manualproof">✓ Von dir bestätigt / korrigiert</small>':''}${x.id==='nuts'&&!x.count&&m.evidence.nutGrams>0?`<small class="dd734-progress-note">${m.evidence.nutGrams} g von ca. 30 g erfasst (Daily Dozen)</small>`:''}${x.id==='flax'&&x.partial>0&&x.partial<1&&x.source==='auto'?`<small class="dd734-progress-note">Teilportion: ~${Math.round(x.partial*7*10)/10} g von ~7 g · ${Math.round(x.partial*100)} % · gekaut ≠ sicher vollständig gemahlen</small><span class="dd734-flax-partial" role="progressbar" aria-label="Leinsamen-Teilportion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(x.partial*100)}"><i style="width:${Math.round(x.partial*100)}%"></i></span>`:''}</div></div><div class="dd733-controls"><button type="button" data-action="dd733-step" data-id="-${esc(x.id)}" aria-label="${esc(x.name)}: eine Portion entfernen" ${x.count===0?'disabled':''}>−</button><span aria-label="${x.count} von ${x.target} Portionen">${x.count} / ${x.target}</span><button type="button" data-action="dd733-step" data-id="+${esc(x.id)}" aria-label="${esc(x.name)}: eine Portion hinzufügen" ${x.count===x.target?'disabled':''}>+</button></div></article>`).join('')}</div>
 <p class="dd733-note">Eindeutig erkannte Portionen werden automatisch gezählt; manuelle Korrekturen haben Vorrang. Unvollständige Tage zeigen nicht „zu wenig gegessen“, sondern nur den Dokumentationsstand. Fortschritt wird verschlüsselt im Ernährungsjournal gespeichert und bei aktiviertem Journal-Abgleich pro Kategorie zusammengeführt.</p></section>`;
}
