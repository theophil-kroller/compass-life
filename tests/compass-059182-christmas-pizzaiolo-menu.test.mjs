import test from 'node:test';
import assert from 'node:assert/strict';
import {CHRISTMAS_MENU_DATE_182,CHRISTMAS_MENU_FOODS_182,CHRISTMAS_MENU_PROFILES_182,CHRISTMAS_ACTUAL_COMPONENT_IDS_182,CHRISTMAS_MENU_ID_182,christmasMenuPortion182} from '../client/src/food-pizzaiolo-christmas-v059182.js';
import {nutritionFoods,nutritionKcalEstimate} from '../client/src/personal-journal-v5692.js';
import {PRODUCT_PROFILES,nutritionDay,nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';
import {foodSearch148,foodCategory148} from '../client/src/food-menu-v059148.js';
import {readFileSync} from 'node:fs';
const state=()=>({nutritionJournal:{entries:[],customFoods:[]}});
const foods=nutritionFoods(state());
const get=id=>foods.find(x=>x.id===id);
const approx=(a,b)=>assert.ok(Math.abs(a-b)<0.02,`${a} differs from ${b}`);
const entry=(id,amount,at='2026-12-01T20:00:00+01:00')=>({id:'log-'+id,foodId:id,amount,at,deleted:false});
const measure=(id,amount)=>nutritionDay({nutritionJournal:{entries:[entry(id,amount)],customFoods:[]}},'2026-12-01');

test('restaurant pizza variants are complete, distinct and described according to supplied vegetarian menu',()=>{
 const pizzas=CHRISTMAS_MENU_FOODS_182.filter(x=>x.id.startsWith('pizzaiolo-pizza-'));
 assert.equal(pizzas.length,10);
 const titles=pizzas.map(x=>x.title).join(' ');
 for(const name of ['Margherita','Marinara','Bufalina','Ortolana','Genobari','Parmigiana','Olivia','Prataiola','Formaggiosa','Non è la Rai'])assert.ok(titles.includes(name),name);
 const descriptions=pizzas.map(p=>p.recipeNote).join(' ');
 for(const ingredient of ['Basilikumpesto','Friarielli','Stracchino','Kapern','Melanzani','Steinpilze','Büffelmozzarella'])assert.ok(descriptions.includes(ingredient),ingredient);
 assert.equal(CHRISTMAS_MENU_FOODS_182.length,16);
 for(const f of CHRISTMAS_MENU_FOODS_182)assert.equal(foods.filter(x=>x.id===f.id).length,1,f.id);
 assert.equal(foods.filter(x=>x.id==='pizza-margherita').length,1,'generic pizza remains');
 assert.equal(foods.filter(x=>x.id==='aperol-spritz').length,1,'generic Aperol remains');
});
test('specials are clearly appetizers, not mislabelled pizza; actual Christmas entrée is represented once',()=>{
 assert.match(get('pizzaiolo-selezione-di-formaggi-20261202').recipeNote,/Vorspeise, KEINE Pizza/);
 assert.match(get('pizzaiolo-selezione-terra-20261202').recipeNote,/Vorspeise, KEINE Pizza/);
 assert.match(get('pizzaiolo-selezione-di-formaggi-20261202').recipeNote,/tierisches Lab/);
 assert.equal(CHRISTMAS_MENU_DATE_182,'2026-12-01');
 assert.equal(CHRISTMAS_ACTUAL_COMPONENT_IDS_182.length,5);
 const meal=get(CHRISTMAS_MENU_ID_182);
 for(const name of ['Pizza Ortolana','Radler','Panna cotta','Aperol Spritz','Tomatencremesuppe'])assert.match(meal.recipeNote,new RegExp(name,'i'));
 assert.match(meal.recipeNote,/NICHT zusätzlich/);
 assert.ok(!meal.recipeNote.includes('Montasio-Ravioli'));
});
test('pizza fractions and weighed grams scale calories AND macros, not just displayed serving label',()=>{
 const id='pizzaiolo-pizza-ortolana-20261202',food=get(id),profile=PRODUCT_PROFILES[id];
 assert.deepEqual(profile.reference,{amount:400,unit:'g'});
 assert.equal(christmasMenuPortion182(id,'½ Pizza').grams,200);
 for(const [amount,grams,cal,prot] of [['1 Pizza',400,940,31],['0,5 Pizza',200,470,15.5],['250 g',250,587.5,19.38],['2 Pizzas',800,1880,62]]){
  const parsed=christmasMenuPortion182(id,amount);
  approx(parsed.grams,grams);
  const n=nutritionParts(id,amount,food);
  assert.equal(n.length,1);
  approx(n[0].values.kcal,Math.round(cal*100)/100);
  approx(n[0].values.protein,prot);
  const day=measure(id,amount);
  approx(day.totals.kcal,n[0].values.kcal);
  assert.equal(day.coverage.kcal.estimated,1);
  assert.equal(nutritionKcalEstimate(food,amount).low,Math.round(940*grams/400));
 }
});
test('drinks and desserts support volume and fractions; invalid quantities never assume a full portion',()=>{
 for(const [id,amount,expected] of [
  ['weihnachtsfeier-radler-gross-20261201','250 ml',107.5],
  ['weihnachtsfeier-radler-gross-20261201','0,5 Glas',107.5],
  ['weihnachtsfeier-tomatencremesuppe-20261201','1 Schale',230],
  ['weihnachtsfeier-panna-cotta-20261201','0,5 Dessert',215],
  ['aperol-spritz','1 Glas',200],
 ]){const n=nutritionParts(id,amount,get(id));assert.equal(n.length,1,id+' '+amount);approx(n[0].values.kcal,expected);}
 for(const [id,amount] of [['pizzaiolo-pizza-ortolana-20261202','0 Pizza'],['pizzaiolo-pizza-ortolana-20261202','nonsense'],['aperol-spritz','250 g'],[CHRISTMAS_MENU_ID_182,'-1 Menü']]){
  assert.equal(christmasMenuPortion182(id,amount),null,id+amount);
  assert.equal(nutritionKcalEstimate(get(id),amount),null);
 }
});
test('bundled actual meal is sum of exactly five component meals; nothing is automatically logged',()=>{
 const m=get(CHRISTMAS_MENU_ID_182),one=measure(CHRISTMAS_MENU_ID_182,'1 Menü');
 assert.equal(m.defaultAmount,'1 Menü (5 Positionen)');
 assert.equal(one.entries.length,1);assert.equal(one.totals.kcal,2015);
 const profile=CHRISTMAS_MENU_PROFILES_182[CHRISTMAS_MENU_ID_182];
 for(const key of ['kcal','protein','carbs','fat']){
  const sum=CHRISTMAS_ACTUAL_COMPONENT_IDS_182.reduce((v,id)=>v+PRODUCT_PROFILES[id].nutrients[key],0);
  approx(profile.nutrients[key],sum);
  approx(one.totals[key],sum);
 }
 assert.equal(state().nutritionJournal.entries.length,0);
 assert.equal(nutritionFoods(state()).length,foods.length);
});
test('menu searches and categories expose individual foods and the bundle appropriately',()=>{
 assert.equal(foodCategory148(get('weihnachtsfeier-radler-gross-20261201')),'drinks');
 assert.equal(foodCategory148(get('weihnachtsfeier-panna-cotta-20261201')),'sweets');
 assert.equal(foodCategory148(get(CHRISTMAS_MENU_ID_182)),'meals');
 assert.match(foodSearch148(get('pizzaiolo-pizza-ortolana-20261202')),/chilli/);
 assert.match(foodSearch148(get('pizzaiolo-pizza-non-e-la-rai-20261202')),/non e la rai/);
 for(const id of ['weihnachtsfeier-radler-gross-20261201','weihnachtsfeier-panna-cotta-20261201'])assert.match(get(id).recipeNote,/geschätz/i);
});
test('visible package and production release agree, no worker/vault migration is required',()=>{
 const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version;
 const visible=readFileSync(new URL('../client/src/compass-release-v57759402519.js',import.meta.url),'utf8');
 const app=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(version,/^0\.5\.91\.\d+$/);assert.ok(visible.includes(version));
 assert.ok(app.includes("COMPASS_CLIENT_VERSION='"+version+"'"));
});
