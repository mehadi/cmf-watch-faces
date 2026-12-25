// Shared LCD drawing for the retro faces. Coordinates are watch pixels (466x466); everything is drawn 4x finer and scaled down.
const Q=4,OUT={},TAU=Math.PI*2;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const big=(w,h,f,q=Q)=>{const c=cv(w*q,h*q),g=c.getContext('2d');g.scale(q,q);g.lineJoin='round';f(g);return c};
const small=(c,w,h)=>{const o=cv(w,h),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);return o};
const out=(n,c)=>{OUT[n+'.png']=c.toDataURL('image/png')};
const poly=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
// tint a mask with one colour
const tint=(m,col)=>{const c=cv(m.width,m.height),g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c};
// reflective LCD ink: dark liquid crystal plus the shadow it throws on the reflector a little below it
const ink=(w,h,f,{a=.9,sh=.26,dx=2.2,dy=3,bl=1.1,col='#0d1213'}={})=>{const m=big(w,h,f),c=cv(m.width,m.height),g=c.getContext('2d');
  if(sh){g.filter=`blur(${bl*Q}px)`;g.globalAlpha=sh;g.drawImage(tint(m,'#0b1512'),dx*Q,dy*Q);g.filter='none'}g.globalAlpha=a;g.drawImage(tint(m,col),0,0);return small(c,w,h)};
// backlit LCD: a coloured cell with light bleeding around it. f may paint in several colours
const lit=(w,h,f,{glow=.55,r=5,core=.35}={})=>{const m=big(w,h,f),c=cv(m.width,m.height),g=c.getContext('2d');
  g.globalAlpha=glow;g.filter=`blur(${r*Q}px)`;g.drawImage(m,0,0);g.globalAlpha=glow*.8;g.filter=`blur(${r*.35*Q}px)`;g.drawImage(m,0,0);g.filter='none';g.globalAlpha=1;g.drawImage(m,0,0);
  // the middle of each cell is a touch lighter than its rim
  if(core){const i=cv(m.width,m.height),k=i.getContext('2d');k.filter=`blur(${1.1*Q}px)`;k.drawImage(tint(m,'#fff'),0,0);k.filter='none';k.globalCompositeOperation='destination-in';k.drawImage(m,0,0);g.globalAlpha=core*.45;g.globalCompositeOperation='source-atop';g.drawImage(i,0,0)}
  return small(c,w,h)};
// seven-segment figure in a box, t = bar thickness, s = slant (px of lean over the height)
const SEG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
const seg=(g,x,y,w,h,t,s,on)=>{const gap=t*.09+.25,m=h/2,k=(px,py)=>[x+px+s*(1-py/h),y+py],P=p=>poly(g,p.map(q=>k(...q))),b=t*.5;
  const H=(yy,z)=>{const l=gap+b*.55,r=w-l;z==0?P([[l-b*.3,yy],[r+b*.3,yy],[r-t*.75,yy+t],[l+t*.75,yy+t]]):z==2?P([[l+t*.75,yy-t],[r-t*.75,yy-t],[r+b*.3,yy],[l-b*.3,yy]]):P([[l+b*.15,yy],[l+t*.6,yy-b],[r-t*.6,yy-b],[r-b*.15,yy],[r-t*.6,yy+b],[l+t*.6,yy+b]])};
  const V=(r,top)=>{const X=r?w:0,d=r?-1:1,a=top?gap+b*.45:m+gap*1.3,e=top?m-gap*1.3:h-gap-b*.45;P(top?[[X,a+b*.2],[X+d*b*.3,a],[X+d*t,a+t*.72],[X+d*t,e-b*.85],[X+d*b*.7,e],[X,e-b*.35]]:[[X,a+b*.35],[X+d*b*.7,a],[X+d*t,a+b*.85],[X+d*t,e-t*.72],[X+d*b*.3,e],[X,e-b*.2]])};
  for(const c of on)c=='a'?H(0,0):c=='g'?H(m,1):c=='d'?H(h,2):c=='b'?V(1,1):c=='c'?V(1,0):c=='f'?V(0,1):V(0,0)};
