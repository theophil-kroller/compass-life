"""Chromium component test using the production meeting module, form bindings and CSS.
Synthetic calendar, in-memory mutate adapter; not live encrypted vault or server."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
css='\n'.join((root/'client/src'/p).read_text() for p in re.findall(r"^import ['\"]\./([^'\"]+\.css)['\"];",main,re.M))
handlers=main[main.index('function scheduleAgendaRefresh58()'):main.index('function bind() {',main.index('function scheduleAgendaRefresh58()'))]
actions=main[main.index("    if(action==='uko41-close')"):main.index("    if(action==='folder-icon-open')")]+main[main.index(" if(action==='uko228-toggle')"):main.index(" if(action==='mobile50-month')")]
modules={}
def collect(name):
 if name in modules:return
 src=(root/'client/src'/name).read_text();modules[name]=src
 for dep in re.findall(r"(?:from\s*|import\s*)['\"]\./([^'\"]+)['\"]",src):collect(dep)
collect('meeting-intelligence-v059246.js');collect('instant-agenda-v059258.js');collect('core-first-v5775940257.js');collect('edit-draft-guard-v57716.js');collect('waiting-followup-v57715.js');collect('task-friction-v57715.js')
body=r'''
const {meetingMarkup46,meetingKey46,meetingCommand46,meetingHistoryMarkup46,bindMeetingHistory46,meetingHistoryView46,restoreMeetingHistory46}=await import(window.module46('meeting-intelligence-v059246.js'));
const {nextActions,validLocalTask}=await import(window.module46('tasks.js'));
const {stageAgenda58,agendaDetails58,restoreAgendaDetails58}=await import(window.module46('instant-agenda-v059258.js'));
const {applyGtdDelta}=await import(window.module46('core-first-v5775940257.js'));
const {createEditDraftGuard}=await import(window.module46('edit-draft-guard-v57716.js'));
const {bindUkoHistory232,bindUkoEdit232,ukoHistoryView234,restoreUkoHistory234,ukoAgendaMarkup228,ukoFields232,meetingContext228,isUko228,ukoTask228,stripChecklist228,checklist228,withChecklist228,agendaRows228,toggleUkoPoint228}=await import(window.module46('contextual-productivity-v059228.js'));
const {retainWaitingLink}=await import(window.module46('waiting-followup-v57715.js'));const {taskFriction,taskNoteWithFriction}=await import(window.module46('task-friction-v57715.js'));
const app=document.querySelector('#app'),id='00000000-0000-4000-8000-000000000090';
const state={tasks:{[id]:{id,title:'Interview planen',category:'Forschung',workflow:'next',completed:false,archived:false,tags:[],contextTags:[]}},projects:{},taskPending:{}};
const event=(id,day)=>({id,summary:'Meeting Forschung',recurringEventId:'r',start:{dateTime:day+'T10:00:00+01:00'},end:{dateTime:day+'T11:00:00+01:00'}});
const calendarEvents=[event('a','2026-12-10'),event('b','2026-12-17'),{...event('u','2026-12-10'),summary:'UKO'}],calendarDate=e=>e.start.dateTime.slice(0,10);
let selectedAgendaEventId='a',selectedDay='2026-12-10',tab='today',pendingAgenda58=null,pendingClock56=null,agendaRefreshTimer58=null,lastActivity=Date.now(),workday37Active=true,ukoAgendaManual41=null,manuallyChosenDay=false,calendarMonth,workday57Snapshot=null,coreTodayDataRevision=0,journalRevision=0,journalSyncStatus='',busy=false,syncResyncRequested=false,lastEditRenderSignature='';
const messages=[],uiFeedback230=(message,error=false)=>messages.push({message,error}),toast=uiFeedback230,performanceTrace={start:()=>performance.now(),end:()=>{}},localDate=()=>selectedDay,stamp=()=>new Date().toISOString(),rememberTag=(s,t)=>s.recentTags=[t],ukoVisibleNote228=t=>stripChecklist228(t.note),ukoEvent228=d=>calendarEvents.find(e=>e.id==='u'&&calendarDate(e)===d),ukoManual41=()=>!!ukoAgendaManual41,ukoAutoVisible41=()=>true,todayUko228=d=>ukoAgendaMarkup228(state,ukoEvent228(d),d,d,ukoVisibleNote228,null,{manual:true});
const scheduleCoreCompaction=()=>{},scheduleCloudRecoveryBackup=()=>{},scheduleJournalSync=()=>{},scheduleWatchCalendarSnapshot=()=>{},scheduleSync=()=>{},editRenderSignature=()=>selectedAgendaEventId;
let fail=false,hold=false,release,renderCount=0;const durable=[];
const vault={appendCoreGtdDelta:async d=>{if(hold)await new Promise(r=>release=r);if(fail)throw Error('Test storage failure');durable.push(structuredClone(d));}};
const editDraftGuard=createEditDraftGuard({root:app,getState:()=>state,getContext:()=>({selectedAgendaEventId,selectedDay,tab}),persist:async()=>{}});
function eventAgendaPanel(){const e=calendarEvents.find(e=>e.id===selectedAgendaEventId);return e?'<section id="agenda-details" tabindex="-1"><button data-action="agenda-close">Schließen</button>'+meetingMarkup46(state,e,selectedDay,{available:nextActions(state,selectedDay)})+'</section>':'';}
function compass55BindDataActions(root){for(const b of root.querySelectorAll('[data-action]'))b.onclick=()=>runAction(b.dataset.action,b.dataset.id);}
async function runAction(action,id,stepId,plannerDay){
'''+actions+r'''
}
'''+handlers+r'''
function render(){renderCount++;app.innerHTML='<div id="calendar-sentinel"><input value="unverändert"></div><div data-agenda58-host="uko"></div><div data-agenda58-host="meeting">'+eventAgendaPanel()+'</div><div data-agenda58-host="history">'+meetingHistoryMarkup46(state)+'</div>';compass55BindDataActions(app);bindAgenda58(app);editDraftGuard.afterRender(null);}
window.test46={state,messages,render,durable,select(id){selectedAgendaEventId=id;selectedDay=calendarDate(calendarEvents.find(e=>e.id===id));render();},open(id){return runAction('agenda-open',id);},close(){return runAction('agenda-close');},count:()=>renderCount,fail(v){fail=v;},hold(v){hold=v;if(!v)release?.();}};render();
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
  page.locator('.mi46-toggle').click();page.wait_for_function("document.querySelector('.mi46-toggle').getAttribute('aria-pressed')==='true'");page.locator('.mi46-toggle').click();page.wait_for_function("document.querySelector('.mi46-toggle').getAttribute('aria-pressed')==='false'")
  page.locator('summary').filter(has_text='Next Action verknüpfen').click();page.locator('#mi46-link select').select_option('00000000-0000-4000-8000-000000000090');page.locator('#mi46-link button').click()
  page.wait_for_function("document.querySelectorAll('.mi46-point').length===2")
  page.locator('.mi46-point > details > summary').filter(has_text='Interview planen').click();point=page.locator('.mi46-point').filter(has_text='Interview planen').locator('[data-mi46-form="point"]');point.locator('summary').click();point.locator('[name=followup]').fill('Rückmeldung abwarten');point.locator('[value=waiting]').click()
  page.wait_for_function('Object.values(test46.state.tasks).some(t=>t.workflow==="waiting"&&t.title==="Rückmeldung abwarten")')
  assert page.evaluate('test46.state.tasks["00000000-0000-4000-8000-000000000090"].completed===false')
  page.evaluate('test46.select("b")');assert page.locator('.mi46-carry').count()==1;page.locator('[data-mi46-form="carry"] button').click();page.wait_for_function("!document.querySelector('.mi46-carry')&&document.querySelectorAll('.mi46-point').length===1")
  page.locator('[data-mi46-history-open]').click();page.locator('[data-mi46-search]').fill('Entscheidung A');assert page.locator('[data-mi46-history-row]:visible').count()==2
  page.locator('[data-mi46-search]').fill('nicht vorhanden');assert page.locator('[data-mi46-history-row]:visible').count()==0
  page.evaluate('test46.close()');assert page.locator('#mi46-history').evaluate('e=>e.open');assert page.locator('[data-mi46-search]').input_value()=='nicht vorhanden';page.keyboard.press('Escape');assert not page.locator('#mi46-history').evaluate('e=>e.open')
  assert page.locator('body').evaluate('e=>e.scrollWidth<=innerWidth+2'),(w,'body overflow')
  assert page.evaluate('test46.messages.every(m=>!m.error)'),page.evaluate('test46.messages')
  page.evaluate('test46.open("b")');page.evaluate('window.sentinel=document.querySelector("#calendar-sentinel");window.renders=test46.count()');page.locator('#mi46-add input').fill('Durability');page.evaluate('test46.hold(true)');page.locator('#mi46-add button').click();assert page.locator('#mi46-add button').is_disabled();assert not page.evaluate('Object.values(test46.state.timeJournal.meetings46["g:b"].points).some(p=>p.title==="Durability")');page.evaluate('test46.hold(false)');page.wait_for_function('Object.values(test46.state.timeJournal.meetings46["g:b"].points).some(p=>p.title==="Durability")');assert page.evaluate('sentinel===document.querySelector("#calendar-sentinel")&&renders===test46.count()');page.locator('#mi46-add input').fill('Failure');page.evaluate('test46.fail(true)');page.locator('#mi46-add button').click();page.wait_for_function('test46.messages.some(m=>m.error)');assert page.locator('#mi46-add input').input_value()=='Failure';assert not page.evaluate('Object.values(test46.state.timeJournal.meetings46["g:b"].points).some(p=>p.title==="Failure")');page.evaluate('test46.fail(false)');page.evaluate('test46.close()');assert page.evaluate('sentinel===document.querySelector("#calendar-sentinel")&&renders===test46.count()')
  page.evaluate('test46.select("a")');page.evaluate('window.sentinel=document.querySelector("#calendar-sentinel");window.renders=test46.count()');page.evaluate('test46.open("u")');page.locator('#uko228-add-form input[name=title]').fill('UKO Punkt');page.locator('#uko228-add-form button').first.click();page.wait_for_function('document.querySelectorAll(".uko228-point").length===1');page.locator('.uko228-check').click();page.wait_for_function('document.querySelector(".uko228-check").getAttribute("aria-pressed")==="true"');page.locator('[data-uko232-edit]').click();page.locator('[data-uko228-note] textarea').fill('UKO Notiz');page.locator('[data-uko228-note] button').click();page.wait_for_function('Object.values(test46.state.tasks).some(t=>t.title==="UKO Punkt"&&t.note.includes("UKO Notiz"))');assert page.evaluate('sentinel===document.querySelector("#calendar-sentinel")&&renders===test46.count()')
  print(f'{w}px: meeting + UKO add/edit/toggle, follow-up, carry, history, storage failure, unchanged calendar DOM OK')
  page.close()
 browser.close()
