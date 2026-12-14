import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');

test('clicks inside Inbox capture dialog do not trigger backdrop close before form submit',()=>{
 assert.match(main,/if\(\['capture-close-backdrop','pj92-food-close-backdrop','worktime-quick-close-backdrop','t577-capture-cancel'\]\.includes\(el\.dataset\.action\)&&\(el\.classList\.contains\('quick-panel-backdrop'\)\|\|el\.classList\.contains\('capture-modal-layer'\)\)&&ev\.target!==el\)return;/);
 assert.match(main,/app\.querySelectorAll\('#capture-form, #capture-modal-form'\)\.forEach\(form=>form\.onsubmit=async ev=>/);
 assert.match(main,/await addCapture\(data\.get\('title'\),data\.get\('note'\)\)/);
});
