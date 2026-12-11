import {mergeMeetings46} from './meeting-intelligence-v059246.js';
// Stage only agenda records and replacement-style task edits, not the full vault.
// Commands must replace point/task objects, never mutate shared objects in place.
export function stageAgenda58(state,command){
 const old=state.timeJournal?.meetings46||{}, meetings=Object.fromEntries(Object.entries(old).map(([k,r])=>[k,{...r,points:{...r.points}}]));
 const staged={...state,tasks:{...state.tasks},taskPending:{...state.taskPending},recentTags:state.recentTags,timeJournal:{...state.timeJournal,meetings46:meetings}};
 command(staged);
 const delta={kind:'gtd',tasks:{},taskPending:{},meetings58:{}};
 for(const [k,r] of Object.entries(meetings)){
  const prev=old[k],points=Object.fromEntries(Object.entries(r.points||{}).filter(([id,p])=>p!==prev?.points?.[id]));
  if(!prev||r.meta!==prev.meta||Object.keys(points).length)delta.meetings58[k]={meta:r.meta,points};
 }
 for(const [id,t] of Object.entries(staged.tasks))if(t!==state.tasks?.[id])delta.tasks[id]=t;
 for(const [id,v] of Object.entries(staged.taskPending))if(v!==state.taskPending?.[id])delta.taskPending[id]=v;
 // A changed task must remain pending even if it was pending before staging.
 for(const id of Object.keys(delta.tasks))delta.taskPending[id]=true;
 if(staged.recentTags!==state.recentTags)delta.recentTags=staged.recentTags;
 return delta;
}
export function applyAgenda58(state,changes){
 if(!Object.keys(changes||{}).length)return;
 const journal=state.timeJournal??={entries:[],overrides:{}},target=journal.meetings46??={};
 for(const [k,r] of Object.entries(changes)){
  const merged=mergeMeetings46({[k]:target[k]},{[k]:r});
  if(merged[k])target[k]=merged[k];
 }
}
// Details are keyed by stable form identity where available, not row order.
function detailKey(d){const form=d.querySelector('form[id]'),parent=d.closest('form[id]');return d.id||form?.id||((parent?.id||'')+'|'+(d.querySelector(':scope > summary')?.textContent||'').replace(/\s*·\s*\d+\s*$/,'').trim());}
export function agendaDetails58(root){return new Map([...root.querySelectorAll('details')].map(d=>[detailKey(d),d.open]));}
export function restoreAgendaDetails58(root,view){for(const d of root.querySelectorAll('details')){const k=detailKey(d);if(view.has(k))d.open=view.get(k);}}
