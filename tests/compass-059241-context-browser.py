"""Component-level Chromium check using actual markup and active entry's static CSS.
No vault, backend, Vite bundle or production deployment is simulated.
"""
from pathlib import Path
import subprocess, json, shutil, re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
code=r'''import {mensaTodayButton,logMensaMeal} from './client/src/mensa-journal-v57759402512.js';import {installMensaSeed} from './client/src/mensa-catalog-v57759402512.js';import {ukoAgendaMarkup228} from './client/src/contextual-productivity-v059228.js';const s={nutritionJournal:{entries:[],customFoods:[]}};installMensaSeed(s);const now=new Date('2026-10-29T11:00:00Z');const open=mensaTodayButton(s,now);logMensaMeal(s,'2026-10-29',now.toISOString());const eaten=mensaTodayButton(s,now);const t={id:'a',title:'Winterschool',note:'Einzigartiger Hinweis',tags:['uko'],contextTags:['uko-point','uko-date-2026-12-10'],completed:false};const ev={summary:'UKO',id:'cal'};console.log(JSON.stringify({open,eaten,missing:mensaTodayButton({},now),auto:ukoAgendaMarkup228({tasks:{t}},ev,'2026-12-10','2026-12-10',undefined,null,{manual:false}),manual:ukoAgendaMarkup228({tasks:{t}},ev,'2026-12-10','2026-12-10',undefined,null,{manual:true})}));'''
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
refresh=main[main.index('let lastPlanningNotice49='):main.index('function lifeBalanceReview49()')]+main[main.index('function refreshTodayContext41(){'):main.index('// Check only the relevant DOM nodes;')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(320,800),(390,844),(600,900),(1440,900)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="shell premium751 compass55-focus"><main class="content"><div class="mensa-today-slot"></div><div class="today-center compass56-main"></div></main></div>')
  page.add_style_tag(content=css)
  for key in ['open','eaten','missing']:
   page.locator('.mensa-today-slot').evaluate('(el,html)=>el.innerHTML=html',markup[key])
   chip=page.locator('.mensa-today-chip')
   if key=='eaten':
    assert chip.count()==0;print(f'{w}px · Mensa consumed: hidden');continue
   height=chip.bounding_box()['height'];assert height<=150,(w,key,height)
   assert chip.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(w,key,'overflow')
   if key=='open':assert page.get_by_role('button',name='Als gegessen eintragen ✓').is_visible()
   print(f'{w}px · Mensa {key}: {height:.1f}px')
  page.locator('.today-center').evaluate('(el,html)=>el.innerHTML=html',markup['auto'])
  page.add_script_tag(content=(root/'client/src/contextual-productivity-v059228.js').read_text().replace('export ',''))
  page.add_script_tag(content='''const app=document.getElementById('app');let state={},tab='today',selectedDay='2026-12-10',lunchOpen=true,ukoOpen=true,paints=0;const mensaTodayCompact=()=>lunchOpen?'<div>Lunch</div>':'',compass55BindDataActions=()=>{},todayUkoVisible41=()=>ukoOpen,editDraftGuard={shouldDefer:()=>false};function render(){paints++;app.querySelector('#uko228-agenda')?.remove();}'''+refresh+'\nbindUkoHistory232(document);bindUkoEdit232(document);')
  page.evaluate('refreshTodayContext41()');assert page.locator('.mensa-today-slot').count()==1;assert page.locator('#uko228-agenda').count()==1;assert page.evaluate('paints')==0
  page.locator('[data-uko234-history-open]').click();page.locator('[data-uko232-search]').fill('Winterschool')
  page.evaluate('lunchOpen=false;ukoOpen=false;refreshTodayContext41()');assert not page.locator('.mensa-today-slot').is_visible();assert page.locator('#uko234-history-dialog[open]').is_visible();assert page.evaluate('paints')==0
  page.locator('[data-uko234-history-close]').click();page.locator('[data-uko232-edit]').click();page.locator('#uko228-note-a [name=note]').fill('Noch nicht gespeichert');page.evaluate('refreshTodayContext41()');assert page.locator('#uko228-agenda').count()==1;assert page.locator('#uko228-note-a [name=note]').input_value()=='Noch nicht gespeichert'
  page.locator('#uko228-note-a [name=note]').evaluate('e=>e.blur()');page.evaluate('refreshTodayContext41()');assert page.locator('#uko228-agenda').count()==0;assert page.evaluate('paints')==1
  page.locator('.today-center').evaluate('(el,html)=>el.innerHTML=html',markup['manual']);page.evaluate('refreshTodayContext41()');assert page.locator('#uko228-agenda').is_visible();assert page.get_by_role('button',name='Agenda schließen').is_visible();assert page.evaluate('paints')==1
  print(f'{w}px · UKO: modal and focused edit protected; automatic expiry; explicit manual view retained')
  page.close()
 b.close()
