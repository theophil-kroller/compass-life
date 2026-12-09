import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {preparationHints226,preparationStatus226,preparationHost226,preparationGroup226,preparationCount226,preparationColumn227} from '../client/src/preparation-v059226.js';
import {todayTopToolbar59} from '../client/src/today-clarity-v059159.js';
import {calendarSource218,calendarSyncMarkup218} from '../client/src/calendar-sync-v059218.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
// Execute the actual Today folding branch with deterministic rendering dependencies.
const start=main.indexOf('   const folded=state?.uiPreferences?.todayTopCollapsed59===true;');
const end=main.indexOf("   performanceTrace.end('Heute: Familien- und Geburtstagsradar'",start);
assert.ok(start>0&&end>start);
const branch=main.slice(start,end);
function render(folded){
 let calls=0;
 const result=runInNewContext(branch+'\ncontent;',{
 tab:'today',state:{uiPreferences:{todayTopCollapsed59:folded}}, content:'<main>Aufgaben und Termine</main>',core259FamilyKey:'',
 todayTopToolbar59,preparationHints226,preparationStatus226,preparationHost226,preparationGroup226,preparationCount226,preparationColumn227,prep226Open:new Set(),proactiveTodayHints216:()=>[],selectedDay:'2026-12-07',todayEarlyWarningHost214:()=>'<section>Health warning</section>',rollingPanel224:()=>'<section>Rolling</section>',calendarStatusMarkup218:(system,compact)=>{calls++;return calendarSyncMarkup218(calendarSource218(),calendarSource218(),{googleAuthorized:true,outlookConfigured:true,system,compact});},
 performanceTrace:{start:()=>0,end:()=>{}},eventAppearance:()=>({}),todayBirthdayHighlights:()=>[],calendarBirthdayCandidates:()=>[],calendarEvents:[],familyNow:'2026-12-07',familyPeople:{},
 core259FamilyKeyNow:()=> 'key',core259FamilyCache:{peek:()=>'<section>Familie</section>'},teachingRadarPanel:()=>'<section>Lehre</section>',teachingRadarEntries:()=>[],todayBirthdayPanel:()=>'<section>Geburtstage</section>',todayMensaMarkup:'<section>Mensa</section>'
 });return {html:result,calls};
}
test('collapsed Today keeps only toolbar calendar actions and tasks, no preparation columns',()=>{const {html,calls}=render(true);assert.equal(calls,1);assert.match(html,/aria-expanded="false"/);assert.match(html,/Einblenden/);assert.match(html,/<div id="today59-top-content" hidden><\/div><main>/);assert.match(html,/cs228-icons/);assert.match(html,/calendar-refresh/);assert.match(html,/calendar218-outlook-now/);assert.doesNotMatch(html,/data-prep227-column/);assert.match(html,/Aufgaben und Termine/);});
test('expanded Today renders two preparation columns and one pair of independent toolbar actions',()=>{const {html,calls}=render(false);assert.equal(calls,1);assert.match(html,/aria-expanded="true"/);assert.match(html,/Ausblenden/);const inner=html.slice(html.indexOf('<div id="today59-top-content"'),html.indexOf('<main>'));for(const s of ['Lehre','Familie','Mensa'])assert.ok(inner.includes(s),s);assert.doesNotMatch(inner,/cs228-icons/);assert.equal((html.match(/data-prep227-column=/g)||[]).length,2);assert.equal((html.match(/aria-label="Kalender-Synchronisierung"/g)||[]).length,1);});
test('reopening reads fresh status, keeps saved fold preference and System access independent of Today',()=>{assert.match(todayTopToolbar59(true),/Kalender · Lehre/);assert.equal(render(false).calls,1);assert.equal(render(true).calls,1);assert.equal(render(false).calls,1);assert.match(main,/s\.uiPreferences\.todayTopCollapsed59=s\.uiPreferences\.todayTopCollapsed59!==true/);assert.match(main,/\$\{calendarStatusMarkup218\(true\)\}/);const schedule=main.slice(main.indexOf('function resumeCalendars218(){'),main.indexOf('function paintOutlook219(){'));assert.match(schedule,/fetchCalendar\(\)/);assert.match(schedule,/outlook61Refresh\(true\)/);assert.doesNotMatch(schedule,/todayTopCollapsed59|today59-top-content/);});
