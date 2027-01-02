import test from 'node:test';
import assert from 'node:assert/strict';
import {FOOD_157,FOOD_157_IDS,FOOD_157_PROFILES,food157Portion} from '../client/src/food-new-menu-entries-v0592157.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';

test('Sekt, Pringles and Ritter Sport are available in Compass menu with matching profiles',()=>{
 assert.equal(FOOD_157.length,3);
 for(const food of FOOD_157){assert.ok(FOODS_148.some(x=>x.id===food.id));assert.equal(PROFILES_148[food.id],FOOD_157_PROFILES[food.id]);}
});
test('Sekt defaults to a 100 ml glass and keeps estimate label',()=>{
 const id=FOOD_157_IDS.sekt,p=foodPortion148(id,'1 Glas');
 assert.equal(p.grams,100);assert.equal(p.unit,'ml');
 assert.equal(nutritionKcalEstimate(FOODS_148.find(x=>x.id===id),'1 Glas').low,70);
 assert.ok(PROFILES_148[id].estimatedNutrients.includes('kcal'));
});
test('whole Pringles pack is 185 g with user label macros and verified 521 kcal per 100 g',()=>{
 const id=FOOD_157_IDS.pringles,food=FOODS_148.find(x=>x.id===id),profile=PROFILES_148[id];
 assert.equal(foodPortion148(id,food.defaultAmount).grams,185);
 assert.equal(profile.nutrients.kcal,521);assert.equal(profile.nutrients.fat,30);
 assert.equal(profile.nutrients.saturated,2.9);assert.equal(profile.nutrients.carbs,54);
 assert.equal(profile.nutrients.sugar,2.4);assert.equal(profile.nutrients.fiber,4.3);
 assert.equal(profile.nutrients.protein,6.6);assert.equal(profile.nutrients.salt,1.1);
 assert.equal(nutritionKcalEstimate(food,food.defaultAmount).low,964);
});
test('whole 100 g Ritter Sport bar uses the values supplied from its label',()=>{
 const id=FOOD_157_IDS.ritter,food=FOODS_148.find(x=>x.id===id),p=PROFILES_148[id];
 assert.equal(foodPortion148(id,food.defaultAmount).grams,100);
 assert.deepEqual(p.nutrients,{kcal:492,fat:26,saturated:14,carbs:56,sugar:54,protein:6.6,salt:.17});
 assert.equal(nutritionKcalEstimate(food,food.defaultAmount).low,492);
});
