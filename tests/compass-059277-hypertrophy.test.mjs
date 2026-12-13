import test from 'node:test';
import assert from 'node:assert/strict';
import {volume277,volumeChart277,healthInputs277,freshness277,adaptivePlan277,afterFirst277} from '../client/src/strength-hypertrophy-v059277.js';
import {muscleVolumeCharts277} from '../client/src/strength-premium-v57738.js';
import {trainingLifeSnapshot292,buildTrainingProgressSnapshot292} from '../client/src/training-life-snapshot-v059292.js';
import {decodeMuscleLabel277} from '../client/src/strength-premium-v57738.js';
import {earlyWarningSummary211} from '../client/src/healthspan-early-warning-v059211.js';

const today='2026-12-12';
const now=Date.parse('2026-12-12T12:00:00Z');
const set=(exerciseId,extra={})=>({exerciseId,reps:10,confirmed:true,setNumber:1,source:'compass-guided-confirmed',...extra});

test('six-week volume counts each unilateral set once and separates primary, secondary and warmups',()=>{
 const period={sessions:[{day:'2026-12-08',sets:[
  set('dumbbell-row'),
  set('dumbbell-row',{setNumber:2,warmup:true}),
  set('dumbbell-row',{setNumber:3,pairId:'same-side-pair'})
 ]}]};
 const weeks=volume277(period,today);
 const week=weeks.at(-1),lat=week.muscles.latissimus,biceps=week.muscles.biceps;
 assert.deepEqual(lat,{direct:2,indirect:0,warmup:1});
 assert.deepEqual(biceps,{direct:0,indirect:2,warmup:1});
 assert.equal(week.logged,3);
});

test('lazy chart exposes selectable muscle, six weeks and provisional MV MEV MRV bands',()=>{
 const weeks=volume277({sessions:[{day:'2026-12-08',sets:[set('dumbbell-row')]}]},today);
 const select={value:'latissimus',addEventListener(){}},plot={innerHTML:''};
 const host={innerHTML:'',querySelector(selector){return selector==='select'?select:plot;}};
 volumeChart277(weeks,{},host);
 assert.match(host.innerHTML,/latissimus/);
 assert.match(plot.innerHTML,/MV 4 · MEV 8 · MRV 16/);
 assert.match(plot.innerHTML,/vorläufig und individuell zu kalibrieren/);
 assert.match(plot.innerHTML,/Aufwärmsätze werden nur separat ausgewiesen/);
 assert.equal((plot.innerHTML.match(/<rect /g)||[]).length,10);
});

test('Garmin sleep and wellness rows retain measurement timestamps, distinct from import time',()=>{
 const ids=['hrv','rhr','nightStress','sleep','batteryWake'];
 const model={today,metrics:ids.map(id=>({id,allRows:[{day:today,value:50}]}))};
 const warning={signals:ids.map(id=>({id,bad:false,baseline:null})),hrvModel:{trends:[{n:28,delta:-2}]}};
 const cardio={byId:{rhr:{change:1}}},debt={hours:2,count:10};
 const state={healthImports:{
  garminNights:[{day:today,start:'2026-12-11T22:00:00Z',end:'2026-12-12T06:00:00Z'}],
  garminWellness:[{at:'2026-12-12T05:55:00Z',bodyBattery:50}],
  garminFitness:[{day:today,restingHeartRate:50,timestamp:'2026-12-12T08:00:00Z'}]
 }};
 const bp={day:today,measurementTime:'08:15',systolic:120,diastolic:70};
 const inputs=healthInputs277(model,warning,cardio,debt,bp,state);
 assert.equal(inputs.hrv.measuredAt,state.healthImports.garminNights[0].end);
 assert.equal(inputs.sleep.measuredAt,state.healthImports.garminNights[0].end);
 assert.equal(inputs.batteryWake.measuredAt,state.healthImports.garminWellness[0].at);
 assert.equal(inputs.rhr.measuredAt,state.healthImports.garminFitness[0].timestamp);
 assert.equal(inputs.bp.measuredAt,today+'T08:15');
 assert.equal(inputs.hrv.momentum,-2);
});

test('freshness uses measurement time and leaves date-only same-day data unknown',()=>{
 assert.equal(freshness277({day:today,measuredAt:'2026-12-12T11:00:00Z'},now),'aktuell');
 assert.equal(freshness277({day:today,measuredAt:'2026-12-11T00:00:00Z'},now),'eingeschränkt');
 assert.equal(freshness277({day:today,measuredAt:'2026-12-09T12:00:00Z'},now),'eingeschränkt');
 assert.equal(freshness277({day:today,measuredAt:'2026-12-05T12:00:00Z'},now),'Verlauf');
 assert.equal(freshness277({day:today},now),'Uhrzeit fehlt');
 assert.equal(freshness277({day:'2026-12-07'},now),'Verlauf');
 assert.equal(freshness277({day:'2026-12-04'},now),'veraltet');
});

