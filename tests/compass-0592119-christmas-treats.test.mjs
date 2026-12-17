import test from 'node:test';
import assert from 'node:assert/strict';
import {CHRISTMAS_COOKIES_ID_119,LEBKUCHEN_NIKOLO_ID_119,CHRISTMAS_TREATS_FOODS_119,CHRISTMAS_TREATS_PROFILES_119,christmasTreatPortion119} from '../client/src/food-christmas-treats-v0592119.js';
import {nutritionFoods} from '../client/src/personal-journal-v5692.js';
import {nutrientEntry} from '../client/src/nutrition-intelligence-v57712.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';

test('Christmas cookies are searchable with an editable, clearly estimated bowl serving',()=>{
 const food=nutritionFoods({}).find(x=>x.id===CHRISTMAS_COOKIES_ID_119);
 assert.ok(food);
 assert.equal(food.defaultAmount,'1 Schüssel (geschätzt 100 g)');
 assert.match(food.recipeNote,/GROBE SCHÄTZUNG/);
 assert.deepEqual(christmasTreatPortion119(CHRISTMAS_COOKIES_ID_119,food.defaultAmount),{grams:100,unit:'g',portions:1});
 assert.equal(christmasTreatPortion119(CHRISTMAS_COOKIES_ID_119,'150 g').grams,150);
 assert.equal(nutrientEntry(food,{foodId:CHRISTMAS_COOKIES_ID_119,amount:food.defaultAmount}).values.kcal,480);
 assert.equal(CHRISTMAS_TREATS_PROFILES_119[CHRISTMAS_COOKIES_ID_119].nutrients.fat,22);
});

test('filled chocolate-covered Lebkuchen Nikolo uses the photographed label values',()=>{
 const food=nutritionFoods({}).find(x=>x.id===LEBKUCHEN_NIKOLO_ID_119);
 const profile=CHRISTMAS_TREATS_PROFILES_119[LEBKUCHEN_NIKOLO_ID_119];
 assert.ok(food);
 assert.equal(food.defaultAmount,'1 Stück (100 g)');
 assert.equal(profile.nutrients.kcal,326);
 assert.equal(profile.nutrients.carbs,63);
 assert.equal(profile.nutrients.sugar,37);
 assert.equal(profile.nutrients.salt,.06);
 const serving=nutrientEntry(food,{foodId:LEBKUCHEN_NIKOLO_ID_119,amount:'1 Stück'});
 assert.equal(serving.values.kcal,326);
 assert.equal(christmasTreatPortion119(LEBKUCHEN_NIKOLO_ID_119,'50 g').grams,50);
 assert.equal(CHRISTMAS_TREATS_FOODS_119.length,2);
});

test('sweets do not receive unsupported Daily Dozen credits',()=>{
 const day='2026-12-17';
 const state={nutritionJournal:{entries:[
  {id:'cookies',foodId:CHRISTMAS_COOKIES_ID_119,amount:'1 Schüssel (geschätzt 100 g)',at:day+'T15:00:00'},
  {id:'nikolo',foodId:LEBKUCHEN_NIKOLO_ID_119,amount:'1 Stück (100 g)',at:day+'T15:10:00'}
 ]}};
 const evidence=dailyDozenIngredientEvidence404(state,day);
 for(const total of Object.values(evidence.totals))assert.equal(total,0);
});
