import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const main=readFileSync(resolve(root,'client/src/main-full-v57759402510.js'),'utf8');

test('Training and body insight routes start with the period row, without duplicate group titles',()=>{
 assert.match(main,/\['healthspan','body','strength'\]\.includes\(insightTab\)\?\{label:'',subtitle:''\}/);
 assert.match(main,/\['healthspan','body','strength'\]\.includes\(insightTab\)\?'':`<div class="insight-heading-main"/);
 assert.match(main,/\(isHealthView\|\|\['sleep','body','stress','energy'\]\.includes\(insightTab\)\)\?`<div class="insight-periods"/);
});

test('Body insights retain V-Taper and body transformation charts without the duplicate Fitdays report',()=>{
 assert.match(main,/insightTab==='body'\?vtaperOverviewHtml141/);
 assert.match(main,/\+bodyTransformationView\(state,/);
 assert.doesNotMatch(main,/\+healthBodyView\(state\?\.healthImports/);
 assert.match(main,/insightTab==='strength'\?vTaperView88/);
 assert.match(main,/\+strengthInsightsView\(state,/);
});
