"""Chromium component test: real Coach ES module, synthetic state, no production vault."""
from pathlib import Path
import json, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
src=root/'client/src'

# Load actual source modules via an import map of in-memory blobs. CSS imports
# are adapted only for this harness; no network or Vite is required.
import re
modules={}
pattern=re.compile(r"(['\"])(\./[^'\"\n]+\.(?:js|css))\1")
def collect(name):
    if name in modules:return
    path=src/name
    if path.suffix=='.css':
        modules[name]='const style=document.createElement("style");style.textContent='+json.dumps(path.read_text())+';document.head.append(style);export default {};'
        return
    modules[name]=''
    def replace(m):
        target=str((path.parent/m[2]).resolve().relative_to(src))
        if (src/target).is_file():
            collect(target)
            return m[1]+'compass-mod/'+target+m[1]
        return m[0]
    modules[name]=pattern.sub(replace,path.read_text())
collect('strength-coach-v5775910.js')
collect('strength-cycle-v5775935.js')

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    for w in [320,390,600,1024,1440]:
        page=browser.new_page(viewport={'width':w,'height':844});page.set_default_timeout(5000)
        page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><button id="open">Coach</button>')
        page.evaluate("""modules=>{const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}});const imports={};for(const [name,code] of Object.entries(modules))imports['compass-mod/'+name]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map);}""",modules)
        page.evaluate('''async () => {
          const {openStrengthCoach}=await import('compass-mod/strength-coach-v5775910.js');
          const {applyCycleAction35}=await import('compass-mod/strength-cycle-v5775935.js');
          const today='2026-12-11';
          const state={strengthGuidedSessions:['2026-10-25','2026-11-01','2026-11-08','2026-11-15','2026-11-22','2026-11-29','2026-12-05'].map((day,i)=>({id:'s'+i,source:'compass-guided-v5920',day,startedAt:day+'T18:00:00Z',finishedAt:day+'T18:25:00Z',completed:true,exercises:[{exerciseId:'dumbbell-row',confirmedSets:[1,2,3].map(setNumber=>({confirmed:true,setNumber,weightKg:10+i,reps:12,rir:2,completedDay:day,completedAt:day+'T18:00:00Z'}))}]})),healthImports:{garminNights:Array.from({length:666},(_,i)=>({day:new Date(Date.parse('2026-12-11T12:00:00Z')-(i+65)*86400000).toISOString().slice(0,10),sleepMinutes:450}))}};
          applyCycleAction35(state,{action:'init',today});
          window.state=state;window.before=JSON.stringify(state);window.cycleCalls=[];
          window.openCoach=()=>openStrengthCoach({state,today,onSettings:async data=>{state.strengthJournal={safety88:{day:today,pain:data.pain}};},onCycle:async data=>{window.cycleCalls.push(data.action);applyCycleAction35(state,data);}});
          window.openCoach();
        }''')
        d=page.locator('.str619-dialog');assert d.is_visible()
        assert page.locator('.str620-launch').is_visible();assert page.locator('.str619-copy').is_visible();assert page.locator('.str619-exercise').count()>=3
        assert not page.locator('.str626-context').is_visible();assert not page.locator('.str35-cycle').is_visible();assert not page.locator('.str34-volume').is_visible()
        assert page.locator('.str52-settings').evaluate('e=>!e.open');assert page.locator('.str52-development').evaluate('e=>!e.open')
        assert page.evaluate('JSON.stringify(state)===before');assert page.evaluate('cycleCalls.length===0')
        assert d.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(w,d.evaluate('e=>[e.scrollWidth,e.clientWidth]'))
        assert page.locator('.str619-workout').bounding_box()['y']<page.locator('.str52-settings').bounding_box()['y']
        assert page.locator('.str619-exercise').first.bounding_box()['y']<844
        page.locator('.str52-settings>summary').click();assert page.locator('.str610-goal').is_visible();page.locator('.str619-minutes').select_option('45');assert page.locator('.str52-settings').evaluate('e=>e.open')
        page.locator('.str52-settings>summary').click();page.locator('.str52-development>summary').click();assert page.locator('.str626-context').is_visible();assert page.locator('.str35-cycle').is_visible();assert page.locator('.str626-context').inner_text().find('666 historische Nächte')>=0
        page.locator('.str35-more>summary').click();assert page.locator('[data-cycle35=new]').is_visible();assert page.evaluate('cycleCalls.length===0')
        page.keyboard.press('Escape');assert d.count()==0
        page.evaluate('openCoach()');assert page.locator('.str52-development').evaluate('e=>!e.open');page.locator('#sl88-pain').check();assert page.locator('#sl88-pain').is_checked()
        assert page.locator('.str52-settings').evaluate('e=>!e.open');assert page.locator('.str619-exercise').count()>=3
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedPlan=text}}})")
        page.locator('.str619-copy').click();assert page.evaluate("copiedPlan.includes('V-Taper')")
        page.locator('.str620-launch').click();page.locator('.str620-panel').wait_for();assert d.count()==0
        print(f'{w}px: real Coach module, plan first, collapsed diagnostics/settings, preference redraw, block controls and pain flag OK',flush=True)
        page.close()
    browser.close()
