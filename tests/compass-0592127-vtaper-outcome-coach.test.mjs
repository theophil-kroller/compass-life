import test from 'node:test';
import assert from 'node:assert/strict';
import {coachVtaperOutcome127,coachVtaperSetAdjustment127} from '../client/src/coach-vtaper-outcome-v0592127.js';

const at=day=>`${day}T08:00:00.000Z`;
const measure=(day,region,value)=>({id:`${day}-${region}`,at:at(day),day,source:'fitdays-plus',method:'smart-tape',protocol:'morning',regionId:region,valueCm:value,qualityStatus:'confirmed'});
const stateWith=(pairs)=>({nutritionJournal:{bodyMeasures88:pairs.flatMap(([day,shoulder,waist])=>[measure(day,'shoulder',shoulder),measure(day,'waist',waist)])}});

test('outcome model pairs only same-session measurements and reports a clear improvement',()=>{
 const model=coachVtaperOutcome127(stateWith([
  ['2026-10-01',118,96],['2026-10-15',118.5,95.5],['2026-11-01',119,94.5],['2026-11-20',120,93]
 ]),{today:'2026-11-22'});
 assert.equal(model.status,'improving');
 assert.equal(model.count,4);
 assert.match(model.trendLabel,/verbessert/);
 assert.ok(model.latestRatio>1.28);
});

test('separate shoulder and waist timestamps are never paired, and sparse data is not called a plateau',()=>{
 const state={nutritionJournal:{bodyMeasures88:[
  measure('2026-10-01','shoulder',118),{...measure('2026-10-02','waist',96),at:at('2026-10-02')},
  measure('2026-10-20','shoulder',119),measure('2026-10-20','waist',95)
 ]}};
 const model=coachVtaperOutcome127(state,{today:'2026-10-21'});
 assert.equal(model.count,1);
 assert.equal(model.status,'building');
});

test('one additional shoulder set requires an established outcome and repeated easy-RIR plateau',()=>{
 const exercises=[{id:'dumbbell-lateral-raise',primary:'shoulders',sets:2,plateauEvidence:{status:'possible-plateau',action:'consider-volume',days:48,observations:[{rir:2},{rir:3}]}}];
 const outcome={status:'stable'};
 const changed=coachVtaperSetAdjustment127(outcome,exercises,{weeklyShoulderSets:7});
 assert.equal(changed.exercises[0].sets,3);
 assert.equal(changed.change.to,3);
 assert.equal(coachVtaperSetAdjustment127(outcome,exercises,{weeklyShoulderSets:10}).change,null);
 assert.equal(coachVtaperSetAdjustment127(outcome,exercises,{weeklyShoulderSets:7,healthAttention:true}).change,null);
 assert.equal(coachVtaperSetAdjustment127({status:'building'},exercises,{weeklyShoulderSets:7}).change,null);
});
