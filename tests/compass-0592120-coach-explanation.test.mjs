import test from 'node:test';
import assert from 'node:assert/strict';
import {coachExerciseComment120,coachSetFeedback120} from '../client/src/strength-coach-explanation-v0592120.js';
import {coach34SetDecision} from '../client/src/strength-adaptive-v5775934.js';
import {guidedPlanFromSession} from '../client/src/strength-workout-resume-v57759405.js';

test('per-exercise coaching insight names the observed plateau and active rep strategy',()=>{
 const text=coachExerciseComment120({
  id:'dumbbell-row',primary:'back',lastKg:14,progressionAction:'increase-reps',
  targetReps:[10,10,9],lastRir:2,
  plateauEvidence:{status:'possible-plateau',action:'progress-reps',count:4,lastRir:3}
 },{});
 assert.match(text,/Mögliches Plateau/);
 assert.match(text,/4 Einheiten/);
 assert.match(text,/bei 14 kg bleiben/);
 assert.match(text,/10 \/ 10 \/ 9/);
 assert.match(text,/oberen Zielbereich/);
});

test('set-count explanation names the actual deload reason without prescribing a different plan',()=>{
 const text=coachExerciseComment120({
  sets:2,setCountChanges:[{from:3,to:2,reason:'Die im Trainingszyklus bewusst gewählte Entlastungswoche reduziert den Umfang.'}],
  progressionAction:'hold',progressionHint:'Last stabilisieren · 3 RIR anpeilen.',
  plateauEvidence:{status:'insufficient',count:2}
 },{hypertrophy277:{mode:'Maintenance'}});
 assert.match(text,/Heute 2 statt 3 Arbeitssätzen/);
 assert.match(text,/Entlastungswoche/);
 assert.match(text,/2 passende Einheit/);
});

test('after first set the user sees measured RIR and comparison values behind the one-set adjustment',()=>{
 const text=coachSetFeedback120({text:'Satz war anstrengender als geplant.',below:true,hard:true,reference:12,rir:3},
  {reps:8,rir:0},3,1);
 assert.match(text,/bei 0 RIR/);
 assert.match(text,/Vergleichswert liegt bei 12/);
 assert.match(text,/heute waren es 8/);
 assert.match(text,/streicht einen/);
 assert.match(text,/RIR-Ziel auf 3/);
});

test('easy first set keeps the planned set count and reports why',()=>{
 const text=coachSetFeedback120({text:'Erster Satz passt zum Plan.',below:false,hard:false,reference:12,rir:2},
  {reps:10,rir:3},3,1);
 assert.match(text,/12 Wiederholungen plus RIR/);
 assert.match(text,/heute waren es 13/);
 assert.match(text,/Die geplante Satzanzahl bleibt bestehen/);
});

test('adaptive weekly-volume cap returns the same set count and an auditable reason',()=>{
 const result=coach34SetDecision({state:{},goal:'vtaper',exerciseId:'dumbbell-row',primary:'back',baseSets:3,history:{counts7:{back:16}},health:{attention:false},today:'2026-12-19'});
 assert.equal(result.sets,2);
 assert.match(result.reasons.join(' '),/16 dokumentierte Satzbeteiligungen/);
});

test('workout resume preserves the same coach insight and set-count explanation',()=>{
 const session={source:'compass-guided-v5920',startedAt:'2026-12-19T10:00:00Z',planTitle:'Training',goal:'vtaper',equipment:'home',
  planSnapshot:{exercises:[{id:'dumbbell-row',title:'Kurzhantelrudern',sets:2,reps:'8–12',coachInsight:'Heute 2 statt 3 Arbeitssätze, weil die Entlastungswoche aktiv ist.',setCountChanges:[{from:3,to:2,reason:'Entlastungswoche aktiv.'}]}]},
  exercises:[{exerciseId:'dumbbell-row',plannedSets:2,plannedReps:'8–12',confirmedSets:[]}]};
 const plan=guidedPlanFromSession(session);
 assert.match(plan.exercises[0].coachInsight,/Entlastungswoche/);
 assert.equal(plan.exercises[0].setCountChanges[0].from,3);
});
