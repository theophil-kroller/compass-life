import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cover=read('client/src/ars-vivendi-lock-full-v5775922.js');
const css=read('client/src/ars-vivendi-lock-v5775922.css');
const main=read('client/src/main-full-v57759402510.js');
test('actual illustrated cover contains both accessible launch buttons',()=>{
 const art=cover.match(/<div class="ars22-art"[\s\S]*?<\/div>\s*<section class="ars23-capture-dialog"/)?.[0];
 assert.ok(art);
 assert.match(art,/<button[^>]+data-ars154-launch="food"[^>]*>[^<]*<span>Menü<\/span>/);
 assert.match(art,/<button[^>]+data-ars154-launch="workout"[^>]*>[^<]*<span>Workout<\/span>/);
 assert.match(css,/\.ars154-launch\{[^}]*position:absolute[^}]*top:23%/);
 assert.match(css,/\.ars154-menu\{left:7%\}\.ars154-workout\{right:7%\}/);
});
test('cover shortcuts use existing protected capture and workout paths',()=>{
 assert.match(cover,/dispatchEvent\(new CustomEvent\('compass:cover-launch'/);
 assert.match(main,/addEventListener\('compass:cover-launch'/);
 assert.match(main,/launchWorkoutAfterUnlock=true/);
 assert.match(main,/sealedCaptureAvailable\)\{launchFoodAfterUnlock=false;nutritionQuickOpen=true/);
 assert.match(main,/runAction\('str620-guided-start'\)/);
 assert.match(css,/\.ars22-cover\[hidden\]\{display:none!important\}/);
});
