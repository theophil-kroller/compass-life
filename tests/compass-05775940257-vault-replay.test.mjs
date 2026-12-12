import test from 'node:test';
import assert from 'node:assert/strict';

function fakeIndexedDB(){
 const data=new Map();let ready=false;
 const db={close(){},createObjectStore(){return {};},transaction(){
  const tx={oncomplete:null,onerror:null,onabort:null};let outstanding=0,scheduled=false,finished=false;
  const ops=[];
  const finish=()=>{if(!scheduled){scheduled=true;setTimeout(()=>{scheduled=false;if(outstanding>0||finished)return;for(const op of ops)op();finished=true;tx.oncomplete?.();},1);}};
  const store={
   get(key){outstanding++;const req={result:undefined,onsuccess:null,onerror:null};
    setTimeout(()=>{req.result=data.get(key);req.onsuccess?.();outstanding--;finish();},0);return req;},
   put(value,key){ops.push(()=>data.set(key,value));finish();},
   delete(key){ops.push(()=>data.delete(key));finish();}
  };tx.objectStore=()=>store;return tx;
 }};
 return {data,api:{open(){const request={result:db,onupgradeneeded:null,onsuccess:null,onerror:null};setTimeout(()=>{if(!ready){ready=true;request.onupgradeneeded?.();}request.onsuccess?.();},0);return request;}}};
}

test('actual encrypted IndexedDB journal survives lock/unlock, compacts atomically, and is included in backups',async()=>{
 const original=globalThis.indexedDB, fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 try{
  const vault=await import('../client/src/vault.js');
  const password='core-first-test-passphrase';
  const initial=await vault.create(password);
  initial.health={secret:'not in delta'};
  initial.tasks={};initial.projects={};initial.taskPending={};initial.projectPending={};
  await vault.save(initial);
  await vault.appendCoreGtdDelta({kind:'gtd',tasks:{task1:{id:'task1',progressCurrent:5}},taskPending:{task1:true},projects:{},projectPending:{}});
  await vault.appendCoreGtdDelta({kind:'gtd',tasks:{},projects:{},taskPending:{},projectPending:{},
    weeklyReview:{step:4,done:['collect','inbox'],updatedAt:'2026-10-29'},reviewPending:true});
  const backup=await vault.exportEncrypted();
  assert.equal(backup.coreJournal?.length,2);
  assert.equal(JSON.stringify(fake.data.get('core_gtd_journal_v1')).includes('task1'),false,'journal must not leak plaintext');
  vault.lock();
  const replay=await vault.unlock(password);
  assert.equal(replay.tasks.task1.progressCurrent,5);
  assert.equal(replay.taskPending.task1,true);
  assert.equal(replay.health.secret,'not in delta');
  assert.equal(replay.weeklyReview.step,4);
  assert.deepEqual(replay.weeklyReview.done,['collect','inbox']);
  assert.equal(replay.reviewPending,true);
  await vault.save(replay);
  assert.equal(fake.data.has('core_gtd_journal_v1'),false,'full snapshot + journal deletion atomic');
  vault.lock();
  const after=await vault.unlock(password);
  assert.equal(after.tasks.task1.progressCurrent,5,'replay survives checkpoint');
  assert.equal(after.health.secret,'not in delta');
  assert.equal(after.weeklyReview.step,4);
  assert.equal(after.reviewPending,true);
  vault.lock();
 }finally{globalThis.indexedDB=original;}
});

