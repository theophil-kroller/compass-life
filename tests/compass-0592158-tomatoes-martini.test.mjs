import test from 'node:test';
import assert from 'node:assert/strict';
import {FOOD_158,FOOD_158_IDS,FOOD_158_PROFILES} from '../client/src/food-new-menu-entries-v0592158.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';
test('Bio-verde and cocktail are integrated with profiles and portions',()=>{
 for(const f of FOOD_158){assert.ok(FOODS_148.some(x=>x.id===f.id));assert.equal(PROFILES_148[f.id],FOOD_158_PROFILES[f.id]);}
 const id=FOOD_158_IDS.tomatoes,p=PROFILES_148[id],f=FOODS_148.find(x=>x.id===id);
 assert.equal(p.nutrients.kcal,295);assert.equal(p.nutrients.salt,5);
 assert.ok(p.estimatedNutrients.includes('iron'));assert.ok(!p.estimatedNutrients.includes('fat'));
 assert.equal(foodPortion148(id,f.defaultAmount).grams,30);
 assert.equal(foodPortion148(id,'1 Packung').grams,600);
 assert.equal(nutritionKcalEstimate(f,'100 g').low,295);
 assert.equal(nutritionKcalEstimate(f,'1 Packung').low,1770);
 assert.equal(nutritionParts(id,'30 g',f)[0].values.kcal,88.5);
});
test('cocktail includes side champagne in estimated recipe and scales by cocktail',()=>{
 const id=FOOD_158_IDS.martini,f=FOODS_148.find(x=>x.id===id);
 assert.equal(nutritionKcalEstimate(f,f.defaultAmount).low,265);
 assert.equal(nutritionKcalEstimate(f,'2 Cocktails').low,530);
 assert.equal(nutritionParts(id,'2 Cocktails',f)[0].values.kcal,530);
 assert.equal(PROFILES_148[id].extra.alcohol.value,24);
});
