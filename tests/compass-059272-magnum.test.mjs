import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {foodSearch148,foodCategory148} from '../client/src/food-menu-v059148.js';
import {nutritionQuickView} from '../client/src/personal-journal-v5692.js';
const id='magnum-double-salted-caramel-billionaire';
test('Magnum quick menu, search, label and portion',()=>{
 const food=FOODS_148.find(x=>x.id===id);
 assert.equal(foodCategory148(food),'sweets');
 assert.match(foodSearch148(food),/magnum billionaire/);
 assert.ok(nutritionQuickView({}).includes(id));
 assert.deepEqual(PROFILES_148[id].nutrients,{kcal:236,protein:3.2,carbs:28,sugar:21,fat:12,saturated:8.2,salt:.25});
 for(const [a,n] of [['',1],['85 ml',1],['71 g',1],['2 Stück',2],['½ Stück',.5],['1 Packung',4]])assert.equal(foodPortion148(id,a,food.defaultAmount).portions,n);
});
