// Слои пейзажа рисуются один раз в палитре, без сглаживания.
import { P } from './palette.js';

const W = 560, H = 200;
const rgb = P.map(c => parseInt(c.slice(1),16));
const {round, sin, cos, floor, abs, sqrt} = Math;
let seed, width, pixels;
function rand(n) {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  return floor((seed/4294967296) * n);
}
function rect(x,y,w,h,c) {
  x=round(x); y=round(y);
  const l=Math.max(0,x), r=Math.min(width,x+round(w));
  if (r<=l) return;
  for (let j=Math.max(y,0); j<Math.min(H,y+round(h)); j++) {
    pixels.fill(c+1,j*width+l,j*width+r);
  }
}
function oval(x,y,w,h,c) {
  for(let j=-h;j<=h;j++) {
    let r=floor(w*sqrt(1-j*j/((h+.25)**2)));
    rect(x-r,y+j,r*2+1,1,c);
  }
}
function poly(c,...p) {
  let low=H, high=0;
  for(let i=1;i<p.length;i+=2) {
    low=Math.min(low,p[i]); high=Math.max(high,p[i]);
  }
  for (let y=Math.max(0,round(low));y<Math.min(H,round(high));y++) {
    const cuts=[];
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
      let a=p[i+1], b=p[j+1];
      if ((a>y)!=(b>y)) cuts.push(round(p[i]+(p[j]-p[i])*(y-a)/(b-a)));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2) rect(cuts[i],y,cuts[i+1]-cuts[i]+1,1,c);
  }
}

function horizon() {
  // Плоские мазки света смягчают полосы неба.
  for(const [y,c] of [[0,43],[8,44],[22,45],[34,46],[41,15],[50,55],[65,54],[79,53],[91,52]]) {
    rect(0,y,width,H,c);
    for(let i=0;i<36;i++) rect(rand(width),y-1-rand(4),3+rand(42),1,c);
  }
  oval(368,49,30,27,15);
  oval(368,49,22,22,23);
  oval(368,49,18,18,31);
  for(let i=0;i<13;i++) rect(324+rand(58),54+rand(15),rand(30)+9,1,i%2?23:15);
}
function cloud(x,y,k) {
  const lobes=[];
  let a=-k;
  while(a<k) {
    const r=3+floor((.07+rand(17)*.01)*k);
    const rise=round((1-abs(a)/k)*(.23+.01*rand(18))*k);
    lobes.push([x+a,y-rise,r,r]);
    a+=r;
  }
  for(const [d,c] of [[0,23],[3,15],[7,55],[12,54]]) {
    for(const [cx,cy,w,h] of lobes) {
      if(cy+d-h>y) continue;
      oval(cx+d*.6,cy+d,w,h,c);
    }
  }
  for(let i=0;i<12;i++) {
    const w=rand(k)+9;
    rect(x+rand(k*3)-k*1.5,y+rand(6)-3,w,1+rand(3),[23,15,55][rand(3)]);
  }
}
function clouds() {
  for(const q of [[-9,44,87],[89,58,62],[188,38,50],[244,49,37],[313,56,19],[448,37,37],[544,48,103],[679,53,51]]) cloud(...q);
}

