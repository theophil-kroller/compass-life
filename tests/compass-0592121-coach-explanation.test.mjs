import test from 'node:test';
import assert from 'node:assert/strict';
import {coachExerciseComment121,coachSetFeedback121} from '../client/src/strength-coach-explanation-v0592121.js';
import {coachPlateau47} from '../client/src/strength-plateau-v57759407.js';

const session=(day,reps,rir=2)=>({id:day,source:'compass-guided-v5920',startedAt:`${day}T08:00:00Z`,finishedAt:`${day}T08:15:00Z`,completed:true,exercises:[{exerciseId:'dumbbell-row',confirmedSets:reps.map((n,i)=>({confirmed:true,setNumber:i+1,reps:n,rir,weightKg:14,completedAt:`${day}T08:${String(2+i).padStart(2,'0')}:00Z`}))}]});

test('four same-load sessions over a usable window produce an actual progression/next-step explanation',()=>{
 const state={strengthGuidedSessions:[session('2026-11-01',[8,8,7]),session('2026-11-10',[9,8,8]),session('2026-11-20',[9,9,8]),session('2026-12-01',[10,9,9],3)]};
 const evidence=coachPlateau47(state,'dumbbell-row',{today:'2026-12-02'});
 assert.equal(evidence.status,'progressing');
 const text=coachExerciseComment121({title:'One-Arm Dumbbell Row',setCountChanges:[{from:3,to:2,reason:'Die Wochenplanung hält den Umfang wegen hoher Belastung niedrig.'}],plateauEvidence:evidence,progressionAction:'increase-reps',progressionHint:'Bei 14 kg bleiben und Wiederholungen steigern.'},{ });
 assert.match(text,/Heute 2 statt 3 Arbeitssätzen/);
 assert.match(text,/9\/9\/8 → 10\/9\/9/);
 assert.match(text,/stiegen|stieg/);
 assert.match(text,/Nächster Schritt: Bei 14 kg bleiben und Wiederholungen steigern/);
 assert.doesNotMatch(text,/noch keine belastbare Plateauanalyse/i);
});

test('four matching sessions in fewer than 21 days give a consistent count and remaining interval',()=>{
 const state={strengthGuidedSessions:[session('2026-11-25',[8,8]),session('2026-11-29',[8,8]),session('2026-12-03',[8,8]),session('2026-12-07',[8,8])]};
 const evidence=coachPlateau47(state,'dumbbell-row',{today:'2026-12-08'});
 assert.equal(evidence.status,'insufficient');
 assert.equal(evidence.count,4);
 assert.match(evidence.reason,/Vier passende Einheiten/);
 assert.match(evidence.reason,/12 Tage/);
 assert.match(evidence.reason,/noch 9 Tage/);
 assert.doesNotMatch(evidence.reason,/4 von 4 benötigten/);
});

test('training set feedback states the measured RIR and its calculation briefly',()=>{
 const text=coachSetFeedback121({text:'Satz war anstrengender als geplant.',below:true,hard:true,reference:12,rir:3},{reps:8,rir:0},3,1);
 assert.match(text,/Satz lag bei 0 RIR/);
 assert.match(text,/12 Wiederholungen \+ RIR/);
 assert.match(text,/8\+0 = 8/);
 assert.match(text,/streicht einen/);
});
