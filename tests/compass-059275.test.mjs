import test from 'node:test';
import assert from 'node:assert/strict';
import {coach75,hrvModel222} from '../client/src/healthspan-hrv-v059222.js';
import {comparison75} from '../client/src/health-comparison-v059275.js';
const today='2026-12-12';
const rows=Array.from({length:57},(_,i)=>({day:new Date(Date.parse(today)-i*86400000).toISOString().slice(0,10),value:i<14?45:50}));
test('HRV first and last thirds and stale suppression',()=>{
 assert.match(coach75(hrvModel222(rows,today)),/50 → 45 ms \(-10 %\)/);
 assert.equal(coach75(hrvModel222(rows.slice(3),today)),'');
});
test('completed days only and minimum coverage',()=>{
 const render=allRows=>comparison75({today,metrics:[{id:'hrv',allRows}]});
 assert.match(render(rows),/28 \/ 28 Tage/);
 assert.doesNotMatch(render(rows.slice(0,45)),/→ 50 ms/);
});