const digit=(g,x,y,w,h,t,s,n)=>seg(g,x,y,w,h,t,s,n==='all'?'abcdefg':SEG[n]);
// fourteen-segment letters
const L14={A:'abcefg',D:'abcdjm',E:'adefg',F:'aefg',H:'bcefg',I:'adjm',J:'bcde',L:'def',M:'bcefhi',N:'bcefhn',O:'abcdef',P:'abefg',R:'abefgn',S:'acdfg',T:'ajm',U:'bcdef',W:'bcefkn',V:'efki',C:'adef',G:'acdefG',Y:'him',B:'abcdGjm',all:'abcdefghijkmn'};
const letter=(g,x,y,w,h,t,s,ch)=>{const o=L14[ch]??'';seg(g,x,y,w,h,t,s,[...o].filter(c=>'abcdef'.includes(c)));const m=h/2,k=(px,py)=>[x+px+s*(1-py/h),y+py],P=p=>poly(g,p.map(q=>k(...q))),c=w/2,b=t*.5;
  const f={g:()=>{P([[t*.6,m],[t*1.1,m-b],[c-.4,m-b],[c-.4,m+b],[t*1.1,m+b]]);P([[w-t*.6,m],[w-t*1.1,m-b],[c+.4,m-b],[c+.4,m+b],[w-t*1.1,m+b]])},G:()=>P([[w-t*.6,m],[w-t*1.1,m-b],[c+.4,m-b],[c+.4,m+b],[w-t*1.1,m+b]]),j:()=>P([[c-b,t*1.2],[c+b,t*1.2],[c+b,m-b*1.2],[c-b,m-b*1.2]]),m:()=>P([[c-b,m+b*1.2],[c+b,m+b*1.2],[c+b,h-t*1.2],[c-b,h-t*1.2]]),
    h:()=>P([[t*1.2,t*1.2],[t*2,t*1.2],[c-b*1.2,m-t],[c-b*1.2,m-b*1.2],[c-t*1.1,m-b*1.2],[t*1.2,t*2.3]]),i:()=>P([[w-t*1.2,t*1.2],[w-t*2,t*1.2],[c+b*1.2,m-t],[c+b*1.2,m-b*1.2],[c+t*1.1,m-b*1.2],[w-t*1.2,t*2.3]]),k:()=>P([[t*1.2,h-t*1.2],[t*2,h-t*1.2],[c-b*1.2,m+t],[c-b*1.2,m+b*1.2],[c-t*1.1,m+b*1.2],[t*1.2,h-t*2.3]]),n:()=>P([[w-t*1.2,h-t*1.2],[w-t*2,h-t*1.2],[c+b*1.2,m+t],[c+b*1.2,m+b*1.2],[c+t*1.1,m+b*1.2],[w-t*1.2,h-t*2.3]])};for(const q of o)f[q]?.()};
const word=(g,x,y,w,h,t,s,p,str)=>(Array.isArray(str)?str:[...str]).forEach((c,i)=>letter(g,x+i*p,y,w,h,t,s,c));
const type=(g,s,x,y,px,wt=600,al='center',sp=0,wd=100)=>{g.font=`${wt} ${px}px Face`;g.fontStretch=wd<90?'condensed':'normal';g.letterSpacing=sp+'px';g.textAlign=al;g.textBaseline='middle';g.fillText(s,x+(al=='center'?sp/2:0),y)};
const heart=(g,x,y,r)=>{g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.95,y-r*1.25,x,y-r*.4);g.bezierCurveTo(x+r*.95,y-r*1.25,x+r*1.7,y-r*.1,x,y+r);g.fill()};
const load=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('no picture '+u.slice(0,40)));i.src=u});
const WEEK=['SUN','MON','TUE','WED','THU','FRI','SAT'];
