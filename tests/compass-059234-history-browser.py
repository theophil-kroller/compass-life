"""Actual markup in Chromium, isolated from private data and backend."""
from pathlib import Path
import subprocess, json, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
code="""import {ukoHistoryMarkup232} from './client/src/contextual-productivity-v059228.js';const tasks=Object.fromEntries(Array.from({length:60},(_,i)=>[i,{id:String(i),title:'Punkt '+i,note:i%2?'Ethics '+i:'Andere '+i,tags:['uko'],contextTags:['uko-date-2026-12-10'],completed:true}]));console.log(JSON.stringify(ukoHistoryMarkup232({tasks})));"""
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
source=(root/'client/src/contextual-productivity-v059228.js').read_text().replace('export ','')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1400,900),(390,844),(320,480)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<div id="app">'+markup+'<p id="below">Tagesaufgaben</p></div>')
  page.add_style_tag(content=(root/'client/src/today-clarity-v059159.css').read_text())
  page.add_script_tag(content=source+'\nbindUkoHistory232(document);')
  before=page.locator('#below').bounding_box()['y']
  page.locator('[data-uko234-history-open]').click();d=page.locator('#uko234-history-dialog');expect(d).to_be_visible()
  assert page.locator('#below').bounding_box()['y']==before
  field=d.locator('[data-uko232-search]');expect(field).to_be_focused();field.fill('ethics');assert d.locator('[data-uko232-history-row]:visible').count()==30
  rect=d.bounding_box();assert rect['width']<=w and rect['height']<=h
  page.evaluate('''() => {const a=document.querySelector('#app'),v=ukoHistoryView234(a);a.innerHTML=a.innerHTML.replace(' open=""','');bindUkoHistory232(a);restoreUkoHistory234(a,v);}''')
  expect(field).to_have_value('ethics');assert d.locator('[data-uko232-history-row]:visible').count()==30
  d.locator('[data-uko234-history-close]').click();expect(d).to_be_hidden();assert page.locator('#below').bounding_box()['y']==before
  page.close()
 print('UKO modal: 1400/390/320 px, autofocus, search, render restore, close, no layout shift passed.');b.close()
