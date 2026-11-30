import test from 'node:test';
import assert from 'node:assert/strict';
import {nutritionFoods,nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';
import {PRODUCT_PROFILES,nutritionParts,nutritionDay} from '../client/src/nutrition-intelligence-v57712.js';
import {parseProteinCup147} from '../client/src/protein-cup-serving-v059147.js';
import {foodCategory148,foodTags148,foodSearch148} from '../client/src/food-menu-v059148.js';
import {vtaperProteinOptions145} from '../client/src/vtaper-nutrition-coach-v059144.js';
import {proteinBudgetSuggestions180} from '../client/src/protein-budget-planner-v059180.js';
import {dailyDozen5930} from '../client/src/daily-dozen-v5775930.js';

const ID='ehrmann-high-protein-vanilla-pudding-200g';
const DAY='2026-11-30';
const state=()=>({nutritionJournal:{entries:[],customFoods:[]}});
const foods=nutritionFoods(state());
const food=foods.find(x=>x.id===ID);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.011,`${a} != ${b}`);
const dayState=amount=>({nutritionJournal:{entries:[{id:'p',foodId:ID,amount,at:DAY+'T12:00:00',deleted:false}],customFoods:[]}});

test('Ehrmann milk-based vanilla 200g is a distinct single catalog entry with correct category',()=>{
 assert.equal(foods.filter(x=>x.id===ID).length,1);
 assert.match(food.title,/Ehrmann High Protein.*Vanilla/);
 assert.equal(food.defaultAmount,'1 Becher (200 g)');
 assert.equal(food.kcalLow,152);assert.equal(food.kcalHigh,152);
 assert.equal(foodCategory148(food),'dairy');
 assert.ok(foodTags148(food).includes('protein'));
 assert.match(foodSearch148(food),/vanilla/);
 assert.match(foodSearch148(food),/vanillepudding/);
 assert.ok(foods.some(f=>f.id==='ehrmann-high-protein-vegan-chocolate-200g'));
 assert.ok(foods.some(f=>f.id==='alpro-plant-protein-vanilla-pudding-200g'));
});
test('Original label all nutrient values per 100g; unknown fibre or micronutrients stay unknown',()=>{
 const p=PRODUCT_PROFILES[ID];
 assert.deepEqual(p.reference,{amount:100,unit:'g'});
 assert.equal(p.source,'Originaletikett · Nutzerfotos 30.11.2026');
 assert.deepEqual(p.nutrients,{kcal:76,protein:10,carbs:5.5,sugar:4,fat:1.5,saturated:1,salt:.12});
 for(const k of ['fiber','vitaminB12','calcium','vitaminD'])assert.equal(p.nutrients[k],undefined);
});
test('Full, half and double becher and precise grams yield matching calories and protein',()=>{
 for(const [amount,grams,kcal,protein] of [['1 Becher (200 g)',200,152,20],['1 Becher',200,152,20],['0,5 Becher',100,76,10],['2 Becher',400,304,40],['150 g',150,114,15]]){
  close(parseProteinCup147(ID,amount).grams,grams);
  close(nutritionParts(ID,amount,food)[0].amount,grams);
  const estimate=nutritionKcalEstimate(food,amount);
  assert.equal(estimate.low,kcal);assert.equal(estimate.high,kcal);
  const m=nutritionDay(dayState(amount),DAY);
  close(m.totals.kcal,kcal);close(m.totals.protein,protein);
 }
});
test('Whole 200g cup includes exactly 11g carbohydrates, 8g sugar, 3g fat, 2g saturates and 0.24g salt',()=>{
 const m=nutritionDay(dayState('1 Becher'),DAY);
 for(const [k,v] of Object.entries({carbs:11,sugar:8,fat:3,saturated:2,salt:.24}))close(m.totals[k],v);
 assert.equal(dailyDozen5930(dayState('1 Becher'),{day:DAY}).rows.find(x=>x.id==='legumes').observed,0);
});
test('Invalid portions fail safely rather than logging 1 cup',()=>{
 for(const amount of ['0 Becher','-1 Becher','xyz','6000 g']){
  assert.equal(parseProteinCup147(ID,amount),null);
  assert.equal(nutritionKcalEstimate(food,amount),null);
  assert.equal(nutritionParts(ID,amount,food).length,0);
 }
});
test('The new real product is available to protein suggestions without changing logged food',()=>{
 const s=state(),snapshot=structuredClone(s);
 const rec=vtaperProteinOptions145(s,{needed:25,budget:175});
 const option=rec.find(x=>x.id===ID);
 assert.ok(option);assert.equal(option.protein,20);assert.equal(option.kcal,152);assert.equal(option.kind,'Milchprodukt');
 const planner=proteinBudgetSuggestions180(s,{gap:20,availableLow:180});
 assert.ok(planner.options.some(x=>x.id===ID));
 assert.deepEqual(s,snapshot);
});
