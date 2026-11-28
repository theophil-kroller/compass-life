import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {webcrypto} from 'node:crypto';
import {vaultRecoveryPrivate,vaultRecoveryPublic} from '../worker/src/vault-recovery-v059171.js';
import {cloudBackupVault,cloudRecoverVault} from '../client/src/vault-recovery-v059171.js';
import {ROOBAR_ID_172,ROOBAR_GRAMS_172,ROOBAR_FOOD_172,ROOBAR_PROFILE_172} from '../client/src/food-roobar-v059172.js';
import {FOODS_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {dailyDozenIngredientEvidence404} from '../client/src/daily-dozen-evidence-v57759404.js';
import fs from 'node:fs';
globalThis.crypto??=webcrypto;
function makeDb(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
 const env={DB:{prepare(sql){let args=[];return {bind(...values){args=values;return this;},first(){return db.prepare(sql).get(...args)||null;},all(){return {results:db.prepare(sql).all(...args)};},run(){let x=db.prepare(sql).run(...args);return {meta:{changes:x.changes}};}}}}};
 return {db,env};
}
const remote='https://compass-api.test.workers.dev';
const locator='b'.repeat(64),session='cs1_'+'a'.repeat(64);
test('0.5.91.73: authenticated upload creates missing schema without an HTTP 500 (migration 0021 missing)',async()=>{
 const {db,env}=makeDb();const savedFetch=globalThis.fetch;
 globalThis.fetch=async(url,options={})=>{
  const req=new Request(url,options);
  if(req.method==='GET')return vaultRecoveryPublic(req,env);
  return vaultRecoveryPrivate(req,env,{sub:'owner-one'});
 };
 try{
  const bundle={application:'Compass',vaultVersion:1,meta:{salt:'base64'},payload:{data:'sensitive encrypted ciphertext not plaintext'}};
  const uploaded=await cloudBackupVault(remote,session,locator,bundle);
  assert.ok(uploaded.at);
  const recovered=await cloudRecoverVault(remote,locator);
  assert.deepEqual(recovered,bundle);
  assert.equal(db.prepare("SELECT COUNT(*) count FROM vault_recovery_snapshots WHERE status='ready'").get().count,1);
 }finally{globalThis.fetch=savedFetch;db.close();}
});
test('0.5.91.73: missing D1 binding returns an actionable 503 instead of generic 500',async()=>{
 const req=new Request(remote+'/api/vault-recovery/begin',{method:'POST',body:'{}'});
 const r=await vaultRecoveryPrivate(req,{}, {sub:'owner-one'});assert.equal(r.status,503);
 assert.equal((await r.json()).error,'vault-database-not-configured');
});
test('0.5.91.73: missing DB on read returns 503; does not fabricate missing backup',async()=>{
 const r=await vaultRecoveryPublic(new Request(remote+'/api/vault-recovery/'+locator),{});
 assert.equal(r.status,503);assert.equal((await r.json()).error,'vault-database-not-configured');
});
test('0.5.91.73: D1 quota/db errors are caught and never log the sensitive error text in the response',async()=>{
 const db={prepare(){throw Error('quota exceeded, sensitive error details')}};
 const r=await vaultRecoveryPrivate(new Request(remote+'/api/vault-recovery/begin',{method:'POST',body:JSON.stringify({id:'d'.repeat(32),locator})}),{DB:db},{sub:'owner-one'});
 assert.equal(r.status,503);
 const data=await r.json();assert.equal(data.error,'vault-storage-capacity-reached');
 assert.equal(JSON.stringify(data).includes('sensitive'),false);
});
test('0.5.91.73: correct 40g RooBar Plant Protein Hazelnuts per original package',()=>{
 assert.ok(FOODS_148.some(f=>f.id===ROOBAR_ID_172));
 assert.equal(ROOBAR_GRAMS_172,40);
 assert.match(ROOBAR_FOOD_172.title,/Hazelnuts/);
 assert.equal(ROOBAR_FOOD_172.kcalLow,202);
 assert.deepEqual(ROOBAR_PROFILE_172.reference,{amount:40,unit:'g'});
 const n=ROOBAR_PROFILE_172.nutrients;
 assert.equal(n.kcal,202);assert.equal(n.protein,8);assert.equal(n.carbs,13);
 assert.equal(n.sugar,12);assert.equal(n.fat,13);assert.equal(n.fiber,2);assert.equal(n.salt,.10);
 assert.equal(n.saturated,undefined,'Folded label does not justify invented saturated fats');
 assert.equal(ROOBAR_PROFILE_172.estimatedNutrients.length,0);
 assert.equal(foodPortion148(ROOBAR_ID_172,'1 Riegel').grams,40);
 assert.equal(foodPortion148(ROOBAR_ID_172,'2 Riegel').grams,80);
 assert.equal(foodPortion148(ROOBAR_ID_172,'½ Riegel').grams,20);
 assert.equal(foodPortion148(ROOBAR_ID_172,'10 g').portions,.25);
});
test('0.5.91.73: RooBar credits only confirmed 12 percent hazelnut ingredient, not a full DD serving',()=>{
 const s={nutritionJournal:{entries:[{id:'roobar',foodId:ROOBAR_ID_172,at:'2026-11-28T12:00:00',amount:'1 Riegel'}]}};
 const x=dailyDozenIngredientEvidence404(s,'2026-11-28');
 assert.ok(Math.abs(x.totals.nuts-.16)<1e-9);assert.equal(x.totals.fruit,0);
});
test('0.5.91.73: client exposes a useful stage for server failures',()=>{
 const code=fs.readFileSync(new URL('../client/src/vault-recovery-v059171.js',import.meta.url),'utf8');
 assert.match(code,/Start des Uploads/);assert.match(code,/Cloudflare-Worker und D1-Migration/);
});
