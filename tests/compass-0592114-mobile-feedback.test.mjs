import test from 'node:test';
import assert from 'node:assert/strict';
import {foodHaptic114,buildMobileFoodIndex114,FOOD_FEEDBACK_MS} from '../client/src/mobile-food-feedback-v0592114.js';
import {mobileFoodIndex113,mobileFoodResults113} from '../client/src/mobile-food-dialog-v0592113.js';
test('haptics are optional and safe when unsupported or denied',()=>{
 let duration=0;
 assert.equal(foodHaptic114({vibrate:n=>{duration=n;return true;}}),true);
 assert.equal(duration,20);
 assert.equal(foodHaptic114({}),false);
 assert.equal(foodHaptic114({vibrate(){throw Error('denied');}}),false);
 assert.ok(FOOD_FEEDBACK_MS<2000);
});
test('index yields, preserves ranking and respects cancellation',async()=>{
 const foods=[{id:'a',title:'Mango'},{id:'b',title:'Mango TK'},{id:'c',title:'Brot'}];
 let yields=0;
 const index=await buildMobileFoodIndex114(foods,[{foodId:'b'}],f=>f.title,mobileFoodIndex113,{batchSize:1,yieldTask:async()=>{yields++;}});
 assert.equal(yields,2);
 assert.equal(mobileFoodResults113(index,'mango').rows[0].food.id,'b');
 assert.equal(await buildMobileFoodIndex114(foods,[],f=>f.title,mobileFoodIndex113,{cancelled:()=>true}),null);
});
