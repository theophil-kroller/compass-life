import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotFromModel213,createSnapshotEngine213} from '../client/src/intelligence-snapshot-v059213.js';
import {todayEarlyWarningMarkup214} from '../client/src/today-early-warning-v059214.js';
import {todayBP70} from '../client/src/bp-today-v059270.js';
import {bloodPressureView209} from '../client/src/healthspan-cardio-v059209.js';
import {mergeJournalData} from '../client/src/personal-journal-v5692.js';
import {planningPayload67,applyPlanning67,setPlanning67} from '../client/src/planning-sync-v059267.js';
import {workdayModel237,workdayMarkup237} from '../client/src/workday-v059237.js';
const today='2026-12-12',day='2026-12-11';
const bp={day:today,kind:'bp',unit:'mmHg',systolic:110,diastolic:57,context:'home',measurementTime:'15:26'};
const model={today,clinical:[bp],metrics:Object.entries({batteryWake:68,battery:40,hrv:41,sleep:6.5,rhr:60,steps:8000,nightStress:18}).map(([id,value])=>({id,allRows:Array.from({length:60},(_,i)=>({day:new Date(Date.parse(today)-86400000*i).toISOString().slice(0,10),value}))}))};
test('import refresh preempts pending callback, publishes graphics before slow cache write, survives lock',async()=>{
 const state={},queue=[];let write,done,draws=0;
 const saving=new Promise(resolve=>write=resolve);
 const engine=createSnapshotEngine213({context:()=>({state,today}),load:async()=>null,save:()=>{write();return new Promise(resolve=>done=resolve)},defer:f=>queue.push(f),signature:async()=>'a'.repeat(64),compute:()=>{draws++;return snapshotFromModel213(model)}});
 engine.start();await queue.shift()();engine.request();
 const refresh=engine.refreshNow();await saving;
 assert.equal(engine.read().snapshot.battery.value,68);
 assert.equal(engine.read().stale,true);
 done();await refresh;
 for(const fn of queue)await fn();
 assert.equal(draws,1);assert.equal(engine.read().stale,false);
 engine.stop();assert.equal(engine.read().snapshot,null);
});
test('mobile and desktop graphics, compact labels and conditional warning',()=>{
 const snapshot=snapshotFromModel213(model);
 for(const compact of [false,true]){
  const h=todayEarlyWarningMarkup214({snapshot,stale:false},today,{compact});
  for(const label of ['ew217-battery','Tagesmedian','Health Score','ew74debt','Metabolic Capacity','68/100'])assert.ok(h.includes(label),label);
 }
 assert.equal(todayBP70({healthspan191:{measurements:[bp]}},today).match(/bp74track/g).length,2);
 assert.match(bloodPressureView209(model),/legend74/);
 assert.doesNotMatch(bloodPressureView209(model),/Rettung 144/);
 assert.match(bloodPressureView209({...model,clinical:[{...bp,systolic:190}]}),/144/);
});
test('yesterday survives journal merge and compact rendering without task metadata',()=>{
 const desktop={tasks:{t:{title:'Literaturarbeit'}}},phone={tasks:{},uiPreferences:{}};
 const start=Date.parse(day+'T11:00:00Z');
 setPlanning67(desktop,[{id:'one',taskId:'t',day,start,end:start+3600000,minutes:60}],today+'T10:00:00Z');
 applyPlanning67(phone,mergeJournalData({},{planning67:planningPayload67(desktop)}).planning67);
 const now=new Date(today+'T14:00:00Z');
 const m=workdayModel237(phone,{status:'missing'},day,[],now,null,{skipCarry:true});
 assert.equal(m.plannedMinutes,60);
 const text=workdayMarkup237(phone,m,{h:String,time:String,duration:String,compact:true,now,today});
 assert.match(text,/Literaturarbeit/);
});
