// Orbit, Momo, Kintsugi: every bitmap drawn in code. Uses the helpers in kit.js.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hsh=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+9,y*2.1+4)*.3+vn(x*4.3+3,y*4.3+8)*.15;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// Per-pixel layer. fn(x,y) -> [r,g,b,a 0..1] or null
function pix(fn,q=S){const n=W*q,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),a=d.data;
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){const x=(i+.5)/q,y=(j+.5)/q;if(Math.hypot(x-C,y-C)>C+1)continue;const o=fn(x,y);if(o){a[k]=o[0];a[k+1]=o[1];a[k+2]=o[2];a[k+3]=o[3]*255}}
  g.putImageData(d,0,0);return q===S?c:layer(g=>g.drawImage(c,0,0,W,W))}
const h3=(x,y,z)=>hsh(x+z*57,y-z*113);
function vn3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h);
  const l=c=>mix(mix(h3(i,j,c),h3(i+1,j,c),u),mix(h3(i,j+1,c),h3(i+1,j+1,c),u),v);return mix(l(k),l(k+1),w)}
const fbm3=(x,y,z,o=5)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn3(x,y,z);n+=a;a*=.52;x=x*2.03+7;y=y*2.03+3;z=z*2.03+5}return s/n};
const cmix=(a,b,t)=>a.map((z,i)=>mix(z,b[i],t));
const label=(g,s,y,sz,col,o={})=>{g.save();g.shadowColor=o.sh||'#000c';g.shadowBlur=7*S;text(g,s,o.x||C,y,`${o.w||800} ${sz}px ${o.f||T}`,col,o);g.restore()};
const clipFace=g=>{g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(C,C,C,0,TAU);g.clip();g.fillStyle='#000';g.fillRect(0,0,W,W)};
const parts=t=>({h:Math.floor(t/60)%24,m:Math.floor(t)%60,s:(t%1)*60});

// ================================================================ ORBIT
const PY=432,PR=226;
const planet=night=>pix((x,y)=>{const nx=(x-C)/PR,ny=(y-C)/PR,q=Math.hypot(nx,ny);if(q>1.004)return null;const nz=Math.sqrt(Math.max(0,1-q*q)),a=ss(1.004,.997,q);
  const X=nx*2+11,Y=ny*2+5,Z=nz*2+3,e=fbm3(X,Y,Z,6),land=ss(.515,.53,e),hi=clamp((e-.52)*6),dry=fbm3(X*1.7+9,Y*1.7,Z*1.7,3);
  const wp=fbm3(X*1.2+30,Y*1.2,Z*1.2,3)*2.4,cl=ss(.5,.7,fbm3(X*1.5+wp,Y*1.5+wp*.6,Z*1.5+20,5));
  if(night){const u=vn3(X*34,Y*34,Z*34),v=fbm3(X*4+40,Y*4,Z*4,3),city=land*ss(.48,.66,v)*ss(.6,.92,u)*(1-cl*.6);
    let c=cmix([5,12,34],[13,21,42],land);c=cmix(c,[44,58,92],cl*.42);c=cmix(c,[255,196,104],clamp(city*1.25+land*ss(.56,.75,v)*.2));const f=q**9;c=cmix(c,[70,140,255],f*.6);return[...c,a]}
  let c=cmix([5,38,98],[20,122,176],ss(.4,.52,e));c=cmix(c,cmix(cmix([46,108,58],[196,160,98],ss(.42,.6,dry)),[120,92,66],hi*.6),land);c=cmix(c,[250,252,255],cl*.93);
  return[...cmix(c.map(z=>z*(.75+.25*nz)),[120,196,255],q**7*.6),a]});