function peak(x,y,r,base,shade,light,snow) {
  const L=x-r, R=x+r;
  const left=x-r*.64, right=x+r*.62, mid=y+r*.36;
  const B=134;
  poly(base,L,B,L,mid+12,left,mid-1,x-r*.5,mid+1,x-r*.21,y+10,x-r*.15,y+9,x,y,
        x+r*.09,y+3,x+r*.35,y+r*.22,x+r*.47,y+r*.24,right,mid,R,mid+18,R,B);
  poly(shade,x,y,x-6,y+14,x-5,y+13,x-r*.15,mid-3,x-22,mid+13,x-r*.14,mid,
        x-r*.34,mid+16,left,B,L,B,x-r*.37,mid,x-r*.54,mid+3,x-r*.21,y+10,x-r*.15,y+9);
  poly(light,x,y,x+r*.09,y+3,x+r*.35,y+r*.22,x+r*.47,y+r*.24,right,mid,
       x+r*.42,mid-5,x+r*.56,mid+6,x+r*.27,mid-3,x+r*.18,mid-11,x+r*.15,mid-7,
       x+5,y+9,x-4,y+19,x+1,y+5);
  poly(light,x,y+14,x-2,y+23,x-12,mid+5);
  poly(light,x-r*.15,y+9,x-r*.25,y+r*.29,x-r*.32,y+17,x-r*.45,mid+1,x-r*.35,y+15);
  if(snow) {
    poly(23,x,y,x+r*.09,y+3,x+r*.23,y+13,x+9,y+9,x+10,y+12,x+2,y+4,x,y+10,x-1,y+5,x-8,y+11);
    poly(7,x-6,y+4,x,y,x-r*.1,y+12,x-8,y+9,x-r*.2,y+15);
  }
  for (let i=0;i<7;i++) {
    let a=x+round(i*4), d=y+round(i*3)+8;
    poly(light,a,d,a+2,d+6,a+5,d+9,a+9,d+16,a+3,d+11,a+1,d+6);
    const b=x-round(i*4)-4;
    poly(shade,b,d,b-1,d+8,b-9,d+14,b-5,d+6);
  }
  for(let i=0;i<36;i++) {
    const dy=rand(33)+6, a=rand(dy);
    rect(x+a,y+dy,1+rand(4),1,rand(3)?base:light);
  }
}
function mountains() {
  for(let x=5;x<width+70;x+=46+rand(33)) peak(x,57+rand(16),70,52,51,53,false);
  for (let [x,y,r] of [[38,47,69],[278,39,83],[216,27,89],[171,49,65],[505,26,90],[442,48,77],[658,24,100]]) {
    peak(x,y,r,51,50,53,true);
  }
  for (let i=0;i<120;i++) rect(rand(width),78+rand(19),rand(58),1,[53,52,7][rand(3)]);
}
function hills() {
  for(let k=0;k<3;k++) {
    let jitter=0;
    for(let x=0;x<width;x++) {
      jitter=jitter*.87+(rand(3)-1);
      let y=89+k*13+sin(x*.017+2-k)*10+cos(x*.031-.3)*7+4*sin(x*.07+k)+jitter;
      rect(x,y-rand(2+k),1,70,[50,49,25][k]);
      rect(x,y+8,1,70,[51,50,26][k]);
      if(rand(10)==0) rect(x,y+6,rand(10),1,[52,51,27][k]);
      if(k==2&&rand(4)==0) pine(x,y+6,6+rand(7),25,25,25);
    }
  }
  rect(0,114,width,34,43);
  for(let i=0;i<350;i++) {
    let x=rand(width), y=rand(26);
    rect(x,114+y,rand(19)+2,1,abs(x-376)<35+rand(30)?[15,22,55][rand(3)]:[44,45,42][rand(3)]);
  }
}

