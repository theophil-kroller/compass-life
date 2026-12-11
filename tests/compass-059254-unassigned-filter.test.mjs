import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NEXT_ACTION_AREAS_235,nextActionAreaCounts235,matchesNextActionFilters235,assignArea240} from '../client/src/next-action-organization-v059235.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const state={projects:{r:{category:'Forschung'},p:{category:'Allgemein'}}};
const tasks=[{id:'empty',tags:['uko']},{id:'general',category:'Allgemein',projectId:'p'},{id:'inherited',category:'Allgemein',projectId:'r'},{id:'direct',category:'Privat'},{id:'legacy',category:'Weiterbildung'}];
const unassigned=items=>items.filter(t=>matchesNextActionFilters235(t,state,{area:'general'}));
test('unassigned filter excludes inherited areas and counts only unresolved tasks',()=>{
 assert.deepEqual(unassigned(tasks).map(t=>t.id),['empty','general','legacy']);
 assert.equal(nextActionAreaCounts235(tasks,state).general,3);
 const changed=tasks.map(t=>t.id==='empty'?assignArea240(t,'admin'):t);
 assert.deepEqual(unassigned(changed).map(t=>t.id),['general','legacy']);
 assert.equal(nextActionAreaCounts235(changed,state).general,2);
 assert.deepEqual(changed[0].tags,['uko']);
 assert.equal(tasks[0].category,undefined);
});
test('primary area bar renders unassigned once, including zero count, without a drag assignment',()=>{
 const body=main.slice(main.indexOf(' const areaFilters=which'),main.indexOf(' const statusFilters=which'));
 const render=new Function('which','nextAreaFilter235','contextTasks','areaCounts','NEXT_ACTION_AREAS_235','h',body+'return areaFilters;');
 for(const selected of ['all','general','research']){
  const html=render('next',selected,tasks,nextActionAreaCounts235(tasks,state),NEXT_ACTION_AREAS_235,String);
  assert.equal((html.match(/data-id="general"/g)||[]).length,1);
  const button=html.match(/<button[^>]*data-id="general"[^>]*>[^]*?<\/button>/)[0];
  assert.match(button,/Ohne Bereich <small>3<\/small>/);
  assert.ok(button.includes(`aria-pressed="${selected==='general'}"`));
  assert.doesNotMatch(button,/draggable|data-next-area-drag/);
  assert.equal((html.match(/data-next-area-drag=/g)||[]).length,5);
 }
 assert.match(render('next','general',[],nextActionAreaCounts235([],state),NEXT_ACTION_AREAS_235,String),/Ohne Bereich <small>0<\/small>/);
 assert.equal(render('hold','general',[],{},NEXT_ACTION_AREAS_235,String),'');
 const screen=main.slice(main.indexOf('function workflowScreen(which)'),main.indexOf('\nfunction ',main.indexOf('function workflowScreen(which)')+10));
 assert.equal((screen.match(/data-id="general"/g)||[]).length,1);
 assert.match(screen,/\$\{areaFilters\}\$\{priorityFilters62\(nextPriorityFilter65,prioritySort64,\x27next\x27\)\}<details class="next40-more"/);
 assert.doesNotMatch(screen,/nextMore240\|\|nextAreaFilter235==='general'/);
});
