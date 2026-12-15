import test from 'node:test';
import assert from 'node:assert/strict';
import {createCaptureQueue112,foodFrequency112} from '../client/src/ui-interaction-v059230.js';
import {applyGtdDelta} from '../client/src/core-first-v5775940257.js';
import {notice51} from '../client/src/context-companion-v059251.js';
test('food writes preserve order and recover after errors',async()=>{
 const q=createCaptureQueue112(),seen=[];
 const a=q.run(async()=>{seen.push(1);throw Error('test');});
 const b=q.run(async()=>{seen.push(2);return 3;});
 await assert.rejects(a);assert.equal(await b,3);await q.idle();assert.deepEqual(seen,[1,2]);assert.equal(q.pending,0);
});
test('frequency excludes deleted and distinguishes products',()=>{
 const m=foodFrequency112([{foodId:'mango'},{foodId:'mango'},{foodId:'mango-tk'},{foodId:'mango',deleted:true}]);
 assert.equal(m.get('mango').count,2);assert.equal(m.get('mango-tk').count,1);
});
test('strength journal replay is idempotent and preserves newer sessions',()=>{
 const state={},d={kind:'gtd',strength112:{session:{id:'s',updatedAt:'2026-12-15T12:00:00Z'},cycle:{id:'c'}}};
 applyGtdDelta(state,d);applyGtdDelta(state,d);assert.equal(state.strengthGuidedSessions.length,1);
 applyGtdDelta(state,{kind:'gtd',strength112:{session:{id:'s',updatedAt:'2026-12-15T11:00:00Z'}}});
 assert.equal(state.strengthGuidedSessions[0].updatedAt,'2026-12-15T12:00:00Z');assert.deepEqual(state.strengthCycle,{id:'c'});
});
test('planning notice contains count without private task titles',()=>{
 const html=notice51({radar:[{title:'Privater Termin',status:'overdue'}]},{duration:String});
 assert.match(html,/1 Planungshinweis/);assert.doesNotMatch(html,/Privater Termin/);assert.match(html,/deadline51-open/);
});