function stone(x,y,w,h) {
  rect(x,y,w,h,48);
  rect(x+1,y,w-2,h,50);
  rect(x+round(w*.44),y,round(w*.52),h,6);
  rect(x+round(w*.6),y,round(w*.37),h,61);
  rect(x+w-2,y,2,h,15);
  for(let i=0;i<h*w/17;i++){
    let a=2+rand(w-4);
    rect(x+a,y+rand(h),1+rand(2),1,a<w*.45?49:a<w*.6?7:62);
  }
}
function slit(x,y) {
  rect(x-1,y+1,3,4,48);
  rect(x,y,1,6,48);
  rect(x+1,y+1,1,4,14);
  rect(x-2,y+5,5,1,4);
}
function battlement(x,y,w,h) {
  stone(x,y,w,h);
  rect(x-1,y-1,w+2,3,49);
  rect(x-1,y-1,w+2,1,62);
  for(let i=0;i<w+1;i+=4) {
    rect(x-1+i,y-4,3,3,4);
    rect(x+i,y-4,2,3,62);
  }
}
function tower(x,y,r,h,flag,roof=18) {
  const e=y+round(r*2.25);
  stone(x-r+1,e,2*r-1,h);
  rect(x-r,e,2*r+1,3,4);
  rect(x-r+2,e+2,2*r-3,1,7);
  slit(x,e+5);
  if(r>=7) {
    slit(x-5,e+5); slit(x+5,e+5);
    rect(x-r,e+12,2*r+1,2,49);
    rect(x-r+1,e+12,2*r-1,1,7);
    slit(x,e+16);
  }
  poly(48,x,y-1,x+r+2,e+1,x-r-2,e+1);
  poly(roof-1,x,y,x+r+1,e,x-r-1,e);
  poly(roof,x,y,x+r,e,x-3,e);
  poly(roof+1,x,y,x+r,e,x+r*.55,e,x+1,y+7);
  poly(13,x,y,x+r,e,x+r-2,e);
  for(let i=4;i<r*2;i+=4) rect(x-floor(i*.45),y+i,i-1,1,roof-1);
  if(flag) {
    rect(x,y-10,1,11,48);
    poly(18,x-1,y-9,x-8,y-10,x-18,y-8,x-14,y-7,x-18,y-4,x-8,y-6,x-1,y-4);
    rect(x-9,y-9,7,1,20);
    rect(x-6,y-8,2,2,14);
  }
  rect(x-1,y-2,3,3,10);
  rect(x,y-2,2,2,14);
}
function house(x,y,w) {
  const h=5+rand(5);
  rect(x,y,w,h,49);
  rect(x+w-4,y,4,h,61);
  rect(x+1,y+1,1,2,14);
  rect(x+w-3,y+1,1,2,48);
  poly(17,x-2,y+1,x+2,y-h,x+w-2,y-h,x+w+2,y+1);
  poly(19,x-1,y,x+2,y-h+1,x+w-2,y-h+1,x+w-6,y);
  poly(62,x+w-5,y+1,x+w-2,y-h+1,x+w+1,y+1);
}
function bridge(x,y) {
  for(let i=0;i<8;i++) {
    const a=x+23*i;
    rect(a,y+2,23,5,49);
    rect(a,y+6,6,40,48);
    rect(a+2,y+6,4,40,50);
    poly(49,a,y+6,a+13,y+6,a+9,y+9,a+6,y+16,a+6,y+19,a+3,y+19,a+3,y+16,a-2,y+9);
    rect(a+6,y+12,1,32,6);
    rect(a-1,y+17,9,2,48);
    rect(a+1,y+17,7,1,6);
    rect(a,y+2,23,1,6);
    rect(a,y,1,3,49);
    rect(a+12,y,1,3,49);
    rect(a,y,23,1,49);
  }
}
function bluff(x,y,r) {
  for(let i=-r;i<=r;i+=3+rand(4)){
    let a=x+i, b=round(y+abs(i)*.32+rand(7));
    rect(a,b,9,61,24);
    poly(49,a,b,a+9,b-1,a+8,b+19,a,b+42);
    poly(50,a+4,b,a+9,b-2,a+7,b+14,a+4,b+18);
    poly(6,a+7,b,a+10,b-1,a+8,b+13);
    rect(a,b-1,8,3,34);
    rect(a+2,b-1,8,1,37);
    for(let k=0;k<4;k++) {
      let d=b+rand(40);
      rect(a+rand(5),d,3+rand(5),2,25);
      if(rand(2)) oval(a+rand(6),d-1,3,2,34);
    }
  }
}
function city(x,roof) {
  tower(x-50,46,5,26,false,roof);
  tower(x+24,36,7,32,true,roof);
  tower(x-22,33,6,38,false,roof);
  stone(x-18,51,39,39);
  for(let a=-14;a<17;a+=6) slit(x+a,56);
  tower(x,24,10,49,true,roof);
  tower(x+13,44,6,35,false,roof);
  tower(x-33,49,6,31,true,roof);
  battlement(x-45,70,74,29);
  for(let a=-41;a<26;a+=7) slit(x+a,74);
  tower(x-17,46,7,35,false,roof);
  tower(x+34,55,6,28,false,roof);
  tower(x+51,63,5,23,false,roof);
  for(let i=0;i<14;i++) house(x+rand(119)-75,82+rand(7),7+rand(6));
  battlement(x-59,90,117,17);
  battlement(x-63,80,12,28);
  battlement(x+33,81,14,23);
  rect(x+36,90,7,14,24);
  rect(x+38,88,3,4,24);
  bluff(x-11,96,76);
  for(let i=0;i<29;i++) {
    const a=x-71+rand(104);
    if (i%2) pine(a,103+rand(14),13+rand(8),24,33,35);
    else house(a,94+rand(8),8+rand(4));
  }
}

