import test from 'node:test';
import assert from 'node:assert/strict';
import {homeProtocol276,recoveryCoach276} from '../client/src/local-health-coach-v059276.js';
import {todayEarlyWarningMarkup214} from '../client/src/today-early-warning-v059214.js';
const today='2026-12-12';
const readings=[10,11,12].flatMap(day=>['07:00','07:02','13:00','19:00','19:01'].map(time=>({
 day:'2026-12-'+day, measurementTime:time, systolic:time==='13:00'?180:138, diastolic:80, context:'home'
})));
test('afternoon extras leave the paired home mean unchanged',()=>{
 const q=homeProtocol276(readings,today);
 assert.equal(q.days,3);
 assert.equal(q.extras,3);
 assert.deepEqual(q.mean,[138,80]);
 assert.equal(q.above,true);
 assert.equal(homeProtocol276(readings.map(row=>row.measurementTime==='07:02'?{...row,movement:'yes'}:row),today).mean,null);
});
test('recovery coaching shows evidence only on current snapshots',()=>{
 const coach276=recoveryCoach276({byId:{hrv:{id:'hrv',flag:true,mid:45,ref:50,unit:'ms'},nightHR:{flag:false},nightStress:{flag:false},sleep:{flag:false}}});
 const snapshot={day:today,warning:{status:'watch'},home276:homeProtocol276(readings,today),cardio71:{days:3},coach276};
 assert.match(todayEarlyWarningMarkup214({snapshot,stale:false},today),/45 statt 50 ms/);
 assert.doesNotMatch(todayEarlyWarningMarkup214({snapshot,stale:true},today),/45 statt 50 ms/);
});
