"""Exercise the shipped game in Chromium using virtual animation frames."""
from browser import Browser
import time
with Browser() as b:
    def click(selector):
        b.js(f"document.querySelector('{selector}').click()")
    def snapshot():
        return b.js("JSON.parse(localStorage['korovan-1']).game")
    def step(seconds):
        b.js(f'advance({seconds})')
    def hit():
        seconds=b.js("""(async()=>{
          const {target}=await import('./js/game.js')
          const {center,rate}=target(JSON.parse(localStorage['korovan-1']).game)
          return (1-center/100)/rate
        })()""")
        step(seconds)
    def reload():
        b.call('Page.reload')
        time.sleep(.35)
        step(.05)
    def check(name,w=1366,h=768):
        b.resize(w,h)
        time.sleep(.12)
        print(name,b.js("[document.body.scrollHeight,document.querySelector('#event').getBoundingClientRect().bottom,document.querySelector('#event').innerText]"))
        b.shot(name)
    b.call('Page.enable')
    b.call('Page.addScriptToEvaluateOnNewDocument',source="""
    const queue=[]
    requestAnimationFrame=f=>queue.push(f)
    let now=0
    window.advance=seconds=>{
        if(!now) now=performance.now()
        while(seconds>.0001){
            const slice=Math.min(.2,seconds)
            now+=slice*1000
            queue.splice(0).forEach(f=>f(now))
            seconds-=slice
        }
    }
    """)
    reload()
    check('wide',1440,900)
    check('laptop')
    check('phone',375,730)
    b.resize(1366,768)
    click('[data-choice="0"]')
    click('#speed')
    step(1)
    check('travel')
    click('#pause')
    step(10)
    click('#resume')
    step(4.1)
    assert snapshot()['phase']=='event'
    click('#expand')
    step(30)
    click('#close')
    click('.choice:enabled')
    if snapshot()['phase']=='aim': hit();click('#fire')
    step(5.3)
    assert snapshot()['km']==20
    check('ambush')
    check('mobile-ambush',375,730)
    click('[data-choice="1"]')
    hit()
    check('target',1280,720)
    click('#fire')
    step(1.5)
    b.js("window.dispatchEvent(new Event('pagehide'))")
    reload()
    assert 'undefined' not in b.js("document.body.innerText")
    assert snapshot()['cargo']==6
    for i in range(15):
        step(5.4)
        s=snapshot()
        if s['phase']=='won': break
        assert s['phase']=='event',s['phase']
        if s['deck'][s['step']]=='raid': click('[data-choice="1"]')
        else: click('.choice:enabled')
        if snapshot()['phase']=='aim': hit();click('#fire')
    assert snapshot()['phase']=='won'
    check('victory',1280,800)
    click('#history')
    assert b.js("document.querySelectorAll('dialog .row').length")>=19
    click('#close')
    click('#new')
    click('.choice')
    for i in range(11):
        step(25)
        if snapshot()['phase']=='lost': break
    assert snapshot()['phase']=='lost'
    check('defeat',390,844)
    for test in ('art','game'):
        b.call('Page.navigate',url=b.base+'/tests/'+test+'.html')
        time.sleep(.8)
        print(b.js("document.body.innerText"))
        assert b.js("document.body.dataset.status")=='pass'