function pine(x,b,h,dark,mid,light) {
  const y=b-h;
  rect(x-1,y+1,2,h,dark);
  for(let j=1;j<=7;j++) {
    const r=1+round(h*(.025+.021*j)), tip=y+round((j-1)*h*.106), e=tip+round(h*.24);
    poly(dark,x,tip,x-r,e,x-1,e-2,x,e+1,x+r,e);
    poly(mid,x,tip+1,x+r-1,e-2,x+1,e-4,x-2,e-1);
    poly(light,x,tip,x+r,e-1,x+2,e-4);
    if(h>22) for(let k=0;k<r;k++) {
      const a=rand(2*r)-r;
      rect(x+a,e-2-rand(4),1+rand(2),2+rand(3),a>0?mid:dark);
    }
  }
}
function woods() {
  bridge(99,94);
  bluff(280,92,31);
  city(82,18);
  for(let x=269;x<width;x+=3+rand(6)) {
    const h=12+round(16*sin(x*.024)**2)+rand(14);
    pine(x,132,h,25,25,26);
  }
  for(let x=0;x<width;x+=2+rand(6)) {
    let h=round(11*sin(x*.016+.8)+10*cos(x*.009+.4)+19)+rand(15);
    if(x<47||x>257) pine(x,141,h,24,33,34);
  }
  for(let i=0;i<13;i++) house(509+rand(59),114+rand(9),6+rand(5));
  tower(536,88,5,21,false);
  for (let x=450;x<width;x+=50+rand(18)) {
    if(x<655||x>1100) continue;
    bluff(x,80+rand(23),33);
  }
  // Каменный переход и сигнальные башни на перевале.
  bridge(775,86);
  for (const [x,h] of [[758,44],[787,56],[940,70],[991,41]]) {
    const base=98;
    const top=base-h;
    rect(x-9,top,20,h,24);
    rect(x+1,top,10,h,49);
    rect(x+8,top,3,h,50);
    rect(x-11,top-2,24,5,48);
    rect(x-11,top+3,24,1,50);
    for(let a=-11;a<12;a+=5) {
      rect(x+a,top-6,4,4,24);
      rect(x+a+3,top-6,1,4,50);
    }
    for(let j=0;j<76;j++) {
      const a=x-9+rand(17), b=top+6+rand(h-6);
      rect(a,b,1+rand(4),1,a<x?48:50);
    }
    for(let a=-6;a<9;a+=6) {
      rect(x+a,top+9,3,8,0);
      rect(x+a+1,top+10,1,5,14);
    }
    bluff(x,82,22);
  }
  // Город назначения и дома на окраине.
  for(let i=0;i<17;i++) house(width-200+rand(59),104+rand(9),6+rand(5));
  tower(width-163,74,6,26,true,26);
  city(width-87,26);
}

