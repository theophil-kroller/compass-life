import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyHandoverSection185,samePrivateData185} from '../client/src/private-device-handover-v059185.js';
import {readFileSync} from 'node:fs';
const st={financeTransactions:[{id:'a',amount:42}],healthImports:{garminSessions:[{at:'2026-12-01',steps:8000}]},workTime:{activeStart:null}};
const salt='opaque-salt';
const rec={version:6,salt};
const clone=x=>JSON.parse(JSON.stringify(x));
test('safe handover allows identical finance and health decrypted data',()=>{
 assert.equal(verifyHandoverSection185(st,'finance',rec,{financeTransactions:clone(st.financeTransactions)},salt),6);
 assert.equal(verifyHandoverSection185(st,'health',rec,{workTime:clone(st.workTime),healthImports:clone(st.healthImports)},salt),6);
});
test('field order is not a false discrepancy, arrays retain order',()=>{
 assert.equal(samePrivateData185({foo:{a:1,b:2}},{foo:{b:2,a:1}}),true);
 assert.equal(samePrivateData185([1,2],[2,1]),false);
});
test('missing cloud finance or health copy blocks takeover',()=>{
 for(const kind of ['finance','health'])for(const remote of [null,{version:0,salt}])
 assert.throws(()=>verifyHandoverSection185(st,kind,remote,{},salt),/fehlt|unvollständig/);
});
test('wrong key salt blocks takeover',()=>{
 assert.throws(()=>verifyHandoverSection185(st,'finance',{version:6,salt:'wrong'},{financeTransactions:st.financeTransactions},salt),/anderen Schlüssel/);
});
test('divergent local records block takeover with no mutation',()=>{
 const before=clone(st);
 assert.throws(()=>verifyHandoverSection185(st,'finance',rec,{financeTransactions:[]},salt),/weichen/);
 assert.throws(()=>verifyHandoverSection185(st,'health',rec,{healthImports:{},workTime:{}},salt),/weichen/);
 assert.deepEqual(st,before);
});
test('release implements explicit click, end-to-end checking, guarded CAS and role change',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 for(const phrase of ['private-mirror-promote185','promotePrivateMirror185','verifyHandoverSection185','mirrorPublishEncrypted(item.kind,encrypted,cfg.salt,item.version)',"cfg.mode='source'",'Diesen Computer als Hauptgerät übernehmen'])assert.ok(main.includes(phrase),phrase);
 const check=main.indexOf('verifyHandoverSection185(state,kind');
 const write=main.indexOf('mirrorPublishEncrypted(item.kind');
 const role=main.indexOf("cfg.mode='source'");
 assert.ok(check>0&&check<write&&write<role);
});
test('old source cannot publish with missing/obsolete version',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/!Number\.isSafeInteger\(Number\(configMirror\.versions\?\.\[kind\]\)\)/);
});
