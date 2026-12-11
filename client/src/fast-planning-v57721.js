/** 0.5.77.21 — narrow rollback checkpoint for fast GTD create/edit forms.
 * Do not copy financial, health, calendar or personal journal data when the
 * mutation only replaces a task/project entry and pending marker.
 * Callers must not use this for in-place modification of existing records.
 */
export function planningCheckpoint(state){
  return {
    tasks:{...(state.tasks||{})},projects:{...(state.projects||{})},
    taskPending:{...(state.taskPending||{})},projectPending:{...(state.projectPending||{})},
    nextPriority62:state.nextPriority62,recentTags:Array.isArray(state.recentTags)?[...state.recentTags]:state.recentTags
  };
}
export function restorePlanningCheckpoint(state,checkpoint){
  state.tasks=checkpoint.tasks;
  state.projects=checkpoint.projects;
  state.taskPending=checkpoint.taskPending;
  state.projectPending=checkpoint.projectPending;
  if(Object.prototype.hasOwnProperty.call(checkpoint,'records'))state.records=checkpoint.records;
  if(Object.prototype.hasOwnProperty.call(checkpoint,'pending'))state.pending=checkpoint.pending;
  if(Object.hasOwn(checkpoint,'nextPriority62')){if(checkpoint.nextPriority62===undefined)delete state.nextPriority62;else state.nextPriority62=checkpoint.nextPriority62;}
  if(checkpoint.recentTags===undefined)delete state.recentTags;
  else state.recentTags=checkpoint.recentTags;
  return state;
}
/** Permit a paint between an optimistic DOM update and full-vault encryption.
 * If requestAnimationFrame is absent (e.g. tests), resolve on the next task.
 */
export function afterPlanningPaint({frame=typeof requestAnimationFrame==='function'?requestAnimationFrame:null,task=cb=>setTimeout(cb,0)}={}){
 return new Promise(resolve=>frame?frame(()=>task(resolve)):task(resolve));
}