const plan={cycle:null,exercises:[{id:'dumbbell-row',sets:3,lastKg:12,suggestedKg:14,ageDays:4,sevenSets:2}]};
const snapshot=hypertrophy277=>({snapshot:{hypertrophy277},stale:false});
const signal=(id,day='2026-12-12',measuredAt='2026-12-12T11:00:00Z')=>({day,measuredAt,value:50,flag:true,baseline:55});
const physiological={hrv:signal('hrv'),sleep:signal('sleep'),nightStress:null,rhr:null,batteryWake:null,bp:null};

test('health warnings persist despite good lifting performance and weights stabilize',()=>{
 const result=adaptivePlan277({strengthGuidedSessions:[]},{...plan},{today,snapshot:snapshot(physiological),now});
 assert.equal(result.hypertrophy277.mode,'Maintenance');
 assert.equal(result.exercises[0].suggestedKg,12);
 assert.ok(result.exercises[0].sets<plan.exercises[0].sets);
});

test('stale physiology is ignored and recovery complaints block exercise',()=>{
 const old={...physiological,hrv:signal('hrv','2026-12-04','2026-12-04T11:00:00Z'),sleep:null};
 assert.equal(adaptivePlan277({},plan,{today,snapshot:snapshot(old),now}).hypertrophy277.mode,'Consolidation');
 assert.equal(adaptivePlan277({},{...plan},{today,snapshot:snapshot({}),pain:true,now}).hypertrophy277.mode,'Recovery');
 const high={...physiological,bp:{day:today,measuredAt:'2026-12-12T11:00:00Z',systolic:181,diastolic:100}};
 assert.equal(adaptivePlan277({},plan,{today,snapshot:snapshot(high),now}).hypertrophy277.mode,'Recovery');
});

test('stale health computation is excluded from daily readiness',()=>{
 const result=adaptivePlan277({},plan,{today,snapshot:{snapshot:{hypertrophy277:physiological},stale:true},now});
 assert.equal(result.hypertrophy277.analysisFresh,false);
 assert.equal(result.hypertrophy277.mode,'Consolidation');
 assert.ok(result.hypertrophy277.inputs.hrv.freshness==='fehlt');
});

test('training performance still permits progression when Garmin measurement time is absent',()=>{
 const state={strengthGuidedSessions:[{completed:true,startedAt:'2026-12-10T10:00:00Z',exercises:[{exerciseId:'dumbbell-row',confirmedSets:[{confirmed:true,setNumber:1,reps:10,rir:2,weightKg:12,completedDay:'2026-12-10'}]}]}]};
 const result=adaptivePlan277(state,plan,{today,snapshot:snapshot({}),now});
 assert.equal(result.hypertrophy277.mode,'Growth');
 assert.match(result.hypertrophy277.reasons.join(' '),/Keine aktuelle Physiologie-Messung/);
});

test('first work set performance can remove one remaining set without lowering load',()=>{
 const q={mode:'Consolidation',rir:3,history:{'dumbbell-row':[
  {day:'2026-12-05',kg:12,reps:10,rir:2,at:'2026-12-05T10:00:00Z'},
  {day:'2026-12-08',kg:12,reps:10,rir:2,at:'2026-12-08T10:00:00Z'}
 ]}};
 const result=afterFirst277(q,plan.exercises[0],[{confirmed:true,setNumber:1,reps:8,rir:1,weightKg:12}]);
 assert.equal(result.below,true);
 assert.equal(result.remaining,1);
 assert.equal(result.rir,3);
});

test('Training & Performance shows one six-week direct-set chart per directly trained muscle only',()=>{
 const weeks=volume277({sessions:[{day:'2026-12-08',sets:[
  ...Array.from({length:2},(_,i)=>set('dumbbell-row',{setNumber:i+1})),
  ...Array.from({length:3},(_,i)=>set('pushup',{setNumber:i+1}))
 ]}]},today);
 const html=muscleVolumeCharts277(weeks,{});
 assert.match(html,/Latissimus/);
 assert.match(html,/Brust/i);
 assert.equal((html.match(/aria-label="[^\"]+: direkte Arbeitssätze je Woche"/g)||[]).length,3);
 assert.match(html,/MV = Mindestvolumen · MEV = geschätzter Einstieg ins Wachstumsvolumen/);
 assert.match(html,/Gezeigt werden direkte Arbeitssätze/);
});

test('encoded muscle labels decode repeated URL-encoding layers',()=>{
 assert.equal(decodeMuscleLabel277('Seitliche%2520Schulter'),'Seitliche Schulter');
 assert.equal(decodeMuscleLabel277('Gerade%252520Bauchmuskeln'),'Gerade Bauchmuskeln');
 assert.equal(decodeMuscleLabel277('Gro%DFer%20Ges%E4%DFmuskel'),'Großer Gesäßmuskel');
 assert.equal(decodeMuscleLabel277('Wadenmuskel%20%28Gastrocnemius%29'),'Wadenmuskel (Gastrocnemius)');
 const labels=muscleVolumeCharts277([{start:'2026-12-07',muscles:{glute_max:{direct:2}}}],{});
 assert.match(labels,/Großer Gesäßmuskel/);
 assert.doesNotMatch(labels,/%(?:20|DF|E4)/i);
});

