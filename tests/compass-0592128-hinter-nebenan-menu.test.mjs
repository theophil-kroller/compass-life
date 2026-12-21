import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {MUMBAI_CUISINE_FOODS_129,MUMBAI_CUISINE_PROFILES_129,MUMBAI_CUISINE_CURRY_RICE_ID_129,MUMBAI_CUISINE_CHAPATI_ID_129,mumbaiCuisinePortion129} from '../client/src/food-hinter-nebenan-menu-v0592128.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';

test('Mumbai Cuisine Curry-Reis und Chapati sind getrennte auswählbare Einträge',()=>{
 assert.equal(MUMBAI_CUISINE_FOODS_129.length,2);
 for(const food of MUMBAI_CUISINE_FOODS_129){assert.ok(FOODS_148.includes(food));assert.ok(PROFILES_148[food.id]);}
 assert.match(MUMBAI_CUISINE_FOODS_129[0].title,/Basmati-Reis & vegetarisches Curry/);
 assert.match(MUMBAI_CUISINE_FOODS_129[0].title,/^Mumbai Cuisine/);
 assert.doesNotMatch(MUMBAI_CUISINE_FOODS_129[0].title,/Hinter Nebenan/i);
 assert.match(MUMBAI_CUISINE_FOODS_129[1].title,/Chapati/);
 assert.match(MUMBAI_CUISINE_FOODS_129[1].title,/Mumbai Cuisine/);
 assert.doesNotMatch(MUMBAI_CUISINE_FOODS_129[1].title,/Ciabatta/i);
});

test('Menge skaliert auf eine Curry-Reis-Schüssel und zwei Chapati',()=>{
 assert.deepEqual(foodPortion148(MUMBAI_CUISINE_CURRY_RICE_ID_129,MUMBAI_CUISINE_FOODS_129[0].defaultAmount),{grams:500,unit:'g',portions:1});
 assert.deepEqual(foodPortion148(MUMBAI_CUISINE_CHAPATI_ID_129,'2 Stück'),{grams:80,unit:'g',portions:2});
 assert.deepEqual(mumbaiCuisinePortion129(MUMBAI_CUISINE_CHAPATI_ID_129,'2 Chapati'),{grams:80,unit:'g',portions:2});
 assert.equal(foodPortion148(MUMBAI_CUISINE_CHAPATI_ID_129,'nach Gefühl'),null);
});

test('Nährwertprofile sind als generische Schätzung gekennzeichnet und skalieren',()=>{
 const bowl=nutritionParts(MUMBAI_CUISINE_CURRY_RICE_ID_129,MUMBAI_CUISINE_FOODS_129[0].defaultAmount,MUMBAI_CUISINE_FOODS_129[0])[0];
 const chapati=nutritionParts(MUMBAI_CUISINE_CHAPATI_ID_129,'2 Stück',MUMBAI_CUISINE_FOODS_129[1])[0];
 assert.equal(bowl.values.kcal,625);assert.equal(chapati.values.kcal,237.6);
 assert.ok(bowl.estimatedKeys.includes('kcal'));assert.ok(chapati.estimatedKeys.includes('protein'));
 assert.match(MUMBAI_CUISINE_PROFILES_129[MUMBAI_CUISINE_CURRY_RICE_ID_129].note,/500–800 kcal/);
});
