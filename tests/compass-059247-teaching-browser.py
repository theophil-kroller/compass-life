"""Synthetic Chromium component tests with production form handlers; no live vault."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
handlers=main[main.index(" for(const f of root.querySelectorAll('[data-ti47-form]'))"):main.index(' bindMeetingHistory46(root);')]
modules={}
def collect(name):
 if name in modules:return
 src=(root/'client/src'/name).read_text();modules[name]=src
 for dep in re.findall(r"(?:from\s*|import\s*)['\"]\./([^'\"]+)['\"]",src):collect(dep)
collect('teaching-intelligence-v059247.js')
body=r'''
const {teachingPanel47,teachingEventMarkup47,teachingForecast47,teachingEvent47,saveProfile47,linkTeaching47,createTeachingTasks47,maintenance47}=await import(window.module47('teaching-intelligence-v059247.js'));
const app=document.querySelector('#app'),state={tasks:{},taskPending:{},projects:{}};
const event=(id,day)=>({id,summary:'Entrepreneurship (kro)',recurringEventId:'r',start:{dateTime:day+'T10:00:00+01:00'},end:{dateTime:day+'T12:00:00+01:00'}});
const calendarEvents=[event('a','2026-12-15'),event('b','2026-12-22')],calendarDate=e=>e.start.dateTime.slice(0,10),isUko228=()=>false;
let selectedAgendaEventId='a',selectedDay='2026-12-15',workday37Active=true,workday47Teaching=true;const messages=[],toast=(message,error=false)=>messages.push({message,error});
async function mutate(fn){fn(state);render();}
function bind(){const root=app;
'''+handlers+r'''
}
function render(){const opened=new Set([...app.querySelectorAll('[data-ti47-details][open]')].map(e=>e.dataset.ti47Details));app.innerHTML=teachingPanel47(state,teachingForecast47(state,calendarEvents,'2026-12-10',{coverageFor:()=>false}),{open:workday47Teaching})+teachingEventMarkup47(state,calendarEvents.find(e=>e.id===selectedAgendaEventId));bind();for(const el of app.querySelectorAll('[data-ti47-details]'))if(opened.has(el.dataset.ti47Details))el.open=true;}
window.test47={state,messages,render,select(id){selectedAgendaEventId=id;selectedDay=calendarDate(calendarEvents.find(e=>e.id===id));render();}};render();
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':w,'height':900},timezone_id='Europe/Vienna')
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="today-center compass56-main" style="width:100%;max-width:100%;box-sizing:border-box"></div>')
  page.add_style_tag(content=css)
  page.evaluate(r'''sources=>{const urls={};window.module47=function make(name){if(urls[name])return urls[name];const src=sources[name].replace(/((?:from\s*|import\s*)['"])\.\/([^'"]+)(['"])/g,(_,a,b,c)=>a+make(b)+c);return urls[name]=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));};let n=0;if(!crypto.randomUUID)crypto.randomUUID=()=>`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`;}''',modules)
  page.evaluate('(code)=>new Function("return (async()=>{"+code+"})()")()',body)
  page.locator('[data-ti47-details=profiles]>summary').click();page.locator('[data-ti47-details=new-profile]>summary').click()
  f=page.locator('#ti47-profile-new');f.locator('[name=name]').fill('Entrepreneurship UE');f.locator('[name=term]').fill('WS26');f.locator('[name=prep]').fill('60');f.locator('[name=examPrep]').fill('90');f.locator('[name=units]').fill('25');f.locator('[name=perUnit]').fill('10');f.locator('button').click()
  assert page.evaluate('Object.values(test47.state.timeJournal.teaching47.profiles).length')==1
  page.locator('.ti47-event>summary').click();f=page.locator('[data-ti47-form=link]');f.locator('[name=profileId]').select_option(index=1);f.locator('[name=kind]').select_option('exam');f.locator('[name=scope]').select_option('series');f.locator('button').click()
  assert page.locator('[data-ti47-form=generate]').count()==2
  page.locator('#ti47-generate-prep button').click();assert page.evaluate('Object.values(test47.state.tasks).some(t=>t.estimateMinutes===90&&t.category==="Lehre")')
  page.locator('#ti47-generate-grade button').click();assert page.evaluate('Object.values(test47.state.tasks).some(t=>t.estimateMinutes===250&&t.category==="Lehre")')
  assert page.locator('[data-ti47-form=generate]').count()==0
  page.evaluate('test47.select("b")');assert page.locator('[data-ti47-form=generate]').count()==2
  page.locator('[data-ti47-details=maintenance]>summary').click();f=page.locator('[data-ti47-form=maintenance]');f.locator('[name=title]').fill('Sprechernotizen überarbeiten');f.locator('[name=minutes]').fill('120');f.locator('button').click()
  assert page.evaluate('Object.values(test47.state.tasks).some(t=>t.tags.includes("teaching-maintenance")&&t.estimateMinutes===120)')
  page.locator('[data-ti47-details=workload]>summary').click();assert page.locator('[data-ti47-details=workload] .ti47-row').count()>=5
  assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'body overflow')
  assert page.evaluate('test47.messages.every(m=>!m.error)'),page.evaluate('test47.messages')
  print(f'{w}px: profile, series, prep/grade, duplicate protection, maintenance, forecast, no overflow OK')
  page.close()
 browser.close()
