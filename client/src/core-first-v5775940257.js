import {mergePriority62} from './priority-control-v059262.js';
import {applyNutrition59} from './instant-nutrition-v059259.js';
import {applyAgenda58} from './instant-agenda-v059258.js';
import {applyClockDelta56} from './instant-clock-v059256.js';
/** Compass Core First: small encrypted GTD journal deltas and idle policy.
 * Pure functions are intentionally independent of browser and personal data.
 */
const dict = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
function objectChanges(before,after){
 const old=dict(before), next=dict(after), changes={};
 for(const id of new Set([...Object.keys(old),...Object.keys(next)])){
  if(!Object.prototype.hasOwnProperty.call(next,id)){changes[id]=null;continue;}
  if(old[id]===next[id])continue; // unchanged shared entries need no serialization
  if(JSON.stringify(old[id])!==JSON.stringify(next[id]))changes[id]=structuredClone(next[id]);
 }
 return changes;
}
export function gtdDelta(before,after){
 const delta={kind:'gtd',tasks:objectChanges(before.tasks,after.tasks),projects:objectChanges(before.projects,after.projects),
 taskPending:objectChanges(before.taskPending,after.taskPending),projectPending:objectChanges(before.projectPending,after.projectPending)};
 if(Object.hasOwn(before,'nextPriority62')&&before.nextPriority62!==after.nextPriority62&&after.nextPriority62){
  const priorities=objectChanges(before.nextPriority62?.priorities,after.nextPriority62.priorities);
  for(const id of Object.keys(priorities))if(priorities[id]===null)delete priorities[id];
  delta.nextPriority62={priorities};if(JSON.stringify(before.nextPriority62?.order)!==JSON.stringify(after.nextPriority62.order)&&after.nextPriority62.order)delta.nextPriority62.order=structuredClone(after.nextPriority62.order);
 }
 if(JSON.stringify(before.recentTags)!==JSON.stringify(after.recentTags))delta.recentTags=structuredClone(after.recentTags??[]);
 if(Object.prototype.hasOwnProperty.call(before,'records')){
  delta.records=objectChanges(before.records,after.records);
  if(JSON.stringify(before.pending)!==JSON.stringify(after.pending))delta.pending=structuredClone(after.pending||[]);
 }
 // Optional review fields: included only for audited review checkpoints.
 if(Object.prototype.hasOwnProperty.call(before,'weeklyReview')){
  if(JSON.stringify(before.weeklyReview)!==JSON.stringify(after.weeklyReview))delta.weeklyReview=structuredClone(after.weeklyReview);
  for(const field of ['reviewPending','reviewVersion','reviewConflict'])
   if(JSON.stringify(before[field])!==JSON.stringify(after[field]))delta[field]=structuredClone(after[field]??null);
 }
 return delta;
}
export function applyGtdDelta(state,delta){
 if(delta?.kind!=='gtd')throw Error('Unbekannter GTD-Journaleintrag');
 if(delta.nextPriority62)state.nextPriority62=mergePriority62(state.nextPriority62,delta.nextPriority62);
 if(delta.clock56)applyClockDelta56(state,delta.clock56);
 if(delta.meetings58)applyAgenda58(state,delta.meetings58);
 if(delta.nutrition59)applyNutrition59(state,delta.nutrition59);
 if(delta.strength112?.session?.id){
  const {session,cycle}=delta.strength112,rows=state.strengthGuidedSessions??=[];
  const i=rows.findIndex(x=>x.id===session.id);
  if(i<0)rows.push(session);
  else if(String(session.updatedAt||'')>=String(rows[i].updatedAt||''))rows[i]=session;
  if(cycle&&!state.strengthCycle)state.strengthCycle=cycle;
  if(rows.length>150)state.strengthGuidedSessions=rows.slice(-150);
 }
 for(const field of ['tasks','projects','taskPending','projectPending']){
  const target=state[field] ||= {};
  for(const [id,value] of Object.entries(dict(delta[field]))){
   if(value===null)delete target[id];else target[id]=value;
  }
 }
 if(Object.prototype.hasOwnProperty.call(delta,'recentTags'))state.recentTags=delta.recentTags;
 if(delta.records){const records=state.records||={};for(const [id,value] of Object.entries(delta.records)){if(value===null)delete records[id];else records[id]=value;}}
 if(Object.prototype.hasOwnProperty.call(delta,'pending'))state.pending=delta.pending;
 for(const field of ['weeklyReview','reviewPending','reviewVersion','reviewConflict'])
  if(Object.prototype.hasOwnProperty.call(delta,field))state[field]=delta[field];
 return state;
}
export function createCoreIdlePolicy({quietMs=10000, maxDelayMs=120000}={}){
 let lastActivity=0,lastScheduled=0;
 return {
  noteActivity(now){lastActivity=now;},
  beginWait(now){if(!lastScheduled)lastScheduled=now;},
  maySync(now,{visible=true,online=true,editing=false}={}){
   if(!visible||!online||editing)return false;
   return now-lastActivity>=quietMs || lastScheduled>0&&now-lastScheduled>=maxDelayMs;
  },
  nextDelay(now){const quiet=Math.max(0,quietMs-(now-lastActivity));const max=lastScheduled?Math.max(0,maxDelayMs-(now-lastScheduled)):maxDelayMs;return Math.max(250,Math.min(quiet||250,max||250));},
  reset(){lastScheduled=0;},
  state(){return {lastActivity,lastScheduled};}
 };
}
