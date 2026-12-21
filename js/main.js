import {drawLand} from '../art/land.js'
import {drawParty} from '../art/party.js'
import {flash,drawEffects} from '../art/effects.js'
import {icon} from '../art/icons.js'
import {stats,create,current,choose,allowed,tick,fire,aim,delta,secret,target,roadside,collect,talkTo} from './game.js'
import {unlock,music,cue} from './audio.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const ctx=$('world').getContext('2d',{alpha:false})
ctx.imageSmoothingEnabled=false
const key='korovan-1'
let g=create(),best=0,speed=1,sound=true,clock=0,saveTime=0,danger=false
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved?.game?.deck && Array.isArray(saved.game.log)){
    g=saved.game
    g.cities??=['Липоград','Медногорск']
    if(!g.names){
      // В старом журнале уже записаны имена первого состава.
      g.names=['Ива','Фома','Бран']
      g.dialogue=create(g.seed).dialogue
      delete g.smallTalk
    }
    best=Number(saved.best)||0
    speed=saved.speed
    sound=saved.sound
  }
}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify({game:g,speed,sound,best}))}catch{}
}

$('logo').insertAdjacentHTML('afterbegin',icon('wagon'))
function showRoute(){
  const [from,to]=g.cities
  document.title='Корован — дорога в '+to
  $('from').innerHTML=icon('castle')+esc(from)
  $('to').innerHTML=esc(to)+icon('castle')
}
$('expand').innerHTML='<h2>'+icon('book')+'Журнал пути</h2>'+icon('expand')
$('pause').innerHTML=icon('pause')
$('close').innerHTML=icon('close')
function controls(){
  $('audio').innerHTML=icon(sound?'audio':'mute')
  $('audio').setAttribute('aria-pressed',sound)
  $('speed').textContent=speed+'×'
}
const units={food:'еды',gold:'золота',guard:'защиты',cargo:'груза'}
const effect=e=>Object.entries(e).map(([k,v])=>(v>0?'+':'−')+Math.abs(v)+' '+units[k]).join(', ')
const formatChanges=changes=>'<div class="effect">'+Object.entries(changes||{}).map(([k,v])=>'<span class="'+(v<0?'loss':'')+'">'+effect({[k]:v})+'</span>').join('')+'</div>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function history(all=false){
  return g.log.slice(0,all?undefined:6).map(e=>'<div class="row">'+icon(e.icon)+'<span class="km">'+e.km+' в.</span><div>'+(all&&e.title?'<b>'+esc(e.title)+'</b>':'')+esc(e.text)+formatChanges(e.changes)+'</div></div>').join('')
}
function updateStock(){
  $('stats').innerHTML=Object.entries(stats).map(([k,name])=>'<span class="stat">'+icon(k)+'<span><small>'+name+'</small><span class="value '+(g[k]<2?'loss':'')+'">'+g[k]+(k==='cargo'?'<small>/6</small>':'')+'</span></span></span>').join('')
  $('latest').innerHTML=history()
  $('latest').scrollTop=0
  say(...g.talk)
}
function say(who,text){
  const bubble=$('bubble')
  bubble.innerHTML='<b>'+esc(g.names[who])+' ·<\/b> '+esc(text)
  const mobile=innerWidth<=560
  const scale=$('world').offsetWidth/$('scene').offsetWidth
  const x=50+([26,50.4,72.5][who]-50)*scale
  bubble.style.left=(mobile?[34,50,66]:[27,51,72.5])[who]+'%'
  bubble.style.bottom=(mobile?55:[55,57,55][who])+'%'
  const offset=(x-parseFloat(bubble.style.left))*$('scene').offsetWidth/100
  bubble.style.setProperty('--tail',Math.min(bubble.offsetWidth/2-18,Math.max(18-bubble.offsetWidth/2,offset))+'px')
}
function button(o,i){
  const ok=allowed(g,o)
  const d=delta(g,o.effect)
  let hint=o.hint||effect(d)||'Без потерь'
  if(o.shot) hint=effect(o.shot.hit)+' или '+(effect(delta(g,o.shot.miss))||'промах')
  if(!ok) hint='Не хватает '+units[Object.keys(stats).find(k=>g[k]+(o.shot?.miss[k]||o.effect[k]||0)<0)]
  return '<button class="choice" data-choice="'+i+'" '+(ok?'':'disabled')+'>'+icon(o.icon)+'<span>'+o.label+'<small class="'+(hint.includes('−')?'cost':'')+'">'+hint+'</small></span></button>'
}
function intro(img,title,text,extra=''){
  return '<div class="intro"><div class="illustration">'+icon(img)+'</div><div><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p>'+extra+'</div></div>'
}
const countdown='<div class="timer" id="timer"><div class="bar"><div id="timeBar"></div></div><span id="remaining"></span></div>'
function render(chime=false){
  const area=$('event')
  const card=current(g)
  if(chime){
    if(g.phase==='won') flash('won',clock)
    else if(danger && (g.phase==='travel'||g.phase==='lost')){
      const d=g.result.changes
      flash(d.cargo?'damage':d.gold>0?'hit':'block',clock)
    }
  }
  danger=!!card?.danger && ['event','aim'].includes(g.phase)
  $('scene').classList.toggle('ambush',danger)
  updateStock()
  if(chime&&g.phase==='travel'){
    for(const [i,k] of Object.keys(stats).entries()){
      const v=g.result.changes[k]
      if(!v) continue
      const tag=document.createElement('span')
      tag.className='pop'+(v<0?' loss':'')
      tag.textContent=(v>0?'+':'')+v
      $('stats').children[i].appendChild(tag)
      tag.onanimationend=()=>tag.remove()
    }
  }
  area.className='panel '+g.phase+(danger?' danger':'')
  if(g.phase==='event'){
    area.innerHTML=intro(card.icon,card.title,card.description)+(g.step?countdown:'')+'<div class="actions">'+card.options.map(button).join('')+'</div>'
  } else if(g.phase==='travel'){
    area.innerHTML=intro(g.result.icon,card.title,g.result.text,formatChanges(g.result.changes))+
      '<div class="travel">Корован в пути<div class="bar"><div id="miles"></div></div><span id="ahead"></span></div>'
  } else if(g.phase==='aim'){
    const shot=card.options[g.index].shot
    area.innerHTML=intro('bow','Лови момент!','Попади в зелёную зону. Награда — '+effect(shot.hit)+'. Промах — '+(effect(delta(g,shot.miss))||'без потерь')+'.')+countdown+'<div class="actions" style="align-items:center"><div class="meter"><div id="pointer"></div></div><button class="action" id="fire">Выстрелить!</button></div>'
  } else {
    const won=g.phase==='won'
    const score=g.cargo*100+g.guard*10+g.gold*2+g.food
    if(won) best=Math.max(score,best)
    area.innerHTML=intro(won?'castle':'swords',won?`Добро пожаловать в ${g.cities[1]}!`:'Корован ограблен!',won?'Груз доставлен ('+g.cargo+' из 6). Счёт — '+score+'. Рекорд — '+best+'.':'Разбойники унесли последний сундук. Пройдено '+g.km+' в. из 120.')+'<div class="actions"><button class="action" id="new">Новый поход</button><button class="action" id="retry">Тот же путь</button><button class="action" id="history">Итоги пути</button></div>'
  }
  if(g.phase==='aim'){
    const {center,radius}=target(g)
    const meter=document.querySelector('.meter')
    meter.style.setProperty('--start',(center-radius)+'%')
    meter.style.setProperty('--width',radius*2+'%')
  }
  if(chime) cue(danger&&g.phase==='event'?'raid':g.phase)
  updateMeters()
  save()
}
function updateMeters(){
  const item=roadside(g)
  const loot=$('loot')
  if(item){
    if(loot.hidden) loot.innerHTML=icon(item.kind)
    loot.style.left=item.x+'%'
  }
  loot.hidden=!item
  const km=Math.floor(g.km)
  const dist=km+' / 120 вёрст'
  if($('distance').textContent!==dist) $('distance').textContent=dist
  $('progress').style.width=g.km/1.2+'%'
  if($('timer')){
    $('timer').classList.toggle('urgent',g.left<=5)
    $('timeBar').style.width=100*g.left/g.duration+'%'
    const seconds=Math.ceil(g.left)+' с'
    if($('remaining').textContent!==seconds) $('remaining').textContent=seconds
  }
  if($('pointer')) $('pointer').style.left=aim(g)+'%'
  if($('miles')){
    $('miles').style.width=g.km/1.2+'%'
    $('ahead').textContent='Осталось '+(120-km)+' в.'
  }
}
function act(index){
  const before=g.phase
  if(before==='event') choose(g,index)
  else if(before==='aim') fire(g)
  if(before!==g.phase) render(true)
}
function modal(id){
  const help='<p>Доставьте хотя бы один сундук в '+esc(g.cities[1])+'. Когда грабители заберут последний, поход окончен.</p><p>'+icon('guard')+' Защита принимает удар первой. Остаток урона приходится на груз.</p><p>'+icon('food')+' Раз в 20 вёрст отряд съедает 2 ед. еды. Голод отнимает 2 ед. защиты.</p><p>'+icon('gold')+' Золото пригодится для покупок и откупа.</p><p>В пути нажимайте на блестящие находки в траве. Решайте до конца отсчёта. В бою можно выстрелить, когда метка окажется в зелёной зоне. Ускорение действует только в пути.</p><p>Клавиши 1–3 выбирают действие, пробел ставит игру на паузу или выпускает стрелу. Журнал тоже останавливает время.</p>'
  const pages={
    history:()=>'<h2>Журнал пути</h2>'+history(true),
    pause:()=>'<h2>Пауза</h2><button class="action" id="resume">Продолжить</button><button class="action" id="reset">Начать заново</button>'+help,
    stats:()=>'<h2>Правила пути</h2>'+help,
    reset:()=>'<h2>Новый поход?</h2><p>Текущий путь и его журнал будут потеряны.</p><button class="action" id="new">Начать заново</button><button class="action" id="resume">Отмена</button>'
  }
  $('modal').innerHTML=pages[id]()
  $('modal').scrollTop=0
  if(!dialog.open) dialog.showModal()
}
let horses=0,logos=0
function restart(seed,names,cities){
  g=create(seed,names,cities)
  showRoute()
  horses=logos=clock=0
  flash(null,0)
  dialog.close()
  render(true)
}
function egg(id){
  if(secret(g,id)){updateStock();cue('secret');save()}
}
document.addEventListener('click',e=>{
  unlock(sound)
  const b=e.target.closest('button')
  if(b?.dataset.choice!=null) return act(+b.dataset.choice)
  switch(b?.id){
    case 'loot':
      if(collect(g)){updateStock();cue('secret');save();updateMeters()}
      return
    case 'fire':return act()
    case 'pause':case 'stats':case 'reset':return modal(b.id)
    case 'history':case 'expand':return modal('history')
    case 'close':case 'resume':return dialog.close()
    case 'new':return restart()
    case 'retry':return restart(g.seed,g.names,g.cities)
    case 'speed':speed=speed===1?2:1;break
    case 'audio':sound=!sound;unlock(sound);break
    default:
      if(e.target===dialog) dialog.close()
      if(e.target.closest('#logo')&&++logos>=3) egg('logo')
      if(e.target===$('world')){
        const rect=e.target.getBoundingClientRect()
        const x=560*(e.clientX-rect.left)/rect.width,y=200*(e.clientY-rect.top)/rect.height
        if(x>313&&x<378&&y>92&&y<162&&++horses>=3) egg('horse')
        if(y>85&&y<168){
          const who=[[121,165],[257,300],[385,430]].findIndex(([left,right])=>x>left&&x<right)
          if(who>=0){
            talkTo(g,who)
            say(...g.talk)
            save()
          }
        }
      }
      return
  }
  controls()
  save()
  cue()
})
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey) return
  unlock(sound)
  if(e.code==='Space'){
    e.preventDefault()
    if(dialog.open) dialog.close()
    else if(g.phase==='aim') act()
    else modal('pause')
  }else if(!dialog.open){
    if(e.key==='Escape'){e.preventDefault();modal('pause')}
    if(/^[123]$/.test(e.key)&&g.phase==='event') act(Number(e.key)-1)
  }
})
window.addEventListener('resize',()=>say(...g.talk))
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();last=performance.now()})
window.addEventListener('pagehide',save)
let last=performance.now(),drawn=-1
function frame(now){
  const dt=Math.max(0,Math.min(.2,(now-last)/1000))
  last=now
  if(!dialog.open&&!document.hidden){
    const before=g.phase
    const talk=g.talk
    const seconds=Math.ceil(g.left)
    tick(g,dt,speed)
    if(seconds>1&&seconds<=4&&Math.ceil(g.left)<seconds&&before===g.phase) cue('tick')
    if(before!==g.phase) render(true)
    else if(talk!==g.talk) say(...g.talk)
    const moving=g.phase==='travel'
    clock+=dt*(moving?speed:1)
    music(moving,danger,speed)
    if(now-drawn>=32){
      const s={time:clock,moving,scroll:g.km*25,progress:g.km/120,danger}
      drawLand(ctx,s)
      drawParty(ctx,s)
      drawEffects(ctx,s)
      drawn=now
      updateMeters()
    }else if(g.phase==='aim') updateMeters()
    if((saveTime+=dt)>2){save();saveTime=0}
  }
  requestAnimationFrame(frame)
}
controls()
showRoute()
render()
requestAnimationFrame(frame)