const terminator=()=>pix((x,y)=>{const nx=(x-C)/PR,ny=(y-C)/PR,q=Math.hypot(nx,ny);if(q>1.006)return null;const d=-ny*.95+Math.sqrt(Math.max(0,1-q*q))*.3;return[2,4,16,(1-ss(-.12,.62,d))*.95]});
const air=(c,k)=>pix((x,y)=>{const d=Math.hypot(x-C,y-PY)-PR;if(d<-2)return null;return[...cmix([255,255,255],c,ss(0,5,d)),clamp((Math.exp(-d/5)*.85+Math.exp(-d/24)*.42)*k)]},1);
const space=()=>{const n=pix((x,y)=>{const b=Math.exp(-(((x*.5+y-205+(fbm(x/80,y/80)-.5)*130)/75)**2)),f=fbm(x/48+4,y/48+9),k=b*ss(.25,.8,f);return[4+k*88,5+k*46,15+k*128,1]},1);
  return layer(g=>{put(g,n);for(let i=0;i<330;i++){const x=hsh(i,1)*W,y=hsh(i,2)*W,b=hsh(i,3)**7;g.globalAlpha=.25+.75*hsh(i,4);const c=['#fff','#cfe0ff','#ffe9cf'][i%3];disc(g,x,y,.45+b*1.3,c);if(b>.55){g.globalAlpha=.35;disc(g,x,y,7,radg(g,x,y,7,[0,c],[1,'#fff0']))}}
    g.globalAlpha=1;g.setLineDash([1.5,6]);arc(g,219,0,360,1.1,'#bcd0ff66')})};
const orbitDigit=(top,bot)=>digits(84,110,`800 122px ${T}`,(g,n,x,f)=>text(g,n,x,100,f,lin(g,0,10,0,104,[0,top],[1,bot])));
function orbitArt(){return{space:space(),day:planet(0),night:planet(1),term:terminator(),airD:air([72,164,255],1),airN:air([64,110,255],.62),dim:layer(g=>{for(const x of[C-52,C+64]){g.save();g.translate(x,362);g.scale(1,.62);disc(g,0,0,72,radg(g,0,0,72,[0,'#020a20b8'],[.55,'#020a2080'],[1,'#020a2000']));g.restore()}}),sat:comet('#ffd27a',219,3.6,38),d:orbitDigit('#ffffff','#a9c8ff'),dn:orbitDigit('#ffe3b8','#c78bff'),ad:orbitDigit('#8d9ab8','#5c6888'),
  aodRim:layer(g=>arc(g,PR,-70,70,1.6,lin(g,30,0,436,0,[0,'#5b9dff00'],[.5,'#8fc0ff'],[1,'#5b9dff00']),C,PY))}}
function orbit(g,A,{t,steps,aod,day,date}){const{h,m}=parts(t);clipFace(g);const night=h<6||h>=18;
  const time=s=>{num(g,s,two(h),C-80,112,73);num(g,s,two(m),C+80,112,73)};
  if(aod){time(A.ad);disc(g,C,PY,PR,'#000');put(g,A.aodRim);label(g,day+' '+date,90,18,'#8d9ab8',{ls:2,w:500});g.restore();return}
  put(g,A.space);spin(g,A.sat,(t%1)*360);put(g,night?A.airN:A.airD);time(night?A.dn:A.d);
  spin(g,night?A.night:A.day,(t%1)*360,C,PY);if(!night)spin(g,A.term,t/4-180,C,PY);put(g,A.dim);
  label(g,day+' '+date,88,19,'#fff',{ls:2.5,w:500});
  label(g,String(steps),362,31,'#fff',{x:C-52});label(g,'STEPS',381,12.5,'#e3edff',{x:C-52,ls:1.6});label(g,'72',362,31,'#fff',{x:C+64});label(g,'BPM',381,12.5,'#e3edff',{x:C+64,ls:1.6});g.restore()}

