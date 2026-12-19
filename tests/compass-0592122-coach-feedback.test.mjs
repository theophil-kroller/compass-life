import test from 'node:test';
import assert from 'node:assert/strict';
import {coachExerciseComment122,coachSetFeedback122} from '../client/src/strength-coach-explanation-v0592122.js';
import {coachPlateau47} from '../client/src/strength-plateau-v57759407.js';
const session=(day,load,reps,rir=2)=>({id:day,source:'compass-guided-v5920',startedAt:`${day}T08:00:00Z`,finishedAt:`${day}T08:15:00Z`,completed:true,exercises:[{exerciseId:'lateral-raise',confirmedSets:reps.map((n,i)=>({confirmed:true,setNumber:i+1,reps:n,rir,weightKg:load,completedAt:`${day}T08:${String(2+i).padStart(2,'0')}:00Z`}))}]});
test('Coach summarises a real load reduction and subsequent rep progression without diagnostic threshold boilerplate',()=>{
 const evidence=coachPlateau47({strengthGuidedSessions:[session('2026-12-01',8,[10,10]),session('2026-12-05',7,[12,12],1),session('2026-12-12',7,[12,13],1)]},'lateral-raise',{today:'2026-12-19'});
 const text=coachExerciseComment122({lastKg:7,progressionAction:'increase-reps',targetReps:[12,14],plateauEvidence:evidence,setCountChanges:[{from:3,to:2,reason:'High RIR effort'}]});
 assert.match(text,/8 → 7 kg/);assert.match(text,/bei 7 kg 12\/12 → 12\/13/);assert.match(text,/Heute 2 statt 3 Sätze/);assert.match(text,/Strategie: Last bei 7 kg halten und Wiederholungen steigern/);
 assert.doesNotMatch(text,/21 Tage|benötigt|Vergleich|belastbare Grundlage|Einheiten mit anderer Last/i);
});
test('Coach uses real rep history when load is stable and does not invent an action',()=>{
 const text=coachExerciseComment122({plateauEvidence:{series:[{day:'2026-12-10',load:14,repSets:[12,12,8]},{day:'2026-12-17',load:14,repSets:[12,12,8]}]}});
 assert.equal(text,'14 kg · 12/12/8 → 12/12/8 Wdh. (gleich geblieben)');
});
test('reduced set count reports logged effort concisely',()=>{
 const text=coachExerciseComment122({setCountChanges:[{from:3,to:2}],plateauEvidence:{series:[{day:'2026-12-18',load:7,repSets:[12,12],rirSets:[0,1]}]}});
 assert.equal(text,'Heute 2 statt 3 Sätze · zuletzt RIR 0/1 dokumentiert.');
});
test('set regulation feedback no longer prints unused comparison arithmetic',()=>{
 const text=coachSetFeedback122({text:'Satz war anstrengender als geplant.',below:true,hard:true,rir:3},{reps:8,rir:0},3,1);
 assert.match(text,/0 RIR bei 8 Wdh/);assert.match(text,/kürzt heute 1 offenen Satz/);assert.doesNotMatch(text,/Vergleichswert|12 Wiederholungen/);
});
