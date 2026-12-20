import test from 'node:test';
import assert from 'node:assert/strict';
import {
 FRESH_MENU_FOODS_126,FRESH_MENU_PROFILES_126,PARSLEY_ID_126,HORSERADISH_ID_126,
 RED_POINTED_PEPPER_ID_126,SHEEP_CHEESE_ID_126,JAM_IDS_126,foodMenuPortion126
} from '../client/src/food-menu-additions-v0592126.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {nutritionParts} from '../client/src/nutrition-intelligence-v57712.js';

test('frische Kräuter, Gemüse, Marmeladen und Schafkäse sind im Menü registriert',()=>{
 assert.equal(FRESH_MENU_FOODS_126.length,9);
 for(const f of FRESH_MENU_FOODS_126){assert.ok(FOODS_148.includes(f));assert.ok(PROFILES_148[f.id]);}
 assert.ok(FRESH_MENU_FOODS_126.find(f=>f.id===JAM_IDS_126.blueberry).title.includes('Blaubeermarmelade'));
 assert.ok(FRESH_MENU_FOODS_126.find(f=>f.id===JAM_IDS_126.apricot).title.includes('Marillenmarmelade'));
});

test('Standardportionen skalieren nachvollziehbar und lesbare Eingaben bleiben editierbar',()=>{
 assert.deepEqual(foodPortion148(PARSLEY_ID_126,'1 kleines Glas (ca. 20 g)'),{grams:20,unit:'g',portions:.2});
 assert.deepEqual(foodPortion148(HORSERADISH_ID_126,'1 Handvoll (ca. 15 g)'),{grams:15,unit:'g',portions:.15});
 assert.deepEqual(foodPortion148(RED_POINTED_PEPPER_ID_126,'1 rote Spitzpaprika (ca. 100 g essbar)'),{grams:100,unit:'g',portions:1});
 assert.deepEqual(foodPortion148(SHEEP_CHEESE_ID_126,'½ Portion (15 g)'),{grams:15,unit:'g',portions:.15});
 assert.deepEqual(foodMenuPortion126(SHEEP_CHEESE_ID_126,'1/2 Portion'),{grams:15,unit:'g',portions:.15});
 assert.deepEqual(foodPortion148(JAM_IDS_126.kiwi,'1 EL (ca. 20 g)'),{grams:20,unit:'g',portions:.2});
 assert.equal(foodPortion148(PARSLEY_ID_126,'nach Gefühl'),null);
});

test('Schafkäse nutzt Herstellerwerte, Marmeladen werden als Schätzwerte markiert',()=>{
 const cheese=nutritionParts(SHEEP_CHEESE_ID_126,'½ Portion (15 g)',FRESH_MENU_FOODS_126.find(f=>f.id===SHEEP_CHEESE_ID_126))[0];
 assert.equal(cheese.values.kcal,59.1);assert.equal(cheese.values.protein,3.9);assert.equal(cheese.values.fat,4.8);assert.equal(cheese.values.salt,.23);
 const jam=nutritionParts(JAM_IDS_126.blueberry,'1 EL (ca. 20 g)',FRESH_MENU_FOODS_126.find(f=>f.id===JAM_IDS_126.blueberry))[0];
 assert.equal(jam.values.kcal,41.4);assert.ok(jam.estimatedKeys.includes('sugar'));
 assert.match(FRESH_MENU_PROFILES_126[JAM_IDS_126.blueberry].note,/keine Daily-Dozen-Gutschrift/i);
 assert.ok(FRESH_MENU_PROFILES_126[HORSERADISH_ID_126].estimatedNutrients.length>0);
});
