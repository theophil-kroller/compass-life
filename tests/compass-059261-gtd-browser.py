"""Chromium component test of production Next Actions markup, scoped handlers and project repaint.
Synthetic state, simplified unrelated UI helpers, in-memory mutation adapter, not full PWA."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
def extract(name):
 a=main.index('function '+name+'(');b=main.index('\nfunction ',a+10);return main[a:b]
mods='\n'.join(re.sub(r'^import .*?;\n','',(root/'client/src'/name).read_text(),flags=re.M).replace('export ','') for name in ['folder-icons-v35.js','tasks.js','task-friction-v57715.js','next-action-organization-v059235.js','inbox-order-v34.js'])
funcs='\n'.join(extract(n) for n in ['categoryOptions','workflowOptions','taskCreateForm','taskProgressInline','taskList','workflowScreen','bindNextFilters61','bindNextDrag61','bindAreaChips61','bindRename61','refreshNext61','refreshProject61','renderGtd61'])
handlers=main[main.index(" if(action==='next-area-filter')"):main.index(" if(action==='smart-tape-region')")]
script=mods+'''
const app=document.querySelector('#app'),h=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),ico=()=>'',performanceTrace={start:()=>performance.now(),end:()=>{}};
const state={tasks:{a:{id:'a',title:'Korrektur',category:'Lehre'},b:{id:'b',title:'Verwaltung',category:'Verwaltung'},c:{id:'c',title:'Unzugeordnet',category:'Allgemein'}},projects:{},taskPending:{},uiPreferences:{}};
let tab='next',selectedTaskId=null,selectedProjectId=null,inlineEditingTaskId=null,inspirationRatingTask23=null,projectVaultView48=null,compass58ToolsOpen=false,compass58InspectorHidden=true;
let nextAreaFilter235='all',nextStatusFilter235='all',nextLabel240='',nextEnergy240='',nextSearchTerm235='',contextFilter='',nextMore240=false,nextActionsVisibleLimit=80;const NEXT_ACTIONS_BATCH=80;
const yesterdayIntentions=()=>[],previousLocalDay=()=>'',filterContextTasks=(t)=>t,contextChoices=()=>[],checklist228=()=>[],checklistMarkup228=()=>'',dateControl=()=>'',projectOptions=()=>'',taskParentOptions=()=>'',overdueTask59=()=>false,inlineTaskTitle=(t,content)=>`<span>${content}</span>`,taskEditor=()=>'<form id="task-edit-form"><input name="note" value="Inspector draft"></form>',chrome=x=>x;
let fullRenders=0,dirty=false;const editDraftGuard={pending:()=>dirty?['draft']:[],beforeRender:()=>null,afterRender:()=>{}},editRenderSignature=()=>'',researchProjectScope61=()=>({ids:new Set()}),bindTabNavigation53=()=>{},bindChecklist228=()=>{},bindTaskCreate61=()=>{},bindProjectForms61=()=>{},bindTreeDrag61=()=>{},wireSmartTags=()=>{};let lastEditRenderSignature='';
const stamp=()=>new Date().toISOString(),rememberTag=()=>{},toast=(m,e)=>{if(e)throw Error(m)},uiFeedback230=()=>{};
async function mutate(fn,form,skip,opts){fn(state);opts?.onApplied?.();}
function compass55BindDataActions(root){for(const b of root.querySelectorAll('[data-action]'))b.onclick=()=>runAction(b.dataset.action,b.dataset.id);}
function projectScreen(){return `<div class="compass58-workspace"><div class="compass58-sidebar-list">${selectedProjectId}</div><details class="compass58-mobile-explorer"><summary>Explorer</summary></details><button data-action="project-select" data-id="p2">Project 2</button></div>`;}
function render(){fullRenders++;app.innerHTML='<header id="stable">Compass</header>'+(tab==='next'?workflowScreen('next'):projectScreen());compass55BindDataActions(app);bindNextFilters61(app);bindNextDrag61(app);bindAreaChips61(app);const f=app.querySelector('#task-create-form');if(f){f.dataset.compassDraftKey='draft';f.oninput=()=>dirty=true;}}
function runAction(action,id){'''+handlers+'''if(action==='project-select'){selectedProjectId=id;renderGtd61();}}
'''+funcs+'''
render();window.test={state, get full(){return fullRenders},get dirty(){return dirty},set dirty(v){dirty=v},project(){tab='projects';selectedProjectId='p1';render();}};
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':width,'height':844});page.set_default_timeout(4000)
  page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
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
  page.evaluate('test.project();window.stable=document.querySelector("#stable")');page.locator('[data-action=project-select]').click()
  assert page.locator('.compass58-sidebar-list').inner_text()=='p2'
  assert page.evaluate('test.full===2 && stable===document.querySelector("#stable")')
  print(f'{width}px: filters, search focus, area assignment, create draft, inspector identity, scoped project repaint passed',flush=True)
  page.close()
 browser.close()
