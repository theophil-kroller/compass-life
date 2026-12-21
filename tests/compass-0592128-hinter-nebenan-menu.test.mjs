import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {HINTER_NEBENAN_FOODS_128,HINTER_NEBENAN_PROFILES_128,HINTER_NEBENAN_CURRY_RICE_ID_128,HINTER_NEBENAN_CHAPATI_ID_128,hinterNebenanPortion128} from '../client/src/food-hinter-nebenan-menu-v0592128.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';

test('Hinter Nebenan Curry-Reis und Chapati sind getrennte auswählbare Einträge',()=>{
 assert.equal(HINTER_NEBENAN_FOODS_128.length,2);
 for(const food of HINTER_NEBENAN_FOODS_128){assert.ok(FOODS_148.includes(food));assert.ok(PROFILES_148[food.id]);}
 assert.match(HINTER_NEBENAN_FOODS_128[0].title,/Basmati-Reis & vegetarisches Curry/);
 assert.match(HINTER_NEBENAN_FOODS_128[1].title,/Chapati/);
 assert.doesNotMatch(HINTER_NEBENAN_FOODS_128[1].title,/Ciabatta/i);
});

test('Menge skaliert auf eine Curry-Reis-Schüssel und zwei Chapati',()=>{
 assert.deepEqual(foodPortion148(HINTER_NEBENAN_CURRY_RICE_ID_128,HINTER_NEBENAN_FOODS_128[0].defaultAmount),{grams:500,unit:'g',portions:1});
 assert.deepEqual(foodPortion148(HINTER_NEBENAN_CHAPATI_ID_128,'2 Stück'),{grams:80,unit:'g',portions:2});
 assert.deepEqual(hinterNebenanPortion128(HINTER_NEBENAN_CHAPATI_ID_128,'2 Chapati'),{grams:80,unit:'g',portions:2});
 assert.equal(foodPortion148(HINTER_NEBENAN_CHAPATI_ID_128,'nach Gefühl'),null);
});

test('Nährwertprofile sind als generische Schätzung gekennzeichnet und skalieren',()=>{
 const bowl=nutritionParts(HINTER_NEBENAN_CURRY_RICE_ID_128,HINTER_NEBENAN_FOODS_128[0].defaultAmount,HINTER_NEBENAN_FOODS_128[0])[0];
 const chapati=nutritionParts(HINTER_NEBENAN_CHAPATI_ID_128,'2 Stück',HINTER_NEBENAN_FOODS_128[1])[0];
 assert.equal(bowl.values.kcal,625);assert.equal(chapati.values.kcal,237.6);
 assert.ok(bowl.estimatedKeys.includes('kcal'));assert.ok(chapati.estimatedKeys.includes('protein'));
 assert.match(HINTER_NEBENAN_PROFILES_128[HINTER_NEBENAN_CURRY_RICE_ID_128].note,/500–800 kcal/);
});
