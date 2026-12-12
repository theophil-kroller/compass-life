import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnalysisScheduler278} from '../client/src/analysis-scheduler-v059278.js';
const turn=()=>new Promise(resolve=>setImmediate(resolve));
function harness(overrides={}){
 let now=1000,visible=true,busy=false,active=false;const timers=new Map();let id=0;
 const scheduler=createAnalysisScheduler278({now:()=>now,visible:()=>visible,interacting:()=>active,cloudBusy:()=>busy,quietMs:10,retryMs:5,
  setTimer:(fn,delay)=>{const key=++id;timers.set(key,{at:now+delay,fn});return key;},clearTimer:key=>timers.delete(key),...overrides});
 async function tick(ms=0){now+=ms;let guard=0;while(guard++<50){const due=[...timers].filter(([,v])=>v.at<=now).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);due[1].fn();await turn();}}
 return {scheduler,tick,setVisible:v=>visible=v,setBusy:v=>busy=v,setActive:v=>active=v};
}
test('scheduler deduplicates keyed work and keeps only one execution active',async()=>{
 const h=harness();await h.scheduler.start();let calls=0;
 h.scheduler.schedule('analysis',async()=>{calls++;},{delay:0});h.scheduler.schedule('analysis',async()=>{calls+=10;},{delay:0});await h.tick(0);assert.equal(calls,10);await turn();await h.tick(0);assert.equal(calls,10);assert.equal(h.scheduler.status().queued,0);
});
test('scheduler yields to user activity, hidden tabs and cloud work, then resumes',async()=>{
 let calls=0;const h=harness();h.setActive(true);await h.scheduler.start();h.scheduler.schedule('a',()=>{calls++;});await h.tick(0);assert.equal(calls,0);
 h.setActive(false);await h.tick(15);assert.equal(calls,1);
 h.setVisible(false);h.scheduler.schedule('b',()=>{calls++;});await h.tick(50);assert.equal(calls,1);
 h.setVisible(true);h.setBusy(true);h.scheduler.resume();await h.tick(20);assert.equal(calls,1);
 h.setBusy(false);h.scheduler.resume();await h.tick(0);assert.equal(calls,2);
});
test('scheduler restores encrypted-store metadata and persists completed job markers',async()=>{
 let persisted={version:1,completed:{previous:'2026-12-01T10:00:00.000Z'}};const writes=[];const h=harness({load:async()=>persisted,save:async v=>{writes.push(v);}});
 await h.scheduler.start();await turn();assert.equal(h.scheduler.status().completed.previous,persisted.completed.previous);
 h.scheduler.schedule('snapshot',()=>{});await h.tick(0);await turn();assert.ok(writes.some(v=>v.completed.snapshot));
 h.scheduler.stop();assert.equal(h.scheduler.status().active,false);
});
