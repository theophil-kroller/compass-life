from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
src=Path(__file__).resolve().parents[1]/'client/src'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for width in [390,1440]:
  page=b.new_page(viewport=dict(width=width,height=820))
  def serve(r):
   name=r.request.url.split('/')[-1]
   if name.endswith('.js'):r.fulfill(path=src/name,content_type='text/javascript')
   else:r.fulfill(body='<main></main>',content_type='text/html')
  page.route('**/*',serve)
  page.goto('http://localhost/')
  assert page.evaluate("""async()=>{
    const {todayEarlyWarningMarkup214:view,refreshTodayEarlyWarning214:update}=await import('/today-early-warning-v059214.js');
    const day='2026-12-12',root=document.querySelector('main'),options={compact:innerWidth<600};
    root.innerHTML='<div data-early-warning-214="'+day+'">'+view(null,day,options)+'</div>';
    const host=root.firstChild;
    if(!host.textContent.includes('Analyse ausstehend'))throw Error(host.textContent);
    update(root,{snapshot:{day,battery:{day,value:42},warning:{status:'watch'}}},day,options);
    if(!host.textContent.includes('42/100'))throw Error(host.textContent);
    const html=host.innerHTML;
    update(root,null,'2026-12-13',options);
    return host===root.firstChild&&host.innerHTML===html;
  }""")
  print(width,'OK')
 b.close()
