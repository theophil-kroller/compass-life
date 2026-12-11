import {addNutrition} from './personal-journal-v5692.js';
import {logMensaMeal,mensaConsumed} from './mensa-journal-v57759402512.js';
// Stage append-only quick captures. Never clone the vault or historical nutrition rows.
export function stageNutrition59(state,{item,day,at}={}){
 const old=state.nutritionJournal||{},customFoods=[...(old.customFoods||[])];
 if(day&&mensaConsumed(state,day))return {added:false};
 const staged={...state,timeJournal:{...state.timeJournal},nutritionJournal:{...old,entries:[],customFoods}};
 const result=day?logMensaMeal(staged,day,at):{added:true,entry:addNutrition(staged,item)};
 if(!result.added)return result;
 return {...result,delta:{kind:'gtd',nutrition59:{entries:[result.entry],customFoods:customFoods.slice((old.customFoods||[]).length)}}};
}
// Replay is idempotent and must not overwrite a newer edit or deletion.
export function applyNutrition59(state,delta){
 const journal=state.nutritionJournal??={entries:[],customFoods:[]};
 for(const field of ['entries','customFoods']){
  const rows=journal[field]??=[];
  for(const entry of delta?.[field]||[]){
   if(!entry?.id)continue;
   const index=rows.findIndex(x=>x.id===entry.id),old=rows[index];
   if(index<0)rows.push(entry);
   else if(String(entry.updatedAt||entry.at||'')>String(old.updatedAt||old.at||''))rows[index]=entry;
  }
 }
 return state;
}
