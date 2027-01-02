import test from 'node:test';
import assert from 'node:assert/strict';
import {FOOD_156,FOOD_156_IDS,FOOD_156_PROFILES,food156Portion} from '../client/src/food-new-menu-entries-v0592156.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';

test('seven requested entries are in the searchable Compass menu with profiles',()=>{
 assert.equal(FOOD_156.length,7);
 for(const food of FOOD_156){
  assert.ok(FOODS_148.some(x=>x.id===food.id),food.id);
  assert.ok(PROFILES_148[food.id],food.id);
  assert.equal(PROFILES_148[food.id],FOOD_156_PROFILES[food.id]);
 }
 assert.ok(FOODS_148.some(x=>x.id==='spelt-spaghetti-dry-20261115'),'existing Dinkel spaghetti remains');
});
test('photo label values and two-piece Camembert portion are scaled from package serving',()=>{
 const c=PROFILES_148[FOOD_156_IDS.camembert].nutrients;
 assert.equal(c.kcal,264);assert.equal(c.salt,1.4);
 assert.equal(foodPortion148(FOOD_156_IDS.camembert,'2 Stück').grams,175);
 assert.equal(foodPortion148(FOOD_156_IDS.camembert,'1 Portion (2 Stück)').portions,2);
 const pasta=PROFILES_148[FOOD_156_IDS.linguine].nutrients;
 assert.equal(pasta.kcal,354);assert.equal(pasta.carbs,72);assert.equal(pasta.protein,12);
 const sugo=PROFILES_148[FOOD_156_IDS.sugo].nutrients;
 assert.equal(sugo.kcal,36);assert.equal(sugo.salt,.9);
});
test('standard serving amounts are recognized for the new entries',()=>{
 assert.equal(food156Portion(FOOD_156_IDS.linguine,'80 g trocken').grams,80);
 assert.equal(food156Portion(FOOD_156_IDS.wholegrain,'1 Portion').grams,80);
 assert.equal(food156Portion(FOOD_156_IDS.sugo,'1 Portion').grams,150);
 assert.equal(food156Portion(FOOD_156_IDS.beet,'1 Portion').grams,150);
 assert.equal(food156Portion(FOOD_156_IDS.matcha,'1 Glas (500 ml; 1 TL Matcha)').grams,2);
 assert.equal(food156Portion(FOOD_156_IDS.bananaPudding,'¼ Ansatz').grams,260);
 assert.equal(food156Portion(FOOD_156_IDS.bananaPudding,'1/4 Ansatz').grams,260);
});
test('generic and recipe-derived nutrition fields are explicitly labeled estimated',()=>{
 for(const id of [FOOD_156_IDS.wholegrain,FOOD_156_IDS.beet,FOOD_156_IDS.matcha,FOOD_156_IDS.bananaPudding]){
  assert.ok(PROFILES_148[id].estimatedNutrients.length,id);
 }
 assert.match(FOOD_156.find(x=>x.id===FOOD_156_IDS.bananaPudding).recipeNote,/Rechenannahme für den ganzen Ansatz/);
});
