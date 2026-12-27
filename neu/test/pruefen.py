"""Prüft die Webseite lokal: Fehler, Querscrollen, Bilder von jeder Seite.
Aufruf: python3 neu/test/pruefen.py   (braucht: pip install playwright, Chrome)
Bilder landen in neu/test/bilder/ (nicht im Repo)."""
import functools, http.server, os, threading
from playwright.sync_api import sync_playwright
HIER=os.path.dirname(os.path.abspath(__file__)); AUS=os.path.join(HIER,'bilder'); os.makedirs(AUS,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.join(HIER,'..','site')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
fehler=[]
with sync_playwright() as p:
    pfad=next((x for x in ('/usr/bin/google-chrome','/usr/bin/chromium') if os.path.exists(x)),None)
    br=p.chromium.launch(executable_path=pfad)
    for name,w,h,mob in (('desktop',1440,900,False),('handy',390,780,True)):
        for seite in ('','#fotografie','#filme'):
            g=br.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob).new_page()
            g.on('pageerror',lambda e:fehler.append(str(e)))
            g.on('response',lambda r:r.status>=400 and r.url.startswith(U) and fehler.append(f'{r.status} {r.url}'))
            g.goto(U+seite); g.wait_for_timeout(1800)
            T,q=g.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]")
            if q>0: fehler.append(f'{name} {seite}: {q}px zu breit')
            for i in range(8):
                g.evaluate("y=>scrollTo(0,y)",T*i/7); g.wait_for_timeout(700)
                g.screenshot(path=os.path.join(AUS,f"{name}_{seite[1:] or 'start'}_{i}.jpg"),type='jpeg',quality=75)
            print(name,seite or 'start','Länge',T,'quer',q)
print('FEHLER:' if fehler else 'Alles in Ordnung',*fehler,sep='\n')
