import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isGarminStrengthActivityCsv,parseGarminStrengthActivityCsv,matchGarminStrengthActivityCsv} from '../client/src/garmin-strength-activity-csv-v059135.js';
import {parseGarminActivitiesCsv} from '../client/src/garmin-activities-csv.js';
import {strengthPeriod} from '../client/src/strength-insights-v57728.js';

const sample='"Set","Exercise Name","Time","Rest","Reps","Weight","Volume"\n"1","Lateral Raise","0:55.5","2:15.0","16","7","112"\n"2","Lateral Raise","3:48.4","0:34.8","15","7","105"\n"3","Choose an Exercise","0:06.8","0:38.3","12","--","--"\n"4","Row","1:02.9","4:25.9","12","14","168"\n"5","Push-up","0:57.5","2:45.9","12","Bodyweight","Bodyweight"\n';
test('Garmin detail CSV reads each set, repeats, numeric load, volume, timing and activity id',()=>{
 assert.equal(isGarminStrengthActivityCsv(sample),true);
 const parsed=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 assert.equal(parsed.activityId,'25502525625');assert.equal(parsed.activeSets,5);assert.equal(parsed.reportedReps,67);
 assert.equal(parsed.sets[0].exercise,'Lateral Raise');assert.equal(parsed.sets[0].reps,16);assert.equal(parsed.sets[0].weightKg,7);assert.equal(parsed.sets[0].volume,112);assert.equal(parsed.sets[0].timeSeconds,55.5);
 assert.equal(parsed.sets[2].identified,false);assert.equal(parsed.sets[2].weightKg,null);assert.equal(parsed.sets[4].weightLabel,'Bodyweight');
});
test('detailed CSV attaches only to the matching Garmin activity id',()=>{
 const detail=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 const start='2026-12-27T09:00:00';
 const [activity]=parseGarminActivitiesCsv(`"Activity Type","Date","Title","Time","Distance","Activity ID"\n"Strength Training","2026-12-27 09:00:00","Strength","00:30:00","0","25502525625"`);
 const matched=matchGarminStrengthActivityCsv(detail,[activity]);assert.equal(matched.day,'2026-12-27');assert.equal(matched.start,start);assert.equal(matched.sets.length,5);
 assert.equal(matchGarminStrengthActivityCsv(detail,[{...activity,activityId:'other'}]),null);
 assert.equal(matchGarminStrengthActivityCsv(detail,[]),null);
});
test('same-day summary and FIT activity IDs are preserved for correct date placement in strength view',()=>{
 const detail=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 const summary={id:'a',activityId:detail.activityId,day:'2026-12-27',start:'2026-12-27T09:00:00',sport:19,source:'garmin-activities-csv'};
 const imported=matchGarminStrengthActivityCsv(detail,[summary]);
 const view=strengthPeriod({healthImports:{garminStrength:[imported]}},{range:'28',today:'2026-12-28'});
 assert.equal(view.trainingDays,1);assert.equal(view.activeSets,5);assert.equal(view.latest,'2026-12-27');
});
test('production bridge wires the activity detail CSV into Smart Import preview and persistence',()=>{
 const bridge=readFileSync(new URL('../client/strength728-bridge.js',import.meta.url),'utf8');
 assert.match(bridge,/parseGarminStrengthActivityCsv/);assert.match(bridge,/strength CSV session mapping/);assert.match(bridge,/target\.garminStrength=mergeStrengthImports/);
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/inspectHealthFiles\(\[\.\.\.healthUpload\.files\],\{existingSessions:state\?\.healthImports\?\.garminSessions/);
});
