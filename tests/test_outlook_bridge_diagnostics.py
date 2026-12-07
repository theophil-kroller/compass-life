import sys, pathlib, unittest, threading, urllib.request, urllib.error, json
from unittest.mock import patch
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'tools'))
import outlook_bridge as b
class BridgeTests(unittest.TestCase):
 def test_http_diagnostics_and_single_flight(self):
  from http.server import ThreadingHTTPServer
  ready=threading.Event(); release=threading.Event(); reading=threading.Event(); servers=[]
  def make(addr,handler):
   server=ThreadingHTTPServer(('127.0.0.1',0),handler);servers.append(server);ready.set();return server
  def scan(*a,**kw):
   reading.set();release.wait(5);return {'generated_at':'2026-12-07T10:00:00Z','events':[],'calendars':[{'name':'Test'}]}
  with patch.object(b,'ThreadingHTTPServer',side_effect=make),patch.object(b,'probe_outlook',return_value={'stores':4}),patch.object(b,'read_calendar',side_effect=scan):
   t=threading.Thread(target=b.serve,args=('https://example.com',8765,10,'a'*43),daemon=True);t.start();self.assertTrue(ready.wait(3));port=servers[0].server_port
   def get(path,key='a'*43):
    req=urllib.request.Request('http://127.0.0.1:'+str(port)+path,headers={'Origin':'https://example.com','X-Compass-Bridge-Key':key})
    try:
     with urllib.request.urlopen(req,timeout=4) as r:return r.status,json.load(r)
    except urllib.error.HTTPError as e:return e.code,json.load(e)
   try:
    self.assertEqual(get('/v1/status','wrong')[0],403)
    self.assertEqual(get('/v1/status?probe=1')[1]['stores'],4)
    result=[];w=threading.Thread(target=lambda:result.append(get('/v1/calendar')),daemon=True);w.start();self.assertTrue(reading.wait(3));self.assertTrue(get('/v1/status')[1]['busy']);self.assertEqual(get('/v1/calendar')[0],409);self.assertEqual(get('/v1/status?probe=1')[0],409);release.set();w.join(4);self.assertEqual(result[0][0],200);self.assertEqual(result[0][1]['bridge_version'],'0.5.92.19');self.assertEqual(get('/v1/status')[1]['diagnostics']['state'],'success')
   finally:release.set();servers[0].shutdown();t.join(3)
 def test_hotfix_filter_present(self):
  s=(pathlib.Path(b.__file__).parent/'outlook_calendar.py').read_text();self.assertIn("masters=master_items.Restrict('[IsRecurring] = True')",s)
