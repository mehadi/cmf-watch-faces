const S=1,W=466,C=233,TAU=Math.PI*2;
const R='FaceRound',T='FaceSans'; // Google Sans Flex (OFL), ROND 100 / 0
const D={steps:8456,stepsPct:.74,cal:412,calPct:.58,ex:.86,bpm:72,bat:80};
const rad=d=>d*Math.PI/180;
const pol=(r,d,x=C,y=C)=>[x+r*Math.sin(rad(d)),y-r*Math.cos(rad(d))];
function layer(draw,w=W,h=W){const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const g=c.getContext('2d');g.scale(S,S);draw(g);return c}
const put=(g,l,x=0,y=0)=>g.drawImage(l,x,y,l.width/S,l.height/S);
function spin(g,l,deg,x=C,y=C){g.save();g.translate(x,y);g.rotate(rad(deg));g.drawImage(l,-l.width/S/2,-l.height/S/2,l.width/S,l.height/S);g.restore()}
function text(g,s,x,y,font,fill,o={}){g.save();g.font=font;g.fillStyle=fill;g.textAlign=o.align||'center';g.textBaseline='alphabetic';g.letterSpacing=(o.ls||0)+'px';g.fillText(s,x,y);g.restore()}
function lin(g,x0,y0,x1,y1,...st){const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>q.addColorStop(o,c));return q}
function radg(g,x,y,r,...st){const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>q.addColorStop(o,c));return q}
function arc(g,r,a,b,w,col,x=C,y=C,cap='butt'){g.beginPath();g.arc(x,y,r,rad(a-90),rad(b-90));g.lineWidth=w;g.lineCap=cap;g.strokeStyle=col;g.stroke()}
function disc(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
// One bitmap per digit in a fixed cell, exactly how the watch draws numbers.
const digits=(w,h,font,paint)=>[...'0123456789'].map(n=>layer(g=>paint(g,n,w/2,font),w,h));
function num(g,set,s,cx,y,step){const w=set[0].width/S;[...String(s)].forEach((n,i,a)=>put(g,set[n],cx+(i-(a.length-1)/2)*step-w/2,y))}
const two=n=>String(n).padStart(2,'0');
function heart(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-14,-2,-8,-12,0,-5);g.bezierCurveTo(8,-12,14,-2,0,8);g.fillStyle=col;g.fill();g.restore()}
function bolt(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();[[2,-9],[-6,2],[-1,2],[-2,9],[6,-2],[1,-2]].forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=col;g.fill();g.restore()}
function comet(col,r=223,w=5,len=70){return layer(g=>{const q=g.createConicGradient(rad(-90-len),C,C);for(let i=0;i<=20;i++)q.addColorStop(i/20*len/360,col+Math.round(255*(i/20)**2.2).toString(16).padStart(2,'0'));arc(g,r,-len,0,w*.8,q);const[x,y]=pol(r,0);disc(g,x,y,14,radg(g,x,y,14,[0,col],[1,'transparent']));disc(g,x,y,w*.8,'#fff')})}


// ---- export harness: a face calls asset(name, canvas) / frames(name, [canvas...]) then done()
const OUT={};
const asset=(name,c)=>{OUT[name]=c.toDataURL('image/png')};
const frames=(name,list)=>list.forEach((c,i)=>asset(name+'/'+i+'.png',c));
const done=()=>{const p=document.createElement('pre');p.id='out';p.textContent=JSON.stringify(OUT);document.body.append(p)};
const ready=Promise.all([400,500,600,700,800].flatMap(w=>[`${w} 40px FaceRound`,`${w} 40px FaceSans`]).map(f=>document.fonts.load(f)));
