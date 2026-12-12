import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setPlanning67,planningPayload67,applyPlanning67,mergePlanning67} from '../client/src/planning-sync-v059267.js';
import {mergeJournalData} from '../client/src/personal-journal-v5692.js';
import {dayPlanBlocks} from '../client/src/daily-planning-v48.js';
const day='2026-12-11',start=Date.parse(day+'T09:00:00Z'),at='2026-12-11T08:00:00Z';
const block={id:'a',taskId:'t',day,start,end:start+3600000,minutes:60,done:false,createdAt:at};
const device=()=>({tasks:{t:{title:'Ethics'}},uiPreferences:{unrelated:'keep',dailyPlanBlocks:[]}});
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
test('legacy local planning blocks transfer through encrypted journal payload, including historical date',()=>{
 const a=device(),b=device();a.uiPreferences.dailyPlanBlocks=[block];
 const merged=mergeJournalData({planning67:planningPayload67(a)},{planning67:planningPayload67(b)});
 applyPlanning67(b,merged.planning67);assert.deepEqual(dayPlanBlocks(b,day),[block]);assert.equal(b.uiPreferences.unrelated,'keep');
});
test('create, resize, move, done and deletion converge without resurrecting a removed block',()=>{
 const a=device(),b=device();setPlanning67(a,[block],at);applyPlanning67(b,planningPayload67(a));assert.equal(dayPlanBlocks(b)[0].titleSnapshot,'Ethics');
 setPlanning67(a,[{...dayPlanBlocks(a)[0],minutes:90,end:start+5400000}],at);
 applyPlanning67(b,planningPayload67(a));assert.equal(dayPlanBlocks(b)[0].minutes,90);
 const moved={...dayPlanBlocks(b)[0],day:'2026-12-12',start:start+86400000,end:start+86400000+5400000,rescheduleHistory:[{day,start,end:start+5400000,movedAt:at}]};setPlanning67(b,[moved],at);
 applyPlanning67(a,planningPayload67(b));assert.equal(dayPlanBlocks(a)[0].rescheduleHistory[0].day,day);
 setPlanning67(a,[{...dayPlanBlocks(a)[0],done:true}],at);applyPlanning67(b,planningPayload67(a));assert.equal(dayPlanBlocks(b)[0].done,true);assert.equal(dayPlanBlocks(b)[0].actualMinutes,undefined);
 const stale=planningPayload67(b);setPlanning67(a,[],at);applyPlanning67(b,planningPayload67(a));applyPlanning67(a,stale);assert.equal(dayPlanBlocks(a).length,0);assert.equal(dayPlanBlocks(b).length,0);assert.equal(planningPayload67(a)[0].deleted,true);
});
test('independent device additions merge, same timestamp deletion wins, malformed rows rejected',()=>{
 const a=device(),b=device();setPlanning67(a,[block],at);setPlanning67(b,[{...block,id:'b'}],at);
 const x=planningPayload67(a),y=planningPayload67(b);assert.deepEqual(mergePlanning67(x,y),mergePlanning67(y,x));assert.equal(mergePlanning67(x,y).length,2);
 const tomb={id:'a',deleted:true,updatedAt:x[0].updatedAt};assert.deepEqual(mergePlanning67(x,[tomb,{id:'invalid'}]),[tomb]);
});
test('quick overlay opens and closes without rendering whole workspace, extra nutrition analysis lazy',()=>{
 const body=main.slice(main.indexOf('function openNutrition67()'),main.indexOf('function touchQuickOverlay()'));
 assert.match(body,/shell.append\(overlay\)/);assert.match(body,/lastEditRenderSignature=editRenderSignature\(\)/);assert.match(body,/function closeNutrition67\(\)\{dismissNutritionQuick230\(\);/);
 const overlay=main.slice(main.indexOf('function nutritionQuickOverlay()'),main.indexOf('function bindNutritionPanel67('));assert.doesNotMatch(overlay,/quickEnergyMeter\(|proteinBudgetAlert180\(/);
 assert.match(main,/if\(action==='pj92-food-close'\|\|action==='pj92-food-close-backdrop'\)\{closeNutrition67\(\);return;/);
});
test('production journal sends and applies planning data; all six block mutation routes use versioned setter',()=>{
 assert.match(main,/planning67=planningPayload67\(st\)/);assert.match(main,/if\(m.planning67\)applyPlanning67\(st,m.planning67\)/);
 assert.equal((main.match(/setPlanning67\((st|s),/g)||[]).length,5);assert.doesNotMatch(main,/\.dailyPlanBlocks=/);
 assert.match(main,/await waitJournalQuiet67\(\);assertSession\(\)/);assert.match(main,/if\(silent&&nutritionQuickOpen&&!journalQuiet67\(\)\)/);
});
