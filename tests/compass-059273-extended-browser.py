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
handlers=main[main.index(" if(action==='extended73-group'"):main.index(" if(action==='clp-preview')")]
focus=main[main.index(" if(action==='calm-nav-group'){if(id==='insights'||id==='finance')"):main.index("    if(action==='calm-insight-view')")]
bind=main[main.index('function bindTabNavigation53('):main.index('function bind() {')]
actions=main[main.index('function compass55BindDataActions('):main.index('function compass55RefreshInspector(')]
trace=(root/'client/src/performance-trace-v57719.js').read_text().replace('export ','')
ins=(root/'client/src/insights-navigation-v57750.js').read_text().replace('export ','')
sidebar=main[main.index('<div class="shell premium751 compass55-'):main.index('<main class="workspace">',main.index('<div class="shell premium751 compass55-'))].replace('${import.meta.env.BASE_URL}','').replace('${navigationMarkup53(num)}','${navigationMarkup53(1)}')
handlers+=main[main.index("    if(action==='compass55-mode')"):main.index("    if(action==='compass56-recommend')")]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,360,390,600,720,760,1024]:
  for active in [False,True]:
   mode='focus'
   page=b.new_page(has_touch=True,viewport={'width':w,'height':844});page.set_default_timeout(3000)
   page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>')
   page.add_style_tag(content=css)
   page.add_script_tag(content=trace+'\n'+ins+'\n'+navitem+'\n'+nav+'\n'+bind+'\n'+actions+'\n'+'''const app=document.getElementById('app'),state={records:{a:{},b:{deleted:true}}},isDreamRecord=()=>false,h=v=>String(v),ico=()=>'<svg width="18" height="18"></svg>',FINANCE_GROUPS=[{title:'Überblick',panes:['Überblick']}],financeGroupForPane=()=>FINANCE_GROUPS[0];
let tab='today',insightTab='balance',financePane='Überblick',calmNavGroup='',cm930MobileMenuOpen=false,compass55Mode='''+json.dumps(mode)+''',notice='',error='',authToken='',todayInspectorOpen=false,selectedDay='',calendarMonth,manuallyChosenDay=false;
const localDateString=()=> '2026-12-11',resetMobileToday51=()=>{},uiFeedback230=msg=>{throw Error(msg);};
const performanceTrace=createPerformanceTrace();performanceTrace.setEnabled(true);let renders=0;
const COMPASS_VISIBLE_RELEASE='Test',COMPASS55_MODE_KEY='mode',mobileCompanion51=()=>matchMedia('(max-width:760px)').matches;
let workday37Active='''+json.dumps(active)+''';
function render(){renders++;app.innerHTML=`'''+sidebar+'''<main class="workspace"><div class="content"><input id="draft" value="initial"><details id="detail"><summary>Details</summary>Text</details><div id="large">${'<article>Kalender</article>'.repeat(500)}</div></div></main></div>`;compass55BindDataActions(app);bindTabNavigation53(app);}
async function runAction(action,id){'''+handlers+focus+'''}
render();window.original=document.querySelector('.workspace');window.originalNav=document.querySelector('.calm-side-nav');document.querySelector('#draft').value='ungespeichert';document.querySelector('#detail').open=true;''')
   page.on('pageerror',lambda e: print(e))
   switch=page.locator('.compass57-mobile-mode button')
   if w<=760:
    switch.tap()
    direct=page.locator('.cm930-direct')
    assert direct.is_visible(),w
    for rail in [direct,page.locator('#calm-nav-insights')]:
     assert rail.evaluate('el=>getComputedStyle(el).overflowX==="auto" && new Set([...el.children].map(c=>Math.round(c.getBoundingClientRect().top+c.offsetHeight/2))).size<=2'),w
     rail.evaluate('el=>el.scrollLeft=el.scrollWidth')
     page.wait_for_timeout(60)
     assert rail.evaluate('el=>el.lastElementChild.getBoundingClientRect().right<=innerWidth+1'),w
     rail.evaluate('el=>el.scrollLeft=0')
    assert page.locator('#calm-nav-insights .ins750-side-item').first.is_visible(),w
    assert direct.evaluate('el=>el.clientWidth<=innerWidth')
    assert page.locator('.cm930-direct [data-id=plan]').is_visible(),w
    assert page.locator('.cm930-direct [data-id=plan]').inner_text().strip()=='Planen',w
    page.locator('.cm930-direct [data-id=plan]').click()
    assert page.locator('#calm-nav-plan').is_visible(),w
    assert page.locator('#calm-nav-plan [data-tab=next]').is_visible(),w
    page.locator('#calm-nav-plan [data-tab=next]').click()
    assert page.evaluate('tab')=='next',w
    page.locator('.cm930-direct [data-id=finance]').click()
    assert page.locator('#calm-nav-finance .fin43-side-item').first.is_visible()
    page.locator('.cm930-direct [data-id=insights]').click()
    assert page.locator('#calm-nav-insights').is_visible()
    page.locator('.cm930-direct [data-action=cm930-menu-toggle]').click()
    page.locator('.calm-group-toggle[data-id=plan]').click()
    assert page.locator('#calm-nav-plan').is_visible()
    switch.click()
    assert not direct.is_visible()
    assert page.evaluate('workday37Active')==active
   else:
    page.evaluate("runAction('compass55-mode','extended')")
    assert not page.locator('.cm930-direct').is_visible()
    assert page.locator('.calm-side-nav').is_visible()
   print(w,active,'OK')
   page.close()
