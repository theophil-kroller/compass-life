import test from 'node:test';
import assert from 'node:assert/strict';
import {peers71,trends71,brief71} from '../client/src/cardio-trends-v059271.js';
import {bloodPressureView209,bpModel209} from '../client/src/healthspan-cardio-v059209.js';
import {todayEarlyWarningMarkup214} from '../client/src/today-early-warning-v059214.js';
import {computeSnapshot213} from '../client/src/intelligence-snapshot-v059213.js';
const today='2026-12-12',date=i=>new Date(Date.parse(today)-86400000*i).toISOString().slice(0,10);
const rows=(n,fn)=>Array.from({length:n},(_,i)=>({day:date(i),...fn(i)}));
const bp=n=>rows(n,i=>({source:'OMRON',context:'home',measurementTime:'15:10',unit:'mmHg',kind:'bp',systolic:i<7?125-i:110,diastolic:65,pulse:67}));
const m={today,profile:{sex:'male',birthDate:'1983-05-01'},metrics:['hrv','nightHR'].map(id=>({id,allRows:rows(40,i=>({value:id==='hrv'?(i<7?39:55):(i<7?72:60)}))}))};
test('day one, chart limits and afternoon cell including open context',()=>{
 const clinical=bp(1);clinical[0].diastolic=55;
 let html=bloodPressureView209({...m,clinical});
 for(const t of ['127,1','61–77','Nachmittag','bp71has','niedrig','135','85','90','60','1/7 Heimmesstage'])assert.ok(html.includes(t),t);
 assert.equal(bpModel209({...m,clinical}).category,null);
 clinical[0].context='unknown';
 html=bloodPressureView209({...m,clinical});
 assert.ok(html.includes('Zu Hause'));
 assert.doesNotMatch(html,/bp70-home|Messort für OMRON prüfen/);
 assert.equal(trends71(m,clinical).byId.sys.count,0);
});
test('age and sex boundaries, no invented profile',()=>{
 assert.equal(peers71({},43),null);
 assert.equal(peers71(m,80),null);
 assert.equal(peers71({profile:{sex:'female'}},43).bp[0],117.9);
 assert.equal(peers71(m,50).bp[0],129.81);
});
test('first week, no invented long baseline, same-day repeats average once',()=>{
 const a=bp(7),q=trends71(m,[...a,a[0]]);
 assert.equal(q.byId.sys.count,7);assert.equal(q.byId.sys.mid,122);
 assert.match(q.firstWeek,/\+4/);assert.equal(q.byId.sys.flag,false);
 assert.equal(trends71(m,bp(1)).joined,false);
});
test('longitudinal inputs, stale and missing days',()=>{
 const q=trends71(m,bp(40));assert.equal(q.joined,true);assert.equal(q.signals.length,3);
 assert.equal(trends71({...m,metrics:[]},bp(40)).joined,false);
 assert.equal(trends71(m,bp(40).slice(3)).byId.sys.flag,false);
 const snapshot={day:today,warning:{status:'stable'},cardio71:brief71(q)};
 for(const compact of [false,true]){
  assert.match(todayEarlyWarningMarkup214({snapshot,stale:false},today,{compact}),/Gemeinsame Abweichung/);
  assert.doesNotMatch(todayEarlyWarningMarkup214({snapshot,stale:true},today,{compact}),/Gemeinsame Abweichung/);
 }
});
test('real snapshot path includes first week for Today',()=>{
 const snap=computeSnapshot213({today,state:{healthspan191:{version:1,measurements:bp(7),profile:m.profile}}});
 assert.equal(snap.cardio71.days,7);assert.match(snap.cardio71.summary,/\+4/);
});
