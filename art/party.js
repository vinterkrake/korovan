import { P } from './palette.js';

// Draw the troupe on an indexed cel. All edges, including diagonals, stay sharp.
const W = 448, H = 112;
const cel = new Uint8Array(W*H);
const colors = P.map(c => parseInt(c.slice(1), 16));
let x0, y0, layer, gfx, pixels, mirror;
const {cos,sin,round,abs,floor,PI} = Math;
function at(x,y) { x0 = round(x)-56; y0 = round(y)-60; }
function box(c,x,y,w=1,h=1) {
  const left=round(x)+x0;
  const start=(round(y)+y0)*W+(mirror ? 2*(mirror-56)-left-w+1 : left);
  for(let i=start; i<start+h*W; i+=W) cel.fill(c,i,i+w);
}
function line(c,x,y,a,b,w=1) {
  const n=Math.max(abs(x-a),abs(y-b),1);
  for(let i=0;i<=n;i++) box(c,x+(a-x)*i/n,y+(b-y)*i/n,w,w);
}
function path(c,w,...p) {
  for(let i=0;i<p.length-2;i+=2) line(c,p[i],p[i+1],p[i+2],p[i+3],w);
}
function oval(c,x,y,w,h=w) {
  for(let j=-h;j<=h;j++) {
    const r=floor((w+.4)*Math.sqrt(1-(j/(h+.35))**2));
    box(c,x-r,y+j,2*r+1);
  }
}
function stamp(x,y,key,rows) {
  rows.split('\n').forEach((row,j)=>{
    for(let i=0;i<row.length;i++) if(row[i] in key) box(key[row[i]],x+i,y+j);
  });
}

