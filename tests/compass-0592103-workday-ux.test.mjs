import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const main=read('client/src/main-full-v57759402510.js');
const workday=read('client/src/workday-v059237.js');
const css=read('client/src/work-focus-v0592103.css');

test('Compass logo collapses and restores only the side navigation',()=>{
 assert.match(main,/class="brand-icon premium751-brandmark nav-toggle103" data-action="nav-toggle103"/);
 assert.match(main,/class="brand-icon nav-restore103" data-action="nav-toggle103"/);
 assert.match(main,/navCollapsed103\?' nav-collapsed103':''/);
 assert.match(css,/\.shell\.nav-collapsed103>\.sidebar\{display:none!important\}/);
 assert.match(css,/\.shell\.nav-collapsed103>\.workspace\{width:100%!important/);
});

test('the workday header owns its expand control and the utility bar stays intact',()=>{
 assert.match(workday,/data-action="workday-expand103" aria-pressed="\$\{expanded\}"/);
 assert.match(main,/expanded:workdayExpanded103/);
 assert.match(css,/\.shell\.workday-expanded103/);
 assert.doesNotMatch(main,/work-focus-toggle102|work-tools-toggle102|work-menu-toggle102/);
 assert.doesNotMatch(css,/\.utility-bar[^\n]*display:none/);
 assert.doesNotMatch(css,/\.utility-right[^\n]*display:none/);
});
