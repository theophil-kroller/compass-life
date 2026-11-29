import test from 'node:test';
import assert from 'node:assert/strict';
import {RAPUNZEL_DRIED_MANGO_ID_179 as ID,RAPUNZEL_DRIED_MANGO_FOOD_179 as item,RAPUNZEL_DRIED_MANGO_PROFILE_179 as profile,RAPUNZEL_MANGO_GRAMS_PER_PIECE_179 as piece,RAPUNZEL_DRIED_MANGO_LABEL_179 as label,rapunzelDriedMangoPortion179 as parse} from '../client/src/food-rapunzel-dried-mango-v059179.js';
import {FOODS_148,foodPortion148,PROFILES_148} from '../client/src/food-additions-v059148.js';
import {nutritionFoods} from '../client/src/personal-journal-v5692.js';
import {PRODUCT_PROFILES,nutrientEntry} from '../client/src/nutrition-intelligence-v57712.js';
import {foodSearch148,foodCategory148} from '../client/src/food-menu-v059148.js';
import {dailyDozenSummary} from '../client/src/daily-dozen-v57733.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import {antiAgingEightModel} from '../client/src/anti-aging-eight-v57734.js';
const close=(n,x)=>assert.ok(Math.abs(n-x)<0.011, `${n} !== ${x}`);
const food=nutritionFoods({}).find(x=>x.id===ID);
const entry=(amount='1 Stück')=>({id:'mango-tracked',foodId:ID,amount,at:'2026-11-29T12:00:00'});
const state=(amount='1 Stück')=>({nutritionJournal:{entries:[entry(amount)],customFoods:[]}});
test('0.5.91.79: measured 20 strips 124 g => 6.2g/piece, no packaged-food collision',()=>{
 close(piece,6.2);assert.equal(FOODS_148.filter(f=>f.id===ID).length,1);assert.ok(food);assert.equal(food.defaultAmount,'1 Stück (ca. 6,2 g)');
 assert.equal(PROFILES_148[ID],profile);assert.equal(PRODUCT_PROFILES[ID],profile);
 assert.equal(foodCategory148(food),'fruitnuts');assert.ok(foodSearch148(food).includes('trockenmango'));
 assert.notEqual(ID,'dried-mango');assert.notEqual(ID,'mango-fresh-20261115');
});
test('0.5.91.79: original label macros per 100 g only, salt less than 0.01 is upper bound',()=>{
 assert.deepEqual(label,{kcal:341,fat:0.9,saturated:0.3,carbs:76.1,sugar:67.9,fiber:8.2,protein:1.2});
 assert.equal(profile.upperBounds.salt,0.01);assert.equal('salt' in profile.nutrients,false);
 assert.equal('vitaminC' in profile.nutrients,false);assert.deepEqual(profile.estimatedNutrients,[]);
});
test('0.5.91.79: piece counts and weighed grams have distinct correct masses',()=>{
 for(const [input,g] of [['1 Stück',6.2],['1 Stück (ca. 6,2 g)',6.2],['5 Stück',31],['10 Stück',62],['20 Stück',124],['½ Stück',3.1],['0,5 Stück',3.1],['ein Stück',6.2],['124 g',124],['50,5 Gramm',50.5],['1 Packung',1000]]){
  close(parse(input).grams,g);close(foodPortion148(ID,input).grams,g);
 }
 for(const invalid of ['unbekannt','0 Stück','6000 g','-1 Stück','1 Handvoll'])assert.equal(parse(invalid),null);
});
test('0.5.91.79: label-calculated calories, fiber and naturally occurring sugars scale to pieces',()=>{
 const one=nutrientEntry(food,entry());close(one.values.kcal,341*.062);close(one.values.sugar,67.9*.062);close(one.values.fiber,8.2*.062);
 const ten=nutrientEntry(food,entry('10 Stück'));close(ten.values.kcal,341*.62);close(ten.values.carbs,76.1*.62);
 const weighed=nutrientEntry(food,entry('124 g'));close(weighed.values.kcal,341*1.24);
 assert.ok(!one.knownKeys.has('salt'));assert.ok(one.knownKeys.has('fiber'));
});
test('0.5.91.79: Daily Dozen recognizes proportionate dried fruit, never berries or duplicate legacy mango',()=>{
 const evidence=dailyDozenIngredientEvidence404(state('5 Stück'),'2026-11-29');close(evidence.totals.fruit,31/40);close(evidence.totals.berries,0);
 const summary=dailyDozenSummary(state('10 Stück'),'2026-11-29');const fruit=summary.rows.find(x=>x.id==='fruit');close(fruit.partial,62/40);
 const single=dailyDozenSummary(state('1 Stück'),'2026-11-29');close(single.rows.find(x=>x.id==='fruit').partial,6.2/40);
 assert.equal(dailyDozenIngredientEvidence404(state('unbekannt'),'2026-11-29').totals.fruit,0);
});
test('0.5.91.79: Anti-Aging Eight counts a logged fruit as dietary observation, not as biological evidence',()=>{
 const result=antiAgingEightModel(state('5 Stück'),'2026-11-29');const microbiome=result.rows.find(x=>x.id==='microbiome');
 assert.equal(microbiome.status,'partial');assert.match(microbiome.value,/Obst-Eintrag/);assert.match(microbiome.reason,/weder.*gemessen/i);
});
test('0.5.91.79: existing dried-mango and frozen berries remain separate without data migration',()=>{
 const foods=nutritionFoods({});assert.ok(foods.some(x=>x.id==='dried-mango'));assert.ok(foods.some(x=>x.id==='hofer-frozen-blueberries-handful-20261129'));
 assert.ok(foods.some(x=>x.id==='hofer-frozen-strawberries-handful-20261129'));
 const x=state('5 Stück');dailyDozenSummary(x,'2026-11-29');assert.equal(x.nutritionJournal.entries[0].amount,'5 Stück');
});
