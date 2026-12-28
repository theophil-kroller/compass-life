import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {zipSync,strToU8} from 'fflate';
import {isGarminStrengthActivityCsv,parseGarminStrengthActivityCsv,matchGarminStrengthActivityCsv,matchGarminStrengthActivityCsvBatch,attachGarminStrengthActivityCsv} from '../client/src/garmin-strength-activity-csv-v059135.js';
import {parseGarminActivitiesCsv} from '../client/src/garmin-activities-csv.js';
import {detectSmartImport,garminArchivesForStrengthDetails} from '../client/src/smart-import-hub-v49.js';
import {strengthPeriod} from '../client/src/strength-insights-v57728.js';
import {dataSyncCenterMarkup123} from '../client/src/data-sync-center-v059123.js';
import {mergeStrengthImports} from '../client/src/garmin-strength-v57728.js';
import {inspectHealthFiles,commitHealthImport,garminActivityIdFromFilename} from '../client/src/health-import.js';
import {canonicalGarminExercise92} from '../client/src/strength-editor-v57732.js';

const sample='"Set","Exercise Name","Time","Rest","Reps","Weight","Volume","Reps in Reserve"\n"1","Lateral Raise","0:55.5","2:15.0","16","7","112","2"\n"2","Lateral Raise","3:48.4","0:34.8","15","7","105"\n"3","Choose an Exercise","0:06.8","0:38.3","12","--","--"\n"4","Row","1:02.9","4:25.9","12","14","168"\n"5","Push-up","0:57.5","2:45.9","12","Bodyweight","Bodyweight"\n';
test('Garmin detail CSV reads each set, repeats, numeric load, volume, timing and activity id',()=>{
 assert.equal(isGarminStrengthActivityCsv(sample),true);
 const parsed=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 assert.equal(parsed.activityId,'25502525625');assert.equal(parsed.activeSets,5);
 assert.equal(parseGarminStrengthActivityCsv(sample,'activity_25502525625 (1).csv').activityId,'25502525625');assert.equal(parsed.reportedReps,67);
 assert.equal(parsed.sets[0].exercise,'Lateral Raise');assert.equal(parsed.sets[0].reps,16);assert.equal(parsed.sets[0].weightKg,7);assert.equal(parsed.sets[0].volume,112);assert.equal(parsed.sets[0].rir,2);assert.equal(parsed.sets[0].timeSeconds,55.5);
 assert.equal(parsed.sets[2].identified,false);assert.equal(parsed.sets[2].weightKg,null);assert.equal(parsed.sets[4].weightLabel,'Bodyweight');
});
test('detailed CSV attaches only to the matching Garmin activity id',()=>{
 const detail=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 const start='2026-12-27T09:00:00';
 const [activity]=parseGarminActivitiesCsv(`"Activity Type","Date","Title","Time","Distance","Activity ID"\n"Strength Training","2026-12-27 09:00:00","Strength","00:30:00","0","25502525625"`);
 const matched=matchGarminStrengthActivityCsv(detail,[activity]);assert.equal(matched.day,'2026-12-27');assert.equal(matched.start,start);assert.equal(matched.sets.length,5);
 assert.equal(matchGarminStrengthActivityCsv(detail,[{...activity,activityId:'other'}]),null);
 assert.equal(matchGarminStrengthActivityCsv(detail,[]),null);
});
test('detailed CSV matches normalized numeric IDs saved in older FIT sessions',()=>{
 const detail=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 const session={id:'strength|2026-12-27T09:00:00',activityId:'25502525625.0',start:'2026-12-27T09:00:00',day:'2026-12-27',source:'garmin-fit-strength'};
 const matched=matchGarminStrengthActivityCsvBatch([{fileName:'activity_25502525625.csv',detail}],[],[session]);
 assert.equal(matched.unmatched.length,0);assert.equal(matched.matched[0].start,session.start);
 assert.equal(matched.matched[0].activityId,'25502525625');
});
test('older summaries without saved Activity IDs recover a complete one-to-one batch by Garmin ID chronology',()=>{
 const ids=['25480106720','25480515239','25502525625','25527356592'];
 const starts=['2026-12-22T23:48:00','2026-12-23T08:47:00','2026-12-25T15:22:00','2026-12-28T00:05:00'];
 const details=ids.map((activityId,i)=>({fileName:`activity_${activityId}.csv`,detail:{activityId,sets:[{setNumber:1,exercise:`Übung ${i+1}`,reps:12,weightKg:7}],reportedReps:12}}));
 const summaries=starts.map((start,i)=>({id:`old-summary-${i}`,start,day:start.slice(0,10),sport:19,source:'garmin-activities-csv'}));
 const linked=matchGarminStrengthActivityCsvBatch(details,summaries);
 assert.equal(linked.unmatched.length,0);assert.deepEqual(linked.matched.map(x=>[x.day,x.activityIdRecoveredByOrder]),starts.map((x,i)=>[x.slice(0,10),true]));
 const ambiguous=matchGarminStrengthActivityCsvBatch(details,summaries.slice(0,3));assert.equal(ambiguous.matched.length,0);assert.equal(ambiguous.unmatched.length,4);
 const sameTimeFitRows=starts.map((start,i)=>({id:`strength|${start}`,start,day:start.slice(0,10),sets:[],source:'garmin-fit-strength'}));
 const complementary=matchGarminStrengthActivityCsvBatch(details,summaries,sameTimeFitRows);
 assert.equal(complementary.matched.length,4,'an existing summary-only FIT session must be enrichable by detail CSV');
 const legacyIds=summaries.map((s,i)=>({...s,activityId:`legacy-${i}`}));
 const recovered=matchGarminStrengthActivityCsvBatch(details,legacyIds);
 assert.equal(recovered.matched.length,4,'a differently formatted legacy Activity ID must not exclude an otherwise unique CSV summary batch');
});
test('four legacy FIT placeholders auto-match four chronological activity IDs and collapse a duplicate export',()=>{
 const csv=(exercise,weight)=>`"Set","Exercise Name","Time","Rest","Reps","Weight","Volume"\n"1","${exercise}","0:55.5","2:15.0","12","${weight}","${weight==='--'?'--':'84 kg'}"\n"2","${exercise}","0:55.5","2:15.0","12","${weight}","${weight==='--'?'--':'84 kg'}"\n"3","${exercise}","0:55.5","2:15.0","12","${weight}","${weight==='--'?'--':'84 kg'}"\n`;
 const ids=['25480106720','25480515239','25502525625','25527356592'];
 const details=ids.map(id=>({fileName:`activity_${id}.csv`,detail:parseGarminStrengthActivityCsv(csv('Lateral Raise','7 kg'),`activity_${id}.csv`)}));
 details.push({fileName:'activity_25502525625 (1).csv',detail:parseGarminStrengthActivityCsv(csv('Choose an Exercise','--'),'activity_25502525625 (1).csv')});
 const days=['2026-12-22','2026-12-23','2026-12-25','2026-12-28'];
 const placeholders=days.map((day,i)=>({id:`fit|${day}`,day,start:`${day}T08:00:00.000Z`,source:'garmin-fit-strength',sets:[]}));
 const result=matchGarminStrengthActivityCsvBatch(details,[],placeholders);
 assert.equal(result.unmatched.length,0);assert.equal(result.matched.length,5,'both source files for one activity are accepted');
 const unique=[...new Map(result.matched.map(row=>[row.id,row])).values()].sort((a,b)=>a.start.localeCompare(b.start));
 assert.deepEqual(unique.map(row=>row.day),days);assert.equal(unique.length,4);
 const duplicateWorkout=unique.find(row=>row.activityId==='25502525625');
 assert.equal(duplicateWorkout.sets.length,3);assert.equal(duplicateWorkout.sets[0].weightKg,7);assert.equal(duplicateWorkout.sets[0].exercise,'Lateral Raise');
});
test('four detailed Garmin CSVs fill four already-saved summary-only Coach history days automatically',async()=>{
 const ids=['25480106720','25480515239','25502525625','25527356592'];
 const starts=['2026-12-22T23:48:00','2026-12-23T08:47:00','2026-12-25T15:22:00','2026-12-28T00:05:00'];
 const names=[['Incline Reverse Fly','Alternating Dumbbell Row'],['Kneeling Ab Wheel','Dumbbell Lateral Raise'],['Dumbbell Floor Press','Alternating Dumbbell Biceps Curl'],['Overhead Dumbbell Triceps Extension','Lateral Raise']];
 const csv=(i)=>`"Set","Exercise Name","Time","Rest","Reps","Weight","Volume"\n${names[i].map((name,n)=>`"${n+1}","${name}","1:00","1:00","12","7 kg","84 kg"`).join('\n')}`;
 const files=ids.map((id,i)=>new File([csv(i)],`activity_${id}.csv`,{type:'text/csv'}));
 const summaries=starts.map((start,i)=>({id:`old-summary-${i}`,activityId:`legacy-${i}`,start,day:start.slice(0,10),sport:19,source:'garmin-activities-csv'}));
 const occupied=starts.map(start=>({id:`strength|${start}`,start,day:start.slice(0,10),source:'garmin-fit-strength',sets:[]}));
 const preview=await inspectHealthFiles(files,{existingSessions:summaries,existingStrength:occupied});
 assert.deepEqual(preview.errors,[]);assert.deepEqual(preview.notices,[]);assert.equal(preview.garminStrength.length,4);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:summaries,garminStrength:[]}};
 commitHealthImport(state,preview);
 const model=strengthPeriod(state,{range:'all',today:'2026-12-28'});
 assert.equal(model.sessions.length,4);assert.equal(model.events.length,8);assert.equal(model.knownSets,8);assert.equal(model.events[0].weightKg,7);
 assert.deepEqual(model.sessions.map(x=>x.day),starts.map(x=>x.slice(0,10)));
});
test('the four provided Garmin detail exports enrich saved FIT sessions and appear in Coach history',{skip:!existsSync(new URL('../../upload/activity_25480106720.csv',import.meta.url))},async()=>{
 const root=new URL('../../upload/',import.meta.url);
 const files=[
  ['activity_25480106720.csv','2026-12-22T23:48:00'],
  ['activity_25480515239.csv','2026-12-23T08:47:00'],
  ['activity_25502525625 (1).csv','2026-12-25T15:22:00'],
  ['activity_25527356592.csv','2026-12-28T00:05:00']
 ].map(([name])=>new File([readFileSync(new URL(name,root))],name,{type:'text/csv'}));
 const ids=['25480106720','25480515239','25502525625','25527356592'];
 const starts=['2026-12-22T23:48:00','2026-12-23T08:47:00','2026-12-25T15:22:00','2026-12-28T00:05:00'];
 const fits=starts.map((start,i)=>({id:`strength|${start}`,activityId:ids[i],day:start.slice(0,10),start,end:start,source:'garmin-fit-strength',sets:[]}));
 const preview=await inspectHealthFiles(files,{existingSessions:[],existingStrength:fits});
 assert.deepEqual(preview.errors,[]);assert.deepEqual(preview.notices,[]);
 assert.equal(preview.garminStrength.length,4);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:fits}};
 commitHealthImport(state,preview);
 const model=strengthPeriod(state,{range:'all',today:'2026-12-28'});
 assert.equal(model.sessions.length,4);
 assert.equal(model.events.length,32,'all set rows from the four supplied CSV files are visible');
 assert.equal(model.sessions.find(x=>x.day==='2026-12-28').sets.length,9);
 assert.equal(model.sessions.find(x=>x.day==='2026-12-25').sets[0].weightKg,7);
 assert.deepEqual(model.sessions.map(x=>x.day),starts.map(x=>x.slice(0,10)));
});
test('provided Garmin files can identify legacy FIT sessions when old records lost their activity IDs',{skip:!existsSync(new URL('../../upload/activity_25480106720.csv',import.meta.url))},async()=>{
 const root=new URL('../../upload/',import.meta.url),specs=[
  ['activity_25480106720.csv','2026-12-22T23:48:00'],['activity_25480515239.csv','2026-12-23T08:47:00'],
  ['activity_25502525625 (1).csv','2026-12-25T15:22:00'],['activity_25527356592.csv','2026-12-28T00:05:00']
 ];
 const details=specs.map(([name])=>({fileName:name,detail:parseGarminStrengthActivityCsv(readFileSync(new URL(name,root),'utf8'),name)}));
 const fits=details.map((item,i)=>{const start=specs[i][1];return{id:`strength|${start}`,day:start.slice(0,10),start,end:start,source:'garmin-fit-strength',sets:item.detail.sets.map((set,index)=>({index,start,end:start,reps:set.reps,weightKg:set.weightKg,source:'garmin-fit-set'}))};});
 const linked=matchGarminStrengthActivityCsvBatch(details,[],fits);
 assert.equal(linked.unmatched.length,0);assert.equal(linked.matched.length,4);
 assert.ok(linked.matched.every(session=>session.activityIdRecoveredBySetPattern));
 const files=specs.map(([name])=>new File([readFileSync(new URL(name,root))],name,{type:'text/csv'}));
 const preview=await inspectHealthFiles(files,{existingStrength:fits});
 assert.deepEqual(preview.errors,[]);assert.deepEqual(preview.notices,[]);assert.equal(preview.garminStrength.length,4);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:fits}};
 commitHealthImport(state,preview);
 const model=strengthPeriod(state,{range:'all',today:'2026-12-28'});
 assert.equal(model.sessions.length,4);assert.equal(model.events.length,32);
});
test('Garmin detail quantities retain exported kg suffixes',()=>{
 const parsed=parseGarminStrengthActivityCsv('"Set","Exercise Name","Time","Rest","Reps","Weight","Volume"\n"1","Dumbbell Lateral Raise","1:00","1:00","12","7 kg","84 kg"','activity_25480515239.csv');
 assert.equal(parsed.sets[0].weightKg,7);assert.equal(parsed.sets[0].volume,84);
});
test('the exact exercise names in the four supplied Garmin exports resolve to Coach muscle-map IDs',()=>{
 const names={
  'Incline Reverse Fly':'reverse-fly',
  'Alternating Dumbbell Row':'dumbbell-row',
  'Alternating Dumbbell Biceps Curl':'biceps-curl',
  'Dumbbell Lateral Raise':'dumbbell-lateral-raise',
  'Kneeling Ab Wheel':'ab-wheel-kneeling',
  'Overhead Dumbbell Triceps Extension':'triceps-extension',
  'Dumbbell Floor Press':'dumbbell-floor-press',
  'Lateral Raise':'lateral-raise'
 };
 for(const [exercise,exerciseId] of Object.entries(names))
  assert.equal(canonicalGarminExercise92({identified:true,exercise}),exerciseId,exercise);
});
test('Garmin FIT activity ids are retained from ZIP member names for automatic detail matching',()=>{
 assert.equal(garminActivityIdFromFilename('DI_CONNECT/activities/activity_25502525625.fit'),'25502525625');
 assert.equal(garminActivityIdFromFilename('activity_25502525625 (1).FIT'),'25502525625');
 assert.equal(garminActivityIdFromFilename('sleepData.json'),null);
});
test('a later complementary import preserves existing RIR when the new file omits it',()=>{
 const base={id:'strength|2026-12-27T09:00:00',start:'2026-12-27T09:00:00',day:'2026-12-27',sets:[{index:0,setNumber:1,exercise:'Lateral Raise',reps:16,weightKg:7,rir:2,source:'garmin-strength-activity-csv'}],activeSets:1,source:'garmin-strength-activity-csv'};
 const later={...base,sets:[{index:0,setNumber:1,exercise:'Lateral Raise',reps:16,weightKg:7,rir:null,volume:112,source:'garmin-strength-activity-csv'}]};
 const merged=mergeStrengthImports([base],[later])[0];assert.equal(merged.sets[0].rir,2);assert.equal(merged.sets[0].volume,112);
});
test('Coach RIR is carried into a matching Garmin set for the same training session',()=>{
 const start='2026-12-27T09:00:00';
 const session={id:'strength|'+start,activityId:'25502525625',day:'2026-12-27',start,source:'garmin-strength-activity-csv',sets:[{index:0,setNumber:1,exercise:'Lateral Raise',identified:true,reps:16,weightKg:7,rir:null,source:'garmin-strength-activity-csv'}],activeSets:1};
 const guided={id:'guided-1',source:'compass-guided-v5920',startedAt:start,completed:true,exercises:[{exerciseId:'lateral-raise',confirmedSets:[{setNumber:1,confirmed:true,reps:16,weightKg:7,rir:2,completedAt:start}]}]};
 const view=strengthPeriod({healthImports:{garminStrength:[session]},strengthGuidedSessions:[guided]},{range:'28',today:'2026-12-28'});
 assert.equal(view.events[0].rir,2);
});
test('sync center gives a direct reconnection action when the cloud session is unavailable',()=>{
 const html=dataSyncCenterMarkup123({}, {online:true,authenticated:false,configured:true,hasKey:true,mode:'source'});
 assert.match(html,/data-action="sync-all-data123-setup"/);assert.match(html,/Verbindung wiederherstellen/);
});
test('same-day summary and FIT activity IDs are preserved for correct date placement in strength view',()=>{
 const detail=parseGarminStrengthActivityCsv(sample,'activity_25502525625.csv');
 const summary={id:'a',activityId:detail.activityId,day:'2026-12-27',start:'2026-12-27T09:00:00',sport:19,source:'garmin-activities-csv'};
 const imported=matchGarminStrengthActivityCsv(detail,[summary]);
 const view=strengthPeriod({healthImports:{garminStrength:[imported]}},{range:'28',today:'2026-12-28'});
 assert.equal(view.trainingDays,1);assert.equal(view.activeSets,5);assert.equal(view.latest,'2026-12-27');
});
test('activity id takes priority over timestamp when Garmin summary and set detail are complementary',()=>{
 const session={id:'strength|2026-12-27T09:00:00.000Z',activityId:'25502525625',day:'2026-12-27',start:'2026-12-27T09:00:00.000Z',source:'garmin-strength-activity-csv',sets:[{index:0,exercise:'Lateral Raise',identified:true,reps:16,weightKg:7,rir:2}]};
 const summary={id:'garmin-csv|2026-12-27T15:00:00|Strength|Strength',activityId:'25502525625',day:'2026-12-27',start:'2026-12-27T15:00:00',sport:19,source:'garmin-activities-csv',durationMinutes:30,totalSets:1,totalReps:16};
 const model=strengthPeriod({healthImports:{garminStrength:[session],garminSessions:[summary]}},{range:'28',today:'2026-12-28'});
 assert.equal(model.sessions.length,1);assert.equal(model.sessions[0].durationMinutes,30);assert.equal(model.sessions[0].sets.length,1);assert.equal(model.sessions[0].sets[0].rir,2);
});
test('actual frozen health importer routes a Garmin activity CSV fixture to strength sets',async()=>{
 // Keep this test hermetic. The original user-uploaded file lives outside the
 // repository and is not available in GitHub Actions. This representative
 // Garmin per-activity export exercises the same production importer path.
 const csv=sample;
 const file=new File([csv],'activity_25502525625.csv',{type:'text/csv'});
 const summary={id:'garmin-csv|2026-12-27T09:00:00|Strength Training|Strength',activityId:'25502525625',day:'2026-12-27',start:'2026-12-27T09:00:00',sport:19,source:'garmin-activities-csv'};
 const preview=await inspectHealthFiles([file],{existingSessions:[summary]});
 assert.equal(preview.processed,1);assert.deepEqual(preview.errors,[]);assert.equal(preview.fitdays.length,0);assert.equal(preview.garminStrength.length,1);assert.equal(preview.garminStrength[0].sets.length,5);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:[]}};commitHealthImport(state,preview);assert.equal(state.healthImports.garminStrength[0].activityId,'25502525625');
});
test('unmatched activity CSV detail remains available and can be manually attached to the selected saved workout',async()=>{
 const file=new File([sample],'activity_25502525625.csv',{type:'text/csv'});
 const preview=await inspectHealthFiles([file]);
 assert.equal(preview.garminStrength.length,0);assert.equal(preview.garminStrengthUnmatched.length,1);
 const target={id:'fit|2026-12-27T09:00:00.000Z',day:'2026-12-27',start:'2026-12-27T09:00:00.000Z',source:'garmin-fit'};
 const attached=attachGarminStrengthActivityCsv(preview.garminStrengthUnmatched[0].detail,target);
 assert.equal(attached.id,'strength|2026-12-27T09:00:00.000Z');assert.equal(attached.day,target.day);assert.equal(attached.sets.length,5);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:[]}};
 commitHealthImport(state,{...preview,garminStrength:[attached],garminStrengthUnmatched:[]});
 assert.equal(strengthPeriod(state,{range:'28',today:'2026-12-28'}).activeSets,5);
});
test('a later Smart Import batch joins activity-detail CSV to the summary already committed in the vault',async()=>{
 const summaryCsv='"Activity Type","Date","Title","Time","Distance","Activity ID"\n"Strength Training","2026-12-27 09:00:00","Strength","00:30:00","0","25502525625"';
 const summary=await inspectHealthFiles([new File([summaryCsv],'Activities.csv',{type:'text/csv'})]);
 const state={healthImports:{fitdays:[],garminNights:[],garminHrv:[],garminWellness:[],garminFitness:[],garminSessions:[],garminStrength:[]}};
 commitHealthImport(state,summary);
 const details=await inspectHealthFiles([new File([sample],'activity_25502525625.csv',{type:'text/csv'})],{existingSessions:state.healthImports.garminSessions});
 commitHealthImport(state,details);
 const model=strengthPeriod(state,{range:'28',today:'2026-12-28'});
 assert.equal(model.sessions.length,1);assert.equal(model.sessions[0].summaryOnly,undefined);assert.equal(model.sessions[0].sets.length,5);
 assert.equal(model.sessions[0].sets[0].reps,16);assert.equal(model.sessions[0].sets[0].weightKg,7);
 assert.equal(model.groups.find(x=>x.id==='shoulders').primary,2,'short Garmin Lateral Raise labels map to the shoulder group without assigning a specific load-progression exercise ID');
});
test('Muscle Map source has no separate manual Garmin assignment card',()=>{
 const renderer=readFileSync(new URL('../client/src/strength-insights-full-repair-v57759402511.js',import.meta.url),'utf8');
 assert.doesNotMatch(renderer,/strengthEditorView|str732-editor|str732-session-pencil/);
 assert.match(renderer,/guidedWeightCorrectionView122\(state,\{garminSessions:period\.sessions\}\)/);
});
test('Smart Import Hub classifies Garmin per-activity CSV as health data automatically',()=>{
 const result=detectSmartImport({name:'activity_25502525625 (1).csv',head:sample});
 assert.equal(result.kind,'health');assert.match(result.reason,/Garmin-Krafttraining/);
});
test('Smart Import reopens only recognized Garmin ZIPs containing FIT files for pending detail IDs, even beyond the display sample',async()=>{
 const details=['activity_25480106720.csv','activity_25480515239.csv'].map(name=>({name}));
 const makeArchive=(name,fitName)=>({name,kind:'health',duplicate:true,file:new File([zipSync(Object.fromEntries([...Array.from({length:6},(_,i)=>[`folder/other-${i}.json`,strToU8('{}')]),[fitName,strToU8('FIT')]]))],name)});
 const entries=[makeArchive('2026-12-22.zip','DI_CONNECT/activities/activity_25480106720.fit'),makeArchive('2026-12-28.zip','DI_CONNECT/activities/activity_25527356592.fit'),makeArchive('2026-12-23.zip','DI_CONNECT/activities/activity_25480515239.fit'),makeArchive('other.zip','DI_CONNECT/activities/activity_99999999999.fit')];
 assert.deepEqual((await garminArchivesForStrengthDetails(entries,details)).map(x=>x.name),['2026-12-22.zip','2026-12-23.zip']);
});
test('Fitdays CSVs never enter the Garmin set parser, even with a long quoted header',async()=>{
 const columns=['Date','Weight','Body Fat',...Array.from({length:180},(_,i)=>`Extra ${i}`)];
 const quote=x=>`"${String(x).replaceAll('"','""')}"`;
 const csv=columns.map(quote).join(',')+'\n'+['Dec.19,2026 11:59','75.2','22.3',...Array(180).fill('')].map(quote).join(',');
 assert.ok(csv.indexOf('\n')>2048,'fixture crosses the 2 KB classification preview boundary');
 const guessed=detectSmartImport({name:'Fitdays-Theo81706.csv',head:csv.slice(0,28000)});
 assert.equal(guessed.kind,'health');assert.match(guessed.reason,/Fitdays-CSV/);
 const preview=await inspectHealthFiles([new File([csv],'Fitdays-Theo81706.csv',{type:'text/csv'})]);
 assert.match(preview.errors[0]||'',/Fitdays-Tabelle|verwertbaren Fitdays/);
 assert.doesNotMatch(preview.errors.join(' '),/Garmin-Satzexport: unvollständiges Anführungszeichen/);
});
test('a malformed non-Garmin header safely fails the Garmin detail classifier',()=>{
 assert.equal(isGarminStrengthActivityCsv('"Date","Weight","a very long field that stays open'),false);
});
test('production bridge wires the activity detail CSV into Smart Import preview and persistence',()=>{
 const bridge=readFileSync(new URL('../client/strength728-bridge.js',import.meta.url),'utf8');
 const hub=readFileSync(new URL('../client/src/smart-import-hub-v49.js',import.meta.url),'utf8');
 assert.match(hub,/isGarminStrengthActivityCsv\(first\)/);
 assert.match(bridge,/parseGarminStrengthActivityCsv/);assert.match(bridge,/strength CSV session mapping/);
 const health=readFileSync(new URL('../client/src/health-import.js',import.meta.url),'utf8');assert.match(health,/strengthDetails/);assert.match(health,/parseGarminStrengthActivityCsv/);assert.match(health,/target\.garminStrength=mergeStrengthImports/);
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/sync-all-data123-setup/);
 assert.match(main,/inspectHealthFiles\(\[\.\.\.healthUpload\.files\],\{existingSessions:state\?\.healthImports\?\.garminSessions/);
 assert.match(main,/existingStrength:state\?\.healthImports\?\.garminStrength/);
 assert.match(main,/existingSessions:state\?\.healthImports\?\.garminSessions\|\|snapshot\?\.healthImports\?\.garminSessions/);
 assert.match(main,/garminArchivesForStrengthDetails\(smartHubEntries,detailEntries\)/);
 assert.match(main,/data-garmin-strength-file/);assert.match(main,/attachGarminStrengthActivityCsv\(item\.detail,target\)/);
 assert.match(hub,/Garmin-Satzdetails zuordnen/);assert.match(hub,/strengthTargets\.map/);
 const nutritionBridge=readFileSync(new URL('../client/strength-nutrition732-bridge.js',import.meta.url),'utf8');
 const premiumBridge=readFileSync(new URL('../client/strength-premium738-bridge.js',import.meta.url),'utf8');
 assert.doesNotMatch(nutritionBridge,/strengthEditorView\(state,m\.sessions/);assert.doesNotMatch(premiumBridge,/strengthEditorView\(state,m\.sessions/);
});
test('Smart Import collects activity detail CSVs across queue batches and matches them together after summary imports',()=>{
 const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(main,/const detailEntries=queue\.ordered\.filter/);
 assert.match(main,/batch\.filter\(e=>!detailEntrySet\.has\(e\)\)/);
 assert.match(main,/inspectHealthFiles\(\[\.\.\.relatedFitArchives\.map\(e=>e\.file\),\.\.\.detailEntries\.map\(e=>e\.file\)\]/);
 assert.match(main,/detailPreview\.garminStrength/);
});
