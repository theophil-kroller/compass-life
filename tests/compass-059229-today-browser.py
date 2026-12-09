"""Component-level regression with actual premium shell classes and existing styles."""
from pathlib import Path
import subprocess,shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
code=r'''import {familyPreparationMarkup229,preparationColumn227} from './client/src/preparation-v059226.js';import {teachingRadarPanel} from './client/src/teaching-preparation-radar-v05919.js';const h=[15,28].map(n=>({id:'f'+n,kind:'family',title:'Kind: in '+n+' Tagen schulfrei',text:'Betreuung und Aufenthaltsort frühzeitig klären. Bei Bedarf Zeitausgleich oder Urlaub rechtzeitig beantragen und Arbeitsplanung abstimmen.',detail:'Datum und Quelle',organizable:true}));const t=[{day:'2026-12-18',daysLeft:9,title:'Forschungsgruppen Meeting',key:'a',kind:'lecture',effort:{level:'high'}},{day:'2026-12-18',daysLeft:9,title:'Science@UFO',key:'b',kind:'lecture',effort:{level:'medium'}}];console.log('<div class="shell premium751"><main><div class="prep226-content prep227-grid">'+preparationColumn227('teaching','Lehre & Veranstaltungen',teachingRadarPanel(t))+preparationColumn227('family','Familie & Geburtstage',familyPreparationMarkup229(h))+'</div><div class="today-center compass56-main"><section class="rb215-card rc225-compact">Research First</section><details class="uko228"><summary>UKO</summary></details><section class="today-tasks compass56-primary">Tagesaufgaben</section><details class="appointments compass56-calendar"><summary>Termine</summary></details></div></main></div>');'''
html=subprocess.check_output(['node','--input-type=module','-e',code],cwd=root,text=True)
css=''.join((root/'client/src'/p).read_text() for p in ['teaching-preparation-radar-v05919.css','today-clarity-v059159.css','proactive-intelligence-v059216.css','gtd-workspace-v57756.css','premium-ui-v57751.css','research-balance-v059215.css'])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h in [(1600,900),(1024,768),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h})
  page.set_content('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:12px;font:14px sans-serif;color:#14263a}'+css+'</style>'+html)
  pos=lambda sel:page.locator(sel).bounding_box()['y']
  assert pos('.rc225-compact')<pos('.uko228')<pos('.compass56-primary')<pos('.compass56-calendar')
  boxes=[e.bounding_box() for e in page.locator('[data-prep227-column]').all()]
  if w>1100: assert 1.9<boxes[1]['width']/boxes[0]['width']<2.1
  elif w<=850: assert boxes[1]['y']>boxes[0]['y']
  row=page.locator('.pi229-family-hint').first
  before=row.bounding_box()['height']; assert before<=85
  assert not row.locator('p').is_visible();assert row.get_by_role('button',name='Bereits organisiert').is_visible()
  row.locator('summary').click();assert row.locator('p').is_visible();assert row.bounding_box()['height']>before
  row.locator('summary').click();assert not row.locator('p').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}x{h}: premium layout order verified; closed family row {before:.0f}px, disclosure and confirmation visible')
  page.close()
 b.close()
