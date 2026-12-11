"""Chromium integration of actual task form, filter action and submit handler.
Uses synthetic state and a local in-memory mutate stub, not a live Vault.
"""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
form=main[main.index('function categoryOptions('):main.index('function taskProgressInline(')]
workflow=main[main.index('function workflowScreen(which)'):main.index('\nfunction ',main.index('function workflowScreen(which)')+10)]
call=re.search(r'\$\{(taskCreateForm\([^}]+\))\}</details>',workflow).group(1)
filter_action=main[main.index(" if(action==='next-area-filter')"):main.index(" if(action==='next-status-filter')")]
submit=main[main.index('function bindTaskCreate61('):main.index('function bindProjectForms61(')]
modules='\n'.join(re.sub(r'^import .*?;\n','',(root/'client/src'/name).read_text(),flags=re.M).replace('export ','') for name in ['folder-icons-v35.js','tasks.js','task-friction-v57715.js','next-action-organization-v059235.js'])
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [390,1440]:
  page=browser.new_page(viewport={'width':width,'height':844});page.set_default_timeout(5000)
  page.set_content('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
  page.add_script_tag(content=modules+'''
if(!crypto.randomUUID)crypto.randomUUID=()=> '00000000-0000-4000-8000-'+String(Object.keys(state.tasks).length+1).padStart(12,'0');
const app=document.querySelector('#app'),state={projects:{},tasks:{},taskPending:{}};
const h=String,checklistMarkup228=()=>'',dateControl=()=>'',projectOptions=()=>'',taskParentOptions=()=>'',ico=()=>'',resolveNewTaskProject=()=>({projectId:null,contextual:false}),stamp=()=>new Date().toISOString(),withChecklist228=()=>'',checklistFromForm228=()=>[],rememberTag=()=>{};
let which='next',nextAreaFilter235='all',nextActionsVisibleLimit=80,treeCreateKind='',treeCreateParent=null,treeTaskParent=null,selectedTaskId=null,selectedProjectId=null;
const toast=(msg,error)=>{if(error)throw Error(msg);};const uiFeedback230=()=>{},renderGtd61=()=>render();let tab='next';
async function mutate(fn,form,flag,opts){fn(state);opts.onApplied();}
'''+form+'''
function render(){app.innerHTML=`<div>${['all',...NEXT_ACTION_AREAS_235.map(x=>x.id)].map(x=>`<button data-area="${x}">${x}</button>`).join('')}</div><details><summary>Neue Aufgabe hinzufügen</summary>${'''+call+'''}</details><div id="tasks">${Object.values(state.tasks).filter(t=>matchesNextActionFilters235(t,state,{area:nextAreaFilter235})).map(t=>`<p>${t.title}</p>`).join('')}</div>`;app.querySelectorAll('[data-area]').forEach(el=>el.onclick=()=>runAction('next-area-filter',el.dataset.area));bindTaskCreate61(app);}
'''+submit+'''
function runAction(action,id){'''+filter_action+'''}
window.testState=state;render();window.ready=true;''')
  page.wait_for_function('window.ready===true')
  for area,category in [('teaching','Lehre'),('research','Forschung'),('admin','Verwaltung'),('counseling','Beziehungsdynamiken'),('private','Privat'),('general','Allgemein'),('all','Allgemein')]:
   page.locator(f'[data-area={area}]').click();page.locator('summary').first.click();page.locator('[name=title]').fill('Test '+area)
   assert page.locator('[name=category]').input_value()==category
   page.locator('#task-create-form button[type=submit]').click()
   assert page.locator('#tasks').get_by_text('Test '+area,exact=True).count()==1
   assert page.evaluate('(title)=>Object.values(testState.tasks).find(t=>t.title===title).category','Test '+area)==category
  page.locator('[data-area=teaching]').click();page.locator('summary').first.click();page.locator('[name=title]').fill('Override');page.locator('.tree-advanced summary').click();page.locator('[name=category]').select_option('Privat');page.locator('#task-create-form button[type=submit]').click()
  assert page.locator('#tasks').get_by_text('Override',exact=True).count()==0
  page.locator('[data-area=private]').click();assert page.locator('#tasks').get_by_text('Override',exact=True).count()==1
  print(f'{width}px: 7 filter defaults, actual FormData submit and manual override passed',flush=True)
  page.close()
 browser.close()
