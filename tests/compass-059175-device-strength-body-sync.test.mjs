import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeGuidedSessions75} from '../client/src/strength-guided-merge-v059175.js';
import {mergeJournalData} from '../client/src/personal-journal-v5692.js';
import {vtaperOverviewModel141,vtaperOverviewHtml141,vtaperUnpairedDays75} from '../client/src/vtaper-overview-v059141.js';
const base={id:'phone-workout-28',source:'compass-guided-v5920',startedAt:'2026-11-28T23:51:00Z',updatedAt:'2026-11-29T00:14:00Z',completed:true,exercises:[{exerciseId:'dumbbell-row',title:'Rudern',confirmedSets:[{setNumber:1,confirmed:true,reps:12,weightKg:12,completedAt:'2026-11-28T23:55:00Z',updatedAt:'2026-11-28T23:55:00Z'},{setNumber:2,confirmed:true,reps:11,weightKg:12,completedAt:'2026-11-29T00:02:00Z',updatedAt:'2026-11-29T00:02:00Z'}]},{exerciseId:'lateral-raise',confirmedSets:[{setNumber:1,confirmed:true,reps:10,weightKg:7,completedAt:'2026-11-29T00:12:00Z'}]}]};
const stale={...structuredClone(base),updatedAt:'2026-11-28T23:58:00Z',completed:false,finishedAt:null,exercises:[{...base.exercises[0],confirmedSets:[base.exercises[0].confirmedSets[0]]},{exerciseId:'lateral-raise',confirmedSets:[]}]};
test('never lose a confirmed set when an old laptop snapshot merges into a phone workout',()=>{
 const out=mergeGuidedSessions75([base],[stale]);
 assert.equal(out.length,1);assert.equal(out[0].exercises.length,2);
 assert.equal(out[0].exercises[0].confirmedSets.length,2);
 assert.equal(out[0].exercises[1].confirmedSets.length,1);
 assert.equal(out[0].completed,true);
 assert.deepEqual(mergeGuidedSessions75([stale],[base]),out);
});
test('a later corrected weight wins but an older non-confirmed placeholder never unconfirms',()=>{
 const revised=structuredClone(base);revised.updatedAt='2026-11-29T01:00:00Z';revised.exercises[0].confirmedSets[0].weightKg=13;revised.exercises[0].confirmedSets[0].updatedAt='2026-11-29T01:00:00Z';
 const pending=structuredClone(stale);pending.exercises[0].confirmedSets[0]={setNumber:1,confirmed:false,weightKg:null};
 const out=mergeGuidedSessions75([pending],[revised])[0];
 assert.equal(out.exercises[0].confirmedSets[0].weightKg,13);
 assert.equal(out.exercises[0].confirmedSets[0].confirmed,true);
});
test('journal merge preserves guided sets and joins separate device IDs',()=>{
 const another={...base,id:'laptop-workout-29',exercises:[{exerciseId:'bench',confirmedSets:[{setNumber:1,confirmed:true,reps:9}]}]};
 const merge=mergeJournalData({strengthGuidedSessions:[stale]},{strengthGuidedSessions:[base,another]});
 assert.equal(merge.strengthGuidedSessions.length,2);
 assert.equal(merge.strengthGuidedSessions.find(x=>x.id===base.id).exercises[0].confirmedSets.length,2);
});
test('single incomplete Smart-Tape check-in reports exact missing region instead of silently dropping day',()=>{
 const tape={series:[{id:'shoulder',points:[{day:'2026-11-19',at:'2026-11-19T10:00:00Z',valueCm:120,source:'fitdays-plus'},{day:'2026-11-29',at:'2026-11-29T10:00:00Z',valueCm:122,source:'fitdays-plus'}]},{id:'waist',points:[{day:'2026-11-19',at:'2026-11-19T10:00:00Z',valueCm:90,source:'fitdays-plus'},{day:'2026-11-28',at:'2026-11-28T10:00:00Z',valueCm:88,source:'fitdays-plus'},{day:'2026-11-29',at:'2026-11-29T10:00:00Z',valueCm:88,source:'fitdays-plus'}]}]};
 const m=vtaperOverviewModel141(tape),html=vtaperOverviewHtml141(m);
 assert.equal(m.total.first.day,'2026-11-19');assert.equal(m.total.last.day,'2026-11-29');
 assert.equal(m.unpairedDays.length,1);assert.equal(m.unpairedDays[0].day,'2026-11-28');
 assert.match(m.unpairedDays[0].reason,/Schultern fehlen/);
 assert.match(html,/28\.11\.2026/);assert.match(html,/ohne vollständigen V-Taper-Vergleich/);
});
test('two separately timed same-day measurements are not falsely combined',()=>{
 const tape={series:[{id:'shoulder',points:[{day:'2026-11-28',at:'2026-11-28T08:00:00Z',valueCm:122,source:'fitdays-plus',method:'smart-tape'}]},{id:'waist',points:[{day:'2026-11-28',at:'2026-11-28T17:00:00Z',valueCm:86,source:'fitdays-plus',method:'smart-tape'}]}]};
 const reason=vtaperUnpairedDays75(tape)[0].reason;
 assert.match(reason,/nicht als derselbe Messzeitpunkt/);
});
test('real full app offers explicit diagnostics, first-party journal sync and saved-session prompt',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/Training & Smart Tape/);
 assert.match(main,/journalSyncStatus==='ok'/);
 assert.match(main,/Cloud zuletzt bestätigt/);
 assert.match(main,/data-action="str742-sync-now"/);
 assert.match(main,/if\(insightTab==='body'\|\|insightTab==='strength'\)queueMicrotask\(automaticJournalResume743\)/);
 assert.match(main,/strengthInsightsView\(state,\{range:strengthRange728/);
});
