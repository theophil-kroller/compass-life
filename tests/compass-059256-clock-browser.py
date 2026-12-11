"""Extracted production clock UI/handlers with synthetic in-memory vault.
Actual AES-GCM replay is separately tested in Node with mocked IndexedDB."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil, json
root=Path(__file__).resolve().parents[1]
main=(root/'client/src/main-full-v57759402510.js').read_text()
helpers=main[main.index('function bindClock56('):main.index('async function storeStrengthGuidedSession(')]
button=main[main.index('function worktimeQuickButton('):main.index('function habitQuickButton(')]
overlay=main[main.index('function worktimeQuickOverlay('):main.index('function bindClock56(')]
source=main[main.index('function ensureWorktimeState('):main.index('function habitItems(')]+main[main.index('function worktimeSource('):main.index('function applyWorktimeEvent(')]
openclose=main[main.index(" if(action==='worktime-quick-open')"):main.index(" if(action==='habit-quick-open')")]
punch=main[main.index(" if(action==='worktime-quick-start'||action==='worktime-quick-stop')"):main.index(" if(action==='wim-hof-start')")]
script='''
const app=document.querySelector('#app');let state={quickWorktime:{sessions:[],activeStart:''}};
let stored=structuredClone(state),deltas=[];
const actual={appendCoreGtdDelta:async d=>{deltas.push(structuredClone(d));},lock:()=>{},unlock:async()=>{const s=structuredClone(stored);for(const d of deltas)applyClockDelta56(s,d.clock56);return s;}};
const timeEntries=s=>s.quickWorktime?.sessions||[],timeCategoryOptions=selected=>['work','family'].map(x=>`<option value="${x}" ${selected===x?'selected':''}>${x}</option>`).join('');
let fail=false,delay=0,writes=0,renders=0;
const vault={...actual,appendCoreGtdDelta:async d=>{writes++;if(delay)await new Promise(r=>setTimeout(r,delay));if(fail)throw Error('Simulated disk failure');return actual.appendCoreGtdDelta(d);}};
let pendingClock56=null,clockRefreshTimer56=null,clockRefreshDirty56=false,worktimeQuickOpen=false,worktimeSelectedCategory='work',quickPublic={},journalSyncStatus='lokal',journalRevision=0,coreTodayDataRevision=0,tab='today',lastActivity=Date.now(),authToken='',sealedCaptureAvailable=true,currentUser='',journalLastReadAt=0,journalRemoteVersion=0,journalRemoteActiveStart='',journalLastError='',lastEditRenderSignature='';
let nutritionQuickOpen=false,captureOverlayOpen=false,feelingOverlayOpen=false,habitQuickOpen=false,touchQuickOpen=false,morningPlayerOpen=false;
const performanceTrace={start:()=>performance.now(),end:()=>{}},stamp=()=>new Date().toISOString(),localDateString=d=>d.toISOString().slice(0,10),localDate=()=>localDateString(new Date()),ico=()=>'',h=String;
const normalizeQuickPublic=x=>({...x,worktime:x.worktime||{}}),writeQuickPublic=()=>{},syncQuickPublicWorktime=()=>{},scheduleCoreCompaction=()=>{},scheduleCloudRecoveryBackup=()=>{},scheduleJournalSync=()=>{},scheduleWatchCalendarSnapshot=()=>{},invalidateDerivedInsights=()=>{},editRenderSignature=()=>String(worktimeQuickOpen),render=()=>{renders++;},uiFeedback230=(s,e)=>{document.querySelector('#feedback').textContent=s;document.querySelector('#feedback').dataset.error=String(!!e);};
function compass55BindDataActions(root){root.querySelectorAll('[data-action]').forEach(el=>el.onclick=ev=>{if(el.dataset.action.endsWith('backdrop')&&ev.target!==el)return;runAction(el.dataset.action);});}
'''+source+button+overlay+helpers+'''
async function runAction(action){'''+openclose+punch+'''}
app.innerHTML='<div id="keep"><input value="untouched"></div>'+worktimeQuickButton();compass55BindDataActions(app);
window.api={setFail:v=>fail=v,setDelay:v=>delay=v,stats:()=>({writes,renders,active:state.quickWorktime?.activeStart||'',sessions:state.quickWorktime?.sessions||[]}),
 reload:async()=>{actual.lock();state=await actual.unlock('clock-browser-test-password');return state.quickWorktime;}};
window.ready=true;
'''
modules='\n'.join((root/'client/src'/name).read_text().replace('export ','') for name in ['instant-clock-v059256.js','worktime-category-v0587.js'])+'\nif(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random());\n'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [390,1440]:
  context=browser.new_context(viewport={'width':width,'height':844});page=context.new_page();page.set_default_timeout(10000)
  page.set_content('<div id="app"></div><div id="feedback"></div>');page.add_script_tag(content=modules+script);page.wait_for_function('window.ready===true')
  page.locator('.pj92-work-quick').click();assert page.locator('[data-clock56-panel]').count()==1
  page.locator('#pj92-current-category').select_option('work')
  page.evaluate('api.setDelay(150)');page.locator('[data-action=worktime-quick-start]').click();assert page.locator('[data-clock56-panel]').get_attribute('aria-busy')=='true';assert page.evaluate('api.stats().active')==''
  page.evaluate("document.querySelector('[data-action=worktime-quick-start]').click()")
  page.wait_for_function("document.querySelector('#feedback').textContent==='Arbeitszeit gestartet.'")
  assert page.evaluate('api.stats().writes')==1
  assert page.evaluate('api.stats().renders')==0
  assert page.locator('#keep input').input_value()=='untouched'
  page.locator('[data-action=worktime-quick-close]').click();assert page.locator('[data-clock56-panel]').count()==0
  assert page.evaluate('api.reload()')['activeStart']
  page.locator('.pj92-work-quick').click();page.evaluate('api.setFail(true)');page.locator('[data-action=worktime-quick-stop]').click();page.wait_for_function("document.querySelector('#feedback').dataset.error==='true'")
  assert page.evaluate('api.stats().active');assert page.evaluate('api.stats().sessions')==[]
  page.evaluate('api.setFail(false)');page.locator('[data-action=worktime-quick-stop]').click();page.wait_for_function("document.querySelector('#feedback').textContent==='Arbeitszeit gestoppt.'")
  assert not page.evaluate('api.stats().active');assert len(page.evaluate('api.reload()')['sessions'])==1
  page.locator('[data-action=worktime-quick-close]').click();assert page.locator('#keep input').input_value()=='untouched'
  print(f'{width}px: scoped open/close, busy/double-tap, synthetic replay, simulated write failure and retry passed',flush=True)
  context.close()
 browser.close()



