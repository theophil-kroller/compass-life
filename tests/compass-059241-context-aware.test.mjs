import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mensaTodayTimeOpen41,ukoAutoVisible41,ukoExpiry41} from '../client/src/today-context-v059241.js';
import {mensaTodayButton,logMensaMeal,mensaConsumed} from '../client/src/mensa-journal-v57759402512.js';
import {installMensaSeed} from '../client/src/mensa-catalog-v57759402512.js';
import {ukoAgendaMarkup228,ukoHistoryMarkup232,agendaRows228,meetingContext228} from '../client/src/contextual-productivity-v059228.js';
const d='2026-12-10',later='2026-12-17';
const event={id:'uko',summary:'UKO',start:{dateTime:d+'T10:00:00+01:00'},end:{dateTime:d+'T11:00:00+01:00'}};
const ts=s=>Date.parse(s);
const dt=s=>new Date(s);
test('Mensa cutoff uses Vienna time in winter and summer, exactly at 15:00',()=>{
 for(const [before,after] of [['2026-12-10T13:59:59.999Z','2026-12-10T14:00:00Z'],['2026-07-09T12:59:59.999Z','2026-07-09T13:00:00Z']]){
  assert.equal(mensaTodayTimeOpen41(dt(before)),true);assert.equal(mensaTodayTimeOpen41(dt(after)),false);
 }
 assert.equal(mensaTodayTimeOpen41(dt('invalid')),false);
});
test('Mensa quick log, consumed state and missing-menu reminder all respect cutoff; journal unchanged',()=>{
 const s={nutritionJournal:{entries:[],customFoods:[]}};installMensaSeed(s);
 const before=dt('2026-10-29T13:59:59Z'),after=dt('2026-10-29T14:00:00Z');
 assert.match(mensaTodayButton(s,before),/mensa-eat-today/);assert.equal(mensaTodayButton(s,after),'');
 logMensaMeal(s,'2026-10-29',before.toISOString());const snapshot=structuredClone(s);
 assert.match(mensaTodayButton(s,before),/is-consumed/);assert.match(mensaTodayButton(s,before),/Bereits als gegessen erfasst/);
 assert.doesNotMatch(mensaTodayButton(s,before),/mensa-eat-today/);assert.equal(mensaTodayButton(s,after),'');
 assert.ok(mensaConsumed(s,'2026-10-29'));assert.deepEqual(s,snapshot);
 assert.match(mensaTodayButton({},dt('2026-12-10T13:59:59Z')),/Menü anzeigen/);assert.equal(mensaTodayButton({},dt('2026-12-10T14:00:00Z')),'');
 assert.equal(mensaTodayButton({},dt('2026-12-12T10:00:00Z')),'');assert.equal(mensaTodayButton({},dt('2026-12-08T10:00:00Z')),'');
});
test('UKO remains visible before, during and until 60 minutes after the actual calendar end',()=>{
 assert.equal(ukoExpiry41(event),ts(d+'T12:00:00+01:00'));
 for(const time of ['08:00:00','10:30:00','11:59:59.999'])assert.equal(ukoAutoVisible41(event,d,d,ts(d+'T'+time+'+01:00')),true);
 assert.equal(ukoAutoVisible41(event,d,d,ts(d+'T12:00:00+01:00')),false);
 assert.equal(ukoAutoVisible41(event,d,later,ts(later+'T08:00:00+01:00')),false);
 assert.equal(ukoAutoVisible41(event,d,'2026-12-09',ts('2026-12-09T12:00:00+01:00')),true);
 const utc={...event,end:{dateTime:d+'T10:00:00Z'}};assert.equal(ukoExpiry41(utc),ukoExpiry41(event));
});
test('UKO with missing, all-day or invalid end does not invent an expiry; cancelled and past meetings are not promoted',()=>{
 for(const e of [{...event,end:undefined},{...event,end:{dateTime:'invalid'}},{...event,end:{dateTime:d+'T09:00:00+01:00'}},{...event,start:{date:d},end:{date:'2026-12-11'}}]){
  assert.equal(ukoExpiry41(e),null);assert.equal(ukoAutoVisible41(e,d,d,ts(d+'T20:00:00+01:00')),true);assert.equal(ukoAutoVisible41(e,d,later),false);
 }
 assert.equal(ukoAutoVisible41({...event,status:'cancelled'},d,d),false);assert.equal(ukoAutoVisible41(null,d,d),false);
});
test('manual UKO agenda stays accessible, history and open points carry forward without data changes',()=>{
 const t={id:'point',title:'Offener Punkt',note:'Notiz',tags:['uko'],contextTags:meetingContext228({},d),completed:false,archived:false};const s={tasks:{point:t}},before=structuredClone(s);
 const manual=ukoAgendaMarkup228(s,event,d,d,undefined,null,{manual:true});
 assert.match(manual,/data-uko-mode41="manual"/);assert.match(manual,/data-action="uko41-close"/);assert.match(manual,/Offener Punkt/);
 const auto=ukoAgendaMarkup228(s,event,d,d,undefined,null,{manual:false});assert.match(auto,/data-uko-mode41="auto"/);assert.doesNotMatch(auto,/uko41-close/);
 assert.match(ukoHistoryMarkup232(s),/Offener Punkt/);assert.equal(agendaRows228(s,later,d)[0].id,'point');assert.deepEqual(s,before);
});
test('production Today wires time gates, foreground refresh, explicit reopen and history; release version consistent',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/todayUkoVisible41\(day,event\)\?ukoAgendaMarkup228/);assert.match(main,/!todayUkoVisible41\(day\)\?ukoHistoryMarkup232/);
 assert.match(main,/setInterval\(refreshTodayContext41,10000\)/);assert.match(main,/visibilitychange',refreshTodayContext41/);
 assert.match(main,/mensaTodayTimeOpen41\(\)\)app.querySelector\('\.mensa-today-slot'\)\?\.remove\(\)/);
 assert.match(main,/editDraftGuard.shouldDefer\(true\)\)return/);assert.match(main,/if\(action==='uko41-close'\)/);
 assert.match(main,/workday37Active\|\|!ukoAutoVisible41\(event,selectedDay,localDate\(\)\)/);
 const release=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version;assert.equal(JSON.parse(readFileSync(new URL('../client/package.json',import.meta.url))).version,release);
 assert.ok(readFileSync(new URL('../client/src/compass-release-v57759402519.js',import.meta.url),'utf8').includes(`COMPASS_VISIBLE_RELEASE='${release}'`));assert.ok(main.includes(`COMPASS_CLIENT_VERSION='${release}'`));
});
