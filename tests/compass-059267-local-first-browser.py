"""Chromium component test of production menu/food actions with synthetic state and delayed/failing storage.
No live cloud, real user vault, or production PWA is used."""
from pathlib import Path
import json,subprocess,re,shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {nutritionQuickView} from './client/src/personal-journal-v5692.js';import {quantityPicker180} from './client/src/nutrition-quantity-picker-v059180.js';const state={nutritionJournal:{entries:[{id:'a',foodId:'banana',at:new Date(Date.now()-86400000).toISOString()}],customFoods:[]}};console.log(JSON.stringify({menu:nutritionQuickView(state),quantity:quantityPicker180()}));"""],cwd=root,text=True))
menu=(root/'client/src/food-menu-v059148.js').read_text().replace('export ','')
gate=(root/'client/src/ui-interaction-v059230.js').read_text().replace('export function','function')
helpers=main[main.index('let nutritionMenuCache67='):main.index('function touchQuickOverlay()')]
status=main[main.index('function nutritionWriteStatus230('):main.index('function dismissNutritionInspector230()')]
capture=main[main.index('async function captureNutrition59('):main.index('function mensaQuickStatus()')]
actions=main[main.index('async function runAction(action,'):main.index('async function runActionImpl230(')]
openclose=main[main.index(" if(action==='pj92-food-open')"):main.index(" if(action==='pj92-food-insights')")]
food=main[main.index(" if(action==='pj92-food-tap'){\n"):main.index(" if(action==='pj92-open-timejournal')")]
script='const FIXTURE='+json.dumps(fixture)+';'+menu+'\n'+gate+'''\nif(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=>String(Math.random())});const app=document.querySelector('#app'),state={nutritionJournal:{entries:[]}},tab='today',ico=()=>'',quantityPicker180=()=>FIXTURE.quantity,nutritionQuickView=()=>FIXTURE.menu;
let nutritionQuickOpen=false,nutritionQuickQuantityId180='',habitQuickOpen=false,worktimeQuickOpen=false,feelingOverlayOpen=false,captureOverlayOpen=false,touchQuickOpen=false,morningPlayerOpen=false,sealedCaptureAvailable=true,mealComposeText='',mealComposeModel=null,proteinSolutionsOpen180=false,lastEditRenderSignature='',journalRevision=0,journalSyncStatus='',journalSyncTimer=null,pendingNutrition59=null,pendingClock56=null,pendingAgenda58=null,lastActivity=Date.now(),journalSyncBusy=false,fail=false,writes=0,full=0,syncs=0,feedback='';
const performanceTrace={start:()=>performance.now(),end:()=>{}},editRenderSignature=()=>String(nutritionQuickOpen),render=()=>{full++;},uiFeedback230=m=>feedback=m,toast=uiFeedback230,refreshMensaIsland59=()=>{},scheduleNutritionRefresh59=()=>{},scheduleCoreCompaction=()=>{},scheduleCloudRecoveryBackup=()=>{},scheduleJournalSync=()=>syncs++,invalidateDerivedInsights=()=>{},stamp=()=>new Date().toISOString(),quantityFood180=()=>null,bindNutritionForms67=()=>{},quickEnergyMeter=()=>'<div class="pj576-energy">Energy</div>',mealComposerMarkup=()=>'<form id="meal723-compose-form"><textarea></textarea></form>',openFoodView88=()=>'',customFoodCatalogView189=()=>'',proteinBudgetAlert180=()=>'';
const nutritionWriteGate230=createUiWriteGate230(),vault={appendCoreGtdDelta:async()=>{await new Promise(r=>setTimeout(r,120));if(fail)throw Error('Disk failed');writes++;}},stageNutrition59=(s,{item})=>({added:true,entry:item,delta:{item}}),applyGtdDelta=(s,d)=>s.nutritionJournal.entries.push(d.item);
function compass55BindDataActions(root){root.querySelectorAll('[data-action]').forEach(el=>el.onclick=ev=>{if(el.dataset.action==='pj92-food-close-backdrop'&&ev.target!==el)return;runAction(el.dataset.action,el.dataset.id);});}
'''+helpers+status+capture+actions+'''\nasync function runActionImpl230(action,id){'''+openclose+food+'''}
compass55BindDataActions(app);window.test={get full(){return full},get writes(){return writes},get feedback(){return feedback},get syncs(){return syncs},get count(){return state.nutritionJournal.entries.length},set fail(v){fail=v}};
'''
touch=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {touchQuickView} from './client/src/touch-journal-v577.js';console.log(JSON.stringify(touchQuickView({people:{}})))"],cwd=root))
script+="let touchDefaultPersonId='';const touchQuickView=()=>"+json.dumps(touch)+";const mutate=async fn=>fn(state),putTouch=()=>window.saved=true;"+main[main.index('function touchQuickOverlay()'):main.index('function journalSyncPanel()')]
script=script.replace('async function runActionImpl230(action,id){','async function runActionImpl230(action,id){'+main[main.index(" if(action==='t577-open'"):main.index(" if(action==='t577-quick'")])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,390,600,1024,1440]:
  page=b.new_page(viewport={'width':w,'height':844});page.set_default_timeout(5000)
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"><div class="shell"><main class="workspace"><input id="draft" value="unsaved"><button data-action="pj92-food-open">Food</button></main></div></div>')
  page.add_style_tag(content=css);page.add_script_tag(content=script)
  page.locator('[data-action=pj92-food-open]').click();panel=page.locator('.pj92-food-panel');assert panel.is_visible();assert page.locator('[data-food67-extra-host]').inner_html()==''
  field=page.locator('#pj148-food-search');field.fill('banana');tile=page.locator('[data-pj148-group] [data-id=banana]');assert tile.is_visible()
  page.evaluate('test.fail=true');tile.click();page.wait_for_function('test.feedback.includes("Disk failed")');assert field.input_value()=='banana';assert page.evaluate('test.count===0')
  page.evaluate('test.fail=false');tile.click();page.wait_for_function('test.count===1');assert not panel.count()
  launch=page.locator('[data-action=pj92-food-open]')
  launch.click();field.fill('banana');tile.click();page.locator('[data-action=pj92-food-close]').evaluate('b=>b.click()');launch.evaluate('b=>b.click()');page.wait_for_function('test.count===2');assert panel.is_visible()
  field.fill('banana');page.evaluate('const t=document.querySelector("[data-pj148-group] [data-id=banana]");for(let i=0;i<10;i++)t.click()');page.wait_for_function('test.count===3');assert page.evaluate('test.writes===3 && test.syncs===4 && test.full===0')
  assert not panel.count();launch.click()
  page.locator('[data-food67-extra] summary').click();page.locator('#meal723-compose-form').wait_for(state='visible');page.locator('[data-action=pj92-food-close]').click();assert not panel.count();assert page.locator('#draft').input_value()=='unsaved';assert page.evaluate('test.full===0')
  for selector in ['button[data-action=t577-close]','button[data-action=t577-capture-cancel]','#t577-capture-form button[type=submit]']:
   page.evaluate("runAction('t577-open')")
   page.locator(selector).click()
   assert not page.locator('.t577-capture-panel').count()
  assert page.evaluate('window.saved && test.full===0')
  print(f'{w}px: search, auto-close, reopen, delayed/failing store, 10-tap guard, lazy details, zero workspace renders',flush=True);page.close()
 b.close()
