import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
 NEXT_ACTION_AREAS_235,nextActionArea235,nextActionAreaCounts235,nextActionFlags235,
 nextActionStatusCounts235,nextActionSearchText235,matchesNextActionFilters235,nextActionCategoryForArea235
} from '../client/src/next-action-organization-v059235.js';

const state={projects:{research:{id:'research',title:'Low-Carbon Business Models',category:'Forschung'},teaching:{id:'teaching',title:'Entrepreneurship',category:'Lehre'}}};
const tasks=[
 {id:'r',title:'Ethics Guideline aktualisieren',category:'Allgemein',projectId:'research',plannedDate:'2026-12-09',note:'Feedback der Ethikkommission prüfen'},
 {id:'l',title:'Prüfung korrigieren',category:'Pruefungen',projectId:'teaching',plannedDate:'2026-12-10'},
 {id:'a',title:'Jour Fixe vorbereiten',category:'Meeting',dueDate:'2026-12-09'},
 {id:'p',title:'Nathanael Praktikumsplatz suchen',category:'Familie'},
 {id:'g',title:'Kabel kaufen',category:'Allgemein'}
];
const today='2026-12-10',yesterdayIds=new Set(['a']);

test('area perspectives reuse existing task category and fall back to project category only for Allgemein',()=>{
 assert.deepEqual(NEXT_ACTION_AREAS_235.map(x=>x.id),['general','research','teaching','exams','admin','meeting','training','private','counseling']);
 assert.equal(nextActionArea235(tasks[0],state),'research');
 assert.equal(nextActionArea235(tasks[1],state),'exams');
 assert.equal(nextActionArea235(tasks[2],state),'meeting');
 assert.equal(nextActionArea235(tasks[3],state),'private');
 assert.equal(nextActionArea235(tasks[4],state),'general');
 assert.deepEqual(nextActionAreaCounts235(tasks,state),{general:1,research:1,teaching:0,exams:1,admin:0,meeting:1,training:0,private:1,counseling:0});
});

test('planned yesterday is distinct from a hard overdue deadline and today planning',()=>{
 const flags=nextActionFlags235(tasks[0],today,yesterdayIds);
 assert.equal(flags.carried,true);assert.equal(flags.overdue,false);assert.equal(flags.plannedToday,false);
 const meeting=nextActionFlags235(tasks[2],today,yesterdayIds);
 assert.equal(meeting.carried,true);assert.equal(meeting.overdue,true);
 const due=nextActionFlags235(tasks[1],today,yesterdayIds);
 assert.equal(due.plannedToday,true);assert.equal(due.overdue,false);
 assert.deepEqual(nextActionStatusCounts235(tasks,today,yesterdayIds),{all:5,carried:2,today:1,overdue:1,other:2});
});

test('area, status and text filters combine without changing task data',()=>{
 const original=structuredClone(tasks);
 assert.equal(matchesNextActionFilters235(tasks[0],state,{area:'research',status:'carried',today,yesterdayIds}),true);
 assert.equal(matchesNextActionFilters235(tasks[0],state,{area:'teaching',status:'carried',today,yesterdayIds}),false);
 assert.equal(matchesNextActionFilters235(tasks[1],state,{area:'exams',status:'today',today,yesterdayIds}),true);
 assert.equal(matchesNextActionFilters235(tasks[2],state,{status:'overdue',today,yesterdayIds}),true);
 assert.equal(nextActionSearchText235(tasks[0],state).includes('low-carbon business models'),true);
 assert.equal(matchesNextActionFilters235(tasks[0],state,{query:'feedback der ethikkommission',today,yesterdayIds}),true);
 assert.equal(matchesNextActionFilters235(tasks[0],state,{query:'nicht vorhanden',today,yesterdayIds}),false);
 assert.deepEqual(tasks,original);
});

test('Next Actions UI exposes search and filters while disabling manual reorder in filtered views',()=>{
 const source=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 assert.match(source,/id="next35-search-input"/);
 assert.match(source,/data-action="next-area-filter"/);
 assert.match(source,/data-action="next-status-filter"/);
 assert.match(source,/data-next-carried=/);
 assert.match(source,/data-next-search=/);
 assert.match(source,/const allowNextReorder=!activeNextFilters/);
 assert.match(source,/if\(action==='next-filters-reset'\)/);
});

test('exact area assignments map to valid stored task categories',()=>{
 assert.equal(nextActionCategoryForArea235('research'),'Forschung');
 assert.equal(nextActionCategoryForArea235('teaching'),'Lehre');
 assert.equal(nextActionCategoryForArea235('admin'),'Verwaltung');
 assert.equal(nextActionCategoryForArea235('private'),'Familie');
 assert.equal(nextActionCategoryForArea235('general'),'Allgemein');
 assert.equal(nextActionCategoryForArea235('unknown'),'Allgemein');
});

test('task inspector exposes one visible area field and accepts dragged area filters',()=>{
 const source=readFileSync(new URL('../client/src/main-full-v57759402510.js',import.meta.url),'utf8');
 const start=source.indexOf('function taskEditor()'),end=source.indexOf('\nfunction ',start+10);
 const editor=source.slice(start,end);
 assert.match(editor,/class="next35-area-assign" data-next-area-drop/);
 assert.match(editor,/id="next35-task-area" name="category"/);
 assert.equal((editor.match(/name="category"/g)||[]).length,1,'category must be submitted only once');
 assert.ok(editor.indexOf('class="next35-area-assign"')<editor.indexOf('<details class="inspector-extra v559-metadata">'),'area field must be outside collapsed metadata');
 assert.match(source,/draggable="true" class="next35-filter-chip[\s\S]*data-next-area-drag=/);
 assert.match(source,/compass-next-area:/);
 assert.match(source,/areaDrop\.ondrop=/);
 assert.match(source,/nextActionCategoryForArea235\(match\[1\]\)/);
});