function wheel(x,y,r,scroll) {
  at(x,y);
  const a = scroll/r;
  for(let i=0;i<10;i++){
    const angle=a+i*PI/5;
    const X=round((r-2)*cos(angle)), Y=round((r-2)*sin(angle));
    line(0,-2,-1,X-2,Y-1,4);
    line(10,-1,-1,X-1,Y-1,2);
    line(12,0,0,X,Y);
  }
  for(let j=-r;j<=r;j++) for(let i=-r-1;i<=r;i++){
    const d=Math.hypot(i,j);
    if(d>r+.5 || d<r-4) continue;
    const light=i-j>0;
    box(d>r-.6 || d<r-3.35 ? 0 : d>r-1.7 ? (light?28:3) : d>r-2.5 ? (light?13:11) : 9,i,j);
  }
  oval(0,0,0,5); oval(10,0,0,4); oval(13,1,-1,3); oval(8,1,0,2);
  box(27,1,-1,2,2); box(30,2,-1);
}
function chest(x,y) {
  oval(0,x+9,y+4,9,5);
  box(0,x,y+3,19,11);
  box(9,x+1,y+4,17,8); box(11,x+3,y+1,13,3); box(13,x+4,y+1,11);
  box(8,x+1,y+5,17); box(11,x+1,y+7,17,2);
  for(const i of [x+2,x+14]){
    box(8,i,y+2,3,11); box(12,i+1,y+2,2,10); box(14,i+1,y+2,2,2);
    box(14,i+1,y+7); box(8,i+1,y+10);
  }
  box(0,x+7,y+5,5,5); box(13,x+8,y+5,3,4); box(15,x+8,y+5,3);
  box(8,x+9,y+7,1,2);
}
function barrel(x,y) {
  oval(0,x,y,8,11); box(0,x-7,y-9,15,19);
  box(9,x-6,y-9,13,19); box(11,x-2,y-9,7,18);
  box(12,x+2,y-9,2,18); box(9,x+1,y-9,1,18); box(8,x-4,y-9,1,18);
  for(const j of [y-7,y+4]){
    box(0,x-7,j,15,4); box(25,x-6,j+1,13,2);
    box(27,x,j+1,6,2); box(30,x+2,j+1,2);
  }
  box(13,x-4,y-10,10);
}
function lamp(x,y,time) {
  line(0,x,y-9,x,y);
  box(0,x-4,y,9,13); box(0,x-5,y+1,11,2);
  box(0,x-2,y-2,5,3); box(13,x-1,y-2,3);
  box(12,x-3,y,7); box(14,x,y,4);
  box(11,x-3,y+3,7,7); box(13,x-2,y+3,5,7);
  box(14,x-1,y+3,3,7); box(23,x-1,y+6+round(sin(time*11)),3,3);
  box(12,x-3,y+11,7); box(14,x,y+11,3);
}
function wagon(s,bob) {
  at(184,81+bob);
  // oak undercarriage and sprung bench
  box(0,-2,45,118,17); box(8,-2,57,112,7);
  box(0,-4,58,120,5); box(11,-3,59,118); box(9,-3,60,118,2);
  for(let i=0;i<3;i++) {
    box(11,-1,46+i*4,116,3); box(12,-1,46+i*4,116);
    box(9,29+i*6,47+i*4,18);
  }
  for(const i of [0,27,61,88,110]){
    box(0,i,45,5,15); box(25,i+1,46,3,13);
    box(27,i+3,46,1,13); box(14,i+2,47); box(13,i+2,55);
  }
  box(0,88,41,24,6); box(12,89,42,22,2);
  box(0,89,36,17,6); box(17,90,37,15,4); box(20,91,37,14);
  box(0,103,62,9,3); box(12,104,62,7);
  // The end of the canvas is open. Its shadow recedes behind the seat.
  box(0,5,19,84,27); oval(0,72,24,17,22);
  oval(56,72,24,15,21); box(56,57,25,31,19);
  oval(8,71,23,13,19); oval(1,70,26,12,18); box(1,59,27,22,18);
  path(13,2,72,3,79,6,84,13,87,23,87,43);
  path(62,1,72,3,79,6,84,13,87,23,87,32);
  box(9,5,22,64,23);
  for(let x=6;x<70;x+=8) {
    box(8,x,27,1,18); box(10,x+1,28,1,17);
  }
  // Scarlet and linen stripes follow the curve of the canopy.
  for(let i=0;i<77;i++) {
    const k = floor(i/11);
    const cloth = k%2 ? [59,61,62,63,23] : [16,17,18,19,20];
    const u=i%11;
    const top = 2 + (u<2||u>8?1:0);
    for(let y=top-2;y<29;y++){
      const x=i+round(14*(1-Math.sqrt(1-Math.max(0,1-Math.max(y,1)/23)**2)));
      const shade = y<top ? -1 : y<6?4:y<12?3:y<20?2:1;
      box(shade<0?0:cloth[Math.max(0,shade-(u===0?1:0))],x,y,3);
      if(!i) box(0,x-1,y,2);
    }
    const trim=29+(u<1||u>9?0:u<3||u>7?2:3);
    box(8,i+1,24,1,2); box(13,i+1,24); box(15,i+1,24+(u%5===1?0:1));
    box(cloth[u===0?0:u<4?1:2],i+1,26,1,trim-25);
    box(0,i+1,trim,1,3); box(14,i+1,trim);
  }
  // Stitched centre seams and tiny folds in the canvas.
  for(let i=0;i<7;i++) {
    let x=i*11;
    line(i%2?61:17,x+1,17,x,22);
    line(i%2?63:19,x+3,19,x+3,21);
    line(i%2?62:18,x+10,8,x+8,11);
    line(i%2?23:20,x+8,9,x+7,11);
    box(i%2?59:16,x+8,27,1,2);
  }
  path(0,2,82,0,86,5,88,9);
  path(20,1,83,3,86,8);
  // Reinforced hoops.
  for(const x of [2,35,68]){
    path(8,2,x,24,x+1,15,x+4,7,x+8,2,x+12,0);
    path(12,1,x+1,24,x+2,15,x+5,7,x+9,2,x+12,1);
    line(14,x+5,7,x+9,2);
    box(8,x-1,21,5,5); box(13,x,22,3,3); box(15,x,22,3); box(8,x+1,23);
  }
  // Cargo and lantern bracket
  chest(11,33); chest(33,34); barrel(65,39);
  box(0,-5,47,90,4); box(12,-4,48,88,2); box(13,-4,48,87);
  box(0,-9,23,19,4); box(12,-8,24,16); line(0,-5,27,1,33,2);
  lamp(-6,32,s.time);
  box(8,31,54,27,12); box(0,32,55,25,10);
  box(59,33,56,23,7); box(11,33,56,23);
  for(const i of [36,49]){
    box(0,i,55,4,10); box(9,i+1,55,2,10); box(13,i+1,56);
  }
  // Little pennant on the rear post
  box(0,12,-10,2,15); oval(8,12,-10,2); box(14,12,-11,2,2);
  for(let i=0;i<21;i++){
    const h=9-floor(i*.4), y=-9+round(Math.sin(s.time*4-i*.3)*i/14);
    box(16,11-i,y,1,h);
    box(i>4&&i<9?14:i<12?19:18,11-i,y+1,1,Math.max(1,h-2));
  }
  wheel(202,147,17,s.scroll);
  wheel(268,148,16,s.scroll);
}

