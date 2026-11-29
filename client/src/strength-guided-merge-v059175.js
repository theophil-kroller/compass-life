/** 0.5.91.75 — Loss-resistant E2EE journal merge for guided workouts.
 * Only two records with the same durable session ID are combined. Existing
 * confirmed sets are never treated as deleted because another offline device
 * uploaded an earlier/incomplete session snapshot. No network or plaintext IO.
 */
const str=v=>typeof v==='string'?v:'';
const rev=s=>str(s?.updatedAt)||str(s?.finishedAt)||str(s?.startedAt);
const compare=(a,b)=>{
 const x=rev(a),y=rev(b);
 return x<y?-1:x>y?1:JSON.stringify(a)<JSON.stringify(b)?-1:JSON.stringify(a)>JSON.stringify(b)?1:0;
};
const choose=(a,b)=>compare(a,b)>=0?a:b;
const safe=a=>Array.isArray(a)?a:[];
const setKey=(set,index)=>Number.isInteger(set?.setNumber)&&set.setNumber>0?`n:${set.setNumber}`:`legacy:${index}`;
const exerciseKey=(ex,index)=>str(ex?.exerciseId)?`${ex.exerciseId}#${index}`:`index:${index}`;
function mergeSets(a,b){
 const records=new Map();
 const push=(s,i)=>{
  if(!s||typeof s!=='object')return;
  const k=setKey(s,i),old=records.get(k);
  if(!old){records.set(k,s);return;}
  // A saved, confirmed set is not cancelled by an unfinished placeholder.
  const confirmed=s.confirmed===true,was=old.confirmed===true;
  if(confirmed!==was){records.set(k,confirmed?s:old);return;}
  const chosen=choose(old,s),other=chosen===old?s:old;
  records.set(k,{...other,...chosen,
   // Never turn an actual recorded weight or rep count into an unknown value
   // just because another device carries a partial snapshot.
   weightKg:Number.isFinite(chosen.weightKg)?chosen.weightKg:Number.isFinite(other.weightKg)?other.weightKg:chosen.weightKg,
   reps:Number.isFinite(chosen.reps)?chosen.reps:Number.isFinite(other.reps)?other.reps:chosen.reps});
 };
 safe(a).forEach(push);safe(b).forEach(push);
 return [...records.values()].sort((x,y)=>(Number(x.setNumber)||0)-(Number(y.setNumber)||0));
}
function mergeExercises(a,b){
 const byKey=new Map();
 for(const [list,side] of [[safe(a),0],[safe(b),1]]){
  list.forEach((ex,i)=>{
   if(!ex||typeof ex!=='object')return;
   // One planned exercise can appear more than once; position is part of ID.
   const key=exerciseKey(ex,i),prior=byKey.get(key);
   if(!prior){byKey.set(key,{ex,index:i,side});return;}
   const current=choose(prior.ex,ex),other=current===prior.ex?ex:prior.ex;
   byKey.set(key,{ex:{...other,...current,confirmedSets:mergeSets(prior.ex.confirmedSets,ex.confirmedSets)},index:Math.min(i,prior.index),side:Math.min(side,prior.side)});
  });
 }
 return [...byKey.values()].sort((x,y)=>x.index-y.index||x.side-y.side).map(x=>x.ex);
}
export function mergeGuidedSession75(a,b){
 if(!a?.id||a.id!==b?.id)return choose(a||{},b||{});
 const current=choose(a,b),other=current===a?b:a;
 if(current.deleted===true&&rev(current)>rev(other))return current;
 return {...other,...current,
  exercises:mergeExercises(a.exercises,b.exercises),
  // Recorded completion cannot be reverted by an old in-progress copy.
  completed:Boolean(a.completed||b.completed),
  finishedAt:((a.finishedAt&&b.finishedAt)?(str(a.finishedAt)>=str(b.finishedAt)?a.finishedAt:b.finishedAt):(a.finishedAt||b.finishedAt||null))};
}
export function mergeGuidedSessions75(left=[],right=[]){
 const byId=new Map();
 for(const session of [...safe(left),...safe(right)]){
  if(!session?.id||typeof session!=='object')continue;
  const prev=byId.get(session.id);
  byId.set(session.id,prev?mergeGuidedSession75(prev,session):session);
 }
 return [...byId.values()].sort((a,b)=>str(a.startedAt).localeCompare(str(b.startedAt))||str(a.id).localeCompare(str(b.id)));
}
