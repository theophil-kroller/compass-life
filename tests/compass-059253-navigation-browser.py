"""Chromium: actual navigation renderer, handlers and CSS with synthetic workspace.
No claim about live vault, device latency or complete PWA performance.
"""
from pathlib import Path
import re, shutil, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
nav=main[main.index('function navigationMarkup53('):main.index('function chrome(')]
navitem=main[main.index('function navItem('):main.index('function shopping741QuickButton(')]
handlers=main[main.index(" if(action==='cm930-menu-toggle')"):main.index(" if(action==='clp-preview')")]
focus=main[main.index(" if(action==='calm-nav-group'){if(id==='insights'||id==='finance')"):main.index("    if(action==='calm-insight-view')")]
bind=main[main.index('function bindTabNavigation53('):main.index('function bind() {')]
actions=main[main.index('function compass55BindDataActions('):main.index('function compass55RefreshInspector(')]
trace=(root/'client/src/performance-trace-v57719.js').read_text().replace('export ','')
ins=(root/'client/src/insights-navigation-v57750.js').read_text().replace('export ','')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,390,600,1024,1440]:
  for mode in ['focus','extended']:
   page=b.new_page(viewport={'width':w,'height':844});page.set_default_timeout(3000)
   page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
   page.add_style_tag(content=css)
   page.add_script_tag(content=trace+'\n'+ins+'\n'+navitem+'\n'+nav+'\n'+bind+'\n'+actions+'\n'+'''const app=document.getElementById('app'),state={records:{a:{},b:{deleted:true}}},isDreamRecord=()=>false,h=v=>String(v),ico=()=>'<svg width="18" height="18"></svg>',FINANCE_GROUPS=[{title:'Überblick',panes:['Überblick']}],financeGroupForPane=()=>FINANCE_GROUPS[0];
let tab='today',insightTab='balance',financePane='Überblick',calmNavGroup='',cm930MobileMenuOpen=false,compass55Mode='''+json.dumps(mode)+''',notice='',error='',authToken='',todayInspectorOpen=false,selectedDay='',calendarMonth,manuallyChosenDay=false;
const localDateString=()=> '2026-12-11',resetMobileToday51=()=>{},uiFeedback230=msg=>{throw Error(msg);};
const performanceTrace=createPerformanceTrace();performanceTrace.setEnabled(true);let renders=0;
function render(){renders++;app.innerHTML=`<div class="shell premium751 compass55-${compass55Mode}"><aside class="sidebar" data-cm930-mode="${compass55Mode}" data-cm930-menu-open="${cm930MobileMenuOpen}"><div class="brand">Compass</div><button class="cc51-menu" data-action="cm930-menu-toggle" aria-expanded="${cm930MobileMenuOpen}">Menü</button><button hidden data-action="cm930-menu-toggle" aria-expanded="${cm930MobileMenuOpen}">Mehr</button>${navigationMarkup53(1)}</aside><main class="workspace"><div class="content"><input id="draft" value="initial"><details id="detail"><summary>Details</summary>Text</details><div id="large">${'<article>Kalender</article>'.repeat(500)}</div></div></main></div>`;compass55BindDataActions(app);bindTabNavigation53(app);}
async function runAction(action,id){'''+handlers+focus+'''}
render();window.original=document.querySelector('.workspace');window.originalNav=document.querySelector('.calm-side-nav');document.querySelector('#draft').value='ungespeichert';document.querySelector('#detail').open=true;''')
   if w<=760:
    menu=page.locator('.cc51-menu');assert menu.is_visible();assert not page.locator('.calm-side-nav').is_visible()
    for _ in range(3):
     menu.click();assert page.locator('.calm-side-nav').is_visible();assert menu.get_attribute('aria-expanded')=='true';assert page.locator('[data-action=cm930-menu-toggle][hidden]').get_attribute('aria-expanded')=='true'
     menu.click();assert not page.locator('.calm-side-nav').is_visible();assert menu.get_attribute('aria-expanded')=='false'
    assert page.evaluate('renders===1 && originalNav===document.querySelector(".calm-side-nav")')
    menu.click()
   else: assert page.locator('.calm-side-nav').is_visible()
   group=page.locator('.calm-group-toggle[data-id=plan]');group.click();assert page.locator('#calm-nav-plan').is_visible();assert group.get_attribute('aria-expanded')=='true'
   assert page.evaluate('renders===1 && original===document.querySelector(".workspace")')
   assert page.locator('#draft').input_value()=='ungespeichert';assert page.locator('#detail').get_attribute('open') is not None
   assert page.locator('.nav-count').inner_text()=='1'
   back=page.locator('.calm-mobile-nav-back[data-id=plan]')
   (back if back.is_visible() else group).click();assert page.locator('#calm-nav-plan').count()==0
   if mode=='extended':
    for name in ['insights','finance']:
     page.locator(f'.calm-group-toggle[data-id={name}]').click();assert page.locator(f'#calm-nav-{name}').is_visible()
     back=page.locator(f'.calm-mobile-nav-back[data-id={name}]');(back if back.is_visible() else page.locator(f'.calm-group-toggle[data-id={name}]')).click()
   assert page.evaluate('renders===1 && original===document.querySelector(".workspace")')
   page.locator('.calm-group-toggle[data-id=plan]').click();page.locator('[data-tab=next]').click();assert page.evaluate('tab==="next" && renders===2 && !cm930MobileMenuOpen')
   assert page.evaluate('performanceTrace.entries().some(e=>e.type==="Menü: Gruppe aktualisieren")')
   print(f'{w}px {mode}: menu and groups zero full renders; draft, disclosure, count and route OK',flush=True)
   page.close()
 b.close()
