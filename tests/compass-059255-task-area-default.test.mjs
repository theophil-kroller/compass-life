import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NEXT_ACTION_AREAS_235,nextActionCategoryForArea235,editCategory240,nextActionArea235,matchesNextActionFilters235} from '../client/src/next-action-organization-v059235.js';
import {priorityField65} from '../client/src/priority-control-v059262.js';
import {validLocalTask} from '../client/src/tasks.js';
const main=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
const formCode=main.slice(main.indexOf('function categoryOptions('),main.indexOf('function taskProgressInline('));
const form=new Function('NEXT_ACTION_AREAS_235','editCategory240','state','h','checklistMarkup228','dateControl','projectOptions','taskParentOptions','ico','priorityField65',formCode+'return taskCreateForm;')(NEXT_ACTION_AREAS_235,editCategory240,{projects:{}},String,()=>'',()=>'',()=>'',()=>'',()=>'',priorityField65);
const workflow=main.slice(main.indexOf('function workflowScreen(which)'),main.indexOf('\nfunction ',main.indexOf('function workflowScreen(which)')+10));
const call=workflow.match(/\$\{(taskCreateForm\([^}]+\))\}<\/details>/)[1];
const render=new Function('taskCreateForm','nextActionCategoryForArea235','which','nextAreaFilter235','return '+call);
const selected=html=>html.match(/<select name="category">([^]*?)<\/select>/)[1].match(/<option value="([^"]+)" selected>/)[1];
test('all five area filters preselect a valid stored category and new tasks match their filter',()=>{
 for(const a of NEXT_ACTION_AREAS_235.filter(x=>x.id!=='general')){
  const category=selected(render(form,nextActionCategoryForArea235,'next',a.id));
  assert.equal(category,a.category);
  const task={title:'New task',category,workflow:'next',plannedDate:null,dueDate:null};
  assert.ok(validLocalTask(task));assert.ok(matchesNextActionFilters235(task,{}, {area:a.id}));
 }
});
test('all, unassigned, unknown and non-Next Actions contexts preserve the existing neutral default',()=>{
 for(const area of ['all','general','unknown'])assert.equal(selected(render(form,nextActionCategoryForArea235,'next',area)),'Allgemein');
 for(const scope of ['hold','flagged'])assert.equal(selected(render(form,nextActionCategoryForArea235,scope,'teaching')),'Allgemein');
 assert.equal(selected(form()),'Allgemein');assert.equal(selected(form('2026-12-11')),'Allgemein');
 assert.equal(selected(form('','project-id','parent-id')),'Allgemein');
 assert.equal(nextActionArea235({category:'Allgemein',projectId:'p'},{projects:{p:{category:'Forschung'}}}),'research');
});
test('form retains all category choices and submit uses user-selected value rather than current filter',()=>{
 const html=render(form,nextActionCategoryForArea235,'next','teaching');
 const select=html.match(/<select name="category">([^]*?)<\/select>/)[1];
 assert.equal((select.match(/<option /g)||[]).length,6);
 assert.equal((select.match(/ selected>/g)||[]).length,1);
 assert.match(main,/category:fd\.get\('category'\)\|\|'Allgemein'/);
 assert.match(main,/s\.tasks\[t\.id\]=t;s\.taskPending\[t\.id\]=true/);
});
