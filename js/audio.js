// A small two-voice road tune, hoofbeats and cues, synthesized locally.
let ctx, enabled=true, next=0,beat=0
const melody=[64,67,71,76,74,71,67,71,69,72,76,79,76,72,69,66,67,71,74,79,78,74,71,67,66,69,71,75,78,75,71,66]
export function unlock(on){
  enabled=on
  if(!window.AudioContext) return
  if(enabled){
    ctx??=new AudioContext()
    ctx.resume().catch(()=>{})
  } else ctx?.suspend()
}
function note(n,d=.18,vol=.05,delay=0,type='triangle'){
  if(!enabled||!ctx) return
  const t=ctx.currentTime+delay, o=ctx.createOscillator(), a=ctx.createGain()
  o.type=type
  o.frequency.value=440*2**((n-69)/12)
  a.gain.setValueAtTime(0,t)
  a.gain.linearRampToValueAtTime(vol,t+.008)
  a.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(a).connect(ctx.destination)
  o.start(t)
  o.stop(t+d)
}
export function music(moving,danger,speed){
  if(!ctx||!enabled||ctx.currentTime<next||(!moving&&!danger)) return
  if(danger){
    note(40+beat%2,.3,.055)
    if(beat%4===0) note(52,.22,.025,.06,'sawtooth')
  }else{
    note(melody[beat%32],.58,.048)
    if(beat%4===0) note([40,45,43,47][(beat>>3)%4],1.1,.07)
    note(beat%2?37:39,.078,.11,.02)
    if(speed>1||beat%3===0) note(45,.06,.06,.14)
  }
  beat++
  next=ctx.currentTime+(danger?.24:.31)
}
export function cue(id){
  const notes={tick:[84],won:[60,64,67,72,76,79],lost:[52,51,47,40],raid:[42,43,42],travel:[67,72],event:[76,71],aim:[59,66],secret:[76,83,88]}
  ;(notes[id]||[77]).forEach((n,i)=>note(n,.4,.09,i*.11))
}