// ================================================================ MOMO
const EX=[146,320],EY=176,ER=71;
const fur=(a,b,c,bare)=>{const A=hex(a),B=hex(b),D=hex(c);return pix((x,y)=>{const dx=x-C,dy=y-240,q=Math.hypot(dx,dy),an=Math.abs(Math.atan2(dx,-dy)),wv=fbm(x/38,y/38)*1.1;
  const st=vn(an*46+wv*3,q/21)*.55+vn(an*95+wv*5+9,q/13+4)*.45,cl=fbm(an*9+wv*2,q/44);let k=.74+.4*st+.24*(cl-.5);
  let c=cmix(A,B,ss(60,440,y+(cl-.5)*70));c=cmix(c,D,ss(.6,.95,st)*.38);
  if(!bare)for(const e of EX){const d=Math.hypot(x-e,y-EY-5)-ER;k*=1-.4*Math.exp(-Math.max(0,d)/11)}
  const v=Math.hypot(dx,y-C)/C;k*=1-.42*ss(.74,1,v);return[...c.map(z=>Math.min(255,z*k)),1]})};
const eyes=()=>layer(g=>{for(const x of EX){disc(g,x,EY,ER,radg(g,x-14,EY-20,ER*1.5,[0,'#fff'],[.6,'#f6f2ee'],[1,'#b9aebd']));for(let i=0;i<12;i++){const[a,b]=pol(ER-9,i*30,x,EY);disc(g,a,b,i%3?1.9:3.6,i%3?'#8d8398':'#3a3048')}}});
const pupil=c=>layer(g=>{const y=C-27;disc(g,C,y,30,'#17101f');disc(g,C,y,28,radg(g,C,y,28,[0,c],[.62,c],[1,'#1c1226']));for(let i=0;i<40;i++){const[a,b]=pol(26,i*9,C,y),[p,q]=pol(17,i*9,C,y);g.beginPath();g.moveTo(p,q);g.lineTo(a,b);g.strokeStyle='#ffffff38';g.lineWidth=1.1;g.stroke()}disc(g,C,y,18,'#0d0813');disc(g,C,y-10,4.2,'#fff')});
const gloss=()=>layer(g=>{for(const x of EX){g.save();g.beginPath();g.arc(x,EY,ER,0,TAU);g.clip();g.fillStyle=lin(g,0,EY-ER,0,EY-8,[0,'#ffffffa8'],[1,'#ffffff00']);g.beginPath();g.ellipse(x-8,EY-38,43,24,-.25,0,TAU);g.fill();g.restore()}});
const lid=(f,open)=>layer(g=>{for(const[i,x]of EX.entries()){const y=EY-ER+2*ER*(1-open),bend=mix(20,8,open);g.save();g.beginPath();g.arc(x,EY,ER+1.5,0,TAU);g.clip();
  const p=()=>{g.beginPath();g.moveTo(x-90,EY-100);g.lineTo(x-90,y);g.quadraticCurveTo(x,y+bend*2,x+90,y);g.lineTo(x+90,EY-100);g.closePath()};
  g.save();g.shadowColor='#0009';g.shadowBlur=10*S;g.shadowOffsetY=5*S;p();g.fillStyle='#000';g.fill();g.restore();p();g.clip();put(g,f);g.fillStyle=lin(g,0,EY-ER,0,y+bend,[0,'#fff0'],[.6,'#0000'],[1,'#0006']);g.fillRect(0,0,W,W);g.restore();
  g.save();g.beginPath();g.arc(x,EY,ER+1,0,TAU);g.clip();g.beginPath();g.moveTo(x-90,y);g.quadraticCurveTo(x,y+bend*2,x+90,y);g.lineWidth=4;g.strokeStyle='#1d1026';g.stroke();g.restore()}});
