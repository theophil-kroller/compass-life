import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,HOMEMADE_BAKING_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {KLETZENBROT_ID_130,KLETZENBROT_FOOD_130,KLETZENBROT_PROFILE_130,kletzenbrotPortion130} from '../client/src/food-kletzenbrot-v0592130.js';

test('Kletzenbrot is catalogued with medium slice serving and transparent estimate',()=>{
 assert.ok(FOODS_148.some(x=>x.id===KLETZENBROT_ID_130));
 assert.equal(KLETZENBROT_FOOD_130.defaultAmount,'1 mitteldicke Scheibe (ca. 60 g)');
 assert.equal(PROFILES_148[KLETZENBROT_ID_130],KLETZENBROT_PROFILE_130);
 assert.ok(KLETZENBROT_PROFILE_130.estimatedNutrients.includes('kcal'));
 assert.match(KLETZENBROT_FOOD_130.recipeNote,/Rezept/);
 assert.ok(HOMEMADE_BAKING_148.has(KLETZENBROT_ID_130));
});

test('Kletzenbrot portions accept default, slice counts and weighed grams',()=>{
 assert.equal(kletzenbrotPortion130().grams,60);
 assert.equal(foodPortion148(KLETZENBROT_ID_130).grams,60);
 assert.equal(kletzenbrotPortion130('2 Scheiben').grams,120);
 assert.equal(kletzenbrotPortion130('75 g').grams,75);
 assert.equal(kletzenbrotPortion130('0 g'),null);
});
