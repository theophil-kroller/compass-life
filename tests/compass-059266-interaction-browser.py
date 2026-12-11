"""Chromium component test: actual .66 title/inspector handlers, synthetic tasks,
minimal inspector markup, real draft guard, simulated delayed/failing storage.
Not a production PWA or a live sync test."""
from pathlib import Path
import re, shutil, statistics
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
def extract(name):
 a=main.index('function '+name+'(');b=main.index('\nfunction ',a+10);return main[a:b]
# These functions include shared declarations between them; take the entire contiguous region.
scoped=main[main.index('function refreshTaskInspector66('):main.index('function compass55RefreshInspector(')]
funcs='\n'.join(extract(n) for n in ['inlineTaskTitle','compass55BindDataActions','bindRename61','projectTaskInspector66','bindTreeMove66'])
handlers=main[main.index("    if(action==='task-rename-start')"):main.index("    if(action==='today-inspector-close')")]+main[main.index("    if(action==='tree-task-select')"):main.index("    if(action==='shopping741-open')")]
draft=(root/'client/src/edit-draft-guard-v57716.js').read_text();draft=re.sub(r'^import .*?;\n','',draft,flags=re.M).replace('export ','')
script=draft+'''
const app=document.querySelector('#app'),h=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),ico=()=>'',performanceTrace={start:()=>performance.now(),end:()=>{}};
const state={tasks:Object.fromEntries(Array.from({length:80},(_,i)=>['t'+i,{id:'t'+i,title:'Task '+i,projectId:'p'}])),projects:{p:{id:'p',title:'Project'}},taskConflicts:{},taskPending:{}};
let tab='next',selectedTaskId=null,selectedProjectId='p',inlineEditingTaskId=null,compass58InspectorHidden=true,projectVaultView48=null,nextSearchTerm235='',lastEditRenderSignature='',full=0,writes=0,fail=false,moveLoads=0,feedback='';
const editRenderSignature=()=>tab+'|'+selectedTaskId,editDraftGuard=createEditDraftGuard({root:app,getState:()=>state,getContext:()=>({tab}),persist:async()=>{},delay:100000});
const bindChecklist228=()=>{},checklistFromForm228=()=>[],restoreChecklistDraft228=()=>{},compass55BindTaskEditForm=()=>{},compass55BindWaitingForm=()=>{},wireSmartTags=()=>{},refreshPriorityHints63=()=>{},compass55RefreshInspector=()=>false,refreshNext61=()=>true,stamp=()=>new Date().toISOString(),nextActionSearchText235=t=>t.title.toLowerCase(),uiFeedback230=m=>feedback=m,toast=m=>feedback=m,inspectorTitle=v=>v?.trim()||null;
function taskEditor(){const t=state.tasks[selectedTaskId];return t?`<form id="task-edit-form" data-id="${t.id}"><input name="title" value="${h(t.title)}"><textarea name="note"></textarea></form>`:'<p>Choose</p>';}
function treeTaskDestinationOptions(){moveLoads++;return '<option value="">Choose</option><option value="project:p">Project</option>';}
function render(){full++;const focus=editDraftGuard.beforeRender();const rows=Object.values(state.tasks).map(t=>tab==='next'?`<div class="task-row" data-next-row="${t.id}">${inlineTaskTitle(t,`<span><strong data-task-title-text>${h(t.title)}</strong><small>metadata</small></span>`)}</div>`:`<div class="tree-line" data-drop-type="task" data-drop-id="${t.id}">${inlineTaskTitle(t,`<span data-task-title-text>${h(t.title)}</span><span class="tree-muted">Due</span>`,'tree-task-select')}</div>`).join('');app.innerHTML='<header id="stable">Compass</header>'+(tab==='next'?`<div class="workflow-layout"><section class="work-card">${rows}<form id="task-create-form"><input name="title"></form></section><aside class="work-card"><div class="work-heading">Details</div>${taskEditor()}</aside></div>`:`<div class="compass58-workspace"><aside class="compass58-sidebar">Projects</aside><section class="compass58-center"><button data-action="compass58-inspector-toggle">Inspector</button><div class="compass58-outline">${rows}</div></section></div>`);compass55BindDataActions(app);bindRename61(app);editDraftGuard.afterRender(focus);}
async function mutate(fn,form,skip,opts){const old=structuredClone(state.tasks),pending={...state.taskPending};fn(state);opts.onApplied?.();writes++;await new Promise(r=>setTimeout(r,150));if(fail){state.tasks=old;state.taskPending=pending;opts.onFailed?.();render();throw Error('Simulated disk failure');}}
async function runAction(action,id){'''+handlers+'''}
'''+funcs+'\n'+scoped+'''
render();window.test={state,get full(){return full},get writes(){return writes},get feedback(){return feedback},get moveLoads(){return moveLoads},set fail(v){fail=v},project(){tab='projects';selectedTaskId=null;inlineEditingTaskId=null;render();}};
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':width,'height':844});page.set_default_timeout(5000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
  page.add_script_tag(content='(()=>{'+script+'})();')
  page.evaluate('window.stable=document.querySelector("#stable");window.row=document.querySelector("[data-next-row=t1]");window.create=document.querySelector("#task-create-form")')
  page.locator('#task-create-form input').fill('New task draft')
  page.locator('[data-action=task-select][data-id=t0]').click()
  page.locator('#task-edit-form textarea').fill('Keep note')
  page.locator('[data-action=task-select][data-id=t1]').click()
  page.locator('[data-action=task-select][data-id=t0]').click()
  assert page.locator('#task-edit-form textarea').input_value()=='Keep note'
  assert page.evaluate('test.full===1 && stable===document.querySelector("#stable") && row===document.querySelector("[data-next-row=t1]") && create===document.querySelector("#task-create-form")')
  page.locator('[data-action=task-rename-start][data-id=t0]').click()
  page.locator('.v559-rename-input').fill('Renamed <test>')
  page.locator('.v559-rename-input').press('Enter')
  # The title is visible before simulated 150 ms durability.
  page.wait_for_function('document.querySelector("[data-next-row=t0] [data-task-title-text]").textContent==="Renamed <test>"')
  assert page.evaluate('test.full===1 && test.writes===1 && row===document.querySelector("[data-next-row=t1]")')
  page.wait_for_function('document.querySelector("#task-edit-form [name=title]").value==="Renamed <test>"')
  assert page.locator('#task-edit-form textarea').input_value()=='Keep note'
  page.locator('[data-action=task-rename-start][data-id=t0]').click();page.locator('.v559-rename-input').fill('Discard');page.locator('.v559-rename-input').press('Escape')
  assert page.evaluate('test.full===1 && test.writes===1 && test.state.tasks.t0.title==="Renamed <test>"')
  page.evaluate('test.fail=true');page.locator('[data-action=task-rename-start][data-id=t0]').click();page.locator('.v559-rename-input').fill('Retry title');page.locator('.v559-rename-input').press('Enter')
  page.wait_for_function('test.feedback.includes("Simulated disk failure")')
  assert page.locator('.v559-rename-input').input_value()=='Retry title'
  assert page.evaluate('test.state.tasks.t0.title==="Renamed <test>"')
  page.evaluate('test.fail=false');page.locator('.v559-rename-input').press('Enter');page.wait_for_function('document.querySelector("#task-edit-form [name=title]").value==="Retry title"')
  assert page.locator('#task-edit-form textarea').input_value()=='Keep note'
  page.evaluate('test.project();window.stable=document.querySelector("#stable");window.center=document.querySelector(".compass58-center");window.before=test.full')
  page.locator('[data-action=tree-task-select][data-id=t0]').click()
  assert page.evaluate('test.moveLoads===0 && test.full===before && center===document.querySelector(".compass58-center")')
  page.locator('#tree-move-task-form select').focus();assert page.evaluate('test.moveLoads===1')
  page.locator('[data-action=tree-task-select][data-id=t1]').click();assert page.evaluate('test.moveLoads===1 && test.full===before')
  page.locator('[data-action=task-rename-start][data-id=t1]').click();page.locator('.v559-rename-input').fill('Project rename');page.locator('.v559-rename-input').press('Enter')
  page.wait_for_function('document.querySelector("#task-edit-form [name=title]").value==="Project rename"')
  assert page.evaluate('test.full===before && stable===document.querySelector("#stable") && center===document.querySelector(".compass58-center")')
  assert not errors,errors
  print(f'{width}px: scoped inspector, draft retention, rename save/cancel/retry, lazy move options passed',flush=True)
  page.close()
 browser.close()
