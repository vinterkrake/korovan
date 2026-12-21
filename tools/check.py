"""Exercise the shipped game in Chromium using virtual animation frames."""
from browser import Browser
import time
with Browser() as b:
    def click(selector):
        b.js(f"document.querySelector('{selector}').click()")
    def snapshot():
        return b.js("JSON.parse(localStorage['korovan-1']).game")
    def check_route(cities):
        assert b.js("['from','to'].map(id=>document.getElementById(id).textContent)")==cities
        assert cities[1] in b.js("document.title")
    def talk(x):
        return b.js(f"""(()=>{{
          const world=document.getElementById('world')
          const rect=world.getBoundingClientRect()
          world.dispatchEvent(new MouseEvent('click',{{bubbles:true,
            clientX:rect.left+rect.width*{x}/560,clientY:rect.top+rect.height*.6}}))
          return document.getElementById('bubble').innerText
        }})()""")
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
    check('horizontal',812,375)
    b.resize(1366,768)
    names=snapshot()['names']
    cities=snapshot()['cities']
    check_route(cities)
    for name,x in zip(names,[144,280,405]):
        line=talk(x)
        assert line.startswith(name+' · ') and talk(x)!=line
    last_line=b.js("document.getElementById('bubble').innerText")
    reload()
    assert snapshot()['names']==names and b.js("document.getElementById('bubble').innerText")==last_line
    check_route(cities)
    click('[data-choice="0"]')
    click('#speed')
    step(1)
    check('travel')
    click('#pause')
    assert cities[1] in b.js("document.getElementById('modal').innerText")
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
    assert cities[1] in b.js("document.querySelector('#event h2').innerText")
    check('victory',1280,800)
    click('#history')
    assert b.js("document.querySelectorAll('dialog .row').length")>=19
    click('#close')
    won=snapshot()
    click('#retry')
    check_route(cities)
    assert snapshot()['deck']==won['deck'] and snapshot()['km']==0 and snapshot()['names']==names
    click('#pause')
    click('#reset')
    click('#new')
    assert snapshot()['seed']!=won['seed']
    check_route(snapshot()['cities'])
    click('.choice')
    for i in range(11):
        step(25)
        if snapshot()['phase']=='lost': break
    assert snapshot()['phase']=='lost'
    check('defeat',390,844)
    # Имитируем старое сохранение после автосохранения уходящей страницы.
    legacy=b.call('Page.addScriptToEvaluateOnNewDocument',source="""
        const old=JSON.parse(localStorage['korovan-1'])
        delete old.game.cities
        localStorage['korovan-1']=JSON.stringify(old)
    """)
    reload()
    b.call('Page.removeScriptToEvaluateOnNewDocument',identifier=legacy['identifier'])
    check_route(['Липоград','Медногорск'])
    click('#retry')
    check_route(['Липоград','Медногорск'])
    for test in ('art','game'):
        b.call('Page.navigate',url=b.base+'/tests/'+test+'.html')
        time.sleep(.8)
        print(b.js("document.body.innerText"))
        assert b.js("document.body.dataset.status")=='pass'
    from browser import ROOT
    if (ROOT/'korovan.html').is_file():
        b.call('Page.navigate',url=(ROOT/'korovan.html').as_uri())
        time.sleep(.5)
        step(.1)
        assert b.js("document.querySelectorAll('.choice').length===3")
        assert b.js("document.fonts.check('24px Korovan')")
        click('.choice')
        step(3)
        click('#loot')
        assert 'Нашли пару монет' in b.js('document.body.innerText')
        step(7.1)
        assert b.js("document.getElementById('timer')!==null")
        print('Offline page passed')
