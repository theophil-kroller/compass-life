import test from 'node:test';
import assert from 'node:assert/strict';
import {SNICKERS_MARACUJA_ID_150,SNICKERS_PROFUEL_FOODS_150,SNICKERS_PROFUEL_PROFILES_150} from '../client/src/food-snickers-profuel-v0592150.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionFoods,nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';

test('Brazilian Snickers and all seven photographed ProFuel flavors are searchable with correct portions',()=>{
 assert.equal(SNICKERS_PROFUEL_FOODS_150.length,8);
 for(const food of SNICKERS_PROFUEL_FOODS_150){
  assert.ok(FOODS_148.some(x=>x.id===food.id));assert.ok(nutritionFoods({}).some(x=>x.id===food.id));
  assert.equal(PROFILES_148[food.id],SNICKERS_PROFUEL_PROFILES_150[food.id]);
  const base=food.id===SNICKERS_MARACUJA_ID_150?40:30;
  assert.equal(foodPortion148(food.id,food.defaultAmount).grams,base);
  assert.equal(foodPortion148(food.id,'2 Stück').grams,base*2);
  assert.equal(nutritionKcalEstimate(food,food.defaultAmount).low,PROFILES_148[food.id].nutrients.kcal);
 }
 const snickers=PROFILES_148[SNICKERS_MARACUJA_ID_150].nutrients;
 assert.equal(snickers.kcal,195);assert.equal(snickers.sodium,90);assert.equal(snickers.salt,.225);
});
test('ProFuel label values and upper-bound sugar are preserved per flavor and scale by powder weight',()=>{
 const expected=[['schoko-erdnuss-karamell',107,22,.80],['zimt-cerealien',110,24,.87],['salted-caramel',106,23,1.9],['zitronen-kaesekuchen',110,24,.87],['vanille-kekse',110,24,.87],['mango',111,23,.87],['bananenmilch',110,24,.90]];
 for(const [slug,kcal,protein,salt] of expected){
  const id=`profuel-vegan-8k-${slug}-30g`,profile=PROFILES_148[id],food=FOODS_148.find(x=>x.id===id);
  assert.equal(profile.nutrients.kcal,kcal);assert.equal(profile.nutrients.protein,protein);assert.equal(profile.nutrients.salt,salt);
  const parts=nutritionParts(id,'60 g',food);assert.ok(parts.length);assert.equal(parts[0].values.protein,protein*2);
 }
 assert.equal(PROFILES_148['profuel-vegan-8k-mango-30g'].upperBounds.sugar,.5);
 assert.ok(PROFILES_148['profuel-vegan-8k-mango-30g'].estimatedNutrients.includes('sugar'));
});
