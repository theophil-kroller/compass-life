import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clockDelta56,applyClockDelta56} from '../client/src/instant-clock-v059256.js';
import {applyGtdDelta} from '../client/src/core-first-v5775940257.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const start={type:'start',id:'start',at:'2026-12-11T07:30:00Z',category:'work'};
const stop={type:'stop',id:'stop',at:'2026-12-11T15:00:00Z',category:'family'};
test('punch is a small delta independent of historical vault size; replay preserves categories and other data',()=>{
 const s={quickWorktime:{sessions:Array.from({length:3000},(_,i)=>({id:String(i)})),activeStart:''},health:{secret:'untouched'}};
 const a=clockDelta56(s.quickWorktime,start);assert.ok(JSON.stringify(a).length<200);assert.equal(s.quickWorktime.activeStart,'');
 applyGtdDelta(s,{kind:'gtd',clock56:a});const b=clockDelta56(s.quickWorktime,stop);assert.ok(JSON.stringify(b).length<350);
 applyGtdDelta(s,{kind:'gtd',clock56:b});applyClockDelta56(s,b);applyClockDelta56(s,a);
 assert.equal(s.quickWorktime.activeStart,'');assert.equal(s.quickWorktime.sessions.length,3001);assert.equal(s.quickWorktime.sessions.at(-1).category,'work');assert.equal(s.health.secret,'untouched');
});
test('duplicate and invalid punches are rejected before writing',()=>{
 assert.throws(()=>clockDelta56({},stop),/kein Intervall/);
 assert.throws(()=>clockDelta56({activeStart:start.at},start),/Bereits/);
 assert.throws(()=>clockDelta56({activeStart:stop.at},stop),/nach dem Beginn/);
});
test('durability precedes state, UI confirmation and sync; full saves share vault ordering',()=>{
 const body=main.slice(main.indexOf('async function punchClock56('),main.indexOf('async function storeStrengthGuidedSession('));
 assert.ok(body.indexOf('await vault.appendCoreGtdDelta')<body.indexOf('applyClockDelta56(state,delta)'));
 assert.ok(body.indexOf('await write;')<body.indexOf('scheduleJournalSync(0)'));
 assert.ok(body.indexOf('await write;')<body.indexOf('uiFeedback230(entry.type'));
 assert.doesNotMatch(body,/\b(mutate|persist|structuredClone)\(/);
 assert.match(main,/if\(pendingClock56\)return pendingClock56\.catch\(\(\)=>\{\}\)\.then\(\(\)=>persist\(\)\)/);
 assert.match(main,/saveQueue=vault\.save\(snapshot\)/);
 assert.match(main,/if\(action==='lock'\)\{if\(pendingClock56\)await pendingClock56/);
});
