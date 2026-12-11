"""Chromium component regression: real pool/priority markup and handlers, synthetic state."""
from pathlib import Path
import re, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; src=root/'client/src'
def plain(name): return re.sub(r'^import .*?;\n','',(src/name).read_text(),flags=re.M).replace('export ','')
modules=plain('priority-control-v059262.js')+'\n'+plain('strategic-priority-v059263.js')
for name,fn in [('workday-v059237.js','workdayPool57'),('workweek-v059243.js','workweekPool57')]:
 text=(src/name).read_text();modules+='\n'+text[text.index('export function '+fn):].replace('export ','')
modules+='\nconst enabled44=()=>false,matches44=()=>false,NEXT_ACTION_AREAS_235=[{id:"research",label:"Forschung"}],nextActionAreaLabel235=()=>"Forschung",nextActionLabels240=()=>[],label=x=>x;'
fixture='<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" class="wd37-shell"><div id="pool" style="width:min(360px,100%);"></div><div id="matrix"></div></div>'
script=modules+'''
const root=document.querySelector('#app'),pool=document.querySelector('#pool'),matrix=document.querySelector('#matrix');const tasks=['a','b','c','d'].map(id=>({id,title:'Aufgabe '+id})),state={tasks:Object.fromEntries(tasks.map(t=>[t.id,t])),nextPriority62:{order:{ids:['b','a','c','d'],updatedAt:'2026-12-11T12:00:00Z'},priorities:{a:{value:'q2',updatedAt:'2026-12-11T12:00:00Z'},b:{value:'q2',updatedAt:'2026-12-11T12:00:00Z'},c:{value:'q3',updatedAt:'2026-12-11T12:00:00Z'}}}};
const model={day:'2026-12-11',today:'2026-12-11',ready:true,candidates:tasks.map(task=>({task,area:'research',remaining:60,availableDays:['2026-12-11']}))};const radar={radar:[{taskId:'a',status:'risk',remaining:60,due:model.day},{taskId:'b',status:'uncertain',uncertain:true,remaining:60,due:model.day},{taskId:'c',status:'risk',remaining:60,due:model.day}]};let week=false,filter='all',writes=0,review=false;
const paint=()=>{pool.innerHTML=review?'':(week?workweekPool57:workdayPool57)(state,model,{h:String,priorityFilter:filter});matrix.innerHTML=review?priorityMatrix63(state,tasks,String):'';if(!review)paintPriorityHints63(pool,state,radar);};
bindPriority62(root,{move:()=>{},priority:async(id,v)=>{state.nextPriority62=mergePriority62(state.nextPriority62,priorityChange62(id,v,'2026-12-11T12:01:00Z'));writes++;paint()},feedback:m=>window.lastError=m});paint();window.test={order:()=>[...pool.querySelectorAll('[data-pc62-row]')].map(e=>e.dataset.pc62Row),week:()=>{week=true;paint()},filter:v=>{filter=v;paint()},review:()=>{review=true;paint()},get writes(){return writes},clear:()=>paintPriorityHints63(pool,state,null),update:()=>paintPriorityHints63(pool,state,radar)};
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [320,390,600,1024,1440]:
  page=browser.new_page(viewport={'width':width,'height':850},has_touch=width<500,is_mobile=width<500);page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(fixture);page.add_style_tag(content=(src/'workday-v059237.css').read_text());page.add_style_tag(content=(src/'priority-control-v059262.css').read_text());page.add_script_tag(content='(()=>{'+script+'})()');page.wait_for_function('window.test!==undefined')
  assert page.locator('.pc63-suggest').count()==1;assert page.locator('[data-pc62-row=a] .pc63-suggest').count()==1;assert page.locator('[data-pc62-priority=a]').input_value()=='q2';assert page.evaluate('test.writes')==0;assert page.evaluate('test.order()')==['b','a','c','d']
  page.evaluate('window.row=document.querySelector("[data-pc62-row=a]");test.clear();test.update()');assert page.evaluate('window.row===document.querySelector("[data-pc62-row=a]")');assert page.locator('[data-pc62-priority=a] option[value=q1]').text_content().find('Vorschlag')>=0
  page.evaluate('test.week();test.filter("q2")');assert page.evaluate('test.order()')==['b','a'];assert page.locator('.pc63-suggest').count()==1
  page.locator('[data-pc62-priority=a]').select_option('q1');page.wait_for_function('test.writes===1');assert page.evaluate('test.order()')==['b'];page.evaluate('test.filter("all")');assert page.evaluate('test.order()')==['b','a','c','d'];assert page.locator('.pc63-suggest').count()==0
  page.evaluate('test.review()');assert page.locator('.pc63-q1 [data-pc62-priority=a]').count()==1;assert page.locator('.pc63-q2 [data-pc62-priority=b]').count()==1;assert page.locator('[data-pc63-neutral] summary').text_content()=='Nicht klassifiziert · 1';page.locator('[data-pc63-neutral] summary').click();page.locator('[data-pc62-priority=d]').select_option('q4');page.wait_for_function('test.writes===2');assert page.locator('.pc63-q4 [data-pc62-priority=d]').count()==1;assert not errors,errors
  print(f'{width}px: Q2 suggestion, in-place update, week filter, manual confirmation, matrix reclassification OK',flush=True);page.close()
 browser.close()
