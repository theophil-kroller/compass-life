"""Optional isolated Chromium layout smoke test. Run from repo root with Python Playwright + Chromium installed. Not a full PWA test."""
from pathlib import Path
import subprocess, shutil
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
code = '''import {hrvView222} from './client/src/healthspan-hrv-v059222.js';import {strainView223} from './client/src/healthspan-strain-v059223.js';import {dialogueView223} from './client/src/research-dialogue-v059223.js';const today='2026-12-09',rows=Array.from({length:365},(_,i)=>({day:new Date(Date.parse(today+'T12:00Z')+(i-364)*86400000).toISOString().slice(0,10),value:45+i%12}));const m={today,span:'28',metrics:[{id:'hrv',allRows:rows}]}; console.log(hrvView222(m)+strainView223(m)+dialogueView223({},'synthetic'));'''
html = subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=(root/'client/src/healthspan-v059191.css').read_text()+(root/'client/src/research-balance-v059215.css').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    for w,h in [(1600,900),(390,844)]:
        page=browser.new_page(viewport={'width':w,'height':h})
        page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;background:#101d30;color:white;font:14px sans-serif}'+css+'</style><section class="hs191">'+html+'</section>')
        chart=page.locator('.hs223-hrv-chart').bounding_box();wrap=page.locator('.hs223-hrv-scroll').bounding_box();assert chart['height']>=180,(w,chart)
        assert chart['width']>=wrap['width']*.95,(w,chart,wrap)
        if w==1600: assert chart['width']>=1400 and chart['height']>=400,(chart,wrap)
        if w==390: assert page.locator('.hs223-hrv-scroll').evaluate('(el)=>el.scrollWidth>el.clientWidth')
        page.locator('.hs223-strain > summary').click();assert page.locator('.hs223-timeline').is_visible();assert page.locator('.hs223-scroll').evaluate('(el)=>el.scrollWidth>=el.clientWidth')
        page.locator('.rc223-dialogue > details > summary').click();assert page.locator('[data-rd223-copy]').is_visible();assert not page.locator('[data-rd223-preview]').is_visible();assert page.locator('textarea[name=json]').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(w,page.evaluate('document.documentElement.scrollWidth'))
        print(f'{w}x{h}: HRV {chart["width"]:.0f}x{chart["height"]:.0f}px; timeline, disclosure and local overflow OK')
        page.close()
    browser.close()
