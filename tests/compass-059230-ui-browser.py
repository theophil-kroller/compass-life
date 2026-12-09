"""Offline component-level Chromium test: production nutrition markup/CSS and lifecycle helpers.
Persistence is simulated. This is not a full app or PWA/ServiceWorker test.
"""
from pathlib import Path
import subprocess, json, shutil, re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {nutritionQuickView,nutritionEntryInspectorView} from './client/src/personal-journal-v5692.js';const state={nutritionJournal:{entries:[{id:'a',foodId:'banana',at:'2026-12-09T12:00:00.000Z',amount:'1 Portion',note:'Test'}]}};console.log(JSON.stringify({food:nutritionQuickView(state),inspector:nutritionEntryInspectorView(state,{editingId:'a'})}));'''
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
main=(root/'client/src/main-full-v57759402510.js').read_text()
paths=re.findall(r"import '\./([^']+\.css)';",main)
css='\n'.join((root/'client/src'/p).read_text() for p in paths if (root/'client/src'/p).exists())
css+='\n'+'\n'.join((root/'client/public'/p).read_text() for p in ['gtd-workspace-premium-v577599.css','compact-plan-v5775910.css'])
helper=(root/'client/src/ui-interaction-v059230.js').read_text().replace('export function','function')
# Actual production dismissal helpers. The fixture models successful/failed local persistence.
dismiss='\n'.join(re.search(r'^function '+name+r'\(\).*$',main,re.M).group() for name in ['dismissNutritionQuick230','dismissNutritionInspector230'])
quick='<div class="quick-panel-backdrop" data-action="pj92-food-close-backdrop"><section class="quick-panel pj92-food-panel" role="dialog"><div class="quick-panel-head"><div><h2>Was gab es gerade?</h2></div><button type="button" class="capture-modal-close" data-action="pj92-food-close" aria-label="Ernährung schließen">×</button></div>'+markup['food']+'</section></div>'
script=helper+'\n'+dismiss+'''
const app=document.querySelector('#app');let nutritionQuickOpen=false,nutritionQuickQuantityId180='',nutritionEditId='';
let writes=0,fail=false;const gate=createUiWriteGate230();
function openFood(){nutritionQuickOpen=true;app.innerHTML=FOOD;}
function openInspector(){nutritionEditId='a';app.innerHTML=INSPECTOR;}
async function write(kind){return gate.run(async()=>{await new Promise(r=>setTimeout(r,150));if(fail){publishUiFeedback230(app,'Speichern fehlgeschlagen',{error:true});return;}writes++;if(kind==='food')dismissNutritionQuick230();else dismissNutritionInspector230();publishUiFeedback230(app,kind==='food'?'Ernährung erfasst.':'Eintrag entfernt.');});}
app.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;switch(el.dataset.action){case 'pj92-food-close':dismissNutritionQuick230();break;case 'pj92-food-edit-cancel':dismissNutritionInspector230();break;case 'pj92-food-tap':write('food');break;case 'pj92-food-delete':write('inspector');break;}});
'''
script='const FOOD='+json.dumps(quick)+';const INSPECTOR='+json.dumps(markup['inspector'])+';'+script
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1400,900),(390,844),(320,480)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(6000);page.route('**/*',lambda route:route.abort())
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+'</style><div id="app"></div>',wait_until='domcontentloaded')
  page.add_script_tag(content=script)
  page.evaluate('openFood()');panel=page.locator('.pj92-food-panel');close=panel.locator('[data-action="pj92-food-close"]')
  box=panel.bounding_box();assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(w,h,box)
  panel.evaluate('(el)=>el.scrollTop=el.scrollHeight');close.click();assert panel.count()==0
  page.evaluate('openFood()');page.evaluate('write("food");write("food")');page.wait_for_timeout(200);assert panel.count()==0;assert page.evaluate('writes')==1;assert page.locator('#ui230-feedback').inner_text()=='Ernährung erfasst.'
  page.evaluate('openInspector()');ins=page.locator('.ni81-inspector');bb=ins.bounding_box();assert bb and bb['x']>=-1 and bb['x']+bb['width']<=w+1 and bb['y']+bb['height']<=h+1,(w,h,bb)
  ins.locator('.ni81-inspector-close').click();assert ins.count()==0
  page.evaluate('openInspector();fail=true');ins.locator('[data-action="pj92-food-delete"]').click();page.wait_for_timeout(200);assert ins.count()==1;assert page.locator('#ui230-feedback').get_attribute('role')=='alert';assert page.evaluate('writes')==1
  page.evaluate('fail=false');ins.locator('[data-action="pj92-food-delete"]').click();page.wait_for_timeout(200);assert ins.count()==0;assert page.evaluate('writes')==2
  print(f'{w}x{h}: quick panel and inspector fit; close, duplicate gate, error stays open and success dismisses verified')
  page.close()
 b.close()
