const DAY=/^\d{4}-\d{2}-\d{2}$/;
export function nutritionDayIncomplete132(state,day){
 if(!DAY.test(String(day||'')))return false;
 const value=state?.nutritionJournal?.dayCompleteness132?.[day];
 return value===true||value?.incomplete===true;
}
export function setNutritionDayCompleteness132(state,day,incomplete,now=new Date().toISOString()){
 if(!DAY.test(String(day||'')))throw new Error('Ungültiges Tagesdatum.');
 state.nutritionJournal??={entries:[],customFoods:[]};
 state.nutritionJournal.dayCompleteness132??={};
 state.nutritionJournal.dayCompleteness132[day]={incomplete:incomplete===true,updatedAt:now};
 return state.nutritionJournal.dayCompleteness132[day];
}
export function mergeNutritionDayCompleteness132(a={},b={}){
 const out={};
 for(const source of [a,b])for(const [day,value] of Object.entries(source||{})){
  if(!DAY.test(day)||!(value===true||value&&typeof value==='object'))continue;
  const normalized=value===true?{incomplete:true,updatedAt:''}:value,current=out[day];
  if(!current||String(current.updatedAt||'')<=String(normalized.updatedAt||''))out[day]={incomplete:normalized.incomplete===true,updatedAt:String(normalized.updatedAt||'')};
 }
 return out;
}
