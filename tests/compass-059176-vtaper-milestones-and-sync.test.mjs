import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeBodyTapeJournal76} from '../client/src/body-tape-sync-v059176.js';
import {mergeJournalData} from '../client/src/personal-journal-v5692.js';
import {bodyMeasurementObservations} from '../client/src/body-measurements-v05918.js';
import {vtaperOverviewHtml141,vtaperOverviewModel141,vtaperOrientationHistory76,VTAPER_ORIENTATION_BANDS75} from '../client/src/vtaper-overview-v059141.js';
const at=day=>`${day}T09:00:00.000Z`;
const meas=(day,region,value,id)=>({id,at:at(day),day,source:'fitdays-plus',method:'smart-tape',protocol:'morning',regionId:region,valueCm:value,qualityStatus:'confirmed',updatedAt:at(day)});
const first=[meas('2026-11-19','shoulder',118,'s19'),meas('2026-11-19','waist',96,'w19')];
const later=[meas('2026-11-28','shoulder',119,'s28'),meas('2026-11-28','waist',95,'w28'),meas('2026-11-29','shoulder',120,'s29'),meas('2026-11-29','waist',93,'w29')];
const toTape=state=>({series:['shoulder','waist'].map(id=>({id,points:bodyMeasurementObservations(state).filter(x=>x.regionId===id)}))});
test('every complete measurement renders a marker, including golden start-star and the latest indicator',()=>{
 const m=vtaperOverviewModel141(toTape({nutritionJournal:{bodyMeasures88:[...first,...later]}}));
 const html=vtaperOverviewHtml141(m);
 assert.equal(m.daySessions.length,3);
 assert.equal((html.match(/class="vt176-start-star"/g)||[]).length,1);
 assert.equal((html.match(/class="vt176-history-dot"/g)||[]).length,1);
 assert.equal((html.match(/class="vt175-marker"/g)||[]).length,1);
 assert.match(html,/Start · <strong>1,229/);
 assert.match(html,/Aktuell · <strong>1,290/);
 assert.match(html,/19\.11\.2026/);
 assert.match(html,/28\.11\.2026/);
 assert.match(html,/29\.11\.2026/);
 assert.doesNotMatch(html,/Wie sind diese Bereiche zu verstehen\?/);
 assert.match(html,/Die erste V-Kontur|Deine V-Form wird erkennbarer/);
});
test('motivational descriptions exist for each band without guaranteeing observers or muscle growth',()=>{
 assert.equal(VTAPER_ORIENTATION_BANDS75.length,5);
 assert.ok(VTAPER_ORIENTATION_BANDS75.every(x=>x.stage&&x.message&&x.message.length>40));
 const m=vtaperOverviewModel141(toTape({nutritionJournal:{bodyMeasures88:[...first,...later]}}));
 const html=vtaperOverviewHtml141(m);
 assert.match(html,/Optische Wirkung hängt auch von Körperfett, Haltung und Kleidung ab/);
 assert.doesNotMatch(html,/medizinisch validiert/);
});
test('a single check-in has one start star and one current pointer, but no invented interim markers',()=>{
 const m=vtaperOverviewModel141(toTape({nutritionJournal:{bodyMeasures88:first}}));
 const html=vtaperOverviewHtml141(m);
 assert.match(html,/class="vt176-start-star"/);
 assert.doesNotMatch(html,/class="vt176-history-dot"/);
 assert.match(html,/class="vt175-marker"/);
});
test('all orientation percentages use measured ratios on a common scale, preserving time order',()=>{
 const sessions=[{day:'2026-11-19',values:{shoulder:118,waist:96}}, {day:'2026-11-28',values:{shoulder:119,waist:95}}, {day:'2026-11-29',values:{shoulder:120,waist:93}}];
 const points=vtaperOrientationHistory76(sessions);
 assert.deepEqual(points.map(x=>x.kind),['start','intermediate','current']);
 assert.ok(points[0].pct<points[1].pct&&points[1].pct<points[2].pct);
 const earlier={...sessions[1],day:'2026-11-18'};
 assert.equal(vtaperOrientationHistory76([sessions[2],sessions[0],earlier])[0].day,'2026-11-18');
});
test('same check-in imported on both devices with different IDs is deduplicated and 29.11 survives',()=>{
 const duplicate=[meas('2026-11-19','shoulder',118,'phone-s19'),meas('2026-11-19','waist',96,'phone-w19')];
 const a=mergeBodyTapeJournal76([...first,...later],[...duplicate]);
 const b=mergeBodyTapeJournal76([...duplicate],[...first,...later]);
 assert.equal(a.length,6);
 assert.deepEqual(a,b);
 assert.equal(a.at(-1).day,'2026-11-29');
 const merged=mergeJournalData({nutritionJournal:{bodyMeasures88:[...first,...later]}},{nutritionJournal:{bodyMeasures88:duplicate}});
 const both=toTape({nutritionJournal:merged.nutritionJournal});
 const m=vtaperOverviewModel141(both);
 assert.equal(m.total.last.day,'2026-11-29');
 assert.equal(m.daySessions.length,3);
});
test('independent measurements on different times are retained, not combined into fictitious pairs',()=>{
 const a=meas('2026-11-28','shoulder',118,'s28x');a.at='2026-11-28T08:00:00.000Z';
 const b=meas('2026-11-28','waist',91,'w28x');b.at='2026-11-28T12:00:00.000Z';
 const result=mergeBodyTapeJournal76([a],[b]);
 assert.equal(result.length,2);
 const m=vtaperOverviewModel141(toTape({nutritionJournal:{bodyMeasures88:result}}));
 assert.equal(m.daySessions.length,0);
});
test('live view leads with sync status; no hidden old measurement issue and urgent scheduling',()=>{
 const src=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(src,/insightTab==='body'\?journalSyncPanel\(\)\+vtaperOverviewHtml141/);
 assert.match(src,/Neuester Messtag auf diesem Gerät/);
 assert.match(src,/Cloud zuletzt bestätigt/);
 assert.match(src,/scheduleJournalSync\(isBodyOrWorkout\|\|JSON\.stringify\(previous\?\.healthspan191\)!==JSON\.stringify\(state\.healthspan191\)\?0:12000\)/);
 assert.match(src,/data-action="str742-sync-now"/);
});