const mouth=k=>layer(g=>{ // 0 low, 1 happy, 2 goal reached
  if(k)for(const x of[78,388]){g.save();g.translate(x,284);g.scale(1,.68);disc(g,0,0,36,radg(g,0,0,36,[0,'#ff3f6ecc'],[.5,'#ff3f6e88'],[1,'#ff3f6e00']));g.restore()}
  g.save();g.shadowColor='#0007';g.shadowBlur=8*S;g.shadowOffsetY=4*S;g.beginPath();g.ellipse(C,244,21,15,0,0,TAU);g.fillStyle=radg(g,C-5,237,26,[0,'#7a3a58'],[1,'#2a0a1c']);g.fill();g.restore();g.beginPath();g.ellipse(C-6,238,7,3.6,-.3,0,TAU);g.fillStyle='#ffffff8c';g.fill();
  const top=[2,-10,-15][k],bot=[8,24,36][k],shape=()=>{g.beginPath();g.moveTo(122,284);g.quadraticCurveTo(C,284-top*1.6,344,284);g.bezierCurveTo(372,284,368,318,354,340);g.bezierCurveTo(334,366+bot*.4,290,366+bot*.6,C,366+bot*.6);g.bezierCurveTo(176,366+bot*.6,132,366+bot*.4,112,340);g.bezierCurveTo(98,318,94,284,122,284);g.closePath()};
  g.save();g.shadowColor='#0008';g.shadowBlur=9*S;shape();g.fillStyle='#2a0a1c';g.fill();g.restore();g.save();shape();g.clip();g.fillStyle=lin(g,0,280,0,390,[0,'#1d0614'],[1,'#4a1030']);g.fillRect(0,0,W,W);
  if(k){g.beginPath();g.ellipse(C,404,74,34,0,0,TAU);g.fillStyle='#ff6f86';g.fill()}g.restore();shape();g.lineWidth=3;g.strokeStyle='#ffffff2e';g.stroke();
  if(!k){g.lineCap='round';g.lineWidth=9;g.strokeStyle='#2a0a1c';for(const s of[-1,1]){g.beginPath();g.moveTo(C+s*36,88);g.quadraticCurveTo(C+s*62,82,C+s*104,104);g.stroke()}}
  if(k===2){g.save();g.translate(C,50);g.shadowColor='#0007';g.shadowBlur=8*S;g.shadowOffsetY=3*S;g.beginPath();[[-40,20],[-47,-14],[-22,2],[0,-26],[22,2],[47,-14],[40,20]].forEach(p=>g.lineTo(...p));g.closePath();g.lineJoin='round';g.fillStyle=lin(g,0,-26,0,20,[0,'#fff0a0'],[.5,'#ffca3a'],[1,'#e8930c']);g.fill();g.shadowColor='transparent';g.lineWidth=5;g.strokeStyle='#ffd65a';g.stroke();for(const[x,y,c]of[[0,-27,'#ff5a7a'],[-47,-15,'#5ad7ff'],[47,-15,'#5ad7ff'],[0,8,'#ff5a7a']])disc(g,x,y,5,c);g.restore()}});
function momoArt(){const P={day:['#ffb02e','#ff6a3d','#ffe08a'],eve:['#ff7fb0','#b04be0','#ffc4de'],night:['#5868ee','#3a2a9c','#93b4ff']},f={},A={fur:f,eyes:eyes(),pd:pupil('#2f9d8a'),pm:pupil('#d9502f'),gloss:gloss(),half:{},shut:{},mouth:[0,1,2].map(mouth),
  d:digits(50,80,`800 72px ${R}`,(g,n,x,F)=>text(g,n,x,64,F,'#fff6e2')),ad:digits(50,80,`500 72px ${R}`,(g,n,x,F)=>text(g,n,x,64,F,'#b8a98f'))};
  for(const k in P){f[k]=fur(...P[k]);const b=fur(...P[k],1);A.half[k]=lid(b,.6);A.shut[k]=lid(b,.24)}
  A.aod=layer(g=>EX.forEach(x=>{arc(g,ER,0,360,2,'#c98a3c',x,EY);for(let i=0;i<12;i++){const[a,b]=pol(ER-9,i*30,x,EY);disc(g,a,b,i%3?1.3:2.6,'#8a6a3e')}}));A.ap=layer(g=>{arc(g,28,0,360,2,'#e8b36a',C,C-27);disc(g,C,C-27,9,'#e8b36a')});return A}
