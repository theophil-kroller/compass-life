import test from 'node:test';
import assert from 'node:assert/strict';
import {MAGNESIUM_STICK_ID_125 as id,MAGNESIUM_STICK_FOOD_125 as food,MAGNESIUM_STICK_PROFILE_125 as profile,magnesiumStickPortion125} from '../client/src/food-magnesium-stick-v0592125.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';

test('Magnesium-Stick ist im Supplement-Menü und hat die Etikettwerte pro Stick',()=>{
 assert.ok(FOODS_148.includes(food));
 assert.equal(food.group,'Supplements');
 assert.equal(PROFILES_148[id],profile);
 assert.deepEqual(foodPortion148(id,food.defaultAmount),{grams:1,unit:'Stick',portions:1});
 const values=nutritionParts(id,food.defaultAmount,food)[0].values;
 assert.equal(values.magnesium,250);
 assert.equal(values.vitaminE,12);
 assert.equal(Object.hasOwn(values,'kcal'),false);
 assert.equal(Object.hasOwn(values,'protein'),false);
});

test('Mengenangaben skalieren die verifizierten Mikronährstoffe und unbekannte Eingaben bleiben leer',()=>{
 assert.deepEqual(magnesiumStickPortion125('2 Magnesium-Sticks'),{grams:2,unit:'Stick',portions:2});
 assert.equal(magnesiumStickPortion125('½ Stick').portions,.5);
 const values=nutritionParts(id,'2 Sticks',food)[0].values;
 assert.equal(values.magnesium,500);
 assert.equal(values.vitaminE,24);
 assert.equal(magnesiumStickPortion125('nach Bedarf'),null);
});
