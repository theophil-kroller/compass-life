#!/usr/bin/env python3
"""Compass 0.5.77.24 — read-only classic Outlook COM flagged-mail bridge.

Windows only, classic desktop Outlook (not new Outlook). No mailbox credentials.
No email bodies, recipients, attachments or raw MAPI identifiers exported.
Usage:
 py -m pip install pywin32
 py tools/outlook_bridge.py --export outlook-flags.json
 py tools/outlook_bridge.py --serve --origin https://YOUR-COMPASS-ORIGIN

Security: 127.0.0.1 only; explicit CORS origin AND unpredictable bearer token
printed at launch; no write operations; server headers disable caching.
"""
import argparse
import datetime as dt
import hashlib
import json
import secrets
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from outlook_calendar import read_calendar

SCHEMA='compass-outlook-flags-v1'


def _date(value):
    try:
        d=value.date() if hasattr(value,'date') else value
        if d.year<1971 or d.year>2100: return None
        return d.isoformat()
    except (ValueError, TypeError, AttributeError, OverflowError): return None


def _flagged(folder, limit):
    """Use MAPI restriction, never enumerate the entire Exchange mailbox."""
    try:
        items=folder.Items.Restrict('[FlagStatus] = 2')  # olFlagMarked; not olFlagComplete
        count=min(items.Count,limit)
        return (items.Item(i) for i in range(1,count+1))
    except Exception:
        # Some Exchange stores reject Restrict; bound the fallback per folder.
        items=folder.Items
        return (items.Item(i) for i in range(1,min(items.Count,limit)+1))


def read_flagged(limit=200):
    if sys.platform!='win32': raise RuntimeError('Die Outlook-Brücke funktioniert nur auf Windows.')
    try:
        import pythoncom
        import win32com.client
    except ImportError as exc:
        raise RuntimeError('pywin32 fehlt: py -m pip install pywin32') from exc
    pythoncom.CoInitialize()
    try:
        outlook=win32com.client.Dispatch('Outlook.Application')
        namespace=outlook.GetNamespace('MAPI')
        output=[];seen=set();folders_opened=0
        # To-Do search folder (if supported) also covers flagged items from user folders.
        # Fall back to default Inbox and Sent; never traverse an entire mailbox.
        for folder_kind in (28,6,5): # olFolderToDo / olFolderInbox / olFolderSentMail
            try: folder=namespace.GetDefaultFolder(folder_kind)
            except Exception: continue
            folders_opened+=1
            store=str(folder.StoreID or '')
            for item in _flagged(folder,min(limit*3,450)):
                try:
                    if int(item.Class)!=43 or int(item.FlagStatus)!=2: continue # MailItem only
                    subject=' '.join(str(item.Subject or '').split())[:180]
                    entry=str(item.EntryID or '')
                    if not subject or not entry:continue
                    key=hashlib.sha256((store+'\x00'+entry).encode('utf-8')).hexdigest()
                    if key in seen:continue
                    seen.add(key)
                    try: flag_due=_date(item.TaskDueDate)
                    except Exception: flag_due=None
                    output.append({'id':key,'subject':subject,'flagDueDate':flag_due})
                    if len(output)>=limit:break
                except Exception:
                    continue
            if len(output)>=limit:break
        if not folders_opened:raise RuntimeError('Outlook-Postfach nicht lesbar; klassisches Outlook öffnen und Profil prüfen.')
        return {'schema':SCHEMA,'source':'classic-outlook-local','generatedAt':dt.datetime.now(dt.timezone.utc).isoformat(),'items':output}
    finally:
        pythoncom.CoUninitialize()


def _allowed_origin(origin):
    u=urlsplit(origin)
    if u.scheme!='https' or not u.hostname or u.username or u.password or u.path not in ('','/') or u.query or u.fragment:
        raise ValueError('--origin muss eine reine HTTPS-Origin sein, z. B. https://example.pages.dev')
    return u.scheme+'://'+u.netloc


