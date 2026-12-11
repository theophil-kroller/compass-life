""".65 Chromium component test: actual Next Actions/project outline markup and handlers.
Synthetic state and in-memory persistence; not full PWA or live sync."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
def extract(name):
 a=main.index('function '+name+'(');b=main.index('\nfunction ',a+10);return main[a:b]
mods='\n'.join(re.sub(r'^import .*?;\n','',(root/'client/src'/name).read_text(),flags=re.M).replace('export ','') for name in ['folder-icons-v35.js','tasks.js','task-friction-v57715.js','next-action-organization-v059235.js','inbox-order-v34.js','priority-control-v059262.js'])
mods+='\n'+(root/'client/src/plan-tree-index-v57717.js').read_text().replace('export ','').replace('const ordered=','const indexOrdered=').replace('orphans:ordered(','orphans:indexOrdered(')
funcs='\n'.join(extract(n) for n in ['categoryOptions','workflowOptions','taskCreateForm','taskProgressInline','taskList','workflowScreen','bindNextFilters61','bindNextDrag61','bindAreaChips61','bindRename61','refreshNext61','refreshProject61','renderGtd61','treeTaskRows','projectOutline65','refreshProjectOutline65','paintPriorityControls65'])
handlers=main[main.index(" if(action==='next65-priority-filter'"):main.index(" if(action==='workday62-priority-filter')")]+main[main.index(" if(action==='next-area-filter')"):main.index(" if(action==='smart-tape-region')")]
script=mods+'''
const app=document.querySelector('#app'),h=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),ico=()=>'',performanceTrace={start:()=>performance.now(),end:()=>{}};
const state={tasks:{a:{id:'a',title:'Korrektur',category:'Lehre',projectId:'p1',sortOrder:1},b:{id:'b',title:'Verwaltung',category:'Verwaltung',projectId:'p1',sortOrder:2},c:{id:'c',title:'Unzugeordnet',category:'Allgemein',projectId:'p1',sortOrder:3}},projects:{p1:{id:'p1',title:'Projekt',kind:'project',status:'active',projectType:'parallel'},p2:{id:'p2',title:'Projekt 2',kind:'project',status:'active'}},taskPending:{},uiPreferences:{},nextPriority62:{priorities:{a:{value:'q2',updatedAt:'2026-12-11T12:00:00Z'},b:{value:'q1',updatedAt:'2026-12-11T12:00:00Z'}}}};
let tab='next',selectedTaskId=null,selectedProjectId=null,inlineEditingTaskId=null,inspirationRatingTask23=null,projectVaultView48=null,compass58ToolsOpen=false,compass58InspectorHidden=true;
let prioritySort64='manual',nextPriorityFilter65='all',projectPriorityFilter65='all',projectResearch65=null;const treeTaskCollapsed=new Set();let priorityGesture62;const queuePriorityHints65=()=>{},refreshPriorityHints63=()=>{};
let nextAreaFilter235='all',nextStatusFilter235='all',nextLabel240='',nextEnergy240='',nextSearchTerm235='',contextFilter='',nextMore240=false,nextActionsVisibleLimit=80;const NEXT_ACTIONS_BATCH=80;
const yesterdayIntentions=()=>[],previousLocalDay=()=>'',filterContextTasks=(t)=>t,contextChoices=()=>[],checklist228=()=>[],checklistMarkup228=()=>'',dateControl=()=>'',projectOptions=()=>'',taskParentOptions=()=>'',overdueTask59=()=>false,inlineTaskTitle=(t,content)=>`<span>${content}</span>`,taskEditor=()=>'<form id="task-edit-form"><input name="note" value="Inspector draft"></form>',chrome=x=>x;
let fullRenders=0,dirty=false;const editDraftGuard={pending:()=>dirty?['draft']:[],beforeRender:()=>null,afterRender:()=>{}},editRenderSignature=()=>'',researchProjectScope61=()=>({ids:new Set()}),bindTabNavigation53=()=>{},bindChecklist228=()=>{},bindTaskCreate61=()=>{},bindProjectForms61=()=>{},bindTreeDrag61=()=>{},wireSmartTags=()=>{};let lastEditRenderSignature='';
const stamp=()=>new Date().toISOString(),rememberTag=()=>{},toast=(m,e)=>{if(e)throw Error(m)},uiFeedback230=()=>{};
async function mutate(fn,form,skip,opts){fn(state);opts?.onApplied?.();}
function compass55BindDataActions(root){for(const b of root.querySelectorAll('[data-action]'))b.onclick=()=>runAction(b.dataset.action,b.dataset.id);}
function projectScreen(){return `<div class="compass58-workspace"><div class="compass58-sidebar-list">${selectedProjectId}</div><details class="compass58-mobile-explorer"><summary>Explorer</summary></details><button data-action="project-select" data-id="p2">Project 2</button>${projectOutline65(state.projects[selectedProjectId])}<form id="project-draft"><input name="note" value="Draft"></form></div>`;}
function render(){fullRenders++;app.innerHTML='<header id="stable">Compass</header>'+(tab==='next'?workflowScreen('next'):projectScreen());compass55BindDataActions(app);bindNextFilters61(app);bindNextDrag61(app);bindAreaChips61(app);const f=app.querySelector('#task-create-form');if(f){f.dataset.compassDraftKey='draft';f.oninput=()=>dirty=true;}}
async function runAction(action,id){'''+handlers+'''if(action==='project-select'){selectedProjectId=id;renderGtd61();}}
'''+funcs+'''
priorityGesture62=bindPriority62(app,{move:async(source,target,after)=>{state.nextPriority62=mergePriority62(state.nextPriority62,moveOrder62(state,nextActions(state).map(x=>x.id),source,target,after,stamp()));renderGtd61();},priority:async(id,value)=>{state.nextPriority62=mergePriority62(state.nextPriority62,priorityChange62(id,value,stamp()));if(tab==='next')renderGtd61();else refreshProjectOutline65();paintPriorityControls65(app);},feedback:toast});
render();window.test={state, get full(){return fullRenders},get dirty(){return dirty},set dirty(v){dirty=v},project(){tab='projects';selectedProjectId='p1';render();}};
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':width,'height':844});page.set_default_timeout(4000)
  page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
  page.add_style_tag(content=(root/'client/src/priority-control-v059262.css').read_text()+'.task-row{display:flex;gap:4px;align-items:center}.tree-line{display:flex;align-items:center;gap:4px}.task-list{display:grid;gap:4px}')
  page.on("pageerror",lambda e: print("PAGE ERROR",e,flush=True))
  page.add_script_tag(content="(()=>{\n"+script+"\n})();")
  page.evaluate('window.stable=document.querySelector("#stable");window.form=document.querySelector("#task-create-form");window.inspector=document.querySelector("#task-edit-form")')
  page.locator('[data-action=next-area-filter][data-id=teaching]').click()
  assert page.locator('[data-next-row]').count()==1 and page.locator('[data-next-row]').get_attribute('data-next-row')=='a'
  assert page.locator('#task-create-form [name=category]').input_value()=='Lehre'
  page.locator('[data-action=next-area-filter][data-id=admin]').click()
  assert page.locator('#task-create-form [name=category]').input_value()=='Verwaltung'
  page.locator('.calm-create > summary').click();page.locator('#task-create-form [name=title]').fill('Unfertig')
  page.locator('[data-action=next-area-filter][data-id=general]').click()
  assert page.locator('#task-create-form [name=title]').input_value()=='Unfertig'
  assert page.locator('#task-create-form [name=category]').input_value()=='Verwaltung'
  assert page.evaluate('test.full===1 && stable===document.querySelector("#stable") && form===document.querySelector("#task-create-form") && inspector===document.querySelector("#task-edit-form")')
  page.locator('[data-action=next-area-filter][data-id=all]').click();page.locator('#next35-search-input').fill('Korrektur')
  assert page.locator('[data-next-row]').count()==1
  assert page.evaluate('document.activeElement.id==="next35-search-input" && test.full===1')
  page.locator('#next35-search-input').fill('');page.locator('[data-action=next-area-filter][data-id=general]').click()
  page.evaluate('''()=>{const dt=new DataTransfer();dt.setData('text/plain','compass-next-area:teaching');dt.setData('application/x-compass-area','teaching');document.querySelector('[data-next-row="c"]').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));}''')
  page.wait_for_function('test.state.tasks.c.category==="Lehre" && !document.querySelector("[data-next-row]")')
  page.locator('[data-action=next-area-filter][data-id=all]').click()
  page.locator('[data-action=next65-sort]').click()
  assert page.locator('[data-pc62-row]').evaluate_all('(rows)=>rows.map(r=>r.dataset.pc62Row)')==['b','a','c']
  assert page.locator('[data-pc62-grip]').first.is_disabled()
  page.locator('[data-action=next65-priority-filter][data-id=q2]').click()
  assert page.locator('[data-pc62-row]').count()==1
  page.locator('[data-action=next65-priority-filter][data-id=all]').click()
  page.locator('[data-action=next65-sort]').click()
  assert page.locator('[data-pc62-grip]').first.is_enabled()
  # Drag the last visible task to the first position via the actual six-dot handler.
  before=page.locator('[data-pc62-row]').evaluate_all('(rows)=>rows.map(r=>r.dataset.pc62Row)')
  source=page.locator('[data-pc62-grip]').last.bounding_box();target=page.locator('[data-pc62-row]').first.bounding_box()
  page.mouse.move(source['x']+source['width']/2,source['y']+source['height']/2);page.mouse.down();page.mouse.move(target['x']+12,target['y']+4,steps=12);page.mouse.up()
  page.wait_for_function('(id)=>document.querySelector("[data-pc62-row]").dataset.pc62Row===id',arg=before[-1])
  page.locator('[data-pc62-priority="a"]').select_option('q1')
  page.wait_for_function('test.state.nextPriority62.priorities.a.value==="q1"')
  page.locator('#task-create-form [name=priority65][value=q2]').check(force=True)
  assert page.locator('#task-create-form [name=priority65]:checked').input_value()=='q2'
  page.evaluate('test.project();window.stable=document.querySelector("#stable");window.draft=document.querySelector("#project-draft")')
  assert page.locator('[data-pc62-priority="a"]').input_value()=='q1'
  page.locator('[data-action=project65-priority-filter][data-id=q1]').click()
  assert page.locator('.pc65-project-tasks .tree-task').count()==2
  page.locator('[data-action=project65-priority-filter][data-id=all]').click()
  page.locator('[data-pc62-priority="c"]').select_option('q2')
  page.wait_for_function('test.state.nextPriority62.priorities.c.value==="q2"')
  page.locator('[data-action=project65-sort]').click()
  assert page.locator('.pc65-project-tasks .tree-drag-handle[draggable=true]').count()==0
  assert page.evaluate('test.full===2 && stable===document.querySelector("#stable") && draft===document.querySelector("#project-draft")')
  page.locator('[data-action=project-select]').click()
  assert page.locator('.compass58-sidebar-list').inner_text()=='p2'
  assert page.evaluate('test.full===2 && stable===document.querySelector("#stable")')
  print(f'{width}px: area filters, search, draft, priority sort/filter/edit, create radio, project scoped repaint passed',flush=True)
  page.close()
 browser.close()
