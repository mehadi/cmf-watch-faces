// LCD game: ink figures over a printed backdrop. A cat on the rooftops nets falling stars, one step a second, ten-second loop.
const star=(g,x,y,r,rot=0,n=5,q=.46)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=rot-TAU/4+i*TAU/n/2,k=i%2?r*q:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fill()};
if(MODE=='tex'){
  out('print',big(466,466,g=>{
    g.fillStyle='#7d1522';g.beginPath();g.roundRect(44,84,378,282,30);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.roundRect(48.5,88.5,369,273,26);g.fill();g.globalCompositeOperation='source-over';g.beginPath();g.roundRect(51,91,364,268,24);g.fill();
    g.fillStyle='#7d1522';type(g,'STAR CATCHER',233,51,24,900,'center',2.4);star(g,117,51,8,.2);star(g,349,51,8,-.2);
    type(g,'WIDE LCD GAME',233,74,10.5,800,'center',2.2);
    type(g,'LEFT',156,428,11,800,'center',1);type(g,'RIGHT',310,428,11,800,'center',1);
    type(g,'36 STARS',233,386,11,800,'center',.6);type(g,'A MINUTE',233,400,11,800,'center',.6);
  }));
  // the backdrop print seen through the clear parts of the LCD
  out('back',big(466,466,g=>{
    let l=g.createLinearGradient(0,98,0,330);l.addColorStop(0,'#9fc3bd');l.addColorStop(.45,'#c9d3b4');l.addColorStop(.8,'#ecd3a4');l.addColorStop(1,'#eebb8c');g.fillStyle=l;g.fillRect(0,0,466,466);
    // moon
    g.fillStyle='#f6ecc0';g.beginPath();g.arc(118,172,47,0,TAU);g.fill();g.fillStyle='#e6d79d';for(const[x,y,r]of[[101,157,10],[133,186,13],[136,152,6],[99,193,7],[118,170,4]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
    g.fillStyle='rgba(255,255,255,.5)';for(const[x,y,s]of[[92,215,1],[300,226,.9],[205,128,.8]]){g.beginPath();g.roundRect(x-26*s,y-4*s,52*s,8*s,4*s);g.roundRect(x-12*s,y-11*s,40*s,9*s,4.5*s);g.fill()}
    // far town
    g.fillStyle='#8fb0a6';g.beginPath();g.moveTo(50,340);for(const[x,y]of[[50,268],[74,268],[74,254],[88,242],[102,254],[102,272],[134,272],[134,258],[166,258],[166,276],[186,276],[196,250],[206,276],[240,276],[240,262],[262,250],[284,262],[284,274],[316,274],[316,256],[344,256],[344,270],[366,270],[366,248],[372,236],[378,248],[378,270],[416,262],[416,340]])g.lineTo(x,y);g.fill();
    g.fillStyle='#f3dfa0';for(const[x,y]of[[84,262],[92,262],[145,266],[153,266],[253,265],[266,265],[325,264],[333,264],[370,256]])g.fillRect(x,y,4,5);
    // near roofs: tiles in brick, plum and teal
    const roof=(p,c,d)=>{g.fillStyle=c;poly(g,p);g.save();g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.clip();g.strokeStyle=d;g.lineWidth=1.3;for(let r=0;r<9;r++)for(let x=40;x<430;x+=12){g.beginPath();g.arc(x+(r%2)*6,303+r*6,6,0,Math.PI);g.stroke()}g.restore()};
    roof([[50,330],[50,312],[70,303],[158,303],[176,330]],'#b5523c','#8d3b2c');roof([[172,330],[186,303],[284,303],[298,330]],'#4c7f83','#34636a');roof([[294,330],[310,303],[398,303],[416,312],[416,330]],'#b5523c','#8d3b2c');
    g.fillStyle='#7a4a3c';g.fillRect(164,284,16,30);g.fillStyle='#93604c';g.fillRect(161,281,22,6);g.fillStyle='#7a4a3c';g.fillRect(288,286,14,28);g.fillStyle='#93604c';g.fillRect(285,283,20,6);
    g.fillStyle='#e9dfb8';g.fillRect(40,325,390,50);g.fillStyle='#7d1522';g.fillRect(40,324,390,1.6);
    type(g,'SCORE',88,340.5,10.3,800,'center',.5);
  }));return}
// ---- figures. Ink shapes with clear gaps between the parts, like real etched segments
const gap=(g,f)=>{g.globalCompositeOperation='destination-out';f();g.globalCompositeOperation='source-over'};
const limb=(g,p,w)=>{g.lineCap='round';g.lineWidth=w;g.beginPath();g.moveTo(...p[0]);p.length==3?g.quadraticCurveTo(...p[1],...p[2]):p.length==4?g.bezierCurveTo(...p[1],...p[2],...p[3]):g.lineTo(...p[1]);g.stroke()};
const head=(g,x,y,tilt,mood)=>{g.save();g.translate(x,y);g.rotate(tilt);
  g.beginPath();g.moveTo(-15,-6);g.lineTo(-14.5,-20);g.lineTo(-5,-12.5);g.quadraticCurveTo(0,-13.5,5,-12.5);g.lineTo(14.5,-20);g.lineTo(15,-6);g.bezierCurveTo(19,8,9,13,0,13);g.bezierCurveTo(-9,13,-19,8,-15,-6);g.fill();
  gap(g,()=>{if(mood=='sleep'){g.lineWidth=1.8;for(const s of[-1,1]){g.beginPath();g.arc(s*7,-1,3.6,.2,Math.PI-.2);g.stroke()}}else for(const s of[-1,1]){g.beginPath();g.ellipse(s*7,-1,mood=='joy'?4.4:3.7,mood=='joy'?4.8:4.6,0,0,TAU);g.fill()}
    poly(g,[[-1.8,4],[1.8,4],[0,6]]);g.lineWidth=1.1;for(const s of[-1,1])for(const k of[-1,1]){g.beginPath();g.moveTo(s*10,5+k*.6);g.lineTo(s*17.5,5+k*2.6);g.stroke()}
    if(mood=='joy'){g.beginPath();g.arc(0,7,3.4,0,Math.PI);g.fill()}});
  if(mood!='sleep')for(const s of[-1,1]){g.beginPath();g.arc(s*7+(mood=='joy'?0:1)*Math.sign(-tilt||1)*.9,-2,2,0,TAU);g.fill()}g.restore()};
const net=(g,hx,hy,x,y,r)=>{limb(g,[[hx,hy],[x,y+r*.45]],3);g.lineWidth=2.8;g.beginPath();g.ellipse(x,y,r,r*.36,0,0,TAU);g.stroke();
  g.lineWidth=1.25;g.save();g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x-r*.7,y+r*1.5,x+r*.1,y+r*1.55);g.quadraticCurveTo(x+r*.8,y+r*1.4,x+r,y);g.closePath();g.stroke();g.clip();for(let i=-4;i<9;i++){g.beginPath();g.moveTo(x-r+i*6,y);g.lineTo(x-r+i*6+20,y+r*1.6);g.moveTo(x-r+i*6,y);g.lineTo(x-r+i*6-20,y+r*1.6);g.stroke()}g.restore()};
// the cat at x (feet on the ridge, y=302), m = 1 reaches right, -1 left, 0 straight up
const cat=(g,x,m,mood,catchIt)=>{g.save();g.translate(x,302);if(m)g.scale(m,1);const F=()=>{
  if(m){ // running stretch: tail back, one leg kicked out
    limb(g,[[-13,-14],[-34,-8],[-30,-34],[-40,-38]],5.5);
    g.beginPath();g.moveTo(-14,-9);g.quadraticCurveTo(-17,-28,2,-37);g.quadraticCurveTo(15,-34,11,-18);g.quadraticCurveTo(4,-6,-14,-9);g.fill();
    limb(g,[[-8,-9],[-17,-7],[-20,-1]],6);limb(g,[[4,-14],[14,-12],[13,-2]],6);limb(g,[[9,-31],[18,-34],[25,-43]],5.5);net(g,24,-41,37,-62,14);
    gap(g,()=>{g.lineWidth=5;g.beginPath();g.arc(3,-45,17,.35,2.75);g.stroke()});head(g,3,-46,.12,mood)}
  else{limb(g,[[10,-8],[30,-2],[26,-22],[35,-27]],5.5);g.beginPath();g.moveTo(-13,-5);g.quadraticCurveTo(-13,-32,0,-34);g.quadraticCurveTo(13,-32,13,-5);g.closePath();g.fill();limb(g,[[-8,-6],[-9,-2]],7);limb(g,[[8,-6],[9,-2]],7);
    gap(g,()=>{g.beginPath();g.ellipse(0,-14,6,8,0,0,TAU);g.fill()});limb(g,[[-10,-26],[-24,-34],[-21,-52]],5.5);limb(g,[[10,-26],[20,-32],[17,-40]],5.5);net(g,-21,-46,-21,-73,14);
    gap(g,()=>{g.lineWidth=5;g.beginPath();g.arc(0,-43,17,.35,2.75);g.stroke()});head(g,0,-44,0,mood)}};
  F();const[nx,ny]=m?[37,-62]:[-21,-73];if(catchIt){star(g,nx,ny-6,9.5,.15);g.lineWidth=2;g.lineCap='round';for(const a of[-2.5,-1.57,-.64]){g.beginPath();g.moveTo(nx+Math.cos(a)*14,ny-7+Math.sin(a)*13);g.lineTo(nx+Math.cos(a)*20,ny-7+Math.sin(a)*19);g.stroke()}}g.restore()};
const fall=(g,x,y,i)=>{star(g,x,y,10,i*.35);g.lineCap='round';g.lineWidth=1.7;for(const d of[-5,0,5]){g.beginPath();g.moveTo(x+d,y-12-(d?0:2));g.lineTo(x+d,y-17-(d?0:4));g.stroke()}};
const A=[[82,132],[82,163],[82,194],[82,225]].map(([x,y])=>[x,y-4]),B=[[212,170],[212,204]],C=[[384,223]];
// what each second shows: falling stars, cat position 0 left 1 middle 2 right, caught
const PLAY=[[[A[0]],1,1],[[A[1]],1,0],[[A[2],C[0]],2,0],[[A[3]],2,1],[[B[0]],0,1],[[B[1],A[0]],1,0],[[A[1]],1,1],[[A[2],C[0]],2,0],[[A[3],B[0]],2,1],[[B[1]],0,1]];
const CAT=[(g,m,c)=>cat(g,119,-1,m,c),(g,m,c)=>cat(g,233,0,m,c),(g,m,c)=>cat(g,347,1,m,c)];
const X=[212,257,316,361],TY=136,TW=33,TH=62,TT=9.4,TS=4.5;
const colon=g=>{for(const y of[TY+18,TY+38])poly(g,[[303,y],[311,y],[310.4,y+8],[302.4,y+8]])};
const fish=(g,x,y)=>{g.beginPath();g.ellipse(x,y,8.5,5,0,0,TAU);g.fill();poly(g,[[x+7,y],[x+14,y-5],[x+12,y],[x+14,y+5]]);gap(g,()=>{g.beginPath();g.arc(x-4.5,y-1,1.3,0,TAU);g.fill()})};
const sleeper=(g,k)=>{ // curled up on the middle roof
  g.save();g.translate(233,302);g.beginPath();g.moveTo(-34,-1);g.bezierCurveTo(-40,-24,-10,-34,12,-28);g.bezierCurveTo(34,-24,40,-8,34,-1);g.closePath();g.fill();gap(g,()=>{g.lineWidth=2.2;g.beginPath();g.moveTo(-6,-4);g.quadraticCurveTo(16,-20,31,-6);g.stroke();g.lineWidth=5;g.beginPath();g.arc(-20,-14,16.5,-1.9,1.2);g.stroke()});head(g,-21,-14,-.08,'sleep');
  [[-2,-46,12],[14,-62,16],[33,-82,21]].forEach(([x,y,s],i)=>{if(k%4>i)type(g,'Z',x,y,s,900)});g.restore()};
const DAY=(g,s)=>type(g,s,215,121,17.5,800,'left',.8);
const day=(g,x,y,n)=>digit(g,x,y,10,16,2.9,1.2,n);
const ghost=g=>{for(const x of X)digit(g,x,TY,TW,TH,TT,TS,'all');[...A,...B,...C].forEach(([x,y],i)=>fall(g,x,y,i));CAT.forEach(c=>c(g,'look',1));for(let i=0;i<5;i++)digit(g,115+i*17,331,11.5,19,3.4,1.3,'all');for(let i=0;i<2;i++)day(g,264+i*15,113,'all');for(let i=0;i<3;i++)digit(g,248+i*17,331,11.5,19,3.4,1.3,'all');for(let i=0;i<3;i++)fish(g,331+i*27,341)};
const c=cv(466,466),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(PICS.day,0,0,466,466);g.drawImage(ink(466,466,ghost,{a:.05,sh:.02}),0,0);g.drawImage(ink(466,466,g=>{colon(g);heart(g,233,341,7)}),0,0);out('bg',c);
const I=(n,x,y,w,h,f)=>out(n,ink(w,h,g=>{g.translate(-x,-y);f(g)}));
PLAY.forEach(([s,p,k],i)=>{I('cat/'+i,58,208,346,98,g=>CAT[p](g,k?'joy':'look',k));I('sky/'+i,66,102,334,134,g=>s.forEach(([x,y])=>fall(g,x,y,i)))});
for(let i=0;i<4;i++)I('zz/'+i,190,196,92,110,g=>sleeper(g,i+(0)));
for(let d=0;d<10;d++){I('t/'+d,0,0,TW+11,TH+10,g=>digit(g,2,2,TW,TH,TT,TS,d));I('n/'+d,0,0,17,25,g=>digit(g,1,2,11.5,19,3.4,1.3,d));I('d/'+d,0,0,15,22,g=>digit(g,1,2,10,16,2.9,1.2,d))}
out('b/0',cv(TW+11,TH+10));I('b/1',0,0,TW+11,TH+10,g=>digit(g,2,2,TW,TH,TT,TS,1));
WEEK.forEach((w,i)=>I('w/'+i,211,110,50,24,g=>DAY(g,w)));for(const s of['AM','PM','24H'])I(s.toLowerCase(),350,110,54,24,g=>type(g,s,398,121,15,800,'right',.4));
for(let i=1;i<=3;i++)I('f/'+i,318,330,86,22,g=>{for(let k=0;k<i;k++)fish(g,331+k*27,341)});
I('hi',208,206,190,26,g=>{g.beginPath();g.roundRect(292,209,70,18,4);g.fill();gap(g,()=>type(g,'HI-SCORE',327,218.5,12.5,900,'center',.3))});
// always-on: the same ink reversed, warm on black, cat asleep
const N='#d9a95c',AO=(w,h,f)=>{const o=cv(w,h),k=o.getContext('2d');k.fillStyle='#000';k.fillRect(0,0,w,h);k.globalAlpha=.8;k.drawImage(lit(w,h,g=>{g.fillStyle=g.strokeStyle=N;f(g)},{glow:.3,r:3,core:.15}),0,0);return o};
const AX=[112,172,250,310];
out('aod',AO(466,466,g=>{for(const y of[168,196])poly(g,[[233,y],[242,y],[241,y+9],[232,y+9]]);g.save();g.translate(0,28);sleeper(g,3);g.restore();g.fillRect(150,331,166,2);for(const[x,y,r]of[[120,280,6],[352,262,8],[334,306,4],[96,226,4],[374,214,5]])star(g,x,y,r,.2)}));
for(let d=0;d<10;d++){out('at/'+d,AO(56,92,g=>digit(g,4,6,42,78,8,5.5,d)));out('ad/'+d,AO(16,26,g=>digit(g,2,4,11,18,2.9,1.3,d)))}out('ab/0',AO(56,92,()=>{}));out('ab/1',AO(56,92,g=>digit(g,4,6,42,78,8,5.5,1)));
WEEK.forEach((w,i)=>out('aw/'+i,AO(60,26,g=>type(g,w,30,13,20,800,'center',1))));
