// Backlit colour LCD instrument cluster. Unlit cells stay just visible, lit ones bleed a little light into the panel.
const oct=(g,p,r)=>{g.beginPath();const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?0:g.moveTo((p[n-1][0]+a[0])/2,(p[n-1][1]+a[1])/2);g.arcTo(...a,...m,r)}g.closePath()};
if(MODE=='tex'){
  out('print',big(466,466,g=>{g.save();g.beginPath();g.arc(233,233,220,0,TAU);g.clip();g.strokeStyle='#d5232b';g.lineWidth=3;oct(g,[[17,142],[87,49],[379,49],[449,142],[449,326],[373,409],[93,409],[17,326]],20);g.stroke();g.restore();
    g.fillStyle='#e8e6df';type(g,'TURBO',212,29,17,900,'center',3);g.fillStyle='#ff5a1f';type(g,'86',268,29,17,900,'center',1);g.fillStyle='#b9b7b0';type(g,'ELECTRONIC DASH',233,431,11.5,700,'center',2)}));
  out('back',big(466,466,g=>{g.fillStyle='#0b0d10';g.fillRect(0,0,466,466);g.fillStyle='#101317';for(let y=0;y<466;y+=2)g.fillRect(0,y,466,.8)},2));return}
const GR='#3dfab4',CY='#46f0ea',AM='#ffb02e',RD='#ff4230',BL='#4aa0ff',WH='#e9f3ee';
// ---- the sweep: 24 bars, 100% = step goal
const NB=24,edge=x=>x<99?152-(x-38)*80/61:x>367?72+(x-367)*80/61:72,bar=i=>{const u=i/(NB-1),x=58+i*14.55,yt=Math.max(84+92*Math.pow(1-Math.min(1,u*1.12),2.1),edge(x+11)+10),h=17+40*Math.pow(u,.8);return[x,yt,h]};
const drawBar=(g,i)=>{const[x,y,h]=bar(i),w=10.4,s=3,d=(bar(Math.min(i+1,NB-1))[1]-y)*.6*(i<NB-1?1:0),e=(bar(Math.min(i+1,NB-1))[1]+bar(Math.min(i+1,NB-1))[2]-y-h)*.6*(i<NB-1?1:0);poly(g,[[x+s,y],[x+w+s,y+d],[x+w,y+h+e],[x,y+h]])};
const barCol=i=>i>=19?RD:i>=14?AM:GR;
const HX=[148,206,281,339],HY=207,DW=45,DH=82,DT=12,DS=6;
const colon=g=>{for(const y of[HY+24,HY+51])poly(g,[[264,y],[274,y],[273,y+10],[263,y+10]])};
const cell=(g,i)=>{const w=24+i*1.6,y=294-i*9.6;poly(g,[[60,y],[60+w,y],[60+w+1,y-7],[60,y-7]])};
const lamp=(g,x,y)=>{g.beginPath();g.moveTo(x-1,y-8);g.bezierCurveTo(x+11,y-8,x+11,y+8,x-1,y+8);g.closePath();g.fill();g.lineWidth=2.2;for(const d of[-6,-2,2,6]){g.beginPath();g.moveTo(x-4,y+d);g.lineTo(x-14,y+d);g.stroke()}};
const cup=(g,x,y)=>{g.beginPath();g.moveTo(x-7,y-9);g.lineTo(x+7,y-9);g.quadraticCurveTo(x+7,y+2,x+1.6,y+3);g.lineTo(x+1.6,y+6);g.lineTo(x+5.5,y+6);g.lineTo(x+5.5,y+9);g.lineTo(x-5.5,y+9);g.lineTo(x-5.5,y+6);g.lineTo(x-1.6,y+6);g.lineTo(x-1.6,y+3);g.quadraticCurveTo(x-7,y+2,x-7,y-9);g.fill();g.lineWidth=1.8;for(const s of[-1,1]){g.beginPath();g.arc(x+s*8,y-4.5,3.6,0,TAU);g.stroke()}};
// road in perspective: vanishing point (233,303), nearest line y=377
const RY=z=>306+70/z,RW=z=>50/z;
const dash=(g,i,side)=>{const z0=1+i*.55,z1=z0+.34,a=RY(z0),b=RY(z1);if(side)for(const s of[-1,1]){const p=(z,k)=>233+s*RW(z)*k;poly(g,[[p(z0,1.25),a],[p(z0,1.42),a],[p(z1,1.42),b],[p(z1,1.25),b]])}else poly(g,[[233-2.6/z0,a],[233+2.6/z0,a],[233+2.6/z1,b],[233-2.6/z1,b]])};
const car=(g,part)=>{g.save();g.translate(233,352);if(part!='tail'){g.beginPath();g.moveTo(-15,-17);g.lineTo(15,-17);g.lineTo(21,-5);g.lineTo(-21,-5);g.closePath();g.moveTo(-25,-3.5);g.lineTo(25,-3.5);g.lineTo(27,3);g.lineTo(-27,3);g.closePath();g.moveTo(-27,10);g.lineTo(27,10);g.lineTo(25,15);g.lineTo(-25,15);g.closePath();g.rect(-24,16.5,9,6);g.rect(15,16.5,9,6);g.rect(-9,4.5,18,4);g.fill();g.fillRect(-24,-21.5,48,2.6)}else{for(const s of[-1,1])for(const k of[0,1])g.fillRect(s>0?11+k*8.5:-19+-k*8.5+(0),4.3,7,4.4)}g.restore()};
const scene=(g,f,lit_)=>{const C=(c)=>{if(lit_)g.fillStyle=g.strokeStyle=c};C('#ff5ea8');for(let i=0;i<10;i++)if(f<0||(i+f)%5<3)dash(g,i,1);C(AM);for(let i=6;i<10;i++)if(f<0||(i+f)%2)dash(g,i,0);C(CY);car(g);C(RD);car(g,'tail')};
const DAY=(g,s)=>type(g,s,107,94,23,800,'left',1);
const all=g=>{for(let i=0;i<NB;i++)drawBar(g,i);for(const x of HX)digit(g,x,HY,DW,DH,DT,DS,'all');colon(g);for(let i=0;i<9;i++)cell(g,i);lamp(g,122,217);cup(g,120,284);for(let i=0;i<5;i++)digit(g,78+i*21.0,319,14,25,4.3,2,'all');for(let i=0;i<3;i++)digit(g,320+i*21,319,14,25,4.3,2,'all');heart(g,304,332,8);scene(g,-1);for(let i=0;i<2;i++)digit(g,169+i*17,84,11.5,19,3.5,1.5,'all')};
const c=cv(466,466),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(PICS.day,0,0,466,466);
g.globalAlpha=.062;g.drawImage(small(big(466,466,g=>{g.fillStyle=g.strokeStyle='#cfe4e6';all(g)}),466,466),0,0);g.globalAlpha=1;
// printed-on legends, lit from behind
g.drawImage(lit(466,466,g=>{g.fillStyle=WH;type(g,'STEPS',119,358,12.5,700,'center',1.2);type(g,'PULSE',345,358,12.5,700,'center',1.2);type(g,'BATT',77,310,10.5,800,'center',.4);
  for(const[i,t]of[[0,'0'],[11,'50'],[23,'100']]){const[x,y,h]=bar(i);type(g,t,x+5-(i==23?6:0),y+h+9.5,11.5,800)}g.fillStyle=RD;for(const x of[0]){}},{glow:.25,r:3,core:0}),0,0);out('bg',c);
