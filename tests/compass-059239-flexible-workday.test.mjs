import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {firstWorkClockIn239,flexibleWindows239} from '../client/src/workday-schedule-v059239.js';
import {workdayCapacity238} from '../client/src/workday-capacity-v059238.js';
import {NEXT_ACTION_AREAS_235,nextActionArea235,nextActionCategoryForArea235,parseAreaDrag239} from '../client/src/next-action-organization-v059235.js';
import {TASK_CATEGORIES,CATEGORY_LABELS} from '../client/src/tasks.js';
const day='2026-12-10',friday='2026-12-11',ts=(t,d=day)=>+new Date(d+'T'+t+':00'),now=new Date(day+'T13:00:00');
const entry=(t,category='work')=>({start:new Date(ts(t)).toISOString(),category});
const windows=[[ts('08:30'),ts('17:00')]];
test('first professional clock-in ignores private timer and does not reset after lunch',()=>{
 assert.equal(firstWorkClockIn239(day,[entry('08:00','family'),entry('12:45')],{activeStart:entry('13:00').start,activeCategory:'work'},now),ts('12:45'));
 assert.equal(firstWorkClockIn239(day,[],{activeStart:entry('12:45','family').start,activeCategory:'family'},now),null);
 assert.equal(firstWorkClockIn239(friday,[entry('12:45')],{},now),null);
});
test('late clock-in shifts the end but protects home arrival on Thursday',()=>{
 const f=flexibleWindows239(day,windows,{clockIn:ts('12:45'),commuteMinutes:30});
 assert.deepEqual(f.windows,[[ts('12:45'),ts('18:30')]]);assert.equal(f.home,ts('19:00'));assert.equal(f.cutoff,ts('18:30'));
});
test('Friday has no home cutoff; explicit end is adjustable; unknown commute remains unknown',()=>{
 const f=flexibleWindows239(friday,[[ts('08:30',friday),ts('17:00',friday)]],{clockIn:ts('12:45',friday),endTime:'20:00',commuteMinutes:30});assert.deepEqual(f.windows,[[ts('12:45',friday),ts('20:00',friday)]]);assert.equal(f.cutoff,null);
 const g=flexibleWindows239(day,windows,{endTime:'21:00'});assert.equal(g.commuteMinutes,null);assert.equal(g.windows[0][1],ts('19:00'));
});
test('split work windows preserve gaps and early clock-in extends the beginning',()=>{
 assert.deepEqual(flexibleWindows239(day,[[ts('08:30'),ts('12:00')],[ts('13:00'),ts('17:00')]],{clockIn:ts('08:00'),commuteMinutes:20}).windows,[[ts('08:00'),ts('12:00')],[ts('13:00'),ts('17:00')]]);
});
test('capacity uses actual clock-in and departure; fixed appointments still block within window',()=>{
 const event=(summary,a,b)=>({summary,start:{dateTime:new Date(ts(a)).toISOString()},end:{dateTime:new Date(ts(b)).toISOString()}});
 const f=workdayCapacity238({day,events:[event('Work','08:30','17:00'),event('Lehre','15:00','16:00'),event('Lehre spät','18:45','20:00')],now,settings:{bufferMinutes:0},googleCoverage:{complete:true,start:day,end:friday},googleUpdatedAt:+now,schedule:{clockIn:ts('12:45'),commuteMinutes:30}});
 assert.deepEqual(f.slots.map(s=>[s.start,s.end]),[[ts('13:00'),ts('15:00')],[ts('16:00'),ts('18:30')]]);assert.equal(f.totalMinutes,270);
});
test('every area filter has exactly the same category and label as the inspector',()=>{
 assert.deepEqual(NEXT_ACTION_AREAS_235.map(x=>x.category),['Forschung','Lehre','Verwaltung','Beziehungsdynamiken','Privat','Allgemein']);
 for(const a of NEXT_ACTION_AREAS_235){assert.ok(TASK_CATEGORIES.includes(a.category));assert.equal(a.label,a.id==='general'?'Ohne Bereich':CATEGORY_LABELS[a.category]||a.category);assert.equal(nextActionCategoryForArea235(a.id),a.category);assert.equal(nextActionArea235({category:a.category},{}),a.id);assert.equal(parseAreaDrag239('compass-next-area:'+a.id),a.id);}
 assert.equal(parseAreaDrag239('ordinary task ID'),null);assert.equal(parseAreaDrag239('compass-next-area:unknown'),null);
});
test('active entry connects schedule form and clock-in, area drop does not change contexts',()=>{
 const s=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');assert.match(s,/firstWorkClockIn239\(selectedDay,timeEntries\(state\),worktimeSource\(state\),now\)/);assert.match(s,/wd239-schedule/);assert.match(s,/Object\.assign\(t,assignArea240\(t,area\)\);t\.updatedAt=stamp\(\);st\.taskPending\[taskId\]=true/);assert.match(s,/application\/x-compass-area/);
});
