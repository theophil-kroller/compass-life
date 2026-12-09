"""Isolated actual Research and Outlook markup in Chromium, not full PWA."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {researchCompact225} from './client/src/research-cockpit-v059221.js';import {readFileSync} from 'node:fs';const day='2026-12-09',s={projects:{d:{id:'d',title:'Dissertation',kind:'project',status:'active'}},tasks:{t:{id:'t',projectId:'d',title:'Ethics aktualisieren',workflow:'next',estimateMinutes:45}}};const main=readFileSync('./client/src/main-full-v57759402510.js','utf8');const mail=main.slice(main.indexOf('function outlook724Markup(){'),main.indexOf('async function outlook724Fetch'));const h=x=>String(x??'').replace(/[<>&"']/g,'');const ico=()=>'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 22V2L18 6L4 10"/></svg>';const render=new Function('state','outlook724Preview','outlook724Open','outlook724Busy','outlook724Connected','outlook724Port','outlook724Token','outlook724Status','h','ico',mail+';return outlook724Markup();');console.log(researchCompact225(s,day,{actual:60,goal:720})+'<section class="inbox-mvp-card"><h2>Offene Eingänge</h2>'+render({},[{id:'test',title:'Eine E-Mail'}],false,false,true,8765,'','',h,ico)+'<div class="inbox-mvp-list">Inbox items</div></section>');'''
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=(root/'client/src/research-balance-v059215.css').read_text()+(root/'client/src/outlook-bridge-v57724.css').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;font:14px sans-serif;color:#14263a}button{padding:7px}'+css+'</style>'+html)
  page.evaluate('''()=>{const d=document.querySelector('#rc225-dialog');document.querySelector('[data-rc225-open]').onclick=()=>d.showModal();d.querySelector('[data-rc225-close]').onclick=()=>d.close()}''')
  assert page.locator('.rc225-line').is_visible();assert not page.locator('#rc225-dialog').is_visible();assert not page.locator('[data-rd223-copy]').is_visible()
  size=page.locator('.rc225-compact').bounding_box();assert size['height']<150,size
  page.locator('[data-rc225-open]').click();assert page.locator('#rc225-dialog').is_visible();assert page.locator('[data-rd223-copy]').is_visible();assert page.locator('#rc225-dialog').bounding_box()['width']<=w
  page.keyboard.press('Escape');assert not page.locator('#rc225-dialog').is_visible()
  page.locator('[data-rc225-open]').click();page.locator('[data-rc225-close]').click();assert not page.locator('#rc225-dialog').is_visible()
  summary=page.locator('#outlook724-details summary');assert summary.is_visible();assert summary.get_by_text('1 offen').is_visible();assert page.locator('.outlook225-flag').evaluate('el=>getComputedStyle(el).color')=='rgb(213, 74, 74)';assert summary.bounding_box()['y']<page.locator('.inbox-mvp-list').bounding_box()['y'];assert not page.locator('#outlook724-confirm').is_visible();summary.click();assert page.locator('#outlook724-confirm').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}x{h}: compact research {size["height"]:.0f}px, modal open/close/Escape, inbox red flag/count and manual preview OK')
  page.close()
 b.close()