function hoof(phase,back,far,moving,bob) {
  // Four-beat walk. The fetlock rolls up and forward while the opposite
  // foot is planted. 36 pixels per cycle, 21 in contact with the road.
  const f=(phase%1);
  const lift = moving && f>.58 ? sin((f-.58)*PI/.42):0;
  const shift = moving ? (f<.58 ? .29-f : (f-.58)*.58/.42-.29)*36 : far?-4:3;
  const x=(back?-16:15)+(far?-2:1), y=30-bob-round(lift*6);
  const foot=round(x+shift+(back?-2:0));
  const joint=round(x+shift*.45+(back?-3:1)+lift*(back?-4:5));
  const knee=round(17-lift*4);
  const upper=x+(back?1:-1), upperY=10;
  for(let j=0;j<2;j++){
    const c=j?(far?8:10):0;
    line(c,x-4+j,-2+j,upper-4+j,upperY-4+j,9-2*j);
    line(c,upper-3+j,upperY-3+j,joint-3+j,knee-3+j,6-2*j);
    line(c,joint-2+j,knee-2+j,foot-2+j,y-2+j,5-2*j);
  }
  if(!far){
    line(11,upper+1,upperY-2,joint+1,knee-2);
    line(12,joint+1,knee+2,foot+1,y-1);
  }
  oval(0,joint,knee,3,2); oval(far?8:9,joint,knee,2,1); if(!far) box(11,joint,knee-1,2);
  box(far?5:62,foot-1,y-3,3,4); box(far?6:23,foot+1,y-4,1,4);
  box(0,foot-2,y,6,4); box(0,foot+3,y+2,3,2);
  box(far?2:3,foot-1,y+1,4,2); box(far?3:27,foot+2,y+1,1,2);
}
function horse(s) {
  const cycle=s.scroll/36, t=s.time;
  const bob=s.moving ? round(sin(cycle*4*PI)) : round(.6*sin(t*1.8));
  at(340,130+bob);
  hoof(cycle+.5,true,true,s.moving,bob);
  hoof(cycle+.75,false,true,s.moving,bob);
  // Tail with a wave of motion from root to tip
  for(let i=0;i<28;i++){
    const x=-18-round(Math.sqrt(i)*3+sin(t*3-i*.15)*i/8);
    const w=Math.min(9,1+floor((28-i)*.55),5+i);
    box(0,x-w,-6+i,w+2);
    if(i>1) box(2,x-w+1,-6+i,w-1);
    if(i>2&&i<23) box(3,x-w+2,-6+i);
    if(i>3&&i<16) box(25,x-3,-6+i);
  }
  // Horse barrel and neck
  oval(0,-14,0,13,12); oval(0,0,1,19,13); oval(0,14,-1,12,13);
  line(0,6,-9,16,-25,15);
  oval(9,-14,0,12,11); oval(9,0,1,19,12); oval(9,14,-1,11,12);
  oval(10,0,-1,21,9);
  oval(11,0,-3,19,5);
  for(let i=0;i<20;i++){
    const x=round(8+i*.45), y=-4-i;
    box(10,x,y,15); box(11,x+3,y,11); box(12,x+12,y,3);
  }
  hoof(cycle,true,false,s.moving,bob);
  hoof(cycle+.25,false,false,s.moving,bob);
  oval(9,-15,1,10,9); oval(10,-16,-2,10,9); oval(11,-15,-5,9,6);
  path(12,2,-23,-6,-20,-9,-16,-10,-11,-10);
  oval(9,15,2,9,8); oval(10,15,-1,9,9); oval(11,18,-4,6,8);
  path(12,1,23,-7,23,0,19,5);
  oval(10,16,5,5,6); oval(11,18,4,3,5); box(12,20,2,1,3);
  oval(10,-15,4,6,6); oval(11,-13,3,5,5);
  line(12,-8,2,-10,6);
  // Tackle, crupper and collar
  path(0,4,-26,-4,-17,-1,-4,0,12,-2);
  path(59,2,-25,-3,-16,0,-3,1,13,-1);
  box(0,-9,-9,15,18); box(16,-8,-8,13,16); box(18,-7,-7,11,14);
  box(13,-8,5,13); box(14,-7,6); box(14,3,6);
  box(0,-5,-10,6,22); box(58,-4,-9,4,20); box(12,-2,-9,1,20);
  box(8,-7,-12,9,4); box(12,-6,-12,7); box(14,-4,-12,4);
  for(let j=0;j<5;j++){
    path([0,8,11,13,0][j],2,9+j,-15,10+j,-5,15+j,4,19+j,6);
  }
  for(const [x,y] of [[-22,-1],[-3,1],[12,-4]]){
    oval(0,x,y,3); oval(13,x,y,2); box(15,x,y-1,2); box(8,x,y);
  }
  // Wooden shaft fixed to the cart
  path(0,5,-49,5,-19,4,8,1);
  line(11,-48,6,9,2,3); line(13,-48,6,9,2);
  for(const x of [-27,-5,7]){
    box(0,x,x< -10 ?4:2,4,6);
    box(26,x+1,x< -10 ?5:3,2,4);
    box(30,x+1,x< -10 ?5:3,2);
  }
  // Banded mane
  const nod=s.danger?-3:s.moving?round(1.5*sin(cycle*4*PI+.8)):round(1+1.2*sin(t*2.4));
  for(let i=0;i<21;i++){
    const x=round(7+i*.53), y=round(-10-i+nod*i/20);
    const width=8+floor(i/6);
    box(0,x-3,y,width);
    box(2,x-2,y,width-1);
  }
  for(let i=0;i<4;i++){
    const x=round(5+i*3),y=round(-12-i*5+nod*(i+1)/4);
    line(25,x,y+3,x+3,y-1);
    line(3,x+1,y+3,x+4,y-1);
    line(2,x+1,y+4,x+4,y);
  }
  at(340,130+bob+nod);
  stamp(14,-37,{
    '#':0,h:9,b:10,s:11,S:12,t:13,d:8,k:2,g:3,l:14,w:23,W:62,
  },`......##.....##
......#b#...#s#
......#sb#.#bs#
......#sSb##bS#
.....##sShhhbS##
...##kkhbbbsssSk##
..#kgkkkbbsswwSkkk##
.#kgkkkbbsSSwwsSkkk#
.#gkkbbssSSbl#ssSk##
.#kkbssSSbl#h#sssw#
.#kbssSbl#hhh####Sw#
.#bssbl#hbbbs#w##Sw#
.bbsb#hbbssSS#h#bssw#
.bsbl#bbssSSss#ssbssw#
.bbb#bbssSssss#ssbbSw#
.bsb#bsssssssb#hssbSww#
.bsb#hssssssshb#hssbsw#
.bssb#hhbbbhd#bs#hsbsWw#
.bbsSb##hhh##bhs#hbbWWw#
.bbbsss####bS#hhb#lbWWWW#
.bbbsSSssSS#hh#hbsl#hWWWW#
.bsSbssSSS#..#hh#bsl#WWWW#
.sssSssS#.....##hh#hl#ggkg#
.bsSSss#........#hh##gk##g#
.bssSS#..........##ll#gkkg#
.bssS#...........#ltl#kkg#
.sss#............##hl#ggg#
.bs#..............###gkg#
.....................###`);
  stamp(25,-29,{l:14,b:10,t:13,s:11,k:0,w:23,d:8},`..tls
.ttsbs
tskkks
sskwks
bskkks
dbbsss`);
  // reins
  at(340,130+bob);
  path(0,2,34,-12+nod,4,-8,-25,-10,-45,-14);
  path(60,1,34,-12+nod,4,-8,-25,-10,-45,-14);
  path(0,1,34,-12+nod,3,-6,-23,-8,-44,-14);
  if(t%4>3.83) box(11,27,-26+nod,3);
}

