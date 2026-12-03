import test from 'node:test';
import assert from 'node:assert/strict';
import {MUCKI_ID_184,MUCKI_FOOD_184,MUCKI_PROFILE_184,muckiPortion184} from '../client/src/food-mucki-schwedenbomben-v059184.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionFoods,nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';
import {nutritionParts,nutritionDay} from '../client/src/nutrition-intelligence-v57712.js';
import {foodCategory148,foodTags148,foodSearch148} from '../client/src/food-menu-v059148.js';
import {vtaperProteinOptions145} from '../client/src/vtaper-nutrition-coach-v059144.js';
import {readFileSync} from 'node:fs';
const state={nutritionJournal:{entries:[],customFoods:[]}};
const food=nutritionFoods(state).find(x=>x.id===MUCKI_ID_184);
const near=(a,b)=>assert.ok(Math.abs(a-b)<0.011,`${a} != ${b}`);
test('unique photographed 500 ml mucki food and original label values',()=>{
 assert.equal(FOODS_148.filter(x=>x.id===MUCKI_ID_184).length,1);
 assert.equal(nutritionFoods(state).filter(x=>x.id===MUCKI_ID_184).length,1);
 assert.equal(MUCKI_FOOD_184.defaultAmount,'1 Packung (500 ml)');
 assert.equal(MUCKI_PROFILE_184.reference.unit,'ml');
 assert.equal(PROFILES_148[MUCKI_ID_184],MUCKI_PROFILE_184);
 assert.equal(MUCKI_PROFILE_184.nutrients.kcal,52);
 assert.equal(MUCKI_PROFILE_184.nutrients.protein,8);
 assert.equal(MUCKI_PROFILE_184.nutrients.sugar,3.6);
 assert.match(food.recipeNote,/520 g.*nicht.*Bezugsvolumen/);
});
test('one pack and half pack correctly scale all labelled macros',()=>{
 for(const [amount,volume,kcal,protein] of [['1 Packung',500,260,40],['0,5 Packung',250,130,20],['½ Packung',250,130,20],['250 ml',250,130,20],['2 Packungen',1000,520,80],['0,2 l',200,104,16]]){
  const portion=foodPortion148(MUCKI_ID_184,amount,food.defaultAmount);
  assert.equal(portion.unit,'ml');near(portion.grams,volume);
  const result=nutritionParts(MUCKI_ID_184,amount,food);assert.equal(result.length,1);
  near(result[0].values.kcal,kcal);near(result[0].values.protein,protein);
  near(result[0].values.carbs,3.8*volume/100);
  near(result[0].values.sugar,3.6*volume/100);
  near(nutritionKcalEstimate(food,amount).low,kcal);
 }
});
test('invalid mass/negative/empty quantities are not silently treated as a full pack',()=>{
 for(const qty of ['520 g','500 g','-1 Packung','0 Packungen','abc','6000 ml','2 kg']){
  assert.equal(muckiPortion184(qty),null,qty);
  assert.equal(nutritionKcalEstimate(food,qty),null,qty);
 }
});
test('nutrition journal day gains 260 kcal 40g protein only if entry is actually logged',()=>{
 assert.equal(nutritionDay(state,'2026-12-02').entries.length,0);
 const day=nutritionDay({nutritionJournal:{entries:[{id:'m1',foodId:MUCKI_ID_184,amount:'1 Packung (500 ml)',at:'2026-12-02T21:40:00+01:00'}],customFoods:[]}},'2026-12-02');
 assert.equal(day.entries.length,1);near(day.totals.kcal,260);near(day.totals.protein,40);near(day.totals.sugar,18);
 assert.equal(day.coverage.fiber.unknown,1,'undeclared fiber remains unknown');
});
test('discoverable both by menu search and protein filter, not classified vegan',()=>{
 assert.equal(foodCategory148(food),'drinks');assert.ok(foodTags148(food).includes('protein'));
 assert.match(foodSearch148(food),/schwedenbomben/);
 assert.match(foodSearch148(food),/kokos/);
 assert.match(food.recipeNote,/nicht vegan/);
});
test('protein planner can propose exact 40g/260kcal item',()=>{
 const entry=vtaperProteinOptions145(state,{needed:40,budget:300}).find(x=>x.id===MUCKI_ID_184);
 assert.ok(entry,'in planner');near(entry.kcal,260);near(entry.protein,40);
});
test('release numbers are consistent',()=>{
 const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version;
 assert.match(version,/^0\.5\.91\.\d+$/);
 const visible=readFileSync(new URL('../client/src/compass-release-v57759402519.js',import.meta.url),'utf8');
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.ok(visible.includes(version));assert.ok(main.includes("COMPASS_CLIENT_VERSION='"+version+"'"));
});
