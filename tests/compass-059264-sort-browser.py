""".64 regression: actual pool markup, pointer handlers, sort toggle and device preference, synthetic data."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
src=root/'client/src'
def plain(name): return re.sub(r'^import .*?;\n','',(src/name).read_text(),flags=re.M).replace('export ','')
modules=plain('priority-control-v059262.js')+'\n'+plain('calendar-fluidity-v059260.js').replace('const controllers=new WeakMap();','const calendarControllers=new WeakMap();').replace('controllers.has(root)','calendarControllers.has(root)').replace('controllers.get(root)','calendarControllers.get(root)').replace('controllers.set(root,controller)','calendarControllers.set(root,controller)')
for name,fn in [('workday-v059237.js','workdayPool57'),('workweek-v059243.js','workweekPool57')]:
 text=(src/name).read_text();modules+='\n'+text[text.index('export function '+fn):].replace('export ','')
modules+='\nconst enabled44=()=>false,matches44=()=>false,NEXT_ACTION_AREAS_235=[{id:"research",label:"Forschung"}],nextActionAreaLabel235=()=>"Forschung",nextActionLabels240=()=>[],label=x=>x;'
fixture='<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="wd37-shell"><div id="pool" style="width:min(360px,100%);"></div><div id="track" data-wd60-day="2026-12-11" data-wd60-start="1796976000000" data-wd60-scale="1" style="height:120px;background:#eee"></div></div>'
script=modules+'''
const root=document.querySelector('#app'),pool=document.querySelector('#pool'),state={};const candidates=['a','b','c','d'].map(id=>({task:{id,title:'Aufgabe '+id},area:'research',remaining:60,availableDays:['2026-12-11']}));const model={day:'2026-12-11',today:'2026-12-11',ready:true,candidates};let week=false,filter='all',sortMode=readPrioritySort64(localStorage),writes=0,fail=false,placed=[];const paint=()=>pool.innerHTML=(week?workweekPool57:workdayPool57)(state,model,{h:String,priorityFilter:filter,sortMode});const save=async change=>{if(fail)throw Error('simulated failure');if(change){state.nextPriority62=mergePriority62(state.nextPriority62,change);writes++;}paint();};bindPriority62(root,{move:(a,b,after)=>save(moveOrder62(state,candidates.map(x=>x.task.id),a,b,after,new Date().toISOString())),priority:(id,v)=>save(priorityChange62(id,v,new Date().toISOString())),feedback:(m)=>window.lastError=m});calendarGesture60(root,{place:(id)=>placed.push(id),resize:()=>{},feedback:()=>{},time:()=>''});root.addEventListener('click',e=>{const b=e.target.closest('[data-action=workday62-priority-filter]');if(b){filter=b.dataset.id;paint();}if(e.target.closest('[data-action=workday64-sort]')){sortMode=writePrioritySort64(localStorage,sortMode==='priority'?'manual':'priority');paint();}});paint();window.test={order:()=>[...pool.querySelectorAll('[data-pc62-row]')].map(e=>e.dataset.pc62Row),week:()=>{week=true;paint()},get sort(){return sortMode},restore:()=>{sortMode=readPrioritySort64(localStorage);paint()},get writes(){return writes},get placed(){return placed},fail:()=>fail=true};'''
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
  for width in [320,390,600,1024,1440]:
   page=browser.new_page(viewport={'width':width,'height':850},has_touch=width<500,is_mobile=width<500);page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content(fixture);page.evaluate("const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))}})");page.add_style_tag(content=(src/'workday-v059237.css').read_text());page.add_style_tag(content=(src/'priority-control-v059262.css').read_text());page.add_script_tag(content='(()=>{'+script+'})()');page.wait_for_function('window.test!==undefined')
   source=page.locator('[data-pc62-grip=c]').bounding_box();target=page.locator('[data-pc62-row=a]').bounding_box();x=source['x']+source['width']/2;y=source['y']+source['height']/2;ty=target['y']+4
   if width<500:
    cdp=page.context.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':ty}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,ty,steps=8);page.mouse.up()
   page.wait_for_function('test.writes===1');assert page.evaluate('test.order()')==['c','a','b','d'],page.evaluate('test.order()')
   page.locator('[data-pc62-priority=c]').select_option('q2');page.wait_for_function('test.writes===2');assert page.locator('[data-pc62-row=c] .pc62-q2').count()==1
   page.evaluate('test.week()');assert page.evaluate('test.order()')==['c','a','b','d'];page.locator('[data-action=workday62-priority-filter][data-id=q2]').click();assert page.evaluate('test.order()')==['c'];page.locator('[data-action=workday62-priority-filter][data-id=all]').click()
   page.locator('[data-pc62-priority=b]').select_option('q1');page.wait_for_function('test.writes===3');assert page.evaluate('test.order()')==['c','a','b','d']
   page.locator('[data-action=workday64-sort]').click();assert page.evaluate('test.order()')==['b','c','a','d'];assert page.locator('[data-pc62-grip=b]').is_disabled();assert page.evaluate('test.writes')==3
   assert page.evaluate('localStorage.getItem("compass.nextPriority64.sort")')=='priority';page.evaluate('test.restore()');assert page.evaluate('test.sort')=='priority'
   page.locator('[data-action=workday62-priority-filter][data-id=q2]').click();assert page.evaluate('test.order()')==['c'];page.locator('[data-action=workday62-priority-filter][data-id=all]').click()
   if width>=600:
    page.locator('[data-day-drag=c]').drag_to(page.locator('#track'));page.wait_for_function('test.placed.length===1');assert page.evaluate('test.placed[0]')=='c'
   page.locator('[data-action=workday64-sort]').click();assert page.evaluate('test.order()')==['c','a','b','d'];assert page.locator('[data-pc62-grip=b]').is_enabled();assert page.evaluate('test.writes')==3
   page.evaluate('test.fail()');page.locator('[data-pc62-priority=c]').select_option('q1');page.wait_for_function('window.lastError==="simulated failure"');assert page.locator('[data-pc62-priority=c]').input_value()=='q2';assert not errors,errors
   print(f'{width}px: grip reorder, priority, sort toggle, filter, device preference, week persistence, failure rollback'+(', calendar drag' if width>=600 else ', touch')+' OK',flush=True);page.close()
  browser.close()
finally: pass
