import test from 'node:test';
import assert from 'node:assert/strict';
import {annualCoverage86} from '../client/src/annual-coverage-v059186.js';
import {annualSetupView,annualDocument} from '../client/src/life-annual-v577594019.js';
const shift=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const end='2026-12-05';
const logged=(start,count)=>({nutritionJournal:{entries:Array.from({length:count},(_,i)=>({at:shift(start,i)+'T12:00:00',foodId:'apple'}))}});
test('yearly gate blocks sparse data in picker and generated report',()=>{
 const s=logged('2026-12-01',5),g=annualCoverage86(s,end);
 assert.equal(g.eligible,false);assert.equal(g.days,5);
 const html=annualSetupView(s,{period:'year',now:end});
 assert.match(html,/value="year"[^>]*disabled/);assert.match(html,/Jahresreport noch gesperrt/);
 assert.throws(()=>annualDocument(s,{period:'year',now:end}),/Jahresreport gesperrt/);
});
test('sufficient year evidence unlocks year report while repeated rows are not new dates',()=>{
 const start=shift(end,-364),s=logged(start,305);
 s.workTime={days:s.nutritionJournal.entries.map(x=>({day:x.at.slice(0,10),hours:8}))};
 s.healthImports={garminNights:s.nutritionJournal.entries.map(x=>({day:x.at.slice(0,10),sleepMinutes:420}))};
 assert.equal(annualCoverage86(s,end).days,305);
 assert.equal(annualCoverage86(s,end).eligible,false,'last month missing');
 s.nutritionJournal.entries.push(...Array.from({length:30},(_,i)=>({at:shift(end,-i)+'T10:00:00'})));
 assert.equal(annualCoverage86(s,end).eligible,true);
 assert.doesNotMatch(annualSetupView(s,{period:'year',now:end}),/value="year"[^>]*disabled/);
});
test('one old entry and 299 same-day rows cannot unlock a year',()=>{
 const s={nutritionJournal:{entries:[{at:shift(end,-364)}]},financeTransactions:[{day:end,flow:'expense'}],workTime:{days:Array.from({length:299},()=>({day:end,hours:1}))}};
 const g=annualCoverage86(s,end);assert.equal(g.days,2);assert.equal(g.eligible,false);
});
