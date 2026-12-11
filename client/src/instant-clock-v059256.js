/** Small deterministic punch delta. No full journal, health data or task data. */
export function clockDelta56(source,entry){
 const active=String(source?.activeStart||''),at=String(entry?.at||'');
 if(!Number.isFinite(Date.parse(at))||!entry?.id||!['start','stop'].includes(entry.type))throw Error('Ungültiger Zeitstempel.');
 if(entry.type==='start'){
  if(active)throw Error('Bereits eingestempelt.');
  return {activeStart:at,activeCategory:entry.category||'work',updatedAt:at};
 }
 if(!active)throw Error('Es läuft aktuell kein Intervall.');
 if(Date.parse(at)<=Date.parse(active))throw Error('Ende muss nach dem Beginn liegen.');
 const category=source.activeCategory||'work';
 return {activeStart:'',activeCategory:category,updatedAt:at,session:{id:entry.id,start:active,end:at,category,updatedAt:at}};
}
export function applyClockDelta56(state,delta){
 if(!delta||!Number.isFinite(Date.parse(delta.updatedAt)))throw Error('Ungültiger Arbeitszeit-Journaleintrag.');
 const box=state.quickWorktime&&typeof state.quickWorktime==='object'?state.quickWorktime:(state.quickWorktime={sessions:[],activeStart:''});
 if(!Array.isArray(box.sessions))box.sessions=[];
 if(delta.session&&!box.sessions.some(s=>s?.id===delta.session.id))box.sessions.push({...delta.session});
 // A replay of an older punch must not undo a later timer status.
 if(!Number.isFinite(Date.parse(box.updatedAt))||Date.parse(delta.updatedAt)>=Date.parse(box.updatedAt)){
  box.activeStart=delta.activeStart;box.activeCategory=delta.activeCategory;box.updatedAt=delta.updatedAt;
 }
 return state;
}
