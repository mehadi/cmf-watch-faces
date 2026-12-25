const cut=(g,x0,y0,x1,y1,c)=>{g.beginPath();[[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
const PORT=[[128,118,37],[233,88,47],[338,118,37]];
if(MODE=='tex'){
  out('print',big(466,466,g=>{
    g.lineWidth=2.2;g.strokeStyle='#d8432f';cut(g,40,160,426,334,29);g.stroke();cut(g,118,350-15,348,405,18);
    g.strokeStyle='#d9b365';g.lineWidth=1.5;for(const[x,y,r]of PORT){g.beginPath();g.arc(x,y,r+7,0,TAU);g.stroke()}
    g.fillStyle='#e9edf2';type(g,'MODULE 83',233,25,14,800,'center',2.5);
    g.fillStyle='#d9b365';type(g,'AUTO BACKLIGHT',233,417,12,700,'center',1.6);
    g.fillStyle='#7fd8e6';type(g,'STEPS',88,349,12,800,'center',.6);type(g,'PULSE',378,349,12,800,'center',.6);
  }));
  const back=(a,b)=>big(466,466,g=>{const l=g.createLinearGradient(0,40,0,420);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,466,466);for(let i=0;i<26000;i++){g.fillStyle=`rgba(${i%2?'255,255,255':'0,0,0'},.05)`;g.fillRect(Math.random()*466,Math.random()*466,.7,.7)}},2);
  out('back',back('#b4bfa4','#a5b196'));
  out('back_el',big(466,466,g=>{const l=g.createRadialGradient(233,240,30,233,240,230);l.addColorStop(0,'#55e6cd');l.addColorStop(.55,'#3fd0bd');l.addColorStop(1,'#168f8a');g.fillStyle=l;g.fillRect(0,0,466,466)},2));
  return}
// ---- layout, shared by the ghosts, the ink and build.mjs
const HX=[60,121,205,266],HY=212,BW=50,BH=96,BT=13,BS=7;
const colon=g=>{for(const y of[HY+30,HY+62]){poly(g,[[186,y],[197,y],[196,y+11],[185,y+11]])}};
const pie=(g,cx,cy,r0,r1,n,k,gap)=>{for(let i=0;i<k;i++){const a=i/n*TAU-TAU/4,b=(i+1)/n*TAU-TAU/4;g.beginPath();g.arc(cx,cy,r1,a+gap/r1,b-gap/r1);g.arc(cx,cy,r0,b-gap/r0,a+gap/r0,true);g.closePath();g.fill()}};
const shoe=(g,x,y,s=1)=>{g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-9,-5);g.quadraticCurveTo(-6,-2,-3,-5);g.lineTo(2,-1);g.quadraticCurveTo(9,0,9.5,4);g.lineTo(-9,4);g.closePath();g.fill();g.fillRect(-9,5,18.5,1.8);g.restore()};
const batt=(g,x,y,s=1)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillRect(-3,-8.5,6,2);g.beginPath();g.roundRect(-5.5,-6.5,11,15,1.5);g.fill();g.restore()};
const wk=(g,on)=>WEEK.forEach((d,i)=>{const x=64+i*48.4;if(on==i){g.beginPath();g.roundRect(x,176,45,21,3);g.fill();g.globalCompositeOperation='destination-out';type(g,d,x+22.5,187,15.5,800,'center',.4);g.globalCompositeOperation='source-over'}else type(g,d,x+22.5,187,15.5,800,'center',.4)});
const mon=(g,s,x=340,y=211)=>type(g,s,x+33,y+11,23,800,'center',2),day=(g,x,y,n)=>digit(g,x,y,27,54,7.6,4,n);
const still=g=>{colon(g);shoe(g,128,118,1);batt(g,338,118,.95);heart(g,272,371,7);type(g,'24H',0,-50,1)};
const ghost=g=>{for(const x of HX)digit(g,x,HY,BW,BH,BT,BS,'all');g.beginPath;for(const x of[342,376])day(g,x,254,'all');
  pie(g,128,118,14,32,10,10,.8);pie(g,338,118,14,32,10,10,.8);pie(g,233,88,8,24,6,6,.9);pie(g,233,88,28,42,10,10,1);
  for(let i=0;i<5;i++)digit(g,140+i*23,354,16,33,4.8,2.5,'all');for(let i=0;i<3;i++)digit(g,285+i*17,359,12,24,3.6,1.8,'all');type(g,'AM',351,242,11.5,800,'center',.3);type(g,'PM',372,242,11.5,800,'center',.3);type(g,'24',394,242,11.5,800,'center',.3)};
