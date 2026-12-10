/** Compass 0.5.92.35 · Lightweight Next Actions perspectives.
 * Pure presentation helpers: no task mutation, no inferred deadlines, no new persisted fields.
 */
export const NEXT_ACTION_AREAS_235=Object.freeze([
 {id:'research',label:'Forschung'},
 {id:'teaching',label:'Lehre'},
 {id:'admin',label:'Administration'},
 {id:'private',label:'Privat'},
 {id:'general',label:'Allgemein'},
]);
const AREA_BY_CATEGORY_235=Object.freeze({
 Forschung:'research',
 Lehre:'teaching',
 Pruefungen:'teaching',
 Verwaltung:'admin',
 Meeting:'admin',
 Weiterbildung:'admin',
 Familie:'private',
 Beziehungsdynamiken:'private',
 Allgemein:'general',
});
const CATEGORY_BY_AREA_235=Object.freeze({
 research:'Forschung',
 teaching:'Lehre',
 admin:'Verwaltung',
 private:'Familie',
 general:'Allgemein',
});
export function nextActionCategoryForArea235(area){return CATEGORY_BY_AREA_235[area]||'Allgemein';}
const DAY_235=/^\d{4}-\d{2}-\d{2}$/;
export function nextActionArea235(task,state){
 const direct=String(task?.category||'Allgemein');
 const inherited=String(state?.projects?.[task?.projectId]?.category||'Allgemein');
 const category=direct==='Allgemein'&&inherited!=='Allgemein'?inherited:direct;
 return AREA_BY_CATEGORY_235[category]||'general';
}
export function nextActionAreaLabel235(area){return NEXT_ACTION_AREAS_235.find(x=>x.id===area)?.label||'Allgemein';}
export function nextActionAreaCounts235(tasks=[],state){
 const counts=Object.fromEntries(NEXT_ACTION_AREAS_235.map(x=>[x.id,0]));
 for(const task of tasks)counts[nextActionArea235(task,state)]++;
 return counts;
}
export function nextActionFlags235(task,today,yesterdayIds=new Set()){
 const overdue=Boolean(DAY_235.test(today||'')&&task?.dueDate&&task.dueDate<today);
 const carried=Boolean((DAY_235.test(today||'')&&task?.plannedDate&&task.plannedDate<today)||yesterdayIds?.has?.(task?.id));
 const plannedToday=Boolean(task?.plannedDate===today);
 return {overdue,carried,plannedToday,other:!overdue&&!carried&&!plannedToday};
}
export function nextActionStatusMatches235(task,status,today,yesterdayIds=new Set()){
 if(!status||status==='all')return true;
 const flags=nextActionFlags235(task,today,yesterdayIds);
 if(status==='carried')return flags.carried;
 if(status==='today')return flags.plannedToday;
 if(status==='overdue')return flags.overdue;
 if(status==='other')return flags.other;
 return true;
}
export function nextActionStatusCounts235(tasks=[],today,yesterdayIds=new Set()){
 const counts={all:tasks.length,carried:0,today:0,overdue:0,other:0};
 for(const task of tasks){const flags=nextActionFlags235(task,today,yesterdayIds);if(flags.carried)counts.carried++;if(flags.plannedToday)counts.today++;if(flags.overdue)counts.overdue++;if(flags.other)counts.other++;}
 return counts;
}
export function normalizeNextActionSearch235(value){
 return String(value??'').normalize('NFKC').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
}
export function nextActionSearchText235(task,state){
 const project=state?.projects?.[task?.projectId]?.title||'';
 return normalizeNextActionSearch235([
  task?.title,task?.note,task?.category,project,
  ...(Array.isArray(task?.tags)?task.tags:[]),
  ...(Array.isArray(task?.contextTags)?task.contextTags:[]),
 ].filter(Boolean).join(' '));
}
export function matchesNextActionFilters235(task,state,{area='all',status='all',query='',today,yesterdayIds=new Set()}={}){
 if(area!=='all'&&nextActionArea235(task,state)!==area)return false;
 if(!nextActionStatusMatches235(task,status,today,yesterdayIds))return false;
 const needle=normalizeNextActionSearch235(query);
 return !needle||nextActionSearchText235(task,state).includes(needle);
}
