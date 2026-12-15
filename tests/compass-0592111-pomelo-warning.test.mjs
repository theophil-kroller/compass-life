import test from 'node:test';
import assert from 'node:assert/strict';
import {POMELO_ID,POMELO_FOOD,POMELO_PROFILE,pomeloPortion} from '../client/src/food-pomelo-v0592111.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import {dailyDozenSummary} from '../client/src/daily-dozen-v57733.js';
import {bpEvidence111,fib4Evidence111,personalSeries111,warningEvidence111} from '../client/src/personal-warning-evidence-v0592111.js';
import {computeSnapshot213} from '../client/src/intelligence-snapshot-v059213.js';
const day='2026-12-15',shift=n=>new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
test('pomelo registered, half edible reference, editable grams and macros/micros',()=>{
 assert.ok(FOODS_148.includes(POMELO_FOOD));assert.equal(PROFILES_148[POMELO_ID],POMELO_PROFILE);
 assert.equal(pomeloPortion().grams,304.5);assert.equal(pomeloPortion('1 Pomelo').grams,609);
 assert.equal(pomeloPortion('150 g').grams,150);assert.equal(pomeloPortion('unbekannt'),null);
 assert.equal(foodPortion148(POMELO_ID,POMELO_FOOD.defaultAmount).grams,304.5);
 const v=nutritionParts(POMELO_ID,POMELO_FOOD.defaultAmount,POMELO_FOOD)[0].values;
 assert.equal(v.kcal,115.71);assert.equal(v.vitaminC,185.75);assert.equal(v.potassium,657.72);
 assert.ok(!Object.hasOwn(v,'sugar'));assert.ok(v.vitaminB1>0);
});
test('pomelo counts only as fruit with edible weight, including summary',()=>{
 const state={nutritionJournal:{entries:[{id:'p',foodId:POMELO_ID,amount:POMELO_FOOD.defaultAmount,at:day+'T12:00:00'}]}};
 const e=dailyDozenIngredientEvidence404(state,day);
 assert.equal(e.totals.fruit,304.5/120);assert.equal(e.totals.berries,0);
 assert.equal(dailyDozenSummary(state,day).rows.find(r=>r.id==='fruit').count,3);
});
const bp=(d,sys=104,dia=63,extra={})=>({id:d,kind:'bp',day:d,unit:'mmHg',systolic:sys,diastolic:dia,context:'home',measurementTime:'08:00',source:'OMRON',...extra});
test('BP formulas require actual compatible measurements and pulse',()=>{
 const b=bpEvidence111(bp(day));assert.equal(b.pp,41);assert.ok(Math.abs(b.map-76.6667)<.001);assert.equal(b.rpp,null);
 assert.equal(bpEvidence111(bp(day,104,63,{pulse:60})).rpp,6240);
 assert.equal(bpEvidence111(bp(day,104,63,{method:'estimated'})),null);
 assert.equal(bpEvidence111(bp(day,104,63,{movement:'yes'})).map,null);
 assert.equal(bpEvidence111(bp(day,104,63,{measurementTime:'19:00'})).slot,'evening');
});
test('personal comparisons retain gaps and do not warn on one reading',()=>{
 const rows=Array.from({length:110},(_,i)=>bp(shift(-i),i<20?130:105,63));
 const w=warningEvidence111({today:day,clinical:rows,profile:{}});
 assert.ok(w.hints.some(h=>h.id==='pp:home|morning'));
 assert.equal(warningEvidence111({today:day,clinical:[bp(day)],profile:{}}).hints.length,0);
 const s=personalSeries111([{day:shift(-1),pp:40},{day:day,pp:null}],day,'pp');assert.equal(s.all.n,1);assert.equal(s.delta,null);
});
test('repeated AFib flags consolidate by day',()=>{
 const w=warningEvidence111({today:day,clinical:[bp(day,104,63,{afibIndicator:'yes'}),bp(shift(-1),104,63,{afibIndicator:'yes'})]});
 assert.equal(w.hints.filter(h=>h.id==='afib').length,1);assert.equal(w.hints[0].level,'clarify');
});
test('FIB-4 same-day, same-source, correct units and complete values only',()=>{
 const rows=[['ast',30,'U/l'],['alt',25,'U/l'],['platelets',200,'G/l']].map(([kind,value,unit])=>({kind,value,unit,day,source:'Lab'}));
 const f=fib4Evidence111(rows,'1983-01-01')[0];assert.equal(f.value,43*30/(200*5));
 assert.equal(fib4Evidence111(rows.slice(0,2),'1983-01-01').length,0);
 assert.equal(fib4Evidence111(rows.map(r=>r.kind==='alt'?{...r,unit:'mg/dl'}:r),'1983-01-01').length,0);
 assert.equal(fib4Evidence111(rows.map(r=>r.kind==='alt'?{...r,source:'other'}:r),'1983-01-01').length,0);
});
test('existing snapshot includes evidence without altering source data',()=>{
 const state={healthspan191:{version:1,profile:{},measurements:[bp(day,104,63,{afibIndicator:'yes'})]}};
 const snapshot=computeSnapshot213({state,today:day});assert.equal(snapshot.personalEvidence.hints[0].id,'afib');
});
test('combined recovery observations require independent adequate daily coverage',()=>{
 const metrics=['nightHR','hrv'].map(id=>({id,allRows:Array.from({length:35},(_,i)=>({day:shift(-i-1),value:id==='nightHR'?(i<7?65:55):(i<7?35:50)}))}));
 const w=warningEvidence111({today:day,metrics,clinical:[],profile:{}});
 assert.ok(w.hints.some(h=>h.id==='recovery-combined'));
 assert.equal(warningEvidence111({today:day,metrics:metrics.map(m=>({...m,allRows:m.allRows.slice(0,3)})),clinical:[],profile:{}}).hints.length,0);
});
import {feelingWindow111,feelingInviteKey111,checkinWindows111} from '../client/src/feeling-invitation-v0592111.js';
test('existing check-in invitation uses configurable separate windows and completed check-ins',()=>{
 const morning=new Date(2026,11,15,8,0),evening=new Date(2026,11,15,20,0);
 assert.equal(feelingWindow111(morning),'morning');assert.equal(feelingWindow111(evening),'evening');
 assert.equal(feelingInviteKey111(morning,{},[{at:morning.toISOString()}]),null);
 assert.ok(feelingInviteKey111(evening,{},[{at:morning.toISOString()}]).endsWith('.evening'));
 assert.throws(()=>checkinWindows111({morningStart:'10:00',morningEnd:'19:00',eveningStart:'18:00',eveningEnd:'23:00'}));
});