test('intelligence snapshot is independently encrypted, survives unlock and never enters exported backup',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');
 try{
  const password='snapshot-test-passphrase';await vault.create(password);
  const payloadBefore=JSON.stringify(fake.data.get('payload'));
  const value={version:1,day:'2026-12-07',warning:{status:'attention',action:'private warning'},battery:{value:42}};
  await vault.saveIntelligenceSnapshot(value);
  assert.equal(JSON.stringify(fake.data.get('payload')),payloadBefore);
  const record=fake.data.get('intelligence_snapshot_v059213');assert.ok(record?.iv&&record?.data);
  assert.doesNotMatch(JSON.stringify(record),/private warning|attention/);
  assert.deepEqual(await vault.loadIntelligenceSnapshot(),value);
  const backup=await vault.exportEncrypted();assert.doesNotMatch(JSON.stringify(backup),/intelligence_snapshot|private warning/);
  vault.lock();await assert.rejects(vault.loadIntelligenceSnapshot(),/gesperrt/);await assert.rejects(vault.saveIntelligenceSnapshot(value),/gesperrt/);
  await vault.unlock(password);assert.deepEqual(await vault.loadIntelligenceSnapshot(),value);
  await vault.saveIntelligenceSnapshot({...value,battery:{value:0}});assert.equal((await vault.loadIntelligenceSnapshot()).battery.value,0);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('analysis scheduler metadata is independently encrypted and stays device-local',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;const vault=await import('../client/src/vault.js');
 try{const pass='analysis-scheduler-cache-password';await vault.create(pass);const status={version:1,savedAt:'2026-12-12T10:00:00.000Z',completed:{'health-snapshot':'2026-12-12T09:00:00.000Z'}};
  await vault.saveAnalysisSchedulerState278(status);const record=fake.data.get('analysis_scheduler_v059278');assert.ok(record?.iv&&record?.data);assert.doesNotMatch(JSON.stringify(record),/health-snapshot|2026-12-12/);assert.deepEqual(await vault.loadAnalysisSchedulerState278(),status);
  assert.doesNotMatch(JSON.stringify(await vault.exportEncrypted()),/analysis_scheduler_v059278|health-snapshot/);vault.lock();await assert.rejects(vault.loadAnalysisSchedulerState278(),/gesperrt/);await vault.unlock(pass);assert.deepEqual(await vault.loadAnalysisSchedulerState278(),status);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('personal analysis cycles use their own encrypted device-local cache and stay out of backups',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;const vault=await import('../client/src/vault.js');
 try{const pass='personal-analysis-cache-password';await vault.create(pass);const value={version:'0.5.92.80',quarter:'Q4 2026',rolling:[{days:28,proteinMean:86}],privateMarker:'cycle-only'};
  await vault.savePersonalAnalysis280(value);const record=fake.data.get('personal_analysis_cycles_v059280');assert.ok(record?.iv&&record?.data);assert.doesNotMatch(JSON.stringify(record),/cycle-only|Q4 2026/);assert.deepEqual(await vault.loadPersonalAnalysis280(),value);
  assert.doesNotMatch(JSON.stringify(await vault.exportEncrypted()),/personal_analysis_cycles_v059280|cycle-only/);vault.lock();await assert.rejects(vault.loadPersonalAnalysis280(),/gesperrt/);await vault.unlock(pass);assert.deepEqual(await vault.loadPersonalAnalysis280(),value);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('eager unlock restores the actual persisted health calculation and minimal encrypted inputs before rendering offline',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');
 const {createSnapshotEngine213}=await import('../client/src/intelligence-snapshot-v059213.js');
 const {todayEarlyWarningMarkup214}=await import('../client/src/today-early-warning-v059214.js');
 const password='snapshot-eager-offline-test',today='2026-12-07',day=n=>new Date(Date.parse(today+'T12:00Z')+n*86400000).toISOString().slice(0,10);
 try{
  let st=await vault.create(password);st.healthImports={garminHrv:Array.from({length:35},(_,i)=>({day:day(i-35),nightAverageMs:i<28?50:40}))};await vault.save(st);
  let healthDays=Array.from({length:35},(_,i)=>({day:day(i-35),sleepMinutes:i<28?480:300,steps:5000,unused:'must not enter source cache'})),ready=true,q=[];
  const engine=createSnapshotEngine213({context:()=>({state:st,today,healthDays,healthDaysReady:ready}),load:vault.loadIntelligenceSnapshot,save:vault.saveIntelligenceSnapshot,defer:fn=>q.push(fn)});
  await engine.start({eager:true});const result=engine.read();assert.equal(result.snapshot.sleepDebt.hours,14);assert.equal(result.snapshot.hrv.delta,-10);assert.equal(result.stale,false);
  assert.equal(result.snapshot.sourceHealthDays.length,35);assert.doesNotMatch(JSON.stringify(result.snapshot.sourceHealthDays),/unused/);assert.doesNotMatch(JSON.stringify(fake.data.get('intelligence_snapshot_v059213')),/sleepMinutes/);
  engine.stop();vault.lock();st=null;healthDays=[];ready=false;assert.equal(engine.read().snapshot,null);q=[];
  st=await vault.unlock(password);await engine.start({eager:true});const restored=engine.read();assert.equal(restored.snapshot.computedAt,result.snapshot.computedAt);assert.match(todayEarlyWarningMarkup214(restored,today),/40 ms/);assert.match(todayEarlyWarningMarkup214(restored,today),/14 h/);assert.match(todayEarlyWarningMarkup214(restored,today),/Gespeicherter Stand/);assert.equal(restored.stale,true);
  assert.doesNotMatch(JSON.stringify(await vault.exportEncrypted()),/intelligence_snapshot|sourceHealthDays/);
  engine.stop();await vault.clearIntelligenceSnapshot();assert.equal(await vault.loadIntelligenceSnapshot(),null);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('Outlook credential uses independent encrypted record, survives lock, and is excluded from backup',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;const vault=await import('../client/src/vault.js');
 try{const pass='outlook-local-test-passphrase';await vault.create(pass);const cfg={token:'secret-token-'.repeat(4),port:8765};await vault.saveOutlookBridge218(cfg);assert.doesNotMatch(JSON.stringify(fake.data.get('outlook_bridge_device_v1')),/secret-token/);assert.doesNotMatch(JSON.stringify(await vault.exportEncrypted()),/outlook_bridge_device_v1|secret-token/);vault.lock();await assert.rejects(vault.loadOutlookBridge218(),/gesperrt/);await vault.unlock(pass);assert.deepEqual(await vault.loadOutlookBridge218(),cfg);await vault.saveOutlookBridge218(null);assert.equal(await vault.loadOutlookBridge218(),null);}finally{vault.lock();globalThis.indexedDB=original;}
});

test('clock delta persists across lock, replay, and full checkpoint without storing plaintext',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');
 const {clockDelta56,applyClockDelta56}=await import('../client/src/instant-clock-v059256.js');
 try{
  const pass='instant-clock-test-password';const state=await vault.create(pass);state.health={private:'keep'};
  const snapshot=vault.save(structuredClone(state));
  const start=clockDelta56({}, {type:'start',at:'2026-12-11T07:00:00Z',id:'private-start',category:'work'});
  await vault.appendCoreGtdDelta({kind:'gtd',clock56:start});await snapshot;
  vault.lock();const restored=await vault.unlock(pass);assert.equal(restored.quickWorktime.activeStart,start.activeStart);
  const stop=clockDelta56(restored.quickWorktime,{type:'stop',at:'2026-12-11T15:00:00Z',id:'private-stop'});
  await vault.appendCoreGtdDelta({kind:'gtd',clock56:stop});
  assert.doesNotMatch(JSON.stringify(fake.data.get('core_gtd_journal_v1')),/private-stop|2026-12-11/);
  vault.lock();const done=await vault.unlock(pass);assert.equal(done.quickWorktime.activeStart,'');assert.equal(done.quickWorktime.sessions.length,1);assert.equal(done.health.private,'keep');
  applyClockDelta56(done,stop);assert.equal(done.quickWorktime.sessions.length,1);
  await vault.save(done);vault.lock();const compact=await vault.unlock(pass);assert.deepEqual(compact.quickWorktime,done.quickWorktime);assert.equal(fake.data.has('core_gtd_journal_v1'),false);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('benchmark: full encrypted checkpoint versus small clock journal, synthetic 8 MiB state',{skip:process.env.COMPASS_CLOCK_BENCH!=='1'},async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');const {clockDelta56}=await import('../client/src/instant-clock-v059256.js');
 try{
  const state=await vault.create('benchmark-clock-password');state.synthetic='x'.repeat(8*1024*1024);
  const full=[],small=[];
  for(let i=0;i<9;i++){
   let t=performance.now();await vault.save(structuredClone(state));full.push(performance.now()-t);
   const delta=clockDelta56({}, {type:'start',at:new Date(Date.now()+i*1000).toISOString(),id:'bench'+i,category:'work'});
   t=performance.now();await vault.appendCoreGtdDelta({kind:'gtd',clock56:delta});small.push(performance.now()-t);
  }
  const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
  console.log('CLOCK_BENCH '+JSON.stringify({fullMedianMs:median(full),deltaMedianMs:median(small),samples:9,syntheticMiB:8,storage:'mock IndexedDB, actual WebCrypto'}));
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('encrypted meeting delta survives lock/unlock and full checkpoint; follow-up and notes replay together',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');const {stageAgenda58}=await import('../client/src/instant-agenda-v059258.js');const {meetingCommand46}=await import('../client/src/meeting-intelligence-v059246.js');const {applyGtdDelta}=await import('../client/src/core-first-v5775940257.js');
 try{const pass='instant-agenda-test-passphrase',day='2026-12-11',now=new Date(day+'T08:00:00Z'),event={id:'a',summary:'Meeting',start:{dateTime:day+'T10:00:00Z'}},id='00000000-0000-4000-8000-000000000001';let s=await vault.create(pass);s.health={secret:'keep'};await vault.save(s);
 const cmd=(st,input)=>meetingCommand46(st,event,day,input,{now,uuid:()=>id,available:[]});const add=stageAgenda58(s,x=>cmd(x,{op:'add',title:'Private agenda',note:'Private note'}));await vault.appendCoreGtdDelta(add);applyGtdDelta(s,add);
 const follow=stageAgenda58(s,x=>cmd(x,{op:'next',id,title:'Private agenda',note:'Private note',followup:'Send paper',category:'Forschung'}));await vault.appendCoreGtdDelta(follow);assert.doesNotMatch(JSON.stringify(fake.data.get('core_gtd_journal_v1')),/Private note|Send paper/);vault.lock();s=await vault.unlock(pass);assert.equal(s.timeJournal.meetings46['g:a'].points[id].note,'Private note');assert.equal(s.tasks[id].title,'Send paper');assert.equal(s.tasks[id].note,'');assert.equal(s.health.secret,'keep');await vault.save(s);vault.lock();s=await vault.unlock(pass);assert.equal(s.timeJournal.meetings46['g:a'].points[id].status,'next');assert.equal(s.taskPending[id],true);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('encrypted food delta survives immediate lock, replay, and checkpoint',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;
 const vault=await import('../client/src/vault.js');const {stageNutrition59}=await import('../client/src/instant-nutrition-v059259.js');
 try{const pass='nutrition-test-password',day='2026-12-11',at=day+'T11:30:00Z';let s=await vault.create(pass);s.health={secret:'keep'};s.mensaCatalog={entries:[{id:'mensa-stremayrgasse-study-'+day,menuDate:day,title:'Private lunch',catalogVersion:1}]};await vault.save(s);
 const delta=stageNutrition59(s,{day,at}).delta;await vault.appendCoreGtdDelta(delta);assert.doesNotMatch(JSON.stringify(fake.data.get('core_gtd_journal_v1')),/Private lunch|mensa-quick/);vault.lock();s=await vault.unlock(pass);assert.equal(s.nutritionJournal.entries.length,1);assert.equal(s.nutritionJournal.customFoods[0].title,'Private lunch');assert.equal(s.health.secret,'keep');await vault.save(s);vault.lock();s=await vault.unlock(pass);assert.equal(s.nutritionJournal.entries.length,1);assert.equal(stageNutrition59(s,{day,at}).added,false);
 }finally{vault.lock();globalThis.indexedDB=original;}
});

test('priority and personal order are encrypted and survive lock/unlock and compaction',async()=>{
 const original=globalThis.indexedDB,fake=fakeIndexedDB();globalThis.indexedDB=fake.api;const vault=await import('../client/src/vault.js');
 try{const pass='priority-control-test-passphrase';const st=await vault.create(pass);st.tasks={a:{id:'a',sortOrder:7}};await vault.save(st);
 const at='2026-12-11T12:00:00.000Z';await vault.appendCoreGtdDelta({kind:'gtd',nextPriority62:{order:{ids:['b','a'],updatedAt:at},priorities:{a:{value:'q2',updatedAt:at}}}});
 assert.doesNotMatch(JSON.stringify(fake.data.get('core_gtd_journal_v1')), /nextPriority62|priorities/);vault.lock();const restored=await vault.unlock(pass);assert.equal(restored.nextPriority62.priorities.a.value,'q2');assert.deepEqual(restored.nextPriority62.order.ids,['b','a']);assert.equal(restored.tasks.a.sortOrder,7);await vault.save(restored);vault.lock();assert.equal((await vault.unlock(pass)).nextPriority62.priorities.a.value,'q2');
 }finally{vault.lock();globalThis.indexedDB=original;}
});
