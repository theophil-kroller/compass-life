"""Chromium component test using the production meeting module, form bindings and CSS.
Synthetic calendar, in-memory mutate adapter; not live encrypted vault or server."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
handlers=main[main.index(' bindMeetingHistory46(app);'):main.index(" for(const f of app.querySelectorAll('[data-uko228-add]'))")]
modules={}
def collect(name):
 if name in modules:return
 src=(root/'client/src'/name).read_text();modules[name]=src
 for dep in re.findall(r"(?:from\s*|import\s*)['\"]\./([^'\"]+)['\"]",src):collect(dep)
collect('meeting-intelligence-v059246.js')
body=r'''
const {meetingMarkup46,meetingKey46,meetingCommand46,meetingHistoryMarkup46,bindMeetingHistory46,meetingHistoryView46,restoreMeetingHistory46}=await import(window.module46('meeting-intelligence-v059246.js'));
const {nextActions}=await import(window.module46('tasks.js'));
const app=document.querySelector('#app'),id='00000000-0000-4000-8000-000000000090';
const state={tasks:{[id]:{id,title:'Interview planen',category:'Forschung',workflow:'next',completed:false,archived:false,tags:[],contextTags:[]}},projects:{},taskPending:{}};
const event=(id,day)=>({id,summary:'Meeting Forschung',recurringEventId:'r',start:{dateTime:day+'T10:00:00+01:00'},end:{dateTime:day+'T11:00:00+01:00'}});
const calendarEvents=[event('a','2026-12-10'),event('b','2026-12-17')],calendarDate=e=>e.start.dateTime.slice(0,10);
let selectedAgendaEventId='a',selectedDay='2026-12-10';const messages=[],toast=(message,error=false)=>messages.push({message,error});
async function mutate(fn){fn(state);render();}
function bind(){
'''+handlers+r'''
}
function render(){const v=meetingHistoryView46(app);app.innerHTML='<section class="work-card">'+meetingMarkup46(state,calendarEvents.find(e=>e.id===selectedAgendaEventId),selectedDay,{available:nextActions(state,selectedDay)})+'</section>'+meetingHistoryMarkup46(state);bind();if(v)restoreMeetingHistory46(app,v);}
window.test46={state,messages,render,select(id){selectedAgendaEventId=id;selectedDay=calendarDate(calendarEvents.find(e=>e.id===id));render();}};render();
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':w,'height':900},timezone_id='Europe/Vienna')
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="today-center compass56-main" style="width:100%;max-width:100%;box-sizing:border-box"></div>')
  page.add_style_tag(content=css)
  page.evaluate(r'''sources=>{const urls={};window.module46=function make(name){if(urls[name])return urls[name];const src=sources[name].replace(/((?:from\s*|import\s*)['"])\.\/([^'"]+)(['"])/g,(_,a,b,c)=>a+make(b)+c);return urls[name]=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));};let n=0;if(!crypto.randomUUID)crypto.randomUUID=()=>`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`;}''',modules)
  page.evaluate('(code)=>new Function("return (async()=>{"+code+"})()")()',body)
  page.locator('#mi46-add input').fill('Offene Frage');page.locator('#mi46-add button').click()
  page.locator('.mi46-point > details > summary').click();point=page.locator('[data-mi46-form="point"]');point.locator('[name=note]').fill('Notiz zur Forschung');point.locator('[name=decision]').fill('Entscheidung A');point.locator('[value=save]').click()
  page.locator('.mi46-toggle').click();assert page.locator('.mi46-toggle').get_attribute('aria-pressed')=='true';page.locator('.mi46-toggle').click()
  page.locator('summary').filter(has_text='Next Action verknüpfen').click();page.locator('#mi46-link select').select_option('00000000-0000-4000-8000-000000000090');page.locator('#mi46-link button').click()
  assert page.locator('.mi46-point').count()==2
  page.locator('.mi46-point > details > summary').filter(has_text='Interview planen').click();point=page.locator('.mi46-point').filter(has_text='Interview planen').locator('[data-mi46-form="point"]');point.locator('summary').click();point.locator('[name=followup]').fill('Rückmeldung abwarten');point.locator('[value=waiting]').click()
  assert page.evaluate('Object.values(test46.state.tasks).some(t=>t.workflow==="waiting"&&t.title==="Rückmeldung abwarten")')
  assert page.evaluate('test46.state.tasks["00000000-0000-4000-8000-000000000090"].completed===false')
  page.evaluate('test46.select("b")');assert page.locator('.mi46-carry').count()==1;page.locator('[data-mi46-form="carry"] button').click();assert page.locator('.mi46-carry').count()==0;assert page.locator('.mi46-point').count()==1
  page.locator('[data-mi46-history-open]').click();page.locator('[data-mi46-search]').fill('Entscheidung A');assert page.locator('[data-mi46-history-row]:visible').count()==2
  page.locator('[data-mi46-search]').fill('nicht vorhanden');assert page.locator('[data-mi46-history-row]:visible').count()==0
  page.evaluate('test46.render()');assert page.locator('#mi46-history').evaluate('e=>e.open');assert page.locator('[data-mi46-search]').input_value()=='nicht vorhanden';page.keyboard.press('Escape');assert not page.locator('#mi46-history').evaluate('e=>e.open')
  assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'body overflow')
  assert page.evaluate('test46.messages.every(m=>!m.error)'),page.evaluate('test46.messages')
  print(f'{w}px: add, note/decision, toggle, task link, waiting follow-up, series carry, history search/restore, no overflow OK')
  page.close()
 browser.close()
