import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FROZEN_BERRIES_178,FROZEN_BERRY_PROFILES_178,HOFER_FROZEN_BLUEBERRIES_ID_178,HOFER_FROZEN_STRAWBERRIES_ID_178,frozenBerryPortion178} from '../client/src/food-frozen-berries-v059178.js';
import {FOODS_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionFoods} from '../client/src/personal-journal-v5692.js';
import {PRODUCT_PROFILES,nutrientEntry} from '../client/src/nutrition-intelligence-v57712.js';
import {foodSearch148,foodCategory148} from '../client/src/food-menu-v059148.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import {antiAgingEightModel} from '../client/src/anti-aging-eight-v57734.js';
const ids=[HOFER_FROZEN_BLUEBERRIES_ID_178,HOFER_FROZEN_STRAWBERRIES_ID_178];
const foods=nutritionFoods({});const f=id=>foods.find(x=>x.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<0.015,`${a} expected ${b}`);
const entry=(id,amount='1 Handvoll')=>({id:`logged-${id}`,foodId:id,amount,at:'2026-11-29T12:00:00'});
const state=(list)=>({nutritionJournal:{entries:list,customFoods:[]}});
test('0.5.91.78: both Hofer frozen berry ingredients available as unique independent foods',()=>{
 assert.equal(FROZEN_BERRIES_178.length,2);
 for(const id of ids){assert.equal(FOODS_148.filter(x=>x.id===id).length,1);assert.equal(foods.filter(x=>x.id===id).length,1);assert.ok(FROZEN_BERRY_PROFILES_178[id]);assert.ok(PRODUCT_PROFILES[id]);assert.equal(f(id).defaultAmount,'1 Handvoll (ca. 75 g)');assert.equal(foodCategory148(f(id)),'fruitnuts');}
 assert.ok(foodSearch148(f(ids[0])).includes('blaubeeren'));
 assert.ok(foodSearch148(f(ids[1])).includes('erdbeeren'));
});
test('0.5.91.78: a handful is 75g rather than the generic nut assumption of 30g',()=>{
 for(const id of ids){
  for(const [s,mass] of [['1 Handvoll',75],['2 Handvoll',150],['½ Handvoll',37.5],['0,5 Handvoll',37.5],['eine Handvoll',75],['75 g',75],['100 Gramm',100],['1 Portion',75],['1 Handvoll (ca. 75 g)',75]]){
   near(foodPortion148(id,s).grams,mass);near(frozenBerryPortion178(id,s).grams,mass);
  }
  for(const bad of ['unbekannt','0 Handvoll','5000 g','-1 Handvoll','1 Riegel'])assert.equal(foodPortion148(id,bad),null);
 }
});
test('0.5.91.78: estimated reference macros and micronutrients scale accurately, with no fictitious brand label',()=>{
 for(const [id,kcal] of [[ids[0],51],[ids[1],35]]){
  const profile=FROZEN_BERRY_PROFILES_178[id];assert.equal(profile.nutrients.kcal,kcal);assert.match(profile.source,/USDA/);assert.doesNotMatch(profile.source,/Originaletikett/);
  assert.ok(profile.estimatedNutrients.includes('kcal'));
  const nutrient=nutrientEntry(f(id),entry(id));near(nutrient.values.kcal,kcal*0.75);assert.ok(nutrient.estimatedKeys.has('kcal'));
  near(nutrientEntry(f(id),entry(id,'150 g')).values.kcal,kcal*1.5);
 }
 near(nutrientEntry(f(ids[0]),entry(ids[0])).values.fiber,2.7*.75);
 near(nutrientEntry(f(ids[1]),entry(ids[1])).values.fiber,2.1*.75);
});
test('0.5.91.78: unambiguous Daily Dozen berries but no double fruit credit',()=>{
 const result=dailyDozenIngredientEvidence404(state(ids.map(id=>entry(id))),'2026-11-29');
 near(result.totals.berries,2);near(result.totals.fruit,0);
 assert.equal(result.sources.filter(x=>x.category==='berries').length,2);
 for(const id of ids){const half=dailyDozenIngredientEvidence404(state([entry(id,'½ Handvoll')]),'2026-11-29');near(half.totals.berries,.5);}
 const none=dailyDozenIngredientEvidence404(state([entry(ids[0],'unbekannt')]),'2026-11-29');near(none.totals.berries,0);
});
test('0.5.91.78: Anti-Aging Eight sees berries, but no medical outcome is asserted',()=>{
 const model=antiAgingEightModel(state([entry(ids[0])]),'2026-11-29');
 const berries=model.rows.find(x=>x.id==='berries');assert.equal(berries.status,'observed');
 assert.match(berries.reason,/Daily Dozen/);
 assert.ok(!/lebensverlänger|revers|geheilt/i.test(berries.value));
});
test('0.5.91.78: old smoothie still exists; new entries do not rewrite existing recipes or histories',()=>{
 assert.ok(foods.some(x=>x.id==='smoothie-personal'));
 const smoothie=readFileSync(new URL('../client/src/nutrition-smart-smoothie-v57736.js',import.meta.url),'utf8');
 assert.match(smoothie,/Hofer gefrorene Blaubeeren \(1 Handvoll\)/);
 const original=state([entry(ids[0],'2 Handvoll')]);
 dailyDozenIngredientEvidence404(original,'2026-11-29');
 assert.equal(original.nutritionJournal.entries[0].amount,'2 Handvoll');
});
