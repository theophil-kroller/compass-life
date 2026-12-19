/** Build 0.5.92.122: short, session-grounded training feedback. */
const nfmt=n=>Number.isFinite(n)?Number(n.toFixed(1)).toLocaleString('de-AT'):'';
const repsLine=o=>Array.isArray(o?.repSets)&&o.repSets.length?o.repSets.join('/'):Number.isFinite(o?.reps)?String(o.reps):'';
const totalReps=o=>Array.isArray(o?.repSets)&&o.repSets.length?o.repSets.reduce((a,b)=>a+(Number(b)||0),0):Number.isFinite(o?.reps)?o.reps:null;
const setString=o=>Array.isArray(o?.rirSets)?o.rirSets.filter(Number.isFinite).join('/'):'';
function recentSeries(evidence){
 const all=Array.isArray(evidence?.series)?evidence.series:Array.isArray(evidence?.observations)?evidence.observations:[];
 return all.filter(x=>Number.isFinite(x?.load)&&x.load>0&&repsLine(x)).slice().sort((a,b)=>String(a.day||'').localeCompare(String(b.day||''))).slice(-4);
}
function progressionLine(exercise,includeRir=true){
 const rows=recentSeries(exercise?.plateauEvidence); if(!rows.length)return '';
 const latest=rows.at(-1),prior=rows.at(-2),prevLoad=prior?.load,load=latest.load;
 let trajectory='';
 if(prior&&Math.abs(prevLoad-load)>Math.max(.25,load*.05)){
  const sameLoad=rows.filter(x=>Math.abs(x.load-load)<=Math.max(.25,load*.05));
  const before=sameLoad.at(-2);
  trajectory=`Last ${nfmt(prevLoad)} → ${nfmt(load)} kg`;
  if(before)trajectory+=`; bei ${nfmt(load)} kg ${repsLine(before)} → ${repsLine(latest)} Wdh.`;
  else trajectory+=`; zuletzt ${repsLine(latest)} Wdh.`;
 }else if(prior){
  const delta=totalReps(latest)-totalReps(prior),suffix=delta===0?'gleich geblieben':delta>0?`um ${delta} erhöht`:`um ${Math.abs(delta)} gesunken`;
  const earlierLoadChange=rows.slice(0,-2).reverse().find(x=>Math.abs(x.load-load)>Math.max(.25,load*.05));
  trajectory=earlierLoadChange?`Last ${nfmt(earlierLoadChange.load)} → ${nfmt(load)} kg; bei ${nfmt(load)} kg ${repsLine(prior)} → ${repsLine(latest)} Wdh. (${suffix})`:`${nfmt(load)} kg · ${repsLine(prior)} → ${repsLine(latest)} Wdh. (${suffix})`;
 }else return '';
 const rir=includeRir?setString(latest):'';
 if(rir)trajectory+=` · RIR ${rir}`;
 return trajectory;
}
function planStrategy(exercise){
 const action=exercise?.progressionAction,targets=Array.isArray(exercise?.targetReps)?exercise.targetReps.filter(Number.isFinite):[];
 const load=Number.isFinite(exercise?.lastKg)?`${nfmt(exercise.lastKg)} kg`:'';
 const planned=targets.length?targets.join('/'):'';
 if(action==='increase-reps')return `Strategie: ${load?`Last bei ${load} halten und `:''}Wiederholungen steigern${planned?` · Ziel ${planned}`:''}.`;
 if(action==='increase-load'&&Number.isFinite(exercise?.suggestedKg))return `Strategie: Gewicht auf ${nfmt(exercise.suggestedKg)} kg erhöhen und im Zielbereich neu aufbauen.`;
 if(action==='hold-at-cap'&&Number.isFinite(exercise?.suggestedKg))return `Strategie: Wiederholungsziel erreicht · nächster Gewichtsschritt ${nfmt(exercise.suggestedKg)} kg.`;
 if(['hold-fatigue','hold-recovery'].includes(action))return `Strategie: Last halten und heute Erholung priorisieren${planned?` · Ziel ${planned} Wdh.`:''}.`;
 if(action==='hold'&&load)return `Strategie: ${load} beibehalten; erst nach stabilen Wiederholungen steigern.`;
 return '';
}
export function coachExerciseComment122(exercise){
 const notes=[];
 const changes=Array.isArray(exercise?.setCountChanges)?exercise.setCountChanges:[];
 const reduced=changes.find(x=>Number.isInteger(x.from)&&Number.isInteger(x.to)&&x.from>x.to);
 if(reduced){
  const latest=recentSeries(exercise?.plateauEvidence).at(-1),rirs=latest?.rirSets?.filter(Number.isFinite)||[];
  if(rirs.length&&rirs.some(x=>x<=1))notes.push(`Heute ${reduced.to} statt ${reduced.from} Sätze · zuletzt RIR ${rirs.join('/')} dokumentiert.`);
  else if(/entlastungswoche/i.test(String(reduced.reason||'')))notes.push(`Heute ${reduced.to} statt ${reduced.from} Sätze · geplante Entlastungswoche.`);
  else notes.push(`Heute ${reduced.to} statt ${reduced.from} Sätze.`);
 }
 const trajectory=progressionLine(exercise,!reduced);if(trajectory)notes.push(trajectory);
 const strategy=planStrategy(exercise);if(strategy)notes.push(strategy);
 return notes.join(' ');
}
export function coachSetFeedback122(regulation,firstSet,plannedSets,completedSets){
 if(!regulation)return '';
 const left=Math.max(0,(Number(plannedSets)||0)-(Number(completedSets)||0));
 if(regulation.below||regulation.hard){
  const rir=Number.isFinite(firstSet?.rir)?` · Satz 1: ${firstSet.rir} RIR bei ${firstSet.reps} Wdh.`:'';
  return `${regulation.text}${rir} Compass kürzt heute ${Math.min(1,left)} offenen Satz und setzt das RIR-Ziel auf ${regulation.rir}.`;
 }
 return `${regulation.text} Die geplante Satzanzahl bleibt bestehen.`;
}