const L=(n,x,y,w,h,col,f,o)=>out(n,lit(w,h,g=>{g.translate(-x,-y);g.fillStyle=g.strokeStyle=col;f(g)},o));
const pos=[];for(let i=0;i<NB;i++){const[x,y,h]=bar(i),X=Math.round(x-7),Y=Math.round(y-8);L('r/'+i,X,Y,28,Math.ceil(h+18),barCol(i),g=>drawBar(g,i),{r:4.5});pos.push([X,Y])}
if(JSON.stringify(pos)!=JSON.stringify(PB))throw new Error('bar places for bars.json: '+JSON.stringify(pos));
for(let d=0;d<10;d++){L('t/'+d,0,0,DW+DS+16,DH+16,CY,g=>digit(g,8,8,DW,DH,DT,DS,d),{r:6});L('n/'+d,0,0,21,33,AM,g=>digit(g,2,4,14,25,4.3,2,d),{r:2.5});L('h/'+d,0,0,21,33,RD,g=>digit(g,2,4,14,25,4.3,2,d),{r:2.5});L('d/'+d,0,0,17,27,AM,g=>digit(g,2,4,11.5,19,3.5,1.5,d),{r:2})}
out('b/0',cv(DW+DS+16,DH+16));L('b/1',0,0,DW+DS+16,DH+16,CY,g=>digit(g,8,8,DW,DH,DT,DS,1),{r:6});
L('c/0',255,223,28,54,CY,colon,{r:5});out('c/1',cv(28,54));
for(let i=0;i<9;i++)L('e/'+i,54,204,54,98,i<2?RD:GR,g=>{for(let k=0;k<=i;k++)cell(g,k)},{r:4});
L('lamp',100,201,40,32,BL,g=>lamp(g,122,217),{r:4});L('cup',102,268,36,32,AM,g=>cup(g,120,284),{r:4});L('heart',290,318,28,28,RD,g=>heart(g,304,332,8),{r:3});
WEEK.forEach((w,i)=>L('w/'+i,101,78,66,32,AM,g=>DAY(g,w),{r:3}));for(const s of['AM','PM','24H'])L(s.toLowerCase(),102,238,38,24,CY,g=>type(g,s,121,250,14,800),{r:2.5});
for(let f=0;f<10;f++)out('road/'+f,lit(152,84,g=>{g.translate(-157,-300);scene(g,f%5,true)},{r:3,glow:.45}));
// always-on: time, day and the bare sweep line
const flat=(w,h,f,o)=>{const c=cv(w,h),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalAlpha=.72;g.drawImage(lit(w,h,f,{glow:.3,r:3,core:0,...o}),0,0);return c};
out('aod',flat(466,466,g=>{g.lineWidth=2.4;for(const[a,b,c]of[[0,14,GR],[14,19,AM],[19,24,RD]]){g.strokeStyle=c;for(let i=a;i<b;i++){const[x,y]=bar(i),[X,Y]=bar(Math.min(NB-1,i+1));g.beginPath();g.moveTo(x,y+6);g.lineTo(x+(X-x)*.72,y+6+(Y-y)*.72);g.stroke()}}g.fillStyle=CY;for(const y of[HY+24,HY+51])g.fillRect(228,y,8,8);g.save();g.translate(0,-24);g.fillStyle=g.strokeStyle=RD;car(g,'tail');g.restore()}));
for(let d=0;d<10;d++){out('at/'+d,flat(58,92,g=>{g.fillStyle=CY;digit(g,4,5,DW,DH,8,DS,d)}));out('ad/'+d,flat(17,27,g=>{g.fillStyle=AM;digit(g,2,4,11.5,19,3,1.5,d)}))}
out('ab/0',flat(58,92,()=>{}));out('ab/1',flat(58,92,g=>{g.fillStyle=CY;digit(g,4,5,DW,DH,8,DS,1)}));WEEK.forEach((w,i)=>out('aw/'+i,flat(66,28,g=>{g.fillStyle=AM;type(g,w,33,14,22,800,'center',1)})));
