import test from 'node:test';
import assert from 'node:assert/strict';
import {WOK_ID_116,WOK_FOOD_116,WOK_PROFILE_116,WOK_MASS_116,wokPortion116} from '../client/src/food-wok-bulgur-tofu-v0592116.js';
import {nutritionFoods} from '../client/src/personal-journal-v5692.js';
import {nutrientEntry} from '../client/src/nutrition-intelligence-v57712.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import {mensaCatalogPanel} from '../client/src/mensa-catalog-v57759402512.js';
test('Wok alternative is searchable and scales modeled nutrients',()=>{
 const food=nutritionFoods({}).find(f=>f.id===WOK_ID_116);
 assert.ok(food);assert.equal(WOK_MASS_116,480);
 assert.equal(wokPortion116('240 g').portions,.5);
 assert.equal(wokPortion116('1 Teller').grams,480);
 assert.equal(wokPortion116('unbekannt'),null);
 const full=nutrientEntry(food,{foodId:WOK_ID_116,amount:'1 Teller'});
 const half=nutrientEntry(food,{foodId:WOK_ID_116,amount:'240 g'});
 assert.ok(WOK_PROFILE_116.nutrients.kcal>400);assert.ok(full.partialKeys.has('vitaminC'));
 assert.ok(Math.abs(full.values.kcal/2-half.values.kcal)<.02);
});
test('Daily Dozen credits ingredients only after an entry exists',()=>{
 const day='2026-12-16',state={nutritionJournal:{entries:[{id:'one',foodId:WOK_ID_116,amount:'1 Teller',at:day+'T12:00:00'}]}};
 const e=dailyDozenIngredientEvidence404(state,day);
 for(const key of ['wholegrains','beans','cruciferous','vegetables'])assert.ok(e.totals[key]>0,key);
 assert.match(mensaCatalogPanel({}, {day}),/Als gegessen eintragen/);
 assert.equal(state.nutritionJournal.entries.length,1);
});
