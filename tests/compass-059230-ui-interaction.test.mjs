import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deferUiRender230,createUiWriteGate230} from '../client/src/ui-interaction-v059230.js';
const src=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const context={sameView:true,unlocked:true,nutritionMounted:true,nutritionOpen:true};
test('background update protects open nutrition dialog and typed editor',()=>{
 assert.equal(deferUiRender230(context),true);
 assert.equal(deferUiRender230({sameView:true,unlocked:true,editDeferred:true}),true);
 assert.equal(deferUiRender230({sameView:true,unlocked:true,contactEditing:true}),true);
});
test('close, changed inspector, explicit repaint and lock cannot be deferred',()=>{
 for(const c of [{interactive:true},{sameView:false},{unlocked:false},{nutritionOpen:false}])assert.equal(deferUiRender230({...context,...c}),false);
 assert.equal(deferUiRender230({sameView:false,unlocked:true,editDeferred:true}),false);
 assert.equal(deferUiRender230({sameView:true,unlocked:true,interactive:true,editDeferred:true,journalEditing:true}),false);
});
test('nutrition action gate prevents duplicate writes during persistence and releases on completion',async()=>{
 const gate=createUiWriteGate230();let resolve,calls=0,blocked=0,ended=0;
 const pending=gate.run(async()=>{calls++;await new Promise(r=>resolve=r);},()=>blocked++,()=>{},()=>ended++);
 assert.equal(gate.busy,true);assert.equal(await gate.run(()=>{calls++;},()=>blocked++),false);
 assert.equal(calls,1);assert.equal(blocked,1);resolve();assert.equal(await pending,true);assert.equal(gate.busy,false);assert.equal(ended,1);
 assert.equal(await gate.run(()=>{calls++;}),true);assert.equal(calls,2);
});
test('failed write releases gate and does not claim success',async()=>{
 const gate=createUiWriteGate230();let done=0;
 await assert.rejects(gate.run(()=>{throw Error('disk write failed');},()=>{},()=>{},()=>done++),/disk write failed/);
 assert.equal(gate.busy,false);assert.equal(done,1);assert.equal(await gate.run(()=>{}),true);
});
// Execute the actual production branch, with a stub only for local durable persistence and UI feedback.
const tap=src.slice(src.indexOf(" if(action==='pj92-food-tap'){"),src.indexOf(" if(action==='pj92-open-timejournal')"));
const remove=src.slice(src.indexOf(" if(action==='pj92-food-delete'){"),src.indexOf(" if(action==='str742-sync-now')"));
function fixture(branch,{fail=false}={}){
 const code=`return async function(action,id){let state={nutritionJournal:{entries:[{id:'a',foodId:'banana'}]}},journalSyncStatus='',foodQueuedCount=0;const confirm=()=>true,stamp=()=> '2026-12-09T12:00:00Z',crypto={randomUUID:()=> 'fresh'},nutritionFoods=()=>[],nutritionKcalEstimate=()=>null,dayEnergyStatus=()=>({message:''}),ensureJournal=s=>s,addNutrition=(s,item)=>s.nutritionJournal.entries.push(item);const mutate=async(fn,form,skip)=>{events.push('begin');if(!skip)throw Error('extra render before dismissal');if(fail)throw Error('disk write failed');fn(state);events.push('persisted');};const captureNutrition59=async({item})=>mutate(s=>addNutrition(s,item),null,true),nutritionCaptured59=m=>events.push('closed:'+m),uiFeedback230=(m,e)=>events.push((e?'error:':'notice:')+m),nutritionSaved230=m=>events.push('closed:'+m),nutritionInspectorSaved230=m=>events.push('closed:'+m),toast=(m,e)=>events.push((e?'error:':'notice:')+m);${branch.replace(/return;/g,'return state;')}return state;}`;
 const events=[];return {events,run:new Function('events','fail',code)(events,fail)};
}
test('actual food tile branch acknowledges and closes only after the write succeeds',async()=>{
 const f=fixture(tap);const state=await f.run('pj92-food-tap','banana');assert.equal(state.nutritionJournal.entries.length,2);assert.deepEqual(f.events,['begin','persisted','closed:Ernährung erfasst.']);
 const bad=fixture(tap,{fail:true});await bad.run('pj92-food-tap','banana');assert.deepEqual(bad.events,['begin','error:disk write failed']);
});
test('actual inspector delete branch closes only after successful persistence',async()=>{
 const f=fixture(remove);const state=await f.run('pj92-food-delete','a');assert.equal(state.nutritionJournal.entries[0].deleted,true);assert.deepEqual(f.events,['begin','persisted','closed:Eintrag entfernt.']);
 const bad=fixture(remove,{fail:true});await bad.run('pj92-food-delete','a');assert.deepEqual(bad.events,['begin','error:disk write failed']);
});
test('all nutrition writes use the gate, explicit close and Escape bypass deferred repaint',()=>{
 assert.match(src,/if\(write\)return guardedNutritionWrite230/);
 assert.match(src,/return guardedNutritionWrite230\(\(\)=>submit\(ev\)\)/);
 assert.match(src,/if\(action==='pj92-food-close'\|\|action==='pj92-food-close-backdrop'\)\{dismissNutritionQuick230\(\);render\(true\);/);
 assert.match(src,/if\(action==='pj92-food-edit-cancel'\)\{dismissNutritionInspector230\(\);render\(true\);/);
 assert.match(src,/if\(ev.key==='Escape'&&nutritionQuickOpen\)\{ev.preventDefault\(\);dismissNutritionQuick230\(\);render\(true\);/);
 assert.match(src,/if\(action==='today-inspector-close'\)\{todayInspectorOpen=false;selectedTaskId=null;render\(true\);/);
 assert.match(src,/selectedTaskId=null;todayInspectorOpen=false;render\(true\);uiFeedback230\('Aufgabe archiviert\.'\)/);
 assert.ok(src.includes("COMPASS_CLIENT_VERSION='"+JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version+"'"));
});