// word() takes strings; let it accept the "all" cell too
for(const n of['day','night']){const c=cv(466,466),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(PICS[n],0,0,466,466);
  g.drawImage(ink(466,466,ghost,{a:.055,sh:.03}),0,0);g.drawImage(ink(466,466,g=>{colon(g);shoe(g,128,118,1);batt(g,338,118,.95);heart(g,272,371,7);},n=='day'?{}:{sh:.12}),0,0);out('bg_'+n,c)}
const SO={};
for(let d=0;d<10;d++){out('t/'+d,ink(BW+16,BH+12,g=>digit(g,3,3,BW,BH,BT,BS,d),SO));out('dd/'+d,ink(38,64,g=>day(g,3,3,d)));out('s/'+d,ink(23,40,g=>digit(g,1,2,16,33,4.8,2.5,d)));out('h/'+d,ink(17,30,g=>digit(g,1,2,12,24,3.6,1.8,d)))}
out('blank/0',cv(BW+16,BH+12));out('blank/1',ink(BW+16,BH+12,g=>digit(g,3,3,BW,BH,BT,BS,1),SO));out('db/0',cv(38,64));for(let d=1;d<4;d++)out('db/'+d,ink(38,64,g=>day(g,3,3,d)));
WEEK.forEach((_,i)=>out('wk/'+i,ink(346,30,g=>{g.translate(-60,-172);wk(g,i)})));
['DEC','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV'].forEach((m,i)=>out('mo/'+i,ink(74,30,g=>mon(g,m,3,3))));
[['am','AM',351],['pm','PM',372],['h24','24',394]].forEach(([n,s])=>out(n,ink(26,18,g=>type(g,s,12,8,11.5,800,'center',.3))));
for(let i=1;i<=10;i++)out('p/'+i,ink(72,72,g=>pie(g,34,34,14,32,10,i,.8)));
for(let i=0;i<6;i++)out('st/'+i,ink(56,56,g=>pie(g,26,26,8,24,6,i,.9)));for(let i=0;i<10;i++)out('so/'+i,ink(92,92,g=>pie(g,44,44,28,42,10,i,1)));
// always-on: the backlight alone, segments glowing on black
const EL='#36c9b6',A=(w,h,f)=>lit(w,h,g=>{g.fillStyle=EL;f(g)},{glow:.4,r:4,core:.2});
const flat=(c)=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,o.width,o.height);g.globalAlpha=.8;g.drawImage(c,0,0);return o};
out('aod',flat(A(466,466,g=>{g.translate(41,0);colon(g)})));
for(let d=0;d<10;d++)out('at/'+d,flat(A(BW+10,BH+20,g=>digit(g,1,10,BW,BH,9,BS,d))));out('ab/0',flat(cv(BW+10,BH+20)));out('ab/1',flat(A(BW+10,BH+20,g=>digit(g,1,10,BW,BH,9,BS,1))));
WEEK.forEach((d,i)=>out('aw/'+i,flat(A(74,34,g=>type(g,d,37,17,23,800,'center',2)))));for(let d=0;d<10;d++)out('ad/'+d,flat(A(24,34,g=>digit(g,4,6,14,22,3,1.6,d))));