function bush(x,y,r,p) {
  oval(x,y,r,round(r*.72),p[0]);
  for(let j=0;j<4;j++) {
    let count=round(r*(j==3?.43:.8));
    for(let k=0;k<count;k++) {
      let dx=rand(2*r)-r;
      const cy=y-round(r*(.48+.07*j)*sqrt(1-(dx/r)**2))+rand(round(r*.32)+1)-2;
      const cx=x+dx+(j>1?2:0);
      const size=round((4-j)*.04*r)+rand(2);
      oval(cx,cy,size+1,size,p[j]);
      if(j>=2) {
        rect(cx-1,cy-size-2,2,1,p[j]);
        rect(cx+3,cy-size-1,1,2,p[j]);
      }
    }
  }
}
function tree(x,y,h) {
  let t=y-h, r=round(.14*h);
  poly(0,x-12,y+2,x-5,y-7,x-5,t+9,x+4,t+10,x+6,y-10,x+13,y);
  poly(8,x-2,y,x-4,t+12,x+3,t+12,x+2,y-13,x+6,y-4);
  poly(58,x+4,y-12,x+1,t+17,x+4,t+20);
  for(let i=0;i<7;i++) {
    const a=(i%2?1:-1)*(r+rand(r+1)), b=rand(r+8)+round(r*.8);
    poly(0,x,t+b+r+7,x,t+b+r,x+a,t+b-5,x+a,t+b);
    bush(x+a,t+b,r,[32,33,34,35]);
  }
  for(let i=0;i<6;i++){
    bush(x+rand(4*r)-2*r,t+rand(r*2),r+4,[33,34,35,36]);
  }
  bush(x,t,round(r*1.8),[34,35,36,38]);
  const greens=[[32,33,34,35],[33,34,35,36],[34,35,36,37],[35,36,37,38]];
  for(let row=0;row<4;row++) {
    for(let k=-2;k<=2;k++){
      const size=round(r*.48)+rand(5);
      const cx=x+round(k*r*.96)+rand(7)-4;
      const cy=t+round((1.63-row*.91)*r)+rand(r);
      bush(cx,cy,size,greens[row]);
    }
  }
}
function thicket() {
  seed=391;
  for(let x=0;x<width;x+=5+rand(8)){
    const h=8+11*sin(x*.034)+rand(17);
    if(h>8) pine(x,144,round(h),32,34,35);
  }
  for(let [x,h] of [[517,94],[535,109],[485,66],[22,65],[559,78],[7,84],[456,45]]) {
    pine(x,143,h,32,33,35);
  }
  for(let x=611;x<width;x+=28+rand(85)) {
    if((x>=width-W+353 && x<width-35) || (x>1120 && x<1300)) continue;
    pine(x,142,47+rand(81),32,33,34);
    pine(x+14,146,23+rand(49),32,33,35);
  }
  for(let x=621;x<width;x+=170+rand(171)) {
    if(x<width-W+360 && (x<1150||x>1330)) tree(x,145,71+rand(40));
  }
  tree(557,146,129);
  tree(0,144,108);
  for(let i=0;i<width;i+=14+rand(11)){
    bush(i,142,9+rand(9),[33,34,35,36]);
  }
  rect(0,136,width,21,35);
  rect(0,142,width,15,37);
  for(let i=0;i<width;i+=3+rand(9)) {
    bush(i,141,3+rand(6),[34,35,36,38]);
  }
}

