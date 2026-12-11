"""Chromium component/integration harness: production modules, CSS and workday handlers.
Synthetic calendar and in-memory mutation adapter; not the live encrypted vault."""
from pathlib import Path
from datetime import datetime, timezone
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
context=main[main.index('let mobileMonth50='):main.index('function compass56RecommendationButton()')]
handlers=main[main.index(" if(action==='workday37-toggle')"):main.index(" if(action==='today224-calendar-filter')")]
daynav=main[main.index(" if(action==='daynav38')"):main.index(" if(action==='balance-view38')")]
bind=main[main.index('function bindWorkday60(root)'):main.index('async function placeInDailyPlan')]
action_bind=main[main.index('function compass55BindDataActions(root)'):main.index('function compass55RefreshInspector()')]
# Blob modules preserve actual ES-module semantics without a network or HTTP server.
modules={}
def collect(name):
 if name in modules:return
 src=(root/'client/src'/name).read_text();modules[name]=src
 for dep in re.findall(r"(?:from\s*|import\s*)['\"]\./([^'\"]+)['\"]",src):collect(dep)
for name in ['workday-v059237.js','workweek-v059243.js','workday-capacity-v059238.js','workday-schedule-v059239.js','research-cockpit-v059221.js','daily-planning-v48.js','next-action-organization-v059235.js','tasks.js','dissertation-first-v059242.js','rolling-planning-v059245.js','teaching-intelligence-v059247.js','teaching-preparation-radar-v05919.js','life-balance-v059248.js','strategic-priority-v059263.js']:collect(name)
imports=r'''
const load=name=>import(window.module43(name));
const {THEMES44,enabled44,setEnabled44,preset44,saveDayThemes44,dayThemes44,parseWall44,conflicts44}=await load('time-theming-v059244.js');
const {workdayModel237,workdayMarkup237,workdayPool57}=await load('workday-v059237.js');
const {calendarGesture60,resizePlan60}=await load('calendar-fluidity-v059260.js');
const {ordered62,moveOrder62,priorityChange62,bindPriority62,readPrioritySort64,writePrioritySort64}=await load('priority-control-v059262.js');
const {paintPriorityHints63,priorityMatrix63}=await load('strategic-priority-v059263.js');
const {rollingModel45,rollingMarkup45,acceptRolling45}=await load('rolling-planning-v059245.js');
const {lifeBalance48,lifeBalancePanel48}=await load('life-balance-v059248.js');
const {teachingPanel47,teachingForecast47}=await load('teaching-intelligence-v059247.js');
const {teachingRadarEntries}=await load('teaching-preparation-radar-v05919.js');
const {workweekModel43,workweekMarkup43,workweekPool57,weekDays43,weekTargetDay43,shiftWeekDay43}=await load('workweek-v059243.js');
const {workdayCapacity238,workdayOwnEvents238}=await load('workday-capacity-v059238.js');
const {firstWorkClockIn239}=await load('workday-schedule-v059239.js');
const {researchCockpitModel221}=await load('research-cockpit-v059221.js');
const {dayPlanBlocks,placeDayBlock,updateDayBlock}=await load('daily-planning-v48.js');
const {NEXT_ACTION_AREAS_235}=await load('next-action-organization-v059235.js');
const {isActionAvailable}=await load('tasks.js');
const {localDay42:localDateString}=await load('dissertation-first-v059242.js');
const performanceTrace={start:()=>performance.now(),end:()=>{}};
const app=document.getElementById('app'),localDate=()=>localDateString(new Date());
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const capacityTime=x=>new Date(x).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'}),capacityDuration=n=>`${Math.floor(n/60)} h ${n%60} min`;
let todayInspectorOpen=false,selectedDay='2026-12-14',tab='today',manuallyChosenDay=true,calendarMonth=new Date(2026,11,1),dailyPlanDuration=60,outlook724Token=null;
const ts=(d,t)=>+new Date(d+'T'+t+':00');
const task=(id,title,extra={})=>({id,title,workflow:'next',category:'Forschung',estimateMinutes:120,...extra});
const state={tasks:{a:task('a','Ethics Guideline',{projectId:'d'}),b:task('b','Korrekturen',{category:'Lehre'}),c:task('c','Interviews',{projectId:'d'}),d:task('d','Später',{deferUntil:'2026-12-17'})},projects:{d:{id:'d',title:'Dissertation',status:'active'}},uiPreferences:{capacity:{startHour:9,endHour:17,bufferMinutes:0,weekends:false},dailyPlanBlocks:[{id:'old',taskId:'a',day:'2026-12-14',start:ts('2026-12-14','09:00'),end:ts('2026-12-14','10:00'),minutes:60,done:false}]}};
const event=(summary,day,a,b)=>({id:summary,summary,start:{dateTime:day+'T'+a+':00'},end:{dateTime:day+'T'+b+':00'}});
const calendarEvents=[event('Work','2026-12-14','09:00','17:00'),event('Meeting','2026-12-14','11:00','12:00'),event('Lehre spät','2026-12-16','19:00','20:00'),{id:'all',summary:'Nathanael: Frist',start:{date:'2026-12-15'},end:{date:'2026-12-16'}}];
const calendarCoverage={complete:true,start:'2026-12-14',end:'2026-12-28'},calendarUpdatedAt=+new Date();
const authToken=null,researchWatchToken215='',watchHistoryComplete=false,watchError='',watchSessions=[],activeActivities=()=>[],reloadWatchSessions=async()=>{};
const researchModel215=()=>({dissertation:{actual:0}});
const timeEntries=()=>[],worktimeSource=()=>({}),messages=[],toast=(message,error=false)=>messages.push({message,error});
const stamp=()=>new Date().toISOString();
async function mutate(fn,form=null,skip=false){fn(state);if(!skip)render(true);}
function bindTabNavigation53(){}
'''
body=imports+context+r'''
workday37Active=true;setWorkday43View('week');
async function runAction(action,id,stepId,plannerDay){
'''+handlers+daynav+r'''
if(action==='reset-today'){selectedDay=localDate();render(true);return;}
if(action==='daily-plan-done'||action==='daily-plan-remove'){state.uiPreferences.dailyPlanBlocks=updateDayBlock(state,id,action==='daily-plan-done'?'toggleDone':'remove');render(true);}
}
function bind(){workday57BindDragSources=()=>{};bindWorkday60(app);}
'''+bind+action_bind+r'''
const uiFeedback230=(message,error)=>toast(message,error);
let renders57=0;
function render(){renders57++;const scroll=app.querySelector('.ww43-scroll')?.scrollLeft??0;app.innerHTML=tab==='review'?lifeBalanceReview49():`<nav><button data-action=daynav38 data-id=previous>‹</button><button data-action=daynav38 data-id=today>Heute</button><button data-action=daynav38 data-id=next>›</button></nav>`+workday37Panel();compass55BindDataActions(app);bind();const sc=app.querySelector('.ww43-scroll');if(sc)sc.scrollLeft=scroll;}
window.test43={state,messages,ts,render,get renders(){return renders57},review(){tab='review';lifeBalance49Day=selectedDay;render();},today(){tab='today';render();},get selectedDay(){return selectedDay},get view(){return workday43View}};render();
'''
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
  for w in [320,390,600,1024,1440]:
   page=browser.new_page(viewport={'width':w,'height':900},timezone_id='Europe/Vienna')
   page.clock.set_fixed_time(datetime(2026,12,10,11,tzinfo=timezone.utc))
   page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="today-center compass56-main" style="width:100%;max-width:100%;box-sizing:border-box"></div>')
   page.add_style_tag(content=css)
   page.evaluate(r"""(sources)=>{const urls={};window.module43=function make(name){if(urls[name])return urls[name];const src=sources[name].replace(/((?:from\s*|import\s*)['"])\.\/([^'"]+)(['"])/g,(_,a,b,c)=>a+make(b)+c);return urls[name]=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));};const mem=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))}});if(!crypto.randomUUID)crypto.randomUUID=()=> 'test-'+Math.random().toString(36).slice(2);}""",modules)
   page.evaluate('(code)=>new Function("return (async()=>{"+code+"})()")()',body)
   shell=page.locator('.ww43-shell');sc=page.locator('.ww43-scroll');tracks=page.locator('[data-ww43-track]')
   assert tracks.count()==7
   assert page.locator('.rp45-panel,.ti47-panel,.lb48-panel,.wd37-metrics,.wd37-nav').count()==0
   assert page.locator('.wd37-timeline').is_visible()
   if w<=500:
    assert not page.locator('.wd37-candidates').is_visible()
   else:
    a,b=page.locator('.wd37-timeline').bounding_box(),page.locator('.wd37-candidates').bounding_box()
    assert b['x']>a['x'] and abs(a['y']-b['y'])<2,(w,a,b)
   page.evaluate("test43.state.timeJournal={entries:[{id:'actual',category:'work',title:'Dissertation',start:new Date(test43.ts('2026-12-09','09:00')).toISOString(),end:new Date(test43.ts('2026-12-09','11:00')).toISOString()}],overrides:{}};test43.review()")
   page.locator('[data-action=workday37-balance48]').click();assert page.locator('.lb48-table tbody tr').count()==6
   assert 'Zukünftige Woche' in page.locator('.lb48-period').inner_text()
   assert '1 h' in page.locator('.lb48-metrics').inner_text()
   page.locator('[data-action=life49-week][data-id="-1"]').click();assert 'Laufende Woche' in page.locator('.lb48-period').inner_text()
   assert page.locator('.lb48-table tbody tr').first.locator('td').nth(1).inner_text().strip()=='2 h'
   page.locator('[data-action=workday37-balance48]').click();assert page.locator('.lb48-table').count()==0
   page.evaluate('test43.today()')
   page.locator('[data-action=workday37-planning49]').click()
   page.locator('[data-action=workday37-teaching47]').click();assert page.locator('.ti47-weeks').count()==1
   page.locator('[data-action=workday37-teaching47]').click();assert page.locator('.ti47-weeks').count()==0
   page.locator('[data-action=workday37-planning49]').click()
   assert page.locator('.rp45-panel,.ti47-panel,.wd37-metrics').count()==0
   print(f'{w}px: calm default, explicit planning, review-only life balance OK')
   assert shell.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(w,'shell overflow')
   assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'body overflow')
   assert sc.evaluate('e=>e.scrollWidth>=e.clientWidth'),(w,'scroll')
   ys=[tracks.nth(i).bounding_box()['y'] for i in range(7)];assert max(ys)-min(ys)<1,(w,'aligned')
   assert page.locator('.wd37-fixed').count()==2
   assert page.locator('.ww43-allday').count()==7
   # Native picker selects an actual destination day, not the selected anchor day.
   if not page.locator('.wd37-candidates').is_visible():page.locator('[data-action=workday37-pool49]').click()
   # Area filters keep the actual calendar node and scroll; new buttons remain interactive.
   assert page.locator('.ww43-hours .wd38-hour').first.inner_text()=='07:00'
   page.evaluate("window.wd57track=document.querySelector('[data-ww43-track]');window.wd57renders=test43.renders;window.wd57scroll=document.querySelector('.ww43-scroll').scrollLeft")
   page.locator('[data-action=workday37-area][data-id=teaching]').click()
   assert page.locator('.wd37-task').count()==1 and page.locator('.wd37-task').get_attribute('data-id')=='b'
   page.locator('[data-action=workday37-area][data-id=admin]').click()
   assert page.locator('.wd37-task').count()==0
   page.locator('[data-action=workday37-area][data-id=all]').click()
   assert page.evaluate("test43.renders===window.wd57renders && document.querySelector('[data-ww43-track]')===window.wd57track && document.querySelector('.ww43-scroll').scrollLeft===window.wd57scroll")
   print(f'{w}px: week area filter preserves calendar and skips full render')
   page.locator('[data-action="workday37-pick"][data-id="b"]').click()
   select=page.locator('#ww43-place select[name=target]');target=page.evaluate('test43.ts("2026-12-15","10:00")');select.select_option(str(target));page.locator('#ww43-place button').click()
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="b"&&b.day==="2026-12-15")')
   # Move existing block by click and native picker, preserving original identity.
   page.locator('[data-action="workday37-move"][data-id="old"]').click()
   target=page.evaluate('test43.ts("2026-12-16","10:00")');page.locator('#ww43-place select[name=target]').select_option(str(target));page.locator('#ww43-place button').click()
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.id==="old"&&b.day==="2026-12-16"&&b.firstPlannedDay==="2026-12-14")')
   # Real resize gesture: week card 60 -> 90, live preview, no whole page render.
   handle=page.locator('[data-wd60-resize="old"]');handle.scroll_into_view_if_needed();box=handle.bounding_box()
   page.evaluate("window.wd60nav=document.querySelector('nav');window.wd60renders=test43.renders")
   page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2+36,steps=4)
   assert page.locator('.wd60-resizing .wd38-block-text small').inner_text().endswith('90 min')
   page.mouse.up();page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===90')
   assert page.evaluate("test43.renders===window.wd60renders && document.querySelector('nav')===window.wd60nav")
   handle=page.locator('[data-wd60-resize="old"]');handle.press('ArrowUp');page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===75');handle.press('ArrowUp')
   page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===60')
   print(f'{w}px: live week resize and keyboard shortening, scoped repaint OK')
   # Desktop drag and drop, then a conflicting click is rejected by production validation.
   if w==1440:
    page.locator('[data-action=workday37-area][data-id=research]').click()
    source=page.locator('[data-action="workday37-pick"][data-id="c"]');target=page.evaluate('test43.ts("2026-12-17","09:00")');dest=page.locator(f'[data-day-drop="{target}"]');source.drag_to(dest)
    assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="c"&&b.day==="2026-12-17")')
    page.locator('[data-action="workday37-pick"][data-id="c"]').click();target=page.evaluate('test43.ts("2026-12-14","10:30")');page.locator(f'[data-day-drop="{target}"]').click();assert page.evaluate('test43.messages.at(-1).error') is True
    page.locator('[data-action=workday37-area][data-id=all]').click()
   page.locator('[data-action="workday37-open-day"][data-id="2026-12-16"]').click();assert page.evaluate('test43.view')=='day';assert page.evaluate('test43.selectedDay')=='2026-12-16';assert page.locator('.wd38-calendar').count()==1
   if not page.locator('.wd37-candidates').is_visible():page.locator('[data-action=workday37-pool49]').click()
   page.evaluate("window.wd57track=document.querySelector('.wd38-calendar');window.wd57renders=test43.renders")
   page.locator('[data-action=workday37-area][data-id=research]').click()
   assert page.locator('[data-action=workday37-pick][data-id=c]').count()==1
   page.locator('[data-action=workday37-area][data-id=all]').click()
   assert page.evaluate("test43.renders===window.wd57renders && document.querySelector('.wd38-calendar')===window.wd57track")
   print(f'{w}px: day area filter preserves calendar and skips full render')
   handle=page.locator('[data-wd60-resize="old"]');handle.scroll_into_view_if_needed();box=handle.bounding_box();scale=handle.evaluate("e=>Number(e.closest('[data-wd60-day]').dataset.wd60Scale)")
   page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2+15*scale,steps=3);page.mouse.up()
   page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===75')
   page.locator('[data-wd60-resize="old"]').press('ArrowUp');page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===60')
   print(f'{w}px: day resize and keyboard shortening OK')
   if w==390:
    # Chromium touch input, not a synthetic mouse event at phone width.
    handle=page.locator('[data-wd60-resize="old"]');handle.scroll_into_view_if_needed();box=handle.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
    cdp=page.context.new_cdp_session(page);cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+15*scale}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===75')
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':False});cdp.detach()
    page.locator('[data-wd60-resize="old"]').press('ArrowUp');page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="old").minutes===60')
    print('390px: touch resize OK')
   if w<=500:
    # Phone: tap a task, close the pool, adjust duration, choose a validated start.
    if not page.locator('.wd37-candidates').is_visible():page.locator('[data-action=workday37-pool49]').click()
    page.locator('[data-action="workday37-pick"][data-id="c"]').click()
    assert not page.locator('.wd37-candidates').is_visible()
    picker=page.locator('#wd50-place');assert picker.is_visible()
    picker.locator('[data-wd50-duration]').select_option('30')
    target=page.evaluate('test43.ts("2026-12-16","11:00")')
    picker.locator('select[name=target]').select_option(str(target))
    picker.locator('button[type=submit]').click()
    assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="c"&&b.day==="2026-12-16"&&b.minutes===30)')
    assert picker.count()==0
    print(f'{w}px: touch day picker, duration change, real placement handler OK')
   page.locator('[data-action="workday37-view"][data-id="week"]').click();assert page.evaluate('test43.view')=='week';assert page.evaluate('localStorage.getItem("compass.workday43.view")')==('week' if w>760 else None)
   page.locator('[data-action="daynav38"][data-id="next"]').click();assert page.evaluate('test43.selectedDay')=='2026-12-23';assert page.locator('[data-ww43-track="2026-12-21"]').count()==1
   # .44: opt-in template, actual editor handlers, graphical placement, date-specific override, filter and explicit exceptions.
   page.locator('[data-action="daynav38"][data-id="previous"]').click()
   assert page.locator('.tt44-zone').count()==0
   page.locator('[data-action=workday37-planning49]').click()
   page.locator('[data-action="workday37-theme-open"]').click()
   page.once('dialog',lambda dialog:dialog.accept())
   page.locator('[data-action="workday37-theme-preset"]').click()
   assert page.locator('.tt44-zone.tt44-dissertation').count()==7
   assert page.locator('.tt44-zone.tt44-private').count()==7
   assert page.locator('.tt44-summary').inner_text().find('30 h')>=0
   assert shell.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(w,'theme editor overflow')
   # Click free 12:15 on Monday to prefill the editor, then save an exception for only this week.
   page.locator('#tt44-scope').select_option('week')
   target=page.evaluate('test43.ts("2026-12-14","12:15")')
   page.locator(f'[data-day-drop="{target}"]').click()
   assert page.locator('#tt44-day').input_value()=='2026-12-14'
   assert page.locator('#tt44-form [name=start]').input_value()=='12:15'
   page.locator('#tt44-form [name=theme]').select_option('teaching')
   page.locator('#tt44-form [name=end]').fill('13:00')
   page.locator('#tt44-form button[type=submit]').click()
   assert page.evaluate('test43.state.timeJournal.themes44.overrides["2026-12-14"].zones.some(z=>z.theme==="teaching"&&z.start===735&&z.end===780)')
   assert page.locator('.tt44-zone.tt44-teaching').count()==1
   # Edit existing override and reset to the recurring template.
   row=page.locator('.tt44-edit-row').filter(has_text='12:15–13:00')
   row.locator('[data-action="workday37-theme-edit"]').click()
   page.locator('#tt44-form [name=start]').fill('12:30')
   page.locator('#tt44-form button[type=submit]').click()
   assert page.evaluate('test43.state.timeJournal.themes44.overrides["2026-12-14"].zones.some(z=>z.theme==="teaching"&&z.start===750)')
   page.locator('[data-action="workday37-theme-reset"]').click()
   assert page.evaluate('test43.state.timeJournal.themes44.overrides["2026-12-14"].zones===null')
   page.locator('[data-action="workday37-theme-open"]').click()
   page.locator('.tt44-zone.tt44-dissertation .tt44-zone-label').first.click()
   assert page.locator('[data-action="workday37-area"][data-id="dissertation"]').get_attribute('aria-pressed')=='true'
   assert page.locator('[data-action="workday37-pick"][data-id="b"]').count()==0
   page.locator('[data-action="workday37-area"][data-id="all"]').click()
   if not page.locator('.wd37-candidates').is_visible():page.locator('[data-action=workday37-pool49]').click()
   page.locator('[data-action="workday37-pick"][data-id="b"]').click()
   target=page.evaluate('test43.ts("2026-12-14","09:00")')
   option=page.locator(f'#ww43-place option[value="{target}"]')
   assert 'Themen-Ausnahme' in option.inner_text()
   page.locator('#ww43-place select[name=target]').select_option(str(target))
   page.once('dialog',lambda dialog:dialog.dismiss())
   page.locator('#ww43-place button').click()
   assert not page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="b"&&b.start===test43.ts("2026-12-14","09:00"))')
   page.once('dialog',lambda dialog:dialog.accept())
   page.locator('#ww43-place button').click()
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="b"&&b.start===test43.ts("2026-12-14","09:00"))')
   page.locator('[data-action="workday37-open-day"][data-id="2026-12-14"]').click()
   assert page.locator('.tt44-zone.tt44-dissertation').count()==1
   # .45: real handlers, cross-day recovery, explicit provisional confirmation, no writes before click.
   page.evaluate("""()=>{const s=test43.state;s.tasks.roll={id:'roll',title:'Versäumte Korrektur',workflow:'next',category:'Lehre',estimateMinutes:60,dueDate:'2026-12-15'};s.uiPreferences.dailyPlanBlocks.push({id:'roll-old',taskId:'roll',day:'2026-12-09',start:test43.ts('2026-12-09','09:00'),end:test43.ts('2026-12-09','10:00'),minutes:60,done:false});test43.render();}""")
   assert page.locator('.rp45-panel h3').count()==0
   if w<=760:page.locator('[data-action=workday37-planning49]').click()
   page.locator('[data-action="workday37-review"]').click()
   proposal=page.locator('[data-action="workday37-roll45"][data-id="roll-old"]')
   assert proposal.count()==1
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="roll-old").day')=='2026-12-09'
   assert page.locator('.rp45-panel').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(w,'review overflow')
   assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'review body overflow')
   # Source coverage starts 14 Dec, proposals never use uncovered days; fixed clock keeps it deterministic.
   page.on('dialog',lambda dialog:dialog.accept())
   proposal.click()
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="roll-old").day') in ['2026-12-14','2026-12-15']
   assert page.evaluate('test43.state.uiPreferences.dailyPlanBlocks.find(b=>b.id==="roll-old").firstPlannedDay')=='2026-12-09'
   assert page.evaluate('test43.state.tasks.roll.dueDate')=='2026-12-15'
   assert page.locator('[data-action="workday37-roll45"][data-id="roll-old"]').count()==0
   page.locator('[data-action="workday37-view"][data-id="week"]').click()
   if w<=760:
    assert page.locator('.rp45-panel').count()==0
    page.locator('[data-action=workday37-planning49]').click();page.locator('[data-action="workday37-review"]').click()
   assert page.locator('.rp45-panel h3').count()==2
   page.locator('[data-action="workday37-review"]').click()
   assert page.locator('.rp45-panel h3').count()==0
   print(f'{w}px: .45 collapsed review, real accept handler, preserved original day and deadline, day/week switch, no overflow OK')
   print(f'{w}px: .44 preset, graphical prefill, edit/reset override, filter, explicit exception and daily layer OK')
   print(f'{w}px: 7 aligned columns, contained scroll, native picker, cross-day move, day/week navigation and persistence OK'+('; desktop drag/drop and collision rejection OK' if w==1440 else ''))
   # Real outer grid selectors and sidebar dimensions, with synthetic content.
   page.evaluate("""()=>{const app=document.getElementById('app');const shell=document.createElement('div');shell.className='shell premium751 compass55-focus mobile50-today';const sidebar=document.createElement('aside');sidebar.className='sidebar';const workspace=document.createElement('main');workspace.className='workspace';const content=document.createElement('div');content.className='content content-work';const layout=document.createElement('div');layout.className='today-layout compass56-today wd49-active';const date=document.createElement('aside');date.className='date-rail';date.textContent='Kalender';const rail=document.createElement('aside');rail.className='inspector-rail today-context-rail';rail.textContent='Gesundheit & Ernährung';app.style.cssText='';document.body.append(shell);shell.append(sidebar,workspace);workspace.append(content);content.append(layout);layout.append(date,app,rail);test43.render();}""")
   page.locator('[data-action=workday37-view][data-id=day]').click()
   assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'outer shell overflow')
   if w<=760:
    rail=page.locator('.date-rail');assert not rail.is_visible()
    rail.evaluate("e=>e.classList.add('mobile50-month-open')");assert rail.is_visible()
    assert rail.bounding_box()['y']<page.locator('.wd37-shell').bounding_box()['y']
    rail.evaluate("e=>e.classList.remove('mobile50-month-open')");assert not rail.is_visible()
   if w>=1024:
    assert page.locator('.date-rail').is_visible()
    a,b=page.locator('.wd37-timeline').bounding_box(),page.locator('.wd37-candidates').bounding_box()
    assert b and b['x']>a['x'] and abs(a['y']-b['y'])<2,(w,'outer shell side by side',a,b)
   if w>=1024:
    # Real outer three-column workspace, drop on an overlay instead of a slot button.
    page.evaluate("test43.state.timeJournal.themes44.enabled.value=false;test43.state.tasks.fluid={id:'fluid',title:'Fluidity Test',workflow:'next',category:'Lehre',estimateMinutes:30,dueDate:'2026-12-14'};test43.render()")
    page.locator('[data-action=workday37-view][data-id=week]').click()
    if page.locator('.wd49-planning').count():page.locator('[data-action=workday37-planning49]').click()
    page.locator('[data-action=workday37-area][data-id=teaching]').click()
    source=page.locator('[data-action=workday37-pick][data-id=fluid]')
    target=page.evaluate('test43.ts("2026-12-14","14:00")')
    dest=page.locator(f'[data-day-drop="{target}"]')
    dest.evaluate("e=>{const overlay=document.createElement('span');overlay.id='wd60-overlay-test';overlay.style.cssText='position:absolute;z-index:8;inset-inline:0;top:'+ (e.parentElement.offsetTop+e.offsetTop)+'px;height:12px;background:transparent';e.closest('[data-wd60-day]').append(overlay)}")
    page.evaluate("window.wd60nav=document.querySelector('nav');window.wd60renders=test43.renders")
    page.locator('#wd60-overlay-test').scroll_into_view_if_needed()
    source.drag_to(page.locator('#wd60-overlay-test'))
    page.wait_for_function('test43.state.uiPreferences.dailyPlanBlocks.some(b=>b.taskId==="fluid"&&b.start===test43.ts("2026-12-14","14:00"))')
    assert page.evaluate("test43.renders===window.wd60renders && document.querySelector('nav')===window.wd60nav")
    print(f'{w}px: outer workspace week drag/drop on overlay, correct day/time, no global render OK')
   print(f'{w}px: outer workspace layout OK')
   page.close()
  browser.close()
finally:
 pass
