import json, tempfile, pathlib, unittest, sys
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'tools'))
from outlook_bridge import read_config
class ConfigTests(unittest.TestCase):
 def test_valid_config_and_invalid_origin_token_port(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d)/'bridge.json'; good={'origin':'https://example.com','port':8765,'token':'a'*43}
   p.write_text(json.dumps(good),encoding='utf-8-sig');self.assertEqual(read_config(p),('https://example.com',8765,'a'*43))
   for bad in [{'origin':'http://example.com'},{'token':'abc'},{'port':True},{'port':65536}]:
    p.write_text(json.dumps({**good,**bad}));self.assertRaises(ValueError,read_config,p)
if __name__=='__main__':unittest.main()
