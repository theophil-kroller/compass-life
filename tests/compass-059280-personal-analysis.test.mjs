import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPersonalAnalysis280,personalAnalysisCard280,personalAnalysisSignature280,personalAnalysisTodayHint281,freshness281,dailySnapshotText282,personalLifeSnapshotCard282} from '../client/src/personal-analysis-v059280.js';
import {HOFER_FROZEN_PEAS_ID_282,HOFER_FROZEN_PEAS_PROFILE_282,hoferFrozenPeasPortion282} from '../client/src/food-hofer-frozen-peas-v059282.js';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';

test('creates all rolling periods without treating absent entries as zero',()=>{
 const state={};const result=buildPersonalAnalysis280(state,{today:'2026-12-12',computedAt:'2026-12-12T12:00:00.000Z'});
 assert.deepEqual(result.rolling.map(x=>x.days),[7,14,28,42,90]);
 assert.equal(result.rolling[0].nutrition.proteinMean,null);
 assert.equal(result.rolling[0].physiology.hrvMedian,null);
 assert.equal(result.rolling[0].domains.training,0);
 assert.equal(result.adaptiveGoalReview.status,'not-configured');
 assert.deepEqual(result.lifeTimeline,[],'no data must not fabricate a snapshot');
});

test('stores a coverage-qualified weekly life review with period and data basis',()=>{
 const days=Array.from({length:7},(_,i)=>new Date(Date.parse('2026-12-05T12:00:00Z')+i*86400000).toISOString().slice(0,10));
 const state={healthImports:{garminHrv:days.map((day,i)=>({day,nightAverageMs:45+i})),garminNights:days.map(day=>({day,deepSleepSeconds:3600,lightSleepSeconds:14400,remSleepSeconds:5400}))}};
 const result=buildPersonalAnalysis280(state,{today:'2026-12-12',healthDays:days.map(day=>({day,sleepMinutes:420})),computedAt:'2026-12-12T12:00:00Z'});
 const review=result.lifeTimeline.find(x=>x.type==='weekly');
 assert.ok(review);assert.deepEqual(review.period,{start:'2026-12-05',end:'2026-12-11'});
 assert.equal(review.versions[0].kind,'original');assert.ok(review.basis.domains.hrv>0);assert.ok(review.basis.domains.sleep>0);
 assert.match(review.analysis,/Schlaf und HRV sind gemeinsam erfasst/);
 assert.match(personalAnalysisCard280(result),/Life Snapshots &amp; Reviews/);
});

test('later imports append a supplement and preserve the original review',()=>{
 const old={key:'weekly:2026-12-11',type:'weekly',start:'2026-12-05',end:'2026-12-11',generatedAt:'2026-12-12T12:00:00Z',period:{start:'2026-12-05',end:'2026-12-11'},basis:{domains:{hrv:1}},basisSignature:'old-basis',analysis:'Original Einschätzung',versions:[{generatedAt:'2026-12-12T12:00:00Z',basis:{domains:{hrv:1}},basisSignature:'old-basis',analysis:'Original Einschätzung',kind:'original'}]};
 const days=Array.from({length:7},(_,i)=>new Date(Date.parse('2026-12-05T12:00:00Z')+i*86400000).toISOString().slice(0,10));
 const state={healthImports:{garminHrv:days.map((day,i)=>({day,nightAverageMs:45+i})),garminNights:days.map(day=>({day,deepSleepSeconds:3600,lightSleepSeconds:14400,remSleepSeconds:5400}))}};
 const result=buildPersonalAnalysis280(state,{today:'2026-12-13',healthDays:days.map(day=>({day,sleepMinutes:420})),previous:{lifeTimeline:[old]},computedAt:'2026-12-13T12:00:00Z'});
 const review=result.lifeTimeline.find(x=>x.key===old.key);
 assert.equal(review.versions[0].analysis,'Original Einschätzung');assert.equal(review.versions.at(-1).kind,'supplement');assert.equal(review.versions.length,2);
});

