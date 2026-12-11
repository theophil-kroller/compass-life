import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectDescendantIds,nextActions} from '../client/src/tasks.js';
import {researchProjectScope61,researchCockpitModel221} from '../client/src/research-cockpit-v059221.js';
import {yesterdayIntentions} from '../client/src/yesterday-intentions-v57710.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const day='2026-12-11';
const p=(id,title,parentId=null,extra={})=>({id,title,parentId,status:'active',kind:'project',...extra});
const t=(id,projectId,extra={})=>({id,title:id,projectId,category:'Allgemein',workflow:'next',...extra});
test('research scope preserves membership and active project selection without evaluating tasks',()=>{
 const s={projects:{r:p('r','Dissertation'),a:p('a','Paper','r'),b:p('b','Teaching'),c:p('c','Child','a'),h:p('h','Held','r',{status:'hold'})},tasks:{a:t('a','a'),b:t('b','b')}};
 const scope=researchProjectScope61(s);assert.deepEqual([...scope.ids],['r','h','a','c']);assert.deepEqual([...researchCockpitModel221(s,day).ids],[...scope.ids]);
 const noTasks={projects:s.projects,get tasks(){throw Error('must not inspect tasks')}};assert.deepEqual([...researchProjectScope61(noTasks).ids],[...scope.ids]);
 s.uiPreferences={researchProject221:'b'};assert.deepEqual([...researchProjectScope61(s).ids],['b']);
});
test('descendant index preserves ordering and handles cycles',()=>{
 const s={projects:{r:p('r','Root','c'),b:p('b','B','r'),a:p('a','A','r'),c:p('c','C','a')}};assert.deepEqual([...projectDescendantIds(s,'r')],['a','c','b']);
});
test('yesterday intent availability matches Next Actions with open children and sequential projects',()=>{
 const s={projects:{r:p('r','Research',null,{projectType:'sequential'})},tasks:{a:t('a','r',{plannedDate:'2026-12-10',sortOrder:1}),b:t('b','r',{plannedDate:'2026-12-10',sortOrder:2}),c:t('c','r',{parentTaskId:'a',sortOrder:1,plannedDate:'2026-12-10'})}};
 const available=new Set(nextActions(s,day).map(x=>x.id));for(const row of yesterdayIntentions(s,day))assert.equal(row.canPlan,available.has(row.task.id));
});
test('scoped filter and project navigation preserve existing form and bind new controls',()=>{
 assert.match(main,/function refreshNext61\(\)/);assert.match(main,/if\(child!==create\)child.remove\(\)/);assert.match(main,/editDraftGuard.pending\(\).includes\(form.dataset.compassDraftKey\)/);assert.match(main,/nextAreaFilter235=id;nextActionsVisibleLimit=80;renderGtd61\(\)/);assert.match(main,/old.replaceWith\(fresh\);compass55BindDataActions\(fresh\)/);assert.match(main,/bindTreeDrag61\(fresh\)/);assert.match(main,/researchProjectScope61\(state\).ids.has\(selectedProjectId\)/);
});
test('task creation and area assignment retain durable journal and failure handling',()=>{
 assert.match(main,/taskForm.dataset.saving61/);assert.match(main,/singleTaskId:taskId,inlineGtd:true,onApplied:\(\)=>renderGtd61\(\)/);assert.match(main,/await gtdDurableWrite/);assert.match(main,/if\(newlyCompleted&&state\?\.tasks\?\.\[id\]\?\.completed\)/);
});