const face = {'#':0,r:17,R:19,h:8,b:10,B:11,g:27,G:29,s:21,S:22,w:23,t:13,y:14,k:2};
const archer = {...face,d:9,o:12,m:20,E:63,X:22,a:33,A:34,c:35,C:36,l:37,L:38};
function driver(s,bob) {
  at(282,104+bob);
  // Boots and greatcoat
  path(0,10,-8,11,8,11,9,26);
  path(2,8,-7,12,9,12,10,25);
  box(0,10,30,14,5); box(10,12,30,10,3); box(12,19,30,3);
  box(8,9,23,11,8); box(8,11,23,1,9); box(9,14,27,5,5); box(10,10,23,9,3); box(13,16,24,2,2);
  oval(0,-3,11,10,9); oval(40,-3,11,9,8); oval(41,-4,10,8,6);
  line(42,-9,9,-5,5,2);
  line(0,-5,8,9,11,7);
  line(40,-4,9,10,12,5); line(42,-4,9,10,12,3); line(44,-4,9,11,12);
  box(0,11,10,7,7); box(21,12,11,5,4); box(22,12,11,5);
  box(11,13,13,4); box(22,12,12,3,2); box(12,14,15,3);
  box(8,8,10,4,7); box(13,10,11,1,5);
  at(282,104+bob+round(sin(s.time*3)*.6));
  stamp(-15,-15,face,`.....##########
...##rrrrRRRRRR##
..#rRRRRRRRRRRty#
.#rRRRRRRRRRRRtyR#
.#rRRRrrr##########
.#rrr####tttyyyyyy#
.#rr##tttyy########
.#r#r#hhhGGGssSSS#
.#r##hGGGwGbs#s###
.##.#gGGGgsbsSssS#
#ty##gGGGsSbsS#sw#
#yy##ggGGBbbss#SS#
.##.#gGGGbhBssSSSS#
....#ggGGgGGbssSSSw#
.....#ggGGGGGbbBss#
.....#gGGGwGGGGwwG#
......#ggGwGhhhbb#
......#gGGGGGGGGG#
.......#gGGGGwwG#
.......#ggGGGwGG#
........#ggGGGG#
.........#gGGG#
..........#gG#
...........##`);
  if(s.time%5>4.8) box(21, -1,-5,2,2);
}

