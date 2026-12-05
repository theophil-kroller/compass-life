import test from 'node:test';
import assert from 'node:assert/strict';
import {nutritionReportModel88,coachReportModel88,tapeReportModel88,vTaperSvg88} from '../client/src/life-report-evolution-v059188.js';
import {annualDocument,annualInventory} from '../client/src/life-annual-v577594019.js';
const w={start:'2026-11-06',end:'2026-12-05',days:30,period:'month'};
const food=(date,protein=20,kcal=152,known=true)=>({id:date,at:date+'T12:00:00Z',foodId:date,amount:'1 Portion',foodSnapshot:{id:date,title:'Proteinportion',defaultAmount:'1 Portion',nutrientBasis:'perPortion',nutrients:known?{kcal,protein,carbs:10,fat:3,fiber:1}:{kcal}}});
const workout=(date,kg,rep=10)=>({id:'c'+date,source:'compass-guided-v5920',startedAt:date+'T18:00:00Z',exercises:[{exerciseId:'dumbbell-row',confirmedSets:[{setNumber:1,confirmed:true,reps:rep,weightKg:kg,completedAt:date+'T18:30:00Z'},{setNumber:2,confirmed:false,reps:10,weightKg:40,completedAt:date+'T18:34:00Z'}]}]});
const pair=(date,shoulder,waist)=>[{id:'sh'+date,day:date,at:date+'T08:00:00Z',regionId:'shoulder',valueCm:shoulder,source:'fitdays-plus',qualityStatus:'confirmed',method:'tape'},{id:'wa'+date,day:date,at:date+'T08:00:00Z',regionId:'waist',valueCm:waist,source:'fitdays-plus',qualityStatus:'confirmed',method:'tape'}];
const state={nutritionJournal:{entries:[food('2026-11-10'),food('2026-11-12',0,400,false),food('2026-12-02',80,300),food('2026-10-10',200,3000)],proteinCoach88:{targetG:60},bodyMeasures88:[...pair('2026-11-10',110,90),...pair('2026-12-02',115,88),...pair('2026-10-10',200,55)]},strengthGuidedSessions:[workout('2026-11-10',10),workout('2026-12-02',13),workout('2026-10-10',60)]};
test('nutrition summaries use only the selected window and preserve unknown protein entries',()=>{
 const m=nutritionReportModel88(state,w);
 assert.equal(m.entries,3);assert.equal(m.days.length,3);assert.equal(m.macro.protein.days,2);assert.equal(m.macro.kcal.days,3);
 assert.equal(m.macro.protein.mean,50);assert.equal(m.macro.protein.points.some(p=>p.day==='2026-10-10'),false);
 assert.equal(m.goalMetDays,1);assert.equal(m.goalCoverage.length,2);
});
test('nutrient target achievement is not inferred when there is no explicit configured protein target',()=>{
 const s={nutritionJournal:{entries:[food('2026-11-10')]}};
 const m=nutritionReportModel88(s,w);assert.equal(m.proteinTarget,null);assert.equal(m.goalCoverage,null);
});
test('coach progression excludes unfinished sets and out-of-window high weights',()=>{
 const m=coachReportModel88(state,w);assert.equal(m.sets.length,2);assert.equal(m.trainingDays.length,2);
 assert.equal(m.progress.length,1);assert.equal(m.progress[0].firstKg,10);assert.equal(m.progress[0].lastKg,13);
 assert.equal(m.volumeKgReps,230);
});
test('Smart Tape pairs use same check-in and show start marker in SVG',()=>{
 const m=tapeReportModel88(state,w);assert.equal(m.series.length,2);assert.equal(m.first.day,'2026-11-10');assert.equal(m.last.day,'2026-12-02');
 assert.ok(m.ratioChangePct>0);const svg=vTaperSvg88(m.series,w);assert.match(svg,/★ Beginn/);assert.match(svg,/2026-12-02/);
 assert.ok(m.regions.some(x=>x.region==='waist'&&x.changeCm===-2));
});
test('mismatched shoulder and waist check-ins do not create ratios',()=>{
 const first=pair('2026-12-02',120,90);first[1].at='2026-12-02T09:00:00Z';
 assert.equal(tapeReportModel88({nutritionJournal:{bodyMeasures88:first}},w).series.length,0);
});
test('monthly Report contains all three new chapters and its inventory lists coach and tape',()=>{
 const html=annualDocument(state,{period:'month',now:'2026-12-05'});
 assert.match(html,/Meine dokumentierte Kraftentwicklung/);
 assert.match(html,/V-Taper &amp; Körpermaße/);
 assert.match(html,/Proteinversorgung &amp; Kalorien im Verlauf/);
 assert.match(html,/★ Beginn/);
 assert.doesNotMatch(html,/200 kg.*55 cm/);
 const inv=annualInventory(state,{period:'month',now:'2026-12-05'});
 assert.ok(inv.items.some(x=>x.id==='coach'&&x.available));assert.ok(inv.items.some(x=>x.id==='tape'&&x.available));
});
