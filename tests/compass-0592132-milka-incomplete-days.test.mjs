import test from 'node:test';
import assert from 'node:assert/strict';
import {FOODS_148,PROFILES_148,foodPortion148} from '../client/src/food-additions-v059148.js';
import {MILKA_100G_ID_132} from '../client/src/food-milka-v0592132.js';
import {addNutrition,mergeJournalData} from '../client/src/personal-journal-v5692.js';
import {nutritionDayIncomplete132,setNutritionDayCompleteness132} from '../client/src/nutrition-day-completeness-v0592132.js';
import {nutritionDailyHistory,nutritionHistoryView} from '../client/src/nutrition-history-v577.js';
import {nutritionTimingSeries} from '../client/src/nutrition-timing-v57725.js';
import {nutritionTrendsSeries} from '../client/src/nutrition-trends-v57726.js';
import {nutritionCoachOverview52} from '../client/src/nutrition-coach-v059152.js';

test('Milka Alpenmilch menu entry defaults to a whole 100 g bar with label values',()=>{
 const food=FOODS_148.find(x=>x.id===MILKA_100G_ID_132),profile=PROFILES_148[MILKA_100G_ID_132];
 assert.ok(food);assert.equal(food.defaultAmount,'1 ganze Tafel (100 g)');
 assert.deepEqual(foodPortion148(MILKA_100G_ID_132),{grams:100,unit:'g'});
 assert.deepEqual(foodPortion148(MILKA_100G_ID_132,'2 Tafeln'),{grams:200,unit:'g',portions:2});
 assert.equal(profile.nutrients.kcal,539);assert.equal(profile.nutrients.sugar,55);assert.equal(profile.nutrients.salt,.28);
});

test('incomplete days are opt-in, syncable, visible, and excluded from calorie averages',()=>{
 const s={nutritionJournal:{entries:[],customFoods:[]}};
 for(const day of ['2026-12-26','2026-12-27','2026-12-28'])addNutrition(s,{foodId:MILKA_100G_ID_132,at:`${day}T12:00:00.000Z`,amount:'100 g',id:`milka-${day}`});
 assert.equal(nutritionDayIncomplete132(s,'2026-12-27'),false);
 setNutritionDayCompleteness132(s,'2026-12-27',true,'2026-12-28T12:00:00.000Z');
 assert.equal(nutritionDayIncomplete132(s,'2026-12-27'),true);
 const history=nutritionDailyHistory(s,{period:7,now:new Date('2026-12-28T20:00:00.000Z')});
 assert.equal(history.find(x=>x.day==='2026-12-27').incomplete,true);
 const historyMarkup=nutritionHistoryView(s,{period:7,now:new Date('2026-12-28T20:00:00.000Z')});
 assert.match(historyMarkup,/pj132-day-toggle/);assert.match(historyMarkup,/Leere Tage markieren/);
 const timing=nutritionTimingSeries(s,{mode:'all',anchor:'2026-12-28',now:new Date('2026-12-28T20:00:00.000Z')});
 assert.equal(timing.stats.logged,2);assert.equal(timing.stats.avgKcal,539);
 const trend=nutritionTrendsSeries(s,{mode:'all',anchor:'2026-12-28',now:new Date('2026-12-28T20:00:00.000Z'),metric:'kcal'});
 assert.equal(trend.coverage.observedDays,2);assert.equal(trend.mean,539);
 const coach=nutritionCoachOverview52(s,{days:28,anchor:'2026-12-28',today:'2026-12-28'});
 assert.equal(coach.metrics.kcal.days,2);assert.equal(coach.metrics.kcal.avg,539);
 const merged=mergeJournalData(s,{nutritionJournal:{entries:[],customFoods:[],dayCompleteness132:{'2026-12-27':{incomplete:false,updatedAt:'2026-12-29T12:00:00.000Z'}}}});
 assert.equal(nutritionDayIncomplete132(merged,'2026-12-27'),false);
});
