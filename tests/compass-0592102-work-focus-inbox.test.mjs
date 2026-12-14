import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../client/src/work-focus-v0592102.css',import.meta.url),'utf8');

function captureHarness({fail=false}={}){
 const state={records:{},pending:[],history:[]};let persisted=null;
 const context={state,pendingCapture102:null,stamp:()=> '2026-12-14T09:00:00.000Z',
  makeMutation:r=>({id:r.id,mutationId:'mutation-'+r.id,title:r.title,note:r.note,deleted:r.deleted,tags:r.tags}),
  vault:{appendCoreGtdDelta:async delta=>{if(fail)throw Error('IndexedDB write rejected');persisted=structuredClone(delta);}},
  applyGtdDelta:(s,d)=>{Object.assign(s.records,d.records);s.pending=d.pending;},
  scheduleCoreCompaction(){},scheduleCloudRecoveryBackup(){},scheduleSync(){context.synced=(context.synced||0)+1;},
  crypto:{randomUUID:()=> 'capture-1'},structuredClone
 };
 const start=main.indexOf('async function addCapture('),end=main.indexOf('\n}\n',start)+2;
 assert.ok(start>=0&&end>start,'addCapture implementation found');
 vm.runInNewContext(main.slice(start,end)+'\nglobalThis.runCapture=addCapture;',context);
 return {context,state,get persisted(){return persisted;}};
}

test('Inbox quick capture commits a small encrypted GTD delta before reporting success',async()=>{
 const h=captureHarness();
 const record=await h.context.runCapture('  Idee für später  ','  kurze Notiz  ');
 assert.equal(record.title,'Idee für später');assert.equal(record.note,'kurze Notiz');
 assert.equal(h.persisted.kind,'gtd');assert.equal(h.persisted.records[record.id].title,'Idee für später');
 assert.equal(h.persisted.pending.length,1);assert.equal(h.state.records[record.id].title,'Idee für später');
 assert.equal(h.state.history[0].type,'captured');assert.equal(h.context.synced,1);
});

test('Inbox quick capture leaves state untouched when encrypted local storage rejects the write',async()=>{
 const h=captureHarness({fail:true});
 await assert.rejects(h.context.runCapture('Nicht verlieren'),/IndexedDB write rejected/);
 assert.deepEqual(Object.keys(h.state.records),[]);assert.equal(h.state.pending.length,0);assert.equal(h.context.synced,undefined);
});

test('work focus keeps day planning and Next Actions visible and defers unrelated journal syncs',()=>{
 assert.match(main,/work-focus-toggle102/);assert.match(main,/workday-focus102/);
 assert.match(main,/if\(workdayFullFocus102&&!workFocusSyncPermit102\)\{workFocusDeferredSync102=true;return;\}/);
 assert.match(main,/function scheduleWorkFocusSync102\(/);
 assert.match(main,/scheduleWorkFocusSync102\(0\)/);
 assert.match(css,/\.shell\.workday-focus102 \.wd49-shell \.wd49-layout \.wd37-candidates\{display:block!important/);
 assert.match(css,/\.shell\.work-tools-collapsed102 \.utility-right/);
});
