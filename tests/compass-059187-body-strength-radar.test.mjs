import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyStrengthSignals187,pairedTapeRatios187} from '../client/src/life-body-strength-v059187.js';
import {buildLifeBalanceRadar,lifeBalanceRadarView} from '../client/src/life-balance-radar-v563.js';
const mk=(date,weight,reps=10)=>({id:date,source:'compass-guided-v5920',startedAt:date+'T18:00:00Z',exercises:[{exerciseId:'lateral_raise',confirmedSets:[{setNumber:1,confirmed:true,reps,weightKg:weight,completedAt:date+'T18:08:00Z'}]}]});
const tape=(day,shoulder,waist)=>[
 {id:'s'+day,day,at:day+'T09:00:00Z',regionId:'shoulder',valueCm:shoulder,source:'fitdays-plus',qualityStatus:'confirmed',method:'tape'},
 {id:'w'+day,day,at:day+'T09:00:00Z',regionId:'waist',valueCm:waist,source:'fitdays-plus',qualityStatus:'confirmed',method:'tape'}
];
const state={strengthGuidedSessions:[mk('2026-11-15',10),mk('2026-11-25',12),mk('2026-12-03',13)],nutritionJournal:{bodyMeasures88:[...tape('2026-11-15',112,91),...tape('2026-12-02',116,89)]}};
test('training, comparable load and paired taper add to body radar without fat goal',()=>{
 const evidence=bodyStrengthSignals187(state,{today:'2026-12-05',period:30});
 assert.equal(evidence.trainingDays,3);assert.equal(evidence.progress.items.length,1);
 assert.equal(evidence.progress.items[0].lastKg,13);assert.ok(evidence.taper.changePct>0);
 const axis=buildLifeBalanceRadar(state,{today:'2026-12-05',period:30}).axes.find(x=>x.key==='body');
 assert.equal(axis.label,'Körper & Kraft');assert.ok(axis.score!==null);assert.match(axis.detail,/Trainingstage/);
 assert.match(lifeBalanceRadarView(buildLifeBalanceRadar(state,{today:'2026-12-05',period:30})),/Körper &amp; Kraft/);
});
test('unmatched tape values are never combined into a fictional ratio',()=>{
 const s={nutritionJournal:{bodyMeasures88:[tape('2026-12-02',116,89)[0],{...tape('2026-12-02',116,89)[1],at:'2026-12-02T10:00:00Z'}]}};
 assert.equal(pairedTapeRatios187(s,'2026-12-05').length,0);
 assert.equal(bodyStrengthSignals187(s,{today:'2026-12-05',period:30}).score,null);
});
test('historical radar does not borrow workouts or tape measurements from the future',()=>{
 const axis=buildLifeBalanceRadar(state,{today:'2026-11-01',period:7,historicalOnly:true}).axes.find(x=>x.key==='body');
 assert.equal(axis.score,null);assert.equal(axis.evidence.trainingDays,0);
});
