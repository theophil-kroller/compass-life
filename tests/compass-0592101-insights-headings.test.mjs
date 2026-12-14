import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const main=readFileSync(resolve(root,'client/src/main-full-v57759402510.js'),'utf8');
const routes=readFileSync(resolve(root,'client/src/lazy-routes-v57754.js'),'utf8');
const legacy=readFileSync(resolve(root,'client/src/insights.js'),'utf8');
test('removes redundant body and strength headings while preserving the period selector',()=>{
 const version=JSON.parse(readFileSync(resolve(root,'client/package.json'),'utf8')).version;
 assert.ok(main.includes(`const COMPASS_CLIENT_VERSION='${version}'`));
 assert.match(main,/\['healthspan','body','strength'\]\.includes\(insightTab\)\?'':`<div class="insight-heading-main">/);
 assert.match(main,/\(isHealthView\|\|\['sleep','body','stress','energy'\]\.includes\(insightTab\)\)\?`<div class="insight-periods"/);
 assert.match(routes,/id:'body',label:'Körper',icon:'layers',state:'live',subtitle:''/);
 assert.match(legacy,/id:'body',label:'Körper',icon:'layers',state:'live',subtitle:''/);
 assert.doesNotMatch(routes,/Fitdays-Report · Körpergewicht, Körperfett und Segmente/);
 assert.doesNotMatch(legacy,/Fitdays-Report · Körpergewicht, Körperfett und Segmente/);
});
