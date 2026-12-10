"""Chromium component checks, actual production markup, CSS and form binding.
Uses a synthetic state and a test mutation adapter, not the live encrypted vault."""
from pathlib import Path
import subprocess, json, shutil, re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
code=r'''import {researchCompact225} from './client/src/research-cockpit-v059221.js';const state={projects:{d:{id:'d',title:'Dissertation',kind:'project',status:'active'}},tasks:{t:{id:'t',projectId:'d',title:'Ethics Guideline aktualisieren',workflow:'next',estimateMinutes:45}}};const balance={actual:1200,goal:1440,dissertation:{actual:1080}};console.log(JSON.stringify({normal:researchCompact225(state,'2026-12-10',balance),workday:researchCompact225(state,'2026-12-10',balance,{workday:true})}));'''
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
model=(root/'client/src/dissertation-first-v059242.js').read_text();model=re.sub(r'^import .*?;\n','',model,flags=re.M).replace('export ','')
bind=main[main.index(" for(const f of app.querySelectorAll('[data-df42-config]"):main.index(' const cal224=')]
modal=main[main.index(" const research225=app.querySelector('#rc225-dialog');"):main.index(' const rdRoot=')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(320,800),(390,844),(600,900),(1024,900),(1440,900)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="shell premium751 compass55-focus"><main class="content"><div class="today-center compass56-main">'+markup['normal']+'</div></main></div>')
  page.add_style_tag(content=css)
  page.add_script_tag(content=model+'\nconst app=document.getElementById("app");let state={},messages=[];const localDate=()=>"2026-12-10",toast=(msg,error)=>messages.push({msg,error});async function mutate(fn){fn(state);}'+bind+modal)
  compact=page.locator('.rc225-compact');grid=compact.locator('.df42-desktop');assert grid.is_visible()==(w>=768),(w,'desktop visibility')
  assert compact.locator('.df42-progress').first.is_visible();assert compact.locator('.df42-progress').first.inner_text().startswith('18 h / 24 h')
  assert compact.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(w,'compact overflow')
  if w>=768:
   assert grid.locator('.df42-grid i').count()==88;assert not grid.locator('.df42-grid').is_visible();grid.locator('summary').click();assert grid.locator('.df42-grid').is_visible();grid.locator('summary').click();assert not grid.locator('.df42-grid').is_visible()
  page.locator('[data-rc225-open]').click();dialog=page.locator('#rc225-dialog');assert dialog.is_visible();assert dialog.locator('.df42-grid i').count()==88;assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(w,'dialog overflow')
  assert not dialog.locator('#df42-outcome-d').is_visible();dialog.locator('[data-r49-group=outcomes]>summary').click()
  form=dialog.locator('#df42-outcome-d');form.locator('textarea').fill('Ethics Guideline fertig');form.locator('[name=done]').check();form.get_by_role('button',name='Speichern').click();assert page.evaluate('state.timeJournal.dissertation42.outcomes["d:2026-12-10"].done')
  weekly=dialog.locator('#df42-outcome-w');weekly.locator('textarea').fill('Interviews vorbereiten');weekly.get_by_role('button',name='Speichern').click();assert page.evaluate('state.timeJournal.dissertation42.outcomes["w:2026-12-07"].text')=='Interviews vorbereiten'
  dialog.locator('[data-df42-settings] summary').click();cfg=dialog.locator('#df42-config');cfg.locator('[name=target]').fill('26');cfg.get_by_role('button',name='Speichern').click();assert page.evaluate('state.timeJournal.dissertation42.config.target')==26
  cfg.locator('[name=reserved]').fill('20');cfg.get_by_role('button',name='Speichern').click();assert page.evaluate('messages.at(-1).error') is True;assert page.evaluate('state.timeJournal.dissertation42.config.reserved')==30
  dialog.locator('[data-rc225-close]').click();assert not dialog.is_visible();print(f'{w}px: compact {compact.bounding_box()["height"]:.1f}px; desktop countdown {w>=768}; modal, outcomes, settings and validation OK')
  page.locator('.today-center').evaluate('(el,html)=>el.innerHTML=html',markup['workday']);wd=page.locator('.df42-workday');assert wd.is_visible() and not wd.locator('.df42-desktop').is_visible();assert wd.locator('.df42-progress').first.is_visible();assert wd.evaluate('e=>e.scrollWidth<=e.clientWidth+2');assert wd.bounding_box()['height']<110;print(f'{w}px: workday compact {wd.bounding_box()["height"]:.1f}px')
  page.close()
 b.close()
