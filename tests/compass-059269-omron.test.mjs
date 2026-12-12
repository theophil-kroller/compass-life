import test from 'node:test';
import assert from 'node:assert/strict';
import {detectSmartImport} from '../client/src/smart-import-hub-v49.js';
import {importBP209} from '../client/src/healthspan-cardio-v059209.js';
const header='Date,Time,Systolic (mmHg),Diastolic (mmHg),Pulse (bpm),TruRead,Device,Possible AFib,Notes\n';
const line='02 Jan 2025,12:04 am,122,78,71,TruRead,Test, ,"A, B"\n';
const load=(state,body)=>importBP209(state,header+body,'2025-01-03','unknown');
test('OMRON header, overlap, flags, midnight and noon',()=>{
 const s={};
 assert.equal(detectSmartImport({name:'x.csv',head:header}).kind,'omron');
 assert.equal(load(s,line+line.replace('TruRead','Average')).added,1);
 assert.deepEqual(load(s,line+line.replace('am','pm').replace(', ,',',Yes,')),{added:1,skipped:1});
 assert.deepEqual(s.healthspan191.measurements.map(x=>[x.measurementTime,x.afibIndicator,x.note]),[['00:04','unknown','A, B'],['12:04','yes','A, B']]);
});
test('Reject invalid input atomically and reject summary-only reports',()=>{
 const s={};
 assert.throws(()=>load(s,line+line.replace('122','x')));
 assert.throws(()=>load(s,line.replace('TruRead','Average')));
 assert.deepEqual(s,{});
});
