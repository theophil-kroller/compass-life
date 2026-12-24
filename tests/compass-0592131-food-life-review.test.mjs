import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {BAD_BLUMAU_IDS_131,LANDLIEBE_GRIESSPUDDING_ID_131} from '../client/src/food-bad-blumau-v0592131.js';
import {lifeReviewBundle131,LIFE_REVIEW_PROMPT_131} from '../client/src/life-review-export-v0592131.js';

test('adds Bad Blumau meals and Landliebe 125 g cinnamon pudding to the menu',()=>{
 const expected=[BAD_BLUMAU_IDS_131.soup,BAD_BLUMAU_IDS_131.panna,BAD_BLUMAU_IDS_131.cake,BAD_BLUMAU_IDS_131.winter,LANDLIEBE_GRIESSPUDDING_ID_131];
 for(const id of expected){assert.ok(FOODS_148.some(x=>x.id===id),`menu entry ${id}`);assert.ok(PROFILES_148[id],`nutrition profile ${id}`);assert.ok(foodPortion148(id),`default portion ${id}`);}
 const winter=FOODS_148.find(x=>x.id===BAD_BLUMAU_IDS_131.winter);
 assert.match(winter.title,/Veg\. Wintergenuss Wirsi/);
 assert.match(winter.recipeNote,/grob|Schätzung/i);
 const pudding=PROFILES_148[LANDLIEBE_GRIESSPUDDING_ID_131];
 assert.equal(pudding.nutrients.kcal,125);
 assert.equal(pudding.nutrients.protein,3.5);
 assert.deepEqual(foodPortion148(LANDLIEBE_GRIESSPUDDING_ID_131),{grams:125,unit:'g',portions:1});
 assert.deepEqual(foodPortion148(LANDLIEBE_GRIESSPUDDING_ID_131,'2 Becher'),{grams:250,unit:'g',portions:2});
});

test('life review export is on-demand, bounded, useful and excludes finance data',()=>{
 const state={
  healthImports:{
   garminNights:[{day:'2026-12-01',sleepMinutes:420,sleepScore:72},{day:'2026-12-20',sleepMinutes:465,sleepScore:81,secret:'ignore'}],
   garminHrv:[{day:'2026-12-20',nightAverageMs:48}],garminWellness:[{day:'2026-12-20',stress:28,bodyBattery:64,steps:8000}],
   fitdays:[{day:'2026-12-19',weightKg:83.2,bodyFatPct:22.1,secret:'omit'}]
  },
  healthspan191:{measurements:[{day:'2026-12-20',systolic:112,diastolic:70,pulse:62,privateNote:'omit'}]},
  workTime:{days:[{day:'2026-12-20',hours:6.5,category:'work',privateNote:'omit'}]},
  quickWorktime:{sessions:[{id:'work-1',category:'work',project:'Forschung',title:'Schreiben',start:'2026-12-20T08:00:00+01:00',end:'2026-12-20T14:30:00+01:00',privateNote:'omit'}]},
  nutritionJournal:{entries:[{day:'2026-12-20',foodId:'oats',kcal:520,protein:24,privateNote:'omit'}],bodyMeasures88:[{day:'2026-12-20',regionId:'waist',valueCm:92,secret:'omit'}]},
  tasks:{a:{title:'Interviewleitfaden für Forschung vorbereiten',plannedDate:'2027-01-05',completed:false,secret:'omit'}},
  projects:{a:{kind:'project',title:'Dissertation Forschung',status:'active',budget:999,secret:'omit'}},
  finance:{accounts:[{title:'SECRET-HOTEL',balance:99999}]}
 };
 const events=[{summary:'Lehrplanung',start:{dateTime:'2026-12-28T09:00:00+01:00'},end:{dateTime:'2026-12-28T10:00:00+01:00'},description:'omit'}];
 const bundle=lifeReviewBundle131(state,{calendarEvents:events,today:'2026-12-24',now:'2026-12-24T12:00:00Z'});
 assert.equal(bundle.schema,'compass-life-review-v1');
 assert.equal(bundle.data.health.garminNights.length,2);
 assert.equal(bundle.trends.sleepMinutes.change,45);
 assert.equal(bundle.data.bloodPressure[0].systolic,112);
 assert.equal(bundle.data.nutrition.entries[0].protein,24);
 assert.equal(bundle.data.work.daily[0].hours,6.5);
 assert.equal(bundle.data.work.professionalIntervals[0].project,'Forschung');
 assert.equal(bundle.data.bodyMeasures[0].valueCm,92);
 assert.equal(bundle.data.upcoming.calendar[0].title,'Lehrplanung');
 assert.match(bundle.prompt,/Finanzdaten/);
 const serialized=JSON.stringify(bundle);
 for(const forbidden of ['SECRET-HOTEL','privateNote','"secret"','description','99999'])assert.equal(serialized.includes(forbidden),false,forbidden);
 assert.match(LIFE_REVIEW_PROMPT_131,/Forschung und Lehre/);
});