function rock(x,y,r) {
  poly(24,x-r,y,x-r+1,y-r*.55,x-r*.3,y-r,x+r*.4,y-r,x+r,y-r*.3,x+r-1,y+1);
  poly(26,x-r+1,y-1,x-r+2,y-r*.5,x-r*.3,y-r,x+1,y-r,x+2,y-r*.6,x-2,y-1);
  poly(28,x-r+3,y-r*.5,x-r*.3,y-r,x+r*.3,y-r,x+r-1,y-r*.4,x+r*.2,y-r*.55);
}
function fence(x,w) {
  for(let h of [9,16]) {
    rect(x-5,145-h,w+11,5,56);
    rect(x-5,145-h,w+11,1,60);
    rect(x-5,146-h,w+11,1,10);
    for(let i=0;i<8;i++) rect(x+rand(w),147-h,7,1,58);
  }
  for(let i=x;i<=x+w;i+=24) {
    rect(i-3,124,7,20,56);
    rect(i-2,125,5,18,58);
    rect(i+1,125,2,18,59);
    rect(i-3,124,7,2,61);
    rect(i-1,130,2,2,0);
    rect(i-1,137,2,2,0);
  }
}
function verge(top) {
  const colors=top?[35,36,37,38,39]:[32,33,34,35,37];
  for(let i=0;i<width;i++) {
    const y=round((top?146:182)+sin(i*.09)*1.5+rand(4));
    if(top) rect(i,140,1,y-140,rand(3)?37:36);
    else rect(i,y,1,H-y,34);
    for(let j=0;j<4;j++) {
      const a=rand(5);
      let b=y-rand(4)+j*(top?-1:3);
      rect(i,b,rand(6)+1,2,colors[a]);
      rect(i+1,b-rand(3),1,4,colors[a]);
    }
    if(rand(24)==0) rock(i,y+1,2+rand(6));
  }
}
function flowers(x,y,col){
  for(let i=0;i<6;i++) {
    const a=x+rand(16)-8,b=y-rand(8);
    rect(a,b,1,y-b+2,34);
    rect(a+1,b+1,2,1,38);
    rect(a-1,b,3,2,col);
    rect(a,b-1,1,2,col==19?14:23);
  }
}
function trail() {
  seed=3897;
  rect(0,145,width,42,59);
  rect(0,150,width,28,60);
  rect(0,155,width,17,61);
  for(let i=0;i<width;i++) {
    let a=rand(width), b=148+rand(34);
    rect(a,b,3+rand(19),1+rand(2),b<155||b>173?59:60);
  }
  for(let i=0;i<width;i++) {
    let a=rand(width), b=150+rand(30);
    rect(a,b,1+rand(6),1,59);
    if(!rand(3)){
      rect(a,b-1,2+rand(3),1,62);
      rect(a-1,b,2,1,58);
    }
  }
  for(const x of [0,446,617,809,974]) fence(x,72);
  verge(true);
  verge(false);
  for(let i=0;i<width;i+=14+rand(13)) {
    if(i<58||i>450&&i<585||i>590&&rand(3)) bush(i,145,5+rand(10),[33,34,35,37]);
    bush(i,204,11+rand(10),[0,32,33,34]);
    if(!rand(6)) rock(i,199,8+rand(8));
    if(!rand(2)) flowers(i,146,[14,19,23][rand(3)]);
    if(rand(3)) flowers(i+4,192+rand(8),[14,19,23,27][rand(4)]);
  }
}

// Замена цветов в сумерках и ночью без добавления оттенков.
const dusk = [
   0, 1, 1, 2, 3, 4, 5, 6,   0, 8, 9,10,11,12,14,21,
  16,17,18,19,20,21,22,55,   1,24,25,26,27,28,29,15,
   1,24,33,34,35,36,37,13,  24,25,26,50,51,52,53,21,
   2,48,49,50,51,52, 6,53,   0,56,57,58,59,60,61,62
];
const night = [
   0, 0, 1, 1, 2,48,49,50,   0, 1, 2, 3, 4, 5,14,28,
   1, 2, 4, 5,51,52,27,29,   0, 1,24,25,26,27,28,23,
   0,24,40,41,42,43,44,45,   1,24,25,24,25,48,49,27,
   1, 2,48,49,26,27,26,26,   0, 2,24,25,49,26,27,28
];
function layer(w,paint) {
  width=w; pixels=new Uint8Array(w*H);
  paint();
  const bitmap=theme=>{
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=H;
    const ctx=canvas.getContext('2d');
    const img=ctx.createImageData(w,H);
    for(let i=0;i<pixels.length;i++) {
      if(!pixels[i]) continue;
      const index=pixels[i]-1;
      const color=rgb[theme?theme[index]:index];
      img.data[i*4]=color>>16;
      img.data[i*4+1]=(color>>8)&255;
      img.data[i*4+2]=color&255;
      img.data[i*4+3]=255;
    }
    ctx.putImageData(img,0,0);
    return canvas;
  };
  return [bitmap(),bitmap(dusk),bitmap(night)];
}
function paintLayers() {
  seed=123;
  const layers=[
    layer(W,horizon), layer(710,clouds), layer(733,mountains),
    layer(901,hills), layer(1470,woods), layer(2460,thicket), layer(1120,trail)
  ];
  pixels=null;
  return layers;
}

