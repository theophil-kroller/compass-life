import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workdayCapacity238,workdayOwnEvents238,workdayColumns238} from '../client/src/workday-capacity-v059238.js';
import {workdayModel237,workdayMarkup237} from '../client/src/workday-v059237.js';
import {placeDayBlock} from '../client/src/daily-planning-v48.js';
const day='2026-12-11',now=new Date('2026-12-10T16:50:00'),M=60000;
const ts=t=>+new Date(day+'T'+t+':00');
const e=(summary,a,b,extra={})=>({id:summary,summary,start:{dateTime:day+'T'+a+':00'},end:{dateTime:day+'T'+b+':00'},...extra});
const all=(summary,extra={})=>({id:summary,summary,start:{date:day},end:{date:'2026-12-12'},...extra});
const coverage={complete:true,start:day,end:'2026-12-12'};
const outlook={completed:true,window:{start:day,end:'2026-12-12'},updatedAt:'2026-12-09T08:00:00',calendars:[{id:'p',name:'Kalender'},{id:'g',name:'Calendar - UFO Gruppenkalender'}]};
const out=(id)=>({source:'outlook_local',calendar_id:id});
const events=[e('Work','08:30','17:00'),e('Arbeit','08:30','15:30'),e('Körpersprache','08:30','10:00',out('p')),e('kro: interne WB','08:30','10:00',out('g')),e('hut: anwesend','08:00','12:00',out('g')),e('dra: abwesend','14:30','16:30',out('g')),e('Café','10:00','12:00'),e('Training','16:30','18:00'),all('Nathanael: Praktikumsplatz – Frist')];
const own=workdayOwnEvents238(events,[],outlook.calendars);
const forecast=(overrides={})=>workdayCapacity238({day,events:own,googleCoverage:coverage,googleUpdatedAt:+now,outlook,outlookExpected:true,now,...overrides});
const state={tasks:{a:{id:'a',title:'Research',workflow:'next',completed:false,archived:false,estimateMinutes:60}},projects:{},uiPreferences:{dailyPlanBlocks:[]}};
test('screenshot-like Friday: Work is 08:30–17:00; colleagues and all-day family deadline do not block; own appointments and buffer do',()=>{
 assert.equal(own.length,7);assert.ok(own.some(x=>x.summary==='Körpersprache'));assert.ok(!own.some(x=>x.summary.startsWith('hut:')));
 const f=forecast();assert.equal(f.status,'ready');assert.equal(f.workday.provisional,true);assert.deepEqual(f.workday.windows,[[ts('08:30'),ts('17:00')]]);assert.deepEqual(f.slots.map(x=>[x.start,x.end]),[[ts('12:10'),ts('16:20')]]);assert.equal(f.totalMinutes,250);
});
test('one selected day is sufficient; old complete snapshots remain usable but provisional',()=>{
 const f=forecast({googleUpdatedAt:+now-3*24*60*M});assert.equal(f.status,'ready');assert.equal(f.from,day);assert.equal(f.through,day);assert.equal(f.workday.provisional,true);assert.equal(f.totalMinutes,250);
 const partial=forecast({googleCoverage:null,outlook:null});assert.equal(partial.status,'ready');assert.equal(partial.workday.provisional,true);
 const no=forecast({googleCoverage:null,outlook:null,events:[]});assert.equal(no.status,'partial');assert.equal(no.totalMinutes,null);assert.deepEqual(no.slots,[]);
});
test('fresh Google and Outlook are not provisional; missing Outlook coverage is explicit',()=>{
 assert.equal(forecast({outlook:{...outlook,updatedAt:now.toISOString()}}).workday.provisional,false);
 const f=forecast({outlook:{...outlook,window:{start:'2026-12-09',end:day}}});assert.equal(f.workday.provisional,true);assert.equal(f.workday.sources[1].covered,false);
});
test('all-day explicit vacation blocks; family reminder does not; Work takes precedence over Arbeit',()=>{
 assert.equal(forecast({events:[...own,all('Urlaub')]}).totalMinutes,0);
 const f=forecast({events:[e('Arbeit','08:30','15:30'),all('Nath bei Papa')],settings:{bufferMinutes:0}});assert.equal(f.totalMinutes,420);
});
test('multiple Work windows do not make lunch gap available; Work title is exact, Workshop blocks',()=>{
 const f=forecast({events:[e('Work','08:30','12:00'),e('Work','13:00','17:00'),e('Workshop','14:00','15:00')],settings:{bufferMinutes:0}});assert.deepEqual(f.slots.map(s=>[s.start,s.end]),[[ts('08:30'),ts('12:00')],[ts('13:00'),ts('14:00')],[ts('15:00'),ts('17:00')]]);
});
test('only own calendar events displayed; all-day reminders not conflicts; placement uses same day capacity',()=>{
 const f=forecast(),m=workdayModel237(state,f,day,own,now);assert.equal(m.freeMinutes,250);assert.ok(m.rows.some(r=>r.allDay&&!r.blocksTime));assert.ok(!m.rows.some(r=>r.title==='Work'||r.title==='Arbeit'||r.title==='Belegter Kalenderblock'));
 assert.equal(placeDayBlock(state,f,{taskId:'a',day,start:ts('13:00'),minutes:60},{now,idFactory:()=> 'b'}).length,1);
 for(const t of ['09:00','12:00','16:00','17:00'])assert.throws(()=>placeDayBlock(state,f,{taskId:'a',day,start:ts(t),minutes:60},{now,idFactory:()=> 'b'}));
});
test('calendar geometry uses independent overlap columns, hour grid, real event height, free drop zones',()=>{
 const cols=workdayColumns238([{start:0,end:10},{start:5,end:15},{start:20,end:30}]);assert.deepEqual(cols.map(x=>[x.column,x.columns]),[[0,2],[1,2],[0,1]]);
 const f=forecast(),m=workdayModel237(state,f,day,own,now),html=workdayMarkup237(state,m,{h:String,time:x=>new Date(x).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'}),duration:String,now,planning:true});
 for(const token of ['8 AM','9 AM','wd38-calendar','wd38-work-window','wd38-allday','wd38-free-zone','data-day-drop','height:108px','vorläufig','Kalender aktualisieren'])assert.ok(html.includes(token),token);
 assert.ok(!html.includes('hut: anwesend'));assert.ok(!html.includes('Belegter Kalenderblock'));
});
test('active entry uses selected-day context for model and placement',()=>{
 const source=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');assert.match(source,/workdayCapacity238\(\{day,/);assert.match(source,/function workday37Place[\s\S]*?context=workday38Context\(day\),\{forecast\}=context/);assert.match(source,/workdayModel237\(state,forecast,day,own,now,null,/);
});
