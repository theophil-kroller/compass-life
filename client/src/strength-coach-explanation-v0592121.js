/** Build 0.5.92.121: concise, exercise-specific evidence and next step.
 * This describes the current Coach logic and never changes the planned sets or load.
 */
const safeNumber=(n,d=1)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('de-AT'):null;
const repLine=o=>Array.isArray(o?.repSets)&&o.repSets.length?o.repSets.join('/'):(Number.isFinite(o?.reps)?String(o.reps):'');
export function coachExerciseComment121(exercise,plan={}){
 const notes=[];
 for(const change of Array.isArray(exercise?.setCountChanges)?exercise.setCountChanges:[]){
  if(!Number.isInteger(change.from)||!Number.isInteger(change.to)||change.from<=change.to||!change.reason)continue;
  notes.push(`Heute ${change.to} statt ${change.from} Arbeitssätzen: ${change.reason}`);
 }
 const evidence=exercise?.plateauEvidence,observations=Array.isArray(evidence?.observations)?evidence.observations:[];
 const previous=observations.at(-2),latest=observations.at(-1);
 if(previous&&latest&&Number.isFinite(previous.load)&&Number.isFinite(latest.load)&&Math.abs(previous.load-latest.load)<=Math.max(.25,latest.load*.05)){
  const before=repLine(previous),after=repLine(latest),repDelta=Number.isFinite(previous.reps)&&Number.isFinite(latest.reps)?latest.reps-previous.reps:null;
  notes.push(`Verlauf bei ${safeNumber(latest.load)} kg: ${before} → ${after} Wdh. pro Satz${repDelta!==null&&repDelta!==0?` (${repDelta>0?'+':''}${repDelta} im Satzmedian)`:''}.`);
 }
 if(evidence?.status==='possible-plateau')notes.push(`Vergleich: ${evidence.count} Einheiten bei ${safeNumber(evidence.currentLoad)} kg über ${evidence.days} Tage. ${evidence.reason}`);
 else if(evidence?.status==='progressing')notes.push(`Vergleich: ${evidence.count} Einheiten bei ${safeNumber(evidence.currentLoad)} kg über ${evidence.days} Tage. ${evidence.reason}`);
 else if(evidence?.status==='insufficient'||evidence?.status==='incomparable')notes.push(`Vergleich: ${evidence.reason||'Noch kein passender Vergleich.'}`);
 const challenge=exercise?.challenge42;
 const action=exercise?.progressionAction;
 const next=challenge?.detail||exercise?.progressionHint||'';
 if(next&&action!=='unknown')notes.push(`Nächster Schritt: ${next}`);
 else if(next&&challenge)notes.push(`Nächster Schritt: ${next}`);
 else if(action==='unknown'&&next)notes.push(`Aktueller nächster Schritt: ${next}`);
 return notes.join(' ');
}
export function coachSetFeedback121(regulation,firstSet,plannedSets,completedSets){
 if(!regulation)return '';
 const left=Math.max(0,(Number(plannedSets)||0)-(Number(completedSets)||0));
 const firstReg=Number.isFinite(firstSet?.rir)?` Dein Satz lag bei ${firstSet.rir} RIR, das Ziel war ${regulation.rir} RIR.`:'';
 const comparison=Number.isFinite(firstSet?.reps)&&Number.isFinite(firstSet?.rir)&&Number.isFinite(regulation.reference)
  ?` Vergleichswert: ${safeNumber(regulation.reference,0)} Wiederholungen + RIR. Heute: ${firstSet.reps}+${firstSet.rir} = ${firstSet.reps+firstSet.rir}.`:'';
 if(regulation.below||regulation.hard){
  const cut=Math.min(1,left);
  return `${regulation.text}${firstReg}${comparison} Compass ${cut===1?'streicht einen':'streicht keinen'} der noch offenen Arbeitssätze und setzt das RIR-Ziel auf ${regulation.rir}.`;
 }
 return `${regulation.text}${firstReg}${comparison} Die geplante Satzanzahl bleibt bestehen.`;
}