function walker(s,guard) {
  const x=guard?406:146;
  mirror=(!guard && s.danger) ? 147 : 0;
  const stride=s.scroll/32+(guard ? .25 : 0);
  const bob=s.moving ? round(1+sin(stride*PI*4)):round(.65*sin(s.time*3+x));
  const idle=round(sin(s.time*4)*1.5);
  at(x,140+bob);
  // Back of the cloak
  const cloth=guard?[40,41,42,43]:[33,34,35,36];
  const length=guard?34:26;
  for(let i=0;i<length;i++){
    const offset=round(sin(s.time*4-i*.24+x)*(i/length)*2);
    const left=-6-floor(i*.4)+offset, y=i-14;
    box(0,left,y,12+floor(i*.4));
    box(cloth[0],left+1,y,10+floor(i*.4));
    if(i<length-2) box(cloth[1],left+1,y,3);
    if(i<length-3) box(cloth[2],left+1,y,1);
    if(i===length-3) box(13,left+1,y,9);
  }
  // Walking boots
  for(const far of [1,0]){
    const f=(stride+.5*far)%1;
    const lift=s.moving && f>.5 ? sin((f-.5)*PI*2):0;
    const step=s.moving ? round(32*(abs(f-.5)-.25)) : (far?4:-4);
    const X=step+(far?2:-2), Y=21-round(lift*4)-bob;
    const knee=round(X*.6+lift*4), ky=round(12-lift*4);
    for(let j=0;j<2;j++){
      line(j?(far?1:guard?25:9):0,-4+j,1+j,knee-4+j,ky-4+j,8-2*j);
      line(j?(far?8:9):0,knee-3+j,ky-2+j,X-3+j,Y-3+j,7-2*j);
    }
    box(0,X-3,Y-1,10,4); box(0,X+5,Y,3,3);
    box(far?8:10,X-2,Y-1,6,3); box(far?8:10,X+4,Y+1,3);
    if(!far) {
      box(12,X+3,Y-1,2); box(12,X+1,Y-2);
      line(11,knee+1,ky+2,X+1,Y-2);
    }
    box(0,knee-4,ky-1,9,5); box(far?8:guard?26:11,knee-3,ky,7,3);
    box(far?9:guard?28:12,knee-1,ky,4);
    if(!far) box(13,knee+1,ky+1,2,2);
  }
  // Torso
  for(let i=0;i<21;i++){
    const y=i-13,w=(guard?11:8)-Math.min(3,floor(i/3),floor((20-i)/2));
    box(0,-w,y,w*2+1);
    box(guard?25:33,-w+1,y,w*2-1);
    box(guard?26:35,1-w/2,y,w+1);
    box(guard?28:36,w-3,y,2);
    if(guard&&i%2===0) for(let j=1-w;j<w;j+=3) box(24,j+(i/2)%2,y);
  }
  box(0,-9,0,18,5); box(9,-8,1,16,3); box(11,-6,1,14);
  box(0,2,0,6,5); box(13,3,1,4,3); box(15,3,1,4); box(8,4,2,2);
  if(guard){
    // Shield hand, far arm and the spear
    const swing=s.moving ? round(cos(stride*PI*2)*3) : 0;
    line(0,6,-12,12,-7,7); line(26,7,-11,13,-6,5);
    line(0,13,-6,15+swing,-6,6); line(9,14,-5,16+swing,-5,4);
    const grip=17+swing;
    const tip=s.danger?grip+10:grip+1+idle;
    const ytip=s.danger?-26:-42;
    line(0,tip,ytip,grip,-5,3); line(12,tip+1,ytip,grip+1,-5);
    const tail=s.danger?grip-12:grip-1;
    line(0,grip,-5,tail,20,3); line(11,grip+1,-5,tail+1,20);
    if(!s.danger){
      stamp(tip-2,ytip-12,{
        '#':0,s:26,S:28,w:23,g:14,
      },`...#...
..#w#..
..#w#..
..#w#..
.#SwS#.
.#SwS#.
.#SwS#.
#sSwSS#
#sswSs#
.#sSS#.
..###..
..#g#..
..###..`);
    } else {
      stamp(tip-3,ytip-11,{'#':0,s:26,S:28,w:23,g:14},
        `..........##
.........#w#
........#wS#
.......#wSs#
......#wSss#
.....#wSSss#
....#wwSSs#
...#wwSSss#
..#wwSSss#
..#sSSsss#
...#ss###
...g##
..#ggg#
...###`);
    }
    box(0,grip-2,-7,7,7); box(11,grip-1,-6,5,5); box(13,grip,-6,4);
    box(9,grip,-4,4);
    // Gilded kite shield
    at(x-6-swing,139+bob);
    for(let i=-12;i<=13;i++) {
      const w=10-Math.max(0,floor((i-3)**2/14)*(i>3?1:0),-9-i);
      box(0,-w,i,w*2+1);
      if(i>-12&&i<13) box(11,1-w,i,w*2-1);
      if(i>-11&&i<12) box(14,2-w,i,w*2-3);
      if(i>-10&&i<10) box(0,3-w,i,w*2-5);
      if(i>-9&&i<9){ box(40,4-w,i,w*2-7); box(41,0,i,w-3); }
    }
    // Eight-pointed sun
    line(13,-4,-6,3,2); line(13,4,-6,-3,2);
    line(14,-5,-2,5,-2); line(14,0,-8,0,5);
    oval(13,0,-2,2); box(15,0,-3,2,2);
    for(const [i,j] of [[-8,-5],[8,-5],[-6,8],[6,8]]) box(8,i,j);
    at(x,117+bob);
    stamp(-13,-12,{'#':0,h:8,s:26,S:28,g:27,w:29,W:23,k:24,b:9,B:11,x:21,X:22,t:13,T:14},`..........######
.........#sstTTS#
.......##sgg#tTg##
......#ssgSww#tTww#
.....#ssggSwW#tTwWw#
.....#sggSSwW#tTwwS#
....#ksgSSwww#tTSSSg#
....#ksgSwwwS#tTSSSgg#
....#ksgSwSSg#tTggggg#
....##kkssggg#tTggggg##
...#ttttttttttTTTTTTTT#
...#hhhhhhhhhh#########
...#ggggggggg#BxxhhX#
..#sgggggggg#hBxx#xX#
..#sgggggggg#BbxX#xX#
..#sggggggg#hBxxxXXXX#
.#ksgggsggg#bBBxxxXXWW#
.#ksggssgg#hbBhbbBxxx#
.#kssgssgg#bhbbbbbbhh#
#kkssgsgg#hbhhhXXXxX#
#ksssgsgg#bbbhhhBBbh#
.########bhbbbhbbbh#
........#hbbbhbbbh#
.........#hhbhhhh#
...........#####`);
    if(s.time%3.6>3.42) box(21,4,1,1,2);
    // Plume
    const sway=idle-swing;
    path(16,5,-4,-16,-11,-19,-16,-17,-21+sway,-9,-23+sway,-8);
    path(19,3,-3,-16,-10,-18,-15,-16,-20+sway,-9,-22+sway,-8);
    path(20,1,-3,-16,-10,-18,-15,-16,-20+sway,-9);
    box(0,-4,-16,7,6); box(12,-3,-15,5,4); box(14,-1,-15,3,4);
  } else {
    // Quiver and fletching
    for(let j=0;j<3;j++){
      const X=-23+j*3, Y=-27-(j%2)*3;
      line(0,X,Y,-10+j*2,-6,3); line(12,X+1,Y,-9+j*2,-6);
      line(0,X-1,Y-1,X+1,Y+3,4);
      line(62,X,Y,X+2,Y+4,2);
    }
    line(0,-18,-17,-11,-1,8); line(9,-17,-16,-10,0,6);
    line(11,-15,-16,-8,0,3); line(13,-17,-14,-11,-16,2);
    line(0,-5,-13,6,-1,4); line(11,-5,-12,6,0,2);
    box(0,-9,0,7,9); box(10,-8,1,5,7); box(12,-8,2,5,2); box(14,-6,4);
    // Arm and recurved bow
    line(0,-7,-11,-4,-3,7);
    line(34,-6,-10,-3,-2,5); line(36,-6,-10,-3,-2,2);
    // The bow rises once per stride. The elbow follows the torso on each step.
    const bowBob=s.moving && !s.danger ? 1+round(2*cos(stride*PI*2)) : bob;
    const gripX=17, gripY=-3+bowBob-bob;
    line(0,-3,-3,gripX,gripY-3,6);
    line(9,-2,-2,gripX+1,gripY-2,4); line(12,0,-2,gripX+1,gripY-2);
    at(x+gripX,140+bob+gripY);
    path(0,1,-3,-19,s.danger?-13:-3,0,-3,19);
    for(let j of [-1,1]){
      path(0,3,-5,-1+j*19,0,-1+j*16,3,-1+j*11,-1,-1+j*2,-1,-1);
      path(12,1,-4,j*19,1,j*16,4,j*11,0,j*2,0,0);
      box(14,0,j*16,2,2); box(13,0,j*4,3,2);
    }
    box(0,-3,-3,7,7); box(21,-2,-2,5,5); box(22,-1,-2,4,2);
    box(11,-2,1,4); box(22,0,1,2);
    if(s.danger){
      box(0,-14,-4,29,3); box(13,-13,-3,28);
      line(28,-14,-5,-11,-3,2);
      line(28,-14,-2,-11,-4,2);
      line(0,12,-6,15,-4,3);
      line(0,12,-2,15,-4,3);
      line(29,12,-5,16,-3);
      line(27,12,-1,16,-3);
      box(28,12,-3,4);
    }
    // Copper hair tucked behind the ear, green cloak gathered at the neck
    at(x,120+bob);
    stamp(-10,-7,archer,`..#dddddddddddddd#
.#bBBBoBBBoobbbbb#
.#bBooomoooBoottoB#
#bBoootttoBBXsoooB#
#BoootooBBsXXBbBoob#
#BotoBBobssXXXdddB#
#BoobXsBbXsXXX#XE#
#oobXsSBosXsXX#XE#
#BobssbBosXsXX#XEE#
#oBbbssBbsXsXXXXSS#
#boBdydbbbssXXhhs#
.hbobddhddddbsSs#
..#dbaaaahhddd###
..#AccCCccAAAcCC#
.#AccccccCClClCCc#
.#caAAAcccccCCCC#
..#aaAAAAAcccc##
...###########`);
    // Soft hunting hat with a turned brim and a feather pinned to the band
    stamp(-23,-20,archer,`...#######
.##mmmmRRR##
#RRRtttmRR#R#
.###rRRttmRRr#...#########
....##r#RRtRR#.##ccCCCCllC##
......##rrRtRr#AcccccccClllC#
........###rtRr#AcccAACCClllC#
...........##t#AAAcccCCCCCllC#
............#yy#AccccccCCCCCCC#
..........##tywthbbBBBBBBBBBBB########
.........#cC#tt#hhbbbbbbbbh#CllLLLCC#
.........#ClC##AAAAAcccCCllLLLLCCC#
..........#ClCCCCCCCllllllCCCCccA#
...........#cCCCCCCCCCCcccccaa###
............#Acccccccaaaa#####
.............############`);
    if(s.time%4.5>4.35) box(22,4,-1,1,3);
    // The braid hangs from the nape. The tip swings furthest with each step.
    const sway=s.moving ? 2*sin(stride*2*PI)-1 : sin(s.time*3);
    for(let i=0;i<3;i++) {
      stamp(-12+round(sway*i/3),4+i*4,archer,`.#dbBto#
.#bBtoB#
#BobbB#
#boodh#`);
    }
    stamp(-12+round(sway),16,archer,`.#####
.#tyy#
.#dbb#
.#Bob#
#BtoB#
#obhb#
##.#`);
  }
  mirror=0;
}

