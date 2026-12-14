import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {capacityForecast} from '../client/src/capacity-engine-v44.js';
import {dayPlanBlocks,placeDayBlock} from '../client/src/daily-planning-v48.js';
import {workdayModel237,workdayFree237,workdayMarkup237} from '../client/src/workday-v059237.js';
const yesterday='2026-12-09',today='2026-12-10',tomorrow='2026-12-11';
const now=new Date(today+'T08:00:00');
const ts=(day,time)=>+new Date(`${day}T${time}:00`);
const task=(id,extra={})=>({id,title:id,workflow:'next',category:'Allgemein',completed:false,archived:false,estimateMinutes:60,projectId:null,...extra});
const state=(...tasks)=>({tasks:Object.fromEntries(tasks.map(t=>[t.id,t])),projects:{},uiPreferences:{dailyPlanBlocks:[]}});
const event=(summary,start,end,day=today)=>({id:summary,summary,start:{dateTime:`${day}T${start}:00`},end:{dateTime:`${day}T${end}:00`}});
const f=(events=[])=>capacityForecast({events,connected:true,coverage:{complete:true,start:yesterday,end:'2027-01-01'},updatedAt:+now,now,startDay:today,days:14,settings:{bufferMinutes:0}});
const block=(id,taskId,day,start='09:00',minutes=60,extra={})=>({id,taskId,day,start:ts(day,start),end:ts(day,start)+minutes*60000,minutes,done:false,...extra});
test('timeline includes fixed events and local blocks, free windows exclude both, Work remains free',()=>{
 const s=state(task('a'));s.uiPreferences.dailyPlanBlocks=[block('b','a',today)];const events=[event('Work','09:00','17:00'),event('Meeting','11:00','12:00')];
 const m=workdayModel237(s,f(events),today,events,now);
 assert.equal(m.rows.filter(r=>r.kind==='event').length,1);assert.equal(m.rows.find(r=>r.kind==='event').title,'Meeting');assert.equal(m.freeMinutes,360);assert.equal(m.plannedMinutes,60);
 assert.ok(m.rows.filter(r=>r.kind==='free').every(r=>r.start>=ts(today,'10:00')&&(r.end<=ts(today,'11:00')||r.start>=ts(today,'12:00'))));
});
test('carry-over proposes a validated move while the unfinished task stays planable',()=>{
 const s=state(task('a',{dueDate:yesterday}));s.uiPreferences.dailyPlanBlocks=[block('old','a',yesterday)];const before=structuredClone(s);
 const m=workdayModel237(s,f(),today,[],now);assert.equal(m.carry.length,1);assert.equal(m.suggestions.length,1);assert.equal(m.candidates.some(x=>x.task.id==='a'),true);assert.deepEqual(s,before);
 const result=placeDayBlock(s,f(),m.suggestions[0],{now});assert.equal(result.length,1);assert.equal(result[0].id,'old');assert.equal(result[0].day,today);assert.equal(result[0].firstPlannedDay,yesterday);assert.equal(result[0].rescheduleCount,1);assert.equal(s.tasks.a.dueDate,yesterday);
 const next=placeDayBlock({...s,uiPreferences:{dailyPlanBlocks:result}},f(),{taskId:'a',moveId:'old',day:tomorrow,start:ts(tomorrow,'10:00'),minutes:60},{now});assert.equal(next[0].rescheduleCount,2);assert.equal(next[0].firstPlannedDay,yesterday);assert.equal(next[0].previousPlannedDay,today);
});
test('multiple carry-over proposals do not overlap and completed/blocked tasks are excluded',()=>{
 const s=state(task('a'),task('b'),task('c',{completed:true}),task('d',{workflow:'waiting'}));s.uiPreferences.dailyPlanBlocks=[block('a','a',yesterday),block('b','b',yesterday,'10:00'),block('c','c',yesterday,'11:00'),block('d','d',yesterday,'12:00')];
 const m=workdayModel237(s,f(),today,[],now);assert.equal(m.carry.length,2);assert.equal(m.suggestions.length,2);assert.ok(m.suggestions[1].start>=m.suggestions[0].start+60*60000);
});
test('stale calendar cannot propose or offer free time; saved blocks remain visible',()=>{
 const s=state(task('a'),task('b'));s.uiPreferences.dailyPlanBlocks=[block('a','a',yesterday),block('b','b',today)];const m=workdayModel237(s,{...f(),status:'stale'},today,[],now);assert.equal(m.ready,false);assert.equal(m.suggestions.length,0);assert.equal(m.rows.filter(r=>r.kind==='free').length,0);assert.equal(m.rows.filter(r=>r.kind==='block').length,1);
});
test('manual move checks calendar and existing blocks; unknown estimate stays available for another block',()=>{
 const s=state(task('a',{estimateMinutes:null}),task('b'));s.uiPreferences.dailyPlanBlocks=[block('a','a',yesterday,'09:00',30),block('b','b',today,'10:00')];const events=[event('Meeting','11:00','12:00')],forecast=f(events);
 const m=workdayModel237(s,forecast,today,events,now);assert.equal(m.suggestions.length,1);assert.equal(m.candidates.some(x=>x.task.id==='a'),true);
 for(const time of ['10:00','11:00'])assert.throws(()=>placeDayBlock(s,forecast,{taskId:'a',moveId:'a',day:today,start:ts(today,time),minutes:30},{now}));
});
test('remaining estimate accounts for existing allocations across days; research prioritised after due tasks',()=>{
 const s=state(task('a',{estimateMinutes:120}),task('research',{category:'Forschung'}),task('due',{dueDate:today}));s.uiPreferences.dailyPlanBlocks=[block('a','a',tomorrow)];const m=workdayModel237(s,f(),today,[],now);assert.equal(m.candidates.find(x=>x.task.id==='a').remaining,60);assert.deepEqual(m.candidates.map(x=>x.task.id),['due','research','a']);
});
test('markup has fixed calendar rows, drag/drop, touch move, carry-over, explicit exit; escaped title',()=>{
 const s=state(task('a',{title:'<script>'}),task('b'));s.uiPreferences.dailyPlanBlocks=[block('a','a',yesterday),block('b','b',today)];const events=[event('Meeting','11:00','12:00')];const m=workdayModel237(s,f(events),today,events,now);const html=workdayMarkup237(s,m,{h:x=>String(x).replaceAll('<','&lt;').replaceAll('>','&gt;'),time:x=>String(x),duration:x=>String(x),today,now});
 for(const term of ['data-day-drag','data-day-drop','workday37-move','workday37-accept','workday37-toggle','wd37-fixed','&lt;script&gt;'])assert.ok(html.includes(term),term);assert.ok(!html.includes('<script>'));
});
test('actual frozen entry preserves side rails, mode is persisted and uses same placement engine',()=>{
 const source=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');assert.match(source,/workday37Active\?\(actual\?researchCompact225\(state,day,researchModel215\(\),\{workday:true\}\):\x27\x27\)\+workday37Panel\(\):/);assert.match(source,/localStorage\.setItem\('compass.workday37.active'/);assert.match(source,/calendarRail\(\)[\s\S]*workday37Active\?\(actual\?researchCompact225[\s\S]*?\+workday37Panel\(\)[\s\S]*compass55InspectorContent\(\)/);assert.match(source,/if\(tab==='today'&&workday37Active\)await workday37Place/);assert.match(source,/function workday37Place[\s\S]*placeDayBlock\(st,workday38Context\(day\).forecast/);
});
