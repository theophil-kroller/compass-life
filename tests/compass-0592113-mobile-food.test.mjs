import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mobileFoodIndex113,mobileFoodResults113,mobileFoodMarkup113} from '../client/src/mobile-food-dialog-v0592113.js';
const foods=[{id:'m',title:'Mango frisch',group:'Obst'},{id:'t',title:'Mango TK',group:'Obst'},{id:'b',title:'Brot',group:'Backwaren'}];
test('mobile search ranks confirmed frequency and filters groups',()=>{
 const index=mobileFoodIndex113(foods,[{foodId:'t'},{foodId:'t'},{foodId:'m'},{foodId:'b',deleted:true}]);
 assert.deepEqual(mobileFoodResults113(index,'mango').rows.map(r=>r.food.id),['t','m']);
 assert.equal(mobileFoodResults113(index,'','Backwaren').total,1);
 assert.equal(mobileFoodResults113(index,'', '',1).rows.length,1);
 assert.match(mobileFoodMarkup113(mobileFoodResults113(index,'mango')),/data-action="pj92-food-tap"/);
});
test('mobile dialog has separate close, search and scrolling results',()=>{
 const s=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 const block=s.slice(s.indexOf('function nutritionQuickOverlay'),s.indexOf('function bindMobileFood113'));
 assert.match(block,/food113-close.*pj92-food-close/);
 assert.ok(block.indexOf('food113-search')<block.indexOf('food113-scroll'));
 assert.match(s,/scroll\.scrollTop=0/);
});
