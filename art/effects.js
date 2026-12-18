import {P} from './palette.js'

// Short-lived effects use scene time, so the pause menu freezes them too.
let start=-20,kind
export function flash(id,time){
  kind=id
  start=time
}
export function drawEffects(ctx,s){
  const t=s.time-start
  if(t<0||t>5) return
  const rect=(x,y,w,h,c)=>{
    ctx.fillStyle=P[c]
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  if(kind==='won'){
    for(let i=0;i<170;i++){
      const age=t-(i%19)*.12
      const x=i*79%560+Math.sin(i+age*4)*12
      const y=age*(68+i%43)
      if(age>0) rect(x,y,2+i%2,Math.sin(i*5+age*6)>.3?1:3,[14,23,19,44,38][i%5])
    }
  }else if(kind==='hit'||kind==='block'||kind==='damage'){
    for(const dir of [-1,1]){
      const x=dir<0?93:466
      const y=125
      if(kind==='hit'&&dir<0&&t<.18){
        const ax=135-t*260
        rect(ax,y,15,1,15)
        rect(ax,y-1,3,3,30)
        rect(ax+12,y-1,5,3,18)
        continue
      }
      for(let i=0;i<18;i++){
        const a=i*3.49
        const d=(i%7+2)*11*t
        const r=Math.ceil(4-t*6+i%2)
        if(r<1) continue
        const px=x+d*Math.cos(a), py=y+d*Math.sin(a)+t*t*27
        rect(px,py,r+1,r+1,8)
        rect(px,py,r,r,kind==='damage'?[19,20,21][i%3]:[13,14,23][i%3])
      }
    }
  }
}
