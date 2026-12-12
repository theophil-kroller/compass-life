import test from 'node:test';
import assert from 'node:assert/strict';
import {bpSessions70} from '../client/src/bp-dashboard-v059270.js';
import {bpModel209,bloodPressureView209} from '../client/src/healthspan-cardio-v059209.js';
const today='2026-12-12';
const row=(day,time,systolic,diastolic=75)=>({kind:'bp',unit:'mmHg',day,measurementTime:time,context:'home',source:'OMRON',systolic,diastolic,pulse:64});
test('morning and evening are separate; two readings in one session become a session mean',()=>{
 const rows=[row(today,'07:00',126),row(today,'07:02',122),row(today,'15:03',130),row(today,'18:00',118),row(today,'18:02',120)];
 const sessions=bpSessions70(rows);assert.deepEqual(sessions.map(x=>[x.slot,x.count,x.systolic]),[['am',2,124],['day',1,130],['pm',2,119]]);
});
test('afternoon readings remain separate from evening and all original values are preserved',()=>{
 const clinical=[row(today,'15:01',132),row(today,'15:02',128),row(today,'18:00',120),row(today,'18:02',118)];
 const model=bpModel209({today,clinical,span:'28'});assert.equal(model.all.length,4);assert.equal(model.category,null);
 const html=bloodPressureView209({today,clinical,profile:{},span:'28'});
 for(const text of ['Heimwerte · Morgen und Abend getrennt','Morgen · letzte 7 Tage','Abend · letzte 7 Tage','Nachmittag / zusätzliche Messung','Messprotokoll · letzte 14 Tage','SYS 119–119','DIA 75–75','Einzelmessungen: 15:01 132/75 · 15:02 128/75'])assert.ok(html.includes(text),text);
 assert.match(html,/Morgen-?, Tages- und Abendmessungen getrennt/);
});
test('duplicate times are not connected across same-day sessions and time-binned points carry actual timestamps',()=>{
 const rows=[row('2026-12-10','07:00',124),row('2026-12-10','07:15',128),row('2026-12-11','07:00',126)];
 const sessions=bpSessions70(rows);assert.equal(sessions.length,3);assert.equal(sessions[0].count,1);assert.equal(sessions[0].time,'07:00');
});
