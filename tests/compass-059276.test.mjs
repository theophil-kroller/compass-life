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
 assert.equal(q.observedDays,3);
 assert.equal(q.measurements,15);
 assert.equal(q.extras,3);
 assert.deepEqual(q.mean,[138,80]);
 assert.equal(q.above,true);
 assert.equal(q.category,'hypertension');
 assert.equal(homeProtocol276(readings.map(row=>row.measurementTime==='07:02'?{...row,movement:'yes'}:row),today).mean,null);
});
test('three full days produce an explicit non-elevated classification and BP appears in today context',()=>{
 const rows=[10,11,12].flatMap(day=>['07:00','07:02','19:00','19:02'].map(time=>({day:'2026-12-'+day,measurementTime:time,systolic:116,diastolic:68,context:'home'})));
 const protocol=homeProtocol276(rows,today);
 assert.equal(protocol.category,'nonElevated');
 assert.match(protocol.categoryLabel,/Nicht erhöhter/);
 const markup=todayEarlyWarningMarkup214({snapshot:{day:today,warning:{status:'stable'},home276:protocol},stale:false},today);
 assert.match(markup,/Blutdruck zu Hause/);
 assert.match(markup,/Nicht erhöhter Heimblutdruckbereich/);
});
test('recovery coaching shows evidence only on current snapshots',()=>{
 const coach276=recoveryCoach276({byId:{hrv:{id:'hrv',flag:true,mid:45,ref:50,unit:'ms'},nightHR:{flag:false},nightStress:{flag:false},sleep:{flag:false}}});
 const snapshot={day:today,warning:{status:'watch'},home276:homeProtocol276(readings,today),cardio71:{days:3},coach276};
 assert.match(todayEarlyWarningMarkup214({snapshot,stale:false},today),/45 statt 50 ms/);
 assert.doesNotMatch(todayEarlyWarningMarkup214({snapshot,stale:true},today),/45 statt 50 ms/);
});