test('mobile muscle charts decode legacy encoded labels and keep axis labels readable',()=>{
 const weeks=[{start:'2026-12-07',muscles:{latissimus:{direct:2},'side-core':{direct:1}}}];
 const html=muscleVolumeCharts277(weeks,{});
 assert.match(html,/Latissimus/);
 assert.match(html,/str277-axis/);
 assert.match(html,/MV = Mindestvolumen · MEV = geschätzter Einstieg ins Wachstumsvolumen/);
 assert.doesNotMatch(html,/MV 4 · MEV 8 · MRV 16[\s\S]*MV 4 · MEV 8 · MRV 16/);
});

test('health overview warning is concise, includes the last sleep and avoids repeated Body Battery',()=>{
 const html=earlyWarningSummary211({today,metrics:[],profile:{},latestGarminNight:{day:today,sleepDurationMinutes:570,sleepScore:88}});
 assert.match(html,/Personal Early Warning/);
 assert.match(html,/Letzte erfasste Nacht \(2026-12-12\): 9 h 30 min/);
 assert.doesNotMatch(html,/Body Battery/);
 assert.doesNotMatch(html,/unbekannt ist keine Entwarnung/);
});

test('Today snapshot uses labeled horizontal kg deltas for Fitdays changes and hides unavailable visuals',()=>{
 const state={nutritionJournal:{bodyMeasures88:[
  {id:'a',day:'2026-10-01',at:'2026-10-01T07:00:00Z',shoulderCm:110,waistCm:90},
  {id:'b',day:'2026-12-01',at:'2026-12-01T07:00:00Z',shoulderCm:112,waistCm:88}
 ]},healthImports:{fitdays:[
  {day:'2026-10-01',weightKg:86,bodyFatPct:24,muscleKg:60},
  {day:'2026-12-01',weightKg:84,bodyFatPct:22,muscleKg:61}
 ]}};
 const html=trainingLifeSnapshot292(state,{today:'2026-12-13'});
 assert.match(html,/Dein V-Taper-Verlauf/);
 assert.match(html,/Körpertrend/);
 assert.match(html,/Veränderung \(kg\)/);
 assert.match(html,/−2,0 kg/);
 assert.match(html,/aria-label="Muskel: plus 1,0 Kilogramm"/);
 assert.equal((html.match(/class="tss292-delta-row"/g)||[]).length,3);
 assert.match(html,/Schulter-Taille-Verhältnis/);
 assert.match(html,/<details class="tss292-shell" data-training-snapshot-disclosure open/);
 assert.match(html,/<summary class="tss292-heading">/);
 assert.match(html,/Muskel/);
 assert.equal((html.match(/<article class="tss292-card/g)||[]).length,2);
 assert.equal(trainingLifeSnapshot292({}, {today:'2026-12-13'}),'');
});

test('Smart Import Hub refresh aggregate stores actual inputs, muscle weeks and body trends',async()=>{
 const state={nutritionJournal:{bodyMeasures88:[
  {id:'a',day:'2026-10-01',at:'2026-10-01T07:00:00Z',shoulderCm:110,waistCm:90},
  {id:'b',day:'2026-12-01',at:'2026-12-01T07:00:00Z',shoulderCm:112,waistCm:88}
 ]},healthImports:{fitdays:[
  {day:'2026-10-01',weightKg:86,bodyFatPct:24,muscleKg:60},
  {day:'2026-12-01',weightKg:84,bodyFatPct:22,muscleKg:61}
 ]},strengthGuidedSessions:[{completed:true,source:'compass-guided-v5920',startedAt:'2026-12-10T10:00:00Z',exercises:[{exerciseId:'dumbbell-row',confirmedSets:[{confirmed:true,setNumber:1,reps:10,rir:2,weightKg:12,completedDay:'2026-12-10'}]}]}]};
 const result=await buildTrainingProgressSnapshot292(state,{today:'2026-12-13',computedAt:'2026-12-13T10:00:00Z'});
 assert.equal(result.version,'0.5.92.98');
 assert.equal(result.today,'2026-12-13');
 assert.match(result.signature,/^[a-f0-9]{64}$/);
 assert.equal(result.vtaper.length,2);
 assert.ok(result.weeks.at(-1).muscles.latissimus.direct>0);
 assert.equal(result.composition.count,2);
 const corrected={...state,healthImports:{...state.healthImports,fitdays:[...state.healthImports.fitdays,{day:'2026-12-12',weightKg:83,bodyFatPct:21,muscleKg:61.5}]}};
 const updated=await buildTrainingProgressSnapshot292(corrected,{today:'2026-12-13',computedAt:'2026-12-13T11:00:00Z'});
 assert.notEqual(updated.signature,result.signature);
 assert.equal(updated.composition.count,3);
});
