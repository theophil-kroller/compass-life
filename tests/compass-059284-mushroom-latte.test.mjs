import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,foodPortion148,PROFILES_148} from '../client/src/food-additions-v059148.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import {MUSHROOM_LATTE_ID_284} from '../client/src/food-mushroom-latte-v059284.js';

test('smaints mushroom latte is a menu item with adjustable water, oat drink and powder',()=>{
 const food=FOODS_148.find(x=>x.id===MUSHROOM_LATTE_ID_284);
 assert.ok(food);
 assert.match(food.defaultAmount,/500 ml Wasser/);
 const portion=foodPortion148(MUSHROOM_LATTE_ID_284,'1 Messlöffel + 150 ml Haferdrink + 500 ml Wasser + Stevia');
 assert.deepEqual(portion,{scoops:1,grams:5,oatMilkMl:150,waterMl:500,stevia:true});
 assert.equal(PROFILES_148[MUSHROOM_LATTE_ID_284].nutrients.vitaminC,50);
});

test('nutrient parts separate label-derived powder compounds from oat drink micronutrients',()=>{
 const parts=nutritionParts(MUSHROOM_LATTE_ID_284,'1 Messlöffel + 100 ml Haferdrink + 500 ml Wasser + Stevia');
 assert.equal(parts.length,2);
 assert.equal(parts.reduce((sum,p)=>sum+(p.values.kcal||0),0),67);
 assert.equal(parts.reduce((sum,p)=>sum+(p.values.vitaminC||0),0),50);
 assert.ok(parts.some(p=>p.values.calcium>0&&p.values.vitaminB12>0));
 const compounds=parts.flatMap(p=>p.extra||[]);
 assert.ok(compounds.some(x=>x.key==='chaga'&&x.value===125));
});

test('Daily Dozen credits only documented water and the label-listed ginger quantity',()=>{
 const state={nutritionJournal:{entries:[{id:'mushroom-latte-test',foodId:MUSHROOM_LATTE_ID_284,amount:'1 Messlöffel + 100 ml Haferdrink + 500 ml Wasser + Stevia',at:'2026-12-13T12:00:00.000Z'}]}};
 const result=dailyDozenIngredientEvidence404(state,'2026-12-13');
 assert.equal(result.totals.beverages,500/350);
 assert.equal(result.spiceGrams,.29);
 assert.equal(result.totals.spices,.2875);
 assert.equal(result.totals.beans,0);
 assert.equal(result.totals.fruit,0);
});
