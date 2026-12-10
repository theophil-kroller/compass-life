"""Isolated real DOM check of production agenda markup and bindings (no live vault)."""
from pathlib import Path
import subprocess, json, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
code="""import {ukoAgendaMarkup228} from './client/src/contextual-productivity-v059228.js';const t={id:'a',title:'Winterschool',note:'Einzigartiger Hinweis',tags:['uko'],contextTags:['uko-point','uko-date-2026-12-10'],completed:false};const b={...t,id:'b',title:'Ethics',note:'Genehmigung',completed:true};console.log(JSON.stringify(ukoAgendaMarkup228({tasks:{t,b}},{summary:'UKO',id:'cal'},'2026-12-10','2026-12-10')));"""
markup=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True))
source=(root/'client/src/contextual-productivity-v059228.js').read_text().replace('export ','')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1400,900),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content('<div id="app">'+markup+'</div>');page.add_style_tag(content=(root/'client/src/today-clarity-v059159.css').read_text());page.add_script_tag(content=source+'\nbindUkoEdit232(document);bindUkoHistory232(document);');page.get_by_role('button',name='Gesprächspunkt bearbeiten').first.click();f=page.locator('#uko228-note-a');assert f.is_visible();f.locator('[name=title]').fill('Ergänzter Titel');f.locator('[name=note]').fill('x'*2000);assert f.locator('[name=note]').input_value()=='x'*2000;page.locator('[data-uko234-history-open]').click();assert page.locator('#uko234-history-dialog[open]').is_visible();page.locator('[data-uko232-search]').fill('genehmigung');assert page.locator('[data-uko232-history-row]:visible').count()==1;assert 'Ethics' in page.locator('[data-uko232-history-row]:visible').inner_text();page.keyboard.press('Escape');expect(page.locator('#uko234-history-dialog')).to_be_hidden();page.locator('[data-uko228-add] details>summary').click();assert page.get_by_role('textbox',name='Details zum neuen Gesprächspunkt').is_visible();page.close()
 print('UKO pencil, editable fields, create details and history search passed at 1400 and 390 px.');b.close()