def read_config(path):
    import re
    value=json.loads(Path(path).read_text(encoding='utf-8-sig'))
    if not isinstance(value,dict) or not re.fullmatch(r'[A-Za-z0-9_-]{32,128}',str(value.get('token',''))):
        raise ValueError('Ungültiger lokaler Bridge-Schlüssel')
    port=value.get('port',8765)
    if type(port) is not int or not 1024<=port<=65535:raise ValueError('Port ungültig')
    return _allowed_origin(value.get('origin','')),port,value['token']


BRIDGE_VERSION='0.5.92.19'

def probe_outlook():
    if sys.platform!='win32':raise RuntimeError('Windows erforderlich')
    import pythoncom
    import win32com.client
    pythoncom.CoInitialize()
    try:
        ns=win32com.client.Dispatch('Outlook.Application').GetNamespace('MAPI')
        ns.GetDefaultFolder(9)
        return {'stores':int(ns.Stores.Count)}
    finally:pythoncom.CoUninitialize()


def serve(origin,port,limit,token=None):
    origin=_allowed_origin(origin)
    managed=token is not None
    token=token or secrets.token_urlsafe(32)
    com_lock=threading.Lock()
    status_lock=threading.Lock()
    last={'state':'not_checked'}
    def record(**values):
        with status_lock:last.update(values)
    def status():
        with status_lock:return dict(last)
    class Handler(BaseHTTPRequestHandler):
        def _headers(self,status=200):
            self.send_response(status)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Cache-Control','no-store, max-age=0')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Vary','Origin')
            if self.headers.get('Origin')==origin:
                self.send_header('Access-Control-Allow-Origin',origin)
                self.send_header('Access-Control-Allow-Methods','GET, OPTIONS')
                self.send_header('Access-Control-Allow-Headers','X-Compass-Bridge-Key')
                if self.headers.get('Access-Control-Request-Private-Network')=='true':self.send_header('Access-Control-Allow-Private-Network','true')
            self.end_headers()
        def _permitted(self):
            return self.headers.get('Origin')==origin and secrets.compare_digest(self.headers.get('X-Compass-Bridge-Key',''),token)
        def do_OPTIONS(self):
            if self.path.split('?')[0] not in ('/v1/flags','/v1/calendar','/v1/status') or self.headers.get('Origin')!=origin:
                self._headers(403);return
            self._headers(204)
        def do_GET(self):
            if self.path.split('?')[0] not in ('/v1/flags','/v1/calendar','/v1/status') or not self._permitted():
                self._headers(403);self.wfile.write(b'{"error":"Not allowed"}');return
            route=urlsplit(self.path)
            q=parse_qs(route.query)
            probe=route.path=='/v1/status' and q.get('probe',['0'])[0]=='1'
            def send(status_code,data):
                payload=json.dumps(data,ensure_ascii=False).encode('utf-8')
                self._headers(status_code)
                try:self.wfile.write(payload)
                except (BrokenPipeError,ConnectionResetError):pass
            if route.path=='/v1/status' and not probe:
                send(200,{'ok':True,'calendar':True,'mail':True,'source':'classic-outlook-local','version':BRIDGE_VERSION,'busy':com_lock.locked(),'diagnostics':status()});return
            if not com_lock.acquire(blocking=False):
                send(409,{'error':'Outlook is busy','code':'busy'});return
            started=time.monotonic()
            try:
                if route.path=='/v1/calendar':
                    def integer(name,default,low,high):
                        n=int(q.get(name,[default])[0]);
                        if not low<=n<=high:raise ValueError('Calendar window out of bounds')
                        return n
                    back=integer('back',14,0,365);forward=integer('forward',180,1,730)
                    record(state='syncing')
                    payload_data=read_calendar(back,forward,include_body=q.get('description',['0'])[0]=='1')
                    elapsed=round(time.monotonic()-started,2)
                    record(state='success',duration=elapsed,at=payload_data['generated_at'],count=len(payload_data['events']),calendars=payload_data.get('calendars',[]),code=None)
                    payload_data['bridge_duration_seconds']=elapsed
                    payload_data['bridge_version']=BRIDGE_VERSION
                elif probe:
                    result=probe_outlook()
                    payload_data={'ok':True,'source':'classic-outlook-local','version':BRIDGE_VERSION,'outlook':True,**result,'diagnostics':status()}
                else:payload_data=read_flagged(limit)
                send(200,payload_data)
            except Exception as exc:
                code='outlook_probe_failed' if probe else 'calendar_read_failed' if route.path=='/v1/calendar' else 'mail_read_failed'
                if route.path=='/v1/calendar':record(state='error',code=code)
                if sys.stderr:print(f'[Outlook Bridge] {code}: {type(exc).__name__}',file=sys.stderr)
                send(503,{'error':'Outlook COM unavailable; check the local bridge console','code':code})
            finally:com_lock.release()
        def log_message(self,format,*args):
            # No email subjects or access token in logs.
            pass
    with ThreadingHTTPServer(('127.0.0.1',port),Handler) as server:
        print(f'Compass Outlook Bridge {BRIDGE_VERSION} (read-only, E-Mail und Kalender)')
        print('Website:',origin)
        print('URL: http://127.0.0.1:%d/v1/flags'%port)
        if not managed:print('Bridge-Schlüssel (nur in Compass eingeben, NICHT teilen):',token)
        print('Ctrl+C beendet die Verbindung. Keine E-Mails werden verändert.')
        try:server.serve_forever(poll_interval=.5)
        except KeyboardInterrupt:pass


