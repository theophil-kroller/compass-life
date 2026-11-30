import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {proteinBudgetModel180,proteinBudgetAlert180} from '../client/src/protein-budget-alert-v059180.js';
import {proteinBudgetSuggestions180,proteinBudgetCombination180,proteinBudgetSolutionsMarkup180} from '../client/src/protein-budget-planner-v059180.js';
const now=new Date('2026-11-30T13:00:00+01:00');
function sample(){return {healthImports:{fitdays:[{day:'2026-11-29',at:'2026-11-29T08:00:00Z',weightKg:84}]},nutritionJournal:{energyGoal:{enabled:true,birthYear:1983,birthMonth:1,heightCm:185,formulaSex:'male',method:'mifflin',activity:'moderate',deficit:400},proteinCoach88:{targetG:120},customFoods:[{id:'logged-meal',title:'Bisher gegessen',defaultAmount:'1 Portion',kcalLow:1450,kcalHigh:1450,nutrientBasis:'perPortion',nutrients:{kcal:1450,protein:29}}],entries:[{id:'e1',foodId:'logged-meal',amount:'1 Portion',at:'2026-11-30T12:00:00+01:00'}]}};}
test('planner uses remaining daily deficit budget, never historical average',()=>{
 const st=sample(),before=structuredClone(st),model=proteinBudgetModel180(st,{now}),suggest=proteinBudgetSuggestions180(st,model);
 assert.equal(model.gap,91);assert.equal(model.availableLow,925);assert.ok(suggest.options.length>=5);
 assert.equal(suggest.plans.length,3);
 for(const plan of suggest.plans){assert.ok(plan.kcal<=model.availableLow);assert.ok(plan.protein>0);assert.equal(new Set(plan.items.map(i=>i.id)).size,plan.items.length);assert.ok(plan.items.length<=4);}
 assert.ok(suggest.plans.find(p=>p.id==='efficient').reaches);
 assert.ok(suggest.plans.find(p=>p.id==='no-shake').items.every(i=>!i.kind.startsWith('Shake')));
 assert.ok(suggest.plans.find(p=>p.id==='plant').items.every(i=>i.kind.includes('pflanzlich')));
 assert.deepEqual(st,before,'suggestions do not log or change any food/goal');
});
test('planner cannot spend more kcal than remaining or invent calories for unknown meals',()=>{
 const st=sample(),model=proteinBudgetModel180(st,{now});
 const tight=proteinBudgetSuggestions180(st,{...model,availableLow:140});
 for(const p of tight.plans)assert.ok(p.kcal<=140);
 assert.equal(proteinBudgetSuggestions180(st,{...model,availableLow:0}).plans.length,0);
 assert.equal(proteinBudgetCombination180([{id:'a',kcal:200,protein:100}],{gap:50,budget:100}),null);
});
test('unreachable plant protein is explicitly shown as a partial target, not as achieved',()=>{
 const st=sample(),model=proteinBudgetModel180(st,{now});
 const s=proteinBudgetSuggestions180(st,model);
 const plant=s.plans.find(p=>p.id==='plant');assert.ok(plant);
 assert.equal(plant.reaches,false);assert.ok(plant.remainingProtein>0);
 const html=proteinBudgetSolutionsMarkup180(st,model);
 assert.match(html,/Noch 8,6 g offen/);assert.match(html,/noch nicht gegessen oder protokolliert/);
 assert.match(html,/Nährwertrechnungen aus deinem Menü/);
});
test('button and production toggle exist without adding meals automatically',()=>{
 const st=sample();const html=proteinBudgetAlert180(st,{now});
 assert.match(html,/data-action="pj180-protein-solutions"/);
 assert.doesNotMatch(html,/pj180-solutions-combos/);
 const open=proteinBudgetAlert180(st,{now,showSolutions:true});
 assert.match(open,/pj180-solutions-combos/);assert.match(open,/aria-expanded="true"/);
 const code=fs.readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(code,/if\(action==='pj180-protein-solutions'\)/);
 assert.match(code,/if\(action==='pj180-protein-close'\)/);
 assert.match(code,/proteinBudgetAlert180\(state,\{showSolutions:proteinSolutionsOpen180\}\)/);
});