function momo(g,A,{t,steps,aod,day,date}){const{h,m,s}=parts(t);clipFace(g);const ha=t/2%360,ma=m*6,time=(D,c)=>{num(g,D,two(h),C-53,290,45);num(g,D,two(m),C+53,290,45);disc(g,C,320,4.6,c);disc(g,C,341,4.6,c)};
  if(aod){put(g,A.aod);spin(g,A.ap,ha,EX[0],EY);spin(g,A.ap,ma,EX[1],EY);time(A.ad,'#8a6a3e');g.restore();return}
  const k=h>=21||h<6?'night':h>=17?'eve':'day',pc=steps/1e4;put(g,A.fur[k]);put(g,A.eyes);
  for(const[i,p,a]of[[0,A.pd,ha],[1,A.pm,ma]]){g.save();g.beginPath();g.arc(EX[i],EY,ER,0,TAU);g.clip();spin(g,p,a,EX[i],EY);g.restore()}
  put(g,A.gloss);const q=Math.floor(s)%20===19;if(q)put(g,A.shut[k]);else if(k==='night')put(g,A.half[k]);
  put(g,A.mouth[pc>=1?2:pc>=.3?1:0]);time(A.d,'#ff9db0');
  if(pc<1)label(g,day+' '+date,66,21,'#fff',{f:R,ls:1,sh:'#3a1030aa'});label(g,steps+' steps',424,21,'#fff',{f:R,sh:'#3a1030aa'});g.restore()}

// ================================================================ KINTSUGI
const SEED=[[233,338],[120,210],[205,118],[322,92],[392,196],[372,330],[92,352],[262,222],[60,120],[178,440],[330,440],[450,90],[20,250]];
const crack=(x,y)=>{const X=x+(fbm(x/42,y/42)-.5)*52+(vn(x/7,y/7)-.5)*4,Y=y+(fbm(x/42+40,y/42)-.5)*52+(vn(x/7+30,y/7)-.5)*4;let a=1e9,b=1e9,i=0,j=0;SEED.forEach((s,k)=>{const d=(X-s[0])**2+(Y-s[1])**2;if(d<a){b=a;j=i;a=d;i=k}else if(d<b){b=d;j=k}});
  return[(b-a)/(2*Math.hypot(SEED[i][0]-SEED[j][0],SEED[i][1]-SEED[j][1])),i]};
const IX=290,IY=165;
const plate=()=>pix((x,y)=>{const[e,i]=crack(x,y),tx=(hsh(i,5)-.5),ty=(hsh(i,6)-.5),q=Math.hypot(x-C,y-C)/C;
  const r=Math.exp(-(((x*.62+y*.78-150+tx*120)/46)**2))*.2+Math.exp(-(((x*.62+y*.78-420+ty*110)/70)**2))*.07,n=fbm(x/3,y/3)*.03;
  let k=.052+r+n+(tx*(x-C)+ty*(y-C))/C*.05;k*=1-.5*ss(.8,1,q);k+=.13*ss(3.4,1.5,e)*ss(.6,1.5,e);k*=ss(.2,1.3,e);return[k*225,k*232,k*262,1]});
const gold=rev=>pix((x,y)=>{const[e]=crack(x,y),w=1.1+1.7*vn(x/24,y/24)+.8*vn(x/6,y/6),d=Math.hypot(x-IX,y-IY)+(fbm(x/20,y/20)-.5)*46,on=ss(rev,rev-10,d);
  const fl=vn(x/2.6,y/2.6),fk=e<15?ss(.93,.97,fl)*ss(15,5,e)*.85:0,a=Math.max(ss(w+.6,w-.5,e),fk)*on;if(a<.01)return null;
  const h=Math.sqrt(1-clamp(e/w)**2),l=.36+.42*h+.42*(fbm(x/15+y/40,y/15)-.35);const c=l<.62?cmix([92,52,10],[226,164,62],l/.62):cmix([226,164,62],[255,240,186],clamp((l-.62)/.38));return[...c,a]});
