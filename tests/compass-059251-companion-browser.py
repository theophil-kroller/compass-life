"""Chromium: real companion projection, native dialog handlers, mobile CSS. Synthetic state."""
from pathlib import Path
import re, json, subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
model={'radar':[{'taskId':'a','title':'Ethics Guideline','due':'2026-12-11','status':'risk','deficit':30}],'proposals':[],'unplaced':[]}
module=(root/'client/src/context-companion-v059251.js').read_text().replace('export ','')
functions=main[main.index('let lastPlanningNotice49='):main.index('function queuePlanningNotice49()')]
handlers=main[main.index(" if(action==='deadline51-open')"):main.index(" if(action==='workday38-refresh')")]
reset=main[main.index('let mobileMonth50='):main.index('function workday38Context(')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,390,600,1024,1440]:
  page=b.new_page(viewport={'width':w,'height':844});page.set_default_timeout(3000)
  page.set_content('''<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="shell mobile50-today premium751 compass55-focus"></div>''')
  page.add_style_tag(content=css)
  page.add_script_tag(content=module+'\n'+reset+'\n'+functions+'\n'+'''const app=document.getElementById('app'),state={},tab='today',capacityDuration=n=>n+' min',model='''+json.dumps(model)+''';
const workday45Model=()=>model;function compass55BindDataActions(root){root.querySelectorAll('[data-action]').forEach(e=>e.onclick=()=>runActionImpl230(e.dataset.action,e.dataset.id));}
async function runActionImpl230(action,id){'''+handlers+'''if(action==='task-select')window.selected=id;}
function render(){app.innerHTML=`<aside class="sidebar" data-cm930-mode="focus" data-cm930-menu-open="false"><div class="brand">Compass</div><button class="cc51-menu">Menü</button><div class="compass57-mobile-mode">Focus</div><nav class="calm-side-nav"><button>Heute</button></nav></aside><main class="workspace"><div class="utility-bar"><div class="utility-right"><button class="cc51-capture" aria-label="Inbox schnell erfassen"><svg width="18" height="18"></svg></button><button class="pj92-food-trigger" aria-label="Ernährung erfassen"><svg width="18" height="18"></svg><span class="quick-utility-label">Ernährung</span></button><button class="fw65-top-trigger" aria-label="Gefühl erfassen"><span class="fw65-top-wheel">✦</span><span class="fw65-top-caption">Gefühl</span></button></div></div><div class="content">${notice51(model,{duration:capacityDuration})}<dialog id="cc51-deadline" class="cc51-deadline" aria-labelledby="cc51-deadline-title"></dialog></div></main>`;compass55BindDataActions(app);if(deadline51Snapshot&&tab==='today')showDeadline51();}render();''')
  page.locator('[data-action=deadline51-open]').click();assert page.locator('#cc51-deadline[open]').is_visible();assert page.locator('#cc51-deadline').get_by_text('Ethics Guideline').is_visible()
  page.evaluate('render()');assert page.locator('#cc51-deadline[open]').is_visible()
  page.locator('[data-action=deadline51-task]').click();assert page.locator('#cc51-deadline[open]').count()==0;assert page.evaluate('window.selected')=='a'
  page.locator('[data-action=deadline51-open]').click();page.keyboard.press('Escape');page.wait_for_timeout(100);page.evaluate('render()');assert page.locator('#cc51-deadline[open]').count()==0
  if w<=760:
   assert page.locator('.cc51-menu').is_visible();assert not page.locator('.calm-side-nav').is_visible();box=page.locator('.cc51-menu').bounding_box();assert box['x']>w-70,(w,box)
   page.locator('.sidebar').evaluate("e=>e.dataset.cm930MenuOpen='true'");assert page.locator('.calm-side-nav').is_visible()
   page.evaluate("workday49Planning=true;workday43View='week';resetMobileToday51()");assert page.evaluate("workday37Active&&workday43View==='day'&&!workday49Planning")
   assert page.locator('.pj92-food-trigger').bounding_box()['x']<page.locator('.cc51-capture').bounding_box()['x']
   assert not page.locator('.pj92-food-trigger .quick-utility-label').is_visible();assert not page.locator('.fw65-top-caption').is_visible()
   for selector in ['.cc51-capture','.pj92-food-trigger','.fw65-top-trigger']:
    box=page.locator(selector).bounding_box();assert box['width']>=44 and box['height']>=44,(selector,box)
  else:assert not page.locator('.cc51-menu').is_visible()
  print(f'{w}px: named deadline, native dialog, repaint, explicit close and task link OK; mobile menu/default checked where applicable',flush=True)
  page.close()
 b.close()
