/** Minimal, no-network local mensa journal & Today helpers. Heavy seed/GPT UI loads only in Insights. */
import {addNutrition,ensureJournal} from './personal-journal-v5692.js';
import {isAustrianWorkday} from './waiting-followup-v57715.js';
import {mensaTodayTimeOpen41} from './today-context-v059241.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateOK=d=>/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const stableId=date=>`mensa-stremayrgasse-study-${date}`;
export function mensaOffer(state,date){return state?.mensaCatalog?.entries?.find(x=>x?.menuDate===date&&x?.id===stableId(date)&&!x.deleted)||null;}
export function mergeMensaCatalog(a={},b={}){
 const m=new Map();for(const j of [a,b])for(const e of (Array.isArray(j?.entries)?j.entries:[])){
   if(!e?.id||!dateOK(e.menuDate)||e.id!==stableId(e.menuDate))continue;
   const prev=m.get(e.id);
   if(!prev||String(e.updatedAt||'')>String(prev.updatedAt||'')||(e.updatedAt===prev.updatedAt&&Number(e.catalogVersion||0)>Number(prev.catalogVersion||0)))m.set(e.id,e);
 }
 return {schemaVersion:1,seedImported:Boolean(a?.seedImported||b?.seedImported),entries:[...m.values()].sort((x,y)=>x.menuDate.localeCompare(y.menuDate))};
}

// Reuse one formatter; only candidate Mensa entries need timezone conversion.
const mensaDateFormat59=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'});
const quickMensa59=e=>e&&!e.deleted&&(String(e.catalogOfferId||'').startsWith('mensa-stremayrgasse-study-')||e.foodId==='mensa-study-veggie');
const entryDay59=e=>{const ms=Date.parse(e.at);return Number.isFinite(ms)?mensaDateFormat59.format(ms):'';};
export const mensaCaptureId59=day=>`mensa-quick-${day}`;
export function mensaConsumed(state,date){
 return (state?.nutritionJournal?.entries||[]).some(e=>quickMensa59(e)&&(e.id===mensaCaptureId59(date)||((e.catalogOfferId===stableId(date)||e.foodId==='mensa-study-veggie')&&entryDay59(e)===date)));
}
// Historical/older-client duplicates are only flagged, never silently deleted.
export function mensaDuplicateDays59(state){
 const counts=new Map();for(const e of state?.nutritionJournal?.entries||[]){if(!quickMensa59(e))continue;const day=entryDay59(e);if(day)counts.set(day,(counts.get(day)||0)+1);}
 return [...counts].filter(([,n])=>n>1).map(([day,count])=>({day,count})).sort((a,b)=>b.day.localeCompare(a.day));
}
export function logMensaMeal(state,date,at=new Date().toISOString()){
 const offer=mensaOffer(state,date);if(!offer)throw Error('Für diesen Tag ist kein Study-Teller im Katalog.');
 if(mensaConsumed(state,date))return {added:false,reason:'already'};
 ensureJournal(state);
 const kcal=offer.nutrientEstimates?.energyKcal;
 const foodId=`mensa-menu-${date}-v${offer.catalogVersion}`;
 if(!state.nutritionJournal.customFoods.some(f=>f.id===foodId)){
   state.nutritionJournal.customFoods.push({id:foodId,title:offer.title,emoji:'🥗',group:'Mahlzeiten',defaultAmount:'1 Study-Teller',
    kcalLow:kcal?.min??null,kcalHigh:kcal?.max??null,source:'mensa-catalog-snapshot',catalogOfferId:offer.id,catalogVersion:offer.catalogVersion});
 }
 const logged=addNutrition(state,{id:mensaCaptureId59(date),foodId,at,amount:'1 Study-Teller',note:'Mensa Rooftop · grobe Nährwertschätzung'});
 logged.catalogOfferId=offer.id;logged.catalogVersion=offer.catalogVersion;logged.consumedAt=at;
 logged.menuSnapshot=structuredClone({title:offer.title,menuDate:offer.menuDate,venueId:offer.venueId,nutrientEstimates:offer.nutrientEstimates,
    ingredientsNamedInMenu:offer.ingredientsNamedInMenu,ingredientWeightsGrams:offer.ingredientWeightsGrams,
    dailyDozenCandidateCategories:offer.dailyDozenCandidateCategories,antiAgingEightCandidateTopics:offer.antiAgingEightCandidateTopics,
    evidence:offer.evidence});
 return {added:true,entry:logged};
}

const viennaDay=(date=new Date())=>mensaDateFormat59.format(date);
const daysAhead=(day,count=5)=>Array.from({length:count},(_,i)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);});
export function mensaResearchReminder(state,today=viennaDay()){
 const weekdays=daysAhead(today,12).filter(isAustrianWorkday).slice(0,3);
 const missing=weekdays.filter(d=>!mensaOffer(state,d));return {missing,needsResearch:missing.length>0};
}
export function mensaTodayButton(state,now=new Date()){
 if(!mensaTodayTimeOpen41(now))return '';
 const day=viennaDay(now),offer=mensaOffer(state,day);
 if(!isAustrianWorkday(day))return ''; // No campus-lunch prompt on weekends or Austrian public holidays.
 const eaten=mensaConsumed(state,day);
 if(eaten)return ''; // The journal is the confirmation; no redundant Today card.
 if(offer)return `<section class="mensa-today-chip" aria-label="Mensa Rooftop Mittagessen"><span><b>🥗 Mensa heute</b> · ${esc(offer.title)}</span><button type="button" data-action="mensa-eat-today">Als gegessen eintragen ✓</button></section>`;
 const reminder=mensaResearchReminder(state,day);
 return `<section class="mensa-today-chip mensa-today-reminder" aria-label="Mensa-Menü für heute"><span><b>🍽️ Mensa heute</b> · Für heute ist noch kein Menü gespeichert.${reminder.needsResearch?` ${reminder.missing.length} der nächsten Werktage ohne Menü.`:''}</span><button type="button" data-action="mensa-open-insights">Menü anzeigen</button></section>`;
}
