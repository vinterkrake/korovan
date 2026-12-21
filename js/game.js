import {cards} from './deck.js'
import {namePools,comments,answers} from './companions.js'

export const stats={cargo:'Груз',guard:'Защита',food:'Еда',gold:'Золото'}
const stops=[0,10,20,30,40,50,60,70,80,90,100,110,115,120]
// Для всех городов окончания одинаковы — из Липограда, в Липограде.
const cityNames=[
  'Липоград','Медногорск','Янтарск','Дубоград','Белояр','Тиходон',
  'Златобор','Лукоморск','Рябинск','Ладоград','Кедровск','Соколинск'
]
function shuffle(a,rand){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export function create(seed=Date.now(),names,cities){
  let n=seed>>>0
  const rand=()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
  const bag=shuffle(['merchant','bridge','apple','cook','fair','hunt','toll','dog'],rand)
  const story=rand()<.5?'boy':'shrine'
  const deck=['start',bag.pop(),'raid',story,'fork','route','raid',bag.pop(),'return','raid',bag.pop(),bag.pop(),'raid']
  const order=lines=>shuffle(lines.map((_,i)=>i),rand)
  const dialogue={answers:answers.map(order)}
  for(const topic in comments) dialogue[topic]=order(comments[topic])
  const rolledNames=namePools.map(pool=>pool[Math.floor(rand()*pool.length)])
  names??=rolledNames
  cities??=shuffle([...cityNames],rand).slice(0,2)
  return {seed,deck,names,cities,dialogue,step:0,km:0,phase:'event',left:0,
    cargo:6,guard:3,food:6,gold:8,flags:{},log:[
      {km:0,icon:'cargo',text:`Везём 6 сундуков из ${cities[0]}а в ${cities[1]}.`},
      {km:0,icon:'flag',text:`${names[0]}, ${names[1]} и ${names[2]} вступили в отряд.`}
    ],talk:cards.start({names,cities}).talk}
}
function nextLine(lines,order){
  const index=order.shift()
  order.push(index)
  return lines[index]
}
function comment(g,topic){
  return nextLine(comments[topic],g.dialogue[topic])
}
export function talkTo(g,who){
  const line=nextLine(answers[who],g.dialogue.answers[who])
  g.talk=[who,typeof line==='function'?line(g.names,g.cities[1]):line]
}
export function current(g){
  const id=g.deck[g.step]
  if(!id) return null
  const card=cards[id==='route'?(g.route==='high'?'wolves':'market'):id](g)
  if(!card.options.some(o=>allowed(g,o))) card.options.splice(2,1,{icon:'road',label:'Уехать',text:'Уехали с пустыми руками.',effect:{}})
  return card
}
export function allowed(g,o){
  return [o.effect,o.shot?.miss].every(e=>Object.keys(stats).every(k=>g[k]+(e?.[k]||0)>=0))
}
export function delta(g,e){
  const out={}
  for(const k in stats){
    let d=e[k]||0
    if(k==='guard') d-=e.damage||0
    if(k==='cargo') d-=Math.max(0,(e.damage||0)-g.guard)
    if(d && g[k]+d>=0) out[k]=d
    else if(d<0 && g[k]) out[k]=-g[k]
  }
  return out
}
function apply(g,e,icon,text,title){
  const changes=delta(g,e)
  for(const k in changes) g[k]+=changes[k]
  const entry={km:Math.floor(g.km),icon,text,title,changes}
  g.log.unshift(entry)
  return entry
}
export function target(g){
  const center=25+((g.seed%51)+g.step*19)%51
  const radius=14-g.step/2
  const rate=.82+g.step*.033
  return {center,radius,rate}
}
export function aim(g){
  return Math.abs((g.elapsed*target(g).rate)%2-1)*100
}
export function choose(g,index){
  if(g.phase!=='event') return
  const card=current(g)
  const o=index===-1?card.late:card.options[index]
  if(!o || (index!==-1&&!allowed(g,o))) return
  if(o.shot){
    g.phase='aim'
    g.index=index
    g.elapsed=0
    g.left=g.duration=6
    g.talk=[0,'Жми, когда метка в зелёной зоне!']
    return
  }
  if(o.route) g.route=o.route
  if(o.flag) g.flags[o.flag]=true
  resolve(g,o,card)
}
export function fire(g){
  if(g.phase!=='aim') return
  const card=current(g)
  const o=card.options[g.index]
  const {center,radius}=target(g)
  const hit=g.left>0 && Math.abs(aim(g)-center)<=radius
  resolve(g,{...o,effect:hit?o.shot.hit:o.shot.miss,text:hit?o.shot.yes:o.shot.no},card)
}
function resolve(g,o,card){
  g.result=apply(g,o.effect,o.icon,o.text,card.title+' · '+o.label)
  g.phase='travel'
  g.left=0
  const d=g.result.changes
  const reply={
    page:[1,'Сиди тихо, ваше бочество.'],
    wanted:[0,'Не стоило им доверять…'],
    echo:[2,'Кажется, там кто-то чихнул.'],
    dog:[1,'Сундук, ко мне! Нет, не тот!']
  }
  const topic=d.cargo?'cargo':d.guard<0?'damage':d.food>0?'food':
    d.guard>0?'guard':d.gold>0?'gold':card.danger?'clear':'road'
  g.talk=reply[o.flag]??comment(g,topic)
  if(!g.cargo){
    g.phase='lost'
    g.talk=[1,'Хоть Булочку не увели…']
  }
}
export function tick(g,dt,speed=1){
  if(g.phase==='travel'){
    const end=stops[g.step+1]
    const before=g.km
    g.km=Math.min(end,g.km+dt*speed)
    if(g.km<end){
      const crossed=km=>before<km&&g.km>=km
      if(crossed(2)&&roadside(g)) g.talk=[0,'В траве блестит! Жми на монету!']
      if(crossed(stops[g.step]+6)&&!roadside(g)) g.talk=comment(g,'road')
      return
    }
    g.step++
    if(end===120){
      g.phase='won'
      g.talk=[2,'Слышите? Это в нашу честь!']
      apply(g,{},'flag',`Корован добрался до ${g.cities[1]}а!`)
      return
    }
    if(end%20===0){
      const hungry=g.food<2
      apply(g,{food:-2,guard:hungry?-2:0},hungry?'guard':'food',hungry?'Еды не хватило. Охрана ослабла.':'Привал. Отряд пообедал.')
    }
    g.phase='event'
    const c=current(g)
    g.left=g.duration=c.danger?14:18
    g.talk=c.talk
  } else if(g.phase==='aim'||(g.phase==='event'&&g.step)){
    if(g.phase==='aim') g.elapsed+=dt
    g.left=Math.max(0,g.left-dt)
    if(!g.left) g.phase==='aim'?fire(g):choose(g,-1)
  }
}
export function secret(g,id){
  if(g.flags[id]||g.phase!=='travel') return false
  g.flags[id]=true
  if(id==='horse'){
    apply(g,{food:2},'food','Тайник Булочки! Под седлом нашлись пирожки.')
    g.talk=[1,'А я думал, куда делся завтрак…']
  }else{
    apply(g,{gold:3},'gold','Секретный фонд любителей буквы «о».')
    g.talk=[0,'Ко-ро-ван. Так и запиши.']
  }
  return true
}

// Objects in the grass travel with the foreground. Each can be taken once.
const loot=['gold','food','guard','gold']
export function roadside(g){
  if(g.phase!=='travel'||g.step%3||g.step>=12||g.flags['find'+g.step]) return
  const distance=g.km-stops[g.step]
  if(distance<2||distance>=9) return
  return {kind:loot[g.step/3],x:80-(distance-2)*25/5.6}
}
export function collect(g){
  const item=roadside(g)
  if(!item) return false
  const amount=item.kind==='guard'?1:2
  g.flags['find'+g.step]=true
  const texts={guard:'В траве нашёлся целый щит!',food:'Корзинка с пирожками. Ещё тёплые!',gold:'Нашли пару монет в придорожной пыли.'}
  apply(g,{[item.kind]:amount},item.kind,texts[item.kind])
  if(Object.keys(g.flags).filter(k=>k.startsWith('find')).length===4){
    apply(g,{gold:4},'gold','Тайная награда гильдии за все четыре находки!')
    g.talk=[2,'Вам бы в королевские следопыты!']
  }else g.talk=comment(g,'find')
  return true
}
