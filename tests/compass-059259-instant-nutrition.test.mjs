import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stageNutrition59} from '../client/src/instant-nutrition-v059259.js';
import {applyGtdDelta} from '../client/src/core-first-v5775940257.js';
import {mergeJournalData,nutritionEntries} from '../client/src/personal-journal-v5692.js';
import {mensaConsumed,mensaDuplicateDays59,mensaTodayButton} from '../client/src/mensa-journal-v57759402512.js';
const day='2026-12-11',at=day+'T11:30:00Z',offer={id:'mensa-stremayrgasse-study-'+day,menuDate:day,title:'Blattspinat',catalogVersion:1,nutrientEstimates:{energyKcal:{min:500,max:600}}};
const start=()=>({nutritionJournal:{entries:[],customFoods:[],energyGoal:{target:123}},mensaCatalog:{entries:[structuredClone(offer)]},health:{secret:'x'.repeat(8000000)}});
test('offline phone and desktop captures merge by stable ID, including menu revision changes',()=>{
 const a=start(),b=start();b.mensaCatalog.entries[0].catalogVersion=2;
 const left=stageNutrition59(a,{day,at}),right=stageNutrition59(b,{day,at:day+'T11:40:00Z'});
 assert.equal(left.entry.id,right.entry.id);assert.equal(a.nutritionJournal.entries.length,0);assert.ok(JSON.stringify(left.delta).length<1500);
 applyGtdDelta(a,left.delta);applyGtdDelta(b,right.delta);applyGtdDelta(a,left.delta);
 assert.equal(stageNutrition59(a,{day,at}).added,false);assert.equal(mensaTodayButton(a,new Date(at)),'');
 for(const merged of [mergeJournalData(a,b),mergeJournalData(b,a)]){assert.equal(nutritionEntries(merged).length,1);assert.equal(mensaConsumed(merged,day),true);assert.equal(merged.nutritionJournal.customFoods.length,2);}
 assert.equal(a.health.secret.length,8000000);assert.equal(a.nutritionJournal.energyGoal.target,123);
});
test('legacy quick captures recognized, possible duplicates flagged without deletion, manual portions preserved',()=>{
 const a=start();a.nutritionJournal.entries=[{id:'old',at,foodId:'mensa-study-veggie'},{id:'old2',at,catalogOfferId:offer.id,foodId:'mensa-menu-old'},{id:'extra',at,foodId:'banana'}];
 assert.equal(stageNutrition59(a,{day,at}).added,false);assert.deepEqual(mensaDuplicateDays59(a),[{day,count:2}]);assert.equal(nutritionEntries(a).length,3);
 a.nutritionJournal.entries[0].deleted=true;assert.deepEqual(mensaDuplicateDays59(a),[]);
});
test('ordinary captures keep distinct IDs and replay does not resurrect newer deletion',()=>{
 const s=start(),a=stageNutrition59(s,{item:{id:'banana-1',foodId:'banana',at}}),b=stageNutrition59(s,{item:{id:'banana-2',foodId:'banana',at}});
 applyGtdDelta(s,a.delta);applyGtdDelta(s,b.delta);assert.equal(nutritionEntries(s).length,2);
 s.nutritionJournal.entries[0]={...s.nutritionJournal.entries[0],deleted:true,updatedAt:'2099-01-01T00:00:00Z'};
 applyGtdDelta(s,a.delta);assert.equal(nutritionEntries(s).length,1);assert.throws(()=>stageNutrition59(s,{item:{foodId:'unknown',at}}));
});
test('production capture is durable before state/confirmation, no full save, gate covers Today, sync and lock wait for journal',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');const body=main.slice(main.indexOf('async function captureNutrition59'),main.indexOf('function nutritionCaptured59'));
 assert.ok(body.indexOf('await vault.appendCoreGtdDelta')<body.indexOf('applyGtdDelta(state,result.delta)'));assert.ok(body.indexOf('await write;')<body.indexOf('scheduleJournalSync(0,true)'));assert.doesNotMatch(body,/\b(mutate|persist|structuredClone|render)\(/);
 assert.match(main,/const write=action==='mensa-eat-today'\|\|/);assert.match(main,/if\(pendingNutrition59\)return pendingNutrition59.*persist\(\)/);assert.match(main,/if\(pendingNutrition59\)await pendingNutrition59.catch\(\(\)=>\{\}\);\s*assertSession/);assert.match(main,/applyJournalPayload\(state,merged\);refreshMensaIsland59\(\)/);
});
