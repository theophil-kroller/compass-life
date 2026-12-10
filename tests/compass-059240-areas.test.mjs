import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NEXT_ACTION_AREAS_235,nextActionArea235,nextActionLabels240,nextActionLabelChoices240,editCategory240,assignArea240,checkedLabels240,matchesNextActionFilters235} from '../client/src/next-action-organization-v059235.js';
import {taskNoteWithFriction} from '../client/src/task-friction-v57715.js';
import {validLocalTask,validProject} from '../client/src/tasks.js';
import {validTask} from '../worker/src/tasks.js';
import {validProjectPayload} from '../worker/src/projects.js';
const state={projects:{r:{category:'Forschung'},folder:{category:'Lehre'},p:{category:'Allgemein',parentId:'folder'},c:{category:'Beziehungsdynamiken'},loop:{category:'Allgemein',parentId:'loop'}}};
const id='11111111-1111-4111-8111-111111111111';
const task=(category,extra={})=>({id,title:'Aufgabe',note:'',category,tags:[],contextTags:[],workflow:'next',completed:false,archived:false,baseVersion:0,...extra});
test('new private tasks have no automatic family label; client and worker both accept private',()=>{
 const t=assignArea240(task('Allgemein',{title:'Arbeitnehmerveranlagung'}),'private');assert.equal(t.category,'Privat');assert.deepEqual(t.tags,[]);assert.equal(nextActionArea235(t,state),'private');assert.ok(validLocalTask(t));assert.ok(validTask(t));
 const p={id,title:'Privat',outcome:'',category:'Privat',status:'active',baseVersion:0};assert.ok(validProject(p));assert.ok(validProjectPayload(p));
});
test('legacy categories remain readable, labels survive explicit assignment, no mutation or date changes',()=>{
 for(const [old,area,label] of [['Pruefungen','teaching','prüfungen'],['Familie','private','familie'],['Meeting','admin','meeting'],['Weiterbildung','general','weiterbildung']]){
  const t=task(old,{tags:['uko'],contextTags:['büro'],dueDate:'2026-12-11',plannedDate:'2026-12-10'}),before=structuredClone(t);assert.equal(nextActionArea235(t,state),area);assert.deepEqual(nextActionLabels240(t),['uko',label]);const moved=assignArea240(t,'private');assert.deepEqual(moved.tags,['uko',label]);assert.deepEqual(moved.contextTags,t.contextTags);assert.equal(moved.dueDate,t.dueDate);assert.equal(moved.plannedDate,t.plannedDate);assert.deepEqual(t,before);assert.ok(validTask(t));assert.ok(validTask(moved));
 }
});
test('project inheritance supports parent folders, explicit overrides and cycles',()=>{
 assert.equal(nextActionArea235(task('Allgemein',{projectId:'p'}),state),'teaching');assert.equal(nextActionArea235(task('Weiterbildung',{projectId:'c'}),state),'counseling');assert.equal(nextActionArea235(task('Meeting',{projectId:'r'}),state),'research');assert.equal(editCategory240(task('Meeting',{projectId:'r'}),state),'Allgemein');assert.equal(nextActionArea235(task('Privat',{projectId:'r'}),state),'private');assert.equal(nextActionArea235(task('Allgemein',{projectId:'loop'}),state),'general');
});
test('area, label, energy, overdue and text filters compose',()=>{
 const t=task('Meeting',{title:'UKO',tags:['uko'],dueDate:'2026-12-09',note:taskNoteWithFriction('',{effort:'high'})});const opts={area:'admin',label:'meeting',energy:'high',status:'overdue',query:'uko',today:'2026-12-10'};assert.ok(matchesNextActionFilters235(t,state,opts));for(const extra of [{area:'private'},{label:'familie'},{energy:'low'},{status:'today'}])assert.equal(matchesNextActionFilters235(t,state,{...opts,...extra}),false);assert.deepEqual(nextActionLabelChoices240([t,task('Familie')]),['familie','meeting','uko']);
});
test('legacy label can be removed explicitly; excess labels cannot silently truncate',()=>{
 assert.deepEqual(checkedLabels240('UKO, #Meeting, uko'),['uko','meeting']);assert.deepEqual(checkedLabels240(''),[]);const t=task('Familie',{tags:Array.from({length:12},(_,i)=>'tag'+i)});assert.throws(()=>assignArea240(t,'private'),/12 Labels/);assert.equal(t.tags.length,12);assert.equal(t.category,'Familie');
});
test('active UI uses common areas, separate labels and progressive disclosure, retains UKO',()=>{
 const s=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');const wd=readFileSync(new URL('../client/src/workday-v059237.js',import.meta.url),'utf8');assert.equal(NEXT_ACTION_AREAS_235.filter(a=>a.id!=='general').length,5);assert.match(s,/categoryOptions\(editCategory240\(t,state\)\)/);assert.match(s,/id="next40-labels" name="tags"/);assert.match(s,/next40-more/);assert.match(s,/next40-label-filter/);assert.match(s,/next40-energy-filter/);assert.match(s,/tags:\['uko','meeting'\]/);assert.match(wd,/NEXT_ACTION_AREAS_235\.filter/);assert.match(wd,/nextActionLabels240\(x.task\)/);
});
