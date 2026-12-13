"""Isolated actual Healthspan and research markup/CSS browser test, not full PWA."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code="""import {healthspanView191} from './client/src/healthspan-v059191.js';import {dialogueView223} from './client/src/research-dialogue-v059223.js';const today='2026-12-09',rows=Array.from({length:365},(_,i)=>({day:new Date(Date.parse(today+'T12:00Z')+(i-364)*86400000).toISOString().slice(0,10),nightAverageMs:i>=340&&i<346?30:50+i%3})),nights=rows.map((r,i)=>({day:r.day,sleepHeartRateMean:55+i%5}));console.log(healthspanView191({healthImports:{garminHrv:rows,garminNights:nights}},{today,span:'28'})+dialogueView223({},'synthetic'));"""
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=(root/'client/src/healthspan-v059191.css').read_text()+(root/'client/src/research-balance-v059215.css').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;background:#101d30;color:white;font:14px sans-serif}'+css+'</style>'+html)
  assert page.locator('.hs205-health-panel').is_visible();assert not page.locator('.hs224-longitudinal-panel').is_visible()
  assert page.locator('.hs205-tabs-proxy>input').count()==8
  assert page.locator('.hs205-tabs-proxy>label').count()==0
  page.locator('#hs224-recovery').check(force=True);assert page.locator('.hs224-recovery-panel').is_visible();assert page.locator('.hs224-longitudinal-panel').is_visible();assert not page.locator('.hs205-health-panel').is_visible()
  page.locator('#hs224-body').check(force=True);assert page.locator('.hs224-body-panel').is_visible();assert not page.locator('.hs224-recovery-panel').is_visible()
  page.locator('#hs224-recovery').check(force=True)
  chart=page.locator('.hs223-hrv-chart').bounding_box();assert chart['height']>=170,(w,chart)
  assert page.locator('.hs224-legend').first.is_visible();assert page.locator('.hs223-timeline').is_visible();assert page.locator('.hs224-series').first.is_visible()
  if w==1600: assert 300<=chart['height']<=381,(w,chart)
  if w==390: assert page.locator('.hs223-hrv-scroll').evaluate('(el)=>el.scrollWidth>el.clientWidth')
  ep=page.locator('.hs224-episode').first;ep.locator('summary').click();assert ep.locator('.hs224-series').first.is_visible();assert ep.locator('.hs224-series').first.bounding_box()['height']>=150
  assert page.locator('[data-rd223-copy]').is_visible();assert not page.locator('textarea[name=json]').is_visible();page.get_by_text('3 · Aufgaben übernehmen',exact=True).click();assert page.locator('textarea[name=json]').is_visible();assert not page.locator('[data-rd223-preview]').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(w,page.evaluate('document.documentElement.scrollWidth'))
  print(f'{w}x{h}: HRV {chart["width"]:.0f}x{chart["height"]:.0f}px; unified panel switching, direct cards, episode graphs, research disclosure and local scrolling OK')
  page.close()
 b.close()
