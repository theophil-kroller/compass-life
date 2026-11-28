import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {backupParts,cloudBackupVault,cloudRecoverVault,RECOVERY_MAX_BYTES,RECOVERY_MAX_PARTS} from '../client/src/vault-recovery-v059171.js';
import {vaultRecoveryPublic,vaultRecoveryPrivate} from '../worker/src/vault-recovery-v059171.js';
import {ROOBAR_ID_172,ROOBAR_FOOD_172,ROOBAR_PROFILE_172,roobarPortion172} from '../client/src/food-roobar-v059172.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {foodCategory148} from '../client/src/food-menu-v059148.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
globalThis.crypto??=webcrypto;
function makeDb(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys = ON;');
 return {db,env:{DB:{prepare(sql){let args=[];return {bind(...values){args=values;return this;},first(){return db.prepare(sql).get(...args)||null;},all(){return {results:db.prepare(sql).all(...args)};},run(){const result=db.prepare(sql).run(...args);return {meta:{changes:result.changes}};}}}}}};
}
test('RooBar verified Hazelnuts remains findable and accepts 40g bar and gram units',()=>{
 assert.ok(FOODS_148.some(f=>f.id===ROOBAR_ID_172));
 assert.equal(foodCategory148(ROOBAR_FOOD_172),'sweets');
 assert.equal(ROOBAR_PROFILE_172.estimatedNutrients.length,0);
 assert.equal(PROFILES_148[ROOBAR_ID_172].reference.amount,40);
 assert.equal(foodPortion148(ROOBAR_ID_172,'1 Riegel').grams,40);
 assert.equal(foodPortion148(ROOBAR_ID_172,'2 Riegel').grams,80);
 assert.equal(foodPortion148(ROOBAR_ID_172,'15 g').grams,15);
 assert.equal(roobarPortion172('½ Riegel').grams,20);
});
test('verified RooBar credits only confirmed hazelnut fraction, no unverified fruit servings',()=>{
 const state={nutritionJournal:{entries:[{id:'x',at:'2026-11-28T12:00:00',foodId:ROOBAR_ID_172,amount:'1 Riegel'}]}};
 const result=dailyDozenIngredientEvidence404(state,'2026-11-28');
 assert.ok(Math.abs(result.totals.nuts-0.16)<1e-9);assert.equal(result.totals.fruit,0);
});
test('large backup can be chunked well above legacy 18 MB limit',()=>{
 const bundle={application:'Compass',vaultVersion:1,meta:{salt:'salty'},payload:{data:'A'.repeat(19300000)}};
 const {raw,parts}=backupParts(bundle);
 assert.ok(raw.length>18000000);assert.ok(parts.length>120);assert.equal(parts.join(''),raw);
 assert.equal(RECOVERY_MAX_BYTES,90000000);assert.ok(RECOVERY_MAX_PARTS>=563);
});
test('large encrypted recovery upload and password-only download works via chunk aggregation',async()=>{
 const {db,env}=makeDb();db.exec(await fs.readFile(new URL('../worker/migrations/0021_vault_recovery.sql',import.meta.url),'utf8'));
 const remote='https://compass-api.example.workers.dev', locator='c'.repeat(64),oldFetch=globalThis.fetch;
 let progress=0;
 globalThis.fetch=async(url,options={})=>{
  const req=new Request(url,options);
  return req.method==='GET'?vaultRecoveryPublic(req,env):vaultRecoveryPrivate(req,env,{sub:'owner1'});
 };
 const bundle={application:'Compass',vaultVersion:1,meta:{salt:'saltbase64'},payload:{data:'A'.repeat(19300000)}};
 try{
  const result=await cloudBackupVault(remote,'cs1_'+'a'.repeat(64),locator,bundle,(done,total)=>{assert.ok(done<=total);progress=done;});
  assert.ok(result.partCount>120);assert.equal(progress,result.partCount);
  const restored=await cloudRecoverVault(remote,locator);
  assert.equal(restored.payload.data.length,19300000);
  assert.deepEqual(restored.meta,bundle.meta);
  assert.equal(db.prepare('SELECT count(*) n FROM vault_recovery_snapshots WHERE status=\'ready\'').get().n,1);
  const changed= await vaultRecoveryPrivate(new Request(remote+'/api/vault-recovery/begin',{method:'POST',body:JSON.stringify({locator,id:'d'.repeat(32),parts:RECOVERY_MAX_PARTS+1,length:1000,hash:'f'.repeat(64)})}),env,{sub:'owner1'});
  assert.equal(changed.status,400);
 }finally{globalThis.fetch=oldFetch;db.close();}
});
