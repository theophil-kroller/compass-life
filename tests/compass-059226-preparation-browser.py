"""Isolated actual preparation helpers + chrome branch, mock data and outer toggle binding; not full PWA."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';import {todayTopToolbar59} from './client/src/today-clarity-v059159.js';import * as p from './client/src/preparation-v059226.js';const main=readFileSync('./client/src/main-full-v57759402510.js','utf8'),start=main.indexOf('   const folded=state?.uiPreferences?.todayTopCollapsed59===true;'),end=main.indexOf("   performanceTrace.end('Heute: Familien- und Geburtstagsradar'",start),day='2026-12-09';const hints=[{id:'family-absence-test',kind:'family-urgent',title:'Schulfrei',text:'Planen',organizable:true},{id:'recovery-attention',kind:'attention',title:'Erholung priorisieren',text:'Messwerte prüfen'}];console.log(runInNewContext(main.slice(start,end)+'\ncontent;', { ...p,todayTopToolbar59,tab:'today',state:{uiPreferences:{todayTopCollapsed59:false}},content:'<main id="tasks">Tagesaufgaben</main>',core259FamilyKey:null,prep226Open:new Set(),proactiveTodayHints216:()=>hints,selectedDay:day,familyNow:day,familyPeople:{},calendarEvents:[],performanceTrace:{start:()=>0,end:()=>{}},todayBirthdayHighlights:()=>[],calendarBirthdayCandidates:()=>[],eventAppearance:()=>({}),core259FamilyKeyNow:()=>[],core259FamilyCache:{peek:()=>'<section>Familienradar</section>'},teachingRadarEntries:()=>[{}],teachingRadarPanel:()=>'<section>Lehrvorbereitung</section>',todayBirthdayPanel:()=>'<section>Geburtstagsradar</section>',todayEarlyWarningHost214:()=>'<section>Personal Early Warning</section>',rollingPanel224:()=>'<section>Neuplanungsvorschläge</section>',calendarStatusMarkup218:()=>'<section>Kalenderstatus</section>',todayMensaMarkup:'<section>Speiseplan</section>'}));'''
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=(root/'client/src/today-clarity-v059159.css').read_text()+(root/'client/src/proactive-intelligence-v059216.css').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;font:14px sans-serif;color:#14263a}'+css+'\n[hidden]{display:none!important}</style>'+html)
  assert page.locator('#today59-top-content').count()==1
  assert page.locator('[data-prep226-status]').inner_text()=='2 vorausschauende Hinweise · 2 mit Priorität'
  assert page.locator('[data-prep226-group]').count()==6
  assert not page.get_by_text('Personal Early Warning',exact=True).is_visible()
  page.locator('[data-prep226-group="health"] > summary').click();assert page.get_by_text('Personal Early Warning',exact=True).is_visible();assert page.get_by_text('Erholung priorisieren',exact=True).is_visible()
  page.locator('[data-prep226-group="family"] > summary').click();assert page.get_by_role('button',name='Bereits organisiert').is_visible();assert page.get_by_text('Familienradar',exact=True).is_visible()
  page.evaluate('''()=>{const t=document.querySelector('[data-action="today59-top-toggle"]');t.onclick=()=>{const d=document.querySelector('#today59-top-content');d.hidden=!d.hidden;t.setAttribute('aria-expanded',String(!d.hidden));};}''')
  page.locator('[data-action="today59-top-toggle"]').click();assert not page.get_by_text('Personal Early Warning',exact=True).is_visible();assert page.locator('#tasks').is_visible();assert page.locator('[data-prep226-status]').is_visible();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}x{h}: six categories, nested native disclosure, active count, retained family button, folded view and task visibility OK')
  page.close()
 b.close()
