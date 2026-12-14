import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../client/src/'+name,import.meta.url),'utf8');
const coach=read('strength-coach-v5775910.js');
test('mobile capture controls are icon-only, preserve original actions and accessible names',()=>{
 const main=read('main-full-v57759402510.js'),css=read('context-companion-v059251.css');
 assert.match(main,/class="cc51-capture quick-utility-button work-keep102" data-action="capture-focus" aria-label="Inbox schnell erfassen" title="Inbox schnell erfassen">\$\{ico\('inbox',18\)\}<\/button>/);
 assert.match(main,/class="fw65-top-trigger work-secondary102"[^>]+data-action="feeling-open"[^>]+aria-label=/);
 assert.match(main,/class="quick-utility-button pj92-food-trigger work-keep102"[^>]+data-action="pj92-food-open"[^>]+aria-label=/);
 assert.match(css,/\.pj92-food-trigger \.quick-utility-label,\.shell\.mobile50-today \.utility-right \.fw65-top-trigger \.fw65-top-caption\{display:none!important\}/);
});
test('workout and action precede settings and analysis; no open attribute by default',()=>{
 const template=coach.slice(coach.indexOf('  dialog.innerHTML=`'),coach.indexOf('  const slForm='));
 const index=x=>template.indexOf(x);
 assert.ok(index('str620-launch')<index('str619-workout'));
 assert.ok(index('str619-workout')<index('str52-settings'));
 assert.ok(index('str52-development')<index('str626-context'));
 assert.ok(index('str52-development')<index('str35-cycle" aria-label'));
 assert.match(coach,/settingsOpen=dialog\.querySelector\('\.str52-settings'\)\?\.open\|\|false/);
 assert.match(coach,/developmentOpen=dialog\.querySelector\('\.str52-development'\)\?\.open\|\|false/);
});
test('safety and real alerts remain above exercise list; block controls are explicit',()=>{
 const template=coach.slice(coach.indexOf('  dialog.innerHTML=`'),coach.indexOf('  const slForm='));
 assert.ok(template.indexOf('sl88-pain')<template.indexOf('str619-workout'));
 assert.ok(template.indexOf("plan.health.status==='notice'")<template.indexOf('str619-workout'));
 assert.ok(template.indexOf('Entlastungswoche aktiv')<template.indexOf('str619-workout'));
 assert.match(template,/\['B','C'\]\.includes\(plan\.cycle\.recommendation\?\.code\)/);
 assert.match(coach,/if\(action==='new'&&!window\.confirm/);
 assert.match(coach,/onCycle\(\{action,today,startDay:/);
});