export function drawParty(ctx,s) {
  if(!layer) {
    layer=document.createElement('canvas'); layer.width=W; layer.height=H;
    gfx=layer.getContext('2d'); pixels=gfx.createImageData(W,H);
  }
  cel.fill(255);
  at(0,0);
  for(const [x,r] of [[143,18],[232,63],[337,41],[403,20]]) {
    oval(57,x,164,r,2); oval(56,x+2,164,r-5,1);
  }
  const bob=s.moving ? round(sin(s.scroll/5)*.65):0;
  if(s.moving) {
    for(const start of [141,190,258,322,397]) {
      for(let n=0;n<7;n++) {
        const f=(s.scroll+n*7+start)%31;
        const y=164-round(f*(.14+.07*(n%4)))+round(sin(start+n)*2);
        const x=start-f;
        if(f<18) box(n%2?60:61,x,y,2,1);
        if(f<23) box(n%2?61:62,x+2,y-1);
      }
    }
  }
  if(s.danger) brigands(s.time);
  wagon(s,bob);
  horse(s);
  driver(s,bob);
  walker(s,false);
  walker(s,true);
  for(let i=0;i<cel.length;i++){
    const c=colors[cel[i]], k=i*4;
    if(c===undefined) { pixels.data[k+3]=0; continue; }
    pixels.data[k]=c>>16;
    pixels.data[k+1]=(c>>8)&255;
    pixels.data[k+2]=c&255;
    pixels.data[k+3]=255;
  }
  gfx.putImageData(pixels,0,0);
  ctx.drawImage(layer,56,60);
}

