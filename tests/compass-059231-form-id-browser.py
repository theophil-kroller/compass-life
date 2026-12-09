"""Real DOM regression using production draft guard and nutrition inspector markup; no cloud writes."""
from pathlib import Path
import subprocess, json, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code="""import {nutritionEntryInspectorView} from './client/src/personal-journal-v5692.js';console.log(JSON.stringify(nutritionEntryInspectorView({nutritionJournal:{entries:[{id:'a',foodId:'banana',at:'2026-12-09T12:00:00.000Z',amount:'1 Portion',note:'Test'}]}},{editingId:'a'})));"""
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
source=(root/'client/src/edit-draft-guard-v57716.js').read_text().split('\n',1)[1].replace('export ','')
source='const checklistFromForm228=()=>[];const restoreChecklistDraft228=()=>{};\n'+source
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page();page.set_content('<div id="app">'+markup+'</div>');page.add_script_tag(content=source)
 result=page.evaluate('''()=>{const root=document.querySelector('#app'),f=root.querySelector('form');let oldError='';try{f.id.startsWith('uko228-note-')}catch(e){oldError=e.message}const state={};const g=createEditDraftGuard({root,getState:()=>state,getContext:()=>({}),persist:async()=>{}});f.querySelector('[name=amount]').focus();const defer=g.shouldDefer(true);g.afterRender(g.beforeRender());const key=editorKey(f);root.innerHTML='<form id="task-edit-form" data-id="a"><input name="id" type="hidden" value="record"><input name="title" value="Task"></form>';const next=root.querySelector('form');g.afterRender(g.beforeRender());return {oldError,kind:f.id.tagName,key,defer,protectedKey:editorKey(next)};}''')
 assert result['kind']=='INPUT' and 'startsWith is not a function' in result['oldError'],result
 assert result['key']=='' and result['defer']==False and result['protectedKey']=='task-edit-form|a|',result
 print(json.dumps(result));b.close()
