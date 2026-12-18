/** User-facing explanation of existing Coach decisions. This module describes
 * the plan and never changes exercise selection, load, repetitions or sets.
 */
const safeNumber=(n,d=1)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('de-AT'):null;
const groupNames={back:'Rücken/Latissimus',shoulders:'Schultern',chest:'Brust',core:'Rumpf',quads:'Oberschenkel',posterior:'Beinrückseite'};

export function coachExerciseComment120(exercise,plan={}){
 const notes=[];
 for(const change of Array.isArray(exercise?.setCountChanges)?exercise.setCountChanges:[]){
  if(!Number.isInteger(change.from)||!Number.isInteger(change.to)||change.from<=change.to||!change.reason)continue;
  notes.push(`Heute ${change.to} statt ${change.from} Arbeitssätzen. ${change.reason}`);
 }
 const plateau=exercise?.plateauEvidence;
 if(plateau?.status==='progressing'&&Number.isFinite(plateau.deltaReps)){
  notes.push(`Bei gleicher dokumentierter Last stieg deine Wiederholungsleistung über ${plateau.count} vergleichbare Einheiten um ${safeNumber(plateau.deltaReps,0)} Wiederholung(en). Die aktuelle Progression wird fortgeführt.`);
 }else if(plateau?.status==='possible-plateau'){
  if(plateau.action==='progress-reps'){
   notes.push(`Mögliches Plateau: Die Wiederholungsleistung blieb bei vergleichbarer Last über ${plateau.count} Einheiten stabil, deine letzte erfasste Reserve lag bei ${plateau.lastRir} RIR. Compass hält das Gewicht und baut die Wiederholungen schrittweise aus.`);
  }else if(plateau.action==='longer-rest'){
   notes.push(`Die Leistung blieb stabil, während deine dokumentierten Pausen zuletzt im Median ${safeNumber(plateau.restMedianSeconds,0)} s betrugen. Compass prüft die Satzleistung zuerst mit vergleichbaren Pausen von etwa ${safeNumber(plateau.recommendedRestSeconds,0)} s.`);
  }else if(plateau.action==='consider-volume'){
   notes.push(`Die Leistung blieb über ${plateau.count} vergleichbare Einheiten stabil. Für ${groupNames[exercise.primary]||exercise.primary} sind ${safeNumber(plateau.weeklyKnownSets,0)} Satzbeteiligungen in 7 Tagen dokumentiert. Compass erwägt einen zusätzlichen Satz nur bei guter Erholung, erhöht das Volumen hier aber nicht automatisch.`);
  }else if(plateau.action==='standardize-rest'){
   notes.push('Die dokumentierten Satzpausen schwanken deutlich. Compass möchte erst vergleichbare Pausen herstellen, bevor es ein Plateau oder einen nötigen Belastungsschritt bewertet.');
  }else if(plateau.action==='measure-rest'){
   notes.push('Die Pausendauer ist noch nicht ausreichend dokumentiert. Compass hält Gewicht und Satzleistung zunächst vergleichbar, bevor es ein Plateau bewertet.');
  }else if(plateau.action==='variation'){
   notes.push('Die Wiederholungsleistung blieb über mehrere Wochen stabil. Compass markiert ein mögliches Plateau und empfiehlt, den Wiederholungsbereich oder Übungswinkel gezielt zu überprüfen.');
  }else{
   notes.push(`Noch keine sichere Plateau-Aussage: ${plateau.reason||'Die bisherigen Einheiten sind nicht ausreichend vergleichbar.'}`);
  }
 }else if(plateau?.status==='insufficient'){
  notes.push(`Noch keine belastbare Plateauanalyse. Dafür braucht Compass vier vollständige, vergleichbare Trainingseinheiten über mindestens 21 Tage. Bisher liegen ${plateau.count} passende Einheit(en) vor.`);
 }else if(plateau?.status==='incomparable'){
  notes.push(`Compass bewertet die letzten Einheiten noch nicht als vergleichbar. ${plateau.reason||'Last oder Bedingungen haben sich verändert.'}`);
 }

 const action=exercise?.progressionAction;
 const load=Number.isFinite(exercise?.lastKg)?`${safeNumber(exercise.lastKg)} kg`:null;
 const target=Array.isArray(exercise?.targetReps)&&exercise.targetReps.length?exercise.targetReps.join(' / '):null;
 if(action==='increase-reps'){
  const rir=Number.isFinite(exercise.lastRir)?` Die letzte RIR-Auswertung lag im Mittel bei ${safeNumber(exercise.lastRir)} RIR.`:'';
  notes.push(`Progressionsstrategie: ${load?`bei ${load} bleiben und`:'die Last beibehalten und'} die Wiederholungen schrittweise steigern${target?` (aktuelle Satz-Ziele ${target})`:''}.${rir} Einen Gewichtsschritt prüft Compass erst, wenn die vorgesehenen Sätze den oberen Zielbereich bei ausreichender Reserve erreichen.`);
 }else if(action==='increase-load'&&Number.isFinite(exercise.suggestedKg)){
  notes.push(`Progressionsstrategie: Die dokumentierten Sätze erfüllten die Kriterien für einen Gewichtsschritt. Compass schlägt ${safeNumber(exercise.suggestedKg)} kg vor. Die neue Last wird erst mit deiner Bestätigung verwendet.`);
 }else if(action==='hold-fatigue'||action==='hold-recovery'){
  const rir=Number.isFinite(exercise.lastRir)?` Zuletzt dokumentiert: ${safeNumber(exercise.lastRir)} RIR.`:'';
  notes.push(`Progressionsstrategie: Gewicht und Wiederholungen zunächst stabilisieren, weil die letzte Anstrengung hoch war.${rir} Compass schlägt keinen Lastsprung vor.`);
 }else if(action==='repeat-or-reduce'){
  notes.push(`Progressionsstrategie: Die letzte dokumentierte Einheit lag noch nicht stabil im Zielbereich. Compass wiederholt die Last${load?` von ${load}`:''} und prüft Wiederholungen und Technik erneut.`);
 }else if(action==='unknown'&&plateau?.status!=='insufficient'){
  notes.push('Noch fehlen vergleichbare Gewichts- und Wiederholungsdaten für diese Übung. Compass verwendet deshalb die geplante Vorgabe als Ausgangspunkt und baut die persönliche Progression auf deinen bestätigten Sätzen auf.');
 }else if(exercise?.progressionHint&&notes.length===0){
  notes.push(`Aktuelle Vorgabe: ${exercise.progressionHint}`);
 }
 if(!notes.length&&exercise?.progressionHint)notes.push(`Aktuelle Vorgabe: ${exercise.progressionHint}`);
 return notes.join(' ');
}

export function coachSetFeedback120(regulation,firstSet,plannedSets,completedSets){
 if(!regulation)return '';
 const left=Math.max(0,(Number(plannedSets)||0)-(Number(completedSets)||0));
 const firstReg=Number.isFinite(firstSet?.rir)?` Dein Satz lag bei ${firstSet.rir} RIR, das Ziel war ${regulation.rir} RIR.`:'';
 const comparison=Number.isFinite(firstSet?.reps)&&Number.isFinite(firstSet?.rir)&&Number.isFinite(regulation.reference)
  ?` Dein Vergleichswert liegt bei ${safeNumber(regulation.reference,0)} Wiederholungen plus RIR, heute waren es ${firstSet.reps+firstSet.rir} (Wiederholungen + RIR).`:'';
 if(regulation.below||regulation.hard){
  const cut=Math.min(1,left);
  return `${regulation.text}${firstReg}${comparison} Compass streicht ${cut===1?'einen':'keinen'} der noch offenen Arbeitssätze und erhöht das RIR-Ziel auf ${regulation.rir}.`;
 }
 return `${regulation.text}${firstReg}${comparison} Die geplante Satzanzahl bleibt bestehen.`;
}