function frame(ctx,{progress:p,time:t,scroll},light) {
  const moon=light===2;
  const blit=(i,x)=>ctx.drawImage(layers[i][light],round(x),0);
  const box=(x,y,w,h,c)=>{
    ctx.fillStyle=P[c];
    ctx.fillRect(round(x),round(y),w,h);
  };
  blit(0,0);
  if(moon) for(let i=0;i<80;i++) box((i*1877)%560,i*547%47,1,1,sin(i+t*3)>.8?31:28);
  blit(1,-(56-56*cos(t*.016)+p*33));
  blit(2,-173*p);
  blit(3,-341*p);
  if(!moon) {
    for(let i=0;i<5;i++) {
      const x=((244-t*7-i*11-87*p)%660+660)%660-60, y=32+sin(i*.9+t)*3+i*2;
      const wing=round(sin(t*6+i*2)*1.2);
      box(x-1,y,3,1,48);
      for(const sign of [-1,1]) {
        box(x+sign*2,y-1,1,1,48);
        box(x+sign*3,y-1+wing,1,1,48);
        box(x+sign*4,y-1+wing,1,1,48);
      }
    }
  }
  blit(4,-910*p);
  blit(5,-1900*p);
  blit(6,-scroll%1120);
  blit(6,1120-scroll%1120);
  for(let i=0;i<19;i++) {
    const x=(i*97-scroll+5600+sin(t+i*7)*4)%560;
    const y=132+sin(t*1.6+i)*6+i%11;
    if (sin(t*3+i*11)>.15) box(x,y,1,1,moon?47:15);
  }
}

// Упорядоченный дизеринг между остановками. Каждый пиксель виден либо
// в старом, либо в новом освещении, без промежуточных RGB-значений.
function transition() {
  const order=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const canvas=document.createElement('canvas');
  canvas.width=W;
  canvas.height=H;
  const overlay=canvas.getContext('2d');
  const masks=order.map((_,step)=>{
    const tile=document.createElement('canvas');
    tile.width=tile.height=4;
    const ctx=tile.getContext('2d');
    order.forEach((rank,i)=>{
      if(rank<step) ctx.fillRect(i%4,floor(i/4),1,1);
    });
    return overlay.createPattern(tile,'repeat');
  });
  return {overlay,masks};
}

const changes=[[35,1],[55,2],[85,1],[95,0]];
let layers, fade;
export function drawLand(ctx,s) {
  layers??=paintLayers();
  const km=s.progress*120;
  let light=0;
  for(const [mark,next] of changes) {
    if(km<mark-1) break;
    if(km<mark+1) {
      frame(ctx,s,light);
      fade??=transition();
      const {overlay,masks}=fade;
      frame(overlay,s,next);
      overlay.globalCompositeOperation='destination-in';
      overlay.fillStyle=masks[floor((km-mark+1)*8)];
      overlay.fillRect(0,0,W,H);
      overlay.globalCompositeOperation='source-over';
      ctx.drawImage(overlay.canvas,0,0);
      return;
    }
    light=next;
  }
  frame(ctx,s,light);
}
