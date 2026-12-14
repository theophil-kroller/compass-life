import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const main=read('client/src/main-full-v57759402510.js');
const workday=read('client/src/workday-v059237.js');
const checklist=read('client/src/contextual-productivity-v059228.js');
const css=read('client/src/work-focus-v0592103.css');

test('scheduled workday task block exposes progress and opens its existing task inspector',()=>{
 assert.match(workday,/data-action="workday-task-open" data-id="\$\{h\(b\.taskId\)\}"/);
 assert.match(workday,/wd104-progress/);
 assert.match(workday,/progress max="\$\{target\}" value="\$\{Math\.min\(current,target\)\}"/);
 assert.match(main,/if\(action==='workday-task-open'\).*workdayTaskInspectorOpen104=true/s);
});

test('task inspector reuses the existing synced checklist and offers save or cancel back to workday',()=>{
 assert.match(main,/\$\{checklistMarkup228\(t\.note\)\}/);
 assert.match(main,/workdayTaskInspectorOpen104\?'<button type="button" class="secondary-btn" data-action="today-inspector-cancel">Abbrechen<\/button>'/);
 assert.match(main,/if\(workdayTaskInspectorOpen104\)\{workdayTaskInspectorOpen104=false;todayInspectorOpen=false;selectedTaskId=null;render\(true\);\}/);
 assert.match(main,/editDraftGuard\.commit\(form\);workdayTaskInspectorOpen104=false;todayInspectorOpen=false;selectedTaskId=null;render\(true\)/);
 assert.match(checklist,/export function checklist228/);
 assert.match(checklist,/export function withChecklist228/);
});

test('workday progress preview remains compact and keyboard accessible',()=>{
 assert.match(css,/\.wd38-block-open:focus-visible/);
 assert.match(css,/\.wd104-progress progress/);
});
