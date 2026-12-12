// E2EE journal transport for personal calendar blocks. Planned time is not actual time.
import {dayPlanBlocks} from './daily-planning-v48.js';
const validStamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const version=x=>validStamp(x?.updatedAt)?x.updatedAt:validStamp(x?.createdAt)?x.createdAt:'';
export function mergePlanning67(left,right){
 const map=new Map();
 for(const row of [...(Array.isArray(left)?left:[]),...(Array.isArray(right)?right:[])]){
  if(!row||typeof row.id!=='string'||!row.id||row.id.length>=100)continue;
  if(row.deleted===true){if(!validStamp(row.updatedAt))continue;}
  else if(!dayPlanBlocks({uiPreferences:{dailyPlanBlocks:[row]}}).length)continue;
  const old=map.get(row.id),a=version(row),b=version(old);
  if(!old||a>b||(a===b&&(Number(!!row.deleted)>Number(!!old.deleted)||!!row.deleted===!!old.deleted&&JSON.stringify(row)>JSON.stringify(old))))map.set(row.id,row);
 }
 return [...map.values()].sort((a,b)=>a.id.localeCompare(b.id));
}
export function planningPayload67(state){
 return mergePlanning67(dayPlanBlocks(state),state?.uiPreferences?.dailyPlanDeleted67);
}
export function applyPlanning67(state,rows){
 const merged=mergePlanning67(planningPayload67(state),rows);
 state.uiPreferences??={};state.uiPreferences.dailyPlanBlocks=merged.filter(x=>!x.deleted).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
 state.uiPreferences.dailyPlanDeleted67=merged.filter(x=>x.deleted);
}
export function setPlanning67(state,next,at=new Date().toISOString()){
 const old=dayPlanBlocks(state),byId=new Map(old.map(b=>[b.id,b])),nextIds=new Set(next.map(b=>b.id));
 const rows=next.map(b=>{
  const prev=byId.get(b.id);
  if(prev&&JSON.stringify(prev)===JSON.stringify(b))return prev;
  const updatedAt=new Date(Math.max(Date.parse(at),Date.parse(version(prev)) + 1||0)).toISOString();
  return {...b,titleSnapshot:state.tasks?.[b.taskId]?.title||prev?.titleSnapshot||b.titleSnapshot||'',updatedAt};
 });
 for(const b of old)if(!nextIds.has(b.id))rows.push({id:b.id,deleted:true,updatedAt:new Date(Math.max(Date.parse(at),Date.parse(version(b))+1||0)).toISOString()});
 applyPlanning67(state,rows);
}