// A thief with a crooked dagger and a heavy with a studded cudgel.
function brigands(t) {
  const gait=sin(t*4), gasp=sin(t*6);
  const x=86+round(gait*2), z=470-round(sin(t*3)*3);
  const bob=round(abs(gait)*2), bob2=round(abs(gasp)*2);
  at(x,141+bob);
  oval(57,0,23-bob,22,2);
  // Buckled half-boots
  for(const foot of [-11,9]){
    const knee=foot+5,Y=23-bob;
    for(let i=0;i<2;i++){
      path(i?2:0,10-i*2,-6+i,-2+i,knee-5+i,4+i,foot-5+i,Y-9+i);
    }
    line(8,foot-2,Y-10,foot-5,Y-5,6);
    box(0,foot-5,Y-4,13,4); box(9,foot-4,Y-4,9,2);
    box(11,foot+4,Y-3,2); box(12,foot-3,Y-7,4);
    box(0,knee-6,4,10,5); box(10,knee-5,5,8,3); box(13,knee-1,6,2);
  }
  // Cloak and sash
  for(let i=0;i<21;i++){
    const y=i-15, x=-4-floor(i*.7), w=10+floor(i*.5);
    box(0,x,y,w);
    if(i<20){
      box(48,x+1,y,w-2);
      box(49,x+2,y,3);
      if(i<10)box(50,x+2,y);
      if(i%8===1&&i>2)box(4,x+3,y,w-5);
    }
  }
  oval(0,0,-6,11,12); oval(2,0,-6,10,11); oval(3,3,-8,7,8);
  line(0,5,-12,-6,0,5); line(8,6,-11,-5,1,3); line(10,6,-11,-5,1);
  line(0,-11,-3,7,-1,5); line(17,-10,-2,8,0,3); line(19,-10,-2,8,0);
  box(0,1,-2,5,5); box(13,2,-1,3,3); box(8,3,0);
  // Dagger and hand
  const dx=16,dy=-5+round(sin(t*5)*2);
  line(0,dx-4,dy+4,dx+6,dy-9,4); line(13,dx-3,dy+5,dx+7,dy-8,2);
  stamp(dx+2,dy-20,{'#':0,b:26,s:28,S:30,w:31,t:13},`.........#
.........#
........#w#
.......#wS#
......#wSS#
.....#wSSs#
....#wSSs#
...#wSSss#
.#.#wSssb#
#t#wSssb#
.#t#ssb#
..#t#b#
...#t#
....#t#
.....#t#
......#`);
  path(0,7,-8,-11,-5,-5,dx-3,dy-3);
  path(49,5,-7,-10,-4,-4,dx-2,dy-2);
  line(50,-5,-10,-3,-6,2);
  line(3,0,-7,11,dy-3,6); line(27,2,-7,11,dy-3);
  box(0,dx-3,dy-4,8,8); box(10,dx-2,dy-3,6,6);
  box(12,dx-2,dy-3,6); box(8,dx,dy,4);
  // Lavender hood and bandit's mask
  stamp(-9,-32,{...face,a:2,A:48,v:49,V:50,X:51},`.........########
.......##AvvVVVVV##
.....##AvvVXXXVVVXV##
....#AvvVVVVvvvVVVXXV#
...#AvVVvvAAaaaavvVXXV#
..#AvVvvAa#######aaavVV#
.#AvVvvA##ssSSSSSSS##av#
.#AvvvA#sbsSSSSSSSSSw#v#
#Avvva#sbbsssSSSSSSSSS##
#Avva#ssbbbbbbbsww###S#
#Avva#bbbbbbbbbb##sSSS#
#Ava##aaaabbaaaawww#ss#
#Ava#sbb##aaa###www#sSS#
#Ava#sBbBs####sssSSSSSSS#
#Avva#bbBbbbssSSSSSSSSSw#
#Avva#baaaabbbbsSSSSSSS#
#Avva#aa##aaaaaabbbb###
.#Avva#aaa##########a#
.#Avaa#kvvvaaaaaaaaak#
.#Aaaa#kkkvvvvaaaaaa#
#AaaAvv#kkkkkvvvvaa#
#AAvvVVv###########
.##AVVvavvvvvva##
...###########`);
  box(0,8,-24,1,3);box(0,6,-23,2);
  box(16,-9,-14,12,5); box(18,-8,-14,12,3); box(19,-7,-14,10);
  line(16,-10,-15,-18,-12,4); line(19,-9,-15,-18,-12,2);

  at(z,140+bob2);
  oval(57,0,24-bob2,22,2);
  for(const foot of [-10,9]){
    const knee=foot-4,Y=24-bob2;
    for(let i=0;i<2;i++){
      path(i?9:0,11-i*2,-6+i,-3+i,knee-6+i,3+i,foot-6+i,Y-10+i);
    }
    line(2,foot-7,Y-11,foot-4,Y-6,7);
    box(0,foot-9,Y-4,14,4); box(3,foot-8,Y-3,11,2);
    box(4,foot-7,Y-3,3); box(12,foot-4,Y-7,4);
    box(0,knee-4,5,10,5); box(25,knee-3,6,8,3); box(28,knee-2,6,3);
  }
  // Leather jerkin
  line(0,-11,-13,-20,-2,8); line(10,-10,-12,-19,-1,6);
  box(0,-21,-1,10,9); box(9,-20,0,8,6); box(12,-20,0,2,6);
  oval(0,-2,-9,14,16); oval(8,-2,-9,13,15); oval(9,1,-11,10,14);
  box(0,-15,-1,27,6); box(2,-14,0,25,4); box(4,-14,0,25);
  box(0,-11,-1,7,6); box(13,-10,0,5,4); box(9,-9,1,3,2);
  // Broad face, shaved head, red bandana, one tusk
  stamp(-19,-39,{...face,l:12,m:20,a:2,D:9},`........#########
......##BBBssssss##
.....#BsSSSSssssssB#
....#BSwwsssbbbsssss#
...#BSSSSsssssssbssBB#
...#BSSssssssssssbbBB#
..#####################
.#RRRRRRRRRRRRRRrrrrrrr#
.#mmmRRRRRRRRRrrrrrrrrr###
..#####################rrR##
..#ssSSSSssssbbbssssBB####RR#
..#hssssssbbhhhhhhhhhh#sBB#r#
..##hsssbhhhhhhhhhhha#sBBs#r#
..#w#hb#h#wwwhhaaaaaa#sBbs#r#
..#sSsssshhhhbbbbbssb#ssBb#rr#
.#sSSSsssssbbsssssssbD##b#rrr#
#SwSSSssssbbssssssbbDD###rr#r#
#SSSsssb##bbssssbbbDDDD##r#.#
.##bbb#hhh##bbbbbbDDDDr##
..#shhhhhhhh##bbbDDDDDr#
..#hwwwhwhwwhh#bDDDDDr#
..#bhhwwwhhhbbbDDDDDr#
..#shhwbbbbbbbbbDDDr#
..#sssbbbbbDDDDDDDr#
...#bbbbDDDDDDDDrr#
....#DDDDDDDDrrr##
.....###########`);
  box(0,-12,-26,2,2); box(23,-10,-26,2);
  // Cudgel on the near shoulder
  const X=10+round(sin(t*5)*4),Y=-36+round(gait*2);
  line(0,-11,-4,X,Y,6);line(10,-10,-3,X+1,Y+1,4);
  line(12,-9,-3,X+2,Y+2);
  line(0,X-4,Y-5,X-11,Y+8,13);
  line(9,X-3,Y-4,X-10,Y+9,11);
  line(11,X-3,Y-3,X-10,Y+10,5);
  line(12,X-3,Y-3,X-10,Y+10,2);
  for(const [i,j] of [[0,-4],[-6,7]]){
    line(0,X+i-2,Y+j-2,X+i+8,Y+j+3,5);
    line(26,X+i-1,Y+j-1,X+i+9,Y+j+4,3);
    line(28,X+i-1,Y+j-1,X+i+9,Y+j+4);
    box(0,X+i+3,Y+j,3,3); box(29,X+i+3,Y+j);
  }
  oval(0,13,-5,6,6);
  path(0,10,6,-19,8,-10,-7,-15);
  path(10,8,7,-18,9,-9,-6,-14);
  path(11,5,8,-17,10,-9,-4,-13);
  line(0,-3,-14,1,-13,8);line(25,-2,-13,2,-12,6);line(28,-1,-13,3,-12);
  box(0,-9,-16,9,9);box(10,-8,-15,7,7);
  box(12,-8,-15,7,2);box(8,-8,-11,5);
  oval(0,11,-18,7,5);oval(25,11,-18,6,4);
  oval(26,11,-19,5,3);box(28,8,-21,5);box(29,8,-20,2);
}
