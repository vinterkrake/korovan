"""Headless Chromium smoke checks and screenshots. Run from repository root."""
import base64, contextlib, functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading, time
ROOT = pathlib.Path(__file__).resolve().parents[1]
class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def send_head(self):
        if any(p.startswith('.') for p in self.path.split('/')): return self.send_error(403)
        return super().send_head()
class Browser:
    def __init__(self,path='/',width=1440,height=900):
        self.path,self.width,self.height=path,width,height
    def __enter__(self):
        work=ROOT/'.work'
        work.mkdir(exist_ok=True)
        self.tmp=tempfile.TemporaryDirectory(dir=work)
        self.server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory=str(ROOT)))
        threading.Thread(target=self.server.serve_forever,daemon=True).start()
        self.base='http://127.0.0.1:%s'%self.server.server_port
        rd,wr=os.pipe()
        out,inp=os.pipe()
        self.process=subprocess.Popen(['chromium','--headless','--no-sandbox','--disable-gpu','--no-first-run','--disable-background-networking','--disable-dev-shm-usage','--remote-debugging-pipe','--user-data-dir='+self.tmp.name,'about:blank'],pass_fds=(rd,wr,out,inp,3,4),preexec_fn=lambda:(os.dup2(rd,3),os.dup2(inp,4)),env=dict(os.environ,HOME=self.tmp.name,TMPDIR=self.tmp.name),stderr=open(self.tmp.name+'/errors','w'))
        os.close(rd)
        os.close(inp)
        self.writer,self.reader=wr,out
        self.buf=b''
        self.counter=0
        self.errors=[]
        target=self.call('Target.createTarget',url='about:blank')['targetId']
        self.session=self.call('Target.attachToTarget',targetId=target,flatten=True)['sessionId']
        self.call('Runtime.enable')
        self.resize(self.width,self.height)
        self.call('Page.navigate',url=self.base+'/'+self.path.lstrip('/'))
        time.sleep(.45)
        return self
    def resize(self,w,h):
        self.call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=False)
    def call(self,method,**params):
        self.counter+=1
        req=dict(method=method,id=self.counter,params=params)
        if hasattr(self,'session'): req['sessionId']=self.session
        os.write(self.writer,json.dumps(req).encode()+b'\0')
        while True:
            while b'\0' not in self.buf:
                data=os.read(self.reader,65536)
                if not data: raise RuntimeError(pathlib.Path(self.tmp.name+'/errors').read_text())
                self.buf+=data
            msg,self.buf=self.buf.split(b'\0',1)
            msg=json.loads(msg)
            if msg.get('method')=='Runtime.exceptionThrown': self.errors.append(msg['params']['exceptionDetails'])
            if msg.get('id')==self.counter:
                if 'error' in msg: raise RuntimeError(msg['error'])
                return msg['result']
    def js(self,expression):
        r=self.call('Runtime.evaluate',expression=expression,returnByValue=True,awaitPromise=True,userGesture=True)
        if 'exceptionDetails' in r: raise RuntimeError(r['exceptionDetails'])
        return r['result'].get('value')
    def shot(self,name='screen'):
        data=self.call('Page.captureScreenshot',format='png')['data']
        (ROOT/'.work'/(name+'.png')).write_bytes(base64.b64decode(data))
    def __exit__(self,*args):
        with contextlib.suppress(Exception): self.call('Browser.close')
        self.process.wait(10)
        os.close(self.reader)
        os.close(self.writer)
        self.server.shutdown()
        self.server.server_close()
        self.tmp.cleanup()
        if self.errors: raise RuntimeError(self.errors[:2])
if __name__=='__main__':
    path,name,width,height,expr=(sys.argv[1:]+['']*5)[:5]
    with Browser(path,int(width or 1440),int(height or 900)) as browser:
        if expr: print(browser.js(expr))
        time.sleep(.2)
        print(browser.js('document.body.innerText').strip()[:900])
        browser.shot(name or 'screen')
