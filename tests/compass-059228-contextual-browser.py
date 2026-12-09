"""Isolated real .28 markup and interaction code, with mock vault data."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';import * as p from './client/src/contextual-productivity-v059228.js';import {partitionCalendar225} from './client/src/cockpit-v059224.js';import {stripTaskFriction} from './client/src/task-friction-v57715.js';import {visibleWaitingNote} from './client/src/waiting-followup-v57715.js';const main=readFileSync('./client/src/main-full-v57759402510.js','utf8'),day='2026-12-10',s={tasks:{x:{id:'x',title:'Winter School anfragen',note:'',tags:['uko'],contextTags:[],completed:false}}};const ctx={...p,partitionCalendar225,stripTaskFriction,visibleWaitingNote,state:s,visibleCalendarEvents:d=>d===day?[{id:'e',summary:'UKO',source:'outlook_local'}]:[],localDate:()=> '2026-12-09',selectedDay:day};const h=runInNewContext(main.slice(main.indexOf('function ukoEvent228('),main.indexOf('function today224Calendar('))+'\ntodayUko228(selectedDay);',ctx);console.log('<div class="shell"><div class="compass56-main"><section class="compass56-primary">Tagesaufgaben<form id="task-create-form">'+p.checklistMarkup228()+'</form></section><section class="compass56-calendar">Termine</section><section class="rc225-compact">Research First</section>'+h+'</div></div>');'''
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=''.join((root/'client/src'/p).read_text() for p in ['gtd-workspace-v57756.css','today-clarity-v059159.css'])
source=(root/'client/src/contextual-productivity-v059228.js').read_text()
draft=(root/'client/src/edit-draft-guard-v57716.js').read_text().split('\n',1)[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;font:14px sans-serif;color:#14263a}input,textarea{max-width:100%}'+css+'</style>'+html)
  page.add_script_tag(type='module',content=source+'\n'+draft+'\nwindow.api228={bindChecklist228,checklistFromForm228,captureFormDraft,restoreFormDraft};bindChecklist228(document);')
  page.wait_for_function('window.api228')
  assert page.locator('.rc225-compact').bounding_box()['y']<page.locator('.compass56-primary').bounding_box()['y']
  assert page.locator('#uko228-agenda').is_visible() and page.locator('#uko228-agenda').bounding_box()['y']<page.locator('.compass56-primary').bounding_box()['y']
  page.locator('.check228 summary').click();page.locator('[data-check228-add]').click();page.locator('[name=check228-title]').fill('Erster Punkt');page.locator('[name=check228-done]').check();page.locator('[data-check228-add]').click();page.locator('[name=check228-title]').nth(1).fill('Zweiter Punkt')
  assert page.evaluate('api228.checklistFromForm228(document.querySelector("#task-create-form"))')==[{'title':'Erster Punkt','done':True},{'title':'Zweiter Punkt','done':False}]
  # actual draft serialization/restoration after dynamically removing fields
  page.evaluate('''()=>{const f=document.querySelector('#task-create-form');const d=api228.captureFormDraft(f);f.querySelector('[data-check228-list]').innerHTML='';api228.restoreFormDraft(f,d);}''')
  assert page.locator('[name=check228-title]').nth(1).input_value()=='Zweiter Punkt'
  assert page.locator('[name=check228-done]').first.is_checked();page.locator('[data-check228-remove]').nth(1).click();assert page.locator('[data-check228-row]').count()==1
  page.locator('.uko228-note summary').click();page.locator('.uko228-note textarea').fill('Besprechungsergebnis');assert page.locator('.uko228-note textarea').input_value()=='Besprechungsergebnis'
  assert page.locator('[data-uko228-add] input').is_visible();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}x{h}: Research first, future UKO agenda, note input, dynamic checklist add/check/remove and draft restore OK')
  page.close()
 b.close()
