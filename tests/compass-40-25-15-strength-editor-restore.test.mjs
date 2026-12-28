import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {strengthInsightsView} from '../client/src/strength-insights-full-repair-v57759402511.js';
import {strengthPeriod} from '../client/src/strength-insights-v57728.js';
import {putStrengthAnnotation} from '../client/src/strength-editor-v57732.js';
const src=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const id='strength-csv|2026-10-28T23:47:00';
const start='2026-10-28T23:47:00';
const testState=()=>({healthImports:{garminSessions:[{source:'garmin-activities-csv',sport:19,activityType:'Strength',title:'Strength',start,day:'2026-10-28',durationMinutes:30.6,totalSets:null,totalReps:null}]}});

test('CSV-only training stays in the automatic import flow without a manual assignment panel',()=>{
 const state=testState(),before=structuredClone(state);
 const html=strengthInsightsView(state,{range:'28',today:'2026-10-29'});
 assert.match(html,/Krafttraining erkannt/);
 assert.doesNotMatch(html,/str732-editor|Übungen &amp; Gewichte nachtragen|str732-pending|data-action="str732-edit"/);
 assert.match(html,/str728-stats/);
 assert.doesNotMatch(html,/Original-FIT-Datei dieser Aktivität exportieren/);
 assert.deepEqual(state,before,'display must be read-only');
});

test('the muscle-map page does not open a second manual set editor',()=>{
 const html=strengthInsightsView(testState(),{range:'28',today:'2026-10-29',editingId:id});
 assert.doesNotMatch(html,/id="str732-form"|str732-add-set|Übungen speichern und Muskelkarte aktualisieren/);
 assert.match(html,/str740-svg.*data-anatomy-view="front"/);
 assert.match(html,/str740-svg.*data-anatomy-view="back"/);
});

test('confirmed CSV annotation updates muscle model, no duplicated workout or original changes',()=>{
 const state=testState(), original=structuredClone(state.healthImports);
 const data=[{exerciseId:'bench',reps:'12',weightKg:'25'},{exerciseId:'barbell-row',reps:'10',weightKg:'30'}];
 putStrengthAnnotation(state,{sessionId:id,start,sets:data});
 const x=strengthPeriod(state,{range:'28',today:'2026-10-29'});
 assert.equal(x.sessions.length,1);
 assert.equal(x.knownSets,2);
 assert.equal(x.activeSets,2);
 assert.equal(x.volumeKg,600);
 assert.equal(x.sessions[0].summaryOnly,false);
 assert.deepEqual(state.healthImports,original);
 const html=strengthInsightsView(state,{range:'28',today:'2026-10-29'});
 assert.match(html,/Übungen unbekannt/);
 assert.doesNotMatch(html,/str732-form/);
 assert.match(html,/Vorder- und Rückseite gleichzeitig/);
 putStrengthAnnotation(state,{sessionId:id,start,sets:[{exerciseId:'bench',reps:12,weightKg:27.5}]});
 assert.equal(state.strengthJournal.annotations.length,1,'repeat save updates rather than duplicates');
 assert.equal(strengthPeriod(state,{range:'28',today:'2026-10-29'}).sessions.length,1);
});

test('the full-source repair keeps the muscle map free of manual-editor injection',()=>{
 const renderer=readFileSync(new URL('../client/src/strength-insights-full-repair-v57759402511.js',import.meta.url),'utf8');
 assert.match(src,/import \{strengthInsightsView\} from '\.\/strength-insights-full-repair-v57759402511\.js'/);
 assert.doesNotMatch(renderer,/strengthEditorView|str732-editor|str732-session-pencil/);
 assert.match(renderer,/guidedWeightCorrectionView122\(state,\{garminSessions:period\.sessions\}\)/);
});
