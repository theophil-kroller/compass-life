import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGarminSleepScoreRows,inspectHealthFiles,commitHealthImport,mergeNight204,recentGarminMissingDays} from '../client/src/health-import.js';
import {detectSmartImport,smartImportHubView} from '../client/src/smart-import-hub-v49.js';
import {importedHealthDashboard} from '../client/src/health-dashboard.js';

const dailyHeader=['Sleep Score 4 Weeks','Score','Resting Heart Rate','Body Battery','Pulse Ox','Respiration','HRV Status','Quality','Duration','Sleep Need','Bedtime','Wake Time'];
const dayRows=[dailyHeader,['2026-12-13','84','52','62','95.5','12.92','51','Good','9h 31min','7h 50min','1:50 AM','11:41 AM'],['2026-12-12','82','53','58','95.25','12.27','50','Good','9h 9min','9h 0min','12:04 AM','9:25 AM'],['2026-12-11','74','48','41','--','12.58','50','Fair','5h 18min','9h 0min','1:11 AM','6:31 AM']];

test('daily Sleep Score table imports dated sleep metrics even when SpO2 is absent, and keeps precision',()=>{
 const result=parseGarminSleepScoreRows(dayRows);
 assert.equal(result.recognized,true);
 assert.deepEqual(result.nights.map(x=>[x.day,x.sleepSpO2Mean]),[['2026-12-13',95.5],['2026-12-12',95.25],['2026-12-11',undefined]]);
 assert.equal(result.nights[0].sleepDurationMinutes,571);
 assert.equal(result.nights[0].sleepScore,84);
 assert.equal(result.nights[1].sleepDurationMinutes,549);
 assert.equal(result.nights[0].sleepRespirationMean,12.92);
});

test('one-day report imports mean and minimum; overlapping rounded means do not replace more precise daily values',()=>{
 const detail=[['Sleep Score 1 Day',''],['Date','2026-12-13'],['Avg SpO₂','96%'],['Lowest SpO2','92%'],['Avg Respiration','12 brpm'],['Avg Overnight Heart Rate','57 bpm']];
 const parsed=parseGarminSleepScoreRows(detail);
 assert.equal(parsed.nights[0].sleepSpO2Mean,96);
 assert.equal(parsed.nights[0].sleepSpO2Min,92);
 const merged=mergeNight204(parsed.nights[0],parseGarminSleepScoreRows(dayRows).nights[0]);
 assert.equal(merged.sleepSpO2Mean,95.5);
 assert.equal(merged.sleepSpO2Min,92);
});

test('weekly aggregate is recognized but not expanded into invented per-night SpO2 data',()=>{
 const rows=[['Date','Avg Score','Avg Quality','Avg Duration','Avg Sleep Need','Avg Bedtime','Avg Wake Time'],['Dec 7-13','75','Fair','7h 8min','8h 6min','12:53 AM','8:10 AM']];
 const result=parseGarminSleepScoreRows(rows);
 assert.equal(result.recognized,true);
 assert.equal(result.nights.length,0);
 assert.match(result.warning,/keine tagesgenauen SpO₂-Werte/);
});

test('Garmin Sleep files with numbered names route by content; weekly aggregates are informational, not import errors',async()=>{
 const daily='Sleep Score 7 Days,Score,Resting Heart Rate,Body Battery,Pulse Ox,Respiration,HRV Status,Quality,Duration,Sleep Need,Bedtime,Wake Time\n2026-12-13,84,52,62,95.5,12.92,51,Good,9h 31min,7h 50min,1:50 AM,11:41 AM\n2026-12-12,82,53,58,95.25,12.27,50,Good,9h 9min,9h 0min,12:04 AM,9:25 AM\n';
 const weekly='Date,Avg Score,Avg Quality,Avg Duration,Avg Sleep Need,Avg Bedtime,Avg Wake Time\nDec 7-13,75,Fair,7h 8min,8h 6min,12:53 AM,8:10 AM\n';
 const file=(name,text)=>{const bytes=Buffer.from(text);return {name,size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer};};
 assert.equal(detectSmartImport({name:'Sleep (11).csv',head:'\uFEFF'+daily}).kind,'health');
 const preview=await inspectHealthFiles([file('Sleep (11).csv',daily),file('Sleep (12).csv',weekly)]);
 assert.equal(preview.fileResults[0].status,'ok');assert.equal(preview.fileResults[1].status,'ok');
 assert.equal(preview.errors.length,0);assert.equal(preview.notices.length,1);
 assert.equal(preview.garminNights.length,2);
 const html=smartImportHubView({entries:[{kind:'health',name:'Sleep (11).csv'}],healthPreview:preview});
 assert.match(html,/9 h 31 min/);assert.match(html,/Sleep Score 84/);assert.match(html,/Hinweise, keine Importfehler/);
});

test('recent Garmin export hints list only completed candidate days within the rolling window',()=>{
 const rows=[{day:'2026-12-10'},{day:'2026-12-12'}];
 assert.deepEqual(recentGarminMissingDays(rows,'2026-12-13',14),['2026-12-11']);
});

test('historical backfill does not move last measurement date backwards; OMRON home context is preselected',()=>{
 const state={healthImports:{garminNights:[{day:'2026-12-13',sleepDurationMinutes:571}],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],fitdays:[]}};
 commitHealthImport(state,{garminNights:[{day:'2026-12-01',sleepDurationMinutes:400}],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],fitdays:[],bodyTape:[]});
 assert.equal(state.healthImports.lastImportedBySource.sleep.lastMeasurementDay,'2026-12-13');
 assert.equal(state.healthImports.lastImportedBySource.sleep.lastImportedRecords,1);
 const html=smartImportHubView({entries:[{kind:'omron',name:'bp.csv'}],healthPreview:{bp70:{added:1,skipped:0}}});
 assert.match(html,/<input type="checkbox" id="bp70-context" checked>/);
});

test('Sleep CSV flows through local health import and the existing dashboard shows the SpO2 series',async()=>{
 const csv='Sleep Score 4 Weeks,Score,Resting Heart Rate,Body Battery,Pulse Ox,Respiration,HRV Status,Quality,Duration,Sleep Need,Bedtime,Wake Time\n2026-12-13,84,52,62,95.5,12.92,51,Good,9h 31min,7h 50min,1:50 AM,11:41 AM\n';
 const bytes=Buffer.from(csv),file={name:'Sleep.csv',size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer};
 const preview=await inspectHealthFiles([file]);
 assert.equal(preview.fileResults[0].status,'ok');
 assert.equal(preview.garminNights[0].sleepSpO2Mean,95.5);
 const state={};commitHealthImport(state,preview);commitHealthImport(state,preview);
 assert.equal(state.healthImports.garminNights.length,1);
 assert.equal(state.healthImports.lastImportedBySource.sleep.lastMeasurementDay,'2026-12-13');
 assert.equal(state.healthImports.lastImportedBySource.sleep.spo2Nights,1);
 const html=importedHealthDashboard(state.healthImports,'all');
 assert.match(html,/Schlaf-SpO₂/);
 assert.match(html,/95,5/);
 assert.match(html,/9 h 31 min/);
 assert.match(html,/Sleep Score/);
});
