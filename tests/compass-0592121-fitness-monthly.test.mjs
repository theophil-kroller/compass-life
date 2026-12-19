import test from 'node:test';
import assert from 'node:assert/strict';
import {strengthMonthlyProgress121,strengthMonthlyProgressView121} from '../client/src/strength-insights-v57728.js';

test('monthly training view keeps Garmin time separate from documented set tonnage',()=>{
 const state={
  healthImports:{garminSessions:[{id:'csv-1',source:'garmin-activities-csv',sport:19,title:'Strength Training',activityType:'Strength Training',start:'2026-12-03T08:00:00',day:'2026-12-03',durationMinutes:45,totalSets:6,totalReps:null}]},
  strengthGuidedSessions:[{id:'coach-1',source:'compass-guided-v5920',startedAt:'2026-12-03T08:00:00Z',finishedAt:'2026-12-03T08:40:00Z',completed:true,exercises:[{exerciseId:'dumbbell-row',confirmedSets:[{confirmed:true,setNumber:1,reps:10,weightKg:14,completedAt:'2026-12-03T08:05:00Z'},{confirmed:true,setNumber:2,reps:9,weightKg:14,completedAt:'2026-12-03T08:08:00Z'}]}]}]
 };
 const rows=strengthMonthlyProgress121(state,{today:'2026-12-19'});
 const december=rows.at(-1);
 assert.equal(december.key,'2026-12');
 assert.equal(december.minutes,45);
 assert.equal(december.activities,1);
 assert.equal(december.volumeKg,266);
 assert.equal(december.volumeSets,2);
 const html=strengthMonthlyProgressView121(state,{today:'2026-12-19'});
 assert.match(html,/Trainingszeit/);
 assert.match(html,/Dokumentiertes Lastvolumen/);
 assert.match(html,/Garmin/);
 assert.match(html,/Gewicht × Wiederholungen/);
});

test('monthly chart leaves months without data blank instead of claiming no training',()=>{
 const rows=strengthMonthlyProgress121({}, {today:'2026-12-19'});
 assert.equal(rows.length,12);
 assert.ok(rows.every(x=>x.minutes===null&&x.volumeKg===null));
 assert.equal(strengthMonthlyProgressView121({}, {today:'2026-12-19'}),'');
});
