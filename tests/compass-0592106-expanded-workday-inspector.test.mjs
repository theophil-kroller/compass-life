import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const main=read('client/src/main-full-v57759402510.js');
const css=read('client/src/work-focus-v0592103.css');

test('Expanded workday uses compact inspector; unexpanded workday keeps the full task editor',()=>{
 assert.match(main,/workdayTaskInspectorOpen104&&workday37Active&&workdayExpanded103\?focusWorkdayTaskInspector105\(task\):`<section class="work-card inspector-card today-focus-inspector">/);
 assert.doesNotMatch(main,/workdayTaskInspectorOpen104&&workday37Active&&compass55Mode==='focus'/);
 assert.match(main,/function focusWorkdayTaskInspector105\(t\)/);
 assert.match(main,/data-action="today-inspector-close" title="Zurück zu Next Actions"/);
});

test('compact inspector provides existing counter, checklist toggles and child task completion',()=>{
 const panel=main.slice(main.indexOf('function focusWorkdayTaskInspector105'),main.indexOf('function compass55InspectorContent'));
 assert.match(panel,/data-action="task-progress-plus"/);
 assert.match(panel,/data-action="task-progress-minus"/);
 assert.match(panel,/data-action="workday-checklist-toggle"/);
 assert.match(panel,/data-action="workday-subtask-toggle"/);
 assert.match(main,/if\(action==='workday-checklist-toggle'\)[\s\S]*withChecklist228\(t\.note,items\)/);
 assert.match(main,/if\(action==='workday-subtask-toggle'\)[\s\S]*parentTaskId!==parent\.id/);
});

test('compact inspector stays restrained and responsive',()=>{
 assert.match(css,/\.fw105-compact\{display:grid;gap:12px/);
 assert.match(css,/\.fw105-check\.is-done/);
 assert.match(css,/@media\(max-width:800px\)\{\.fw105-compact/);
});

test('expanded workday displays the compact inspector beside the calendar after task selection',()=>{
 assert.match(main,/workday-task-open[\s\S]*workdayTaskInspectorOpen104=true;render\(true\)/);
 assert.match(css,/\.shell\.workday-expanded103 \.content-work>\.today-layout\.wd49-inspector\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(260px,320px\)/);
 assert.match(css,/\.shell\.workday-expanded103 \.content-work>\.today-layout\.wd49-inspector>\.inspector-rail\{display:flex!important/);
 assert.match(css,/@media\(max-width:800px\)\{[\s\S]*today-layout\.wd49-inspector\{display:flex;flex-direction:column/);
});

test('open task inspector is the only content in the right rail; recommendations return when it closes',()=>{
 const inspector=main.slice(main.indexOf('function compass55InspectorContent'),main.indexOf('let ctx40Expanded'));
 assert.match(inspector,/if\(todayInspectorOpen&&task&&!task\.archived\)return workdayTaskInspectorOpen104&&workday37Active&&workdayExpanded103\?/);
 assert.match(inspector,/return \(compass56RecommendationMarkup[\s\S]*\+todayHealth227\(\);/);
 const workspace=main.slice(main.indexOf('function compass56TodayWorkspace'),main.indexOf('// Menu catalog module'));
 assert.doesNotMatch(workspace,/compass56RecommendationButton\(\)\+todayHealth227\(\)/);
});