test('preserves a completed period when later imports are analyzed',()=>{
 const old={key:'six-week:2026-12-06',type:'six-week',start:'2026-10-26',end:'2026-12-06',interpretation:'original frozen observation'};
 const result=buildPersonalAnalysis280({}, {today:'2026-12-12',previous:{completed:[old]}});
 assert.equal(result.completed.find(x=>x.key===old.key).interpretation,old.interpretation);
});

test('keeps the active six-week block anchored across days and only reports measured history',()=>{
 const prior={cycleAnchor:'2026-12-07',completed:[]};
 const first=buildPersonalAnalysis280({}, {today:'2026-12-12',previous:prior});
 const next=buildPersonalAnalysis280({}, {today:'2026-12-14',previous:{...prior,cycleAnchor:first.cycleAnchor}});
 assert.deepEqual(first.activeBlock,next.activeBlock);
 assert.equal(first.activeBlock.start,'2026-12-07');
 assert.equal(first.completed.length,0);
});

test('research time unions overlapping documented intervals rather than double-counting them',()=>{
 const state={timeJournal:{entries:[
  {id:'r1',category:'project',title:'Dissertation',start:'2026-12-12T09:00:00Z',end:'2026-12-12T10:00:00Z'},
  {id:'r2',category:'work',project:'Research',title:'PhD',start:'2026-12-12T09:30:00Z',end:'2026-12-12T10:30:00Z'}
 ]}};
 const result=buildPersonalAnalysis280(state,{today:'2026-12-12'});
 assert.equal(result.rolling[0].research.loggedIntervals,2);
 assert.equal(result.rolling[0].research.minutes,90);
});

test('signature changes with day and source data, and the cockpit renders compactly',()=>{
 const state={nutritionJournal:{entries:[]}};
 const a=personalAnalysisSignature280(state,'2026-12-12');
 state.nutritionJournal.entries.push({id:'meal-1',at:'2026-12-12T12:00:00Z',updatedAt:'2026-12-12T12:00:00Z'});
 assert.notEqual(personalAnalysisSignature280(state,'2026-12-12'),a);
 assert.notEqual(personalAnalysisSignature280(state,'2026-12-13'),a);
 const html=personalAnalysisCard280(buildPersonalAnalysis280({}, {today:'2026-12-12'}));
 assert.match(html,/7 \/ 14 \/ 28 \/ 42 \/ 90 Tage/);
 assert.match(html,/keine Ursache|keinen Nullwerte|Kausal/);
});

test('freshness uses measurement time and labels date-only observations without inventing hours',()=>{
 const now=new Date('2026-12-12T12:00:00Z');
 assert.equal(freshness281('HRV','2026-12-12T03:00:00Z','2026-12-12',{now}).level,'current');
 assert.equal(freshness281('HRV','2026-12-10T12:00:00Z','2026-12-12',{now}).level,'limited');
 assert.equal(freshness281('HRV','2026-12-06T12:00:00Z','2026-12-12',{now}).level,'context');
 assert.equal(freshness281('HRV','2026-12-04T12:00:00Z','2026-12-12',{now}).level,'stale');
 assert.equal(freshness281('HRV','2026-12-12','2026-12-12',{now}).level,'date-only');
 assert.equal(freshness281('HRV',null,'2026-12-12',{now}).level,'missing');
});

test('personal baseline flags one observed trend, not an additive health score',()=>{
 const today='2026-12-12',hrv=Array.from({length:35},(_,i)=>({day:new Date(Date.parse(today+'T12:00:00Z')+(i-34)*86400000).toISOString().slice(0,10),nightAverageMs:i<28?50:30}));
 const result=buildPersonalAnalysis280({healthImports:{garminHrv:hrv}},{today,computedAt:'2026-12-12T12:00:00Z'});
 const trend=result.personalTrends.find(x=>x.id==='hrv');
 assert.equal(trend.comparable,true);assert.equal(trend.material,true);assert.equal(trend.delta,-20);assert.equal(trend.freshness.level,'date-only');
 assert.equal(result.personalInsight,null);
 assert.equal(Object.hasOwn(result,'healthScore'),false);
});

