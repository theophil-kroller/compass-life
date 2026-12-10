/** Compass 0.5.92.35 · Lightweight Next Actions perspectives.
 * Pure presentation helpers: no task mutation, no inferred deadlines, no new persisted fields.
 */
import {parseTags} from './tasks.js';
import {taskFriction} from './task-friction-v57715.js';
// Five areas; general is an unassigned/inherit sentinel, not a sixth area.
export const NEXT_ACTION_AREAS_235=Object.freeze([
 {id:'research',label:'Forschung',category:'Forschung'},
 {id:'teaching',label:'Lehre',category:'Lehre'},
 {id:'admin',label:'Verwaltung',category:'Verwaltung'},
 {id:'counseling',label:'Counseling',category:'Beziehungsdynamiken'},
 {id:'private',label:'Privat',category:'Privat'},
 {id:'general',label:'Ohne Bereich',category:'Allgemein'},
]);
const LEGACY_LABELS={Pruefungen:'prüfungen',Meeting:'meeting',Weiterbildung:'weiterbildung',Familie:'familie'};
const DIRECT={Forschung:'research',Lehre:'teaching',Pruefungen:'teaching',Verwaltung:'admin',Familie:'private',Privat:'private',Beziehungsdynamiken:'counseling'};
const DAY_235=/^\d{4}-\d{2}-\d{2}$/;
export function nextActionCategoryForArea235(area){return NEXT_ACTION_AREAS_235.find(x=>x.id===area)?.category||'Allgemein';}
export function parseAreaDrag239(value){const id=String(value||'').replace(/^compass-next-area:/,'');return String(value||'').startsWith('compass-next-area:')&&NEXT_ACTION_AREAS_235.some(x=>x.id===id)?id:null;}
export function projectArea240(projectId,state){
 const seen=new Set();let id=projectId;
 while(id&&!seen.has(id)){seen.add(id);const p=state?.projects?.[id];if(!p)break;
  if(DIRECT[p.category])return DIRECT[p.category];if(p.category==='Meeting')return 'admin';id=p.parentId;
 }return 'general';
}
export function nextActionArea235(task,state){
 const direct=DIRECT[task?.category];if(direct)return direct;
 const inherited=projectArea240(task?.projectId,state);if(inherited!=='general')return inherited;
 return task?.category==='Meeting'?'admin':'general';
}
export function nextActionAreaLabel235(area){return NEXT_ACTION_AREAS_235.find(x=>x.id===area)?.label||'Ohne Bereich';}
// Keep old category information readable without a bulk rewrite of synced tasks.
export function nextActionLabels240(task){
 const tags=Array.isArray(task?.tags)?task.tags:[];const legacy=LEGACY_LABELS[task?.category];
 return [...new Set([...tags,...(legacy?[legacy]:[])])];
}
export function nextActionLabelChoices240(tasks=[]){return [...new Set(tasks.flatMap(nextActionLabels240))].sort((a,b)=>a.localeCompare(b,'de'));}
export function editCategory240(task,state){
 if(task?.category==='Allgemein'||task?.category==='Weiterbildung')return 'Allgemein';
 if(task?.category==='Meeting'&&projectArea240(task.projectId,state)!=='general')return 'Allgemein';
 return nextActionCategoryForArea235(nextActionArea235(task,state));
}
// The editor may deliberately remove a legacy label. Never silently truncate a 13th label.
export function checkedLabels240(value){
 const raw=Array.isArray(value)?value:String(value||'').split(/[;,\n]+/);
 const normalized=[...new Set(raw.map(x=>String(x||'').trim().replace(/^#/,'').toLocaleLowerCase('de')).filter(Boolean))];
 if(normalized.length>12)throw Error('Maximal 12 Labels pro Aufgabe. Bitte ein Label entfernen.');
 const tags=parseTags(normalized);if(tags.length!==normalized.length)throw Error('Bitte gültige Labels eingeben (max. 32 Zeichen).');return tags;
}
export function assignArea240(task,area){
 const tags=checkedLabels240(nextActionLabels240(task));
 return {...task,category:nextActionCategoryForArea235(area),tags};
}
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
  nextActionAreaLabel235(nextActionArea235(task,state)),
  ...nextActionLabels240(task),
  ...(Array.isArray(task?.contextTags)?task.contextTags:[]),
 ].filter(Boolean).join(' '));
}
export function matchesNextActionFilters235(task,state,{area='all',status='all',query='',label='',energy='',today,yesterdayIds=new Set()}={}){
 if(area!=='all'&&nextActionArea235(task,state)!==area)return false;
 if(label&&!nextActionLabels240(task).includes(label))return false;
 if(energy&&taskFriction(task?.note||'').effort!==energy)return false;
 if(!nextActionStatusMatches235(task,status,today,yesterdayIds))return false;
 const needle=normalizeNextActionSearch235(query);
 return !needle||nextActionSearchText235(task,state).includes(needle);
}
