""".28: two-column top branch, independent toolbar icons and health fold. Not a full PWA test."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';import {todayTopToolbar59} from './client/src/today-clarity-v059159.js';import * as p from './client/src/preparation-v059226.js';import {calendarSource218,calendarSyncMarkup218} from './client/src/calendar-sync-v059218.js';const main=readFileSync('./client/src/main-full-v57759402510.js','utf8'),start=main.indexOf('   const folded=state?.uiPreferences?.todayTopCollapsed59===true;'),end=main.indexOf("   performanceTrace.end('Heute: Familien- und Geburtstagsradar'",start),day='2026-12-09';const hints=[{id:'family-absence-test',kind:'family-urgent',title:'Schulfrei',text:'Planen',organizable:true},{id:'recovery-attention',kind:'attention',title:'Erholung priorisieren',text:'Messwerte prüfen'}];const ctx={...p,todayTopToolbar59,tab:'today',state:{uiPreferences:{todayTopCollapsed59:false}},core259FamilyKey:null,prep226Open:new Set(['health']),proactiveTodayHints216:()=>hints,selectedDay:day,familyNow:day,familyPeople:{},calendarEvents:[],performanceTrace:{start:()=>0,end:()=>{}},todayBirthdayHighlights:()=>[],calendarBirthdayCandidates:()=>[],eventAppearance:()=>({}),core259FamilyKeyNow:()=>[],core259FamilyCache:{peek:()=>'<section>Familienradar</section>'},teachingRadarEntries:()=>[{}],teachingRadarPanel:()=>'<section>Lehrvorbereitung</section>',todayBirthdayPanel:()=>'<section>Geburtstagsradar</section>',todayEarlyWarningHost214:()=>'<section>Personal Early Warning</section>',localDate:()=>day,calendarStatusMarkup218:(system,compact)=>calendarSyncMarkup218(calendarSource218(),calendarSource218(),{system,compact,googleAuthorized:false,outlookConfigured:true}),todayMensaMarkup:'<section>Speiseplan</section>'};const health=runInNewContext(main.slice(main.indexOf('function todayHealth227(){'),main.indexOf('function compass55InspectorContent(){'))+'\ntodayHealth227();',ctx);ctx.content='<div class="fixture-today"><main id="tasks">Tagesaufgaben</main><aside class="today-context-rail">'+health+'</aside></div>';console.log(runInNewContext(main.slice(start,end)+'\ncontent;',ctx));'''
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=''.join((root/'client/src'/p).read_text() for p in ['today-clarity-v059159.css','proactive-intelligence-v059216.css','calendar-sync-v059218.css'])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;font:14px sans-serif;color:#14263a}.fixture-today{display:grid;grid-template-columns:1fr minmax(0,280px);gap:12px}@media(max-width:650px){.fixture-today{grid-template-columns:1fr}}'+css+'\n[hidden]{display:none!important}</style>'+html)
  assert page.locator('#today59-top-content [data-prep227-column]').count()==2
  boxes=[e.bounding_box() for e in page.locator('[data-prep227-column]').all()]
  if w>1000: assert boxes[0]['x']<boxes[1]['x'] and abs(boxes[0]['y']-boxes[1]['y'])<1
  else: assert boxes[0]['y']<boxes[1]['y']
  assert page.locator('[data-prep226-status]').inner_text()=='1 vorausschauender Hinweis · 1 mit Priorität'
  assert page.locator('.cs228-icons [data-action=calendar-connect]').is_visible()
  assert page.locator('.cs228-icons [data-action=calendar218-outlook-now]').is_visible()
  assert page.get_by_role('button',name='Bereits organisiert').is_visible()
  assert page.locator('.today-context-rail').get_by_text('Personal Early Warning',exact=True).is_visible()
  page.evaluate('''()=>{const t=document.querySelector('[data-action="today59-top-toggle"]');t.onclick=()=>{const d=document.querySelector('#today59-top-content');d.hidden=!d.hidden;t.setAttribute('aria-expanded',String(!d.hidden));};}''')
  page.locator('[data-action="today59-top-toggle"]').click()
  assert page.get_by_text('Personal Early Warning',exact=True).is_visible()
  assert page.locator('.cs228-icons').is_visible()
  page.locator('[data-prep226-group="health"] > summary').click()
  assert not page.get_by_text('Personal Early Warning',exact=True).is_visible()
  assert page.locator('#tasks').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}x{h}: two preparation columns and toolbar icons / mobile stack, calendar actions, family action, health initially open and independent fold, tasks visible OK')
  page.close()
 b.close()