def main():
    parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    group=parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--serve',action='store_true',help='lokaler Bridge-Server, nur 127.0.0.1')
    group.add_argument('--export',metavar='PATH',help='JSON-Vorschau zum manuellen Import exportieren')
    group.add_argument('--export-calendar',metavar='PATH',help='Outlook-Kalender-Snapshot exportieren')
    parser.add_argument('--config',help='Lokale Konfiguration mit dauerhaftem Schlüssel (nur --serve)')
    parser.add_argument('--origin',help='Erlaubte HTTPS-Website-Origin, erforderlich für --serve')
    parser.add_argument('--port',type=int,default=8765)
    parser.add_argument('--limit',type=int,default=200)
    parser.add_argument('--back',type=int,default=14)
    parser.add_argument('--forward',type=int,default=180)
    parser.add_argument('--include-descriptions',action='store_true')
    args=parser.parse_args()
    if not 1024<=args.port<=65535 or not 1<=args.limit<=250:parser.error('Port 1024..65535 und Limit 1..250 erforderlich')
    try:
        if args.serve:
            if args.config:
                origin,port,token=read_config(args.config);serve(origin,port,args.limit,token)
            else:
                if not args.origin:parser.error('--serve benötigt --origin oder --config')
                serve(args.origin,args.port,args.limit)
        else:
            target=Path(args.export_calendar or args.export).expanduser().resolve()
            if target.exists():raise ValueError('Exportdatei existiert bereits. Nicht unbemerkt überschreiben.')
            content=read_calendar(args.back,args.forward,include_body=args.include_descriptions) if args.export_calendar else read_flagged(args.limit)
            with target.open('x',encoding='utf-8') as f:
                json.dump(content,f,ensure_ascii=False,indent=2)
            print(len(content.get('items',content.get('events',[]))),'Einträge nach',target,'exportiert. Die JSON-Datei enthält unverschlüsselte Titel und Orte! Nach Import sicher löschen.')
    except (OSError,ValueError,RuntimeError) as exc:
        parser.exit(1,'Outlook Bridge: '+str(exc)+'\n')

if __name__=='__main__': main()