test('personal trend Today hint requires same-day snapshot and states its limits',()=>{
 const snapshot={today:'2026-12-12',personalInsight:{id:'trend',metric:'hrv',label:'HRV',text:'HRV changed.',action:'Check how you feel.'},freshness:{garmin:{metrics:{hrv:{level:'date-only',observedAt:'2026-12-12'}}}}};
 const hint=personalAnalysisTodayHint281(snapshot,'2026-12-12');assert.match(hint.detail,/7-Tage-Median gegenüber der persönlichen Referenz/i);
 assert.equal(personalAnalysisTodayHint281(snapshot,'2026-12-13'),null);
});
test('daily snapshot skips generic activity summaries and shows only a specific personal observation',()=>{
 assert.equal(dailySnapshotText282(null),null);
 const insight={text:'Deine HRV liegt mit 42 ms unter deiner persönlichen Referenz von 50 ms.',action:'Heute keine Progression erzwingen, falls du dich erschöpft fühlst.'};
 assert.match(dailySnapshotText282(insight),/42 ms unter deiner persönlichen Referenz/);
 const day='2026-12-12',generic={today:day,lifeTimeline:[{key:'daily:'+day,latest:{analysis:'Mehrere Lebensbereiche sind im selben Zeitraum dokumentiert.',basis:{}}}]};
 assert.equal(personalLifeSnapshotCard282(generic,day),'');
 const useful={today:day,lifeTimeline:[{key:'daily:'+day,latest:{analysis:dailySnapshotText282(insight),basis:{personalInsight:{metric:'hrv'}}}}]};
 assert.match(personalLifeSnapshotCard282(useful,day),/Deine HRV liegt/);
});

test('morning and evening blood pressure freshness remain separate',()=>{
 const state={healthspan191:{version:1,profile:{},measurements:[
  {id:'am',kind:'bp',day:'2026-12-12',measurementTime:'07:30',createdAt:'2026-12-12T07:31:00Z',systolic:120,diastolic:80},
  {id:'pm',kind:'bp',day:'2026-12-11',measurementTime:'20:15',createdAt:'2026-12-11T20:16:00Z',systolic:118,diastolic:78}
 ]}};
 const result=buildPersonalAnalysis280(state,{today:'2026-12-12',computedAt:'2026-12-12T12:00:00Z'});
 assert.equal(result.freshness.bloodPressure.morning.observedAt,'2026-12-12T07:30');
 assert.equal(result.freshness.bloodPressure.evening.observedAt,'2026-12-11T20:15');
 assert.equal(result.freshness.bloodPressure.other.level,'missing');
});

test('Hofer frozen peas use a transparent 75 g handful estimate and separate label from generic micronutrients',()=>{
 const portion=hoferFrozenPeasPortion282('eine Handvoll');
 assert.equal(portion.grams,75);assert.equal(portion.estimatedMass,true);
 assert.equal(HOFER_FROZEN_PEAS_PROFILE_282.nutrients.kcal,59);
 assert.equal(HOFER_FROZEN_PEAS_PROFILE_282.nutrients.protein,5);
 assert.ok(HOFER_FROZEN_PEAS_PROFILE_282.estimatedNutrients.includes('vitaminC'));
 assert.match(HOFER_FROZEN_PEAS_PROFILE_282.note,/Näherung aus USDA/);
 assert.equal(HOFER_FROZEN_PEAS_ID_282,'hofer-zurueck-zum-ursprung-bio-junge-erbsen-tk');
 assert.ok(FOODS_148.some(x=>x.id===HOFER_FROZEN_PEAS_ID_282));assert.equal(PROFILES_148[HOFER_FROZEN_PEAS_ID_282].nutrients.kcal,59);
 assert.equal(foodPortion148(HOFER_FROZEN_PEAS_ID_282,'75 g').grams,75);
});