const facet=(g,pts)=>{const[l,r]=pts;for(const[p,a,b]of[[l,'#fffbe8','#ffe2a0'],[r,'#e0a94c','#a86c1c']]){g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();const ys=p.map(q=>q[1]);g.fillStyle=lin(g,0,Math.min(...ys),0,Math.max(...ys),[0,a],[1,b]);g.fill()}};
const hand=(len,w,tail)=>{const h=layer(g=>{facet(g,[[[C,C-len],[C-w,C-len*.2],[C,C+tail]],[[C,C-len],[C+w,C-len*.2],[C,C+tail]]])});return layer(g=>{g.save();g.shadowColor='#000';g.shadowBlur=13*S;for(let i=0;i<4;i++)put(g,h);g.restore();put(g,h)})};
const marks=()=>layer(g=>{for(let i=0;i<60;i++){if(i%5){const[x,y]=pol(219,i*6);disc(g,x,y,1.1,'#d9b36a99');continue}g.save();g.translate(C,C);g.rotate(rad(i*6));g.shadowColor='#000';g.shadowBlur=6*S;const b=x=>{const y0=-221,y1=i%15?-193:-184,w=3.6;g.fillStyle='#8a5a16';g.fillRect(x-w,y0,2*w,y1-y0);g.shadowColor='transparent';facet(g,[[[x-w,y0],[x-w,y1],[x,y1],[x,y0]],[[x+w,y0],[x+w,y1],[x,y1],[x,y0]]])};if(i)b(0);else{b(-6);b(6)}g.restore()}});
function kinArt(){return{plate:plate(),gold:[70,135,200,275,520].map(gold),marks:marks(),h:hand(120,13,26),m:hand(184,10.5,30),
  s:layer(g=>{g.shadowColor='#000';g.shadowBlur=5*S;g.beginPath();g.moveTo(C-.7,C-204);g.lineTo(C+.7,C-204);g.lineTo(C+1.5,C+42);g.lineTo(C-1.5,C+42);g.fillStyle='#ffedb8';g.fill();disc(g,C,C+34,5.5,'#ffe09a');disc(g,C,C,9,radg(g,C-3,C-3,12,[0,'#fff3c4'],[1,'#a86c1c']));disc(g,C,C,2.6,'#3a2408')}),
  ah:layer(g=>{g.lineWidth=2;g.strokeStyle='#d9ab58';g.beginPath();[[C,C-122],[C-9,C-24],[C,C+20],[C+9,C-24]].forEach(p=>g.lineTo(...p));g.closePath();g.stroke()}),am:layer(g=>{g.lineWidth=2;g.strokeStyle='#d9ab58';g.beginPath();[[C,C-182],[C-7,C-36],[C,C+24],[C+7,C-36]].forEach(p=>g.lineTo(...p));g.closePath();g.stroke()}),
  ac:pix((x,y)=>{const[e]=crack(x,y),a=ss(1.5,.5,e)*.6;return a>.01?[196,140,58,a]:null}),ak:layer(g=>{for(let i=0;i<12;i++)arc(g,207,i*30-.35,i*30+.35,i%3?12:22,'#a87c36')})}}
function kintsugi(g,A,{t,steps,aod,day,date}){const{m}=parts(t);clipFace(g);const ha=t/2%360,ma=m*6;
  if(aod){put(g,A.ac);put(g,A.ak);spin(g,A.ah,ha);spin(g,A.am,ma);g.restore();return}
  const pc=steps/1e4;put(g,A.plate);put(g,A.gold[pc>=1?4:pc>=.75?3:pc>=.5?2:pc>=.25?1:0]);put(g,A.marks);
  label(g,day+' '+date,330,18,'#f3d48c',{ls:3,w:500,sh:'#000'});label(g,String(steps),354,18,'#f3d48c',{ls:1.5,w:500,sh:'#000'});
  spin(g,A.h,ha);spin(g,A.m,ma);spin(g,A.s,(t%1)*360);g.restore()}
const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'];
